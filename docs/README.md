# SmartQuote Documentation Index

Status: CURRENT. Owner: Product / Engineering.

## Read Order

Use the smallest context that can answer the task:

```text
AGENTS.md -> docs/README.md -> docs/current-state.md -> one domain context -> task files
```

[Current State](./current-state.md) is intentionally compact and belongs to the default context path. After it, select exactly one domain pack. Do not load all documentation, audits, handoffs, sprint packs, or architecture files by default.

## Current Context Map

| Area / document | When to read | Contains | Status |
| --- | --- | --- | --- |
| [Current State](./current-state.md) | Cross-domain status, boundaries, known defects | Implemented modules, immutable contracts, integrations, security boundary, backlog | CURRENT |
| [Architecture](./architecture.md) | Cross-cutting technical design | Browser-local architecture and target boundaries | REFERENCE |
| [Navigation Foundation](./operational-tower-navigation-foundation.md) | Sidebar, access visibility, routes, drawer | Registry, public/admin model, navigation statuses, QA | CURRENT |
| [SmartQuote Compact Desktop UI](./broker-compact-ui-foundation.md) | Visual and interaction work across existing screens | Shared compact styles, Quote Draft layout, domain patterns and desktop QA | CURRENT |
| [My Bonus](./cost-summary-discovery-and-plan.md) | Broker bonus prototype | Implemented wireframe boundary, synthetic rules, open decisions | CURRENT |
| [Broker Product Pipeline](./broker-product-pipeline.md) | Product priorities | Broker workflow roadmap and sequencing | REFERENCE |
| [Economics Review](./economics-review.md) | CEO period economics UI | Current read-only review scope, invariants, tests | CURRENT |
| [Order Economics](./order-economics.md) | Frozen single-order economics | Read-only KPI, Actual, Formula Trace, and audit contract | CURRENT |
| [Cost Breakdown v4](./cost-breakdown-v4.md) | Single-order financial review UI | CEO-oriented tabs over Financial Output Contract v3 | CURRENT |
| [Financial Output Contract v3](./calculator-pricing-sprint-2026-07-06/financial-output-contract-v3.md) | Financial field meaning or contract changes | Canonical quoted financial output | CURRENT |
| [Actual Financial Contract](./calculator-pricing-sprint-2026-07-06/actual-financial-contract-v1.md) | Actual vs Quoted data work | Actual overlay, statuses, reconciliation | CURRENT |
| [Logistics / Actual Trip](./logistics-actual-trip.md) | Actual Trip screen work | Prototype boundary, compact UI, mock sections, backlog | CURRENT |
| [Pricing Engine Flow](./pricing-engine-flow.md) | Pricing/calculator behavior | Runtime calculation flow and entry points | CURRENT |
| [Production Deployment](./production-deployment.md) | Deployment, public demo, security headers | Local assets, prototype boundary, disabled writes, deployment configuration | CURRENT |
| [Pricing Admin Sheets Setup](./pricing-admin-sheets-setup.md) | Explicit test integration setup | Separate test workbook and guarded write configuration | REFERENCE |
| [Item Catalog](./item-catalog.md) | Item Catalog schema v3, broker-facing market sizes, Access Risk, API, storage, governance, and future Estimate boundary | Google Sheets master contract and implementation rules | CURRENT |
| [Vendors_new](./vendors-new.md) | Catalog-first vendor directory, comparison rules, research, UX, data/API deltas and QA | Working read-only prototype and target business design | CURRENT |
| [Contact Directory](./contact-directory.md) | Contacts-first directory, normalized source, branch visibility preview and migration QA | Working read-only preview; not in primary navigation | CURRENT |

## Historical and Decision Material

| Document | When to read | Contains | Status |
| --- | --- | --- | --- |
| [Documentation Index Audit](./documentation-index-audit.md) | Documentation inventory or cleanup | Classification and routing decisions | REFERENCE |
| [Broker UI Audit](./broker-ui-audit.md) | Release traceability | Completed Broker UI sign-off and residual findings | HISTORICAL |
| [Navigation Audit](./operational-tower-navigation-audit.md) | Navigation decision history | Pre-foundation findings and recommendation | HISTORICAL |
| [Cost Breakdown v3](./calculator-pricing-sprint-2026-07-06/cost-breakdown-v3.md) | Previous UI contract history | Superseded Cost Breakdown presentation | HISTORICAL |
| [Current Handoff](./current-handoff.md) | Legacy implementation traceability | Pre-current handoff state | HISTORICAL |
| [Developer Handoff](./DEVELOPER_HANDOFF.md) | Target architecture history | Legacy production design intent | HISTORICAL |
| [Vendors & Purchasing](./vendors-purchasing-directory.md) | Frozen `/vendors` implementation and controlled import history | Completed prototype not accepted for further development | FROZEN |

Sprint transcripts, Excel gap analyses, meeting plans, audits, proposals, and roadmap documents are optional traceability material. They cannot override runtime, tests, CURRENT domain documents, or implemented contracts.

## Source-of-Truth Rules

1. Runtime and smoke tests define implemented behavior.
2. CURRENT contracts define approved invariants within their domain.
3. `current-state.md` is a maintained summary, not a live Git HEAD pointer.
4. Git defines the current commit and file inventory.
5. Prototype means synthetic data only, external writes disabled by default, and not for customer or payroll use.
