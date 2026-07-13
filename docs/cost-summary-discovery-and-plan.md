# Cost Summary repurposed as Broker My Bonus

Checkpoint: `4af488724bb35ede11145ff8a7e91142f831473a`

Status: approved product direction; wireframe scope

## Executive recommendation

Keep the Broker Calculator navigation position previously reserved for `Cost Summary`, but repurpose it as **My Bonus**: a personal monthly bonus forecast for one signed-in broker.

The first version is a wireframe with deterministic synthetic data for `Alex Morgan — Demo Broker`. It is not connected to Quote/Estimate storage, pricing, payroll, Google Sheets, or Apps Script. Values and tier rules demonstrate the intended interaction only and are not company compensation policy or a payroll commitment.

## Repository evidence

### Confirmed by repository

- The navigation registry reserves the sixth Broker Calculator position as a planned `Cost Summary` item with no route. See [navigation registry](../js/navigationConfig.js) and [Navigation Foundation](./operational-tower-navigation-foundation.md).
- Quote Draft already provides the broker's live price summary. See [Quote Draft](../index.html).
- Internal order economics belong to Cost Breakdown v4, while period/portfolio economics belong to Economics Review. See [Cost Breakdown v4](./cost-breakdown-v4.md) and [Economics Review](../economics.html).
- The navigation access model does not enforce field-level financial RBAC. My Bonus must therefore avoid real compensation and sensitive financial sources.

### Product decision

`Cost Summary` is repurposed as `Broker Calculator → My Bonus` rather than deleted or redirected. This gives the navigation position a distinct broker-owned job without duplicating Quote Draft, Estimate Document, Cost Breakdown, or Economics Review.

### Not found / requires future product decision

- Approved bonus eligibility rules, rate tiers, period closing rules, adjustments, and payout approval workflow.
- Authoritative source for closed orders, payment status, broker assignment, and payroll confirmation.
- Production identity/authorization contract for showing only the current broker's compensation.
- Ownership of disputes, manual adjustments, and final payout confirmation.

## Original intended purpose

The historical `Cost Summary` placeholder was likely intended as a restricted broker projection of internal order economics. No approved field set or standalone route was found. That direction is superseded by the explicit My Bonus product decision.

My Bonus answers a different business question: **“What bonus have I earned or may earn this month, which closed orders contribute, and what remains to reach the next demonstration tier?”**

## Overlap with existing screens

| Screen | Primary job | My Bonus boundary |
| --- | --- | --- |
| Quote Draft summary | Price and prepare the current quote | No compensation forecast |
| Estimate Document | Present a frozen customer offer | No internal broker compensation |
| Cost Breakdown v4 | Audit one order for CEO/Finance/Product | No personal payout dashboard |
| Economics Review | Compare portfolio economics by period/order/route/broker | No broker-specific estimated payout workflow |

My Bonus is therefore not a pricing breakdown. It is a personal performance and estimated compensation wireframe.

## Options considered

### Option A — delete Cost Summary

- Low complexity and no duplication.
- Rejected by product decision because the navigation position now has a distinct broker motivation and transparency use case.

### Option B — redirect to Cost Breakdown or Quote Draft

- Reuses existing routes.
- Rejected because Cost Breakdown is an internal audit surface and Quote Draft already has its own summary; neither explains monthly broker bonus.

### Option C — implement My Bonus as a separate broker wireframe

- Gives a clear personal monthly view and order-level explanation.
- Keeps synthetic compensation logic isolated from production pricing and payroll.
- Requires future product decisions before any production data integration.
- **Recommended and approved for the current wireframe.**

## Recommended TO-BE

`Broker Calculator → My Bonus` opens a working page for `Alex Morgan — Demo Broker`. The user selects a fixed demo month and sees calculation status, compact KPIs, tier progress, a transparent order contribution table, exclusion/review reasons, and a collapsible calculation explanation.

The page must always label the output as prototype/mock compensation data and distinguish:

- **Confirmed Bonus** — confirmed rows in the synthetic dataset;
- **Pending Bonus** — pending-review rows, not a commitment;
- **Projected Month-End Bonus** — demonstration forecast, not payroll;
- **Excluded** — rows contributing zero with a visible reason.

## Implementation plan

### User story

As a broker, I want to review my estimated monthly bonus and the closed orders behind it, so I can understand confirmed, pending, and excluded contributions without interpreting internal pricing audits.

### Scope

In scope:

- active `My Bonus` route inside Broker Calculator;
- fixed synthetic broker and monthly datasets separated from render logic;
- period selector with deterministic switching;
- compact monthly KPIs, progress/tier block, order table, explanation, and empty/unavailable states;
- responsive layout and local table scrolling;
- targeted tests for navigation, data totals, periods, statuses, and empty state.

Out of scope:

- real bonus policy or payroll commitment;
- pricing/financial contract changes;
- Quote/Estimate lifecycle or localStorage integration;
- Google Sheets, Apps Script, or external APIs;
- Cost Breakdown, Economics Review, or Estimate Document changes;
- public/admin access model changes.

### Data and sources

Use a page-local deterministic dataset module. Every record uses fictional IDs, customers, routes, and dates. Calculation example: `Estimated Bonus = Bonus Basis × Assigned Rate`. The formula and tiers are explicitly demonstration-only.

Future production source remains **not determined** and requires approved identity, order eligibility, compensation, and payroll contracts.

### Required screen blocks

1. Compact header with title, subtitle, demo broker, selected period, calculation status, and period selector.
2. Monthly summary: Closed Orders, Eligible Orders, Eligible Revenue, Confirmed Bonus, Pending Bonus, Projected Month-End Bonus.
3. Progress block: current result, monthly demonstration target, completion percentage, current/projected tier, and remaining eligible revenue.
4. Dense order table: Order ID, Closed Date, Customer, Route, Final Price, Bonus Basis, Rate, Estimated Bonus, Status, and reason where relevant.
5. Collapsible `How the estimate is calculated` disclosure with mock/payroll disclaimer.

### States

- no closed orders;
- all orders pending review;
- some orders excluded with reasons;
- calculation unavailable;
- previous month selected;
- tier inputs unavailable.

### Navigation and responsive behavior

- Replace the planned registry item with an active page target; keep the same Broker Calculator order and current public/admin visibility.
- Use pathname-based active state already provided by shared navigation.
- Preserve the compact UI foundation: one white surface level, 12px section gaps, 12–16px padding, 36px controls, 7–8px radii, dense table.
- At 1440/1280 use the full table workspace; at 1024/600 stack summary/progress and keep horizontal scrolling local to the table.

### Tests and delivery stages

1. Amend this unpublished discovery commit with the approved direction.
2. Add the isolated dataset, page renderer, route, navigation entry, and targeted smoke test.
3. Verify JS syntax, duplicate IDs, route/assets, deterministic totals, period switching, statuses, empty/unavailable states, responsive overflow, navigation regression, full smoke suite, and `git diff --check`.
4. Browser QA at 1440, 1280, 1024, and 600 widths.
5. Commit implementation separately as `Add broker bonus wireframe`.

## Acceptance criteria

- `Cost Summary` is replaced by a working `My Bonus` item with correct active state and no Planned status.
- The page shows one obvious synthetic broker and a personal monthly estimated bonus view.
- Confirmed, pending, projected, and excluded amounts are distinguishable and traceable to fixed order rows.
- Period switching is deterministic and an empty month renders a useful empty state.
- Mock data and formulas are visibly labelled as demonstration-only and not payroll commitments.
- No real contacts, addresses, orders, calculations, storage, or integrations are used.
- Existing Broker Calculator pages and the public/admin navigation model do not regress.

## Open product decisions

1. What makes an order eligible, confirmed, pending, or excluded?
2. Are tiers based on eligible revenue, gross profit, order count, collections, or another approved measure?
3. Which system is authoritative for closed orders, payment status, broker ownership, and paid bonus?
4. Who approves adjustments and resolves broker disputes?
5. When does an estimate become final, and how are prior periods frozen?
6. What authentication and authorization guarantee that a broker sees only their own compensation?
