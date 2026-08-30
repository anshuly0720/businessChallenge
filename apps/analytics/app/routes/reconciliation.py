from fastapi import APIRouter, HTTPException
from ..models.schemas import ReconciliationRequest, ReconciliationResult
from ..services.reconciliation_service import reconcile_kpi_sources

router = APIRouter(prefix="/api/analytics", tags=["Reconciliation"])

@router.post("/reconcile", response_model=ReconciliationResult)
def reconcile_sources(req: ReconciliationRequest):
    """Executes cross-source data reconciliation between primary & secondary ledgers."""
    try:
        return reconcile_kpi_sources(req.kpi_id, req.primary_source_id, req.secondary_source_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/reconcile/{kpi_id}", response_model=ReconciliationResult)
def get_reconciliation_for_kpi(kpi_id: str):
    """Convenience GET endpoint for KPI reconciliation."""
    try:
        return reconcile_kpi_sources(kpi_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
