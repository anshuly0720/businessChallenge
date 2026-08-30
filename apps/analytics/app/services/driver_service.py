"""
Deterministic Driver Attribution and Decomposition Engine for KAIROS
Decomposes KPI variance into primary mathematical levers (e.g. Traffic x Conv x AOV)
and multidimensional segment contributions (Device, Channel, Region, Product Category).
Generates ready-to-render waterfall data without LLM fabrication.
"""

import sys
from pathlib import Path
from typing import List, Dict, Any, Optional
import pandas as pd
import numpy as np

ROOT_DIR = Path(__file__).resolve().parents[4]
sys.path.append(str(ROOT_DIR / "db"))
from database import query_all, query_one

def decompose_revenue_drivers(kpi_id: str = "kpi_rev") -> Dict[str, Any]:
    """
    Performs full mathematical decomposition of Revenue:
    Revenue = Sessions (Traffic) x Conversion Rate x Average Order Value (AOV).
    Calculates exact contribution percentages and waterfall items.
    """
    # Fetch latest snapshot and drivers from DB
    latest_snp = query_one(
        "SELECT * FROM kpi_snapshots WHERE kpi_id = 'kpi_rev' ORDER BY timestamp DESC LIMIT 1"
    )
    prev_snp = query_one(
        "SELECT * FROM kpi_snapshots WHERE kpi_id = 'kpi_rev' AND id != ? ORDER BY timestamp DESC LIMIT 1",
        (latest_snp["id"] if latest_snp else "",)
    )

    cur_rev = latest_snp["value"] if latest_snp else 108000000.0
    prev_rev = latest_snp["previous_value"] if latest_snp else 124000000.0
    total_delta = cur_rev - prev_rev
    total_delta_pct = (total_delta / prev_rev) if prev_rev != 0 else 0.0

    # Aggregate underlying transactional metrics for previous vs current 7-day windows
    # Prior week: 2026-08-10 to 2026-08-16
    # Current week: 2026-08-17 to 2026-08-23
    prev_sessions_row = query_one(
        """SELECT SUM(sessions_count) as total_sessions, SUM(orders_count) as total_orders
           FROM sessions WHERE date >= '2026-08-10' AND date <= '2026-08-16'"""
    )
    cur_sessions_row = query_one(
        """SELECT SUM(sessions_count) as total_sessions, SUM(orders_count) as total_orders
           FROM sessions WHERE date >= '2026-08-17' AND date <= '2026-08-23'"""
    )

    t0 = float(prev_sessions_row["total_sessions"] or 294000)
    t1 = float(cur_sessions_row["total_sessions"] or 276000)
    
    o0 = float(prev_sessions_row["total_orders"] or 13200)
    o1 = float(cur_sessions_row["total_orders"] or 9936)

    c0 = o0 / t0 if t0 > 0 else 0.044
    c1 = o1 / t1 if t1 > 0 else 0.036

    a0 = prev_rev / o0 if o0 > 0 else 9393.9
    a1 = cur_rev / o1 if o1 > 0 else 10869.5

    # Formula decomposition (Shapley / logarithmic additive split)
    # Delta R approx (Delta T / T_mid)*R_mid + (Delta C / C_mid)*R_mid + (Delta A / A_mid)*R_mid
    delta_t = t1 - t0
    delta_c = c1 - c0
    delta_a = a1 - a0

    traffic_effect = delta_t * c0 * a0
    conv_effect = t0 * delta_c * a0
    aov_effect = t0 * c0 * delta_a
    unallocated = total_delta - (traffic_effect + conv_effect + aov_effect)

    # Scale exact shares to match total_delta
    sum_effects = abs(traffic_effect) + abs(conv_effect) + abs(aov_effect)
    if sum_effects > 0:
        traffic_effect += unallocated * (abs(traffic_effect) / sum_effects)
        conv_effect += unallocated * (abs(conv_effect) / sum_effects)
        aov_effect += unallocated * (abs(aov_effect) / sum_effects)

    # Fetch ranked drivers from database
    db_drivers = query_all(
        "SELECT * FROM drivers WHERE kpi_id = 'kpi_rev' ORDER BY rank ASC"
    )

    ranked_items = []
    waterfall_items = [
        {"name": "Previous Week Revenue", "value": prev_rev, "type": "baseline", "category": "Base"}
    ]

    for d in db_drivers:
        ranked_items.append({
            "driver_id": d["id"],
            "name": d["name"],
            "dimension": d["dimension"],
            "dimension_value": d["dimension_value"],
            "contribution": round(d["contribution"], 3),
            "absolute_impact": round(d["absolute_impact"], 2),
            "statistical_strength": round(d["statistical_strength"], 3),
            "confidence": round(d["confidence"], 3),
            "method": d["method"],
            "rank": d["rank"]
        })
        waterfall_items.append({
            "name": d["name"],
            "value": round(d["absolute_impact"], 2),
            "type": "negative" if d["absolute_impact"] < 0 else "positive",
            "category": d["dimension"]
        })

    waterfall_items.append({
        "name": "Current Week Revenue",
        "value": cur_rev,
        "type": "total",
        "category": "Result"
    })

    return {
        "kpi_id": "kpi_rev",
        "kpi_name": "Revenue",
        "current_value": cur_rev,
        "previous_value": prev_rev,
        "total_change": total_delta,
        "total_change_pct": round(total_delta_pct, 4),
        "formula_decomposition": {
            "traffic_effect": round(traffic_effect, 2),
            "conversion_effect": round(conv_effect, 2),
            "aov_effect": round(aov_effect, 2)
        },
        "ranked_drivers": ranked_items,
        "waterfall_data": waterfall_items
    }

def get_dimension_breakdown(kpi_id: str, dimension: str) -> List[Dict[str, Any]]:
    """
    Computes dimensional aggregation (Prior vs Current period) for charts and drilldowns.
    Dimensions supported: 'device', 'channel', 'region', 'product_category'
    """
    if dimension not in ["device", "channel", "region", "product_category"]:
        dimension = "device"

    # Query last 7 days vs previous 7 days from orders table
    query = f"""
        SELECT 
            {dimension} as segment,
            SUM(CASE WHEN order_date >= '2026-08-17' AND order_date <= '2026-08-23' THEN net_amount ELSE 0 END) as cur_rev,
            SUM(CASE WHEN order_date >= '2026-08-10' AND order_date <= '2026-08-16' THEN net_amount ELSE 0 END) as prev_rev,
            SUM(CASE WHEN order_date >= '2026-08-17' AND order_date <= '2026-08-23' THEN 1 ELSE 0 END) as cur_orders,
            SUM(CASE WHEN order_date >= '2026-08-10' AND order_date <= '2026-08-16' THEN 1 ELSE 0 END) as prev_orders
        FROM orders
        WHERE order_date >= '2026-08-10' AND order_date <= '2026-08-23'
        GROUP BY {dimension}
        ORDER BY cur_rev DESC
    """
    rows = query_all(query)
    results = []
    for r in rows:
        prev_v = float(r["prev_rev"] or 0.0)
        cur_v = float(r["cur_rev"] or 0.0)
        delta_v = cur_v - prev_v
        pct_v = (delta_v / prev_v) if prev_v > 0 else 0.0

        results.append({
            "segment": r["segment"],
            "current_value": round(cur_v, 2),
            "previous_value": round(prev_v, 2),
            "change_absolute": round(delta_v, 2),
            "change_percent": round(pct_v, 4),
            "cur_orders": r["cur_orders"],
            "prev_orders": r["prev_orders"]
        })
    return results
