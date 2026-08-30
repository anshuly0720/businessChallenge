"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { 
  KPIData, DriverDecomposition, MixAnalysis, AnomalyResult, SegmentData 
} from "../../lib/types";
import { formatCurrencyINR, formatPercent } from "../../lib/utils";
import { api } from "../../lib/api";
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, 
  Cell, CartesianGrid, ReferenceLine
} from "recharts";
import { 
  Search, GitFork, 
  Layers, Filter, ShieldCheck 
} from "lucide-react";

interface KPIInvestigationProps {
  kpis: KPIData[];
  selectedKpiId: string;
  onSelectKpi: (id: string) => void;
  onNavigateToEvidence: () => void;
}

const sectionVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } }
};

function InvestigationSkeleton() {
  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl border border-border bg-surface-card grid grid-cols-4 gap-4">
        {[1,2,3,4].map(i => (
          <div key={i}>
            <div className="skeleton h-3 w-20 mb-2" />
            <div className="skeleton h-6 w-28" />
          </div>
        ))}
      </div>
      <div className="p-5 rounded-xl border border-border bg-surface-card">
        <div className="skeleton h-4 w-64 mb-4" />
        <div className="skeleton h-56 w-full" />
      </div>
    </div>
  );
}

/** Transform waterfall_data into proper cumulative waterfall bars */
function buildWaterfallBars(data: DriverDecomposition["waterfall_data"]) {
  const result: { name: string; invisible: number; bar: number; value: number; type: string; category: string; color: string }[] = [];
  let running = 0;

  for (const entry of data) {
    if (entry.type === "baseline") {
      result.push({
        name: entry.name,
        invisible: 0,
        bar: entry.value,
        value: entry.value,
        type: entry.type,
        category: entry.category,
        color: "#6366F1"
      });
      running = entry.value;
    } else if (entry.type === "total") {
      result.push({
        name: entry.name,
        invisible: 0,
        bar: entry.value,
        value: entry.value,
        type: entry.type,
        category: entry.category,
        color: "#0EA5E9"
      });
    } else {
      // negative or positive contribution
      const newRunning = running + entry.value;
      const bottom = Math.min(running, newRunning);
      const barHeight = Math.abs(entry.value);
      result.push({
        name: entry.name,
        invisible: bottom,
        bar: barHeight,
        value: entry.value,
        type: entry.type,
        category: entry.category,
        color: entry.type === "negative" ? "#F43F5E" : "#10B981"
      });
      running = newRunning;
    }
  }
  return result;
}

export const KPIInvestigation: React.FC<KPIInvestigationProps> = ({
  kpis,
  selectedKpiId,
  onSelectKpi,
  onNavigateToEvidence
}) => {
  const [drivers, setDrivers] = useState<DriverDecomposition | null>(null);
  const [mix, setMix] = useState<MixAnalysis | null>(null);
  const [anomaly, setAnomaly] = useState<AnomalyResult | null>(null);
  const [activeDimension, setActiveDimension] = useState<string>("device");
  const [segmentation, setSegmentation] = useState<SegmentData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const currentKpi = kpis.find(k => k.id === selectedKpiId) || kpis[0] || {
    id: selectedKpiId,
    name: selectedKpiId === "kpi_margin" ? "Gross Margin" : selectedKpiId === "kpi_conv" ? "Conversion Rate" : selectedKpiId === "kpi_ai_adopt" ? "AI Product Adoption" : "Revenue",
    unit: selectedKpiId === "kpi_rev" ? "INR" : "%",
    current_value: selectedKpiId === "kpi_margin" ? 0.274 : selectedKpiId === "kpi_conv" ? 0.036 : selectedKpiId === "kpi_ai_adopt" ? 0.230 : 108000000,
    previous_value: selectedKpiId === "kpi_margin" ? 0.315 : selectedKpiId === "kpi_conv" ? 0.044 : selectedKpiId === "kpi_ai_adopt" ? 0.140 : 124000000,
    delta_absolute: selectedKpiId === "kpi_margin" ? -0.041 : selectedKpiId === "kpi_conv" ? -0.008 : selectedKpiId === "kpi_ai_adopt" ? 0.090 : -16000000,
    delta_percent: selectedKpiId === "kpi_margin" ? -0.130 : selectedKpiId === "kpi_conv" ? -0.182 : selectedKpiId === "kpi_ai_adopt" ? 0.643 : -0.129,
    target: selectedKpiId === "kpi_margin" ? 0.320 : selectedKpiId === "kpi_conv" ? 0.048 : selectedKpiId === "kpi_ai_adopt" ? 0.250 : 120000000,
    dimensions: ["device", "channel", "region", "product_category"]
  };

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    Promise.all([
      api.getDrivers(selectedKpiId),
      api.getMixAnalysis(selectedKpiId),
      api.getAnomaly(selectedKpiId),
      api.getSegmentation(selectedKpiId, activeDimension)
    ]).then(([d, m, a, s]) => {
      if (isMounted) {
        setDrivers(d);
        setMix(m);
        setAnomaly(a);
        setSegmentation(s);
        setLoading(false);
      }
    }).catch(err => {
      console.error("Failed to load investigation data", err);
      if (isMounted) setLoading(false);
    });

    return () => { isMounted = false; };
  }, [selectedKpiId, activeDimension]);


  return (
    <div className="space-y-6">
      {/* Top Header & KPI Tab Selector */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-4"
      >
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Search className="w-5 h-5 text-cyan-400" />
            Deterministic KPI Investigation & Driver Decomposition
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Full mathematical decomposition into primary drivers, volume-rate-mix effects, and segment attributions.
          </p>
        </div>

        {/* KPI Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto p-1 bg-surface-card rounded-xl border border-border">
          {kpis.map(k => (
            <button
              key={k.id}
              onClick={() => onSelectKpi(k.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                selectedKpiId === k.id
                  ? "bg-cyan-950 text-cyan-300 border border-cyan-500/50 shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {k.name}
            </button>
          ))}
        </div>
      </motion.div>

      {loading ? (
        <InvestigationSkeleton />
      ) : (
        <>
          {/* Metric Overview Summary Banner */}
          <motion.div
            initial="hidden" animate="visible" variants={sectionVariants}
            className="p-4 rounded-xl border border-border bg-surface-card grid grid-cols-2 sm:grid-cols-4 gap-4"
          >
            <div>
              <span className="text-[11px] font-mono text-slate-400 uppercase">Current Period</span>
              <div className="text-lg font-bold font-mono text-slate-100 mt-0.5">
                {currentKpi.unit === "INR" ? formatCurrencyINR(currentKpi.current_value) : formatPercent(currentKpi.current_value, 2)}
              </div>
            </div>
            <div>
              <span className="text-[11px] font-mono text-slate-400 uppercase">Previous Period</span>
              <div className="text-lg font-bold font-mono text-slate-300 mt-0.5">
                {currentKpi.unit === "INR" ? formatCurrencyINR(currentKpi.previous_value) : formatPercent(currentKpi.previous_value, 2)}
              </div>
            </div>
            <div>
              <span className="text-[11px] font-mono text-slate-400 uppercase">Net Variance</span>
              <div className={`text-lg font-bold font-mono mt-0.5 ${currentKpi.delta_percent < 0 ? "text-rose-400" : "text-emerald-400"}`}>
                {formatPercent(currentKpi.delta_percent, 1)} ({currentKpi.unit === "INR" ? formatCurrencyINR(currentKpi.delta_absolute) : formatPercent(currentKpi.delta_absolute, 2)})
              </div>
            </div>
            <div>
              <span className="text-[11px] font-mono text-slate-400 uppercase">Anomaly Z-Score</span>
              <div className="text-lg font-bold font-mono text-amber-400 mt-0.5">
                {anomaly ? `${anomaly.z_score}σ (${anomaly.severity})` : "-3.12σ"}
              </div>
              <span className="method-badge-statistical text-[9px] font-mono px-1.5 py-0.5 rounded inline-block mt-1">Rolling Z-Score</span>
            </div>
          </motion.div>

          {/* Driver Waterfall Visualization (For Revenue & Conversion) */}
          {selectedKpiId !== "kpi_margin" && drivers && (
            <motion.div
              initial="hidden" animate="visible" variants={sectionVariants}
              transition={{ delay: 0.15 }}
              className="p-5 rounded-xl border border-border bg-surface-card space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                    <Layers className="w-4 h-4 text-cyan-400" />
                    Driver Attribution Waterfall (Variance: {formatCurrencyINR(drivers.total_change)})
                  </h2>
                  <p className="text-xs text-slate-400">
                    Formula Decomposition: Revenue = Sessions (Traffic) × Conversion Rate × AOV
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="method-badge-deterministic text-[10px] font-mono px-1.5 py-0.5 rounded">Deterministic Math</span>
                  <button
                    onClick={onNavigateToEvidence}
                    className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-medium"
                  >
                    <GitFork className="w-3.5 h-3.5" /> Inspect Evidence & Lineage DAG
                  </button>
                </div>
              </div>

              {/* Formula Levers Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-lg bg-slate-900/80 border border-slate-800 text-xs font-mono">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Traffic Effect (ΔT · C₀ · A₀):</span>
                  <span className="text-rose-400 font-bold">{formatCurrencyINR(drivers.formula_decomposition.traffic_effect)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Conversion Effect (T₀ · ΔC · A₀):</span>
                  <span className="text-rose-400 font-bold">{formatCurrencyINR(drivers.formula_decomposition.conversion_effect)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">AOV Effect (T₀ · C₀ · ΔA):</span>
                  <span className="text-rose-400 font-bold">{formatCurrencyINR(drivers.formula_decomposition.aov_effect)}</span>
                </div>
              </div>

              {/* Proper Cumulative Waterfall Chart */}
              <div className="h-72 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={buildWaterfallBars(drivers.waterfall_data)}
                    margin={{ top: 10, right: 20, left: 20, bottom: 30 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                    <XAxis dataKey="name" stroke="#64748B" fontSize={10} interval={0} angle={-20} textAnchor="end" height={60} />
                    <YAxis stroke="#64748B" fontSize={11} tickFormatter={(val: number) => `₹${(val / 10000000).toFixed(1)}Cr`} />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0]?.payload;
                          if (!data) return null;
                          return (
                            <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-700 shadow-xl text-xs font-mono">
                              <div className="font-semibold text-slate-200">{data.name}</div>
                              <div className={`mt-1 font-bold ${data.value < 0 ? "text-rose-400" : "text-cyan-300"}`}>
                                Impact: {formatCurrencyINR(data.value)}
                              </div>
                              <div className="text-slate-400 text-[10px] uppercase mt-0.5">Dimension: {data.category}</div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    {/* Invisible base bar for waterfall stacking */}
                    <Bar dataKey="invisible" stackId="waterfall" fill="transparent" />
                    {/* Visible colored bar on top */}
                    <Bar dataKey="bar" stackId="waterfall" radius={[3, 3, 0, 0]}>
                      {buildWaterfallBars(drivers.waterfall_data).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Ranked Drivers Table */}
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-border text-slate-400 font-mono text-[11px] uppercase">
                      <th className="py-2 px-3">Rank</th>
                      <th className="py-2 px-3">Driver Name</th>
                      <th className="py-2 px-3">Dimension</th>
                      <th className="py-2 px-3 text-right">Contribution %</th>
                      <th className="py-2 px-3 text-right">Absolute Impact</th>
                      <th className="py-2 px-3 text-right">Confidence</th>
                      <th className="py-2 px-3">Method</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    {drivers.ranked_drivers.map(d => (
                      <tr key={d.driver_id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-2.5 px-3 font-bold text-cyan-400">#{d.rank}</td>
                        <td className="py-2.5 px-3 font-sans font-medium text-slate-200">{d.name}</td>
                        <td className="py-2.5 px-3 text-slate-400">{d.dimension} ({d.dimension_value || "All"})</td>
                        <td className="py-2.5 px-3 text-right font-bold text-rose-400">{(d.contribution * 100).toFixed(1)}%</td>
                        <td className="py-2.5 px-3 text-right font-bold text-rose-400">{formatCurrencyINR(d.absolute_impact)}</td>
                        <td className="py-2.5 px-3 text-right text-emerald-400 font-semibold">{(d.confidence * 100).toFixed(0)}%</td>
                        <td className="py-2.5 px-3">
                          <span className="method-badge-deterministic text-[10px] font-mono px-1.5 py-0.5 rounded">{d.method}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {/* 3-Way Mix Analysis Decomposition (For Gross Margin) */}
          {selectedKpiId === "kpi_margin" && mix && (
            <motion.div
              initial="hidden" animate="visible" variants={sectionVariants}
              transition={{ delay: 0.15 }}
              className="p-5 rounded-xl border border-border bg-surface-card space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                    <Filter className="w-4 h-4 text-amber-400" />
                    3-Way Volume, Rate & Mix Decomposition ({mix.dimension})
                  </h2>
                  <p className="text-xs text-slate-400">
                    Separates internal discount rate compression from structural mix shifts and volume growth.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="method-badge-deterministic text-[10px] font-mono px-1.5 py-0.5 rounded">Deterministic</span>
                  <span className="text-xs font-mono px-2.5 py-1 rounded bg-amber-950 text-amber-300 border border-amber-800">
                    Total Shift: {mix.total_margin_change_bps} bps
                  </span>
                </div>
              </div>

              {/* 3 Bridge Levers */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-lg bg-slate-900/80 border border-slate-800 text-xs font-mono">
                <div className="p-2 rounded bg-slate-950/60 border border-slate-800">
                  <span className="text-slate-400 block mb-1">1. Volume Growth Effect:</span>
                  <span className="text-slate-200 font-bold">{mix.volume_effect_bps} bps</span>
                  <p className="text-[10px] text-slate-500 mt-0.5">Scale expansion impact</p>
                </div>
                <div className="p-2 rounded bg-slate-950/60 border border-slate-800">
                  <span className="text-slate-400 block mb-1">2. Pricing / Rate Effect:</span>
                  <span className="text-rose-400 font-bold">{mix.rate_effect_bps} bps</span>
                  <p className="text-[10px] text-slate-500 mt-0.5">Apparel festive discount surge</p>
                </div>
                <div className="p-2 rounded bg-slate-950/60 border border-slate-800">
                  <span className="text-slate-400 block mb-1">3. Product Mix Shift:</span>
                  <span className="text-rose-400 font-bold">{mix.mix_effect_bps} bps</span>
                  <p className="text-[10px] text-slate-500 mt-0.5">Electronics share +8% pts</p>
                </div>
              </div>

              {/* Category Breakdown Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-border text-slate-400 font-mono text-[11px] uppercase">
                      <th className="py-2 px-3">Product Category</th>
                      <th className="py-2 px-3 text-right">Prior Share</th>
                      <th className="py-2 px-3 text-right">Current Share</th>
                      <th className="py-2 px-3 text-right">Share Shift</th>
                      <th className="py-2 px-3 text-right">Prior Margin</th>
                      <th className="py-2 px-3 text-right">Current Margin</th>
                      <th className="py-2 px-3 text-right">Rate Effect</th>
                      <th className="py-2 px-3 text-right">Mix Effect</th>
                      <th className="py-2 px-3 text-right">Net Impact</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    {mix.category_breakdown.map(c => (
                      <tr key={c.category} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-2.5 px-3 font-sans font-medium text-slate-200">{c.category}</td>
                        <td className="py-2.5 px-3 text-right text-slate-400">{c.share_period_0}%</td>
                        <td className="py-2.5 px-3 text-right text-slate-300 font-bold">{c.share_period_1}%</td>
                        <td className={`py-2.5 px-3 text-right font-bold ${c.share_shift_pts > 0 ? "text-cyan-400" : "text-slate-400"}`}>
                          {c.share_shift_pts > 0 ? `+${c.share_shift_pts}%` : `${c.share_shift_pts}%`}
                        </td>
                        <td className="py-2.5 px-3 text-right text-slate-400">{c.margin_rate_0}%</td>
                        <td className="py-2.5 px-3 text-right text-slate-200 font-semibold">{c.margin_rate_1}%</td>
                        <td className={`py-2.5 px-3 text-right ${c.rate_effect_bps < 0 ? "text-rose-400 font-bold" : "text-emerald-400"}`}>
                          {c.rate_effect_bps} bps
                        </td>
                        <td className={`py-2.5 px-3 text-right ${c.mix_effect_bps < 0 ? "text-rose-400 font-bold" : "text-emerald-400"}`}>
                          {c.mix_effect_bps} bps
                        </td>
                        <td className={`py-2.5 px-3 text-right font-bold ${c.net_impact_bps < 0 ? "text-rose-400" : "text-emerald-400"}`}>
                          {c.net_impact_bps} bps
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {/* Multi-Dimensional Segment Breakdown Panel */}
          <motion.div
            initial="hidden" animate="visible" variants={sectionVariants}
            transition={{ delay: 0.3 }}
            className="p-5 rounded-xl border border-border bg-surface-card space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <Filter className="w-4 h-4 text-cyan-400" />
                  Multi-Dimensional Segment Attribution Breakdown
                </h2>
                <p className="text-xs text-slate-400">
                  Period-over-period segment comparisons across granular dimensions from PostgreSQL master.
                </p>
              </div>

              {/* Dimension Toggle Pills */}
              <div className="flex items-center gap-1.5 p-1 bg-slate-900 rounded-lg border border-slate-800">
                {["device", "channel", "region", "product_category"].map((dim) => (
                  <button
                    key={dim}
                    onClick={() => setActiveDimension(dim)}
                    className={`px-2.5 py-1 rounded text-xs font-mono capitalize transition-all ${
                      activeDimension === dim
                        ? "bg-cyan-950 text-cyan-300 border border-cyan-500/50 font-bold"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {dim.replace("_", " ")}
                  </button>
                ))}
              </div>
            </div>

            {/* Segmentation Table & Visualization */}
            {segmentation.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-2">
                {/* Table (7 cols) */}
                <div className="lg:col-span-7 overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-border text-slate-400 font-mono text-[11px] uppercase">
                        <th className="py-2 px-3">Segment ({activeDimension})</th>
                        <th className="py-2 px-3 text-right">Current Value</th>
                        <th className="py-2 px-3 text-right">Prior Value</th>
                        <th className="py-2 px-3 text-right">Delta (%)</th>
                        <th className="py-2 px-3 text-right">Orders (Cur / Prev)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-mono">
                      {segmentation.map((s, idx) => (
                        <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                          <td className="py-2.5 px-3 font-sans font-medium text-slate-200">{s.segment}</td>
                          <td className="py-2.5 px-3 text-right font-bold text-slate-100">
                            {currentKpi.unit === "INR" ? formatCurrencyINR(s.current_value) : s.current_value}
                          </td>
                          <td className="py-2.5 px-3 text-right text-slate-400">
                            {currentKpi.unit === "INR" ? formatCurrencyINR(s.previous_value) : s.previous_value}
                          </td>
                          <td className={`py-2.5 px-3 text-right font-bold ${s.change_percent < 0 ? "text-rose-400" : "text-emerald-400"}`}>
                            {formatPercent(s.change_percent, 1)}
                          </td>
                          <td className="py-2.5 px-3 text-right text-slate-400">
                            {s.cur_orders ?? "—"} / {s.prev_orders ?? "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Comparison Bar Chart (5 cols) */}
                <div className="lg:col-span-5 h-56 bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={segmentation} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                      <XAxis dataKey="segment" stroke="#64748B" fontSize={10} interval={0} angle={-15} textAnchor="end" />
                      <YAxis stroke="#64748B" fontSize={10} tickFormatter={(val: number) => `₹${(val / 10000000).toFixed(1)}Cr`} />
                      <Tooltip
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            const data = payload[0]?.payload as SegmentData | undefined;
                            if (!data) return null;
                            return (
                              <div className="p-2 rounded bg-slate-900 border border-slate-700 text-xs font-mono">
                                <div className="font-bold text-slate-200">{data.segment}</div>
                                <div className="text-cyan-400">Cur: {formatCurrencyINR(data.current_value)}</div>
                                <div className="text-slate-400">Prev: {formatCurrencyINR(data.previous_value)}</div>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Bar dataKey="current_value" fill="#0EA5E9" name="Current Period" radius={[3, 3, 0, 0]} />
                      <Bar dataKey="previous_value" fill="#475569" name="Prior Period" radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ) : (
              <div className="text-center py-6 text-slate-500 font-mono text-xs">
                Loading {activeDimension} breakdown from relational master...
              </div>
            )}
          </motion.div>
        </>
      )}
    </div>
  );
};
