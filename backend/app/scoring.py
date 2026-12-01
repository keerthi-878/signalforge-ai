"""Explainable anomaly scoring for a portfolio demo; not a production fraud model."""
from dataclasses import dataclass

@dataclass(frozen=True)
class RiskResult:
    score: float
    level: str
    explanation: str

def score_event(amount: float, frequency: float, deviation: float) -> RiskResult:
    # Transparent, bounded heuristic. Feature values are normalized to avoid overflow.
    amount_signal = min(amount / 100_000.0, 1.0) * 0.35
    frequency_signal = min(max(frequency - 1, 0) / 20.0, 1.0) * 0.30
    deviation_signal = min(deviation / 10.0, 1.0) * 0.35
    score = round(min(amount_signal + frequency_signal + deviation_signal, 1.0), 4)
    level = "HIGH" if score >= 0.70 else "MEDIUM" if score >= 0.35 else "LOW"
    drivers = []
    if amount_signal >= 0.15: drivers.append("unusually large amount")
    if frequency_signal >= 0.15: drivers.append("elevated event frequency")
    if deviation_signal >= 0.15: drivers.append("large deviation from baseline")
    explanation = "Risk drivers: " + ", ".join(drivers) if drivers else "No strong risk drivers detected by the demo rules."
    return RiskResult(score, level, explanation)
