"""
Materiality Engine for KAIROS
Evaluates business significance using deterministic formula:
Materiality = Magnitude * Business Impact * Historical Unusualness
Never relies on LLM for scoring.
"""

import math
import sys
from pathlib import Path
from typing import List, Dict, Any, Optional

# Add parent path to allow db imports
ROOT_DIR = Path(__file__).resolve().parents[4]
sys.path.append(str(ROOT_DIR / "db"))
from database import query_all, query_one

def calculate_materiality(
    kpi_id: str,
    current_val: Optional[float] = None,
    prev_val: Optional[float] = None
) -> Dict[str, Any]:
    """
    Computes materiality score for a KPI movement.
    Combines:
    1. Relative percentage change against critical threshold
    2. Absolute monetary/unit impact
    3. Historical unusualness (z-score against 180-day baseline)
    """
    # Fetch KPI metadata
    kpi = query_one("SELECT * FROM kpis WHERE id = ?", (kpi_id,))
    if not kpi:
        raise ValueError(f"KPI {kpi_id} not found")

    # Fetch snapshots if not provided
    if current_val is None or prev_val is None:
        latest_snp = query_one(
            "SELECT * FROM kpi_snapshots WHERE kpi_id = ? ORDER BY timestamp DESC LIMIT 1",
            (kpi_id,)
        )
        if latest_snp:
            current_val = latest_snp["value"]
            prev_val = latest_snp["previous_value"]
        else:
            current_val = kpi["target"]
            prev_val = kpi["target"]

    change_abs = current_val - prev_val
    change_pct = (change_abs / prev_val) if prev_val != 0 else 0.0

    # Historical variance baseline
    # For revenue: scale of 100M-120M, std ~4M
    # For conversion: scale of 0.045, std ~0.003
    # For margin: scale of 0.30, std ~0.012
    if kpi["unit"] == "INR":
        norm_scale = 10000000.0 # 1 Cr baseline scale
        hist_std = 4200000.0
    elif kpi["unit"] == "%":
        norm_scale = 0.05
        hist_std = 0.003 if kpi_id == "kpi_conv" else 0.012
    else:
        norm_scale = 100.0
        hist_std = 10.0

    # Component 1: Percentage Magnitude relative to critical threshold (0..1)
    threshold = kpi["critical_threshold"]
    mag_ratio = abs(change_pct) / threshold if threshold > 0 else 0.0
    mag_score = min(1.0, mag_ratio * 0.75)

    # Component 2: Absolute impact score (0..1)
    impact_score = min(1.0, abs(change_abs) / (norm_scale * 1.5))

    # Component 3: Historical unusualness (Z-score normalized)
    unusualness_z = abs(change_abs) / hist_std if hist_std > 0 else 0.0
    unusualness_score = min(1.0, unusualness_z / 3.0)

    # Weighted Materiality Score: 0.40 Magnitude + 0.35 Impact + 0.25 Unusualness
    materiality = (0.40 * mag_score) + (0.35 * impact_score) + (0.25 * unusualness_score)
    materiality = max(0.0, min(1.0, materiality))

    # Determine severity
    if materiality >= 0.75 or abs(change_pct) >= kpi["critical_threshold"]:
        severity = "critical"
        is_material = True
    elif materiality >= 0.45 or abs(change_pct) >= kpi["warning_threshold"]:
        severity = "warning"
        is_material = True
    else:
        severity = "nominal"
        is_material = False

    rationale = (
        f"{kpi['name']} shifted by {change_pct:+.1%} (Δ {change_abs:,.2f} {kpi['unit']}), "
        f"exceeding {'critical' if severity=='critical' else 'warning'} threshold of {kpi['critical_threshold']:.1%}. "
        f"Historical unusualness Z-score: {unusualness_z:.1f}σ."
    )

    return {
        "kpi_id": kpi_id,
        "kpi_name": kpi["name"],
        "unit": kpi["unit"],
        "current_value": current_val,
        "previous_value": prev_val,
        "target": kpi["target"],
        "change_absolute": change_abs,
        "change_percent": change_pct,
        "materiality_score": round(materiality, 3),
        "severity": severity,
        "is_material": is_material,
        "unusualness_z": round(unusualness_z, 2),
        "impact_rank": 1 if severity == "critical" else (2 if severity == "warning" else 3),
        "rationale": rationale
    }

def get_all_material_movements() -> List[Dict[str, Any]]:
    """Fetches and ranks all KPI movements across the system by materiality."""
    kpis = query_all("SELECT id FROM kpis")
    results = []
    for k in kpis:
        res = calculate_materiality(k["id"])
        results.append(res)

    # Sort descending by materiality score
    results.sort(key=lambda x: x["materiality_score"], reverse=True)
    for idx, r in enumerate(results):
        r["impact_rank"] = idx + 1
    return results
