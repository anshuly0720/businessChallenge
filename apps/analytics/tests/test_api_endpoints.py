"""
Comprehensive End-to-End API Integration Test Suite for KAIROS
Validates all 14 FastAPI endpoints with live database queries and Pydantic response models.
"""

import pytest
import sys
from pathlib import Path
from fastapi.testclient import TestClient

# Add paths
ROOT_DIR = Path(__file__).resolve().parents[3]
sys.path.append(str(ROOT_DIR / "apps" / "analytics"))
sys.path.append(str(ROOT_DIR / "db"))

from app.main import app

@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c

def test_health_and_root_endpoints(client):
    """Test health check and root endpoints."""
    res_health = client.get("/health")
    assert res_health.status_code == 200
    data_health = res_health.json()
    assert data_health["status"] == "healthy"
    assert "deterministic" in data_health["mode"]

    res_root = client.get("/")
    assert res_root.status_code == 200
    data_root = res_root.json()
    assert "KAIROS" in data_root["product"]
    assert len(data_root["api_endpoints"]) > 5

def test_kpi_endpoints(client):
    """Test /api/kpis, detail, trend, lineage, sources."""
    res_list = client.get("/api/kpis")
    assert res_list.status_code == 200
    kpis = res_list.json()
    assert len(kpis) >= 4
    kpi_ids = [k["id"] for k in kpis]
    assert "kpi_rev" in kpi_ids
    assert "kpi_margin" in kpi_ids
    assert "kpi_conv" in kpi_ids
    assert "kpi_ai_adopt" in kpi_ids

    # Detail
    res_detail = client.get("/api/kpis/kpi_rev")
    assert res_detail.status_code == 200
    assert res_detail.json()["id"] == "kpi_rev"

    # Trend
    res_trend = client.get("/api/kpis/kpi_rev/trend?days=30")
    assert res_trend.status_code == 200
    trend = res_trend.json()
    assert len(trend) > 0
    assert "date" in trend[0]
    assert "value" in trend[0]

    # Lineage DAG
    res_lineage = client.get("/api/kpis/kpi_rev/lineage")
    assert res_lineage.status_code == 200
    lineage = res_lineage.json()
    assert len(lineage) >= 4

    # Sources Status
    res_sources = client.get("/api/kpis/sources/status")
    assert res_sources.status_code == 200
    sources = res_sources.json()
    assert len(sources) >= 4

def test_material_insights_endpoint(client):
    """Test /api/insights/material and POST /api/analytics/materiality."""
    res = client.get("/api/insights/material")
    assert res.status_code == 200
    scores = res.json()
    assert len(scores) >= 3
    assert scores[0]["impact_rank"] == 1
    assert scores[0]["materiality_score"] >= scores[1]["materiality_score"]

    # Custom evaluation
    res_eval = client.post("/api/analytics/materiality", json={
        "kpi_id": "kpi_rev",
        "current_value": 108000000.0,
        "previous_value": 124000000.0,
        "target": 120000000.0
    })
    assert res_eval.status_code == 200
    eval_data = res_eval.json()
    assert eval_data["materiality_score"] > 0.75
    assert eval_data["severity"] == "critical"

def test_anomaly_detection_endpoints(client):
    """Test POST and GET /api/analytics/anomaly."""
    res_post = client.post("/api/analytics/anomaly", json={
        "kpi_id": "kpi_rev",
        "window_size": 14,
        "z_threshold": 2.0
    })
    assert res_post.status_code == 200
    assert "z_score" in res_post.json()

    res_get = client.get("/api/analytics/anomaly/kpi_conv")
    assert res_get.status_code == 200
    assert "z_score" in res_get.json()

def test_driver_decomposition_endpoints(client):
    """Test driver waterfall and segmentation endpoints."""
    res_post = client.post("/api/analytics/drivers", json={"kpi_id": "kpi_rev"})
    assert res_post.status_code == 200
    decomp = res_post.json()
    assert "formula_decomposition" in decomp
    assert "waterfall_data" in decomp
    assert len(decomp["ranked_drivers"]) >= 3

    res_get = client.get("/api/analytics/drivers/kpi_rev")
    assert res_get.status_code == 200

    # Segmentation
    res_seg = client.get("/api/analytics/segmentation/kpi_rev?dimension=device")
    assert res_seg.status_code == 200
    seg = res_seg.json()
    assert len(seg) >= 2
    assert "segment" in seg[0]

def test_mix_analysis_endpoints(client):
    """Test 3-way mix analysis endpoints."""
    res_post = client.post("/api/analytics/mix-analysis", json={"kpi_id": "kpi_margin", "dimension": "product_category"})
    assert res_post.status_code == 200
    mix = res_post.json()
    assert "rate_effect_bps" in mix
    assert "mix_effect_bps" in mix
    assert len(mix["category_breakdown"]) >= 3

    res_get = client.get("/api/analytics/mix-analysis/kpi_margin")
    assert res_get.status_code == 200

def test_reconciliation_endpoints(client):
    """Test cross-source reconciliation endpoints."""
    res_post = client.post("/api/analytics/reconcile", json={"kpi_id": "kpi_rev"})
    assert res_post.status_code == 200
    recon = res_post.json()
    assert recon["discrepancy_absolute"] > 0
    assert "status" in recon

    res_get = client.get("/api/analytics/reconcile/kpi_rev")
    assert res_get.status_code == 200

def test_confidence_and_abstention_endpoints(client):
    """Test confidence scoring and explicit abstention triggers."""
    res_conf = client.post("/api/analytics/confidence", json={"kpi_id": "kpi_rev", "data_quality_score": 0.98})
    assert res_conf.status_code == 200
    assert res_conf.json()["confidence_score"] >= 0.85

    res_conf_get = client.get("/api/analytics/confidence/kpi_rev")
    assert res_conf_get.status_code == 200

    # Abstention POST
    res_abs_post = client.post("/api/analytics/abstention", json={"kpi_id": "kpi_ai_adopt"})
    assert res_abs_post.status_code == 200
    assert res_abs_post.json()["should_abstain"] is True

    # Abstention GET
    res_abs_get = client.get("/api/analytics/abstention/kpi_ai_adopt")
    assert res_abs_get.status_code == 200
    assert res_abs_get.json()["should_abstain"] is True

def test_recommendations_endpoints(client):
    """Test governed recommendation endpoints."""
    res_get = client.get("/api/recommendations/kpi_rev?user_role=CEO")
    assert res_get.status_code == 200
    recs = res_get.json()
    assert len(recs) >= 2
    assert "constraints" in recs[0]

    res_post = client.post("/api/recommendations", json={"kpi_id": "kpi_rev", "user_role": "Marketing Manager"})
    assert res_post.status_code == 200

def test_rag_endpoints(client):
    """Test business context retrieval and document list."""
    res_search = client.post("/api/rag/search", json={"query": "checkout regression", "top_k": 3})
    assert res_search.status_code == 200
    docs = res_search.json()
    assert len(docs) > 0
    assert "checkout" in docs[0]["content"].lower() or "checkout" in docs[0]["title"].lower()

    res_docs = client.get("/api/rag/documents")
    assert res_docs.status_code == 200
    assert len(res_docs.json()) >= 6

def test_feedback_and_learning_endpoints(client):
    """Test submitting feedback and querying feedback stats."""
    res_submit = client.post("/api/feedback", json={
        "recommendation_id": "rec_rev_checkout",
        "user_id": "usr_ceo",
        "rating": 1,
        "accepted": 1,
        "comment": "Automated verification test feedback",
        "actual_impact": 8.5
    })
    assert res_submit.status_code == 200
    assert res_submit.json()["status"] == "success"

    res_stats = client.get("/api/feedback/stats")
    assert res_stats.status_code == 200
    stats = res_stats.json()
    assert stats["total_feedback_count"] > 0
    assert "overall_success_rate" in stats

def test_telemetry_endpoints(client):
    """Test telemetry metrics retrieval and logging."""
    res_metrics = client.get("/api/telemetry")
    assert res_metrics.status_code == 200
    tel = res_metrics.json()
    assert "summary" in tel
    assert "avg_latency_ms" in tel["summary"]

    res_log = client.post("/api/telemetry/log", json={
        "request_id": "req_test_001",
        "model": "gemini-2.5-flash",
        "purpose": "unit_test_verification",
        "input_tokens": 500,
        "output_tokens": 120,
        "latency_ms": 250.0,
        "estimated_cost": 0.00015
    })
    assert res_log.status_code == 200

def test_copilot_chat_endpoint(client):
    """Test full conversational copilot pipeline with persona adaptation."""
    res_chat = client.post("/api/copilot/chat", json={
        "message": "Why did revenue decline this week?",
        "user_role": "CEO",
        "selected_kpi_id": "kpi_rev"
    })
    assert res_chat.status_code == 200
    copilot_resp = res_chat.json()
    assert "summary" in copilot_resp
    assert "12.9%" in copilot_resp["summary"] or "10.8 Cr" in copilot_resp["summary"]
    assert len(copilot_resp["tool_calls_executed"]) >= 5
    assert copilot_resp["persona_adaptation_applied"] == "CEO"
