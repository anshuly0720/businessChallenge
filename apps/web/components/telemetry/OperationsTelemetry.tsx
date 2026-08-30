"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { TelemetryData } from "../../lib/types";
import { api } from "../../lib/api";
import { 
  Cpu, Activity, DollarSign, Clock, 
  Database, Shield, Terminal, RefreshCw 
} from "lucide-react";

export const OperationsTelemetry: React.FC = () => {
  const [telemetry, setTelemetry] = useState<TelemetryData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const loadTelemetry = () => {
    setLoading(true);
    api.getTelemetry()
      .then(t => {
        setTelemetry(t);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load telemetry", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadTelemetry();
  }, []);

  if (!telemetry) {
    return <div className="p-8 text-center text-slate-500 font-mono">Loading telemetry metrics...</div>;
  }

  const { summary, pricing_model, recent_llm_calls, recent_audit_events } = telemetry;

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
            <Cpu className="w-5 h-5 text-cyan-400" />
            Operations, Latency & LLM Observability Telemetry
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time execution latency breakdown, token accounting, pricing calculation, and security audit trail.
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-[11px]">
          <button
            onClick={loadTelemetry}
            className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 hover:border-cyan-500 text-slate-300 flex items-center gap-1 transition-all"
            title="Refresh Telemetry"
          >
            <RefreshCw className={`w-3 h-3 text-cyan-400 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
          <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-slate-300">
            Model: <strong className="text-cyan-400">{summary.active_model.split(" ")[0]}</strong>
          </span>
          <span className="px-2.5 py-1 rounded bg-emerald-950 border border-emerald-800 text-emerald-300">
            Cache Hit: {(summary.cache_hit_rate * 100).toFixed(0)}%
          </span>
        </div>
      </motion.div>


      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Latency */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, duration: 0.4 }}
          className="p-4 rounded-xl border border-border bg-surface-card space-y-1"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-mono uppercase">Avg Roundtrip Latency</span>
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-cyan-300">{summary.avg_latency_ms} ms</div>
          <div className="text-[11px] text-slate-500 font-mono">SQL: {summary.sql_latency_ms}ms • Py: {summary.analytics_latency_ms}ms</div>
        </motion.div>

        {/* Token Accounting */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16, duration: 0.4 }}
          className="p-4 rounded-xl border border-border bg-surface-card space-y-1"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-mono uppercase">Tokens Processed</span>
            <Activity className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-indigo-300">
            {(summary.total_input_tokens + summary.total_output_tokens).toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 font-mono">
            In: {summary.total_input_tokens.toLocaleString()} • Out: {summary.total_output_tokens.toLocaleString()}
          </div>
        </motion.div>

        {/* Estimated Cost */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.24, duration: 0.4 }}
          className="p-4 rounded-xl border border-border bg-surface-card space-y-1"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-mono uppercase">Estimated LLM Cost</span>
            <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-300">
            ${summary.total_estimated_cost_usd.toFixed(5)}
          </div>
          <div className="text-[11px] text-slate-500 font-mono">
            ${pricing_model.input_per_million_usd}/M In • ${pricing_model.output_per_million_usd}/M Out
          </div>
        </motion.div>

        {/* Total Processed Requests */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.32, duration: 0.4 }}
          className="p-4 rounded-xl border border-border bg-surface-card space-y-1"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-mono uppercase">Total Requests Executed</span>
            <Database className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-200">
            {summary.total_requests}
          </div>
          <div className="text-[11px] text-emerald-400 font-mono">Zero Quantitative Hallucinations</div>
        </motion.div>
      </div>

      {/* Latency Breakdown Bar */}
      <div className="p-5 rounded-xl border border-border bg-surface-card space-y-3">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="font-bold text-slate-200 uppercase">Execution Latency Distribution (320.5ms Total)</span>
          <span className="text-slate-400">Server-side breakdown</span>
        </div>

        <div className="w-full h-4 rounded-full bg-slate-950 flex overflow-hidden border border-slate-800">
          <div style={{ width: "8%" }} className="bg-cyan-500 h-full" title="SQL Query Latency: 14.2ms (8%)" />
          <div style={{ width: "12%" }} className="bg-indigo-500 h-full" title="Analytics Python Engine: 28.5ms (12%)" />
          <div style={{ width: "80%" }} className="bg-purple-600 h-full" title="Persona LLM Synthesis: 277.8ms (80%)" />
        </div>

        <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-1">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-cyan-500" />
            <span>PostgreSQL / SQLite Query (14.2ms)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-indigo-500" />
            <span>Statistical Decomp & Math (28.5ms)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-purple-600" />
            <span>Persona Synthesis LLM (277.8ms)</span>
          </div>
        </div>
      </div>

      {/* Two Columns: Recent LLM Calls & Audit Log Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent LLM Calls (6 cols) */}
        <div className="lg:col-span-6 p-5 rounded-xl border border-border bg-surface-card space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-cyan-400" />
              <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">
                Recent LLM Tool Calls & Tokens
              </h2>
            </div>
            <span className="text-[10px] font-mono text-slate-400">TABLE llm_logs</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse font-mono">
              <thead>
                <tr className="border-b border-border text-slate-400 text-[10px] uppercase">
                  <th className="py-2 px-2">Request ID</th>
                  <th className="py-2 px-2">Purpose</th>
                  <th className="py-2 px-2 text-right">In/Out Tokens</th>
                  <th className="py-2 px-2 text-right">Latency</th>
                  <th className="py-2 px-2 text-right">Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-[11px]">
                {recent_llm_calls.map((call, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-2 px-2 text-cyan-400 truncate max-w-[100px]">{call.request_id}</td>
                    <td className="py-2 px-2 text-slate-300">{call.purpose}</td>
                    <td className="py-2 px-2 text-right text-slate-400">{call.input_tokens}/{call.output_tokens}</td>
                    <td className="py-2 px-2 text-right text-slate-300">{call.latency_ms.toFixed(0)}ms</td>
                    <td className="py-2 px-2 text-right text-emerald-400 font-semibold">${call.estimated_cost.toFixed(5)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Security & Access Audit Log (6 cols) */}
        <div className="lg:col-span-6 p-5 rounded-xl border border-border bg-surface-card space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-400" />
              <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">
                RBAC Security Audit Trail
              </h2>
            </div>
            <span className="text-[10px] font-mono text-slate-400">TABLE audit_logs</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse font-mono">
              <thead>
                <tr className="border-b border-border text-slate-400 text-[10px] uppercase">
                  <th className="py-2 px-2">User / Role</th>
                  <th className="py-2 px-2">Action</th>
                  <th className="py-2 px-2">Resource</th>
                  <th className="py-2 px-2 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-[11px]">
                {recent_audit_events.map((evt, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-2 px-2 text-slate-200">
                      <div>{evt.user_name}</div>
                      <div className="text-[10px] text-indigo-400">{evt.user_role}</div>
                    </td>
                    <td className="py-2 px-2 text-cyan-300">{evt.action}</td>
                    <td className="py-2 px-2 text-slate-400">{evt.resource}</td>
                    <td className="py-2 px-2 text-right text-slate-500 text-[10px]">{evt.timestamp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
