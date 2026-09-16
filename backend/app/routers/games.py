from datetime import datetime
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.learning import Topic
from app.models.games import Game, GameAttempt
from app.schemas.all_schemas import (
    GameGenerateRequest,
    GameOut,
    GameAttemptRequest,
    GameAttemptOut,
    ScenarioQuestion,
    GameRoundOut,
    GameRoundSubmitRequest,
    GameRoundSubmitOut,
    QuestionMistakeReview,
)
from app.core.security import get_current_user
from app.services.gemini_service import gemini_service
from app.services.gamification_service import gamification_service
from app.services.decision_engine import decision_engine

router = APIRouter(prefix="/games", tags=["Scenario Games Engine"])

def _extract_game_meta(game: Game):
    """Helper to extract options, correct_option, explanation, and choices list from choices_json"""
    payload = game.choices_json or {}
    if isinstance(payload, dict) and "options" in payload:
        options = payload.get("options", [])
        correct_option = payload.get("correct_option", "A").strip()[:1].upper()
        explanation = payload.get("explanation", "")
        choices = payload.get("choices", [])
        if not choices:
            choices = [
                {
                    "text": opt,
                    "consequence": explanation if opt.strip().startswith(correct_option) else f"Suboptimal action. {explanation}",
                    "score": 10.0 if opt.strip().startswith(correct_option) else 2.0
                }
                for opt in options
            ]
        return options, correct_option, explanation, choices
    elif isinstance(payload, list):
        options = [c.get("text", "") for c in payload]
        corr_idx = 0
        for i, c in enumerate(payload):
            if c.get("is_correct") or c.get("score", 0) >= 7.0:
                corr_idx = i
                break
        correct_option = chr(65 + corr_idx)
        explanation = payload[corr_idx].get("consequence", "Sustainable action.") if corr_idx < len(payload) else ""
        return options, correct_option, explanation, payload
    else:
        return ["A. Option 1", "B. Option 2", "C. Option 3", "D. Option 4"], "A", "Optimal action.", []

@router.get("/round", response_model=GameRoundOut)
def get_game_round(
    topic_id: int,
    difficulty: Optional[str] = "intermediate",
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Returns 10 non-repeating scenario questions for the given subject and difficulty.
    Each question has 4 choices (A, B, C, D) with 1 correct and 3 wrong, plus explanation.
    Guarantees always new questions by prioritizing unattempted scenarios and dynamically
    synthesizing fresh dilemmas when needed.
    """
    topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")

    diff = (difficulty or "intermediate").lower()

    # 1. Fetch IDs of games already attempted by this student
    attempted_game_ids = [
        a.game_id for a in db.query(GameAttempt.game_id).filter(
            GameAttempt.student_id == current_user.id
        ).all()
    ]

    # 2. Query unattempted games for this topic and difficulty
    unattempted_games = db.query(Game).filter(
        Game.topic_id == topic.id,
        Game.difficulty == diff,
        ~Game.id.in_(attempted_game_ids) if attempted_game_ids else True
    ).all()

    # 3. If fewer than 10 unattempted exist, dynamically synthesize fresh ones with Gemini AI
    if len(unattempted_games) < 10:
        needed = 10 - len(unattempted_games)
        past_scenarios = [g.scenario_text for g in db.query(Game.scenario_text).filter(Game.topic_id == topic.id).all()]
        
        fresh_questions = gemini_service.generate_scenario_questions(
            topic_name=topic.name,
            difficulty=diff,
            count=needed,
            past_scenarios=past_scenarios
        )

        for q in fresh_questions:
            choices = [
                {
                    "text": opt,
                    "is_correct": opt.strip().startswith(q["correct_option"]),
                    "consequence": q["explanation"] if opt.strip().startswith(q["correct_option"]) else f"Suboptimal action. {q['explanation']}",
                    "score": 10.0 if opt.strip().startswith(q["correct_option"]) else 2.0
                }
                for opt in q["options"]
            ]
            choices_payload = {
                "options": q["options"],
                "correct_option": q["correct_option"],
                "explanation": q["explanation"],
                "choices": choices
            }
            new_game = Game(
                topic_id=topic.id,
                scenario_text=q["scenario"],
                difficulty=diff,
                choices_json=choices_payload,
                generated_at=datetime.utcnow()
            )
            db.add(new_game)
            db.commit()
            db.refresh(new_game)
            unattempted_games.append(new_game)

    # 4. Fallback if still under 10 (e.g. offline bank cycling)
    if len(unattempted_games) < 10:
        all_topic_games = db.query(Game).filter(
            Game.topic_id == topic.id,
            Game.difficulty == diff
        ).all()
        for g in all_topic_games:
            if g not in unattempted_games:
                unattempted_games.append(g)
            if len(unattempted_games) >= 10:
                break

    # Select exactly 10 questions
    selected_games = unattempted_games[:10]

    questions_out: List[ScenarioQuestion] = []
    for idx, g in enumerate(selected_games):
        options, correct_option, explanation, _ = _extract_game_meta(g)
        questions_out.append(
            ScenarioQuestion(
                id=g.id,
                question_number=idx + 1,
                topic_id=topic.id,
                topic_name=topic.name,
                scenario_text=g.scenario_text,
                difficulty=g.difficulty,
                options=options,
                correct_option=correct_option,
                explanation=explanation
            )
        )

    return GameRoundOut(
        topic_id=topic.id,
        topic_name=topic.name,
        difficulty=diff,
        total_questions=len(questions_out),
        questions=questions_out
    )

@router.post("/submit-round", response_model=GameRoundSubmitOut)
def submit_game_round(
    req: GameRoundSubmitRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Evaluates student answers across the 10 scenario dilemmas.
    Awards gamified points, updates Digital Twin and Eco Impact Score via the Decision Engine,
    and returns a comprehensive precision mistake review so the student understands errors.
    """
    if current_user.role != "student":
        raise HTTPException(status_code=400, detail="Only students can submit scenario rounds")

    if not req.answers:
        raise HTTPException(status_code=400, detail="No answers submitted")

    review: List[QuestionMistakeReview] = []

    for idx, ans in enumerate(req.answers):
        game = db.query(Game).filter(Game.id == ans.game_id).first()
        if not game:
            continue

        options, correct_option, explanation, _ = _extract_game_meta(game)

        # Normalize selected option letter
        selected_raw = ans.selected_option.strip()
        selected_letter = selected_raw[:1].upper() if selected_raw else ""
        is_correct = (selected_letter == correct_option.upper())

        # Record attempt
        attempt = GameAttempt(
            student_id=current_user.id,
            game_id=game.id,
            score=100.0 if is_correct else 0.0,
            choices_json={
                "selected_option": ans.selected_option,
                "correct_option": correct_option,
                "is_correct": is_correct
            },
            attempted_at=datetime.utcnow()
        )
        db.add(attempt)

        review.append(
            QuestionMistakeReview(
                game_id=game.id,
                question_number=idx + 1,
                scenario_text=game.scenario_text,
                options=options,
                selected_option=ans.selected_option,
                correct_option=correct_option,
                is_correct=is_correct,
                explanation=explanation
            )
        )

    db.commit()

    total_q = len(review)
    correct_count = sum(1 for r in review if r.is_correct)
    score_percentage = round((correct_count / total_q) * 100.0, 1) if total_q > 0 else 0.0

    # Gamification: Base +10 points + 2 points per correct decision = up to +30 points
    points_earned = 10 + (correct_count * 2)
    gamification_service.award_points(db, current_user.id, points_earned)

    # 6-stage Agentic Decision Engine update
    report = decision_engine.run_pipeline(
        db,
        current_user.id,
        "game_attempt",
        {"topic_id": req.topic_id, "score": score_percentage, "round_count": total_q}
    )

    return GameRoundSubmitOut(
        total_questions=total_q,
        correct_count=correct_count,
        score_percentage=score_percentage,
        points_earned=points_earned,
        new_eco_impact_score=report.get("eco_impact_score", 0.0),
        passed=(score_percentage >= 70.0),
        mistakes_count=total_q - correct_count,
        review=review
    )

@router.post("/generate", response_model=GameOut)
def generate_game(
    req: GameGenerateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Backward compatibility: generates or fetches 1 game scenario with 4 choices."""
    topic = db.query(Topic).filter(Topic.id == req.topic_id).first()
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")
        
    attempted_game_ids = [
        a.game_id for a in db.query(GameAttempt.game_id).filter(
            GameAttempt.student_id == current_user.id
        ).all()
    ]
    
    existing_unattempted = db.query(Game).filter(
        Game.topic_id == topic.id,
        Game.difficulty == (req.difficulty or "intermediate").lower(),
        ~Game.id.in_(attempted_game_ids) if attempted_game_ids else True
    ).first()
    
    if existing_unattempted:
        _, _, _, choices = _extract_game_meta(existing_unattempted)
        return {
            "id": existing_unattempted.id,
            "topic_id": topic.id,
            "topic_name": topic.name,
            "scenario_text": existing_unattempted.scenario_text,
            "difficulty": existing_unattempted.difficulty,
            "choices": choices
        }
        
    raw_game = gemini_service.generate_scenario_game(topic.name, req.difficulty or "intermediate")
    
    new_game = Game(
        topic_id=topic.id,
        scenario_text=raw_game["scenario"],
        difficulty=(req.difficulty or "intermediate").lower(),
        choices_json=raw_game,
        generated_at=datetime.utcnow()
    )
    db.add(new_game)
    db.commit()
    db.refresh(new_game)
    
    _, _, _, choices = _extract_game_meta(new_game)
    return {
        "id": new_game.id,
        "topic_id": topic.id,
        "topic_name": topic.name,
        "scenario_text": new_game.scenario_text,
        "difficulty": new_game.difficulty,
        "choices": choices
    }

@router.post("/{id}/attempt", response_model=GameAttemptOut)
def attempt_game(
    id: int,
    req: GameAttemptRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Backward compatibility: single scenario attempt."""
    if current_user.role != "student":
        raise HTTPException(status_code=400, detail="Only students can play scenario games")
        
    game = db.query(Game).filter(Game.id == id).first()
    if not game:
        raise HTTPException(status_code=404, detail="Game scenario not found")
        
    _, correct_option, explanation, choices = _extract_game_meta(game)
    if req.choice_index < 0 or req.choice_index >= len(choices):
        raise HTTPException(status_code=400, detail="Invalid choice index")
        
    chosen = choices[req.choice_index]
    chosen_text = chosen.get("text", "")
    is_correct = chosen.get("is_correct", False) or chosen_text.strip().startswith(correct_option)
    score_100 = 100.0 if is_correct else 20.0
    
    attempt = GameAttempt(
        student_id=current_user.id,
        game_id=game.id,
        score=score_100,
        choices_json={"selected_index": req.choice_index, "choice": chosen, "is_correct": is_correct},
        attempted_at=datetime.utcnow()
    )
    db.add(attempt)
    db.commit()
    db.refresh(attempt)
    
    points_earned = 15
    gamification_service.award_points(db, current_user.id, points_earned)
    
    report = decision_engine.run_pipeline(
        db,
        current_user.id,
        "game_attempt",
        {"game_id": game.id, "topic_id": game.topic_id, "score": score_100}
    )
    
    return {
        "attempt_id": attempt.id,
        "score": score_100,
        "choice_text": chosen_text,
        "consequence": chosen.get("consequence", explanation),
        "points_earned": points_earned,
        "new_eco_impact_score": report.get("eco_impact_score", 0.0)
    }
