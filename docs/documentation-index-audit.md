# Documentation Index Audit

Status: REFERENCE audit. Owner: Product / Engineering. Original audit date: 2026-07-11. Inventory refreshed: 2026-07-13.

## Executive Summary

The repository has useful documentation and a maintained routing layer. After this refresh the tracked inventory contains 64 Markdown files. Historical classifications below describe the original audit and must not override the current [Documentation Index](./README.md).

```text
AGENTS.md -> docs/README.md -> one domain document -> task files
```

`docs/current-state.md` remains the cross-domain implementation snapshot, but is not default context and must not claim to track live Git HEAD. No documents are deleted or moved in this change.

## Findings

- Refreshed inventory: 64 tracked Markdown files; Git is the source for the live file list.
- Baseline inventory before this documentation task: 56. The three additions are `docs/README.md`, this audit, and `docs/logistics-actual-trip.md`.
- The heaviest likely default chain (`AGENTS.md`, root README, project context, current state) was about 6,800 words before domain files.
- Standard Markdown link validation found no broken relative links, but most documents have no incoming or outgoing Markdown links. Backticked/plain-text paths are not reliably machine-verifiable.
- Root README used a stale “Current repository HEAD” label. Git is now explicitly the only live HEAD source.
- `current-handoff.md` and `DEVELOPER_HANDOFF.md` have misleading current-sounding names despite historical/target-architecture roles.
- Navigation audit, sprint packs, transcripts, gap analyses, and roadmaps mix decisions, evidence, and superseded plans; they must not override current runtime or contracts.
- Branch-only logistics bootstrap paths referenced in older text are not canonical `main` documentation. Tasks must use files actually present in the working tree.

## Source-of-Truth Conflicts and Duplication

| Area | Risk | Resolution |
|---|---|---|
| Repository checkpoint | Static hashes described as Current HEAD | Root README relabelled historical; Git owns live HEAD |
| General routing | AGENTS routed every task through project context | AGENTS now routes through `docs/README.md` and one context pack |
| Current state | Large cross-domain file loaded for local work | Retained as current snapshot, explicitly non-default |
| Navigation | Foundation and long audit overlap | Foundation is the domain entry; audit is decision history |
| Pricing | Flow, specification, formula architecture, sprint pack overlap | Flow is default; tests/specification are task-driven additions |
| Handoffs | Current-sounding filenames contain historical material | Keep for traceability; rename/move only in a later link-safe migration |

## Minimum Context Packs

| Task | Minimum | Optional evidence |
|---|---|---|
| Pricing / Calculator | `pricing-engine-flow.md` + affected JS/test | `pricing-test-cases.md`, formula spec |
| Navigation / Operational Tower | `operational-tower-navigation-foundation.md` + navigation files/test | navigation audit |
| Logistics | `logistics-actual-trip.md` + `actual-trip.html` + `js/actualTrip.js` | navigation foundation only for sidebar changes |
| Dispatching | `operational-edge-cases.md` + affected route files | masterdata mapping |
| Warehouse | `operational-masterdata-mapping.md` + affected files | entity model |
| Financial Review | financial output contract + affected UI/test | cost breakdown and actual contracts |
| Documentation | `docs/README.md` + target document | this audit, project context |
| Release / QA | production deployment + relevant smoke entry point | UAT and domain QA packs |

Expected context reduction is approximately 55–75% for typical domain tasks: from roughly 6,800 general words before task files to about 1,700–3,000 words for the index plus one maintained domain document. Exact token savings depend on the selected pack.

## Full Markdown Inventory

Link column is incoming/outgoing standard Markdown links at audit time; `0/0` also signals weak discoverability. Owner defaults to Product / Engineering unless noted.

| Path | Status | Purpose / freshness | Default | Links |
|---|---|---|---|---|
| `AGENTS.md` | Current | Agent rules and read order; updated by this audit | Yes | 0/0 |
| `README.md` | Current | Product overview; broad and partly historical | No | 0/7 |
| `docs/README.md` | Current | Canonical documentation router | Yes | new |
| `docs/documentation-index-audit.md` | Current | Documentation inventory and migration guidance | Documentation | new |
| `docs/current-state.md` | Current | Cross-domain implementation snapshot | Conditional | 0/0 |
| `docs/project-context.md` | Domain | Background and working context; broad | No | 0/0 |
| `docs/architecture.md` | Domain | Target/system architecture | No | 0/0 |
| `docs/broker-product-pipeline.md` | Domain | Near-term product priorities | No | 0/0 |
| `docs/implementation-plan.md` | Draft | Phased implementation planning | No | 0/0 |
| `docs/technical-roadmap.md` | Draft | Long-range technical plan | No | 0/0 |
| `docs/production-deployment.md` | Domain | Release/deployment guidance | Conditional | 0/0 |
| `docs/current-handoff.md` | Archive candidate | Historical handoff; misleading filename | No | 0/0 |
| `docs/DEVELOPER_HANDOFF.md` | Historical | Legacy target architecture/handoff | No | 2/0 |
| `docs/operational-tower-navigation-foundation.md` | Domain | Current navigation model and contract | Navigation | 0/0 |
| `docs/operational-tower-navigation-audit.md` | Historical | Navigation evidence and decision history; very large | No | 0/0 |
| `docs/logistics-actual-trip.md` | Domain | Current Actual Trip prototype boundary and reading pack | Logistics | new |
| `docs/operational-edge-cases.md` | Domain | Operations exception scenarios | Dispatching | 0/0 |
| `docs/operational-masterdata-mapping.md` | Domain | Operational reference mapping | Conditional | 0/0 |
| `docs/entity-model.md` | Domain | Entity relationships and ownership | Conditional | 0/0 |
| `docs/ebol-workflow.md` | Domain | Future eBOL/POD workflow | No | 0/0 |
| `docs/estimate-lifecycle.md` | Domain | Quote-to-order lifecycle | No | 0/0 |
| `docs/storage-reliability-audit.md` | Historical | Storage audit findings | No | 0/0 |
| `docs/sales-workflow-qa-pack.md` | Domain | Sales workflow QA | Conditional | 0/0 |
| `docs/stage-5-workflow-qa.md` | Historical | Stage-specific QA evidence | No | 0/0 |
| `docs/uat-test-cases.md` | Domain | General UAT scenarios | Conditional | 0/0 |
| `docs/calculator-meeting-ui-sprint-plan.md` | Historical | Meeting/UI sprint plan | No | 0/0 |
| `docs/pricing-engine-flow.md` | Domain | Active pricing flow and ownership | Pricing | 0/0 |
| `docs/pricing-test-cases.md` | Domain | Pricing regression cases | Conditional | 0/0 |
| `docs/formula-specification.md` | Domain | Formula specification reference | Conditional | 0/0 |
| `docs/formula-sprint-foundation.md` | Historical | Formula sprint setup | No | 0/0 |
| `docs/formula-sprint-readiness.md` | Historical | Readiness assessment | No | 0/0 |
| `docs/masterdata-normalization.md` | Domain | Masterdata normalization process | Conditional | 0/0 |
| `docs/pricing-admin-sheets-setup.md` | Domain | Pricing Admin Sheets setup | Conditional | 0/0 |
| `docs/cost-breakdown-output-audit.md` | Historical | Superseded output audit | No | 0/0 |
| `docs/vehicle-fit-capacity-output-contract.md` | Domain | Vehicle fit output contract | Conditional | 0/0 |
| `docs/warning-ui-contract.md` | Domain | Warning presentation contract | Conditional | 0/0 |
| `docs/formula-spec/glossary.md` | Domain | Formula terminology | Conditional | 0/0 |
| `docs/formula-spec/tobe_development_master_architecture.md` | Draft | TO-BE development architecture | No | 0/0 |
| `docs/formula-spec/tobe_formula_architecture.md` | Draft | TO-BE formula architecture | No | 0/0 |
| `docs/calculator-pricing-sprint-2026-07-06/financial-output-contract-v3.md` | Domain | Implemented financial contract | Financial | 0/0 |
| `docs/calculator-pricing-sprint-2026-07-06/cost-breakdown-v3.md` | Domain | Implemented Cost Breakdown contract | Conditional | 0/0 |
| `docs/calculator-pricing-sprint-2026-07-06/actual-financial-contract-v1.md` | Domain | Actual financial overlay contract | Conditional | 0/0 |
| `docs/calculator-pricing-sprint-2026-07-06/actual-financial-review-ui-v1.md` | Domain | Actual-vs-quoted UI contract/evidence | Conditional | 0/0 |
| `docs/calculator-pricing-sprint-2026-07-06/calculator-canonical-formula-flow.md` | Domain | Canonical formula design | Conditional | 0/0 |
| `docs/calculator-pricing-sprint-2026-07-06/calculator-cost-allocation-matrix.md` | Domain | Cost allocation decisions | Conditional | 0/0 |
| `docs/calculator-pricing-sprint-2026-07-06/calculator-golden-test-cases.md` | Domain | Sprint golden cases | Conditional | 0/0 |
| `docs/calculator-pricing-sprint-2026-07-06/calculator-legacy-references.md` | Historical | Legacy pricing references | No | 0/0 |
| `docs/calculator-pricing-sprint-2026-07-06/calculator-open-questions.md` | Draft | Unresolved product questions | No | 0/0 |
| `docs/calculator-pricing-sprint-2026-07-06/calculator-pricing-model-changes.md` | Historical | Proposed/implemented change record | No | 0/0 |
| `docs/calculator-pricing-sprint-2026-07-06/calculator-product-decision-pack.md` | Historical | Product decision evidence | No | 0/0 |
| `docs/calculator-pricing-sprint-2026-07-06/calculator-sprint-backlog.md` | Historical | Sprint backlog snapshot | No | 0/0 |
| `docs/calculator-pricing-sprint-2026-07-06/calculator-sprint-plan.md` | Historical | Sprint plan snapshot | No | 0/0 |
| `docs/calculator-pricing-sprint-2026-07-06/calculator-transcript-findings.md` | Historical | Meeting transcript findings | No | 0/0 |
| `docs/calculator-pricing-sprint-2026-07-06/excel-calculator-baseline.md` | Historical | Excel baseline evidence | No | 0/0 |
| `docs/calculator-pricing-sprint-2026-07-06/excel-smartquote-formula-gap-analysis.md` | Historical | Excel/runtime gap analysis | No | 0/0 |
| `docs/calculator-pricing-sprint-2026-07-06/excel-smartquote-variable-mapping.md` | Historical | Excel/runtime variable mapping | No | 0/0 |
| `docs/calculator-pricing-sprint-2026-07-06/route-economics-implementation-audit.md` | Historical | Shadow model implementation audit | No | 0/0 |
| `docs/calculator-pricing-sprint-2026-07-06/route-economics-uat-cases.md` | Domain | Shadow model UAT cases | Conditional | 0/0 |
| `docs/calculator-pricing-sprint-2026-07-06/route-economics-v2-sensitivity-analysis.md` | Historical | Sensitivity analysis evidence | No | 0/0 |

## Recommended Structure and Migration

Keep the current paths stable now. Migrate in small, link-checked commits:

1. Keep `AGENTS.md`, `docs/README.md`, and `docs/current-state.md` at their current locations.
2. Gradually group maintained references under `docs/domains/<domain>/` only when a domain is actively edited.
3. Record approved cross-domain choices under `docs/decisions/` as short decision records.
4. Move handoffs, audits, sprint evidence, transcripts, and superseded plans to `docs/historical/` after extracting unique current decisions and updating every reference.
5. Add a lightweight Markdown link/status check to release QA. Do not bulk-move files merely to make the tree look cleaner.

## Readiness Criteria

- One canonical documentation entry exists.
- Every task class has a minimal context pack.
- Current state is conditional, not default.
- Static hashes are not presented as live HEAD.
- Historical material is explicitly non-authoritative.
- Standard relative links pass validation.
