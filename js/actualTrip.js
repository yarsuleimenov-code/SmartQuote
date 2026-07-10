(function () {
  const trip = {
    id: "TRIP-CA-TX-NJ-0426",
    direction: "West to East",
    status: "AT_INTERMEDIATE_WAREHOUSE",
    originWarehouse: "CA Warehouse - Los Angeles, CA",
    finalWarehouse: "NJ Warehouse - Edison, NJ",
    plannedLoadingDate: "Jul 10, 2026 08:00",
    actualLoadingDate: "Jul 10, 2026 09:20",
    vehicle: "Volvo VNL 53 ft - Unit 217",
    driver: "M. Alvarez",
    ordersCount: 8,
    totalPieces: 91,
    totalWeight: "12,840 lb",
    totalVolume: "1,286 cu ft",
    scheduleCycle: "Weekly / 7 days",
    scheduleWeek: "Jul 6-12, 2026",
    plannedDispatch: "Jul 10, 2026 10:00",
    scheduleSource: "Interstate Movement Schedule",
  };

  const manifestSource = {
    source: "Warehouse Control",
    id: "WC-MAN-2026-0710-CA-TX-NJ",
    version: "v0.4",
    lastSync: "Jul 12, 2026 21:15",
    status: "PARTIAL_REVIEW",
    dataMode: "Read-only prototype",
  };

  const summaryCards = [
    { label: "Orders in Trip", value: "8", status: "MANIFESTED", tone: "blue" },
    { label: "Active Legs", value: "2", status: "PARTIAL", tone: "amber" },
    { label: "Intermediate Stops", value: "1", status: "TEXAS", tone: "slate" },
    { label: "Orders Requiring Review", value: "3", status: "WARNING", tone: "red" },
    { label: "Allocation Status", value: "Draft", status: "NOT_STARTED", tone: "purple" },
    { label: "Actual Data Status", value: "Partial", status: "DRAFT", tone: "teal" },
  ];

  const timeline = [
    {
      kind: "Origin",
      title: "CA Warehouse",
      location: "Los Angeles, CA",
      planned: "Jul 10, 2026 08:00",
      actual: "Jul 10, 2026 09:20",
      status: "COMPLETED",
      orders: 8,
      vehicle: "Unit 217",
    },
    {
      kind: "Leg",
      title: "Leg 1",
      location: "CA Warehouse -> Texas Warehouse",
      planned: "Jul 10-12, 2026",
      actual: "In progress",
      status: "IN_TRANSIT",
      orders: 8,
      vehicle: "Unit 217",
    },
    {
      kind: "Intermediate Warehouse",
      title: "Texas Warehouse",
      location: "Dallas, TX",
      planned: "Jul 12, 2026 18:00",
      actual: "Jul 12, 2026 20:10",
      status: "AT_INTERMEDIATE_WAREHOUSE",
      orders: 8,
      vehicle: "Unload / reload / transfer",
    },
    {
      kind: "Leg",
      title: "Leg 2",
      location: "Texas Warehouse -> NJ Warehouse",
      planned: "Jul 13-15, 2026",
      actual: "Not started",
      status: "PLANNED",
      orders: 5,
      vehicle: "Unit 331 planned",
    },
    {
      kind: "Final Destination",
      title: "NJ Warehouse",
      location: "Edison, NJ",
      planned: "Jul 15, 2026 14:00",
      actual: "Pending",
      status: "PLANNED",
      orders: 5,
      vehicle: "Receiving",
    },
  ];

  const orders = [
    {
      id: "ORD-1048",
      estimateId: "EST-8821",
      title: "Studio apartment shipment",
      origin: "Pasadena, CA",
      destination: "Newark, NJ",
      volume: "146 cu ft",
      weight: "1,420 lb",
      piecesLoaded: 12,
      piecesTotal: 12,
      loadingStatus: "Continues to final destination",
      unloadPoint: "NJ Warehouse",
      finalLeg: "Leg 2",
      allocationStatus: "NOT_ALLOCATED",
      actualWorkflowStatus: "DRAFT",
      financialReviewStatus: "PARTIAL",
      filterTags: ["all", "current", "continuing"],
    },
    {
      id: "ORD-1050",
      estimateId: "EST-8834",
      title: "Office equipment",
      origin: "Burbank, CA",
      destination: "Dallas, TX",
      volume: "98 cu ft",
      weight: "1,060 lb",
      piecesLoaded: 9,
      piecesTotal: 9,
      loadingStatus: "Unloaded at Texas",
      unloadPoint: "Texas Warehouse",
      finalLeg: "Leg 1",
      allocationStatus: "EXCLUDED_FROM_LEG_2",
      actualWorkflowStatus: "READY_FOR_REVIEW",
      financialReviewStatus: "COMPLETE",
      filterTags: ["all", "unloaded"],
    },
    {
      id: "ORD-1053",
      estimateId: "-",
      title: "Retail display crates",
      origin: "Anaheim, CA",
      destination: "Jersey City, NJ",
      volume: "204 cu ft",
      weight: "2,380 lb",
      piecesLoaded: 15,
      piecesTotal: 18,
      loadingStatus: "Manifest discrepancy",
      unloadPoint: "NJ Warehouse",
      finalLeg: "Leg 2",
      allocationStatus: "REQUIRES_REVIEW",
      actualWorkflowStatus: "DRAFT",
      financialReviewStatus: "INVALID",
      filterTags: ["all", "current", "continuing", "discrepancy"],
    },
    {
      id: "ORD-1057",
      estimateId: "EST-8840",
      title: "Household goods",
      origin: "Long Beach, CA",
      destination: "Austin, TX",
      volume: "178 cu ft",
      weight: "1,780 lb",
      piecesLoaded: 14,
      piecesTotal: 14,
      loadingStatus: "Unloaded at Texas",
      unloadPoint: "Texas Warehouse",
      finalLeg: "Leg 1",
      allocationStatus: "PARTIALLY_ALLOCATED",
      actualWorkflowStatus: "DRAFT",
      financialReviewStatus: "PARTIAL",
      filterTags: ["all", "unloaded"],
    },
    {
      id: "ORD-1061",
      estimateId: "EST-8845",
      title: "Medical devices",
      origin: "Irvine, CA",
      destination: "Princeton, NJ",
      volume: "132 cu ft",
      weight: "960 lb",
      piecesLoaded: 8,
      piecesTotal: 8,
      loadingStatus: "Transferred",
      unloadPoint: "Transfer in Texas",
      finalLeg: "Leg 2 / Trip TRIP-TX-NJ-019",
      allocationStatus: "REQUIRES_REVIEW",
      actualWorkflowStatus: "DRAFT",
      financialReviewStatus: "PARTIAL",
      filterTags: ["all", "current", "continuing", "discrepancy"],
    },
    {
      id: "ORD-1065",
      estimateId: "EST-8852",
      title: "Commercial furniture",
      origin: "Santa Monica, CA",
      destination: "Edison, NJ",
      volume: "252 cu ft",
      weight: "2,940 lb",
      piecesLoaded: 18,
      piecesTotal: 18,
      loadingStatus: "Continues to final destination",
      unloadPoint: "NJ Warehouse",
      finalLeg: "Leg 2",
      allocationStatus: "NOT_ALLOCATED",
      actualWorkflowStatus: "NOT_STARTED",
      financialReviewStatus: "NOT_AVAILABLE",
      filterTags: ["all", "current", "continuing"],
    },
    {
      id: "ORD-1068",
      estimateId: "-",
      title: "Artwork and frames",
      origin: "Santa Ana, CA",
      destination: "Hoboken, NJ",
      volume: "88 cu ft",
      weight: "420 lb",
      piecesLoaded: 6,
      piecesTotal: 6,
      loadingStatus: "Included in current leg",
      unloadPoint: "NJ Warehouse",
      finalLeg: "Leg 2",
      allocationStatus: "REQUIRES_REVIEW",
      actualWorkflowStatus: "DRAFT",
      financialReviewStatus: "PARTIAL",
      filterTags: ["all", "current", "continuing", "discrepancy"],
    },
    {
      id: "ORD-1072",
      estimateId: "EST-8860",
      title: "Warehouse replenishment",
      origin: "Ontario, CA",
      destination: "Dallas, TX",
      volume: "188 cu ft",
      weight: "1,880 lb",
      piecesLoaded: 9,
      piecesTotal: 9,
      loadingStatus: "Unloaded at Texas",
      unloadPoint: "Texas Warehouse",
      finalLeg: "Leg 1",
      allocationStatus: "ALLOCATED",
      actualWorkflowStatus: "COMPLETE",
      financialReviewStatus: "COMPLETE",
      filterTags: ["all", "unloaded"],
    },
  ];

  const legs = [
    {
      id: "LEG-1",
      sequence: 1,
      origin: "CA Warehouse - Los Angeles, CA",
      destination: "Texas Warehouse - Dallas, TX",
      plannedDeparture: "Jul 10, 2026 10:00",
      actualDeparture: "Jul 10, 2026 11:05",
      plannedArrival: "Jul 12, 2026 18:00",
      actualArrival: "Jul 12, 2026 20:10",
      vehicle: "Volvo VNL 53 ft - Unit 217",
      driver: "M. Alvarez",
      eligibleOrders: 8,
      status: "COMPLETED",
      costs: ["Actual Distance", "Fuel Used", "Fuel Cost", "Driver Cost", "Vehicle Cost", "Tolls", "Parking", "Handling Labor", "Management / Dispatch Cost", "Other Cost"],
    },
    {
      id: "LEG-2",
      sequence: 2,
      origin: "Texas Warehouse - Dallas, TX",
      destination: "NJ Warehouse - Edison, NJ",
      plannedDeparture: "Jul 13, 2026 07:00",
      actualDeparture: "",
      plannedArrival: "Jul 15, 2026 14:00",
      actualArrival: "",
      vehicle: "Freightliner 53 ft - Unit 331",
      driver: "T. Bennett",
      eligibleOrders: 5,
      status: "PLANNED",
      costs: ["Actual Distance", "Fuel Used", "Fuel Cost", "Driver Cost", "Vehicle Cost", "Tolls", "Parking", "Handling Labor", "Management / Dispatch Cost", "Other Cost"],
    },
  ];

  const texasEvent = {
    arrivalDeparture: [
      ["Warehouse arrival", "Jul 12, 2026 20:10"],
      ["Warehouse departure", "Jul 13, 2026 07:00 planned"],
    ],
    movement: [
      ["Orders unloaded", "ORD-1050, ORD-1057, ORD-1072"],
      ["Orders remaining in truck", "ORD-1048, ORD-1053, ORD-1065, ORD-1068"],
      ["Orders loaded additionally", "None in current mock"],
      ["Orders transferred", "ORD-1061"],
      ["Next Trip ID", "TRIP-TX-NJ-019 placeholder"],
    ],
    handlingCosts: ["Unloading Labor", "Reloading Labor", "Warehouse Handling", "Temporary Storage", "Equipment", "Truck Transfer", "Other Cost"],
  };

  const revenueRows = [
    ["ORD-1048", 1850, 1850, 0, 0, 0, 185, 1665, "COLLECTED"],
    ["ORD-1050", 1260, 1260, 0, 50, 0, 121, 1089, "COLLECTED"],
    ["ORD-1053", 2420, null, 0, 0, 0, 242, null, "MISSING_COLLECTION"],
    ["ORD-1057", 1660, 1200, 0, 0, 0, 166, 1034, "PARTIAL"],
    ["ORD-1061", 1980, 1980, 0, 0, 0, 198, 1782, "COLLECTED"],
    ["ORD-1065", 3180, 3180, 0, 100, 0, 308, 2772, "COLLECTED"],
    ["ORD-1068", 1420, null, 0, 0, 0, 142, null, "MISSING_COLLECTION"],
    ["ORD-1072", 1580, 1580, 0, 0, 0, 158, 1422, "COLLECTED"],
  ];

  const allocationSummary = [
    ["Total Trip Cost", "$9,840"],
    ["Allocated to Orders", "$5,340"],
    ["Unallocated Balance", "$4,500"],
    ["Allocation Method", "Effective Volume + Direct Attribution"],
  ];

  const allocationRows = [
    ["ORD-1048", "Leg 1, Leg 2", "$1,180", "PARTIALLY_ALLOCATED"],
    ["ORD-1050", "Leg 1 only", "$640", "ALLOCATED"],
    ["ORD-1053", "Leg 1, Leg 2", "$0", "REQUIRES_REVIEW"],
    ["ORD-1057", "Leg 1 only", "$820", "ALLOCATED"],
    ["ORD-1061", "Leg 1 + transfer", "$0", "REQUIRES_REVIEW"],
    ["ORD-1065", "Leg 1, Leg 2", "$1,960", "NOT_ALLOCATED"],
    ["ORD-1068", "Leg 1, Leg 2", "$0", "REQUIRES_REVIEW"],
    ["ORD-1072", "Leg 1 only", "$740", "ALLOCATED"],
  ];

  const reconciliation = [
    {
      title: "Trip Reconciliation",
      rows: [["Sum of Leg Costs", "$8,240"], ["Warehouse Event Costs", "$1,100"], ["Trip-Level Costs", "$500"], ["Total Trip Cost", "$9,840"]],
    },
    {
      title: "Allocation Reconciliation",
      rows: [["Sum of Order Allocations", "$5,340"], ["Unallocated Balance", "$4,500"], ["Total Trip Cost", "$9,840"]],
    },
    {
      title: "Order Reconciliation",
      rows: [["Allocated Stage Costs", "$5,340"], ["Direct Order-Level Costs", "$680"], ["Actual Order Cost", "$6,020"]],
    },
  ];

  const issues = [
    ["WARNING", "1 order has manifest discrepancy", "ORD-1053 has pieces loaded lower than pieces total."],
    ["INFO", "0 Texas-unloaded orders are assigned to Leg 2", "No Texas-unloaded order is currently receiving later-leg eligibility in the mock manifest."],
    ["WARNING", "Trip cost is not fully allocated", "$4,500 remains unallocated in preview."],
    ["INFO", "2 orders have no Estimate ID mapping", "Mapping is required before actual financial review completion."],
    ["WARNING", "3 orders have missing or partial collected revenue", "2 missing collection rows and 1 partial collection row require review."],
    ["WARNING", "3 orders require allocation review", "Allocation status REQUIRES_REVIEW appears on 3 order rows."],
  ];

  const filterLabels = [
    ["all", "All Orders"],
    ["current", "Current Leg"],
    ["unloaded", "Unloaded at Texas"],
    ["continuing", "Continuing Orders"],
    ["discrepancy", "Discrepancies"],
  ];

  let activeFilter = "all";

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

  function money(value) {
    if (value === null || value === undefined || value === "—") return "—";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(Number(value) || 0);
  }

  function statusTone(value) {
    const raw = String(value || "").toUpperCase();
    if (raw.includes("CRITICAL") || raw.includes("INVALID") || raw.includes("DISCREPANCY") || raw.includes("REQUIRES_REVIEW") || raw.includes("MISSING")) {
      return "bg-red-50 text-red-700 border-red-200";
    }
    if (raw.includes("WARNING") || raw.includes("PARTIAL") || raw.includes("DRAFT") || raw.includes("IN_TRANSIT") || raw.includes("AT_INTERMEDIATE")) {
      return "bg-amber-50 text-amber-800 border-amber-200";
    }
    if (raw.includes("PLANNED") || raw.includes("NOT_STARTED") || raw.includes("NOT_ALLOCATED") || raw.includes("EXCLUDED")) {
      return "bg-slate-100 text-slate-700 border-slate-200";
    }
    if (raw.includes("COMPLETE") || raw.includes("COMPLETED") || raw.includes("ALLOCATED") || raw.includes("COLLECTED") || raw.includes("READY")) {
      return "bg-green-50 text-green-700 border-green-200";
    }
    return "bg-blue-50 text-blue-700 border-blue-200";
  }

  function toneClass(tone) {
    const tones = {
      blue: "text-blue-700 bg-blue-50 border-blue-200",
      amber: "text-amber-800 bg-amber-50 border-amber-200",
      red: "text-red-700 bg-red-50 border-red-200",
      purple: "text-purple-700 bg-purple-50 border-purple-200",
      teal: "text-teal-700 bg-teal-50 border-teal-200",
      slate: "text-slate-700 bg-slate-50 border-slate-200",
    };
    return tones[tone] || tones.slate;
  }

  function badge(value) {
    return `<span class="inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${statusTone(value)}">${escapeHtml(value)}</span>`;
  }

  function renderMetadata() {
    const rows = [
      ["Origin Warehouse", trip.originWarehouse],
      ["Final Warehouse", trip.finalWarehouse],
      ["Planned Loading Date", trip.plannedLoadingDate],
      ["Actual Loading Date", trip.actualLoadingDate],
      ["Vehicle", trip.vehicle],
      ["Driver", trip.driver],
      ["Orders Count", trip.ordersCount],
      ["Total Pieces", trip.totalPieces],
      ["Total Weight", trip.totalWeight],
      ["Total Volume", trip.totalVolume],
      ["Schedule Cycle", trip.scheduleCycle],
      ["Schedule Week", trip.scheduleWeek],
      ["Planned Dispatch", trip.plannedDispatch],
      ["Schedule Source", trip.scheduleSource],
    ];

    byId("tripIdBadge").textContent = trip.id;
    byId("tripDirectionBadge").textContent = trip.direction;
    byId("tripStatusBadge").textContent = trip.status;
    byId("tripMetadata").innerHTML = rows.map(([label, value]) => `
      <p>${escapeHtml(label)}: <b class="text-slate-700">${escapeHtml(value)}</b></p>
    `).join("");
  }

  function renderManifestSource() {
    const rows = [
      ["Manifest Source", manifestSource.source],
      ["Manifest ID", manifestSource.id],
      ["Manifest Version", manifestSource.version],
      ["Last Sync", manifestSource.lastSync],
      ["Source Status", manifestSource.status],
      ["Data Mode", manifestSource.dataMode],
    ];

    byId("manifestSource").innerHTML = rows.map(([label, value]) => `
      <p class="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-500">${escapeHtml(label)}<br><b class="text-slate-700">${escapeHtml(value)}</b></p>
    `).join("");
  }

  function renderSectionNav() {
    const sections = [
      ["#overview", "Overview"],
      ["#route", "Route Timeline"],
      ["#orders", "Orders"],
      ["#legs", "Trip Legs"],
      ["#texas", "Texas Event"],
      ["#revenue", "Revenue"],
      ["#allocation", "Allocation"],
      ["#reconciliation", "Reconciliation"],
      ["#issues", "Issues"],
    ];
    byId("sectionNav").innerHTML = sections.map(([href, label]) => `
      <a href="${href}" class="rounded-lg border border-slate-200 px-3 py-2 text-slate-600 hover:bg-slate-50">${label}</a>
    `).join("");
  }

  function renderSummaryCards() {
    byId("summaryCards").innerHTML = summaryCards.map((card) => `
      <article class="bg-white rounded-lg border border-slate-200 p-4">
        <p class="text-xs text-slate-400">${escapeHtml(card.label)}</p>
        <p class="mt-1 text-2xl font-bold text-slate-800">${escapeHtml(card.value)}</p>
        <span class="mt-3 inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${toneClass(card.tone)}">${escapeHtml(card.status)}</span>
      </article>
    `).join("");
  }

  function renderTimeline() {
    byId("routeTimeline").innerHTML = `
      <div class="grid gap-3 xl:grid-cols-5">
        ${timeline.map((node, index) => `
          <article class="relative rounded-lg border ${node.kind === "Intermediate Warehouse" ? "border-amber-300 bg-amber-50" : "border-slate-200 bg-white"} p-4">
            ${index < timeline.length - 1 ? `<div class="hidden xl:block absolute top-8 -right-4 h-0.5 w-5 bg-slate-300"></div>` : ""}
            <p class="text-xs font-semibold uppercase text-slate-400">${escapeHtml(node.kind)}</p>
            <h4 class="mt-1 font-bold text-slate-800">${escapeHtml(node.title)}</h4>
            <p class="mt-1 text-sm text-slate-600">${escapeHtml(node.location)}</p>
            <div class="mt-3 space-y-1 text-xs text-slate-500">
              <p>Planned: <b class="text-slate-700">${escapeHtml(node.planned)}</b></p>
              <p>Actual: <b class="text-slate-700">${escapeHtml(node.actual)}</b></p>
              <p>Orders: <b class="text-slate-700">${escapeHtml(node.orders)}</b></p>
              <p>Vehicle: <b class="text-slate-700">${escapeHtml(node.vehicle)}</b></p>
            </div>
            <div class="mt-3">${badge(node.status)}</div>
          </article>
        `).join("")}
      </div>
    `;
  }

  function renderFilters() {
    byId("orderFilters").innerHTML = filterLabels.map(([value, label]) => `
      <button type="button" data-order-filter="${value}" class="rounded-full border px-3 py-1.5 text-xs font-semibold ${value === activeFilter ? "border-slate-800 bg-slate-800 text-white" : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}">
        ${escapeHtml(label)}
      </button>
    `).join("");

    byId("orderFilters").querySelectorAll("[data-order-filter]").forEach((button) => {
      button.addEventListener("click", () => {
        activeFilter = button.dataset.orderFilter;
        renderOrders();
        renderFilters();
      });
    });
  }

  function renderOrders() {
    const visibleOrders = orders.filter((order) => order.filterTags.includes(activeFilter));
    byId("ordersTableBody").innerHTML = visibleOrders.map((order) => `
      <tr>
        <td class="px-4 py-3 font-semibold text-slate-800">${escapeHtml(order.id)}</td>
        <td class="px-4 py-3">${escapeHtml(order.estimateId)}</td>
        <td class="px-4 py-3">${escapeHtml(order.title)}</td>
        <td class="px-4 py-3">${escapeHtml(order.origin)}</td>
        <td class="px-4 py-3">${escapeHtml(order.destination)}</td>
        <td class="px-4 py-3 text-right">${escapeHtml(order.volume)}</td>
        <td class="px-4 py-3 text-right">${escapeHtml(order.weight)}</td>
        <td class="px-4 py-3 text-right">${escapeHtml(order.piecesLoaded)}</td>
        <td class="px-4 py-3 text-right">${escapeHtml(order.piecesTotal)}</td>
        <td class="px-4 py-3">${badge(order.loadingStatus)}</td>
        <td class="px-4 py-3">${escapeHtml(order.unloadPoint)}</td>
        <td class="px-4 py-3">${escapeHtml(order.finalLeg)}</td>
        <td class="px-4 py-3">${badge(order.allocationStatus)}</td>
        <td class="px-4 py-3">${badge(order.actualWorkflowStatus)}</td>
        <td class="px-4 py-3">${badge(order.financialReviewStatus)}</td>
        <td class="px-4 py-3">
          <div class="flex justify-end gap-2">
            <button type="button" data-placeholder-action class="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-600 hover:bg-slate-50">View</button>
            <a href="breakdown.html" class="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-600 hover:bg-slate-50">Open Cost Breakdown</a>
            <button type="button" data-placeholder-action class="rounded-lg border border-red-200 px-3 py-2 text-xs text-red-600 hover:bg-red-50">Mark Discrepancy</button>
          </div>
        </td>
      </tr>
    `).join("");
    bindPlaceholderActions();
  }

  function field(label) {
    return `
      <label class="block">
        <span class="text-xs text-slate-400">${escapeHtml(label)}</span>
        <input class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" placeholder="Mock input" />
      </label>
    `;
  }

  function renderLegs() {
    byId("tripLegs").innerHTML = legs.map((leg, index) => `
      <details class="rounded-lg border border-slate-200 p-4" ${index === 0 ? "open" : ""}>
        <summary class="cursor-pointer">
          <div class="inline-flex w-full flex-col gap-3 align-middle lg:flex-row lg:items-start lg:justify-between">
            <div>
              <h4 class="font-bold text-slate-800">${escapeHtml(leg.id)} - ${escapeHtml(leg.origin)} to ${escapeHtml(leg.destination)}</h4>
              <p class="mt-1 text-xs text-slate-500">Sequence ${escapeHtml(leg.sequence)} / Eligible orders: ${escapeHtml(leg.eligibleOrders)}</p>
            </div>
            <div>${badge(leg.status)}</div>
          </div>
        </summary>
        <div class="mt-4 grid gap-4 lg:grid-cols-4 text-sm">
          ${[
            ["Planned Departure", leg.plannedDeparture],
            ["Actual Departure", leg.actualDeparture || "Pending"],
            ["Planned Arrival", leg.plannedArrival],
            ["Actual Arrival", leg.actualArrival || "Pending"],
            ["Vehicle", leg.vehicle],
            ["Driver", leg.driver],
            ["Eligible Orders", leg.eligibleOrders],
            ["Leg Status", leg.status],
          ].map(([label, value]) => `
            <p class="rounded-lg bg-slate-50 px-3 py-2 text-slate-500">${escapeHtml(label)}<br><b class="text-slate-700">${escapeHtml(value)}</b></p>
          `).join("")}
        </div>
        <div class="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Wireframe only - no actual calculation or persistence is implemented.
        </div>
        <div class="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          ${leg.costs.map(field).join("")}
        </div>
      </details>
    `).join("");
  }

  function renderTexasEvent() {
    byId("texasEvent").innerHTML = `
      <article class="rounded-lg border border-slate-200 p-4">
        <h4 class="font-bold text-slate-800">Arrival / Departure</h4>
        <div class="mt-3 divide-y divide-slate-100 text-sm">
          ${texasEvent.arrivalDeparture.map(([label, value]) => row(label, value)).join("")}
        </div>
      </article>
      <article class="rounded-lg border border-slate-200 p-4">
        <h4 class="font-bold text-slate-800">Order Movement</h4>
        <div class="mt-3 divide-y divide-slate-100 text-sm">
          ${texasEvent.movement.map(([label, value]) => row(label, value)).join("")}
        </div>
      </article>
      <article class="rounded-lg border border-slate-200 p-4">
        <h4 class="font-bold text-slate-800">Handling Costs</h4>
        <div class="mt-4 grid gap-4 md:grid-cols-2">
          ${texasEvent.handlingCosts.map(field).join("")}
        </div>
      </article>
      <article class="rounded-lg border border-slate-200 p-4">
        <h4 class="font-bold text-slate-800">Event Notes</h4>
        <textarea class="mt-4 h-40 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="Mock notes area"></textarea>
      </article>
    `;
  }

  function row(label, value) {
    return `
      <div class="flex items-start justify-between gap-4 py-2">
        <span class="text-slate-500">${escapeHtml(label)}</span>
        <b class="text-right text-slate-700">${escapeHtml(value)}</b>
      </div>
    `;
  }

  function renderRevenue() {
    byId("revenueTableBody").innerHTML = revenueRows.map((item) => `
      <tr>
        <td class="px-4 py-3 font-semibold text-slate-800">${escapeHtml(item[0])}</td>
        <td class="px-4 py-3 text-right">${money(item[1])}</td>
        <td class="px-4 py-3 text-right">${money(item[2])}</td>
        <td class="px-4 py-3 text-right">${money(item[3])}</td>
        <td class="px-4 py-3 text-right">${money(item[4])}</td>
        <td class="px-4 py-3 text-right">${money(item[5])}</td>
        <td class="px-4 py-3 text-right">${money(item[6])}</td>
        <td class="px-4 py-3 text-right font-semibold text-slate-800">${money(item[7])}</td>
        <td class="px-4 py-3">${badge(item[8])}</td>
      </tr>
    `).join("");
  }

  function renderAllocation() {
    byId("allocationSummary").innerHTML = allocationSummary.map(([label, value]) => `
      <article class="rounded-lg border border-slate-200 bg-slate-50 p-4">
        <p class="text-xs text-slate-400">${escapeHtml(label)}</p>
        <p class="mt-1 text-xl font-bold text-slate-800">${escapeHtml(value)}</p>
      </article>
    `).join("");

    byId("allocationTableBody").innerHTML = allocationRows.map(([orderId, eligibleLegs, cost, status]) => `
      <tr>
        <td class="px-4 py-3 font-semibold text-slate-800">${escapeHtml(orderId)}</td>
        <td class="px-4 py-3">${escapeHtml(eligibleLegs)}</td>
        <td class="px-4 py-3 text-right font-semibold text-slate-800">${escapeHtml(cost)}</td>
        <td class="px-4 py-3">${badge(status)}</td>
      </tr>
    `).join("");
  }

  function renderReconciliation() {
    byId("reconciliationBlocks").innerHTML = reconciliation.map((block) => `
      <article class="rounded-lg border border-slate-200 p-4">
        <h4 class="font-bold text-slate-800">${escapeHtml(block.title)}</h4>
        <div class="mt-3 divide-y divide-slate-100 text-sm">
          ${block.rows.map(([label, value]) => row(label, value)).join("")}
        </div>
      </article>
    `).join("");
  }

  function renderIssues() {
    byId("issuesPanel").innerHTML = issues.map(([severity, title, detail]) => `
      <article class="rounded-lg border border-slate-200 p-4">
        <div class="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h4 class="font-semibold text-slate-800">${escapeHtml(title)}</h4>
            <p class="mt-1 text-sm text-slate-500">${escapeHtml(detail)}</p>
          </div>
          ${badge(severity)}
        </div>
      </article>
    `).join("");
  }

  function bindPlaceholderActions() {
    document.querySelectorAll("[data-placeholder-action]").forEach((button) => {
      if (button.dataset.boundPlaceholder) return;
      button.dataset.boundPlaceholder = "true";
      button.addEventListener("click", () => {
        window.alert("Wireframe only - this action is a placeholder.");
      });
    });
  }

  function render() {
    renderMetadata();
    renderSectionNav();
    renderSummaryCards();
    renderTimeline();
    renderFilters();
    renderManifestSource();
    renderOrders();
    renderLegs();
    renderTexasEvent();
    renderRevenue();
    renderAllocation();
    renderReconciliation();
    renderIssues();
    bindPlaceholderActions();
    if (window.lucide) lucide.createIcons();
  }

  document.addEventListener("DOMContentLoaded", render);
})();
