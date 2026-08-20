(function () {
  const array = (value) => Array.isArray(value) ? value : [];
  const text = (value) => String(value ?? "").trim();
  const lower = (value) => text(value).toLowerCase();
  const activeRecord = (record) => !["inactive", "archived"].includes(lower(record?.status));

  function normalizeDirectory(raw = {}) {
    return {
      ...raw,
      organizations: array(raw.organizations),
      contacts: array(raw.contacts),
      contact_methods: array(raw.contact_methods),
      branches: array(raw.branches),
      contact_branches: array(raw.contact_branches),
      categories: array(raw.categories),
      organization_categories: array(raw.organization_categories),
      user_branch_access: array(raw.user_branch_access),
      data_review: array(raw.data_review)
    };
  }

  function index(directory) {
    return {
      organizations: new Map(directory.organizations.map((row) => [row.organization_id, row])),
      contacts: new Map(directory.contacts.map((row) => [row.contact_id, row])),
      categories: new Map(directory.categories.map((row) => [row.category_id, row])),
      branches: new Map(directory.branches.map((row) => [row.branch_id, row]))
    };
  }

  function contactMethods(directory, contactId) {
    return directory.contact_methods.filter((row) => row.contact_id === contactId && activeRecord(row));
  }

  function contactBranches(directory, contactId) {
    return directory.contact_branches
      .filter((row) => row.contact_id === contactId && activeRecord(row))
      .map((row) => row.branch_id);
  }

  function organizationCategories(directory, organizationId) {
    const categoryMap = new Map(directory.categories.map((row) => [row.category_id, row]));
    return directory.organization_categories
      .filter((row) => row.organization_id === organizationId && activeRecord(row))
      .map((row) => categoryMap.get(row.category_id))
      .filter(Boolean);
  }

  function visibilityAllows(directory, contact, context = {}) {
    if (!activeRecord(contact)) return false;
    const role = context.role || "Admin";
    const branch = context.branch || "All";
    const branches = contactBranches(directory, contact.contact_id);
    if (role === "Admin") {
      if (branch === "All") return true;
      return contact.visibility_scope === "ALL_BRANCHES" || branches.includes(branch);
    }
    if (!branch || branch === "All" || contact.visibility_scope === "ADMIN_ONLY") return false;
    return contact.visibility_scope === "ALL_BRANCHES" || (contact.visibility_scope === "ASSIGNED_BRANCHES" && branches.includes(branch));
  }

  function contactSearchText(directory, contact, maps = index(directory)) {
    const organization = maps.organizations.get(contact.organization_id);
    const methods = contactMethods(directory, contact.contact_id);
    const branches = contactBranches(directory, contact.contact_id);
    const categories = organizationCategories(directory, contact.organization_id);
    return lower([
      contact.contact_name,
      contact.role,
      contact.notes,
      organization?.name,
      organization?.organization_type,
      organization?.website,
      organization?.notes,
      ...methods.flatMap((method) => [method.channel, method.contact_value, method.label]),
      ...branches,
      ...categories.flatMap((category) => [category.name, category.category_type])
    ].join(" "));
  }

  function filterContacts(directory, filters = {}) {
    const maps = index(directory);
    const query = lower(filters.query);
    return directory.contacts
      .filter((contact) => visibilityAllows(directory, contact, filters))
      .filter((contact) => !filters.status || filters.status === "All" || contact.status === filters.status)
      .filter((contact) => !filters.category || filters.category === "All" || organizationCategories(directory, contact.organization_id).some((category) => category.category_id === filters.category))
      .filter((contact) => !query || contactSearchText(directory, contact, maps).includes(query))
      .sort((a, b) => {
        const orgA = maps.organizations.get(a.organization_id)?.name || "";
        const orgB = maps.organizations.get(b.organization_id)?.name || "";
        return orgA.localeCompare(orgB) || a.contact_name.localeCompare(b.contact_name);
      });
  }

  function filterOrganizations(directory, filters = {}) {
    const query = lower(filters.query);
    const contacts = filterContacts(directory, filters);
    const visibleOrgIds = new Set(contacts.map((contact) => contact.organization_id));
    return directory.organizations
      .filter(activeRecord)
      .filter((organization) => filters.role === "Admin" ? true : visibleOrgIds.has(organization.organization_id))
      .filter((organization) => !filters.status || filters.status === "All" || organization.status === filters.status)
      .filter((organization) => !filters.category || filters.category === "All" || organizationCategories(directory, organization.organization_id).some((category) => category.category_id === filters.category))
      .filter((organization) => {
        if (!query) return true;
        const related = contacts.filter((contact) => contact.organization_id === organization.organization_id);
        const categoryText = organizationCategories(directory, organization.organization_id).map((category) => category.name).join(" ");
        return lower([organization.name, organization.organization_type, organization.website, organization.notes, categoryText, ...related.map((contact) => contactSearchText(directory, contact))].join(" ")).includes(query);
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  function reviewIssues(directory, context = {}) {
    if (context.role !== "Admin") return [];
    return directory.data_review
      .filter((row) => lower(row.status) === "open")
      .sort((a, b) => {
        const rank = { Critical: 0, High: 1, Medium: 2, Low: 3 };
        return (rank[a.severity] ?? 9) - (rank[b.severity] ?? 9) || a.review_id.localeCompare(b.review_id);
      });
  }

  window.ContactDirectoryModel = {
    normalizeDirectory,
    index,
    activeRecord,
    contactMethods,
    contactBranches,
    organizationCategories,
    visibilityAllows,
    contactSearchText,
    filterContacts,
    filterOrganizations,
    reviewIssues
  };
})();
