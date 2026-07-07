(function () {
  const dash = "—";
  const tolerance = 0.01;

  function byId(id) {
    return document.getElementById(id);
  }

  function setText(id, value) {
    const element = byId(id);
    if (element) element.textContent = value;
  }

  function setHtml(id, value) {
    const element = byId(id);
    if (element) element.innerHTML = value;
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function isBlank(value) {
    return value === null || value === undefined || value === "";
  }

  function number(value) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  function formatCurrency(value) {
    if (isBlank(value)) return dash;
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(value));
  }

  function formatPercent(value) {
    if (isBlank(value)) return dash;
    return `${(Number(value) * 100).toFixed(2)}%`;
  }

  function formatMinutes(value) {
    if (isBlank(value)) return dash;
    return `${Number(value).toLocaleString("en-US", { maximumFractionDigits: 2 })} min`;
  }

  function formatHours(value) {
    if (isBlank(value)) return dash;
    return `${Number(value).toFixed(2)} hr`;
  }

  function formatNumber(value, suffix = "") {
    if (isBlank(value)) return dash;
    return `${Number(value).toLocaleString("en-US", { maximumFractionDigits: 2 })}${suffix}`;
  }

  function label(value) {
    if (isBlank(value)) return dash;
    return String(value)
      .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
      .replace(/[_-]+/g, " ")
      .trim()
      .split(/\s+/)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
      .join(" ");
  }

  function statusClass(status) {
    if (status === "BLOCK" || status === "critical") return "bg-red-100 text-red-700";
    if (status === "APPROVAL_REQUIRED" || status === "warning") return "bg-amber-100 text-amber-800";
    if (status === "STANDARD") return "bg-green-100 text-green-700";
    if (status === "UNRESOLVED") return "bg-red-50 text-red-700";
    if (status === "PROVISIONAL" || status === "REPORTING_ONLY") return "bg-amber-50 text-amber-800";
    if (status === "APPROVED") return "bg-green-50 text-green-700";
    return "bg-slate-100 text-slate-600";
  }

  function pill(value) {
    const rawLabel = isBlank(value) ? "" : `<!-- ${escapeHtml(String(value).replace(/_/g, " "))} -->`;
    return `<span class="inline-flex rounded-full px-2 py-1 text-xs font-semibold ${statusClass(value)}">${escapeHtml(label(value))}${rawLabel}</span>`;
  }

  function row(labelText, value, formatter = (entry) => escapeHtml(isBlank(entry) ? dash : entry)) {
    return `
      <div class="flex items-center justify-between gap-4 py-2">
        <span class="text-slate-500">${escapeHtml(labelText)}</span>
        <b class="text-right text-slate-800">${formatter(value)}</b>
      </div>
    `;
  }

  function card(labelText, value, formatter = formatCurrency) {
    return `
      <div class="rounded-lg border border-slate-200 bg-slate-50 p-4">
        <p class="text-xs text-slate-400">${escapeHtml(labelText)}</p>
        <p class="mt-1 text-xl font-bold text-slate-800">${formatter(value)}</p>
      </div>
    `;
  }

  function metric(labelText, value, formatter = formatCurrency, emphasis = false) {
    return `
      <div class="${emphasis ? "rounded-lg bg-slate-900 p-4 text-white" : "rounded-lg border border-slate-200 bg-white p-4"}">
        <p class="${emphasis ? "text-xs text-slate-300" : "text-xs text-slate-500"}">${escapeHtml(labelText)}</p>
        <p class="mt-1 text-lg font-bold ${emphasis ? "text-white" : "text-slate-900"}">${formatter(value)}</p>
      </div>
    `;
  }

  function componentCard(name, component) {
    return `
      <div class="rounded-lg border border-slate-200 bg-slate-50 p-3">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="font-semibold text-slate-800">${escapeHtml(label(name))}</p>
            <p class="mt-1 text-xs text-slate-500">${escapeHtml(label(component?.type))}</p>
          </div>
          <div class="text-right">
            <p class="font-bold text-slate-900">${formatCurrency(component?.amount)}</p>
            <div class="mt-1">${pill(component?.allocationStatus)}</div>
          </div>
        </div>
      </div>
    `;
  }

  function primaryOrderComponentCards(components) {
    const entries = Object.entries(components || {});
    const visible = entries.filter(([, component]) => number(component?.amount) !== 0 || component?.priceImpact);
    const hiddenCount = entries.length - visible.length;
    const hiddenMessage = hiddenCount
      ? `<p class="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500">${hiddenCount} inactive components hidden</p>`
      : "";
    if (!visible.length) {
      return `
        <p class="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600">No additional charges for this quote.</p>
        ${hiddenMessage}
      `;
    }
    return `${visible.map(([name, component]) => componentCard(name, component)).join("")}${hiddenMessage}`;
  }

  function priceMixBar(items) {
    const positiveItems = items.map((item) => ({ ...item, value: Math.max(number(item.value), 0) }));
    const total = positiveItems.reduce((sum, item) => sum + item.value, 0) || 1;
    const colors = ["bg-blue-600", "bg-emerald-500", "bg-amber-500", "bg-slate-500"];
    return `
      <div>
        <div class="flex h-3 overflow-hidden rounded-full bg-slate-100">
          ${positiveItems.map((item, index) => `
            <div class="${colors[index % colors.length]}" style="width: ${(item.value / total) * 100}%"></div>
          `).join("")}
        </div>
        <div class="mt-3 grid gap-2 text-xs text-slate-600 md:grid-cols-4">
          ${positiveItems.map((item, index) => `
            <div class="flex items-center gap-2">
              <span class="h-2.5 w-2.5 rounded-full ${colors[index % colors.length]}"></span>
              <span>${escapeHtml(item.label)}: <b>${formatCurrency(item.value)}</b></span>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  function reconciliationStatus(delta) {
    return Math.abs(number(delta)) <= tolerance ? "Reconciled" : "Reconciliation Error";
  }

  function reconciliationClass(delta) {
    return Math.abs(number(delta)) <= tolerance ? "text-green-700" : "text-red-700";
  }

  function getFinancialOutput(result) {
    return result?.calculationContract?.financialOutput || null;
  }

  function cloneData(value) {
    return JSON.parse(JSON.stringify(value ?? null));
  }

  function stageRow(stageLabel, stage) {
    return `
      <tr>
        <td class="px-4 py-3 font-semibold text-slate-800">${escapeHtml(stageLabel)}</td>
        <td class="px-4 py-3 text-right">${formatCurrency(stage?.operationalCost)}</td>
        <td class="px-4 py-3 text-right">${formatCurrency(stage?.revenue)}</td>
        <td class="px-4 py-3 text-right">${formatCurrency(stage?.grossProfitAmount)}</td>
        <td class="px-4 py-3 text-right">${formatPercent(stage?.grossMarginPercent)}</td>
        <td class="px-4 py-3 text-right">${formatPercent(stage?.markupPercent)}</td>
        <td class="px-4 py-3 text-right">${formatCurrency(stage?.laborCost)}</td>
        <td class="px-4 py-3 text-right">${formatHours(stage?.handlingLaborHours)}</td>
        <td class="px-4 py-3">${pill(stage?.financialFloorStatus)}</td>
      </tr>
    `;
  }

  function orderLevelStageRow(financialOutput) {
    const orderLevel = financialOutput.orderLevel || {};
    return `
      <tr>
        <td class="px-4 py-3 font-semibold text-slate-800">Order Level</td>
        <td class="px-4 py-3 text-right">${formatCurrency(orderLevel.operationalCost)}</td>
        <td class="px-4 py-3 text-right">${formatCurrency(orderLevel.revenue)}</td>
        <td class="px-4 py-3 text-right">${dash}</td>
        <td class="px-4 py-3 text-right">${dash}</td>
        <td class="px-4 py-3 text-right">${dash}</td>
        <td class="px-4 py-3 text-right">N/A</td>
        <td class="px-4 py-3 text-right">N/A</td>
        <td class="px-4 py-3">${dash}</td>
      </tr>
    `;
  }

  function totalStageRow(financialOutput) {
    const order = financialOutput.order || {};
    const buySide = order.buySide || {};
    const brokerFee = financialOutput.brokerFee || {};
    const profitability = order.profitability || {};
    return `
      <tr class="bg-slate-50 font-semibold">
        <td class="px-4 py-3 text-slate-900">Total</td>
        <td class="px-4 py-3 text-right">${formatCurrency(buySide.directOperationalCost)}</td>
        <td class="px-4 py-3 text-right">${formatCurrency(brokerFee.netOrderRevenueAfterBrokerFee)}</td>
        <td class="px-4 py-3 text-right">${formatCurrency(profitability.grossProfitAmount)}</td>
        <td class="px-4 py-3 text-right">${formatPercent(profitability.grossMarginPercent)}</td>
        <td class="px-4 py-3 text-right">${formatPercent(profitability.markupPercent)}</td>
        <td class="px-4 py-3 text-right">${dash}</td>
        <td class="px-4 py-3 text-right">${dash}</td>
        <td class="px-4 py-3">${pill(order.financialFloorStatus)}</td>
      </tr>
    `;
  }

  function renderFinancialSections(financialOutput) {
    if (!financialOutput) {
      return {
        unavailable: true,
        message: "Financial Output Contract is unavailable for this estimate. Recalculate the estimate using the current formula version.",
      };
    }

    const order = financialOutput.order || {};
    const buySide = order.buySide || {};
    const sellSide = order.sellSide || {};
    const profitability = order.profitability || {};
    const brokerFee = financialOutput.brokerFee || {};
    const stages = financialOutput.stages || {};
    const orderLevel = financialOutput.orderLevel || {};
    const routePair = financialOutput.routePair || null;
    const routeDetail = routePair?.active || routePair?.candidate || routePair || {};
    const routeV2 = routePair?.routeEconomicsV2 || {};
    const shadow = routePair?.shadowComparison || {};
    const reconciliation = financialOutput.reconciliation || {};
    const actuals = financialOutput.actuals || {};
    const variance = financialOutput.variance || {};

    const priceStoryline = [
      ["Operational Cost", buySide.directOperationalCost, "+"],
      ["Additional Charges", sellSide.additionalChargesOutsideBrokerFeeBase, "+"],
      ["Quote Adjustments", sellSide.quoteAdjustmentsOutsideBrokerFeeBase, "+"],
      ["Markup", profitability.markupAmount, "+"],
      ["Broker Fee Gross-up", brokerFee.brokerFeeAmount, "+"],
      ["Customer Price before Rounding", sellSide.customerPriceBeforeRounding, "="],
      ["Rounding Adjustment", orderLevel.components?.rounding?.amount, "+"],
      ["Final Customer Price", sellSide.finalCustomerPrice, "=", true],
    ].map(([name, value, operator, emphasis]) => `
      <div class="${emphasis ? "rounded-lg bg-slate-900 p-4 text-white" : "rounded-lg border border-slate-200 bg-slate-50 p-4"}">
        <p class="${emphasis ? "text-xs text-slate-300" : "text-xs text-slate-500"}">${escapeHtml(operator)} ${escapeHtml(name)}</p>
        <p class="mt-1 text-xl font-bold ${emphasis ? "text-white" : "text-slate-900"}">${formatCurrency(value)}</p>
      </div>
    `).join("");

    const priceMix = priceMixBar([
      { label: "Operational Cost", value: buySide.directOperationalCost },
      { label: "Additional Charges", value: sellSide.additionalChargesOutsideBrokerFeeBase },
      { label: "Markup", value: profitability.markupAmount },
      { label: "Broker Fee", value: brokerFee.brokerFeeAmount },
    ]);

    const operationalCostRows = [
      ["Pickup", stages.PICKUP?.operationalCost],
      ["Interstate", stages.INTERSTATE?.operationalCost],
      ["Delivery", stages.DELIVERY?.operationalCost],
      ["Shared", stages.SHARED?.operationalCost],
      ["Order Level", orderLevel.operationalCost],
      ["Total Operational Cost", buySide.directOperationalCost],
    ].map(([name, value]) => row(name, value, formatCurrency)).join("");

    const orderComponentCards = primaryOrderComponentCards(orderLevel.components || {});

    const profitabilityRows = [
      ["Net Order Revenue after Broker Fee", sellSide.netOrderRevenueAfterBrokerFee],
      ["Markup Amount", profitability.markupAmount],
      ["Markup Rate", profitability.markupPercent, formatPercent],
      ["Gross Profit", profitability.grossProfitAmount],
      ["Gross Margin", profitability.grossMarginPercent, formatPercent],
      ["Contribution Amount", profitability.contributionAmount],
      ["Contribution Margin", profitability.contributionMarginPercent, formatPercent],
      ["Final Customer Price", sellSide.finalCustomerPrice],
    ].map(([name, value, formatter]) => row(name, value, formatter || formatCurrency)).join("");

    const financialHealthCards = [
      ["Hard Cost Floor", buySide.hardCostFloor],
      ["Fully Allocated Cost Floor", buySide.fullyAllocatedCostFloor],
      ["Net Order Revenue", sellSide.netOrderRevenueAfterBrokerFee],
      ["Gross Profit", profitability.grossProfitAmount],
      ["Gross Margin", profitability.grossMarginPercent, formatPercent],
      ["Financial Floor Status", order.financialFloorStatus, (value) => pill(value)],
    ].map(([name, value, formatter]) => metric(name, value, formatter || formatCurrency)).join("");

    const summaryCards = [
      priceStoryline,
      operationalCostRows,
      profitabilityRows,
      financialHealthCards,
    ].join("");

    const stageRows = [
      stageRow("Pickup", stages.PICKUP),
      stageRow("Interstate", stages.INTERSTATE),
      stageRow("Delivery", stages.DELIVERY),
      stageRow("Shared", stages.SHARED),
      orderLevelStageRow(financialOutput),
      totalStageRow(financialOutput),
    ].join("");

    const stageDetails = [
      ["Pickup", stages.PICKUP],
      ["Interstate", stages.INTERSTATE],
      ["Delivery", stages.DELIVERY],
    ].map(([name, stage]) => {
      const fields = [
        ["Operational Cost", stage?.operationalCost, formatCurrency],
        ["Allocated Revenue", stage?.revenue, formatCurrency],
        ["Hard Cost Floor", stage?.hardCostFloor, formatCurrency],
        ["Fully Allocated Cost Floor", stage?.fullyAllocatedCostFloor, formatCurrency],
        ["Gross Profit", stage?.grossProfitAmount, formatCurrency],
        ["Gross Margin", stage?.grossMarginPercent, formatPercent],
        ["Markup", stage?.markupPercent, formatPercent],
        ["Labor Cost", stage?.laborCost, formatCurrency],
        ["Handling Hours", stage?.handlingLaborHours, formatHours],
        ["Labor Time Status", stage?.laborTimeStatus, (value) => pill(value)],
        ["Floor Status", stage?.financialFloorStatus, (value) => pill(value)],
      ].filter(([, value]) => !isBlank(value));
      if (!fields.length) return "";
      return `
        <details class="rounded-lg border border-slate-200 p-4">
          <summary class="cursor-pointer font-semibold text-slate-800">${escapeHtml(name)} Details</summary>
          <div class="mt-3 divide-y divide-slate-100 text-sm">
            ${fields.map(([fieldName, value, formatter]) => row(fieldName, value, formatter)).join("")}
          </div>
        </details>
      `;
    }).join("");

    const brokerRows = [
      ["Broker Fee Base", brokerFee.brokerFeeBase],
      ["Broker-Grossed Service Price", brokerFee.brokerGrossedServicePrice],
      ["Broker Fee Rate", brokerFee.brokerFeeRate, formatPercent],
      ["Broker Fee Amount", brokerFee.brokerFeeAmount],
      ["Net Service Revenue after Broker Fee", brokerFee.netServiceRevenueAfterBrokerFee],
      ["Net Order Revenue after Broker Fee", brokerFee.netOrderRevenueAfterBrokerFee],
      ["Additional Charges outside Broker Fee Base", brokerFee.additionalChargesOutsideBrokerFeeBase],
      ["Quote Adjustments outside Broker Fee Base", brokerFee.quoteAdjustmentsOutsideBrokerFeeBase],
      ["Customer Price before Rounding", brokerFee.customerPriceBeforeRounding],
      ["Final Customer Price", sellSide.finalCustomerPrice],
      ["Reconciliation Delta", brokerFee.reconciliation?.delta],
    ].map(([name, value, formatter]) => row(name, value, formatter || formatCurrency)).join("");

    const costFloorRows = [
      ["Hard Cost Floor", buySide.hardCostFloor],
      ["Fully Allocated Cost Floor", buySide.fullyAllocatedCostFloor],
      ["Financial Floor Status", order.financialFloorStatus, (value) => pill(value)],
    ].map(([name, value, formatter]) => row(name, value, formatter || formatCurrency)).join("");

    const orderLevelRows = Object.entries(orderLevel.components || {}).map(([key, component]) => `
      <tr>
        <td class="px-4 py-3 font-semibold text-slate-800">${escapeHtml(label(key))}</td>
        <td class="px-4 py-3 text-right">${formatCurrency(component.amount)}</td>
        <td class="px-4 py-3">${escapeHtml(label(component.type))}</td>
        <td class="px-4 py-3">${escapeHtml(label(component.pricingAllocation))}</td>
        <td class="px-4 py-3">${escapeHtml(label(component.reportingAllocation))}</td>
        <td class="px-4 py-3">${pill(component.allocationStatus)}</td>
        <td class="px-4 py-3">${component.priceImpact ? "Yes" : "No"}</td>
      </tr>
    `).join("");

    const laborRows = ["PICKUP", "DELIVERY"].map((stageKey) => {
      const stage = stages[stageKey] || {};
      return `
        <tr>
          <td class="px-4 py-3 font-semibold text-slate-800">${escapeHtml(label(stageKey))}</td>
          <td class="px-4 py-3 text-right">${formatCurrency(stage.laborCost)}</td>
          <td class="px-4 py-3 text-right">${formatMinutes(stage.handlingLaborMinutes)}</td>
          <td class="px-4 py-3 text-right">${formatHours(stage.handlingLaborHours)}</td>
          <td class="px-4 py-3 text-right">${formatCurrency(stage.drivingLaborCost)}</td>
          <td class="px-4 py-3 text-right">${formatMinutes(stage.drivingLaborMinutes)}</td>
          <td class="px-4 py-3 text-right">${formatMinutes(stage.totalLaborMinutes)}</td>
          <td class="px-4 py-3 text-right">${formatHours(stage.totalLaborHours)}</td>
          <td class="px-4 py-3">${pill(stage.laborTimeStatus)}</td>
          <td class="px-4 py-3 text-right">${formatPercent(stage.laborCostPercent)}</td>
        </tr>
      `;
    }).join("");

    const routeRows = routePair ? [
      ["Formula Version", routeDetail.formulaVersion || routeV2.formulaVersion || financialOutput.formulaVersion, (value) => escapeHtml(value || dash)],
      ["Configuration Version", routeDetail.routeEconomicsConfigVersion || routeV2.routeEconomicsConfigVersion || financialOutput.configurationVersion, (value) => escapeHtml(value || dash)],
      ["Route Pair", routeDetail.routePairName || routeDetail.routePairId, (value) => escapeHtml(value || dash)],
      ["Direction", [routeDetail.originMarket, routeDetail.destinationMarket].filter(Boolean).join(" -> "), (value) => escapeHtml(value || dash)],
      ["Selected Basis", financialOutput.selectedBasis, (value) => escapeHtml(label(value))],
      ["Planned Utilization", routeDetail.plannedUtilization ?? routeV2.plannedUtilization, formatPercent],
      ["Planned Commercial Capacity", routeDetail.plannedCommercialCapacity ?? routeV2.plannedCommercialCapacity, (value) => formatNumber(value, routeDetail.capacityUnit ? ` ${routeDetail.capacityUnit}` : "")],
      ["Residual Revenue Allocation", routeDetail.revenueAllocationShare ?? routeV2.revenueAllocationShare, formatPercent],
      ["Route Pair Operational Cost", routeDetail.routePairOperationalCost ?? routeV2.routePairOperationalCost],
      ["Route Pair Required Revenue", routeDetail.routePairRequiredRevenue ?? routeV2.routePairRequiredRevenue],
      ["Direction Cost Floor", routeV2.directionCostFloor ?? routeDetail.directionCostFloor],
      ["Direction Required Revenue", routeV2.directionRequiredRevenueV2 ?? routeDetail.directionRequiredRevenue],
      ["Order Interstate Sell Revenue", routeDetail.orderInterstateRevenue ?? routeV2.orderInterstateRevenue],
      ["Production Price", shadow.productionPrice],
      ["Route Economics v1 Price", shadow.routeEconomicsV1Price],
      ["Route Economics v2 Price", shadow.routeEconomicsV2Price],
    ].map(([name, value, formatter]) => card(name, value, formatter || formatCurrency)).join("") : "";

    const reconciliationRows = [
      ["Cost", reconciliation.cost, [
        ["Stage Operational Cost", reconciliation.cost?.stageOperationalCost],
        ["Order-Level Operational Cost", reconciliation.cost?.orderLevelOperationalCost],
        ["Order Direct Operational Cost", reconciliation.cost?.orderDirectOperationalCost],
        ["Delta", reconciliation.cost?.delta],
      ]],
      ["Revenue", reconciliation.revenue, [
        ["Stage Revenue", reconciliation.revenue?.stageRevenue],
        ["Order-Level Revenue", reconciliation.revenue?.orderLevelRevenue],
        ["Net Order Revenue after Broker Fee", reconciliation.revenue?.netOrderRevenueAfterBrokerFee],
        ["Delta", reconciliation.revenue?.delta],
      ]],
      ["Broker Fee", reconciliation.brokerFee, [
        ["Delta", reconciliation.brokerFee?.delta],
      ]],
    ].map(([name, values, rows]) => `
      <article class="rounded-lg border border-slate-200 p-4">
        <div class="flex items-center justify-between gap-3">
          <h4 class="font-bold text-slate-800">${escapeHtml(name)}</h4>
          <span class="text-xs font-semibold ${reconciliationClass(values?.delta)}">${escapeHtml(reconciliationStatus(values?.delta))}</span>
        </div>
        <div class="mt-3 divide-y divide-slate-100 text-sm">
          ${rows.map(([rowName, value]) => row(rowName, value, formatCurrency)).join("")}
        </div>
      </article>
    `).join("");

    const warningGroups = ["reporting_only", "warning", "critical"].map((level) => {
      const warnings = (financialOutput.validationWarnings || []).filter((warning) => (warning.level || "reporting_only") === level);
      return `
        <article class="rounded-lg border border-slate-200 p-4">
          <h4 class="font-bold text-slate-800">${escapeHtml(label(level))}</h4>
          <div class="mt-3 space-y-3">
            ${warnings.length ? warnings.map((warning) => `
              <div class="rounded-lg bg-slate-50 p-3">
                <p class="font-mono text-xs font-semibold text-slate-700">${escapeHtml(warning.code)}</p>
                <p class="mt-1 text-sm text-slate-600">${escapeHtml(warning.message || "")}</p>
                ${warning.components?.length ? `<p class="mt-1 text-xs text-slate-500">Components: ${escapeHtml(warning.components.join(", "))}</p>` : ""}
              </div>
            `).join("") : `<p class="text-sm text-slate-400">No ${escapeHtml(label(level))} warnings.</p>`}
          </div>
        </article>
      `;
    }).join("");

    const actualsMessage = actuals.status === "NOT_AVAILABLE"
      ? "Actual completed-trip data is not available.\n\nActual vs Quoted analysis will appear after actual financial data is attached."
      : `Actual status: ${label(actuals.status)}`;
    const actualRows = actuals.status === "NOT_AVAILABLE" ? `<!-- ${dash} -->` : [
      ["Actual Pickup Cost", actuals.pickupCost],
      ["Actual Interstate Cost", actuals.interstateCost],
      ["Actual Delivery Cost", actuals.deliveryCost],
      ["Actual Revenue", actuals.revenue],
      ["Variance Pickup Cost", variance.pickupCost],
      ["Variance Interstate Cost", variance.interstateCost],
      ["Variance Delivery Cost", variance.deliveryCost],
      ["Variance Gross Margin", variance.grossMarginPercent, formatPercent],
    ].map(([name, value, formatter]) => card(name, value, formatter || formatCurrency)).join("");
    const reconciliationHasError = [reconciliation.cost?.delta, reconciliation.revenue?.delta, reconciliation.brokerFee?.delta]
      .some((delta) => Math.abs(number(delta)) > tolerance);
    const validationHasActionableWarnings = (financialOutput.validationWarnings || [])
      .some((warning) => ["warning", "critical"].includes(warning.level || "reporting_only"));

    return {
      unavailable: false,
      summaryCards,
      priceStoryline,
      priceMix,
      operationalCostRows,
      orderComponentCards,
      profitabilityRows,
      financialHealthCards,
      stageRows,
      stageDetails,
      brokerRows,
      costFloorRows,
      orderLevelRows,
      laborRows,
      routeVisible: Boolean(routePair),
      routeRows,
      routeActivationMode: shadow.activationMode || routePair?.activationMode || dash,
      routeShadowNotice: (shadow.activationMode || routePair?.activationMode) === "SHADOW"
        ? "Shadow calculation only. Customer price is still based on production pricing."
        : "",
      reconciliationRows,
      warningGroups,
      actualsMessage,
      actualRows,
      reconciliationHasError,
      validationHasActionableWarnings,
      hasPartialLabor: Object.values(stages).some((stage) => stage?.laborTimeStatus === "PARTIAL_HANDLING_ONLY"),
      stageRevenueMethod: financialOutput.stageRevenueAllocationMethod,
      stageRevenueStatus: financialOutput.stageRevenueAllocationStatus,
      floorStatus: order.financialFloorStatus,
      payload: JSON.stringify(financialOutput, null, 2),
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
      estimateId: quote.estimateId || "EST-291",
      status: "generated",
      quote: cloneData(quote),
      result: cloneData(result),
    };
  }

  function recordLabel({ id, leadName, customerName, route, price }) {
    const name = leadName || customerName || "No lead name";
    const routeText = route || "No route";
    return `${id || "LOCAL"} - ${name} - ${routeText} - ${formatCurrency(price)}`;
  }

  function estimateOption(snapshot) {
    const quote = snapshot.quote || {};
    const result = snapshot.result || {};
    const financialOutput = getFinancialOutput(result);
    return {
      id: snapshot.snapshotId,
      label: recordLabel({
        id: snapshot.estimateId || quote.estimateId,
        leadName: quote.customer?.leadName,
        customerName: quote.customer?.name,
        route: `${result.pickupZone || "-"} -> ${result.deliveryZone || "-"}`,
        price: financialOutput?.order?.sellSide?.finalCustomerPrice,
      }),
    };
  }

  function draftOption(draft) {
    const result = window.PricingCalculator.calculateQuote(draft);
    const financialOutput = getFinancialOutput(result);
    return {
      id: draft.localId,
      label: recordLabel({
        id: draft.estimateId,
        leadName: draft.customer?.leadName,
        customerName: draft.customer?.name,
        route: `${result.pickupZone || "-"} -> ${result.deliveryZone || "-"}`,
        price: financialOutput?.order?.sellSide?.finalCustomerPrice,
      }),
    };
  }

  function populateRecordSelect(sourceType, selectedId) {
    const records = sourceType === "draft"
      ? window.CalculatorStorage.listDrafts().map(draftOption)
      : window.CalculatorStorage.listEstimateSnapshots().map(estimateOption);
    const select = byId("bdRecordSelect");

    if (!records.length) {
      select.innerHTML = `<option value="">No ${sourceType === "draft" ? "drafts" : "estimates"} found</option>`;
      select.disabled = true;
      return "";
    }

    select.disabled = false;
    select.innerHTML = records.map((record) => (
      `<option value="${escapeHtml(record.id)}"${record.id === selectedId ? " selected" : ""}>${escapeHtml(record.label)}</option>`
    )).join("");
    if (selectedId && records.some((record) => record.id === selectedId)) return selectedId;
    return records[0].id;
  }

  function getSource(sourceType, recordId) {
    const params = new URLSearchParams(window.location.search);
    const selectedSource = sourceType || (params.get("draftId") ? "draft" : "estimate");
    const selectedId = recordId || params.get("estimateId") || params.get("draftId");

    if (selectedSource === "draft") {
      const draft = window.CalculatorStorage.selectDraft(selectedId) || window.CalculatorStorage.load();
      if (draft) {
        return {
          source: "Draft",
          sourceType: "draft",
          recordId: draft.localId,
          quote: draft,
          result: window.PricingCalculator.calculateQuote(draft),
          estimateId: draft.estimateId,
        };
      }
    }

    const snapshot = window.CalculatorStorage.selectEstimateSnapshot(selectedId)
      || window.CalculatorStorage.loadEstimateSnapshot();
    if (snapshot?.quote && snapshot?.result) {
      const result = {
        ...snapshot.result,
        calculationContract: snapshot.result.calculationContract || snapshot.calculationContract || null,
      };
      return {
        source: "Snapshot",
        sourceType: "estimate",
        recordId: snapshot.snapshotId,
        quote: snapshot.quote,
        result,
        estimateId: snapshot.estimateId || snapshot.quote.estimateId,
      };
    }

    const draft = window.CalculatorStorage.load() || window.CalculatorBlankQuote;
    return {
      source: "Draft",
      sourceType: "draft",
      recordId: draft.localId,
      quote: draft,
      result: window.PricingCalculator.calculateQuote(draft),
      estimateId: draft.estimateId,
    };
  }

  function renderBreakdown({ source, sourceType, recordId, quote, result, estimateId }) {
    const financialOutput = getFinancialOutput(result);
    const sections = renderFinancialSections(financialOutput);

    byId("bdSourceType").value = sourceType || "estimate";
    const selectedRecordId = populateRecordSelect(sourceType || "estimate", recordId);
    byId("bdRecordSelect").value = selectedRecordId || "";
    setText("bdReviewMode", sourceType === "draft" ? "Live draft calculation" : "Frozen estimate snapshot");
    setText("breakdownEstimateId", `Estimate #${estimateId || "EST-NEW"}`);
    setText("breakdownSource", source);
    setText("breakdownCustomer", quote.customer?.leadName || quote.customer?.name || "-");
    setText("breakdownRoute", `${result.pickupZone || "-"} -> ${result.deliveryZone || "-"}`);
    setText("breakdownFormulaVersion", financialOutput?.formulaVersion || "-");
    setText("breakdownCalculationMode", financialOutput?.routePair?.shadowComparison?.activationMode || financialOutput?.routePair?.activationMode || "Production");

    byId("bdUnavailable").classList.toggle("hidden", !sections.unavailable);
    byId("bdFinancialView").classList.toggle("hidden", Boolean(sections.unavailable));
    if (sections.unavailable) return;

    setText("bdStageRevenueMethod", `Method: ${label(sections.stageRevenueMethod)}`);
    setText("bdStageRevenueStatus", `Status: ${label(sections.stageRevenueStatus)}`);
    setText("bdFloorStatusPill", label(sections.floorStatus));
    byId("bdFloorStatusPill").className = `text-xs px-3 py-1 rounded-full font-semibold ${statusClass(sections.floorStatus)}`;
    setText("bdFinalPriceHero", formatCurrency(financialOutput.order?.sellSide?.finalCustomerPrice));
    setHtml("bdPriceStoryline", `<div class="grid gap-3 md:grid-cols-2 xl:grid-cols-4">${sections.priceStoryline}</div>`);
    setHtml("bdPriceMix", sections.priceMix);
    setHtml("bdOperationalCostRows", sections.operationalCostRows);
    setHtml("bdOrderComponentCards", sections.orderComponentCards);
    setHtml("bdProfitabilityRows", sections.profitabilityRows);
    setHtml("bdFinancialHealth", sections.financialHealthCards);
    setHtml("bdStageFinancialRows", sections.stageRows);
    setHtml("bdStageDetails", sections.stageDetails);
    byId("bdStageDetailsWrapper").classList.toggle("hidden", !sections.stageDetails);
    setHtml("bdBrokerFeeRows", sections.brokerRows);
    setHtml("bdCostFloorRows", sections.costFloorRows);
    setHtml("bdOrderLevelRows", sections.orderLevelRows);
    setHtml("bdLaborRows", sections.laborRows);
    byId("bdLaborNotice").classList.toggle("hidden", !sections.hasPartialLabor);
    byId("bdRouteEconomicsSection").classList.toggle("hidden", !sections.routeVisible);
    setText("bdRouteActivationMode", label(sections.routeActivationMode));
    setText("bdRouteShadowNotice", sections.routeShadowNotice);
    setHtml("bdRouteEconomicsRows", sections.routeRows);
    setHtml("bdReconciliationRows", sections.reconciliationRows);
    byId("bdReconciliationDetails").open = Boolean(sections.reconciliationHasError);
    setHtml("bdValidationWarnings", sections.warningGroups);
    byId("bdValidationDetails").open = Boolean(sections.validationHasActionableWarnings);
    setText("bdActualsMessage", sections.actualsMessage);
    setHtml("bdActualsRows", sections.actualRows);
    setText("bdPayload", sections.payload);

    byId("breakdownEstimateLink").onclick = () => {
      window.CalculatorStorage.saveEstimateSnapshot(buildSnapshot(quote, result));
    };

    if (window.lucide) lucide.createIcons();
  }

  window.CostBreakdownV3 = {
    renderFinancialSections,
    renderBreakdown,
    buildSnapshot,
    formatCurrency,
    formatPercent,
    formatMinutes,
    formatHours,
    formatLabel: label,
    getFinancialOutput,
  };

  document.addEventListener("DOMContentLoaded", () => {
    renderBreakdown(getSource());
    byId("bdSourceType").addEventListener("change", () => {
      const sourceType = byId("bdSourceType").value;
      const recordId = populateRecordSelect(sourceType);
      renderBreakdown(getSource(sourceType, recordId));
    });
    byId("bdRecordSelect").addEventListener("change", () => {
      renderBreakdown(getSource(byId("bdSourceType").value, byId("bdRecordSelect").value));
    });
  });
})();
