(function () {
  function byId(id) { return document.getElementById(id); }

  function valueForLabel(root, label) {
    if (!root) return "-";
    const match = Array.from(root.querySelectorAll("div")).find((node) => {
      const lines = String(node.innerText || "").split("\n").map((line) => line.trim()).filter(Boolean);
      return lines[0] === label && lines.length > 1;
    });
    if (!match) return "-";
    return String(match.innerText || "").split("\n").map((line) => line.trim()).filter(Boolean)[1] || "-";
  }

  function kpi(label, value, tone = "slate") {
    const tones = { slate: "border-slate-200", green: "border-emerald-300", amber: "border-amber-300", red: "border-red-300", gray: "border-slate-200" };
    return `<div class="rounded-lg border ${tones[tone] || tones.slate} bg-white"><p class="text-xs font-semibold text-slate-500">${label}</p><p class="font-bold text-slate-900">${value || "-"}</p></div>`;
  }

  function toneFor(value) {
    const text = String(value || "").toLowerCase();
    if (/below|invalid|critical|error/.test(text)) return "red";
    if (/healthy|approved|pass|ready|complete/.test(text)) return "green";
    if (/review|provisional|shadow|pending|needs/.test(text)) return "amber";
    return "gray";
  }

  function refreshExecutiveView() {
    const health = byId("bdFinancialHealth");
    const profit = byId("bdProfitabilityRows");
    const route = byId("bdRouteEconomicsRows");
    const finalPrice = byId("bdFinalPriceHero")?.textContent || "$0";
    const floor = byId("bdFloorStatusPill")?.textContent || "Unavailable";
    const routeDelta = valueForLabel(route, "Delta vs Production") !== "-" ? valueForLabel(route, "Delta vs Production") : valueForLabel(route, "Price Delta");
    const cards = [
      ["Final Price", finalPrice],
      ["Operational Cost", valueForLabel(byId("bdOperationalCostRows"), "Total Operational Cost")],
      ["Net Revenue", valueForLabel(profit, "Net Order Revenue after Broker Fee")],
      ["Gross Profit", valueForLabel(profit, "Gross Profit")],
      ["Gross Margin", valueForLabel(profit, "Gross Margin")],
      ["Financial Floor", floor, toneFor(floor)],
      ["Route Economics Delta", routeDelta],
    ];
    byId("bdExecutiveKpis").innerHTML = cards.map((card) => kpi(...card)).join("");

    const actualDetail = byId("bdActualsStatusBanner")?.innerText?.trim() || "Actual data unavailable";
    const actual = /invalid/i.test(actualDetail) ? "Invalid" : /partial/i.test(actualDetail) ? "Partial" : /complete/i.test(actualDetail) && !/not available/i.test(actualDetail) ? "Complete" : "Not Available";
    const marginReview = Array.from(byId("bdComponentMarginRows")?.querySelectorAll("tr") || []).filter((row) => /needs review/i.test(row.innerText)).length;
    const decision = toneFor(floor) === "red" ? "Escalate" : marginReview ? "Review Required" : "Ready for Decision";
    byId("bdDecisionStrip").innerHTML = [
      ["Decision Status", decision, toneFor(decision)],
      ["Items requiring review", String(marginReview), marginReview ? "amber" : "green"],
      ["Actual data status", actual, toneFor(actual)],
    ].map((card) => kpi(...card)).join("");

    const risks = [
      ["Stage allocation", byId("bdStageRevenueStatus")?.textContent || "Unavailable"],
      ["Component margin treatment", marginReview ? `${marginReview} need review` : "No open review items"],
      ["Route Economics", byId("bdRouteActivationMode")?.textContent || "Unavailable"],
      ["Financial floor", floor],
      ["Actual data", actual],
    ];
    const riskRoot = byId("bdRiskSummary");
    if (riskRoot) riskRoot.innerHTML = `<div class="flex items-center justify-between"><h3 class="text-sm font-bold text-slate-900">Risks / Exceptions</h3><span class="text-xs text-slate-500">CEO review queue</span></div><div class="mt-3 grid gap-2 md:grid-cols-2 xl:grid-cols-5">${risks.map(([label, value]) => kpi(label, value, toneFor(value))).join("")}</div>`;
  }

  function moveSection(panelId, containedId) {
    const target = byId(containedId);
    const section = target?.closest("section");
    const panel = byId(panelId);
    if (section && panel && section !== panel && !panel.contains(section)) panel.appendChild(section);
  }

  function activateTab(name) {
    document.querySelectorAll("[data-cb4-tab]").forEach((button) => {
      const active = button.dataset.cb4Tab === name;
      button.setAttribute("aria-selected", String(active));
      button.tabIndex = active ? 0 : -1;
    });
    const panels = { overview: "cb4Overview", cost: "cb4Cost", route: "cb4Route", actual: "cb4Actual", audit: "cb4Audit", trace: "cb4Trace" };
    Object.entries(panels).forEach(([key, id]) => { byId(id).hidden = key !== name; });
  }

  function applyMarginFilter(showAll) {
    Array.from(byId("bdComponentMarginRows")?.querySelectorAll("tr") || []).forEach((row) => { row.hidden = !showAll && !/needs review/i.test(row.innerText); });
    byId("bdShowAllMargin").textContent = showAll ? "Show Needs Review only" : "Show all";
    byId("bdShowAllMargin").dataset.showAll = String(showAll);
  }

  function initialize() {
    const overview = byId("cb4Overview");
    const risk = document.createElement("section");
    risk.id = "bdRiskSummary";
    risk.className = "cb4-surface";
    overview.appendChild(risk);

    moveSection("cb4Overview", "bdFinancialHealth");
    moveSection("cb4Overview", "bdFinalPriceHero");
    moveSection("cb4Cost", "bdOperationalCostRows");
    moveSection("cb4Cost", "bdStageFinancialRows");
    moveSection("cb4Cost", "bdComponentMarginRows");
    moveSection("cb4Route", "bdCeoPreviewSection");
    const routeDetails = byId("bdRouteEconomicsSection");
    if (routeDetails) byId("cb4Route").appendChild(routeDetails);
    moveSection("cb4Actual", "bdActualsStatusBanner");
    moveSection("cb4Audit", "bdPayload");
    const notes = byId("bdCostBreakdownNotes");
    if (notes) byId("cb4Audit").appendChild(notes);

    byId("bdTraceExpandAll")?.addEventListener("click", () => window.FormulaTraceView?.setExpanded?.(true));
    byId("bdTraceCollapseAll")?.addEventListener("click", () => window.FormulaTraceView?.setExpanded?.(false));

    const tabButtons = Array.from(document.querySelectorAll("[data-cb4-tab]"));
    tabButtons.forEach((button) => {
      button.addEventListener("click", () => activateTab(button.dataset.cb4Tab));
      button.addEventListener("keydown", (event) => {
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
        event.preventDefault();
        const current = tabButtons.indexOf(button);
        const next = event.key === "Home" ? 0 : event.key === "End" ? tabButtons.length - 1 : event.key === "ArrowRight" ? (current + 1) % tabButtons.length : (current - 1 + tabButtons.length) % tabButtons.length;
        activateTab(tabButtons[next].dataset.cb4Tab);
        tabButtons[next].focus();
      });
    });
    byId("bdShowAllMargin")?.addEventListener("click", () => applyMarginFilter(byId("bdShowAllMargin").dataset.showAll !== "true"));
    applyMarginFilter(false);
    activateTab("overview");

    const observer = new MutationObserver(() => { applyMarginFilter(byId("bdShowAllMargin")?.dataset.showAll === "true"); refreshExecutiveView(); });
    ["bdFinalPriceHero", "bdComponentMarginRows", "bdActualsStatusBanner", "bdRouteEconomicsRows"].forEach((id) => { const node = byId(id); if (node) observer.observe(node, { childList: true, subtree: true, characterData: true }); });
    setTimeout(refreshExecutiveView, 0);

    const summary = byId("bdExecutiveSummary");
    const syncStickyOffset = () => document.documentElement.style.setProperty("--cb4-summary-height", `${summary?.offsetHeight || 0}px`);
    if (typeof ResizeObserver !== "undefined" && summary) new ResizeObserver(syncStickyOffset).observe(summary);
    syncStickyOffset();

    let printTab = "overview";
    window.addEventListener("beforeprint", () => { printTab = document.querySelector('[data-cb4-tab][aria-selected="true"]')?.dataset.cb4Tab || "overview"; document.querySelectorAll(".cb4-panel").forEach((panel) => { panel.hidden = false; }); document.querySelectorAll("details").forEach((details) => { details.open = true; }); });
    window.addEventListener("afterprint", () => activateTab(printTab));
  }

  document.addEventListener("DOMContentLoaded", initialize);
})();
