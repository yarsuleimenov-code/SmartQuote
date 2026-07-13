# Broker Compact UI Foundation

Status: CURRENT domain source. Owner: Broker Product / Frontend.

## Scope

This foundation defines the accepted UI model for Broker Calculator working pages:

- Quick Quote — implemented reference;
- Full Quote;
- My Drafts;
- My Estimates;
- Cost Breakdown.

Estimate Document is excluded. It is a customer-facing document and must retain document-oriented density and presentation.

For a local Broker UI task, read this document and the affected HTML/JS files. Do not load `current-state.md`, pricing architecture, or historical UI audits unless the task changes cross-domain state or business behavior.

## Accepted Layout and Density

- Compact page header; no large informational intro-card.
- Desktop workspace: main content plus a `360px` sticky summary.
- One level of white surface containers on the page background.
- Section gap: `12px`.
- Section padding: `12–16px`.
- Controls: `36px` high.
- Border radius: `7–8px`.
- Section headings: `14–16px`.
- Labels: `12px`, semi-bold, readable contrast, normal casing.
- Repeating entities use compact rows rather than cards inside cards.
- One add button in the section header.
- Warnings are inline; a single warning line does not receive a large card.
- Secondary explanations and detail groups are collapsible.
- One visually primary CTA for the current workflow stage.
- Below `1280px`, the workspace becomes one column and sticky summary positioning is disabled.

The implemented Quick Quote classes `.qq-field`, `.qq-control`, `.qq-surface`, its two-column workspace grid, compact item-row renderer, and sticky summary are the accepted implementation reference. They define the pattern, not a requirement to copy page-local CSS. Before migrating another page, extract or reuse shared styling through the smallest maintainable mechanism available.

## CTA Rules

Action hierarchy is based on the user's next decision:

1. **Primary** — next main workflow action.
2. **Secondary** — alternative transition.
3. **Tertiary** — save or supporting action.

Do not introduce multiple competing primary buttons, different labels for the same action, duplicate Add item actions, or internal architecture terms in broker-facing copy.

Accepted broker-facing term: **Generate Estimate**. Do not expose **Snapshot** as the main UI label.

## Page Patterns

### Full Quote

```text
Compact Header
Form Sections
Sticky Calculation Summary
Inline Validation
```

Keep required inputs immediately scannable. Place optional and advanced inputs in clearly named collapsible groups without changing pricing behavior.

### My Drafts

```text
Compact Header
Search / Filters Toolbar
Dense Table
Row Actions
```

The primary row action continues the quote. Secondary actions remain compact and must not turn each record into a large card.

### My Estimates

```text
Compact Header
Filters
Dense Table
Preview / Breakdown Actions
Status Badges
```

Preview and Breakdown are the fast visible actions. Less frequent actions belong in a compact row action menu.

### Cost Breakdown

```text
Compact Header
Financial Summary
Tabs or Collapsible Sections
Sticky Key Metrics where useful
```

Preserve financial readability. Do not force form-level density onto large audit tables or financial explanations.

### My Bonus

```text
Compact Header
Period Control
Dense Monthly KPIs
Tier Progress
Dense Contribution Table
Collapsed Methodology
```

My Bonus uses the compact visual foundation but remains a synthetic compensation wireframe. It must not imply approved payroll policy, real broker identity, or integration with pricing and estimate storage.

## Anti-patterns

Do not use:

- large informational intro-cards;
- cards inside cards without a functional reason;
- excessive pale-gray background panels;
- large empty price states;
- a large standalone block for one warning line;
- duplicated CTAs;
- two add buttons for the same entity;
- long pages with no grouping of secondary information;
- copied inline CSS on every migrated page.

## Migration and QA

Migrate one page at a time. Preserve page URLs, business logic, pricing, storage, data models, and workflow contracts. Browser QA is required for each migrated page at desktop and below the `1280px` breakpoint, including primary interaction, console errors, overflow, focus states, and sticky-to-stacked behavior.

Quick Quote P0 is the accepted visual and interaction baseline; its current pricing, storage, transfer logic, and compact item-row behavior must remain unchanged unless separately approved.
