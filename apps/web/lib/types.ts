export type Role = "CEO" | "Marketing Manager" | "Regional Manager" | "Analyst" | "Admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  department: string;
}

export interface KPIData {
  id: string;
  name: string;
  description: string;
  definition: string;
  formula: string;
  unit: string;
  owner: string;
  refresh_frequency: string;
  grain: string;
  target: number;
  warning_threshold: number;
  critical_threshold: number;
  current_value: number;
  previous_value: number;
  delta_absolute: number;
  delta_percent: number;
  dimensions: string[];
}

export interface MaterialityScore {
  kpi_id: string;
  kpi_name: string;
  unit: string;
  current_value: number;
  previous_value: number;
  target: number;
  change_absolute: number;
  change_percent: number;
  materiality_score: number;
  severity: "critical" | "warning" | "nominal";
  is_material: boolean;
  unusualness_z: number;
  impact_rank: number;
  rationale: string;
}

export interface AnomalyResult {
  kpi_id: string;
  is_anomaly: boolean;
  severity: string;
  score: number;
  z_score: number;
  rolling_mean: number;
  rolling_std: number;
  current_value: number;
  method: string;
  observation_count: number;
  details: {
    window_size: number;
    upper_bound_2sigma: number;
    lower_bound_2sigma: number;
    deviation_from_mean_pct: number;
  };
}

export interface DriverItem {
  driver_id: string;
  name: string;
  dimension: string;
  dimension_value?: string;
  contribution: number;
  absolute_impact: number;
  statistical_strength: number;
  confidence: number;
  method: string;
  rank: number;
}

export interface DriverDecomposition {
  kpi_id: string;
  kpi_name: string;
  current_value: number;
  previous_value: number;
  total_change: number;
  total_change_pct: number;
  formula_decomposition: {
    traffic_effect: number;
    conversion_effect: number;
    aov_effect: number;
  };
  ranked_drivers: DriverItem[];
  waterfall_data: {
    name: string;
    value: number;
    type: "baseline" | "negative" | "positive" | "total";
    category: string;
  }[];
}

export interface MixAnalysis {
  kpi_id: string;
  dimension: string;
  prior_margin_pct: number;
  current_margin_pct: number;
  total_margin_change_bps: number;
  volume_effect_bps: number;
  rate_effect_bps: number;
  mix_effect_bps: number;
  category_breakdown: {
    category: string;
    share_period_0: number;
    share_period_1: number;
    share_shift_pts: number;
    margin_rate_0: number;
    margin_rate_1: number;
    margin_rate_delta_bps: number;
    rate_effect_bps: number;
    mix_effect_bps: number;
    net_impact_bps: number;
  }[];
  method: string;
  explanation: string;
}

export interface ReconciliationResult {
  kpi_id: string;
  primary_source: string;
  primary_source_id: string;
  primary_value: number;
  primary_freshness: string;
  primary_quality: number;
  secondary_source: string;
  secondary_source_id: string;
  secondary_value: number;
  secondary_freshness: string;
  secondary_quality: number;
  discrepancy_absolute: number;
  discrepancy_pct: number;
  status: "matched" | "minor_discrepancy" | "material_conflict";
  requires_abstention: boolean;
  reasons: string[];
  audit_notes: string;
}

export interface ConfidenceResult {
  kpi_id: string;
  confidence_score: number;
  confidence_tier: "High" | "Medium" | "Low";
  factors: {
    data_quality: number;
    statistical_strength: number;
    freshness: number;
    historical_consistency: number;
    cross_source_agreement: number;
  };
  breakdown_weights: {
    data_quality_weight: number;
    statistical_strength_weight: number;
    freshness_weight: number;
    historical_consistency_weight: number;
    cross_source_agreement_weight: number;
  };
  formula: string;
}

export interface AbstentionResult {
  kpi_id: string;
  should_abstain: boolean;
  severity: string;
  reasons: string[];
  confidence_score: number;
  observation_count: number;
  suggested_actions: string[];
  abstention_notice?: string;
}

export interface Recommendation {
  id: string;
  kpi_id: string;
  driver_id?: string;
  action: string;
  business_lever: string;
  owner: string;
  expected_impact: string;
  confidence: number;
  constraints: Record<string, any>;
  monitoring_plan: string[];
  time_horizon: string;
  status: string;
  historical_success_rate: number;
  avg_past_impact: string;
  rank: number;
}

export interface CopilotToolCall {
  tool: string;
  arguments: Record<string, any>;
  output: any;
  latency_ms: number;
}

export interface CopilotResponse {
  summary: string;
  key_findings: string[];
  evidence_ids: string[];
  uncertainty: string[];
  recommended_actions: string[];
  monitoring_plan: string[];
  abstention_flag: boolean;
  tool_calls_executed: CopilotToolCall[];
  persona_adaptation_applied: string;
  telemetry: {
    request_id?: string;
    total_latency_ms: number;
    sql_latency_ms: number;
    analytics_latency_ms: number;
    llm_latency_ms: number;
    input_tokens: number;
    output_tokens: number;
    estimated_cost_usd: number;
  };
}

export interface TelemetryData {
  summary: {
    total_requests: number;
    avg_latency_ms: number;
    sql_latency_ms: number;
    analytics_latency_ms: number;
    llm_latency_ms: number;
    total_input_tokens: number;
    total_output_tokens: number;
    total_estimated_cost_usd: number;
    cache_hit_rate: number;
    active_model: string;
  };
  pricing_model: {
    input_per_million_usd: number;
    output_per_million_usd: number;
  };
  recent_llm_calls: any[];
  recent_audit_events: any[];
}

export type ScenarioType = "revenue_decline" | "margin_compression" | "sparse_history" | "conflicting_sources" | "role_restricted";

export interface SegmentData {
  segment: string;
  current_value: number;
  previous_value: number;
  change_percent: number;
  cur_orders?: number;
  prev_orders?: number;
}

export interface LineageStep {
  id?: string;
  step_order: number;
  table_name: string;
  transformation: string;
  description: string;
  source_name?: string;
  data_quality_score: number;
  title?: string;
  table?: string;
  transform?: string;
  status?: string;
}

export interface FeedbackEntry {
  id: string;
  action: string;
  rating: number;
  actual_impact?: number;
  comment?: string;
  created_at?: string;
}

export interface FeedbackStats {
  total_feedback_count: number;
  usefulness_rate: number;
  acceptance_rate: number;
  overall_success_rate: number;
  average_actual_impact: string;
  recent_feedback: FeedbackEntry[];
}

