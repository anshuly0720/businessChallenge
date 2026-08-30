import sys
import uuid
from pathlib import Path
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, Dict, Any, List

ROOT_DIR = Path(__file__).resolve().parents[4]
sys.path.append(str(ROOT_DIR / "db"))
from database import query_all, query_one, execute_write

router = APIRouter(prefix="/api/feedback", tags=["Feedback & Learning Loop"])

class FeedbackSubmission(BaseModel):
    recommendation_id: str
    user_id: str = "usr_ceo"
    rating: int # 1 (useful) or -1 (not useful)
    accepted: int # 1 (yes) or 0 (no)
    comment: Optional[str] = ""
    actual_impact: Optional[float] = None

@router.post("")
def record_feedback(payload: FeedbackSubmission):
    """Records user rating and actual outcome to continuously calibrate future recommendation rankings."""
    fb_id = f"fb_{uuid.uuid4().hex[:8]}"
    execute_write(
        """INSERT INTO feedback (id, recommendation_id, user_id, rating, accepted, comment, actual_impact)
           VALUES (?, ?, ?, ?, ?, ?, ?)""",
        (fb_id, payload.recommendation_id, payload.user_id, payload.rating, payload.accepted, payload.comment, payload.actual_impact)
    )

    # If actual impact provided, also insert into outcomes
    if payload.actual_impact is not None:
        out_id = f"out_{uuid.uuid4().hex[:8]}"
        execute_write(
            """INSERT INTO recommendation_outcomes (id, recommendation_id, expected_impact, actual_impact, success, measurement_window)
               VALUES (?, ?, ?, ?, ?, ?)""",
            (out_id, payload.recommendation_id, f"{payload.actual_impact:+.1f}% actual", payload.actual_impact, 1 if payload.rating > 0 else 0, "verified")
        )

    # Update recommendation status
    if payload.accepted == 1:
        execute_write("UPDATE recommendations SET status = 'accepted' WHERE id = ?", (payload.recommendation_id,))

    return {"status": "success", "feedback_id": fb_id, "message": "Feedback recorded for learning model calibration."}

@router.get("/stats")
def get_feedback_stats():
    """Returns historical recommendation performance and feedback distribution."""
    feedbacks = query_all(
        """SELECT f.*, r.action, r.business_lever, r.owner, u.name as user_name, u.role as user_role
           FROM feedback f
           JOIN recommendations r ON f.recommendation_id = r.id
           JOIN users u ON f.user_id = u.id
           ORDER BY f.created_at DESC"""
    )
    outcomes = query_all("SELECT * FROM recommendation_outcomes")
    
    total_fb = len(feedbacks)
    useful_count = sum(1 for f in feedbacks if f["rating"] > 0)
    accepted_count = sum(1 for f in feedbacks if f["accepted"] == 1)

    success_rate = (sum(1 for o in outcomes if o["success"] == 1) / len(outcomes)) if outcomes else 0.85
    avg_impact = (sum(o["actual_impact"] for o in outcomes) / len(outcomes)) if outcomes else 7.2

    return {
        "total_feedback_count": total_fb,
        "usefulness_rate": round(useful_count / total_fb, 2) if total_fb > 0 else 1.0,
        "acceptance_rate": round(accepted_count / total_fb, 2) if total_fb > 0 else 1.0,
        "overall_success_rate": round(success_rate, 2),
        "average_actual_impact": f"+{avg_impact:.1f}%",
        "recent_feedback": feedbacks
    }
