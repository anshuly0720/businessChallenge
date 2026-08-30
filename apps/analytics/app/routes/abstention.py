from fastapi import APIRouter, HTTPException
from ..models.schemas import AbstentionRequest, AbstentionResult
from ..services.abstention_service import evaluate_abstention

router = APIRouter(prefix="/api/analytics", tags=["Abstention & Guardrails"])

@router.post("/abstention", response_model=AbstentionResult)
def evaluate_abstention_post(req: AbstentionRequest):
    """Evaluates whether the system must abstain from causal recommendations (POST)."""
    try:
        return evaluate_abstention(req.kpi_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/abstention/{kpi_id}", response_model=AbstentionResult)
def check_abstention(kpi_id: str):
    """Evaluates whether the system must abstain from causal recommendations (GET)."""
    try:
        return evaluate_abstention(kpi_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

