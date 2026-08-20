(function () {
  const UNKNOWN_VALUES = new Set(["", "unknown", "not set", "n/a", "—"]);

  const clone = (value) => JSON.parse(JSON.stringify(value));
  const text = (value) => String(value ?? "").trim();
  const lower = (value) => text(value).toLowerCase();
  const array = (value) => Array.isArray(value) ? value : [];
  const isArchived = (record) => Boolean(record?.archived_at) || lower(record?.status) === "archived";

  function parseJsonArray(value) {
    if (Array.isArray(value)) return value;
    try { return JSON.parse(value || "[]"); } catch { return []; }
  }

  function normalizeDirectory(input) {
    const raw = clone(input || {});
    const categories = array(raw.categories);
    const items = array(raw.catalog_items).map((item) => ({
      ...item,
      aliases: parseJsonArray(item.aliases ?? item.aliases_json),
      status: item.status || "Active"
    }));
    const vendors = array(raw.vendors).map((vendor) => ({
      ...vendor,
      regions: parseJsonArray(vendor.regions ?? vendor.regions_json),
      status: vendor.status || "Approved"
    }));
    const offerings = array(raw.offerings).map((offering) => ({
      ...offering,
      regions: parseJsonArray(offering.regions ?? offering.regions_json),
      preferred: offering.preferred === true || lower(offering.preferred) === "true",
      price_state: offering.price_state || (offering.price === null || offering.price === undefined || offering.price === "" ? "Quote required" : "Numeric"),
      price_unit: offering.price_unit || offering.unit || "",
      minimum_quantity: offering.minimum_quantity ?? null,
      package_quantity: offering.package_quantity || "",
      shipping_basis: offering.shipping_basis || "Unknown",
      tax_basis: offering.tax_basis || "Unknown",
      availability: offering.availability || "Unknown",
      lead_time: offering.lead_time || "Unknown",
      source: offering.source || offering.source_comment || "Unknown",
      source_url: offering.source_url || offering.url || "",
      comment: offering.comment || offering.source_comment || "",
      status: offering.status || "Active"
    }));
    const contacts = array(raw.contacts);
    const dataReview = array(raw.data_review);
    const lists = array(raw.lists).map((list) => ({
      ...list,
      item_ids: parseJsonArray(list.item_ids ?? list.item_ids_json)
    }));
    return {
      success: raw.success !== false,
      schema_version: 2,
      source_schema_version: Number(raw.schema_version || 1),
      directory_version: raw.directory_version || "unknown",
      snapshot_at: raw.snapshot_at || new Date().toISOString(),
      source_name: raw.source_name || "Vendor directory",
      source_mode: raw.source_mode || "read-only",
      categories,
      catalog_items: items,
      vendors,
      offerings,
      contacts,
      lists,
      data_review: dataReview
    };
  }

  function freshness(verifiedAt, now = new Date()) {
    if (!verifiedAt) return { code: "never", label: "Never verified", days: Infinity };
    const timestamp = new Date(verifiedAt).getTime();
    if (!Number.isFinite(timestamp)) return { code: "never", label: "Never verified", days: Infinity };
    const days = Math.max(0, Math.floor((now.getTime() - timestamp) / 86400000));
    return days > 90
      ? { code: "stale", label: "Stale", days }
      : { code: "fresh", label: "Fresh", days };
  }

  function vendorEligible(vendor) {
    return Boolean(vendor) && !isArchived(vendor) && !["inactive", "blocked", "draft"].includes(lower(vendor.status));
  }

  function offeringActive(offering) {
    return Boolean(offering) && !isArchived(offering) && !["inactive", "blocked", "draft"].includes(lower(offering.status));
  }

  function known(value) {
    return !UNKNOWN_VALUES.has(lower(value));
  }

  function comparisonBasis(offering) {
    if (offering?.price === null || offering?.price === undefined || offering?.price === "") {
      return { comparable: false, reason: lower(offering?.price_state) === "missing" ? "Price not recorded" : "Quote required" };
    }
    const required = [
      ["currency", offering.currency],
      ["price unit", offering.price_unit],
      ["package quantity", offering.package_quantity],
      ["minimum quantity", offering.minimum_quantity],
      ["shipping basis", offering.shipping_basis],
      ["tax basis", offering.tax_basis],
      ["terms", offering.terms]
    ];
    const missing = required.filter(([, value]) => value === null || value === undefined || !known(value)).map(([label]) => label);
    if (missing.length) return { comparable: false, reason: `Missing ${missing.join(", ")}` };
    const parts = required.map(([, value]) => lower(value));
    return { comparable: true, key: parts.join("|") };
  }

  function itemContext(directory, itemId) {
    const item = directory.catalog_items.find((entry) => entry.item_id === itemId);
    const vendors = new Map(directory.vendors.map((entry) => [entry.vendor_id, entry]));
    const offers = directory.offerings
      .filter((entry) => entry.item_id === itemId && !isArchived(entry))
      .map((entry) => ({ ...entry, vendor: vendors.get(entry.vendor_id) || null }));
    return { item, offers, vendors };
  }

  function analyzeItem(directory, itemId, now = new Date()) {
    const context = itemContext(directory, itemId);
    const eligibleOffers = context.offers.filter((offer) => offeringActive(offer) && vendorEligible(offer.vendor));
    const preferredOffers = eligibleOffers.filter((offer) => offer.preferred === true);
    const basisById = new Map();
    const groups = new Map();

    eligibleOffers.forEach((offer) => {
      const basis = comparisonBasis(offer);
      basisById.set(offer.offering_id, basis);
      if (!basis.comparable) return;
      if (!groups.has(basis.key)) groups.set(basis.key, []);
      groups.get(basis.key).push(offer);
    });

    const comparableGroups = [...groups.entries()]
      .filter(([, offers]) => offers.length >= 2)
      .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
    const primaryGroup = comparableGroups[0] || null;
    const bestOffer = primaryGroup
      ? [...primaryGroup[1]].sort((a, b) => Number(a.price) - Number(b.price))[0]
      : null;

    const offers = context.offers.map((offer) => {
      const vendor = offer.vendor;
      const basis = basisById.get(offer.offering_id) || comparisonBasis(offer);
      let comparison = { comparable: false, reason: basis.reason || "Not comparable", isBest: false };
      if (!offeringActive(offer)) comparison.reason = "Inactive offering";
      else if (!vendorEligible(vendor)) comparison.reason = `${vendor?.status || "Unavailable"} vendor`;
      else if (basis.comparable && primaryGroup && basis.key === primaryGroup[0]) {
        comparison = { comparable: true, reason: "Comparable basis", isBest: bestOffer?.offering_id === offer.offering_id };
      } else if (basis.comparable && primaryGroup) {
        comparison.reason = "Different currency, unit, quantity, shipping, tax, or terms";
      } else if (basis.comparable) {
        comparison.reason = "No second offer with the same basis";
      }
      return { ...offer, vendor, freshness: freshness(offer.verified_at, now), comparison };
    });

    return {
      item: context.item,
      offers,
      activeOfferCount: eligibleOffers.length,
      preferredOffer: preferredOffers.length === 1 ? preferredOffers[0] : null,
      preferredIssue: preferredOffers.length > 1 ? "Multiple preferred offers require review" : "",
      bestOffer,
      comparableOfferCount: primaryGroup?.[1]?.length || 0,
      comparableGroupCount: comparableGroups.length,
      hasComparablePrices: Boolean(bestOffer)
    };
  }

  function searchableItemText(directory, item) {
    const vendors = new Map(directory.vendors.map((entry) => [entry.vendor_id, entry]));
    const related = directory.offerings.filter((offer) => offer.item_id === item.item_id && !isArchived(offer));
    return lower([
      item.name,
      item.description,
      ...array(item.aliases),
      ...related.flatMap((offer) => {
        const vendor = vendors.get(offer.vendor_id) || {};
        return [vendor.name, vendor.notes, offer.terms, offer.comment, offer.source, offer.region, offer.availability];
      })
    ].join(" "));
  }

  function filterCatalog(directory, filters = {}, now = new Date()) {
    const query = lower(filters.query);
    const vendorMap = new Map(directory.vendors.map((entry) => [entry.vendor_id, entry]));
    return directory.catalog_items.filter((item) => {
      if (isArchived(item)) return false;
      if (filters.type && filters.type !== "All" && item.kind !== filters.type) return false;
      if (filters.category && filters.category !== "All" && item.category_id !== filters.category) return false;
      if (query && !searchableItemText(directory, item).includes(query)) return false;
      const offers = directory.offerings.filter((offer) => offer.item_id === item.item_id && !isArchived(offer));
      if (filters.region && filters.region !== "All" && !offers.some((offer) => offer.region === filters.region || array(offer.regions).includes(filters.region) || (!array(offer.regions).length && array(vendorMap.get(offer.vendor_id)?.regions).includes(filters.region)))) return false;
      if (filters.vendorStatus && filters.vendorStatus !== "All" && !offers.some((offer) => vendorMap.get(offer.vendor_id)?.status === filters.vendorStatus)) return false;
      if (filters.freshness && filters.freshness !== "All" && !offers.some((offer) => freshness(offer.verified_at, now).code === filters.freshness)) return false;
      return true;
    });
  }

  function filterVendors(directory, filters = {}) {
    const query = lower(filters.query);
    const contactsByVendor = new Map();
    directory.contacts.forEach((contact) => {
      if (!contactsByVendor.has(contact.vendor_id)) contactsByVendor.set(contact.vendor_id, []);
      contactsByVendor.get(contact.vendor_id).push(contact);
    });
    return directory.vendors.filter((vendor) => {
      if (isArchived(vendor)) return false;
      if (filters.region && filters.region !== "All" && !array(vendor.regions).includes(filters.region)) return false;
      if (filters.vendorStatus && filters.vendorStatus !== "All" && vendor.status !== filters.vendorStatus) return false;
      if (!query) return true;
      const relatedOffers = directory.offerings.filter((offer) => offer.vendor_id === vendor.vendor_id && !isArchived(offer));
      const itemMap = new Map(directory.catalog_items.map((item) => [item.item_id, item]));
      const contacts = contactsByVendor.get(vendor.vendor_id) || [];
      const haystack = lower([vendor.name, vendor.notes, vendor.email, vendor.phone, ...contacts.flatMap((contact) => [contact.name, contact.role, contact.channel, contact.value, contact.email, contact.phone]), ...relatedOffers.flatMap((offer) => [itemMap.get(offer.item_id)?.name, offer.terms, offer.comment])].join(" "));
      return haystack.includes(query);
    });
  }

  function vendorDetails(directory, vendorId, now = new Date()) {
    const vendor = directory.vendors.find((entry) => entry.vendor_id === vendorId);
    const itemMap = new Map(directory.catalog_items.map((item) => [item.item_id, item]));
    return {
      vendor,
      contacts: directory.contacts.filter((contact) => contact.vendor_id === vendorId && !isArchived(contact)),
      offers: directory.offerings
        .filter((offer) => offer.vendor_id === vendorId && !isArchived(offer))
        .map((offer) => ({ ...offer, item: itemMap.get(offer.item_id), freshness: freshness(offer.verified_at, now) }))
    };
  }

  function reviewIssues(directory, now = new Date()) {
    const vendorMap = new Map(directory.vendors.map((entry) => [entry.vendor_id, entry]));
    const itemMap = new Map(directory.catalog_items.map((entry) => [entry.item_id, entry]));
    const offerMap = new Map(directory.offerings.map((entry) => [entry.offering_id, entry]));
    const contactMap = new Map(directory.contacts.map((entry) => [entry.contact_id, entry]));
    if (directory.data_review.length) {
      return directory.data_review.map((review) => {
        const entityType = text(review.entity_type).toUpperCase();
        const entityId = review.entity_id;
        const offer = offerMap.get(entityId);
        const contact = contactMap.get(entityId);
        const record = entityType === "CATALOG_ITEM"
          ? itemMap.get(entityId)?.name
          : entityType === "ORGANIZATION"
            ? vendorMap.get(entityId)?.name
            : entityType === "OFFERING"
              ? `${itemMap.get(offer?.item_id)?.name || offer?.item_id || entityId} · ${vendorMap.get(offer?.vendor_id)?.name || offer?.vendor_id || "Unknown vendor"}`
              : entityType === "CONTACT"
                ? contact?.name || contact?.value
                : entityId;
        const issueType = text(review.issue_type).toUpperCase();
        const severity = issueType === "ARCHIVED" ? "archived" : (issueType.startsWith("CONFLICT") || issueType.startsWith("INVALID")) ? "critical" : issueType === "INCOMPLETE" ? "missing" : "warning";
        return { severity, type: review.issue_type || "Data review", record: record || entityId, message: review.issue_description || "Review required", entity_id: entityId };
      });
    }
    const issues = [];
    directory.offerings.forEach((offer) => {
      const vendor = vendorMap.get(offer.vendor_id);
      const item = itemMap.get(offer.item_id);
      if (isArchived(offer)) return;
      const age = freshness(offer.verified_at, now);
      if (age.code !== "fresh") issues.push({ severity: age.code === "stale" ? "warning" : "missing", type: "Freshness", record: `${item?.name || offer.item_id} · ${vendor?.name || offer.vendor_id}`, message: age.label, entity_id: offer.offering_id });
      const basis = comparisonBasis(offer);
      if (!basis.comparable && basis.reason !== "Quote required") issues.push({ severity: "missing", type: "Comparison data", record: `${item?.name || offer.item_id} · ${vendor?.name || offer.vendor_id}`, message: basis.reason, entity_id: offer.offering_id });
      if (offer.preferred && (!offeringActive(offer) || !vendorEligible(vendor))) issues.push({ severity: "critical", type: "Preferred", record: `${item?.name || offer.item_id} · ${vendor?.name || offer.vendor_id}`, message: "Preferred offer is not eligible", entity_id: offer.offering_id });
    });
    directory.catalog_items
      .filter((item) => !isArchived(item) && lower(item.review_status) === "needs review")
      .forEach((item) => issues.push({ severity: "warning", type: "Catalog review", record: item.name, message: "Source mapping requires review", entity_id: item.item_id }));
    directory.vendors
      .filter((vendor) => !isArchived(vendor) && lower(vendor.review_status) === "needs review")
      .forEach((vendor) => issues.push({ severity: "warning", type: "Vendor review", record: vendor.name, message: "Vendor identity or status requires review", entity_id: vendor.vendor_id }));
    directory.catalog_items.filter((item) => isArchived(item)).forEach((item) => issues.push({ severity: "archived", type: "Archive", record: item.name, message: "Archived record", entity_id: item.item_id }));
    directory.vendors.filter((vendor) => isArchived(vendor)).forEach((vendor) => issues.push({ severity: "archived", type: "Archive", record: vendor.name, message: "Archived record", entity_id: vendor.vendor_id }));
    return issues;
  }

  window.VendorsNewModel = {
    normalizeDirectory,
    freshness,
    vendorEligible,
    offeringActive,
    comparisonBasis,
    analyzeItem,
    filterCatalog,
    filterVendors,
    vendorDetails,
    reviewIssues,
    isArchived
  };
})();
