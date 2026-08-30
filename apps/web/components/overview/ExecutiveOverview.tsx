"use client";

import React from "react";
import { motion } from "framer-motion";
import { KPIData, MaterialityScore, Role } from "../../lib/types";
import { formatCurrencyINR, formatPercent } from "../../lib/utils";
import { 
  TrendingDown, TrendingUp, AlertTriangle, 
  ArrowRight, Zap, Activity, Layers 
} from "lucide-react";

interface ExecutiveOverviewProps {
  kpis: KPIData[];
  materialScores: MaterialityScore[];
  selectedKpiId: string;
  onSelectKpi: (id: string) => void;
  onNavigateToInvestigation: () => void;
  onNavigateToCopilot: (initialPrompt?: string) => void;
  activeRole: Role;
}

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.4, ease: [0.16, 1, 0.3, 1] }
  })
};

const sectionVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
};

function KPICardSkeleton() {
  return (
    <div className="p-4 rounded-xl border border-border bg-surface-card">
      <div className="flex items-center justify-between mb-2">
        <div className="skeleton h-3.5 w-24" />
        <div className="skeleton h-3.5 w-14" />
      </div>
      <div className="skeleton h-7 w-32 mb-3" />
      <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
        <div className="skeleton h-3.5 w-20" />
        <div className="skeleton h-3.5 w-28" />
      </div>
    </div>
  );
}

export const ExecutiveOverview: React.FC<ExecutiveOverviewProps> = ({
  kpis,
  materialScores,
  selectedKpiId,
  onSelectKpi,
  onNavigateToInvestigation,
  onNavigateToCopilot,
  activeRole
}) => {
  const isLoading = kpis.length === 0;

  return (
    <div className="space-y-6">
      {/* Page Title & Context Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-4"
      >
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2.5">
            <Activity className="w-5 h-5 text-cyan-400" />
            Executive Decision Intelligence Overview
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time materiality detection, deterministic variance decomposition, and governed operational actions.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-slate-400">
            Cadence: Hourly Ingestion
          </span>
          <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-emerald-950 border border-emerald-800 text-emerald-400">
            Lineage: 4 Sources Reconciled
          </span>
        </div>
      </motion.div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading ? (
          <>
            <KPICardSkeleton />
            <KPICardSkeleton />
            <KPICardSkeleton />
            <KPICardSkeleton />
          </>
        ) : (
          kpis.map((kpi, idx) => {
            const mat = materialScores.find(m => m.kpi_id === kpi.id);
            const isSelected = selectedKpiId === kpi.id;
            const isNegative = kpi.delta_percent < 0;
            const isCritical = mat?.severity === "critical";

            return (
              <motion.div
                key={kpi.id}
                custom={idx}
                initial="hidden"
                animate="visible"
                variants={cardVariants}
                whileHover={{ scale: 1.015, transition: { duration: 0.2 } }}
                onClick={() => onSelectKpi(kpi.id)}
                className={`p-4 rounded-xl border transition-colors cursor-pointer relative overflow-hidden group ${
                  isSelected
                    ? "bg-slate-900/90 border-cyan-500 shadow-glow-cyan/30"
                    : "bg-surface-card border-border hover:border-slate-700 hover:bg-surface-elevated"
                }`}
              >
                {/* Critical Alert Bar Indicator */}
                {isCritical && (
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 to-amber-500" />
                )}

                <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                  <span className="font-medium text-slate-300 truncate">{kpi.name}</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-400">
                    {kpi.owner}
                  </span>
                </div>

                {/* Main Metric Value */}
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-2xl font-bold font-mono tracking-tight text-slate-100">
                    {kpi.unit === "INR" ? formatCurrencyINR(kpi.current_value) : formatPercent(kpi.current_value, 1)}
                  </span>
                </div>

                {/* Delta & Threshold Status */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs">
                  <div className={`flex items-center gap-1 font-mono font-medium ${isNegative ? "text-rose-400" : "text-emerald-400"}`}>
                    {isNegative ? <TrendingDown className="w-3.5 h-3.5" /> : <TrendingUp className="w-3.5 h-3.5" />}
                    <span>{formatPercent(kpi.delta_percent, 1)} WoW</span>
                  </div>

                  {mat && (
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-semibold ${
                      mat.severity === "critical"
                        ? "bg-rose-950/80 text-rose-300 border border-rose-800/50"
                        : mat.severity === "warning"
                        ? "bg-amber-950/80 text-amber-300 border border-amber-800/50"
                        : "bg-slate-800 text-slate-400 border border-slate-700"
                    }`}>
                      Materiality {mat.materiality_score.toFixed(2)}
                    </span>
                  )}
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Two Column Layout: Ranked Material Movements & Top Actionable Insights */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={sectionVariants}
        transition={{ delay: 0.35 }}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6"
      >
        {/* Ranked Material Movements (7 cols) */}
        <div className="lg:col-span-7 p-5 rounded-xl border border-border bg-surface-card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">
                Ranked Material Movements
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="method-badge-sql text-[10px] font-mono px-1.5 py-0.5 rounded">SQL</span>
              <span className="method-badge-deterministic text-[10px] font-mono px-1.5 py-0.5 rounded">Deterministic</span>
              <span className="text-[10px] font-mono text-slate-500">
                Ranked by Magnitude × Impact × Unusualness
              </span>
            </div>
          </div>

          <div className="space-y-3">
            {materialScores.map((score, idx) => {
              const isSelected = selectedKpiId === score.kpi_id;
              return (
                <motion.div
                  key={score.kpi_id}
                  custom={idx}
                  initial="hidden"
                  animate="visible"
                  variants={cardVariants}
                  onClick={() => onSelectKpi(score.kpi_id)}
                  className={`p-3.5 rounded-lg border transition-all cursor-pointer flex flex-col gap-2 ${
                    isSelected
                      ? "bg-slate-900/90 border-cyan-500/80"
                      : "bg-surface-elevated/80 border-border hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="w-5 h-5 rounded bg-slate-800 text-cyan-300 font-mono text-xs font-bold flex items-center justify-center">
                        #{score.impact_rank}
                      </span>
                      <span className="text-sm font-semibold text-slate-200">{score.kpi_name}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono uppercase ${
                        score.severity === "critical" ? "bg-rose-950 text-rose-300 border border-rose-800" : "bg-amber-950 text-amber-300 border border-amber-800"
                      }`}>
                        {score.severity}
                      </span>
                    </div>

                    <div className="text-right font-mono">
                      <span className="text-xs text-rose-400 font-bold">
                        {formatPercent(score.change_percent, 1)}
                      </span>
                      <span className="text-[11px] text-slate-400 ml-2">
                        (Δ {score.unit === "INR" ? formatCurrencyINR(score.change_absolute) : formatPercent(score.change_absolute, 2)})
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed">{score.rationale}</p>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-[11px] text-slate-500 font-mono">
                    <span>Unusualness Z-score: <strong className="text-slate-300">{score.unusualness_z}σ</strong></span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectKpi(score.kpi_id);
                        onNavigateToInvestigation();
                      }}
                      className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-sans font-medium"
                    >
                      Investigate Drivers <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Top Cross-Functional Insights & Quick Copilot Prompts (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Executive Insight Box */}
          <motion.div
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4, duration: 0.5, ease: "easeOut" }}
            className="p-5 rounded-xl border border-cyan-900/50 bg-gradient-to-br from-cyan-950/40 to-slate-900 shadow-glow-cyan/10"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono font-semibold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" /> Synthesized Cross-Functional Diagnosis
              </span>
              <div className="flex items-center gap-1.5">
                <span className="method-badge-llm text-[10px] font-mono px-1.5 py-0.5 rounded">LLM Narrative</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 border border-cyan-700 text-cyan-300">
                  Confidence: 87%
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed mb-3">
              &ldquo;Revenue decreased <strong>12.9% WoW (~₹1.6 Cr)</strong>. Mobile conversion decline following Thursday&apos;s checkout release was the largest measurable contributor (<strong>31%</strong>), followed by paid-search traffic softening (<strong>24%</strong>).&rdquo;
            </p>
            <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800 text-[11px] text-slate-400 space-y-1">
              <div className="text-slate-300 font-medium">Recommended Executive Action:</div>
              <p>Roll back mobile checkout v2.4.1 release and reallocate ₹4.5L Paid Search budget to high-intent branded search.</p>
            </div>

            <button
              onClick={() => onNavigateToCopilot("Why did revenue decline and what are the top drivers?")}
              className="mt-3 w-full py-2 px-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-medium text-xs flex items-center justify-center gap-1.5 transition-all shadow-glow-cyan"
            >
              Ask AI Decision Copilot <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </motion.div>

          {/* Quick Questions Chips */}
          <motion.div
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5, duration: 0.5, ease: "easeOut" }}
            className="p-4 rounded-xl border border-border bg-surface-card"
          >
            <div className="text-xs font-mono text-slate-400 uppercase tracking-wider mb-2.5">
              Persona Inquiries ({activeRole})
            </div>
            <div className="space-y-1.5">
              {[
                "Why is revenue down 12.9%?",
                "Decompose Gross Margin by volume, rate, and mix",
                "What is the cross-source reconciliation discrepancy?",
                "What actions are recommended within budget constraints?"
              ].map((query, i) => (
                <motion.button
                  key={i}
                  whileHover={{ x: 3 }}
                  transition={{ duration: 0.15 }}
                  onClick={() => onNavigateToCopilot(query)}
                  className="w-full text-left p-2 rounded-lg bg-surface-elevated hover:bg-slate-800 border border-border text-xs text-slate-300 hover:text-cyan-300 transition-all flex items-center justify-between"
                >
                  <span className="truncate">{query}</span>
                  <ArrowRight className="w-3 h-3 shrink-0 text-slate-500" />
                </motion.button>
              ))}
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};
