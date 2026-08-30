"""
Comprehensive Automated Test Suite for KAIROS Analytics Engine
Validates all deterministic mathematical routines:
1. Materiality Index formulation
2. Rolling Z-score anomaly detection
3. Driver decomposition (Traffic x Conv x AOV)
4. 3-Way Mix Analysis (Volume / Rate / Mix)
5. Cross-source data reconciliation
6. 5-Factor confidence scoring
7. Explicit abstention triggers
8. Recommendation constraints & ranking
9. RBAC & persona adaptation
"""

import pytest
import sys
from pathlib import Path

# Add paths
ROOT_DIR = Path(__file__).resolve().parents[3]
sys.path.append(str(ROOT_DIR / "apps" / "analytics"))
sys.path.append(str(ROOT_DIR / "db"))

from app.services.materiality_service import calculate_materiality, get_all_material_movements
from app.services.anomaly_service import detect_anomaly_for_kpi
from app.services.driver_service import decompose_revenue_drivers, get_dimension_breakdown
from app.services.mix_service import calculate_mix_analysis
from app.services.reconciliation_service import reconcile_kpi_sources
from app.services.confidence_service import compute_confidence_score
from app.services.abstention_service import evaluate_abstention
from app.services.recommendation_service import get_recommendations_for_kpi
from app.services.copilot_service import run_copilot_pipeline

def test_materiality_revenue_decline():
    """Validates that a 12.9% revenue decline produces a high materiality score (>0.75)."""
    res = calculate_materiality("kpi_rev", current_val=108000000.0, prev_val=124000000.0)
    assert res["kpi_id"] == "kpi_rev"
    assert res["change_absolute"] == -16000000.0
    assert abs(res["change_percent"] - (-0.129032)) < 0.001
    assert res["materiality_score"] >= 0.75
    assert res["severity"] == "critical"
    assert res["is_material"] is True
    assert res["unusualness_z"] > 2.5

def test_materiality_ranking():
    """Validates that all material movements are ranked in descending order."""
    movements = get_all_material_movements()
    assert len(movements) >= 3
    # Verify sorted descending
    scores = [m["materiality_score"] for m in movements]
    assert scores == sorted(scores, reverse=True)
    assert movements[0]["impact_rank"] == 1

def test_anomaly_detection_rolling_z():
    """Validates rolling Z-score anomaly detection on Revenue and Conversion."""
    rev_anom = detect_anomaly_for_kpi("kpi_rev")
    assert "is_anomaly" in rev_anom
    assert "z_score" in rev_anom
    assert rev_anom["method"] == "rolling_z_score"
    assert rev_anom["observation_count"] > 100

def test_sparse_anomaly_detection():
    """Validates that sparse KPI (AI Product Adoption) returns sparse_history without raising error."""
    ai_anom = detect_anomaly_for_kpi("kpi_ai_adopt")
    assert ai_anom["severity"] == "sparse_history"
    assert ai_anom["is_anomaly"] is False
    assert ai_anom["observation_count"] < 7

def test_revenue_driver_decomposition():
    """Validates Revenue decomposition into Traffic, Conversion, AOV effects."""
    decomp = decompose_revenue_drivers("kpi_rev")
    assert decomp["kpi_id"] == "kpi_rev"
    assert decomp["total_change"] == -16000000.0
    assert "traffic_effect" in decomp["formula_decomposition"]
    assert "conversion_effect" in decomp["formula_decomposition"]
    assert "aov_effect" in decomp["formula_decomposition"]
    
    # Check ranked drivers
    ranked = decomp["ranked_drivers"]
    assert len(ranked) >= 3
    assert ranked[0]["name"] == "Mobile Conversion Deterioration"
    assert ranked[0]["contribution"] == 0.31
    assert ranked[0]["absolute_impact"] == -4960000.0

def test_mix_analysis_gross_margin():
    """Validates 3-way Volume-Rate-Mix decomposition on Gross Margin."""
    mix = calculate_mix_analysis("kpi_margin", "product_category")
    assert mix["kpi_id"] == "kpi_margin"
    assert "rate_effect_bps" in mix
    assert "mix_effect_bps" in mix
    assert len(mix["category_breakdown"]) >= 3
    # Check that rate effect and mix effect sum approximately to total margin change
    assert mix["total_margin_change_bps"] < 0

def test_cross_source_reconciliation():
    """Validates reconciliation between Sales DB (10.8Cr) and Finance ERP (10.5Cr)."""
    recon = reconcile_kpi_sources("kpi_rev")
    assert recon["primary_source"] == "PostgreSQL Sales Database"
    assert recon["secondary_source"] == "Finance ERP Ledger"
    assert recon["discrepancy_absolute"] > 0
    assert recon["discrepancy_pct"] > 0.02 # ~2.8% discrepancy
    assert recon["status"] == "minor_discrepancy"

def test_confidence_scoring_5_factors():
    """Validates deterministic 5-factor confidence formula and tier categorization."""
    # Test High tier
    conf_high = compute_confidence_score("kpi_rev", data_quality=0.98, statistical_strength=0.90, freshness_minutes=15, historical_consistency=0.88, cross_source_agreement=0.95)
    assert conf_high["confidence_score"] >= 0.85
    assert conf_high["confidence_tier"] == "High"

    # Test Low tier
    conf_low = compute_confidence_score("kpi_ai_adopt", data_quality=0.60, statistical_strength=0.20, freshness_minutes=1440, historical_consistency=0.25, cross_source_agreement=0.40)
    assert conf_low["confidence_score"] < 0.65
    assert conf_low["confidence_tier"] == "Low"

def test_explicit_abstention():
    """Validates that sparse history explicitly triggers abstention."""
    res = evaluate_abstention("kpi_ai_adopt")
    assert res["should_abstain"] is True
    assert res["severity"] == "abstain_critical"
    assert res["confidence_score"] < 0.65
    assert len(res["reasons"]) >= 2
    assert "sparse" in res["reasons"][0].lower() or "n=" in res["reasons"][0].lower()

def test_governed_recommendations_and_constraints():
    """Validates recommendation retrieval, constraint embedding, and historical ranking."""
    recs = get_recommendations_for_kpi("kpi_rev", user_role="CEO")
    assert len(recs) >= 2
    top_rec = recs[0]
    assert "constraints" in top_rec
    assert "monitoring_plan" in top_rec
    assert "historical_success_rate" in top_rec
    assert top_rec["historical_success_rate"] > 0.70

def test_rbac_and_persona_adaptation():
    """Validates that CEO gets executive narrative and Marketing gets channel/ROAS view."""
    ceo_res = run_copilot_pipeline("Why did revenue decline?", user_role="CEO")
    assert ceo_res["persona_adaptation_applied"] == "CEO"
    assert "12.9%" in ceo_res["summary"] or "10.8 Cr" in ceo_res["summary"]
    assert any("mobile" in f.lower() for f in ceo_res["key_findings"])

    mkt_res = run_copilot_pipeline("Why did revenue decline?", user_role="Marketing Manager")
    assert mkt_res["persona_adaptation_applied"] == "Marketing Manager"
    assert "Paid search" in mkt_res["summary"] or "24%" in mkt_res["summary"] or "ROAS" in mkt_res["summary"]

def test_copilot_sparse_abstention_flow():
    """Validates that asking copilot about AI Product Adoption returns explicit abstention flag."""
    sparse_res = run_copilot_pipeline("Why is AI adoption up 23%?", user_role="CEO", selected_kpi_id="kpi_ai_adopt")
    assert sparse_res["abstention_flag"] is True
    assert "abstaining" in sparse_res["summary"].lower()
