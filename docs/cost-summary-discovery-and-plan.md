# Broker Calculator / My Bonus

Status: CURRENT prototype context. Owner: Broker Product.

The historical planned `Cost Summary` direction is SUPERSEDED. The navigation position is now the active `Broker Calculator -> My Bonus` prototype route.

## Purpose

My Bonus gives one demonstration broker a transparent monthly view of synthetic confirmed, pending, projected, and excluded bonus contributions. It is a product wireframe for validating the broker experience, not compensation policy or payroll output.

## Current Implementation

- Route: `my-bonus.html`.
- Runtime: `js/myBonus.js`.
- Synthetic dataset: `js/myBonusData.js`.
- Fixed broker: `Arthur Morgan - Demo Broker`.
- Period selector with deterministic populated, empty, and unavailable states.
- Compact KPIs, monthly fee-base progress, dense order table, reasons, and collapsed methodology.
- Active Prototype item under Broker Calculator for both public and admin navigation models.

## Approved Decisions

- My Bonus replaces the former planned Cost Summary item; it is not a redirect to Quote Draft, Cost Breakdown, or Economics Review.
- It answers the broker-owned question: what demonstration bonus is confirmed, pending, projected, or excluded for a selected month?
- Data and formulas remain isolated from pricing and financial contracts.
- Every amount and monthly target is synthetic and must remain visibly non-payroll.

## Contracts and Invariants

- No Quote/Estimate storage reads or writes.
- No pricing or Financial Output Contract changes.
- No Google Sheets, Apps Script, payroll, CRM, or external API calls.
- No real broker, customer, order, or compensation data.
- `Estimated Bonus = Broker Fee Base x Broker Fee Rate (4%)` mirrors the implemented pricing-contract formula semantics for the mock rows. My Bonus remains isolated from the pricing runtime and does not establish payroll policy.
- Missing inputs render unavailable; they are not inferred as zero or a payout commitment.

## Known Limitations

- One fixed synthetic broker; no authenticated broker identity.
- Mock eligibility, monthly targets, exclusions, and period status. The wireframe uses the current 4% broker fee rate and broker-fee-base semantics, but remains isolated from the pricing runtime.
- No approval, dispute, adjustment, payout, or period-freeze workflow.
- No authoritative data source or final authorization model.

## Open Backlog

Product approval is required for eligibility, payout treatment, period closing, collections dependency, adjustments, payout confirmation, broker identity, authorization, disputes, and the authoritative order/payroll source.

## Relevant Files

```text
my-bonus.html
js/myBonus.js
js/myBonusData.js
js/navigationConfig.js
tools/smoke_test_my_bonus.js
tools/smoke_test_operational_tower_navigation.js
```

Read [Navigation Foundation](./operational-tower-navigation-foundation.md) only when changing sidebar metadata or access visibility. Read pricing or financial contracts only if a future approved task explicitly connects My Bonus to those domains.

## Required Tests

- My Bonus smoke test;
- navigation smoke test;
- JS syntax;
- duplicate DOM IDs;
- HTTP route/assets;
- responsive page overflow and local table scroll;
- full smoke suite for release changes.
