(function () {
  const rootId = "routeEconomicsReferenceRoot";
  let routeEconomics = null;
  let statusMessage = "";
  let statusType = "info";

  function clone(value) {
    return JSON.parse(JSON.stringify(value || null));
  }

  function percent(value) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? Math.round(parsed * 10000) / 100 : "";
  }

  function decimalPercent(value) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed / 100 : null;
  }

  function money(value) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function load() {
    routeEconomics = clone(window.PricingConfig.readRouteEconomics());
  }

  function save() {
    try {
      readForm();
      routeEconomics = window.PricingConfig.saveRouteEconomics(routeEconomics);
      statusMessage = "Route Economics saved. New quotes will use the updated configuration.";
      statusType = "success";
    } catch (error) {
      statusMessage = error.validationErrors?.join(" ") || error.message || "Route Economics validation failed.";
      statusType = "error";
    }
    render();
  }

  function readForm() {
    const root = document.getElementById(rootId);
    if (!root) return;

    routeEconomics.fallbackPlannedUtilization = decimalPercent(root.querySelector("[data-field='fallbackPlannedUtilization']")?.value);
    routeEconomics.routeEconomicsMode = root.querySelector("[data-field='routeEconomicsMode']")?.value || "ROUTE_PAIR_REVENUE_ALLOCATION";
    routeEconomics.routeEconomicsActivationMode = root.querySelector("[data-field='routeEconomicsActivationMode']")?.value || "SHADOW";
    routeEconomics.sharedCostAllocationMethod = root.querySelector("[data-field='sharedCostAllocationMethod']")?.value || "PLANNED_CAPACITY_SHARE";
    routeEconomics.priceImpactThresholds = {
      informationalMaxDeltaPercent: decimalPercent(root.querySelector("[data-field='informationalMaxDeltaPercent']")?.value),
      reviewRequiredMaxDeltaPercent: decimalPercent(root.querySelector("[data-field='reviewRequiredMaxDeltaPercent']")?.value),
    };
    routeEconomics.updatedBy = root.querySelector("[data-field='updatedBy']")?.value || "System";
    routeEconomics.changeNotes = root.querySelector("[data-field='changeNotes']")?.value || "";

    routeEconomics.routePairs.forEach((routePair, pairIndex) => {
      const pairRoot = root.querySelector(`[data-route-pair-index='${pairIndex}']`);
      if (!pairRoot) return;
      routePair.name = pairRoot.querySelector("[data-field='name']")?.value || routePair.name;
      routePair.roundTripManagerFee = money(pairRoot.querySelector("[data-field='roundTripManagerFee']")?.value);
      routePair.oneWayManagerFee = money(pairRoot.querySelector("[data-field='oneWayManagerFee']")?.value);
      const marginValue = pairRoot.querySelector("[data-field='targetMarginRate']")?.value;
      routePair.targetMarginRate = marginValue === "" ? null : decimalPercent(marginValue);
      routePair.active = Boolean(pairRoot.querySelector("[data-field='active']")?.checked);

      routePair.directions.forEach((direction, directionIndex) => {
        const directionRoot = pairRoot.querySelector(`[data-direction-index='${directionIndex}']`);
        if (!directionRoot) return;
        direction.originMarket = directionRoot.querySelector("[data-field='originMarket']")?.value || "";
        direction.destinationMarket = directionRoot.querySelector("[data-field='destinationMarket']")?.value || "";
        direction.distanceMiles = money(directionRoot.querySelector("[data-field='distanceMiles']")?.value);
        direction.plannedUtilization = decimalPercent(directionRoot.querySelector("[data-field='plannedUtilization']")?.value);
        direction.revenueAllocationShare = decimalPercent(directionRoot.querySelector("[data-field='revenueAllocationShare']")?.value);
        direction.active = Boolean(directionRoot.querySelector("[data-field='active']")?.checked);
      });
    });
  }

  function directionRows(routePair) {
    return (routePair.directions || []).map((direction, index) => `
      <tr data-direction-index="${index}">
        <td class="px-4 py-3"><input data-field="originMarket" class="w-20 rounded-lg border border-slate-200 px-3 py-2" value="${escapeHtml(direction.originMarket)}" /></td>
        <td class="px-4 py-3"><input data-field="destinationMarket" class="w-20 rounded-lg border border-slate-200 px-3 py-2" value="${escapeHtml(direction.destinationMarket)}" /></td>
        <td class="px-4 py-3"><input data-field="plannedUtilization" type="number" step="0.01" min="0.01" max="100" class="w-28 rounded-lg border border-slate-200 px-3 py-2 text-right" value="${percent(direction.plannedUtilization)}" /></td>
        <td class="px-4 py-3"><input data-field="revenueAllocationShare" type="number" step="0.01" min="0" max="100" class="w-28 rounded-lg border border-slate-200 px-3 py-2 text-right" value="${percent(direction.revenueAllocationShare)}" /></td>
        <td class="px-4 py-3"><input data-field="distanceMiles" type="number" step="1" min="0" class="w-28 rounded-lg border border-slate-200 px-3 py-2 text-right" value="${escapeHtml(direction.distanceMiles)}" /></td>
        <td class="px-4 py-3 text-center"><input data-field="active" type="checkbox" class="accent-teal-500" ${direction.active !== false ? "checked" : ""} /></td>
      </tr>
    `).join("");
  }

  function routePairCard(routePair, index) {
    return `
      <div data-route-pair-index="${index}" class="rounded-lg border border-slate-200 bg-white overflow-hidden">
        <div class="grid grid-cols-1 lg:grid-cols-5 gap-4 p-5 border-b border-slate-200">
          <label class="text-sm text-slate-600">Route Pair Name
            <input data-field="name" class="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-800" value="${escapeHtml(routePair.name)}" />
          </label>
          <label class="text-sm text-slate-600">Round-trip Manager Fee
            <input data-field="roundTripManagerFee" type="number" step="0.01" class="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-right text-slate-800" value="${escapeHtml(routePair.roundTripManagerFee)}" />
          </label>
          <label class="text-sm text-slate-600">One-way Manager Fee
            <input data-field="oneWayManagerFee" type="number" step="0.01" class="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-right text-slate-800" value="${escapeHtml(routePair.oneWayManagerFee)}" />
          </label>
          <label class="text-sm text-slate-600">Target Margin, %
            <input data-field="targetMarginRate" type="number" step="0.01" class="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-right text-slate-800" value="${routePair.targetMarginRate === null ? "" : percent(routePair.targetMarginRate)}" placeholder="Global" />
          </label>
          <label class="flex items-end gap-2 text-sm text-slate-600">
            <input data-field="active" type="checkbox" class="mb-3 accent-teal-500" ${routePair.active !== false ? "checked" : ""} />
            <span class="mb-2">Active</span>
          </label>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead class="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th class="px-4 py-3 text-left">Origin</th>
                <th class="px-4 py-3 text-left">Destination</th>
                <th class="px-4 py-3 text-right">Planned Utilization, %</th>
                <th class="px-4 py-3 text-right">Revenue Allocation, %</th>
                <th class="px-4 py-3 text-right">Distance</th>
                <th class="px-4 py-3 text-center">Active</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">${directionRows(routePair)}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  function render() {
    const root = document.getElementById(rootId);
    if (!root || !routeEconomics) return;
    const validation = window.PricingConfig.validateRouteEconomics(routeEconomics);
    const statusClass = statusType === "error" ? "bg-rose-50 text-rose-700 border-rose-200" : "bg-emerald-50 text-emerald-700 border-emerald-200";
    root.innerHTML = `
      <section class="bg-white rounded-xl border border-slate-200 p-5 mb-6">
        <div class="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between mb-5">
          <div>
            <p class="text-xs uppercase tracking-wide text-slate-400">References</p>
            <h3 class="text-lg font-bold text-slate-800">Route Economics</h3>
            <p class="text-sm text-slate-500">Editable route pair variables used directly by the pricing engine.</p>
          </div>
          <button id="saveRouteEconomics" class="inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700">Save Route Economics</button>
        </div>
        <div class="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-5">
          <label class="text-sm text-slate-600">Mode
            <input data-field="routeEconomicsMode" class="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-800" value="${escapeHtml(routeEconomics.routeEconomicsMode)}" readonly />
          </label>
          <label class="text-sm text-slate-600">Activation
            <select data-field="routeEconomicsActivationMode" class="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-800">
              ${["OFF", "SHADOW", "ACTIVE"].map((mode) => `<option value="${mode}" ${routeEconomics.routeEconomicsActivationMode === mode ? "selected" : ""}>${mode}</option>`).join("")}
            </select>
          </label>
          <label class="text-sm text-slate-600">Fallback Utilization, %
            <input data-field="fallbackPlannedUtilization" type="number" step="0.01" min="0.01" max="100" class="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-right text-slate-800" value="${percent(routeEconomics.fallbackPlannedUtilization)}" />
          </label>
          <label class="text-sm text-slate-600">Shared Cost Allocation
            <select data-field="sharedCostAllocationMethod" class="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-800">
              <option value="PLANNED_CAPACITY_SHARE" ${routeEconomics.sharedCostAllocationMethod === "PLANNED_CAPACITY_SHARE" ? "selected" : ""}>Planned capacity share</option>
            </select>
          </label>
          <label class="text-sm text-slate-600">Info Delta Max, %
            <input data-field="informationalMaxDeltaPercent" type="number" step="0.01" min="0" class="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-right text-slate-800" value="${percent(routeEconomics.priceImpactThresholds?.informationalMaxDeltaPercent)}" />
          </label>
          <label class="text-sm text-slate-600">Review Delta Max, %
            <input data-field="reviewRequiredMaxDeltaPercent" type="number" step="0.01" min="0" class="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-right text-slate-800" value="${percent(routeEconomics.priceImpactThresholds?.reviewRequiredMaxDeltaPercent)}" />
          </label>
          <label class="text-sm text-slate-600">Updated By
            <input data-field="updatedBy" class="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-800" value="${escapeHtml(routeEconomics.updatedBy)}" />
          </label>
          <label class="text-sm text-slate-600">Configuration Version
            <input class="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-500" value="${escapeHtml(routeEconomics.routeEconomicsConfigVersion)}" readonly />
          </label>
        </div>
        <label class="block text-sm text-slate-600 mb-5">Change Notes
          <input data-field="changeNotes" class="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-800" value="${escapeHtml(routeEconomics.changeNotes)}" />
        </label>
        <div class="space-y-4">${(routeEconomics.routePairs || []).map(routePairCard).join("")}</div>
        ${statusMessage ? `<div class="mt-4 rounded-lg border px-4 py-3 text-sm ${statusClass}">${escapeHtml(statusMessage)}</div>` : ""}
        ${validation.valid ? "" : `<div class="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">${escapeHtml(validation.errors.join(" "))}</div>`}
      </section>
    `;
    root.querySelector("#saveRouteEconomics")?.addEventListener("click", save);
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (!document.getElementById(rootId) || !window.PricingConfig) return;
    load();
    render();
  });
})();
