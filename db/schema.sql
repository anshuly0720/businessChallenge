-- KAIROS Relational Database Schema
-- Compatible with SQLite and PostgreSQL

CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL, -- 'CEO', 'Marketing Manager', 'Regional Manager', 'Analyst', 'Admin'
    department TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS kpis (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    definition TEXT NOT NULL,
    formula TEXT NOT NULL,
    unit TEXT NOT NULL, -- 'INR', '%', 'ratio', 'count'
    owner TEXT NOT NULL,
    refresh_frequency TEXT NOT NULL, -- 'hourly', 'daily', 'weekly'
    grain TEXT NOT NULL, -- 'order', 'day', 'session'
    target REAL NOT NULL,
    warning_threshold REAL NOT NULL,
    critical_threshold REAL NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS kpi_dimensions (
    id TEXT PRIMARY KEY,
    kpi_id TEXT NOT NULL,
    dimension_name TEXT NOT NULL,
    dimension_type TEXT NOT NULL,
    FOREIGN KEY(kpi_id) REFERENCES kpis(id)
);

CREATE TABLE IF NOT EXISTS data_sources (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    type TEXT NOT NULL, -- 'postgresql_sales', 'marketing_api', 'external_events', 'finance_ledger'
    description TEXT,
    refresh_frequency TEXT NOT NULL,
    last_refresh TIMESTAMP NOT NULL,
    status TEXT NOT NULL, -- 'healthy', 'degraded', 'delayed'
    data_quality_score REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS data_lineage (
    id TEXT PRIMARY KEY,
    kpi_id TEXT NOT NULL,
    source_id TEXT NOT NULL,
    table_name TEXT NOT NULL,
    column_name TEXT NOT NULL,
    transformation TEXT NOT NULL,
    description TEXT,
    step_order INTEGER NOT NULL,
    FOREIGN KEY(kpi_id) REFERENCES kpis(id),
    FOREIGN KEY(source_id) REFERENCES data_sources(id)
);

CREATE TABLE IF NOT EXISTS kpi_snapshots (
    id TEXT PRIMARY KEY,
    kpi_id TEXT NOT NULL,
    timestamp TIMESTAMP NOT NULL,
    value REAL NOT NULL,
    target REAL NOT NULL,
    previous_value REAL NOT NULL,
    forecast REAL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(kpi_id) REFERENCES kpis(id)
);

CREATE TABLE IF NOT EXISTS drivers (
    id TEXT PRIMARY KEY,
    kpi_snapshot_id TEXT NOT NULL,
    kpi_id TEXT NOT NULL,
    name TEXT NOT NULL,
    dimension TEXT NOT NULL,
    dimension_value TEXT,
    contribution REAL NOT NULL,
    absolute_impact REAL NOT NULL,
    statistical_strength REAL NOT NULL,
    confidence REAL NOT NULL,
    method TEXT NOT NULL,
    rank INTEGER NOT NULL,
    FOREIGN KEY(kpi_id) REFERENCES kpis(id)
);

CREATE TABLE IF NOT EXISTS recommendations (
    id TEXT PRIMARY KEY,
    kpi_id TEXT NOT NULL,
    driver_id TEXT,
    action TEXT NOT NULL,
    business_lever TEXT NOT NULL,
    owner TEXT NOT NULL,
    expected_impact TEXT NOT NULL,
    confidence REAL NOT NULL,
    constraints TEXT NOT NULL, -- JSON string
    monitoring_plan TEXT NOT NULL, -- JSON array string
    time_horizon TEXT NOT NULL,
    status TEXT DEFAULT 'pending', -- 'pending', 'accepted', 'dismissed', 'executed'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(kpi_id) REFERENCES kpis(id)
);

CREATE TABLE IF NOT EXISTS feedback (
    id TEXT PRIMARY KEY,
    recommendation_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    rating INTEGER NOT NULL, -- 1 for useful, -1 for not useful
    accepted INTEGER NOT NULL, -- 1 for Yes, 0 for No
    comment TEXT,
    actual_impact REAL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(recommendation_id) REFERENCES recommendations(id),
    FOREIGN KEY(user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    action TEXT NOT NULL,
    resource TEXT NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    metadata TEXT
);

CREATE TABLE IF NOT EXISTS llm_logs (
    id TEXT PRIMARY KEY,
    request_id TEXT NOT NULL,
    model TEXT NOT NULL,
    purpose TEXT NOT NULL,
    input_tokens INTEGER NOT NULL,
    output_tokens INTEGER NOT NULL,
    latency_ms REAL NOT NULL,
    estimated_cost REAL NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS recommendation_outcomes (
    id TEXT PRIMARY KEY,
    recommendation_id TEXT NOT NULL,
    expected_impact TEXT NOT NULL,
    actual_impact REAL NOT NULL,
    success INTEGER NOT NULL,
    measurement_window TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(recommendation_id) REFERENCES recommendations(id)
);

-- Transactional & Analytical Storage Tables
CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    order_date DATE NOT NULL,
    timestamp TIMESTAMP NOT NULL,
    customer_id TEXT NOT NULL,
    region TEXT NOT NULL, -- 'North', 'South', 'West', 'East'
    device TEXT NOT NULL, -- 'Mobile', 'Desktop', 'Tablet'
    channel TEXT NOT NULL, -- 'Paid Search', 'Organic Search', 'Social', 'Direct', 'Affiliate'
    product_category TEXT NOT NULL, -- 'Electronics', 'Apparel', 'Home & Kitchen', 'Beauty'
    gross_amount REAL NOT NULL,
    discount_amount REAL NOT NULL,
    refund_amount REAL NOT NULL,
    net_amount REAL NOT NULL,
    cogs REAL NOT NULL,
    fulfillment_cost REAL NOT NULL,
    status TEXT NOT NULL -- 'completed', 'returned', 'cancelled'
);

CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    date DATE NOT NULL,
    channel TEXT NOT NULL,
    campaign TEXT NOT NULL,
    device TEXT NOT NULL,
    region TEXT NOT NULL,
    sessions_count INTEGER NOT NULL,
    bounces INTEGER NOT NULL,
    checkout_starts INTEGER NOT NULL,
    orders_count INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS marketing_spend (
    id TEXT PRIMARY KEY,
    date DATE NOT NULL,
    channel TEXT NOT NULL,
    campaign TEXT NOT NULL,
    spend REAL NOT NULL,
    impressions INTEGER NOT NULL,
    clicks INTEGER NOT NULL,
    sessions INTEGER NOT NULL,
    conversions INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS external_events (
    id TEXT PRIMARY KEY,
    date DATE NOT NULL,
    event_type TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    impact_area TEXT NOT NULL,
    severity TEXT NOT NULL -- 'high', 'medium', 'low'
);

CREATE TABLE IF NOT EXISTS finance_ledger (
    id TEXT PRIMARY KEY,
    date DATE NOT NULL,
    kpi_name TEXT NOT NULL,
    reported_value REAL NOT NULL,
    ledger_source TEXT NOT NULL,
    status TEXT NOT NULL,
    notes TEXT
);

-- Performance Indexes for Accelerated Aggregations & Analytical Filtering
CREATE INDEX IF NOT EXISTS idx_orders_date ON orders(order_date);
CREATE INDEX IF NOT EXISTS idx_orders_device ON orders(device);
CREATE INDEX IF NOT EXISTS idx_orders_channel ON orders(channel);
CREATE INDEX IF NOT EXISTS idx_orders_region ON orders(region);
CREATE INDEX IF NOT EXISTS idx_orders_category ON orders(product_category);
CREATE INDEX IF NOT EXISTS idx_orders_composite ON orders(order_date, product_category);

CREATE INDEX IF NOT EXISTS idx_sessions_date ON sessions(date);
CREATE INDEX IF NOT EXISTS idx_sessions_device ON sessions(device);
CREATE INDEX IF NOT EXISTS idx_sessions_channel ON sessions(channel);

CREATE INDEX IF NOT EXISTS idx_kpi_snapshots_kpi ON kpi_snapshots(kpi_id, timestamp);
CREATE INDEX IF NOT EXISTS idx_drivers_kpi ON drivers(kpi_id, rank);
CREATE INDEX IF NOT EXISTS idx_data_lineage_kpi ON data_lineage(kpi_id, step_order);
CREATE INDEX IF NOT EXISTS idx_recommendations_kpi ON recommendations(kpi_id);
CREATE INDEX IF NOT EXISTS idx_feedback_rec ON feedback(recommendation_id);
CREATE INDEX IF NOT EXISTS idx_finance_ledger_date ON finance_ledger(date, kpi_name);
CREATE INDEX IF NOT EXISTS idx_marketing_spend_date ON marketing_spend(date, channel);

