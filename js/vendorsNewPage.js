(function () {
  const $ = (id) => document.getElementById(id);
  const Model = window.VendorsNewModel;
  const state = {
    directory: null,
    loadResult: null,
    view: "catalog",
    selectedItemId: null,
    selectedVendorId: null,
    selectedListId: null
  };

  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[char]));
  const icon = (name, className = "") => `<i data-lucide="${name}"${className ? ` class="${className}"` : ""}></i>`;
  const array = (value) => Array.isArray(value) ? value : [];
  const categoryMap = () => new Map(state.directory.categories.map((category) => [category.category_id, category]));
  const itemMap = () => new Map(state.directory.catalog_items.map((item) => [item.item_id, item]));

  function formatDate(value, includeTime = false) {
    if (!value) return "Never verified";
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) return "Never verified";
    return new Intl.DateTimeFormat("en-US", includeTime
      ? { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }
      : { day: "2-digit", month: "short", year: "numeric" }).format(date);
  }

  function formatMoney(offer) {
    if (offer?.price === null || offer?.price === undefined || offer?.price === "") return String(offer?.price_state).toLowerCase() === "missing" ? "Price not recorded" : "Quote required";
    return new Intl.NumberFormat("en-US", { style: "currency", currency: offer.currency || "USD" }).format(Number(offer.price));
  }

  function statusClass(value) {
    const code = String(value || "").toLowerCase();
    if (["approved", "fresh", "in stock", "available"].includes(code)) return "is-approved";
    if (["backup", "best price", "preferred"].includes(code)) return "is-backup";
    if (["stale", "limited", "quote required", "needs review"].includes(code)) return "is-warning";
    if (code === "archived") return "is-archived";
    if (["inactive", "blocked", "critical"].includes(code)) return `is-${code}`;
    return "is-muted";
  }

  function statusIcon(value) {
    const code = String(value || "").toLowerCase();
    if (["approved", "fresh", "in stock", "available"].includes(code)) return "circle-check";
    if (code === "backup") return "shield";
    if (code === "preferred") return "star";
    if (code === "best price") return "badge-dollar-sign";
    if (code === "archived") return "archive";
    if (["stale", "needs review"].includes(code)) return "triangle-alert";
    if (["inactive", "blocked"].includes(code)) return "circle-minus";
    if (code === "quote required") return "circle-help";
    return "clock-3";
  }

  function status(value, extraClass = "") {
    return `<span class="vn-status ${statusClass(value)} ${extraClass}">${icon(statusIcon(value))}${esc(value)}</span>`;
  }

  function filters() {
    return {
      query: $("vnSearch").value,
      type: $("vnType").value,
      category: $("vnCategory").value,
      region: $("vnRegion").value,
      vendorStatus: $("vnVendorStatus").value,
      freshness: $("vnFreshness").value
    };
  }

  function activeFilterCount() {
    const current = filters();
    const relevant = state.view === "catalog"
      ? [current.type, current.category, current.region, current.vendorStatus, current.freshness]
      : state.view === "vendors"
        ? [current.region, current.vendorStatus]
        : [];
    return relevant.filter((value) => value && value !== "All").length;
  }

  function renderFilterCount() {
    const count = activeFilterCount();
    $("vnActiveFilterCount").textContent = count ? String(count) : "";
  }

  function populateFilters() {
    $("vnCategory").innerHTML = '<option value="All">All categories</option>' + state.directory.categories
      .filter((category) => !Model.isArchived(category))
      .map((category) => `<option value="${esc(category.category_id)}">${esc(category.name)}</option>`)
      .join("");
    const regions = [...new Set(state.directory.vendors.flatMap((vendor) => array(vendor.regions)).concat(state.directory.offerings.map((offer) => offer.region).filter(Boolean)))].sort();
    $("vnRegion").innerHTML = '<option value="All">All regions</option>' + regions.map((region) => `<option value="${esc(region)}">${esc(region)}</option>`).join("");
  }

  function sourceLabel() {
    const result = state.loadResult;
    const snapshot = result.source === "remote" ? state.directory.snapshot_at : result.cachedAt || state.directory.snapshot_at;
    if (result.source === "remote") return `Live ${state.directory.source_name} · Viewer · Snapshot ${formatDate(snapshot, true)}`;
    if (result.source === "cache") return `Cached ${state.directory.source_name} · Viewer · Snapshot ${formatDate(snapshot, true)}`;
    return `Bundled ${state.directory.source_name} · Viewer · Snapshot ${formatDate(snapshot, true)}`;
  }

  function renderSource() {
    $("vnSourceText").textContent = sourceLabel();
    $("vnSourceDot").className = `vn-source-dot${state.loadResult.source === "cache" ? " is-cache" : state.loadResult.source === "preview" ? " is-preview" : ""}`;
    const requestedState = new URLSearchParams(location.search).get("vendors_new_state");
    const banner = $("vnStateBanner");
    if (requestedState === "version-conflict") {
      banner.innerHTML = `<strong>Version conflict.</strong> The directory changed after this record was opened. Reload the latest version before editing.`;
      banner.classList.remove("is-hidden");
    } else if (state.loadResult.source === "cache") {
      banner.innerHTML = `<strong>Cached data.</strong> Live data was unavailable. Showing a read-only snapshot from ${esc(formatDate(state.loadResult.cachedAt, true))}. ${esc(state.loadResult.reason || "")}`;
      banner.classList.remove("is-hidden");
    } else if (state.loadResult.source === "preview") {
      banner.innerHTML = `<strong>Bundled snapshot.</strong> The live API is unavailable. Showing a read-only copy of ${esc(state.directory.source_name)} from ${esc(formatDate(state.directory.snapshot_at, true))}. ${esc(state.loadResult.reason || "")}`;
      banner.classList.remove("is-hidden");
    } else {
      banner.classList.add("is-hidden");
    }
  }

  function setView(view) {
    state.view = view;
    document.querySelectorAll("[data-view]").forEach((button) => {
      const active = button.dataset.view === view;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-selected", String(active));
      button.tabIndex = active ? 0 : -1;
    });
    document.querySelectorAll("[data-view-panel]").forEach((panel) => panel.classList.toggle("is-hidden", panel.dataset.viewPanel !== view));
    configureToolbar(view);
    render();
  }

  function configureToolbar(view) {
    const toolbar = $("vnToolbar");
    const filtersPanel = $("vnFilters");
    const mobileFilters = $("vnMobileFilters");
    const catalogOnly = [$("vnType"), $("vnCategory"), $("vnFreshness")];
    const offerFilters = [$("vnRegion"), $("vnVendorStatus")];
    const showOfferFilters = view === "catalog" || view === "vendors";

    toolbar.dataset.view = view;
    toolbar.classList.toggle("is-hidden", view === "review");
    filtersPanel.classList.toggle("is-hidden", !showOfferFilters);
    mobileFilters.classList.toggle("is-hidden", !showOfferFilters);
    catalogOnly.forEach((control) => {
      control.disabled = view !== "catalog";
      control.closest("label").hidden = view !== "catalog";
    });
    offerFilters.forEach((control) => {
      control.disabled = !showOfferFilters;
      control.closest("label").hidden = !showOfferFilters;
    });

    const search = $("vnSearch");
    const searchCopy = view === "vendors"
      ? "Search vendors, contacts, and related offers"
      : view === "lists"
        ? "Search lists and items"
        : "Search products, services, aliases, and vendors";
    search.placeholder = searchCopy;
    search.setAttribute("aria-label", searchCopy);
  }

  function catalogRow(item, selected) {
    const category = categoryMap().get(item.category_id);
    const analysis = Model.analyzeItem(state.directory, item.item_id);
    const issue = analysis.activeOfferCount === 0 ? "No eligible offers" : `${analysis.activeOfferCount} active offer${analysis.activeOfferCount === 1 ? "" : "s"}`;
    return `<button class="vn-result-row${selected ? " is-selected" : ""}" type="button" data-item-id="${esc(item.item_id)}">
      <span><strong>${esc(item.name)}</strong><small>${esc(category?.name || item.kind)}</small><span class="vn-result-meta"><span class="vn-status-dot"></span>${esc(issue)}</span></span>
      ${icon("chevron-right")}
    </button>`;
  }

  function renderCatalog() {
    const items = Model.filterCatalog(state.directory, filters());
    if (!items.some((item) => item.item_id === state.selectedItemId)) state.selectedItemId = items[0]?.item_id || null;
    $("vnCatalogCount").textContent = `Catalog results (${items.length})`;
    $("vnCatalogResults").innerHTML = items.map((item) => catalogRow(item, item.item_id === state.selectedItemId)).join("");
    $("vnCatalogEmpty").classList.toggle("is-hidden", items.length > 0);
    $("vnItemDetail").innerHTML = state.selectedItemId ? itemDetailHtml(state.selectedItemId) : emptyDetailHtml("No item selected", "Choose a broader search or reset the filters.");
    $("vnCatalogResults").querySelectorAll("[data-item-id]").forEach((button) => button.addEventListener("click", () => {
      state.selectedItemId = button.dataset.itemId;
      $("vnCatalogView").classList.add("show-detail");
      renderCatalog();
    }));
    bindDetailEvents();
  }

  function lastVerified(offers) {
    const dates = offers.map((offer) => offer.verified_at).filter(Boolean).sort().reverse();
    return dates[0] || "";
  }

  function itemDetailHtml(itemId) {
    const analysis = Model.analyzeItem(state.directory, itemId);
    const item = analysis.item;
    const category = categoryMap().get(item.category_id);
    const preferred = analysis.preferredOffer;
    const best = analysis.bestOffer;
    const preferredVendor = preferred ? preferred.vendor?.name || "Unknown vendor" : "Not assigned";
    const bestValue = best ? `${formatMoney(best)} per ${esc(best.price_unit)}` : "No comparable prices";
    return `<header class="vn-detail-header">
      <div><h2>${esc(item.name)}</h2><p>${icon(item.kind === "Service" ? "briefcase-business" : "tag")} ${esc(item.kind)} · ${esc(category?.name || "Uncategorized")}</p></div>
      <button class="vn-mobile-back" type="button" data-back-results>${icon("arrow-left")}Back to results</button>
    </header>
    <section class="vn-item-summary" aria-label="Item comparison summary">
      <div class="vn-summary-cell">${icon("star")}<div><span>Preferred</span><strong data-testid="preferred-value">${esc(preferredVendor)}</strong>${analysis.preferredIssue ? `<small>${esc(analysis.preferredIssue)}</small>` : ""}</div></div>
      <div class="vn-summary-cell is-best">${icon("badge-dollar-sign")}<div><span>Best comparable price</span><strong data-testid="best-price-value">${bestValue}</strong></div></div>
      <div class="vn-summary-cell">${icon("users-round")}<div><span>Available options</span><strong>${analysis.activeOfferCount} active offer${analysis.activeOfferCount === 1 ? "" : "s"}</strong></div></div>
      <div class="vn-summary-cell">${icon("clock-3")}<div><span>Last verified</span><strong>${esc(formatDate(lastVerified(analysis.offers)))}</strong></div></div>
    </section>
    <div class="vn-comparison-note">${icon("info")}<span>Prices compare only when currency, unit, package quantity, minimum quantity, shipping, tax, and terms match. Quote required is never treated as a price.</span></div>
    <div class="vn-table-frame">
      <table class="vn-offer-table" aria-label="Supplier offer comparison">
        <thead><tr><th>Vendor</th><th>Status</th><th>Price</th><th>Basis</th><th>Availability</th><th>Lead time</th><th>Verified</th></tr></thead>
        <tbody>${analysis.offers.length ? analysis.offers.map(offerRowHtml).join("") : `<tr><td colspan="7"><div class="vn-empty">${icon("package-open")}<strong>No offers recorded</strong><p>This position needs supplier research.</p></div></td></tr>`}</tbody>
        <tfoot><tr><td colspan="7">Showing all ${analysis.offers.length} recorded offer${analysis.offers.length === 1 ? "" : "s"}. Inactive and blocked suppliers are visible for context but excluded from Preferred and Best price.</td></tr></tfoot>
      </table>
    </div>`;
  }

  function offerRowHtml(offer) {
    const eligible = Model.offeringActive(offer) && Model.vendorEligible(offer.vendor);
    const priceText = formatMoney(offer);
    const basis = [offer.currency || "Unknown", `${offer.package_quantity || "Unknown"} · ${offer.price_unit || "Unknown"}`, `Min ${offer.minimum_quantity ?? "Unknown"}`, offer.shipping_basis, offer.tax_basis, offer.terms].filter(Boolean);
    return `<tr class="vn-offer-row${eligible ? "" : " is-ineligible"}" data-testid="offer-row" data-offering-id="${esc(offer.offering_id)}">
      <td data-label="Vendor"><button class="vn-vendor-link" type="button" data-vendor-id="${esc(offer.vendor_id)}">${esc(offer.vendor?.name || "Unknown vendor")}</button>${offer.preferred ? `<span class="vn-cell-subtext">${status("Preferred")}</span>` : ""}</td>
      <td data-label="Status">${status(offer.vendor?.status || "Unknown")}${offer.status !== "Active" ? `<span class="vn-cell-subtext">Offer: ${esc(offer.status)}</span>` : ""}</td>
      <td data-label="Price"><span class="vn-price">${esc(priceText)}${offer.price !== null && offer.price !== undefined && offer.price !== "" ? `<small>per ${esc(offer.price_unit || "unit")}</small>` : ""}</span>${offer.comparison.isBest ? `<span class="vn-cell-subtext">${status("Best price", "is-best")}</span>` : ""}</td>
      <td data-label="Basis"><div class="vn-basis">${basis.map(esc).join("<br>")}</div>${offer.comparison.comparable ? "" : `<span class="vn-not-comparable">${icon("circle-slash-2")}${esc(offer.comparison.reason)}</span>`}</td>
      <td data-label="Availability">${status(offer.availability || "Unknown")}</td>
      <td data-label="Lead time">${esc(offer.lead_time || "Unknown")}</td>
      <td data-label="Verified">${status(offer.freshness.label, offer.freshness.code === "never" ? "is-never" : `is-${offer.freshness.code}`)}<span class="vn-cell-subtext">${offer.verified_at ? esc(formatDate(offer.verified_at)) : "No date"}</span></td>
    </tr>`;
  }

  function vendorRow(vendor, selected) {
    const details = Model.vendorDetails(state.directory, vendor.vendor_id);
    return `<button class="vn-result-row${selected ? " is-selected" : ""}" type="button" data-vendor-result-id="${esc(vendor.vendor_id)}">
      <span><strong>${esc(vendor.name)}</strong><small>${esc(array(vendor.regions).join(", ") || "Region not set")}</small><span class="vn-result-meta">${status(vendor.status)} · ${details.offers.length} offer${details.offers.length === 1 ? "" : "s"}</span></span>${icon("chevron-right")}
    </button>`;
  }

  function renderVendors() {
    const vendors = Model.filterVendors(state.directory, filters());
    if (!vendors.some((vendor) => vendor.vendor_id === state.selectedVendorId)) state.selectedVendorId = vendors[0]?.vendor_id || null;
    $("vnVendorCount").textContent = `Vendors (${vendors.length})`;
    $("vnVendorResults").innerHTML = vendors.map((vendor) => vendorRow(vendor, vendor.vendor_id === state.selectedVendorId)).join("");
    $("vnVendorEmpty").classList.toggle("is-hidden", vendors.length > 0);
    $("vnVendorDetail").innerHTML = state.selectedVendorId ? vendorDetailHtml(state.selectedVendorId) : emptyDetailHtml("No vendor selected", "Try another search or reset the filters.");
    $("vnVendorResults").querySelectorAll("[data-vendor-result-id]").forEach((button) => button.addEventListener("click", () => {
      state.selectedVendorId = button.dataset.vendorResultId;
      $("vnVendorsView").classList.add("show-detail");
      renderVendors();
    }));
    bindDetailEvents();
  }

  function vendorDetailHtml(vendorId) {
    const details = Model.vendorDetails(state.directory, vendorId);
    const vendor = details.vendor;
    return `<header class="vn-detail-header">
      <div><h2>${esc(vendor.name)}</h2><p>${icon("map-pin")} ${esc(array(vendor.regions).join(", ") || "Region not set")}</p></div>
      <button class="vn-mobile-back" type="button" data-back-results>${icon("arrow-left")}Back to results</button>
    </header>
    <div class="vn-vendor-overview">
      <section class="vn-section-block"><h3>Vendor profile</h3><p>${status(vendor.status)}</p><p>${esc(vendor.notes || "No notes recorded.")}</p><p><strong>Stable ID:</strong> ${esc(vendor.vendor_id)}</p>${vendor.website ? `<p><a class="vn-vendor-link" href="${esc(vendor.website)}" target="_blank" rel="noopener">Open website ${icon("arrow-up-right")}</a></p>` : ""}</section>
      <section class="vn-section-block"><h3>Contacts</h3><div class="vn-contact-list">${details.contacts.length ? details.contacts.map(contactHtml).join("") : `<p>Contacts have not been recorded.</p>`}</div></section>
    </div>
    <section class="vn-section-block"><h3>Related products and services (${details.offers.length})</h3><div class="vn-related-list">${details.offers.map((offer) => `<article class="vn-related-offer"><div><strong>${esc(offer.item?.name || offer.item_id)}</strong><small class="vn-cell-subtext">${esc(offer.item?.kind || "")}</small></div><span class="vn-price">${esc(formatMoney(offer))}</span><span>${status(offer.freshness.label, `is-${offer.freshness.code}`)}</span></article>`).join("") || `<p>No active links recorded.</p>`}</div></section>`;
  }

  function contactHtml(contact) {
    const label = contact.name || contact.role || contact.value || "Contact";
    const website = contact.website ? `<a href="${esc(contact.website)}" target="_blank" rel="noopener">${icon("external-link")}${esc(contact.website)}</a>` : "";
    const genericValue = !contact.email && !contact.phone && !contact.website && contact.value && contact.value !== label
      ? `<span>${icon(contact.channel === "WEBSITE" ? "external-link" : "contact-round")}${esc(contact.value)}</span>`
      : "";
    return `<article class="vn-contact"><strong>${esc(label)}</strong>${contact.role && contact.role !== label ? `<span class="vn-cell-subtext">${esc(contact.role)}</span>` : ""}<div>${contact.email ? `<a href="mailto:${esc(contact.email)}">${icon("mail")}${esc(contact.email)}</a>` : ""}${contact.phone ? `<a href="tel:${esc(contact.phone)}">${icon("phone")}${esc(contact.phone)}</a>` : ""}${website}${genericValue}</div></article>`;
  }

  function renderLists() {
    const query = $("vnSearch").value.trim().toLowerCase();
    const items = itemMap();
    const lists = state.directory.lists.filter((list) => !Model.isArchived(list) && (!query || [list.name, list.description, ...list.item_ids.map((id) => items.get(id)?.name)].join(" ").toLowerCase().includes(query)));
    if (!lists.some((list) => list.list_id === state.selectedListId)) state.selectedListId = lists[0]?.list_id || null;
    $("vnListCount").textContent = `Lists (${lists.length})`;
    $("vnListResults").innerHTML = lists.map((list) => `<button class="vn-result-row${list.list_id === state.selectedListId ? " is-selected" : ""}" type="button" data-list-id="${esc(list.list_id)}"><span><strong>${esc(list.name)}</strong><small>${list.item_ids.length} item${list.item_ids.length === 1 ? "" : "s"}</small></span>${icon("chevron-right")}</button>`).join("");
    $("vnListDetail").innerHTML = state.selectedListId ? listDetailHtml(state.selectedListId) : emptyDetailHtml("No lists found", "Try another search.");
    $("vnListResults").querySelectorAll("[data-list-id]").forEach((button) => button.addEventListener("click", () => { state.selectedListId = button.dataset.listId; $("vnListsView").classList.add("show-detail"); renderLists(); }));
    bindDetailEvents();
  }

  function listDetailHtml(listId) {
    const list = state.directory.lists.find((entry) => entry.list_id === listId);
    const items = itemMap();
    return `<header class="vn-detail-header"><div><h2>${esc(list.name)}</h2><p>${icon("list-checks")} Working list · ${list.item_ids.length} item${list.item_ids.length === 1 ? "" : "s"}</p></div><button class="vn-mobile-back" type="button" data-back-results>${icon("arrow-left")}Back to results</button></header><p>${esc(list.description || "No description.")}</p><ul class="vn-list-items">${list.item_ids.map((id) => { const item = items.get(id); return `<li><div><strong>${esc(item?.name || id)}</strong><span class="vn-cell-subtext">${esc(item?.kind || "Unknown type")}</span></div>${item ? `<button type="button" data-open-item="${esc(id)}">Open item</button>` : status("Incomplete data")}</li>`; }).join("")}</ul>`;
  }

  function renderReview() {
    const issues = Model.reviewIssues(state.directory);
    const counts = issues.reduce((result, issue) => ({ ...result, [issue.severity]: (result[issue.severity] || 0) + 1 }), {});
    $("vnReviewSummary").innerHTML = [
      ["Needs attention", issues.length],
      ["Stale", counts.warning || 0],
      ["Missing", counts.missing || 0],
      ["Archived", counts.archived || 0]
    ].map(([label, value]) => `<div><span>${esc(label)}</span><strong>${value}</strong></div>`).join("");
    $("vnReviewRows").innerHTML = issues.map((issue) => `<tr><td>${esc(issue.type)}</td><td><strong>${esc(issue.record)}</strong><span class="vn-cell-subtext">${esc(issue.entity_id)}</span></td><td>${esc(issue.message)}</td><td>${status(issue.severity === "warning" ? "Stale" : issue.severity === "missing" ? "Needs review" : issue.severity === "archived" ? "Archived" : "Critical")}</td></tr>`).join("") || `<tr><td colspan="4">No review issues.</td></tr>`;
    bindManageEvents();
  }

  function emptyDetailHtml(title, body) {
    return `<div class="vn-empty">${icon("panel-top-inactive")}<strong>${esc(title)}</strong><p>${esc(body)}</p></div>`;
  }

  function bindDetailEvents() {
    document.querySelectorAll("[data-vendor-id]").forEach((button) => button.addEventListener("click", () => {
      state.selectedVendorId = button.dataset.vendorId;
      setView("vendors");
      $("vnVendorsView").classList.add("show-detail");
    }));
    document.querySelectorAll("[data-open-item]").forEach((button) => button.addEventListener("click", () => { state.selectedItemId = button.dataset.openItem; setView("catalog"); $("vnCatalogView").classList.add("show-detail"); }));
    document.querySelectorAll("[data-back-results]").forEach((button) => button.addEventListener("click", () => document.querySelector(`[data-view-panel="${state.view}"]`)?.classList.remove("show-detail")));
    bindManageEvents();
    window.lucide?.createIcons();
  }

  function bindManageEvents() {
    document.querySelectorAll("[data-manage]").forEach((button) => {
      button.onclick = () => $("vnAccessDialog").showModal();
    });
  }

  function render() {
    if (!state.directory) return;
    renderFilterCount();
    if (state.view === "catalog") renderCatalog();
    if (state.view === "vendors") renderVendors();
    if (state.view === "lists") renderLists();
    if (state.view === "review") renderReview();
    window.lucide?.createIcons();
  }

  function bindStaticEvents() {
    const tabs = [...document.querySelectorAll("[data-view]")];
    tabs.forEach((button, index) => {
      button.addEventListener("click", () => setView(button.dataset.view));
      button.addEventListener("keydown", (event) => {
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
        event.preventDefault();
        const nextIndex = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : (index + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
        tabs[nextIndex].focus();
        setView(tabs[nextIndex].dataset.view);
      });
    });
    $("vnSearch").addEventListener("input", render);
    ["vnType", "vnCategory", "vnRegion", "vnVendorStatus", "vnFreshness"].forEach((id) => $(id).addEventListener("change", render));
    $("vnReset").addEventListener("click", () => {
      $("vnSearch").value = "";
      $("vnType").value = "All";
      $("vnCategory").value = "All";
      $("vnRegion").value = "All";
      $("vnVendorStatus").value = "All";
      $("vnFreshness").value = "All";
      render();
    });
    $("vnMobileFilters").addEventListener("click", () => {
      const open = $("vnFilters").classList.toggle("is-open");
      $("vnMobileFilters").setAttribute("aria-expanded", String(open));
    });
    $("vnRefresh").addEventListener("click", () => location.reload());
    bindManageEvents();
  }

  async function init() {
    bindStaticEvents();
    try {
      state.loadResult = await window.VendorsNewRepository.load();
      state.directory = Model.normalizeDirectory(state.loadResult.directory);
      state.selectedItemId = state.directory.catalog_items.find((item) => item.item_id === "prd_packaging_tape_clear" && !Model.isArchived(item))?.item_id || state.directory.catalog_items.find((item) => !Model.isArchived(item))?.item_id || null;
      state.selectedVendorId = state.directory.vendors.find((vendor) => !Model.isArchived(vendor))?.vendor_id || null;
      state.selectedListId = state.directory.lists.find((list) => !Model.isArchived(list))?.list_id || null;
      populateFilters();
      renderSource();
      $("vnLoading").classList.add("is-hidden");
      $("vnCatalogView").classList.remove("is-hidden");
      render();
    } catch (error) {
      $("vnLoading").innerHTML = `<div class="vn-empty">${icon("cloud-off")}<strong>Directory could not be loaded</strong><p>${esc(error.message)}</p><button class="vn-button" type="button" onclick="location.reload()">Retry</button></div>`;
      window.lucide?.createIcons();
    }
  }

  init();
})();
