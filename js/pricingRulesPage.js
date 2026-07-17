(function () {
  const rules = Array.isArray(window.PricingRulesCatalog) ? window.PricingRulesCatalog : [];
  const state = { search: "", domain: "all", mode: "active", status: "all", selectedId: null };
  const byId = (id) => document.getElementById(id);
  const esc = (value) => String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
  const modeClass = { PRODUCTION: "text-emerald-700", SHADOW: "text-violet-700", TO_BE: "text-slate-600" };
  const statusClass = { IMPLEMENTED: "text-blue-700", PARTIAL: "text-amber-700", DOCUMENTATION_ONLY: "text-slate-600", NOT_IMPLEMENTED: "text-rose-700" };
  const markerClass = { PRODUCTION: "bg-emerald-500", SHADOW: "bg-violet-500", TO_BE: "bg-slate-400", IMPLEMENTED: "bg-blue-500", PARTIAL: "bg-amber-500", DOCUMENTATION_ONLY: "bg-slate-400", NOT_IMPLEMENTED: "bg-rose-500" };
  const label = (value) => String(value).replace(/_/g, " ");
  const badge = (value, classes) => `<span class="inline-flex items-center gap-2 whitespace-nowrap text-xs font-semibold ${classes[value] || "text-slate-600"}"><span class="h-1.5 w-1.5 shrink-0 rounded-full ${markerClass[value] || "bg-slate-400"}"></span>${esc(label(value))}</span>`;
  const chips = (values, tone) => values.length ? values.map((value) => `<span class="rounded border px-2 py-1 font-mono text-[11px] ${tone}">${esc(value)}</span>`).join("") : '<span class="text-xs text-slate-400">None</span>';

  function ownerLinks(rule) {
    const links = [];
    if (rule.variable_dependencies.length) links.push(["Variables", "variables.html"]);
    if (rule.reference_dependencies.length) links.push(["References", "references.html"]);
    if (rule.reference_dependencies.some((id) => id === "REF-003")) links.push(["Item Catalog", "item-catalog.html"]);
    if (rule.formula_ids.length) links.push(["Formulas", `formulas.html#${encodeURIComponent(rule.formula_ids[0])}`]);
    const estimateId = window.localStorage?.getItem("zaberman-current-estimate-id");
    if (estimateId && rule.trace_stage_ids.length) links.push(["Calculation Trace", `order-economics.html?estimateId=${encodeURIComponent(estimateId)}#calculation-trace`]);
    return links;
  }

  function filtered() {
    const query = state.search.trim().toLowerCase();
    return rules.filter((rule) => {
      const haystack = [rule.id, rule.name, rule.description, rule.condition, rule.outcome, rule.domain, rule.stage, ...rule.formula_ids, ...rule.variable_dependencies, ...rule.reference_dependencies].join(" ").toLowerCase();
      const modeMatch = state.mode === "all" || (state.mode === "active" ? rule.mode !== "TO_BE" : rule.mode === state.mode);
      return (!query || haystack.includes(query)) && (state.domain === "all" || rule.domain === state.domain) && modeMatch && (state.status === "all" || rule.implementation_status === state.status);
    }).sort((a, b) => a.execution_order - b.execution_order || a.stage.localeCompare(b.stage) || a.id.localeCompare(b.id));
  }

  function renderCounters(visible) {
    byId("ruleTotal").textContent = rules.length;
    byId("ruleVisible").textContent = visible.length;
    byId("ruleProduction").textContent = rules.filter((rule) => rule.mode === "PRODUCTION").length;
    byId("ruleShadow").textContent = rules.filter((rule) => rule.mode === "SHADOW").length;
  }

  function renderRows(visible) {
    const rows = visible.map((rule) => `<tr class="border-t border-slate-100 align-top hover:bg-slate-50">
      <td class="px-4 py-3"><button type="button" data-rule-id="${esc(rule.id)}" class="text-left"><span class="font-mono text-xs font-semibold text-teal-700">${esc(rule.id)}</span><span class="mt-1 block font-semibold text-slate-800">${esc(rule.name)}</span></button></td>
      <td class="px-4 py-3 text-sm leading-5 text-slate-600">${esc(rule.condition)}</td>
      <td class="px-4 py-3 text-sm leading-5 text-slate-600">${esc(rule.outcome)}</td>
      <td class="px-4 py-3"><span class="text-sm font-medium text-slate-700">${esc(rule.stage)}</span><span class="block text-xs text-slate-400">Order ${rule.execution_order}</span></td>
      <td class="px-4 py-3">${badge(rule.mode, modeClass)}</td>
      <td class="px-4 py-3">${badge(rule.implementation_status, statusClass)}</td>
      <td class="px-4 py-3 text-xs text-slate-500">${rule.formula_ids.length} formula · ${rule.variable_dependencies.length} variable · ${rule.reference_dependencies.length} reference</td>
      <td class="px-4 py-3"><button type="button" data-rule-id="${esc(rule.id)}" aria-label="View ${esc(rule.name)}" class="rounded-lg border border-teal-300 p-2 text-teal-700 hover:bg-teal-50"><i data-lucide="eye" class="h-4 w-4"></i></button></td>
    </tr>`).join("");
    byId("ruleRows").innerHTML = rows;
    byId("ruleCards").innerHTML = visible.map((rule) => `<article class="p-4">
      <button type="button" data-rule-id="${esc(rule.id)}" class="block w-full text-left">
        <div class="flex items-start justify-between gap-3"><div><span class="font-mono text-[11px] font-semibold text-teal-700">${esc(rule.id)}</span><h3 class="mt-1 font-semibold text-slate-900">${esc(rule.name)}</h3></div><i data-lucide="chevron-right" class="mt-1 h-4 w-4 shrink-0 text-slate-400"></i></div>
        <div class="mt-3 flex flex-wrap gap-2">${badge(rule.mode, modeClass)}${badge(rule.implementation_status, statusClass)}</div>
        <dl class="mt-3 grid gap-3 text-sm"><div><dt class="text-xs font-medium text-slate-400">Condition</dt><dd class="mt-1 leading-5 text-slate-600">${esc(rule.condition)}</dd></div><div><dt class="text-xs font-medium text-slate-400">Outcome</dt><dd class="mt-1 leading-5 text-slate-600">${esc(rule.outcome)}</dd></div></dl>
        <div class="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-400"><span>${esc(rule.stage)} · Order ${rule.execution_order}</span><span>${rule.formula_ids.length + rule.variable_dependencies.length + rule.reference_dependencies.length} linked sources</span></div>
      </button>
    </article>`).join("");
    byId("ruleEmpty").classList.toggle("hidden", visible.length > 0);
    byId("ruleTable").classList.toggle("hidden", visible.length === 0);
    byId("ruleCards").classList.toggle("hidden", visible.length === 0);
  }

  function showDetail(rule) {
    state.selectedId = rule.id;
    const links = ownerLinks(rule);
    byId("ruleDetailContent").innerHTML = `
      <div class="flex items-start justify-between gap-4 border-b border-slate-200 p-5">
        <div><p class="font-mono text-xs font-semibold text-teal-700">${esc(rule.id)}</p><h2 class="mt-1 text-xl font-bold text-slate-900">${esc(rule.name)}</h2><div class="mt-3 flex flex-wrap gap-2">${badge(rule.mode, modeClass)}${badge(rule.implementation_status, statusClass)}</div></div>
        <button id="closeRuleDetail" type="button" aria-label="Close rule details" class="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><i data-lucide="x" class="h-5 w-5"></i></button>
      </div>
      <div class="space-y-5 overflow-y-auto p-5">
        <section><h3 class="text-xs font-bold uppercase tracking-wide text-slate-400">Business explanation</h3><p class="mt-2 text-sm leading-6 text-slate-700">${esc(rule.description)}</p></section>
        <div class="grid gap-3 sm:grid-cols-2"><section class="rounded-lg bg-slate-50 p-4"><h3 class="text-xs font-bold uppercase tracking-wide text-slate-400">Condition</h3><p class="mt-2 text-sm leading-6 text-slate-700">${esc(rule.condition)}</p></section><section class="rounded-lg bg-slate-50 p-4"><h3 class="text-xs font-bold uppercase tracking-wide text-slate-400">Outcome</h3><p class="mt-2 text-sm leading-6 text-slate-700">${esc(rule.outcome)}</p></section></div>
        <dl class="grid grid-cols-2 gap-3 text-sm"><div><dt class="text-slate-400">Stage</dt><dd class="font-semibold text-slate-700">${esc(rule.stage)}</dd></div><div><dt class="text-slate-400">Execution order</dt><dd class="font-semibold text-slate-700">${rule.execution_order}</dd></div><div class="col-span-2"><dt class="text-slate-400">Implementation path</dt><dd class="mt-1 font-mono text-xs text-slate-700">${esc(rule.implementation_path)}</dd></div></dl>
        <section><h3 class="text-xs font-bold uppercase tracking-wide text-slate-400">Formula IDs</h3><div class="mt-2 flex flex-wrap gap-2">${chips(rule.formula_ids, "border-blue-200 bg-blue-50 text-blue-700")}</div></section>
        <section><h3 class="text-xs font-bold uppercase tracking-wide text-slate-400">Variable dependencies</h3><div class="mt-2 flex flex-wrap gap-2">${chips(rule.variable_dependencies, "border-indigo-200 bg-indigo-50 text-indigo-700")}</div></section>
        <section><h3 class="text-xs font-bold uppercase tracking-wide text-slate-400">Reference dependencies</h3><div class="mt-2 flex flex-wrap gap-2">${chips(rule.reference_dependencies, "border-emerald-200 bg-emerald-50 text-emerald-700")}</div></section>
        <section><h3 class="text-xs font-bold uppercase tracking-wide text-slate-400">Formula Trace stages</h3><div class="mt-2 flex flex-wrap gap-2">${chips(rule.trace_stage_ids, "border-slate-200 bg-slate-50 text-slate-700")}</div></section>
        <section><h3 class="text-xs font-bold uppercase tracking-wide text-slate-400">Limitations</h3>${rule.limitations.length ? `<ul class="mt-2 space-y-2 text-sm text-amber-900">${rule.limitations.map((item) => `<li class="rounded-lg border border-amber-200 bg-amber-50 p-3">${esc(item)}</li>`).join("")}</ul>` : '<p class="mt-2 text-sm text-slate-400">No catalog limitation recorded.</p>'}</section>
        <section><h3 class="text-xs font-bold uppercase tracking-wide text-slate-400">Owner screens</h3><div class="mt-2 flex flex-wrap gap-2">${links.map(([name, href]) => `<a href="${esc(href)}" class="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:border-teal-400 hover:text-teal-700">${esc(name)}</a>`).join("") || '<span class="text-sm text-slate-400">No owner-screen link.</span>'}</div>${!window.localStorage?.getItem("zaberman-current-estimate-id") && rule.trace_stage_ids.length ? '<p class="mt-2 text-xs text-slate-400">Select a frozen estimate before opening Calculation Trace.</p>' : ""}</section>
      </div>`;
    byId("ruleDetail").classList.remove("hidden");
    byId("ruleDetailBackdrop").classList.remove("hidden");
    document.body.classList.add("overflow-hidden");
    byId("closeRuleDetail").addEventListener("click", closeDetail);
    if (window.lucide) window.lucide.createIcons();
  }

  function closeDetail() {
    byId("ruleDetail").classList.add("hidden");
    byId("ruleDetailBackdrop").classList.add("hidden");
    document.body.classList.remove("overflow-hidden");
    state.selectedId = null;
  }

  function render() {
    const visible = filtered();
    renderCounters(visible);
    renderRows(visible);
    document.querySelectorAll("[data-rule-id]").forEach((button) => button.addEventListener("click", () => showDetail(rules.find((rule) => rule.id === button.dataset.ruleId))));
    if (window.lucide) window.lucide.createIcons();
  }

  function init() {
    const domains = [...new Set(rules.map((rule) => rule.domain))].sort();
    byId("ruleDomain").innerHTML = '<option value="all">All domains</option>' + domains.map((domain) => `<option value="${esc(domain)}">${esc(domain)}</option>`).join("");
    [["ruleSearch", "input", (event) => state.search = event.target.value], ["ruleDomain", "change", (event) => state.domain = event.target.value], ["ruleMode", "change", (event) => state.mode = event.target.value], ["ruleStatus", "change", (event) => state.status = event.target.value]].forEach(([id, eventName, update]) => byId(id).addEventListener(eventName, (event) => { update(event); render(); }));
    byId("clearRuleFilters").addEventListener("click", () => { state.search = ""; state.domain = "all"; state.mode = "active"; state.status = "all"; byId("ruleSearch").value = ""; byId("ruleDomain").value = "all"; byId("ruleMode").value = "active"; byId("ruleStatus").value = "all"; render(); });
    byId("ruleDetailBackdrop").addEventListener("click", closeDetail);
    document.addEventListener("keydown", (event) => { if (event.key === "Escape" && state.selectedId) closeDetail(); });
    render();
  }

  window.PricingRulesPage = { filterRules: filtered };
  document.addEventListener("DOMContentLoaded", init);
})();
