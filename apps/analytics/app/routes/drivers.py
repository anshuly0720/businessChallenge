from fastapi import APIRouter, HTTPException, Query
from typing import List, Dict, Any, Optional
from ..models.schemas import DriverDecompositionRequest, DriverDecompositionResponse
from ..services.driver_service import decompose_revenue_drivers, get_dimension_breakdown

router = APIRouter(prefix="/api/analytics", tags=["Driver Attribution"])

@router.post("/drivers", response_model=DriverDecompositionResponse)
def get_driver_decomposition(req: DriverDecompositionRequest):
    """Calculates deterministic mathematical decomposition and ranked drivers."""
    try:
        return decompose_revenue_drivers(req.kpi_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/drivers/{kpi_id}", response_model=DriverDecompositionResponse)
def get_drivers_for_kpi(kpi_id: str):
    """Convenience GET endpoint for driver waterfall."""
    try:
        return decompose_revenue_drivers(kpi_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/segmentation/{kpi_id}")
def get_segmentation(kpi_id: str, dimension: str = "device"):
    """Returns period-over-period segment breakdown."""
    try:
        return get_dimension_breakdown(kpi_id, dimension)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
