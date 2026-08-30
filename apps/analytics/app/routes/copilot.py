from fastapi import APIRouter, HTTPException
from ..models.schemas import CopilotChatRequest, CopilotStructuredResponse
from ..services.copilot_service import run_copilot_pipeline

router = APIRouter(prefix="/api/copilot", tags=["AI Copilot"])

@router.post("/chat", response_model=CopilotStructuredResponse)
def copilot_chat(req: CopilotChatRequest):
    """
    Handles user natural language questions through structured tool orchestration and persona adaptation.
    """
    try:
        return run_copilot_pipeline(
            message=req.message,
            user_role=req.user_role,
            user_id=req.user_id,
            selected_kpi_id=req.selected_kpi_id or "kpi_rev"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
