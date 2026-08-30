"""
Deterministic RAG & Business Knowledge Retrieval Layer for KAIROS
Retrieves governed operational playbooks, glossaries, policies, and ownership rules.
Supplies strict context to the AI layer to prevent hallucinated operational rules.
"""

from typing import List, Dict, Any, Optional

KNOWLEDGE_DOCS = [
    {
        "id": "doc_glossary_rev",
        "title": "KPI Glossary: Revenue (Net Order Value)",
        "category": "glossary",
        "content": "Revenue is defined as Net Completed Order Value: SUM(gross_amount - discount_amount - refund_amount). Orders in 'pending' or 'cancelled' status are excluded. Granularity is order-level, refreshed hourly from PostgreSQL Sales Master.",
        "tags": ["revenue", "definition", "formula", "finance"]
    },
    {
        "id": "doc_glossary_conv",
        "title": "KPI Glossary: Conversion Rate",
        "category": "glossary",
        "content": "Conversion Rate equals Total Completed Orders divided by Total Visitor Sessions. Tracked across Mobile, Desktop, and Tablet. Mobile baseline conversion is 4.2%; Desktop baseline is 5.5%.",
        "tags": ["conversion", "sessions", "traffic", "funnel"]
    },
    {
        "id": "doc_glossary_margin",
        "title": "KPI Glossary: Gross Margin",
        "category": "glossary",
        "content": "Gross Margin represents net profitability after deducting Cost of Goods Sold (COGS), promotional discounts, and fulfillment costs. Target threshold is 32.0%. Warning alert triggers on >4.0% contraction.",
        "tags": ["margin", "cogs", "discounts", "fulfillment", "pricing"]
    },
    {
        "id": "doc_playbook_checkout",
        "title": "Product Engineering Playbook: Checkout Regressions",
        "category": "playbook",
        "content": "When mobile conversion drops >10% following a production deployment: 1. Verify payment SDK gateway logs for timeout spikes. 2. If regression is confirmed, rollback release during off-peak window (after 22:00 IST) or deploy hotfix with Engineering Lead approval. 3. Monitor checkout step-3 abandonment for 48h.",
        "tags": ["checkout", "mobile", "regression", "rollback", "engineering"]
    },
    {
        "id": "doc_playbook_marketing",
        "title": "Growth Marketing Playbook: Paid Search Reallocation",
        "category": "playbook",
        "content": "If Paid Search ROAS degrades below 3.0x: 1. Pause generic unbranded keywords with bounce rate >60%. 2. Reallocate budget to high-intent branded search & retargeting. 3. Total monthly reallocation is capped at ₹10.0 Lakhs per budget ceiling policy.",
        "tags": ["marketing", "paid_search", "roas", "budget_cap", "cpc"]
    },
    {
        "id": "doc_policy_pricing",
        "title": "Commercial Policy: Discount Floors & Caps",
        "category": "policy",
        "content": "Promotional discounts across Apparel cannot exceed 12% without VP Merchandising sign-off. Electronics category minimum gross margin floor is 15%. Inventory aged >90 days is eligible for dynamic clearance exceptions.",
        "tags": ["pricing", "discounts", "merchandising", "margin", "apparel"]
    },
    {
        "id": "doc_ownership_matrix",
        "title": "Corporate Ownership & Decision Rights Matrix",
        "category": "governance",
        "content": "• Revenue & Margin Targets: VP Finance / CEO. • Conversion & User Experience: Head of Product. • Marketing Spend & ROAS: Marketing Director. • Regional Operations: Regional General Managers. • Freight & Logistics Contracts: VP Supply Chain.",
        "tags": ["ownership", "roles", "decision_rights", "governance"]
    }
]

def search_business_context(query: str, top_k: int = 4, category: Optional[str] = None) -> List[Dict[str, Any]]:
    """
    Performs keyword & tag matching retrieval over governed business knowledge base.
    """
    query_lower = query.lower()
    query_tokens = set(query_lower.replace("?", "").replace(",", "").split())

    scored_docs = []
    for doc in KNOWLEDGE_DOCS:
        if category and doc["category"] != category:
            continue

        score = 0.0
        doc_text = (doc["title"] + " " + doc["content"] + " " + " ".join(doc["tags"])).lower()

        for token in query_tokens:
            if token in doc_text:
                score += 1.0
            if any(token in tag for tag in doc["tags"]):
                score += 2.0

        if score > 0:
            scored_docs.append({
                "id": doc["id"],
                "title": doc["title"],
                "category": doc["category"],
                "content": doc["content"],
                "relevance_score": round(score / (len(query_tokens) * 2.0 + 1e-5), 2),
                "metadata": {"tags": doc["tags"]}
            })

    scored_docs.sort(key=lambda x: x["relevance_score"], reverse=True)
    return scored_docs[:top_k] if scored_docs else KNOWLEDGE_DOCS[:top_k]
