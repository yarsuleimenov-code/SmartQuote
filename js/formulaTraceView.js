(function () {
  function byId(id) { return document.getElementById(id); }
  function esc(value) { return String(value ?? "Not set").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char])); }
  function value(value, unit) { if (value === null || value === undefined || value === "") return "Not set"; if (typeof value === "boolean") return String(value); return `${value}${unit ? ` ${unit}` : ""}`; }
  function money(value) { return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 }).format(Number(value) || 0); }
  function tone(status) { return status === "MATCH" ? "bg-emerald-100 text-emerald-700" : status === "MISMATCH" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-800"; }
  function render(trace, frozen) {
    const status = byId("bdFormulaTraceStatus"); const notice = byId("bdFormulaTraceNotice"); const root = byId("bdFormulaTraceSteps"); const reconciliation = byId("bdFormulaTraceReconciliation");
    if (!status || !root || !reconciliation) return;
    if (!trace?.steps?.length) {
      status.textContent = "TRACE INCOMPLETE"; status.className = `rounded-full px-3 py-1 text-xs font-semibold ${tone("TRACE INCOMPLETE")}`;
      notice.textContent = frozen ? "Trace data unavailable for this legacy frozen estimate. The saved price is unchanged; unavailable history was not reconstructed." : "Trace data unavailable."; notice.classList.remove("hidden"); root.innerHTML = "";
      reconciliation.innerHTML = '<div class="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">Reconciliation status: TRACE INCOMPLETE</div>'; return;
    }
    notice.classList.add("hidden"); status.textContent = trace.reconciliation?.status || "TRACE INCOMPLETE"; status.className = `rounded-full px-3 py-1 text-xs font-semibold ${tone(trace.reconciliation?.status)}`;
    root.innerHTML = trace.steps.map((step, index) => `<details class="rounded-lg border border-slate-200 bg-white"${index < 2 ? " open" : ""}><summary class="cursor-pointer px-4 py-3"><span class="mr-2 text-xs font-bold text-slate-400">${String(index + 1).padStart(2, "0")}</span><span class="font-semibold text-slate-900">${esc(step.label)}</span><span class="ml-2 text-sm font-bold text-teal-700">${esc(value(step.final_result, step.unit))}</span></summary><div class="space-y-4 border-t border-slate-200 p-4 text-sm"><div><p class="text-xs font-semibold uppercase tracking-wide text-slate-400">Purpose</p><p class="mt-1 text-slate-700">${esc(step.purpose)}</p></div><div class="grid gap-3 lg:grid-cols-2"><div class="rounded-lg bg-blue-50 p-3"><p class="text-xs font-semibold uppercase tracking-wide text-blue-600">Formula</p><code class="mt-1 block whitespace-pre-wrap text-blue-900">${esc(step.formula)}</code></div><div class="rounded-lg bg-slate-50 p-3"><p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Substitution</p><code class="mt-1 block whitespace-pre-wrap text-slate-900">${esc(step.substitution || "Not applicable")}</code></div></div><div><p class="text-xs font-semibold uppercase tracking-wide text-slate-400">Inputs and provenance</p><div class="mt-2 overflow-x-auto"><table class="w-full min-w-[760px] text-xs"><thead class="bg-slate-50 text-slate-500"><tr><th class="text-left">Input</th><th class="text-left">Value</th><th class="text-left">Source</th><th class="text-left">Version / key</th></tr></thead><tbody>${(step.inputs || []).map((entry) => `<tr class="border-t border-slate-100"><td>${esc(entry.name)}</td><td>${esc(value(entry.value, entry.unit))}</td><td>${esc(entry.source?.type)}</td><td>${esc(entry.source?.version)} / ${esc(entry.source?.key)}</td></tr>`).join("")}</tbody></table></div></div><div class="grid gap-2 sm:grid-cols-3"><div><span class="text-slate-400">Raw result</span><p class="font-semibold">${esc(value(step.raw_result, step.unit))}</p></div><div><span class="text-slate-400">Rounding</span><p class="font-semibold">${esc(step.rounding ? `${step.rounding.mode}: ${value(step.rounding.from, step.unit)} → ${value(step.rounding.to, step.unit)}` : "None")}</p></div><div><span class="text-slate-400">Stage result</span><p class="font-semibold text-teal-700">${esc(value(step.final_result, step.unit))}</p></div></div>${(step.rules || []).length ? `<div><p class="text-xs font-semibold uppercase tracking-wide text-slate-400">Rules</p><div class="mt-2 space-y-2">${step.rules.map((entry) => `<div class="rounded-lg border p-3 ${entry.status === "APPLIED" ? "border-emerald-200 bg-emerald-50" : "border-slate-200 bg-slate-50"}"><p class="font-semibold">${esc(entry.label)} · ${esc(entry.status === "APPLIED" ? "Applied" : "Evaluated, not applied")}</p><p class="mt-1"><span class="text-slate-500">Condition:</span> ${esc(entry.condition)}</p><p><span class="text-slate-500">Evaluation:</span> ${esc(entry.evaluation)}</p><p><span class="text-slate-500">Action:</span> ${esc(entry.action)}</p></div>`).join("")}</div></div>` : ""}</div></details>`).join("");
    root.querySelectorAll?.(":scope > details").forEach((details) => {
      details.classList.add("trace-step");
      const summary = details.querySelector("summary");
      const body = summary?.nextElementSibling;
      summary?.classList.add("trace-step-summary");
      summary?.children[0]?.classList.add("trace-step-number");
      summary?.children[1]?.classList.add("trace-step-title");
      summary?.children[2]?.classList.add("trace-step-result");
      body?.classList.add("trace-step-body");
    });
    setExpanded(true);
    const rec = trace.reconciliation || {};
    reconciliation.innerHTML = `<div class="flex flex-wrap items-center gap-x-6 gap-y-2 bg-slate-50 px-3 py-2.5 text-sm"><h5 class="font-bold text-slate-900">Final Reconciliation</h5><div><span class="text-xs text-slate-500">Calculated</span> <b>${money(rec.calculated_total)}</b></div><div><span class="text-xs text-slate-500">Quoted</span> <b>${money(rec.quoted_total)}</b></div><div><span class="text-xs text-slate-500">Delta</span> <b>${money(rec.delta)}</b></div><span class="ml-auto rounded-full px-2.5 py-1 text-xs font-semibold ${tone(rec.status)}">${esc(rec.status)}</span>${rec.status === "MISMATCH" ? '<p class="basis-full border-t border-red-200 pt-2 text-xs text-red-700">Diagnostic warning: trace and quoted price do not reconcile. The saved price was not changed.</p>' : ""}</div>`;
  }
  function setExpanded(expanded) {
    document.querySelectorAll("#bdFormulaTraceSteps > details").forEach((details) => { details.open = expanded; });
  }
  window.FormulaTraceView = { render, setExpanded };
})();
