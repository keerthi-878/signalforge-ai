from app.scoring import score_event

def test_low_risk_event():
    result = score_event(100, 1, 0)
    assert result.level == "LOW"
    assert 0 <= result.score <= 1

def test_high_risk_event():
    result = score_event(100000, 30, 10)
    assert result.level == "HIGH"
    assert "Risk drivers" in result.explanation

def test_score_is_bounded():
    assert score_event(1e12, 1e12, 1e12).score == 1.0
