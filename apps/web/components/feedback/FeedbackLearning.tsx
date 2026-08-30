"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FeedbackStats, FeedbackEntry } from "../../lib/types";
import { api } from "../../lib/api";
import { 
  CheckSquare, ThumbsUp, ThumbsDown, 
  MessageSquare, TrendingUp, CheckCircle2 
} from "lucide-react";

export const FeedbackLearning: React.FC = () => {
  const [selectedRecId, setSelectedRecId] = useState<string>("rec_rev_checkout");
  const [rating, setRating] = useState<number>(1);
  const [accepted, setAccepted] = useState<number>(1);
  const [actualImpact, setActualImpact] = useState<string>("7.8");
  const [comment, setComment] = useState<string>("Checkout rollback recovered mobile conversion within 6 hours.");
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [stats, setStats] = useState<FeedbackStats | null>(null);

  const loadStats = () => {
    api.getFeedbackStats()
      .then(s => setStats(s))
      .catch(err => console.error("Failed to load feedback stats", err));
  };

  useEffect(() => {
    loadStats();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.submitFeedback(
      selectedRecId,
      rating,
      accepted,
      comment,
      parseFloat(actualImpact) || undefined
    );
    setSubmitted(true);
    loadStats();
    setTimeout(() => setSubmitted(false), 4000);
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
            <CheckSquare className="w-5 h-5 text-cyan-400" />
            Feedback & Continuous Recommendation Learning Loop
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Collects operational feedback and verified post-action outcomes to calibrate future recommendation rankings.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-emerald-950 border border-emerald-800 text-emerald-300">
            {stats ? `Overall Effectiveness: ${(stats.overall_success_rate * 100).toFixed(0)}% (${stats.total_feedback_count} feedback events)` : "Overall Effectiveness: 88% Success Rate"}
          </span>
        </div>
      </motion.div>


      {/* Two Column: Feedback Form & Historical Outcomes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Submit Feedback Form (5 cols) */}
        <div className="lg:col-span-5 p-5 rounded-xl border border-border bg-surface-card space-y-4">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">
              Log Action Outcome & Feedback
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs font-mono">
            <div>
              <label className="text-slate-400 block mb-1.5">Target Recommendation</label>
              <select
                value={selectedRecId}
                onChange={(e) => setSelectedRecId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-surface-elevated border border-border text-slate-200 text-xs focus:border-cyan-500 focus:outline-none"
              >
                <option value="rec_rev_checkout">Roll back mobile checkout v2.4.1 release</option>
                <option value="rec_rev_mkt">Reallocate ₹4.5L Paid Search budget to brand terms</option>
                <option value="rec_mar_discount">Rebalance Apparel discount floor to 12% max</option>
                <option value="rec_mar_freight">Trigger air freight rebate volume renegotiation</option>
              </select>
            </div>

            {/* Thumbs Rating & Action Taken */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-400 block mb-1.5">Recommendation Utility</label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setRating(1)}
                    className={`flex-1 py-2 rounded-lg border text-xs flex items-center justify-center gap-1 transition-all ${
                      rating === 1
                        ? "bg-emerald-950 border-emerald-500 text-emerald-300 font-bold"
                        : "bg-surface-elevated border-border text-slate-400"
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" /> Useful
                  </button>
                  <button
                    type="button"
                    onClick={() => setRating(-1)}
                    className={`flex-1 py-2 rounded-lg border text-xs flex items-center justify-center gap-1 transition-all ${
                      rating === -1
                        ? "bg-rose-950 border-rose-500 text-rose-300 font-bold"
                        : "bg-surface-elevated border-border text-slate-400"
                    }`}
                  >
                    <ThumbsDown className="w-3.5 h-3.5" /> Poor
                  </button>
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1.5">Did you execute action?</label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAccepted(1)}
                    className={`flex-1 py-2 rounded-lg border text-xs font-bold transition-all ${
                      accepted === 1
                        ? "bg-cyan-950 border-cyan-500 text-cyan-300"
                        : "bg-surface-elevated border-border text-slate-400"
                    }`}
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => setAccepted(0)}
                    className={`flex-1 py-2 rounded-lg border text-xs font-bold transition-all ${
                      accepted === 0
                        ? "bg-slate-800 border-slate-600 text-slate-200"
                        : "bg-surface-elevated border-border text-slate-400"
                    }`}
                  >
                    No
                  </button>
                </div>
              </div>
            </div>

            {/* Actual Impact */}
            <div>
              <label className="text-slate-400 block mb-1.5">Measured Actual Impact (% or currency)</label>
              <input
                type="text"
                value={actualImpact}
                onChange={(e) => setActualImpact(e.target.value)}
                placeholder="e.g. +7.8% recovery"
                className="w-full px-3 py-2 rounded-lg bg-surface-elevated border border-border text-slate-200 text-xs focus:border-cyan-500 focus:outline-none"
              />
            </div>

            {/* Comment */}
            <div>
              <label className="text-slate-400 block mb-1.5">Operational Outcome Notes</label>
              <textarea
                rows={2}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-surface-elevated border border-border text-slate-200 text-xs focus:border-cyan-500 focus:outline-none font-sans"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs transition-all shadow-glow-cyan"
            >
              Submit Feedback & Calibrate Model
            </button>

            {submitted && (
              <div className="p-2.5 rounded-lg bg-emerald-950 border border-emerald-700 text-emerald-300 text-center font-bold flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Feedback recorded and incorporated into ranking!
              </div>
            )}
          </form>
        </div>

        {/* Historical Recommendation Outcomes (7 cols) */}
        <div className="lg:col-span-7 p-5 rounded-xl border border-border bg-surface-card space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">
                Historical Action Effectiveness Ranking
              </h2>
            </div>
            <span className="text-[10px] font-mono text-slate-400">Ranked by Success Rate × Confidence</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border text-slate-400 font-mono text-[11px] uppercase">
                  <th className="py-2 px-3">Action</th>
                  <th className="py-2 px-3">Owner</th>
                  <th className="py-2 px-3 text-right">Success Rate</th>
                  <th className="py-2 px-3 text-right">Avg Impact</th>
                  <th className="py-2 px-3 text-right">Sample</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {[
                  { name: "Checkout hotfix & rollback", owner: "Product Engineering", rate: "91%", impact: "+7.8% Conv", n: 12 },
                  { name: "Paid search brand reallocation", owner: "Growth Marketing", rate: "84%", impact: "+₹26.5L", n: 18 },
                  { name: "Apparel discount floor rebalance", owner: "Commercial", rate: "88%", impact: "+135 bps", n: 8 },
                  { name: "Air freight logistics diversion", owner: "Supply Chain", rate: "75%", impact: "+68 bps", n: 5 }
                ].map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-2.5 px-3 font-sans font-medium text-slate-200">{item.name}</td>
                    <td className="py-2.5 px-3 text-slate-400">{item.owner}</td>
                    <td className="py-2.5 px-3 text-right text-emerald-400 font-bold">{item.rate}</td>
                    <td className="py-2.5 px-3 text-right text-cyan-300 font-semibold">{item.impact}</td>
                    <td className="py-2.5 px-3 text-right text-slate-500">n={item.n}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 text-[11px] font-mono text-slate-400">
            <span className="text-slate-200 font-semibold">Ranking Formula: </span>
            <code>Rank = 0.50 × HistoricalSuccessRate + 0.35 × DeterministicConfidence + 0.15 × AvgImpactNormalized</code>
          </div>

          {stats?.recent_feedback && stats.recent_feedback.length > 0 && (
            <div className="pt-2 border-t border-slate-800 space-y-2">
              <span className="text-[11px] font-mono text-slate-400 uppercase font-semibold block">Recent Verified Feedback Log:</span>
              <div className="space-y-1.5 max-h-36 overflow-y-auto">
              {stats.recent_feedback.slice(0, 5).map((fb: FeedbackEntry) => (
                  <div key={fb.id} className="p-2 rounded bg-slate-950/70 border border-slate-850 text-[11px] font-mono flex items-center justify-between">
                    <span className="text-slate-300 truncate max-w-xs">{fb.action}</span>
                    <div className="flex items-center gap-2">
                      <span className={fb.rating > 0 ? "text-emerald-400 font-bold" : "text-rose-400 font-bold"}>
                        {fb.rating > 0 ? "Useful (+1)" : "Poor (-1)"}
                      </span>
                      {fb.actual_impact && <span className="text-cyan-300">({fb.actual_impact > 0 ? `+${fb.actual_impact}%` : `${fb.actual_impact}%`})</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

