import pytest
from app.services.rule_engine import RuleEngine
from app.models.digital_twin import DigitalTwin

def test_analyze_student_weak_topics():
    twin = DigitalTwin(
        student_id=1,
        knowledge_json={
            "Waste Management": 42.0,
            "Water Conservation": 65.0,
            "Energy Conservation": 80.0
        },
        consistency_score=75.0
    )
    analysis = RuleEngine.analyze_student_state(twin)
    assert "Waste Management" in analysis["weak_topics"]
    assert "Water Conservation" in analysis["intermediate_topics"]
    assert "Energy Conservation" in analysis["strong_topics"]
    assert analysis["is_consistency_dropping"] is False

def test_analyze_student_consistency_drop():
    twin = DigitalTwin(
        student_id=2,
        knowledge_json={"Biodiversity": 85.0},
        consistency_score=35.0  # Dropping (< 40)
    )
    analysis = RuleEngine.analyze_student_state(twin)
    assert analysis["is_consistency_dropping"] is True
