# Vendors & Purchasing Directory

Status: FROZEN COMPLETED PROTOTYPE / NOT ACCEPTED FOR FURTHER DEVELOPMENT. Owner: Operations / Administration.

## Lifecycle decision (2026-08-14)

`/vendors` remains available as a technically working read-only MVP and historical implementation reference. Its current UX structure and supplier-selection logic were not accepted as the basis for further business development. Do not change this route, automatically reuse its screen structure, or extend it with requisition/order/payment workflows.

New discovery and implementation work continues independently in [Vendors_new](./vendors-new.md). Existing entities, data and API may be reused there only after field-level validation against the new comparison and status rules.

## Goal and boundary

User: an employee selecting a product or service and an approved vendor. Core question: what to buy, from whom, at what current price, in which region, and how to contact or order.

The MVP is a separate `vendors.html` screen. It does not change pricing, quotes, estimates, requests, approvals, inventory, payments, or accounting. The approved mapping from `Vendor list.xlsx` was imported into the release workbook on 2026-07-21. This historical data-release approval does not mean the page UX or business selection logic is approved for continued development.

Readiness criteria: searchable many-to-many directory, preferred and alternative offerings, vendor contacts, saved lists, archive visibility rules, role-separated writes, audit events, stale verification warning, and repeatable tests.

## Confirmed requirements

- One catalog item can have many vendor offerings; one vendor can have many offerings.
- Products and services share stable catalog identity but retain a `kind` discriminator.
- Vendor data is normalized once and referenced from offerings.
- Search covers item name, aliases, description, and vendor name.
- Default reads exclude archived records; Admin reads may include them.
- `Preferred`, `Approved`, `Backup`, `Blocked`, and `Inactive` are vendor statuses.
- `For new vehicle` is a saved list, not a product category.
- Price freshness is an offering attribute; the UI warns after 90 days or when never verified.
- Writes use the existing Admin session, optimistic directory version, server-generated IDs, and append-only audit events.

## Data model

| Entity | Stable ID | Key fields |
| --- | --- | --- |
| Category | `vcat_*` | name, kind, description, status |
| Catalog Item | `prd_*` / `svc_*` | kind, category, name, aliases, description, status, review status |
| Vendor | `vnd_*` | name, status, regions, website, email, phone, address, notes |
| Vendor Offering | `off_*` | item ID, vendor ID, preferred, price, currency, unit, terms, region, URL, verified date |
| Contact | `con_*` | vendor ID, name, role, email, phone |
| List | `lst_*` | name, description, item IDs |

All mutable records have `record_version`, timestamps, actor, and nullable `archived_at`. Display names are not identifiers. Physical delete is not supported.

## Storage and access

The implementation reuses the Item Catalog pattern:

```text
vendors.html -> VendorsDirectoryRepository -> /api/vendors-directory
-> authenticated Cloudflare Pages Function -> Pricing Admin Apps Script -> normalized sheets
```

- Viewer: active/non-archived read.
- Editor: reserved in the model; no trusted Editor authentication exists in the current prototype, so it is not granted by the UI.
- Admin: create, update, archive, restore, set preferred offering.
- Cache fallback and bundled preview data are strictly read-only.

This is consistent with the current SmartQuote prototype boundary; it is not production-grade RBAC.

## Controlled migration plan

1. Detect each sheet header and retain original row number and source comment.
2. Carry the last non-empty item/service name into continuation rows.
3. Create one catalog item per normalized business concept.
4. Normalize sellers/contractors into vendors; merge only exact or explicitly approved duplicates.
5. Create one offering for each meaningful item-vendor-price/terms combination.
6. Extract people, phones, emails, URLs, and addresses into contacts/vendor fields.
7. Normalize currency to ISO code, price to numeric, unit to controlled text, and phone to E.164 where unambiguous.
8. Preserve unparsed source text in `source_comment`; mark ambiguity as `Needs review`.
9. Convert `For new vehicle` into `lst_new_vehicle` and link items after item identity is approved.
10. Validate referential integrity, uniqueness, preferred-offering rules, and totals; then request business confirmation before any write.

## Controlled Preview import report

Source workbook sheets: `Services`, `Stationary`, `Packaging`, `Equipment`, `For new vehicle`. The source contains 326 physical rows. The approved mapping has 275 unique content-row lineage records.

| Metric | Result |
| --- | ---: |
| Physical source rows | 326 |
| Continuation rows requiring parent-row interpretation | 228 |
| Candidate catalog items before deduplication | 83 |
| Candidate offerings before normalization | 102 |
| Imported categories | 5 |
| Imported catalog items | 84 |
| Imported vendors | 54 |
| Imported offerings | 113 |
| Imported contacts | 52 |
| Imported lists | 1 |
| Imported lineage rows | 275 |
| Preferred offerings assigned | 0 |

The controlled import created rollback snapshot `vendors-preimport-20260721110148-8b7d1320`; its mapping digest is `sha256:956c9ad9a3fcca4b44f052744b68c0ff606a05a200afe4a8fbe15425eb8fff39`. Full execution evidence is in [Controlled Vendors import report](./vendors-controlled-import-report-2026-07-21.md).

## Disputed or missing data

- `Services` mixes service type, contractor, region, contact person, role, address, payment handle, and notes across continuation rows.
- Product sheets mix brand, seller, product variant, price, unit price, stock threshold, and comments; seller is often blank.
- `Packaging` contains free-standing URLs and recommendation phrases such as “best” or “don't buy” outside the formal header.
- Several prices have no verification date, exact URL, currency confirmation, tax/shipping treatment, or pack quantity semantics.
- Vendor status and preferred choice are usually not explicit in the source.
- Duplicate vendor naming (for example marketplace vs brand vs seller) needs business rules.
- Phone normalization may be unsafe when country/extension is absent.
- The transcript names insurance search variants but includes a likely transcription error (`after insurance`); taxonomy requires confirmation.
- Stale threshold is assumed to be 90 days for MVP.

## Migration approval gate

The Preview import gate is complete and the accepted Preview import plus 13/13 dry-run checks are sufficient for release. Production uses Apps Script deployment `AKfycbzdMfVAVjhod1ZgWAxDjFjAxF09ZFI-KlD6m_V-OonvhPudToy5bIaU4h0jGD6ORtv3` and workbook `1BjRR03mVOr-zvvdZ7wMxF5p8lMPU42k1MLvrrjSHI-Y`. Keep rollback snapshot `vendors-preimport-20260721110148-8b7d1320`; do not activate inactive vendors or assign preferred offerings automatically. Apps Script cold reads of roughly 7–11 seconds are an accepted, non-blocking limitation.
