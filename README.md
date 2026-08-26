# Logistics Pricing Calculator

Working test-mode SmartQuote MVP and visual/technical specification for future production development.

Проект описывает broker-first workflow для interstate-перевозок мебели, fragile cargo, full service delivery, estimate generation, invoice/order lifecycle и будущего eBOL/POD workflow.

---

# Current MVP Status

The project has progressed beyond a static wireframe. It is currently a localStorage-based SmartQuote MVP for test-mode broker workflow validation.

Current implemented baseline:

- working broker quote flow from Quick Quote / Full Quote to Estimate Document;
- local JavaScript pricing calculation aligned with accepted business test cases;
- multiple local drafts and generated estimate snapshots;
- Financial Output Contract v3 as the canonical financial UI/audit source;
- Cost Breakdown v3 with Price Storyline, Price Composition, Financial Health, CEO Preview Route Economics audit, Stage Economics, Component Margin Treatment, Actual vs Quoted Financial Review, and Financial Audit;
- Actual Financial Contract and Quoted vs Actual variance contract;
- Actual Financial Review UI with browser QA passed;
- Lifecycle Map redesigned as a Quote -> Estimate -> Invoice -> Order -> eBOL -> Completed architecture reference;
- Pricing Admin Google Sheets layer for audit / backup experiments;
- runtime-driven Variables screen with Save Variables intentionally disabled;
- Fuel Prices and runtime Vehicles participate in calculation;
- ZIP Coverage, warning/readiness presentation, vehicle depreciation audit fields, and special requirement warnings are available for review without changing AS-IS pricing;
- backend migration, production security hardening, and governed Save Variables are not enabled yet.

Historical repository checkpoints (retained for traceability; not Current HEAD):

```text
Implementation checkpoint: bae823023d0c5f526dc2749d20ef0ba7c851e2e9
Documentation synchronization checkpoint: 344a0205029e796ebd14a9594e1e3f9dfd431cc8
Historical repository checkpoint: aebae86f3accaa5bd8322a2a6fa32d15a7157c88
```

Active formula version:

- AS-IS local calculator baseline remains the executable pricing source.
- Production pricing is active for customer price.
- Route Economics v1 and v2 are `SHADOW COMPARISON` only.
- CEO Preview Route Economics is an audit/shadow Cost Breakdown layer only. It does not change production quote price, estimate generation price, or customer-facing estimate document price.
- Confirmed control values with approved global `35%` markup: Production `1510`, Route Economics v1 `1780`, Route Economics v2 `1640`, `routeEconomicsActivationMode = SHADOW`.
- Other TO-BE formula outputs remain audit-only until a single Formula ID block is approved, implemented, and UAT-tested.

Current limitations:

- Actual Trip Data is integrated as a frozen prototype with mock data; production input and lifecycle workflows are not implemented.
- Mapping actual form inputs into `actualFinancialRecord` is not implemented.
- Actual record persistence workflow is not implemented.
- External actual-data integrations are not implemented.
- Product Owner-approved stage revenue allocation, Route Economics activation, branch accounting, and payroll use are not implemented.
- Protection Plan / Insurance and Damage Surcharge margin treatment is visible in Cost Breakdown, but it is not production-approved and is not separately marked up in the production formula.
- SmartQuote `main` includes the frozen prototype route `actual-trip.html` and `js/actualTrip.js`; `docs/logistics-project-bootstrap/**`, persistence, and real integrations are not included.

Current documentation source:

- [Documentation Index](./docs/README.md) — canonical entry point and task-specific context packs.
- [Current State](./docs/current-state.md) — source of truth for implemented components, active pricing mode, domains, and limitations.
- [Financial Output Contract v3](./docs/calculator-pricing-sprint-2026-07-06/financial-output-contract-v3.md) — implemented canonical financial output contract.
- [Cost Breakdown v3](./docs/calculator-pricing-sprint-2026-07-06/cost-breakdown-v3.md) — implemented contract-only financial UI.
- [Actual Financial Contract v1](./docs/calculator-pricing-sprint-2026-07-06/actual-financial-contract-v1.md) — implemented actual financial overlay contract.
- [Actual Financial Review UI v1](./docs/calculator-pricing-sprint-2026-07-06/actual-financial-review-ui-v1.md) — implemented Actual vs Quoted UI.

---

# Source of Truth Hierarchy

Use this order when resolving conflicts:

1. **Executable runtime** — `js/calculator.js`, `js/variables.js`, `js/pricingConfig.js`, and runtime reference helpers define the active MVP calculation behavior.
2. **Runtime contracts** — `js/calculationContract.js`, `js/formulaTrace.js`, and estimate snapshot fields expose audit-only TO-BE outputs around the active calculator.
3. **Generated artifacts** — `js/formulaMasterData.js`, `js/operationalMasterdata.js`, `js/coverageZipData.js`, and `js/zoneZipMap.js` are derived files used by UI/reference screens.
4. **Normalized formula sources** — `docs/formula-spec/normalized/*`, AS-IS/TO-BE formula CSVs, and generator scripts are the canonical planning source for Formula ID, variable, reference, and dependency mapping.
5. **Approval workbooks** — `docs/formula-spec/*.xlsx` and `outputs/masterdata-normalization/*.xlsx` are CEO/CFO/business review artifacts.
6. **Historical documentation** — older handoff notes, workbook extracts, and analysis files provide context but do not override executable runtime or normalized sources.

If runtime behavior and documentation disagree, treat smoke-tested runtime behavior as the current truth and update documentation before implementing new Formula Sprint work.

---

# Generated Artifacts Rules

- Do not edit generated JavaScript files manually.
- Change the source CSV/workbook or generator script first.
- Regenerate derived files with the relevant tool, for example `node tools/build_formula_catalog.js` or `node tools/build_operational_masterdata.js`.
- Generated files are derived artifacts; review them in diffs but do not treat them as independent source of truth.
- If a generated output needs a manual hotfix, document why the generator cannot produce the required result before changing anything.

---

# Formula Sprint Guardrails

- Implement one Formula ID block per change.
- Use a separate commit for each formula block.
- Do not mix Formula Sprint changes with unrelated UI, storage, navigation, or copy changes.
- Every price-impact change requires a `formulaVersion` bump.
- Every price-impact change requires explicit UAT cases and smoke tests.
- Existing frozen estimates must remain immutable and auditable.
- Audit-only contract outputs must stay marked as no price impact until the related formula block is approved.
- Do not broadly refactor `js/calculator.js`; make the smallest targeted change needed for the approved Formula ID.

---

# Важное предупреждение

Этот репозиторий является **test-mode MVP / visual technical specification**, а не production-ready реализацией.

Текущий код используется для демонстрации:

- workflow брокера;
- структуры экранов;
- UX quote creation;
- customer-facing estimate;
- pricing breakdown concept;
- draft / estimate / invoice / order / eBOL lifecycle;
- ожидаемых сущностей и полей;
- направления для будущей backend architecture.

В текущем коде используются:

- accepted local JavaScript pricing logic;
- runtime pricing variables and vehicle references;
- localStorage drafts and frozen estimate snapshots;
- generated ZIP coverage reference data;
- mock/demo data on future operational screens;
- visual placeholders for invoice, order, eBOL, and other future production functions.

Static values on future/reference screens must not be treated as production logic. Current executable pricing behavior is implemented in JavaScript and remains a test-mode UAT baseline rather than a production backend engine.

Production implementation должна строиться отдельно и включать:

- backend pricing engine;
- quote draft persistence;
- estimate snapshots;
- validation;
- audit trail;
- PDF/export flow;
- backend storage;
- tested business formulas.

Перед началом production-разработки обязательно прочитать:

[DEVELOPER_HANDOFF.md](./docs/DEVELOPER_HANDOFF.md)

---

# Статус проекта

```text
Working Test-Mode MVP / Visual Technical Specification
```

Текущий репозиторий используется для:

- проектирования workflow;
- моделирования pricing logic на уровне visual/reference specification;
- согласования бизнес-логики;
- подготовки backend architecture;
- демонстрации operational concept;
- alignment между business / CEO / development;
- передачи production-команде визуального и технического направления.

Важно:

- Quick Quote, Full Quote, Drafts, Estimates, Cost Breakdown, Estimate Document, References Vehicles, Variables display, Storage Backup, and ZIP Coverage are functional MVP screens;
- invoice, order, eBOL, analytics, and automation remain future/reference screens;
- current calculations run locally in `js/calculator.js`;
- production pricing engine должен быть реализован отдельно;
- production formulas should move to a governed backend/service layer;
- generated estimates use frozen snapshots and must not recalculate automatically.

---

# Основная идея системы

Калькулятор должен оставаться:

- простым;
- быстрым;
- интуитивным;
- удобным для ежедневной работы брокеров.

Брокер должен:

- создать quote;
- указать customer data;
- указать pickup/delivery route;
- добавить shipment items;
- указать access conditions;
- получить estimate;
- отправить клиенту customer-facing price.

Сложность должна находиться:

- внутри pricing engine;
- в backend services;
- в operational workflows;
- в versioned pricing variables;
- в snapshot architecture.

Брокер не должен:

- вручную рассчитывать стоимость;
- подбирать vehicle вручную;
- интерпретировать formulas;
- рассчитывать operational complexity;
- помнить все access/insurance/helper rules.

---

# Главный Workflow

```text
Broker UI
↓
Quote Draft
↓
Validation
↓
Pricing Engine
↓
Pricing Breakdown
↓
Estimate Snapshot
↓
Customer-Facing Estimate
↓
Invoice
↓
Order
↓
eBOL / POD
↓
Operational Execution
```

---

# Основные бизнес-цели

- уменьшение ручных расчетов;
- стандартизация pricing logic;
- ускорение создания quote;
- снижение pricing inconsistencies;
- централизация operational pricing;
- подготовка foundation для eBOL;
- переход к unified operational workflow;
- улучшение auditability estimate;
- разделение commercial layer и operational execution layer.

---

# Архитектурные принципы

## Broker-First Workflow

Основной workflow должен помещаться в один рабочий процесс:

```text
Route
↓
Items
↓
Access Conditions
↓
Quote Options
↓
Pricing Result
↓
Generate Estimate
```

Broker UI должен быть быстрым и понятным, но не должен содержать production pricing logic.

## Разделение слоев

```text
Calculator = commercial pricing layer
Orders/eBOL = operational execution layer
```

Calculator отвечает за:

- quote draft;
- pricing calculation;
- estimate;
- invoice foundation.

Operational layer отвечает за:

- order execution;
- pickup;
- delivery;
- item verification;
- photos;
- signatures;
- exceptions;
- POD;
- eBOL.

## Backend Pricing Engine

Pricing logic должна принадлежать centralized pricing engine.

Целевая архитектура:

```text
User Input
↓
Validation
↓
Pricing Engine
↓
Calculation Result
↓
Snapshot
↓
UI Display / Estimate Document
```

Frontend не должен хранить:

- production formulas;
- pricing rules;
- business calculations;
- margin logic;
- insurance logic;
- route cost allocation logic.

---

# Snapshot Integrity

Каждый generated estimate должен фиксировать immutable snapshot:

```text
Customer Data
Route Data
Items
Access Conditions
Quote Options
Variables Snapshot
Formula Version
Pricing Breakdown
Final Rounded Price
Generated Document Metadata
```

Historical estimates не должны автоматически пересчитываться после:

- изменения pricing variables;
- изменения fuel rates;
- изменения formula version;
- изменения margin rules;
- изменения route allocation logic.

Если quote меняется после отправки estimate клиенту, должна создаваться:

- новая estimate version; или
- reopened draft на основе предыдущего estimate.

---

# Основные экраны

## index.html

Главный рабочий экран брокера.

Содержит:

- customer info;
- ZIP-based route;
- items table;
- access conditions;
- quote options;
- estimate summary;
- Generate Estimate action.

Назначение:

- быстрое ежедневное создание quote.

Production-команда должна реализовать:

- real QuoteDraft state;
- item CRUD;
- validation;
- recalculation through pricing engine;
- autosave;
- estimate snapshot generation.

---

## breakdown.html

Экран pricing breakdown и audit calculations.

Содержит:

- operational cost structure;
- additional charges;
- margin logic;
- rounding logic;
- pricing explanation.

Назначение:

- auditability;
- transparency;
- CEO/dev review;
- проверка расчетной структуры.

Production-команда должна реализовать:

- read-only breakdown из pricing engine;
- formula version;
- variables snapshot reference;
- component-level cost explanation.

---

## estimate-document.html

Customer-facing estimate document.

Содержит:

- estimate ID;
- customer details;
- route;
- shipment items;
- pricing summary;
- liability/protection language;
- key terms;
- customer acceptance;
- print/save PDF flow.

Назначение:

- показать, как должен выглядеть customer-facing estimate.

Production-команда должна реализовать:

- generation from EstimateSnapshot;
- PDF artifact generation или controlled print/PDF flow;
- document versioning;
- legal text ownership;
- generated_at/generated_by metadata.

---

## drafts.html

Управление quote drafts.

Назначение:

- открыть незавершенный draft;
- продолжить работу;
- duplicate draft;
- удалить/архивировать draft.

Production-команда должна реализовать:

- backend persistence;
- broker ownership;
- autosave;
- search/filter/sort;
- pagination;
- soft delete.

---

## estimates.html

История generated estimates.

Назначение:

- view sent estimates;
- track statuses;
- reopen draft;
- send again;
- convert to invoice/order.

Production-команда должна реализовать:

- estimate lifecycle;
- versioning;
- expiration;
- customer view tracking;
- conversion workflows.

---

## invoices.html

Будущий invoice workflow.

Назначение:

- invoice generation;
- payment tracking;
- payment provider integration.

Production-команда должна реализовать:

- Invoice entity;
- payment status;
- invoice document;
- payment link;
- Stripe/Square or selected provider integration.

---

## orders.html

Будущий order workflow после approved estimate.

Назначение:

- operational execution;
- dispatch workflow;
- order lifecycle.

Production-команда должна реализовать:

- Order entity;
- conversion from Estimate;
- status transitions;
- route assignment;
- dispatch/operations integration.

---

## ebol.html

Operational execution screen.

Содержит:

- item verification;
- pickup/delivery statuses;
- photos;
- comments;
- signatures;
- exceptions;
- POD workflow.

Назначение:

- operational verification;
- proof workflow;
- future electronic BOL.

Production-команда должна реализовать:

- eBOL state machine;
- item-level pickup/delivery verification;
- photo upload;
- signature capture;
- exceptions workflow;
- POD/eBOL artifact generation.

---

## variables.html

Administrative pricing governance screen.

Содержит:

- pricing variables;
- fuel logic;
- operational coefficients;
- vehicle logic;
- stackability logic;
- helper rules;
- COI fees;
- crating/packaging variables.

Назначение:

- централизованное управление pricing configuration.

Production-команда должна реализовать:

- versioned PricingVariables;
- permissions;
- audit log;
- activation timestamps;
- immutable variable snapshots for estimates.

---

## formulas.html

Документация formulas и pricing logic.

Назначение:

- documentation;
- development alignment;
- pricing governance;
- QA reference.

Production-команда должна реализовать:

- executable pricing formulas;
- unit tests;
- fixtures;
- edge-case coverage;
- versioned formula releases.

---

## references.html

Reference data area.

Назначение:

- operational reference tables;
- lookup values;
- route/pricing references.

Production-команда должна реализовать:

- source-of-truth reference data;
- admin editing;
- import/export;
- versioning.

---

## lifecycle.html

Visual lifecycle reference.

Назначение:

- показать переходы между draft, estimate, invoice, order, eBOL.

Production-команда должна реализовать:

- formal state machines;
- allowed transitions;
- role-based actions;
- audit events.

---

# Domain Entities

Production-система должна включать следующие основные сущности:

- QuoteDraft;
- QuoteItem;
- PricingVariables;
- PricingBreakdown;
- Estimate;
- EstimateSnapshot;
- Customer;
- Invoice;
- Order;
- eBOL.

Подробное описание сущностей находится в:

[DEVELOPER_HANDOFF.md](./docs/DEVELOPER_HANDOFF.md)

---

# Pricing Structure

## Operational Cost

```text
Operational Cost =
Pickup Stage
+
Interstate Stage
+
Delivery Stage
```

Operational Cost может включать:

- labor;
- mileage;
- fuel;
- handling;
- tolls;
- parking;
- access complexity;
- route allocation;
- driver cost;
- vehicle cost.

---

## Additional Charges

```text
Packaging
Crating
Storage
Protection Plan

Protection Plan is the current product term. Insurance-related field names may remain only for legacy compatibility.
Exclusive Delivery
Access Fees
COI Fees
Zone Fees
Extra Helpers
Priority Date
```

Additional charges должны рассчитываться отдельно от stage costs, чтобы избежать double counting.

---

## Effective Volume Logic

Система должна рассчитывать:

- physical volume;
- item total volume;
- total shipment volume;
- stackability coefficient;
- effective volume;
- total effective volume.

Fragile и non-stackable items могут увеличивать effective volume и влиять на:

- vehicle fit;
- operational pricing;
- crew requirement;
- manual review flag;
- required handling.

Точная coefficient logic должна быть подтверждена business stakeholders до production implementation.

---

## Helper Logic

Additional helpers:

- рассчитываются отдельно;
- имеют minimum billable time;
- должны зависеть от item weight, access conditions, handling complexity и manual override rules.

Crew requirement может определяться:

- весом;
- effective volume;
- access conditions;
- floor/stairs/elevator;
- long carry;
- fragile/non-stackable/crated flags;
- operational complexity.

---

## Final Price Logic

Conceptual target:

```text
Raw Final Price =
Operational Cost
+
Additional Charges
+
Margin
-
Discounts
```

```text
Rounded Final Price =
CEILING(Raw Final Price, 10)
```

Важно:

- это conceptual formula;
- production margin formula должна быть подтверждена отдельно;
- all formulas must be implemented in pricing engine;
- all formulas must be tested.

---

# Required Production Architecture

Production implementation должна включать:

- frontend application;
- backend API;
- pricing engine;
- database;
- validation layer;
- audit trail;
- PDF/export service;
- authentication;
- authorization;
- file storage;
- integration layer.

Минимальный backend scope:

- QuoteDraft persistence;
- QuoteItem persistence;
- PricingVariables versioning;
- pricing calculation endpoint;
- EstimateSnapshot generation;
- Estimate document generation;
- Drafts/Estimates history;
- Invoice conversion;
- Order conversion;
- eBOL/POD foundation.

---

# API Expectations

Production API should support:

```text
POST   /api/quotes
GET    /api/quotes/:id
PATCH  /api/quotes/:id
DELETE /api/quotes/:id

POST   /api/quotes/:id/items
PATCH  /api/quotes/:id/items/:itemId
DELETE /api/quotes/:id/items/:itemId

POST   /api/pricing/calculate
GET    /api/pricing/variables/current
POST   /api/quotes/:id/generate-estimate

GET    /api/estimates/:id
POST   /api/estimates/:id/send
POST   /api/estimates/:id/reopen-draft
POST   /api/estimates/:id/convert-to-invoice
POST   /api/estimates/:id/convert-to-order

GET    /api/invoices/:id
GET    /api/orders/:id
GET    /api/orders/:id/ebol
PATCH  /api/orders/:id/ebol
```

Pricing response should include:

- formula version;
- variables version;
- validation errors;
- validation warnings;
- pricing breakdown;
- final price;
- manual review flags.

---

# Структура репозитория

```text
/
├── index.html
├── breakdown.html
├── estimate-document.html
├── quick-quote.html
├── drafts.html
├── estimates.html
├── invoices.html
├── orders.html
├── ebol.html
├── formulas.html
├── variables.html
├── references.html
├── lifecycle.html
├── sidebar.js
├── README.md
│
└── /docs
    ├── architecture.md
    ├── entity-model.md
    ├── pricing-engine-flow.md
    ├── pricing-test-cases.md
    ├── operational-edge-cases.md
    ├── ebol-workflow.md
    ├── DEVELOPER_HANDOFF.md
    └── technical-roadmap.md
```

---

# Технологический стек

Текущий prototype:

- HTML;
- modular JavaScript;
- TailwindCSS CDN;
- Lucide Icons CDN;
- localStorage workflow persistence;
- Cloudflare Pages Functions for admin session and Google Sheets proxy;
- Google Apps Script integration for test-mode persistence/audit;
- Node-based smoke tests.

Текущий prototype не имеет:

- production backend/database;
- shared multi-user quote storage;
- production pricing service;
- production-grade authentication and authorization;
- CRM integration;
- PDF artifact generation;
- payment integration;
- production eBOL;
- production file storage;
- governed variable activation workflow.

Production implementation:

- должна строиться отдельно;
- должна использовать backend pricing engine;
- должна иметь database persistence;
- должна иметь validation;
- должна иметь audit trail;
- должна иметь controlled PDF/export flow;
- должна иметь tests for pricing formulas.

---

# Что пока НЕ реализовано

```text
Backend
Database
Production-ready pricing engine
Production-grade authentication and authorization
Shared multi-user storage
CRM integration
PDF artifact generation
Payments
Production eBOL
Backend autosave
Server-side validation
Production audit trail
Security hardening
Mobile production UX
```

---

# MVP Implementation Priorities

Recommended MVP priorities:

1. Pricing engine.
2. Quote draft persistence.
3. Estimate snapshot.
4. Item CRUD.
5. Validation.
6. Estimate document generation.
7. PDF/export flow.
8. Drafts and estimates list.
9. Basic invoice conversion.
10. Basic order conversion.
11. Basic eBOL/POD workflow.

MVP acceptance baseline:

- broker can create QuoteDraft;
- broker can add/edit/delete items;
- broker can save and resume draft;
- system validates required data;
- system calculates price through pricing engine;
- system returns explainable breakdown;
- broker can generate EstimateSnapshot;
- customer-facing estimate is generated from snapshot;
- sent estimate remains immutable;
- changes after sending create a new version or reopened draft;
- estimate can be converted into invoice/order.

---

# Open Business Questions

Before production implementation, business stakeholders must confirm:

- margin formula;
- fuel allocation;
- insurance/protection model;
- volume coefficient logic;
- interstate vs local pricing;
- payment terms;
- cancellation terms;
- quote expiration logic;
- minimum quote logic;
- manual approval thresholds;
- discount approval rules;
- legal language for estimates and liability.

---

# Реализованная документация

В `/docs` уже находятся:

- architecture.md;
- entity-model.md;
- pricing-engine-flow.md;
- pricing-test-cases.md;
- operational-edge-cases.md;
- ebol-workflow.md;
- technical-roadmap.md.

Дополнительно должен быть добавлен:

- DEVELOPER_HANDOFF.md.

Документация покрывает:

- pricing architecture;
- operational workflows;
- entity relationships;
- estimate lifecycle;
- edge cases;
- implementation roadmap;
- developer handoff expectations.

---

# Назначение репозитория

Репозиторий используется для:

- business validation;
- workflow architecture;
- operational modeling;
- pricing engine design;
- system specification;
- CEO/dev alignment;
- подготовки backend architecture;
- передачи production-команде визуального ТЗ.

Этот repository should guide production development, but production development must not reuse static screen calculations as implementation logic.
