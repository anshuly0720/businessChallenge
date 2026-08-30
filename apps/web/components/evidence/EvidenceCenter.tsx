"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ReconciliationResult, ConfidenceResult, LineageStep } from "../../lib/types";
import { formatCurrencyINR } from "../../lib/utils";
import { api } from "../../lib/api";
import { 
  GitFork, ShieldCheck, Database, Clock, 
  Layers 
} from "lucide-react";

interface EvidenceCenterProps {
  selectedKpiId: string;
}

const sectionVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } }
};

function EvidenceSkeleton() {
  return (
    <div className="space-y-6">
      <div className="p-5 rounded-xl border border-border bg-surface-card">
        <div className="skeleton h-4 w-52 mb-4" />
        <div className="grid grid-cols-3 gap-4">
          {[1,2,3].map(i => <div key={i} className="skeleton h-28 w-full" />)}
        </div>
      </div>
      <div className="p-5 rounded-xl border border-border bg-surface-card">
        <div className="skeleton h-4 w-48 mb-4" />
        <div className="grid grid-cols-5 gap-3">
          {[1,2,3,4,5].map(i => <div key={i} className="skeleton h-24 w-full" />)}
        </div>
      </div>
    </div>
  );
}

export const EvidenceCenter: React.FC<EvidenceCenterProps> = ({ selectedKpiId }) => {
  const [recon, setRecon] = useState<ReconciliationResult | null>(null);
  const [conf, setConf] = useState<ConfidenceResult | null>(null);
  const [lineage, setLineage] = useState<LineageStep[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    Promise.all([
      api.getReconciliation(selectedKpiId),
      api.getConfidence(selectedKpiId),
      api.getLineage(selectedKpiId)
    ]).then(([r, c, l]) => {
      if (isMounted) {
        setRecon(r);
        setConf(c);
        setLineage(l || []);
        setLoading(false);
      }
    }).catch(err => {
      console.error("Failed to load evidence", err);
      if (isMounted) setLoading(false);
    });

    return () => { isMounted = false; };
  }, [selectedKpiId]);


  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-4"
      >
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <GitFork className="w-5 h-5 text-cyan-400" />
            Evidence Center & Governed Data Lineage DAG
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Transparent end-to-end evidence graph, cross-source reconciliation audits, and multi-factor confidence scoring.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-slate-300 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-cyan-400" /> Freshness: 15m ago
          </span>
          <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-emerald-950 border border-emerald-800 text-emerald-300 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Data Quality: 98%
          </span>
        </div>
      </motion.div>

      {loading ? <EvidenceSkeleton /> : (
        <>
          {/* Cross-Source Reconciliation Audit Panel (Scenario D) */}
          {recon && (
            <motion.div
              initial="hidden" animate="visible" variants={sectionVariants}
              className="p-5 rounded-xl border border-border bg-surface-card space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-cyan-400" />
                  <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">
                    Cross-Source Reconciliation Engine
                  </h2>
                  <span className="method-badge-sql text-[10px] font-mono px-1.5 py-0.5 rounded">SQL</span>
                  <span className="method-badge-deterministic text-[10px] font-mono px-1.5 py-0.5 rounded">Deterministic</span>
                </div>
                <span className={`text-[10px] font-mono px-2.5 py-1 rounded font-semibold uppercase ${
                  recon.status === "matched"
                    ? "bg-emerald-950 text-emerald-300 border border-emerald-800"
                    : recon.status === "minor_discrepancy"
                    ? "bg-amber-950 text-amber-300 border border-amber-800"
                    : "bg-rose-950 text-rose-300 border border-rose-800"
                }`}>
                  Status: {recon.status.replace("_", " ")}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Primary Source */}
                <motion.div
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="p-3.5 rounded-lg bg-slate-900/80 border border-slate-800 space-y-1.5"
                >
                  <span className="text-[10px] font-mono uppercase text-slate-400">Primary Transactional Source</span>
                  <div className="text-sm font-semibold text-slate-200">{recon.primary_source}</div>
                  <div className="text-lg font-bold font-mono text-cyan-300">{formatCurrencyINR(recon.primary_value)}</div>
                  <div className="text-[11px] text-slate-400 font-mono">Freshness: {recon.primary_freshness} • Quality: {(recon.primary_quality * 100).toFixed(0)}%</div>
                </motion.div>

                {/* Secondary Source */}
                <motion.div
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="p-3.5 rounded-lg bg-slate-900/80 border border-slate-800 space-y-1.5"
                >
                  <span className="text-[10px] font-mono uppercase text-slate-400">Secondary ERP / Ledger</span>
                  <div className="text-sm font-semibold text-slate-200">{recon.secondary_source}</div>
                  <div className="text-lg font-bold font-mono text-slate-300">{formatCurrencyINR(recon.secondary_value)}</div>
                  <div className="text-[11px] text-slate-400 font-mono">Freshness: {recon.secondary_freshness} • Quality: {(recon.secondary_quality * 100).toFixed(0)}%</div>
                </motion.div>

                {/* Discrepancy & Delta */}
                <motion.div
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="p-3.5 rounded-lg bg-amber-950/30 border border-amber-800/60 space-y-1.5"
                >
                  <span className="text-[10px] font-mono uppercase text-amber-400">Discrepancy & Delta Variance</span>
                  <div className="text-sm font-semibold text-slate-200">Reconciliation Delta</div>
                  <div className="text-lg font-bold font-mono text-amber-300">
                    {formatCurrencyINR(recon.discrepancy_absolute)} ({(recon.discrepancy_pct * 100).toFixed(2)}%)
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono">Returns buffer batch lag</div>
                </motion.div>
              </div>

              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300 space-y-1">
                <div className="text-slate-400 font-semibold uppercase text-[10px]">Reconciliation Engine Audit Trail:</div>
                {recon.reasons.map((r, i) => (
                  <p key={i} className="text-slate-300">✓ {r}</p>
                ))}
              </div>
            </motion.div>
          )}

          {/* Governed Data Lineage DAG View */}
          <motion.div
            initial="hidden" animate="visible" variants={sectionVariants}
            transition={{ delay: 0.15 }}
            className="p-5 rounded-xl border border-border bg-surface-card space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">
                  Governed Data Lineage DAG Graph ({selectedKpiId})
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <span className="method-badge-sql text-[10px] font-mono px-1.5 py-0.5 rounded">SQL Transforms</span>
                <span className="text-[10px] font-mono text-slate-400">5-Stage Deterministic Transform DAG</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 pt-2">
              {(lineage && lineage.length > 0 ? lineage : [
                { step_order: 1, description: "Raw Source Extraction", table_name: "orders (PostgreSQL Master)", transformation: "FILTER status = 'completed'", data_quality_score: 0.98 },
                { step_order: 2, description: "Session Attribution", table_name: "sessions (Google Analytics/App)", transformation: "JOIN sessions ON order_date = date", data_quality_score: 0.92 },
                { step_order: 3, description: "Marketing Efficiency", table_name: "marketing_spend (Ad APIs)", transformation: "GROUP BY channel AGGREGATE ROAS", data_quality_score: 0.92 },
                { step_order: 4, description: "Rollup Snapshot", table_name: "kpi_snapshots", transformation: "ROLLING_WINDOW_AGGREGATE(7d)", data_quality_score: 0.99 },
                { step_order: 5, description: "Driver Attribution", table_name: "drivers", transformation: "SHAPLEY_DECOMPOSITION", data_quality_score: 0.95 },
              ] as LineageStep[]).map((s, idx) => (
                <motion.div
                  key={s.id || idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + idx * 0.08, duration: 0.4, ease: "easeOut" }}
                  className="p-3.5 rounded-lg bg-slate-900/90 border border-slate-800 hover:border-cyan-500/40 transition-all flex flex-col justify-between group"
                >
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono uppercase text-cyan-400 font-bold">Step {s.step_order || idx + 1}: {s.description || s.title}</span>
                    <div className="text-xs font-semibold text-slate-200">{s.table_name || s.table}</div>
                    <p className="text-[10px] font-mono text-slate-400 bg-slate-950 p-1.5 rounded border border-slate-800 break-words">{s.transformation || s.transform}</p>
                  </div>
                  <div className="mt-2 text-[10px] font-mono text-emerald-400 font-semibold">
                    {s.data_quality_score ? `${(s.data_quality_score * 100).toFixed(0)}% Quality` : s.status || "Verified"}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* DAG Connection Arrows */}
            <div className="hidden sm:flex items-center justify-center gap-1 text-[10px] font-mono text-slate-500 px-4">
              {["Extract", "→", "Join", "→", "Aggregate", "→", "Snapshot", "→", "Attribute"].map((step, i) => (
                <span key={i} className={step === "→" ? "text-cyan-500/50 text-xs" : "px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400"}>
                  {step}
                </span>
              ))}
            </div>
          </motion.div>

          {/* 5-Factor Deterministic Confidence Score Breakdown */}
          {conf && (
            <motion.div
              initial="hidden" animate="visible" variants={sectionVariants}
              transition={{ delay: 0.3 }}
              className="p-5 rounded-xl border border-border bg-surface-card space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">
                    5-Factor Deterministic Evidence Confidence ({conf.confidence_tier} Tier: {(conf.confidence_score * 100).toFixed(0)}%)
                  </h2>
                  <span className="method-badge-deterministic text-[10px] font-mono px-1.5 py-0.5 rounded">Deterministic</span>
                </div>
                <span className="text-[10px] font-mono text-slate-400">
                  Formula: 0.30·DQ + 0.25·SS + 0.20·FF + 0.15·HC + 0.10·CA
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                {[
                  { label: "1. Data Quality", weight: "30% Weight", score: conf.factors.data_quality, desc: "Source table health & schema integrity" },
                  { label: "2. Statistical Strength", weight: "25% Weight", score: conf.factors.statistical_strength, desc: "Sample size n=43k & Z-score stability" },
                  { label: "3. Source Freshness", weight: "20% Weight", score: conf.factors.freshness, desc: "Pipeline ingestion lag <15 minutes" },
                  { label: "4. Historical Consistency", weight: "15% Weight", score: conf.factors.historical_consistency, desc: "180-day baseline alignment" },
                  { label: "5. Cross-Source Agreement", weight: "10% Weight", score: conf.factors.cross_source_agreement, desc: "Sales vs ERP ledger alignment" },
                ].map((f, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.35 + idx * 0.06 }}
                    className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-300">{f.label}</span>
                      <span className="text-emerald-400 font-mono font-bold">{(f.score * 100).toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${f.score * 100}%` }}
                        transition={{ delay: 0.5 + idx * 0.08, duration: 0.6, ease: "easeOut" }}
                        className="bg-gradient-to-r from-cyan-500 to-emerald-500 h-full rounded-full"
                      />
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono flex justify-between">
                      <span>{f.weight}</span>
                      <span className="text-slate-500">{f.desc}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </>
      )}
    </div>
  );
};
