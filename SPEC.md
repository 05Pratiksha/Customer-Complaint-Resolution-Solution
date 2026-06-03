# Product Specification: Customer Complaint Analytics Dashboard

## 1. Problem Statement

Ravi Foods Pvt. Ltd. distributes a wide assortment of snacks, biscuits, and confections across southern India (Hyderabad, Vijayawada, Bangalore, Visakhapatnam, Chennai). With hundreds of distributors, tracking customer feedback manually leads to:
1. **Routing Bottlenecks**: Quality issues (e.g. stale batch) route to Sales; billing errors route to Logistics.
2. **Delayed Response**: Critically urgent issues (e.g. broken seal, expired batch) sit in emails for 48+ hours.
3. **Lack of Trends**: Hard to notice line/production failures (e.g. repeat packaging leakages) until significant market damage occurs.

This solution automates classification, detects severity, and auto-routes issues instantly to the correct department.

---

## 2. System Workflow

```mermaid
graph TD
    A[Customer/Distributor Complaint] --> B[Input Form / WhatsApp API / Email / Field Visit]
    B --> C[AI Classification Engine]
    C --> D{Keyword Match & Sentiment Analyzed}
    
    D -->|Quality Key| E[Quality Team]
    D -->|Delivery Key| F[Logistics]
    D -->|Packaging Key| G[Production]
    D -->|Billing Key| H[Finance]
    D -->|Product/Service Key| I[Sales Team]
    
    C --> J{Severity Assessment}
    J -->|High Severity or Urgency Match| K[Auto-Escalate & Top Priority Flag]
    J -->|Medium/Low Severity| L[Standard Process Queue]
    
    K --> M[Instant UI Warning & Auto-Update KPIs]
    L --> M
    M --> N[Real-Time Analytics Dashboard Updates]
```

### Flow Description
1. **Capture**: A complaint is submitted via the portal.
2. **Analyze**: The JavaScript parser processes description text using keyword density, sentiment heuristics, and pattern matching.
3. **Route**: The ticket is routed to one of 5 departments based on category tags.
4. **Escalate**: If "HIGH" severity (due to terms like "expired", "urgent", etc., or density of matches), a browser/system alert is triggered.
5. **Visualize**: Dashboards redraw in real-time (using Chart.js) and update the table/KPI blocks.

---

## 3. Technology Stack

- **Frontend Core**: HTML5 (Semantic Structure) & ES6+ JavaScript.
- **Styling System**: Vanilla CSS3 with custom CSS Variables (Outfits font, flexbox layout, custom animations, card shadows).
- **Charting Library**: Chart.js v4+ (Line chart, Doughnut chart, and horizontal Bar chart).
- **Execution Environment**: Web browser client-side execution (no database backend required for static demonstration).

---

## 4. ROI Impact Analysis

| Metrics Dimension | Before AI Dashboard | After AI Dashboard | Projected Impact |
| :--- | :--- | :--- | :--- |
| **Avg. Triage Time** | 24 - 48 Hours | < 2 Seconds | **99.9% Reduction** |
| **Response SLA (High Severity)** | 12 Hours | < 15 Minutes | Faster containment of contamination/expired batches |
| **Incorrect Department Routing** | 24% | < 5% | Streamlined operational workflows |
| **CSAT Score** | 3.2 / 5.0 | 4.2 / 5.0 | Enhanced distributor loyalty & repeat business |
| **Batch Leak Containment** | Slow detection | Instant Alerts | Prevents wider recall costs by flagging early |
