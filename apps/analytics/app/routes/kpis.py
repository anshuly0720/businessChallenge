import sys
from pathlib import Path
from fastapi import APIRouter, HTTPException, Query
from typing import List, Dict, Any, Optional

ROOT_DIR = Path(__file__).resolve().parents[4]
sys.path.append(str(ROOT_DIR / "db"))
from database import query_all, query_one

router = APIRouter(prefix="/api/kpis", tags=["KPIs & Lineage"])

@router.get("")
def list_kpis():
    """Returns all governed KPIs with their metadata and current snapshot values."""
    kpis = query_all("SELECT * FROM kpis ORDER BY created_at ASC")
    results = []
    for k in kpis:
        kpi_id = k["id"]
        latest_snp = query_one(
            "SELECT * FROM kpi_snapshots WHERE kpi_id = ? ORDER BY timestamp DESC LIMIT 1",
            (kpi_id,)
        )
        dims = query_all("SELECT dimension_name FROM kpi_dimensions WHERE kpi_id = ?", (kpi_id,))
        
        cur_val = latest_snp["value"] if latest_snp else k["target"]
        prev_val = latest_snp["previous_value"] if latest_snp else k["target"]
        delta = cur_val - prev_val
        delta_pct = (delta / prev_val) if prev_val != 0 else 0.0

        results.append({
            **k,
            "current_value": cur_val,
            "previous_value": prev_val,
            "delta_absolute": round(delta, 2),
            "delta_percent": round(delta_pct, 4),
            "dimensions": [d["dimension_name"] for d in dims]
        })
    return results

@router.get("/{kpi_id}")
def get_kpi_detail(kpi_id: str):
    """Returns deep-dive metadata for a specific KPI."""
    kpi = query_one("SELECT * FROM kpis WHERE id = ?", (kpi_id,))
    if not kpi:
        raise HTTPException(status_code=404, detail="KPI not found")
    
    dims = query_all("SELECT dimension_name, dimension_type FROM kpi_dimensions WHERE kpi_id = ?", (kpi_id,))
    latest_snp = query_one(
        "SELECT * FROM kpi_snapshots WHERE kpi_id = ? ORDER BY timestamp DESC LIMIT 1",
        (kpi_id,)
    )
    return {
        **kpi,
        "current_value": latest_snp["value"] if latest_snp else kpi["target"],
        "previous_value": latest_snp["previous_value"] if latest_snp else kpi["target"],
        "dimensions": dims
    }

@router.get("/{kpi_id}/trend")
def get_kpi_trend(kpi_id: str, days: int = 30):
    """Returns daily historical trend data points for chart rendering."""
    if kpi_id == "kpi_rev":
        rows = query_all(
            """SELECT order_date as date, SUM(net_amount) as value, SUM(gross_amount) as gross, SUM(discount_amount) as discounts
               FROM orders 
               WHERE order_date >= date('2026-08-23', ?)
               GROUP BY order_date ORDER BY order_date ASC""",
            (f"-{days} days",)
        )
    elif kpi_id == "kpi_conv":
        rows = query_all(
            """SELECT date, 
               CAST(SUM(orders_count) AS FLOAT) / NULLIF(SUM(sessions_count), 0) as value,
               SUM(sessions_count) as sessions, SUM(orders_count) as orders
               FROM sessions
               WHERE date >= date('2026-08-23', ?)
               GROUP BY date ORDER BY date ASC""",
            (f"-{days} days",)
        )
    elif kpi_id == "kpi_margin":
        rows = query_all(
            """SELECT order_date as date,
               SUM(net_amount - cogs - fulfillment_cost) / NULLIF(SUM(net_amount), 0) as value,
               SUM(net_amount) as revenue, SUM(cogs) as cogs
               FROM orders
               WHERE order_date >= date('2026-08-23', ?)
               GROUP BY order_date ORDER BY order_date ASC""",
            (f"-{days} days",)
        )
    elif kpi_id == "kpi_ai_adopt":
        rows = query_all(
            """SELECT timestamp as date, value, target 
               FROM kpi_snapshots WHERE kpi_id = 'kpi_ai_adopt' ORDER BY timestamp ASC"""
        )
    else:
        rows = []

    return [
        {
            "date": r["date"],
            "value": round(float(r["value"]), 4) if r.get("value") is not None else 0.0,
            **{k: round(float(v), 2) for k, v in r.items() if k not in ["date", "value"] and v is not None}
        }
        for r in rows
    ]

@router.get("/{kpi_id}/lineage")
def get_kpi_lineage(kpi_id: str):
    """Returns the full governed data lineage DAG from raw source tables to analytical metric."""
    lineage = query_all(
        """SELECT l.*, s.name as source_name, s.type as source_type, s.status as source_status, s.data_quality_score
           FROM data_lineage l
           JOIN data_sources s ON l.source_id = s.id
           WHERE l.kpi_id = ?
           ORDER BY l.step_order ASC""",
        (kpi_id,)
    )
    return lineage

@router.get("/sources/status")
def get_sources_status():
    """Returns real-time health and freshness for all data sources."""
    sources = query_all("SELECT * FROM data_sources ORDER BY name ASC")
    return sources
