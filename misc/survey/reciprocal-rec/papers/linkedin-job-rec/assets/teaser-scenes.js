// ---- shared helpers for the reciprocal-rec explainer teasers (Japanese-only pages) ----
window.TZ = (function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, attrs) { return H.t2(g, x, y, s, '', attrs || {}); }
  // explanation column: title + lines [[text, size?, fill?, weight?], ...]
  function panel(g, x, y, title, color, lines) {
    var p = el('g', {}, g), yy = y;
    if (title) { T(p, x, yy, title, { 'font-size': 18, 'font-weight': 650, fill: color || C.ink }); yy += 44; }
    lines.forEach(function (l) {
      if (l === null) { yy += 22; return; }
      if (typeof l === 'string') l = [l];
      T(p, x, yy, l[0], { 'font-size': l[1] || 16, fill: l[2] || C.ink, 'font-weight': l[3] || 400 });
      yy += (l[1] || 16) + 10;
    });
    return p;
  }
  // paired horizontal bars (orange vs blue) on a common linear axis
  // o: {x0, x1, v0, v1, y0, rowH, rows:[{label, a, b, la, lb}], t0, dt, ticks:[..], fmt}
  function pairs(g, o) {
    var sc = function (v) { return o.x0 + (v - o.v0) / (o.v1 - o.v0) * (o.x1 - o.x0); };
    var yEnd = o.y0 + o.rows.length * o.rowH;
    (o.ticks || []).forEach(function (v) {
      el('line', { x1: sc(v), x2: sc(v), y1: o.y0 - 8, y2: yEnd, stroke: C.hair, 'stroke-width': 1 }, g);
      el('text', { x: sc(v), y: yEnd + 22, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.fmt ? o.fmt(v) : String(v);
    });
    el('line', { x1: o.x0, x2: o.x0, y1: o.y0 - 8, y2: yEnd, stroke: C.ink, 'stroke-width': 1.5 }, g);
    var items = [];
    o.rows.forEach(function (r, i) {
      var y = o.y0 + i * o.rowH, bh = (o.rowH - 14) / 2;
      T(g, o.x0 - 12, y + bh + 6, r.label, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      [['a', C.a, 0], ['b', C.b, 1]].forEach(function (k) {
        if (r[k[0]] == null) return;
        var rect = el('rect', { x: o.x0, y: y + k[2] * (bh + 2), width: 0, height: bh, fill: k[1] }, g);
        var lab = el('text', { x: sc(r[k[0]]) + 6, y: y + k[2] * (bh + 2) + bh - 3, 'font-size': 14, 'font-weight': 600, fill: k[1] }, g);
        lab.textContent = r['l' + k[0]] || String(r[k[0]]);
        items.push({ rect: rect, lab: lab, w: sc(r[k[0]]) - o.x0, t0: o.t0 + i * (o.dt || 0.5) + k[2] * 0.25 });
      });
    });
    return items;
  }
  function renderBars(items, t) {
    items.forEach(function (b) {
      b.rect.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.7))));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
  }
  // title card: o = {cards:[[label, value]...], venue, title:[l1,l2], sub, authors:[..lines], url}
  function title(g, o) {
    var n = o.cards.length, w = 300, gap = 60, x = 480 - (n * w + (n - 1) * gap) / 2;
    o.cards.forEach(function (c, i) {
      var cx = x + i * (w + gap);
      el('rect', { x: cx, y: 40, width: w, height: 70, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 68, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 96, c[1], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 170, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 220 + i * 40, 'font-size': o.tsize || 32, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 220 + o.title.length * 40;
    T(g, 480, y + 2, o.sub, { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 50 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 60 + o.authors.length * 26 + 20, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
    T(g, 480, 512, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
  }
  function note(g, s) { return T(g, 940, 520, s, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }); }
  function fades(gs, B, t) {
    gs.forEach(function (g, i) {
      var a = B[i], b = B[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
  }
  // a small binary tree drawn from a nested spec: {l:'B', y:[..], n:[..]} or {leaf:'1'}
  // returns {g, nodes:[{el, depth}], edges:[...]} ; dx halves per level
  function tree(g, spec, x, y, dx, dy, color) {
    var out = { nodes: [], edges: [] };
    (function rec(s, x, y, dx, d) {
      if (s.leaf != null) {
        var r = el('rect', { x: x - 20, y: y - 16, width: 40, height: 32, rx: 6, fill: '#fff', stroke: color, 'stroke-width': 1.8 }, g);
        var tx = el('text', { x: x, y: y + 6, 'font-size': 16, 'text-anchor': 'middle', fill: C.ink }, g); tx.textContent = s.leaf;
        out.nodes.push({ el: r, tx: tx, d: d, leaf: true });
        return;
      }
      [[s.yes, -1, '1'], [s.no, 1, '0']].forEach(function (c) {
        var e = el('line', { x1: x, y1: y + 18, x2: x + c[1] * dx, y2: y + dy - 18, stroke: color, 'stroke-width': 1.8 }, g);
        var lb = el('text', { x: x + c[1] * dx / 2 + c[1] * 10, y: y + dy / 2 + 4, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g); lb.textContent = c[2];
        out.edges.push({ el: e, lb: lb, d: d });
        rec(c[0], x + c[1] * dx, y + dy, dx / 2, d + 1);
      });
      var ci = el('circle', { cx: x, cy: y, r: 20, fill: color }, g);
      var tx = el('text', { x: x, y: y + 6, 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle', fill: '#fff' }, g); tx.textContent = s.l;
      out.nodes.push({ el: ci, tx: tx, d: d });
    })(spec, x, y, dx, 0);
    return out;
  }
  return { T: T, panel: panel, pairs: pairs, renderBars: renderBars, title: title, note: note, fades: fades, tree: tree };
})();
// =====================================================================
// teaser-scenes.js — Kenthapadi, Le, Venkataraman, Personalized Job Recommendation System at LinkedIn:
// Practical Challenges and Lessons Learned (RecSys 2017). Unofficial explainer.
// Written from the authors' talk slides only (the two-page paper itself was not available). All scenes
// are schematics (labelled 模式図); no quantitative results are shown because none were available.
// Colours: orange = ranking by the probability of applying alone, and its problems; blue = the system's fixes.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'LinkedIn の求人推薦は、利用者が<span class="A">応募する確率の順</span>に求人を並べる。課題は 3 つある。', en: '' },
    { ja: '1. 応答を速くするため、決定木から作った<span class="B">検索の式</span>で候補の求人を先に絞る。', en: '' },
    { ja: '2. 全体のモデルに<span class="B">利用者ごとと求人ごとのモデル</span>を足す GLMix で、数十億のパラメータを学習する。', en: '' },
    { ja: '3. 応募が偏らないよう、少なすぎる求人の得点を上げ、多すぎる求人の得点を下げる。', en: '' },
    { ja: '大規模な求人推薦の実務の課題と、市場の側の目的を加える必要をまとめた発表。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function box(g, x, y, w, h, color, l1, l2) {
    el('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: '#fff', stroke: color, 'stroke-width': 2 }, g);
    T(g, x + w / 2, y + (l2 ? h / 2 - 2 : h / 2 + 6), l1, { 'font-size': 15, 'font-weight': 600, 'text-anchor': 'middle', fill: C.ink });
    if (l2) T(g, x + w / 2, y + h / 2 + 20, l2, { 'font-size': 13, 'text-anchor': 'middle', fill: C.muted });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.ink, 'stroke-width': 1.8 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1), s = 8;
    el('path', { d: 'M' + x2 + ' ' + y2 + ' L' + (x2 - s * Math.cos(a - 0.45)) + ' ' + (y2 - s * Math.sin(a - 0.45)) + ' L' + (x2 - s * Math.cos(a + 0.45)) + ' ' + (y2 - s * Math.sin(a + 0.45)) + ' Z', fill: color || C.ink }, g);
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: pipeline =====
    var g1 = S.g[0];
    var steps = [['すべての求人', ''], ['候補の絞り込み', '課題 1'], ['順位づけ P(応募)', '課題 2'], ['並べ替え・表示', '課題 3']];
    S.s1 = steps.map(function (s, k) {
      var gg = el('g', {}, g1), y = 110 + k * 92;
      box(gg, 80, y, 260, 62, k === 2 ? C.a : C.ink, s[0], '');
      if (s[1]) T(gg, 360, y + 37, s[1], { 'font-size': 15, 'font-weight': 650, fill: C.b });
      if (k < 3) arrow(gg, 210, y + 64, 210, y + 88);
      return { g: gg, t0: 1.0 + k * 0.6 };
    });
    S.p1 = TZ.panel(g1, PX, 140, 'JYMBII', C.a, [['Jobs You May Be', 15], ['Interested In', 15], null, ['利用者：職歴・技能・学歴・つながり', 14, C.muted], ['求人：職種・説明文・勤務地・会社', 14, C.muted]]);
    TZ.note(g1, '模式図（発表スライドから作図）');

    // ===== scene 2: decision tree -> query =====
    var g2 = S.g[1];
    S.tree2 = el('g', {}, g2);
    var tr = TZ.tree(S.tree2, { l: '職', yes: { l: '階', yes: { leaf: '+' }, no: { leaf: '−' } }, no: { l: '技', yes: { leaf: '+' }, no: { leaf: '−' } } }, 260, 130, 110, 100, C.b);
    T(g2, 80, 96, '職：職種の一致　階：役職の階層の一致　技：技能の一致', { 'font-size': 14, fill: C.muted });
    S.q2 = el('g', {}, g2);
    el('rect', { x: 80, y: 410, width: 500, height: 52, rx: 8, fill: C.bsoft }, S.q2);
    T(S.q2, 100, 442, '(職 AND 階) OR (技) を重みつきの WAND の式に', { 'font-size': 15, fill: C.b, 'font-weight': 600 });
    S.p2 = TZ.panel(g2, PX, 140, '候補の絞り込み', C.b, [['上位の求人を正例、', 15], ['下位を負例にした決定木の', 15], ['根から葉への道を', 15], ['条件の組み合わせにする', 15], null, ['A/B テストで反応の指標は', 14, C.muted], ['下がらなかった', 14, C.muted]]);
    TZ.note(g2, '模式図（条件の組み合わせは解説者が置いた例）');

    // ===== scene 3: GLMix =====
    var g3 = S.g[2];
    var parts = [['全体のモデル', '密な特徴（職種の類似度など）', C.ink], ['利用者ごとのモデル', '疎な交差特徴', C.b], ['求人ごとのモデル', '疎な交差特徴', C.b]];
    S.m3 = parts.map(function (p, k) {
      var gg = el('g', {}, g3), y = 120 + k * 100;
      box(gg, 80, y, 300, 70, p[2], p[0], p[1]);
      if (k > 0) T(gg, 60, y + 42, '+', { 'font-size': 24, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
      return { g: gg, t0: 16.8 + k * 0.7 };
    });
    S.n3 = T(g3, 80, 460, '数百万のモデル × 数千の特徴 ＝ 数十億のパラメータ', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 140, 'GLMix', C.b, [['各モデルは自分のデータ', 15], ['だけで学べるので、', 15], ['利用者・求人ごとに分けて', 15], ['並列に学習し、', 15], ['全体のモデルと交互に更新', 15]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: redistribution =====
    var g4 = S.g[3];
    T(g4, 80, 96, '締め切りまでの応募の数の予測にもとづく介入（LiJAR）', { 'font-size': 15, fill: C.muted });
    var bk = [['予測が少なすぎる', '得点を上げる', C.b], ['その間', '何もしない', C.muted], ['予測が多すぎる', '得点を下げる', C.a]];
    S.b4 = bk.map(function (b, k) {
      var gg = el('g', {}, g4), y = 130 + k * 96;
      el('rect', { x: 80, y: y, width: 480, height: 70, rx: 10, fill: '#fff', stroke: b[2], 'stroke-width': 2 }, gg);
      T(gg, 104, y + 43, b[0], { 'font-size': 17, fill: C.ink });
      T(gg, 360, y + 43, b[1], { 'font-size': 17, 'font-weight': 650, fill: b[2] });
      return { g: gg, t0: 24.8 + k * 0.7 };
    });
    S.n4 = T(g4, 80, 452, '実験では、その日までの応募数（8 未満、8〜100、100 超）で求人を分けて比べた', { 'font-size': 15, fill: C.ink });
    S.p4 = TZ.panel(g4, PX, 140, '応募の再配分', C.b, [['応募する確率の順は', 15], ['反応の最適化にすぎない', 15], null, ['採用まで予測する案は、', 14, C.muted], ['データの機密と偏りの', 14, C.muted], ['おそれから採らなかった', 14, C.muted]]);
    TZ.note(g4, '模式図（規則は発表スライドの説明による）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['対象', 'LinkedIn の求人推薦'], ['形式', '2 ページの発表要旨']],
      venue: 'ACM RECSYS 2017', title: ['Personalized Job Recommendation', 'System at LinkedIn: Practical', 'Challenges and Lessons Learned'], tsize: 28,
      sub: 'LinkedIn の個人化した求人推薦システム：実務の課題と教訓', authors: ['Krishnaram Kenthapadi, Benjamin Le, Ganesh Venkataraman'], url: 'doi.org/10.1145/3109859.3109921'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (s) { s.g.setAttribute('opacity', seg(t, s.t0, s.t0 + 0.5)); });
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.6));
    S.tree2.setAttribute('opacity', seg(t, 8.8, 9.6));
    S.q2.setAttribute('opacity', seg(t, 10.6, 11.2));
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));
    S.m3.forEach(function (m) { m.g.setAttribute('opacity', seg(t, m.t0, m.t0 + 0.5)); });
    S.n3.setAttribute('opacity', seg(t, 19.2, 19.8));
    S.p3.setAttribute('opacity', seg(t, 20.2, 21.0));
    S.b4.forEach(function (b) { b.g.setAttribute('opacity', seg(t, b.t0, b.t0 + 0.5)); });
    S.n4.setAttribute('opacity', seg(t, 27.4, 28.0));
    S.p4.setAttribute('opacity', seg(t, 28.2, 29.0));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
