from typing import List, Dict
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.learning import Topic
from app.models.quiz import QuizQuestion, QuizAttempt
from app.schemas.all_schemas import QuizGenerateRequest, QuizQuestionOut, QuizSubmitRequest, QuizSubmitOut
from app.core.security import get_current_user
from app.services.gemini_service import gemini_service
from app.services.gamification_service import gamification_service
from app.services.decision_engine import decision_engine

router = APIRouter(prefix="/quiz", tags=["AI Quiz Generator"])

@router.post("/generate", response_model=List[QuizQuestionOut])
def generate_quiz(
    req: QuizGenerateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    topic = db.query(Topic).filter(Topic.id == req.topic_id).first()
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")
        
    # Find question IDs previously attempted by this student to ensure NON-REPEATING questions
    past_attempts = db.query(QuizAttempt).filter(
        QuizAttempt.student_id == current_user.id,
        QuizAttempt.topic_id == topic.id
    ).all()
    
    seen_q_ids = set()
    for pa in past_attempts:
        if isinstance(pa.question_ids, list):
            seen_q_ids.update(pa.question_ids)
            
    # Check if we already have 5 unattempted questions in DB
    existing_unseen = db.query(QuizQuestion).filter(
        QuizQuestion.topic_id == topic.id,
        ~QuizQuestion.id.in_(seen_q_ids) if seen_q_ids else True
    ).limit(5).all()
    
    if len(existing_unseen) >= 5:
        return [
            {
                "id": q.id,
                "question_text": q.question_text,
                "options": q.options_json,
                "difficulty": q.difficulty
            }
            for q in existing_unseen
        ]
        
    # Otherwise generate new questions via Gemini (with fallback)
    past_questions_text = [
        q.question_text for q in db.query(QuizQuestion).filter(QuizQuestion.topic_id == topic.id).all()
    ]
    raw_questions = gemini_service.generate_quiz(
        topic.name,
        req.difficulty or "beginner",
        past_questions=past_questions_text
    )
    
    saved_questions = []
    for rq in raw_questions:
        # Avoid exact duplicate text
        exists = db.query(QuizQuestion).filter(
            QuizQuestion.topic_id == topic.id,
            QuizQuestion.question_text == rq["question"]
        ).first()
        if exists:
            saved_questions.append(exists)
            continue
            
        q_row = QuizQuestion(
            topic_id=topic.id,
            question_text=rq["question"],
            options_json=rq["options"],
            correct_option=rq["correct_option"].strip().upper()[:1],
            explanation=rq.get("explanation", ""),
            difficulty=req.difficulty or "beginner",
            generated_by="gemini",
            created_at=datetime.utcnow()
        )
        db.add(q_row)
        db.commit()
        db.refresh(q_row)
        saved_questions.append(q_row)
        
    return [
        {
            "id": q.id,
            "question_text": q.question_text,
            "options": q.options_json,
            "difficulty": q.difficulty
        }
        for q in saved_questions[:5]
    ]

@router.post("/submit", response_model=QuizSubmitOut)
def submit_quiz(
    req: QuizSubmitRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != "student":
        raise HTTPException(status_code=400, detail="Only students can submit quizzes")
        
    question_ids = [int(qid) for qid in req.answers.keys() if qid.isdigit()]
    questions = db.query(QuizQuestion).filter(QuizQuestion.id.in_(question_ids)).all()
    q_map = {q.id: q for q in questions}
    
    correct_count = 0
    explanations = {}
    correct_answers = {}
    
    for qid_str, user_ans in req.answers.items():
        if not qid_str.isdigit():
            continue
        qid = int(qid_str)
        q = q_map.get(qid)
        if not q:
            continue
            
        clean_user_ans = user_ans.strip().upper()[:1]
        correct_answers[str(qid)] = q.correct_option
        explanations[str(qid)] = q.explanation or f"The correct option is {q.correct_option}."
        if clean_user_ans == q.correct_option:
            correct_count += 1
            
    total = max(1, len(question_ids))
    score_percentage = round((correct_count / total) * 100.0, 1)
    
    attempt = QuizAttempt(
        student_id=current_user.id,
        topic_id=req.topic_id,
        question_ids=question_ids,
        answers_json=req.answers,
        score=score_percentage,
        attempted_at=datetime.utcnow()
    )
    db.add(attempt)
    db.commit()
    db.refresh(attempt)
    
    # Award +5 points per correct answer
    points_earned = correct_count * 5
    gamification_service.award_points(db, current_user.id, points_earned)
    
    # Trigger 6-stage Decision Engine
    report = decision_engine.run_pipeline(
        db,
        current_user.id,
        "quiz_submission",
        {"topic_id": req.topic_id, "score": score_percentage, "correct": correct_count}
    )
    
    return {
        "attempt_id": attempt.id,
        "score": score_percentage,
        "correct_count": correct_count,
        "total_questions": total,
        "explanations": explanations,
        "correct_answers": correct_answers,
        "points_earned": points_earned,
        "new_eco_impact_score": report.get("eco_impact_score", 0.0)
    }
