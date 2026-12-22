(function () {
  const QUICK_DEFAULT_CREW = 2;

  const zoneZip = {
    "NY Area": "11211",
    Boston: "02108",
    "DC Area": "20001",
    "CA North": "94601",
    "CA South": "90021",
  };

  function byId(id) {
    return document.getElementById(id);
  }

  function currency(value) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(Number(value) || 0);
  }

  function number(value) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  function catalogItems() {
    const catalog = window.ReferenceItemCatalog?.active?.() || [];
    return catalog.length
      ? catalog
      : [{ id: "custom", label: "Custom", name: "", length: 0, width: 0, height: 0, weight: 0, packaging: "Blanket Wrap", flags: "Standard" }];
  }

  function catalogById(id) {
    return window.ReferenceItemCatalog?.byId?.(id) || catalogItems().find((item) => item.id === id) || catalogItems()[0];
  }

  function volumeFromDimensions(item) {
    return number(item.length) && number(item.width) && number(item.height)
      ? Math.ceil(number(item.length) * number(item.width) * number(item.height) / 1728)
      : 0;
  }

  function flagsFromCatalog(item) {
    const flags = String(item.flags || "").toLowerCase();
    return {
      fragile: flags.includes("fragile"),
      nonStackable: flags.includes("bulky") || flags.includes("non-stack"),
      crated: /crate/i.test(item.packaging || ""),
    };
  }

  function brokerPackaging(item) {
    if (/crate/i.test(item.packaging || "")) return "Custom Crate";
    if (item.packaging === "None") return "None";
    return "Blanket Wrap";
  }

  function createId() {
    return `quick-item-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  }

  function createDisplayId(prefix) {
    const shortPrefix = prefix === "EST" ? "ES" : "QD";
    const timePart = Date.now().toString(36).slice(-4).toUpperCase();
    const randomPart = Math.floor(Math.random() * 1296).toString(36).padStart(2, "0").toUpperCase();
    return `${shortPrefix}-${timePart}${randomPart}`;
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  let quickItems = [
    {
      id: "quick-1",
      template: "custom",
      name: "",
      volume: 0,
      weight: 0,
      qty: 1,
      fragile: false,
      nonStackable: false,
      crated: false,
      packaging: "Blanket Wrap",
    },
  ];
  let currentDraftId = "";

  function readItemControl(control) {
    const card = control.closest("[data-quick-item-index]");
    if (!card) return;
    const item = quickItems[Number(card.dataset.quickItemIndex)];
    if (!item) return;
    const field = control.dataset.field;
    if (field === "template") {
      applyTemplate(item, control.value);
      renderItems();
      return;
    }
    if (control.type === "checkbox") {
      item[field] = control.checked;
    } else if (["volume", "weight", "qty"].includes(field)) {
      item[field] = number(control.value);
    } else {
      item[field] = control.value;
    }
  }

  function applyTemplate(item, templateKey) {
    const template = catalogById(templateKey);
    const flags = flagsFromCatalog(template);
    item.template = template.id;
    item.name = template.name;
    item.volume = volumeFromDimensions(template);
    item.length = number(template.length);
    item.width = number(template.width);
    item.height = number(template.height);
    item.weight = template.weight;
    item.qty = item.qty || 1;
    item.packaging = brokerPackaging(template);
    item.fragile = flags.fragile;
    item.nonStackable = flags.nonStackable;
    item.crated = flags.crated;
  }

  function renderTemplateOptions(selected) {
    return catalogItems().map((template) => (
      `<option value="${template.id}"${template.id === selected ? " selected" : ""}>${template.label}</option>`
    )).join("");
  }

  function quickItemToFullItem(item) {
    const volume = Math.ceil(Math.max(number(item.volume), 0));
    const dimensionVolume = volumeFromDimensions(item);
    const useCatalogDimensions = number(item.length) && number(item.width) && number(item.height) && (!volume || dimensionVolume === volume);
    return {
      id: item.id,
      name: item.name,
      length: useCatalogDimensions ? number(item.length) : volume * 12,
      width: useCatalogDimensions ? number(item.width) : 12,
      height: useCatalogDimensions ? number(item.height) : 12,
      weight: number(item.weight),
      qty: number(item.qty, 1),
      packaging: item.packaging || (item.crated ? "Custom Crate" : "Blanket Wrap"),
      insurance: "Basic Liability",
      protectionPlan: "RV",
      protectionLegacyType: "Basic Liability",
      declaredValue: 0,
      storageDays: 0,
      fragile: Boolean(item.fragile),
      nonStackable: Boolean(item.nonStackable),
      crated: Boolean(item.crated),
      comment: item.name ? "Catalog transfer" : "",
    };
  }

  function buildQuote(estimateId = "QQ-NEW") {
    const pickupZone = byId("quickPickupZone").value;
    const deliveryZone = byId("quickDeliveryZone").value;
    const priority = byId("quickDeliveryPriority").value;
    return {
      estimateId,
      status: "draft",
      customer: {
        leadName: byId("quickLeadName").value.trim(),
        name: byId("quickCustomerName").value.trim(),
        phone: byId("quickCustomerPhone").value.trim(),
        email: "",
      },
      route: {
        pickupZip: zoneZip[pickupZone],
        deliveryZip: zoneZip[deliveryZone],
        pickupAddress: `${pickupZone} quick quote zone`,
        deliveryAddress: `${deliveryZone} quick quote zone`,
      },
      access: {
        pickup: { addressType: "House", coi: false, stairs: false, elevatorAvailable: true, elevatorUnavailable: false, narrowAccess: false, floor: 1, longCarryFt: 0, crew: QUICK_DEFAULT_CREW },
        delivery: { addressType: "House", coi: false, stairs: false, elevatorAvailable: true, elevatorUnavailable: false, narrowAccess: false, floor: 1, longCarryFt: 0, crew: QUICK_DEFAULT_CREW },
      },
      options: {
        exclusiveDelivery: priority === "Exclusive Delivery",
        priorityDate: priority === "Requested Date",
        pickupDirect: false,
        pickupDirectDate: "",
        deliveryDirect: false,
        deliveryDirectDate: "",
        helperRequirement: "Auto",
        deliveryType: priority === "Exclusive Delivery" ? "Exclusive Delivery" : "Consolidated Route",
        requestedDate: "",
        manualAdjustment: 0,
        extraLaborPeople: 0,
        extraLaborHours: 0,
        extraLaborRate: 50,
        notes: "",
      },
      items: quickItems.map(quickItemToFullItem),
    };
  }

  function renderItems() {
    byId("quickItems").innerHTML = quickItems.map((item, index) => `
      <div data-quick-item-index="${index}" class="py-3">
        <div class="grid grid-cols-12 gap-2 items-end text-sm">
          <label class="col-span-2">
            <span class="text-xs text-slate-400">Catalog Item</span>
            <select data-field="template" class="qq-control">${renderTemplateOptions(item.template || "custom")}</select>
          </label>
          <label class="col-span-5">
            <span class="text-xs text-slate-400">Item</span>
            <input data-field="name" class="qq-control font-semibold" value="${escapeHtml(item.name)}" />
          </label>
          <label class="col-span-2">
            <span class="text-xs text-slate-400">Volume, cu ft</span>
            <input data-field="volume" type="number" class="qq-control" value="${item.volume || 0}" />
          </label>
          <label class="col-span-2">
            <span class="text-xs text-slate-400">Weight, lb</span>
            <input data-field="weight" type="number" class="qq-control" value="${item.weight || 0}" />
          </label>
          <label class="col-span-1">
            <span class="text-xs text-slate-400">Qty</span>
            <input data-field="qty" type="number" min="1" class="qq-control" value="${item.qty || 1}" />
          </label>
          <div class="col-span-8 flex gap-5 pt-1">
            <label class="min-h-6 flex items-center gap-2"><input data-field="fragile" type="checkbox" class="accent-teal-500"${item.fragile ? " checked" : ""} />Fragile</label>
            <label class="min-h-6 flex items-center gap-2"><input data-field="nonStackable" type="checkbox" class="accent-teal-500"${item.nonStackable ? " checked" : ""} />Non-stack</label>
          </div>
          <div class="col-span-4 flex justify-end gap-1 pt-1 text-xs font-medium">
            <button data-action="duplicate" class="min-w-6 min-h-6 px-2 text-teal-700 hover:bg-teal-50 rounded" title="Duplicate item">Copy</button>
            <button data-action="clear" class="min-w-6 min-h-6 px-2 text-amber-700 hover:bg-amber-50 rounded" title="Clear item">Clear</button>
            <button data-action="delete" class="min-w-6 min-h-6 px-2 text-slate-500 hover:bg-red-50 hover:text-red-700 rounded" title="Delete item">Delete</button>
          </div>
        </div>
      </div>
    `).join("");
  }

  function createEmptyQuickItem(id = createId()) {
    return {
      id,
      template: "custom",
      name: "",
      volume: 0,
      weight: 0,
      qty: 1,
      fragile: false,
      nonStackable: false,
      crated: false,
      packaging: "Blanket Wrap",
    };
  }

  function buildSnapshot(quote, result) {
    const createdAt = new Date();
    const validUntil = new Date(createdAt.getTime() + 14 * 24 * 60 * 60 * 1000);
    return {
      snapshotVersion: 2,
      formulaVersion: window.CalculatorVariables?.formulaVersion || "unknown",
      variablesSnapshot: window.PricingConfig?.snapshot?.() || null,
      calculationContract: result.calculationContract || null,
      createdAt: createdAt.toISOString(),
      validUntil: validUntil.toISOString(),
      estimateId: quote.estimateId,
      status: "quick-generated",
      quote,
      result,
    };
  }

  function updateSummary() {
    const quote = buildQuote();
    const result = window.PricingCalculator.calculateQuote(quote);
    const low = result.totals.finalPrice ? result.totals.finalPrice * 0.9 : 0;
    const high = result.totals.finalPrice ? result.totals.finalPrice * 1.1 : 0;
    const hasBillableItems = result.items.length > 0;

    byId("quickRouteStatus").textContent = result.routeSupported ? "Route Ready" : "Unsupported Route";
    byId("quickRouteStatus").className = result.routeSupported
      ? "px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-semibold"
      : "px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-semibold";
    byId("quickReadiness").textContent = !result.routeSupported
      ? "Unsupported Route"
      : hasBillableItems
        ? "Ready"
        : "Add item details";
    byId("quickReadiness").className = !result.routeSupported
      ? "px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-semibold"
      : hasBillableItems
        ? "px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-semibold"
        : "px-3 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-semibold";
    byId("quickDistance").textContent = `${Math.round(result.distance)} mi`;
    byId("quickLowPrice").textContent = currency(low);
    byId("quickHighPrice").textContent = currency(high);
    byId("quickFinalPrice").textContent = currency(result.totals.finalPrice);
    byId("quickVehicle").textContent = result.vehicle.name;
    const estimatedCrew = result.requiredCrew || QUICK_DEFAULT_CREW;
    byId("quickCrew").textContent = `${estimatedCrew} ${estimatedCrew === 1 ? "person" : "people"}`;
    byId("quickEffectiveVolume").textContent = `${Math.ceil(result.totals.effectiveVolume || 0)} cu ft`;
    byId("quickWeight").textContent = `${result.totals.totalWeight.toFixed(0)} lb`;
    byId("quickPriceDrivers").innerHTML = renderPriceDrivers(quote, result);
    byId("quickWarnings").innerHTML = result.warnings.length
      ? result.warnings.map((warning) => `
          <div class="flex items-start gap-2 text-amber-800">
            <i data-lucide="alert-triangle" class="w-5 h-5 text-amber-700 flex-shrink-0"></i>
            <p class="text-amber-800">${escapeHtml(warning)}</p>
          </div>
        `).join("")
      : `
          <div class="flex items-center gap-2 text-green-700">
            <i data-lucide="check-circle" class="w-5 h-5 text-green-700 flex-shrink-0"></i>
            <p class="text-green-800">No quick qualification warnings.</p>
          </div>
        `;

    if (window.lucide) lucide.createIcons();
    return { quote, result };
  }

  function renderPriceDrivers(quote, result) {
    const roundedPhysicalVolume = quote.items.reduce((sum, item) => sum + number(item.length) / 12 * number(item.qty, 1), 0);
    const drivers = [
      { label: "Route", value: `${result.pickupZone} to ${result.deliveryZone}`, note: `${Math.round(result.distance || 0)} mi` },
      { label: "Crew assumption", value: `${QUICK_DEFAULT_CREW} people`, note: "quick quote default" },
      { label: "Rounded volume", value: `${roundedPhysicalVolume.toFixed(0)} cu ft`, note: "entered cu ft rounded up" },
      { label: "Vehicle", value: result.vehicle?.name || "-", note: "auto selected" },
    ];

    if (result.totals.packaging > 0) {
      drivers.push({ label: "Packaging", value: currency(result.totals.packaging), note: "template-based handling" });
    }
    if (quote.options.exclusiveDelivery) {
      drivers.push({ label: "Delivery option", value: "Exclusive", note: "higher operational cost" });
    } else if (quote.options.priorityDate) {
      drivers.push({ label: "Delivery option", value: "Requested date", note: "priority fee included" });
    }

    return drivers.map((driver) => `
      <div class="flex justify-between gap-3 border-b border-slate-100 last:border-0 py-2">
        <div>
          <p class="font-semibold text-slate-700">${escapeHtml(driver.label)}</p>
          <p class="text-xs text-slate-400">${escapeHtml(driver.note)}</p>
        </div>
        <p class="text-right font-bold text-slate-800">${escapeHtml(driver.value)}</p>
      </div>
    `).join("");
  }

  function saveFullDraft() {
    currentDraftId = currentDraftId || createDisplayId("QQ-D");
    const quote = buildQuote(currentDraftId);
    window.CalculatorStorage.save(quote);
    byId("quickDraftIdLabel").textContent = currentDraftId;
    byId("quickSaveState").textContent = `Saved ${currentDraftId}`;
  }

  function saveEstimateSnapshot() {
    currentDraftId = currentDraftId || createDisplayId("QQ-D");
    const draftQuote = buildQuote(currentDraftId);
    window.CalculatorStorage.save(draftQuote);
    const estimateId = createDisplayId("EST");
    const quote = buildQuote(estimateId);
    const result = window.PricingCalculator.calculateQuote(quote);
    window.CalculatorStorage.saveEstimateSnapshot(buildSnapshot(quote, result));
    byId("quickDraftIdLabel").textContent = currentDraftId;
  }

  function bindEvents() {
    const notesToggle = document.querySelector("[data-quick-notes-toggle]");
    notesToggle.setAttribute("aria-controls", "quickNotesContent");
    notesToggle.setAttribute("aria-expanded", "false");
    notesToggle.addEventListener("click", () => {
      const hidden = byId("quickNotesContent").classList.toggle("hidden");
      byId("quickNotesChevron").classList.toggle("rotate-180", !hidden);
      notesToggle.setAttribute("aria-expanded", String(!hidden));
    });
    document.querySelectorAll("[data-quick-recalculate]").forEach((control) => {
      control.addEventListener("input", updateSummary);
      control.addEventListener("change", updateSummary);
    });
    byId("quickItems").addEventListener("input", (event) => {
      readItemControl(event.target);
      updateSummary();
    });
    byId("quickItems").addEventListener("change", (event) => {
      readItemControl(event.target);
      updateSummary();
    });
    byId("quickItems").addEventListener("click", (event) => {
      if (!event.target.dataset.action) return;
      const card = event.target.closest("[data-quick-item-index]");
      if (!card) return;
      const itemIndex = Number(card.dataset.quickItemIndex);
      const item = quickItems[itemIndex];
      if (event.target.dataset.action === "duplicate" && item) {
        quickItems.splice(quickItems.indexOf(item) + 1, 0, { ...item, id: createId(), name: item.name ? `${item.name} copy` : "" });
      } else if (event.target.dataset.action === "clear") {
        quickItems[itemIndex] = createEmptyQuickItem(item?.id);
      } else if (event.target.dataset.action === "delete" && quickItems.length === 1) {
        quickItems = [createEmptyQuickItem(item?.id)];
      } else if (event.target.dataset.action === "delete") {
        quickItems.splice(itemIndex, 1);
      }
      renderItems();
      updateSummary();
    });
    const addQuickItem = () => {
      quickItems.push(createEmptyQuickItem());
      renderItems();
      updateSummary();
    };
    document.querySelectorAll("[data-quick-add-item]").forEach((button) => {
      button.addEventListener("click", addQuickItem);
    });
    byId("quickSaveDraft").addEventListener("click", saveFullDraft);
    [byId("quickFullQuoteBottom")].filter(Boolean).forEach((link) => {
      link.addEventListener("click", saveFullDraft);
    });
    [byId("quickEstimateBottom")].filter(Boolean).forEach((link) => {
      link.addEventListener("click", saveEstimateSnapshot);
    });
  }

  window.initQuickQuote = () => {
    const items = byId("quickItems");
    if (!items || items.dataset.initialized) return;
    items.dataset.initialized = "true";
    renderItems();
    bindEvents();
    updateSummary();
  };
  document.addEventListener("DOMContentLoaded", window.initQuickQuote);
})();
