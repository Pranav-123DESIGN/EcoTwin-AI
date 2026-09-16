from typing import List, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import desc
from app.database import get_db
from app.models.user import User
from app.models.digital_twin import DigitalTwin
from app.models.activities import RealActivity
from app.models.learning import LessonCompletion
from app.models.quiz import QuizAttempt
from app.models.games import GameAttempt
from app.schemas.all_schemas import TeacherDashboardOut, ActivityOut, ActivityReviewRequest, DigitalTwinOut, LeaderboardEntry
from app.core.security import get_current_user, require_role
from app.services.gamification_service import gamification_service
from app.services.decision_engine import decision_engine

router = APIRouter(prefix="/teacher", tags=["Teacher Analytics & Review"])

@router.get("/dashboard", response_model=TeacherDashboardOut)
def get_teacher_dashboard(
    current_user: User = Depends(require_role("teacher")),
    db: Session = Depends(get_db)
):
    students = db.query(User).filter(User.role == "student").all()
    total_students = len(students)
    
    twins = db.query(DigitalTwin).all()
    avg_eco_impact = 0.0
    if twins:
        avg_eco_impact = round(sum(t.eco_impact_score or 0 for t in twins) / len(twins), 1)
        
    pending_count = db.query(RealActivity).filter(RealActivity.status == "pending").count()
    
    # Calculate weak topic distribution across class
    weak_dist = {}
    for twin in twins:
        for wt in (twin.weak_topics or []):
            weak_dist[wt] = weak_dist.get(wt, 0) + 1
            
    # Top students
    top_twins = db.query(DigitalTwin).join(DigitalTwin.user).order_by(
        desc(DigitalTwin.points),
        desc(DigitalTwin.eco_impact_score)
    ).limit(5).all()
    
    top_students = []
    for rank, twin in enumerate(top_twins, start=1):
        top_students.append({
            "rank": rank,
            "student_id": twin.student_id,
            "name": twin.user.name if twin.user else f"Student #{twin.student_id}",
            "points": twin.points or 0,
            "level": twin.level or 1,
            "eco_impact_score": twin.eco_impact_score or 0.0
        })
        
    return {
        "total_students": total_students,
        "avg_eco_impact": avg_eco_impact,
        "pending_activities_count": pending_count,
        "weak_topic_distribution": weak_dist,
        "top_students": top_students
    }

@router.get("/pending-students", response_model=List[dict])
def get_pending_students(
    current_user: User = Depends(require_role("teacher")),
    db: Session = Depends(get_db)
):
    pending = db.query(User).filter(User.is_approved == False, User.role == "student").all()
    return [{"id": u.id, "name": u.name, "email": u.email, "created_at": u.created_at} for u in pending]

@router.put("/approve-student/{user_id}")
def approve_student(
    user_id: int,
    current_user: User = Depends(require_role("teacher")),
    db: Session = Depends(get_db)
):
    student = db.query(User).filter(User.id == user_id, User.role == "student").first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
        
    student.is_approved = True
    db.commit()
    return {"message": "Student approved successfully", "user_id": user_id}

from app.models.challenges import ChallengeCompletion
from app.models.gamification import StudentBadge, AIRecommendation
from app.models.mentor import MentorChat

@router.delete("/reject-student/{user_id}")
def reject_student(
    user_id: int,
    current_user: User = Depends(require_role("teacher")),
    db: Session = Depends(get_db)
):
    try:
        student = db.query(User).filter(User.id == user_id, User.role == "student").first()
        if not student:
            raise HTTPException(status_code=404, detail="Student not found")
            
        # Synchronize session = False for bulk deletes to avoid SQLAlchemy evaluation errors
        db.query(DigitalTwin).filter(DigitalTwin.student_id == student.id).delete(synchronize_session=False)
        db.query(GameAttempt).filter(GameAttempt.student_id == student.id).delete(synchronize_session=False)
        db.query(QuizAttempt).filter(QuizAttempt.student_id == student.id).delete(synchronize_session=False)
        db.query(LessonCompletion).filter(LessonCompletion.student_id == student.id).delete(synchronize_session=False)
        db.query(RealActivity).filter(RealActivity.student_id == student.id).delete(synchronize_session=False)
        db.query(ChallengeCompletion).filter(ChallengeCompletion.student_id == student.id).delete(synchronize_session=False)
        db.query(StudentBadge).filter(StudentBadge.student_id == student.id).delete(synchronize_session=False)
        db.query(AIRecommendation).filter(AIRecommendation.student_id == student.id).delete(synchronize_session=False)
        db.query(MentorChat).filter(MentorChat.student_id == student.id).delete(synchronize_session=False)

        db.delete(student)
        db.commit()
        return {"message": "Student rejected and removed successfully", "user_id": user_id}
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Failed to reject student: {str(e)}")


@router.get("/activities", response_model=List[ActivityOut])
def get_activity_review_queue(
    status: Optional[str] = "pending",
    current_user: User = Depends(require_role("teacher")),
    db: Session = Depends(get_db)
):
    query = db.query(RealActivity)
    if status:
        query = query.filter(RealActivity.status == status)
    acts = query.order_by(RealActivity.submitted_at.desc()).all()
    
    results = []
    for a in acts:
        results.append({
            "id": a.id,
            "student_id": a.student_id,
            "student_name": a.student.name if a.student else f"Student #{a.student_id}",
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

@router.patch("/activities/{id}", response_model=ActivityOut)
def review_activity(
    id: int,
    req: ActivityReviewRequest,
    current_user: User = Depends(require_role("teacher")),
    db: Session = Depends(get_db)
):
    activity = db.query(RealActivity).filter(RealActivity.id == id).first()
    if not activity:
        raise HTTPException(status_code=404, detail="Activity submission not found")
        
    activity.status = req.status.lower()
    activity.feedback = req.feedback
    activity.teacher_id = current_user.id
    activity.reviewed_at = datetime.utcnow()
    db.commit()
    db.refresh(activity)
    
    # If approved, award points (+25 pts) and trigger Agentic Decision Engine!
    if activity.status == "approved":
        gamification_service.award_points(db, activity.student_id, 25)
        decision_engine.run_pipeline(
            db,
            activity.student_id,
            "activity_approved",
            {"activity_id": activity.id, "topic_id": activity.topic_id}
        )
        
    return {
        "id": activity.id,
        "student_id": activity.student_id,
        "student_name": activity.student.name if activity.student else f"Student #{activity.student_id}",
        "topic_id": activity.topic_id,
        "topic_name": activity.topic.name if activity.topic else "General",
        "title": activity.title,
        "description": activity.description,
        "proof_url": activity.proof_url,
        "status": activity.status,
        "feedback": activity.feedback,
        "submitted_at": activity.submitted_at,
        "reviewed_at": activity.reviewed_at
    }

@router.get("/students/{id}")
def get_student_drilldown(
    id: int,
    current_user: User = Depends(require_role("teacher")),
    db: Session = Depends(get_db)
):
    student = db.query(User).filter(User.id == id, User.role == "student").first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
        
    twin = db.query(DigitalTwin).filter(DigitalTwin.student_id == id).first()
    completions = db.query(LessonCompletion).filter(LessonCompletion.student_id == id).all()
    quizzes = db.query(QuizAttempt).filter(QuizAttempt.student_id == id).all()
    games = db.query(GameAttempt).filter(GameAttempt.student_id == id).all()
    activities = db.query(RealActivity).filter(RealActivity.student_id == id).all()
    
    return {
        "student": {
            "id": student.id,
            "name": student.name,
            "email": student.email,
            "created_at": student.created_at
        },
        "digital_twin": {
            "eco_impact_score": twin.eco_impact_score if twin else 0,
            "points": twin.points if twin else 0,
            "level": twin.level if twin else 1,
            "knowledge_json": twin.knowledge_json if twin else {},
            "weak_topics": twin.weak_topics if twin else [],
            "strong_topics": twin.strong_topics if twin else [],
            "consistency_score": twin.consistency_score if twin else 0,
            "engagement_score": twin.engagement_score if twin else 0,
            "interests": twin.interests if twin else []
        },
        "counts": {
            "lessons_completed": len(completions),
            "quizzes_taken": len(quizzes),
            "games_played": len(games),
            "activities_submitted": len(activities),
            "activities_approved": sum(1 for a in activities if a.status == "approved")
        }
    }
