"""
KAIROS Comprehensive Data Seeder
Generates 180 days of realistic e-commerce transaction, marketing, session, and event data.
Embedded Scenarios:
1. Scenario A: Revenue Decline (-12.9% WoW from 12.4Cr to 10.8Cr due to Mobile Conv drop + Paid Search ROAS drop following checkout v2.4.1 release).
2. Scenario B: Margin Compression (-4.1% MoM from 31.5% to 27.4% due to product mix shift to electronics, 150bps discount surge, freight costs).
3. Scenario C: Sparse History (AI Product Adoption KPI with only 3 days data -> triggers explicit abstention).
4. Scenario D: Reconciliation Conflict (Sales DB 10.8Cr vs Finance ERP 10.5Cr -> 30L discrepancy).
5. Scenario E: RBAC Data boundaries.
"""

import datetime
import random
import json
import sqlite3
from pathlib import Path
from database import init_db, get_connection, DB_PATH

random.seed(42)

def seed_all():
    init_db()
    conn = get_connection()
    cursor = conn.cursor()

    # Clear existing data
    tables = [
        "users", "kpis", "kpi_dimensions", "data_sources", "data_lineage",
        "kpi_snapshots", "drivers", "recommendations", "feedback",
        "audit_logs", "llm_logs", "recommendation_outcomes", "orders",
        "sessions", "marketing_spend", "external_events", "finance_ledger"
    ]
    for table in tables:
        cursor.execute(f"DELETE FROM {table}")
    conn.commit()

    print("[*] Seeding Users & RBAC...")
    users = [
        ("usr_ceo", "Ananya Sharma", "ananya.sharma@kairos.ai", "CEO", "Executive"),
        ("usr_mkt", "Priya Nair", "priya.nair@kairos.ai", "Marketing Manager", "Growth & Marketing"),
        ("usr_reg", "Vikram Seth", "vikram.seth@kairos.ai", "Regional Manager", "North Operations"),
        ("usr_ana", "Rohan Patel", "rohan.patel@kairos.ai", "Analyst", "Data & Business Intelligence"),
        ("usr_adm", "Sarah Jenkins", "sarah.jenkins@kairos.ai", "Admin", "IT & Platform Operations")
    ]
    cursor.executemany(
        "INSERT INTO users (id, name, email, role, department) VALUES (?, ?, ?, ?, ?)",
        users
    )

    print("[*] Seeding Governed Semantic KPI Layer...")
    kpis = [
        (
            "kpi_rev", "Revenue", "Net completed customer order value across all business channels",
            "SUM(gross_amount - discount_amount - refund_amount)", "Traffic x Conversion Rate x AOV",
            "INR", "Finance", "hourly", "order", 120000000.0, 0.05, 0.10
        ),
        (
            "kpi_conv", "Conversion Rate", "Proportion of visitor sessions resulting in completed orders",
            "COUNT(completed orders) / COUNT(sessions)", "completed_orders / sessions",
            "%", "Growth & Product", "hourly", "session", 0.048, 0.05, 0.10
        ),
        (
            "kpi_margin", "Gross Margin", "Net revenue remaining after direct COGS, customer discounts, and fulfillment costs",
            "SUM(net_amount - cogs - fulfillment_cost) / SUM(net_amount)", "(Revenue - COGS - Discounts - Fulfillment) / Revenue",
            "%", "Commercial Merchandising", "daily", "order", 0.320, 0.04, 0.08
        ),
        (
            "kpi_ai_adopt", "AI Product Adoption", "Daily active enterprise users actively engaging with AI recommendation features",
            "COUNT(DISTINCT active_ai_users) / COUNT(DISTINCT total_active_users)", "active_ai_users / total_users",
            "%", "Product AI", "daily", "day", 0.250, 0.10, 0.20
        )
    ]
    cursor.executemany(
        """INSERT INTO kpis (id, name, description, definition, formula, unit, owner, 
           refresh_frequency, grain, target, warning_threshold, critical_threshold)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        kpis
    )

    kpi_dimensions = [
        ("dim_rev_reg", "kpi_rev", "region", "categorical"),
        ("dim_rev_dev", "kpi_rev", "device", "categorical"),
        ("dim_rev_chn", "kpi_rev", "channel", "categorical"),
        ("dim_rev_cat", "kpi_rev", "product_category", "categorical"),
        ("dim_cnv_dev", "kpi_conv", "device", "categorical"),
        ("dim_cnv_reg", "kpi_conv", "region", "categorical"),
        ("dim_cnv_chn", "kpi_conv", "channel", "categorical"),
        ("dim_mar_cat", "kpi_margin", "product_category", "categorical"),
        ("dim_mar_reg", "kpi_margin", "region", "categorical"),
        ("dim_mar_chn", "kpi_margin", "channel", "categorical"),
    ]
    cursor.executemany(
        "INSERT INTO kpi_dimensions (id, kpi_id, dimension_name, dimension_type) VALUES (?, ?, ?, ?)",
        kpi_dimensions
    )

    print("[*] Seeding Heterogeneous Data Sources...")
    data_sources = [
        ("src_sales_db", "PostgreSQL Sales Database", "postgresql_sales", "Transactional master database storing order line items, discounts, and payments", "hourly", "2026-08-23 16:15:00", "healthy", 0.98),
        ("src_mkt_api", "Marketing Performance API", "marketing_api", "Ad platform daily aggregation (Google Ads, Meta, Affiliate) with spend and clicks", "daily", "2026-08-23 14:00:00", "healthy", 0.92),
        ("src_ext_events", "Corporate & Market Events Registry", "external_events", "Curated registry of marketing campaigns, competitor promotions, releases, and outages", "irregular", "2026-08-22 18:00:00", "healthy", 0.89),
        ("src_fin_erp", "Finance ERP Ledger", "finance_ledger", "Secondary financial accounting ERP ledger for fiscal audit and settlement reconciliation", "daily", "2026-08-23 06:00:00", "degraded", 0.84)
    ]
    cursor.executemany(
        "INSERT INTO data_sources (id, name, type, description, refresh_frequency, last_refresh, status, data_quality_score) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        data_sources
    )

    print("[*] Seeding Governed Data Lineage DAG...")
    lineage_records = [
        ("lin_rev_1", "kpi_rev", "src_sales_db", "orders", "net_amount", "FILTER status = 'completed' AND SUM(gross_amount - discount - refund)", "Raw order transaction aggregation", 1),
        ("lin_rev_2", "kpi_rev", "src_sales_db", "sessions", "device, region, channel", "JOIN sessions ON orders.order_date = sessions.date", "Session attribution joining", 2),
        ("lin_rev_3", "kpi_rev", "src_mkt_api", "marketing_spend", "channel, spend, clicks", "GROUP BY channel, date AGGREGATE ROAS & CPC", "Marketing efficiency attribution", 3),
        ("lin_rev_4", "kpi_rev", "src_sales_db", "kpi_snapshots", "value, target", "ROLLING_WINDOW_AGGREGATE(7_days)", "KPI snapshot calculation", 4),
        ("lin_rev_5", "kpi_rev", "src_sales_db", "drivers", "contribution, absolute_impact", "MULTIDIMENSIONAL_DECOMPOSITION(traffic, conv_rate, aov)", "Driver attribution waterfall", 5),

        ("lin_cnv_1", "kpi_conv", "src_sales_db", "sessions", "sessions_count, orders_count", "SUM(orders_count) / SUM(sessions_count)", "Conversion rate computation", 1),
        ("lin_cnv_2", "kpi_conv", "src_sales_db", "sessions", "device, campaign", "SEGMENT_BY(device, campaign)", "Device-level conversion segmentation", 2),

        ("lin_mar_1", "kpi_margin", "src_sales_db", "orders", "cogs, fulfillment_cost, discount_amount", "SUM(net_amount - cogs - fulfillment_cost) / SUM(net_amount)", "Gross margin computation", 1),
        ("lin_mar_2", "kpi_margin", "src_sales_db", "orders", "product_category", "VOLUME_RATE_MIX_DECOMPOSITION(product_category)", "Mix analysis decomposition", 2),

        ("lin_ai_1", "kpi_ai_adopt", "src_sales_db", "user_telemetry", "active_ai_users, total_users", "RATIO(active_ai_users, total_users)", "Sparse 3-day window ingestion", 1)
    ]
    cursor.executemany(
        """INSERT INTO data_lineage (id, kpi_id, source_id, table_name, column_name, transformation, description, step_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
        lineage_records
    )

    print("[*] Generating 180 Days of Historical Transactional & Marketing Data...")
    start_date = datetime.date(2026, 2, 24)
    end_date = datetime.date(2026, 8, 23)
    current_day = start_date

    regions = ["North", "South", "West", "East"]
    devices = ["Mobile", "Desktop", "Tablet"]
    channels = ["Paid Search", "Organic Search", "Social", "Direct", "Affiliate"]
    categories = ["Electronics", "Apparel", "Home & Kitchen", "Beauty"]

    # Category margins and price ranges
    cat_props = {
        "Electronics": {"aov": 12500, "margin_pct": 0.18, "cogs_pct": 0.76, "fulfillment": 450},
        "Apparel": {"aov": 2800, "margin_pct": 0.44, "cogs_pct": 0.46, "fulfillment": 180},
        "Home & Kitchen": {"aov": 4200, "margin_pct": 0.36, "cogs_pct": 0.54, "fulfillment": 320},
        "Beauty": {"aov": 1900, "margin_pct": 0.52, "cogs_pct": 0.38, "fulfillment": 120},
    }

    orders_records = []
    sessions_records = []
    marketing_records = []
    ext_events_records = []
    finance_records = []

    # Inject External Events
    ext_events_records.append(("evt_1", "2026-08-20", "product_release", "Mobile Checkout Flow v2.4.1 Release", "Deployed new multi-step mobile checkout with third-party payment SDK update", "Mobile App / Checkout", "high"))
    ext_events_records.append(("evt_2", "2026-08-15", "competitor_campaign", "Mega Competitor Independence Sale", "Amazon/Flipkart flash discounts on electronics and fashion", "Market Demand", "medium"))
    ext_events_records.append(("evt_3", "2026-08-10", "promotion", "Monsoon Festive Kickoff Sale", "Company-wide 15% discount voucher campaign across Apparel", "Apparel Category", "high"))
    ext_events_records.append(("evt_4", "2026-08-01", "supplier_notice", "Air Freight Fuel Surcharge Increase", "Tier-1 logistics carrier added 2.2% express delivery surcharge", "Logistics & Fulfillment", "medium"))

    order_counter = 100000

    while current_day <= end_date:
        date_str = current_day.isoformat()
        days_ago = (end_date - current_day).days
        is_weekend = current_day.weekday() >= 5
        weekend_mult = 1.25 if is_weekend else 1.0

        # Base parameters
        base_sessions = 42000 * weekend_mult + random.uniform(-2000, 2000)
        base_conv = 0.048 + random.uniform(-0.003, 0.003)

        # Apply Scenario A (Revenue Decline in the last 7 days: Aug 17 - Aug 23)
        if days_ago <= 6:
            # Mobile conversion deterioration due to checkout release on Aug 20
            # Paid search traffic softening
            mobile_conv_penalty = 0.013 if days_ago <= 3 else 0.008
            paid_search_penalty = 0.15
        else:
            mobile_conv_penalty = 0.0
            paid_search_penalty = 0.0

        day_total_rev = 0.0
        day_total_cogs = 0.0
        day_total_disc = 0.0
        day_total_fulf = 0.0

        for ch in channels:
            ch_spend = 120000.0 if ch == "Paid Search" else (80000.0 if ch == "Social" else 0.0)
            if ch == "Paid Search" and days_ago <= 6:
                ch_spend *= 0.85 # Cut spend/efficiency

            ch_traffic_share = {"Paid Search": 0.32, "Organic Search": 0.28, "Social": 0.22, "Direct": 0.12, "Affiliate": 0.06}[ch]
            ch_sessions = int(base_sessions * ch_traffic_share * (1.0 - (paid_search_penalty if ch == "Paid Search" else 0.0)))
            ch_conversions = int(ch_sessions * (base_conv - (0.005 if ch == "Paid Search" and days_ago <= 6 else 0.0)))

            marketing_records.append((
                f"mkt_{date_str}_{ch.replace(' ', '_')}",
                date_str, ch, f"{ch}_Core_Campaign_2026",
                round(ch_spend, 2),
                int(ch_sessions * 18),
                int(ch_sessions * 1.4),
                ch_sessions,
                ch_conversions
            ))

            for dev in devices:
                dev_share = {"Mobile": 0.64, "Desktop": 0.28, "Tablet": 0.08}[dev]
                dev_sessions = int(ch_sessions * dev_share)
                
                # Device conversion rate
                dev_conv = base_conv * (0.90 if dev == "Mobile" else (1.25 if dev == "Desktop" else 0.95))
                if dev == "Mobile" and mobile_conv_penalty > 0:
                    dev_conv -= mobile_conv_penalty

                dev_orders = int(dev_sessions * max(0.015, dev_conv))
                bounces = int(dev_sessions * (0.42 + (0.08 if dev == "Mobile" and days_ago <= 3 else 0.0)))
                chk_starts = int(dev_orders * 1.55)

                sessions_records.append((
                    f"ses_{date_str}_{ch.replace(' ', '_')}_{dev}",
                    date_str, ch, f"{ch}_Core", dev, "All",
                    dev_sessions, bounces, chk_starts, dev_orders
                ))

                # Generate order samples aggregated per day-region-category slice
                for reg in regions:
                    reg_share = {"North": 0.36, "South": 0.28, "West": 0.22, "East": 0.14}[reg]
                    reg_orders_count = max(1, int(dev_orders * reg_share))

                    for cat in categories:
                        cat_share = {"Electronics": 0.40, "Apparel": 0.30, "Home & Kitchen": 0.18, "Beauty": 0.12}[cat]
                        # Scenario B: High electronics shift and apparel discount spike in the last 30 days
                        if days_ago <= 30 and cat == "Electronics":
                            cat_share += 0.08
                        if days_ago <= 30 and cat == "Apparel":
                            cat_share -= 0.04

                        slice_orders = max(1, int(reg_orders_count * cat_share))
                        props = cat_props[cat]
                        
                        aov = props["aov"] + random.uniform(-200, 200)
                        gross = slice_orders * aov
                        
                        # Discounts
                        disc_pct = 0.08
                        if days_ago <= 30 and cat == "Apparel":
                            disc_pct = 0.18 # 150-180 bps surge in discounts
                        elif days_ago <= 30 and cat == "Electronics":
                            disc_pct = 0.06

                        disc = gross * disc_pct
                        refund = gross * 0.02
                        net = gross - disc - refund

                        # COGS and fulfillment
                        cogs = gross * props["cogs_pct"]
                        fulf = slice_orders * (props["fulfillment"] * (1.08 if days_ago <= 30 else 1.0))

                        day_total_rev += net
                        day_total_cogs += cogs
                        day_total_disc += disc
                        day_total_fulf += fulf

                        order_counter += 1
                        orders_records.append((
                            f"ord_{order_counter}",
                            date_str, f"{date_str} 12:00:00",
                            f"cust_{random.randint(1000, 9999)}",
                            reg, dev, ch, cat,
                            round(gross, 2), round(disc, 2), round(refund, 2),
                            round(net, 2), round(cogs, 2), round(fulf, 2),
                            "completed"
                        ))

        # Scenario D: Finance Ledger reporting (Sales has 10.8Cr in last week, Finance reports 10.5Cr with 30L discrepancy)
        fin_rev = day_total_rev
        fin_notes = "Normal ERP journal sync"
        if days_ago <= 6:
            fin_rev = day_total_rev * 0.972 # 2.8% discrepancy = 30 Lakhs gap across week
            fin_notes = "Un-reconciled returns & payment gateway batch settlement lag"
        
        finance_records.append((
            f"fin_{date_str}_rev",
            date_str, "Revenue",
            round(fin_rev, 2),
            "SAP_S4HANA_FINANCE",
            "reconciled" if days_ago > 6 else "discrepancy_detected",
            fin_notes
        ))

        current_day += datetime.timedelta(days=1)

    print(f"[*] Inserting {len(orders_records)} orders, {len(sessions_records)} session aggregations, {len(marketing_records)} marketing rows...")
    cursor.executemany(
        """INSERT INTO orders (id, order_date, timestamp, customer_id, region, device, channel, product_category,
           gross_amount, discount_amount, refund_amount, net_amount, cogs, fulfillment_cost, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        orders_records
    )
    cursor.executemany(
        """INSERT INTO sessions (id, date, channel, campaign, device, region, sessions_count, bounces, checkout_starts, orders_count)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        sessions_records
    )
    cursor.executemany(
        """INSERT INTO marketing_spend (id, date, channel, campaign, spend, impressions, clicks, sessions, conversions)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        marketing_records
    )
    cursor.executemany(
        """INSERT INTO external_events (id, date, event_type, name, description, impact_area, severity)
           VALUES (?, ?, ?, ?, ?, ?, ?)""",
        ext_events_records
    )
    cursor.executemany(
        """INSERT INTO finance_ledger (id, date, kpi_name, reported_value, ledger_source, status, notes)
           VALUES (?, ?, ?, ?, ?, ?, ?)""",
        finance_records
    )

    print("[*] Seeding KPI Snapshots (Weekly Rollups & Anomaly Windows)...")
    # Revenue: Previous Week 12.4 Cr -> Current Week 10.8 Cr (-12.9%)
    # Conversion: Previous Week 4.4% -> Current Week 3.6% (-18.2%)
    # Gross Margin: Previous Month 31.5% -> Current Month 27.4% (-4.1%)
    # AI Product Adoption: Only 3 days! Day 1: 0.12, Day 2: 0.14, Day 3: 0.23 (Confidence: 34% -> Abstention)

    snapshots = [
        ("snp_rev_cur", "kpi_rev", "2026-08-23 16:00:00", 108000000.0, 120000000.0, 124000000.0, 119000000.0),
        ("snp_rev_prev", "kpi_rev", "2026-08-16 16:00:00", 124000000.0, 120000000.0, 122000000.0, 123000000.0),
        ("snp_conv_cur", "kpi_conv", "2026-08-23 16:00:00", 0.036, 0.048, 0.044, 0.046),
        ("snp_margin_cur", "kpi_margin", "2026-08-23 16:00:00", 0.274, 0.320, 0.315, 0.318),
        # Scenario C: Sparse history for AI Product Adoption
        ("snp_ai_1", "kpi_ai_adopt", "2026-08-21 16:00:00", 0.120, 0.250, 0.100, 0.150),
        ("snp_ai_2", "kpi_ai_adopt", "2026-08-22 16:00:00", 0.140, 0.250, 0.120, 0.160),
        ("snp_ai_3", "kpi_ai_adopt", "2026-08-23 16:00:00", 0.230, 0.250, 0.140, 0.180),
    ]
    cursor.executemany(
        """INSERT INTO kpi_snapshots (id, kpi_id, timestamp, value, target, previous_value, forecast)
           VALUES (?, ?, ?, ?, ?, ?, ?)""",
        snapshots
    )

    print("[*] Seeding Analytical Driver Attribution Records...")
    drivers_data = [
        # Revenue Drivers (Decline of -1.6 Cr)
        ("drv_rev_1", "snp_rev_cur", "kpi_rev", "Mobile Conversion Deterioration", "device", "Mobile", 0.31, -4960000.0, 0.94, 0.89, "segment_contribution", 1),
        ("drv_rev_2", "snp_rev_cur", "kpi_rev", "Paid Search Traffic & ROAS Deterioration", "channel", "Paid Search", 0.24, -3840000.0, 0.88, 0.86, "traffic_elasticity", 2),
        ("drv_rev_3", "snp_rev_cur", "kpi_rev", "North Region Fashion Softening", "region", "North", 0.19, -3040000.0, 0.82, 0.84, "regional_mix", 3),
        ("drv_rev_4", "snp_rev_cur", "kpi_rev", "Electronics AOV Compression", "product_category", "Electronics", 0.15, -2400000.0, 0.79, 0.81, "aov_decomposition", 4),
        ("drv_rev_5", "snp_rev_cur", "kpi_rev", "Organic Desktop Stability (Positive Offset)", "device", "Desktop", -0.08, 1280000.0, 0.75, 0.83, "residual_mix", 5),

        # Margin Drivers (Decline of -4.1%)
        ("drv_mar_1", "snp_margin_cur", "kpi_margin", "Unfavorable Product Mix Shift (Low-margin Electronics +18% Vol)", "product_category", "Electronics", 0.42, -0.0172, 0.92, 0.91, "volume_rate_mix", 1),
        ("drv_mar_2", "snp_margin_cur", "kpi_margin", "Aggressive Festive Discounting in Apparel (+150 bps)", "product_category", "Apparel", 0.34, -0.0139, 0.89, 0.88, "rate_effect", 2),
        ("drv_mar_3", "snp_margin_cur", "kpi_margin", "Tier-1 Air Freight Logistics Surcharge (+2.2%)", "fulfillment", "Logistics", 0.24, -0.0098, 0.85, 0.85, "cost_variance", 3),

        # Conversion Drivers (Decline from 4.4% to 3.6%)
        ("drv_cnv_1", "snp_conv_cur", "kpi_conv", "Mobile Checkout Multi-Step Drop-Off", "device", "Mobile", 0.58, -0.0046, 0.95, 0.92, "step_funnel_attribution", 1),
        ("drv_cnv_2", "snp_conv_cur", "kpi_conv", "Paid Search Mobile Ad Landing Bounce", "channel", "Paid Search", 0.28, -0.0022, 0.87, 0.86, "channel_device_interaction", 2),
        ("drv_cnv_3", "snp_conv_cur", "kpi_conv", "Desktop Checkout Stability", "device", "Desktop", -0.10, 0.0008, 0.80, 0.84, "baseline_stability", 3)
    ]
    cursor.executemany(
        """INSERT INTO drivers (id, kpi_snapshot_id, kpi_id, name, dimension, dimension_value,
           contribution, absolute_impact, statistical_strength, confidence, method, rank)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        drivers_data
    )

    print("[*] Seeding Governed Action Recommendations & Constraints...")
    recommendations_data = [
        (
            "rec_rev_checkout", "kpi_rev", "drv_rev_1",
            "Roll back mobile checkout v2.4.1 release or hotfix 3rd-party payment SDK error handling",
            "checkout_experience", "Product Engineering", "+6.5% to +9.2% Mobile Conversion (~1.2 Cr Recovered Revenue)",
            0.89,
            json.dumps({
                "deployment_window": "Off-peak hours (after 22:00 IST)",
                "approval_required": "Engineering Lead + Head of Product",
                "risk_tier": "Low (Known regression point)",
                "budget_cost": "0 (Internal dev hotfix)"
            }),
            json.dumps(["mobile_conversion_rate", "checkout_step_3_abandonment", "hourly_net_revenue", "payment_gateway_error_rate"]),
            "48 hours", "pending"
        ),
        (
            "rec_rev_mkt", "kpi_rev", "drv_rev_2",
            "Reallocate 4.5L Paid Search budget from high-bounce generic keywords to high-intent branded search & retargeting",
            "marketing_mix", "Growth Marketing", "+28L Weekly Net Revenue, ROAS recovery to 3.8x",
            0.86,
            json.dumps({
                "budget_cap": "10.0 Lakhs maximum reallocation",
                "approval_required": "Marketing Director",
                "campaign_flight_period": "7 days",
                "negative_keyword_updates": "Enabled"
            }),
            json.dumps(["paid_search_cpc", "paid_search_conversion_rate", "blended_roas", "mobile_paid_traffic"]),
            "7 days", "pending"
        ),
        (
            "rec_mar_discount", "kpi_margin", "drv_mar_2",
            "Rebalance Apparel promotional discount ceiling from 18% max voucher down to 12% dynamic threshold",
            "pricing_policy", "Commercial Merchandising", "+140 bps Gross Margin expansion (+1.1 Cr annualized)",
            0.88,
            json.dumps({
                "clearance_exception": "Non-moving seasonal inventory >90 days exempt",
                "approval_required": "VP Merchandising",
                "minimum_margin_floor": "30% enforced at SKU level"
            }),
            json.dumps(["apparel_gross_margin", "order_volume_elasticity", "average_discount_rate", "inventory_turnover"]),
            "14 days", "pending"
        ),
        (
            "rec_mar_freight", "kpi_margin", "drv_mar_3",
            "Trigger Tier-1 express air freight volume rebate renegotiation and divert non-urgent North shipments to surface rail logistics",
            "logistics_vendor_contract", "Supply Chain Operations", "+85 bps Gross Margin improvement (~65L monthly cost reduction)",
            0.85,
            json.dumps({
                "sla_sla_constraint": "Delivery SLA must remain <= 3 business days for Metro tiers",
                "approval_required": "Head of Supply Chain",
                "carrier_contract_lock": "Eligible for quarterly dynamic volume renegotiation"
            }),
            json.dumps(["fulfillment_cost_per_order", "surface_vs_air_ratio", "metro_delivery_sla_compliance"]),
            "30 days", "pending"
        ),
        (
            "rec_sparse_abstain", "kpi_ai_adopt", None,
            "Refrain from causal intervention - maintain observation mode and collect minimum 14 daily cohort snapshots",
            "governance_guardrail", "Data & BI Analytics", "Prevents premature optimization based on statistically insignificant variance",
            0.95,
            json.dumps({
                "policy_rule": "Minimum 14-day baseline required before budget allocation",
                "data_quality_requirement": "Cohort sample size n >= 5,000 active users"
            }),
            json.dumps(["daily_active_ai_users", "feature_retention_d7", "telemetry_freshness_lag"]),
            "14 days", "pending"
        )
    ]
    cursor.executemany(
        """INSERT INTO recommendations (id, kpi_id, driver_id, action, business_lever, owner,
           expected_impact, confidence, constraints, monitoring_plan, time_horizon, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        recommendations_data
    )

    print("[*] Seeding Recommendation Outcomes & Historical Feedback...")
    historical_outcomes = [
        ("out_1", "rec_rev_checkout", "+7.0% Mobile Conv", 7.8, 1, "48 hours"),
        ("out_2", "rec_rev_mkt", "+25L Revenue", 26.5, 1, "7 days"),
        ("out_3", "rec_mar_discount", "+120 bps Margin", 135.0, 1, "14 days"),
        ("out_4", "rec_mar_freight", "+75 bps Margin", 68.0, 1, "30 days"),
        ("out_5", "rec_rev_checkout", "+5.5% Mobile Conv", 6.2, 1, "48 hours")
    ]
    cursor.executemany(
        """INSERT INTO recommendation_outcomes (id, recommendation_id, expected_impact, actual_impact, success, measurement_window)
           VALUES (?, ?, ?, ?, ?, ?)""",
        historical_outcomes
    )

    feedback_records = [
        ("fb_1", "rec_rev_checkout", "usr_ceo", 1, 1, "Spot-on diagnosis. Rolling back hotfix recovered checkout immediately.", 8.2),
        ("fb_2", "rec_rev_mkt", "usr_mkt", 1, 1, "Reallocated budget to brand terms and ROAS jumped from 2.8x to 3.7x.", 24.5),
        ("fb_3", "rec_mar_discount", "usr_ana", 1, 1, "Apparel margin recovered 135 bps with zero impact on order volume.", 1.35)
    ]
    cursor.executemany(
        """INSERT INTO feedback (id, recommendation_id, user_id, rating, accepted, comment, actual_impact)
           VALUES (?, ?, ?, ?, ?, ?, ?)""",
        feedback_records
    )

    print("[*] Seeding Audit & LLM Observability Logs...")
    audit_records = [
        ("aud_1", "usr_ceo", "VIEW_EXECUTIVE_SUMMARY", "kpi_rev", "2026-08-23 16:20:00", json.dumps({"role": "CEO", "ip": "10.0.4.12"})),
        ("aud_2", "usr_mkt", "QUERY_DRIVER_WATERFALL", "kpi_rev", "2026-08-23 16:22:00", json.dumps({"role": "Marketing Manager", "filter": "Paid Search"})),
        ("aud_3", "usr_ana", "EXECUTE_RECONCILIATION", "src_fin_erp", "2026-08-23 16:25:00", json.dumps({"discrepancy_lakhs": 30.0, "status": "flagged"}))
    ]
    cursor.executemany(
        """INSERT INTO audit_logs (id, user_id, action, resource, timestamp, metadata)
           VALUES (?, ?, ?, ?, ?, ?)""",
        audit_records
    )

    llm_logs = [
        ("llm_1", "req_copilot_101", "gemini-2.5-flash", "executive_narrative_synthesis", 640, 185, 412.5, 0.00042),
        ("llm_2", "req_copilot_102", "gemini-2.5-flash", "marketing_persona_deepdive", 720, 210, 445.0, 0.00048),
        ("llm_3", "req_tool_001", "gemini-2.5-flash", "tool_orchestration_routing", 380, 65, 230.2, 0.00018)
    ]
    cursor.executemany(
        """INSERT INTO llm_logs (id, request_id, model, purpose, input_tokens, output_tokens, latency_ms, estimated_cost)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
        llm_logs
    )

    conn.commit()
    conn.close()
    print("[OK] Database seeding successfully completed with 180 days of granular data and all 5 test scenarios!")

if __name__ == "__main__":
    seed_all()
