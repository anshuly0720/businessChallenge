"use client";

import React from "react";
import { ScenarioType } from "../../lib/types";
import { Info, AlertTriangle, CheckCircle, ShieldAlert, Sparkles, ArrowRight } from "lucide-react";

interface ScenarioBannerProps {
  scenario: ScenarioType;
  onNavigateToTab: (tab: any) => void;
}

export const ScenarioBanner: React.FC<ScenarioBannerProps> = ({ scenario, onNavigateToTab }) => {
  const meta: Record<ScenarioType, {
    title: string;
    subtitle: string;
    details: string;
    actionHint: string;
    targetTab: string;
    badgeColor: string;
  }> = {
    revenue_decline: {
      title: "Scenario A: Revenue Decline (-12.9% WoW, Δ -₹1.60 Cr)",
      subtitle: "Materiality Score: 0.91 (Critical) • 180 Days Baseline Active",
      details: "Seeded regression: Mobile checkout v2.4.1 release on Thursday caused mobile conversion to drop from 4.2% to 2.9% (-31% contribution) alongside paid-search traffic softening (-24% contribution).",
      actionHint: "Inspect Driver Waterfall → Open AI Copilot to ask 'Why is revenue down?'",
      targetTab: "investigation",
      badgeColor: "border-rose-500/40 bg-rose-950/40 text-rose-300"
    },
    margin_compression: {
      title: "Scenario B: Gross Margin Compression (-410 bps MoM, 31.5% → 27.4%)",
      subtitle: "3-Way Mix Decomposition • Rate vs Mix vs Volume Effects",
      details: "Seeded shift: Unfavorable product mix shift to consumer electronics (+18% volume, -172 bps), aggressive festive discounting in apparel (+150 bps discount, -139 bps), and air freight surcharge (-98 bps).",
      actionHint: "Inspect 3-Way Mix Analysis → View Discount Floor Action Playbook",
      targetTab: "investigation",
      badgeColor: "border-amber-500/40 bg-amber-950/40 text-amber-300"
    },
    sparse_history: {
      title: "Scenario C: Sparse History & Mandatory Abstention Guardrail",
      subtitle: "AI Product Adoption KPI • Only 3 Daily Observations (n=3)",
      details: "Seeded sparse dataset: AI feature was launched 72h ago without 30-day baseline. Confidence is 34% (<65% threshold). KAIROS explicitly abstains from fabricating causal claims.",
      actionHint: "Open AI Copilot to query 'Why is AI Adoption at 23%?' to view Abstention Card",
      targetTab: "copilot",
      badgeColor: "border-purple-500/40 bg-purple-950/40 text-purple-300"
    },
    conflicting_sources: {
      title: "Scenario D: Cross-Source Discrepancy & Reconciliation",
      subtitle: "Sales DB (₹10.80 Cr) vs Finance ERP (₹10.50 Cr) • Δ ₹30.0 Lakhs (2.8%)",
      details: "Seeded conflict: Finance ERP batch reporting has an 18-hour returns posting lag. The reconciliation engine detects ₹30L discrepancy and dynamically lowers confidence.",
      actionHint: "Open Evidence & Lineage DAG to inspect cross-source reconciliation delta",
      targetTab: "evidence",
      badgeColor: "border-cyan-500/40 bg-cyan-950/40 text-cyan-300"
    },
    role_restricted: {
      title: "Scenario E: Role-Based Security & Persona Enforcement",
      subtitle: "Server-Side RBAC & Persona-Specific Narrative Synthesis",
      details: "Switch between CEO, Marketing Manager, and Regional Manager in top navbar. Marketing Manager sees paid-search ROAS view and is blocked from deep financial margin ledger data.",
      actionHint: "Switch persona in top-right → Ask Copilot 'Why did revenue decline?' to see adapted answer",
      targetTab: "copilot",
      badgeColor: "border-indigo-500/40 bg-indigo-950/40 text-indigo-300"
    }
  };

  const current = meta[scenario];

  return (
    <div className={`mb-6 p-4 rounded-xl border ${current.badgeColor} transition-all flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-subtle`}>
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm text-slate-100">{current.title}</span>
          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-900 border border-slate-700 font-mono text-slate-300">
            {current.subtitle}
          </span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed max-w-4xl">{current.details}</p>
      </div>

      <button
        onClick={() => onNavigateToTab(current.targetTab)}
        className="shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900/90 border border-slate-700 hover:border-cyan-500 text-xs font-semibold text-cyan-300 hover:text-cyan-200 transition-all self-start md:self-auto"
      >
        <span>{current.actionHint}</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
