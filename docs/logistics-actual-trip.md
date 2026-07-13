# Logistics / Actual Trip Data

Status: BETA navigation / PROTOTYPE product maturity. Owner: Logistics / Operations.

## Purpose

Actual Trip Data is an internal Operational Tower screen for validating how one physical trip can consolidate orders, route legs, warehouse events, revenue, cost allocation, reconciliation, and operational issues. Its data and business concept remain a frozen prototype, while its presentation now follows the compact SmartQuote UI.

Route: `actual-trip.html`. The route is public in the temporary MVP access model and appears under Logistics with a Beta badge.

## Internal Sections

The screen remains one route with in-page sections:

1. Overview.
2. Route Timeline.
3. Orders in Trip.
4. Trip Legs.
5. Texas Warehouse Operations.
6. Revenue by Order.
7. Cost Allocation.
8. Reconciliation.
9. Issues and Exceptions.

These sections are not separate Operational Tower navigation items.

## Frozen Baseline

The prototype was selectively restored from:

```text
branch: logistics-operations-extraction
commit: a1741fada8629f39791892747bb392f2ebfd12fa
```

The integrated baseline files are `actual-trip.html` and `js/actualTrip.js`. The historical bootstrap pack `docs/logistics-project-bootstrap/**` was not transferred to `main`.

## Implemented

- Internal Beta route in the Logistics module.
- Shared Operational Tower sidebar and public access.
- Static presentation of trip metadata, route timeline, orders, legs, warehouse operations, revenue, allocation, reconciliation, and issues.
- Mock manifest and derived display calculations contained in `js/actualTrip.js`.
- Compact one-level surfaces, dense tables, linear section navigation, dot-and-text statuses, local table scrolling, and collapsed Reconciliation by default.

## Not Implemented

- Data entry or editing workflow.
- Persistence, API, database, or external integrations.
- Production dispatch, warehouse, accounting, payroll, or invoicing actions.
- Approved Trip lifecycle, status transitions, ownership, or role/permission matrix.
- Governed financial allocation and reconciliation rules.

## Mock Data Limits and Open Decisions

All displayed Trip data is hard-coded demonstration data. It must not be treated as an operational record, financial source of truth, or approved data model.

Header and row actions remain wireframe placeholders. They do not save, complete, view, or reconcile production records.

Before product development, approve: Trip creation trigger and lifecycle; Order-to-Trip assignment rules; leg and warehouse event ownership; exception handling; actual-cost capture; revenue/cost allocation; reconciliation authority; persistence model; and integration boundaries.

## Minimum Reading Pack

Read in this order:

1. This document.
2. `actual-trip.html` for structure and screen dependencies.
3. `js/actualTrip.js` for mock data and presentation logic.

Add `operational-tower-navigation-foundation.md`, `js/navigationConfig.js`, and `js/navigation.js` only when changing sidebar, access visibility, route metadata, or responsive navigation.

Do not load the navigation audit, historical handoffs, bootstrap references, pricing sprint pack, architecture, roadmap, or `current-state.md` unless the task explicitly needs decision history or cross-domain dependencies.
