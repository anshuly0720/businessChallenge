"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Recommendation, Role } from "../../lib/types";
import { api } from "../../lib/api";
import { 
  Zap, CheckCircle2, 
  Check, SlidersHorizontal 
} from "lucide-react";

interface ActionCenterProps {
  selectedKpiId: string;
  activeRole: Role;
  onNavigateToFeedback: () => void;
}

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.12, duration: 0.45, ease: [0.16, 1, 0.3, 1] }
  })
};

function ActionSkeleton() {
  return (
    <div className="space-y-4">
      {[1,2].map(i => (
        <div key={i} className="p-5 rounded-xl border border-border bg-surface-card space-y-4">
          <div className="flex items-center justify-between">
            <div className="skeleton h-4 w-80" />
            <div className="skeleton h-5 w-28" />
          </div>
          <div className="skeleton h-20 w-full" />
          <div className="skeleton h-12 w-full" />
        </div>
      ))}
    </div>
  );
}

export const ActionCenter: React.FC<ActionCenterProps> = ({
  selectedKpiId,
  activeRole,
  onNavigateToFeedback
}) => {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [executedMap, setExecutedMap] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    api.getRecommendations(selectedKpiId, activeRole)
      .then(recs => {
        if (isMounted) {
          setRecommendations(recs);
          setLoading(false);
        }
      })
      .catch(err => {
        console.error("Failed to load recommendations", err);
        if (isMounted) setLoading(false);
      });

    return () => { isMounted = false; };
  }, [selectedKpiId, activeRole]);

  const handleExecute = (recId: string) => {
    setExecutedMap(prev => ({ ...prev, [recId]: true }));
    api.submitFeedback(recId, 1, 1, "Executed via Action Center decision portal.");
  };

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
            <Zap className="w-5 h-5 text-amber-400" />
            Governed Action & Decision Center
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Prescriptive organizational playbooks matched to verified drivers, bounded by operational constraints.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-slate-300">
            Active Persona: <strong className="text-indigo-400">{activeRole}</strong>
          </span>
          <span className="method-badge-deterministic text-[10px] font-mono px-1.5 py-0.5 rounded">Business Rules</span>
          <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-amber-950 border border-amber-800 text-amber-300">
            Historical Ranking: Active
          </span>
        </div>
      </motion.div>

      {/* Recommendations Cards Grid */}
      {loading ? <ActionSkeleton /> : (
        <div className="space-y-4">
          {recommendations.length === 0 && (
            <div className="p-8 rounded-xl border border-border bg-surface-card text-center">
              <p className="text-sm text-slate-400 font-mono">No recommendations available for the current KPI and role.</p>
            </div>
          )}
          {recommendations.map((rec, idx) => {
            const isExecuted = executedMap[rec.id] || rec.status === "accepted";
            return (
              <motion.div
                key={rec.id}
                custom={idx}
                initial="hidden"
                animate="visible"
                variants={cardVariants}
                className={`p-5 rounded-xl border transition-all space-y-4 ${
                  isExecuted
                    ? "bg-slate-900/90 border-emerald-500/50 shadow-glow-emerald/20"
                    : "bg-surface-card border-border hover:border-slate-700"
                }`}
              >
                {/* Card Top Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded bg-slate-800 text-cyan-400 font-mono text-xs font-bold flex items-center justify-center">
                      #{rec.rank}
                    </span>
                    <span className="text-sm font-bold text-slate-100">{rec.action}</span>
                  </div>

                  <div className="flex items-center gap-2 font-mono text-xs">
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700">
                      Lever: {rec.business_lever}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 font-semibold">
                      Confidence: {(rec.confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>

                {/* Middle Row: Expected Impact, Owner, Time Horizon, Constraints */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 p-3.5 rounded-lg bg-slate-900/90 border border-slate-800 text-xs font-mono">
                  <div>
                    <span className="text-slate-500 text-[10px] uppercase block">Expected Impact</span>
                    <span className="text-emerald-400 font-bold">{rec.expected_impact}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] uppercase block">Assigned Owner</span>
                    <span className="text-slate-200 font-semibold">{rec.owner}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] uppercase block">Time Horizon</span>
                    <span className="text-slate-300">{rec.time_horizon}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] uppercase block">Historical Success</span>
                    <span className="text-cyan-300 font-bold">{(rec.historical_success_rate * 100).toFixed(0)}% ({rec.avg_past_impact})</span>
                  </div>
                </div>

                {/* Hard Business Constraints Panel */}
                <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 text-xs font-mono space-y-1.5">
                  <div className="text-slate-400 font-semibold uppercase text-[10px] flex items-center gap-1.5">
                    <SlidersHorizontal className="w-3 h-3 text-amber-400" /> Operational & Policy Constraints:
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-300">
                    {Object.entries(rec.constraints).map(([key, val]) => (
                      <div key={key} className="flex items-start gap-1.5">
                        <span className="text-amber-400">•</span>
                        <span><strong className="text-slate-400 capitalize">{key.replace("_", " ")}:</strong> {String(val)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Monitoring Plan & Action Button */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-800">
                  <div className="flex items-center gap-1.5 flex-wrap text-[11px] font-mono">
                    <span className="text-slate-500">Monitoring Plan:</span>
                    {rec.monitoring_plan.map(m => (
                      <span key={m} className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                        {m}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <AnimatePresence mode="wait">
                      {isExecuted ? (
                        <motion.div
                          key="executed"
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-950 text-emerald-300 border border-emerald-700 text-xs font-bold"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Action Staged / Executed
                        </motion.div>
                      ) : (
                        <motion.button
                          key="execute"
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.97 }}
                          onClick={() => handleExecute(rec.id)}
                          className="px-4 py-2 rounded-lg bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-all shadow-md"
                        >
                          <Check className="w-3.5 h-3.5" /> Approve & Execute Action
                        </motion.button>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};
