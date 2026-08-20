const fs = require("fs");
const vm = require("vm");

function assert(value, message) {
  if (!value) throw new Error(message);
}

const context = { window: {}, console, Date, Intl, URLSearchParams };
vm.createContext(context);
vm.runInContext(fs.readFileSync("js/vendorsNewData.js", "utf8"), context);
vm.runInContext(fs.readFileSync("js/vendorsNewModel.js", "utf8"), context);

const Model = context.window.VendorsNewModel;
const directory = Model.normalizeDirectory(context.window.VendorsNewPreview);
const now = new Date("2026-08-20T12:00:00Z");

assert(directory.schema_version === 2, "Snapshot must use schema v2.");
assert(directory.source_name === "Vendor Directory v2", "Snapshot must identify the normalized source.");
assert(directory.catalog_items.length === 84, "Snapshot must contain all 84 governed catalog items.");
assert(directory.catalog_items.filter((item) => item.kind === "Service").length === 20, "Snapshot must preserve 20 governed service needs.");
assert(directory.vendors.length === 67 && directory.offerings.length === 123 && directory.contacts.length === 168, "Snapshot entity counts changed unexpectedly.");
assert(directory.data_review.length === 113, "Every open Vendor Directory v2 review row must be represented.");
assert(directory.offerings.every((offer) => offer.preferred === false), "Source snapshot must not assign Preferred automatically.");
assert(!/venmo|paypal/i.test(JSON.stringify(context.window.VendorsNewPreview)), "Payment handles must not be exposed in the bundled snapshot.");

const defaultCatalog = Model.filterCatalog(directory, {}, now);
assert(defaultCatalog.length === 84, "Standard catalog must expose every active governed item.");
assert(Model.filterCatalog(directory, { query: "auto service", type: "Service" }, now).some((item) => item.item_id === "ITEM-SVC-0003"), "Auto-service alias search must work.");
assert(Model.filterCatalog(directory, { query: "Notary", type: "Service" }, now).some((item) => item.item_id === "ITEM-SVC-0013"), "Notary alias search must work.");
assert(Model.filterCatalog(directory, { query: "ELD", type: "Service" }, now).some((item) => item.item_id === "ITEM-SVC-0008"), "ELD service alias search must work.");
assert(Model.filterVendors(directory, { query: "ryan.geoghegan@1stdibs.com" }).some((vendor) => vendor.name === "1stDibs"), "Vendor search must include normalized contact values.");
assert(Model.filterCatalog(directory, { region: "NJ1" }, now).length > 0, "Branch filtering must use normalized offering coverage.");

const eldProduct = directory.catalog_items.find((item) => item.item_id === "ITEM-PRD-0057");
const eldService = directory.catalog_items.find((item) => item.item_id === "ITEM-SVC-0008");
assert(eldProduct?.kind === "Product" && eldService?.kind === "Service", "ELD device and monitoring service must remain separate entities.");

const vehicleList = directory.lists.find((list) => list.list_id === "LIST-FOR-NEW-VEHICLE");
assert(vehicleList.item_ids.length === 14 && new Set(vehicleList.item_ids).size === 14, "For new vehicle must contain 14 canonical item links.");
assert(vehicleList.item_ids.every((id) => directory.catalog_items.some((item) => item.item_id === id)), "For new vehicle must not contain orphan item links.");
assert(vehicleList.item_ids.every((id) => directory.catalog_items.find((item) => item.item_id === id)?.for_new_vehicle), "Working list must be generated only from governed flags.");

const notary = Model.analyzeItem(directory, "ITEM-SVC-0013", now);
assert(notary.preferredOffer === null && !notary.hasComparablePrices, "Notary must show Not assigned and no comparable prices.");
const itemById = new Map(directory.catalog_items.map((item) => [item.item_id, item]));
const quoteProductOffer = directory.offerings.find((offer) => itemById.get(offer.item_id)?.kind === "Product" && offer.price_state === "Quote required");
assert(quoteProductOffer && Model.comparisonBasis(quoteProductOffer).reason === "Quote required", "Explicit quote-required product offers must not enter price comparison.");
const staleOffer = directory.offerings.find((offer) => offer.verified_at && Model.freshness(offer.verified_at, now).code === "stale");
assert(staleOffer, "Known verification dates must remain visible to the freshness model.");
const draftVendor = directory.vendors.find((vendor) => vendor.status === "Draft");
const draftOffer = directory.offerings.find((offer) => offer.status === "Draft");
assert(draftVendor && !Model.vendorEligible(draftVendor), "Draft vendors must be excluded from recommendations.");
assert(draftOffer && !Model.offeringActive(draftOffer), "Draft offerings must be excluded from recommendations.");

const issues = Model.reviewIssues(directory, now);
assert(issues.length === 113 && issues.some((issue) => issue.type === "INCOMPLETE"), "Source-owned open issues must appear in Data review without synthetic duplication.");

// Independent fixture protects the accepted comparison rules even though the
// real source currently lacks a fully comparable price group.
const comparisonFixture = Model.normalizeDirectory({
  schema_version: 2,
  snapshot_at: "2026-08-14T12:00:00Z",
  categories: [{ category_id: "cat", name: "Test", kind: "Product" }],
  catalog_items: [{ item_id: "item", category_id: "cat", kind: "Product", name: "Comparable item", status: "Active" }],
  vendors: [
    { vendor_id: "v1", name: "Preferred vendor", status: "Approved" },
    { vendor_id: "v2", name: "Best price vendor", status: "Approved" },
    { vendor_id: "v3", name: "Different basis", status: "Approved" },
    { vendor_id: "v4", name: "Inactive vendor", status: "Inactive" }
  ],
  offerings: [
    { offering_id: "o1", item_id: "item", vendor_id: "v1", preferred: true, price: 10, currency: "USD", price_unit: "case", package_quantity: "10 units", minimum_quantity: 1, shipping_basis: "Delivered", tax_basis: "Excluded", terms: "Net 30", status: "Active" },
    { offering_id: "o2", item_id: "item", vendor_id: "v2", preferred: false, price: 8, currency: "USD", price_unit: "case", package_quantity: "10 units", minimum_quantity: 1, shipping_basis: "Delivered", tax_basis: "Excluded", terms: "Net 30", status: "Active" },
    { offering_id: "o3", item_id: "item", vendor_id: "v3", preferred: false, price: 5, currency: "USD", price_unit: "case", package_quantity: "10 units", minimum_quantity: 1, shipping_basis: "Pickup", tax_basis: "Excluded", terms: "Net 30", status: "Active" },
    { offering_id: "o4", item_id: "item", vendor_id: "v4", preferred: false, price: 1, currency: "USD", price_unit: "case", package_quantity: "10 units", minimum_quantity: 1, shipping_basis: "Delivered", tax_basis: "Excluded", terms: "Net 30", status: "Active" }
  ],
  contacts: [],
  lists: []
});
const comparison = Model.analyzeItem(comparisonFixture, "item", now);
assert(comparison.preferredOffer.vendor_id === "v1", "Manual Preferred must be preserved.");
assert(comparison.bestOffer.vendor_id === "v2", "Best price must remain separate from Preferred.");
assert(comparison.offers.find((offer) => offer.offering_id === "o3").comparison.comparable === false, "Different commercial basis must not win Best price.");
assert(comparison.bestOffer.vendor_id !== "v4", "Inactive vendor must not win Best price.");

const html = fs.readFileSync("vendors_new.html", "utf8");
["Catalog", "Vendors", "Lists", "Data review", "vnSearch", "vnCategory", "vnAccessDialog"].forEach((contract) => assert(html.includes(contract), `Missing UI contract: ${contract}`));
const page = fs.readFileSync("js/vendorsNewPage.js", "utf8");
assert(!page.includes(".mutate("), "Vendors_new must not perform production mutations.");
assert(!page.includes("data-compare-id") && !page.includes("View vendor"), "Removed prototype controls must stay removed.");
assert(page.includes("Price not recorded") && page.includes("Bundled snapshot"), "Source and missing-price states must be explicit.");
assert(page.includes("configureToolbar(view)"), "Search and filters must remain contextual.");
const repository = fs.readFileSync("js/vendorsNewRepository.js", "utf8");
assert(repository.includes("AbortSignal.timeout(15000)"), "Live GET must retain a bounded timeout.");
assert(repository.includes("currentEnough") && repository.includes("older than the confirmed Vendor Directory v2 snapshot"), "An older API response must not replace the confirmed snapshot.");
assert(!repository.includes("method: \"POST\"") && !repository.includes("method: 'POST'"), "Vendors_new repository must remain GET-only.");
assert(fs.existsSync("tools/build_vendors_new_snapshot_v2.py"), "Normalized snapshot builder must remain available.");

console.log(JSON.stringify({
  status: "passed",
  catalog_items: defaultCatalog.length,
  service_items: directory.catalog_items.filter((item) => item.kind === "Service").length,
  vendors: directory.vendors.length,
  offerings: directory.offerings.length,
  contacts: directory.contacts.length,
  vehicle_list_items: vehicleList.item_ids.length,
  preferred_assignments: directory.offerings.filter((offer) => offer.preferred).length,
  review_issues: issues.length
}, null, 2));
