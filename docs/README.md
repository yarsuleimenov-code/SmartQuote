# SmartQuote Documentation Index

Status: CURRENT. Owner: Product / Engineering.

## Read Order

Use the smallest context that can answer the task:

```text
AGENTS.md -> docs/README.md -> one domain document -> task files
```

Do not read `current-state.md`, historical handoffs, audits, sprint transcripts, or architecture packs by default. Add them only when the task needs cross-domain status, decision history, or traceability.

## Context Packs

| Task | Read first | Add only when needed |
|---|---|---|
| Pricing / Calculator | [Pricing Engine Flow](./pricing-engine-flow.md) | [Pricing Test Cases](./pricing-test-cases.md), [Formula Specification](./formula-specification.md) |
| Broker UI / Calculator Pages | [Broker Compact UI Foundation](./broker-compact-ui-foundation.md), affected HTML/JS | Pricing documents only when behavior or formulas change |
| Navigation / Operational Tower | [Navigation Foundation](./operational-tower-navigation-foundation.md) | [Navigation Audit](./operational-tower-navigation-audit.md) for decision history |
| Logistics / Actual Trip Data | [Logistics / Actual Trip](./logistics-actual-trip.md), `../actual-trip.html`, `../js/actualTrip.js` | [Navigation Foundation](./operational-tower-navigation-foundation.md) only for sidebar changes |
| Dispatching | [Operational Edge Cases](./operational-edge-cases.md) | [Operational Masterdata Mapping](./operational-masterdata-mapping.md) |
| Warehouse | [Operational Masterdata Mapping](./operational-masterdata-mapping.md) | [Entity Model](./entity-model.md) |
| Financial Review / Cost Breakdown UI | [Cost Breakdown v4 CEO UI](./cost-breakdown-v4.md) | [Financial Output Contract v3](./calculator-pricing-sprint-2026-07-06/financial-output-contract-v3.md), [Actual Financial Contract](./calculator-pricing-sprint-2026-07-06/actual-financial-contract-v1.md); Cost Breakdown v3 is historical |
| Documentation | [Documentation Index Audit](./documentation-index-audit.md) | [Project Context](./project-context.md) |
| Release / QA | [Production Deployment](./production-deployment.md) | [UAT Test Cases](./uat-test-cases.md), domain smoke tests |

For a repository-wide status or limitation question, read [Current State](./current-state.md). For product priority, read [Broker Product Pipeline](./broker-product-pipeline.md). Use Git, not documentation, for Current HEAD.

## Status Model

- **Current** — maintained source for present behavior or routing.
- **Domain** — maintained specialist reference; load only for that domain.
- **Historical** — traceability only; cannot override runtime or current contracts.
- **Archive candidate** — retained, but should move after links and unique knowledge are extracted.
- **Draft** — proposal or decision pack that is not approved implementation truth.

## Source-of-Truth Rules

1. Executable runtime and smoke tests define implemented behavior.
2. Current contracts define approved UI/data expectations within their scope.
3. Normalized formula sources define planning identifiers and mappings; generated files remain derived.
4. `current-state.md` summarizes cross-domain state but is not a live Git HEAD pointer.
5. Historical handoffs, audits, transcripts, and plans provide context only.

## Historical and Audit Material

Use these only for traceability: `current-handoff.md`, `DEVELOPER_HANDOFF.md`, `cost-breakdown-output-audit.md`, `operational-tower-navigation-audit.md`, meeting/sprint plans, transcript findings, legacy references, gap analyses, readiness reports, and roadmap documents. Their status and migration recommendations are recorded in [Documentation Index Audit](./documentation-index-audit.md).
