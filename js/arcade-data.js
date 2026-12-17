// Game Arcade adapter for the Arts site: each unit's quiz, unit test, match pairs and word cards
// (all [English, Thai] pairs) become game items. Thai shows under the English when Thai is on.
(() => {
  const thOn = () => store.get("thai", true);
  const BT = p => !p ? "" : Array.isArray(p) ? (thOn() && p[1] ? `${esc(p[0])}<span class="th" lang="th">${esc(p[1])}</span>` : esc(p[0])) : esc(p);
  const en = p => Array.isArray(p) ? p[0] : p;
  const plain = h => AnswerCheck.plain(h);
  const uniq = (list, key) => { const seen = new Set(); return list.filter(x => { const k = key(x); if (seen.has(k)) return false; seen.add(k); return true; }); };
  const isFigureOption = o => typeof o === "string" && o.startsWith("fig:");
  const option = o => isFigureOption(o) ? `<span class="ar-art-option">${Art.fig(o.slice(4))}</span>` : BT(o);
  const item = (row, options) => {
    const correct = options[0];
    const media = row.img
      ? `<img src="${esc(row.img)}" alt="${thOn() ? "Picture for this question · ภาพประกอบคำถาม" : "Picture for this question"}">`
      : row.fig ? Art.fig(row.fig) : "";
    const visual = !!media || options.some(isFigureOption);
    return { q: BT(row.q), opts: options.map(option), a: en(correct), aShow: option(correct),
      fig: media ? `<figure class="ar-question-media">${media}</figure>` : "",
      alts: Array.isArray(correct) && correct[1] ? [correct[1]] : [],
      why: row.why ? BT(row.why) : "",
      // Meteor has no picture slot. Keep picture-dependent questions in the choice modes.
      typeable: !visual && AnswerCheck.typeable(en(row.q), en(correct)) };
  };
  async function load(uid) {
    const d = await fetch(`content/unit${uid}.json`, { cache: "no-cache" }).then(r => r.json());
    const items = [], pairs = [];
    (d.quiz || []).forEach(q => items.push(item(q, q.options)));
    ((d.test && d.test.questions) || []).forEach(q => {
      const o = q.options.slice(); const a = typeof q.answer === "number" ? q.answer : 0;
      const right = o.splice(a, 1)[0];
      items.push(item(q, [right, ...o]));
    });
    (d.match || []).forEach(p => pairs.push([BT(p[0]), BT(p[1])]));
    const words = (d.vocab || []).filter(v => v && v[0]);
    words.forEach(v => {
      const others = words.filter(x => x[0] !== v[0]).map(x => x[0]).sort(() => Math.random() - 0.5).slice(0, 3);
      if (!others.length) return;
      items.push({ q: `${thOn() ? "Type the English word for" : "Which word goes here?"} <b>${esc(thOn() ? v[2] : (v[3] ? String(v[3][0]).replace(new RegExp(v[0], "i"), "____") : v[2]))}</b>${v[4] ? " " + v[4] : ""}`,
        opts: [v[0], ...others].map(esc), a: v[0], aShow: esc(v[0]), alts: [], why: v[3] ? BT(v[3]) : "", typeable: plain(v[0]).length <= 24 });
      pairs.push([esc(v[0]), esc(v[2])]);
    });
    const cfg = UNITS.find(u => u.id === uid) || {};
    return { title: `${cfg.icon || ""} Unit ${Number(uid)}: ${en(cfg.title || d.title || "")}`,
      items: uniq(items, i => plain(i.q).toLowerCase() + "|" + plain(i.a).toLowerCase() + "|" + i.fig),
      pairs: uniq(pairs, p => plain(p[0]) + "|" + plain(p[1])) };
  }
  window.thaiOn = window.thaiOn || thOn;
  window.ARCADE_SITE = {
    name: "Arts", tag: "Arts: Arcade", strict: false,
    units: UNITS.filter(u => u.state === "ready").map(u => ({ id: u.id, label: "Unit " + Number(u.id), icon: u.icon })),
    unitNo: uid => Number(uid),
    load
  };
})();
