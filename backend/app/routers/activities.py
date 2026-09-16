from typing import List, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.learning import Topic
from app.models.activities import RealActivity
from app.schemas.all_schemas import ActivityOut
from app.core.security import get_current_user
from app.core.file_storage import save_upload_file

router = APIRouter(prefix="/activities", tags=["Real-World Activities"])

@router.post("", response_model=ActivityOut)
def submit_activity(
    topic_id: int = Form(...),
    description: str = Form(...),
    title: Optional[str] = Form(None),
    proof_file: Optional[UploadFile] = File(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != "student":
        raise HTTPException(status_code=400, detail="Only students can submit real-world activities")
        
    topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")
        
    proof_url = None
    if proof_file and proof_file.filename:
        proof_url = save_upload_file(proof_file)
        
    activity = RealActivity(
        student_id=current_user.id,
        topic_id=topic_id,
        title=title or f"{topic.name} Real-World Action",
        description=description,
        proof_url=proof_url,
        status="pending",
        submitted_at=datetime.utcnow()
    )
    db.add(activity)
    db.commit()
    db.refresh(activity)
    
    return {
        "id": activity.id,
        "student_id": activity.student_id,
        "student_name": current_user.name,
        "topic_id": activity.topic_id,
        "topic_name": topic.name,
        "title": activity.title,
        "description": activity.description,
        "proof_url": activity.proof_url,
        "status": activity.status,
        "feedback": activity.feedback,
        "submitted_at": activity.submitted_at,
        "reviewed_at": activity.reviewed_at
    }

@router.get("/me", response_model=List[ActivityOut])
def get_my_activities(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    acts = db.query(RealActivity).filter(
        RealActivity.student_id == current_user.id
    ).order_by(RealActivity.submitted_at.desc()).all()
    
    results = []
    for a in acts:
        results.append({
            "id": a.id,
            "student_id": a.student_id,
            "student_name": current_user.name,
            "topic_id": a.topic_id,
            "topic_name": a.topic.name if a.topic else "General",
            "title": a.title,
            "description": a.description,
            "proof_url": a.proof_url,
            "status": a.status,
            "feedback": a.feedback,
            "submitted_at": a.submitted_at,
            "reviewed_at": a.reviewed_at
        })
    return results
