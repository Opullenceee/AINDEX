/* ============================================================
   AINDEX: Router
   Each detail page includes this file once. It looks for a
   handful of container ids and, if present, populates them from
   the data layer using the ?id= query param.
   ============================================================ */
(function () {
  const qs = window.AINDEX_UI.qs;
  const A = window.AINDEX;
  const UI = window.AINDEX_UI;

  function listOrUnspecified(arr) {
    return arr && arr.length ? arr.map((x) => String(x).charAt(0).toUpperCase() + String(x).slice(1)).join(", ") : "-";
  }
  function boolLabel(v) { return v ? "Yes" : "No"; }
  function notFound(container, kind) {
    container.innerHTML = `<div class="empty-state"><h3>${kind} not found</h3><p>This entry may have been removed or the link is out of date.</p></div>`;
  }

  /* ---------------- tool.html ---------------- */
  (function toolPage() {
    const container = document.getElementById("tool-detail");
    if (!container) return;
    const id = qs("id");
    const p = id && A.getProduct(id);
    if (!p) { notFound(container, "Tool"); return; }
    document.title = `${p.name} | AINDEX`;
    A.pushRecentlyViewed(p.id);

    const fav = A.isFavorite(p.id);
    container.innerHTML = `
      <div class="breadcrumbs wrap">
        <a href="${UI.withRoot("index.html")}">AINDEX</a> / <a href="${UI.withRoot("pages/discover.html")}">Discover</a> / ${p.name}
      </div>
      <div class="wrap">
        <div class="detail-header">
          <div class="detail-logo">${UI.entityLogo(p)}</div>
          <div class="detail-title-block">
            <h1>${p.name}</h1>
            <div class="detail-company">by <a href="${UI.withRoot("pages/provider.html")}?id=${p.providerId || ""}">${p.company}</a></div>
            <div class="badge-row" style="margin-top:12px;">
              <span class="tag">${p.pricing}</span>
              ${p.api ? '<span class="tag">API</span>' : ''}
              ${p.openSource ? '<span class="tag on">Open Source</span>' : ''}
              ${p.local ? '<span class="tag">Runs Locally</span>' : ''}
            </div>
          </div>
          <div class="detail-actions">
            <a class="btn btn-primary" href="${p.website}" target="_blank" rel="noopener">Visit Website</a>
            <button class="btn btn-glass" id="fav-toggle">${fav ? "Saved" : "Save"}</button>
            <button class="btn btn-ghost" id="compare-add">Compare</button>
          </div>
        </div>

        <div class="detail-grid">
          <div>
            <div class="detail-block">
              <h3>Overview</h3>
              <p>${p.description}</p>
            </div>
            <div class="detail-block">
              <h3>Capabilities</h3>
              <ul class="detail-list">${(p.tasks || []).map((t) => `<li>${t}</li>`).join("")}</ul>
            </div>
            <div class="detail-block">
              <h3>Best For</h3>
              <ul class="detail-list">${(p.bestFor || []).map((t) => `<li>${t}</li>`).join("")}</ul>
            </div>
            <div class="detail-block">
              <h3>Strengths</h3>
              <ul class="detail-list">${(p.strengths || []).map((t) => `<li>${t}</li>`).join("")}</ul>
            </div>
            ${p.models && p.models.length ? `
            <div class="detail-block">
              <h3>Models</h3>
              ${p.models.map((mid) => {
                const m = A.getModel(mid);
                return m ? `<div class="related-row"><div class="card-logo">${UI.entityLogo(m)}</div><div><div class="related-row-title"><a href="${UI.withRoot("pages/model.html")}?id=${m.id}">${m.name}</a></div><div class="related-row-sub">${(A.getProvider(m.provider) || {}).name || m.provider}</div></div></div>` : "";
              }).join("")}
            </div>` : ""}
          </div>
          <div>
            <div class="sidebar-card">
              <div class="spec-row"><span>Type</span><span>${listOrUnspecified(p.type)}</span></div>
              <div class="spec-row"><span>Category</span><span>${listOrUnspecified(p.categories.map(A.categoryName))}</span></div>
              <div class="spec-row"><span>Input</span><span>${listOrUnspecified(p.input)}</span></div>
              <div class="spec-row"><span>Output</span><span>${listOrUnspecified(p.output)}</span></div>
              <div class="spec-row"><span>Pricing</span><span>${p.pricing}</span></div>
              <div class="spec-row"><span>Free Tier</span><span>${boolLabel(p.freeTier)}</span></div>
              <div class="spec-row"><span>API</span><span>${p.api ? (p.apiType || "Available") : "Not available"}</span></div>
              <div class="spec-row"><span>Open Source</span><span>${boolLabel(p.openSource)}</span></div>
              <div class="spec-row"><span>Runs Locally</span><span>${boolLabel(p.local)}</span></div>
              <div class="spec-row"><span>Platforms</span><span>${listOrUnspecified(p.platforms)}</span></div>
              <div class="spec-row"><span>Last Verified</span><span>${p.lastVerified || "Not recorded"}</span></div>
            </div>
            <div class="sidebar-card">
              <h3 style="font-size:13px;color:var(--text-faint);margin-bottom:10px;">Links</h3>
              <div class="spec-row"><span>Website</span><span><a href="${p.website}" target="_blank" rel="noopener">Visit ↗</a></span></div>
              ${p.documentation ? `<div class="spec-row"><span>Docs</span><span><a href="${p.documentation}" target="_blank" rel="noopener">View ↗</a></span></div>` : ""}
              ${p.github ? `<div class="spec-row"><span>GitHub</span><span><a href="${p.github}" target="_blank" rel="noopener">View ↗</a></span></div>` : ""}
            </div>
            <div class="sidebar-card">
              <h3 style="font-size:13px;color:var(--text-faint);margin-bottom:10px;">Related Tools</h3>
              <div id="related-tools"></div>
            </div>
          </div>
        </div>
      </div>
    `;

    const related = A.relatedProducts(p, 5);
    document.getElementById("related-tools").innerHTML = related.length
      ? related.map((r) => `<div class="related-row"><div class="card-logo">${UI.entityLogo(r)}</div><div><div class="related-row-title"><a href="${UI.withRoot("pages/tool.html")}?id=${r.id}">${r.name}</a></div><div class="related-row-sub">${r.company}</div></div></div>`).join("")
      : `<p style="font-size:13px;color:var(--text-faint);">No related tools yet.</p>`;

    document.getElementById("fav-toggle").addEventListener("click", (e) => {
      const active = A.toggleFavorite(p.id);
      e.target.textContent = active ? "Saved" : "Save";
      UI.showToast(active ? "Saved to My AINDEX" : "Removed from My AINDEX");
    });
    document.getElementById("compare-add").addEventListener("click", () => {
      A.addToCompare(p.id);
      UI.showToast("Added to comparison");
    });
  })();

  /* ---------------- model.html ---------------- */
  (function modelPage() {
    const container = document.getElementById("model-detail");
    if (!container) return;
    const id = qs("id");
    const m = id && A.getModel(id);
    if (!m) { notFound(container, "Model"); return; }
    document.title = `${m.name} | AINDEX`;
    const provider = A.getProvider(m.provider);
    const usedBy = A.productsUsingModel(m.id);

    container.innerHTML = `
      <div class="breadcrumbs wrap"><a href="${UI.withRoot("index.html")}">AINDEX</a> / Models / ${m.name}</div>
      <div class="wrap">
        <div class="detail-header">
          <div class="detail-logo">${UI.entityLogo(m)}</div>
          <div class="detail-title-block">
            <h1>${m.name}</h1>
            <div class="detail-company">${provider ? `by <a href="${UI.withRoot("pages/provider.html")}?id=${provider.id}">${provider.name}</a>` : "Provider not specified"}</div>
            <div class="badge-row" style="margin-top:12px;">
              <span class="tag">${m.type}</span>
              ${m.openSource ? '<span class="tag on">Open Source</span>' : ''}
              ${m.local ? '<span class="tag">Runs Locally</span>' : ''}
              ${m.apiAvailable ? '<span class="tag">API Available</span>' : ''}
            </div>
          </div>
          <div class="detail-actions">
            ${m.website ? `<a class="btn btn-primary" href="${m.website}" target="_blank" rel="noopener">Visit Website</a>` : ""}
          </div>
        </div>
        <div class="detail-grid">
          <div>
            <div class="detail-block"><h3>Overview</h3><p>${m.description}</p></div>
            <div class="detail-block">
              <h3>Products Using This Model</h3>
              ${usedBy.length ? usedBy.map((r) => `<div class="related-row"><div class="card-logo">${UI.entityLogo(r)}</div><div><div class="related-row-title"><a href="${UI.withRoot("pages/tool.html")}?id=${r.id}">${r.name}</a></div><div class="related-row-sub">${r.company}</div></div></div>`).join("") : `<p style="font-size:13px;color:var(--text-faint);">No indexed products reference this model yet.</p>`}
            </div>
          </div>
          <div>
            <div class="sidebar-card">
              <div class="spec-row"><span>Family</span><span>${m.family || "-"}</span></div>
              <div class="spec-row"><span>Modalities</span><span>${listOrUnspecified(m.modalities)}</span></div>
              <div class="spec-row"><span>Context Window</span><span>${m.contextWindow || "Not disclosed"}</span></div>
              <div class="spec-row"><span>License</span><span>${m.license || "Not disclosed"}</span></div>
              <div class="spec-row"><span>Open Source</span><span>${boolLabel(m.openSource)}</span></div>
              <div class="spec-row"><span>Runs Locally</span><span>${boolLabel(m.local)}</span></div>
              <div class="spec-row"><span>API Available</span><span>${boolLabel(m.apiAvailable)}</span></div>
            </div>
            <div class="sidebar-card">
              <h3 style="font-size:13px;color:var(--text-faint);margin-bottom:10px;">Related Models</h3>
              ${A.MODELS.filter((x) => x.id !== m.id && x.provider === m.provider).slice(0, 4).map((r) => `<div class="related-row"><div class="card-logo">${UI.entityLogo(r)}</div><div><div class="related-row-title"><a href="${UI.withRoot("pages/model.html")}?id=${r.id}">${r.name}</a></div></div></div>`).join("") || `<p style="font-size:13px;color:var(--text-faint);">No related models found.</p>`}
            </div>
          </div>
        </div>
      </div>
    `;
  })();

  /* ---------------- provider.html ---------------- */
  (function providerPage() {
    const container = document.getElementById("provider-detail");
    if (!container) return;
    const id = qs("id");
    const prov = id && A.getProvider(id);
    if (!prov) { notFound(container, "Provider"); return; }
    document.title = `${prov.name} | AINDEX`;
    const products = A.productsByProvider(prov.id);
    const models = A.modelsByProvider(prov.id);

    container.innerHTML = `
      <div class="breadcrumbs wrap"><a href="${UI.withRoot("index.html")}">AINDEX</a> / Providers / ${prov.name}</div>
      <div class="wrap">
        <div class="detail-header">
          <div class="detail-logo">${UI.entityLogo(prov)}</div>
          <div class="detail-title-block">
            <h1>${prov.name}</h1>
            <div class="detail-company">${prov.api ? "Provides a developer API" : "No public API listed"}</div>
          </div>
          <div class="detail-actions">
            <a class="btn btn-primary" href="${prov.website}" target="_blank" rel="noopener">Visit Website</a>
          </div>
        </div>
        <div class="detail-grid">
          <div>
            <div class="detail-block"><h3>Overview</h3><p>${prov.description}</p></div>
            <div class="detail-block">
              <h3>Products (${products.length})</h3>
              <div class="grid cols-4" id="provider-products"></div>
            </div>
            ${models.length ? `<div class="detail-block"><h3>Models</h3>${models.map((m) => `<div class="related-row"><div class="card-logo">${UI.entityLogo(m)}</div><div><div class="related-row-title"><a href="${UI.withRoot("pages/model.html")}?id=${m.id}">${m.name}</a></div></div></div>`).join("")}</div>` : ""}
          </div>
          <div>
            <div class="sidebar-card">
              <div class="spec-row"><span>API</span><span>${boolLabel(prov.api)}</span></div>
              <div class="spec-row"><span>Docs</span><span>${prov.documentation ? `<a href="${prov.documentation}" target="_blank" rel="noopener">View ↗</a>` : "Link unavailable"}</span></div>
              <div class="spec-row"><span>GitHub</span><span>${prov.github ? `<a href="${prov.github}" target="_blank" rel="noopener">View ↗</a>` : "Link unavailable"}</span></div>
              <div class="spec-row"><span>Categories</span><span>${listOrUnspecified((prov.categories || []).map(A.categoryName))}</span></div>
            </div>
          </div>
        </div>
      </div>
    `;
    UI.renderCardGrid(document.getElementById("provider-products"), products, "No indexed products from this provider yet.");
  })();

  /* ---------------- category.html ---------------- */
  (function categoryPage() {
    const container = document.getElementById("category-detail");
    if (!container) return;
    const id = qs("id");
    const cat = id && A.getCategory(id);
    if (!cat) { notFound(container, "Category"); return; }
    document.title = `${cat.name} | AINDEX`;
    const products = A.productsByCategory(cat.id);
    const related = A.CATEGORIES.filter((c) => c.group === cat.group && c.id !== cat.id).slice(0, 6);

    container.innerHTML = `
      <div class="breadcrumbs wrap"><a href="${UI.withRoot("index.html")}">AINDEX</a> / <a href="${UI.withRoot("pages/categories.html")}">Categories</a> / ${cat.name}</div>
      <div class="wrap" style="padding:32px 0 0;">
        <h1 class="serif" style="font-size:clamp(30px,4.5vw,52px);">${cat.name}</h1>
        <p class="section-sub" style="margin-top:14px;max-width:640px;">${cat.description}</p>
      </div>
      <div class="wrap" style="margin-top:32px;">
        <div class="discover-toolbar">
          <span class="result-count">${products.length} result${products.length === 1 ? "" : "s"}</span>
          <a class="btn btn-glass btn-sm" href="${UI.withRoot("pages/discover.html")}?category=${cat.id}">Search within category</a>
        </div>
        <div class="grid" id="category-grid"></div>
      </div>
      ${related.length ? `
      <div class="wrap" style="margin-top:56px;">
        <h3 style="font-size:13px;color:var(--text-faint);margin-bottom:16px;">Related Categories</h3>
        <div class="pill-scroll">${related.map((c) => `<span class="tag" data-goto-category="${c.id}">${c.name}</span>`).join("")}</div>
      </div>` : ""}
    `;
    UI.renderCardGrid(document.getElementById("category-grid"), products, "No AI tools are indexed in this category yet.");
    container.querySelectorAll("[data-goto-category]").forEach((el) => {
      el.addEventListener("click", () => { location.href = UI.withRoot("pages/category.html") + "?id=" + el.getAttribute("data-goto-category"); });
    });
  })();

  /* ---------------- favorites.html ---------------- */
  (function favoritesPage() {
    const container = document.getElementById("favorites-grid");
    if (!container) return;
    const recentContainer = document.getElementById("recent-grid");
    const favs = A.getFavorites().map(A.getProduct).filter(Boolean);
    UI.renderCardGrid(container, favs, "You haven't saved anything yet. Explore AINDEX and bookmark tools you want to remember.");
    if (recentContainer) {
      const recent = A.getRecentlyViewed().map(A.getProduct).filter(Boolean);
      UI.renderCardGrid(recentContainer, recent, "Tools you view will show up here.");
    }
  })();
})();
