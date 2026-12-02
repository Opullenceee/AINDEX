/* ============================================================
   AINDEX: Discover page filters
   Renders the filter sidebar/drawer from data, reads state from
   the query string, and re-renders the grid on every change.
   ============================================================ */
(function () {
  const root = document.getElementById("discover-app");
  if (!root) return;

  const TYPE_OPTIONS = ["website","tool","model","api","agent","platform","open-source","local-ai"];
  const TYPE_LABELS = { website: "Website", tool: "Tool", model: "Model", api: "API", agent: "Agent", platform: "Platform", "open-source": "Open Source", "local-ai": "Local AI" };
  const PRICING_OPTIONS = ["Free","Freemium","Premium"];
  const DEPLOYMENT_OPTIONS = ["Cloud","Local","Self-hosted"];
  const INPUT_OPTIONS = ["Text","Image","Video","Audio","Files","Code","Data","Voice"];
  const OUTPUT_OPTIONS = ["Text","Image","Video","Audio","Code","Data","3D","Voice"];
  const PLATFORM_OPTIONS = ["Web","Windows","macOS","Linux","iOS","Android","API"];
  const SORT_OPTIONS = [
    ["relevance", "Relevance"], ["name", "Name"], ["recently-added", "Recently Added"],
    ["recently-updated", "Recently Updated"], ["category", "Category"],
    ["open-source", "Open Source"], ["api-available", "API Available"],
  ];

  const params = new URLSearchParams(location.search);
  const collectionId = params.get("collection") || "";
  const state = {
    q: params.get("q") || "",
    category: params.get("category") || "",
    type: (params.get("type") || "").split(",").filter(Boolean),
    pricing: (params.get("pricing") || "").split(",").filter(Boolean),
    openSource: params.get("openSource") === "1",
    api: params.get("api") || "",
    deployment: (params.get("deployment") || "").split(",").filter(Boolean),
    input: (params.get("input") || "").split(",").filter(Boolean),
    output: (params.get("output") || "").split(",").filter(Boolean),
    platform: (params.get("platform") || "").split(",").filter(Boolean),
    sort: params.get("sort") || "relevance",
  };

  function checkboxGroup(name, options, selected, labelFn) {
    return options.map((opt) => {
      const id = `${name}-${opt}`.replace(/\s+/g, "-");
      const checked = selected.includes(opt) ? "checked" : "";
      return `<label class="filter-option" for="${id}">
        <input type="checkbox" id="${id}" data-group="${name}" value="${opt}" ${checked}/>
        ${labelFn ? labelFn(opt) : opt}
      </label>`;
    }).join("");
  }

  function renderSidebarHTML() {
    const categoryOptions = window.AINDEX.CATEGORIES
      .map((c) => `<option value="${c.id}" ${state.category === c.id ? "selected" : ""}>${c.name}</option>`)
      .join("");

    return `
      <div class="filter-group">
        <h5>Category</h5>
        <select id="filter-category" class="field-select">
          <option value="">All categories</option>
          ${categoryOptions}
        </select>
      </div>
      <div class="filter-group">
        <h5>Type</h5>
        ${checkboxGroup("type", TYPE_OPTIONS, state.type, (o) => TYPE_LABELS[o])}
      </div>
      <div class="filter-group">
        <h5>Pricing</h5>
        ${checkboxGroup("pricing", PRICING_OPTIONS, state.pricing)}
      </div>
      <div class="filter-group">
        <h5>Open Source</h5>
        <label class="filter-option" for="filter-open-source">
          <input type="checkbox" id="filter-open-source" ${state.openSource ? "checked" : ""}/> Yes only
        </label>
      </div>
      <div class="filter-group">
        <h5>API</h5>
        <label class="filter-option"><input type="radio" name="api" value="" ${state.api === "" ? "checked" : ""}/> Any</label>
        <label class="filter-option"><input type="radio" name="api" value="yes" ${state.api === "yes" ? "checked" : ""}/> Available</label>
        <label class="filter-option"><input type="radio" name="api" value="no" ${state.api === "no" ? "checked" : ""}/> Not available</label>
      </div>
      <div class="filter-group">
        <h5>Deployment</h5>
        ${checkboxGroup("deployment", DEPLOYMENT_OPTIONS, state.deployment)}
      </div>
      <div class="filter-group">
        <h5>Input</h5>
        ${checkboxGroup("input", INPUT_OPTIONS, state.input)}
      </div>
      <div class="filter-group">
        <h5>Output</h5>
        ${checkboxGroup("output", OUTPUT_OPTIONS, state.output)}
      </div>
      <div class="filter-group">
        <h5>Platform</h5>
        ${checkboxGroup("platform", PLATFORM_OPTIONS, state.platform)}
      </div>
      <a href="#" class="filter-clear" id="filter-clear-all">Clear all filters</a>
    `;
  }

  function currentFilters() {
    return {
      category: state.category || null,
      type: state.type,
      pricing: state.pricing,
      openSource: state.openSource || null,
      api: state.api || null,
      deployment: state.deployment,
      input: state.input,
      output: state.output,
      platform: state.platform,
    };
  }

  function syncURL() {
    const p = new URLSearchParams();
    if (state.q) p.set("q", state.q);
    if (state.category) p.set("category", state.category);
    if (state.type.length) p.set("type", state.type.join(","));
    if (state.pricing.length) p.set("pricing", state.pricing.join(","));
    if (state.openSource) p.set("openSource", "1");
    if (state.api) p.set("api", state.api);
    if (state.deployment.length) p.set("deployment", state.deployment.join(","));
    if (state.input.length) p.set("input", state.input.join(","));
    if (state.output.length) p.set("output", state.output.join(","));
    if (state.platform.length) p.set("platform", state.platform.join(","));
    if (state.sort && state.sort !== "relevance") p.set("sort", state.sort);
    const qs = p.toString();
    history.replaceState(null, "", location.pathname + (qs ? "?" + qs : ""));
  }

  function render() {
    syncURL();
    let list = window.AINDEX.searchProducts(state.q);
    if (collectionId) {
      const col = window.AINDEX.getCollection(collectionId);
      const idSet = new Set(col ? col.productIds : []);
      list = list.filter((p) => idSet.has(p.id));
    }
    list = window.AINDEX.filterProducts(list, currentFilters());
    list = window.AINDEX.sortProducts(list, state.sort);

    const grid = document.getElementById("discover-grid");
    const count = document.getElementById("result-count");
    const banner = document.getElementById("collection-banner");
    if (banner) {
      const col = collectionId && window.AINDEX.getCollection(collectionId);
      banner.innerHTML = col ? `Showing the <strong>${col.name}</strong> collection, <a href="${window.AINDEX_UI.withRoot("pages/discover.html")}">clear</a>` : "";
      banner.style.display = col ? "block" : "none";
    }
    if (count) count.textContent = `${list.length} result${list.length === 1 ? "" : "s"}`;
    window.AINDEX_UI.renderCardGrid(grid, list);
  }

  function bindSidebar(sidebarEl) {
    sidebarEl.innerHTML = renderSidebarHTML();

    sidebarEl.querySelector("#filter-category").addEventListener("change", (e) => {
      state.category = e.target.value; render();
    });
    sidebarEl.querySelectorAll('[data-group]').forEach((input) => {
      input.addEventListener("change", () => {
        const group = input.getAttribute("data-group");
        const val = input.value;
        const arr = state[group];
        const idx = arr.indexOf(val);
        if (input.checked && idx === -1) arr.push(val);
        if (!input.checked && idx > -1) arr.splice(idx, 1);
        render();
      });
    });
    sidebarEl.querySelector("#filter-open-source").addEventListener("change", (e) => {
      state.openSource = e.target.checked; render();
    });
    sidebarEl.querySelectorAll('input[name="api"]').forEach((r) => {
      r.addEventListener("change", () => { state.api = r.value; render(); });
    });
    sidebarEl.querySelector("#filter-clear-all").addEventListener("click", (e) => {
      e.preventDefault();
      Object.assign(state, { category: "", type: [], pricing: [], openSource: false, api: "", deployment: [], input: [], output: [], platform: [] });
      bindSidebar(sidebarEl);
      const drawer = document.getElementById("filter-drawer-panel-inner");
      if (drawer) bindSidebar(drawer);
      render();
    });
  }

  function initSortAndSearch() {
    const sortSelect = document.getElementById("sort-select");
    if (sortSelect) {
      sortSelect.innerHTML = SORT_OPTIONS.map(([v, l]) => `<option value="${v}" ${state.sort === v ? "selected" : ""}>${l}</option>`).join("");
      sortSelect.addEventListener("change", (e) => { state.sort = e.target.value; render(); });
    }
    const searchInput = document.getElementById("discover-search-input");
    if (searchInput) {
      searchInput.value = state.q;
      searchInput.addEventListener("input", window.AINDEX_UI.debounce((e) => {
        state.q = e.target.value; render();
      }, 250));
    }
  }

  function initMobileDrawer() {
    const toggle = document.getElementById("filter-drawer-toggle");
    const overlay = document.getElementById("filter-drawer-overlay");
    if (!toggle || !overlay) return;
    const panel = document.getElementById("filter-drawer-panel-inner");
    bindSidebar(panel);
    toggle.addEventListener("click", () => overlay.classList.add("show"));
    overlay.addEventListener("click", (e) => { if (e.target === overlay) overlay.classList.remove("show"); });
    document.getElementById("filter-drawer-close").addEventListener("click", () => overlay.classList.remove("show"));
  }

  const sidebar = document.getElementById("filters-sidebar");
  if (sidebar) bindSidebar(sidebar);
  initSortAndSearch();
  initMobileDrawer();
  render();
})();
