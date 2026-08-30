"""
Deterministic Anomaly Detection Engine for KAIROS
Applies rolling mean, rolling standard deviation, and rolling Z-score.
Returns explicit severity scores and statistical bounds.
"""

import sys
from pathlib import Path
from typing import List, Dict, Any, Optional
import numpy as np
import pandas as pd

ROOT_DIR = Path(__file__).resolve().parents[4]
sys.path.append(str(ROOT_DIR / "db"))
from database import query_all, query_one

def detect_anomaly_for_kpi(
    kpi_id: str,
    window_size: int = 14,
    z_threshold: float = 2.0
) -> Dict[str, Any]:
    """
    Computes rolling mean and standard deviation over historical snapshots.
    Identifies if the current snapshot value violates the statistical threshold.
    """
    # Fetch historical daily aggregated data for the KPI
    if kpi_id == "kpi_rev":
        rows = query_all(
            """SELECT order_date as dt, SUM(net_amount) as val 
               FROM orders GROUP BY order_date ORDER BY order_date ASC"""
        )
    elif kpi_id == "kpi_conv":
        rows = query_all(
            """SELECT date as dt, CAST(SUM(orders_count) AS FLOAT) / NULLIF(SUM(sessions_count), 0) as val 
               FROM sessions GROUP BY date ORDER BY date ASC"""
        )
    elif kpi_id == "kpi_margin":
        rows = query_all(
            """SELECT order_date as dt, 
               SUM(net_amount - cogs - fulfillment_cost) / NULLIF(SUM(net_amount), 0) as val 
               FROM orders GROUP BY order_date ORDER BY order_date ASC"""
        )
    elif kpi_id == "kpi_ai_adopt":
        # Sparse KPI with only 3 snapshots
        rows = query_all(
            """SELECT timestamp as dt, value as val 
               FROM kpi_snapshots WHERE kpi_id = 'kpi_ai_adopt' ORDER BY timestamp ASC"""
        )
    else:
        rows = []

    if not rows or len(rows) < 4:
        # Sparse history condition!
        return {
            "kpi_id": kpi_id,
            "is_anomaly": False,
            "severity": "sparse_history",
            "score": 0.0,
            "z_score": 0.0,
            "rolling_mean": rows[-1]["val"] if rows else 0.0,
            "rolling_std": 0.0,
            "current_value": rows[-1]["val"] if rows else 0.0,
            "method": "rolling_z_score",
            "observation_count": len(rows),
            "details": {
                "message": f"Insufficient sample size (n={len(rows)}). Minimum 7 observations required for anomaly evaluation.",
                "historical_count": len(rows)
            }
        }

    df = pd.DataFrame(rows)
    df["val"] = pd.to_numeric(df["val"], errors="coerce").fillna(0.0)

    # Use rolling window before current point
    baseline = df["val"].iloc[:-1]
    current_val = float(df["val"].iloc[-1])

    # Window slice
    window_data = baseline.tail(window_size)
    rolling_mean = float(window_data.mean())
    rolling_std = float(window_data.std())

    if rolling_std == 0 or np.isnan(rolling_std):
        rolling_std = max(1e-6, abs(rolling_mean) * 0.05)

    z_score = (current_val - rolling_mean) / rolling_std

    # Severity mapping
    abs_z = abs(z_score)
    is_anomaly = abs_z >= z_threshold

    if abs_z >= 3.0:
        severity = "critical"
        score = min(1.0, 0.85 + (abs_z - 3.0) * 0.05)
    elif abs_z >= 2.0:
        severity = "high"
        score = 0.70 + (abs_z - 2.0) * 0.15
    elif abs_z >= 1.5:
        severity = "medium"
        score = 0.50 + (abs_z - 1.5) * 0.20
    else:
        severity = "nominal"
        score = (abs_z / 1.5) * 0.50

    return {
        "kpi_id": kpi_id,
        "is_anomaly": is_anomaly,
        "severity": severity,
        "score": round(score, 3),
        "z_score": round(z_score, 2),
        "rolling_mean": round(rolling_mean, 4),
        "rolling_std": round(rolling_std, 4),
        "current_value": round(current_val, 4),
        "method": "rolling_z_score",
        "observation_count": len(df),
        "details": {
            "window_size": window_size,
            "upper_bound_2sigma": round(rolling_mean + 2 * rolling_std, 4),
            "lower_bound_2sigma": round(rolling_mean - 2 * rolling_std, 4),
            "deviation_from_mean_pct": round(((current_val - rolling_mean) / rolling_mean) * 100, 2) if rolling_mean != 0 else 0.0
        }
    }
