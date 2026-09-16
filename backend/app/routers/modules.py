from typing import List, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.learning import Module, Topic, LessonCompletion
from app.schemas.all_schemas import ModuleOut, LessonCompleteRequest, TopicOut
from app.core.security import get_current_user
from app.services.gamification_service import gamification_service
from app.services.decision_engine import decision_engine
from app.services.gemini_service import gemini_service

router = APIRouter(tags=["Learning Modules"])

@router.get("/topics", response_model=List[TopicOut])
def list_topics(db: Session = Depends(get_db)):
    return db.query(Topic).all()

@router.get("/modules", response_model=List[ModuleOut])
def list_modules(
    topic_id: Optional[int] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Module)
    if topic_id:
        query = query.filter(Module.topic_id == topic_id)
        
    modules = query.all()
    
    # Check completed modules for this user
    completed_ids = set()
    if current_user.role == "student":
        comps = db.query(LessonCompletion.module_id).filter(
            LessonCompletion.student_id == current_user.id
        ).all()
        completed_ids = {c[0] for c in comps}
        
    results = []
    for m in modules:
        results.append({
            "id": m.id,
            "topic_id": m.topic_id,
            "topic_name": m.topic.name if m.topic else None,
            "title": m.title,
            "content_text": m.content_text,
            "media_url": m.media_url,
            "ai_summary": m.ai_summary,
            "difficulty": m.difficulty,
            "completed": m.id in completed_ids
        })
    return results

@router.get("/modules/{id}", response_model=ModuleOut)
def get_module(id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    m = db.query(Module).filter(Module.id == id).first()
    if not m:
        raise HTTPException(status_code=404, detail="Module not found")
        
    # Generate AI summary if missing
    if not m.ai_summary:
        summary = gemini_service.summarize_lesson(m.content_text)
        m.ai_summary = summary
        db.commit()
        db.refresh(m)
        
    completed = False
    if current_user.role == "student":
        comp = db.query(LessonCompletion).filter(
            LessonCompletion.student_id == current_user.id,
            LessonCompletion.module_id == id
        ).first()
        completed = comp is not None
        
    return {
        "id": m.id,
        "topic_id": m.topic_id,
        "topic_name": m.topic.name if m.topic else None,
        "title": m.title,
        "content_text": m.content_text,
        "media_url": m.media_url,
        "ai_summary": m.ai_summary,
        "difficulty": m.difficulty,
        "completed": completed
    }

@router.post("/modules/{id}/complete")
def complete_module(
    id: int,
    req: LessonCompleteRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != "student":
        raise HTTPException(status_code=400, detail="Only students can complete lessons")
        
    m = db.query(Module).filter(Module.id == id).first()
    if not m:
        raise HTTPException(status_code=404, detail="Module not found")
        
    # Check if already completed
    existing = db.query(LessonCompletion).filter(
        LessonCompletion.student_id == current_user.id,
        LessonCompletion.module_id == id
    ).first()
    
    if not existing:
        comp = LessonCompletion(
            student_id=current_user.id,
            module_id=id,
            pre_test_score=req.pre_test_score,
            post_test_score=req.post_test_score,
            completed_at=datetime.utcnow()
        )
        db.add(comp)
        db.commit()
        
        # Award +10 points for lesson completion
        gamification_service.award_points(db, current_user.id, 10)
    else:
        existing.post_test_score = req.post_test_score
        db.commit()
        
    # Trigger 6-stage Agentic Decision Engine!
    engine_report = decision_engine.run_pipeline(
        db,
        current_user.id,
        "lesson_completion",
        {"module_id": id, "topic_id": m.topic_id, "score": req.post_test_score}
    )
    
    return {
        "message": "Module completed successfully",
        "points_earned": 10 if not existing else 0,
        "engine_report": engine_report
    }
