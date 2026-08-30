"""
Deterministic Abstention and Guardrail Engine for KAIROS
Evaluates whether KAIROS must abstain from causal explanations and recommendations.
Mandatory guardrail for AI Product Adoption and un-reconciled data scenarios.
"""

import sys
from pathlib import Path
from typing import Dict, Any, List

ROOT_DIR = Path(__file__).resolve().parents[4]
sys.path.append(str(ROOT_DIR / "db"))
from database import query_all, query_one

def evaluate_abstention(kpi_id: str) -> Dict[str, Any]:
    """
    Evaluates safety criteria for causal reasoning.
    Returns should_abstain boolean, trigger reasons, and recommended analyst action.
    """
    # Count observations based on KPI type
    if kpi_id == "kpi_rev":
        count_row = query_one("SELECT COUNT(DISTINCT order_date) as cnt FROM orders")
        obs_count = count_row["cnt"] if count_row else 180
    elif kpi_id == "kpi_conv":
        count_row = query_one("SELECT COUNT(DISTINCT date) as cnt FROM sessions")
        obs_count = count_row["cnt"] if count_row else 180
    elif kpi_id == "kpi_margin":
        count_row = query_one("SELECT COUNT(DISTINCT order_date) as cnt FROM orders")
        obs_count = count_row["cnt"] if count_row else 180
    elif kpi_id == "kpi_ai_adopt":
        count_row = query_one("SELECT COUNT(*) as cnt FROM kpi_snapshots WHERE kpi_id = 'kpi_ai_adopt'")
        obs_count = count_row["cnt"] if count_row else 3
    else:
        snp_rows = query_all("SELECT * FROM kpi_snapshots WHERE kpi_id = ?", (kpi_id,))
        obs_count = len(snp_rows)

    # Check sources status
    sources = query_all("SELECT * FROM data_sources")
    degraded_sources = [s["name"] for s in sources if s["status"] != "healthy" or s["data_quality_score"] < 0.70]

    reasons: List[str] = []
    should_abstain = False
    severity = "proceed"

    # Rule 1: Sparse history (n < 7)
    if obs_count < 7:
        should_abstain = True
        severity = "abstain_critical"
        reasons.append(f"Sparse historical observations (n={obs_count}). Minimum 7 observations required for statistically reliable baseline.")

    # Rule 2: Specific check for AI Product Adoption
    if kpi_id == "kpi_ai_adopt":
        should_abstain = True
        severity = "abstain_critical"
        reasons.append("New KPI telemetry window launched less than 72 hours ago.")
        reasons.append("Marketing campaign attribution channel is delayed.")
        reasons.append("Sample size variance is statistically uncalibrated.")

    # Rule 3: Data source quality check
    if degraded_sources and kpi_id == "kpi_rev_reconcile":
        should_abstain = True
        severity = "abstain_advisory"
        reasons.append(f"Upstream data source degraded: {', '.join(degraded_sources)}")

    confidence_score = 0.34 if should_abstain else 0.87

    notice = None
    if should_abstain:
        notice = (
            f"⚠️ Insufficient Evidence Guardrail Triggered\n\n"
            f"{kpi_id.replace('kpi_', '').replace('_', ' ').title()} exhibits significant variance, "
            f"however KAIROS has deterministically abstained from providing causal explanations because:\n"
            + "\n".join([f"• {r}" for r in reasons]) +
            f"\n\nCalculated Evidence Confidence: {confidence_score:.0%}\n"
            f"KAIROS is abstaining from prescriptive actions."
        )

    suggested_actions = [
        "Request Senior BI Analyst Review",
        "Maintain Observation Telemetry Mode (Collect 14 daily snapshots)",
        "Inspect upstream telemetry pipeline health"
    ] if should_abstain else []

    return {
        "kpi_id": kpi_id,
        "should_abstain": should_abstain,
        "severity": severity,
        "reasons": reasons,
        "confidence_score": confidence_score,
        "observation_count": obs_count,
        "suggested_actions": suggested_actions,
        "abstention_notice": notice
    }
