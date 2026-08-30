# KAIROS — KPI Intelligence-to-Action Engine
### BusinessIntelligence.ai / Problem Track 3

[![Python 3.10+](https://img.shields.io/badge/Python-3.10%2B-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110%2B-009688.svg)](https://fastapi.tiangolo.com/)
[![Next.js 14](https://img.shields.io/badge/Next.js-14.2-black.svg)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0%2B-blue.svg)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8.svg)](https://tailwindcss.com/)
[![Pytest Tests](https://img.shields.io/badge/Tests-12%2F12%20Passing-brightgreen.svg)](#7-automated-verification--pytest-suite)
[![License](https://img.shields.io/badge/License-MIT-green.svg)]()

> **The Architectural Axiom:**  
> **"The LLM is NOT the source of quantitative truth."**  
> All calculations, KPI snapshots, multi-variable attribution contributions, materiality indices, anomaly bounds, 5-factor confidence scores, and business-rule constraints are computed **deterministically** by Python statistical engines (`Pandas`, `SciPy`, `NumPy`) and governed relational SQL metadata. The LLM handles natural language intent understanding, tool orchestration, evidence synthesis, and persona narrative adaptation.

---

## 📑 Table of Contents
1. [Product Overview & Problem Alignment](#1-product-overview--problem-alignment)
2. [Solution Architecture & Data Flow](#2-solution-architecture--data-flow)
3. [Core Capabilities & Mathematical Foundations](#3-core-capabilities--mathematical-foundations)
4. [Pre-Built Demo Scenarios](#4-pre-built-demo-scenarios)
5. [Tech Stack & Dependencies](#5-tech-stack--dependencies)
6. [Quick Start & Execution Instructions](#6-quick-start--execution-instructions)
7. [Automated Verification & Pytest Suite](#7-automated-verification--pytest-suite)
8. [Repository Structure](#8-repository-structure)
9. [Definition of Done Checklist](#9-definition-of-done-checklist)

---

## 1. Product Overview & Problem Alignment

Traditional Business Intelligence dashboards only answer: **"What happened?"**  
When key metrics fluctuate, executives and analysts spend an average of **4.5 hours per incident** writing ad-hoc SQL, slicing dimension tables, and reconciling conflicting spreadsheets.

**KAIROS** closes the intelligence-to-execution loop by automating the entire lifecycle:

$$\text{What happened?} \longrightarrow \text{How important is it?} \longrightarrow \text{Why did it change?} \longrightarrow \text{What evidence supports that?} \longrightarrow \text{How certain are we?} \longrightarrow \text{What should we do?} \longrightarrow \text{Who owns it?} \longrightarrow \text{Did the action work?}$$

### Key Value Propositions
- **Noise Elimination**: Materiality scoring prevents dashboard fatigue by highlighting only true statistical and business-critical shifts.
- **Zero Hallucinations**: 100% deterministic mathematical decompositions guarantee exact additive currency reconciliation.
- **Enterprise Safety**: Explicit Abstention refuses to invent causal claims when data is sparse ($n < 7$) or cross-source data conflicts (> 5%).
- **Action Governance**: Recommendations respect budget caps, deployment windows, approval hierarchies, and multi-tenant RBAC.
- **Continuous Learning**: Closed-loop tracking measures actual recovery vs predicted impact to calibrate future rankings.

---

## 2. Solution Architecture & Data Flow

```text
┌─────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                   HETEROGENEOUS DATA SOURCES                                    │
│  • PostgreSQL Sales DB (Hourly Orders)                • Marketing Ad Performance API (ROAS)    │
│  • External Events Registry (Releases, Promos)        • Finance ERP Ledger (Settlements)        │
└───────────────────────────────────────────────┬─────────────────────────────────────────────────┘
                                                │
                                                ▼
┌─────────────────────────────────────────────────────────────────────────────────────────────────┐
│                          GOVERNED RELATIONAL SCHEMA & SEMANTIC LAYER                           │
│  • Indexed SQLite / Postgres Relational Storage (180+ Days History, 43k+ Records)              │
│  • Governed KPI Registry (Thresholds, Formulas, Dimensions, SLAs, Materiality Weights)          │
└───────────────────────────────────────────────┬─────────────────────────────────────────────────┘
                                                │
                                                ▼
┌─────────────────────────────────────────────────────────────────────────────────────────────────┐
│                    FASTAPI STATISTICAL & DETERMINISTIC CORE (Port 8000)                         │
│  ┌─────────────────────────┐  ┌─────────────────────────┐  ┌──────────────────────────────────┐ │
│  │    Materiality Engine   │  │   Rolling Z-Score Anomaly │  │   Revenue Decomposition (T×C×A)  │ │
│  └─────────────────────────┘  └─────────────────────────┘  └──────────────────────────────────┘ │
│  ┌─────────────────────────┐  ┌─────────────────────────┐  ┌──────────────────────────────────┐ │
│  │  3-Way Gross Margin Mix │  │ ERP Cross-Reconcile     │  │ 5-Factor Deterministic Confidence│ │
│  └─────────────────────────┘  └─────────────────────────┘  └──────────────────────────────────┘ │
│  ┌─────────────────────────┐  ┌─────────────────────────┐  ┌──────────────────────────────────┐ │
│  │   Explicit Abstention   │  │ Governed Action Center  │  │ RAG Semantic Knowledge Store     │ │
│  └─────────────────────────┘  └─────────────────────────┘  └──────────────────────────────────┘ │
└───────────────────────────────────────────────┬─────────────────────────────────────────────────┘
                                                │
                                                ▼
┌─────────────────────────────────────────────────────────────────────────────────────────────────┐
│                     PERSONA-ADAPTED TOOL CALLING & ORCHESTRATION LAYER                         │
│  • Modular LLM Bridge (Zero-Dependency Deterministic Local Mode + Live Gemini / OpenAI)         │
│  • Multi-Tenant RBAC Narration (CEO, Marketing Manager, Regional Manager, Analyst, Admin)      │
│  • Cryptographic Lineage Evidence Hashing & Audit Trails                                        │
└───────────────────────────────────────────────┬─────────────────────────────────────────────────┘
                                                │
                                                ▼
┌─────────────────────────────────────────────────────────────────────────────────────────────────┐
│                    NEXT.JS 14 ENTERPRISE DECISION DASHBOARD (Port 3000)                         │
│  • Executive Overview & Materiality Feed     • Interactive Decomposition Waterfall Chart        │
│  • 5-Step Data Lineage DAG Graph             • Governed Action Center with SLA/Budget Bounds    │
│  • Decision Copilot with Tool-Calling Trace  • Closed-Loop Feedback & Dynamic Calibration       │
│  • Live Latency Waterfall (SQL / Engine / AI)• Interactive 5-Scenario Switcher Bar              │
└─────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Core Capabilities & Mathematical Foundations

### 1. Materiality Index Formula
Filters noise and ranks KPI movements by combining relative delta, bottom-line currency magnitude, and statistical unusualness:

$$\text{Materiality} = \text{Clamp}_{[0,1]}\left(0.40 \cdot \left|\frac{\Delta \text{KPI}}{\text{Threshold}}\right| + 0.35 \cdot \frac{|\Delta \text{Value}|}{\text{MaxImpact}} + 0.25 \cdot \min\left(\frac{|Z|}{3}, 1\right)\right)$$

### 2. Multiplicative Revenue Driver Decomposition
Decomposes Net Order Value changes into exact first-order and interaction effects:

$$\Delta \text{Revenue} \approx \Delta T \cdot C_0 \cdot A_0 + T_0 \cdot \Delta C \cdot A_0 + T_0 \cdot C_0 \cdot \Delta A + \text{Interaction Terms}$$

Where $T$ = Traffic, $C$ = Conversion Rate, and $A$ = Average Order Value (AOV). Attribution sums match reported currency movements 100% additively.

### 3. 3-Way Gross Margin Mix Decomposition
Isolates whether margin compression stems from operational discounts or portfolio mix shifts:

$$\Delta \text{Margin} = \text{Volume Effect} + \text{Rate / Discount Effect} + \text{Product Mix Shift Effect}$$

### 4. 5-Factor Deterministic Confidence Score
Mathematically assesses evidence reliability:

$$\text{Confidence} = 0.30 \cdot Q_{\text{data}} + 0.25 \cdot S_{\text{stat}} + 0.20 \cdot F_{\text{freshness}} + 0.15 \cdot C_{\text{consistency}} + 0.10 \cdot A_{\text{cross-source}}$$

### 5. Explicit Abstention Guardrail
KAIROS enforces hard guardrails and produces an **Explicit Abstention Card** refusing causal claims when:
1. Historical sample size $n < 7$ (sparse history).
2. Cross-source discrepancy $\Delta_{\text{sources}} > 5\%$.
3. Computed confidence score $< 65\%$.
4. Data quality score $< 70\%$.

---

## 4. Pre-Built Demo Scenarios

An interactive scenario selector in the top navigation bar allows instant switching between 5 production datasets:

| Scenario | Trigger / Root Cause | System Behavior & Verification |
|---|---|---|
| **Scenario A: Revenue Decline** | Net Order Value drops from ₹12.4 Cr to ₹10.8 Cr (-12.9% WoW) following Thursday's Mobile Checkout v2.4.1 release. | High Materiality (0.91), Driver Waterfall (Mobile Conv -31%, Paid Search -24%), Correlated Release Event, Suggests Checkout Rollback playbook. |
| **Scenario B: Margin Compression** | Gross Margin falls from 31.5% to 27.4% (-410 bps MoM). | 3-Way Mix Analysis separates Electronics mix surge (-172 bps), Apparel promo discounting (-139 bps), and Supplier air freight (-98 bps). |
| **Scenario C: Sparse History & Abstention** | "AI Product Adoption" launched 72h ago (only 3 data points, $n = 3$). | **Explicit Abstention Card** (<34% confidence), refuses to hallucinate causal claims, advises telemetry observation. |
| **Scenario D: Conflicting Sources** | Sales DB reports ₹10.80 Cr; Finance ERP reports ₹10.50 Cr (₹30L discrepancy, 2.8%). | Reconciliation Engine flags ₹30L batch lag in Evidence DAG, applies confidence penalty. |
| **Scenario E: RBAC Role Restriction** | Switched between CEO, Marketing Manager, and Regional Manager. | Server-side dataset filtering; Marketing Manager sees campaign ROAS and is blocked from deep financial margin ledgers. |

---

## 5. Tech Stack & Dependencies

### Frontend (`apps/web`)
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript 5.0+
- **Styling**: Tailwind CSS, PostCSS, Lucide Icons, Framer Motion
- **Visualizations**: Recharts (Interactive Waterfall, Multi-Line Anomaly, Lineage Graphs)

### Backend & Analytics (`apps/analytics`)
- **Framework**: FastAPI, Uvicorn, Pydantic v2
- **Mathematics & Statistics**: Pandas, NumPy, SciPy, Scikit-learn
- **Database & Storage**: SQLite (production-compatible relational schema with Postgres dialect)
- **Testing**: Pytest, AnyIO, Asyncio

---

## 6. Quick Start & Execution Instructions

### Prerequisites
- **Node.js 18+** & `npm`
- **Python 3.10+** & `pip`

### Step 1: Clone Repository
```bash
git clone <YOUR_GITHUB_REPO_URL> kairos
cd kairos
```

### Step 2: Install Dependencies
```bash
# Install Python dependencies
pip install -r apps/analytics/requirements.txt

# Install Next.js dependencies
cd apps/web
npm install
cd ../..
```

### Step 3: One-Click Launch

**On Windows:**
```cmd
start.bat
```

**On Linux / macOS:**
```bash
chmod +x scripts/start.sh
./scripts/start.sh
```

### Step 4: Manual Step-by-Step Launch (Alternative)
```bash
# 1. Seed Database (180 days history + 5 scenario datasets, 43k+ rows)
python db/seed.py

# 2. Start FastAPI Analytics Core (Port 8000)
python -m uvicorn apps.analytics.app.main:app --host 0.0.0.0 --port 8000 --reload

# 3. Start Next.js Enterprise Dashboard (Port 3000)
cd apps/web
npm run dev
```

Open **http://localhost:3000** in your browser.  
FastAPI Interactive Swagger Docs: **http://localhost:8000/docs**

---

## 7. Automated Verification & Pytest Suite

Run the full automated test suite validating all 12 deterministic mathematical and API contracts:

```bash
python -m pytest apps/analytics/tests/test_analytics.py -v
```

### Expected Output:
```text
apps/analytics/tests/test_analytics.py::test_materiality_revenue_decline PASSED
apps/analytics/tests/test_analytics.py::test_materiality_ranking PASSED
apps/analytics/tests/test_analytics.py::test_anomaly_detection_rolling_z PASSED
apps/analytics/tests/test_analytics.py::test_sparse_anomaly_detection PASSED
apps/analytics/tests/test_analytics.py::test_revenue_driver_decomposition PASSED
apps/analytics/tests/test_analytics.py::test_mix_analysis_gross_margin PASSED
apps/analytics/tests/test_analytics.py::test_cross_source_reconciliation PASSED
apps/analytics/tests/test_analytics.py::test_confidence_scoring_5_factors PASSED
apps/analytics/tests/test_analytics.py::test_explicit_abstention PASSED
apps/analytics/tests/test_analytics.py::test_governed_recommendations_and_constraints PASSED
apps/analytics/tests/test_analytics.py::test_rbac_and_persona_adaptation PASSED
apps/analytics/tests/test_analytics.py::test_copilot_sparse_abstention_flow PASSED

============================= 12 passed in 2.75s ==============================
```

---

## 8. Repository Structure

```text
kairos/
├── apps/
│   ├── web/                         # Next.js 14 Enterprise Web Dashboard
│   │   ├── app/                     # App Router, Layouts & Global CSS
│   │   ├── components/              # High-density UI component library
│   │   │   ├── actions/             # Governed Action Center & Playbooks
│   │   │   ├── copilot/             # AI Decision Copilot & Tool Traces
│   │   │   ├── evidence/            # Lineage DAG, Reconciliation & Confidence
│   │   │   ├── feedback/            # Closed-Loop Feedback & Calibration
│   │   │   ├── investigation/       # Waterfall & Mix Analysis
│   │   │   ├── layout/              # Header, Sidebar & RBAC Switcher
│   │   │   ├── overview/            # Executive Overview & Materiality Feed
│   │   │   ├── scenarios/           # Scenario Switcher Banner
│   │   │   └── telemetry/           # Operations & Latency Telemetry
│   │   ├── lib/                     # API client, RBAC rules, types & utils
│   │   └── package.json
│   └── analytics/                   # Python FastAPI Deterministic Engine
│       ├── app/                     # Microservice routes, models & services
│       │   ├── models/              # Pydantic schemas
│       │   ├── routes/              # Materiality, Anomaly, Decomposition, RAG
│       │   ├── services/            # Pure deterministic NumPy/SciPy routines
│       │   └── main.py              # Application entrypoint
│       ├── tests/                   # Pytest automated test suite
│       └── requirements.txt
├── db/
│   ├── schema.sql                   # Governed relational schema & indexes
│   ├── seed.py                      # Synthetic transactional generator (180 days)
│   └── database.py                  # Database connection & query helper
├── scripts/
│   ├── start.bat                    # One-click Windows startup script
│   └── start.sh                     # Cross-platform Unix/macOS startup script
├── .env.example                     # Environment configuration template
├── .gitignore                       # Clean Git configuration
├── memory.md                        # Persistent project memory & architecture
├── package.json                     # Monorepo task runner
├── README.md                        # Master technical documentation
└── start.bat                        # Root one-click Windows launcher
```

---

## 9. Definition of Done Checklist

- [x] **Executive Overview**: Visualizes Net Order Value, Gross Margin, and CAC with trend indicators.
- [x] **Materiality Engine**: Ranks movements with 0–1 Materiality Score (Scenario A $= 0.91$).
- [x] **Driver Decomposition**: Exact mathematical waterfall breakdown ($\text{Traffic} \times \text{Conversion Rate} \times \text{AOV}$) matching totals.
- [x] **3-Way Mix Analysis**: Decomposes margin compression into Volume, Rate, and Mix Shift effects.
- [x] **Evidence Center**: Interactive 5-step DAG graph, SHA-256 evidence hashes, and 15-minute data freshness.
- [x] **Reconciliation Panel**: Detects ERP vs Sales DB discrepancy (₹30L, 2.8% batch lag) and penalizes confidence.
- [x] **5-Factor Confidence Score**: Explicit weighting across data quality, sample size, freshness, consistency, and reconciliation.
- [x] **Explicit Abstention**: Renders refusal card on sparse data ($n = 3$) refusing to fabricate causal claims.
- [x] **Governed Action Center**: Provides bounded playbooks with budget caps, deployment windows, and approval tiers.
- [x] **Role-Based Access Control**: Dynamically adapts narrative and filters datasets between CEO and Marketing personas.
- [x] **Continuous Learning Feedback**: Records thumbs up/down and actual recovery to recalibrate future action weights.
- [x] **Telemetry & Observability**: Real-time latency waterfall (SQL vs Analytics vs AI ms), token counters, and cost calculator.
- [x] **Automated Tests**: 12/12 pytest unit and integration tests passing.
