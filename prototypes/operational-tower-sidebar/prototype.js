const modules = [
  { id: "broker", label: "Broker Calculator", icon: "▦", items: [
    ["Quick Quote", "active"], ["Quote Draft", "active"], ["Drafts", "active"], ["Estimates", "active"], ["Estimate Document", "active"], ["Cost Summary", "planned"]
  ]},
  { id: "dispatching", label: "Dispatching", icon: "▣", items: [
    ["Orders", "active", true], ["Schedule Board", "beta"], ["Pickup Schedule", "planned"], ["Delivery Schedule", "planned"], ["Dispatch Alerts", "planned"]
  ]},
  { id: "logistics", label: "Logistics", icon: "◇", items: [["Actual Trip Data", "planned"]] },
  { id: "warehouse", label: "Warehouse", icon: "▤", items: [["Loading Control", "planned"], ["Receiving", "planned"], ["Packing", "planned"], ["Cargo Places", "planned"], ["eBOL", "beta"], ["Storage", "planned"]] },
  { id: "analytics", label: "Analytics", icon: "▥", items: [["Operational Analytics", "planned"], ["Sales Analytics", "planned"], ["Financial Analytics", "planned"], ["Data Exports", "planned"]] },
  { id: "ceo", label: "CEO", icon: "◎", items: [["Executive Overview", "planned"], ["Economics Review", "beta"], ["Internal Cost Breakdown", "active"]] },
  { id: "administration", label: "Administration", icon: "⬡", items: [["Users", "planned"], ["Roles & Permissions", "planned"], ["Integrations", "planned"], ["Audit Log", "planned"]] },
  { id: "engine", label: "Engine", icon: "⚙", items: [["Variables", "beta"], ["References", "beta"], ["ZIP Coverage", "beta"], ["Formulas", "beta"], ["Pricing Rules", "planned"]] },
  { id: "knowledge", label: "Knowledge Base", icon: "▭", items: [["User Guides", "planned"], ["SOP", "planned"], ["Business Processes", "planned"], ["System Lifecycle", "beta"], ["Release Notes", "planned"]] }
];

const list = document.querySelector("#moduleList");
let expanded = localStorage.getItem("zot-prototype:expanded") || "dispatching";

function render() {
  list.innerHTML = modules.map((module) => {
    const open = module.id === expanded;
    const rows = module.items.map(([label, status, current]) => status === "planned"
      ? `<li><span class="planned-row" aria-disabled="true" title="Planned">${label}<span class="status planned">Planned</span></span></li>`
      : `<li><a class="page-link${current ? " active" : ""}" href="#${module.id}-${label.toLowerCase().replaceAll(" ", "-")}" ${current ? 'aria-current="page"' : ""}>${label}${status === "beta" ? '<span class="status beta">Beta</span>' : ""}</a></li>`
    ).join("");
    return `<section class="module"><button class="module-toggle" type="button" data-module="${module.id}" aria-expanded="${open}" aria-controls="items-${module.id}"><span class="module-icon" aria-hidden="true">${module.icon}</span><span>${module.label}</span><span class="chevron" aria-hidden="true">›</span></button><ul id="items-${module.id}" class="page-list" ${open ? "" : "hidden"}>${rows}</ul></section>`;
  }).join("");
}

list.addEventListener("click", (event) => {
  const toggle = event.target.closest(".module-toggle");
  if (!toggle) return;
  expanded = expanded === toggle.dataset.module ? "" : toggle.dataset.module;
  localStorage.setItem("zot-prototype:expanded", expanded);
  render();
});

render();
