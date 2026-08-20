# Contact Directory

Status: WORKING READ-ONLY PREVIEW. Owner: BA / Operations. Updated: 2026-08-20.

## Purpose and scope

`contacts_directory.html` separates contact lookup from product purchasing and supplier-offer comparison. The public Beta opens as one complete contact table: organization, person, role, all contact methods, category, branch and status are visible without selecting a card. Search covers contact, organization, category, email, phone and other normalized methods; branch, category and status filters narrow the same table. It does not change `/vendors`, `/vendors_new` or production workbooks and does not require Admin Login.

The working source is [Contacts and Vendors new](https://docs.google.com/spreadsheets/d/1ldzI3X7tTe2eG7FejY-f18yRDAvD1-a3C60fQydkTQo/edit). BA edits the workbook directly during the temporary 2–4 month stage.

Out of scope: products, prices, supplier comparison, Preferred, Best price, purchasing requests, approvals, orders, payments and frontend CRUD.

## Normalized model

| Entity | Grain |
| --- | --- |
| Organizations | One company or organization |
| Contacts | One person or functional contact |
| ContactMethods | One email, phone, website, form or other method |
| Branches | One governed operating branch |
| ContactBranches | One contact-to-branch relationship |
| Categories | One governed business-need category |
| OrganizationCategories | One organization-to-category relationship |
| UserBranchAccess | One user-to-branch role assignment; intentionally empty |
| DataReview | One unresolved data-quality or visibility issue |

Stable IDs are protected with warning ranges. Finite statuses, roles, channels and visibility values use native table dropdowns. Records are archived instead of deleted.

## Migration snapshot

- 67 organizations;
- 79 normalized contacts;
- 117 public contact methods;
- 3 branches: NJ1, CA1 and CA2;
- 15 explicit contact-branch mappings;
- 62 organization-category mappings;
- 84 open Data Review issues: 64 missing visibility assignments, 9 missing contact methods and 11 missing category assignments;
- 2 source rows containing payment handles excluded.

Contact people were reconstructed from the prior method-level row sequences. Names and roles are stored on `Contacts`; email, phone, website and other channels remain separate `ContactMethods`. Known multi-person sequences such as 1stDibs, Engine.com, Incenter, Integrity Coverage Group, Lockton and independent helpers were explicitly separated to avoid assigning one person's method to another person. Ambiguous or missing methods remain visible in Data Review instead of being invented. Organizations inherit categories from governed offering-to-item relationships. Branch mappings are reused only when the source explicitly links an offering to a branch.

## Visibility rules

The accepted policy is fail-closed:

1. Admin preview sees every non-archived contact.
2. Branch viewer requires one explicit branch.
3. `ALL_BRANCHES` is visible to any authorized branch.
4. `ASSIGNED_BRANCHES` requires a matching `ContactBranches` row.
5. `ADMIN_ONLY` is hidden from branch viewers.
6. Missing branch mapping becomes `ADMIN_ONLY` plus a Data Review issue.
7. Data Review is Admin-only in the preview.

Current limitation: the directory is bundled in browser JavaScript and the role/branch controls are a UX demonstration, not authorization. Production access requires trusted identity plus server-side filtering before response and cache creation.

The deployed route and bundled snapshot are public. NJ1/CA1/CA2 controls demonstrate filtering only and must not be treated as row-level authorization.

## Implementation

- `contacts_directory.html` — separate preview route;
- `js/navigationConfig.js` — public Beta item in Knowledge Base;
- `assets/contact-directory.css` — page-specific layout using shared SmartQuote tokens and components;
- `js/contactDirectoryData.js` — confirmed read-only snapshot;
- `js/contactDirectoryModel.js` — search, relationships and visibility rules;
- `js/contactDirectoryRepository.js` — GET-only remote/cache/bundled loading;
- `js/contactDirectoryPage.js` — unified searchable contacts table;
- `tools/smoke_test_contact_directory.js` — model, security-rule and route regression checks.

The page reuses the Operational Tower sidebar, SmartQuote header, slate/teal tokens, search controls, table, states, source footer and responsive breakpoints. Organization cards, contact cards, section tabs, role preview and Data Review were intentionally removed from the public screen to keep lookup direct. Data Review remains in the normalized source for BA maintenance and smoke validation.

## Acceptance gates

- BA resolves or explicitly approves branch/category review rows.
- A trusted user identity is available.
- The backend filters by role and branch before returning records.
- Network responses and caches contain no unauthorized contacts.
- NJ1/CA1/CA2 access scenarios pass in browser.
- Product acceptance confirms whether public contact visibility remains acceptable.
