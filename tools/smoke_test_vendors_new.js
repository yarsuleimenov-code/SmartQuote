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
const now = new Date("2026-08-14T12:00:00Z");

assert(directory.schema_version === 2, "Snapshot must use schema v2.");
assert(directory.catalog_items.length === 90, "Snapshot must contain all 90 normalized catalog items.");
assert(directory.catalog_items.filter((item) => item.kind === "Service").length === 26, "All 26 Services groups must be accounted for.");
assert(directory.vendors.length === 56 && directory.offerings.length === 123 && directory.contacts.length === 52, "Snapshot entity counts changed unexpectedly.");
assert(directory.offerings.every((offer) => offer.preferred === false), "Source snapshot must not assign Preferred automatically.");
assert(!/venmo|paypal/i.test(JSON.stringify(context.window.VendorsNewPreview)), "Payment handles must not be exposed in the bundled snapshot.");

const defaultCatalog = Model.filterCatalog(directory, {}, now);
assert(defaultCatalog.length === 90, "Standard catalog must expose every active normalized item.");
assert(Model.filterCatalog(directory, { query: "auto service", type: "Service" }, now).some((item) => item.name === "Auto service"), "Auto service must be searchable.");
assert(Model.filterCatalog(directory, { query: "document notarization", type: "Service" }, now).some((item) => item.item_id === "svc_notary"), "Notary alias search must work.");
assert(Model.filterCatalog(directory, { query: "ELD support", type: "Service" }, now).some((item) => item.item_id === "svc_eld_monitoring"), "ELD service aliases must be searchable.");
assert(Model.filterCatalog(directory, { query: "Planet Auto Tags" }, now).some((item) => item.item_id === "svc_notary"), "Catalog search must include every linked vendor.");
const servicesByCategory = Model.filterCatalog(directory, { category: "vcat_services" }, now);
assert(servicesByCategory.length === 26 && servicesByCategory.every((item) => item.kind === "Service"), "Category filtering must use stable category IDs.");

const eldProduct = directory.catalog_items.find((item) => item.item_id === "prd_eld_b034e9af");
const eldService = directory.catalog_items.find((item) => item.item_id === "svc_eld_monitoring");
assert(eldProduct?.kind === "Product" && eldService?.kind === "Service", "ELD device and monitoring service must remain separate entities.");
assert(directory.catalog_items.filter((item) => item.name === "Fire Extinguisher 5BC").length === 1, "Vehicle checklist must reuse the canonical fire extinguisher.");
assert(directory.catalog_items.filter((item) => item.name === "Emergencies Reflective Triangles").length === 1, "Vehicle checklist must reuse canonical reflective triangles.");

const vehicleList = directory.lists.find((list) => list.list_id === "lst_new_vehicle");
assert(vehicleList.item_ids.length === 14 && new Set(vehicleList.item_ids).size === 14, "For new vehicle must contain 14 canonical item links.");
assert(vehicleList.item_ids.every((id) => directory.catalog_items.some((item) => item.item_id === id)), "For new vehicle must not contain orphan item links.");

const notary = Model.analyzeItem(directory, "svc_notary", now);
assert(notary.preferredOffer === null && !notary.hasComparablePrices, "Notary must show Not assigned and no comparable prices.");
const firstAidOffer = directory.offerings.find((offer) => offer.offering_id === "off_prd_first_aid_unknown");
assert(Model.comparisonBasis(firstAidOffer).reason === "Price not recorded", "Missing product prices must not be mislabeled as Quote required.");
const staleOffer = Model.analyzeItem(directory, "prd_storage_bin_98c0d5b1", now).offers[0];
assert(staleOffer.freshness.code === "stale", "Known Equipment verification dates must be shown as stale after 90 days.");

const issues = Model.reviewIssues(directory, now);
assert(issues.some((issue) => issue.type === "Catalog review"), "New source mappings must appear in Data review.");
assert(issues.some((issue) => issue.type === "Vendor review"), "Unconfirmed vendor identities must appear in Data review.");
assert(issues.some((issue) => issue.type === "Freshness"), "Stale and Never verified offers must appear in Data review.");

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
assert(repository.includes("currentEnough") && repository.includes("older than the confirmed Vendor list snapshot"), "An older API response must not replace the confirmed snapshot.");
assert(!repository.includes("method: \"POST\"") && !repository.includes("method: 'POST'"), "Vendors_new repository must remain GET-only.");

console.log(JSON.stringify({
  status: "passed",
  catalog_items: defaultCatalog.length,
  service_items: servicesByCategory.length,
  vendors: directory.vendors.length,
  offerings: directory.offerings.length,
  contacts: directory.contacts.length,
  vehicle_list_items: vehicleList.item_ids.length,
  preferred_assignments: directory.offerings.filter((offer) => offer.preferred).length,
  review_issues: issues.length
}, null, 2));
