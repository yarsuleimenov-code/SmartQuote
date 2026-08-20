(function () {
  const Model = window.ContactDirectoryModel;
  const Repository = window.ContactDirectoryRepository;
  const $ = (id) => document.getElementById(id);
  const esc = (value) => String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

  const state = {
    directory: null,
    loadResult: null,
    view: "contacts",
    query: "",
    role: "Admin",
    branch: "All",
    category: "All",
    status: "All",
    selectedContactId: "",
    selectedOrganizationId: ""
  };

  function icon(name) {
    return `<i data-lucide="${esc(name)}" aria-hidden="true"></i>`;
  }

  function chip(label, variant = "") {
    return `<span class="cd-chip${variant ? ` is-${variant}` : ""}">${esc(label)}</span>`;
  }

  function formatDate(value) {
    if (!value) return "Unknown";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? esc(value) : new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(date);
  }

  function filters() {
    return { query: state.query, role: state.role, branch: state.branch, category: state.category, status: state.status };
  }

  function categoryNames(organizationId) {
    return Model.organizationCategories(state.directory, organizationId);
  }

  function branchIds(contactId) {
    return Model.contactBranches(state.directory, contactId);
  }

  function sourceLabel() {
    const result = state.loadResult;
    const prefix = result.source === "remote" ? "Live" : result.source === "cache" ? "Cached" : "Bundled";
    return `${prefix} ${state.directory.source_name} · Snapshot ${formatDate(state.directory.snapshot_at)}`;
  }

  function renderSource() {
    $("cdSourceText").textContent = sourceLabel();
    const banner = $("cdSourceBanner");
    if (state.loadResult.source === "remote") {
      banner.classList.add("is-hidden");
      return;
    }
    const sourceKind = state.loadResult.source === "cache" ? "cached copy" : "read-only bundled snapshot";
    banner.innerHTML = `<strong>${state.loadResult.source === "cache" ? "Cached data." : "Bundled snapshot."}</strong> The live API is unavailable. Showing the ${sourceKind} from ${formatDate(state.directory.snapshot_at)}.${state.loadResult.reason ? ` ${esc(state.loadResult.reason)}` : ""}`;
    banner.classList.remove("is-hidden");
  }

  function renderFilterOptions() {
    $("cdBranch").innerHTML = '<option value="All">All branches</option>' + state.directory.branches
      .filter(Model.activeRecord)
      .map((branch) => `<option value="${esc(branch.branch_id)}">${esc(branch.branch_id)} · ${esc(branch.name)}</option>`)
      .join("");
    $("cdCategory").innerHTML = '<option value="All">All categories</option>' + state.directory.categories
      .filter(Model.activeRecord)
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((category) => `<option value="${esc(category.category_id)}">${esc(category.name)}</option>`)
      .join("");
  }

  function contactResult(contact, selected) {
    const organization = Model.index(state.directory).organizations.get(contact.organization_id);
    const branches = branchIds(contact.contact_id);
    const branchText = contact.visibility_scope === "ADMIN_ONLY" ? "Admin only" : branches.join(", ") || "All branches";
    return `<button class="vn-result-row${selected ? " is-selected" : ""}" type="button" data-contact-id="${esc(contact.contact_id)}">
      <span><strong>${esc(organization?.name || "Unknown organization")}</strong><small>${esc(contact.contact_name)}${contact.role ? ` · ${esc(contact.role)}` : ""}</small><span class="vn-result-meta">${esc(branchText)} · ${esc(contact.status)}</span></span>
      ${icon("chevron-right")}
    </button>`;
  }

  function methodLink(method) {
    const value = esc(method.contact_value);
    if (method.channel === "EMAIL") return `<a href="mailto:${encodeURIComponent(method.contact_value)}">${value}</a>`;
    if (method.channel === "PHONE") return `<a href="tel:${esc(method.contact_value.replace(/[^+\d]/g, ""))}">${value}</a>`;
    if (["WEBSITE", "FORM"].includes(method.channel) && /^https?:\/\//i.test(method.contact_value)) return `<a href="${value}" target="_blank" rel="noopener">${value}</a>`;
    return `<span>${value}</span>`;
  }

  function renderContactDetail(contact) {
    if (!contact) {
      $("cdContactDetail").innerHTML = '<div class="vn-empty"><i data-lucide="contact"></i><strong>Select a contact</strong><p>Contact details will appear here.</p></div>';
      return;
    }
    const maps = Model.index(state.directory);
    const organization = maps.organizations.get(contact.organization_id);
    const methods = Model.contactMethods(state.directory, contact.contact_id);
    const branches = branchIds(contact.contact_id);
    const categories = categoryNames(contact.organization_id);
    const visibility = contact.visibility_scope === "ADMIN_ONLY"
      ? chip("Admin only", "admin")
      : contact.visibility_scope === "ALL_BRANCHES"
        ? chip("All branches", "branch")
        : branches.map((branch) => chip(branch, "branch")).join("");
    $("cdContactDetail").innerHTML = `
      <header class="vn-detail-header"><div><h2>${esc(contact.contact_name)}</h2><p>${icon("building-2")}${esc(organization?.name || "Unknown organization")}${contact.role ? ` · ${esc(contact.role)}` : ""}</p></div>${chip(contact.status)}</header>
      <p class="cd-detail-intro">${esc(contact.notes || organization?.notes || "No additional notes recorded.")}</p>
      <section class="cd-detail-section"><header><h3>Access and classification</h3><span>Stable ID: ${esc(contact.contact_id)}</span></header>
        <div class="cd-chip-row">${visibility}${categories.map((category) => chip(category.name)).join("") || chip("Category not assigned")}</div>
      </section>
      <section class="cd-detail-section"><header><h3>Contact methods</h3><span>${methods.length} method${methods.length === 1 ? "" : "s"}</span></header>
        <div class="cd-method-list">${methods.map((method) => `<div class="cd-method"><strong>${esc(method.channel)}${method.is_primary ? " · Primary" : ""}</strong>${methodLink(method)}<small>${esc(method.label || "")}</small></div>`).join("") || '<div class="vn-empty"><strong>No active contact methods</strong></div>'}</div>
      </section>
      <section class="cd-detail-section"><header><h3>Organization</h3></header>
        <dl class="cd-meta-list"><div><dt>Type</dt><dd>${esc(organization?.organization_type || "Not set")}</dd></div><div><dt>Status</dt><dd>${esc(organization?.status || "Unknown")}</dd></div><div><dt>Website</dt><dd>${organization?.website && /^https?:\/\//i.test(organization.website) ? `<a href="${esc(organization.website)}" target="_blank" rel="noopener">${esc(organization.website)}</a>` : esc(organization?.website || "Not recorded")}</dd></div></dl>
      </section>`;
  }

  function renderContacts() {
    const contacts = Model.filterContacts(state.directory, filters());
    if (!contacts.some((contact) => contact.contact_id === state.selectedContactId)) state.selectedContactId = contacts[0]?.contact_id || "";
    $("cdContactCount").textContent = `Contacts (${contacts.length})`;
    $("cdContactResults").innerHTML = contacts.map((contact) => contactResult(contact, contact.contact_id === state.selectedContactId)).join("");
    $("cdContactEmpty").classList.toggle("is-hidden", contacts.length > 0);
    renderContactDetail(contacts.find((contact) => contact.contact_id === state.selectedContactId));
  }

  function organizationResult(organization, selected) {
    const visibleContacts = Model.filterContacts(state.directory, filters()).filter((contact) => contact.organization_id === organization.organization_id);
    const categories = categoryNames(organization.organization_id);
    return `<button class="vn-result-row${selected ? " is-selected" : ""}" type="button" data-organization-id="${esc(organization.organization_id)}">
      <span><strong>${esc(organization.name)}</strong><small>${esc(categories.map((category) => category.name).join(", ") || organization.organization_type)}</small><span class="vn-result-meta">${visibleContacts.length} visible contact${visibleContacts.length === 1 ? "" : "s"} · ${esc(organization.status)}</span></span>
      ${icon("chevron-right")}
    </button>`;
  }

  function renderOrganizationDetail(organization) {
    if (!organization) {
      $("cdOrganizationDetail").innerHTML = '<div class="vn-empty"><i data-lucide="building-2"></i><strong>Select an organization</strong><p>Organization details will appear here.</p></div>';
      return;
    }
    const visibleContacts = Model.filterContacts(state.directory, filters()).filter((contact) => contact.organization_id === organization.organization_id);
    const categories = categoryNames(organization.organization_id);
    $("cdOrganizationDetail").innerHTML = `
      <header class="vn-detail-header"><div><h2>${esc(organization.name)}</h2><p>${icon("building-2")}${esc(organization.organization_type)} · Stable ID: ${esc(organization.organization_id)}</p></div>${chip(organization.status)}</header>
      <p class="cd-detail-intro">${esc(organization.notes || "No additional notes recorded.")}</p>
      <section class="cd-detail-section"><header><h3>Categories</h3></header><div class="cd-chip-row">${categories.map((category) => chip(category.name)).join("") || chip("Category not assigned")}</div></section>
      <section class="cd-detail-section"><header><h3>Visible contacts</h3><span>${visibleContacts.length}</span></header>
        <div class="cd-contact-list">${visibleContacts.map((contact) => {
          const branches = branchIds(contact.contact_id);
          return `<article class="cd-contact-row"><header><div><strong>${esc(contact.contact_name)}</strong><p>${esc(contact.role || "Role not recorded")}</p></div>${chip(contact.status)}</header><div class="cd-chip-row">${contact.visibility_scope === "ADMIN_ONLY" ? chip("Admin only", "admin") : branches.map((branch) => chip(branch, "branch")).join("") || chip("All branches", "branch")}</div></article>`;
        }).join("") || '<div class="vn-empty"><strong>No contacts visible in this access context</strong></div>'}</div>
      </section>
      <section class="cd-detail-section"><header><h3>Organization details</h3></header>
        <dl class="cd-meta-list"><div><dt>Website</dt><dd>${organization.website && /^https?:\/\//i.test(organization.website) ? `<a href="${esc(organization.website)}" target="_blank" rel="noopener">${esc(organization.website)}</a>` : esc(organization.website || "Not recorded")}</dd></div><div><dt>Status</dt><dd>${esc(organization.status)}</dd></div><div><dt>Updated</dt><dd>${esc(organization.updated_at || "Unknown")}</dd></div></dl>
      </section>`;
  }

  function renderOrganizations() {
    const organizations = Model.filterOrganizations(state.directory, filters());
    if (!organizations.some((organization) => organization.organization_id === state.selectedOrganizationId)) state.selectedOrganizationId = organizations[0]?.organization_id || "";
    $("cdOrganizationCount").textContent = `Organizations (${organizations.length})`;
    $("cdOrganizationResults").innerHTML = organizations.map((organization) => organizationResult(organization, organization.organization_id === state.selectedOrganizationId)).join("");
    $("cdOrganizationEmpty").classList.toggle("is-hidden", organizations.length > 0);
    renderOrganizationDetail(organizations.find((organization) => organization.organization_id === state.selectedOrganizationId));
  }

  function issueRecord(issue) {
    const maps = Model.index(state.directory);
    if (issue.entity_type === "CONTACT") return maps.contacts.get(issue.entity_id)?.contact_name || issue.entity_id;
    if (issue.entity_type === "ORGANIZATION") return maps.organizations.get(issue.entity_id)?.name || issue.entity_id;
    return issue.entity_id;
  }

  function renderReview() {
    const allowed = state.role === "Admin";
    const issues = Model.reviewIssues(state.directory, filters());
    $("cdReviewRestricted").classList.toggle("is-hidden", allowed);
    $("cdReviewTableFrame").classList.toggle("is-hidden", !allowed);
    $("cdReviewSummary").classList.toggle("is-hidden", !allowed);
    if (!allowed) return;
    const high = issues.filter((issue) => ["High", "Critical"].includes(issue.severity)).length;
    const visibility = issues.filter((issue) => issue.issue_type === "UNASSIGNED_VISIBILITY").length;
    const category = issues.filter((issue) => issue.issue_type === "MISSING_CATEGORY").length;
    $("cdReviewSummary").innerHTML = [["Open", issues.length], ["High priority", high], ["Visibility", visibility], ["Category", category]]
      .map(([label, value]) => `<div><span>${esc(label)}</span><strong>${value}</strong></div>`).join("");
    $("cdReviewRows").innerHTML = issues.map((issue) => `<tr><td>${esc(issue.issue_type)}</td><td><strong>${esc(issueRecord(issue))}</strong><span class="vn-cell-subtext">${esc(issue.entity_id)}</span></td><td>${esc(issue.issue_description)}</td><td><span class="cd-review-${esc(issue.severity.toLowerCase())}">${esc(issue.severity)}</span></td></tr>`).join("");
  }

  function activeFilterCount() {
    return [state.role !== "Admin", state.branch !== "All", state.category !== "All", state.status !== "All"].filter(Boolean).length;
  }

  function renderFilters() {
    $("cdRole").value = state.role;
    $("cdBranch").value = state.branch;
    $("cdCategory").value = state.category;
    $("cdStatus").value = state.status;
    $("cdBranch").querySelector('option[value="All"]').disabled = state.role === "Viewer";
    const count = activeFilterCount();
    $("cdActiveFilterCount").textContent = count ? String(count) : "";
  }

  function render() {
    renderFilters();
    renderContacts();
    renderOrganizations();
    renderReview();
    if (window.lucide) window.lucide.createIcons();
  }

  function setView(view) {
    state.view = view;
    document.querySelectorAll("[data-view]").forEach((tab) => {
      const selected = tab.dataset.view === view;
      tab.classList.toggle("is-active", selected);
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    ["contacts", "organizations", "review"].forEach((name) => {
      const element = $({ contacts: "cdContactsView", organizations: "cdOrganizationsView", review: "cdReviewView" }[name]);
      element.classList.toggle("is-hidden", name !== view);
    });
    $("cdToolbar").classList.toggle("is-hidden", view === "review");
    render();
  }

  function bind() {
    document.querySelectorAll("[data-view]").forEach((tab) => tab.addEventListener("click", () => setView(tab.dataset.view)));
    $("cdSearch").addEventListener("input", (event) => { state.query = event.target.value; render(); });
    $("cdRole").addEventListener("change", (event) => {
      state.role = event.target.value;
      if (state.role === "Viewer" && state.branch === "All") state.branch = state.directory.branches[0]?.branch_id || "";
      render();
    });
    $("cdBranch").addEventListener("change", (event) => { state.branch = event.target.value; render(); });
    $("cdCategory").addEventListener("change", (event) => { state.category = event.target.value; render(); });
    $("cdStatus").addEventListener("change", (event) => { state.status = event.target.value; render(); });
    $("cdReset").addEventListener("click", () => {
      state.query = ""; state.role = "Admin"; state.branch = "All"; state.category = "All"; state.status = "All";
      $("cdSearch").value = "";
      render();
    });
    $("cdMobileFilters").addEventListener("click", () => {
      const open = $("cdToolbar").classList.toggle("is-open");
      $("cdMobileFilters").setAttribute("aria-expanded", String(open));
    });
    $("cdContactResults").addEventListener("click", (event) => {
      const row = event.target.closest("[data-contact-id]");
      if (!row) return;
      state.selectedContactId = row.dataset.contactId;
      renderContacts();
      if (window.lucide) window.lucide.createIcons();
    });
    $("cdOrganizationResults").addEventListener("click", (event) => {
      const row = event.target.closest("[data-organization-id]");
      if (!row) return;
      state.selectedOrganizationId = row.dataset.organizationId;
      renderOrganizations();
      if (window.lucide) window.lucide.createIcons();
    });
    $("cdAccessInfo").addEventListener("click", () => $("cdAccessDialog").showModal());
    $("cdRefresh").addEventListener("click", load);
  }

  async function load() {
    $("cdLoading").classList.remove("is-hidden");
    ["cdContactsView", "cdOrganizationsView", "cdReviewView"].forEach((id) => $(id).classList.add("is-hidden"));
    try {
      state.loadResult = await Repository.load();
      state.directory = Model.normalizeDirectory(state.loadResult.payload);
      renderFilterOptions();
      renderSource();
      $("cdLoading").classList.add("is-hidden");
      setView(state.view);
    } catch (error) {
      $("cdLoading").innerHTML = `<div class="vn-empty"><i data-lucide="circle-alert"></i><strong>Contact directory unavailable</strong><p>${esc(error.message)}</p></div>`;
      if (window.lucide) window.lucide.createIcons();
    }
  }

  bind();
  load();
})();
