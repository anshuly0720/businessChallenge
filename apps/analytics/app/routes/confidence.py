from fastapi import APIRouter, HTTPException
from ..models.schemas import ConfidenceRequest, ConfidenceResult
from ..services.confidence_service import compute_confidence_score

router = APIRouter(prefix="/api/analytics", tags=["Confidence Engine"])

@router.post("/confidence", response_model=ConfidenceResult)
def calculate_confidence(req: ConfidenceRequest):
    """Calculates deterministic 5-factor confidence score."""
    try:
        return compute_confidence_score(
            kpi_id=req.kpi_id,
            data_quality=req.data_quality_score,
            statistical_strength=req.statistical_strength,
            freshness_minutes=req.freshness_minutes,
            historical_consistency=req.historical_consistency,
            cross_source_agreement=req.cross_source_agreement
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/confidence/{kpi_id}", response_model=ConfidenceResult)
def get_confidence_for_kpi(kpi_id: str):
    """Convenience GET endpoint for KPI confidence."""
    try:
        if kpi_id == "kpi_ai_adopt":
            return compute_confidence_score(kpi_id, data_quality=0.60, statistical_strength=0.20, freshness_minutes=1440, historical_consistency=0.25, cross_source_agreement=0.40)
        return compute_confidence_score(kpi_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
