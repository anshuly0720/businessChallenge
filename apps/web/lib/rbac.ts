import { Role, User } from "./types";

export const USERS: Record<Role, User> = {
  CEO: {
    id: "usr_ceo",
    name: "Ananya Sharma",
    email: "ananya.sharma@kairos.ai",
    role: "CEO",
    department: "Executive Leadership"
  },
  "Marketing Manager": {
    id: "usr_mkt",
    name: "Priya Nair",
    email: "priya.nair@kairos.ai",
    role: "Marketing Manager",
    department: "Growth & Performance Marketing"
  },
  "Regional Manager": {
    id: "usr_reg",
    name: "Vikram Seth",
    email: "vikram.seth@kairos.ai",
    role: "Regional Manager",
    department: "North Region Operations"
  },
  Analyst: {
    id: "usr_ana",
    name: "Rohan Patel",
    email: "rohan.patel@kairos.ai",
    role: "Analyst",
    department: "Business Intelligence & Data"
  },
  Admin: {
    id: "usr_adm",
    name: "Sarah Jenkins",
    email: "sarah.jenkins@kairos.ai",
    role: "Admin",
    department: "IT & Platform Architecture"
  }
};

export const ROLE_PERMISSIONS: Record<Role, {
  allowed_kpis: string[];
  can_view_cogs: boolean;
  can_view_regional_splits: boolean;
  can_approve_rollbacks: boolean;
  can_reallocate_budget: boolean;
  budget_cap_lakhs: number;
  description: string;
}> = {
  CEO: {
    allowed_kpis: ["kpi_rev", "kpi_margin", "kpi_conv", "kpi_ai_adopt"],
    can_view_cogs: true,
    can_view_regional_splits: true,
    can_approve_rollbacks: true,
    can_reallocate_budget: true,
    budget_cap_lakhs: 100.0,
    description: "Enterprise-wide strategic access, full margin visibility & board actions."
  },
  "Marketing Manager": {
    allowed_kpis: ["kpi_rev", "kpi_conv", "kpi_ai_adopt"],
    can_view_cogs: false,
    can_view_regional_splits: true,
    can_approve_rollbacks: false,
    can_reallocate_budget: true,
    budget_cap_lakhs: 10.0,
    description: "Ad platform spend, ROAS, channel traffic & campaign optimization."
  },
  "Regional Manager": {
    allowed_kpis: ["kpi_rev", "kpi_conv"],
    can_view_cogs: false,
    can_view_regional_splits: true,
    can_approve_rollbacks: false,
    can_reallocate_budget: false,
    budget_cap_lakhs: 0.0,
    description: "Regional territory fulfillment, local order delivery & category demand."
  },
  Analyst: {
    allowed_kpis: ["kpi_rev", "kpi_margin", "kpi_conv", "kpi_ai_adopt"],
    can_view_cogs: true,
    can_view_regional_splits: true,
    can_approve_rollbacks: false,
    can_reallocate_budget: false,
    budget_cap_lakhs: 0.0,
    description: "Full mathematical decomposition, SQL lineage DAG & statistical Z-scores."
  },
  Admin: {
    allowed_kpis: ["kpi_rev", "kpi_margin", "kpi_conv", "kpi_ai_adopt"],
    can_view_cogs: true,
    can_view_regional_splits: true,
    can_approve_rollbacks: true,
    can_reallocate_budget: true,
    budget_cap_lakhs: 500.0,
    description: "Full infrastructure, data governance, API latency & token telemetry."
  }
};
