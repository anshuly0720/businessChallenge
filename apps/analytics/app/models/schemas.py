"""
Pydantic Models and Data Schemas for KAIROS Analytics Engine
Strictly validates all deterministic inputs, analytical parameters, and output contracts.
"""

from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
from datetime import datetime

class KPIDefinition(BaseModel):
    id: str
    name: str
    description: Optional[str] = None
    definition: str
    formula: str
    unit: str
    owner: str
    refresh_frequency: str
    grain: str
    target: float
    warning_threshold: float
    critical_threshold: float
    dimensions: List[str] = []

class MaterialityRequest(BaseModel):
    kpi_id: str
    current_value: float
    previous_value: float
    target: float
    timeframe: str = "7d"
    historical_std: Optional[float] = None

class MaterialityScore(BaseModel):
    kpi_id: str
    kpi_name: str
    current_value: float
    previous_value: float
    change_absolute: float
    change_percent: float
    materiality_score: float # 0.0 to 1.0
    severity: str # 'critical', 'warning', 'nominal'
    is_material: bool
    unusualness_z: float
    impact_rank: int
    rationale: str

class AnomalyRequest(BaseModel):
    kpi_id: str
    values: Optional[List[float]] = None
    timestamps: Optional[List[str]] = None
    window_size: int = 7
    z_threshold: float = 2.0

class AnomalyResult(BaseModel):
    kpi_id: str
    is_anomaly: bool
    severity: str # 'critical', 'high', 'medium', 'low', 'nominal'
    score: float # normalized anomaly score 0..1
    z_score: float
    rolling_mean: float
    rolling_std: float
    current_value: float
    method: str # 'rolling_z_score'
    details: Dict[str, Any]

class DriverDecompositionRequest(BaseModel):
    kpi_id: str
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    dimension: Optional[str] = None # 'device', 'channel', 'region', 'product_category'

class DriverItem(BaseModel):
    driver_id: str
    name: str
    dimension: str
    dimension_value: Optional[str] = None
    contribution: float # -1.0 to 1.0 (relative attribution share)
    absolute_impact: float # absolute currency/units impact
    statistical_strength: float # 0.0 to 1.0
    confidence: float # 0.0 to 1.0
    method: str
    rank: int
    prior_period_value: Optional[float] = None
    current_period_value: Optional[float] = None
    pct_change: Optional[float] = None

class DriverDecompositionResponse(BaseModel):
    kpi_id: str
    kpi_name: str
    total_change: float
    total_change_pct: float
    formula_decomposition: Dict[str, float] # e.g. {'traffic_effect': -3840000, 'conversion_effect': -4960000, 'aov_effect': -2400000}
    ranked_drivers: List[DriverItem]
    waterfall_data: List[Dict[str, Any]]

class MixAnalysisRequest(BaseModel):
    kpi_id: str
    dimension: str = "product_category"
    prior_period_days: int = 30
    current_period_days: int = 30

class MixAnalysisResponse(BaseModel):
    kpi_id: str
    dimension: str
    total_margin_change_bps: float
    volume_effect_bps: float
    rate_effect_bps: float
    mix_effect_bps: float
    category_breakdown: List[Dict[str, Any]]
    explanation: str

class ReconciliationRequest(BaseModel):
    kpi_id: str
    primary_source_id: str = "src_sales_db"
    secondary_source_id: str = "src_fin_erp"

class ReconciliationResult(BaseModel):
    kpi_id: str
    primary_source: str
    primary_value: float
    primary_freshness: str
    primary_quality: float
    secondary_source: str
    secondary_value: float
    secondary_freshness: str
    secondary_quality: float
    discrepancy_absolute: float
    discrepancy_pct: float
    status: str # 'matched', 'minor_discrepancy', 'material_conflict'
    requires_abstention: bool
    reasons: List[str]
    audit_notes: str

class ConfidenceRequest(BaseModel):
    kpi_id: str
    data_quality_score: float = 0.98
    statistical_strength: float = 0.90
    freshness_minutes: int = 15
    historical_consistency: float = 0.88
    cross_source_agreement: float = 0.95
    sample_size: int = 5000

class ConfidenceResult(BaseModel):
    kpi_id: str
    confidence_score: float # 0.0 to 1.0
    confidence_tier: str # 'High' (>=0.85), 'Medium' (0.65-0.84), 'Low' (<0.65)
    factors: Dict[str, float]
    breakdown_weights: Dict[str, float]
    formula: str

class AbstentionRequest(BaseModel):
    kpi_id: str
    observation_count: Optional[int] = None
    computed_confidence: Optional[float] = None
    cross_source_discrepancy_pct: Optional[float] = None
    data_quality_score: Optional[float] = None

class AbstentionResult(BaseModel):
    should_abstain: bool
    severity: str # 'abstain_critical', 'abstain_advisory', 'proceed'
    reasons: List[str]
    confidence_score: float
    observation_count: int
    suggested_actions: List[str]
    abstention_notice: Optional[str] = None

class RecommendationRequest(BaseModel):
    kpi_id: str
    driver_id: Optional[str] = None
    user_role: str = "CEO"

class RecommendationItem(BaseModel):
    id: str
    kpi_id: str
    driver_id: Optional[str]
    action: str
    business_lever: str
    owner: str
    expected_impact: str
    confidence: float
    constraints: Dict[str, Any]
    monitoring_plan: List[str]
    time_horizon: str
    status: str
    historical_success_rate: float
    avg_past_impact: str
    rank: int

class RAGSearchRequest(BaseModel):
    query: str
    top_k: int = 5
    filter_category: Optional[str] = None

class RAGDocument(BaseModel):
    id: str
    title: str
    category: str
    content: str
    relevance_score: float
    metadata: Dict[str, Any]

class CopilotChatRequest(BaseModel):
    message: str
    user_role: str = "CEO"
    user_id: str = "usr_ceo"
    selected_kpi_id: Optional[str] = "kpi_rev"
    scenario_override: Optional[str] = None

class CopilotToolCall(BaseModel):
    tool: str
    arguments: Dict[str, Any]
    output: Any
    latency_ms: float

class CopilotStructuredResponse(BaseModel):
    summary: str
    key_findings: List[str]
    evidence_ids: List[str]
    uncertainty: List[str]
    recommended_actions: List[str]
    monitoring_plan: List[str]
    abstention_flag: bool
    tool_calls_executed: List[CopilotToolCall]
    persona_adaptation_applied: str
    telemetry: Dict[str, Any]
