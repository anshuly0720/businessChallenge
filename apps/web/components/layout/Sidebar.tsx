"use client";

import React from "react";
import { 
  BarChart3, 
  Search, 
  GitFork, 
  Zap, 
  Bot, 
  CheckSquare, 
  Cpu, 
  ShieldCheck,
  HelpCircle,
  FileText
} from "lucide-react";

export type NavTab = 
  | "overview" 
  | "investigation" 
  | "evidence" 
  | "actions" 
  | "copilot" 
  | "feedback" 
  | "telemetry";

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  materialCount?: number;
  unresolvedActionsCount?: number;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: React.ElementType; badge?: string }[] = [
  { id: "overview", label: "Executive Overview", icon: BarChart3 },
  { id: "investigation", label: "KPI Deep-Dive & Waterfall", icon: Search },
  { id: "evidence", label: "Evidence & Lineage DAG", icon: GitFork },
  { id: "actions", label: "Action & Decision Center", icon: Zap },
  { id: "copilot", label: "AI Decision Copilot", icon: Bot },
  { id: "feedback", label: "Feedback & Continuous Learning", icon: CheckSquare },
  { id: "telemetry", label: "Operations & Telemetry", icon: Cpu },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  materialCount = 3,
  unresolvedActionsCount = 4
}) => {
  return (
    <aside className="w-64 border-r border-border bg-surface flex flex-col justify-between shrink-0 h-[calc(100vh-4rem)] sticky top-16 select-none">
      {/* Main Nav Links */}
      <div className="p-3 space-y-1">
        <div className="px-3 py-2 text-[10px] font-mono uppercase text-slate-500 tracking-wider">
          Intelligence Workspace
        </div>
        {NAV_ITEMS.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-all group ${
                isActive
                  ? "bg-gradient-to-r from-cyan-950/80 to-slate-900 text-cyan-300 border border-cyan-500/30 shadow-glow-cyan/20"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border border-transparent"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className={`w-4 h-4 transition-colors ${isActive ? "text-cyan-400" : "text-slate-500 group-hover:text-slate-300"}`} />
                <span>{item.label}</span>
              </div>
              {item.id === "overview" && materialCount > 0 && (
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-rose-950 text-rose-300 border border-rose-800/60 font-mono">
                  {materialCount}
                </span>
              )}
              {item.id === "actions" && unresolvedActionsCount > 0 && (
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-950 text-amber-300 border border-amber-800/60 font-mono">
                  {unresolvedActionsCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Governed Axiom Callout */}
      <div className="p-3">
        <div className="p-3 rounded-xl bg-slate-900/90 border border-cyan-900/40 text-[11px] leading-relaxed animate-axiom-glow">
          <div className="flex items-center gap-1.5 text-cyan-400 font-mono font-semibold text-[10px] uppercase mb-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            Governed Axiom
          </div>
          <p className="text-slate-400 text-[11px]">
            The LLM is <strong className="text-slate-200 font-semibold">NOT</strong> the source of quantitative truth. All numbers are computed by deterministic statistical engines.
          </p>
        </div>
      </div>
    </aside>
  );
};
