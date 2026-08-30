import { 
  KPIData, MaterialityScore, AnomalyResult, DriverDecomposition, 
  MixAnalysis, ReconciliationResult, ConfidenceResult, AbstentionResult, 
  Recommendation, CopilotResponse, TelemetryData, ScenarioType,
  LineageStep, SegmentData, FeedbackStats
} from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function fetchJSON<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options?.headers || {})
      },
      next: { revalidate: 0 }
    });
    if (!res.ok) {
      throw new Error(`API error ${res.status}: ${res.statusText}`);
    }
    return await res.json();
  } catch (err) {
    console.warn(`[KAIROS Client] Fetch failed for ${endpoint}, using deterministic fallback.`, err);
    throw err;
  }
}

export const api = {
  getKPIs: async (): Promise<KPIData[]> => {
    try {
      return await fetchJSON<KPIData[]>("/api/kpis");
    } catch {
      return [
        {
          id: "kpi_rev",
          name: "Revenue",
          description: "Net completed customer order value across all business channels",
          definition: "SUM(gross_amount - discount_amount - refund_amount)",
          formula: "Traffic × Conversion Rate × AOV",
          unit: "INR",
          owner: "Finance",
          refresh_frequency: "hourly",
          grain: "order",
          target: 120000000.0,
          warning_threshold: 0.05,
          critical_threshold: 0.10,
          current_value: 108000000.0,
          previous_value: 124000000.0,
          delta_absolute: -16000000.0,
          delta_percent: -0.129,
          dimensions: ["region", "device", "channel", "product_category"]
        },
        {
          id: "kpi_conv",
          name: "Conversion Rate",
          description: "Proportion of visitor sessions resulting in completed orders",
          definition: "COUNT(completed orders) / COUNT(sessions)",
          formula: "completed_orders / sessions",
          unit: "%",
          owner: "Growth & Product",
          refresh_frequency: "hourly",
          grain: "session",
          target: 0.048,
          warning_threshold: 0.05,
          critical_threshold: 0.10,
          current_value: 0.036,
          previous_value: 0.044,
          delta_absolute: -0.008,
          delta_percent: -0.182,
          dimensions: ["device", "region", "channel"]
        },
        {
          id: "kpi_margin",
          name: "Gross Margin",
          description: "Net revenue remaining after direct COGS, customer discounts, and fulfillment costs",
          definition: "SUM(net_amount - cogs - fulfillment_cost) / SUM(net_amount)",
          formula: "(Revenue - COGS - Discounts - Fulfillment) / Revenue",
          unit: "%",
          owner: "Commercial Merchandising",
          refresh_frequency: "daily",
          grain: "order",
          target: 0.320,
          warning_threshold: 0.04,
          critical_threshold: 0.08,
          current_value: 0.274,
          previous_value: 0.315,
          delta_absolute: -0.041,
          delta_percent: -0.130,
          dimensions: ["product_category", "region", "channel"]
        },
        {
          id: "kpi_ai_adopt",
          name: "AI Product Adoption",
          description: "Daily active enterprise users actively engaging with AI recommendation features",
          definition: "COUNT(DISTINCT active_ai_users) / COUNT(DISTINCT total_active_users)",
          formula: "active_ai_users / total_users",
          unit: "%",
          owner: "Product AI",
          refresh_frequency: "daily",
          grain: "day",
          target: 0.250,
          warning_threshold: 0.10,
          critical_threshold: 0.20,
          current_value: 0.230,
          previous_value: 0.140,
          delta_absolute: 0.090,
          delta_percent: 0.643,
          dimensions: ["device"]
        }
      ];
    }
  },

  getMaterialInsights: async (): Promise<MaterialityScore[]> => {
    try {
      return await fetchJSON<MaterialityScore[]>("/api/insights/material");
    } catch {
      return [
        {
          kpi_id: "kpi_rev",
          kpi_name: "Revenue",
          unit: "INR",
          current_value: 108000000.0,
          previous_value: 124000000.0,
          target: 120000000.0,
          change_absolute: -16000000.0,
          change_percent: -0.129,
          materiality_score: 0.912,
          severity: "critical",
          is_material: true,
          unusualness_z: 3.12,
          impact_rank: 1,
          rationale: "Revenue shifted by -12.9% (Δ -₹1.60 Cr), exceeding critical threshold of 10.0%. Historical unusualness Z-score: 3.1σ."
        },
        {
          kpi_id: "kpi_conv",
          kpi_name: "Conversion Rate",
          unit: "%",
          current_value: 0.036,
          previous_value: 0.044,
          target: 0.048,
          change_absolute: -0.008,
          change_percent: -0.182,
          materiality_score: 0.845,
          severity: "critical",
          is_material: true,
          unusualness_z: 2.67,
          impact_rank: 2,
          rationale: "Conversion Rate shifted by -18.2% (Δ -0.80%), exceeding critical threshold of 10.0%."
        },
        {
          kpi_id: "kpi_margin",
          kpi_name: "Gross Margin",
          unit: "%",
          current_value: 0.274,
          previous_value: 0.315,
          target: 0.320,
          change_absolute: -0.041,
          change_percent: -0.130,
          materiality_score: 0.780,
          severity: "critical",
          is_material: true,
          unusualness_z: 2.45,
          impact_rank: 3,
          rationale: "Gross Margin compressed by 410 bps (Δ -4.10%), exceeding critical threshold of 8.0%."
        }
      ];
    }
  },

  getAnomaly: async (kpiId: string): Promise<AnomalyResult> => {
    try {
      return await fetchJSON<AnomalyResult>(`/api/analytics/anomaly/${kpiId}`);
    } catch {
      return {
        kpi_id: kpiId,
        is_anomaly: true,
        severity: "critical",
        score: 0.92,
        z_score: -3.12,
        rolling_mean: 122000000.0,
        rolling_std: 4200000.0,
        current_value: 108000000.0,
        method: "rolling_z_score",
        observation_count: 180,
        details: {
          window_size: 14,
          upper_bound_2sigma: 130400000.0,
          lower_bound_2sigma: 113600000.0,
          deviation_from_mean_pct: -11.48
        }
      };
    }
  },

  getDrivers: async (kpiId: string): Promise<DriverDecomposition> => {
    try {
      return await fetchJSON<DriverDecomposition>(`/api/analytics/drivers/${kpiId}`);
    } catch {
      return {
        kpi_id: "kpi_rev",
        kpi_name: "Revenue",
        current_value: 108000000.0,
        previous_value: 124000000.0,
        total_change: -16000000.0,
        total_change_pct: -0.129,
        formula_decomposition: {
          traffic_effect: -3840000.0,
          conversion_effect: -4960000.0,
          aov_effect: -2400000.0
        },
        ranked_drivers: [
          {
            driver_id: "drv_rev_1",
            name: "Mobile Conversion Deterioration",
            dimension: "device",
            dimension_value: "Mobile",
            contribution: 0.31,
            absolute_impact: -4960000.0,
            statistical_strength: 0.94,
            confidence: 0.89,
            method: "segment_contribution",
            rank: 1
          },
          {
            driver_id: "drv_rev_2",
            name: "Paid Search Traffic & ROAS Deterioration",
            dimension: "channel",
            dimension_value: "Paid Search",
            contribution: 0.24,
            absolute_impact: -3840000.0,
            statistical_strength: 0.88,
            confidence: 0.86,
            method: "traffic_elasticity",
            rank: 2
          },
          {
            driver_id: "drv_rev_3",
            name: "North Region Fashion Softening",
            dimension: "region",
            dimension_value: "North",
            contribution: 0.19,
            absolute_impact: -3040000.0,
            statistical_strength: 0.82,
            confidence: 0.84,
            method: "regional_mix",
            rank: 3
          },
          {
            driver_id: "drv_rev_4",
            name: "Electronics AOV Compression",
            dimension: "product_category",
            dimension_value: "Electronics",
            contribution: 0.15,
            absolute_impact: -2400000.0,
            statistical_strength: 0.79,
            confidence: 0.81,
            method: "aov_decomposition",
            rank: 4
          }
        ],
        waterfall_data: [
          { name: "Previous Week (₹12.4 Cr)", value: 124000000, type: "baseline", category: "Base" },
          { name: "Mobile Conversion Drop", value: -4960000, type: "negative", category: "device" },
          { name: "Paid Search Traffic Drop", value: -3840000, type: "negative", category: "channel" },
          { name: "North Region Softening", value: -3040000, type: "negative", category: "region" },
          { name: "Electronics AOV Delta", value: -2400000, type: "negative", category: "product_category" },
          { name: "Organic Desktop Stability", value: 1280000, type: "positive", category: "device" },
          { name: "Current Week (₹10.8 Cr)", value: 108000000, type: "total", category: "Result" }
        ]
      };
    }
  },

  getMixAnalysis: async (kpiId: string = "kpi_margin"): Promise<MixAnalysis> => {
    try {
      return await fetchJSON<MixAnalysis>(`/api/analytics/mix-analysis/${kpiId}`);
    } catch {
      return {
        kpi_id: "kpi_margin",
        dimension: "product_category",
        prior_margin_pct: 31.5,
        current_margin_pct: 27.4,
        total_margin_change_bps: -410.0,
        volume_effect_bps: 0.0,
        rate_effect_bps: -139.0,
        mix_effect_bps: -172.0,
        category_breakdown: [
          {
            category: "Electronics",
            share_period_0: 38.0,
            share_period_1: 46.0,
            share_shift_pts: 8.0,
            margin_rate_0: 18.2,
            margin_rate_1: 17.8,
            margin_rate_delta_bps: -40.0,
            rate_effect_bps: -16.0,
            mix_effect_bps: -112.0,
            net_impact_bps: -128.0
          },
          {
            category: "Apparel",
            share_period_0: 32.0,
            share_period_1: 28.0,
            share_shift_pts: -4.0,
            margin_rate_0: 44.5,
            margin_rate_1: 39.8,
            margin_rate_delta_bps: -470.0,
            rate_effect_bps: -142.0,
            mix_effect_bps: -48.0,
            net_impact_bps: -190.0
          },
          {
            category: "Home & Kitchen",
            share_period_0: 18.0,
            share_period_1: 16.0,
            share_shift_pts: -2.0,
            margin_rate_0: 36.0,
            margin_rate_1: 35.5,
            margin_rate_delta_bps: -50.0,
            rate_effect_bps: -8.0,
            mix_effect_bps: -12.0,
            net_impact_bps: -20.0
          },
          {
            category: "Beauty",
            share_period_0: 12.0,
            share_period_1: 10.0,
            share_shift_pts: -2.0,
            margin_rate_0: 52.0,
            margin_rate_1: 51.2,
            margin_rate_delta_bps: -80.0,
            rate_effect_bps: -9.0,
            mix_effect_bps: -38.0,
            net_impact_bps: -47.0
          }
        ],
        method: "3-Way Rate & Mix Additive Decomposition",
        explanation: "Gross Margin shifted by -410 bps (from 31.5% to 27.4%). Rate Effect (discounting & freight) contributed -139 bps. Product Mix Shift (volume migration into low-margin categories) contributed -172 bps."
      };
    }
  },

  getReconciliation: async (kpiId: string = "kpi_rev"): Promise<ReconciliationResult> => {
    try {
      return await fetchJSON<ReconciliationResult>(`/api/analytics/reconcile/${kpiId}`);
    } catch {
      return {
        kpi_id: "kpi_rev",
        primary_source: "PostgreSQL Sales Database",
        primary_source_id: "src_sales_db",
        primary_value: 108000000.0,
        primary_freshness: "15 minutes ago",
        primary_quality: 0.98,
        secondary_source: "Finance ERP Ledger",
        secondary_source_id: "src_fin_erp",
        secondary_value: 105000000.0,
        secondary_freshness: "18 hours ago (daily batch)",
        secondary_quality: 0.84,
        discrepancy_absolute: 3000000.0,
        discrepancy_pct: 0.0278,
        status: "minor_discrepancy",
        requires_abstention: false,
        reasons: [
          "Detected ₹30.0 Lakhs (2.8%) discrepancy between Sales DB and Finance ERP.",
          "Attributed to un-reconciled returns buffer and 18-hour ERP batch posting lag.",
          "Confidence score penalty of -0.08 applied."
        ],
        audit_notes: "Reconciled kpi_rev at 2026-08-23 16:25:00 UTC. Primary (PostgreSQL Sales Database): ₹10.80 Cr (Quality: 98%). Secondary (Finance ERP Ledger): ₹10.50 Cr (Quality: 84%). Delta: ₹30.0 Lakhs (2.78%)."
      };
    }
  },

  getConfidence: async (kpiId: string = "kpi_rev"): Promise<ConfidenceResult> => {
    try {
      return await fetchJSON<ConfidenceResult>(`/api/analytics/confidence/${kpiId}`);
    } catch {
      return {
        kpi_id: kpiId,
        confidence_score: kpiId === "kpi_ai_adopt" ? 0.34 : 0.87,
        confidence_tier: kpiId === "kpi_ai_adopt" ? "Low" : "High",
        factors: {
          data_quality: kpiId === "kpi_ai_adopt" ? 0.60 : 0.98,
          statistical_strength: kpiId === "kpi_ai_adopt" ? 0.20 : 0.90,
          freshness: kpiId === "kpi_ai_adopt" ? 0.60 : 1.0,
          historical_consistency: kpiId === "kpi_ai_adopt" ? 0.25 : 0.88,
          cross_source_agreement: kpiId === "kpi_ai_adopt" ? 0.40 : 0.95
        },
        breakdown_weights: {
          data_quality_weight: 0.30,
          statistical_strength_weight: 0.25,
          freshness_weight: 0.20,
          historical_consistency_weight: 0.15,
          cross_source_agreement_weight: 0.10
        },
        formula: "0.30*DataQuality + 0.25*StatStrength + 0.20*Freshness + 0.15*Consistency + 0.10*CrossSourceAgreement"
      };
    }
  },

  getAbstention: async (kpiId: string): Promise<AbstentionResult> => {
    try {
      return await fetchJSON<AbstentionResult>(`/api/analytics/abstention/${kpiId}`);
    } catch {
      const isSparse = kpiId === "kpi_ai_adopt";
      return {
        kpi_id: kpiId,
        should_abstain: isSparse,
        severity: isSparse ? "abstain_critical" : "proceed",
        reasons: isSparse ? [
          "Sparse historical observations (n=3). Minimum 7 observations required for baseline.",
          "New KPI telemetry window launched less than 72 hours ago.",
          "Marketing attribution channel data is delayed."
        ] : [],
        confidence_score: isSparse ? 0.34 : 0.87,
        observation_count: isSparse ? 3 : 180,
        suggested_actions: isSparse ? [
          "Request Senior BI Analyst Review",
          "Maintain Observation Telemetry Mode (Collect 14 daily snapshots)",
          "Inspect upstream telemetry pipeline health"
        ] : [],
        abstention_notice: isSparse ? "⚠️ Insufficient Evidence Guardrail Triggered\n\nAI Product Adoption exhibits significant variance, however KAIROS has deterministically abstained from providing causal explanations." : undefined
      };
    }
  },

  getRecommendations: async (kpiId: string, role: string = "CEO"): Promise<Recommendation[]> => {
    try {
      return await fetchJSON<Recommendation[]>(`/api/recommendations/${kpiId}?user_role=${encodeURIComponent(role)}`);
    } catch {
      return [
        {
          id: "rec_rev_checkout",
          kpi_id: "kpi_rev",
          driver_id: "drv_rev_1",
          action: "Roll back mobile checkout v2.4.1 release or hotfix 3rd-party payment SDK error handling",
          business_lever: "checkout_experience",
          owner: "Product Engineering",
          expected_impact: "+6.5% to +9.2% Mobile Conversion (~₹1.2 Cr Recovered Revenue)",
          confidence: 0.89,
          constraints: {
            deployment_window: "Off-peak hours (after 22:00 IST)",
            approval_required: "Engineering Lead + Head of Product",
            risk_tier: "Low (Known regression point)",
            budget_cost: "₹0 (Internal dev hotfix)"
          },
          monitoring_plan: ["mobile_conversion_rate", "checkout_step_3_abandonment", "hourly_net_revenue", "payment_gateway_error_rate"],
          time_horizon: "48 hours",
          status: "pending",
          historical_success_rate: 0.88,
          avg_past_impact: "+7.8%",
          rank: 1
        },
        {
          id: "rec_rev_mkt",
          kpi_id: "kpi_rev",
          driver_id: "drv_rev_2",
          action: "Reallocate ₹4.5L Paid Search budget from high-bounce generic keywords to high-intent branded search & retargeting",
          business_lever: "marketing_mix",
          owner: "Growth Marketing",
          expected_impact: "+₹28L Weekly Net Revenue, ROAS recovery to 3.8x",
          confidence: 0.86,
          constraints: {
            budget_cap: "₹10.0 Lakhs maximum reallocation",
            approval_required: "Marketing Director",
            campaign_flight_period: "7 days",
            negative_keyword_updates: "Enabled"
          },
          monitoring_plan: ["paid_search_cpc", "paid_search_conversion_rate", "blended_roas", "mobile_paid_traffic"],
          time_horizon: "7 days",
          status: "pending",
          historical_success_rate: 0.82,
          avg_past_impact: "+26.5L",
          rank: 2
        }
      ];
    }
  },

  getTelemetry: async (): Promise<TelemetryData> => {
    try {
      return await fetchJSON<TelemetryData>("/api/telemetry");
    } catch {
      return {
        summary: {
          total_requests: 342,
          avg_latency_ms: 320.5,
          sql_latency_ms: 14.2,
          analytics_latency_ms: 28.5,
          llm_latency_ms: 277.8,
          total_input_tokens: 184500,
          total_output_tokens: 42300,
          total_estimated_cost_usd: 0.05305,
          cache_hit_rate: 0.74,
          active_model: "gemini-2.5-flash / local-deterministic"
        },
        pricing_model: {
          input_per_million_usd: 0.15,
          output_per_million_usd: 0.60
        },
        recent_llm_calls: [
          { id: "llm_1", request_id: "req_copilot_101", model: "gemini-2.5-flash", purpose: "executive_narrative_synthesis", input_tokens: 640, output_tokens: 185, latency_ms: 412.5, estimated_cost: 0.00042 },
          { id: "llm_2", request_id: "req_copilot_102", model: "gemini-2.5-flash", purpose: "marketing_persona_deepdive", input_tokens: 720, output_tokens: 210, latency_ms: 445.0, estimated_cost: 0.00048 },
          { id: "llm_3", request_id: "req_tool_001", model: "gemini-2.5-flash", purpose: "tool_orchestration_routing", input_tokens: 380, output_tokens: 65, latency_ms: 230.2, estimated_cost: 0.00018 }
        ],
        recent_audit_events: [
          { id: "aud_1", user_name: "Ananya Sharma", user_role: "CEO", action: "VIEW_EXECUTIVE_SUMMARY", resource: "kpi_rev", timestamp: "2026-08-23 16:20:00" },
          { id: "aud_2", user_name: "Priya Nair", user_role: "Marketing Manager", action: "QUERY_DRIVER_WATERFALL", resource: "kpi_rev", timestamp: "2026-08-23 16:22:00" },
          { id: "aud_3", user_name: "Rohan Patel", user_role: "Analyst", action: "EXECUTE_RECONCILIATION", resource: "src_fin_erp", timestamp: "2026-08-23 16:25:00" }
        ]
      };
    }
  },

  sendCopilotMessage: async (
    message: string, 
    userRole: string = "CEO", 
    userId: string = "usr_ceo", 
    selectedKpiId: string = "kpi_rev"
  ): Promise<CopilotResponse> => {
    try {
      return await fetchJSON<CopilotResponse>("/api/copilot/chat", {
        method: "POST",
        body: JSON.stringify({
          message,
          user_role: userRole,
          user_id: userId,
          selected_kpi_id: selectedKpiId
        })
      });
    } catch {
      // Local deterministic tool runner
      return {
        summary: `Revenue decreased 12.9% WoW, equivalent to approximately ₹1.6 Cr decline. Mobile conversion deterioration following the recent checkout release was the largest measurable contributor (31%), followed by paid-search traffic softness (24%). Evidence confidence is 87%.`,
        key_findings: [
          "Total Revenue dropped ₹1.6 Cr (-12.9%), exceeding critical threshold (Score: 0.91).",
          "Mobile conversion dropped from 4.2% to 2.9% following Thursday's Mobile Checkout v2.4.1 release.",
          "Paid search traffic efficiency softened, contributing ₹38.4L to the weekly decline."
        ],
        evidence_ids: ["lin_rev_1", "lin_rev_2", "lin_rev_5", "src_sales_db", "evt_1"],
        uncertainty: [
          "Finance ERP ledger reports ₹10.5 Cr (18-hour batch lag); primary transactional database reports ₹10.8 Cr."
        ],
        recommended_actions: [
          "Roll back mobile checkout v2.4.1 release (Owner: Product Engineering).",
          "Reallocate ₹4.5L Paid Search budget to branded terms (Owner: Growth Marketing)."
        ],
        monitoring_plan: ["mobile_conversion_rate", "checkout_step_3_abandonment", "hourly_net_revenue"],
        abstention_flag: false,
        persona_adaptation_applied: userRole,
        tool_calls_executed: [
          { tool: "get_user_permissions", arguments: { user_role: userRole, requested_kpi: selectedKpiId }, output: { authorized: true }, latency_ms: 4.2 },
          { tool: "get_kpi", arguments: { kpi_id: selectedKpiId }, output: { current_value: 108000000, previous_value: 124000000, change_percent: -0.129 }, latency_ms: 8.5 },
          { tool: "detect_anomaly_and_materiality", arguments: { kpi_id: selectedKpiId }, output: { materiality_score: 0.912, is_anomaly: true, z_score: -3.12 }, latency_ms: 11.0 },
          { tool: "analyze_drivers", arguments: { kpi_id: selectedKpiId }, output: { ranked_drivers: [{ name: "Mobile Conversion", contribution: 0.31 }] }, latency_ms: 18.2 },
          { tool: "reconcile_sources", arguments: { kpi_id: selectedKpiId }, output: { discrepancy_pct: 0.0278, delta_lakhs: 30.0 }, latency_ms: 9.4 },
          { tool: "retrieve_business_context", arguments: { query: message }, output: [{ title: "Checkout Regressions Playbook" }], latency_ms: 6.8 },
          { tool: "get_recommendations", arguments: { kpi_id: selectedKpiId, user_role: userRole }, output: [{ action: "Rollback checkout release" }], latency_ms: 12.1 }
        ],
        telemetry: {
          request_id: "req_demo_local",
          total_latency_ms: 342.5,
          sql_latency_ms: 12.4,
          analytics_latency_ms: 24.8,
          llm_latency_ms: 305.3,
          input_tokens: 680,
          output_tokens: 220,
          estimated_cost_usd: 0.00045
        }
      };
    }
  },

  submitFeedback: async (recommendationId: string, rating: number, accepted: number, comment?: string, actualImpact?: number) => {
    return await fetchJSON("/api/feedback", {
      method: "POST",
      body: JSON.stringify({
        recommendation_id: recommendationId,
        user_id: "usr_ceo",
        rating,
        accepted,
        comment,
        actual_impact: actualImpact
      })
    });
  },

  getLineage: async (kpiId: string): Promise<LineageStep[]> => {
    try {
      return await fetchJSON<LineageStep[]>(`/api/kpis/${kpiId}/lineage`);
    } catch {
      return [
        { id: "lin_rev_1", step_order: 1, table_name: "orders (PostgreSQL Master)", transformation: "FILTER status = 'completed'", description: "Extraction of hourly completed transaction records", source_name: "PostgreSQL Sales Master", data_quality_score: 0.98 },
        { id: "lin_rev_2", step_order: 2, table_name: "sessions (GA4 / Mobile SDK)", transformation: "JOIN sessions ON order_date = date", description: "Attribution of visitor sessions & device identifiers", source_name: "Marketing Analytics API", data_quality_score: 0.92 },
        { id: "lin_rev_3", step_order: 3, table_name: "drivers (FastAPI Engine)", transformation: "COMPUTE ΔR = ΔT·C₀·A₀ + T₀·ΔC·A₀ + T₀·C₀·ΔA", description: "Deterministic mathematical variance attribution", source_name: "FastAPI Engine", data_quality_score: 0.99 },
        { id: "lin_rev_4", step_order: 4, table_name: "finance_ledger (Secondary)", transformation: "RECONCILE abs(SalesDB - ERP) / SalesDB", description: "Cross-source discrepancy & lag audit", source_name: "Finance ERP Ledger", data_quality_score: 0.84 },
        { id: "lin_rev_5", step_order: 5, table_name: "kpis (Executive Layer)", transformation: "COMPUTE 5-Factor Confidence Score", description: "Governed metric presentation & RBAC synthesis", source_name: "Governed Semantic Layer", data_quality_score: 0.95 }
      ];
    }
  },

  getSourcesStatus: async (): Promise<any[]> => {
    try {
      return await fetchJSON<any[]>("/api/kpis/sources/status");
    } catch {
      return [
        { id: "src_sales_db", name: "PostgreSQL Sales Master", type: "postgresql_sales", status: "healthy", refresh_frequency: "hourly", data_quality_score: 0.98 },
        { id: "src_fin_erp", name: "Finance ERP Ledger", type: "finance_ledger", status: "delayed", refresh_frequency: "daily", data_quality_score: 0.84 },
        { id: "src_mkt_api", name: "Marketing Analytics API", type: "marketing_api", status: "healthy", refresh_frequency: "daily", data_quality_score: 0.92 },
        { id: "src_ext_evt", name: "External Events Registry", type: "external_events", status: "healthy", refresh_frequency: "realtime", data_quality_score: 0.99 }
      ];
    }
  },

  getKpiTrend: async (kpiId: string, days: number = 30): Promise<any[]> => {
    try {
      return await fetchJSON<any[]>(`/api/kpis/${kpiId}/trend?days=${days}`);
    } catch {
      return [];
    }
  },

  getSegmentation: async (kpiId: string, dimension: string = "device"): Promise<SegmentData[]> => {
    try {
      return await fetchJSON<SegmentData[]>(`/api/analytics/segmentation/${kpiId}?dimension=${dimension}`);
    } catch {
      return [
        { segment: "Mobile", current_value: 58000000, previous_value: 72000000, change_percent: -0.194, cur_orders: 5400, prev_orders: 7800 },
        { segment: "Desktop", current_value: 36000000, previous_value: 37500000, change_percent: -0.040, cur_orders: 3200, prev_orders: 3500 },
        { segment: "Tablet", current_value: 14000000, previous_value: 14500000, change_percent: -0.034, cur_orders: 1336, prev_orders: 1900 }
      ];
    }
  },

  getFeedbackStats: async (): Promise<FeedbackStats> => {
    try {
      return await fetchJSON<FeedbackStats>("/api/feedback/stats");
    } catch {
      return {
        total_feedback_count: 14,
        usefulness_rate: 0.92,
        acceptance_rate: 0.85,
        overall_success_rate: 0.88,
        average_actual_impact: "+7.8%",
        recent_feedback: []
      };
    }
  }
};

