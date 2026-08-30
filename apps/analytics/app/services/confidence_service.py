"""
Deterministic 5-Factor Confidence Scoring Engine for KAIROS
Formula:
Confidence = 0.30 * DataQuality + 0.25 * StatisticalStrength + 0.20 * Freshness + 0.15 * Consistency + 0.10 * CrossSourceAgreement
All scores are deterministic and fully auditable in the evidence panel.
"""

from typing import Dict, Any

def compute_confidence_score(
    kpi_id: str,
    data_quality: float = 0.98,
    statistical_strength: float = 0.90,
    freshness_minutes: int = 15,
    historical_consistency: float = 0.88,
    cross_source_agreement: float = 0.95
) -> Dict[str, Any]:
    """
    Calculates deterministic multi-factor evidence confidence.
    """
    # Normalize freshness (15 mins = 1.0, 60 mins = 0.9, 1 day = 0.6, >3 days = 0.2)
    if freshness_minutes <= 30:
        freshness_factor = 1.0
    elif freshness_minutes <= 120:
        freshness_factor = 0.90
    elif freshness_minutes <= 720:
        freshness_factor = 0.75
    elif freshness_minutes <= 1440:
        freshness_factor = 0.60
    else:
        freshness_factor = max(0.1, 1.0 - (freshness_minutes / 4320.0))

    # Weight definitions
    w_quality = 0.30
    w_stat = 0.25
    w_freshness = 0.20
    w_consistency = 0.15
    w_agreement = 0.10

    # Ensure all inputs clamped 0..1
    dq = max(0.0, min(1.0, data_quality))
    ss = max(0.0, min(1.0, statistical_strength))
    ff = max(0.0, min(1.0, freshness_factor))
    hc = max(0.0, min(1.0, historical_consistency))
    ca = max(0.0, min(1.0, cross_source_agreement))

    raw_confidence = (
        (w_quality * dq) +
        (w_stat * ss) +
        (w_freshness * ff) +
        (w_consistency * hc) +
        (w_agreement * ca)
    )
    confidence_score = max(0.0, min(1.0, round(raw_confidence, 3)))

    # Tier mapping
    if confidence_score >= 0.85:
        tier = "High"
    elif confidence_score >= 0.65:
        tier = "Medium"
    else:
        tier = "Low"

    return {
        "kpi_id": kpi_id,
        "confidence_score": confidence_score,
        "confidence_tier": tier,
        "factors": {
            "data_quality": round(dq, 3),
            "statistical_strength": round(ss, 3),
            "freshness": round(ff, 3),
            "historical_consistency": round(hc, 3),
            "cross_source_agreement": round(ca, 3)
        },
        "breakdown_weights": {
            "data_quality_weight": w_quality,
            "statistical_strength_weight": w_stat,
            "freshness_weight": w_freshness,
            "historical_consistency_weight": w_consistency,
            "cross_source_agreement_weight": w_agreement
        },
        "formula": "0.30*DataQuality + 0.25*StatStrength + 0.20*Freshness + 0.15*Consistency + 0.10*CrossSourceAgreement"
    }
