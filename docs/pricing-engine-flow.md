# Zaberman LLC Pricing Calculator — Pricing Engine Flow

# 1. Назначение pricing engine

Pricing Engine является центральным calculation layer системы.

Основная задача pricing engine:
- стандартизировать pricing logic;
- исключить ручные расчёты;
- обеспечивать explainable pricing;
- обеспечивать reproducible estimates;
- централизовать business logic.

---

# 2. Главный архитектурный принцип

```text
Pricing logic принадлежит backend pricing engine.
```

Frontend:
- отображает данные;
- собирает input;
- показывает calculation result.
- in the current MVP, temporarily runs the accepted local calculator until backend pricing engine exists.

Frontend не должен:
- хранить formulas;
- рассчитывать final pricing;
- хранить скрытую business logic.

Current MVP exception:
- `js/calculator.js` contains the accepted local calculation model.
- `js/variables.js` contains the UAT-approved runtime variables baseline.
- `js/pricingConfig.js` applies frontend admin overrides and creates `variablesSnapshot`.
- This is a transition layer for business validation, not the target production architecture.

---

# 3. High-Level Pricing Flow

## Production Pricing Flow

Current implemented quote flow:

```text
Form Inputs
+ Variables
+ References
-> Pricing Calculator
-> Calculation Contract
-> Financial Output Contract
-> Cost Breakdown
```

Production pricing flow remains the source of customer price, estimate generation price, and customer-facing estimate document price.

Detailed quote calculation flow:

```text
Customer Input
↓
Route Processing
↓
Items Processing
↓
Physical Volume
↓
Effective Volume
↓
Vehicle Fit
↓
Crew Logic
↓
Access Logic
↓
Operational Cost
↓
Additional Charges
↓
Markup / Pricing Logic
↓
Discount Logic
↓
Rounding Logic
↓
Final Estimate
↓
Snapshot Creation
```

## CEO Preview / Route Economics Audit Flow

CEO Preview uses Route Economics values for visibility and comparison only. It does not replace production customer price or estimate generation price.

```text
Financial Output Contract
+ Route Economics SHADOW audit values
-> CEO Preview: Route Economics
-> Cost Breakdown audit display
```

CEO Preview displays:

- Production Price;
- Route Economics v1 Shadow Price;
- Route Economics v2 Shadow Price;
- CEO Preview Price;
- Delta vs Production;
- Interstate Manager Fee;
- Route Utilization;
- Round-Trip Direction Balancing;
- Component Margin Treatment.

Route Economics remains `SHADOW` until Product Owner approval.

Current MVP snapshot rule:
- Drafts are live and recalculate against current runtime variables.
- Estimates are frozen snapshots and include `formulaVersion`, `variablesSnapshot`, `quote`, and `result`.
- Opening an existing estimate should use saved `result`, not recalculate from current variables.

---

# 4. Input Layer

Pricing engine получает:

```text
Customer Data
Pickup ZIP
Delivery ZIP
Items
Access Conditions
Quote Options
Pricing Variables
Formula Version
```

Current MVP variable source:

```text
js/variables.js defaults
↓
js/pricingConfig.js saved overrides
↓
CalculatorVariables runtime
↓
PricingCalculator.calculateQuote()
```

Approved global production `marginRate`: `35%` markup on the approved cost base. This is a pricing variable change; the formula version remains unchanged.

Current Route Economics MVP:

```text
References -> Route Pairs
↓
PricingConfig.routeEconomics
↓
routeEconomicsMode = ROUTE_PAIR_REVENUE_ALLOCATION
↓
PricingCalculator.calculateQuote()
```

Approved editable defaults:

- Route Pair: `NY ↔ CA`;
- NY -> CA planned utilization: `90%`;
- CA -> NY planned utilization: `67%`;
- NY -> CA revenue allocation: `65%`;
- CA -> NY revenue allocation: `35%`;
- formula version: `route-pair-revenue-allocation-v1`;
- shadow candidate formula version: `route-pair-floor-protected-allocation-v2`;
- config version: `route-economics-seed-2026-07-06-v1`.
- activation mode: `SHADOW` until UAT approval.
- shared-cost allocation method: `PLANNED_CAPACITY_SHARE`.

Activation behavior:

```text
OFF    = previous production price only
SHADOW = previous production price + Route Economics v1 candidate + floor-protected v2 candidate audit
ACTIVE = Route Economics candidate becomes customer price
```

`ACTIVE` uses v1 only unless Product Owner separately approves v2. V2 is `SHADOW CANDIDATE -- NOT APPROVED FOR ACTIVE PRICING`.

CEO Preview is not a fourth activation state in pricing. It is a Cost Breakdown audit layer that displays Route Economics shadow values while production pricing remains active.

Confirmed current control values:

```text
Production price: 1510
Route Economics v1: 1780
Route Economics v2: 1640
routeEconomicsActivationMode: SHADOW
```

---

# 5. Actual Financial Review Flow

Implemented actual review flow:

```text
Financial Output Contract
+ optional actualFinancialRecord
-> buildFinancialReview()
-> Actual vs Quoted UI
```

Planned actual input flow:

```text
Actual Trip Form Inputs
+ approved Variables
+ approved References
-> Actual Financial Record
```

Implementation status:

```text
Actual Financial Contract: IMPLEMENTED
Quoted vs Actual Variance: IMPLEMENTED
Actual Financial Review UI: IMPLEMENTED
Actual Trip Input Form: NOT IMPLEMENTED
Form-to-record mapping: NOT IMPLEMENTED
actual record persistence workflow: NOT IMPLEMENTED
external actual-data integration: NOT IMPLEMENTED
```

Actual completed-trip values must be captured separately. Quoted values must not be used as actual values.

External database, Kommo, Spoke, CRM, TMS, or Google Sheets are not required current actual-data sources.

---

## Customer Data

Используется:
- для estimate;
- invoice;
- operational workflow.

Customer data не влияет напрямую на pricing.

---

## Route Data

Используется:
- для route calculation;
- distance calculation;
- zone mapping;
- operational planning.

---

## Items Data

Items являются главным pricing input.

Каждый item содержит:
- dimensions;
- weight;
- quantity;
- flags;
- declared value;
- packaging;
- storage;
- comments.

---

# 5. Route Processing

Pricing engine:
- определяет zones;
- рассчитывает distance;
- определяет interstate route;
- определяет route availability;
- определяет operational complexity.

---

## Route Inputs

```text
Pickup ZIP
Delivery ZIP
```

---

## Route Outputs

```text
Distance
Origin Zone
Destination Zone
Route Type
Operational Region
Route Pair ID
Route Direction ID
Planned Commercial Capacity
Direction Unit Revenue
```

---

# 6. Item Processing

Каждый item обрабатывается отдельно.

---

## Item Processing Flow

```text
Item Input
↓
Physical Volume
↓
Flags
↓
Effective Volume
↓
Handling Complexity
↓
Crew Requirement
↓
Additional Charges
```

---

## Item-Level Logic

Item-level logic включает:
- packaging;
- crating;
- protection plan;
- storage;
- stackability;
- fragile handling.

---

# 7. Physical Volume

Physical Volume рассчитывается на основе:

```text
Length × Width × Height
```

---

## Physical Volume Formula

Formula is documented in the generated Formula Catalog.
This document does not duplicate executable formula text.

---

## Где используется

Physical Volume влияет на:
- vehicle fit;
- route planning;
- base operational capacity.

---

# 8. Effective Volume

Effective Volume учитывает:
- fragile items;
- non-stackable items;
- crated items;
- oversized handling;
- operational inefficiencies.

---

## Effective Volume Logic

Formula is documented in the generated Formula Catalog.
This document does not duplicate executable formula text.

---

## Пример влияния

```text
Fragile item
→ higher effective volume

Non-stackable item
→ higher vehicle occupancy

Crated item
→ reduced stackability
```

---

# 9. Vehicle Fit Logic

Vehicle определяется автоматически pricing engine.

Broker не должен выбирать vehicle вручную.

---

## Vehicle Fit Inputs

```text
Effective Volume
Total Weight
Route Type
Operational Constraints
```

---

## Vehicle Fit Outputs

```text
Vehicle Type
Required Capacity
Operational Cost Base
Crew Capacity
```

---

## Примеры vehicle types

```text
Sprinter
Box Truck
26 ft Truck
Dedicated Truck
```

---

# 10. Crew Logic

Crew logic определяется pricing engine.

---

## Crew Logic Inputs

```text
Item Weight
Effective Volume
Access Conditions
Handling Complexity
Oversized Items
```

---

## Crew Logic Outputs

```text
Required Crew
Additional Helpers
Operational Labor Cost
```

---

## Helper Rule

Ключевое правило:

```text
Additional helper
minimum billable time = 2 hours
```

---

## Crew Logic Examples

```text
Heavy concrete table
→ 2 people

Fragile oversized item
→ helper surcharge

Small lightweight item
→ 1 person
```

---

# 11. Access Logic

Access Logic учитывает:
- pickup complexity;
- delivery complexity;
- handling difficulty.

---

## Access Inputs

```text
Address Type
Floor
Elevator
Stairs
Long Carry
COI Required
Narrow Access
```

---

## Address Types

Примеры:

```text
House
Warehouse
Modern Apartment
Old Apartment
Office
Storage
Retail
```

---

## Access Logic Outputs

```text
Labor Impact
Access Fee
Handling Complexity
Crew Requirement
```

---

## Пример

```text
Warehouse
→ lower labor complexity

Old apartment + stairs
→ higher operational cost
```

---

# 12. Operational Cost

Operational Cost является базой estimate.

---

## Operational Cost Structure

```text
Pickup Stage
+
Interstate Stage
+
Delivery Stage
```

---

## Pickup Stage

Может включать:
- labor;
- loading;
- access complexity;
- local mileage;
- parking;
- tolls.

---

## Interstate Stage

Может включать:
- long-haul mileage;
- fuel;
- vehicle usage;
- route operational cost.

---

## Delivery Stage

Может включать:
- unloading;
- access complexity;
- long carry;
- stairs;
- helper labor.

---

# 13. Additional Charges

Additional Charges рассчитываются отдельно от Operational Cost.

---

## Примеры Additional Charges

```text
Packaging
Crating
Storage
Protection Plan
COI
Exclusive Delivery
Zone Fee
```

---

## Packaging Logic

Packaging считается:
- отдельно для каждого item;
- не на весь order фиксированной ставкой.

---

## Protection Plan Logic

Protection Plan is the current product term. Insurance-related field names may remain only for legacy compatibility.

Quote Draft offers a protection rate per item: 0%, 2.5%, 5%, or 10%. The variable charge is the sum of each item's declared value multiplied by its selected rate. Positive rates retain the existing Full Coverage fixed fee once per order. The rate shown in the calculation trace is weighted by covered declared value when the rates differ. Drafts without an explicit rate continue to use their legacy coverage settings.

Basic Liability:
- включён по умолчанию.

Дополнительно:
- Full Coverage;
- declared value impact.

Current Cost Breakdown status:

- Protection Plan / Insurance is visible in Component Margin Treatment.
- Margin treatment is not production-approved.
- Current production behavior shows it as included in service cost / financial reporting, not separately marked up in the production formula.

## Damage Surcharge Logic

Damage Surcharge / Damage Reserve is visible in Component Margin Treatment.

Current production status:

- margin treatment is not production-approved;
- current production behavior shows it as included in service cost / financial reporting;
- it is not separately marked up in the production formula.

## Broker Fee Treatment

Broker Fee is a deduction / commission and is not treated as an operational cost stage.

Gross margin is calculated after broker fee deduction. Broker Fee Amount and Reconciliation Delta are separate audit values in Cost Breakdown.

Broker Fee does not receive separate stage margin because it is not a service stage.

---

## Storage Logic

Storage рассчитывается:
- по item;
- по storage days.

---

# 14. Markup / Pricing Logic

Markup / pricing logic applies after:
- operational cost;
- additional charges.

---

## Markup / Pricing Logic Formula

Formula is documented in the generated Formula Catalog.
This document does not duplicate executable formula text.

---

## Pricing Variables

Pricing may depend on:
- route type;
- operational complexity;
- dedicated delivery;
- business rules.

---

# 15. Discount Logic

Discount применяется после margin.

---

## Discount Sources

```text
Manual Discount
VIP Customer
Operational Promotion
Sales Override
```

---

## Ключевое правило

Discount:
- не должен ломать operational profitability;
- должен быть auditable.

---

# 16. Rounding Logic

После расчёта final raw price применяется rounding rule.

---

## Текущее правило

```text
UP to nearest $10
```

---

## Rounding Formula

Formula is documented in the generated Formula Catalog.
This document does not duplicate executable formula text.

---

# 17. Final Estimate

После всех calculations формируется:

```text
Final Rounded Estimate
```

---

## Estimate содержит

```text
Operational Cost
Additional Charges
Margin
Discount
Rounded Final Price
```

---

# 18. Snapshot Creation

После generate estimate создаётся immutable snapshot.

---

## Snapshot включает

```text
Customer Snapshot
Route Snapshot
Items Snapshot
Variables Snapshot
Formula Version
Calculation Components
Final Rounded Price
```

---

## Ключевое правило

```text
Historical estimates
не должны пересчитываться
после изменения variables.
```

---

# 19. Recalculation Rules

## Draft

Draft:
- editable;
- recalculated dynamically.

---

## Estimate

Estimate:
- immutable;
- frozen snapshot.

---

## Правильный flow

```text
Estimate change request
↓
Create New Draft
↓
Recalculate
↓
Generate New Estimate
```

---

# 20. Edge Cases

## Case 1 — Fragile Oversized Item

Влияние:
- increased effective volume;
- higher handling complexity;
- additional helper risk.

---

## Case 2 — Old Apartment + Stairs

Влияние:
- higher labor cost;
- increased crew requirement;
- access surcharge.

---

## Case 3 — Warehouse Delivery

Влияние:
- reduced unloading complexity;
- reduced labor cost.

---

## Case 4 — Additional Helper

Правило:

```text
Minimum billable time = 2 hours
```

---

## Case 5 — Mixed Order

Пример:

```text
1 fragile item
+
9 regular boxes
```

Item-level logic должна:
- рассчитываться отдельно;
- не применять fragile coefficient ко всему order.

---

# 21. Основные архитектурные правила

## Rule 1

```text
Pricing logic принадлежит pricing engine.
```

---

## Rule 2

```text
Frontend не хранит business formulas.
```

---

## Rule 3

```text
Estimate immutable.
```

---

## Rule 4

```text
Draft editable.
```

---

## Rule 5

```text
Order/eBOL
не изменяют estimate pricing.
```

---

## Rule 6

```text
Additional charges
не должны дублировать
operational stage cost.
```

---

# 22. Целевая backend архитектура

Целевая архитектура pricing engine:

```text
Frontend UI
↓
API Layer
↓
Pricing Engine
↓
Variables Service
↓
Snapshot Service
↓
Database
```

---

# 23. Назначение документа

Документ фиксирует:
- sequencing pricing logic;
- ownership calculations;
- business calculation flow;
- pricing governance;
- snapshot rules;
- foundation backend architecture.

Основная задача:
- предотвратить хаотичную реализацию formulas;
- обеспечить consistent pricing;
- обеспечить auditability;
- сохранить explainable pricing structure.
