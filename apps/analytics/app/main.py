"""
KAIROS Analytics Engine — FastAPI Master Application
Production-quality statistical and deterministic analytical microservice.
"""

import os
os.environ["OPENBLAS_NUM_THREADS"] = "1"
os.environ["MKL_NUM_THREADS"] = "1"
os.environ["OMP_NUM_THREADS"] = "1"
os.environ["NUMEXPR_NUM_THREADS"] = "1"

import time
import uvicorn
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .routes import (
    materiality,
    anomaly,
    drivers,
    mix_analysis,
    reconciliation,
    confidence,
    abstention,
    recommendations,
    rag,
    kpis,
    feedback,
    telemetry,
    copilot
)

app = FastAPI(
    title="KAIROS Analytics Engine",
    description="Deterministic Decision Intelligence & Statistical Processing Core for BusinessIntelligence.ai",
    version="1.0.0"
)

# Enable CORS for Next.js web application
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.middleware("http")
async def add_process_time_header(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    process_time_ms = (time.time() - start_time) * 1000
    response.headers["X-Process-Time-Ms"] = f"{process_time_ms:.2f}"
    return response

# Register all routes
app.include_router(materiality.router)
app.include_router(anomaly.router)
app.include_router(drivers.router)
app.include_router(mix_analysis.router)
app.include_router(reconciliation.router)
app.include_router(confidence.router)
app.include_router(abstention.router)
app.include_router(recommendations.router)
app.include_router(rag.router)
app.include_router(kpis.router)
app.include_router(feedback.router)
app.include_router(telemetry.router)
app.include_router(copilot.router)

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "KAIROS Analytics Core",
        "mode": "deterministic_statistical",
        "llm_axiom": "LLM is NOT the source of quantitative truth."
    }

@app.get("/")
def root():
    return {
        "product": "KAIROS — KPI Intelligence-to-Action Engine",
        "docs": "/docs",
        "health": "/health",
        "api_endpoints": [
            "/api/kpis",
            "/api/insights/material",
            "/api/analytics/anomaly",
            "/api/analytics/drivers",
            "/api/analytics/mix-analysis",
            "/api/analytics/reconcile",
            "/api/analytics/confidence",
            "/api/analytics/abstention",
            "/api/recommendations",
            "/api/rag/search",
            "/api/feedback",
            "/api/telemetry",
            "/api/copilot/chat"
        ]
    }

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
