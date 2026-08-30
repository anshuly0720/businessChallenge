from fastapi import APIRouter, HTTPException
from typing import List, Dict, Any, Optional
from ..models.schemas import RAGSearchRequest, RAGDocument
from ..services.rag_service import search_business_context, KNOWLEDGE_DOCS

router = APIRouter(prefix="/api/rag", tags=["RAG Business Context"])

@router.post("/search", response_model=List[RAGDocument])
def search_rag(req: RAGSearchRequest):
    """Searches governed business glossaries, playbooks, policies, and ownership matrix."""
    try:
        return search_business_context(req.query, req.top_k, req.filter_category)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/documents", response_model=List[RAGDocument])
def list_documents():
    """Lists all available governed knowledge documents."""
    return [
        {
            "id": d["id"],
            "title": d["title"],
            "category": d["category"],
            "content": d["content"],
            "relevance_score": 1.0,
            "metadata": {"tags": d["tags"]}
        }
        for d in KNOWLEDGE_DOCS
    ]
