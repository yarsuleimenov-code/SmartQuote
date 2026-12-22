(function () {
  const estimates = !!document.getElementById("estimate-tabs");
  const prefix = estimates ? "estimate" : "draft";
  const tablist = document.getElementById(prefix + "-tabs");
  const tabs = Array.from(tablist.querySelectorAll("[role='tab']"));
  const keyFor = (tab) => tab.id.replace(prefix + "-tab-", "");
  const newDraft = document.getElementById(prefix + "-new");
  const labels = { quote: "Quote", crate: "Crate", moving: "Moving" };
  const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" });

  function calcUrl(type, id) {
    if (type === "quote") return "index.html";
    const params = new URLSearchParams({ view: type });
    if (id) params.set("toolDraftId", id);
    return "index.html?" + params;
  }

  function node(tag, className, content) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (content) element.textContent = content;
    return element;
  }

  function addPreview(type, record, actions, body) {
    const button = node("button", "sq-button", "Preview");
    button.type = "button";
    const row = body.insertRow();
    const cell = row.insertCell();
    cell.colSpan = 6;
    const card = node("div", "broker-card bg-slate-50");
    const fields = record.fields;
    card.append(node("h2", "", fields.draftName || labels[type] + " estimate"));
    const details = node("dl", "broker-lines");
    function line(label, value) {
      const pair = node("div");
      pair.append(node("dt", "", label), node("dd", "", value));
      details.append(pair);
    }
    line(type === "crate" ? "Outside dimensions" : "Move", record.summary.details);
    for (const [label, cost] of record.lines) {
      let title = label;
      if (label === "Truck dispatch" || label === "Direct pickup") title += " · " + fields.pickupMiles + " mi";
      if (label === "Direct delivery") title += " · " + fields.deliveryMiles + " mi";
      if (label === "Interstate linehaul") title += " · " + fields.volume + " cu ft";
      line(title, cost);
    }
    if (type === "moving") line("Estimated price", record.summary.result);
    card.append(details);
    if (type === "crate") card.append(node("p", "", "Dimensions only. Customer pricing is calculated separately in Zion."));
    cell.append(card);
    actions.append(button);
    function expand(open) {
      row.hidden = !open;
      button.setAttribute("aria-expanded", String(open));
      button.textContent = open ? "Close preview" : "Preview";
    }
    expand(new URLSearchParams(location.search).get("estimate") === record.id);
    button.addEventListener("click", () => expand(row.hidden));
  }

  function renderRecords(type, panel, notice) {
    const card = node("div", "draft-surface p-3");
    const title = labels[type] + " " + prefix + "s";
    const heading = node("h2", "text-sm font-semibold mb-2", title);
    const message = node("p", "text-sm text-slate-600");
    message.setAttribute("role", "status");
    card.append(heading, message);
    panel.replaceChildren(card);
    let records;
    try {
      records = estimates ? window.ToolEstimateStorage.list(type) : window.ToolDraftStorage.list(type);
    } catch {
      message.textContent = "Could not read " + prefix + "s from this browser.";
      return;
    }
    if (notice) message.textContent = notice;
    if (!records.length) {
      const empty = node("p", "text-sm text-slate-600 py-2", estimates
        ? "No estimates yet. Open a draft and select Generate Estimate."
        : "No saved drafts. Start with New " + labels[type] + ".");
      card.append(empty);
      return;
    }
    const wrap = node("div", "overflow-x-auto");
    const table = node("table", "w-full text-sm");
    table.setAttribute("aria-label", title);
    const header = table.createTHead().insertRow();
    const columns = estimates ? ["Estimate ID", "Name"] : ["Draft name"];
    for (const label of [...columns, "Details", type === "crate" ? "Outside volume" : "Estimated price", estimates ? "Generated" : "Last edited", "Actions"]) {
      const cell = node("th", "text-left", label);
      cell.scope = "col";
      header.append(cell);
    }
    const body = table.createTBody();
    for (const draft of records) {
      const row = body.insertRow();
      if (estimates) row.append(node("td", "px-2 py-2", type.toUpperCase() + "-" + draft.id.slice(0, 8)));
      const date = new Date(draft.updatedAt);
      for (const value of [
        draft.fields.draftName || labels[type] + " " + prefix,
        draft.summary?.details || "—",
        draft.summary?.result || "—",
        Number.isNaN(date.getTime()) ? "—" : dateFormat.format(date),
      ]) row.append(node("td", "px-2 py-2", value));
      const actions = node("td", "px-2 py-2");
      row.append(actions);
      if (estimates) {
        addPreview(type, draft, actions, body);
        continue;
      }
      const group = node("div", "broker-draft-actions");
      const open = node("a", "sq-button sq-button-primary", "Continue");
      open.href = calcUrl(type, draft.id);
      const deleteButton = node("button", "sq-button text-red-700", "Delete");
      deleteButton.type = "button";
      deleteButton.addEventListener("click", () => {
        if (!window.confirm("Delete this local draft?")) return;
        try {
          window.ToolDraftStorage.remove(type, draft.id);
          renderRecords(type, panel, "Draft deleted.");
        } catch {
          message.textContent = "Could not delete the draft.";
        }
      });
      group.append(open, deleteButton);
      actions.append(group);
    }
    wrap.append(table);
    card.append(wrap);
  }

  function showTab(key, updateUrl) {
    const selected = tabs.find((tab) => keyFor(tab) === key) || tabs[0];
    const type = keyFor(selected);
    for (const tab of tabs) {
      const active = tab === selected;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      const panel = document.getElementById(tab.getAttribute("aria-controls"));
      panel.hidden = !active;
      if (active && type !== "quote") renderRecords(type, panel);
    }
    const fromDrafts = estimates && type !== "quote";
    newDraft.href = fromDrafts ? "drafts.html?tab=" + type : calcUrl(type);
    newDraft.textContent = fromDrafts ? labels[type] + " drafts" : "New " + labels[type];
    if (updateUrl) {
      const url = new URL(window.location.href);
      if (estimates) url.searchParams.delete("estimate");
      if (type === "quote") url.searchParams.delete("tab");
      else url.searchParams.set("tab", type);
      if (url.href !== window.location.href) history.pushState(null, "", url);
    }
  }

  tablist.addEventListener("keydown", (event) => {
    const index = tabs.indexOf(event.target);
    const next = { ArrowLeft: (index + tabs.length - 1) % tabs.length, ArrowRight: (index + 1) % tabs.length, Home: 0, End: tabs.length - 1 };
    if (index < 0 || !Object.hasOwn(next, event.key)) return;
    event.preventDefault();
    const tab = tabs[next[event.key]];
    showTab(keyFor(tab), true);
    tab.focus();
  });
  tabs.forEach((tab) => tab.addEventListener("click", () => showTab(keyFor(tab), true)));
  function showFromUrl() {
    showTab(new URLSearchParams(window.location.search).get("tab"), false);
  }
  window.addEventListener("popstate", showFromUrl);
  window.addEventListener("pageshow", (event) => { if (event.persisted) showFromUrl(); });
  showFromUrl();
})();
