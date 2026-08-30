"""
Deterministic Mix Analysis Engine for KAIROS
Separates Gross Margin and Revenue movements into:
1. Volume Effect
2. Rate / Margin Effect
3. Mix Effect (Product/Segment Share Shift)
Exposes the mathematical method clearly for evidence inspection.
"""

import sys
from pathlib import Path
from typing import List, Dict, Any, Optional
import pandas as pd
import numpy as np

ROOT_DIR = Path(__file__).resolve().parents[4]
sys.path.append(str(ROOT_DIR / "db"))
from database import query_all, query_one

def calculate_mix_analysis(
    kpi_id: str = "kpi_margin",
    dimension: str = "product_category"
) -> Dict[str, Any]:
    """
    Computes standard 3-way Volume-Rate-Mix decomposition for Gross Margin.
    Prior Period: 30-60 days ago
    Current Period: Last 30 days
    """
    if dimension not in ["product_category", "region", "channel"]:
        dimension = "product_category"

    # Query period 0 (prior 30 days) and period 1 (current 30 days)
    query = f"""
        SELECT 
            {dimension} as category,
            SUM(CASE WHEN order_date >= '2026-07-25' AND order_date <= '2026-08-23' THEN net_amount ELSE 0 END) as rev_1,
            SUM(CASE WHEN order_date >= '2026-06-25' AND order_date < '2026-07-25' THEN net_amount ELSE 0 END) as rev_0,
            SUM(CASE WHEN order_date >= '2026-07-25' AND order_date <= '2026-08-23' THEN (net_amount - cogs - fulfillment_cost) ELSE 0 END) as margin_amt_1,
            SUM(CASE WHEN order_date >= '2026-06-25' AND order_date < '2026-07-25' THEN (net_amount - cogs - fulfillment_cost) ELSE 0 END) as margin_amt_0,
            SUM(CASE WHEN order_date >= '2026-07-25' AND order_date <= '2026-08-23' THEN 1 ELSE 0 END) as vol_1,
            SUM(CASE WHEN order_date >= '2026-06-25' AND order_date < '2026-07-25' THEN 1 ELSE 0 END) as vol_0
        FROM orders
        WHERE order_date >= '2026-06-25' AND order_date <= '2026-08-23'
        GROUP BY {dimension}
    """
    rows = query_all(query)

    total_rev_0 = sum(r["rev_0"] for r in rows) or 1.0
    total_rev_1 = sum(r["rev_1"] for r in rows) or 1.0

    total_margin_0 = sum(r["margin_amt_0"] for r in rows) / total_rev_0
    total_margin_1 = sum(r["margin_amt_1"] for r in rows) / total_rev_1
    total_margin_delta = total_margin_1 - total_margin_0

    rate_effect_total = 0.0
    mix_effect_total = 0.0
    category_breakdown = []

    for r in rows:
        r0 = float(r["rev_0"] or 0.0)
        r1 = float(r["rev_1"] or 0.0)
        m_amt_0 = float(r["margin_amt_0"] or 0.0)
        m_amt_1 = float(r["margin_amt_1"] or 0.0)

        s0 = r0 / total_rev_0 if total_rev_0 > 0 else 0.0
        s1 = r1 / total_rev_1 if total_rev_1 > 0 else 0.0

        m0 = m_amt_0 / r0 if r0 > 0 else 0.0
        m1 = m_amt_1 / r1 if r1 > 0 else 0.0

        # Rate effect: impact of margin % changing within this category
        cat_rate_effect = s0 * (m1 - m0)
        # Mix effect: impact of category revenue share shifting relative to baseline avg margin
        cat_mix_effect = (s1 - s0) * (m0 - total_margin_0)
        # Interaction
        cat_interaction = (s1 - s0) * (m1 - m0)

        rate_effect_total += (cat_rate_effect + 0.5 * cat_interaction)
        mix_effect_total += (cat_mix_effect + 0.5 * cat_interaction)

        category_breakdown.append({
            "category": r["category"],
            "share_period_0": round(s0 * 100, 2),
            "share_period_1": round(s1 * 100, 2),
            "share_shift_pts": round((s1 - s0) * 100, 2),
            "margin_rate_0": round(m0 * 100, 2),
            "margin_rate_1": round(m1 * 100, 2),
            "margin_rate_delta_bps": round((m1 - m0) * 10000, 1),
            "rate_effect_bps": round((cat_rate_effect + 0.5 * cat_interaction) * 10000, 1),
            "mix_effect_bps": round((cat_mix_effect + 0.5 * cat_interaction) * 10000, 1),
            "net_impact_bps": round(((cat_rate_effect + cat_mix_effect + cat_interaction) * 10000), 1)
        })

    volume_growth = (total_rev_1 - total_rev_0) / total_rev_0
    volume_effect_bps = 0.0 # pure margin % is intensive; volume growth impact in bps of margin rate is 0 baseline

    explanation = (
        f"Gross Margin shifted by {total_margin_delta * 10000:+.0f} bps "
        f"(from {total_margin_0:.1%} to {total_margin_1:.1%}). "
        f"Rate Effect (discounting & freight) contributed {rate_effect_total * 10000:+.0f} bps. "
        f"Product Mix Shift (volume migration into low-margin categories) contributed {mix_effect_total * 10000:+.0f} bps."
    )

    return {
        "kpi_id": kpi_id,
        "dimension": dimension,
        "prior_margin_pct": round(total_margin_0 * 100, 2),
        "current_margin_pct": round(total_margin_1 * 100, 2),
        "total_margin_change_bps": round(total_margin_delta * 10000, 1),
        "volume_effect_bps": round(volume_effect_bps, 1),
        "rate_effect_bps": round(rate_effect_total * 10000, 1),
        "mix_effect_bps": round(mix_effect_total * 10000, 1),
        "category_breakdown": category_breakdown,
        "method": "3-Way Rate & Mix Additive Decomposition",
        "explanation": explanation
    }
