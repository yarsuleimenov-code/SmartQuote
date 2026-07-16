# Order Economics

Status: CURRENT UI contract. Owner: CEO / Finance / Product.

## Purpose

`order-economics.html` is the read-only single-order financial review for a frozen estimate. It explains the approved quoted result, shows available actual data, and exposes frozen calculation evidence without recalculation.

## Current State

- KPI Summary: Customer Price, Operational Cost, Gross Profit, Gross Margin, Actual Data Status, and Reconciliation Status.
- Tabs: Overview, Quoted vs Actual, Calculation Trace, and Audit.
- Production values come from the frozen Financial Output Contract.
- SHADOW / CEO Preview values are displayed separately and never replace Production.
- Actual values come only from the Actual Financial Contract. Missing actual values remain unavailable and are never filled with quoted values.
- Calculation Trace reuses `js/formulaTraceView.js` and reads the frozen Formula Trace Contract.
- Calculation Trace opens all stages by default; users can still collapse or expand the complete trace.
- Audit contains existing snapshot, contract, version, timestamp, and reconciliation metadata.

## Boundaries

The screen adds no Transaction Ledger, payments, refunds, payroll, payouts, collected/outstanding balances, formulas, contracts, storage, or data source. It does not change pricing, frozen estimates, calculation contracts, or the accepted `$1,470.00` pricing baseline.

Cost Breakdown links to this screen through its compact calculation audit. Economics Review routes the selected order here and retains Cost Breakdown as a secondary action.

## Required Tests

- `tools/smoke_test_order_economics.js`;
- Cost Breakdown, Economics Review, navigation, workflow, pricing baseline, and full regression smoke suite;
- browser QA on desktop and mobile using a Cloudflare Preview deployment.
