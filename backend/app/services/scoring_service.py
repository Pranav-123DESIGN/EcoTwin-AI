from datetime import datetime, timedelta
from typing import Dict, List, Tuple, Optional
from sqlalchemy.orm import Session
from app.models.digital_twin import DigitalTwin
from app.models.learning import LessonCompletion, Topic
from app.models.games import GameAttempt
from app.models.quiz import QuizAttempt
from app.models.activities import RealActivity
from app.models.challenges import Challenge, ChallengeCompletion

class ScoringService:
    @staticmethod
    def calculate_knowledge_component(db: Session, student_id: int, twin: Optional[DigitalTwin] = None) -> Tuple[float, Dict[str, float]]:
        """
        Calculates topic-level and overall Knowledge (K) score (0-100).
        Aggregates quiz attempts and post-lesson tests per topic.
        Preserves existing baseline knowledge (or defaults to 40.0 baseline) for unpracticed topics.
        """
        topics = db.query(Topic).all()
        topic_scores: Dict[str, float] = {}
        
        # Existing knowledge baseline from twin if available
        existing_knowledge = {}
        if twin and twin.knowledge_json and isinstance(twin.knowledge_json, dict):
            existing_knowledge = twin.knowledge_json
        elif not twin:
            t_record = db.query(DigitalTwin).filter(DigitalTwin.student_id == student_id).first()
            if t_record and t_record.knowledge_json and isinstance(t_record.knowledge_json, dict):
                existing_knowledge = t_record.knowledge_json
        
        for topic in topics:
            # Get quiz scores for this topic
            quiz_attempts = db.query(QuizAttempt).filter(
                QuizAttempt.student_id == student_id,
                QuizAttempt.topic_id == topic.id
            ).all()
            
            # Get lesson completions for this topic
            lesson_comps = db.query(LessonCompletion).join(LessonCompletion.module).filter(
                LessonCompletion.student_id == student_id,
                LessonCompletion.module.has(topic_id=topic.id)
            ).all()
            
            scores = []
            for qa in quiz_attempts:
                scores.append(float(qa.score))
            for lc in lesson_comps:
                if lc.post_test_score is not None:
                    scores.append(float(lc.post_test_score))
                else:
                    scores.append(70.0) # default baseline for reading lesson
                    
            if scores:
                avg_topic_score = sum(scores) / len(scores)
            else:
                # Unpracticed topic: preserve existing non-zero baseline or give realistic 40.0 default
                prior_val = existing_knowledge.get(topic.name, 0.0)
                avg_topic_score = prior_val if prior_val > 0 else 40.0
                
            topic_scores[topic.name] = round(min(100.0, max(0.0, avg_topic_score)), 1)
            
        # Overall K is average across all 5 topics
        if topic_scores:
            overall_k = sum(topic_scores.values()) / len(topic_scores)
        else:
            overall_k = 40.0
            
        return round(overall_k, 2), topic_scores

    @staticmethod
    def calculate_game_component(db: Session, student_id: int) -> float:
        """
        Calculates Game (G) score (0-100).
        Average score achieved across all scenario game attempts.
        """
        attempts = db.query(GameAttempt).filter(GameAttempt.student_id == student_id).all()
        if not attempts:
            return 0.0
        avg_score = sum(a.score for a in attempts) / len(attempts)
        return round(min(100.0, max(0.0, avg_score)), 2)

    @staticmethod
    def calculate_challenge_component(db: Session, student_id: int) -> float:
        """
        Calculates Challenge (C) score (0-100).
        Percentage of total available challenges completed.
        """
        total_challenges = db.query(Challenge).count()
        if total_challenges == 0:
            return 100.0
        completed_count = db.query(ChallengeCompletion).filter(
            ChallengeCompletion.student_id == student_id
        ).count()
        ratio = (completed_count / total_challenges) * 100.0
        return round(min(100.0, max(0.0, ratio)), 2)

    @staticmethod
    def calculate_real_activity_component(db: Session, student_id: int) -> float:
        """
        Calculates Real-World Activity (R) component (0-100).
        Based on teacher-approved activities (e.g. 5 approved activities = 100%).
        """
        approved_count = db.query(RealActivity).filter(
            RealActivity.student_id == student_id,
            RealActivity.status == "approved"
        ).count()
        # Normalized: 5 approved activities = 100 points (20 pts per approved activity)
        score = min(100.0, approved_count * 20.0)
        return round(score, 2)

    @staticmethod
    def calculate_consistency_component(db: Session, student_id: int) -> float:
        """
        Calculates Consistency (S) score (0-100) based on streak & recency of activity.
        """
        twin = db.query(DigitalTwin).filter(DigitalTwin.student_id == student_id).first()
        if not twin or not twin.last_active_at:
            return 50.0  # default baseline
            
        now = datetime.utcnow()
        days_inactive = (now - twin.last_active_at).total_seconds() / 86400.0
        
        if days_inactive < 1.0:
            # Active today
            return min(100.0, (twin.consistency_score or 50.0) + 5.0)
        elif days_inactive <= 3.0:
            return twin.consistency_score or 50.0
        else:
            # Decays with inactivity
            decay = (days_inactive - 3.0) * 10.0
            return max(10.0, (twin.consistency_score or 50.0) - decay)

    @classmethod
    def recompute_and_update_twin(cls, db: Session, student_id: int) -> DigitalTwin:
        """
        Recomputes the complete Eco Impact Score and Digital Twin parameters:
        Eco Impact Score = 0.30·K + 0.20·G + 0.20·C + 0.20·R + 0.10·S
        Persists changes and returns the updated DigitalTwin model.
        """
        twin = db.query(DigitalTwin).filter(DigitalTwin.student_id == student_id).first()
        if not twin:
            return None
            
        # 1. K Knowledge
        k_score, topic_scores = cls.calculate_knowledge_component(db, student_id, twin)
        
        # 2. G Game
        g_score = cls.calculate_game_component(db, student_id)
        
        # 3. C Challenges
        c_score = cls.calculate_challenge_component(db, student_id)
        
        # 4. R Real-world Activities
        r_score = cls.calculate_real_activity_component(db, student_id)
        
        # 5. S Consistency
        s_score = cls.calculate_consistency_component(db, student_id)
        
        # Exact Eco Impact Formula (Section 4.2)
        eco_impact = (0.30 * k_score) + (0.20 * g_score) + (0.20 * c_score) + (0.20 * r_score) + (0.10 * s_score)
        eco_impact = round(min(100.0, max(0.0, eco_impact)), 1)
        
        # Identify weak and strong topics
        weak = [t for t, sc in topic_scores.items() if sc < 50.0]
        strong = [t for t, sc in topic_scores.items() if sc >= 75.0]
        
        # Engagement score (derived from overall completed lessons and activities)
        comp_count = db.query(LessonCompletion).filter(LessonCompletion.student_id == student_id).count()
        game_count = db.query(GameAttempt).filter(GameAttempt.student_id == student_id).count()
        quiz_count = db.query(QuizAttempt).filter(QuizAttempt.student_id == student_id).count()
        engagement = min(100.0, (comp_count * 10) + (game_count * 10) + (quiz_count * 10))
        
        # Update twin record
        twin.knowledge_json = topic_scores
        twin.weak_topics = weak
        twin.strong_topics = strong
        twin.consistency_score = round(s_score, 1)
        twin.engagement_score = round(engagement, 1)
        twin.eco_impact_score = eco_impact
        twin.last_active_at = datetime.utcnow()
        twin.updated_at = datetime.utcnow()
        
        db.commit()
        db.refresh(twin)
        return twin

scoring_service = ScoringService()
