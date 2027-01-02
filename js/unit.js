// Unit page: loads content/unitXX.json and shows it for teaching on the smart board.
// No logins and no scores: T. Roy teaches, students work on paper.

const UNIT_ID = new URLSearchParams(location.search).get("u") || "03";
const BUILD = 13;               // must match "build" in content/unitXX.json (made by tools/build_unitXX.py)
let D = null;
let tab = "need";
const pagePicker = matchMedia("(min-width: 1180px)");
const unitWide = matchMedia("(min-width: 900px)");
let cleanup = null;
let keyNav = null;           // left / right arrow keys for the current view

const TABS = [
  { id: "need", e: "🎒", en: "What you need", th: "สิ่งที่ต้องใช้", c: "#FFB300" },
  { id: "words", e: "🔤", en: "Words", th: "คำศัพท์", c: "#26A69A" },
  { id: "lessons", e: "📘", en: "Lessons", th: "บทเรียน", c: "#1E88E5" },
  { id: "draw", e: "✏️", en: "Draw: The beach", th: "วาดภาพ: ชายหาด", c: "#EC407A" },
  { id: "acts", e: "📝", en: "Book activities", th: "กิจกรรมในหนังสือ", c: "#EF6C00" },
  { id: "test", e: "✅", en: "Unit test", th: "แบบทดสอบ", c: "#2E7D32" },
  { id: "games", e: "🎮", en: "Class games", th: "เกมในห้อง", c: "#0D2B6B" },
];

// ---------- helpers ----------
const B = p => p ? `${esc(p[0])}<span class="th" lang="th">${esc(p[1])}</span>` : "";      // English + Thai under it
const view = () => document.getElementById("view");
const plain = p => p ? p[0] : "";
// Load the teaching image before extras and reserve its exact source ratio.
function assetImage(src, alt = "", main = false, cls = "") {
  const dims = ART_IMAGE_SIZES[src];
  const url = ART_IMAGE_VERSIONED.has(src) ? src + "?v=20261231fast1" : src;
  return `<img class="lesson-image ${cls}" src="${esc(url)}" alt="${esc(alt)}" ${dims ? `width="${dims[0]}" height="${dims[1]}"` : ""} loading="${main ? "eager" : "lazy"}" fetchpriority="${main ? "high" : "low"}" decoding="async" data-lesson-image>`;
}
function pic(p, cls, main = false, fallback = "") {
  if (!p) return "";
  const inner = p.img ? assetImage(p.img, p.cap ? p.cap[0] : fallback, main) : Art.fig(p.fig);
  return `<figure class="pic ${cls || ""}">${inner}${p.cap ? `<figcaption>${B(p.cap)}</figcaption>` : ""}${["img/unit5/q-storyboards.svg", "img/unit5/p89-public-park-source.svg", "img/unit5/p90-national-park-source.svg", "img/unit6/p2-302-art-from-religion.webp"].includes(p.img) || p.img?.startsWith("img/unit4/parts/") ? `<a class="picture-zoom" href="${esc(p.img)}?v=20270102sourceMap" target="_blank" rel="noopener">${B(["🔍 Open picture big", "ดูภาพใหญ่"])}</a>` : ""}</figure>`;
}
// A failed picture gets one automatic retry, then a visible retry control in
// the reserved picture area. Thumbnails never contain a nested retry button.
function retryLessonImage(img) {
  const url = new URL(img.dataset.originalSrc || img.src, location.href);
  img.dataset.originalSrc ||= url.href;
  url.searchParams.set("retry", String(Date.now()));
  img.loading = "eager"; img.fetchPriority = "high"; img.src = url.href;
}
document.addEventListener("error", e => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement) || !img.hasAttribute("data-lesson-image")) return;
  if (img.closest(".pg-tile, .step-thumb, .project")) return;
  if (!img.dataset.retried) { img.dataset.retried = "1"; retryLessonImage(img); return; }
  const parent = img.parentElement;
  if (!parent || parent.querySelector(":scope > .image-retry")) return;
  img.classList.add("image-unavailable");
  if (getComputedStyle(parent).position === "static") parent.style.position = "relative";
  const btn = document.createElement("button"); btn.type = "button"; btn.className = "image-retry";
  btn.innerHTML = 'Picture unavailable. Tap to retry<span class="th" lang="th">ภาพโหลดไม่สำเร็จ แตะเพื่อลองอีกครั้ง</span>';
  btn.addEventListener("click", () => { btn.remove(); img.classList.remove("image-unavailable"); retryLessonImage(img); });
  img.after(btn);
}, true);
document.addEventListener("load", e => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement) || !img.hasAttribute("data-lesson-image")) return;
  img.classList.remove("image-unavailable"); img.parentElement?.querySelector(":scope > .image-retry")?.remove();
}, true);
function say(text) {
  try { const u = new SpeechSynthesisUtterance(text); u.lang = "en-GB"; u.rate = .8; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { }
}
function sideList(title, names, cur) {
  const desktop = pagePicker.matches && !document.body.classList.contains("big");
  return `<details class="sidelist" ${desktop ? "open" : ""}><summary>${title}<span class="jump-count">${cur + 1} / ${names.length}</span></summary><div class="jump-options">${names.map((n, k) => `<button class="${k === cur ? "on" : ""}" ${k === cur ? 'aria-current="step"' : ""} data-j="${k}"><span class="n">${k + 1}</span><span>${n}</span></button>`).join("")}</div></details>`;
}
const withSide = (main, side) => `<div class="with-side"><div class="side-main">${main}</div>${side}</div>`;
function onJump(f) {
  const list = view().querySelector(".jump-options");
  if (!list) return;
  list.querySelectorAll("button").forEach(b => b.onclick = () => {
    f(+b.dataset.j);
    view().querySelector(".side-main h2, .side-main .q-text, .side-main .flash-area")?.scrollIntoView({block:"nearest"});
  });
  const active = list.querySelector(".on");
  if (active && list.clientHeight && list.scrollHeight > list.clientHeight) list.scrollTop = active.offsetTop - 32;
}
function syncPicker() {
  const picker = view().querySelector(".sidelist");
  if (picker) picker.open = pagePicker.matches && !document.body.classList.contains("big");
}
pagePicker.addEventListener("change", syncPicker);
const on = (id, f) => { const e = document.getElementById(id); if (e) e.onclick = f; };
function navBtns(i, n, prevId, nextId, last) {
  return `<div class="nav"><button class="bigbtn grey" id="${prevId}" ${i === 0 ? "disabled" : ""}>⬅ Back<span class="th">ย้อนกลับ</span></button>
    <span class="dots">${i + 1} / ${n}</span>
    <button class="bigbtn" id="${nextId}" ${i === n - 1 && !last ? "disabled" : ""}>${i === n - 1 && last ? last : `Next ➡<span class="th">ถัดไป</span>`}</button></div>`;
}

// ---------- top buttons: Thai on/off, smart board mode ----------
function topButtons() {
  const thOn = store.get("thai", true);
  document.body.classList.toggle("no-th", !thOn);
  document.getElementById("topBtns").innerHTML = `
    ${window.drawitLink ? drawitLink(UNIT_ID, "tbtn") : ""}
    <a class="tbtn arcade" href="arcade.html?u=${UNIT_ID}">🎮 ${B(["Games", "เกม"])}</a>
    <button class="tbtn ${thOn ? "on" : ""}" id="thSw" aria-pressed="${thOn}" aria-label="Show Thai translations">🇹🇭 Thai ${thOn ? "on ✓" : "off"}</button>
    <button class="tbtn" id="bigSw" aria-pressed="${document.body.classList.contains("big")}">${document.body.classList.contains("big") ? "↩ Exit smart board" : "📺 Smart board"}</button>`;
  on("thSw", () => { store.set("thai", !store.get("thai", true)); topButtons(); });
  on("bigSw", () => {
    const big = !document.body.classList.contains("big");
    document.body.classList.toggle("big", big);
    if (big) document.documentElement.requestFullscreen?.()?.catch(() => {});
    else if (document.fullscreenElement) document.exitFullscreen?.()?.catch(() => {});
    syncPicker();
    topButtons();
  });
}
document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement) { document.body.classList.remove("big"); syncPicker(); topButtons(); } });
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && document.body.classList.contains("big") && !document.fullscreenElement) document.getElementById("bigSw")?.click();
  if (!keyNav || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
  if (e.key === "ArrowRight" || e.key === "PageDown") { keyNav(1); e.preventDefault(); }
  if (e.key === "ArrowLeft" || e.key === "PageUp") { keyNav(-1); e.preventDefault(); }
});

// ---------- load ----------
fetch(`content/unit${UNIT_ID}.json`, { cache: "no-cache" })
  .then(r => { if (!r.ok) throw new Error(); return r.json(); })
  .then(d => {
    // An old copy of this page (saved by the browser) with new content: load the newest page once.
    if (d.build !== BUILD) {
      let tried = false; try { tried = sessionStorage.getItem("reloaded") === String(d.build); sessionStorage.setItem("reloaded", String(d.build)); } catch (e) { }
      if (!tried) { location.replace(location.pathname + location.search.replace(/&?fresh=\d+/, "") + (location.search ? "&" : "?") + "fresh=" + Date.now() + location.hash); return; }
    }
    D = d;
    document.title = `Unit ${Number(d.unit)}: ${d.title[0]} | T. Roy`;
    document.getElementById("unitTitle").innerHTML = `<span class="uchip">Unit ${Number(d.unit)}</span><h1>${B(d.title)}</h1><span class="badge">📖 ${esc(d.pages)}</span>`;
    topButtons(); openRoute();
  })
  .catch(() => { document.getElementById("unitTitle").textContent = "Could not load this unit. Please check your internet and refresh the page 🙂"; });

function openRoute() {
  if (!D) return;
  const h = new URLSearchParams(location.hash.slice(1));
  tab = TABS.some(t => t.id === h.get("t")) ? h.get("t") : "need";
  renderTabs();
  go(Math.max(0, Math.trunc(+h.get("i")) || 0));
  if (!unitWide.matches && (tab === "lessons" || view().querySelector(".activity-stimulus, .art-option-grid, .match-book .book-match-photo"))) requestAnimationFrame(scrollToLesson);
}
window.addEventListener("hashchange", openRoute);
window.onTeacherLogin = window.onPupilLogin = () => { if (D && tab === "test") { renderTabs(); go(0); } };
function menuState(open) {
  const b = document.getElementById("unitContents");
  if (!b) return;
  document.querySelector(".unit-side").classList.toggle("menu-collapsed", !open);
  b.setAttribute("aria-expanded", String(open));
}
on("unitContents", () => menuState(document.getElementById("unitContents").getAttribute("aria-expanded") !== "true"));
menuState(unitWide.matches);
unitWide.addEventListener("change", e => menuState(e.matches));
function renderTabs() {
  const dt = D.drawTab; if (dt) Object.assign(TABS.find(t => t.id === "draw"), dt);
  const menu = document.getElementById("tabs");
  const expanded = new Set([...menu.querySelectorAll(".bp-group[open]")].map(g => g.dataset.group));
  menu.innerHTML = bookPath(expanded);   // the book path: big headings that open, with each lesson, drawing and activity and its page
  document.querySelectorAll("#tabs button[data-t]").forEach(b => b.onclick = e => {
    const keyboard = e.detail === 0;
    tab = b.dataset.t; curI = +(b.dataset.i || 0); renderTabs(); go(curI); if (!unitWide.matches && !keyboard) menuState(false); scrollToLesson();
    if (keyboard) document.querySelector('#tabs [aria-current="page"]')?.focus({preventScroll:true});
  });
  renderBackBars();
}
// Back to main page (always) and Back to unit (when you are past the first tab, What you need)
function renderBackBars() {
  const inside = tab !== TABS[0].id;
  const bar = bottom => `<div class="backbar no-print${bottom ? " bottom" : ""}"><a class="backbtn" href="index.html#all-units">⬅ ${B(["Back to all units", "กลับไปทุกหน่วย"])}</a>${inside ? `<button class="backbtn unit" data-unit>⬅ ${B(["Back to unit", "กลับหน้าบทเรียน"])}</button>` : ""}${tab === "games" ? `<button class="backbtn try" data-try hidden>🔁 ${B(["Try again", "ลองอีกครั้ง"])}</button>` : ""}</div>`;
  document.getElementById("backTop").innerHTML = bar(false);
  document.getElementById("backBottom").innerHTML = bar(true);
  document.querySelectorAll("[data-try]").forEach(b => { b.hidden = !window.gameRestart; b.onclick = () => window.gameRestart && window.gameRestart(); });
  document.querySelectorAll("[data-unit]").forEach(b => b.onclick = () => { tab = TABS[0].id; renderTabs(); go(0); window.scrollTo({ top: 0, behavior: "smooth" }); });
}
function setHash(i) { curI = i || 0; history.replaceState(null, "", `#t=${tab}${i ? `&i=${i}` : ""}`); markBook(); }

// ---------- Book path (left) and Step bar (above the lesson), in book order ----------
let curI = 0;
const BOOK_TABS = { lessons: () => D.slides || [], draw: () => D.guides || [], acts: () => D.activities || [] };
function pgRange(arr) { const n = arr.map(x => +x.page).filter(x => x > 0); if (!n.length) return ""; const a = Math.min(...n), b = Math.max(...n); return a === b ? `p.${a}` : `p.${a} to ${b}`; }
function bookItemName(t, x, k) {
  if (t === "acts") return (x.num ? x.num + ". " : "") + plain(x.title);
  return plain(x.title) || plain(x.routine) || `${k + 1}`;
}
// Simple, monochrome line icons for the compact left navigation.
const MENU_ART_ICONS = {
  need: '<rect x="5" y="7" width="14" height="14" rx="3"/><path d="M9 7V5a3 3 0 0 1 6 0v2M5 13h14M10 13v3h4v-3"/>',
  words: '<path d="M3 19 8 5l5 14M5 14h6M15 11h4v8m-4-4h4m0 4h2"/>',
  lessons: '<path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1v14"/>',
  draw: '<path d="m4 20 4-1 13-13-3-3L5 16l-1 4ZM15 6l3 3"/>',
  acts: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  test: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M9 5V3h6v2M8 13l3 3 5-6"/>',
  games: '<path d="M8 7h8c3 0 4 2 5 6l1 4c.4 2-2 3-3 2l-4-4H9l-4 4c-1 1-3.4 0-3-2l1-4c1-4 2-6 5-6ZM7 10v4m-2-2h4M16 11h.01M19 13h.01"/>'
};
function bookPath(expanded = new Set()) {
  const head = t => `<svg class="bp-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${MENU_ART_ICONS[t.id]}</svg><span class="bp-label">${B([t.en, t.th])}</span>`;
  return `<div class="bpath">${TABS.map(t => {
    const items = BOOK_TABS[t.id] ? BOOK_TABS[t.id]() : null;
    if (!items || items.length < 2) {
      const pg = t.id === "words" && D.vocabPage ? `<small>p.${esc(D.vocabPage)}</small>` : items && items[0] && items[0].page ? `<small>p.${items[0].page}</small>` : "";
      return `<button class="bp-h bp-single${t.id === tab ? " on" : ""}" style="--c:${t.c}" data-t="${t.id}" aria-current="${t.id === tab ? "page" : "false"}">${head(t)}${pg}</button>`;
    }
    const rows = items.map((x, k) => `<button class="bp-item${t.id === tab && k === curI ? " on" : ""}" data-t="${t.id}" data-i="${k}" aria-current="${t.id === tab && k === curI ? "page" : "false"}"><span class="bp-n">${k + 1}</span><span class="bp-t">${esc(bookItemName(t.id, x, k))}</span>${x.page ? `<span class="bp-p">p.${x.page}</span>` : ""}</button>`).join("");
    return `<details class="bp-group" data-group="${t.id}"${t.id === tab || expanded.has(t.id) ? " open" : ""}><summary class="bp-h">${head(t)} <small>${pgRange(items)}</small></summary><div class="bp-body">${rows}</div></details>`;
  }).join("")}</div>`;
}
function bookSteps() {
  const out = [{ t: "need", i: 0, p: "" }, { t: "words", i: 0, p: D.vocabPage || "" }];
  for (const t of ["lessons", "draw", "acts"]) BOOK_TABS[t]().forEach((x, i) => out.push({ t, i, p: x.page || "" }));
  return out;
}
function markBook() {
  document.querySelectorAll("#tabs .bp-item, #tabs .bp-single").forEach(b => {
    const active = b.dataset.t === tab && (b.classList.contains("bp-single") || +b.dataset.i === curI);
    b.classList.toggle("on", active);
    b.setAttribute("aria-current", active ? "page" : "false");
  });
  renderBookBar();
}
function scrollToLesson() {
  const v = document.getElementById("bookBar") || view();
  const topbar = document.querySelector(".topbar")?.getBoundingClientRect().height || 70;
  let target = Math.max(0, v.getBoundingClientRect().top + scrollY - topbar - 10);
  // On any short viewport, align the selected main visual beneath the
  // sticky header if it is clipped. Keep the book navigation and full image.
  let heroClipped = false;
  if (tab === "lessons" || view().querySelector(".activity-stimulus, .art-option-grid, .match-book .book-match-photo")) {
    const hero = view().querySelector('.slide .pics.n2:has(img[src*="lotus-4.svg"]):has(img[src*="lantern-4-pattern.svg"])') || view().querySelector(".slide .pics .pg-stage, .slide .pics .pic > .lesson-image, .slide .pics .pic > svg, .slide .pics .clay-tools-visual, .activity-stimulus .lesson-image, .art-option-grid, .match-book .book-match-photo");
    if (hero) {
      const box = hero.getBoundingClientRect();
      heroClipped = !!box.height && (box.top < topbar + 10 || box.bottom > innerHeight - 12);
      const top = box.top + scrollY, bottom = box.bottom + scrollY;
      if (box.height && bottom - target > innerHeight - 12)
        target = Math.max(target, Math.min(bottom - innerHeight + 12, top - topbar - 12));
    }
  }
  if (v.getBoundingClientRect().top < topbar || !unitWide.matches || heroClipped)
    window.scrollTo({ top: target, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}
function scrollToStoryboard() {
  const image = view().querySelector('.q-fig img[src*="q-storyboards.svg"]');
  if (!image) return;
  const header = document.querySelector('.topbar')?.getBoundingClientRect().bottom || 0;
  const rect = image.getBoundingClientRect();
  if (rect.top < header + 8 || rect.bottom > innerHeight - 8) {
    const top = Math.max(0, rect.top + scrollY - header - 16);
    window.scrollTo({top, behavior:"auto"});
  }
}
// Only the newly source-matched Arts pictures: align the visible question or exercise.
// Do not move the page on answer selection and do not affect any test/game result.
function alignSourceArt() {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const v = view(), choices = v.querySelector('.opts:has(.p59-choice), .opts:has(.source-q1-choice)');
    const toy = v.querySelector('.q-fig .clay-tank-source, .quiz-q .clay-tank-source, .quiz-q .clay-model-source, .q-fig .source-q8-prism');
    const puppy = v.querySelector('.sort-item .p59-choice');
    const religious = v.querySelector('.activity-stimulus img[src*="p2-302-art-from-religion.webp"]');
    const block = choices || toy?.closest('.q-fig, .quiz-q') || puppy?.closest('.sort-pool') || religious;
    if (!block) return;
    const sticky = document.querySelector('.topbar')?.getBoundingClientRect().bottom || 0;
    const target = puppy ? puppy.closest('.sort-item') : block;
    const visual = target.getBoundingClientRect();
    const start = block.getBoundingClientRect();
    if (start.top >= sticky + 8 && visual.bottom <= innerHeight - 8) return;
    const question = puppy ? null : v.querySelector('.q-text');
    const qtop = question?.getBoundingClientRect().top;
    // Keep the prompt too when it and the picture fit together. In a long multi-item
    // activity, show the beginning of the grid and the fourth picture, not a cropped card.
    const leading = qtop != null && visual.bottom - qtop <= innerHeight - sticky - 24 ? qtop : start.top;
    const top = Math.max(0, scrollY + leading - sticky - 12);
    window.scrollTo({top, behavior:"auto"});
  }));
}
function renderBookBar() {
  let bar = document.getElementById("bookBar");
  if (!bar) { bar = document.createElement("div"); bar.id = "bookBar"; bar.className = "no-print"; view().parentNode.insertBefore(bar, view()); }
  if (!D) return;
  const steps = bookSteps(), k = steps.findIndex(x => x.t === tab && x.i === curI);
  if (k < 0) { bar.innerHTML = ""; return; }
  const st = steps[k];
  const nextLbl = k < steps.length - 1 ? "Next ➡" : "✅ Unit test ➡";
  bar.innerHTML = `<div class="bookbar"><button class="bb-btn" id="bbBack" ${k > 0 ? "" : "disabled"}>⬅ Back</button>
    <div class="bb-mid"><b>📖 ${st.p ? "p." + esc(st.p) : esc(D.pages)}</b> · Step ${k + 1} of ${steps.length}<span class="bb-track"><i style="width:${Math.round((k + 1) / steps.length * 100)}%"></i></span></div>
    <button class="bb-btn next" id="bbNext">${nextLbl}</button></div>`;
  const jump = s2 => { tab = s2.t; curI = s2.i; renderTabs(); go(s2.i); scrollToLesson(); };
  document.getElementById("bbNext").onclick = () => k < steps.length - 1 ? jump(steps[k + 1]) : jump({ t: "test", i: 0 });
  document.getElementById("bbBack").onclick = () => { if (k > 0) jump(steps[k - 1]); };
}
function go(i) {
  if (cleanup) { cleanup(); cleanup = null; }
  { const t = TABS.find(x => x.id === tab); trackUse(`U${Number(D.unit)} ${t ? t.en : tab}`); }
  keyNav = null;
  if (window.DrawPad) DrawPad.clear();
  ({ need: Need, words: Words, lessons: Lessons, draw: DrawAlong, acts: Activities, test: TestReview, games: Games })[tab](i || 0);
  renderBookBar();
  alignSourceArt();
  // The tall p.113 six-panel sheet can settle after the initial layout pass.
  const religionSheet = view().querySelector('.activity-stimulus img[src*="p2-302-art-from-religion.webp"]');
  if (religionSheet) {
    const hash = location.hash;
    let cancelled = false;
    const input = () => { cancelled = true; };
    const events = ["wheel", "touchstart", "pointerdown", "keydown"];
    events.forEach(e => window.addEventListener(e, input, {capture:true, once:true, passive:true}));
    setTimeout(() => {
      events.forEach(e => window.removeEventListener(e,input,true));
      if (cancelled || !religionSheet.isConnected || location.hash !== hash) return;
      const bar = document.querySelector('.topbar')?.getBoundingClientRect().bottom || 60;
      const r = religionSheet.getBoundingClientRect();
      if (r.height && (r.top < bar + 6 || r.bottom > innerHeight - 6))
        window.scrollTo({top:Math.max(0,scrollY+r.top-bar-10),behavior:"auto"});
    }, 180);
  }
}
const header = (t, extra) => `<div class="panel-title"><h2>${t}</h2>${extra || ""}</div>`;

// =============== 🎒 WHAT YOU NEED ===============
function Need() {
  setHash(0);
  const m = D.materials, r = m.recommend;
  const materialPhoto = { matSharpener: "img/materials/sharpener.webp", matTissue: "img/materials/tissue-cloth.webp", matBoard: "img/materials/plastic-folder.webp", matBook: "img/materials/arts-book.webp", matPencil: "img/materials/pencil-2b.webp", matEraser: "img/materials/eraser.webp", matColourPencils: "img/materials/colour-pencils.webp", matToothpicks: "img/materials/toothpicks.webp", matClay: "img/materials/modelling-clay.webp" };
  const card = x => `<div class="mat">${materialPhoto[x.fig] ? assetImage(materialPhoto[x.fig], plain(x.name), true, "material-photo") : Art.fig(x.fig)}<h3>${B(x.name)}</h3>${x.note ? `<p>${B(x.note)}</p>` : ""}</div>`;
  view().innerHTML = `<div class="panel">${header(`🎒 What you need<span class="th">สิ่งที่ต้องใช้</span>`)}
    <p style="font-weight:800">${B(m.intro)}</p>
    <h3 class="section-h">✅ Everyone needs<span class="th">ทุกคนต้องมี</span></h3>
    <div class="mat-grid">${m.must.map(card).join("")}</div>
    <h3 class="section-h">${B(m.recTitle)}</h3>
    <div class="rec">
      <div class="mat best"><span class="star">⭐ Recommended · แนะนำ</span>${materialPhoto[r.fig] ? assetImage(materialPhoto[r.fig], plain(r.name), true, "material-photo") : Art.fig(r.fig)}<h3>${B(r.name)}</h3></div>
      <div class="rec-why"><h3>Why?<span class="th">ทำไม</span></h3><ul>${r.why.map(w => `<li>${B(w)}</li>`).join("")}</ul></div>
    </div>
    ${pic(r.example, "", true)}
    ${m.extra ? `<div class="tip">📌 ${B(m.extra)}</div>` : ""}
    <div class="btnrow"><button class="bigbtn green" id="toWords">Start: Words ➡<span class="th">เริ่ม: คำศัพท์</span></button></div></div>`;
  on("toWords", () => { tab = "words"; renderTabs(); go(0); });
}

// =============== 🔤 WORDS ===============
function Words() {
  setHash(0);
  view().innerHTML = `<div class="panel">${header(`🔤 Words<span class="th">คำศัพท์</span>`, `<span class="badge">📖 p.${D.vocabPage}</span>`)}
    <p class="small">The most important words. All words are in your book on p.${D.vocabPage}. · คำศัพท์ทั้งหมดอยู่ในหนังสือหน้า ${D.vocabPage}</p>
    <p class="small">Tap 🔊 to hear the word. · แตะ 🔊 เพื่อฟังเสียง</p>
    <div class="word-grid">${D.vocab.map((v, k) => `<div class="word"><button class="say" data-k="${k}" title="Listen" aria-label="Listen to ${esc(v[0])}">🔊</button>
      <div class="em">${v[4]}</div><h3>${esc(v[0])} <span class="pos">${esc(v[1])}</span></h3>
      <div class="thm">${esc(v[2])}</div><div class="ex">${B(v[3])}</div></div>`).join("")}</div>
    <div class="btnrow"><button class="bigbtn green" id="toLessons">Next: Lessons ➡<span class="th">ต่อไป: บทเรียน</span></button></div></div>`;
  view().querySelectorAll(".say").forEach(b => b.onclick = () => { const v = D.vocab[+b.dataset.k]; say(`${v[0]}. ${v[3][0]}`); });
  on("toLessons", () => { tab = "lessons"; renderTabs(); go(0); });
}

// =============== 📘 LESSONS (slides) ===============
function Lessons(start) {
  const S = D.slides;
  let i = Math.min(start, S.length - 1), shown = false;
  const cls = s => ({ "FINGER VOTE": "r-vote", "UNIT REVIEW": "r-vote", "PENCIL PRACTICE": "r-pencil", "COLOUR SHADING": "r-colour", "PICTURE DETECTIVES": "r-detective", "EXTENSION": "r-extension", "UNIT 3": "r-start", "DRAW ALONG": "r-draw" })[s.routine[0]] || "";
  function draw() {
    setHash(i);
    const s = S[i], v = s.vote;
    const pics = v && shown && (v.img || v.fig) ? [{ img: v.img, fig: v.fig }] : s.pics;
    const pcls = s.layout === "grid6" ? "grid6" : `n${Math.min(pics.length, 4)}`;
    const L = S.map((x, j) => x.lesson ? j : -1).filter(j => j >= 0), cur = L.filter(j => j <= i).pop();
    const lessonBar = L.length > 1 ? `<div class="guide-pick small-pick lesson-pick">${L.map(j => `<button class="chip ${j === cur ? "on" : ""}" data-l="${j}">${B(S[j].lesson)}</button>`).join("")}</div>` : "";
    view().innerHTML = withSide(`${lessonBar}<div class="slide ${cls(s)}">
      <div class="slide-top"><span class="routine">${B(s.routine)}</span><span class="badge">📖 p.${s.page}</span></div>
      <div class="slide-body"><h2>${B(s.title)}</h2>
        ${pics.length ? `<div class="pics ${s.gallery && pics.length > 1 ? "n1" : pcls}">${s.gallery && pics.length > 1 && typeof Gallery !== "undefined" ? Gallery.html(pics.map((p, j) => pic(p, "", j === 0, s.title[0]))) : pics.map((p, j) => pic(p, "", j === 0, s.title[0])).join("")}</div>` : ""}
        <ul class="lines">${s.lines.map(l => `<li>${B(l)}</li>`).join("")}</ul>
        ${v ? `<div class="vote-opts">${v.options.map((o, k) => `<button class="vote-opt c${k} ${shown ? (k === v.answer ? "right" : "dim") : ""}">${B(o)}</button>`).join("")}</div>
          <div class="btnrow"><button class="bigbtn ${shown ? "grey" : "green"}" id="ans">${shown ? `🙈 Hide answer<span class="th">ซ่อนคำตอบ</span>` : `👀 Show answer<span class="th">ดูคำตอบ</span>`}</button></div>
          ${shown ? `<div class="answer-box">✅ <span class="final">${B(v.options[v.answer])}</span><div>${B(v.why)}</div></div>` : ""}` : ""}
        ${s.tip ? `<div class="tip">💡 ${B(s.tip)}</div>` : ""}
      </div></div>
      ${navBtns(i, S.length, "lp", "ln", `Book activities ➡<span class="th">กิจกรรมในหนังสือ</span>`)}`,
      sideList(`📘 Slides<span class="th">สไลด์</span>`, S.map(x => esc(plain(x.title))), i));
    const lessonPick = view().querySelector(".lesson-pick");
    const activeLesson = lessonPick?.querySelector(".chip.on");
    if (activeLesson && lessonPick.scrollWidth > lessonPick.clientWidth) {
      const pickRect = lessonPick.getBoundingClientRect(), chipRect = activeLesson.getBoundingClientRect();
      if (chipRect.right > pickRect.right) lessonPick.scrollLeft += chipRect.right - pickRect.right;
      if (chipRect.left < pickRect.left) lessonPick.scrollLeft += chipRect.left - pickRect.left;
    }
    view().querySelectorAll(".vote-opt").forEach(b => b.onclick = () => { shown = true; draw(); });
    on("ans", () => { shown = !shown; draw(); if (v && (v.img || v.fig)) requestAnimationFrame(scrollToLesson); });
    on("lp", () => move(-1));
    on("ln", () => { if (i === S.length - 1) { tab = "acts"; renderTabs(); go(0); } else move(1); });
    if (s.routine[0] === "DRAW ALONG") { view().querySelector(".slide-body").insertAdjacentHTML("beforeend", `<div class="btnrow"><button class="bigbtn pink" id="toDraw">✏️ Start drawing<span class="th">เริ่มวาด</span></button></div>`); on("toDraw", () => { tab = "draw"; renderTabs(); go(Math.max(0, D.guides.findIndex(x => x.id === s.guide))); }); }
    view().querySelectorAll("[data-l]").forEach(b => b.onclick = () => { i = +b.dataset.l; shown = false; draw(); if (!unitWide.matches) requestAnimationFrame(scrollToLesson); });
    onJump(k => { i = k; shown = false; draw(); if (!unitWide.matches) requestAnimationFrame(scrollToLesson); });
  }
  function move(d) { const n = i + d; if (n < 0 || n >= S.length) return; i = n; shown = false; if (window.DrawPad) DrawPad.clear(); draw(); scrollToLesson(); }
  keyNav = move;
  draw();
}

// =============== ✏️ TODAY'S DRAWING (the beach) + help for book activities ===============
const stepPic = (guide, k, main = true) => guide.imgs ? assetImage(guide.imgs[k - 1], guide.names?.[k - 1]?.[0] || guide.steps[k - 1][0], main, "step-img") : (typeof Clay !== "undefined" && Clay.has(guide.id) ? Clay.draw(guide.id, k) : Steps.draw(guide.id, k));
// Older versions of a picture (my first clay photos) sit as small tiles beside ChatGPT's new step pictures.
const hasGallery = () => typeof Gallery !== "undefined";
function stepGallery(guide, k) {
  const alts = guide.alts && guide.alts[k];
  if (!alts || !hasGallery()) return stepPic(guide, k);
  return Gallery.html([stepPic(guide, k), ...alts.map(src => assetImage(src, guide.names?.[k - 1]?.[0] || guide.steps[k - 1][0], false, "step-img"))]);
}
// One gallery per project: the best finished picture big; other versions and the "Shapes you need" picture as tiles.
function goalGallery(goal, parts) {
  const partsPic = parts ? pic({ img: parts, cap: ["Shapes you need", "รูปทรงที่ต้องใช้"] }) : "";
  if (!hasGallery()) return pic(goal, "", true) + partsPic;
  const list = [pic(goal, "", true), partsPic, ...(goal.alts || []).map(src => pic({ img: src, cap: goal.cap }))].filter(Boolean);
  return list.length > 1 ? Gallery.html(list) : list[0];
}
function DrawAlong(start) {
  const G = D.guides, P = D.project;
  let g = Math.min(start, G.length - 1), k = 1;
  function draw() {
    setHash(g);
    const guide = G[g], n = guide.steps.length, last = k === n;
    const goal = guide.goal || (g === 0 && P ? P.goal : null), check = guide.check || (g === 0 && P ? P.check : null);
    const m = D.materials;
    const materials = guide.materials || [...m.must.filter(x => x.fig !== "matBook").map(x => x.name), m.recommend.name];
    const open = view().querySelector(".project-picker")?.open || false;
    view().innerHTML = `<div class="panel studio${D.unit === "04" ? " clay-studio" : ""}">${header(D.studio ? B(D.studio) : D.unit === "03" ? "✏️ Drawing studio<span class='th' lang='th'>ฝึกวาดภาพ</span>" : "🏺 Clay studio<span class='th' lang='th'>ฝึกปั้นดินน้ำมัน</span>")}
      <details class="project-picker" ${open ? "open" : ""}>
        <summary><span>Choose a project<span class="th" lang="th">เลือกชิ้นงาน</span></span><span class="jump-count">${G.length}</span></summary>
        <div class="project-grid">${G.map((x, j) => {
          const preview = x.goal?.img || (j === 0 ? P?.goal?.img : "");
          return `<button class="project ${j === g ? "on" : ""}" data-g="${j}" aria-pressed="${j === g}">${preview ? assetImage(preview) : ""}<span>${B(x.title)}</span></button>`;
        }).join("")}</div>
      </details>
      <div class="panel-title project-title"><h3 tabindex="-1">${B(guide.title)}</h3><span class="badge">📖 p.${guide.page}</span></div>
      ${k === 1 ? `<section class="project-brief">
        ${goal ? goalGallery(goal, guide.parts) : guide.parts ? pic({ img: guide.parts, cap: ["Shapes you need", "รูปทรงที่ต้องใช้"] }, "", true) : ""}
        <div><h3>Get ready<span class="th" lang="th">เตรียมอุปกรณ์</span></h3>
        <ul class="material-list">${materials.map(x => `<li>${B(x)}</li>`).join("")}</ul>
        ${m.extra && guide.id === "vase" ? `<p>${B(m.extra)}</p>` : ""}
        ${guide.colours ? `<div class="tip colour-note"><b>🎨 Colour<span class="th" lang="th">สี</span></b><ul>${guide.colours.map(c => `<li>${B(c)}</li>`).join("")}</ul></div>` : ""}
        </div>
        </section>` : ""}
      <div class="step-card" id="studio-step" tabindex="-1">
        <span class="stepno">Step ${k} of ${n}<span class="th" lang="th">ขั้นที่ ${k} จาก ${n}</span></span>
        ${guide.names ? `<h3 class="step-name">${B(guide.names[k - 1])}</h3>` : ""}
        <div class="step-layout"><div class="step-visual">${stepGallery(guide, k)}</div><div class="step-copy">
          <p class="steptext">${B(guide.steps[k - 1])}</p>
          ${guide.how && guide.how[k - 1] ? `<ol class="how">${guide.how[k - 1].map(h => `<li>${B(h)}</li>`).join("")}</ol>` : ""}
        </div></div>
      </div>
      ${navBtns(k - 1, n, "dp", "dn")}
      <div class="step-strip" aria-label="Go to step">${guide.steps.map((_, j) => `<button class="${j + 1 === k ? "on" : ""}" aria-label="Step ${j + 1}" aria-current="${j + 1 === k ? "step" : "false"}" data-k="${j + 1}"><span class="step-thumb" aria-hidden="true">${stepPic(guide, j + 1, false)}</span><span class="sn">${j + 1}</span></button>`).join("")}</div>
      ${check && last ? `<div class="check"><h3>👫 Partner check<span class="th">ให้เพื่อนตรวจ</span></h3><ol>${check.map(c => `<li>☐ ${B(c)}</li>`).join("")}</ol></div>` : ""}
      <div class="backbar bottom"><button class="backbtn unit" type="button" id="toProjects">⬅ ${B(["Back to projects", "กลับไปเลือกชิ้นงาน"])}</button></div></div>`;
    on("toProjects", () => {
      const picker = view().querySelector(".project-picker");
      picker.open = true;
      picker.querySelector("summary").focus({ preventScroll: true });
      picker.scrollIntoView({ block: "start", behavior: "instant" });
    });
    view().querySelectorAll("[data-g]").forEach(b => b.onclick = () => {
      const next = +b.dataset.g;
      view().querySelector(".project-picker").open = false;
      if (next !== g) {
        g = next;
        k = 1;
        if (window.DrawPad) DrawPad.clear();
        draw();
      }
      const name = view().querySelector(".project-title h3");
      name.focus({ preventScroll: true });
      name.scrollIntoView({ block: "start", behavior: "instant" });
    });
    view().querySelectorAll("[data-k]").forEach(b => b.onclick = () => step(+b.dataset.k));
    on("dp", () => move(-1));
    on("dn", () => move(1));
  }
  function step(n) { if (n < 1 || n > G[g].steps.length) return; k = n; if (window.DrawPad) DrawPad.clear(); draw(); const card = document.getElementById("studio-step"); card.focus({preventScroll:true}); card.scrollIntoView({block:"start"}); }
  function move(d) { step(k + d); }
  keyNav = move;
  draw();
}

// =============== 📝 BOOK ACTIVITIES ===============
function Activities(start) {
  const A = D.activities;
  let i = Math.min(start, A.length - 1), shown = false, picks = {};
  function draw() {
    setHash(i);
    const a = A[i];
    let body = "";
    if (a.kind === "sort") {
      body = `<div class="sort-pool">${a.items.map((it, k) => {
        const p = picks[k];
        const st = shown ? (p ? (p === it[1] ? "ok" : "no-ok") : "") : "";
        const src = a.imgs && a.imgs[it[0]] ? assetImage(a.imgs[it[0]], "", k === 0) : Art.fig(it[0]);
        return `<div class="sort-item ${st}"><span class="no">${k + 1}</span>${src}
          <div class="tag2">${["2D", "3D"].map(t => `<button data-k="${k}" data-t="${t}" class="${p === t ? "on" : ""}">${t}</button>`).join("")}</div></div>`;
      }).join("")}</div><p class="small">Tap 2D or 3D under each picture. · แตะ 2D หรือ 3D ใต้ภาพแต่ละภาพ</p>`;
    }
    if (a.kind === "match") {
      const L = ["A", "B", "C", "D"];
      const matchPic = (key, label) => a.imgs?.[key] ? assetImage(a.imgs[key], label, true, "book-match-photo") : Art.fig(key);
      body = `<div class="match-book"><div>${a.pairs.map((p, k) => `<div class="mb-item"><span class="no">${k + 1}</span>${matchPic(p[0], `Sculpture ${k + 1}`)}</div>`).join("")}</div>
        <div>${a.order.map((j, k) => `<div class="mb-item"><span class="no let">${L[k]}</span>${matchPic(a.pairs[j][1], `Parts ${L[k]}`)}</div>`).join("")}</div></div>
        ${shown ? `<p class="answer-box">✅ ${a.pairs.map((_, k) => `${k + 1} → ${L[a.order.indexOf(k)]}`).join(" · ")}</p>` : ""}`;
    }
    if (a.example) body += `<h3 style="margin-top:14px">💡 Ideas<span class="th">ตัวอย่างไอเดีย</span></h3><div class="pics n${Math.min(a.example.length, 3)}">${a.example.map((p, j) => pic(p, "", j === 0 || p.img === "img/unit3/p56-shaded-pencil-example.webp")).join("")}</div>`;
    const rub = a.rubric ? `<div class="rub-wrap"><table class="rub"><tr><th>${B(D.rubric.title)}</th>${D.rubric.cols.map(c => `<th>${B(c)}</th>`).join("")}</tr>
      ${D.rubric.rows.map((r, k) => `<tr><td>${k + 1}. ${B(r)}</td><td></td><td></td><td></td><td></td></tr>`).join("")}</table>
      <table class="rub" style="margin-top:8px"><tr><th>Score<span class="th">คะแนน</span></th><th>Quality<span class="th">คุณภาพ</span></th><th>Result<span class="th">ผล</span></th></tr>
      ${D.rubric.levels.map(l => `<tr><td>${l[0]}</td><td>${B(l[1])}</td><td>${l[2]}</td></tr>`).join("")}</table></div>` : "";
    view().innerHTML = withSide(`<div class="q-card">
      <div class="q-head"><span>Activity ${a.num} · กิจกรรมที่ ${a.num}</span><span class="badge">📖 p.${a.page} · ${a.marks} marks</span></div>
      <div class="q-body">
        <div class="q-text">${B(a.title)}</div>
        <p style="font-weight:800">${B(a.task)}</p>
        ${a.stimulus ? `<div class="pics n1 activity-stimulus">${pic(a.stimulus, "", true)}</div>` : ""}
        ${a.kind === "match" && a.imgs ? body : ""}
        <ol class="steps">${a.steps.map(s => `<li>${B(s)}</li>`).join("")}</ol>
        ${a.kind === "match" && a.imgs ? "" : body}
        ${a.guide ? `<div class="btnrow"><button class="bigbtn pink" id="toGuide">✏️ Draw along: step by step<span class="th">วาดตามทีละขั้น</span></button></div>` : ""}
        <div class="score-card"><h3>📋 Scoring criteria<span class="th">เกณฑ์การให้คะแนน</span></h3><p style="font-weight:800;margin:0">${B(a.scoring)}</p>${rub}</div>
        <div class="btnrow"><button class="bigbtn ${shown ? "grey" : "green"}" id="ans">${shown ? `🙈 Hide answer<span class="th">ซ่อนคำตอบ</span>` : `👀 Show answer<span class="th">ดูคำตอบ</span>`}</button></div>
        ${shown ? `<div class="answer-box">✅ ${B(a.answer)}</div>` : ""}
      </div></div>
      ${navBtns(i, A.length, "ap", "an", `Unit test ➡<span class="th">แบบทดสอบ</span>`)}`,
      sideList(`📝 Activities<span class="th">กิจกรรม</span>`, A.map(x => `${esc(plain(x.title))} (p.${x.page})`), i));
    view().querySelectorAll(".tag2 button").forEach(b => b.onclick = () => { picks[+b.dataset.k] = b.dataset.t; draw(); });
    on("ans", () => { shown = !shown; draw(); });
    on("toGuide", () => { tab = "draw"; renderTabs(); go(D.guides.findIndex(g => g.id === a.guide)); });
    on("ap", () => move(-1));
    on("an", () => { if (i === A.length - 1) { tab = "test"; renderTabs(); go(0); } else move(1); });
    onJump(k => { i = k; shown = false; picks = {}; draw(); alignSourceArt(); });
  }
  function move(d) { const n = i + d; if (n < 0 || n >= A.length) return; i = n; shown = false; picks = {}; draw(); alignSourceArt(); }
  keyNav = move;
  draw();
}

// =============== ✅ UNIT TEST (class review, nothing is saved) ===============
// Only teacher's existing visual review: next/jump can otherwise leave the new picture above the sticky header.
function alignTeacherReviewPicture() {
  if (!isTeacher() || tab !== "test") return;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const picture = view().querySelector('.q-fig') || view().querySelector('.opts:has(img[data-lesson-image], svg)');
    if (!picture) return;
    const top = document.querySelector('.topbar')?.getBoundingClientRect().bottom || 60;
    const r = picture.getBoundingClientRect();
    if (r.height && (r.top < top + 6 || r.bottom > innerHeight - 6)) {
      const target = Math.max(0, scrollY + r.top - top - 10);
      window.scrollTo({top:target,behavior:"auto"});
    }
  }));
}
function TestReview(start) {
  if (!isTeacher()) return ArtAssessment();
  const Q = D.test.questions;
  let i = Math.min(start, Q.length - 1), shown = false;
  const L = ["a", "b", "c", "d"];
  const opt = o => typeof o === "string" && o.startsWith("fig:") ? Art.fig(o.slice(4)) : B(o);
  function draw() {
    setHash(i);
    const q = Q[i];
    const isPic = q.options.some(o => typeof o === "string");
    const optionPics = Array.isArray(q.optionPics);
    view().innerHTML = withSide(`<div class="q-card">
      <div class="q-head"><span>Question ${i + 1} · ข้อ ${i + 1}</span><span class="badge">📖 p.${q.page}</span></div>
      <div class="q-body">
        <div class="q-text">${B(q.q)}</div>
        ${q.img ? `<div class="q-fig">${assetImage(q.img, "", true)}${q.img === "img/unit5/q-storyboards.svg" ? `<a class="picture-zoom" href="img/unit5/q-storyboards.svg?v=20270102p101" target="_blank" rel="noopener">${B(["🔍 Open picture big", "ดูภาพใหญ่"])}</a>` : ""}</div>` : q.fig ? `<div class="q-fig">${Art.fig(q.fig)}</div>` : ""}
        <p class="small">Finger vote: a = 1 · b = 2 · c = 3 · d = 4 · ชูนิ้วเลือกคำตอบ</p>
        <div class="opts${optionPics ? " art-option-grid" : ""}">${q.options.map((o, k) => `<div class="opt ${isPic || optionPics ? "pic" : ""} c${k} ${shown ? (k === q.answer ? "right" : "dim") : ""}"><span class="let">${L[k]}</span><span style="flex:1">${optionPics ? assetImage(q.optionPics[k], "", true, "art-option-img") : ""}${opt(o)}</span></div>`).join("")}</div>
        <div class="btnrow"><button class="bigbtn ${shown ? "grey" : "green"}" id="ans">${shown ? `🙈 Hide answer<span class="th">ซ่อนคำตอบ</span>` : `👀 Show answer<span class="th">ดูคำตอบ</span>`}</button></div>
        ${shown ? `<div class="answer-box">✅ Answer: <span class="final">${L[q.answer]}</span><div>${B(q.why)}</div></div>` : ""}
      </div></div>
      ${navBtns(i, Q.length, "tp", "tn", `Class games ➡<span class="th">เกมในห้อง</span>`)}`,
      sideList(`✅ Unit test<span class="th">แบบทดสอบ</span>`, Q.map((x, k) => `${esc(plain(x.q))}`), i));
    on("ans", () => { shown = !shown; draw(); });
    on("tp", () => move(-1));
    on("tn", () => { if (i === Q.length - 1) { tab = "games"; renderTabs(); go(0); } else move(1); });
    onJump(k => { i = k; shown = false; draw(); if (Q[i].optionPics) requestAnimationFrame(scrollToLesson); else if (Q[i].img === "img/unit5/q-storyboards.svg") requestAnimationFrame(scrollToStoryboard); alignSourceArt(); alignTeacherReviewPicture(); });
  }
  function move(d) { const n = i + d; if (n < 0 || n >= Q.length) return; i = n; shown = false; if (window.DrawPad) DrawPad.clear(); draw(); if (Q[i].img === "img/unit5/q-storyboards.svg") requestAnimationFrame(scrollToStoryboard); alignSourceArt(); alignTeacherReviewPicture(); }
  keyNav = move;
  draw();
}

// =============== 🎮 CLASS GAMES (smart board) ===============
let game = "flash";
window.syncTry = () => document.querySelectorAll("[data-try]").forEach(b => { b.hidden = !window.gameRestart; });
function Games() {
  window.gameRestart = null; window.syncTry();
  setHash(0);
  const G = [
    { id: "flash", e: "🃏", en: "Flashcards", th: "บัตรคำ" },
    { id: "match", e: "🧩", en: "Match game", th: "เกมจับคู่" },
    { id: "quiz", e: "⚡", en: "Speed quiz", th: "ตอบเร็ว" },
    { id: "battle", e: "🏆", en: "Team battle", th: "แข่งเป็นทีม" },
  ];
  view().innerHTML = `<div class="game-pick">${G.map(g => `<button class="tab ${g.id === game ? "on" : ""}" style="--c:#0D2B6B" data-g="${g.id}"><span class="e">${g.e}</span>${g.en}<span class="th">${g.th}</span></button>`).join("")}</div><div id="gameBox"></div>`;
  view().querySelectorAll("[data-g]").forEach(b => b.onclick = () => { game = b.dataset.g; go(0); });
  ({ flash: Flash, match: Match, quiz: Quiz, battle: Battle })[game](document.getElementById("gameBox"));
}

function Flash(box) {
  const V = D.vocab;
  let i = 0, flipped = false;
  function draw() {
    const v = V[i];
    box.innerHTML = `<div class="panel">${withSide(`
      <div class="flash-area"><div class="flash ${flipped ? "flipped" : ""}" id="card">
        <div class="face front"><div class="em">${v[4]}</div>${esc(v[0])}<div class="small">${esc(v[1])}</div></div>
        <div class="face back"><div style="color:var(--th)">${esc(v[2])}</div><div style="font-size:.7em;margin-top:10px">${B(v[3])}</div></div>
      </div></div>
      <p class="dots">Tap the card to flip it · แตะบัตรเพื่อพลิก</p>
      <div class="btnrow"><button class="bigbtn" id="fs">🔊 Listen<span class="th">ฟังเสียง</span></button></div>
      ${navBtns(i, V.length, "fp", "fn")}`, sideList(`🃏 Cards<span class="th">บัตรคำ</span>`, V.map(x => esc(x[0])), i))}</div>`;
    on("card", () => { flipped = !flipped; document.getElementById("card").classList.toggle("flipped", flipped); });
    on("fs", () => say(v[0]));
    on("fp", () => move(-1)); on("fn", () => move(1));
    onJump(k => { i = k; flipped = false; draw(); });
  }
  function move(d) { const n = i + d; if (n < 0 || n >= V.length) return; i = n; flipped = false; draw(); }
  keyNav = move;
  window.gameRestart = () => { i = 0; flipped = false; draw(); }; window.syncTry();
  draw();
}

function Match(box) {
  let timer = null;
  cleanup = () => clearInterval(timer);
  function start() {
    window.gameRestart = start; window.syncTry();
    const pairs = shuffle(D.match).slice(0, 6);
    const tiles = shuffle(pairs.flatMap((p, k) => [{ k, s: p[0] }, { k, s: p[1] }]));
    let sel = null, left = pairs.length, t0 = Date.now(), pen = 0;
    box.innerHTML = `<div class="panel"><div class="timer" id="mt">0.0 s</div>
      <p class="dots">Tap two cards that go together. · แตะบัตร 2 ใบที่เข้าคู่กัน</p>
      <div class="match-grid">${tiles.map((t, i) => `<button class="tile" data-i="${i}">${B(t.s)}</button>`).join("")}</div></div>`;
    const mt = document.getElementById("mt");
    timer = setInterval(() => { mt.textContent = (((Date.now() - t0) / 1000) + pen).toFixed(1) + " s"; }, 100);
    box.querySelectorAll(".tile").forEach(b => b.onclick = () => {
      const i = +b.dataset.i;
      if (sel === null) { sel = i; b.classList.add("sel"); return; }
      if (sel === i) { b.classList.remove("sel"); sel = null; return; }
      const a = box.querySelector(`.tile[data-i="${sel}"]`);
      if (tiles[sel].k === tiles[i].k) {
        a.classList.add("gone"); b.classList.add("gone"); left--;
        if (!left) { clearInterval(timer); const t = (((Date.now() - t0) / 1000) + pen).toFixed(1); box.innerHTML = `<div class="panel"><div class="bigscore">⏱️ ${t} s</div><p class="feedback good">🎉 Well done!<span class="th">เก่งมาก</span></p><div class="btnrow"><button class="bigbtn green" id="ma">Play again<span class="th">เล่นอีกครั้ง</span></button></div></div>`; on("ma", start); }
      } else { pen++; a.classList.add("bad"); b.classList.add("bad"); setTimeout(() => { a.classList.remove("bad", "sel"); b.classList.remove("bad"); }, 400); }
      a.classList.remove("sel"); sel = null;
    });
  }
  box.innerHTML = `<div class="panel"><p style="text-align:center;font-weight:800">Match each pair as fast as you can!<span class="th">จับคู่ให้เร็วที่สุด</span></p><div class="btnrow"><button class="bigbtn green" id="ms">Start ▶<span class="th">เริ่ม</span></button></div></div>`;
  on("ms", start);
}

function Quiz(box) {
  const LIMIT = 20, SH = ["▲", "◆", "●", "■"];
  let timer = null, qs, i, right;
  cleanup = () => clearInterval(timer);
  function start() { window.gameRestart = start; window.syncTry(); qs = shuffle(D.quiz).slice(0, 10).map(q => ({ ...q, opts: shuffle(q.options.map((o, k) => ({ o, ok: k === 0 }))) })); i = 0; right = 0; ask(); }
  function ask() {
    const q = qs[i], t0 = Date.now();
    let done = false;
    box.innerHTML = `<div class="panel"><div class="quiz-top"><span>${i + 1} / ${qs.length}</span><span id="qt">${LIMIT}</span></div>
      <div class="timebar"><div id="tb" style="width:100%"></div></div>
      <div class="quiz-q">${B(q.q)}${q.fig ? Art.fig(q.fig) : ""}</div>
      <div class="opts">${q.opts.map((o, k) => `<button class="opt c${k}" data-k="${k}"><span class="let">${SH[k]}</span><span>${B(o.o)}</span></button>`).join("")}</div><div id="fb"></div></div>`;
    alignSourceArt();
    timer = setInterval(() => {
      const el = (Date.now() - t0) / 1000;
      document.getElementById("tb").style.width = Math.max(0, 100 - el / LIMIT * 100) + "%";
      document.getElementById("qt").textContent = Math.max(0, Math.ceil(LIMIT - el));
      if (el >= LIMIT && !done) answer(-1);
    }, 100);
    box.querySelectorAll(".opt").forEach(b => b.onclick = () => { if (!done) answer(+b.dataset.k); });
    function answer(k) {
      done = true; clearInterval(timer);
      const ok = k >= 0 && q.opts[k].ok;
      if (ok) right++;
      box.querySelectorAll(".opt").forEach((b, j) => { b.classList.add(q.opts[j].ok ? "right" : "dim"); b.disabled = true; });
      document.getElementById("fb").innerHTML = `<div class="feedback ${ok ? "good" : "bad"}">${ok ? "✅ Correct!<span class=\"th\">ถูกต้อง</span>" : k < 0 ? "⏰ Time's up!<span class=\"th\">หมดเวลา</span>" : "❌ Not quite.<span class=\"th\">ยังไม่ถูก</span>"}</div>
        <div class="btnrow"><button class="bigbtn" id="qn">${i < qs.length - 1 ? `Next ➡<span class="th">ถัดไป</span>` : `Score 🏁<span class="th">ดูคะแนน</span>`}</button></div>`;
      on("qn", () => { i++; i < qs.length ? ask() : end(); });
    }
  }
  function end() { if (isStaffNotRoy()) saveScore({ unit: Number(D.unit), section: "Class games", activity: "Speed quiz", score: right, total: qs.length, time: 0 }); box.innerHTML = `<div class="panel"><div class="bigscore">${right} / ${qs.length}</div><p class="feedback good">🎉 Great work, class!<span class="th">ทั้งห้องเก่งมาก</span></p><div class="btnrow"><button class="bigbtn green" id="qa">Play again<span class="th">เล่นอีกครั้ง</span></button></div></div>`; on("qa", start); }
  box.innerHTML = `<div class="panel"><p style="text-align:center;font-weight:800">10 questions · 20 seconds each. The whole class answers together!<span class="th">10 ข้อ ข้อละ 20 วินาที ตอบพร้อมกันทั้งห้อง</span></p><div class="btnrow"><button class="bigbtn green" id="qs">Start ▶<span class="th">เริ่ม</span></button></div></div>`;
  on("qs", start);
}

function Battle(box) {
  const NAMES = [["Red Team", "ทีมแดง"], ["Blue Team", "ทีมน้ำเงิน"], ["Yellow Team", "ทีมเหลือง"], ["Green Team", "ทีมเขียว"]];
  const pool = D.quiz.map(q => ({ q: q.q, a: q.options[0], fig: q.fig }));
  let n = 2, scores, qs, i, shown;
  function setup() {
    box.innerHTML = `<div class="panel" style="text-align:center"><p style="font-weight:800">Teams answer. Click the team that got it right.<span class="th">แต่ละทีมตอบ ครูคลิกทีมที่ตอบถูก</span></p>
      <p><b>How many teams?</b><span class="th">กี่ทีม</span></p>
      <div class="btnrow">${[2, 3, 4].map(k => `<button class="chip ${k === n ? "on" : ""}" data-n="${k}">${k}</button>`).join("")}</div>
      <div class="btnrow"><button class="bigbtn green" id="bs">Start ▶<span class="th">เริ่ม</span></button></div></div>`;
    box.querySelectorAll("[data-n]").forEach(b => b.onclick = () => { n = +b.dataset.n; setup(); });
    on("bs", () => { scores = new Array(n).fill(0); qs = shuffle(pool).slice(0, 10); i = 0; shown = false; draw(); });
  }
  const board = click => `<div class="scoreboard">${scores.map((s, k) => `<div class="team t${k}">${B(NAMES[k])}<div class="pts">${s}</div>${click ? `<button data-k="${k}">+1 point</button>` : ""}</div>`).join("")}</div>`;
  function draw() {
    const q = qs[i];
    box.innerHTML = `<div class="panel"><div class="quiz-top"><span>🏆 ${i + 1} / ${qs.length}</span></div>
      <div class="quiz-q">${B(q.q)}${q.fig ? Art.fig(q.fig) : ""}</div>
      ${shown ? `<div class="answer-box" style="text-align:center">✅ ${B(q.a)}</div>` : ""}
      ${board(true)}
      <div class="btnrow">${shown ? `<button class="bigbtn grey" id="bn">Nobody ➡<span class="th">ไม่มีทีมไหนถูก</span></button>` : `<button class="bigbtn orange" id="br">👀 Show answer<span class="th">ดูคำตอบ</span></button>`}
      <button class="bigbtn dark" id="be">End 🏁<span class="th">จบเกม</span></button></div></div>`;
    const next = () => { i++; shown = false; i < qs.length ? draw() : end(); };
    if (!shown) alignSourceArt();
    on("br", () => { shown = true; draw(); }); on("bn", next); on("be", end);
    box.querySelectorAll(".team").forEach((t, k) => t.onclick = () => { scores[k]++; next(); });   // tap anywhere on a team panel = +1 point
  }
  function end() {
    const top = Math.max(...scores), w = NAMES.slice(0, n).filter((_, k) => scores[k] === top);
    box.innerHTML = `<div class="panel"><div class="winner">🎉🏆🎉<br>${w.length > 1 ? "It's a tie!<br>" + w.map(x => x[0]).join(" & ") : w[0][0] + " wins!"}</div>${board(false)}<div class="btnrow"><button class="bigbtn green" id="ba">New game<span class="th">เกมใหม่</span></button></div></div>`;
    on("ba", setup);
  }
  setup();
}
