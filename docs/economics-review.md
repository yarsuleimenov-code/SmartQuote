# CEO / Economics Review

Status: CURRENT domain context. Owner: CEO / Finance / Product.

## Purpose

Economics Review is the internal period-level decision screen for comparing order, route, broker, component, and warning economics. It helps CEO/Finance identify risks and drill into an order without changing customer pricing.

## Current Implementation

- Route: `economics.html`.
- Runtime: `js/economicsReview.js`.
- Tabs: Overview, Orders, Routes, Brokers, Component Audit, Warnings.
- Compact Period Economics Snapshot, source/period controls, decision KPIs, risks, Orders actions, CEO Preview, and collapsed methodology notes.
- Orders expose `Order Economics` as the primary frozen single-order destination and retain `Cost Breakdown` as a secondary detailed view.
- Read-only prototype data supports populated, empty, unavailable, source, and period states.

## Approved Decisions

- Economics Review is CEO-oriented; it is not a Broker Calculator form.
- Decision KPIs and risks precede detailed tables.
- Statuses use strict text/dot treatment rather than large pills.
- Secondary methodology and detail remain collapsible.
- Order Economics is the canonical frozen single-order financial review; Cost Breakdown v4 remains the detailed operational/financial presentation.

## Contracts and Invariants

- Do not change Financial Output Contract, pricing, Route Economics, or Period Economics Snapshot contracts from this UI.
- Source and period switching remain read-only presentation controls.
- CEO Preview remains shadow/read-only.
- Risk deduplication must not reintroduce repeated Below Floor warnings.
- Do not restore the removed CEO Decision Summary, Scenario change listener, or large action blocks.
- Orders business logic remains unchanged; navigation passes the selected snapshot/order identifier to Order Economics.

## Known Limitations

- Current data is prototype/demo data rather than a shared analytics backend.
- Route Economics values remain shadow comparisons.
- Missing data must remain unavailable and must not be converted to zero.
- The screen does not replace Cost Breakdown or approve pricing decisions.

## Open Backlog

- Approve production data sources and period-close semantics.
- Define final CEO decision workflow and ownership.
- Define export/reporting requirements only after source governance.
- Repeat browser QA when tables, controls, status semantics, or responsive layout change.

## Relevant Files

```text
economics.html
js/economicsReview.js
tools/smoke_test_economics_review.js
breakdown.html
js/costBreakdownV4.js
```

Add [Cost Breakdown v4](./cost-breakdown-v4.md) only for drill-down UI changes. Add Financial Output Contract v3 only when field meaning or contract invariants are in scope.

## Required Tests

- Economics Review smoke;
- Cost Breakdown regression;
- Orders actions regression;
- JS syntax and duplicate DOM IDs;
- HTTP routes/assets;
- responsive overflow and console checks;
- full smoke suite for release changes.
