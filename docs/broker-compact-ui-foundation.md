# SmartQuote Compact Desktop UI

Status: CURRENT domain source. Owner: Broker Product / Frontend.

## Scope

This reference covers the existing SmartQuote desktop screens. The supplied compact Quote Draft reference sets the visual density and hierarchy. [Shared CSS](../assets/prototype-baseline.css) provides the common palette, typography and controls. Keep each page's workflow, including the planning map, financial review tabs and catalog filters. The Estimate Document uses the shared style for its screen frame and actions and keeps its print layout.

The Operational Tower sidebar continues to use the existing registry and runtime. Its module order, links, labels, status and active state are controlled there. Refer to the [Navigation Foundation](./operational-tower-navigation-foundation.md) for that behavior.

## Accepted Layout and Density

- Compact page header; no large informational intro-card.
- Use an approximately `310px` sticky summary on Quote Draft. Other screens use a rail only when it supports their workflow.
- One level of white surface containers on the page background.
- Use a light neutral canvas, white surfaces, thin borders and a restrained teal action color. Keep warning and status colors meaningful.
- Use about `12px` between sections, `12–16px` for normal panels, and `32px` for standard controls.
- Use small corner radii, 5px for controls and 7px for panels. Use the shared font stack and visible keyboard focus.
- Section headings: `14–16px`.
- Labels: `12px`, semi-bold, readable contrast, normal casing.
- Repeating entities use compact rows rather than cards inside cards.
- Use one primary add action in the section header. A secondary text action can remain below a long editable table.
- Warnings are inline; a single warning line does not receive a large card.
- Secondary explanations and detail groups are collapsible.
- One visually primary CTA for the current workflow stage.

Use consistent table headers, filters, button hierarchy, selected tabs, and compact empty/error states. Scroll wide tables inside their panel. Preserve existing read-only, disabled, loading, and error feedback. Use the same desktop visual language for the Moving Quote prototype and other screen-specific forms.

## CTA Rules

Action hierarchy is based on the user's next decision:

1. **Primary** — next main workflow action.
2. **Secondary** — alternative transition.
3. **Tertiary** — save or supporting action.

Do not introduce multiple competing primary buttons, different labels for the same action, duplicate Add item actions, or internal architecture terms in broker-facing copy.

Accepted broker-facing term: **Generate Estimate**. Do not expose **Snapshot** as the main UI label.

## Page Patterns

### Broker Calculator modes

The Broker Calculator has four modes in one workspace. **Quote Draft** opens by default. **Quick Quote** uses the existing calculation form and transfer workflow. The sidebar has one entry for the workspace.

**Crate Calculator** previews outside crate geometry from dimensions in inches. Customer pricing is available through the link to the separate Zion calculator. **Moving** uses billable miles and total crew hours. The interstate modes also use the full shipment volume in cubic feet.

| Moving component | Calculation |
| --- | --- |
| Dispatch | The larger of $300 or $2 × billable miles for each applicable leg |
| Crew labor | Total billable crew hours × $150 |
| Interstate linehaul | Shipment volume × $3.50 for a shared truck or × $5.50 for a dedicated truck |

A direct local move has one truck dispatch. A local move via a warehouse has two billable legs. For an interstate move, include the direct pickup and delivery legs that belong to the estimate. A local direct move of 35 billable miles and four crew hours totals $900. Interstate with the same crew hours, legs of 35 and 200 miles, and 200 cu ft totals $2,000 shared or $2,400 dedicated.

### Full Quote

```text
Compact Header
Route / customer fields
Access Conditions table
Editable Items table with compact per-item details
Sticky Calculation Summary
Expandable quote options and audit details
```

Keep required inputs immediately scannable. Apply a common header to item units, dimensions, packaging and computed values. Keep protection, storage, handling and item actions near each row. Preserve input bindings, warning focus, pricing behavior and estimate/storage contracts.

### My Drafts

**Quotes**, **Crates**, and **Moving** have separate lists. Save a crate or moving draft from its calculator, then use **Continue** in its list to reopen the inputs. **New calculation** starts a separate draft. Crate and moving drafts use browser-local storage and are independent of Quote drafts and their backup.

```text
Compact Header
Search / Filters Toolbar
Dense Table
Row Actions
```

The primary row action continues the quote. Secondary actions remain compact and must not turn each record into a large card.

### My Estimates

**Quotes** opens by default. For **Crates** or **Moving**, use **Continue** in My Drafts and **Generate Estimate** in the calculator. Generation saves the current draft and opens a new read-only version in the matching list. Preview retains the original results even after editing or deleting the draft. Crates show geometry and handling only. Moving includes the charge breakdown. Both lists are browser-local and separate from Quote estimates and backups.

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

## Desktop QA

Verify changes at 1366 × 768, 1440 × 900 and 1920 × 1080. Desktop review covers control readability, wide-table scrolling confined to panels, focus, active navigation, primary workflows and console errors. The product scope for this visual standard is desktop and laptop use.
