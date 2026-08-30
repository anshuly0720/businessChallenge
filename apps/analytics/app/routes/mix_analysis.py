from fastapi import APIRouter, HTTPException
from ..models.schemas import MixAnalysisRequest, MixAnalysisResponse
from ..services.mix_service import calculate_mix_analysis

router = APIRouter(prefix="/api/analytics", tags=["Mix Analysis"])

@router.post("/mix-analysis", response_model=MixAnalysisResponse)
def compute_mix(req: MixAnalysisRequest):
    """Computes deterministic Volume, Rate, and Mix decomposition."""
    try:
        return calculate_mix_analysis(req.kpi_id, req.dimension)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/mix-analysis/{kpi_id}", response_model=MixAnalysisResponse)
def get_mix(kpi_id: str, dimension: str = "product_category"):
    """Convenience GET endpoint for mix analysis."""
    try:
        return calculate_mix_analysis(kpi_id, dimension)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
