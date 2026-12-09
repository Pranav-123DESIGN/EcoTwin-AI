from typing import List, Optional
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import desc
from app.database import get_db
from app.models.user import User
from app.models.digital_twin import DigitalTwin
from app.models.gamification import Badge, StudentBadge
from app.schemas.all_schemas import BadgeOut, LeaderboardEntry
from app.core.security import get_current_user

router = APIRouter(tags=["Gamification"])

from app.services.gamification_service import gamification_service

@router.get("/badges/me", response_model=List[BadgeOut])
def get_my_badges(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role == "student":
        gamification_service.evaluate_badges(db, current_user.id)
        
    all_badges = db.query(Badge).all()
    student_badges = db.query(StudentBadge).filter(StudentBadge.student_id == current_user.id).all()
    earned_map = {sb.badge_id: sb.earned_at for sb in student_badges}
    
    results = []
    for b in all_badges:
        results.append({
            "id": b.id,
            "name": b.name,
            "description": b.description,
            "icon_url": b.icon_url,
            "rule_key": b.rule_key,
            "earned": b.id in earned_map,
            "earned_at": earned_map.get(b.id)
        })
    return results

@router.get("/leaderboard", response_model=List[LeaderboardEntry])
def get_leaderboard(
    scope: Optional[str] = "global",
    limit: int = 50,
    db: Session = Depends(get_db)
):
    twins = db.query(DigitalTwin).join(DigitalTwin.user).order_by(
        desc(DigitalTwin.points),
        desc(DigitalTwin.eco_impact_score)
    ).limit(limit).all()
    
    results = []
    for rank, twin in enumerate(twins, start=1):
        results.append({
            "rank": rank,
            "student_id": twin.student_id,
            "name": twin.user.name if twin.user else f"Student #{twin.student_id}",
            "points": twin.points or 0,
            "level": twin.level or 1,
            "eco_impact_score": twin.eco_impact_score or 0.0
        })
    return results
