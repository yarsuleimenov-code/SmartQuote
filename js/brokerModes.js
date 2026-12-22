(function () {
  const tabs = Array.from(document.querySelectorAll(".broker-segments [role='tab']"));
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));
  const keyFor = (tab) => tab.id.replace("broker-tab-", "");
  const quoteActions = document.getElementById("broker-quote-actions");
  const quickPanel = document.getElementById("broker-panel-quick");
  const movingForm = document.getElementById("broker-moving-form");
  const crateForm = document.getElementById("broker-crate-form");
  const toolForms = new Map([["crate", crateForm], ["moving", movingForm]]);
  const amount = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
  const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  const movingRates = Object.freeze({ minimum: 300, mile: 2, hour: 150, shared: 3.5, dedicated: 5.5 });
  let quickRequest;

  function openQuickQuote() {
    quickRequest ??= fetch("quick-quote.html", { credentials: "same-origin" })
      .then((response) => {
        if (!response.ok) throw new Error("Quick Quote unavailable");
        return response.text();
      })
      .then((html) => {
        const source = new DOMParser().parseFromString(html, "text/html");
        const content = source.querySelector("[data-quick-quote-page]");
        const styles = source.getElementById("quickQuoteStyles");
        if (!content || !styles) throw new Error("Missing Quick Quote content");
        document.head.append(styles);
        quickPanel.replaceChildren(...content.childNodes);
        window.initQuickQuote();
      })
      .catch(() => {
        const message = document.createElement("p");
        message.className = "broker-load-message";
        message.textContent = "Quick Quote could not be loaded. ";
        const link = document.createElement("a");
        link.className = "text-teal-700 underline";
        link.href = "quick-quote.html";
        link.textContent = "Open Quick Quote";
        message.append(link);
        quickPanel.replaceChildren(message);
        quickRequest = undefined;
      });
  }

  function showMode(key, updateUrl) {
    const selected = tabs.find((tab) => keyFor(tab) === key) || tabs[0];
    tabs.forEach((tab, index) => {
      const active = tab === selected;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[index].hidden = !active;
    });
    quoteActions.hidden = selected !== tabs[0];
    if (keyFor(selected) === "quick") openQuickQuote();

    if (updateUrl) {
      const url = new URL(window.location.href);
      if (selected === tabs[0]) url.searchParams.delete("view");
      else url.searchParams.set("view", keyFor(selected));
      const draftId = toolForms.get(keyFor(selected))?.dataset.draftId;
      if (draftId) url.searchParams.set("toolDraftId", draftId);
      else url.searchParams.delete("toolDraftId");
      if (url.href !== window.location.href) history.pushState(null, "", url);
      window.scrollTo(0, 0);
    }
  }

  document.querySelector(".broker-segments").addEventListener("keydown", (event) => {
    const index = tabs.indexOf(event.target);
    const destinations = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    if (index < 0 || !Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    const tab = tabs[destinations[event.key]];
    showMode(keyFor(tab), true);
    tab.focus();
  });
  tabs.forEach((tab) => tab.addEventListener("click", () => showMode(keyFor(tab), true)));
  const crateSummary = document.getElementById("broker-crate-summary");
  const crateVolume = document.getElementById("broker-crate-volume");
  const crateArea = document.getElementById("broker-crate-area");
  const crateHandling = document.getElementById("broker-crate-handling");

  function renderCratePreview() {
    resetCratePreview();
    if (!crateForm.checkValidity()) return;
    const { fragile, heavy } = crateForm.elements;
    const [l, w, h] = ["length", "width", "height"].map((name) => crateForm.elements.namedItem(name).valueAsNumber);
    const volume = l * w * h / 1728;
    const area = 2 * (l * w + l * h + w * h) / 144;
    if (!Number.isFinite(volume) || !Number.isFinite(area)) {
      crateSummary.textContent = "Enter smaller dimensions.";
      return;
    }
    crateSummary.textContent = [l, w, h].map((value) => amount.format(value)).join(" × ") + " in";
    crateVolume.textContent = amount.format(volume) + " cu ft";
    crateArea.textContent = amount.format(area) + " sq ft";
    const flags = [fragile.checked && "Fragile", heavy.checked && "Extra heavy"].filter(Boolean);
    crateHandling.textContent = flags.length ? flags.join(", ") : "Standard";
  }
  crateForm.addEventListener("submit", (event) => {
    event.preventDefault();
    renderCratePreview();
  });
  function resetCratePreview() {
    crateSummary.textContent = "Enter the dimensions to preview the crate.";
    [crateVolume, crateArea, crateHandling].forEach((output) => { output.textContent = "—"; });
  }
  crateForm.addEventListener("reset", resetCratePreview);
  crateForm.addEventListener("input", (event) => {
    if (event.target.name !== "draftName") resetCratePreview();
  });

  function showMovingField(selector, field, visible) {
    movingForm.querySelector(selector).hidden = !visible;
    field.disabled = !visible;
    field.required = visible;
  }

  function renderMovingEstimate() {
    const { moveType, hours, pickupMiles, deliveryMiles, volume, directPickup, directDelivery } = movingForm.elements;
    const local = moveType.value === "local";
    const interstate = moveType.value === "shared" || moveType.value === "dedicated";
    const pickup = !interstate || directPickup.checked;
    const delivery = !local && (!interstate || directDelivery.checked);
    const pickupTitle = local ? "Truck dispatch" : "Direct pickup";
    movingForm.querySelector("[data-moving-pickup-label]").textContent = local ? "Billable truck miles" : "Pickup miles";
    movingForm.querySelector("[data-moving-options]").hidden = !interstate;
    showMovingField("[data-moving-pickup]", pickupMiles, pickup);
    showMovingField("[data-moving-delivery]", deliveryMiles, delivery);
    showMovingField("[data-moving-volume]", volume, interstate);
    document.getElementById("broker-moving-note").textContent = interstate
      ? "Enter total crew hours and shipment volume. Include only the direct legs being quoted."
      : local ? "Use the total billable mileage for the single truck dispatch."
        : "Enter billable miles for each leg and the total crew hours.";

    const dispatch = (field) => Math.max(movingRates.minimum, movingRates.mile * field.valueAsNumber);
    const lines = [
      [pickupTitle, pickup ? dispatch(pickupMiles) : null],
      ["Direct delivery", delivery ? dispatch(deliveryMiles) : null],
      ["Crew labor", movingRates.hour * hours.valueAsNumber],
      ["Interstate linehaul", interstate ? volume.valueAsNumber * movingRates[moveType.value] : null],
    ].filter(([, cost]) => cost !== null);
    const valid = movingForm.checkValidity() && lines.every(([, cost]) => Number.isFinite(cost));
    const outputs = lines.map(([label, cost]) => {
      const row = document.createElement("div");
      const title = document.createElement("dt");
      const value = document.createElement("dd");
      title.textContent = label;
      value.textContent = Number.isFinite(cost) && cost >= 0 ? currency.format(cost) : "—";
      row.append(title, value);
      return row;
    });
    document.getElementById("broker-moving-lines").replaceChildren(...outputs);
    const total = lines.reduce((sum, [, cost]) => sum + Math.round(cost * 100), 0) / 100;
    document.getElementById("broker-moving-total").textContent = valid && Number.isFinite(total) ? currency.format(total) : "—";
  }

  movingForm.addEventListener("submit", (event) => event.preventDefault());
  movingForm.addEventListener("input", renderMovingEstimate);
  renderMovingEstimate();

  function refreshToolResult(type) {
    if (type === "crate") renderCratePreview();
    else renderMovingEstimate();
  }

  function draftStatus(form, message) {
    form.querySelector("[data-tool-draft-status]").textContent = message;
  }

  function toolFields(form) {
    return Array.from(form.elements).filter((field) => field.name);
  }

  function rememberToolDraft(type, id) {
    const url = new URL(window.location.href);
    if (url.searchParams.get("view") !== type) return;
    if (id) url.searchParams.set("toolDraftId", id);
    else url.searchParams.delete("toolDraftId");
    history.replaceState(null, "", url);
  }

  function toolSummary(type) {
    if (type === "crate") return {
      details: crateVolume.textContent === "—" ? "Dimensions incomplete" : crateSummary.textContent,
      result: crateVolume.textContent,
    };
    const { moveType, hours } = movingForm.elements;
    const mode = moveType.selectedOptions[0].textContent;
    return {
      details: hours.value ? mode + " · " + hours.value + " h" : mode,
      result: document.getElementById("broker-moving-total").textContent,
    };
  }

  function openToolDraft(type, id) {
    const form = toolForms.get(type);
    if (!form || !id || form.dataset.draftId === id) return;
    try {
      const draft = window.ToolDraftStorage.load(type, id);
      if (!draft) {
        draftStatus(form, "Draft not found in this browser.");
        return;
      }
      for (const field of toolFields(form)) {
        const value = draft.fields[field.name];
        if (field.type === "checkbox" && typeof value === "boolean") field.checked = value;
        else if (typeof value === "string") field.value = value;
      }
      form.dataset.draftId = draft.id;
      refreshToolResult(type);
      draftStatus(form, "Draft loaded.");
    } catch {
      draftStatus(form, "Could not load drafts from browser storage.");
    }
  }

  for (const [type, form] of toolForms) {
    function saveDraft(generate = false) {
      refreshToolResult(type);
      const summary = toolSummary(type);
      if (generate && !form.reportValidity()) return;
      if (generate && summary.result === "—") {
        draftStatus(form, "Check the calculation before generating an estimate.");
        return;
      }
      const fields = Object.fromEntries(toolFields(form).map((field) => [
        field.name, field.type === "checkbox" ? field.checked : field.value,
      ]));
      fields.draftName = fields.draftName.trim();
      try {
        const draft = window.ToolDraftStorage.save(type, form.dataset.draftId, fields, summary);
        form.dataset.draftId = draft.id;
        rememberToolDraft(type, draft.id);
        draftStatus(form, "Draft saved in this browser.");
        return draft;
      } catch (error) {
        draftStatus(form, error.message === "This draft no longer exists." ? error.message : "Could not save the draft in this browser.");
      }
    }
    form.querySelector("[data-save-tool-draft]").addEventListener("click", () => saveDraft());
    form.querySelector("[data-generate-tool-estimate]").addEventListener("click", () => {
      const draft = saveDraft(true);
      if (!draft) return;
      const panel = document.getElementById("broker-panel-" + type);
      const lines = Array.from(panel.querySelectorAll(".broker-lines > div"), (row) =>
        [row.querySelector("dt").textContent, row.querySelector("dd").textContent]);
      try {
        const estimate = window.ToolEstimateStorage.generate(type, draft, lines);
        location.assign("estimates.html?" + new URLSearchParams({ tab: type, estimate: estimate.id }));
      } catch {
        draftStatus(form, "Draft saved. Could not save the estimate in this browser.");
      }
    });
    form.addEventListener("input", () => draftStatus(form, ""));
    form.addEventListener("reset", () => {
      delete form.dataset.draftId;
      rememberToolDraft(type, null);
      draftStatus(form, "");
      if (type === "moving") queueMicrotask(renderMovingEstimate);
    });
  }

  function modeFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const type = params.get("view");
    showMode(type, false);
    openToolDraft(type, params.get("toolDraftId"));
  }
  window.addEventListener("popstate", modeFromUrl);
  modeFromUrl();
})();
