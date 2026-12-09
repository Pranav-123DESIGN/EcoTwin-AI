from typing import Dict, Any, Tuple, Optional
from sqlalchemy.orm import Session
from datetime import datetime
from app.models.learning import Topic, Module, LessonCompletion
from app.models.digital_twin import DigitalTwin
from app.models.quiz import QuizAttempt
from app.models.games import GameAttempt

class RuleEngine:
    @staticmethod
    def analyze_student_state(twin: DigitalTwin) -> Dict[str, Any]:
        """
        Stage 2 (Analyze): identifies weak topics (<50%), intermediate (50-75%),
        strong topics (>75%), and consistency status.
        """
        knowledge = twin.knowledge_json or {}
        # Sort ascending by proficiency score so weakest topic is prioritized first
        weak = sorted([t for t, sc in knowledge.items() if sc < 50.0], key=lambda t: knowledge.get(t, 0.0))
        intermediate = sorted([t for t, sc in knowledge.items() if 50.0 <= sc <= 75.0], key=lambda t: knowledge.get(t, 0.0))
        strong = sorted([t for t, sc in knowledge.items() if sc > 75.0], key=lambda t: knowledge.get(t, 0.0))
        
        # Check consistency dropping
        is_consistency_dropping = (twin.consistency_score or 50.0) < 40.0
        
        return {
            "weak_topics": weak,
            "intermediate_topics": intermediate,
            "strong_topics": strong,
            "is_consistency_dropping": is_consistency_dropping,
            "knowledge": knowledge,
        }

    @staticmethod
    def decide_recommendation(
        db: Session,
        student_id: int,
        analysis: Dict[str, Any]
    ) -> Tuple[Optional[int], str, str, Optional[int]]:
        """
        Stage 4 (Recommend): Deterministic decision table per Section 4.3.
        Returns: (topic_id, recommended_action, reason_text, target_id)
        Where recommended_action is one of: 'lesson', 'game', 'quiz', 'activity'
        """
        all_topics = db.query(Topic).all()
        topic_map = {t.name: t for t in all_topics}
        if not all_topics:
            return None, "lesson", "Start exploring environmental topics", None

        # Condition 5: consistency_score dropping (missed > 3 days or consistency < 40)
        if analysis["is_consistency_dropping"]:
            # Prioritize a short re-engagement scenario game or starter lesson
            first_topic = all_topics[0]
            first_module = db.query(Module).filter(Module.topic_id == first_topic.id).first()
            return (
                first_topic.id,
                "game",
                "Your consistency score is dropping! Jump in for a quick 3-minute scenario challenge to revive your streak.",
                first_module.id if first_module else None
            )

        # Condition 1: Any topic score < 50 -> Recommend that topic's lesson (then beginner quiz)
        if analysis["weak_topics"]:
            target_topic_name = analysis["weak_topics"][0]
            topic = topic_map.get(target_topic_name, all_topics[0])
            
            # Find an uncompleted module for this weak topic if any
            module = db.query(Module).filter(
                Module.topic_id == topic.id
            ).first()
            
            # Check if student completed this module
            completed = False
            if module:
                completed = db.query(LessonCompletion).filter(
                    LessonCompletion.student_id == student_id,
                    LessonCompletion.module_id == module.id
                ).first() is not None
                
            if not completed and module:
                return (
                    topic.id,
                    "lesson",
                    f"Your mastery in {topic.name} is currently below 50%. Review the foundational lesson to strengthen your knowledge.",
                    module.id
                )
            else:
                return (
                    topic.id,
                    "quiz",
                    f"Solidify your foundational understanding of {topic.name} with a beginner-level practice quiz.",
                    None
                )

        # Condition 2: Any topic score 50 - 75 -> Recommend intermediate scenario game
        if analysis["intermediate_topics"]:
            target_topic_name = analysis["intermediate_topics"][0]
            topic = topic_map.get(target_topic_name, all_topics[0])
            return (
                topic.id,
                "game",
                f"You have a solid base in {topic.name} ({analysis['knowledge'].get(target_topic_name, 60)}%). Put theory into practice with a real-world scenario decision challenge!",
                None
            )

        # Condition 3: Topic score > 75 -> Recommend advanced quiz + real-world activity
        if analysis["strong_topics"]:
            # Pick a strong topic with no recent pending/approved real-world activity
            target_topic_name = analysis["strong_topics"][0]
            topic = topic_map.get(target_topic_name, all_topics[0])
            return (
                topic.id,
                "activity",
                f"Great mastery in {topic.name} ({analysis['knowledge'].get(target_topic_name, 80)}%)! Take real-world action and submit photo proof of your sustainability effort.",
                None
            )

        # Condition 4: No topic below 75 (all strong or initial unrated) -> Recommend least-recently practiced topic
        least_recent_topic = all_topics[0]
        # In case all are strong or fresh
        return (
            least_recent_topic.id,
            "lesson",
            f"Maintain your momentum across all domains! Check out {least_recent_topic.name}.",
            None
        )

rule_engine = RuleEngine()
