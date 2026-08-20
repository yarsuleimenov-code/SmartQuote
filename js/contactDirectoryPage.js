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
    query: "",
    branch: "All",
    category: "All",
    status: "All"
  };

  function formatDate(value) {
    if (!value) return "Unknown";
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? esc(value)
      : new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(date);
  }

  function filters() {
    return {
      query: state.query,
      role: "Admin",
      branch: state.branch,
      category: state.category,
      status: state.status
    };
  }

  function sourceLabel() {
    const prefix = state.loadResult.source === "remote" ? "Live" : state.loadResult.source === "cache" ? "Cached" : "Bundled";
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
    banner.innerHTML = `<strong>${state.loadResult.source === "cache" ? "Cached data." : "Bundled snapshot."}</strong> Showing the ${sourceKind} from ${formatDate(state.directory.snapshot_at)}.${state.loadResult.reason ? ` ${esc(state.loadResult.reason)}` : ""}`;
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

  function methodLink(method) {
    const value = esc(method.contact_value);
    if (method.channel === "EMAIL") return `<a href="mailto:${value}">${value}</a>`;
    if (method.channel === "PHONE") return `<a href="tel:${esc(method.contact_value.replace(/[^+\d]/g, ""))}">${value}</a>`;
    if (["WEBSITE", "FORM"].includes(method.channel) && /^https?:\/\//i.test(method.contact_value)) {
      return `<a href="${value}" target="_blank" rel="noopener">${value}</a>`;
    }
    return `<span>${value}</span>`;
  }

  function renderMethods(contactId) {
    const methods = Model.contactMethods(state.directory, contactId);
    if (!methods.length) return '<span class="cd-muted">Not recorded</span>';
    return `<div class="cd-methods">${methods.map((method) => `<div class="cd-method-entry"><strong>${esc(method.channel.toLowerCase())}</strong>${methodLink(method)}</div>`).join("")}</div>`;
  }

  function renderBranches(contact) {
    const branches = Model.contactBranches(state.directory, contact.contact_id);
    if (contact.visibility_scope === "ALL_BRANCHES") return '<span class="cd-branch">All branches</span>';
    if (!branches.length) return '<span class="cd-muted">Not assigned</span>';
    return branches.map((branch) => `<span class="cd-branch">${esc(branch)}</span>`).join("");
  }

  function renderCategories(organizationId) {
    const categories = Model.organizationCategories(state.directory, organizationId);
    return categories.length ? categories.map((category) => esc(category.name)).join(", ") : '<span class="cd-muted">Not assigned</span>';
  }

  function renderStatus(status) {
    const variant = status === "Active" ? "is-active" : status === "Inactive" ? "is-inactive" : "is-muted";
    return `<span class="vn-status ${variant}">${esc(status)}</span>`;
  }

  function renderContacts() {
    const contacts = Model.filterContacts(state.directory, filters());
    const organizations = Model.index(state.directory).organizations;
    $("cdContactCount").textContent = `Contacts (${contacts.length})`;
    $("cdContactRows").innerHTML = contacts.map((contact) => {
      const organization = organizations.get(contact.organization_id);
      return `<tr>
        <td><span class="cd-primary">${esc(organization?.name || "Unknown organization")}</span>${organization?.organization_type ? `<span class="cd-secondary">${esc(organization.organization_type)}</span>` : ""}</td>
        <td><span class="cd-primary">${esc(contact.contact_name)}</span></td>
        <td>${esc(contact.role || "Not recorded")}</td>
        <td>${renderMethods(contact.contact_id)}</td>
        <td>${renderCategories(contact.organization_id)}</td>
        <td>${renderBranches(contact)}</td>
        <td>${renderStatus(contact.status)}</td>
      </tr>`;
    }).join("");
    $("cdContactTableFrame").classList.toggle("is-hidden", contacts.length === 0);
    $("cdContactEmpty").classList.toggle("is-hidden", contacts.length > 0);
    if (window.lucide) window.lucide.createIcons();
  }

  function activeFilterCount() {
    return [state.branch !== "All", state.category !== "All", state.status !== "All"].filter(Boolean).length;
  }

  function renderFilters() {
    $("cdBranch").value = state.branch;
    $("cdCategory").value = state.category;
    $("cdStatus").value = state.status;
    const count = activeFilterCount();
    $("cdActiveFilterCount").textContent = count ? String(count) : "";
  }

  function render() {
    renderFilters();
    renderContacts();
  }

  function resetFilters() {
    state.query = "";
    state.branch = "All";
    state.category = "All";
    state.status = "All";
    $("cdSearch").value = "";
    render();
    $("cdSearch").focus();
  }

  function bind() {
    $("cdSearch").addEventListener("input", (event) => { state.query = event.target.value; renderContacts(); });
    $("cdBranch").addEventListener("change", (event) => { state.branch = event.target.value; render(); });
    $("cdCategory").addEventListener("change", (event) => { state.category = event.target.value; render(); });
    $("cdStatus").addEventListener("change", (event) => { state.status = event.target.value; render(); });
    $("cdReset").addEventListener("click", resetFilters);
    $("cdMobileFilters").addEventListener("click", () => {
      const open = $("cdToolbar").classList.toggle("is-open");
      $("cdMobileFilters").setAttribute("aria-expanded", String(open));
    });
    $("cdRefresh").addEventListener("click", load);
  }

  async function load() {
    $("cdLoading").classList.remove("is-hidden");
    $("cdDirectoryView").classList.add("is-hidden");
    try {
      state.loadResult = await Repository.load();
      state.directory = Model.normalizeDirectory(state.loadResult.payload);
      renderFilterOptions();
      renderSource();
      render();
      $("cdLoading").classList.add("is-hidden");
      $("cdDirectoryView").classList.remove("is-hidden");
    } catch (error) {
      $("cdLoading").innerHTML = `<div class="vn-empty"><i data-lucide="circle-alert"></i><strong>Contact directory unavailable</strong><p>${esc(error.message)}</p></div>`;
      if (window.lucide) window.lucide.createIcons();
    }
  }

  bind();
  load();
})();
