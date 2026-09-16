import pytest
from app.services.gemini_service import gemini_service

def test_fallback_quiz_generation():
    questions = gemini_service.generate_quiz("Waste Management", "beginner")
    assert len(questions) == 5
    for q in questions:
        assert "question" in q
        assert "options" in q
        assert len(q["options"]) == 4
        assert q["correct_option"] in ["A", "B", "C", "D"]

def test_fallback_scenario_generation():
    scenario_data = gemini_service.generate_scenario_game("Water Conservation", "intermediate")
    assert "scenario" in scenario_data
    assert "choices" in scenario_data
    assert len(scenario_data["choices"]) == 3
    for c in scenario_data["choices"]:
        assert "text" in c
        assert "consequence" in c
        assert 0.0 <= c["score"] <= 10.0
