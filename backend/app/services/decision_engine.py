from datetime import datetime
from typing import Dict, Any, Optional
from sqlalchemy.orm import Session
from app.models.digital_twin import DigitalTwin
from app.models.gamification import AIRecommendation
from app.models.learning import Topic
from app.services.scoring_service import scoring_service
from app.services.rule_engine import rule_engine
from app.services.gamification_service import gamification_service

class DecisionEngine:
    """
    6-Stage Agentic AI Decision Engine Pipeline:
    Observe -> Analyze -> Decide -> Recommend -> Generate -> Learn
    """

    def run_pipeline(
        self,
        db: Session,
        student_id: int,
        event_type: str,
        event_payload: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Executes the closed-loop 6-stage agentic engine.
        Returns a summary report of the updated Digital Twin state and recommendation.
        """
        print(f"[Agentic Engine] === STAGE 1: OBSERVE event='{event_type}' for student_id={student_id} ===")
        
        # 1. Observe: Event has arrived (lesson completion, quiz submission, game attempt, activity approval)
        # Event is already captured in the DB by calling router
        
        # 2. Stage 3 (Decide): Update Digital Twin metrics and recompute Eco Impact Score
        print(f"[Agentic Engine] === STAGE 3: DECIDE (Recomputing Twin Scores) ===")
        updated_twin = scoring_service.recompute_and_update_twin(db, student_id)
        if not updated_twin:
            return {"error": "Student twin not found"}
            
        # 3. Stage 2 (Analyze): Evaluate student mastery across topics and detect weak areas
        print(f"[Agentic Engine] === STAGE 2: ANALYZE (Evaluating mastery & weak topics) ===")
        analysis = rule_engine.analyze_student_state(updated_twin)
        
        # 4. Stage 4 (Recommend): Deterministic recommendation decision table
        print(f"[Agentic Engine] === STAGE 4: RECOMMEND (Deterministic Decision Table) ===")
        topic_id, recommended_action, reason_text, target_id = rule_engine.decide_recommendation(
            db, student_id, analysis
        )
        
        # 5. Stage 5 (Generate) & Stage 6 (Evaluate & Learn): Persist recommendation in ai_recommendations table
        print(f"[Agentic Engine] === STAGE 5 & 6: GENERATE & LEARN (Persisting recommendation audit log) ===")
        
        # Mark previous active recommendations as acted on or replaced
        db.query(AIRecommendation).filter(
            AIRecommendation.student_id == student_id,
            AIRecommendation.acted_on == False
        ).update({"acted_on": True})
        
        new_rec = AIRecommendation(
            student_id=student_id,
            topic_id=topic_id,
            recommended_action=recommended_action,
            reason_text=reason_text,
            target_id=target_id,
            created_at=datetime.utcnow(),
            acted_on=False
        )
        db.add(new_rec)
        db.commit()
        db.refresh(new_rec)
        
        # Run badge evaluations post-event
        gamification_service.evaluate_badges(db, student_id)
        
        topic_name = "General"
        if topic_id:
            t = db.query(Topic).filter(Topic.id == topic_id).first()
            if t:
                topic_name = t.name
                
        return {
            "stage": "complete",
            "event_observed": event_type,
            "eco_impact_score": updated_twin.eco_impact_score,
            "knowledge_scores": updated_twin.knowledge_json,
            "weak_topics": updated_twin.weak_topics,
            "recommendation": {
                "id": new_rec.id,
                "topic_id": topic_id,
                "topic_name": topic_name,
                "action": recommended_action,
                "reason": reason_text,
                "target_id": target_id
            }
        }

decision_engine = DecisionEngine()
