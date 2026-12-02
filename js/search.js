/* ============================================================
   AINDEX: Search
   Wires up the hero search bar and the big search bar on the
   discover page. Actual query interpretation lives in data.js
   (searchProducts / inferCategoriesFromQuery) so it can later be
   swapped for a semantic backend without touching this file.
   ============================================================ */
(function () {
  function goToDiscover(query) {
    const url = new URL(window.AINDEX_UI.withRoot("pages/discover.html"), location.href);
    if (query && query.trim()) url.searchParams.set("q", query.trim());
    location.href = url.pathname + url.search;
  }

  function initHeroSearch() {
    const form = document.getElementById("hero-search-form");
    if (!form) return;
    const input = document.getElementById("hero-search-input");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      goToDiscover(input.value);
    });
    document.querySelectorAll("[data-example-query]").forEach((btn) => {
      btn.addEventListener("click", () => {
        input.value = btn.getAttribute("data-example-query");
        goToDiscover(input.value);
      });
    });
  }

  function initFindAiFor() {
    document.querySelectorAll("[data-find-category]").forEach((el) => {
      el.addEventListener("click", () => {
        const cat = el.getAttribute("data-find-category");
        location.href = window.AINDEX_UI.withRoot("pages/category.html") + "?id=" + encodeURIComponent(cat);
      });
    });
  }

  window.AINDEX_SEARCH = { goToDiscover, initHeroSearch, initFindAiFor };
})();
