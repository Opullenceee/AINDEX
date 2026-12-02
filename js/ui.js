/* ============================================================
   AINDEX: Shared UI
   Injects nav/footer, handles theme, favorites, toasts, mobile
   drawers, scroll-reveal and reusable card rendering.
   ============================================================ */
(function () {
  const inPages = /\/pages\//.test(location.pathname);
  const ROOT = inPages ? "../" : "./";
  window.AINDEX_ROOT = ROOT;

  const NAV_LINKS = [
    { href: "pages/discover.html", label: "Discover" },
    { href: "pages/categories.html", label: "Categories" },
    { href: "pages/models.html", label: "Models" },
    { href: "pages/discover.html?type=tool", label: "Tools" },
    { href: "pages/apis.html", label: "APIs" },
    { href: "pages/agents.html", label: "Agents" },
    { href: "pages/compare.html", label: "Compare" },
    { href: "pages/about.html", label: "About" },
  ];

  function withRoot(href) { return ROOT + href; }

  function logoSvg(size) {
    size = size || 26;
    return `<img class="nav-logo-img" src="${withRoot("favicon.png")}" width="${size}" height="${size}" alt="" aria-hidden="true">`;
  }

  function iconSearch() {
    return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>`;
  }
  function iconMoon() {
    return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
  }
  function iconSun() {
    return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`;
  }
  function iconHeart(active) {
    return `<svg width="16" height="16" viewBox="0 0 24 24" fill="${active ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M12 21s-7.5-4.8-10-9.3C.4 8.4 2 5 5.4 4.4 8 4 10.2 5.4 12 8c1.8-2.6 4-4 6.6-3.6C22 5 23.6 8.4 22 11.7 19.5 16.2 12 21 12 21z"/></svg>`;
  }
  function iconMenu() {
    return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`;
  }
  function iconClose() {
    return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>`;
  }

  function currentPageMatches(href) {
    const clean = href.split("?")[0];
    return location.pathname.endsWith(clean.replace("pages/", "/pages/")) || (clean === "" && location.pathname.endsWith("index.html"));
  }

  function renderNav(active) {
    const el = document.getElementById("site-header");
    if (!el) return;
    const links = NAV_LINKS.map((l) => {
      const isActive = active && l.label.toLowerCase() === active.toLowerCase();
      return `<a href="${withRoot(l.href)}" class="${isActive ? "active" : ""}">${l.label}</a>`;
    }).join("");

    el.innerHTML = `
      <nav class="site-nav">
        <div class="nav-inner">
          <a href="${withRoot("index.html")}" class="nav-logo">${logoSvg(22)}AINDEX</a>
          <div class="nav-links">${links}</div>
          <button class="nav-search" id="nav-search-trigger" aria-label="Search AINDEX">
            ${iconSearch()}<span>Search the AI ecosystem…</span>
          </button>
          <div class="nav-right">
            <button class="icon-btn" id="theme-toggle" aria-label="Toggle theme">${iconMoon()}</button>
            <a class="icon-btn" href="${withRoot("pages/favorites.html")}" aria-label="My AINDEX">${iconHeart(false)}</a>
            <button class="nav-toggle" id="mobile-menu-toggle" aria-label="Open menu">${iconMenu()}</button>
          </div>
        </div>
      </nav>
      <div class="mobile-drawer" id="mobile-drawer">
        <div class="mobile-drawer-head">
          <span class="nav-logo">${logoSvg(20)}AINDEX</span>
          <button class="icon-btn" id="mobile-drawer-close" aria-label="Close menu">${iconClose()}</button>
        </div>
        ${NAV_LINKS.map((l) => `<a href="${withRoot(l.href)}">${l.label}</a>`).join("")}
        <a href="${withRoot("pages/favorites.html")}">My AINDEX</a>
        <a href="${withRoot("pages/submit.html")}">Submit a Tool</a>
      </div>
    `;

    document.getElementById("mobile-menu-toggle").addEventListener("click", () => {
      document.getElementById("mobile-drawer").classList.add("open");
    });
    document.getElementById("mobile-drawer-close").addEventListener("click", () => {
      document.getElementById("mobile-drawer").classList.remove("open");
    });
    document.getElementById("nav-search-trigger").addEventListener("click", () => {
      location.href = withRoot("pages/discover.html");
    });
    initThemeToggle();
  }

  function renderFooter() {
    const el = document.getElementById("site-footer");
    if (!el) return;
    el.innerHTML = `
      <footer class="site-footer">
        <div class="wrap">
          <div class="footer-grid">
            <div class="footer-brand">
              <a href="${withRoot("index.html")}" class="nav-logo">${logoSvg(20)}AINDEX</a>
              <p class="footer-tagline">The AI Index. Explore the AI ecosystem: tools, models, APIs, agents and platforms, organized by what you're trying to do.</p>
            </div>
            <div class="footer-col">
              <h4>Explore</h4>
              <a href="${withRoot("pages/discover.html")}">Discover</a>
              <a href="${withRoot("pages/categories.html")}">Categories</a>
              <a href="${withRoot("pages/discover.html?type=tool")}">Tools</a>
              <a href="${withRoot("pages/compare.html")}">Compare</a>
            </div>
            <div class="footer-col">
              <h4>Ecosystem</h4>
              <a href="${withRoot("pages/apis.html")}">APIs</a>
              <a href="${withRoot("pages/agents.html")}">Agents</a>
              <a href="${withRoot("pages/open-source.html")}">Open Source</a>
              <a href="${withRoot("pages/discover.html?deployment=Local")}">Local AI</a>
            </div>
            <div class="footer-col">
              <h4>AINDEX</h4>
              <a href="${withRoot("pages/about.html")}">About</a>
              <a href="${withRoot("pages/submit.html")}">Submit a Tool</a>
              <a href="#">Privacy</a>
              <a href="#">Terms</a>
            </div>
          </div>
          <div class="footer-bottom">
            <span>© 2026 AINDEX. Explore the AI ecosystem.</span>
            <span>AI information changes quickly, entries are reviewed periodically.</span>
          </div>
        </div>
      </footer>
    `;
  }

  /* ---------------- theme ---------------- */
  function applyTheme(t) {
    if (t === "light") document.documentElement.setAttribute("data-theme", "light");
    else document.documentElement.removeAttribute("data-theme");
  }
  function initThemeToggle() {
    const btn = document.getElementById("theme-toggle");
    if (!btn) return;
    const current = window.AINDEX.getTheme();
    applyTheme(current);
    btn.innerHTML = current === "light" ? iconSun() : iconMoon();
    btn.addEventListener("click", () => {
      const now = window.AINDEX.getTheme() === "light" ? "dark" : "light";
      window.AINDEX.setTheme(now);
      applyTheme(now);
      btn.innerHTML = now === "light" ? iconSun() : iconMoon();
    });
  }
  // Apply any previously saved theme immediately, before nav renders,
  // to avoid a flash of the wrong theme on page load.
  try {
    if (window.AINDEX && window.AINDEX.getTheme() === "light") applyTheme("light");
  } catch (e) { /* data.js not loaded yet, nav render will apply it */ }

  /* ---------------- toast ---------------- */
  let toastTimer = null;
  function showToast(message) {
    let el = document.getElementById("aindex-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "aindex-toast";
      el.className = "toast";
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
  }

  /* ---------------- card rendering ---------------- */
  function initials(name) {
    return name.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  }

  // Resolve a real site icon from the item's explicit logo first, then its website.
  // The favicon endpoint is used as a browser-safe fallback for external sites.
  function entityLogo(item, size) {
    size = size || 128;
    const name = (item?.name || "").replace(/"/g, "&quot;");
    const site = item?.website || "";
    let host = "";
    try { if (site) host = new URL(site, window.location.href).hostname.replace(/^www\./, ""); } catch (_) {}
    // Order: explicit logo -> Google favicon service -> DuckDuckGo icon service -> initials badge.
    let logo = item?.logo || item?.icon || "";
    if (!logo && host) logo = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=${size}`;
    const fallback = initials(item?.name || "");
    if (!logo) return `<div class="card-logo" aria-label="${name}">${fallback}</div>`;
    const alt = host ? `https://icons.duckduckgo.com/ip3/${encodeURIComponent(host)}.ico` : "";
    const onerr = `if(!this.dataset.f&&'${alt}'){this.dataset.f=1;this.src='${alt}'}else{this.style.display='none';this.nextElementSibling.style.display='flex'}`;
    return `<div class="card-logo card-logo-image"><img src="${logo}" alt="${name} logo" loading="lazy" referrerpolicy="no-referrer" onerror="${onerr}"><span style="display:none">${fallback}</span></div>`;
  }

  function pricingTagClass(pricing) {
    return pricing === "Free" || pricing === "Freemium" ? "tag on" : "tag";
  }

  function renderCard(p) {
    const fav = window.AINDEX.isFavorite(p.id);
    const badges = [];
    if (p.freeTier || p.pricing === "Free") badges.push(`<span class="${pricingTagClass(p.pricing)}">${p.pricing}</span>`);
    else badges.push(`<span class="tag">${p.pricing}</span>`);
    if (p.api) badges.push(`<span class="tag">API</span>`);
    if (p.openSource) badges.push(`<span class="tag on">Open Source</span>`);
    if (p.local) badges.push(`<span class="tag">Runs Locally</span>`);

    return `
      <article class="card reveal" data-id="${p.id}">
        <div class="card-top">
          ${entityLogo(p)}
          <div>
            <div class="card-title">${p.name}</div>
            <div class="card-company">${p.company}</div>
          </div>
          <button class="card-fav ${fav ? "active" : ""}" data-fav="${p.id}" aria-label="Save ${p.name}">${iconHeart(fav)}</button>
        </div>
        <p class="card-desc">${p.description}</p>
        <div class="card-meta badge-row">${badges.join("")}</div>
        <div class="card-actions">
          <a class="btn btn-glass btn-sm" href="${withRoot("pages/tool.html")}?id=${p.id}">View</a>
          <button class="btn btn-ghost btn-sm" data-compare="${p.id}">Compare</button>
        </div>
      </article>
    `;
  }

  function renderCardGrid(container, products, emptyMsg) {
    if (!container) return;
    if (!products.length) {
      container.innerHTML = `<div class="empty-state"><h3>No results</h3><p>${emptyMsg || "No AI tools match your search. Try changing your search or removing a filter."}</p></div>`;
      return;
    }
    container.innerHTML = products.map(renderCard).join("");
    bindCardEvents(container);
    observeReveal(container);
  }

  function bindCardEvents(container) {
    container.querySelectorAll("[data-fav]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const id = btn.getAttribute("data-fav");
        const active = window.AINDEX.toggleFavorite(id);
        btn.classList.toggle("active", active);
        btn.innerHTML = iconHeart(active);
        showToast(active ? "Saved to My AINDEX" : "Removed from My AINDEX");
      });
    });
    container.querySelectorAll("[data-compare]").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.AINDEX.addToCompare(btn.getAttribute("data-compare"));
        showToast("Added to comparison");
      });
    });
  }

  /* ---------------- scroll reveal ---------------- */
  function observeReveal(scope) {
    const root = scope || document;
    const items = root.querySelectorAll(".reveal:not(.in)");
    if (!("IntersectionObserver" in window) || !items.length) {
      items.forEach((i) => i.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    items.forEach((i) => io.observe(i));
  }

  function debounce(fn, wait) {
    let t;
    return function (...args) {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, args), wait || 200);
    };
  }

  function qs(name) {
    return new URLSearchParams(location.search).get(name);
  }

  window.AINDEX_UI = {
    ROOT, withRoot, renderNav, renderFooter, showToast, renderCard, renderCardGrid,
    bindCardEvents, observeReveal, debounce, qs, initials, entityLogo, entityLogo,
    icons: { search: iconSearch, moon: iconMoon, sun: iconSun, heart: iconHeart, menu: iconMenu, close: iconClose, logo: logoSvg },
  };
})();
