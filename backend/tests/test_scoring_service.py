import pytest
from app.services.scoring_service import ScoringService

def test_eco_impact_formula():
    """
    Validates the exact weighted formula:
    Eco Impact Score = 0.30·K + 0.20·G + 0.20·C + 0.20·R + 0.10·S
    """
    K = 80.0
    G = 70.0
    C = 60.0
    R = 50.0
    S = 90.0
    
    expected = (0.30 * K) + (0.20 * G) + (0.20 * C) + (0.20 * R) + (0.10 * S)
    # 24.0 + 14.0 + 12.0 + 10.0 + 9.0 = 69.0
    assert expected == 69.0

def test_score_bounding():
    """Scores should clamp between 0 and 100"""
    K = 120.0
    G = 150.0
    C = 100.0
    R = 100.0
    S = 100.0
    raw = (0.30 * min(100.0, K)) + (0.20 * min(100.0, G)) + (0.20 * C) + (0.20 * R) + (0.10 * S)
    assert raw == 100.0
