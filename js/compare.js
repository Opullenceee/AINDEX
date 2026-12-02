/* ============================================================
   AINDEX: Compare
   ============================================================ */
(function () {
  const root = document.getElementById("compare-app");
  if (!root) return;

  const FEATURES = [
    { label: "Type", get: (p) => p.type.join(", ") },
    { label: "Category", get: (p) => p.categories.map(window.AINDEX.categoryName).join(", ") },
    { label: "Pricing", get: (p) => p.pricing },
    { label: "Free Tier", get: (p) => (p.freeTier ? "Yes" : "No") },
    { label: "API", get: (p) => (p.api ? "Available" : "Not available") },
    { label: "Open Source", get: (p) => (p.openSource ? "Yes" : "No") },
    { label: "Local", get: (p) => (p.local ? "Yes" : "No") },
    { label: "Input", get: (p) => p.input.join(", ") },
    { label: "Output", get: (p) => p.output.join(", ") },
    { label: "Platforms", get: (p) => p.platforms.join(", ") },
    { label: "Models", get: (p) => (p.models.length ? p.models.map((id) => (window.AINDEX.getModel(id) || { name: id }).name).join(", ") : "Not specified") },
  ];

  function currentProducts() {
    return window.AINDEX.getCompareList().map(window.AINDEX.getProduct).filter(Boolean);
  }

  function renderPicker() {
    const list = currentProducts();
    const picker = document.getElementById("compare-picker");
    const slots = [];
    for (let i = 0; i < 4; i++) {
      const p = list[i];
      if (p) {
        slots.push(`<div class="compare-slot" style="border-style:solid;">
          <div>
            <div style="font-size:13px;">${p.name}</div>
            <a href="#" data-remove="${p.id}" class="compare-remove">Remove</a>
          </div>
        </div>`);
      } else {
        slots.push(`<div class="compare-slot">Add a product to compare</div>`);
      }
    }
    picker.innerHTML = slots.join("");
    picker.querySelectorAll("[data-remove]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        window.AINDEX.removeFromCompare(btn.getAttribute("data-remove"));
        renderAll();
      });
    });
  }

  function renderTable() {
    const list = currentProducts();
    const tableWrap = document.getElementById("compare-table-wrap");
    if (!list.length) {
      tableWrap.innerHTML = `<div class="empty-state"><h3>No products selected</h3><p>Add up to four tools from any product card, or search below, to compare them side by side.</p></div>`;
      return;
    }
    const header = `<tr><th>Feature</th>${list.map((p) => `<th>${p.name}</th>`).join("")}</tr>`;
    const rows = FEATURES.map((f) => `<tr><td class="feature-label">${f.label}</td>${list.map((p) => `<td>${f.get(p)}</td>`).join("")}</tr>`).join("");
    tableWrap.innerHTML = `<div class="compare-scroll"><table class="compare-table"><thead>${header}</thead><tbody>${rows}</tbody></table></div>`;
  }

  function renderAddSearch() {
    const input = document.getElementById("compare-add-input");
    const results = document.getElementById("compare-add-results");
    if (!input) return;
    input.addEventListener("input", window.AINDEX_UI.debounce(() => {
      const q = input.value.trim();
      if (!q) { results.innerHTML = ""; return; }
      const matches = window.AINDEX.searchProducts(q).slice(0, 6);
      results.innerHTML = matches.map((p) => `<button class="tag" data-add="${p.id}" style="cursor:pointer;">+ ${p.name}</button>`).join("") || `<span class="tag">No matches</span>`;
      results.querySelectorAll("[data-add]").forEach((btn) => {
        btn.addEventListener("click", () => {
          window.AINDEX.addToCompare(btn.getAttribute("data-add"));
          input.value = "";
          results.innerHTML = "";
          renderAll();
        });
      });
    }, 200));
  }

  function renderAll() {
    renderPicker();
    renderTable();
  }

  document.getElementById("compare-clear")?.addEventListener("click", () => {
    window.AINDEX.clearCompare();
    renderAll();
  });

  renderAddSearch();
  renderAll();
})();
