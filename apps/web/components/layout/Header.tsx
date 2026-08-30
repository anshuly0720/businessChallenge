"use client";

import React from "react";
import { Role, ScenarioType, User } from "../../lib/types";
import { USERS, ROLE_PERMISSIONS } from "../../lib/rbac";
import { 
  Activity, Shield, User as UserIcon, Sparkles, Layers, 
  ChevronDown, Search, Database, AlertCircle 
} from "lucide-react";

interface HeaderProps {
  activeRole: Role;
  onSelectRole: (role: Role) => void;
  activeScenario: ScenarioType;
  onSelectScenario: (scenario: ScenarioType) => void;
  serverStatus: "connected" | "fallback" | "loading";
}

export const SCENARIOS: { id: ScenarioType; name: string; tag: string; description: string }[] = [
  {
    id: "revenue_decline",
    name: "Scenario A: Revenue Decline (-12.9%)",
    tag: "Core Demo",
    description: "Revenue drops from ₹12.4Cr to ₹10.8Cr. Mobile conversion decline & paid search softening."
  },
  {
    id: "margin_compression",
    name: "Scenario B: Margin Compression (-4.1%)",
    tag: "Mix Decomposition",
    description: "Gross margin drops to 27.4% due to electronics mix shift, apparel discounting & air freight."
  },
  {
    id: "sparse_history",
    name: "Scenario C: Sparse History & Abstention",
    tag: "Guardrail",
    description: "AI Product Adoption KPI with only 3 observations. Engine explicitly refuses causal claim."
  },
  {
    id: "conflicting_sources",
    name: "Scenario D: Source Conflict & Recon",
    tag: "Reconciliation",
    description: "Sales DB (₹10.8Cr) vs Finance ERP (₹10.5Cr). ₹30L (2.8%) delta flagged in evidence."
  },
  {
    id: "role_restricted",
    name: "Scenario E: RBAC Role Restriction",
    tag: "Security",
    description: "Marketing/Regional manager switched; financial margins & unauthorized regions blocked."
  }
];

export const Header: React.FC<HeaderProps> = ({
  activeRole,
  onSelectRole,
  activeScenario,
  onSelectScenario,
  serverStatus
}) => {
  const currentUser: User = USERS[activeRole];
  const permissions = ROLE_PERMISSIONS[activeRole];

  return (
    <header className="h-16 border-b border-border bg-surface/90 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-40">
      {/* Brand & Engine Title */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-500 to-indigo-600 flex items-center justify-center shadow-glow-cyan">
          <Activity className="w-5 h-5 text-white" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-lg tracking-wider text-slate-100 font-mono">KAIROS</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-950 border border-cyan-700/50 text-cyan-400 font-mono font-medium">
              v1.0 • Track 3
            </span>
          </div>
          <p className="text-[11px] text-slate-400 hidden sm:block">KPI Intelligence-to-Action Engine</p>
        </div>
      </div>

      {/* Center: Scenario Quick Switcher */}
      <div className="flex items-center gap-2">
        <div className="relative group">
          <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-card border border-border hover:border-cyan-500/40 text-xs font-medium text-slate-200 transition-all">
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-slate-400">Demo Scenario:</span>
            <span className="text-cyan-300 font-semibold truncate max-w-[200px]">
              {SCENARIOS.find(s => s.id === activeScenario)?.name.split(":")[0]}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {/* Dropdown Menu */}
          <div className="absolute top-full left-0 mt-1 w-80 bg-surface-elevated border border-border rounded-xl shadow-2xl p-2 hidden group-hover:block z-50 animate-in fade-in slide-in-from-top-2">
            <div className="text-[10px] font-mono text-slate-400 px-2 py-1 uppercase tracking-wider">
              Select Evaluation Scenario
            </div>
            {SCENARIOS.map(s => (
              <button
                key={s.id}
                onClick={() => onSelectScenario(s.id)}
                className={`w-full text-left p-2.5 rounded-lg transition-all mb-1 flex flex-col gap-0.5 ${
                  activeScenario === s.id
                    ? "bg-cyan-950/60 border border-cyan-500/40 text-cyan-200"
                    : "hover:bg-slate-800/60 text-slate-300 border border-transparent"
                }`}
              >
                <div className="flex items-center justify-between text-xs font-medium">
                  <span>{s.name}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 font-mono">
                    {s.tag}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-tight">{s.description}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Backend Connectivity Status Pill */}
        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-[11px] font-mono text-slate-400">
          <span className={`w-2 h-2 rounded-full ${serverStatus === "connected" ? "bg-emerald-400 animate-pulse" : "bg-cyan-400"}`} />
          <span>FastAPI Engine</span>
        </div>
      </div>

      {/* Right: Persona & Role Switcher */}
      <div className="flex items-center gap-3">
        <div className="relative group">
          <button className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-surface-card border border-border hover:border-indigo-500/40 transition-all">
            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-xs font-bold text-white shadow-inner">
              {currentUser.name.charAt(0)}
            </div>
            <div className="text-left hidden sm:block">
              <div className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                {currentUser.name}
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-indigo-950 text-indigo-300 border border-indigo-700/50 font-mono font-normal">
                  {currentUser.role}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 truncate max-w-[140px]">{currentUser.department}</p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {/* Role Switcher Dropdown */}
          <div className="absolute top-full right-0 mt-1 w-72 bg-surface-elevated border border-border rounded-xl shadow-2xl p-2 hidden group-hover:block z-50 animate-in fade-in slide-in-from-top-2">
            <div className="text-[10px] font-mono text-slate-400 px-2 py-1 uppercase tracking-wider flex items-center gap-1">
              <Shield className="w-3 h-3 text-indigo-400" /> Active Persona (RBAC)
            </div>
            {(Object.keys(USERS) as Role[]).map(role => (
              <button
                key={role}
                onClick={() => onSelectRole(role)}
                className={`w-full text-left p-2.5 rounded-lg transition-all mb-1 ${
                  activeRole === role
                    ? "bg-indigo-950/60 border border-indigo-500/40 text-indigo-200"
                    : "hover:bg-slate-800/60 text-slate-300 border border-transparent"
                }`}
              >
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>{USERS[role].name}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-indigo-300 font-mono">
                    {role}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">{USERS[role].department}</p>
                <p className="text-[10px] text-slate-500 italic mt-0.5">{ROLE_PERMISSIONS[role].description}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
};
