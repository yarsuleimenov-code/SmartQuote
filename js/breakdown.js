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
    if (status === "BLOCK" || status === "critical" || status === "INVALID" || status === "UNFAVORABLE") return "bg-red-100 text-red-700";
    if (status === "APPROVAL_REQUIRED" || status === "warning" || status === "PARTIAL") return "bg-amber-100 text-amber-800";
    if (status === "STANDARD" || status === "COMPLETE" || status === "FAVORABLE" || status === "ON_TARGET") return "bg-green-100 text-green-700";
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

  function buildFinancialReview(financialOutput, actualFinancialRecord) {
    if (window.CalculationContract?.buildFinancialReview) {
      return window.CalculationContract.buildFinancialReview(cloneData(financialOutput), cloneData(actualFinancialRecord));
    }
    return {
      quotedFinancialOutput: cloneData(financialOutput),
      actualFinancialRecord: {
        contractVersion: "actual-financial-record-v1",
        status: "NOT_AVAILABLE",
        stages: null,
        orderLevel: null,
        revenue: null,
        validationWarnings: [],
      },
      quotedVsActual: {
        status: "NOT_AVAILABLE",
        variance: null,
        reconciliation: null,
        validationWarnings: [],
      },
    };
  }

  function actualStatusMessage(status) {
    if (status === "PARTIAL") return "Actual financial data is incomplete.\nVariance is shown only for available components.";
    if (status === "COMPLETE") return "Actual financial data is complete and reconciled.";
    if (status === "INVALID") return "Actual financial data failed validation.\nResults must not be used for financial decisions.";
    return "Actual completed-trip financial data is not available.\n\nActual vs Quoted analysis will appear after actual financial data is attached.";
  }

  function actualStatusBanner(status) {
    const className = status === "INVALID"
      ? "border-red-200 bg-red-50 text-red-800"
      : status === "PARTIAL"
        ? "border-amber-200 bg-amber-50 text-amber-800"
        : status === "COMPLETE"
          ? "border-green-200 bg-green-50 text-green-800"
          : "border-slate-200 bg-slate-50 text-slate-600";
    return `
      <div class="rounded-lg border ${className} p-3">
        <div class="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <p class="whitespace-pre-line text-sm">${escapeHtml(actualStatusMessage(status))}</p>
          ${pill(status || "NOT_AVAILABLE")}
        </div>
      </div>
    `;
  }

  function formatVarianceMetric(metricName, value) {
    return metricName === "Gross Margin" ? formatPercent(value) : formatCurrency(value);
  }

  function varianceTableRow(labelText, variance, metricName = labelText) {
    return `
      <tr>
        <td class="px-4 py-3 font-semibold text-slate-800">${escapeHtml(labelText)}</td>
        <td class="px-4 py-3 text-right">${formatVarianceMetric(metricName, variance?.quotedValue)}</td>
        <td class="px-4 py-3 text-right">${formatVarianceMetric(metricName, variance?.actualValue)}</td>
        <td class="px-4 py-3 text-right">${formatVarianceMetric(metricName, variance?.absoluteVariance)}</td>
        <td class="px-4 py-3 text-right">${formatPercent(variance?.variancePercent)}</td>
        <td class="px-4 py-3">${pill(variance?.status)}</td>
      </tr>
    `;
  }

  function totalVarianceCard(labelText, variance, metricName = labelText) {
    const invalidClass = "actual-variance-card";
    return `
      <article class="${invalidClass} rounded-lg border border-slate-200 bg-white p-4">
        <div class="flex items-start justify-between gap-3">
          <h4 class="font-bold text-slate-800">${escapeHtml(labelText)}</h4>
          ${pill(variance?.status)}
        </div>
        <div class="mt-3 divide-y divide-slate-100 text-sm">
          ${row("Quoted Value", variance?.quotedValue, (value) => formatVarianceMetric(metricName, value))}
          ${row("Actual Value", variance?.actualValue, (value) => formatVarianceMetric(metricName, value))}
          ${row("Absolute Variance", variance?.absoluteVariance, (value) => formatVarianceMetric(metricName, value))}
          ${row("Variance Percent", variance?.variancePercent, formatPercent)}
        </div>
      </article>
    `;
  }

  function actualRevenueRows(revenue) {
    const rows = [
      ["Invoiced Revenue", revenue?.invoicedRevenue],
      ["Collected Revenue", revenue?.collectedRevenue],
      ["Refunds", revenue?.refunds],
      ["Discounts", revenue?.discounts],
      ["Chargebacks", revenue?.chargebacks],
      ["Broker Fee", revenue?.brokerFee],
      ["Net Actual Revenue", revenue?.netActualRevenue],
      ["Revenue Status", revenue?.revenueStatus, (value) => pill(value)],
    ];
    return rows.map(([name, value, formatter]) => row(name, value, formatter || formatCurrency)).join("");
  }

  function actualStageDetails(stages) {
    return ["PICKUP", "INTERSTATE", "DELIVERY", "SHARED"].map((stageKey) => {
      const stage = stages?.[stageKey] || {};
      const rows = [
        ["Labor Cost", stage.laborCost],
        ["Fuel Cost", stage.fuelCost],
        ["Vehicle Cost", stage.vehicleCost],
        ["Driver Cost", stage.driverCost],
        ["Handling Cost", stage.handlingCost],
        ["Management Cost", stage.managementCost],
        ["Tolls", stage.tolls],
        ["Parking", stage.parking],
        ["Other Cost", stage.otherCost],
        ["Total Cost", stage.totalCost],
        ["Source Status", stage.sourceStatus, (value) => pill(value)],
      ];
      return `
        <details class="rounded-lg border border-slate-200 p-4">
          <summary class="cursor-pointer font-semibold text-slate-800">${escapeHtml(label(stageKey))}</summary>
          <div class="mt-3 divide-y divide-slate-100 text-sm">
            ${rows.map(([name, value, formatter]) => row(name, value, formatter || formatCurrency)).join("")}
          </div>
        </details>
      `;
    }).join("");
  }

  function actualOrderLevelRows(orderLevel) {
    return [
      ["Protection Plan Cost", orderLevel?.protectionPlanCost],
      ["Storage Cost", orderLevel?.storageCost],
      ["Access Cost", orderLevel?.accessCost],
      ["Damage Cost", orderLevel?.damageCost],
      ["Claim Cost", orderLevel?.claimCost],
      ["Manual Adjustment", orderLevel?.manualAdjustment],
      ["Other Cost", orderLevel?.otherCost],
      ["Total Cost", orderLevel?.totalCost],
    ].map(([name, value]) => row(name, value, formatCurrency)).join("");
  }

  function actualReconciliationRows(reconciliation) {
    const cost = reconciliation?.cost || {};
    const revenue = reconciliation?.revenue || {};
    return [
      ["Cost Reconciliation", cost, [
        ["Stage Cost Total", cost.stageTotalCost],
        ["Order-Level Cost", cost.orderLevelTotalCost],
        ["Actual Total Cost", cost.reportedTotalCost ?? cost.derivedTotalCost],
        ["Delta", cost.delta],
      ]],
      ["Revenue Reconciliation", revenue, [
        ["Collected Revenue", revenue.collectedRevenue],
        ["Refunds", revenue.refunds],
        ["Chargebacks", revenue.chargebacks],
        ["Broker Fee", revenue.brokerFee],
        ["Net Actual Revenue", revenue.netActualRevenue],
        ["Delta", revenue.delta],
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
  }

  function actualWarningRows(actualRecord, quotedVsActual) {
    const warnings = [
      ...(actualRecord?.validationWarnings || []).map((warning) => ({ ...warning, source: "Actual Record" })),
      ...(quotedVsActual?.validationWarnings || []).map((warning) => ({ ...warning, source: "Quoted vs Actual" })),
    ];
    if (!warnings.length) return `<p class="text-sm text-slate-400">No actual financial validation warnings.</p>`;
    return warnings.map((warning) => `
      <div class="rounded-lg bg-slate-50 p-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <p class="font-mono text-xs font-semibold text-slate-700">${escapeHtml(warning.code)}</p>
          ${pill(warning.level || "reporting_only")}
        </div>
        <p class="mt-1 text-xs text-slate-500">${escapeHtml(warning.source)}</p>
        <p class="mt-1 text-sm text-slate-600">${escapeHtml(warning.message || "")}</p>
        ${warning.stage ? `<p class="mt-1 text-xs text-slate-500">Stage: ${escapeHtml(label(warning.stage))}</p>` : ""}
      </div>
    `).join("");
  }

  function actualMetadataRows(actualRecord) {
    return [
      ["Record ID", actualRecord?.recordId],
      ["Order ID", actualRecord?.orderId],
      ["Estimate ID", actualRecord?.estimateId],
      ["Trip ID", actualRecord?.tripId],
      ["Source", actualRecord?.source],
      ["Source Record ID", actualRecord?.sourceRecordId],
      ["Source Version", actualRecord?.sourceVersion],
      ["Imported At", actualRecord?.importedAt],
      ["Completed At", actualRecord?.completedAt],
      ["Currency", actualRecord?.currency],
      ["Contract Version", actualRecord?.contractVersion],
    ].filter(([, value]) => !isBlank(value))
      .map(([name, value]) => row(name, value, (entry) => escapeHtml(entry)))
      .join("");
  }

  function renderActualReview(financialOutput, actualFinancialRecord) {
    const financialReview = buildFinancialReview(financialOutput, actualFinancialRecord);
    const actualRecord = financialReview.actualFinancialRecord || {};
    const quotedVsActual = financialReview.quotedVsActual || {};
    const actualStatus = actualRecord.status || quotedVsActual.status || "NOT_AVAILABLE";
    const isAvailable = actualStatus !== "NOT_AVAILABLE";
    const variance = quotedVsActual.variance || {};
    const totalVariance = variance["totals"] || {};
    const collectedRevenueUnavailable = isAvailable && actualRecord.revenue?.collectedRevenue === null;
    const reconciliation = quotedVsActual.reconciliation || actualRecord.reconciliation || {};
    const reconciliationHasError = [reconciliation.cost?.delta, reconciliation.revenue?.delta]
      .some((delta) => Math.abs(number(delta)) > tolerance);
    const warnings = [
      ...(actualRecord.validationWarnings || []),
      ...(quotedVsActual.validationWarnings || []),
    ];
    const hasActionableWarnings = warnings.some((warning) => ["warning", "critical"].includes(warning.level || "reporting_only"));

    return {
      financialReview,
      actualStatus,
      actualStatusBanner: actualStatusBanner(actualStatus),
      actualsMessage: actualStatus === "NOT_AVAILABLE" ? actualStatusMessage(actualStatus) : "",
      actualRows: actualStatus === "NOT_AVAILABLE" ? `<!-- ${dash} -->` : "",
      actualReviewVisible: isAvailable,
      actualInvalid: actualStatus === "INVALID",
      totalComparisonCards: [
        ["Total Cost", totalVariance.totalCost],
        ["Net Revenue", totalVariance.netRevenue],
        ["Gross Profit", totalVariance.grossProfit],
        ["Gross Margin", totalVariance.grossMargin, "Gross Margin"],
      ].map(([name, value, metricName]) => totalVarianceCard(name, value, metricName || name)).join(""),
      stageComparisonRows: [
        ["Pickup", variance.stages?.pickupCost],
        ["Interstate", variance.stages?.interstateCost],
        ["Delivery", variance.stages?.deliveryCost],
        ["Shared", variance.stages?.sharedCost],
      ].map(([name, value]) => varianceTableRow(name, value)).join(""),
      actualRevenueRows: actualRevenueRows(actualRecord.revenue),
      collectedRevenueNotice: collectedRevenueUnavailable
        ? "Collected revenue is unavailable. Actual gross profit and gross margin cannot be calculated."
        : "",
      actualStageDetails: actualStageDetails(actualRecord.stages),
      actualOrderLevelRows: actualOrderLevelRows(actualRecord.orderLevel),
      actualReconciliationRows: actualReconciliationRows(reconciliation),
      actualWarningsRows: actualWarningRows(actualRecord, quotedVsActual),
      actualMetadataRows: actualMetadataRows(actualRecord),
      actualReconciliationOpen: actualStatus === "INVALID" || reconciliationHasError,
      actualWarningsOpen: actualStatus === "INVALID" || hasActionableWarnings,
      actualMetadataOpen: false,
    };
  }

  function renderFinancialSections(financialOutput, actualFinancialRecord = null) {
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
    const routePreview = routeV2?.orderInterstateRevenue ? routeV2 : routeDetail;
    const reconciliation = financialOutput.reconciliation || {};
    const actualReview = renderActualReview(financialOutput, actualFinancialRecord);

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
        [`${name} Handling Hours`, stage?.handlingLaborHours, formatHours],
        ["Driving Hours", "Not Included", (value) => escapeHtml(value)],
        ["Labor Time Status", stage?.laborTimeStatus, (value) => pill(value)],
        ["Floor Status", stage?.financialFloorStatus, (value) => pill(value)],
      ].filter(([, value]) => !isBlank(value));
      if (!fields.length) return "";
      return `
        <article class="rounded-lg border border-slate-200 p-4">
          <h4 class="font-semibold text-slate-800">${escapeHtml(name)} Details</h4>
          <div class="mt-3 divide-y divide-slate-100 text-sm">
            ${fields.map(([fieldName, value, formatter]) => row(fieldName, value, formatter)).join("")}
          </div>
        </article>
      `;
    }).join("");

    const brokerRows = [
      ["Broker Fee Base", brokerFee.brokerFeeBase],
      ["Broker-Grossed Service Price", brokerFee.brokerGrossedServicePrice],
      ["Broker Fee Rate", brokerFee.brokerFeeRate, formatPercent],
      ["Broker Fee Amount", brokerFee.brokerFeeAmount],
      ["Net Service Revenue after Broker Fee", brokerFee.netServiceRevenueAfterBrokerFee],
      ["Net Order Revenue after Broker Fee", brokerFee.netOrderRevenueAfterBrokerFee],
      ["Expected Net Revenue after Broker Fee", brokerFee.reconciliation?.netOrderRevenueAfterBrokerFee],
      ["Actual Net Revenue after Broker Fee", brokerFee.netOrderRevenueAfterBrokerFee],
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

    const ceoPreviewPrice = shadow.routeEconomicsV2Price ?? shadow.routeEconomicsV1Price ?? shadow.candidatePrice;
    const ceoPreviewDelta = shadow.v2Delta ?? shadow.v1Delta ?? shadow.priceDelta;
    const ceoPreviewRows = routePair ? [
      ["Production Price", shadow.productionPrice || sellSide.finalCustomerPrice],
      ["Route Economics v1 Shadow Price", shadow.routeEconomicsV1Price],
      ["Route Economics v2 Shadow Price", shadow.routeEconomicsV2Price],
      ["CEO Preview Price", ceoPreviewPrice],
      ["Delta vs Production", ceoPreviewDelta],
    ].map(([name, value]) => card(name, value, formatCurrency)).join("") : "";

    const managerFeeRows = routePair ? [
      ["Route Pair", routePreview.routePairName || routePreview.routePairId, (value) => escapeHtml(value || dash)],
      ["Direction", [routePreview.originMarket, routePreview.destinationMarket].filter(Boolean).join(" -> "), (value) => escapeHtml(value || dash)],
      ["Fee Type", routePreview.managerFeeApplication || routeDetail.managerFeeApplication, (value) => escapeHtml(label(value))],
      ["Configured Fee", routePreview.managerFee ?? routeDetail.managerFee, formatCurrency],
      ["Applied Fee", routePreview.managerFee ?? routeDetail.managerFee, formatCurrency],
      ["Application Level", "Route Pair Operational Cost", (value) => escapeHtml(value)],
    ].map(([name, value, formatter]) => row(name, value, formatter)).join("") : "";

    const routeUnit = routePreview.capacityUnit || routeDetail.capacityUnit || "";
    const orderAmount = routePreview.directionUnitRevenue
      ? number(routePreview.orderInterstateRevenue) / number(routePreview.directionUnitRevenue)
      : routeDetail.directionUnitRevenue
        ? number(routeDetail.orderInterstateRevenue) / number(routeDetail.directionUnitRevenue)
        : null;
    const routeUtilizationRows = routePair ? [
      ["Vehicle Capacity", routePreview.calculatedCapacity ?? routeDetail.calculatedCapacity, (value) => formatNumber(value, routeUnit ? ` ${routeUnit}` : "")],
      ["Planned Utilization %", routePreview.plannedUtilization ?? routeDetail.plannedUtilization, formatPercent],
      ["Planned Commercial Capacity", routePreview.plannedCommercialCapacity ?? routeDetail.plannedCommercialCapacity, (value) => formatNumber(value, routeUnit ? ` ${routeUnit}` : "")],
      ["Order Volume", orderAmount, (value) => formatNumber(value, routeUnit ? ` ${routeUnit}` : "")],
      ["Utilization Impact", `Capacity priced at ${formatPercent(routePreview.plannedUtilization ?? routeDetail.plannedUtilization)} of vehicle capacity`, (value) => escapeHtml(value)],
      ["Fallback Utilization %", routePreview.fallbackPlannedUtilization ?? routeDetail.fallbackPlannedUtilization, formatPercent],
    ].map(([name, value, formatter]) => row(name, value, formatter)).join("") : "";

    const directionFloors = routeV2.directionCostFloors || [];
    const oppositeDirection = directionFloors.find((direction) => direction.routeDirectionId !== routePreview.routeDirectionId);
    const balancingAdjustment = routePreview.orderOperationalComponents?.routeMarginAndBalancing
      ?? routeDetail.orderOperationalComponents?.routeMarginAndBalancing
      ?? routeV2.allocatedResidualRevenue
      ?? null;
    const directionBalancingRows = routePair ? [
      ["Outbound Direction", [routePreview.originMarket, routePreview.destinationMarket].filter(Boolean).join(" -> "), (value) => escapeHtml(value || dash)],
      ["Return Direction", [routePreview.destinationMarket, routePreview.originMarket].filter(Boolean).join(" -> "), (value) => escapeHtml(value || oppositeDirection?.routeDirectionId || dash)],
      ["Current Direction Load %", routePreview.plannedUtilization ?? routeDetail.plannedUtilization, formatPercent],
      ["Opposite Direction Load %", oppositeDirection?.plannedUtilization, formatPercent],
      ["Revenue Allocation Share", routePreview.revenueAllocationShare ?? routeDetail.revenueAllocationShare, formatPercent],
      ["Balancing Adjustment", balancingAdjustment, formatCurrency],
      ["Impact on Route Economics Price", ceoPreviewDelta, formatCurrency],
    ].map(([name, value, formatter]) => row(name, value, formatter)).join("") : "";

    const componentMarginRows = [
      ["Pickup", "Operational cost component", stages.PICKUP?.operationalCost, "Eligible for stage margin / markup reporting", "Yes", "Yes", "Included in customer price", "Implemented"],
      ["Interstate", "Operational cost component", stages.INTERSTATE?.operationalCost, "Production uses current formula; Route Economics preview includes route markup and balancing", "Yes", "Yes", "Included in customer price", "Implemented / Shadow Preview"],
      ["Delivery", "Operational cost component", stages.DELIVERY?.operationalCost, "Eligible for stage margin / markup reporting", "Yes", "Yes", "Included in customer price", "Implemented"],
      ["Protection Plan / Insurance", "Order-level component", orderLevel.components?.protectionPlan?.amount, "Included in service cost / financial reporting; not separately marked up in production formula", "No separate production markup", "Yes", "Included when selected", "Margin treatment not production-approved"],
      ["Damage Surcharge", "Order-level reserve / surcharge", orderLevel.components?.damageReserve?.amount, "Included in service cost / financial reporting; not separately marked up in production formula", "No separate production markup", "Yes", "Included in customer price", "Margin treatment not production-approved"],
      ["Broker Fee", "Sell-side deduction / gross-up", brokerFee.brokerFeeAmount, "Deducted from customer price; gross margin uses Net Service Revenue after Broker Fee", "No", "Not applicable", "Gross-up affects customer price", "Implemented"],
      ["Additional Charges", "Order-level additional charge", sellSide.additionalChargesOutsideBrokerFeeBase, "Outside Broker Fee base; allocation unresolved unless owner-approved", "No", "No", "Added to customer price", "Unresolved allocation"],
      ["Quote Adjustments", "Order-level adjustment", sellSide.quoteAdjustmentsOutsideBrokerFeeBase, "Outside Broker Fee base; allocation unresolved unless owner-approved", "No", "No", "Added to customer price", "Unresolved allocation"],
    ].map(([component, type, amount, treatment, stageMargin, brokerBase, priceImpact, status]) => `
      <tr>
        <td class="px-4 py-3 font-semibold text-slate-800">${escapeHtml(component)}</td>
        <td class="px-4 py-3">${escapeHtml(type)}</td>
        <td class="px-4 py-3 text-right">${formatCurrency(amount)}</td>
        <td class="px-4 py-3 text-slate-600">${escapeHtml(treatment)}</td>
        <td class="px-4 py-3">${escapeHtml(stageMargin)}</td>
        <td class="px-4 py-3">${escapeHtml(brokerBase)}</td>
        <td class="px-4 py-3">${escapeHtml(priceImpact)}</td>
        <td class="px-4 py-3">${pill(status)}</td>
      </tr>
    `).join("");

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
        ["Broker Fee Amount", brokerFee.brokerFeeAmount],
        ["Expected Net Revenue after Broker Fee", brokerFee.reconciliation?.netOrderRevenueAfterBrokerFee],
        ["Actual Net Revenue after Broker Fee", brokerFee.netOrderRevenueAfterBrokerFee],
        ["Reconciliation Delta", reconciliation.brokerFee?.delta],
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
      ceoPreviewRows,
      managerFeeRows,
      routeUtilizationRows,
      directionBalancingRows,
      componentMarginRows,
      brokerRows,
      costFloorRows,
      orderLevelRows,
      laborRows,
      routeVisible: Boolean(routePair),
      ceoPreviewVisible: Boolean(routePair),
      ceoPreviewMode: routePair ? `${shadow.activationMode || routePair?.activationMode || "SHADOW"} / CEO_PREVIEW` : dash,
      routeRows,
      routeActivationMode: shadow.activationMode || routePair?.activationMode || dash,
      routeShadowNotice: (shadow.activationMode || routePair?.activationMode) === "SHADOW"
        ? "Shadow calculation only. Customer price is still based on production pricing."
        : "",
      reconciliationRows,
      warningGroups,
      ...actualReview,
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
          actualFinancialRecord: draft.actualFinancialRecord || null,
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
        actualFinancialRecord: snapshot.actualFinancialRecord || snapshot.result.actualFinancialRecord || null,
        calculatedAt: snapshot.calculationTimestamp || snapshot.createdAt || null,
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
      actualFinancialRecord: draft.actualFinancialRecord || null,
    };
  }

  function renderBreakdown({ source, sourceType, recordId, quote, result, estimateId, actualFinancialRecord, calculatedAt }) {
    const financialOutput = getFinancialOutput(result);
    const sections = renderFinancialSections(financialOutput, actualFinancialRecord);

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
    const trace = result?.calculationContract?.formulaTrace || null;
    const auditTimestamp = trace?.generated_at || calculatedAt || null;
    setText("bdCompactFormulaVersion", financialOutput?.formulaVersion || trace?.calculation_version || "Unavailable");
    setText("bdCompactCalculatedAt", auditTimestamp ? new Date(auditTimestamp).toLocaleString() : "Unavailable");
    setText("bdCompactReconciliationStatus", trace?.reconciliation?.status || "Unavailable");
    const economicsLink = byId("bdOpenOrderEconomics");
    if (economicsLink) {
      const frozen = sourceType === "estimate" && recordId;
      economicsLink.href = frozen ? `order-economics.html?estimateId=${encodeURIComponent(recordId)}` : "order-economics.html";
      economicsLink.textContent = frozen ? "Open Order Economics" : "Frozen estimate required";
      economicsLink.setAttribute("aria-disabled", frozen ? "false" : "true");
      economicsLink.classList.toggle("pointer-events-none", !frozen);
      economicsLink.classList.toggle("opacity-50", !frozen);
    }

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
    byId("bdCeoPreviewSection").classList.toggle("hidden", !sections.ceoPreviewVisible);
    setText("bdCeoPreviewMode", sections.ceoPreviewMode);
    setHtml("bdCeoPreviewRows", sections.ceoPreviewRows);
    setHtml("bdManagerFeeRows", sections.managerFeeRows);
    setHtml("bdRouteUtilizationRows", sections.routeUtilizationRows);
    setHtml("bdDirectionBalancingRows", sections.directionBalancingRows);
    setHtml("bdStageFinancialRows", sections.stageRows);
    setHtml("bdStageDetails", sections.stageDetails);
    byId("bdStageDetailsWrapper").classList.toggle("hidden", !sections.stageDetails);
    setHtml("bdComponentMarginRows", sections.componentMarginRows);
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
    setHtml("bdActualsStatusBanner", sections.actualStatusBanner);
    setText("bdActualsMessage", sections.actualsMessage);
    setHtml("bdActualsRows", sections.actualRows);
    byId("bdActualsReview").classList.toggle("hidden", !sections.actualReviewVisible);
    byId("bdActualsInvalidNotice").classList.toggle("hidden", !sections.actualInvalid);
    setHtml("bdActualTotalComparison", sections.totalComparisonCards);
    setHtml("bdActualStageComparisonRows", sections.stageComparisonRows);
    setHtml("bdActualRevenueRows", sections.actualRevenueRows);
    setText("bdActualCollectedRevenueNotice", sections.collectedRevenueNotice);
    byId("bdActualCollectedRevenueNotice").classList.toggle("hidden", !sections.collectedRevenueNotice);
    setHtml("bdActualStageDetails", sections.actualStageDetails);
    setHtml("bdActualOrderLevelRows", sections.actualOrderLevelRows);
    setHtml("bdActualReconciliationRows", sections.actualReconciliationRows);
    byId("bdActualReconciliationDetails").open = Boolean(sections.actualReconciliationOpen);
    setHtml("bdActualWarnings", sections.actualWarningsRows);
    byId("bdActualWarningsDetails").open = Boolean(sections.actualWarningsOpen);
    setHtml("bdActualMetadataRows", sections.actualMetadataRows || `<p class="text-sm text-slate-400">No actual record metadata available.</p>`);
    byId("bdActualMetadataDetails").open = Boolean(sections.actualMetadataOpen);
    setText("bdPayload", sections.payload);
    byId("breakdownEstimateLink").onclick = () => {
      const snapshot = buildSnapshot(quote, result);
      if (actualFinancialRecord) snapshot.actualFinancialRecord = cloneData(actualFinancialRecord);
      window.CalculatorStorage.saveEstimateSnapshot(snapshot);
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
    buildFinancialReview,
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
