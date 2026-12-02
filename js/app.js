/* ============================================================
   AINDEX: Homepage
   Hero video capture/boomerang + parallax is a vanilla-JS port of
   the supplied Motion template's React/GSAP implementation, kept
   functionally identical: same VIDEO_SRC, same frame-capture loop,
   same boomerang playback, same mouse-parallax easing.
   ============================================================ */
(function () {
  const root = document.getElementById("home-app");
  if (!root) return;

  const A = window.AINDEX;
  const UI = window.AINDEX_UI;

  /* ---------------- hero video / boomerang (from template) ---------------- */
  const VIDEO_SRC = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260511_080827_a9e5ad52-b6ee-4e79-b393-d936f179cfd7.mp4";
  // Swap VIDEO_SRC for a locally hosted file at deploy time, nothing
  // else below needs to change. Until the video loads, the CSS
  // gradient on .hero-bg is what's visible (see css/components.css).

  (function initHeroMedia() {
    const video = document.getElementById("hero-video");
    const canvas = document.getElementById("hero-canvas");
    const bg = document.getElementById("hero-bg");
    if (!video || !canvas) return;
    video.src = VIDEO_SRC;

    let capturing = true;
    let lastTime = -1;
    const MAX_WIDTH = 960;
    const frames = [];
    let rafId = null;

    function captureFrame() {
      if (!capturing) return;
      if (video.readyState >= 2 && video.currentTime !== lastTime) {
        lastTime = video.currentTime;
        const scale = Math.min(1, MAX_WIDTH / (video.videoWidth || MAX_WIDTH));
        const w = Math.max(1, Math.round((video.videoWidth || MAX_WIDTH) * scale));
        const h = Math.max(1, Math.round((video.videoHeight || 540) * scale));
        const off = document.createElement("canvas");
        off.width = w; off.height = h;
        const ctx = off.getContext("2d");
        try {
          ctx.drawImage(video, 0, 0, w, h);
          frames.push(off);
        } catch (e) { /* cross-origin frame, stop capturing, video element keeps playing */ capturing = false; }
      }
      if (video.requestVideoFrameCallback) {
        rafId = video.requestVideoFrameCallback(captureFrame);
      } else {
        rafId = requestAnimationFrame(captureFrame);
      }
    }

    function onLoaded() {
      video.play().catch(() => {});
      if (video.requestVideoFrameCallback) {
        rafId = video.requestVideoFrameCallback(captureFrame);
      } else {
        rafId = requestAnimationFrame(captureFrame);
      }
    }

    video.addEventListener("loadedmetadata", onLoaded);
    video.addEventListener("ended", () => {
      capturing = false;
      if (frames.length) startBoomerang(frames);
    });
    video.addEventListener("error", () => { capturing = false; });
    if (video.readyState >= 1) onLoaded();

    function startBoomerang(frameList) {
      canvas.width = frameList[0].width;
      canvas.height = frameList[0].height;
      const ctx = canvas.getContext("2d");
      let index = 0, direction = 1, last = performance.now();
      const interval = 1000 / 30;
      canvas.style.display = "block";
      video.style.display = "none";

      function render(now) {
        if (now - last >= interval) {
          last = now;
          ctx.drawImage(frameList[index], 0, 0);
          index += direction;
          if (index >= frameList.length - 1) { index = frameList.length - 1; direction = -1; }
          if (index <= 0) { index = 0; direction = 1; }
        }
        requestAnimationFrame(render);
      }
      requestAnimationFrame(render);
    }

    // Parallax (mouse-driven, eased), matches the supplied template.
    if (bg && matchMedia("(hover: hover)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const strength = 14;
      let targetX = 0, targetY = 0, currentX = 0, currentY = 0;
      window.addEventListener("mousemove", (e) => {
        const cx = window.innerWidth / 2, cy = window.innerHeight / 2;
        targetX = ((e.clientX - cx) / cx) * strength;
        targetY = ((e.clientY - cy) / cy) * strength;
      });
      function tick() {
        currentX += (targetX - currentX) * 0.06;
        currentY += (targetY - currentY) * 0.06;
        bg.style.transform = `translate(${currentX}px, ${currentY}px) scale(1.08)`;
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
  })();

  /* ---------------- hero reveal ---------------- */
  requestAnimationFrame(() => {
    document.querySelectorAll(".hero-content, .hero-content *").forEach(() => {});
    const hc = document.querySelector(".hero-content");
    if (hc) { hc.style.opacity = "0"; hc.style.transform = "translateY(16px)"; hc.style.transition = "opacity 1s ease, transform 1s ease"; requestAnimationFrame(() => { hc.style.opacity = "1"; hc.style.transform = "translateY(0)"; }); }
  });

  /* ---------------- Find AI for… ---------------- */
  const FIND_CARDS = [
    ["Writing", "writing-text"], ["Coding", "coding-programming"], ["Research", "ai-search-research"],
    ["Studying", "education-studying"], ["Design", "design"], ["Images", "image-generation"],
    ["Video", "video-generation"], ["Audio", "audio"], ["Music", "music"],
    ["Automation", "automation"], ["Business", "business"], ["Productivity", "productivity"],
  ];
  const findGrid = document.getElementById("find-grid");
  if (findGrid) {
    findGrid.innerHTML = FIND_CARDS.map(([label, cat]) => `
      <div class="find-card reveal" data-find-category="${cat}" role="button" tabindex="0">
        ${UI.icons.logo(18)}<div><span>${label}</span></div>
      </div>
    `).join("");
    window.AINDEX_SEARCH.initFindAiFor();
  }

  /* ---------------- Recently Added ---------------- */
  const recentGrid = document.getElementById("recently-added-grid");
  if (recentGrid) {
    const list = A.sortProducts(A.PRODUCTS, "recently-added").slice(0, 8);
    UI.renderCardGrid(recentGrid, list);
  }

  /* ---------------- Trending Categories ---------------- */
  const trendingGrid = document.getElementById("trending-categories");
  if (trendingGrid) {
    const counts = A.CATEGORIES.map((c) => ({ c, n: A.productsByCategory(c.id).length }))
      .filter((x) => x.n > 0).sort((a, b) => b.n - a.n).slice(0, 6);
    trendingGrid.innerHTML = counts.map(({ c, n }) => `
      <a class="cat-tile reveal" href="${UI.withRoot("pages/category.html")}?id=${c.id}">
        <h4>${c.name}</h4>
        <p>${n} indexed ${n === 1 ? "tool" : "tools"}</p>
      </a>
    `).join("");
    UI.observeReveal(trendingGrid);
  }

  /* ---------------- Collections ---------------- */
  const collectionsStrip = document.getElementById("collections-strip");
  if (collectionsStrip) {
    collectionsStrip.innerHTML = A.COLLECTIONS.map((col) => `
      <a class="collection-card reveal" href="${UI.withRoot("pages/discover.html")}?collection=${col.id}" data-collection="${col.id}">
        <h4>${col.name}</h4>
        <p>${col.productIds.length} tools · ${col.description}</p>
      </a>
    `).join("");
    UI.observeReveal(collectionsStrip);
  }

  UI.observeReveal(document);
})();
