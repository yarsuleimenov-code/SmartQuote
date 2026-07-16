(function () {
  const dash = "—";
  const byId = (id) => document.getElementById(id);
  const numberOrNull = (value) => value === null || value === undefined || value === "" || !Number.isFinite(Number(value)) ? null : Number(value);
  const money = (value) => numberOrNull(value) === null ? dash : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 }).format(Number(value));
  const percent = (value) => numberOrNull(value) === null ? dash : `${(Number(value) * 100).toFixed(1)}%`;
  const text = (value) => value === null || value === undefined || value === "" ? dash : String(value);
  const esc = (value) => text(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
  const dateTime = (value) => value ? new Date(value).toLocaleString() : dash;

  function financialOutputOf(snapshot) {
    return snapshot?.result?.calculationContract?.financialOutput || snapshot?.calculationContract?.financialOutput || null;
  }

  function traceOf(snapshot) {
    return snapshot?.result?.calculationContract?.formulaTrace || snapshot?.calculationContract?.formulaTrace || null;
  }

  function actualOf(snapshot) {
    return snapshot?.actualFinancialRecord || snapshot?.result?.actualFinancialRecord || null;
  }

  function quotedReconciliationStatus(financialOutput) {
    const entries = Object.values(financialOutput?.reconciliation || {}).filter((entry) => entry && typeof entry === "object" && "delta" in entry);
    if (!entries.length) return "Unavailable";
    return entries.every((entry) => Math.abs(Number(entry.delta) || 0) <= 0.01) ? "RECONCILED" : "REVIEW_REQUIRED";
  }

  function buildViewModel(snapshot) {
    const financialOutput = financialOutputOf(snapshot);
    if (!financialOutput) return null;
    const review = window.CalculationContract?.buildFinancialReview?.(financialOutput, actualOf(snapshot)) || null;
    const order = financialOutput.order || {};
    const shadow = financialOutput.routePair?.shadowComparison || {};
    const trace = traceOf(snapshot);
    return {
      snapshot,
      financialOutput,
      trace,
      review,
      estimateId: snapshot.estimateId || snapshot.quote?.estimateId || snapshot.snapshotId,
      customer: snapshot.quote?.customer?.leadName || snapshot.quote?.customer?.name || "Customer not set",
      route: `${snapshot.result?.pickupZone || snapshot.quote?.pickup?.state || "Origin"} → ${snapshot.result?.deliveryZone || snapshot.quote?.delivery?.state || "Destination"}`,
      production: {
        customerPrice: order.sellSide?.finalCustomerPrice,
        operationalCost: order.buySide?.directOperationalCost,
        grossProfit: order.profitability?.grossProfitAmount,
        grossMargin: order.profitability?.grossMarginPercent,
      },
      shadow: {
        activationMode: shadow.activationMode || financialOutput.routePair?.activationMode || "SHADOW",
        routeEconomicsV1Price: shadow.routeEconomicsV1Price,
        routeEconomicsV2Price: shadow.routeEconomicsV2Price ?? shadow.ceoPreviewPrice,
        priceDelta: shadow.priceDelta ?? shadow.deltaVsProduction,
      },
      actualStatus: review?.actualFinancialRecord?.status || review?.quotedVsActual?.status || "NOT_AVAILABLE",
      reconciliationStatus: quotedReconciliationStatus(financialOutput),
    };
  }

  function resolveSnapshot(snapshots, requestedId) {
    if (!snapshots.length) return null;
    if (!requestedId) return snapshots[0];
    return snapshots.find((snapshot) => [snapshot.snapshotId, snapshot.estimateId, snapshot.quote?.estimateId].includes(requestedId)) || null;
  }

  function row(label, value) { return `<div class="flex items-center justify-between gap-3 py-2"><dt class="text-slate-500">${esc(label)}</dt><dd class="font-semibold text-slate-800">${esc(value)}</dd></div>`; }
  function auditCell(label, value) { return `<div class="rounded-lg bg-slate-50 p-3"><dt class="text-xs text-slate-500">${esc(label)}</dt><dd class="mt-1 break-words font-semibold text-slate-800">${esc(value)}</dd></div>`; }
  function kpi(label, value, note) { return `<article class="oe-kpi"><p class="text-xs text-slate-500">${esc(label)}</p><p class="mt-2 text-lg font-bold text-slate-900">${esc(value)}</p>${note ? `<p class="mt-1 text-[11px] text-slate-400">${esc(note)}</p>` : ""}</article>`; }

  function renderActual(vm) {
    const variance = vm.review?.quotedVsActual || {};
    const quoted = variance.quoted || {};
    const actual = variance.actual || {};
    const rows = [
      ["Total Cost", quoted.totalCost, actual.totalCost, variance.variance?.totals?.totalCost?.delta, money],
      ["Net Revenue", quoted.netRevenue, actual.netRevenue, variance.variance?.totals?.netRevenue?.delta, money],
      ["Gross Profit", quoted.grossProfit, actual.grossProfit, variance.variance?.totals?.grossProfit?.delta, money],
      ["Gross Margin", quoted.grossMargin, actual.grossMargin, variance.variance?.totals?.grossMargin?.delta, percent],
    ];
    byId("oeActualStatus").textContent = vm.actualStatus;
    byId("oeActualRows").innerHTML = rows.map(([label, quotedValue, actualValue, delta, formatter]) => `<tr><td class="px-3 py-2 font-semibold text-slate-700">${esc(label)}</td><td class="px-3 py-2 text-right">${esc(formatter(quotedValue))}</td><td class="px-3 py-2 text-right">${esc(formatter(actualValue))}</td><td class="px-3 py-2 text-right">${esc(formatter(delta))}</td></tr>`).join("");
  }

  function render(snapshot) {
    const vm = buildViewModel(snapshot);
    byId("oeUnavailable").classList.toggle("hidden", Boolean(vm));
    byId("oeView").classList.toggle("hidden", !vm);
    if (!vm) return;
    byId("oeEstimateTitle").textContent = `Estimate #${vm.estimateId || "Unknown"}`;
    byId("oeContext").textContent = `${vm.customer} · ${vm.route} · Frozen snapshot`;
    byId("oeMode").textContent = "PRODUCTION";
    byId("oeCostBreakdownLink").href = `breakdown.html?estimateId=${encodeURIComponent(snapshot.snapshotId)}`;
    byId("oeKpis").innerHTML = [
      kpi("Customer Price", money(vm.production.customerPrice), "Production"),
      kpi("Operational Cost", money(vm.production.operationalCost), "Production"),
      kpi("Gross Profit", money(vm.production.grossProfit), "Production"),
      kpi("Gross Margin", percent(vm.production.grossMargin), "Production"),
      kpi("Actual Data Status", vm.actualStatus, "Actual Financial Contract"),
      kpi("Reconciliation Status", vm.reconciliationStatus, "Financial Output Contract"),
    ].join("");
    byId("oeProductionRows").innerHTML = row("Customer Price", money(vm.production.customerPrice)) + row("Operational Cost", money(vm.production.operationalCost)) + row("Gross Profit", money(vm.production.grossProfit)) + row("Gross Margin", percent(vm.production.grossMargin));
    byId("oeShadowRows").innerHTML = row("Activation Mode", vm.shadow.activationMode) + row("Route Economics v1", money(vm.shadow.routeEconomicsV1Price)) + row("Route Economics v2", money(vm.shadow.routeEconomicsV2Price)) + row("Delta vs Production", money(vm.shadow.priceDelta));
    renderActual(vm);
    window.FormulaTraceView?.render?.(vm.trace, true);
    const contract = snapshot.result?.calculationContract || snapshot.calculationContract || {};
    byId("oeAuditRows").innerHTML = [
      ["Snapshot ID", snapshot.snapshotId], ["Estimate ID", vm.estimateId], ["Snapshot version", snapshot.snapshotVersion],
      ["Financial Output version", vm.financialOutput.contractVersion || vm.financialOutput.version], ["Formula version", vm.financialOutput.formulaVersion || vm.trace?.calculation_version],
      ["Formula Trace version", vm.trace?.trace_version], ["Calculated at", dateTime(vm.trace?.generated_at || snapshot.calculationTimestamp || snapshot.createdAt)],
      ["Production reconciliation", vm.reconciliationStatus], ["Formula Trace reconciliation", vm.trace?.reconciliation?.status || "Unavailable"],
      ["Actual data status", vm.actualStatus], ["Actual record ID", vm.review?.actualFinancialRecord?.recordId], ["Variables version", snapshot.variablesVersion],
    ].map(([label, value]) => auditCell(label, value)).join("");
    if (window.lucide) lucide.createIcons();
  }

  function activateTab(name) {
    const panels = { overview: "oeOverview", actual: "oeActual", trace: "oeTrace", audit: "oeAudit" };
    document.querySelectorAll("[data-oe-tab]").forEach((tab) => { const active = tab.dataset.oeTab === name; tab.setAttribute("aria-selected", String(active)); tab.tabIndex = active ? 0 : -1; });
    Object.entries(panels).forEach(([key, id]) => { byId(id).hidden = key !== name; });
  }

  function init() {
    const snapshots = window.CalculatorStorage?.listEstimateSnapshots?.() || [];
    const requestedId = new URLSearchParams(window.location.search).get("estimateId");
    const selected = resolveSnapshot(snapshots, requestedId);
    const select = byId("oeRecordSelect");
    select.innerHTML = snapshots.length ? snapshots.map((snapshot) => `<option value="${esc(snapshot.snapshotId)}"${snapshot === selected ? " selected" : ""}>${esc(snapshot.estimateId || snapshot.quote?.estimateId || snapshot.snapshotId)} · ${esc(snapshot.quote?.customer?.leadName || snapshot.quote?.customer?.name || "Customer")}</option>`).join("") : '<option value="">No frozen estimates found</option>';
    if (requestedId && !selected) byId("oeUnavailableMessage").textContent = "The requested frozen estimate was not found. No other order was substituted.";
    render(selected);
    select.addEventListener("change", () => { const snapshot = snapshots.find((entry) => entry.snapshotId === select.value); render(snapshot); history.replaceState(null, "", `?estimateId=${encodeURIComponent(select.value)}`); });
    document.querySelectorAll("[data-oe-tab]").forEach((tab) => tab.addEventListener("click", () => activateTab(tab.dataset.oeTab)));
    byId("oeTraceExpand").addEventListener("click", () => window.FormulaTraceView?.setExpanded?.(true));
    byId("oeTraceCollapse").addEventListener("click", () => window.FormulaTraceView?.setExpanded?.(false));
  }

  window.OrderEconomics = { buildViewModel, resolveSnapshot, quotedReconciliationStatus, financialOutputOf, traceOf, actualOf };
  if (typeof document !== "undefined") document.addEventListener("DOMContentLoaded", init);
})();
