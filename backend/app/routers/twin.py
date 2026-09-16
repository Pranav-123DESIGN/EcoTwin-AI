from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.digital_twin import DigitalTwin
from app.models.gamification import AIRecommendation
from app.models.learning import Topic
from app.schemas.all_schemas import DigitalTwinOut, RecommendationOut, InterestsUpdate
from app.core.security import get_current_user
from app.services.decision_engine import decision_engine

router = APIRouter(prefix="/twin", tags=["Digital Twin"])

@router.get("/me", response_model=DigitalTwinOut)
def get_student_twin(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "student":
        raise HTTPException(status_code=400, detail="Digital Twin is only available for student accounts")
    twin = db.query(DigitalTwin).filter(DigitalTwin.student_id == current_user.id).first()
    if not twin:
        raise HTTPException(status_code=404, detail="Digital twin record not found")
    return twin

@router.put("/interests", response_model=DigitalTwinOut)
def update_interests(
    data: InterestsUpdate, 
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    if current_user.role != "student":
        raise HTTPException(status_code=400, detail="Digital Twin is only available for student accounts")
        
    twin = db.query(DigitalTwin).filter(DigitalTwin.student_id == current_user.id).first()
    if not twin:
        raise HTTPException(status_code=404, detail="Digital twin record not found")
        
    twin.interests = data.interests
    db.commit()
    db.refresh(twin)
    
    # Trigger recommendation pipeline for initial setup
    decision_engine.run_pipeline(db, current_user.id, "initial_registration", {"interests": data.interests})
    
    return twin

@router.get("/recommendation", response_model=RecommendationOut)
def get_recommendation(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "student":
        raise HTTPException(status_code=400, detail="Recommendations are only generated for students")
        
    # Get active recommendation
    rec = db.query(AIRecommendation).filter(
        AIRecommendation.student_id == current_user.id,
        AIRecommendation.acted_on == False
    ).order_by(AIRecommendation.id.desc()).first()
    
    if not rec:
        # Trigger pipeline to produce fresh recommendation
        res = decision_engine.run_pipeline(db, current_user.id, "request_recommendation", {})
        rec = db.query(AIRecommendation).filter(
            AIRecommendation.student_id == current_user.id
        ).order_by(AIRecommendation.id.desc()).first()
        
    topic_name = None
    if rec and rec.topic_id:
        t = db.query(Topic).filter(Topic.id == rec.topic_id).first()
        if t:
            topic_name = t.name
            
    return {
        "id": rec.id if rec else 0,
        "student_id": current_user.id,
        "topic_id": rec.topic_id if rec else None,
        "topic_name": topic_name,
        "recommended_action": rec.recommended_action if rec else "lesson",
        "reason_text": rec.reason_text if rec else "Explore foundational sustainability modules.",
        "target_id": rec.target_id if rec else None,
        "created_at": rec.created_at,
        "acted_on": rec.acted_on
    }
