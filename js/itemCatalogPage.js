(function () {
  const byId = (id) => document.getElementById(id);
  const state = { catalog:null, source:"remote", readOnly:true, isAdmin:false, editing:null, editingMode:"edit" };

  function escapeHtml(value) {
    return String(value ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;");
  }

  function mapBy(list, key) { return new Map((list || []).map((entry) => [entry[key], entry])); }
  function dateInputValue(value) {
    if (!value) return "";
    const text = String(value);
    if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
    const date = new Date(text);
    if (Number.isNaN(date.getTime())) return text.slice(0, 10);
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }
  function profileFor(variant) { return mapBy(state.catalog?.packaging_profiles, "packaging_profile_id").get(variant.packaging_profile_id) || {}; }
  function typeFor(variant) { return mapBy(state.catalog?.item_types, "item_type_id").get(variant.item_type_id) || {}; }
  function categoryFor(variant) { return mapBy(state.catalog?.categories, "category_id").get(typeFor(variant).category_id) || {}; }
  const controlledMarketSizes = {
    type_bed_frame:["Twin","Twin XL","Full","Queen","King","California King","Oversized King"],
    type_mattress:["Twin","Twin XL","Full","Queen","King","California King"],
    type_headboard:["Twin","Twin XL","Full","Queen","King","California King","Oversized King"],
    type_bunk_bed:["Twin","Twin XL","Full","Queen"],
    type_daybed:["Twin","Twin XL","Full","Oversized Twin XL"],
  };

  function displayNameFor(type, marketSizeLabel) {
    const label = String(marketSizeLabel || "").trim();
    if (!label) return type?.name || "";
    if (["type_bed_frame","type_mattress","type_headboard"].includes(type?.item_type_id) && !label.includes("·")) return `${label} ${type.name}`;
    return `${type?.name || "Item"} — ${label}`;
  }

  function marketLabelFor(variant) { return String(variant.market_size_label || "").trim(); }

  function metricsFor(variant) {
    const profile = profileFor(variant);
    return window.ItemCatalogCalculations.calculate({
      ...variant,
      packagingProfileName:profile.name,
      defaultPackagingFactor:profile.default_packaging_factor,
      minimumPackagingFactor:profile.minimum_packaging_factor,
      defaultStowabilityFactor:profile.default_stowability_factor,
      defaultPackagingWeightLb:profile.default_packaging_weight_lb,
    });
  }

  function notice(message, kind = "info") {
    const node = byId("catalogNotice");
    node.className = `min-w-0 flex-1 rounded-lg border px-4 py-3 text-sm ${kind === "error" ? "border-red-300 bg-red-50 text-red-800" : kind === "cached" ? "border-amber-300 bg-amber-50 text-amber-900" : "border-sky-200 bg-sky-50 text-sky-800"}`;
    node.textContent = message;
  }

  function filteredVariants() {
    const search = byId("catalogSearch").value.trim().toLowerCase();
    const category = byId("categoryFilter").value;
    const size = byId("sizeFilter").value;
    const packaging = byId("packagingFilter").value;
    const confidence = byId("confidenceFilter").value;
    const risk = byId("riskFilter").value;
    const status = byId("statusFilter").value;
    return (state.catalog?.item_variants || []).filter((variant) => {
      const type = typeFor(variant);
      const synonyms = /credenza|sideboard/i.test(type.name || "") ? ["credenza","sideboard","buffet"] : [];
      if (variant.market_size_label === "Full" && /bed|mattress|headboard/i.test(type.name || "")) synonyms.push("full size", "double bed");
      if (variant.market_size_label === "California King") synonyms.push("cal king");
      if (/sectional/i.test(type.name || "")) synonyms.push("modular sofa");
      const haystack = [variant.display_name, variant.market_size_label, variant.variant_code, type.name, ...(type.aliases || []), ...synonyms].join(" ").toLowerCase();
      return (!search || haystack.includes(search)) && (!category || type.category_id === category) && (!size || variant.size_variant === size) && (!packaging || variant.packaging_profile_id === packaging)
        && (!confidence || variant.confidence === confidence) && (!risk || variant.access_risk === risk) && (!status || variant.status === status);
    }).sort((a,b) => {
      const sort = byId("sortCatalog").value;
      if (sort === "category") return String(categoryFor(a).name).localeCompare(String(categoryFor(b).name)) || String(a.display_name).localeCompare(String(b.display_name));
      if (sort === "volume_desc") return metricsFor(b).estimatedOperationalVolumeFt3 - metricsFor(a).estimatedOperationalVolumeFt3;
      if (sort === "weight_desc") return metricsFor(b).estimatedPackedWeightLb - metricsFor(a).estimatedPackedWeightLb;
      return String(a.display_name).localeCompare(String(b.display_name));
    });
  }

  function actionButtons(variant) {
    const iconButton = (action, label, icon, colorClass = "text-slate-600") => `<button type="button" data-action="${action}" data-id="${escapeHtml(variant.item_id)}" class="inline-flex h-8 w-8 items-center justify-center rounded-md ${colorClass} hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500" aria-label="${label}" title="${label}"><i data-lucide="${icon}" class="h-4 w-4" aria-hidden="true"></i></button>`;
    const view = iconButton("view", "View", "eye", "text-teal-700");
    if (!state.isAdmin || state.readOnly) return view;
    const statusAction = variant.status === "Inactive" ? "reactivate" : "deactivate";
    return `${view}${iconButton(statusAction, statusAction === "deactivate" ? "Deactivate" : "Reactivate", statusAction === "deactivate" ? "circle-off" : "rotate-ccw", statusAction === "deactivate" ? "text-red-700" : "text-teal-700")}`;
  }

  function confidenceIcon(confidence) {
    const config = {
      High: ["shield-check", "text-emerald-600"],
      Medium: ["shield-alert", "text-amber-500"],
      Low: ["shield-x", "text-red-600"],
    }[confidence] || ["shield-question", "text-slate-400"];
    const label = `${confidence || "Unknown"} confidence`;
    return `<span class="inline-flex items-center justify-center ${config[1]}" role="img" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}"><i data-lucide="${config[0]}" class="h-5 w-5" aria-hidden="true"></i><span class="sr-only">${escapeHtml(label)}</span></span>`;
  }

  function accessRiskBadge(risk) {
    if (!risk) return '<span class="text-slate-400" aria-label="Access risk not set">—</span>';
    const color = { Low:"bg-emerald-50 text-emerald-700", Medium:"bg-amber-50 text-amber-700", High:"bg-red-50 text-red-700" }[risk] || "bg-slate-50 text-slate-600";
    return `<span class="inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${color}">${escapeHtml(risk)}</span>`;
  }

  function render() {
    const variants = filteredVariants();
    byId("catalogRows").innerHTML = variants.map((variant) => {
      const type = typeFor(variant), category = categoryFor(variant), profile = profileFor(variant), metrics = metricsFor(variant);
      const brokerName = marketLabelFor(variant) && ["type_bed_frame","type_mattress","type_headboard"].includes(type.item_type_id) ? displayNameFor(type, marketLabelFor(variant)) : (type.name || variant.display_name);
      return `<tr class="align-top text-slate-700"><td class="px-4 py-3"><strong class="block text-slate-900">${escapeHtml(brokerName)}</strong><span class="block text-xs font-medium text-teal-700">${escapeHtml(marketLabelFor(variant) || "Market size not set")}</span><span class="text-xs text-slate-400">${escapeHtml(variant.variant_code)}</span></td><td class="px-4 py-3">${escapeHtml(category.name || "-")}</td><td class="px-4 py-3"><span class="font-semibold">${escapeHtml(variant.size_variant)}</span><span class="block text-[11px] text-slate-400">Technical</span></td><td class="px-4 py-3 whitespace-nowrap">${variant.unpacked_length_in} × ${variant.unpacked_width_in} × ${variant.unpacked_height_in}</td><td class="px-4 py-3">${metrics.physicalVolumeFt3.toFixed(1)}</td><td class="px-4 py-3"><span class="block">${escapeHtml(profile.name || "-")}</span><span class="text-xs text-slate-400">×${metrics.packagingFactor.toFixed(2)}</span></td><td class="px-4 py-3">×${metrics.stowabilityFactor.toFixed(2)}</td><td class="px-4 py-3 font-semibold">${metrics.estimatedOperationalVolumeFt3.toFixed(1)}</td><td class="px-4 py-3">${Math.round(metrics.estimatedPackedWeightLb)}</td><td class="px-4 py-3">${variant.suggested_team_size}</td><td class="px-4 py-3 text-center">${confidenceIcon(variant.confidence)}</td><td class="px-4 py-3">${accessRiskBadge(variant.access_risk)}</td><td class="px-4 py-3">${escapeHtml(variant.status)}</td><td class="px-4 py-3"><div class="flex justify-end gap-1 whitespace-nowrap">${actionButtons(variant)}</div></td></tr>`;
    }).join("");
    window.lucide?.createIcons();
    byId("catalogEmpty").classList.toggle("hidden", variants.length > 0);
    byId("catalogCount").textContent = `${variants.length} item${variants.length === 1 ? "" : "s"}`;
    byId("catalogVersion").textContent = state.catalog ? `v${state.catalog.schema_version} · ${state.catalog.catalog_version}` : "Catalog unavailable";
  }

  function populateFilters() {
    byId("categoryFilter").innerHTML = '<option value="">All categories</option>' + (state.catalog.categories || []).map((category) => `<option value="${escapeHtml(category.category_id)}">${escapeHtml(category.name)}</option>`).join("");
    byId("packagingFilter").innerHTML = '<option value="">All packaging</option>' + (state.catalog.packaging_profiles || []).map((profile) => `<option value="${escapeHtml(profile.packaging_profile_id)}">${escapeHtml(profile.name)}</option>`).join("");
    const form = byId("itemForm");
    form.elements.category_id.innerHTML = (state.catalog.categories || []).filter((entry) => entry.status === "Active").map((entry) => `<option value="${escapeHtml(entry.category_id)}">${escapeHtml(entry.name)}</option>`).join("");
    form.elements.packaging_profile_id.innerHTML = (state.catalog.packaging_profiles || []).filter((entry) => entry.status === "Active").map((entry) => `<option value="${escapeHtml(entry.packaging_profile_id)}">${escapeHtml(entry.name)}</option>`).join("");
    populateTypes();
  }

  function populateTypes(selected) {
    const form = byId("itemForm");
    const categoryId = form.elements.category_id.value;
    const types = (state.catalog?.item_types || []).filter((entry) => entry.status === "Active" && (!categoryId || entry.category_id === categoryId));
    form.elements.item_type_id.innerHTML = types.map((entry) => `<option value="${escapeHtml(entry.item_type_id)}"${entry.item_type_id === selected ? " selected" : ""}>${escapeHtml(entry.name)}</option>`).join("");
    populateMarketSizeOptions();
  }

  function populateMarketSizeOptions() {
    const form = byId("itemForm");
    const options = controlledMarketSizes[form.elements.item_type_id.value] || [];
    byId("marketSizeOptions").innerHTML = options.map((value) => `<option value="${escapeHtml(value)}"></option>`).join("");
  }

  function currentFormRecord() {
    const form = byId("itemForm"), data = Object.fromEntries(new FormData(form).entries());
    ["unpacked_length_in","unpacked_width_in","unpacked_height_in","unpacked_weight_lb","packaging_factor_override","packaging_weight_lb_override","stowability_factor_override","sample_size","suggested_team_size"].forEach((field) => {
      if (Object.prototype.hasOwnProperty.call(data, field)) data[field] = data[field] === "" ? null : Number(data[field]);
    });
    ["stackable","irregular_shape","fragile","requires_packaging","disassembly_recommended"].forEach((field) => {
      if (!form.elements[field].disabled) data[field] = form.elements[field].checked;
    });
    return { ...state.editing, ...data };
  }

  function formCalculationInput(record) {
    const profile = mapBy(state.catalog?.packaging_profiles,"packaging_profile_id").get(record.packaging_profile_id) || {};
    return { ...record, packagingProfileName:profile.name, defaultPackagingFactor:profile.default_packaging_factor, minimumPackagingFactor:profile.minimum_packaging_factor, defaultStowabilityFactor:profile.default_stowability_factor, defaultPackagingWeightLb:profile.default_packaging_weight_lb };
  }

  function updatePreview() {
    const form = byId("itemForm");
    const type = mapBy(state.catalog?.item_types, "item_type_id").get(form.elements.item_type_id.value) || {};
    form.elements.display_name.value = displayNameFor(type, form.elements.market_size_label.value);
    const metrics = window.ItemCatalogCalculations.calculate(formCalculationInput(currentFormRecord()));
    byId("previewPhysical").textContent = `${metrics.physicalVolumeFt3.toFixed(1)} ft³`;
    byId("previewWeight").textContent = `${Math.round(metrics.estimatedPackedWeightLb)} lb`;
    byId("previewOperational").textContent = `${metrics.estimatedOperationalVolumeFt3.toFixed(1)} ft³`;
    byId("previewOversize").textContent = metrics.oversize ? "Yes" : "No";
  }

  function openForm(variant, mode = "edit") {
    const form = byId("itemForm"); form.reset();
    state.editing = variant ? { ...variant } : null;
    state.editingMode = mode;
    byId("formTitle").textContent = !state.isAdmin || state.readOnly ? "View Item" : mode === "duplicate" ? "Duplicate Item" : variant ? "Edit Item" : "Add Item";
    byId("conflictNotice").classList.add("hidden");
    if (variant) {
      const type = typeFor(variant);
      form.elements.category_id.value = type.category_id;
      populateTypes(variant.item_type_id);
      Object.entries(variant).forEach(([key,value]) => { const control = form.elements[key]; if (!control) return; if (control.type === "checkbox") control.checked = Boolean(value); else control.value = control.type === "date" ? dateInputValue(value) : value == null ? "" : value; });
    } else { populateTypes(); form.elements.status.value = "Draft"; form.elements.suggested_team_size.value = 1; }
    if (mode === "duplicate") {
      state.editing = null;
      form.elements.variant_code.value = `${variant.variant_code}_copy`;
      form.elements.status.value = "Draft";
    }
    form.querySelectorAll("input,select,textarea").forEach((control) => { control.disabled = !state.isAdmin || state.readOnly; });
    byId("saveItemButton").classList.toggle("hidden", !state.isAdmin || state.readOnly);
    updatePreview(); byId("itemDialog").showModal();
  }

  function showErrors(errors) {
    document.querySelectorAll("[data-error]").forEach((node) => { node.textContent = errors[node.dataset.error] || ""; });
  }

  async function save(event) {
    event.preventDefault();
    const record = currentFormRecord();
    record.item_id = record.item_id || `item_${record.variant_code}`.toLowerCase().replace(/[^a-z0-9_]+/g,"_");
    record.expected_record_version = state.editing?.record_version || 0;
    const validation = window.ItemCatalogCalculations.validate(formCalculationInput(record));
    const errors = { ...validation.errors };
    ["item_type_id","variant_code","display_name","size_variant"].forEach((field) => { if (!record[field]) errors[field] = "Required."; });
    if (record.status === "Active" && !record.market_size_label) errors.market_size_label = "Required for Active items.";
    const allowedMarketSizes = controlledMarketSizes[record.item_type_id];
    if (record.market_size_label && allowedMarketSizes && !allowedMarketSizes.includes(record.market_size_label)) errors.market_size_label = "Select a standard market size for this Item Type.";
    showErrors(errors); if (Object.keys(errors).length) return;
    byId("saveItemButton").disabled = true;
    try {
      const action = state.editingMode === "duplicate" ? "duplicate_item_variant" : "save_item_variant";
      const response = await window.ItemCatalogRepository.mutate(action, record, state.catalog.catalog_version);
      state.catalog = response.catalog; byId("itemDialog").close(); populateFilters(); render(); notice("Item saved to the corporate catalog.");
    } catch (error) {
      if (error.conflict) { const node=byId("conflictNotice"); node.textContent="This record changed on the server. Your form was not saved. Reload and review the current version before retrying."; node.classList.remove("hidden"); }
      else notice(error.message, "error");
    } finally { byId("saveItemButton").disabled = false; }
  }

  async function setStatus(variant, status) {
    try {
      const payload = { entity_type:"item_variant", entity_id:variant.item_id, status, expected_record_version:variant.record_version };
      const response = await window.ItemCatalogRepository.mutate("set_item_catalog_status", payload, state.catalog.catalog_version);
      state.catalog = response.catalog; populateFilters(); render(); notice(`Item status changed to ${status}.`);
    } catch (error) { notice(error.conflict ? "Catalog changed before this action. Reload and review the latest data." : error.message, "error"); }
  }

  async function loadCatalog() {
    notice("Item Catalog is loading. Please wait.");
    byId("retryCatalog").classList.add("hidden");
    try {
      const loaded = await window.ItemCatalogRepository.load(); Object.assign(state, loaded); state.readOnly = loaded.source === "cache" || !state.isAdmin;
      if (loaded.source === "cache") { notice(`API unavailable. Showing cached data from ${new Date(loaded.cachedAt).toLocaleString()}; editing is disabled.`, "cached"); byId("retryCatalog").classList.remove("hidden"); }
      else if (!state.isAdmin) notice("Viewing Active catalog items. Administration mode is required to edit.");
      else notice("Connected to the corporate Item Catalog.");
      byId("addItemButton").classList.toggle("hidden", !state.isAdmin || state.readOnly); populateFilters(); render();
    } catch (error) {
      state.catalog = null; state.readOnly = true;
      notice(`Item Catalog is unavailable: ${error.message}`, "error");
      byId("addItemButton").classList.add("hidden"); byId("catalogRows").innerHTML = ""; byId("catalogCount").textContent = "0 items"; byId("catalogVersion").textContent = "Catalog unavailable";
      byId("catalogEmpty").classList.remove("hidden"); byId("retryCatalog").classList.remove("hidden");
    }
  }

  async function initialize() {
    try { const response=await fetch("/api/admin/session"); state.isAdmin=response.ok && (await response.json()).isAdmin === true; } catch { state.isAdmin=false; }
    await loadCatalog();
  }

  ["catalogSearch","categoryFilter","sizeFilter","packagingFilter","confidenceFilter","riskFilter","statusFilter","sortCatalog"].forEach((id) => byId(id).addEventListener(id === "catalogSearch" ? "input" : "change", render));
  byId("addItemButton").addEventListener("click", () => openForm(null));
  byId("retryCatalog").addEventListener("click", loadCatalog);
  byId("closeDialog").addEventListener("click", () => byId("itemDialog").close()); byId("cancelDialog").addEventListener("click", () => byId("itemDialog").close());
  byId("itemForm").addEventListener("input", updatePreview); byId("itemForm").addEventListener("change", (event) => { if (event.target.name === "category_id") populateTypes(); if (event.target.name === "item_type_id") populateMarketSizeOptions(); updatePreview(); }); byId("itemForm").addEventListener("submit", save);
  byId("catalogRows").addEventListener("click", (event) => { const button=event.target.closest("[data-action]"); if(!button)return; const variant=(state.catalog.item_variants||[]).find((entry)=>entry.item_id===button.dataset.id); if(!variant)return; if(button.dataset.action==="view")openForm(variant,"view"); if(button.dataset.action==="edit")openForm(variant); if(button.dataset.action==="duplicate")openForm(variant,"duplicate"); if(button.dataset.action==="deactivate")setStatus(variant,"Inactive"); if(button.dataset.action==="reactivate")setStatus(variant,"Active"); });
  document.addEventListener("DOMContentLoaded", initialize);
})();
