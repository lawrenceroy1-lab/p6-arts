// Picture gallery: one big hero picture + small tiles (15 Dec 2026).
// Same file on every site. Markup comes from Gallery.html(list):
// list = array of HTML strings, the first one is the hero.
// Tap a tile (or swipe the big picture on a phone) to change the hero.
const Gallery = (() => {
  // The hero fetches immediately; duplicate thumbnail and hidden alternate
  // markup must not compete with it. Selecting a tile promotes its image.
  const priority = (h, main) => h.replace(/<img\b[^>]*>/gi, tag => tag
    .replace(/\s(?:loading|fetchpriority)="[^"]*"/gi, "")
    .replace(/<img\b/i, `<img loading="${main ? "eager" : "lazy"}" fetchpriority="${main ? "high" : "low"}"`));
  const html = (list) => {
    list = (list || []).filter(Boolean);
    if (list.length < 2) return list[0] || "";
    const n = list.length;
    return `<div class="pg" data-pg><div class="pg-wrap">` +
      `<div class="pg-stage">${list.map((h, k) => `<div class="pg-slide"${k ? " hidden" : ""}>${priority(h, k === 0)}</div>`).join("")}` +
      `<span class="pg-count" aria-live="polite">1 of ${n}</span></div>` +
      `<div class="pg-strip" role="group" aria-label="More pictures">${list.map((h, k) =>
        `<button type="button" class="pg-tile${k ? "" : " on"}" data-k="${k}" aria-pressed="${k ? "false" : "true"}" aria-label="Show picture ${k + 1} of ${n}">${priority(h, false)}</button>`).join("")}</div>` +
      `</div></div>`;
  };
  function show(g, k) {
    const slides = g.querySelectorAll(".pg-slide"), tiles = g.querySelectorAll(".pg-tile");
    const n = slides.length; k = (k + n) % n;
    slides.forEach((s, j) => {
      s.hidden = j !== k;
      if (j === k) s.querySelectorAll("img").forEach(img => { img.loading = "eager"; img.fetchPriority = "high"; });
    });
    tiles.forEach((t, j) => { t.classList.toggle("on", j === k); t.setAttribute("aria-pressed", j === k ? "true" : "false"); });
    const c = g.querySelector(".pg-count"); if (c) c.textContent = `${k + 1} of ${n}`;
    const t = tiles[k], strip = g.querySelector(".pg-strip");
    if (t && strip) {
      const r = t.getBoundingClientRect(), sr = strip.getBoundingClientRect();
      const dx = r.left < sr.left ? r.left - sr.left : Math.max(0, r.right - sr.right);
      const dy = r.top < sr.top ? r.top - sr.top : Math.max(0, r.bottom - sr.bottom);
      if (dx || dy) strip.scrollBy({ left: dx, top: dy, behavior: "auto" });
    }
    g.dataset.k = k;
    // On narrow pages the thumbnail click may itself scroll the viewport.
    // Bring the selected picture below the fixed header, not behind it.
    const stage = g.querySelector(".pg-stage");
    if (stage) {
      const sr = stage.getBoundingClientRect();
      const top = (document.querySelector(".topbar")?.getBoundingClientRect().bottom || 0) + 8;
      if (sr.top < top || sr.bottom > innerHeight - 8)
        window.scrollBy({ top: sr.top - top, behavior: "auto" });
    }
  }
  document.addEventListener("click", (e) => {
    const t = e.target.closest && e.target.closest(".pg-tile"); if (!t) return;
    const g = t.closest("[data-pg]"); if (!g) return;
    e.preventDefault(); e.stopPropagation(); show(g, +t.dataset.k);
  }, true);
  document.addEventListener("keydown", (e) => {
    const t = e.target.closest && e.target.closest(".pg-tile"); if (!t) return;
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft" && e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const g = t.closest("[data-pg]"), d = (e.key === "ArrowRight" || e.key === "ArrowDown") ? 1 : -1;
    e.preventDefault(); e.stopPropagation(); show(g, (+g.dataset.k || 0) + d);
    const nt = g.querySelector(".pg-tile.on"); if (nt) nt.focus({ preventScroll: true });
  }, true);
  let sx = null, sy = null, sg = null;
  document.addEventListener("pointerdown", (e) => {
    const st = e.target.closest && e.target.closest(".pg-stage"); if (!st || e.pointerType === "mouse") return;
    sx = e.clientX; sy = e.clientY; sg = st.closest("[data-pg]");
  }, { passive: true });
  document.addEventListener("pointerup", (e) => {
    if (!sg || sx === null) return;
    const dx = e.clientX - sx, dy = e.clientY - sy, g = sg; sx = sy = sg = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) show(g, (+g.dataset.k || 0) + (dx < 0 ? 1 : -1));
  }, { passive: true });
  return { html, show };
})();
