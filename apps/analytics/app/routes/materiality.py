from fastapi import APIRouter, HTTPException, Query
from typing import List, Dict, Any, Optional
from ..models.schemas import MaterialityScore, MaterialityRequest
from ..services.materiality_service import calculate_materiality, get_all_material_movements

router = APIRouter(prefix="", tags=["Materiality"])

@router.get("/api/insights/material", response_model=List[MaterialityScore])
def get_ranked_material_insights():
    """Returns all KPI movements ranked strictly by materiality score."""
    try:
        return get_all_material_movements()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/api/analytics/materiality", response_model=MaterialityScore)
def evaluate_materiality(req: MaterialityRequest):
    """Evaluates materiality for specific custom KPI parameters."""
    try:
        return calculate_materiality(req.kpi_id, req.current_value, req.previous_value)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
