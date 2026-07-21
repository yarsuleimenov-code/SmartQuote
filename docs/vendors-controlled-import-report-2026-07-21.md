# Vendors controlled Preview import — 2026-07-21

Status: RELEASE APPROVED. Controlled Preview import and 13/13 dry-run checks are accepted as sufficient for Production promotion and merge.

## Execution

- Apps Script deployment: `AKfycbzdMfVAVjhod1ZgWAxDjFjAxF09ZFI-KlD6m_V-OonvhPudToy5bIaU4h0jGD6ORtv3`.
- Production endpoint: `https://script.google.com/macros/s/AKfycbzdMfVAVjhod1ZgWAxDjFjAxF09ZFI-KlD6m_V-OonvhPudToy5bIaU4h0jGD6ORtv3/exec`.
- Target workbook: [SmartQuote Vendors Preview Target 2026-07-21](https://docs.google.com/spreadsheets/d/1BjRR03mVOr-zvvdZ7wMxF5p8lMPU42k1MLvrrjSHI-Y/edit).
- Independent pre-deploy copy: [SmartQuote Vendors Preview snapshot](https://docs.google.com/spreadsheets/d/1JxymxG4Nr9nicTLQaSrhIa593OSomFW-OCkboSNqUsg/edit).
- Import rollback snapshot: `vendors-preimport-20260721110148-8b7d1320`, status `READY`.
- Import directory version: `vendors-import-20260721110201116-49131930`.
- Mapping digest: `sha256:956c9ad9a3fcca4b44f052744b68c0ff606a05a200afe4a8fbe15425eb8fff39`.
- Final Preview: [Vendors & Purchasing](https://6d7b88f0.smartquote-x9y.pages.dev/vendors.html).

## Imported business data

| Entity | Total | Active / Approved | Inactive |
| --- | ---: | ---: | ---: |
| Categories | 5 | 5 | 0 |
| Catalog items | 84 | 84 | 0 |
| Vendors | 54 | 34 | 20 |
| Offerings | 113 | 89 | 24 |
| Contacts | 52 | 35 | 17 |
| Lists | 1 | 1 | 0 |
| Lineage rows | 275 | 275 preserved | 0 lost |

Detailed Mapping decisions remain 30 `Correct`, 17 `Keep inactive`, and 1 `Exclude`. Business Questions remain Q-01–Q-21 `Correct`, Q-22 `Merge`. No offering was automatically marked preferred.

## Reconciliation

- Counts match the approved payload.
- Stable IDs are unique; cross-entity stable-ID conflicts: 0.
- Orphan item categories, offerings, contacts, and list items: 0.
- Unique row-level lineage: 275/275; non-preserved content rows: 0.
- `For new vehicle`: 10/10 items; `ELD`: one catalog item and linked once to the list.
- Public payment references are excluded.
- Audit contains the controlled import plus CRUD/archive QA events.
- One technical vendor `vnd_qa_controlled_import` was created for CRUD QA and left archived. It is excluded from the 54 business-vendor total and from public reads.

## QA

- Backend: create, stale-write rejection, archive, Admin archived read, restore, and final archive passed.
- Viewer read excludes archived records; Admin read includes them.
- Desktop Preview: live backend, Products/Services/Vendors/Lists, `insurance` search, multiple alternatives, stale warnings, contacts, website/email/phone/address actions, and `For new vehicle` passed.
- Mobile Preview at 390×844: live backend, search, detail drawer, zero horizontal page overflow, and stale warnings passed.
- Security, Item Catalog, repository fallback/conflict, pricing baseline/config/rules, fuel pricing, formulas catalog, and public-demo regression scripts passed.

## Remaining risks and decisions

- All 113 offerings remain `preferred = false`; the first available offering is shown as the table summary but is not labelled Preferred.
- Apps Script cold reads take roughly 7–11 seconds; Viewer loading timeout is 15 seconds. This is an accepted, non-blocking technical limitation for this release.
- The prototype has reliable Viewer/Admin separation only. Editor remains intentionally disabled.
- Prices or verification dates missing from the source show `Quote required` and stale/never-verified warnings.
- Inactive vendors and offerings were not activated.

## Gate

Production promotion and merge were approved on 2026-07-21 based on the accepted Preview import and 13/13 dry-run checks. The Production endpoint is fixed to the deployment and target workbook listed above. Keep rollback snapshot `vendors-preimport-20260721110148-8b7d1320` in `READY` state. Do not activate inactive records or assign preferred offerings automatically.
