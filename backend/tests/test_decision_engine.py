import pytest
from app.database import SessionLocal
from app.models.user import User
from app.models.digital_twin import DigitalTwin
from app.models.learning import Topic
from app.services.decision_engine import decision_engine

def test_decision_engine_pipeline():
    db = SessionLocal()
    try:
        student = db.query(User).filter(User.email == "student@ecotwin.ai").first()
        assert student is not None
        
        # Run pipeline
        report = decision_engine.run_pipeline(
            db,
            student.id,
            "test_quiz_attempt",
            {"score": 90.0}
        )
        assert report["stage"] == "complete"
        assert "eco_impact_score" in report
        assert "recommendation" in report
        assert report["recommendation"]["action"] in ["lesson", "game", "quiz", "activity"]
    finally:
        db.close()
