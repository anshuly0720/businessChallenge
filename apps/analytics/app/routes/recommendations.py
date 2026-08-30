from fastapi import APIRouter, HTTPException, Query
from typing import List, Dict, Any, Optional
from ..models.schemas import RecommendationItem, RecommendationRequest
from ..services.recommendation_service import get_recommendations_for_kpi

router = APIRouter(prefix="/api/recommendations", tags=["Recommendations"])

@router.get("/{kpi_id}", response_model=List[RecommendationItem])
def get_recommendations(kpi_id: str, user_role: str = "CEO"):
    """Fetches ranked recommendations with business constraints and outcome metrics."""
    try:
        return get_recommendations_for_kpi(kpi_id, user_role)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("", response_model=List[RecommendationItem])
def query_recommendations(req: RecommendationRequest):
    """Queries governed recommendations based on driver and user role."""
    try:
        return get_recommendations_for_kpi(req.kpi_id, req.user_role)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
