"use client";

import React, { useState, useEffect } from "react";
import { Role, ScenarioType, KPIData, MaterialityScore } from "../lib/types";
import { api } from "../lib/api";
import { Header } from "../components/layout/Header";
import { Sidebar, NavTab } from "../components/layout/Sidebar";
import { ScenarioBanner } from "../components/scenarios/ScenarioBanner";
import { ExecutiveOverview } from "../components/overview/ExecutiveOverview";
import { KPIInvestigation } from "../components/investigation/KPIInvestigation";
import { EvidenceCenter } from "../components/evidence/EvidenceCenter";
import { ActionCenter } from "../components/actions/ActionCenter";
import { AICopilot } from "../components/copilot/AICopilot";
import { FeedbackLearning } from "../components/feedback/FeedbackLearning";
import { OperationsTelemetry } from "../components/telemetry/OperationsTelemetry";

export default function Home() {
  const [activeTab, setActiveTab] = useState<NavTab>("overview");
  const [activeRole, setActiveRole] = useState<Role>("CEO");
  const [activeScenario, setActiveScenario] = useState<ScenarioType>("revenue_decline");
  const [selectedKpiId, setSelectedKpiId] = useState<string>("kpi_rev");
  const [initialCopilotPrompt, setInitialCopilotPrompt] = useState<string>("");
  
  const [kpis, setKpis] = useState<KPIData[]>([]);
  const [materialScores, setMaterialScores] = useState<MaterialityScore[]>([]);
  const [serverStatus, setServerStatus] = useState<"connected" | "fallback" | "loading">("loading");

  // Load KPIs and Materiality scores
  useEffect(() => {
    let isMounted = true;
    Promise.all([
      api.getKPIs(),
      api.getMaterialInsights()
    ]).then(([kpiList, matList]) => {
      if (isMounted) {
        setKpis(kpiList);
        setMaterialScores(matList);
        setServerStatus("connected");
      }
    }).catch(err => {
      console.warn("Using fallback state", err);
      if (isMounted) setServerStatus("fallback");
    });

    return () => { isMounted = false; };
  }, []);

  // Handle scenario switching
  const handleSelectScenario = (scenario: ScenarioType) => {
    setActiveScenario(scenario);
    if (scenario === "revenue_decline") {
      setSelectedKpiId("kpi_rev");
      setActiveRole("CEO");
      setActiveTab("overview");
    } else if (scenario === "margin_compression") {
      setSelectedKpiId("kpi_margin");
      setActiveRole("CEO");
      setActiveTab("investigation");
    } else if (scenario === "sparse_history") {
      setSelectedKpiId("kpi_ai_adopt");
      setActiveRole("CEO");
      setActiveTab("copilot");
      setInitialCopilotPrompt("Why did AI Product Adoption increase by 23%?");
    } else if (scenario === "conflicting_sources") {
      setSelectedKpiId("kpi_rev");
      setActiveRole("Analyst");
      setActiveTab("evidence");
    } else if (scenario === "role_restricted") {
      setSelectedKpiId("kpi_rev");
      setActiveRole("Marketing Manager");
      setActiveTab("copilot");
      setInitialCopilotPrompt("Why is revenue down and what marketing actions should we take?");
    }
  };

  const handleNavigateToCopilot = (prompt?: string) => {
    if (prompt) setInitialCopilotPrompt(prompt);
    setActiveTab("copilot");
  };

  return (
    <div className="min-h-screen bg-background text-slate-100 flex flex-col">
      {/* Top Header Navbar */}
      <Header
        activeRole={activeRole}
        onSelectRole={setActiveRole}
        activeScenario={activeScenario}
        onSelectScenario={handleSelectScenario}
        serverStatus={serverStatus}
      />

      {/* Main Workspace Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar Navigation */}
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          materialCount={materialScores.filter(m => m.is_material).length || 3}
          unresolvedActionsCount={4}
        />

        {/* Center Content Scroll Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 bg-surface/30">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Scenario Banner with Context & Quick Tab Link */}
            <ScenarioBanner
              scenario={activeScenario}
              onNavigateToTab={(tab) => setActiveTab(tab)}
            />

            {/* Active Screen Tab View */}
            {activeTab === "overview" && (
              <ExecutiveOverview
                kpis={kpis}
                materialScores={materialScores}
                selectedKpiId={selectedKpiId}
                onSelectKpi={setSelectedKpiId}
                onNavigateToInvestigation={() => setActiveTab("investigation")}
                onNavigateToCopilot={handleNavigateToCopilot}
                activeRole={activeRole}
              />
            )}

            {activeTab === "investigation" && (
              <KPIInvestigation
                kpis={kpis}
                selectedKpiId={selectedKpiId}
                onSelectKpi={setSelectedKpiId}
                onNavigateToEvidence={() => setActiveTab("evidence")}
              />
            )}

            {activeTab === "evidence" && (
              <EvidenceCenter
                selectedKpiId={selectedKpiId}
              />
            )}

            {activeTab === "actions" && (
              <ActionCenter
                selectedKpiId={selectedKpiId}
                activeRole={activeRole}
                onNavigateToFeedback={() => setActiveTab("feedback")}
              />
            )}

            {activeTab === "copilot" && (
              <AICopilot
                activeRole={activeRole}
                selectedKpiId={selectedKpiId}
                initialPrompt={initialCopilotPrompt}
                onClearInitialPrompt={() => setInitialCopilotPrompt("")}
              />
            )}

            {activeTab === "feedback" && (
              <FeedbackLearning />
            )}

            {activeTab === "telemetry" && (
              <OperationsTelemetry />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
