(function () {
  const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  const date = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

  function number(value) {
    return Number.isFinite(Number(value)) ? Number(value) : 0;
  }

  function estimatedBonus(order) {
    return number(order.bonusBasis) * number(order.rate);
  }

  function summarizePeriod(period) {
    const orders = Array.isArray(period?.orders) ? period.orders : [];
    const eligible = orders.filter((order) => order.status !== "Excluded");
    const confirmed = orders.filter((order) => order.status === "Confirmed");
    const pending = orders.filter((order) => order.status === "Pending Review");
    const eligibleRevenue = eligible.reduce((sum, order) => sum + number(order.bonusBasis), 0);
    const confirmedBonus = confirmed.reduce((sum, order) => sum + estimatedBonus(order), 0);
    const pendingBonus = pending.reduce((sum, order) => sum + estimatedBonus(order), 0);
    const target = number(period?.targetRevenue);
    return {
      closedOrders: orders.length,
      eligibleOrders: eligible.length,
      eligibleRevenue,
      confirmedBonus,
      pendingBonus,
      projectedMonthEndBonus: period?.projectedMonthEndBonus == null ? null : number(period.projectedMonthEndBonus),
      completionPercent: target > 0 ? Math.min(100, eligibleRevenue / target * 100) : null,
      remainingToNextTier: target > 0 ? Math.max(0, target - eligibleRevenue) : null,
    };
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
  }

  function statusClass(status) {
    return status === "Confirmed" ? "bonus-status--confirmed" : status === "Pending Review" ? "bonus-status--pending" : "bonus-status--excluded";
  }

  function metric(label, value, note) {
    return `<article class="bonus-metric"><p>${escapeHtml(label)}</p><strong>${escapeHtml(value)}</strong>${note ? `<span>${escapeHtml(note)}</span>` : ""}</article>`;
  }

  function renderOrders(period) {
    const body = document.getElementById("bonusOrderRows");
    const empty = document.getElementById("bonusEmptyState");
    if (!period.orders.length) {
      body.innerHTML = "";
      empty.classList.remove("hidden");
      empty.innerHTML = period.unavailable
        ? `<strong>Bonus estimate unavailable</strong><span>This demo period has no calculation inputs. No payout value is inferred.</span>`
        : `<strong>No closed orders in this period</strong><span>Select another demo month to review order contributions.</span>`;
      return;
    }
    empty.classList.add("hidden");
    body.innerHTML = period.orders.map((order) => `
      <tr>
        <td class="font-semibold text-slate-800">${escapeHtml(order.id)}</td>
        <td>${date.format(new Date(`${order.closedDate}T00:00:00Z`))}</td>
        <td>${escapeHtml(order.customer)}</td>
        <td>${escapeHtml(order.route)}</td>
        <td class="text-right">${currency.format(order.finalPrice)}</td>
        <td class="text-right">${currency.format(order.bonusBasis)}</td>
        <td class="text-right">${number(order.rate) ? `${(number(order.rate) * 100).toFixed(1)}%` : "—"}</td>
        <td class="text-right font-semibold text-slate-800">${currency.format(estimatedBonus(order))}</td>
        <td><span class="bonus-status ${statusClass(order.status)}">${escapeHtml(order.status)}</span><small>${escapeHtml(order.reason)}</small></td>
      </tr>`).join("");
  }

  function render(period) {
    const summary = summarizePeriod(period);
    document.getElementById("bonusPeriodRange").textContent = period.range;
    document.getElementById("bonusCalculationStatus").textContent = period.calculationStatus;
    document.getElementById("bonusKpis").innerHTML = [
      metric("Closed Orders", summary.closedOrders, "Closed in selected demo month"),
      metric("Eligible Orders", summary.eligibleOrders, "Confirmed + pending review"),
      metric("Eligible Fee Base", currency.format(summary.eligibleRevenue), "Broker fee base from mock rows"),
      metric("Confirmed Bonus", currency.format(summary.confirmedBonus), "Confirmed demo rows only"),
      metric("Pending Bonus", currency.format(summary.pendingBonus), "Not yet confirmed"),
      metric("Projected Month-End Bonus", summary.projectedMonthEndBonus == null ? "Unavailable" : currency.format(summary.projectedMonthEndBonus), "Synthetic forecast; not payroll"),
    ].join("");

    const tierAvailable = summary.completionPercent != null && period.currentTier && period.projectedTier;
    document.getElementById("bonusProgressValue").textContent = tierAvailable ? `${summary.completionPercent.toFixed(0)}%` : "Unavailable";
    document.getElementById("bonusProgressBar").style.width = tierAvailable ? `${summary.completionPercent}%` : "0%";
    document.getElementById("bonusProgressBar").parentElement.setAttribute("aria-valuenow", tierAvailable ? String(Math.round(summary.completionPercent)) : "0");
    document.getElementById("bonusCurrentTier").textContent = period.currentTier || "Not available";
    document.getElementById("bonusProjectedTier").textContent = period.projectedTier || "Not available";
    document.getElementById("bonusTarget").textContent = period.targetRevenue == null ? "Not available" : currency.format(period.targetRevenue);
    document.getElementById("bonusRemaining").textContent = summary.remainingToNextTier == null ? "Target inputs are not available for this period" : `${currency.format(summary.remainingToNextTier)} fee base to monthly target`;
    renderOrders(period);
  }

  function init() {
    const data = window.MyBonusMockData;
    if (!data) return;
    document.getElementById("bonusBrokerName").textContent = data.broker.label;
    const select = document.getElementById("bonusPeriod");
    select.innerHTML = data.periods.map((period) => `<option value="${period.id}">${escapeHtml(period.label)}</option>`).join("");
    select.value = data.defaultPeriodId;
    select.addEventListener("change", () => render(data.periods.find((period) => period.id === select.value) || data.periods[0]));
    render(data.periods.find((period) => period.id === data.defaultPeriodId) || data.periods[0]);
    if (window.lucide) window.lucide.createIcons();
  }

  window.MyBonusApp = { estimatedBonus, summarizePeriod, statusClass, init };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
