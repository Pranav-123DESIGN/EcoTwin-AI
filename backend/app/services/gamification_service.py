from sqlalchemy.orm import Session
from datetime import datetime
from typing import List
from app.models.digital_twin import DigitalTwin
from app.models.gamification import Badge, StudentBadge
from app.models.learning import LessonCompletion, Topic
from app.models.quiz import QuizAttempt
from app.models.games import GameAttempt
from app.models.activities import RealActivity

LEVEL_THRESHOLDS = [
    (1, 0, 100),
    (2, 101, 300),
    (3, 301, 700),
    (4, 701, 1200),
    (5, 1201, 999999),
]

class GamificationService:
    @staticmethod
    def calculate_level(points: int) -> int:
        for lvl, low, high in LEVEL_THRESHOLDS:
            if low <= points <= high:
                return lvl
        return 5

    @classmethod
    def award_points(cls, db: Session, student_id: int, points_to_add: int) -> int:
        twin = db.query(DigitalTwin).filter(DigitalTwin.student_id == student_id).first()
        if not twin:
            return 0
        twin.points = (twin.points or 0) + points_to_add
        twin.level = cls.calculate_level(twin.points)
        db.commit()
        db.refresh(twin)
        
        # Check badge eligibility whenever points are awarded
        cls.evaluate_badges(db, student_id)
        return twin.points

    @classmethod
    def evaluate_badges(cls, db: Session, student_id: int) -> List[Badge]:
        """
        Evaluates rules for all badges and unlocks any newly earned badges for the student.
        """
        twin = db.query(DigitalTwin).filter(DigitalTwin.student_id == student_id).first()
        if not twin:
            return []
            
        all_badges = db.query(Badge).all()
        earned_badge_ids = {
            sb.badge_id for sb in db.query(StudentBadge).filter(StudentBadge.student_id == student_id).all()
        }
        
        newly_earned = []
        
        # Count stats
        quiz_master_count = db.query(QuizAttempt).filter(
            QuizAttempt.student_id == student_id,
            QuizAttempt.score >= 90.0
        ).count()
        
        approved_activities_count = db.query(RealActivity).filter(
            RealActivity.student_id == student_id,
            RealActivity.status == "approved"
        ).count()
        
        for badge in all_badges:
            if badge.id in earned_badge_ids:
                continue
                
            is_earned = False
            rk = badge.rule_key.lower()
            
            if rk == "quiz_master" and quiz_master_count >= 3:
                is_earned = True
            elif rk == "eco_activist" and approved_activities_count >= 5:
                is_earned = True
            elif rk == "streak_5" and (twin.consistency_score or 0) >= 70:
                is_earned = True
            elif rk in ["waste_warrior", "water_guardian", "energy_saver", "climate_pioneer", "biodiversity_champion"]:
                topic_kw_map = {
                    "waste_warrior": "Waste Management",
                    "water_guardian": "Water Conservation",
                    "energy_saver": "Energy Conservation",
                    "climate_pioneer": "Climate Change",
                    "biodiversity_champion": "Biodiversity"
                }
                t_name = topic_kw_map.get(rk)
                if t_name:
                    topic = db.query(Topic).filter(Topic.name == t_name).first()
                    if topic:
                        # Has completed at least 1 lesson and 1 quiz or game
                        has_lesson = db.query(LessonCompletion).join(LessonCompletion.module).filter(
                            LessonCompletion.student_id == student_id,
                            LessonCompletion.module.has(topic_id=topic.id)
                        ).first() is not None
                        
                        has_quiz = db.query(QuizAttempt).filter(
                            QuizAttempt.student_id == student_id,
                            QuizAttempt.topic_id == topic.id
                        ).first() is not None
                        
                        # Check if topic mastery >= 75% OR completed at least 1 lesson and 1 quiz
                        topic_mastery = (twin.knowledge_json or {}).get(t_name, 0.0) if twin else 0.0
                        if topic_mastery >= 75.0 or (has_lesson and has_quiz):
                            is_earned = True
                            
            if is_earned:
                new_sb = StudentBadge(
                    student_id=student_id,
                    badge_id=badge.id,
                    earned_at=datetime.utcnow()
                )
                db.add(new_sb)
                newly_earned.append(badge)
                
        if newly_earned:
            db.commit()
            
        return newly_earned

gamification_service = GamificationService()
