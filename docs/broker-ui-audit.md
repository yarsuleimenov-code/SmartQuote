# Broker Calculator Final UI Audit

Status: RELEASE SIGN-OFF COMPLETE. Audit date: 2026-07-12. Sign-off date: 2026-07-12. Scope: UI review only; no production code changed by the audit or sign-off.

## Executive Summary

The Broker Calculator redesign is materially consistent with `docs/broker-compact-ui-foundation.md`. Quick Quote, Quote Draft, My Drafts, My Estimates, and Cost Breakdown v4 use compact headers, reduced section gaps, one-level surfaces, dense controls, collapsed secondary content, and clearer action hierarchy. Estimate Document remains an intentionally document-oriented customer artifact.

No P0 issue was found. All four P1 findings were closed by `af8b0dd1b4ac0fde99db89dbf40756129cb8ab49` and verified again on `d5ba633eba19ca903b55c68ca6c2ffdbf21e7fee` during final release sign-off. Broker Calculator UI is approved for the current release; remaining findings are non-blocking P2 consistency or maintainability improvements.

## Release Sign-off

- **Decision:** Approved. No open P0 or P1 Broker UI findings.
- **Tested main checkpoint:** `d5ba633eba19ca903b55c68ca6c2ffdbf21e7fee` (`Add Google Sheets payload v2 foundation`), which includes the P1 fix commit `af8b0dd1b4ac0fde99db89dbf40756129cb8ab49`.
- **Responsive gate:** all six Broker pages passed at 1440, 1280, 1024, and 600 px without page-level horizontal overflow.
- **Workflow gate:** Quick Quote Save Draft -> Convert to Full Quote -> Quote Draft preserved lead and item data; Generate Estimate, Preview, Breakdown, and existing route contracts remain covered by smoke tests.
- **Access gate:** Open Cost Breakdown and Preview eBOL are visible without admin login. Google Sheet Payload retains its separately governed visibility.
- **Document gate:** Estimate Document mobile screen layout fits 600 px; its independent print media contract remains present and unchanged.
- **Runtime gate:** no application console errors or missing local assets. The existing Tailwind CDN development warning remains non-blocking.

## Audit Evidence

- Pages: `quick-quote.html`, `index.html`, `drafts.html`, `estimates.html`, `breakdown.html`, `estimate-document.html`.
- Viewports: 1440, 1280, 1024, and 600 px.
- States: empty, populated, unsupported-route warning, filtered-empty, source-aware financial review, collapsed/expanded secondary blocks.
- Navigation: every page reports the correct `aria-current="page"`; responsive sidebar is off-canvas at 600 px and exposes a 40x40 `Open navigation` button.
- Console: no application errors on the six audited routes. The existing Tailwind CDN development warning is non-blocking.
- Assets/routes: no missing local references or HTTP 404s.

## What Already Meets the Foundation

- Compact page headers are present on all broker working pages; large intro cards are removed.
- Quick Quote and Quote Draft use main-content plus 360px summary on desktop and stack below 1280px.
- Form controls are predominantly 36px; visible interactive targets are at least 24px.
- Quick Quote and Quote Draft have one Add item action per section.
- Access Conditions, backup panels, notes, Cost Breakdown drill-down, and secondary metrics use disclosure patterns.
- My Drafts and My Estimates use compact toolbars, dense tables, concise empty states, status badges, and overflow actions.
- Cost Breakdown v4 has compact executive hierarchy, accessible tabs, keyboard navigation, horizontal tab overflow, and print disclosure.
- Estimate Document keeps its approved customer-document hierarchy and has no console or asset regression.
- No duplicate DOM IDs or unused hidden intro-card markup were found in the audited pages.

## Findings

### BUI-01 — Quote Draft mobile page overflow

- **Status:** Closed in `af8b0dd`; verified at 1440 / 1280 / 1024 / 600 during release sign-off.

- **Page:** `index.html`
- **Problem:** At 600px the document is 762px wide for a 585px client viewport. Route/form and item content is clipped and the browser displays a page-level horizontal scrollbar.
- **Impact:** Mobile/tablet drawer users must pan the whole page to reach fields; this is a functional responsive regression.
- **Priority:** P1
- **Recommended fix:** Add a dedicated sub-1280 layout for Route/Customer fields and constrain every wide item/table element to its local `overflow-x-auto` container. Verify that header actions wrap without increasing document width.
- **Affected files:** `index.html`, optionally `tools/smoke_test_workflow.js` or a focused responsive test.

### BUI-02 — Estimate Document mobile page overflow

- **Status:** Closed in `af8b0dd`; screen-mode verified at 600 px and print media contract retained.

- **Page:** `estimate-document.html`
- **Problem:** At 600px the approved document renders at 794px wide for a 585px client viewport. Financial and shipment tables are clipped and require page-level horizontal panning.
- **Impact:** Customer-facing mobile review is difficult and PDF-preview content appears truncated on screen.
- **Priority:** P1
- **Recommended fix:** Preserve the approved document design, but add a non-print mobile viewport wrapper or responsive table strategy. Do not change document hierarchy, copy, or print dimensions.
- **Affected files:** `estimate-document.html`; visual regression coverage for screen and print modes.

### BUI-03 — Quick Quote duplicates the same workflow transition

- **Status:** Closed in `af8b0dd`; exactly one visible Convert to Full Quote action remains in the summary.

- **Page:** `quick-quote.html`
- **Problem:** `Convert to Full Quote` appears as a dark CTA in both the compact header and the summary action area.
- **Impact:** Two visually primary instances compete and contradict the foundation rule of one primary next action.
- **Priority:** P1
- **Recommended fix:** Keep the transition in the sticky/stacked summary, where result and readiness context are available. Retain only Save Draft in the header.
- **Affected files:** `quick-quote.html`, `js/quickQuote.js`, workflow smoke assertions.

### BUI-04 — Working Quote Draft actions retain obsolete admin visibility

- **Status:** Closed in `af8b0dd` for Cost Breakdown and eBOL. Google Sheet Payload remains intentionally separate from this finding.

- **Page:** `index.html`
- **Problem:** `Open Cost Breakdown`, `Preview eBOL`, and Google Sheet Payload still use `data-admin-only`. The current MVP rule states that only the Administration module is login-gated.
- **Impact:** Public brokers may lose working route/actions after navigation rendering even though the application access model is Public 8 / Admin 9.
- **Priority:** P1
- **Recommended fix:** Handle broker actions according to current public-route rules. Treat payload/debug disclosure separately from authentication if it should remain visually secondary.
- **Affected files:** `index.html`, navigation/access smoke coverage. Split payload disclosure into a separate task from Cost Breakdown/eBOL visibility.

### BUI-05 — Broker UI tokens remain page-local

- **Page:** Quick Quote, Quote Draft, My Drafts, My Estimates, Cost Breakdown v4.
- **Problem:** `.qq-*`, `.bq-*`, `.draft-*`, `.estimate-*`, and Cost Breakdown tokens are embedded in individual HTML files.
- **Impact:** Header heights, control behavior, radii, and responsive rules can drift; repeated future fixes cost more and violate the foundation instruction not to copy inline CSS per page.
- **Priority:** P2
- **Recommended fix:** Extract only accepted shared primitives—surface, control, label, compact header, toolbar, and breakpoint behavior—into one broker UI stylesheet. Keep page-specific layout rules local.
- **Affected files:** new shared broker stylesheet; `quick-quote.html`, `index.html`, `drafts.html`, `estimates.html`, `breakdown.html`.

### BUI-06 — Compact header rhythm varies across broker pages

- **Page:** Quick Quote, Quote Draft, My Drafts, My Estimates, Cost Breakdown v4.
- **Problem:** Desktop header heights range from 64px to 77px; at 600px Quick Quote grows to 113px and Cost Breakdown to 175px. Quick Quote also splits the title and `Fast Presales Flow` awkwardly.
- **Impact:** Cross-page navigation feels less stable and the first mobile viewport loses working space.
- **Priority:** P2
- **Recommended fix:** Define one compact header responsive pattern with a shared action-wrap rule. Keep page-specific metadata but align title, breadcrumb, and button rows.
- **Affected files:** shared broker stylesheet after BUI-05; page header markup only where required.

### BUI-07 — Dense list tables still scroll horizontally on wide desktop

- **Page:** `drafts.html`, `estimates.html`
- **Problem:** Fixed table minimum widths produce inner horizontal scrollbars even at 1440px when the sidebar is visible.
- **Impact:** Actions and trailing metadata are less discoverable despite sufficient desktop space.
- **Priority:** P2
- **Recommended fix:** Rebalance column widths and allow secondary text to wrap or truncate. Preserve local table scrolling below the desktop breakpoint.
- **Affected files:** `drafts.html`, `estimates.html`, `js/drafts.js`, `js/estimates.js`.

### BUI-08 — My Estimates exposes an unsupported future lifecycle status

- **Page:** `estimates.html`
- **Problem:** The Status selector includes `Converted to Invoice`, while Invoice/Order/eBOL actions are intentionally excluded from the current broker workflow.
- **Impact:** The UI implies a lifecycle transition that the page does not support.
- **Priority:** P2
- **Recommended fix:** Confirm product ownership of this historical status. If no persisted snapshots depend on it, remove it from selectable statuses while retaining safe rendering of legacy records.
- **Affected files:** `estimates.html`, `js/estimates.js`, estimates/workflow smoke coverage.

### BUI-09 — My Estimates explanatory notes use stale action terminology

- **Page:** `estimates.html`
- **Problem:** Collapsed Business Analysis Notes call the quick action `Preview HTML/PDF`, while the visible row action is `Preview`.
- **Impact:** Minor terminology inconsistency in secondary help content.
- **Priority:** P2
- **Recommended fix:** Rename the note entry to `Preview` and explain that it opens the frozen customer estimate suitable for HTML/PDF review.
- **Affected files:** `estimates.html` only.

## Cross-page Issues

- Responsive behavior is generally sound, but screen-level overflow protection is not enforced consistently.
- Shared compact tokens exist conceptually but not as a reusable implementation layer.
- Header action wrapping and height differ more than form/table density.
- Legacy role markup and future lifecycle terminology are the remaining product-model inconsistencies.

## Local Page Assessment

| Page | Assessment | Notes |
|---|---|---|
| Quick Quote | Release approved; P2 mobile header polish remains optional | Form, warnings, items, summary, CTA hierarchy, transfer, and drawer behave correctly |
| Quote Draft | Release approved at desktop and mobile | Access disclosure, summary stacking, actions, item-local overflow, and warning states work |
| My Drafts | Meets foundation | Empty/populated states, filters, backup, row actions, and notes are consistent |
| My Estimates | Meets foundation with P2 table/terminology issues | Preview, Breakdown, overflow actions, filters, and backup work |
| Cost Breakdown v4 | Meets CEO-oriented foundation | Tabs, Notes, responsive tab scrolling, source review, and print contracts pass |
| Estimate Document | Release approved; no redesign needed | Mobile screen layout and print contract are verified |

## What Does Not Require Change

- Estimate Document information architecture, typography direction, and print-oriented design.
- Pricing, storage, snapshots, financial contracts, Route Economics, Actual vs Quoted, or data models.
- Sidebar module structure, active-route detection, drawer target size, and public/admin module visibility model.
- Cost Breakdown v4 tab labels, ARIA relationships, keyboard behavior, print mode, and Russian Notes structure.
- My Drafts/My Estimates backup logic and collapsed Business Analysis Notes pattern.

## Recommended Atomic Backlog

Completed P1 work is retained above for traceability. The remaining backlog is:

1. **P2 — Extract accepted broker compact primitives into one stylesheet.** No markup redesign in the same task.
2. **P2 — Normalize compact header rhythm after shared tokens exist.** Keep individual workflow actions unchanged.
3. **P2 — Optimize My Drafts desktop table width.** No filter or storage changes.
4. **P2 — Optimize My Estimates desktop table width.** No lifecycle changes.
5. **P2 — Resolve `Converted to Invoice` status ownership.** Treat legacy compatibility as a product decision.
6. **P2 — Synchronize My Estimates Preview terminology.** Documentation/copy-only change.

Each backlog item is intentionally independent and should receive its own focused implementation and verification.
