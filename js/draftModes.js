(function () {
  const tablist = document.getElementById("draft-tabs");
  const tabs = Array.from(tablist.querySelectorAll("[role='tab']"));
  const keyFor = (tab) => tab.id.replace("draft-tab-", "");
  const newDraft = document.getElementById("draft-new");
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

  function renderToolDrafts(type, panel, notice) {
    const card = node("div", "draft-surface p-3");
    const heading = node("h2", "text-sm font-semibold mb-2", labels[type] + " drafts");
    const message = node("p", "text-sm text-slate-600");
    message.setAttribute("role", "status");
    card.append(heading, message);
    panel.replaceChildren(card);
    let drafts;
    try {
      drafts = window.ToolDraftStorage.list(type);
    } catch {
      message.textContent = "Could not read drafts from this browser.";
      return;
    }
    if (notice) message.textContent = notice;
    if (!drafts.length) {
      const empty = node("p", "text-sm text-slate-600 py-2", "No saved drafts. Start with New " + labels[type] + ".");
      card.append(empty);
      return;
    }
    const wrap = node("div", "overflow-x-auto");
    const table = node("table", "w-full text-sm");
    table.setAttribute("aria-label", labels[type] + " drafts");
    const header = table.createTHead().insertRow();
    for (const label of ["Draft name", "Details", type === "crate" ? "Outside volume" : "Estimated price", "Last edited", "Actions"]) {
      const cell = node("th", "text-left", label);
      cell.scope = "col";
      header.append(cell);
    }
    const body = table.createTBody();
    for (const draft of drafts) {
      const row = body.insertRow();
      const date = new Date(draft.updatedAt);
      for (const value of [
        draft.fields.draftName || labels[type] + " draft",
        draft.summary?.details || "—",
        draft.summary?.result || "—",
        Number.isNaN(date.getTime()) ? "—" : dateFormat.format(date),
      ]) row.append(node("td", "px-2 py-2", value));
      const actions = node("td", "px-2 py-2");
      const group = node("div", "broker-draft-actions");
      const open = node("a", "sq-button sq-button-primary", "Continue");
      open.href = calcUrl(type, draft.id);
      const deleteButton = node("button", "sq-button text-red-700", "Delete");
      deleteButton.type = "button";
      deleteButton.addEventListener("click", () => {
        if (!window.confirm("Delete this local draft?")) return;
        try {
          window.ToolDraftStorage.remove(type, draft.id);
          renderToolDrafts(type, panel, "Draft deleted.");
        } catch {
          message.textContent = "Could not delete the draft.";
        }
      });
      group.append(open, deleteButton);
      actions.append(group);
      row.append(actions);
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
      if (active && type !== "quote") renderToolDrafts(type, panel);
    }
    newDraft.href = calcUrl(type);
    newDraft.textContent = "New " + labels[type];
    if (updateUrl) {
      const url = new URL(window.location.href);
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
