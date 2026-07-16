# Cost Breakdown v4 CEO UI

Status: CURRENT UI contract. Owner: CEO / Finance / Product.

## Scope and Version Boundary

Cost Breakdown v4 is the current management UI for reviewing the existing Financial Output Contract v3. The `v4` label applies only to page structure, hierarchy, tabs, compact presentation, and CEO decision workflow.

The following remain unchanged: Financial Output Contract v3, Actual Financial Contract, pricing and Route Economics calculations, Stage Economics, Component Margin Treatment, Actual vs Quoted logic, source selection, snapshots, data models, and existing DOM contract IDs.

## Decision Flow

```text
Executive Summary
-> Risks / Exceptions
-> Detailed financial drill-down
```

The header exposes the estimate, customer, route, and active Production/Shadow mode. `View in Economics Review` is primary, `Back to Quote` secondary, and `Generate Estimate` tertiary.

## Information Architecture

- **Overview** — Executive Summary, decision strip, Financial Health, Risks / Exceptions, Price Storyline.
- **Cost Structure** — Operational Cost, additional/order components, profitability, Stage Economics, Component Margin Treatment.
- **Route Economics** — Production/shadow comparisons, CEO Preview, manager fee, utilization, direction balancing.
- **Actual vs Quoted** — existing Actual Financial Review, including unavailable/partial/complete and invalid audit states.
- **Audit** — compact formula version, timestamp, reconciliation status, link to Order Economics, broker fee, financial tables, validation, labor, metadata, and raw Financial Output Contract v3 payload.

The full Formula Trace is owned by Order Economics and reuses the existing renderer there. Cost Breakdown does not duplicate the Formula Trace tab. Other financial sections remain unchanged. Overview is the default tab. Print mode exposes every retained tab and opens disclosure details.

## Executive Summary and Risks

The Executive Summary shows Final Price, Operational Cost, Net Revenue, Gross Profit, Gross Margin, Financial Floor Status, and Route Economics Delta. A second strip shows Decision Status, items requiring review, and Actual data status. The summary and tab strip remain in normal document flow; only the shared system header is sticky.

Risks / Exceptions consolidates provisional stage allocation, Component Margin Treatment review, shadow-only Route Economics, below-floor/invalid conditions, and unavailable Actual data. Semantic colors are green for healthy/approved, amber for review/provisional/shadow, red for invalid/below-floor/critical, and gray for unavailable/informational.

Component Margin Treatment defaults to rows marked `Needs Review`; `Show all` reveals the complete unchanged contract table.

## Compact Presentation

- section gap: `12px`;
- section padding: `12–16px`;
- KPI height: `72–88px`;
- table row target: `40–44px`;
- radius: `7–8px`;
- one white surface level;
- technical explanations remain in Audit or collapsed details.

## Minimum Context

For UI work read this document, `breakdown.html`, `js/costBreakdownV4.js`, and the affected renderer portion of `js/breakdown.js`. Read Financial Output Contract v3 only when validating field meaning. Do not use historical Cost Breakdown v3 documentation as current UI guidance.
