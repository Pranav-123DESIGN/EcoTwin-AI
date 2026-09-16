from typing import List
from datetime import datetime, date
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.challenges import Challenge, ChallengeCompletion
from app.schemas.all_schemas import ChallengeOut
from app.core.security import get_current_user
from app.services.gamification_service import gamification_service
from app.services.decision_engine import decision_engine

router = APIRouter(prefix="/challenges", tags=["Challenges"])

@router.get("/active", response_model=List[ChallengeOut])
def get_active_challenges(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    challenges = db.query(Challenge).all()
    
    completed_ids = set()
    if current_user.role == "student":
        comps = db.query(ChallengeCompletion.challenge_id).filter(
            ChallengeCompletion.student_id == current_user.id
        ).all()
        completed_ids = {c[0] for c in comps}
        
    results = []
    for c in challenges:
        results.append({
            "id": c.id,
            "title": c.title,
            "description": c.description,
            "topic_id": c.topic_id,
            "topic_name": c.topic.name if c.topic else "Sustainability Quest",
            "frequency": c.frequency,
            "points_reward": c.points_reward,
            "completed": c.id in completed_ids
        })
    return results

@router.post("/{id}/complete")
def complete_challenge(
    id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != "student":
        raise HTTPException(status_code=400, detail="Only students can complete challenges")
        
    challenge = db.query(Challenge).filter(Challenge.id == id).first()
    if not challenge:
        raise HTTPException(status_code=404, detail="Challenge not found")
        
    existing = db.query(ChallengeCompletion).filter(
        ChallengeCompletion.student_id == current_user.id,
        ChallengeCompletion.challenge_id == id
    ).first()
    
    if existing:
        return {"message": "Challenge already completed", "points_earned": 0}
        
    comp = ChallengeCompletion(
        student_id=current_user.id,
        challenge_id=id,
        completed_at=datetime.utcnow()
    )
    db.add(comp)
    db.commit()
    
    # Award reward points
    pts = challenge.points_reward or 20
    gamification_service.award_points(db, current_user.id, pts)
    
    # Trigger 6-stage Decision Engine
    report = decision_engine.run_pipeline(
        db,
        current_user.id,
        "challenge_completion",
        {"challenge_id": id, "points": pts}
    )
    
    return {
        "message": f"Congratulations! You completed '{challenge.title}'",
        "points_earned": pts,
        "engine_report": report
    }
