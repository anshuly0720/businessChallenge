from fastapi import APIRouter, HTTPException
from ..models.schemas import AnomalyRequest, AnomalyResult
from ..services.anomaly_service import detect_anomaly_for_kpi

router = APIRouter(prefix="/api/analytics", tags=["Anomaly Detection"])

@router.post("/anomaly", response_model=AnomalyResult)
def detect_anomaly(req: AnomalyRequest):
    """Executes deterministic rolling Z-score anomaly detection."""
    try:
        return detect_anomaly_for_kpi(req.kpi_id, req.window_size, req.z_threshold)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/anomaly/{kpi_id}", response_model=AnomalyResult)
def get_anomaly_for_kpi(kpi_id: str, window_size: int = 14, z_threshold: float = 2.0):
    """Convenience GET endpoint for anomaly detection."""
    try:
        return detect_anomaly_for_kpi(kpi_id, window_size, z_threshold)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
