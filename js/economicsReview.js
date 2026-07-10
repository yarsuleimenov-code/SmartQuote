(function () {
  const dash = "-";
  const activeState = {
    tab: "overview",
    orders: [],
    dataSource: "Demo dataset",
  };
  const BROKER_PLACEHOLDER_ROWS = [
    "sales@zaberman.com",
    "sales1@zaberman.com",
    "sales2@zaberman.com",
    "sales3@zaberman.com",
    "sales4@zaberman.com",
    "sales5@zaberman.com",
  ];

  const DEMO_ORDERS = [
    {
      id: "EST-291",
      date: "2026-07-02",
      customer: "Miller Family",
      broker: "Anna Brooks",
      source: "Website",
      status: "Generated",
      route: "CA -> NY",
      direction: "CA -> NY",
      volume: 128,
      weight: 840,
      productionPrice: 1470,
      ceoPreviewPrice: 1580,
      routeEconomicsV1Price: 1720,
      routeEconomicsV2Price: 1580,
      brokerFee: 147,
      brokerFeeRate: 0.1,
      protectionPlan: 95,
      damageSurcharge: 45,
      pickupCost: 301.02,
      interstateCost: 505.5,
      deliveryCost: 219.49,
      pickupHandlingHours: 2.6,
      deliveryHandlingHours: 2.1,
      utilization: 0.78,
      floorStatus: "Standard",
      warnings: [{ severity: "Info", type: "Missing Route Utilization", impact: "Uses default route utilization.", action: "Confirm route utilization before CEO review." }],
    },
    {
      id: "EST-318",
      date: "2026-07-03",
      customer: "Chen Studio",
      broker: "Mike Stone",
      source: "Referral",
      status: "Sent",
      route: "NY -> CA",
      direction: "NY -> CA",
      volume: 94,
      weight: 560,
      productionPrice: 1320,
      ceoPreviewPrice: 1215,
      routeEconomicsV1Price: 1380,
      routeEconomicsV2Price: 1215,
      brokerFee: 132,
      brokerFeeRate: 0.1,
      protectionPlan: 0,
      damageSurcharge: 35,
      pickupCost: 210,
      interstateCost: 540,
      deliveryCost: 180,
      pickupHandlingHours: 1.8,
      deliveryHandlingHours: 1.6,
      utilization: 0.62,
      floorStatus: "Standard",
      warnings: [{ severity: "Warning", type: "Missing Protection Plan Treatment", impact: "Protection Plan not selected; treatment remains visible for reporting.", action: "Confirm whether customer declined Protection Plan." }],
    },
    {
      id: "EST-322",
      date: "2026-07-04",
      customer: "Garcia Office",
      broker: "Anna Brooks",
      source: "Phone",
      status: "Viewed",
      route: "CA -> TX",
      direction: "CA -> TX",
      volume: 220,
      weight: 1420,
      productionPrice: 2450,
      ceoPreviewPrice: 2680,
      routeEconomicsV1Price: 2760,
      routeEconomicsV2Price: 2680,
      brokerFee: 245,
      brokerFeeRate: 0.1,
      protectionPlan: 180,
      damageSurcharge: 80,
      pickupCost: 410,
      interstateCost: 980,
      deliveryCost: 340,
      pickupHandlingHours: 3.4,
      deliveryHandlingHours: 3.0,
      utilization: 0.84,
      floorStatus: "Standard",
      warnings: [],
    },
    {
      id: "EST-327",
      date: "2026-07-05",
      customer: "Acme Lab",
      broker: "Lena Hart",
      source: "Repeat",
      status: "Approved",
      route: "TX -> NJ",
      direction: "TX -> NJ",
      volume: 156,
      weight: 970,
      productionPrice: 1880,
      ceoPreviewPrice: 2010,
      routeEconomicsV1Price: 2090,
      routeEconomicsV2Price: 2010,
      brokerFee: 188,
      brokerFeeRate: 0.1,
      protectionPlan: 120,
      damageSurcharge: 60,
      pickupCost: 310,
      interstateCost: 760,
      deliveryCost: 260,
      pickupHandlingHours: 2.2,
      deliveryHandlingHours: 2.3,
      utilization: 0.72,
      floorStatus: "Standard",
      warnings: [],
    },
    {
      id: "EST-331",
      date: "2026-07-07",
      customer: "Khan Antiques",
      broker: "Mike Stone",
      source: "Website",
      status: "Review",
      route: "CA -> NY",
      direction: "CA -> NY",
      volume: 72,
      weight: 480,
      productionPrice: 930,
      ceoPreviewPrice: 1190,
      routeEconomicsV1Price: 1260,
      routeEconomicsV2Price: 1190,
      brokerFee: 0,
      brokerFeeRate: 0,
      protectionPlan: 130,
      damageSurcharge: 90,
      pickupCost: 190,
      interstateCost: 520,
      deliveryCost: 180,
      pickupHandlingHours: 0,
      deliveryHandlingHours: 1.5,
      utilization: null,
      floorStatus: "Below Floor",
      warnings: [
        { severity: "Critical", type: "Below Floor", impact: "Production price is close to or below required floor.", action: "Review floor before sending or approving." },
        { severity: "Warning", type: "Missing Broker Fee", impact: "Net revenue may be overstated because Broker Fee is missing.", action: "Confirm broker fee before CEO review." },
        { severity: "Warning", type: "Missing Handling Hours", impact: "Pickup handling-only hours are missing.", action: "Confirm pickup handling time." },
      ],
    },
    {
      id: "EST-336",
      date: "2026-07-08",
      customer: "Rivera Condo",
      broker: "Omar Reed",
      source: "Referral",
      status: "Sent",
      route: "NY -> CA",
      direction: "NY -> CA",
      volume: 310,
      weight: 1880,
      productionPrice: 2790,
      ceoPreviewPrice: 2550,
      routeEconomicsV1Price: 2890,
      routeEconomicsV2Price: 2550,
      brokerFee: 279,
      brokerFeeRate: 0.1,
      protectionPlan: 250,
      damageSurcharge: 120,
      pickupCost: 590,
      interstateCost: 1450,
      deliveryCost: 530,
      pickupHandlingHours: 4.6,
      deliveryHandlingHours: 4.1,
      utilization: 0.55,
      floorStatus: "Below Floor",
      warnings: [
        { severity: "Critical", type: "Low Gross Margin", impact: "Large move has weak expected margin after Broker Fee deduction.", action: "Review CEO Preview price and stage costs." },
        { severity: "Warning", type: "Route Economics Delta High", impact: "CEO Preview differs materially from production.", action: "Explain route economics impact in CEO demo." },
      ],
    },
    {
      id: "EST-341",
      date: "2026-07-08",
      customer: "Nolan Retail",
      broker: "Lena Hart",
      source: "Phone",
      status: "Generated",
      route: "CA -> TX",
      direction: "CA -> TX",
      volume: 118,
      weight: 680,
      productionPrice: 1520,
      ceoPreviewPrice: 1660,
      routeEconomicsV1Price: 1710,
      routeEconomicsV2Price: 1660,
      brokerFee: 152,
      brokerFeeRate: 0.1,
      protectionPlan: 0,
      damageSurcharge: 50,
      pickupCost: 270,
      interstateCost: 610,
      deliveryCost: 220,
      pickupHandlingHours: 2.0,
      deliveryHandlingHours: 1.9,
      utilization: 0.69,
      floorStatus: "Standard",
      warnings: [{ severity: "Info", type: "Missing Protection Plan Treatment", impact: "No Protection Plan revenue on this order.", action: "Keep treatment visible; do not infer approved margin logic." }],
    },
    {
      id: "EST-346",
      date: "2026-07-09",
      customer: "Patel House",
      broker: "Anna Brooks",
      source: "Repeat",
      status: "Approved",
      route: "TX -> NJ",
      direction: "TX -> NJ",
      volume: 204,
      weight: 1325,
      productionPrice: 2320,
      ceoPreviewPrice: 2445,
      routeEconomicsV1Price: 2520,
      routeEconomicsV2Price: 2445,
      brokerFee: 232,
      brokerFeeRate: 0.1,
      protectionPlan: 210,
      damageSurcharge: 70,
      pickupCost: 390,
      interstateCost: 1010,
      deliveryCost: 315,
      pickupHandlingHours: 3.0,
      deliveryHandlingHours: 2.8,
      utilization: 0.81,
      floorStatus: "Standard",
      warnings: [],
    },
    {
      id: "EST-350",
      date: "2026-07-10",
      customer: "Sato Gallery",
      broker: "Omar Reed",
      source: "Website",
      status: "Review",
      route: "CA -> NY",
      direction: "CA -> NY",
      volume: 44,
      weight: 210,
      productionPrice: 690,
      ceoPreviewPrice: 980,
      routeEconomicsV1Price: 1040,
      routeEconomicsV2Price: 980,
      brokerFee: 69,
      brokerFeeRate: 0.1,
      protectionPlan: 75,
      damageSurcharge: 65,
      pickupCost: 185,
      interstateCost: 470,
      deliveryCost: 160,
      pickupHandlingHours: 1.3,
      deliveryHandlingHours: 1.2,
      utilization: 0.38,
      floorStatus: "Below Floor",
      warnings: [
        { severity: "Critical", type: "Negative Margin", impact: "Production economics turn negative after Broker Fee deduction.", action: "Do not approve without price or cost review." },
        { severity: "Warning", type: "Route Economics Delta High", impact: "CEO Preview is much higher than production.", action: "Use CEO Preview for shadow discussion only." },
      ],
    },
    {
      id: "EST-354",
      date: "2026-07-12",
      customer: "Brooks Loft",
      broker: "Mike Stone",
      source: "Referral",
      status: "Sent",
      route: "NY -> CA",
      direction: "NY -> CA",
      volume: 176,
      weight: 1110,
      productionPrice: 2050,
      ceoPreviewPrice: 1960,
      routeEconomicsV1Price: 2180,
      routeEconomicsV2Price: 1960,
      brokerFee: 205,
      brokerFeeRate: 0.1,
      protectionPlan: 140,
      damageSurcharge: 55,
      pickupCost: 360,
      interstateCost: 850,
      deliveryCost: 300,
      pickupHandlingHours: 2.7,
      deliveryHandlingHours: 2.6,
      utilization: 0.64,
      floorStatus: "Standard",
      warnings: [],
    },
    {
      id: "EST-359",
      date: "2026-07-15",
      customer: "Bennett Family",
      broker: "Lena Hart",
      source: "Website",
      status: "Viewed",
      route: "CA -> TX",
      direction: "CA -> TX",
      volume: 86,
      weight: 590,
      productionPrice: 1260,
      ceoPreviewPrice: 1375,
      routeEconomicsV1Price: 1420,
      routeEconomicsV2Price: 1375,
      brokerFee: 126,
      brokerFeeRate: 0.1,
      protectionPlan: 90,
      damageSurcharge: 0,
      pickupCost: 240,
      interstateCost: 540,
      deliveryCost: 210,
      pickupHandlingHours: 1.9,
      deliveryHandlingHours: 0,
      utilization: 0.74,
      floorStatus: "Standard",
      warnings: [
        { severity: "Info", type: "Missing Damage Surcharge Treatment", impact: "No damage surcharge reserve on the order.", action: "Keep reporting treatment visible; no separate production markup is approved." },
        { severity: "Warning", type: "Missing Handling Hours", impact: "Delivery handling-only hours are missing.", action: "Confirm delivery handling time." },
      ],
    },
    {
      id: "EST-363",
      date: "2026-07-18",
      customer: "Adams Estate",
      broker: "Omar Reed",
      source: "Repeat",
      status: "Approved",
      route: "TX -> NJ",
      direction: "TX -> NJ",
      volume: 260,
      weight: 1750,
      productionPrice: 3020,
      ceoPreviewPrice: 3165,
      routeEconomicsV1Price: 3280,
      routeEconomicsV2Price: 3165,
      brokerFee: 302,
      brokerFeeRate: 0.1,
      protectionPlan: 320,
      damageSurcharge: 150,
      pickupCost: 520,
      interstateCost: 1300,
      deliveryCost: 430,
      pickupHandlingHours: 4.2,
      deliveryHandlingHours: 3.8,
      utilization: 0.88,
      floorStatus: "Standard",
      warnings: [],
    },
    {
      id: "EST-369",
      date: "2026-06-26",
      customer: "Parker Office",
      broker: "Anna Brooks",
      source: "Phone",
      status: "Generated",
      route: "CA -> NY",
      direction: "CA -> NY",
      volume: 132,
      weight: 760,
      productionPrice: 1670,
      ceoPreviewPrice: 1815,
      routeEconomicsV1Price: 1900,
      routeEconomicsV2Price: 1815,
      brokerFee: 167,
      brokerFeeRate: 0.1,
      protectionPlan: 110,
      damageSurcharge: 50,
      pickupCost: 310,
      interstateCost: 650,
      deliveryCost: 240,
      pickupHandlingHours: 2.4,
      deliveryHandlingHours: 2.1,
      utilization: 0.76,
      floorStatus: "Standard",
      warnings: [],
    },
    {
      id: "EST-372",
      date: "2026-06-30",
      customer: "Diaz Music",
      broker: "Mike Stone",
      source: "Referral",
      status: "Sent",
      route: "NY -> CA",
      direction: "NY -> CA",
      volume: 64,
      weight: 350,
      productionPrice: 980,
      ceoPreviewPrice: 910,
      routeEconomicsV1Price: 1010,
      routeEconomicsV2Price: 910,
      brokerFee: 98,
      brokerFeeRate: 0.1,
      protectionPlan: 0,
      damageSurcharge: 30,
      pickupCost: 210,
      interstateCost: 410,
      deliveryCost: 185,
      pickupHandlingHours: 1.6,
      deliveryHandlingHours: 1.4,
      utilization: 0.51,
      floorStatus: "Standard",
      warnings: [{ severity: "Warning", type: "Low Gross Margin", impact: "Margin is weak after Broker Fee deduction.", action: "Review production price before approval." }],
    },
    {
      id: "EST-378",
      date: "2026-07-21",
      customer: "Wilson Design",
      broker: "Lena Hart",
      source: "Website",
      status: "Generated",
      route: "CA -> TX",
      direction: "CA -> TX",
      volume: 140,
      weight: 880,
      productionPrice: 1730,
      ceoPreviewPrice: 1860,
      routeEconomicsV1Price: 1915,
      routeEconomicsV2Price: 1860,
      brokerFee: 173,
      brokerFeeRate: 0.1,
      protectionPlan: 115,
      damageSurcharge: 40,
      pickupCost: 320,
      interstateCost: 670,
      deliveryCost: 245,
      pickupHandlingHours: 2.5,
      deliveryHandlingHours: 2.2,
      utilization: 0.71,
      floorStatus: "Standard",
      warnings: [],
    },
    {
      id: "EST-382",
      date: "2026-07-24",
      customer: "Morgan House",
      broker: "Omar Reed",
      source: "Phone",
      status: "Review",
      route: "TX -> NJ",
      direction: "TX -> NJ",
      volume: 98,
      weight: 610,
      productionPrice: 1180,
      ceoPreviewPrice: 1435,
      routeEconomicsV1Price: 1510,
      routeEconomicsV2Price: 1435,
      brokerFee: 118,
      brokerFeeRate: 0.1,
      protectionPlan: 85,
      damageSurcharge: 45,
      pickupCost: 280,
      interstateCost: 610,
      deliveryCost: 250,
      pickupHandlingHours: 2.0,
      deliveryHandlingHours: 2.0,
      utilization: null,
      floorStatus: "Below Floor",
      warnings: [
        { severity: "Critical", type: "Below Floor", impact: "Order is below financial floor in production.", action: "Escalate before quote is sent." },
        { severity: "Warning", type: "Missing Route Utilization", impact: "Route utilization is missing.", action: "Confirm utilization or keep default assumption marked." },
      ],
    },
  ];

  function byId(id) {
    return document.getElementById(id);
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function number(value) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  function sum(values) {
    return values.reduce((total, value) => total + number(value), 0);
  }

  function formatCurrency(value) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(number(value));
  }

  function formatCurrencyDelta(value) {
    const numeric = number(value);
    const sign = numeric > 0 ? "+" : "";
    return `${sign}${formatCurrency(numeric)}`;
  }

  function formatCurrencyPrecise(value) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(number(value));
  }

  function formatPercent(value) {
    if (!Number.isFinite(Number(value))) return dash;
    return `${(Number(value) * 100).toFixed(1)}%`;
  }

  function formatPercentagePoints(value) {
    if (!Number.isFinite(Number(value))) return dash;
    const points = Number(value) * 100;
    const sign = points > 0 ? "+" : "";
    return `${sign}${points.toFixed(1)} pp`;
  }

  function formatNumber(value, suffix = "") {
    if (value === null || value === undefined || value === "") return dash;
    return `${Number(value).toLocaleString("en-US", { maximumFractionDigits: 1 })}${suffix}`;
  }

  function compactRoute(value) {
    return String(value || dash).replace(/\s*->\s*/g, " \u2192 ");
  }

  function label(value) {
    return String(value || dash)
      .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
      .replace(/[_-]+/g, " ")
      .trim()
      .split(/\s+/)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
      .join(" ");
  }

  function activePrice(order, pricingMode) {
    if (pricingMode === "Route Economics v1 Shadow") return number(order.routeEconomicsV1Price);
    if (pricingMode === "Route Economics v2 Shadow") return number(order.routeEconomicsV2Price);
    if (pricingMode === "CEO Preview") return number(order.ceoPreviewPrice);
    return number(order.productionPrice);
  }

  function brokerFeeRate(order) {
    if (order.brokerFeeRate !== null && order.brokerFeeRate !== undefined && order.brokerFeeRate !== "") {
      const explicitRate = Number(order.brokerFeeRate);
      if (Number.isFinite(explicitRate) && explicitRate >= 0) return explicitRate;
    }
    const derivedRate = number(order.brokerFee) / number(order.productionPrice);
    return Number.isFinite(derivedRate) && derivedRate >= 0 ? derivedRate : null;
  }

  function brokerFeeAmount(order, pricingMode) {
    const rate = brokerFeeRate(order);
    if (rate === null) return null;
    return activePrice(order, pricingMode) * rate;
  }

  function orderWarnings(order) {
    const warnings = [...(order.warnings || [])];
    if (brokerFeeRate(order) === null) {
      warnings.push({
        severity: "Warning",
        type: "Missing Broker Fee Rate",
        impact: "Broker Fee cannot be recalculated for the selected pricing mode.",
        action: "Confirm Broker Fee rate before CEO Preview review.",
      });
    }
    return warnings;
  }

  function priceDelta(order, pricingMode = "CEO Preview") {
    return activePrice(order, pricingMode) - number(order.productionPrice);
  }

  function netServiceRevenue(order, pricingMode) {
    return activePrice(order, pricingMode) - number(brokerFeeAmount(order, pricingMode));
  }

  function operationalCost(order) {
    return number(order.pickupCost) + number(order.interstateCost) + number(order.deliveryCost);
  }

  function grossProfit(order, pricingMode) {
    return netServiceRevenue(order, pricingMode) - operationalCost(order);
  }

  function grossMargin(order, pricingMode) {
    const netRevenue = netServiceRevenue(order, pricingMode);
    return netRevenue ? grossProfit(order, pricingMode) / netRevenue : 0;
  }

  function markup(order, pricingMode) {
    const cost = operationalCost(order);
    return cost ? grossProfit(order, pricingMode) / cost : 0;
  }

  function stageRevenue(order, stageCost, pricingMode) {
    const cost = operationalCost(order);
    if (!cost) return 0;
    return netServiceRevenue(order, pricingMode) * (number(stageCost) / cost);
  }

  function stageMargin(order, stageCost, pricingMode) {
    const revenue = stageRevenue(order, stageCost, pricingMode);
    return revenue ? (revenue - number(stageCost)) / revenue : 0;
  }

  function statusClass(value) {
    const normalized = String(value || "").toLowerCase();
    if (normalized.includes("critical") || normalized.includes("negative") || normalized.includes("below")) return "bg-red-100 text-red-700";
    if (normalized.includes("warning") || normalized.includes("review") || normalized.includes("low") || normalized.includes("missing")) return "bg-amber-100 text-amber-800";
    if (normalized.includes("approved") || normalized.includes("standard") || normalized.includes("active")) return "bg-green-100 text-green-700";
    if (normalized.includes("info") || normalized.includes("viewed")) return "bg-blue-100 text-blue-700";
    return "bg-slate-100 text-slate-600";
  }

  function badge(value) {
    return `<span class="inline-flex rounded-full px-2 py-1 text-xs font-semibold ${statusClass(value)}">${escapeHtml(value || dash)}</span>`;
  }

  function dateRangeForPeriod(period) {
    const ranges = {
      "This Week": ["2026-07-06", "2026-07-12", "Jul 6 - Jul 12, 2026"],
      "Last Week": ["2026-06-29", "2026-07-05", "Jun 29 - Jul 5, 2026"],
      "This Month": ["2026-07-01", "2026-07-31", "Jul 1 - Jul 31, 2026"],
      "Last Month": ["2026-06-01", "2026-06-30", "Jun 1 - Jun 30, 2026"],
      "This Quarter": ["2026-07-01", "2026-09-30", "Jul 1 - Sep 30, 2026"],
      "Custom": [null, null, "Custom date range"],
    };
    return ranges[period] || ranges["This Month"];
  }

  function syncDateRangeControl(period, periodLabel) {
    const dateRangeInput = byId("erDateRange");
    const isCustom = period === "Custom";
    if (!isCustom) dateRangeInput.value = periodLabel;
    if (isCustom && dateRangeInput.disabled) dateRangeInput.value = "Custom date range";
    dateRangeInput.disabled = !isCustom;
    dateRangeInput.readOnly = !isCustom;
  }

  function isInPeriod(order, period) {
    const [start, end] = dateRangeForPeriod(period);
    if (!start || !end) return true;
    return order.date >= start && order.date <= end;
  }

  function uniqueValues(orders, key) {
    return [...new Set(orders.map((order) => order[key]).filter(Boolean))].sort();
  }

  function fillSelect(id, values, allLabel) {
    const select = byId(id);
    const current = select.value || allLabel;
    select.innerHTML = [allLabel, ...values].map((value) => `<option${value === current ? " selected" : ""}>${escapeHtml(value)}</option>`).join("");
  }

  function getFilters() {
    return {
      dataSourceMode: byId("erDataSourceMode").value,
      period: byId("erPeriod").value,
      route: byId("erRoute").value,
      direction: byId("erDirection").value,
      broker: byId("erBroker").value,
      source: byId("erSource").value,
      status: byId("erStatus").value,
      pricingMode: byId("erPricingMode").value,
      groupBy: byId("erGroupBy").value,
    };
  }

  function filteredOrders() {
    const filters = getFilters();
    return activeState.orders.filter((order) => (
      isInPeriod(order, filters.period)
      && (filters.route === "All Routes" || order.route === filters.route)
      && (filters.direction === "All Directions" || order.direction === filters.direction)
      && (filters.broker === "All Brokers" || order.broker === filters.broker)
      && (filters.source === "All Sources" || order.source === filters.source)
      && (filters.status === "All Statuses" || order.status === filters.status)
    ));
  }

  function aggregateOrders(orders, pricingMode) {
    const netRevenue = sum(orders.map((order) => netServiceRevenue(order, pricingMode)));
    const cost = sum(orders.map(operationalCost));
    const profit = netRevenue - cost;
    const productionRevenue = sum(orders.map((order) => order.productionPrice));
    const ceoPreviewRevenue = sum(orders.map((order) => order.ceoPreviewPrice));
    const activeRevenue = sum(orders.map((order) => activePrice(order, pricingMode)));
    const brokerFeeTotal = sum(orders.map((order) => brokerFeeAmount(order, pricingMode)));
    const productionNetRevenue = sum(orders.map((order) => number(order.productionPrice) - number(brokerFeeAmount(order, "Production"))));
    const ceoPreviewNetRevenue = sum(orders.map((order) => number(order.ceoPreviewPrice) - number(brokerFeeAmount(order, "CEO Preview"))));
    const productionGrossProfit = productionNetRevenue - cost;
    const ceoPreviewGrossProfit = ceoPreviewNetRevenue - cost;
    const productionGrossMargin = productionNetRevenue ? productionGrossProfit / productionNetRevenue : 0;
    const ceoPreviewGrossMargin = ceoPreviewNetRevenue ? ceoPreviewGrossProfit / ceoPreviewNetRevenue : 0;
    const scenarioNetRevenue = netRevenue;
    const scenarioGrossProfit = profit;
    const scenarioGrossMargin = netRevenue ? profit / netRevenue : 0;

    return {
      count: orders.length,
      activeRevenue,
      productionRevenue,
      ceoPreviewRevenue,
      revenueDelta: ceoPreviewRevenue - productionRevenue,
      scenarioRevenueDelta: activeRevenue - productionRevenue,
      productionNetRevenue,
      ceoPreviewNetRevenue,
      scenarioNetRevenue,
      productionGrossProfit,
      ceoPreviewGrossProfit,
      scenarioGrossProfit,
      productionGrossMargin,
      ceoPreviewGrossMargin,
      scenarioGrossMargin,
      grossProfitDelta: scenarioGrossProfit - productionGrossProfit,
      grossMarginDelta: scenarioGrossMargin - productionGrossMargin,
      routeEconomicsImpact: activeRevenue - productionRevenue,
      netRevenue,
      cost,
      profit,
      grossMargin: netRevenue ? profit / netRevenue : 0,
      averageMarkup: cost ? profit / cost : 0,
      brokerFeeTotal,
      protectionPlanTotal: sum(orders.map((order) => order.protectionPlan)),
      damageSurchargeTotal: sum(orders.map((order) => order.damageSurcharge)),
      averageRevenuePerOrder: orders.length ? activeRevenue / orders.length : 0,
      averageProfitPerOrder: orders.length ? profit / orders.length : 0,
      belowFloorCount: orders.filter((order) => order.floorStatus === "Below Floor").length,
      warningsCount: orders.flatMap((order) => order.warnings || []).length,
    };
  }

  function groupBy(orders, keyFn) {
    return orders.reduce((groups, order) => {
      const key = keyFn(order);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(order);
      return groups;
    }, new Map());
  }

  function allWarnings(orders) {
    return orders.flatMap((order) => orderWarnings(order).map((warning) => ({ ...warning, order })));
  }

  function kpiCard(labelText, value, tone = "slate") {
    const toneClass = tone === "red" ? "text-red-700" : tone === "green" ? "text-green-700" : tone === "amber" ? "text-amber-700" : "text-slate-800";
    return `
      <article class="rounded-lg border border-slate-200 bg-white px-3 py-2">
        <p class="text-xs text-slate-400">${escapeHtml(labelText)}</p>
        <p class="mt-0.5 text-lg font-bold ${toneClass}">${escapeHtml(value)}</p>
      </article>
    `;
  }

  function toneForDelta(value, neutralTone = "slate") {
    const numeric = number(value);
    if (numeric > 0) return "green";
    if (numeric < 0) return "red";
    return neutralTone;
  }

  function toneTextClass(tone) {
    if (tone === "red") return "text-red-700";
    if (tone === "green") return "text-green-700";
    if (tone === "amber") return "text-amber-700";
    if (tone === "blue") return "text-blue-700";
    return "text-slate-800";
  }

  function overviewMetricCard(labelText, value, tone = "slate") {
    return `
      <article class="rounded-lg bg-slate-50 px-3 py-2">
        <p class="text-[11px] uppercase text-slate-400">${escapeHtml(labelText)}</p>
        <p class="mt-0.5 text-sm font-bold ${toneTextClass(tone)}">${escapeHtml(value)}</p>
      </article>
    `;
  }

  function overviewListItem(title, value, reason, tone = "slate", rank = null) {
    return `
      <div class="flex items-start justify-between gap-3 py-2">
        <div class="min-w-0">
          <p class="truncate text-sm font-semibold text-slate-800">${rank ? `${rank}. ` : ""}${escapeHtml(title)}</p>
          <p class="mt-0.5 truncate text-xs text-slate-500">${escapeHtml(reason)}</p>
        </div>
        <b class="shrink-0 whitespace-nowrap text-sm ${toneTextClass(tone)}">${escapeHtml(value)}</b>
      </div>
    `;
  }

  function emptyOverviewState(text) {
    return `<p class="py-2 text-sm text-slate-500">${escapeHtml(text)}</p>`;
  }

  function warningCountByType(orders) {
    return allWarnings(orders).reduce((counts, warning) => {
      counts.set(warning.type, (counts.get(warning.type) || 0) + 1);
      return counts;
    }, new Map());
  }

  function warningCountIncludes(typeCounts, text) {
    const needle = text.toLowerCase();
    return [...typeCounts.entries()].reduce((count, [type, value]) => (
      type.toLowerCase().includes(needle) ? count + value : count
    ), 0);
  }

  function groupedSummaries(orders, pricingMode, keyFn) {
    return [...groupBy(orders, keyFn).entries()]
      .map(([key, group]) => ({ key, group, summary: aggregateOrders(group, pricingMode) }))
      .filter((entry) => entry.group.length);
  }

  function topOpportunities(orders, pricingMode) {
    if (!orders.length) return [];
    const routeGroups = groupedSummaries(orders, pricingMode, (order) => order.route);
    const brokerGroups = groupedSummaries(orders, pricingMode, (order) => order.broker);
    const bestRoute = routeGroups.sort((a, b) => b.summary.profit - a.summary.profit)[0];
    const bestBroker = brokerGroups.sort((a, b) => b.summary.profit - a.summary.profit)[0];
    const highestUplift = [...orders].sort((a, b) => priceDelta(b, pricingMode) - priceDelta(a, pricingMode))[0];

    return [
      bestRoute && {
        title: "Best route by gross profit",
        value: formatCurrency(bestRoute.summary.profit),
        reason: compactRoute(bestRoute.key),
        score: bestRoute.summary.profit,
      },
      bestBroker && {
        title: "Best broker by gross profit",
        value: formatCurrency(bestBroker.summary.profit),
        reason: bestBroker.key,
        score: bestBroker.summary.profit,
      },
      highestUplift && {
        title: "Highest scenario uplift order",
        value: formatCurrencyDelta(priceDelta(highestUplift, pricingMode)),
        reason: highestUplift.id,
        score: priceDelta(highestUplift, pricingMode),
      },
    ].filter(Boolean).filter((item) => item.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);
  }

  function topRisks(orders) {
    const typeCounts = warningCountByType(orders);
    const warningRisks = [...typeCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([type, count]) => ({
        title: type,
        value: `${count} ${count === 1 ? "case" : "cases"}`,
        reason: "Warning queue",
        tone: type.toLowerCase().includes("negative") || type.toLowerCase().includes("below") ? "red" : "amber",
      }));
    const belowFloorCount = orders.filter((order) => order.floorStatus === "Below Floor").length;
    return [
      belowFloorCount ? {
        title: "Orders below floor",
        value: String(belowFloorCount),
        reason: "Requires pricing review",
        tone: "red",
      } : null,
      ...warningRisks,
    ].filter(Boolean).slice(0, 5);
  }

  function mainBusinessDrivers(orders, pricingMode, summary) {
    const typeCounts = warningCountByType(orders);
    const positiveDrivers = [
      summary.routeEconomicsImpact > 0 && ["Route Economics Impact", formatCurrencyDelta(summary.routeEconomicsImpact), "Scenario revenue compared with Production", "green"],
      summary.averageProfitPerOrder > 0 && ["Average Profit per Order", formatCurrency(summary.averageProfitPerOrder), "Expected gross profit per order", "green"],
      summary.scenarioRevenueDelta > 0 && ["Revenue Delta", formatCurrencyDelta(summary.scenarioRevenueDelta), "Scenario revenue compared with Production", "green"],
      summary.grossProfitDelta > 0 && ["Gross Profit Delta", formatCurrencyDelta(summary.grossProfitDelta), "Scenario gross profit compared with Production", "green"],
    ].filter(Boolean);

    const riskDrivers = [
      summary.belowFloorCount > 0 && ["Orders Below Floor", String(summary.belowFloorCount), "Pricing floor review required", "red"],
      summary.warningsCount > 0 && ["Warnings Count", String(summary.warningsCount), "Data or economics review queue", "amber"],
      warningCountIncludes(typeCounts, "Missing Broker Fee") > 0 && ["Missing Broker Fee", String(warningCountIncludes(typeCounts, "Missing Broker Fee")), "Broker deduction rate needs validation", "amber"],
      warningCountIncludes(typeCounts, "Missing Handling Hours") > 0 && ["Missing Handling Hours", String(warningCountIncludes(typeCounts, "Missing Handling Hours")), "Handling labor assumptions need confirmation", "amber"],
      warningCountIncludes(typeCounts, "Negative Margin") > 0 && ["Negative Margin", String(warningCountIncludes(typeCounts, "Negative Margin")), "Scenario economics require review", "red"],
      warningCountIncludes(typeCounts, "Low Gross Margin") > 0 && ["Low Gross Margin", String(warningCountIncludes(typeCounts, "Low Gross Margin")), "Margin pressure requires review", "amber"],
    ].filter(Boolean);

    return { positiveDrivers, riskDrivers };
  }

  function buildExecutiveActions(orders, pricingMode, summary) {
    const typeCounts = warningCountByType(orders);
    const actions = [];
    if (summary.belowFloorCount > 0) actions.push(["Review below-floor orders before approval", "red"]);
    if (summary.warningsCount > 0) actions.push(["Review warning queue", "amber"]);
    if (warningCountIncludes(typeCounts, "Missing Broker Fee") > 0) actions.push(["Validate missing Broker Fee cases", "amber"]);
    if (warningCountIncludes(typeCounts, "Missing Handling Hours") > 0) actions.push(["Confirm handling hours assumptions", "amber"]);
    if (summary.scenarioRevenueDelta > 0 && summary.grossMarginDelta >= 0) actions.push(["Continue CEO Preview shadow review", "green"]);
    if (summary.grossMarginDelta < 0) actions.push(["Review margin pressure before scenario approval", "red"]);
    if (!actions.length) actions.push(["No immediate review blockers detected", "green"]);
    return actions.slice(0, 5);
  }

  function kpiGroup(title, description, cards, variant = "standard") {
    const containerClass = variant === "executive"
      ? "rounded-xl border border-teal-200 bg-white p-4 shadow-sm"
      : "rounded-xl border border-slate-200 bg-white p-4";
    const gridClass = variant === "executive"
        ? "mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
        : "mt-3 grid gap-2 sm:grid-cols-2";
    return `
      <section class="${containerClass}">
        <div class="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h3 class="font-bold text-slate-800">${escapeHtml(title)}</h3>
          <p class="text-xs text-slate-500">${escapeHtml(description)}</p>
        </div>
        <div class="${gridClass}">
          ${cards.map(([name, value, tone]) => kpiCard(name, value, tone)).join("")}
        </div>
      </section>
    `;
  }

  function ceoInsightBlock(summary) {
    const revenueTone = summary.revenueDelta >= 0 ? "text-green-700" : "text-red-700";
    const profitTone = summary.grossProfitDelta >= 0 ? "text-green-700" : "text-red-700";
    const marginTone = summary.grossMarginDelta >= 0 ? "text-green-700" : "text-red-700";
    const riskTone = summary.warningsCount || summary.belowFloorCount ? "text-amber-700" : "text-green-700";
    return `
      <section class="rounded-xl border border-teal-200 bg-teal-50 px-4 py-3">
        <div class="flex flex-col gap-3">
          <div class="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            <h3 class="font-bold text-slate-900">CEO Preview Impact</h3>
            <p class="text-xs text-slate-500">KPI snapshot for the selected period and data source.</p>
          </div>
          <div class="grid gap-2 text-sm sm:grid-cols-2 xl:grid-cols-4">
            <div class="rounded-lg bg-white px-3 py-2 border border-teal-100">
              <p class="text-xs text-slate-400">Revenue Delta</p>
              <b class="${revenueTone}">${formatCurrency(summary.revenueDelta)}</b>
            </div>
            <div class="rounded-lg bg-white px-3 py-2 border border-teal-100">
              <p class="text-xs text-slate-400">Gross Profit Delta</p>
              <b class="${profitTone}">${formatCurrency(summary.grossProfitDelta)}</b>
            </div>
            <div class="rounded-lg bg-white px-3 py-2 border border-teal-100">
              <p class="text-xs text-slate-400">Gross Margin Delta</p>
              <b class="${marginTone}">${formatPercentagePoints(summary.grossMarginDelta)}</b>
            </div>
            <div class="rounded-lg bg-white px-3 py-2 border border-teal-100">
              <p class="text-xs text-slate-400">Review Load</p>
              <b class="${riskTone}">${summary.warningsCount} warnings / ${summary.belowFloorCount} below floor</b>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function compactSecondaryRow(summary) {
    return `
      <section class="rounded-xl border border-slate-200 bg-white px-4 py-3">
        <div class="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          ${[
            ["Production Revenue", formatCurrency(summary.productionRevenue)],
            ["Net Service Revenue", formatCurrency(summary.netRevenue)],
            ["Operational Cost", formatCurrency(summary.cost)],
            ["Orders Count", String(summary.count)],
          ].map(([name, value]) => `
            <div class="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2">
              <span class="text-xs text-slate-500">${escapeHtml(name)}</span>
              <b class="text-sm text-slate-900">${escapeHtml(value)}</b>
            </div>
          `).join("")}
        </div>
      </section>
    `;
  }

  function riskStrip(summary) {
    const hasRisk = summary.belowFloorCount || summary.warningsCount;
    return `
      <section class="rounded-xl border ${hasRisk ? "border-amber-200 bg-amber-50" : "border-green-200 bg-green-50"} px-4 py-3">
        <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 class="font-bold text-slate-900">Risk & Quality</h3>
            <p class="text-xs text-slate-600">Compact review queue for floor and data warnings.</p>
          </div>
          <div class="flex flex-wrap gap-2">
            ${kpiCard("Orders Below Floor", String(summary.belowFloorCount), summary.belowFloorCount ? "red" : "green")}
            ${kpiCard("Warnings Count", String(summary.warningsCount), summary.warningsCount ? "amber" : "green")}
          </div>
        </div>
      </section>
    `;
  }

  function renderKpis(orders, pricingMode) {
    const summary = aggregateOrders(orders, pricingMode);
    const executiveSummary = kpiGroup("Executive Summary", "CEO-level period economics. Production pricing remains unchanged.", [
        ["CEO Preview Revenue", formatCurrency(summary.ceoPreviewRevenue)],
        ["Revenue Delta vs Production", formatCurrency(summary.revenueDelta), summary.revenueDelta < 0 ? "red" : "green"],
        ["Gross Profit", formatCurrency(summary.profit), summary.profit < 0 ? "red" : "green"],
        ["Gross Margin", formatPercent(summary.grossMargin), summary.grossMargin < 0.15 ? "amber" : "green"],
      ], "executive");
    const secondarySummary = `
      <div class="grid gap-4 xl:grid-cols-2">
        ${kpiGroup("Revenue & Charges", "Order-level revenue components and deductions.", [
        ["Average Revenue per Order", formatCurrency(summary.averageRevenuePerOrder)],
        ["Broker Fee Total", formatCurrency(summary.brokerFeeTotal)],
        ["Protection Plan Revenue", formatCurrency(summary.protectionPlanTotal)],
        ["Damage Surcharge / Reserve", formatCurrency(summary.damageSurchargeTotal)],
        ])}
        ${kpiGroup("Profitability & Efficiency", "Margin, markup, and Route Economics preview impact.", [
        ["Average Markup", formatPercent(summary.averageMarkup)],
        ["Average Profit per Order", formatCurrency(summary.averageProfitPerOrder), summary.averageProfitPerOrder < 0 ? "red" : "green"],
        ["Gross Profit Delta", formatCurrency(summary.grossProfitDelta), summary.grossProfitDelta < 0 ? "red" : "green"],
        ["Gross Margin Delta", formatPercentagePoints(summary.grossMarginDelta), summary.grossMarginDelta < 0 ? "red" : "green"],
        ["Route Economics Impact", formatCurrency(summary.routeEconomicsImpact), summary.routeEconomicsImpact < 0 ? "red" : "green"],
        ])}
      </div>
    `;
    byId("erKpiCards").innerHTML = [
      ceoInsightBlock(summary),
      executiveSummary,
      compactSecondaryRow(summary),
      secondarySummary,
      riskStrip(summary),
    ].join("");
  }

  function renderOverview(orders, pricingMode, filters) {
    const summary = aggregateOrders(orders, pricingMode);
    const [, , periodLabel] = dateRangeForPeriod(filters.period);
    byId("erOverviewPeriod").textContent = `${filters.period} (${periodLabel})`;

    byId("erDecisionSummary").innerHTML = [
      ["Scenario Revenue", formatCurrency(summary.activeRevenue), "blue"],
      ["Revenue Delta", formatCurrencyDelta(summary.scenarioRevenueDelta), toneForDelta(summary.scenarioRevenueDelta)],
      ["Gross Profit Delta", formatCurrencyDelta(summary.grossProfitDelta), toneForDelta(summary.grossProfitDelta)],
      ["Gross Margin Delta", formatPercentagePoints(summary.grossMarginDelta), toneForDelta(summary.grossMarginDelta)],
      ["Review Load", `${summary.warningsCount} warnings / ${summary.belowFloorCount} below floor`, summary.belowFloorCount ? "red" : summary.warningsCount ? "amber" : "green"],
    ].map(([name, value, tone]) => overviewMetricCard(name, value, tone)).join("");

    const comparisonRows = [
      ["Revenue", summary.productionRevenue, summary.activeRevenue, summary.scenarioRevenueDelta, "currency"],
      ["Net Service Revenue", summary.productionNetRevenue, summary.scenarioNetRevenue, summary.scenarioNetRevenue - summary.productionNetRevenue, "currency"],
      ["Gross Profit", summary.productionGrossProfit, summary.scenarioGrossProfit, summary.grossProfitDelta, "currency"],
      ["Gross Margin", summary.productionGrossMargin, summary.scenarioGrossMargin, summary.grossMarginDelta, "percent"],
    ];
    byId("erScenarioComparisonRows").innerHTML = comparisonRows.map(([metric, production, scenario, delta, type]) => {
      const formattedProduction = type === "percent" ? formatPercent(production) : formatCurrency(production);
      const formattedScenario = type === "percent" ? formatPercent(scenario) : formatCurrency(scenario);
      const formattedDelta = type === "percent" ? formatPercentagePoints(delta) : formatCurrencyDelta(delta);
      return `
        <tr>
          <td class="px-3 py-2 font-semibold text-slate-800">${escapeHtml(metric)}</td>
          <td class="px-3 py-2 text-right text-slate-600">${formattedProduction}</td>
          <td class="px-3 py-2 text-right text-slate-900">${formattedScenario}</td>
          <td class="px-3 py-2 text-right font-semibold ${toneTextClass(toneForDelta(delta))}">${formattedDelta}</td>
        </tr>
      `;
    }).join("");

    const { positiveDrivers, riskDrivers } = mainBusinessDrivers(orders, pricingMode, summary);
    byId("erPositiveDrivers").innerHTML = positiveDrivers.length
      ? positiveDrivers.map(([title, value, reason, tone]) => overviewListItem(title, value, reason, tone)).join("")
      : emptyOverviewState("No positive drivers for selected period.");
    byId("erRiskDrivers").innerHTML = riskDrivers.length
      ? riskDrivers.map(([title, value, reason, tone]) => overviewListItem(title, value, reason, tone)).join("")
      : emptyOverviewState("No major risk drivers for selected period.");

    const opportunities = topOpportunities(orders, pricingMode);
    byId("erTopOpportunities").innerHTML = opportunities.length
      ? opportunities.map((item, index) => overviewListItem(item.title, item.value, item.reason, "green", index + 1)).join("")
      : emptyOverviewState("No opportunities for selected period.");

    const risks = topRisks(orders);
    byId("erTopRisks").innerHTML = risks.length
      ? risks.map((item, index) => overviewListItem(item.title, item.value, item.reason, item.tone, index + 1)).join("")
      : emptyOverviewState("No major risks for selected period.");

    byId("erRecommendedActions").innerHTML = buildExecutiveActions(orders, pricingMode, summary).map(([action, tone]) => `
      <span class="inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${tone === "red" ? "border-red-200 bg-red-50 text-red-700" : tone === "amber" ? "border-amber-200 bg-amber-50 text-amber-800" : "border-green-200 bg-green-50 text-green-700"}">
        ${escapeHtml(action)}
      </span>
    `).join("");
  }

  function renderOrders(orders, pricingMode) {
    byId("erOrderRows").innerHTML = orders.length ? orders.map((order) => {
      const warnings = orderWarnings(order);
      return `
        <tr class="hover:bg-slate-50">
          <td class="px-2 py-1.5 font-semibold text-slate-800 whitespace-nowrap">${escapeHtml(order.id)}</td>
          <td class="px-2 py-1.5 whitespace-nowrap">${escapeHtml(order.date)}</td>
          <td class="px-3 py-2">${escapeHtml(order.customer)}</td>
          <td class="px-3 py-2">${escapeHtml(order.broker)}</td>
          <td class="px-2 py-1.5 whitespace-nowrap">${escapeHtml(compactRoute(order.route))}</td>
          <td class="px-2 py-1.5 whitespace-nowrap">${escapeHtml(compactRoute(order.direction))}</td>
          <td class="px-3 py-2 text-right">${formatCurrency(order.productionPrice)}</td>
          <td class="px-3 py-2 text-right">${formatCurrency(activePrice(order, pricingMode))}</td>
          <td class="px-3 py-2 text-right">${formatCurrency(priceDelta(order, pricingMode))}</td>
          <td class="px-3 py-2 text-right">${formatCurrency(netServiceRevenue(order, pricingMode))}</td>
          <td class="px-3 py-2 text-right">${formatCurrency(operationalCost(order))}</td>
          <td class="px-3 py-2 text-right">${formatCurrency(grossProfit(order, pricingMode))}</td>
          <td class="px-3 py-2 text-right">${formatPercent(grossMargin(order, pricingMode))}</td>
          <td class="px-3 py-2">${badge(order.floorStatus)}</td>
          <td class="px-3 py-2">${warnings.length ? warnings.map((warning) => badge(warning.type)).join(" ") : dash}</td>
          <td class="px-3 py-2 text-right">
            <div class="flex justify-end gap-2">
              <a href="breakdown.html?estimateId=${encodeURIComponent(order.snapshotId || order.id)}" class="px-2 py-1 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50">Open Cost Breakdown</a>
              <button type="button" data-view-details="${escapeHtml(order.id)}" class="px-2 py-1 rounded-lg bg-teal-500 text-white hover:bg-teal-600">View Details</button>
            </div>
          </td>
        </tr>
      `;
    }).join("") : `<tr><td colspan="16" class="px-4 py-10 text-center text-slate-500">No economics data for selected period.</td></tr>`;
  }

  function renderRoutes(orders, pricingMode) {
    const rows = [...groupBy(orders, (order) => `${order.route}|${order.direction}`).entries()].map(([key, group]) => {
      const [route, direction] = key.split("|");
      const summary = aggregateOrders(group, pricingMode);
      return `
        <tr>
          <td class="px-4 py-3 font-semibold text-slate-800">${escapeHtml(route)}</td>
          <td class="px-4 py-3">${escapeHtml(direction)}</td>
          <td class="px-4 py-3 text-right">${group.length}</td>
          <td class="px-4 py-3 text-right">${formatCurrency(summary.productionRevenue)}</td>
          <td class="px-4 py-3 text-right">${formatCurrency(summary.activeRevenue)}</td>
          <td class="px-4 py-3 text-right">${formatCurrency(summary.scenarioRevenueDelta)}</td>
          <td class="px-4 py-3 text-right">${formatCurrency(summary.netRevenue)}</td>
          <td class="px-4 py-3 text-right">${formatCurrency(summary.cost)}</td>
          <td class="px-4 py-3 text-right">${formatCurrency(summary.profit)}</td>
          <td class="px-4 py-3 text-right">${formatPercent(summary.grossMargin)}</td>
          <td class="px-4 py-3 text-right">${summary.belowFloorCount}</td>
          <td class="px-4 py-3">${summary.warningsCount ? badge(`${summary.warningsCount} warnings`) : dash}</td>
        </tr>
      `;
    });
    byId("erRouteRows").innerHTML = rows.length ? rows.join("") : `<tr><td colspan="12" class="px-4 py-10 text-center text-slate-500">No route economics data.</td></tr>`;
  }

  function renderBrokers(orders, pricingMode) {
    const showEmptyBrokers = Boolean(byId("erShowEmptyBrokers")?.checked);
    const brokerRows = [["Local Broker", orders, "Active", false]];
    if (showEmptyBrokers) {
      BROKER_PLACEHOLDER_ROWS.forEach((broker) => {
        brokerRows.push([broker, [], "No orders", true]);
      });
    }

    const rows = brokerRows.map(([broker, group, status, isPlaceholder]) => {
      const summary = aggregateOrders(group, pricingMode);
      const mutedClass = isPlaceholder ? "bg-slate-50 text-slate-400" : "";
      const brokerClass = isPlaceholder ? "font-semibold text-slate-500" : "font-semibold text-slate-800";
      return `
        <tr class="${mutedClass}">
          <td class="px-4 py-3 ${brokerClass}">
            <div class="flex flex-col gap-1">
              <span>${escapeHtml(broker)}</span>
              <span>${badge(status)}</span>
            </div>
          </td>
          <td class="px-4 py-3 text-right">${group.length}</td>
          <td class="px-4 py-3 text-right">${formatCurrency(summary.productionRevenue)}</td>
          <td class="px-4 py-3 text-right">${formatCurrency(summary.activeRevenue)}</td>
          <td class="px-4 py-3 text-right">${formatCurrency(summary.netRevenue)}</td>
          <td class="px-4 py-3 text-right">${formatCurrency(summary.profit)}</td>
          <td class="px-4 py-3 text-right">${formatPercent(summary.grossMargin)}</td>
          <td class="px-4 py-3 text-right">${formatCurrency(summary.brokerFeeTotal)}</td>
          <td class="px-4 py-3 text-right">${summary.belowFloorCount}</td>
          <td class="px-4 py-3">${summary.warningsCount ? badge(`${summary.warningsCount} warnings`) : "0"}</td>
        </tr>
      `;
    });
    byId("erBrokerRows").innerHTML = rows.join("");
  }

  function renderComponents(orders, pricingMode) {
    const activeRevenue = sum(orders.map((order) => activePrice(order, pricingMode)));
    const rows = [
      {
        component: "Pickup",
        type: "Operational cost component",
        base: sum(orders.map((order) => order.pickupCost)),
        priceImpact: sum(orders.map((order) => stageRevenue(order, order.pickupCost, pricingMode))),
        costReserve: sum(orders.map((order) => order.pickupCost)),
        treatment: "Eligible for stage margin",
        brokerBase: "Yes",
        approved: "Production approved",
        status: "Operational cost components",
      },
      {
        component: "Interstate",
        type: "Operational cost component",
        base: sum(orders.map((order) => order.interstateCost)),
        priceImpact: sum(orders.map((order) => stageRevenue(order, order.interstateCost, pricingMode))),
        costReserve: sum(orders.map((order) => order.interstateCost)),
        treatment: "Eligible for stage margin",
        brokerBase: "Yes",
        approved: "Production approved",
        status: "Operational cost components",
      },
      {
        component: "Delivery",
        type: "Operational cost component",
        base: sum(orders.map((order) => order.deliveryCost)),
        priceImpact: sum(orders.map((order) => stageRevenue(order, order.deliveryCost, pricingMode))),
        costReserve: sum(orders.map((order) => order.deliveryCost)),
        treatment: "Eligible for stage margin",
        brokerBase: "Yes",
        approved: "Production approved",
        status: "Operational cost components",
      },
      {
        component: "Broker Fee",
        type: "Deduction / commission",
        base: sum(orders.map((order) => brokerFeeAmount(order, pricingMode))),
        priceImpact: -sum(orders.map((order) => brokerFeeAmount(order, pricingMode))),
        costReserve: 0,
        treatment: "Broker Fee is not operational cost. Reduces revenue base; Gross margin is calculated after Broker Fee deduction. No separate stage margin is calculated on Broker Fee.",
        brokerBase: "Not applicable",
        approved: "Implemented deduction",
        status: "Broker Fee is treated as deduction",
      },
      {
        component: "Protection Plan / Insurance",
        type: "Order-level component",
        base: sum(orders.map((order) => order.protectionPlan)),
        priceImpact: sum(orders.map((order) => order.protectionPlan)),
        costReserve: 0,
        treatment: "Visible in financial reporting. Margin treatment not production-approved. Not separately marked up in production formula unless explicitly approved.",
        brokerBase: "Visible for reporting",
        approved: "Not production-approved for separate margin",
        status: "Reporting only",
      },
      {
        component: "Damage Surcharge",
        type: "Order-level reserve / surcharge",
        base: sum(orders.map((order) => order.damageSurcharge)),
        priceImpact: sum(orders.map((order) => order.damageSurcharge)),
        costReserve: sum(orders.map((order) => order.damageSurcharge)),
        treatment: "Visible in financial reporting. Margin treatment not production-approved. Not separately marked up in production formula unless explicitly approved.",
        brokerBase: "Visible for reporting",
        approved: "Not production-approved for separate margin",
        status: "Reserve / surcharge",
      },
      {
        component: "Additional Charges",
        type: "Order-level additional charge",
        base: 0,
        priceImpact: 0,
        costReserve: 0,
        treatment: "Visible when present; allocation requires owner-approved policy.",
        brokerBase: "Depends on charge",
        approved: "Not separately approved in MVP",
        status: "No active demo amount",
      },
      {
        component: "Quote Adjustments",
        type: "Order-level adjustment",
        base: 0,
        priceImpact: 0,
        costReserve: 0,
        treatment: "Visible when present; should not change production formulas in this review page.",
        brokerBase: "No",
        approved: "Not separately approved in MVP",
        status: "No active demo amount",
      },
    ];

    byId("erComponentRows").innerHTML = rows.map((row) => `
      <tr>
        <td class="px-4 py-3 font-semibold text-slate-800">${escapeHtml(row.component)}</td>
        <td class="px-4 py-3">${escapeHtml(row.type)}</td>
        <td class="px-4 py-3 text-right">${formatCurrency(row.base)}</td>
        <td class="px-4 py-3 text-right">${formatCurrency(row.priceImpact)}</td>
        <td class="px-4 py-3 text-right">${formatCurrency(row.costReserve)}</td>
        <td class="px-4 py-3 text-right">${formatCurrency(row.priceImpact - row.costReserve)}</td>
        <td class="px-4 py-3 text-slate-600">${escapeHtml(row.treatment)}</td>
        <td class="px-4 py-3">${escapeHtml(row.brokerBase)}</td>
        <td class="px-4 py-3">${escapeHtml(row.approved)}</td>
        <td class="px-4 py-3">${badge(row.status)}</td>
      </tr>
    `).join("");

    if (!orders.length) {
      byId("erComponentRows").innerHTML = `<tr><td colspan="10" class="px-4 py-10 text-center text-slate-500">No component data for selected period.</td></tr>`;
    }
    return activeRevenue;
  }

  function renderWarnings(orders) {
    const warnings = allWarnings(orders);
    byId("erWarningRows").innerHTML = warnings.length ? warnings.map(({ order, severity, type, impact, action }) => `
      <tr>
        <td class="px-4 py-3">${badge(severity)}</td>
        <td class="px-4 py-3 font-semibold text-slate-800">${escapeHtml(order.id)}</td>
        <td class="px-4 py-3">${escapeHtml(order.route)}</td>
        <td class="px-4 py-3">${escapeHtml(order.broker)}</td>
        <td class="px-4 py-3">${badge(type)}</td>
        <td class="px-4 py-3">${escapeHtml(impact)}</td>
        <td class="px-4 py-3">${escapeHtml(action)}</td>
      </tr>
    `).join("") : `<tr><td colspan="7" class="px-4 py-10 text-center text-slate-500">No warnings for selected period.</td></tr>`;
  }

  function detailRow(name, value) {
    return `
      <div class="flex items-start justify-between gap-4 py-2">
        <span class="text-slate-500">${escapeHtml(name)}</span>
        <b class="text-right text-slate-800">${value}</b>
      </div>
    `;
  }

  function openDetails(orderId) {
    const order = activeState.orders.find((entry) => entry.id === orderId);
    if (!order) return;
    const pricingMode = getFilters().pricingMode;
    const warnings = orderWarnings(order);
    byId("erDetailsContent").innerHTML = `
      <div class="divide-y divide-slate-100 text-sm">
        ${detailRow("Order ID", escapeHtml(order.id))}
        ${detailRow("Customer", escapeHtml(order.customer))}
        ${detailRow("Route", escapeHtml(order.route))}
        ${detailRow("Broker", escapeHtml(order.broker))}
        ${detailRow("Production Price", formatCurrency(order.productionPrice))}
        ${detailRow("Scenario Price", formatCurrency(activePrice(order, pricingMode)))}
        ${detailRow("Price Delta", formatCurrency(priceDelta(order, pricingMode)))}
        ${detailRow("Net Service Revenue", formatCurrency(netServiceRevenue(order, pricingMode)))}
        ${detailRow("Operational Cost", formatCurrency(operationalCost(order)))}
        ${detailRow("Gross Profit", formatCurrency(grossProfit(order, pricingMode)))}
        ${detailRow("Gross Margin", formatPercent(grossMargin(order, pricingMode)))}
        ${detailRow("Broker Fee Amount", `${brokerFeeAmount(order, pricingMode) === null ? "Unavailable" : formatCurrency(brokerFeeAmount(order, pricingMode))} - recalculated by ${brokerFeeRate(order) === null ? "unavailable" : formatPercent(brokerFeeRate(order))} rate; deduction, not operational cost`)}
        ${detailRow("Protection Plan Treatment", "Visible in reporting; not production-approved for separate margin")}
        ${detailRow("Damage Surcharge Treatment", "Reserve / surcharge; not production-approved for separate margin")}
      </div>

      <section class="mt-5 rounded-lg border border-slate-200 p-4">
        <h4 class="font-bold text-slate-800">Stage Economics Summary</h4>
        <div class="mt-3 divide-y divide-slate-100 text-sm">
          ${detailRow("Pickup", `${formatCurrency(stageRevenue(order, order.pickupCost, pricingMode))} revenue / ${formatCurrency(order.pickupCost)} cost / ${formatNumber(order.pickupHandlingHours, " handling-only hr")}`)}
          ${detailRow("Interstate", `${formatCurrency(stageRevenue(order, order.interstateCost, pricingMode))} revenue / ${formatCurrency(order.interstateCost)} cost`)}
          ${detailRow("Delivery", `${formatCurrency(stageRevenue(order, order.deliveryCost, pricingMode))} revenue / ${formatCurrency(order.deliveryCost)} cost / ${formatNumber(order.deliveryHandlingHours, " handling-only hr")}`)}
        </div>
      </section>

      <section class="mt-5 rounded-lg border border-slate-200 p-4">
        <h4 class="font-bold text-slate-800">Route Economics Summary</h4>
        <div class="mt-3 divide-y divide-slate-100 text-sm">
          ${detailRow("Route Economics v1 Shadow", formatCurrency(order.routeEconomicsV1Price))}
          ${detailRow("Route Economics v2 Shadow", formatCurrency(order.routeEconomicsV2Price))}
          ${detailRow("Activation Mode", "SHADOW / CEO Preview")}
          ${detailRow("Production Pricing", "Unchanged")}
        </div>
      </section>

      <section class="mt-5 rounded-lg border border-slate-200 p-4">
        <h4 class="font-bold text-slate-800">Warnings</h4>
        <div class="mt-3 space-y-2">
          ${warnings.length ? warnings.map((warning) => `
            <div class="rounded-lg bg-slate-50 border border-slate-200 p-3">
              <div class="flex items-center justify-between gap-2">${badge(warning.severity)}${badge(warning.type)}</div>
              <p class="mt-2 text-sm text-slate-600">${escapeHtml(warning.impact)}</p>
              <p class="mt-1 text-xs text-slate-500">${escapeHtml(warning.action)}</p>
            </div>
          `).join("") : `<p class="text-sm text-slate-400">No warnings.</p>`}
        </div>
      </section>

      <a href="breakdown.html?estimateId=${encodeURIComponent(order.snapshotId || order.id)}" class="mt-5 inline-flex w-full items-center justify-center rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-900">
        Open Cost Breakdown
      </a>
    `;
    byId("erDetailsPanel").classList.remove("hidden");
    if (window.lucide) lucide.createIcons();
  }

  function closeDetails() {
    byId("erDetailsPanel").classList.add("hidden");
  }

  function fromSnapshot(snapshot) {
    const financialOutput = snapshot?.result?.calculationContract?.financialOutput || snapshot?.calculationContract?.financialOutput;
    if (!financialOutput) return null;
    const quote = snapshot.quote || {};
    const order = financialOutput.order || {};
    const sellSide = order.sellSide || {};
    const brokerFee = financialOutput.brokerFee || {};
    const stages = financialOutput.stages || {};
    const routePair = financialOutput.routePair || {};
    const shadow = routePair.shadowComparison || {};
    const components = financialOutput.orderLevel?.components || {};
    const id = snapshot.estimateId || quote.estimateId || snapshot.snapshotId || "EST-LOCAL";
    const productionPrice = number(sellSide.finalCustomerPrice || snapshot.totalPrice);
    const ceoPreviewPrice = number(shadow.routeEconomicsV2Price || shadow.ceoPreviewPrice || productionPrice);
    const pickup = stages.pickup || stages.PICKUP || {};
    const interstate = stages.interstate || stages.INTERSTATE || {};
    const delivery = stages.delivery || stages.DELIVERY || {};
    return {
      id,
      snapshotId: snapshot.snapshotId,
      date: String(snapshot.createdAt || snapshot.calculationTimestamp || new Date().toISOString()).slice(0, 10),
      customer: quote.customer?.leadName || quote.customer?.name || "Local Customer",
      broker: quote.broker?.name || quote.owner || "Local Broker",
      source: snapshot.source || "Local Snapshot",
      status: label(snapshot.status || "Generated"),
      route: `${quote.pickup?.state || quote.pickupZone || "Origin"} -> ${quote.delivery?.state || quote.deliveryZone || "Destination"}`,
      direction: `${quote.pickup?.state || quote.pickupZone || "Origin"} -> ${quote.delivery?.state || quote.deliveryZone || "Destination"}`,
      volume: number(order.volume || quote.items?.reduce?.((total, item) => total + number(item.volume || item.effectiveVolume), 0)),
      weight: number(order.weight || quote.items?.reduce?.((total, item) => total + number(item.weight), 0)),
      productionPrice,
      ceoPreviewPrice,
      routeEconomicsV1Price: number(shadow.routeEconomicsV1Price || productionPrice),
      routeEconomicsV2Price: number(shadow.routeEconomicsV2Price || ceoPreviewPrice),
      brokerFee: number(brokerFee.brokerFeeAmount),
      brokerFeeRate: Number.isFinite(Number(brokerFee.brokerFeeRate)) ? Number(brokerFee.brokerFeeRate) : null,
      protectionPlan: number(components.protectionPlan?.amount),
      damageSurcharge: number(components.damageReserve?.amount || components.damageSurcharge?.amount),
      pickupCost: number(pickup.operationalCost),
      interstateCost: number(interstate.operationalCost),
      deliveryCost: number(delivery.operationalCost),
      pickupHandlingHours: number(pickup.handlingLaborHours),
      deliveryHandlingHours: number(delivery.handlingLaborHours),
      utilization: routePair.details?.plannedUtilization ?? null,
      floorStatus: label(order.financialFloorStatus || "Standard"),
      warnings: (financialOutput.validationWarnings || []).map((warning) => ({
        severity: warning.level === "critical" ? "Critical" : warning.level === "warning" ? "Warning" : "Info",
        type: label(warning.code || "Missing Data"),
        impact: warning.message || "Review financial output warning.",
        action: "Open Cost Breakdown for one-order reconciliation.",
      })),
    };
  }

  function loadOrders(dataSourceMode = "Demo dataset") {
    const snapshots = window.CalculatorStorage?.listEstimateSnapshots?.() || [];
    const snapshotOrders = snapshots.map(fromSnapshot).filter(Boolean);
    if (dataSourceMode === "Local snapshots") {
      activeState.dataSource = snapshotOrders.length ? "Local snapshots" : "Local snapshots (no records)";
      return snapshotOrders;
    }
    activeState.dataSource = "Demo dataset";
    return DEMO_ORDERS;
  }

  function refreshDimensionFilters() {
    fillSelect("erRoute", uniqueValues(activeState.orders, "route"), "All Routes");
    fillSelect("erDirection", uniqueValues(activeState.orders, "direction"), "All Directions");
    fillSelect("erBroker", uniqueValues(activeState.orders, "broker"), "All Brokers");
  }

  function reloadOrdersFromSelectedSource() {
    activeState.orders = loadOrders(byId("erDataSourceMode").value);
    refreshDimensionFilters();
  }

  function render() {
    const filters = getFilters();
    const [, , periodLabel] = dateRangeForPeriod(filters.period);
    syncDateRangeControl(filters.period, periodLabel);
    const orders = filteredOrders();
    byId("erDataSource").textContent = activeState.dataSource;
    byId("erModeLabel").textContent = filters.pricingMode;
    byId("erPeriodLabel").textContent = filters.period;
    byId("erRecordCount").textContent = String(orders.length);
    byId("erEmptyState").classList.toggle("hidden", Boolean(orders.length));

    renderKpis(orders, filters.pricingMode);
    renderOverview(orders, filters.pricingMode, filters);
    renderOrders(orders, filters.pricingMode);
    renderRoutes(orders, filters.pricingMode);
    renderBrokers(orders, filters.pricingMode);
    renderComponents(orders, filters.pricingMode);
    renderWarnings(orders);
    if (window.lucide) lucide.createIcons();
  }

  function setTab(tab) {
    activeState.tab = tab;
    document.querySelectorAll("[data-panel]").forEach((panel) => {
      panel.classList.toggle("hidden", panel.dataset.panel !== tab);
    });
    document.querySelectorAll(".er-tab").forEach((button) => {
      const isActive = button.dataset.tab === tab;
      button.className = isActive
        ? "er-tab px-3 py-2 rounded-lg bg-slate-800 text-white"
        : "er-tab px-3 py-2 rounded-lg text-slate-600 hover:bg-slate-100";
    });
  }

  function applyGroupByBehavior(groupByValue) {
    if (groupByValue === "Route" || groupByValue === "Direction") {
      setTab("routes");
    } else if (groupByValue === "Broker") {
      setTab("brokers");
    }
  }

  function attachEvents() {
    ["erPeriod", "erRoute", "erDirection", "erBroker", "erSource", "erStatus", "erPricingMode", "erGroupBy", "erDataSourceMode", "erShowEmptyBrokers"].forEach((id) => {
      byId(id).addEventListener("change", () => {
        if (id === "erDataSourceMode") reloadOrdersFromSelectedSource();
        if (id === "erGroupBy") applyGroupByBehavior(byId(id).value);
        render();
      });
    });
    document.querySelectorAll(".er-tab").forEach((button) => {
      button.addEventListener("click", () => setTab(button.dataset.tab));
    });
    document.addEventListener("click", (event) => {
      const detailsButton = event.target.closest?.("[data-view-details]");
      if (detailsButton) openDetails(detailsButton.dataset.viewDetails);
    });
    byId("erCloseDetails").addEventListener("click", closeDetails);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeDetails();
    });
  }

  function init() {
    reloadOrdersFromSelectedSource();
    attachEvents();
    setTab("overview");
    render();
  }

  window.EconomicsReview = {
    formulas: {
      activePrice,
      brokerFeeRate,
      brokerFeeAmount,
      priceDelta,
      netServiceRevenue,
      operationalCost,
      grossProfit,
      grossMargin,
      markup,
      stageRevenue,
    },
    aggregateOrders,
    loadOrders,
    mockOrders: DEMO_ORDERS,
  };

  document.addEventListener("DOMContentLoaded", init);
})();
