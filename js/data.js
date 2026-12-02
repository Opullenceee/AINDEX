/* ============================================================
   AINDEX: Data layer
   Wraps the raw arrays in data/*.js with lookup, relationship,
   search and localStorage helpers used across every page.
   ============================================================ */
(function () {
  const PRODUCTS = window.AINDEX_PRODUCTS || [];
  const MODELS = window.AINDEX_MODELS || [];
  const PROVIDERS = window.AINDEX_PROVIDERS || [];
  const CATEGORIES = window.AINDEX_CATEGORIES || [];
  const COLLECTIONS = window.AINDEX_COLLECTIONS || [];

  const byId = (arr) => {
    const map = new Map();
    arr.forEach((item) => map.set(item.id, item));
    return map;
  };
  const productMap = byId(PRODUCTS);
  const modelMap = byId(MODELS);
  const providerMap = byId(PROVIDERS);
  const categoryMap = byId(CATEGORIES);
  const collectionMap = byId(COLLECTIONS);

  function getProduct(id) { return productMap.get(id) || null; }
  function getModel(id) { return modelMap.get(id) || null; }
  function getProvider(id) { return providerMap.get(id) || null; }
  function getCategory(id) { return categoryMap.get(id) || null; }
  function getCollection(id) { return collectionMap.get(id) || null; }

  function categoryName(id) {
    const c = getCategory(id);
    return c ? c.name : id;
  }

  function productsByCategory(categoryId) {
    return PRODUCTS.filter((p) => p.categories.includes(categoryId));
  }

  function productsByProvider(providerId) {
    return PRODUCTS.filter((p) => p.providerId === providerId);
  }

  function modelsByProvider(providerId) {
    return MODELS.filter((m) => m.provider === providerId);
  }

  function productsUsingModel(modelId) {
    return PRODUCTS.filter((p) => (p.models || []).includes(modelId));
  }

  function relatedProducts(product, limit) {
    limit = limit || 4;
    const shared = PRODUCTS.filter((p) => {
      if (p.id === product.id) return false;
      return p.categories.some((c) => product.categories.includes(c));
    });
    // Prioritize products that share the most categories
    shared.sort((a, b) => {
      const scoreA = a.categories.filter((c) => product.categories.includes(c)).length;
      const scoreB = b.categories.filter((c) => product.categories.includes(c)).length;
      return scoreB - scoreA;
    });
    return shared.slice(0, limit);
  }

  /* ---------------- search ---------------- */

  // Very small natural-language intent map: keywords -> category ids.
  // This is intentionally simple; the architecture leaves room for a
  // future semantic-search backend to replace it (see about.html).
  const INTENT_MAP = [
    { keywords: ["video", "clip", "footage"], categories: ["video-generation", "ai-video-editing"] },
    { keywords: ["image", "picture", "photo", "art", "illustration"], categories: ["image-generation", "photo-editing"] },
    { keywords: ["website", "site", "landing page"], categories: ["website-builders"] },
    { keywords: ["app", "application", "software"], categories: ["app-builders"] },
    { keywords: ["code", "coding", "program", "developer", "bug"], categories: ["coding-programming"] },
    { keywords: ["music", "song"], categories: ["music"] },
    { keywords: ["voice", "speech", "speak", "narration"], categories: ["voice-speech"] },
    { keywords: ["pdf", "document", "summarize"], categories: ["documents-pdfs"] },
    { keywords: ["study", "studying", "flashcard", "school", "learn"], categories: ["education-studying"] },
    { keywords: ["automate", "automation", "workflow"], categories: ["automation"] },
    { keywords: ["agent", "autonomous"], categories: ["ai-agents"] },
    { keywords: ["api"], categories: ["ai-apis"] },
    { keywords: ["local", "offline", "self-hosted", "self hosted"], categories: ["local-ai"] },
    { keywords: ["open source", "open-source"], categories: ["open-source-ai"] },
    { keywords: ["presentation", "slides", "deck"], categories: ["presentations"] },
    { keywords: ["design", "mockup", "ui"], categories: ["design"] },
    { keywords: ["marketing", "campaign"], categories: ["marketing"] },
    { keywords: ["translate", "translation"], categories: ["translation"] },
    { keywords: ["avatar", "presenter"], categories: ["ai-avatars"] },
  ];

  function inferCategoriesFromQuery(query) {
    const q = query.toLowerCase();
    const found = new Set();
    INTENT_MAP.forEach((entry) => {
      if (entry.keywords.some((kw) => q.includes(kw))) {
        entry.categories.forEach((c) => found.add(c));
      }
    });
    return Array.from(found);
  }

  function searchProducts(query) {
    if (!query || !query.trim()) return PRODUCTS.slice();
    const q = query.trim().toLowerCase();
    const words = q.split(/\s+/).filter(Boolean);
    const inferredCategories = inferCategoriesFromQuery(q);

    function score(p) {
      let s = 0;
      const name = p.name.toLowerCase();
      const company = p.company.toLowerCase();
      if (name === q) s += 100;
      if (name.includes(q)) s += 40;
      if (company.includes(q)) s += 15;
      words.forEach((w) => {
        if (name.includes(w)) s += 10;
        if (company.includes(w)) s += 4;
        if (p.description.toLowerCase().includes(w)) s += 3;
        if ((p.tags || []).some((t) => t.includes(w))) s += 8;
        if ((p.tasks || []).some((t) => t.toLowerCase().includes(w))) s += 6;
        if ((p.categories || []).some((c) => categoryName(c).toLowerCase().includes(w))) s += 6;
        if ((p.input || []).some((i) => i.toLowerCase().includes(w))) s += 3;
        if ((p.output || []).some((o) => o.toLowerCase().includes(w))) s += 3;
      });
      inferredCategories.forEach((c) => {
        if (p.categories.includes(c)) s += 12;
      });
      if (q.includes("free") && (p.freeTier || p.pricing === "Free")) s += 5;
      if ((q.includes("open source") || q.includes("open-source")) && p.openSource) s += 8;
      if (q.includes("local") && p.local) s += 8;
      if (q.includes("api") && p.api) s += 4;
      return s;
    }

    return PRODUCTS
      .map((p) => ({ p, s: score(p) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .map((x) => x.p);
  }

  function filterProducts(list, filters) {
    return list.filter((p) => {
      if (filters.category && !p.categories.includes(filters.category)) return false;
      if (filters.type && filters.type.length && !filters.type.some((t) => p.type.includes(t))) return false;
      if (filters.pricing && filters.pricing.length && !filters.pricing.includes(p.pricing)) return false;
      if (filters.openSource === true && !p.openSource) return false;
      if (filters.api === "yes" && !p.api) return false;
      if (filters.api === "no" && p.api) return false;
      if (filters.deployment && filters.deployment.length) {
        const dep = [];
        if (p.local) dep.push("Local");
        if (!p.local) dep.push("Cloud");
        if (p.openSource) dep.push("Self-hosted");
        if (!filters.deployment.some((d) => dep.includes(d))) return false;
      }
      if (filters.input && filters.input.length && !filters.input.some((i) => p.input.includes(i))) return false;
      if (filters.output && filters.output.length && !filters.output.some((o) => p.output.includes(o))) return false;
      if (filters.platform && filters.platform.length && !filters.platform.some((pl) => p.platforms.includes(pl))) return false;
      return true;
    });
  }

  function sortProducts(list, sortKey) {
    const arr = list.slice();
    switch (sortKey) {
      case "name":
        return arr.sort((a, b) => a.name.localeCompare(b.name));
      case "recently-added":
      case "recently-updated":
        return arr.sort((a, b) => (b.lastVerified || "").localeCompare(a.lastVerified || "") || a.name.localeCompare(b.name));
      case "category":
        return arr.sort((a, b) => (a.categories[0] || "").localeCompare(b.categories[0] || ""));
      case "open-source":
        return arr.sort((a, b) => (b.openSource === true) - (a.openSource === true));
      case "api-available":
        return arr.sort((a, b) => (b.api === true) - (a.api === true));
      case "relevance":
      default:
        return arr;
    }
  }

  /* ---------------- localStorage helpers ---------------- */
  const LS = {
    read(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) {
        return fallback;
      }
    },
    write(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (e) { /* storage unavailable, fail silently */ }
    },
  };

  const FAV_KEY = "aindex:favorites";
  const RECENT_KEY = "aindex:recentlyViewed";
  const COMPARE_KEY = "aindex:compare";
  const THEME_KEY = "aindex:theme";

  function getFavorites() { return LS.read(FAV_KEY, []); }
  function isFavorite(id) { return getFavorites().includes(id); }
  function toggleFavorite(id) {
    const favs = getFavorites();
    const idx = favs.indexOf(id);
    if (idx >= 0) favs.splice(idx, 1); else favs.unshift(id);
    LS.write(FAV_KEY, favs);
    return favs.includes(id);
  }

  function getRecentlyViewed() { return LS.read(RECENT_KEY, []); }
  function pushRecentlyViewed(id) {
    let list = getRecentlyViewed().filter((x) => x !== id);
    list.unshift(id);
    list = list.slice(0, 12);
    LS.write(RECENT_KEY, list);
  }

  function getCompareList() { return LS.read(COMPARE_KEY, []); }
  function setCompareList(list) { LS.write(COMPARE_KEY, list); }
  function addToCompare(id) {
    const list = getCompareList();
    if (!list.includes(id) && list.length < 4) list.push(id);
    setCompareList(list);
    return list;
  }
  function removeFromCompare(id) {
    setCompareList(getCompareList().filter((x) => x !== id));
  }
  function clearCompare() { setCompareList([]); }

  function getTheme() { return LS.read(THEME_KEY, "dark"); }
  function setTheme(t) { LS.write(THEME_KEY, t); }

  window.AINDEX = {
    PRODUCTS, MODELS, PROVIDERS, CATEGORIES, COLLECTIONS,
    getProduct, getModel, getProvider, getCategory, getCollection, categoryName,
    productsByCategory, productsByProvider, modelsByProvider, productsUsingModel,
    relatedProducts, searchProducts, filterProducts, sortProducts, inferCategoriesFromQuery,
    getFavorites, isFavorite, toggleFavorite,
    getRecentlyViewed, pushRecentlyViewed,
    getCompareList, setCompareList, addToCompare, removeFromCompare, clearCompare,
    getTheme, setTheme,
  };
})();
