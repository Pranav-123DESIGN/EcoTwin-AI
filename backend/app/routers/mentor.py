from typing import List
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.digital_twin import DigitalTwin
from app.models.mentor import MentorChat
from app.models.learning import LessonCompletion
from app.schemas.all_schemas import MentorChatRequest, MentorChatOut
from app.core.security import get_current_user
from app.services.gemini_service import gemini_service

router = APIRouter(prefix="/mentor", tags=["AI Eco Mentor"])

@router.post("/chat", response_model=MentorChatOut)
def chat_with_mentor(
    req: MentorChatRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not req.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")
        
    weak_topics = []
    recent_summary = "Student is actively exploring environmental sustainability."
    
    if current_user.role == "student":
        twin = db.query(DigitalTwin).filter(DigitalTwin.student_id == current_user.id).first()
        if twin:
            weak_topics = twin.weak_topics or []
            comp_count = db.query(LessonCompletion).filter(
                LessonCompletion.student_id == current_user.id
            ).count()
            knowledge_str = ", ".join([f"{k}: {v}%" for k, v in (twin.knowledge_json or {}).items()])
            recent_summary = (
                f"Student Level: {twin.level}, Total Points: {twin.points} pts, "
                f"Authoritative Eco Impact Score: {twin.eco_impact_score}/100, "
                f"Completed Lessons: {comp_count}, "
                f"Domain Mastery: [{knowledge_str}]."
            )
            
    response_text = gemini_service.chat_mentor(
        req.message,
        weak_topics=weak_topics,
        recent_summary=recent_summary
    )
    
    chat_log = MentorChat(
        student_id=current_user.id,
        message=req.message,
        response=response_text,
        created_at=datetime.utcnow()
    )
    db.add(chat_log)
    db.commit()
    db.refresh(chat_log)
    
    return chat_log

@router.get("/history", response_model=List[MentorChatOut])
def get_mentor_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(MentorChat).filter(
        MentorChat.student_id == current_user.id
    ).order_by(MentorChat.created_at.asc()).limit(50).all()
