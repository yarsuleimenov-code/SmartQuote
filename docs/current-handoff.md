# SmartQuote Current Handoff

> Historical reference. This handoff was written before Financial Output Contract v3, Cost Breakdown v3, Actual Financial Contract, Quoted vs Actual variance, and Actual Financial Review UI were completed.
>
> Current source of truth: `docs/current-state.md`.
>
> Superseded current checkpoint: `bae823023d0c5f526dc2749d20ef0ba7c851e2e9`.

## Status

SmartQuote is a working business MVP prototype for Zaberman LLC broker pricing. It is suitable for test-mode business workflow review, not production operations.

Current implementation baseline:

- Current committed checkpoint: `bae823023d0c5f526dc2749d20ef0ba7c851e2e9`.
- `origin/main` matches `HEAD` at this checkpoint.
- Stage 6 Storage Reliability and Backup UX MVP completed.
- Quick Quote -> Full Quote catalog transfer slice completed.
- CEO Formula Review Pack completed.
- UI Sprint Plan from the June 19 Calculator meeting documented.
- Masterdata normalization completed for Formula Sprint planning.
- Formula Sprint Foundation adds a versioned calculation contract and normalized Formula ID trace without changing quote prices.
- Normalized Order Inputs and Route Classification are captured in the calculation contract as audit-only TO-BE outputs; no price impact is active.
- Item Handling / Crew Feasibility is captured in the calculation contract as audit-only TO-BE outputs; no price impact is active.
- Capacity / Vehicle Fit is captured in the calculation contract as audit-only TO-BE outputs; no price impact is active.
- Cost Breakdown displays contract-only Capacity / Vehicle Fit outputs and normalized Formula Trace rows without changing pricing. Formula Trace reads Formula ID expressions from the generated masterdata catalog for CFO/CEO review.
- Cost Breakdown displays Item Handling and Crew Feasibility as a contract-only admin review block without changing pricing.
- Formula Sprint `TBE-FEE-002` is active in test mode as `formula-sprint-fvp-v1`: FVP declared values are aggregated and the FVP fixed fee is applied once per order. The implementation checklist and UAT cases are in `docs/formula-sprint-readiness.md`.
- The next approved UI sprint is Operational Variables and References:
  - Variables remains concise and operational: `Variable ID | Name | Active Value | Unit`.
  - References remains concise business lookup data, grouped by operational domain.
  - Formula dependencies, payloads, and Current/Proposed comparisons do not belong on either operational screen.
  - A separate System Registry is intentionally not planned at this stage.
  - Broad editing remains disabled until versioning and benchmark preview are separately approved.
- P0 operational masterdata mapping is implemented:
  - `tools/build_operational_masterdata.js` generates the mapping from normalized variable/reference registries.
  - `variables.html` renders 53 business-owned values with only `Variable ID | Name | Active Value | Unit` plus search and section filtering; active values use gray, blue-text read-only cells. The full 116-variable registry remains available for Formula Trace and Formula Sprint governance.
  - Variables retains primary labor/time and access inputs for approval: pickup coefficient `1.0`, delivery coefficient `0.8`, Direct Fixed Fee `$300`, Free Floor Count `3`, and COI Fee `$35`. Only COI is active in the current AS-IS calculator; the other new values do not affect price until their Formula Sprint contracts are activated.
  - Pickup Time Curve is presented through business control points rather than `Loading Formula A/B`: anchor `35 cu ft / 40 min`, transition `80 cu ft / 73.13 min`, post-transition `0.5 min/cu ft`, and minimum pickup loading `40 min`. Legacy A/B remains internal for UAT compatibility.
  - `variables.html` includes a read-only Pickup Time Curve matrix with volume bands, control points, and example minutes; it explains the active curve without introducing a matrix-based pricing model.
  - `references.html` renders operational reference tables on one open screen; runtime values use gray, blue-text read-only cells and unfilled datasets show an explicit empty state.
  - Vehicles remains an editable existing reference table inside the Vehicles group; no pricing formula is changed.
  - Service Areas use the prior approved test rows for NYC, NY Area, Boston, Washington DC, and CA South.
  - Crate Materials and Labor captures test-mode plywood material, 15% waste, and hired assembly labor at `$4.50/sq ft`; it is not active in quote pricing.
  - Broker commission (`4%` of order margin) remains a Variables discussion input. The current quote uses `Dispatch Fee`; the separate dispatcher payout rule is deferred and hidden from the operational screen.
  - Fuel prices are maintained in References -> Fuel Prices, not Variables. Repair Cost per volume/weight is the current damage/repair surcharge, not vehicle depreciation.
  - Vehicle depreciation / amortization is captured in References -> Vehicles as vehicle masterdata and shown in Cost Breakdown as a tracked audit field only. It is not included in AS-IS pricing until a Formula Sprint block explicitly approves the formula.
- P1 warning / special requirements slice:
  - Direct service date, high-floor/no-elevator, stairs, special labor completeness, fragile, non-stackable, and custom crate requirements are normalized through the shared warning presentation contract.
  - Quote Draft and Cost Breakdown show business-friendly warning impact text.
  - New warnings are review-only and do not block calculation or estimate generation.
  - No pricing formula change is active.
- Cost Breakdown v3 is implemented:
  - It consumes `result.calculationContract.financialOutput` only.
  - Legacy financial reconstruction from `totals.*`, `stageBreakdown.*`, or Route Economics audit fields is prohibited when equivalent Financial Output Contract fields exist.
  - Price Storyline explains Operational Cost + Additional Charges + Quote Adjustments + Markup + Broker Fee Gross-up = Customer Price before Rounding + Rounding Adjustment = Final Customer Price.
  - Price Composition separates operational costs, order-level components, and revenue/profitability.
  - Financial Health shows cost floors and reporting-only floor status.
  - Stage Economics remains contract-based and marks stage revenue allocation as provisional.
  - Actual vs Quoted Financial Review UI is implemented.
  - Financial Audit contains Broker Fee, Order-Level Components, Labor Time, Reconciliation, Validation Warnings, Route Economics, and payload audit.
- Actual Financial Contract v1, Quoted vs Actual variance, and Actual Financial Review UI are implemented.
- Actual Trip Input Form, actual record persistence workflow, external actual-data integrations, Product Owner-approved stage revenue allocation, branch accounting, and payroll use are not implemented.
- Confirmed control values: Production `1470`, Route Economics v1 `1720`, Route Economics v2 `1580`, `routeEconomicsActivationMode = SHADOW`.
- Lifecycle Map was redesigned as a modern Quote -> Estimate -> Invoice -> Order -> eBOL -> Completed reference page.
- Vehicle depreciation / amortization and special requirement warnings are audit-only and do not affect AS-IS pricing.
- Sales Workflow QA Pack is the current safe high-value validation step:
  - `docs/sales-workflow-qa-pack.md` covers Quick Quote -> Full Quote -> Draft -> Estimate -> Cost Breakdown -> Estimate Document.
  - It validates broker workflow, warnings, snapshots, and customer-safe output without starting Formula Sprint or changing pricing formulas.

Checkpoint history:

- `c2a4ee9 Sync docs and fix responsive shell layout`.
- `1e9ea9c Add vehicle depreciation audit and special warnings`.
- `592156e Redesign lifecycle reference map`.
- `4849cd3 Finalize cost breakdown v2 layout`.
- `1f75438 Restructure cost breakdown price storyline`.
- `0277503 Document Formula Sprint guardrails`.
- `30f1786 Refine operational variables and pickup time curve`.
- `274ca0a Implement operational masterdata mapping screens`.
- `b2d9d1e Implement order-level FVP protection pricing and sync masterdata plan`.
- `991e25d Show formula logic in cost breakdown trace`.
- `bcec39f Add item handling review to cost breakdown`.
- `4661948 Simplify formula trace for executive review`.
- `87591ed Expose contract outputs in cost breakdown`.
- `9247644 Add capacity vehicle fit contract outputs`.
- `d077f3b Add item handling contract outputs`.
- `365d91e Add normalized route contract slice`.
- `8582273 Normalize pricing masterdata and add calculation contract`.
- `44adfb6 Merge AS-IS formulas into unified catalog`.
- `58b0b04 Build unified target formula catalog`.
- `e816356 Integrate active ZIP coverage warnings`.
- `4fc1e05 Color code ZIP coverage zones`.
- `0318d9b Add ZIP coverage status controls`.
- `8891570 Add searchable ZIP coverage directory`.
- `a84c5cb Add quote readiness warning presentation`.
- `1d44c85 Add CEO formula review documentation`.
- `4b30b80 Improve quote transfer item UX`.
- `52de9f6 Use item catalog for quick quote transfer`.
- `df3e472 Stabilize drafts and estimates handoff UX`.
- `d0fb741 Clean up customer estimate document wording`.
- `9ad5414 Rename insurance flow to protection plans`.
- `fb4aeef Add route stage cost breakdown`.
- `ddf0743 Implement broker flow feedback cleanup`.
- `6695bd7 Add storage backup MVP and demo cleanup`.
- `8252547 Sync project documentation after feedback sprint`.
- `c0a7854 Add labor-based adjustment and item unit economics`.
- `3065ff4 Document SmartQuote pause and business testing handoff`.
- `058c6cf Stabilize broker workflow QA and estimate snapshots`.

Implemented:

- Quick Quote with conservative 2-person default.
- Full Quote with accepted local pricing calculation.
- Multiple local drafts.
- Generated estimate snapshots.
- Estimate status tracking in My Estimates.
- Cost Breakdown for selected draft or estimate.
- Estimate Document from saved snapshot.
- Cloudflare Pages deployment.
- Admin-only navigation sections.
- Google Sheets quote/draft/estimate proxy for test-mode backup/audit.
- Separate Google Sheets Pricing Admin storage layer for pricing admin audit/backup.
- Runtime pricing config layer with `variablesSnapshot`.
- Fuel Prices affect calculation through Internal Fuel Price.
- Vehicles are managed in References.
- References Vehicles use business-facing fields while preserving compatibility fields.
- Item Catalog seed data and References encoding were cleaned up.
- Stage 5 workflow smoke test covers storage/snapshot/navigation basics.
- `Special Labor Adjustment` replaces direct dollar `Manual Adjustment` for new broker adjustments.
- Extra Labor Rate is hidden from broker UI and defaults to `$50/hour`.
- `Item Ref. Price` is calculated as a unit economics allocation metric: weight-based first, effective-volume fallback.
- `Effective $/cu ft` is shown in broker and admin contexts.
- Broker summary hides Margin and Operational Cost; internal details remain in Cost Breakdown.
- Stage 6 Storage Reliability MVP adds local JSON backup/export-import for broker storage buckets.
- Storage / Backup block is available on My Drafts and My Estimates.
- Invalid backup import does not overwrite current data.
- Valid backup import creates a pre-import backup snapshot first.
- Corrupted storage warnings and delete confirmations were added.
- Encoding cleanup was completed in Drafts, Estimates, and Estimate Document.
- First post-feedback broker-flow cleanup slice keeps pricing formulas unchanged while improving data capture:
  - Access Conditions moved under the route/address block and made collapsible.
  - Broker-facing Long Carry and Narrow / Difficult Access controls are hidden.
  - Address Types are limited to Warehouse, Auction, Business, Apartments, and House.
  - Direct Pickup and Direct Delivery are manual capture fields with separate service dates.
  - Per-item dimension unit entry uses an In / Ft toggle while stored dimensions remain normalized for calculation.
  - Bubble Protection is hidden from broker-facing packaging options.
- Route stage visibility is intentionally placed in Cost Breakdown, not Quote Draft:
  - Quote Draft stays compact for broker input.
  - Cost Breakdown shows pickup / interstate / delivery structure for admin analysis.
  - Stage visibility exposes existing pickup / interstate / delivery costs and components already calculated by the current engine.
  - Stage visibility does not add new pricing formulas.
- Cost Breakdown CB-01 through CB-05 presentation slice:
  - available and missing result fields are documented in `docs/cost-breakdown-output-audit.md`;
  - pickup, interstate, and delivery stage totals are reconciled against route cost, then route plus non-route components are reconciled against Operational Cost;
  - Capacity Analysis shows contract-only shipment density, vehicle density threshold, volume utilization, payload utilization, limiting factor, selected capacity basis, selected vehicle, and recommended vehicle;
  - Warning and Readiness Details use the normalized warning contract;
  - Vehicle Fit details show contract-only volume/payload fit while dimensional, door, and equipment fit remain explicitly `Not available`;
  - Formula Trace shows existing AS-IS stage/final outputs and contract-only TO-BE rows with `No price impact` status.
- Variables screen:
  - shows one active runtime value for each displayed calculation variable;
  - does not duplicate Current / Proposed values;
  - excludes constants and reference entities that are not part of its approved calculation-variable scope;
  - Save Variables and Export Config remain disabled;
  - any future price/variable analytics should be implemented separately and must not become a second source of truth.
- Broker-facing Insurance language was renamed to Protection Plan:
  - `RV / Released Value` maps to current `Basic Liability` behavior.
  - `FVP / Full Value Protection` maps to current `Full Coverage` behavior.
  - `DV / Delivery Value` is data-capture/future-ready only and currently maps to Released Value pricing behavior.
  - Legacy `insurance` values are preserved for calculator compatibility.
- Estimate Document remains customer-facing:
  - It must not show margin, operational cost, fuel internals, vehicle cost internals, or management/dispatch details.
  - Protection selection is displayed from the selected protection plan with legacy fallback.
  - Custom crate information should be represented through handling/packaging, not through a separate broker checkbox.
- My Estimates handoff UX is limited to supported broker actions:
  - Preview HTML/PDF opens the frozen customer estimate snapshot.
  - Breakdown opens internal admin cost explanation for that snapshot.
  - Reopen Draft creates an editable copy when changes are needed.
  - Invoice, Order, and eBOL actions are intentionally not exposed from My Estimates until those workflows are defined.
- My Drafts handoff UX is limited to supported broker actions:
  - Continue Quote opens the editable local draft in Quote Draft.
  - Review Cost opens live draft Cost Breakdown before a customer estimate is generated.
  - Search, status filter, and sort controls operate on local draft data.
  - Draft status is derived from route/items completeness, not from a separate approval workflow.
- Quick Quote uses References Item Catalog as its item template source:
  - Catalog selection fills approximate volume, weight, dimensions, packaging defaults, and handling flags.
  - Full Quote transfer preserves catalog dimensions when the entered volume still matches the selected catalog item.
  - If the broker overrides volume, Full Quote keeps the approximate volume-based fallback dimensions.
  - Broker-facing Quick Quote keeps Bubble Protection hidden; catalog items using Bubble map to safe broker packaging until rates/governance are approved.
- Quote Draft defaults after Quick Quote transfer:
  - Protection Plan defaults to `RV / Released Value`.
  - Access defaults use floor `1`, elevator available, and Direct pickup/delivery off.
  - Direct service dates remain empty until entered manually.
  - Catalog transfer comments should stay compact for broker review.
- Calculator Meeting UI Sprint:
  - Warning UI Contract is documented in `docs/warning-ui-contract.md`.
  - Quote Draft has a presentation-only readiness state: Ready, Review Required, or Blocked.
  - Current route, item, protection, and bulky-order warnings render as actionable cards.
  - Warning actions focus the related ZIP or item input.
  - Blocking intent is visible, but Generate Estimate enforcement remains disabled until approval governance exists.
  - Vehicle Fit / Capacity output contract is documented; missing TO-BE outputs are not inferred in the frontend.
- ZIP Coverage reference screen:
  - Admin-only table sourced from `coverage_zip_route_zone_map.xlsx`.
  - Supports ZIP prefix search, zone filtering, clear filters, and pagination.
  - Displays 2,607 unique ZIP codes across 11 zones and CA/NY regions.
  - Coverage status is locally configurable as Covered, Excluded, or Review.
  - ZIP coefficient defaults to `1.00` and can be captured locally between `0.50` and `2.00`; pricing impact remains intentionally deferred.
  - Coefficient can be captured locally between `0.50` and `2.00`, but does not affect quote pricing.
  - The 2,607-ZIP workbook dataset is now the only active calculator ZIP coverage map.
  - Excluded and Review statuses create non-blocking Quote Readiness warnings.
  - ZIP status and coefficient metadata are saved with Quote Draft route data and estimate snapshots.
  - Does not modify `js/calculator.js` or pricing formulas.

## Business Feedback Sprint

Scope for the controlled post-testing sprint:

- Replace direct dollar `Manual Adjustment` with labor-based `Special Labor Adjustment`.
- Add calculated read-only item-level `Item Ref. Price` as a unit economics allocation metric.
- Add `Effective $/cu ft` for broker-facing pricing clarity.
- Keep broker-facing summary customer-safe.
- Keep internal margin, operational cost, and formula audit in Cost Breakdown.

Current labor adjustment rule:

```text
extraLaborCost = extraLaborPeople x extraLaborHours x extraLaborRate
```

Default labor adjustment values:

- people: `0`
- hours: `0`
- rate: `$50/hour`

The hourly rate is not editable in Quote Draft. It remains an internal/CFO-approved rate for the current MVP and is saved in snapshots for audit. Legacy `manualAdjustment` may still exist in old drafts/snapshots and should remain read-only compatibility data. New broker adjustments should use special labor fields only.

Current Direct rule for MVP:

- Direct Pickup and Direct Delivery are manual broker/admin flags.
- Direct service date is captured separately for pickup and delivery.
- `250+ cu ft` may show a recommendation to review Direct service, but must not automatically enable Direct.
- Direct capture fields do not affect price until a separate pricing stage is approved.

Current route stage visibility rule:

- Pickup / interstate / delivery stage details belong in Cost Breakdown.
- Quote Draft should not become a large operational planning screen.
- Stage cards show route area, miles, vehicle, crew, mode, total stage cost, and internal component buckets from the current quote/result.
- Stage costs are read from existing calculation output; they are for analysis and validation, not a new pricing layer.

Future floor fee rule, not implemented in pricing yet:

```text
floor_fee = 6.5 x floors_above_3 x people x item_count
floors_above_3 = max(floor - 3, 0)
```

This should apply only when no working elevator is available. The current broker-flow slice captures floor and elevator availability only; it does not add floor pricing.

Current item reference price rule:

```text
itemReferencePrice = totalQuoteAmount x (itemTotalWeight / orderTotalWeight)
```

If total order weight is `0`, fallback to effective volume:

```text
itemReferencePrice = totalQuoteAmount x (itemEffectiveVolume / orderEffectiveVolume)
```

If both total weight and effective volume are `0`, item reference price is `0`. This is a display/allocation metric only, not a pricing input or cost component.

Do not use `Item Ref. Price` as customer/legal Declared Value. If item-level declared value is needed later, add a separate `itemDeclaredValue` field.

Current protection plan rule:

- Broker UI uses quick options `RV`, `FVP`, and `DV`.
- FVP uses the existing explicit `Declared Value` field and current Full Coverage formula.
- RV does not require Declared Value and follows current Basic Liability behavior.
- DV must not use `Item Ref. Price` as Declared Value.
- New DV pricing logic is deferred until separately approved.

## Calculation Rule

`js/calculator.js` is the current UAT-approved calculation baseline.

Do not change it unless:

- a business calculation bug is explicitly confirmed;
- benchmark cases are updated;
- smoke tests are adjusted intentionally.

Current accepted checks:

- `tools/smoke_test_calculator.js`
- `tools/smoke_test_pricing_baseline.js`
- `tools/smoke_test_fuel_pricing.js`
- `tools/smoke_test_workflow.js`
- `docs/uat-test-cases.md`

## Pricing Config

Runtime variable flow:

```text
js/variables.js defaults
->
js/pricingConfig.js saved admin/runtime overrides
->
window.CalculatorVariables
->
PricingCalculator.calculateQuote()
```

`variables.html` is runtime-driven and shows the active calculation inputs. Save Variables is disabled intentionally.

Fuel Prices affect calculation, but editing governance is not enabled yet.

`references.html` manages runtime Vehicles. References and Variables are not fully governed admin-save screens yet.

`formulas.html` is a unified read-only formula architecture catalog:

- all 79 AS-IS and 146 TO-BE master formulas are displayed as one 225-formula architecture without separate AS-IS / TO-BE sections;
- Formula ID, expression, description, source, output, and usage are searchable;
- formula text uses black for input/calculated terms, blue for TO-BE variables, and green for TO-BE reference data;
- the page is documentation and does not change `js/calculator.js` or active pricing.

## Source of Truth Hierarchy

Use this order when resolving conflicts before Formula Sprint:

1. **Executable runtime:** `js/calculator.js`, `js/variables.js`, `js/pricingConfig.js`, and runtime reference helpers define the active MVP calculation behavior.
2. **Runtime contracts:** `js/calculationContract.js`, `js/costBreakdownAnalysis.js`, and snapshot fields expose audit-only TO-BE outputs and trace data around the active calculator.
3. **Generated artifacts:** `js/formulaMasterData.js`, `js/operationalMasterdata.js`, `js/coverageZipData.js`, and `js/zoneZipMap.js` are derived files used by UI/reference screens.
4. **Normalized formula sources:** `docs/formula-spec/normalized/*`, AS-IS/TO-BE formula CSVs, and generator scripts are the canonical planning source for Formula ID, variable, reference, and dependency mapping.
5. **Approval workbooks:** `docs/formula-spec/*.xlsx` and `outputs/masterdata-normalization/*.xlsx` are review and approval artifacts for CEO/CFO/business alignment.
6. **Historical documentation:** older docs, handoff notes, workbook extracts, and analysis files provide context but do not override executable runtime or normalized sources.

If runtime behavior and documentation disagree, treat runtime smoke-tested behavior as current truth and update documentation before implementing new Formula Sprint work.

## Generated Artifacts Rules

- Do not edit generated JavaScript files manually.
- Change the source CSV/workbook or generator script first.
- Regenerate derived files with the relevant tool, for example `node tools/build_formula_catalog.js` or `node tools/build_operational_masterdata.js`.
- Generated files are derived artifacts; they should be reviewed in diffs but not treated as independent source of truth.
- If a generated output needs a manual hotfix, stop and document why the generator cannot produce the required result.

## Formula Sprint Guardrails

- Implement one Formula ID block per change.
- Use a separate commit for each formula block.
- Do not mix Formula Sprint changes with unrelated UI, storage, navigation, or copy changes.
- Every price-impact change requires a `formulaVersion` bump.
- Every price-impact change requires explicit UAT cases and smoke tests before commit.
- Existing frozen estimates must remain immutable and auditable.
- Audit-only contract outputs must stay marked as no price impact until the related formula block is approved.
- Do not broadly refactor `js/calculator.js`; make the smallest targeted change needed for the approved Formula ID.

Masterdata normalization:

- preserves all 225 Formula IDs;
- defines 116 canonical variables and 40 canonical references;
- provides 545 formula dependency links;
- keeps duplicate AS-IS IDs as aliases when a TO-BE canonical entity exists;
- marks missing production data as explicit test assumptions;
- is documented in `docs/masterdata-normalization.md`.

Formula Sprint Foundation:

- wraps the UAT-approved calculator through `js/calculationContract.js`;
- preserves the original function as `PricingCalculator.calculateQuoteBaseline`;
- adds contract, formula, variable, and reference version metadata;
- stores normalized inputs and Formula ID trace in new estimate snapshots;
- emits `calculationContract.normalizedOrderInputs` for normalized customer/order, route, service, access, and item inputs;
- emits `calculationContract.routeClassification` for route type, ZIP coverage readiness, distance source, and captured ZIP coefficients;
- keeps Direct, specific-date, coverage status, and ZIP coefficient outputs audit-only with `priceImpactActive = false`;
- emits `calculationContract.itemHandlingFeasibility` for max single item weight, weight class, item handling factors, one-person eligibility, hard access constraints, and crew review readiness;
- keeps item handling and crew feasibility outputs audit-only with `priceImpactActive = false`;
- emits `calculationContract.capacityVehicleFit` for selected vehicle, recommended vehicle by current volume/payload capacity, utilization, density, volume fit, payload fit, and capacity warnings;
- keeps capacity and vehicle-fit outputs audit-only with `priceImpactActive = false`;
- marks dimensional fit, door opening fit, and equipment fit as `not_available` until governed vehicle body specs exist;
- uses snapshot version 2 while keeping old snapshots compatible;
- is documented in `docs/formula-sprint-foundation.md`.

## Vehicle Compatibility

`References` is the canonical business screen for vehicles. It displays business-facing `mpg`, `fuelType`, capacity, payload, passenger capacity, and active status.

`calculationMpg` is a temporary compatibility field used by `js/calculator.js` when calculating fuel cost:

```text
fuelCostPerMile = internalFuelPrice / (calculationMpg || mpg)
```

It exists to keep the UAT-approved pricing baseline stable while References exposes business MPG values. In the future, business and calculation MPG should be reconciled into a single agreed value per vehicle, then `calculationMpg` can be removed.

## Snapshot Rule

Generated estimates are frozen and store:

- `formulaVersion`;
- `variablesVersion`;
- `variablesSnapshot`;
- `calculationTimestamp`;
- `sourceDraftId`;
- `fuelPricesUsed`;
- `vehicleUsed`;
- `totalPrice`;
- frozen `quote`;
- frozen `result`.

Drafts are live and may recalculate against current variables.

Estimates are frozen and should display saved results.

## Storage Notes

Pricing Admin buckets:

- `currentVariables`
- `variablesVersions`
- `vehicles`
- `fuelPrices`
- `drafts`
- `estimates`
- `calculationLogs`

Calculator workflow keys:

- `zaberman-calculator-draft`
- `zaberman-calculator-drafts`
- `zaberman-current-draft-id`
- `zaberman-estimate-snapshot`
- `zaberman-estimate-snapshots`
- `zaberman-current-estimate-id`

The mixed key model is intentional for the current MVP. Existing fallback/migration paths keep empty or stale storage from breaking the UI. Consolidation can wait until the storage reliability stage.

Stage 6 Storage Reliability MVP:

- `js/storageBackup.js` exports selected localStorage keys into a JSON backup file.
- Backup includes `backupVersion`, `exportedAt`, `appCheckpoint`, and raw storage payload.
- Import validates the JSON file before writing.
- Invalid imports are rejected without overwriting current data.
- Before a valid import, the current local storage payload is saved to `zaberman-storage-preimport-backup`.
- Backup UI is available on `drafts.html` and `estimates.html`.
- Corrupted storage warning is shown on Drafts / Estimates when known JSON buckets are unreadable.
- Delete actions on Drafts / Estimates require user confirmation.
- `docs/storage-reliability-audit.md` documents current keys, risks, and decisions.

## Intentional Limits

- Save Variables is disabled intentionally.
- Preview Before Save is not implemented.
- Fuel Prices affect calculation, but governed editing/version preview is not enabled.
- Vehicles are editable in References, but full reference governance is not implemented.
- TV box sizes require approved Packaging Rates in References before becoming active broker-facing options.
- Custom Crate remains future formula work and should not be priced until the crate formula and rates are approved.
- Item/order attachments remain P2 and should not store binary files in localStorage as a reliability promise.
- Google Sheets Pricing Admin layer exists as audit/backup, not as a required runtime dependency.
- Security/config endpoint handling is intentionally simple for test MVP.
- Browser visual QA may require manual review if Codex in-app browser runtime is unavailable.
- Drafts / Estimates / Estimate Document encoding cleanup was completed after Stage 6 visual review; keep future UI helper text in English or ASCII-safe copy when practical.

## Known Risks

- Browser localStorage can still be cleared by the user; export/import or remote backup should be prioritized before production use.
- Existing localStorage keys are split between calculator workflow and pricing admin buckets.
- `calculationMpg` must be reconciled with business MPG before production governance.
- Drafts are live recalculations, so old drafts can change if variables are changed later.
- Estimate snapshots are frozen and should be used for customer-facing documents.
- Backup/import is manual and browser-local; users still need to export backups regularly.
- Pre-import backup is local only and can also be lost if browser storage is cleared.

## Next Recommended Step

Current stage: Sales Workflow QA before any new Formula Sprint work.

Business reason:

- The calculator is calculation-stable and workflow-smoke-stable.
- Quote Draft and Quick Quote must remain compact broker input screens.
- Historical note: Cost Breakdown was the correct location for route-stage, capacity, warning, vehicle-fit, and formula-trace analysis. Current implementation is Cost Breakdown v3 with Financial Output Contract v3 as the financial source.
- Documentation reflects the post-pause checkpoint before a new Formula Sprint change starts.
- The next work should validate the broker sales workflow with real scenarios before selecting any Formula ID block.

Required order:

1. Run `docs/sales-workflow-qa-pack.md` starting with SWF-01, SWF-02, SWF-04, SWF-05, SWF-08, and SWF-18.
2. Classify findings as P0 / P1 / P2 / P3.
3. Fix P0 broker-flow blockers first.
4. Batch P1 confusing or risky estimate-generation issues into the next broker-flow slice.
5. Do not start Formula Sprint until workflow QA is stable and a single Formula ID block, UAT cases, and formulaVersion bump are explicitly approved.
6. Keep Save Variables disabled and do not change `js/calculator.js` or pricing formulas.

Current short status:

- Current HEAD: `c2a4ee9 Sync docs and fix responsive shell layout`.
- Current MVP capabilities: Quick Quote, Full Quote, Drafts, Estimates, Cost Breakdown v3, Estimate Document, Variables, References, Formula Catalog, ZIP Coverage, Lifecycle Map, storage backup/import.
- Active formula version: AS-IS calculator baseline plus test-mode `formula-sprint-fvp-v1` for `TBE-FEE-002`; all other TO-BE outputs are audit-only unless explicitly activated.
- Open UI backlog: Sales Workflow QA findings, responsive navigation verification, and minor Variables/References polish if business users request it.
- Formula Program status: prepared but not broadly activated; proceed one Formula ID block at a time.
- Recommended next step: execute the Sales Workflow QA Pack before any Formula Sprint implementation.

Detailed plan:

- `docs/calculator-meeting-ui-sprint-plan.md`
- `docs/formula-spec/CEO_DECISION_REGISTER.xlsx`
- `docs/sales-workflow-qa-pack.md`

## Current Project Status

Audit date: 2026-07-06.

Executive Summary:

- SmartQuote is a working test-mode MVP for broker quote creation, local drafts, estimate snapshots, Cost Breakdown v3, customer Estimate Document, Variables, References, Formula Catalog, Lifecycle Map, and ZIP Coverage.
- Current committed recovery checkpoint is `c2a4ee9 Sync docs and fix responsive shell layout`.
- Working tree is not clean: `docs/current-handoff.md` is modified, `docs/sales-workflow-qa-pack.md` is untracked, and `outputs/timesheet_review/` is untracked.
- Calculation logic remains AS-IS baseline plus the already active test-mode `TBE-FEE-002` FVP block. No new Formula Sprint should start from this audit.
- Recommended safe next step is Sales Workflow QA, not formula work.

Current State:

- Branch: `main`, aligned with `origin/main` at `c2a4ee9`.
- Architecture: static frontend, local JavaScript calculator, browser/localStorage persistence, generated formula/masterdata artifacts, optional Google Sheets audit/backup integration.
- Source of truth remains runtime first, then runtime contracts, generated artifacts, normalized formula sources, approval workbooks, and historical docs.
- Variables shows 53 business-visible values from a 116-variable normalized registry; References shows 40 records in six operational groups.
- Formula Catalog shows 225 formulas: 79 AS-IS baseline and 146 TO-BE Formula Sprint candidates.

Completed Features:

- Quick Quote with item catalog and Full Quote transfer.
- Full Quote broker workflow with estimate generation.
- Multiple local drafts and frozen estimate snapshots.
- My Drafts and My Estimates with supported local actions and backup controls.
- Cost Breakdown v3 with Price Storyline, Price Composition, Financial Health, Stage Economics, Actual vs Quoted Financial Review, and Financial Audit.
- Customer-safe Estimate Document from saved snapshot.
- Variables, References, Formula Catalog, Lifecycle Map, and ZIP Coverage admin/reference screens.
- Stage 6 storage backup/import MVP and local storage health warnings.
- Formula Sprint Foundation and active test-mode `TBE-FEE-002` FVP order-level pricing.

Open Work:

- Execute Sales Workflow QA Pack and classify findings P0/P1/P2/P3.
- Decide whether `docs/sales-workflow-qa-pack.md` should be committed as part of the new recovery point.
- Audit Estimate Document with real customer-safe scenarios after workflow QA.
- Confirm whether visible Variables count `53` is accepted as the documented operational screen count.

Technical Debt:

- Test-mode localStorage remains the main persistence layer.
- Node.js is not available on system PATH in this environment; bundled Codex Node is required for smoke tests.
- Mixed calculator workflow keys and pricing admin storage buckets remain intentional MVP debt.
- Vehicle `calculationMpg` still exists to preserve UAT baseline while business MPG is displayed.
- Generated artifacts require generator discipline and must not be manually edited.

Risks:

- Working tree is not clean, so `c2a4ee9` is the committed checkpoint but not the full current workspace state.
- Formula registry marks TO-BE formulas as approved for Formula Sprint, but only `TBE-FEE-002` is active in test mode; treating all TO-BE rows as executable would be incorrect.
- Estimate snapshots are browser-local; users can lose data without backup/export.
- Enabling Save Variables, ZIP coefficient pricing, Direct/floor/crate pricing, or backend workflows without approval would create uncontrolled price behavior.

Recommended Next Steps:

1. Resolve documentation/test drift and decide whether the QA Pack is part of the recovery checkpoint.
2. Run Sales Workflow QA Pack first batch: SWF-01, SWF-02, SWF-04, SWF-05, SWF-08, SWF-18.
3. Fix only P0 blockers and P1 customer-safety/workflow issues that do not touch pricing formulas.
4. Re-run smoke tests and record known exceptions.
5. Create a new committed restoration point only after approval to commit.

## Immediate Priorities (P0)

| Order | Task | Goal | Expected Result | Dependencies | Risk | Effort |
| ---: | --- | --- | --- | --- | --- | --- |
| 1 | Resolve checkpoint documentation drift | Make README, handoff, and context match HEAD | All current docs point to `c2a4ee9` and current QA sequence | None | Low | S |
| 2 | Decide QA Pack commit scope | Make recovery point reproducible | `docs/sales-workflow-qa-pack.md` is either committed or explicitly excluded | Owner approval to commit later | Medium if left untracked | S |
| 3 | Reconcile baseline smoke expectation | Clarify accepted baseline price | Done: approved COI Fee `$35` baseline yields demo final price `$1470` | Business/dev approval complete; no formula change | Low | S |
| 4 | Run Sales Workflow QA first batch | Validate broker journey without formula changes | P0/P1 issue list for core flow | Manual/browser QA | Medium | M |

## Recommended UI Program

| Screen | Status | Readiness | Known Problems | Recommended Improvement |
| --- | --- | --- | --- | --- |
| Quick Quote | Implemented | High for fast lead pricing | Needs scenario QA for catalog transfer and mobile use | Run SWF-01/SWF-02; keep compact |
| Full Quote | Implemented | High for MVP broker workflow | Warning enforcement is presentation-only | Run SWF-03/SWF-04/SWF-09/SWF-14 |
| Drafts | Implemented | Medium-high | Browser-local persistence only | Validate save/load, search/filter/sort, backup awareness |
| Estimates | Implemented | Medium-high | Future invoice/order/eBOL actions intentionally absent | Validate frozen snapshots and supported actions only |
| Cost Breakdown | Implemented v2 | Medium-high | Needs responsive/manual QA; formula trace is mixed baseline/contract-only | Run draft/estimate breakdown QA and keep internal-only |
| Estimate Document | Implemented | Medium-high | Needs customer-safety audit with real scenarios | Confirm no margin, fuel internals, ops cost, Formula Trace, or developer payload |
| Variables | Read-only implemented | Medium | Save disabled; 53 visible values must be treated as active display, not governed editing | Keep read-only until governance/preview/approval exists |
| References | Implemented for local admin/reference | Medium | Governance incomplete; vehicle editing is local MVP | Keep as lookup/admin surface; do not activate new rates without approval |
| Formula Catalog | Generated read-only | High for reference | Not executable; TO-BE rows can be misread as active | Keep read-only and label audit/planning status clearly |
| Lifecycle Map | Reference implemented | Medium | Future lifecycle screens are not production workflows | Use as architecture reference only |
| ZIP Coverage | Implemented test directory | Medium | Coefficients captured locally but inactive | Keep warnings non-blocking; do not activate ZIP pricing |

## Formula Program

- Readiness: prepared for controlled one-block Formula Sprint, not ready for broad activation.
- Active Formula ID: `TBE-FEE-002` only, in test mode as `formula-sprint-fvp-v1`.
- Baseline Formula IDs: 79 AS-IS formulas remain implemented/baseline.
- TO-BE Formula IDs: 146 remain Formula Sprint candidates; route, handling, capacity, and vehicle-fit outputs are contract/audit-only unless separately approved.
- Open CEO approvals: CEO-001 through CEO-020 remain governance decisions in `docs/formula-spec/tobe_ceo_approval.csv` and `docs/formula-spec/CEO_DECISION_REGISTER.xlsx`; do not treat them as implemented runtime behavior.
- Forbidden before approval: changes to `js/calculator.js`, new price-impact formulas, Save Variables, ZIP coefficient pricing, Direct/floor/crate pricing, broad formula refactor, storage contract changes, and Formula Sprint batching.

## Technical Debt

- Local browser storage is not production persistence.
- Google Sheets/admin layers are backup/audit experiments, not runtime source of truth.
- System Node.js missing from PATH makes smoke testing environment-dependent.
- Baseline smoke now records the approved COI Fee `$35` runtime value and demo final price `$1470`.
- Generated JavaScript artifacts must be regenerated from source registries, not hand-edited.

## Roadmap

| Priority | Order | Task | Goal | Expected Result | Dependencies | Risk | Effort |
| --- | ---: | --- | --- | --- | --- | --- | --- |
| P0 | 1 | Documentation and checkpoint sync | Establish reliable recovery state | Docs match HEAD and known working tree state | Current audit | Low | S |
| P0 | 2 | Smoke expectation reconciliation | Restore trustworthy regression gate | Done: baseline test follows approved COI Fee `$35` and final price `$1470` | Business/dev approval complete | Low | S |
| P0 | 3 | Sales Workflow QA first batch | Validate broker path without formula changes | Prioritized issue list | Manual QA | Medium | M |
| P0 | 4 | Fix P0 workflow blockers | Keep business testing usable | Broker can generate/recover valid estimate | QA findings | Medium | M |
| P1 | 5 | Estimate Document customer-safety polish | Prevent internal leakage | Customer output remains safe and clear | QA findings | Medium | S-M |
| P1 | 6 | Cost Breakdown responsive QA/polish | Improve admin review confidence | No critical overflow or unreadable sections | Browser QA | Low-Medium | M |
| P1 | 7 | Quick Quote / Full Quote UX polish | Reduce broker friction | Cleaner transfer, warnings, long-item handling | QA findings | Low-Medium | M |
| P1 | 8 | Variables/References clarity polish | Reduce admin confusion | Read-only/governance boundaries are obvious | No Save Variables activation | Low | S |
| P2 | 9 | Backend/shared persistence planning | Prepare production migration | Backend scope and contracts approved | Product decision | High | L |
| P2 | 10 | Governed variable/reference activation | Controlled pricing administration | Preview, approval, versioning, snapshots | Backend/audit model | High | L |
| P2 | 11 | Formula Sprint next block | Controlled price-impact change | One Formula ID implemented with UAT | CEO approval and tests | High | M-L |

Next safe step:

- Finish documentation sync, then run Sales Workflow QA Pack first batch.

Next step after it:

- Fix only confirmed P0/P1 workflow or customer-facing issues that do not change pricing logic.

Do not change before separate approval:

- `js/calculator.js`.
- Pricing formulas or calculation outputs.
- Storage contracts or estimate snapshot immutability.
- Formula Sprint beyond `TBE-FEE-002`.
- Save Variables, ZIP coefficient pricing, Direct/floor/crate pricing, backend/shared admin workflows.

## Documentation Drift

- `README.md` and `docs/project-context.md` referenced old checkpoint `1e9ea9c`; current committed HEAD is `c2a4ee9`.
- `docs/current-handoff.md`, `docs/project-context.md`, and `docs/operational-masterdata-mapping.md` referenced 52 business-visible Variables; current smoke test and runtime artifact expose 53.
- `docs/sales-workflow-qa-pack.md` is referenced by handoff/context but is currently untracked in git.
- Resolved: `smoke_test_pricing_baseline.js` now treats approved COI Fee `$35`, access fees `$139`, raw price `$1460.46`, and final price `$1470` as the active runtime baseline. Historical COI Fee `$25` is not active.

## Business Feedback Backlog

ZIP density / area pricing:

- Not part of the current sprint.
- Requires a separate ZIP / area control screen.
- Proposed area types:
  - `A` core area = `0%`.
  - `B` = `+20%`.
  - `C` = `+50%`.
  - `D` = `+70%`.
- Requires ZIP reference data.
- Requires pricing impact preview before release.

Admin quote management:

- Not part of the current sprint.
- Admin should eventually see employee calculations.
- Admin should eventually edit employee calculations.
- Requires shared storage, ownership, audit log, and permissions.

## Historical Project Pause / Business Testing Handoff

This section records the June 2026 pause checkpoint and is not the current project status.

Pause date: June 2, 2026.

Historical `main` / `HEAD` at the end of the pause handoff:

- `6695bd7 Add storage backup MVP and demo cleanup`.

Reason for pause:

- The project is being handed to brokers / business users for primary business testing.

Expected return to development:

- In 5-6 calendar days.

Ready now:

- Broker flow has been checked.
- Variables UI is runtime-driven.
- Fuel Prices participate in calculation.
- Vehicles are managed in References.
- Estimate snapshot contains audit fields.
- Stage 5 workflow smoke test has been added.
- Controlled feedback sprint has added labor-based adjustment, item unit economics allocation, and effective cost per cubic foot.
- Stage 6 has added local JSON backup/export-import MVP and demo encoding cleanup.

Intentionally not enabled:

- Save Variables.
- Preview Before Save.
- Backend/shared storage reliability.
- Security/config refactor.
- Backend migration.

Known risks:

- Browser visual QA was manual / limited.
- localStorage remains the primary working storage.
- Backup/export-import is MVP-level and manual.
- `calculationMpg` temporarily preserves the UAT baseline.
- Business feedback may change priorities.

How to resume work:

1. Collect feedback from brokers.
2. Classify feedback as P0/P1/P2/P3.
3. Fix broker flow blockers first.
4. Do not enable new pricing features before feedback triage.
5. Prioritize only broker-flow changes with the highest business value.
