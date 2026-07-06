# Sales Workflow QA Pack

## Goal

Validate the broker sales workflow end to end without changing pricing formulas:

```text
Quick Quote -> Full Quote -> Draft -> Estimate -> Cost Breakdown -> Estimate Document
```

The QA goal is not to re-approve every formula. The goal is to find broker-flow friction, missing data capture, confusing warnings, and places where the user could send an incomplete or misleading estimate.

## Scope

Included:

- broker input speed;
- Quick Quote item catalog usage;
- Quick Quote to Full Quote transfer;
- Full Quote defaults after transfer;
- draft save/load;
- estimate snapshot generation;
- My Drafts and My Estimates navigation;
- Cost Breakdown review;
- customer-facing Estimate Document preview;
- warnings and readiness presentation;
- backup/export awareness.

Excluded:

- new pricing formulas;
- Formula Sprint;
- ZIP coefficient pricing activation;
- Save Variables;
- backend migration;
- admin editing of employee quotes;
- security/config hardening.

## Acceptance Standard

A scenario passes when:

- broker can complete the flow without re-entering already known data;
- final estimate can be generated from a complete quote;
- warnings are understandable and do not block unless governance explicitly says so;
- Cost Breakdown explains internal price composition;
- Estimate Document is customer-safe and does not expose internal costs;
- draft/estimate can be found again after save;
- no blank or name-only item creates price.

## Test Data Assumptions

Use current MVP defaults unless the scenario says otherwise:

- Quick Quote default crew: 2 people.
- Protection Plan default after transfer: RV.
- Direct Pickup / Direct Delivery: off by default.
- Elevator available: on by default for transferred quotes.
- Quote Draft pricing remains AS-IS baseline.
- Estimate snapshots must remain frozen.

## Priority Matrix

| Priority | Meaning | Action |
|---|---|---|
| P0 | Broker cannot generate or recover a valid estimate | Fix before demo / business testing continues |
| P1 | Broker can complete flow, but risk of wrong or confusing estimate is material | Fix in next broker-flow slice |
| P2 | Workflow is usable, but slower or unclear | Batch into UX polish |
| P3 | Nice-to-have or future workflow | Backlog only |

## QA Scenarios

| ID | Scenario | Steps | Expected Result | Priority | Risk Checked |
|---|---|---|---|---|---|
| SWF-01 | Fast Quick Quote from catalog | Open Quick Quote, select 2-3 catalog items, enter route, review price | Quote calculates with catalog volume/weight/flags; no repeated dimensions entry | P0 | Broker speed, catalog defaults |
| SWF-02 | Quick Quote to Full Quote transfer | Convert Quick Quote to Full Quote | Route, customer fields, items, dimensions, weights, packaging, warnings, and RV protection transfer correctly | P0 | Data loss during conversion |
| SWF-03 | Blank and name-only item guard | Add empty item, then item with name only | Final price stays `$0` until billable dimensions/weight exist | P0 | False price generation |
| SWF-04 | Full Quote draft save/load | Build Full Quote, Save Draft, reopen from My Drafts | Draft is listed by Lead Name and opens with same route/items/options | P0 | Storage reliability |
| SWF-05 | Estimate generation and snapshot freeze | Generate Estimate, open My Estimates, preview document | Estimate appears in My Estimates and Estimate Document uses frozen snapshot | P0 | Snapshot integrity |
| SWF-06 | Cost Breakdown review from draft | From draft, open Cost Breakdown | Price Storyline, Price Composition, Route Stage Details, Operational Analysis, and Formula Trace render for the selected draft | P1 | Internal explainability |
| SWF-07 | Cost Breakdown review from estimate | From My Estimates, open Breakdown | Breakdown loads selected estimate snapshot, not an unrelated current draft | P1 | Wrong record review |
| SWF-08 | Customer-facing document safety | Open Estimate Document | No margin, operational cost, fuel internals, vehicle internal costs, management/dispatch, Formula Trace, or Developer Payload are visible | P0 | Customer-safe output |
| SWF-09 | Special labor adjustment | Add Extra Labor People and Hours | Broker sees extra labor cost; rate is hidden; total changes as expected | P1 | Manual adjustment replacement |
| SWF-10 | Direct service capture | Toggle Direct Pickup / Direct Delivery and dates | Flags and dates save/load; no automatic price change | P1 | Manual Direct capture |
| SWF-11 | High floor / no elevator warning | Set floor above 3 and elevator unavailable | Warning/readiness communicates review need; pricing formula does not change | P1 | Future floor fee preparation |
| SWF-12 | Fragile / non-stackable / custom crate warning | Add fragile, N-stack, Custom Crate items | Warnings are clear; Custom Crate is captured through Packaging, not separate checkbox | P1 | Special requirements |
| SWF-13 | FVP / declared value | Select FVP and enter declared value | Estimate total reflects current active FVP test-mode behavior; Estimate Document shows protection selection safely | P1 | Protection plan clarity |
| SWF-14 | ZIP coverage warning | Use ZIP marked Excluded or Review | Quote shows non-blocking warning; estimate generation is not blocked; no ZIP coefficient pricing is applied | P1 | Coverage warnings |
| SWF-15 | Large item count | Add 8-12 items | Add Item remains accessible, item list remains readable, Cost Breakdown still renders | P2 | Usability under long quote |
| SWF-16 | Long customer / lead names | Use long Lead Name and Customer Name | Lists, header, Estimate Document, and Cost Breakdown do not overlap or hide key data | P2 | Layout robustness |
| SWF-17 | Backup awareness | Open My Drafts / My Estimates Storage block | Broker/admin can see backup/export-import controls and local storage warning | P2 | Data loss mitigation |
| SWF-18 | Mobile/tablet navigation | Open core pages at laptop/tablet/mobile widths | Sidebar drawer works; no critical horizontal scroll on broker/admin pages | P1 | Responsive workflow |

## Test Run Template

| Run Date | Tester | Browser | Environment | Result |
|---|---|---|---|---|
|  |  |  | Cloudflare / Local | Pass / Fail / Partial |

| Scenario ID | Result | Issue Found | Screenshot / Notes | Owner | Next Action |
|---|---|---|---|---|---|
| SWF-01 |  |  |  |  |  |
| SWF-02 |  |  |  |  |  |
| SWF-03 |  |  |  |  |  |
| SWF-04 |  |  |  |  |  |
| SWF-05 |  |  |  |  |  |
| SWF-06 |  |  |  |  |  |
| SWF-07 |  |  |  |  |  |
| SWF-08 |  |  |  |  |  |
| SWF-09 |  |  |  |  |  |
| SWF-10 |  |  |  |  |  |
| SWF-11 |  |  |  |  |  |
| SWF-12 |  |  |  |  |  |
| SWF-13 |  |  |  |  |  |
| SWF-14 |  |  |  |  |  |
| SWF-15 |  |  |  |  |  |
| SWF-16 |  |  |  |  |  |
| SWF-17 |  |  |  |  |  |
| SWF-18 |  |  |  |  |  |

## Recommended First Test Batch

Run first:

1. `SWF-01` Quick Quote from catalog.
2. `SWF-02` Quick Quote to Full Quote transfer.
3. `SWF-04` Draft save/load.
4. `SWF-05` Estimate generation and snapshot freeze.
5. `SWF-08` Customer-facing document safety.
6. `SWF-18` Responsive navigation.

Reason: these six scenarios validate the highest-value broker journey and the biggest risk areas without touching pricing formulas.

## Issue Classification

Use this format for feedback:

```text
Scenario:
Page:
Expected:
Actual:
Business impact:
Priority:
Screenshot / steps:
```

## Exit Criteria

The Sales Workflow QA Pack is accepted when:

- all P0 scenarios pass;
- P1 failures are either fixed or explicitly accepted as known limitations;
- every issue has a priority and owner;
- no accepted fix requires changing `js/calculator.js` unless separately approved;
- Estimate Document remains CFO/CEO accepted and unchanged unless a new approval is given.

## Follow-Up Implementation Rule

After QA, implement fixes in this order:

1. P0 broker-flow blockers.
2. P1 confusing or risky estimate-generation issues.
3. P1 responsive/navigation issues.
4. P2 speed and polish improvements.
5. Formula Sprint only after the workflow QA output is stable and a Formula ID block is separately approved.
