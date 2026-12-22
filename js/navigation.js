(function () {
  const NAV = window.OperationalTowerNavigation;
  const validStatuses = new Set(["active", "beta", "planned", "hidden", "deprecated"]);

  function normalizeRoute(pathname) {
    const clean = String(pathname || "").split("?")[0].split("#")[0].replace(/\\/g, "/");
    const route = clean.split("/").filter(Boolean).pop() || "index";
    return route.replace(/\.html$/i, "");
  }

  function resolveLegacyRole(locationValue = window.location, storage = window.localStorage) {
    const roleParam = new URLSearchParams(locationValue.search || "").get("role");
    const storedRole = storage?.getItem("zabermanUserRole");
    if (roleParam === "basic") storage?.setItem("zabermanUserRole", "basic");
    return roleParam === "basic" ? "basic" : storedRole === "admin" ? "admin" : "basic";
  }

  function isLegacyVisible(entry, legacyRole) {
    return Array.isArray(entry.legacyVisibility) && entry.legacyVisibility.includes(legacyRole);
  }

  function visibleModules(config, legacyRole) {
    return [...config.modules]
      .sort((a, b) => a.order - b.order)
      .filter((module) => isLegacyVisible(module, legacyRole))
      .map((module) => ({
        ...module,
        items: [...module.items]
          .sort((a, b) => a.order - b.order)
          .filter((item) => item.navigationStatus !== "hidden" && isLegacyVisible(item, legacyRole)),
      }))
      .filter((module) => module.items.length > 0);
  }

  function findActiveEntry(modules, pathname) {
    const currentRoute = normalizeRoute(pathname);
    for (const module of modules) {
      const item = module.items.find((candidate) => candidate.target?.href && (
        normalizeRoute(candidate.target.href) === currentRoute ||
        (candidate.id === "quote-draft" && currentRoute === "quick-quote")
      ));
      if (item) return { module, item, currentRoute };
    }
    return { module: null, item: null, currentRoute };
  }

  function resolveInitialExpanded(modules, active, savedExpanded) {
    return active.module?.id || (modules.some((module) => module.id === savedExpanded) ? savedExpanded : modules[0]?.id || "");
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function renderItem(item, isActive) {
    const label = escapeHtml(item.label);
    if (!validStatuses.has(item.navigationStatus)) return "";
    if (item.navigationStatus === "planned") {
      return `<li><span class="zot-page zot-page--planned" aria-disabled="true" title="Planned"><span>${label}</span><span class="zot-status zot-status--planned">Planned</span></span></li>`;
    }
    const legacy = item.navigationStatus === "deprecated" ? '<span class="zot-status zot-status--legacy">Legacy</span>' : "";
    const beta = item.navigationStatus === "beta" ? '<span class="zot-status zot-status--beta">Beta</span>' : "";
    return `<li><a class="zot-page${isActive ? " zot-page--active" : ""}${item.navigationStatus === "deprecated" ? " zot-page--deprecated" : ""}" href="${escapeHtml(item.target.href)}"${isActive ? ' aria-current="page"' : ""}><span>${label}</span>${beta}${legacy}</a></li>`;
  }

  function renderModules(modules, active, expandedId) {
    return modules.map((module) => {
      const expanded = module.id === expandedId;
      const renderEntry = (item) => {
        if (item.id !== "variables") return renderItem(item, active.item?.id === item.id);
        const selected = new URLSearchParams(window.location?.search).get("block");
        const block = NAV.engineAliases?.[selected] || (Object.hasOwn(NAV.engineBlocks, selected) ? selected : "all");
        return Object.entries(NAV.engineBlocks).map(([key, label]) => renderItem({
          ...item, label, navigationStatus: "active",
          target: { href: key === "all" ? "variables.html" : "variables.html?block=" + key }
        }, active.item?.id === item.id && key === block)).join("");
      };
      const tools = module.id === "engine" ? module.items.filter(item => item.id !== "variables") : [];
      const items = tools.length
        ? module.items.filter(item => item.id === "variables").map(renderEntry).join("") +
          `<li style="border-top:1px solid #ffffff24;margin-top:8px;padding-top:6px"><details ${tools.some(item => item.id === active.item?.id) ? "open" : ""}><summary class="zot-page" style="cursor:pointer">Additional tools</summary><ul>${tools.map(renderEntry).join("")}</ul></details></li>`
        : module.items.map(renderEntry).join("");
      return `<section class="zot-module" data-module="${escapeHtml(module.id)}"><button class="zot-module__toggle" type="button" data-module-toggle="${escapeHtml(module.id)}" aria-expanded="${expanded}" aria-controls="zot-items-${escapeHtml(module.id)}"><i data-lucide="${escapeHtml(module.icon)}" class="zot-module__icon" aria-hidden="true"></i><span class="zot-module__label">${escapeHtml(module.label)}</span><i data-lucide="chevron-right" class="zot-module__chevron" aria-hidden="true"></i></button><ul id="zot-items-${escapeHtml(module.id)}" class="zot-pages"${expanded ? "" : " hidden"}>${items}</ul></section>`;
    }).join("");
  }

  function styleText() {
    return `
      :root { --zot-sidebar-width: 232px; --zot-navy: #203241; --zot-navy-deep: #172835; --zot-navy-hover: #2a4051; --zot-navy-active: #314c60; --zot-teal: #22b8c3; }
      #sidebar .zot-sidebar { position: fixed; inset: 0 auto 0 0; z-index: 40; width: var(--zot-sidebar-width); height: 100vh; display: grid; grid-template-rows: 72px minmax(0, 1fr) auto; color: #d8e1e7; background: var(--zot-navy); box-shadow: 12px 0 30px rgba(15, 23, 42, .12); }
      .zot-brand { display: flex; align-items: center; gap: 10px; min-width: 0; padding: 13px 14px; border-bottom: 1px solid rgba(255,255,255,.11); }
      .zot-brand img { width: 34px; height: 34px; flex: 0 0 auto; border-radius: 7px; }
      .zot-brand strong, .zot-brand small { display: block; white-space: nowrap; }
      .zot-brand strong { color: #fff; font-size: 15px; line-height: 1.2; letter-spacing: .01em; }
      .zot-brand small { margin-top: 3px; color: #9fb0bc; font-size: 9px; font-weight: 700; line-height: 1.2; letter-spacing: .08em; text-transform: uppercase; }
      .zot-module-list { overflow-y: auto; padding: 9px 8px 14px; scrollbar-width: thin; scrollbar-color: #718493 transparent; overscroll-behavior: contain; }
      .zot-module { margin-bottom: 2px; }
      .zot-module__toggle { width: 100%; height: 36px; display: flex; align-items: center; gap: 9px; border: 0; border-radius: 6px; padding: 0 9px; color: #edf3f6; background: transparent; cursor: pointer; text-align: left; font-size: 12px; font-weight: 600; }
      .zot-module__toggle:hover { background: var(--zot-navy-hover); }
      .zot-module__toggle[aria-expanded="true"] { background: #2d4659; color: #fff; }
      .zot-module__toggle:focus-visible, .zot-page:focus-visible, .zot-utility a:focus-visible, .zot-utility button:focus-visible, .smartquote-menu-toggle:focus-visible, .smartquote-sidebar-backdrop:focus-visible { outline: 2px solid #75e1e8; outline-offset: -2px; }
      .zot-module__icon { width: 16px; height: 16px; flex: 0 0 auto; color: #b9c8d1; }
      .zot-module__label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .zot-module__chevron { width: 14px; height: 14px; margin-left: auto; transition: transform 150ms ease; }
      .zot-module__toggle[aria-expanded="true"] .zot-module__chevron { transform: rotate(90deg); }
      .zot-pages { margin: 3px 0 6px; padding: 0; list-style: none; }
      .zot-pages[hidden] { display: none; }
      .zot-pages summary::after { content: "+"; margin-left: auto; }
      .zot-pages details[open] summary::after { content: "−"; }
      .zot-page { min-height: 32px; margin: 1px 0 1px 25px; padding: 6px 7px 6px 12px; display: flex; align-items: center; gap: 6px; border-radius: 5px; color: #cdd9e0; text-decoration: none; font-size: 11.5px; line-height: 1.25; }
      .zot-page:hover { color: #fff; background: rgba(255,255,255,.07); }
      .zot-page--active { position: relative; color: #fff; background: var(--zot-navy-active); font-weight: 700; }
      .zot-page--active::before { content: ""; position: absolute; inset: 4px auto 4px 0; width: 3px; border-radius: 3px; background: var(--zot-teal); }
      .zot-page--planned { color: #81929e; cursor: default; }
      .zot-page--deprecated { color: #9aabb6; }
      .zot-status { margin-left: auto; flex: 0 0 auto; font-size: 8.5px; font-weight: 750; letter-spacing: .02em; }
      .zot-status--beta { padding: 1px 4px; border-radius: 3px; color: #76e4eb; background: #125b65; }
      .zot-status--planned { color: #81929e; font-style: italic; font-weight: 600; }
      .zot-status--legacy { color: #bdc7cd; }
      .zot-utility { padding: 8px; border-top: 1px solid rgba(255,255,255,.12); background: var(--zot-navy-deep); }
      .zot-utility a, .zot-utility button, .zot-utility__disabled { width: 100%; min-height: 32px; display: flex; align-items: center; gap: 9px; border: 0; border-radius: 5px; padding: 0 9px; color: #dce5ea; background: transparent; text-align: left; text-decoration: none; font-size: 11.5px; cursor: pointer; }
      .zot-utility a:hover, .zot-utility button:hover { color: #fff; background: var(--zot-navy-hover); }
      .zot-utility__disabled { color: #80919c; cursor: default; }
      .zot-utility i, .zot-utility svg { width: 15px; height: 15px; flex: 0 0 auto; }
      #sidebar + main { margin-left: var(--zot-sidebar-width) !important; width: calc(100% - var(--zot-sidebar-width)) !important; min-width: 0; }
      .smartquote-menu-toggle, .smartquote-sidebar-backdrop { display: none; }
      @media (max-width: 1279px) {
        #sidebar + main { margin-left: 0 !important; width: 100% !important; }
        #sidebar .zot-sidebar { z-index: 60; transform: translateX(-100%); transition: transform 160ms ease; box-shadow: 16px 0 40px rgba(15,23,42,.28); }
        body.smartquote-sidebar-open { overflow: hidden; }
        body.smartquote-sidebar-open #sidebar .zot-sidebar { transform: translateX(0); }
        .smartquote-menu-toggle { width: 2.5rem; height: 2.5rem; display: inline-flex; align-items: center; justify-content: center; flex: 0 0 auto; border: 1px solid #cbd5e1; border-radius: .75rem; color: #334155; background: #fff; }
        .smartquote-sidebar-backdrop { position: fixed; inset: 0; z-index: 50; border: 0; background: rgba(15,23,42,.42); }
        body.smartquote-sidebar-open .smartquote-sidebar-backdrop { display: block; }
        main > header, .topbar { padding-left: 1rem !important; padding-right: 1rem !important; gap: .75rem; }
        main > header > :last-child, .topbar > :last-child { flex-wrap: wrap; justify-content: flex-end; }
      }
      @media (max-width: 767px) {
        main > header, .topbar { min-height: 4rem; height: auto !important; align-items: flex-start !important; padding-top: .75rem !important; padding-bottom: .75rem !important; }
        main > header h2, .topbar h2 { font-size: 1rem !important; line-height: 1.35 !important; }
        main > header a, main > header button, .topbar a, .topbar button { white-space: nowrap; }
      }
      @media (max-height: 680px) { #sidebar .zot-sidebar { grid-template-rows: 60px minmax(0,1fr) auto; } .zot-brand { padding-block: 8px; } .zot-utility a, .zot-utility button, .zot-utility__disabled { min-height: 29px; } }
      @media (prefers-reduced-motion: reduce) { #sidebar .zot-sidebar, .zot-module__chevron { transition: none; } }
    `;
  }

  function init(options = {}) {
    const documentValue = options.document || window.document;
    const root = documentValue.getElementById("sidebar");
    if (!root || root.dataset.navigationReady === "true") return null;

    const role = options.legacyRole || resolveLegacyRole(options.location || window.location, options.storage || window.localStorage);
    const isAdminSession = role === "admin";
    const modules = visibleModules(NAV, role);
    const active = findActiveEntry(modules, (options.location || window.location).pathname);
    const storage = options.storage || window.localStorage;
    const savedExpanded = storage?.getItem(NAV.storageKey);
    const initialExpanded = resolveInitialExpanded(modules, active, savedExpanded);

    root.innerHTML = `<aside class="zot-sidebar" aria-label="Operational Tower navigation"><header class="zot-brand"><img src="assets/favicon-32.png" alt="" /><span><strong>Zaberman</strong><small>Operational Tower</small></span></header><nav class="zot-module-list" aria-label="Business modules">${renderModules(modules, active, initialExpanded)}</nav><footer class="zot-utility"><span class="zot-utility__disabled" aria-disabled="true" title="Planned"><i data-lucide="circle-help" aria-hidden="true"></i>Help</span>${isAdminSession ? '<button id="adminLogout" type="button"><i data-lucide="log-out" aria-hidden="true"></i>Sign Out</button>' : '<a href="admin-login.html"><i data-lucide="shield-check" aria-hidden="true"></i>Admin Login</a>'}<a href="https://yarsuleimenov-code.github.io/lean-ideas-v2/" target="_blank" rel="noopener noreferrer"><i data-lucide="message-square-warning" aria-hidden="true"></i>Report an Issue</a></footer></aside>`;
    root.dataset.navigationReady = "true";

    const style = documentValue.createElement("style");
    style.dataset.operationalTowerNavigation = "true";
    style.textContent = styleText();
    documentValue.head.appendChild(style);

    root.addEventListener("click", (event) => {
      const toggle = event.target.closest?.("[data-module-toggle]");
      if (toggle) {
        const targetId = toggle.dataset.moduleToggle;
        const currentlyExpanded = toggle.getAttribute("aria-expanded") === "true";
        const activeModuleId = active.module?.id;
        const nextId = currentlyExpanded && targetId !== activeModuleId ? "" : targetId;
        root.querySelectorAll("[data-module-toggle]").forEach((button) => {
          const expanded = button.dataset.moduleToggle === nextId;
          button.setAttribute("aria-expanded", String(expanded));
          documentValue.getElementById(button.getAttribute("aria-controls"))?.toggleAttribute("hidden", !expanded);
        });
        if (nextId) storage?.setItem(NAV.storageKey, nextId);
        else storage?.removeItem(NAV.storageKey);
      }
      if (event.target.closest?.("a")) documentValue.body.classList.remove("smartquote-sidebar-open");
    });

    const backdrop = documentValue.createElement("button");
    backdrop.type = "button";
    backdrop.className = "smartquote-sidebar-backdrop";
    backdrop.setAttribute("aria-label", "Close navigation");
    documentValue.body.appendChild(backdrop);
    backdrop.addEventListener("click", () => documentValue.body.classList.remove("smartquote-sidebar-open"));

    const firstHeader = documentValue.querySelector("main > header, .topbar");
    if (firstHeader) {
      const menuButton = documentValue.createElement("button");
      menuButton.type = "button";
      menuButton.className = "smartquote-menu-toggle";
      menuButton.setAttribute("aria-label", "Open navigation");
      menuButton.innerHTML = '<i data-lucide="menu" class="w-5 h-5" aria-hidden="true"></i>';
      firstHeader.prepend(menuButton);
      menuButton.addEventListener("click", () => documentValue.body.classList.toggle("smartquote-sidebar-open"));
    }

    documentValue.addEventListener("keydown", (event) => {
      if (event.key === "Escape") documentValue.body.classList.remove("smartquote-sidebar-open");
    });

    documentValue.getElementById("adminLogout")?.addEventListener("click", async () => {
      try { await fetch("/api/admin/logout", { method: "POST" }); }
      finally {
        window.localStorage.setItem("zabermanUserRole", "basic");
        window.location.assign("index.html");
      }
    });

    if (isAdminSession && !options.skipSessionCheck) {
      fetch("/api/admin/session")
        .then((response) => response.ok ? response.json() : { isAdmin: false })
        .then((session) => {
          if (!session.isAdmin) {
            window.localStorage.setItem("zabermanUserRole", "basic");
            window.location.reload();
          }
        })
        .catch(() => {});
    }

    if (window.lucide) window.lucide.createIcons();
    return { role, modules, active, expandedModuleId: initialExpanded };
  }

  window.OperationalTowerNavigationRuntime = {
    init,
    normalizeRoute,
    resolveLegacyRole,
    visibleModules,
    findActiveEntry,
    resolveInitialExpanded,
    renderItem,
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => init(), { once: true });
  else init();
})();
