(function () {
  const statuses = ["Generated", "Sent", "Viewed", "Negotiation", "Approved", "Rejected", "Expired", "Converted to Invoice"];
  let allSnapshots = [];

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

  function dateLabel(value) {
    if (!value) return "-";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "-";
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date);
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function displayStatus(snapshot) {
    const raw = snapshot.status || "Generated";
    if (raw === "quick-generated" || raw === "generated" || raw === "breakdown-generated") return "Generated";
    return statuses.includes(raw) ? raw : "Generated";
  }

  function statusClass(status) {
    const classes = {
      Generated: "bg-blue-100 text-blue-700 border-blue-200",
      Sent: "bg-slate-100 text-slate-700 border-slate-200",
      Viewed: "bg-indigo-100 text-indigo-700 border-indigo-200",
      Negotiation: "bg-amber-100 text-amber-800 border-amber-200",
      Approved: "bg-green-100 text-green-700 border-green-200",
      Rejected: "bg-red-100 text-red-700 border-red-200",
      Expired: "bg-red-100 text-red-700 border-red-200",
      "Converted to Invoice": "bg-teal-100 text-teal-700 border-teal-200",
    };
    return classes[status] || classes.Generated;
  }

  function statusOptions(selected) {
    return statuses.map((status) => `<option${status === selected ? " selected" : ""}>${status}</option>`).join("");
  }

  function renderCounts(snapshots) {
    const statusCounts = snapshots.reduce((acc, snapshot) => {
      const status = displayStatus(snapshot);
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {});
    const inactive = (statusCounts.Expired || 0) + (statusCounts.Rejected || 0) + (statusCounts["Converted to Invoice"] || 0);
    const active = snapshots.length - inactive;

    byId("estimateCount").textContent = String(snapshots.length);
    byId("estimateHeaderCount").textContent = String(snapshots.length);
    byId("activeEstimateCount").textContent = String(active);
    byId("sentCount").textContent = String(snapshots.length);
    byId("viewedCount").textContent = String(statusCounts.Viewed || 0);
    byId("approvedCount").textContent = String(statusCounts.Approved || 0);
    byId("expiredRejectedCount").textContent = String(inactive);
  }

  function renderEmpty() {
    renderCounts([]);
    byId("estimateRows").innerHTML = `
      <tr>
        <td colspan="8" class="px-3 py-5 text-center text-slate-500">
          <span>No generated estimates yet. Start from New Quote in the header.</span>
        </td>
      </tr>
    `;
  }

  function renderStorageWarning() {
    const health = window.StorageBackup?.storageHealth?.();
    if (!health?.corrupted?.length) return "";
    return `
      <div class="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        Some local storage records are corrupted: ${escapeHtml(health.corrupted.join(", "))}. Export a backup before updating estimate statuses.
      </div>
    `;
  }

  function searchableText(snapshot) {
    const quote = snapshot.quote || {};
    const result = snapshot.result || {};
    return [
      snapshot.estimateId,
      quote.estimateId,
      quote.customer?.leadName,
      quote.customer?.name,
      quote.customer?.phone,
      quote.customer?.email,
      result.pickupZone,
      result.deliveryZone,
      quote.route?.pickupZip,
      quote.route?.deliveryZip,
    ].join(" ").toLowerCase();
  }

  function filteredSnapshots() {
    const query = byId("estimateSearch").value.trim().toLowerCase();
    const status = byId("estimateStatusFilter").value;
    const sort = byId("estimateSort").value;

    const filtered = allSnapshots.filter((snapshot) => {
      const matchesQuery = !query || searchableText(snapshot).includes(query);
      const matchesStatus = status === "All Estimates" || displayStatus(snapshot) === status;
      return matchesQuery && matchesStatus;
    });

    return filtered.sort((a, b) => {
      if (sort === "Expiration date") return String(b.validUntil || "").localeCompare(String(a.validUntil || ""));
      if (sort === "Final price") return Number(b.result?.totals?.finalPrice || 0) - Number(a.result?.totals?.finalPrice || 0);
      if (sort === "Status") return displayStatus(a).localeCompare(displayStatus(b));
      return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
    });
  }

  function renderEstimates(snapshots) {
    renderCounts(allSnapshots);
    if (!snapshots.length) {
      byId("estimateRows").innerHTML = `
        <tr>
          <td colspan="8" class="px-3 py-5 text-center text-slate-500">No estimates match the current filters.</td>
        </tr>
      `;
      return;
    }

    byId("estimateRows").innerHTML = snapshots.map((snapshot) => {
      const quote = snapshot.quote || {};
      const result = snapshot.result || {};
      const snapshotId = snapshot.snapshotId || "";
      const currentStatus = displayStatus(snapshot);
      const canFollowUp = !["Rejected", "Expired", "Converted to Invoice"].includes(currentStatus);
      return `
      <tr class="h-11">
        <td class="font-semibold text-slate-800">${escapeHtml(snapshot.estimateId || quote.estimateId || "EST-LOCAL")}</td>
        <td>
          <p class="font-semibold text-slate-800">${escapeHtml(quote.customer?.name || quote.customer?.leadName || "-")}</p>
          <p class="text-xs text-slate-400">${escapeHtml(quote.customer?.leadName || quote.customer?.email || quote.customer?.phone || "-")}</p>
        </td>
        <td>
          <div>
            <p class="text-slate-800">${escapeHtml(result.pickupZone || "-")} -> ${escapeHtml(result.deliveryZone || "-")}</p>
            <p class="text-xs text-slate-400">${escapeHtml(quote.route?.pickupZip || "-")} -> ${escapeHtml(quote.route?.deliveryZip || "-")}</p>
          </div>
        </td>
        <td><p>${(result.items || []).length} ${(result.items || []).length === 1 ? "item" : "items"}</p><p class="text-xs text-slate-400">${Math.ceil(Number(result.totals?.effectiveVolume || 0))} cu ft</p></td>
        <td class="font-semibold text-slate-800">${currency(result.totals?.finalPrice)}</td>
        <td>
          <select data-status-estimate="${escapeHtml(snapshotId)}" class="rounded-full border px-2 py-0.5 text-[11px] font-semibold ${statusClass(currentStatus)}">
            ${statusOptions(currentStatus)}
          </select>
        </td>
        <td><p>${dateLabel(snapshot.createdAt)}</p><p class="text-xs text-slate-400">Updated ${dateLabel(snapshot.statusUpdatedAt || snapshot.createdAt)}</p></td>
        <td>
          <div class="flex justify-end items-center gap-1">
            <a href="estimate-document.html?estimateId=${encodeURIComponent(snapshotId)}" data-select-estimate="${escapeHtml(snapshotId)}" class="px-2 py-1.5 rounded-md bg-slate-800 text-white text-xs hover:bg-slate-900">Preview</a>
            <a href="breakdown.html?estimateId=${encodeURIComponent(snapshotId)}" data-select-estimate="${escapeHtml(snapshotId)}" class="px-2 py-1.5 text-slate-600 text-xs hover:underline">Breakdown</a>
            <details class="relative">
              <summary class="list-none cursor-pointer min-w-7 min-h-7 flex items-center justify-center rounded hover:bg-slate-100" aria-label="More estimate actions">⋯</summary>
              <div class="absolute right-0 z-20 mt-1 min-w-36 rounded-md border border-slate-200 bg-white p-1 shadow-lg">
                <button data-reopen-estimate="${escapeHtml(snapshotId)}" class="w-full px-2 py-1.5 text-left text-xs hover:bg-slate-50 rounded">Reopen Draft</button>
                <button data-delete-estimate="${escapeHtml(snapshotId)}" class="w-full px-2 py-1.5 text-left text-xs text-red-600 hover:bg-red-50 rounded">Delete</button>
              </div>
            </details>
          </div>
        </td>
      </tr>
    `;
    }).join("");

    bindRowActions();
  }

  function renderCurrentView() {
    if (!allSnapshots.length) {
      renderEmpty();
      return;
    }
    renderEstimates(filteredSnapshots());
    if (window.lucide) lucide.createIcons();
  }

  function bindRowActions() {
    byId("estimateRows").querySelectorAll("[data-select-estimate]").forEach((link) => {
      link.addEventListener("click", () => {
        window.CalculatorStorage.selectEstimateSnapshot(link.dataset.selectEstimate);
      });
    });

    byId("estimateRows").querySelectorAll("[data-status-estimate]").forEach((select) => {
      select.addEventListener("change", () => {
        updateEstimateStatus(select.dataset.statusEstimate, select.value);
      });
    });

    byId("estimateRows").querySelectorAll("[data-quick-status]").forEach((button) => {
      button.addEventListener("click", () => {
        updateEstimateStatus(button.dataset.quickStatus, button.dataset.nextStatus);
      });
    });

    byId("estimateRows").querySelectorAll("[data-reopen-estimate]").forEach((button) => {
      button.addEventListener("click", () => {
        const snapshot = window.CalculatorStorage.selectEstimateSnapshot(button.dataset.reopenEstimate);
        if (!snapshot?.quote) return;
        window.CalculatorStorage.save({ ...snapshot.quote, localId: undefined });
        window.location.href = "index.html?loadDraft=1";
      });
    });

    byId("estimateRows").querySelectorAll("[data-delete-estimate]").forEach((button) => {
      button.addEventListener("click", () => {
        if (!window.confirm("Delete this local estimate snapshot? This cannot be undone unless you have a backup.")) return;
        window.CalculatorStorage.deleteEstimateSnapshot(button.dataset.deleteEstimate);
        allSnapshots = window.CalculatorStorage.listEstimateSnapshots();
        renderCurrentView();
      });
    });
  }

  function updateEstimateStatus(snapshotId, status, rerender = true) {
    const updated = window.CalculatorStorage.updateEstimateSnapshot(snapshotId, {
      status,
      statusUpdatedAt: new Date().toISOString(),
    });
    if (!updated) return;
    allSnapshots = window.CalculatorStorage.listEstimateSnapshots();
    if (rerender) renderCurrentView();
  }

  function bindFilters() {
    ["estimateSearch", "estimateStatusFilter", "estimateSort"].forEach((id) => {
      byId(id).addEventListener("input", renderCurrentView);
      byId(id).addEventListener("change", renderCurrentView);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    bindFilters();
    const tableSection = byId("estimateRows")?.closest("section");
    if (tableSection) tableSection.insertAdjacentHTML("afterbegin", renderStorageWarning());
    allSnapshots = window.CalculatorStorage.listEstimateSnapshots();
    renderCurrentView();
    if (window.lucide) lucide.createIcons();
  });
})();
