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
// teaser-scenes.js — Christakopoulou, Kawale, Banerjee, Recommendation with Capacity Constraints
// (CIKM 2017; arXiv 1701.05228v2 "Recommendation under Capacity Constraints"). Unofficial explainer.
// Scenes 1-3 are schematics with explainer-chosen toy numbers (labelled 模式図). Scene 4 uses the values
// stated in the text of Section 4.4 (MovieLens 100K, alpha = 0.2).
// Colours: orange = unconstrained PMF / BPR and the overflow it causes; blue = Cap-PMF / Cap-BPR.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">精度だけで推薦</span>すると、人気のアイテムに利用者が集まり、容量を超える。', en: '' },
    { ja: '推薦に従う確率と予測のスコアの積を足して、アイテムごとの<span class="B">期待利用数</span>を出す。', en: '' },
    { ja: '期待利用数が容量を超えた分に滑らかな罰則をかけ、予測の損失と重み α で足して学習する。', en: '' },
    { ja: 'MovieLens 100K では、容量の損失が 11.29 から 1.65 に下がり、RMSE は 0.38 から 0.71 に上がった。', en: '' },
    { ja: '推薦の集中による混雑を、容量の制約として推薦の学習に入れた研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  // three items with capacities and (toy) expected usages
  var ITEMS = [{ n: 'A', cap: 3, a: 5.2, b: 2.8 }, { n: 'B', cap: 3, a: 1.4, b: 2.6 }, { n: 'C', cap: 3, a: 0.6, b: 1.8 }];
  var UX = 50; // px per user

  function items(g, key, color, t0) {
    var out = [];
    ITEMS.forEach(function (it, k) {
      var y = 140 + k * 110;
      T(g, 80, y + 28, '店 ' + it.n, { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      el('rect', { x: 150, y: y, width: 6 * UX, height: 40, rx: 6, fill: C.panel }, g);
      var bar = el('rect', { x: 150, y: y, width: 0, height: 40, rx: 6, fill: color, 'fill-opacity': 0.85 }, g);
      el('line', { x1: 150 + it.cap * UX, x2: 150 + it.cap * UX, y1: y - 10, y2: y + 50, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, g);
      T(g, 150 + it.cap * UX, y - 16, '容量', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
      out.push({ bar: bar, w: it[key] * UX, t0: t0 + k * 0.5 });
    });
    return out;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: overflow under accuracy-only recommendation =====
    var g1 = S.g[0];
    T(g1, 80, 96, '各店の期待利用数（人）', { 'font-size': 15, fill: C.muted });
    S.b1 = items(g1, 'a', C.a, 1.0);
    S.over1 = T(g1, 470, 168, '容量を超える', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    S.p1 = TZ.panel(g1, PX, 140, '精度だけで推薦する', C.a, [['多くの利用者に', 16], ['同じ人気の店を勧める', 16], null, ['行列、品切れ、', 15, C.muted], ['サーバーの過負荷', 15, C.muted]]);
    TZ.note(g1, '模式図（数値は解説者が置いた例）');

    // ===== scene 2: expected usage =====
    var g2 = S.g[1];
    T(g2, 80, 96, '店 A の期待利用数', { 'font-size': 15, fill: C.muted });
    var rows = [[0.9, 0.95], [0.5, 0.9], [0.8, 0.7], [0.2, 0.8]];
    S.r2 = rows.map(function (r, k) {
      var y = 130 + k * 56, gg = el('g', {}, g2);
      T(gg, 80, y + 20, '利用者 ' + (k + 1), { 'font-size': 15, fill: C.ink });
      T(gg, 190, y + 20, 'p = ' + r[0].toFixed(1), { 'font-size': 15, fill: C.b });
      T(gg, 280, y + 20, '×', { 'font-size': 15, fill: C.muted });
      T(gg, 310, y + 20, 'σ(スコア) = ' + r[1].toFixed(2), { 'font-size': 15, fill: C.ink });
      T(gg, 480, y + 20, '= ' + (r[0] * r[1]).toFixed(2), { 'font-size': 15, 'font-weight': 600, fill: C.b });
      return { g: gg, t0: 8.8 + k * 0.6 };
    });
    var sum = rows.reduce(function (s, r) { return s + r[0] * r[1]; }, 0);
    el('line', { x1: 80, x2: 560, y1: 362, y2: 362, stroke: C.ink, 'stroke-width': 1.2 }, g2);
    S.s2 = T(g2, 80, 396, '合計 ' + sum.toFixed(2) + ' 人 を容量と比べる', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    S.p2 = TZ.panel(g2, PX, 140, '期待利用数', C.b, [['p：推薦に従う確率', 15], ['σ(スコア)：予測を 0〜1 に', 15], null, ['E[usage(j)] = Σ p σ(r)', 15, C.muted]]);
    TZ.note(g2, '模式図（数値は解説者が置いた例）');

    // ===== scene 3: penalised objective =====
    var g3 = S.g[2];
    T(g3, 80, 96, '容量を超えた分への罰則（ロジスティック損失）', { 'font-size': 15, fill: C.muted });
    var X0 = 120, Y0 = 380, SX = 50, SY = 60;
    el('line', { x1: X0 - 10, x2: X0 + 8.4 * SX, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.4 }, g3);
    el('line', { x1: X0 + 4 * SX, x2: X0 + 4 * SX, y1: Y0 + 6, y2: 120, stroke: C.hair, 'stroke-width': 1.2 }, g3);
    T(g3, X0 + 4 * SX, Y0 + 26, '容量', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, X0 + 8.4 * SX, Y0 + 26, '期待利用数', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var d = '';
    for (var i = 0; i <= 84; i++) {
      var x = i / 10, z = x - 4, y = Math.log(1 + Math.exp(z));
      d += (i ? 'L' : 'M') + (X0 + x * SX).toFixed(1) + ' ' + (Y0 - y * SY).toFixed(1);
    }
    S.curve3 = el('path', { d: d, fill: 'none', stroke: C.b, 'stroke-width': 3 }, g3);
    var len = 900; S.curve3.setAttribute('stroke-dasharray', len); S.len3 = len;
    S.f3 = T(g3, 80, 450, '(1 − α) × 予測の損失 ＋ α × 容量の罰則', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 140, '重み α で釣り合わせる', C.b, [['α = 0：元の PMF', 15], ['α = 1：容量だけ（onlyCap）', 15], null, ['PMF・BPR・GeoMF の', 15, C.muted], ['どれにも足せる', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: Section 4.4 values =====
    var g4 = S.g[3];
    T(g4, 70, 70, 'MovieLens 100K、α = 0.2（本文 4.4 節）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.bars4a = TZ.pairs(g4, { x0: 250, x1: 800, v0: 0, v1: 12, y0: 120, rowH: 90, t0: 24.6, dt: 0.6, ticks: [0, 4, 8, 12],
      rows: [{ label: '容量の損失', a: 11.29, b: 1.65, la: 'PMF 11.29', lb: 'Cap-PMF 1.65' }] });
    S.bars4b = TZ.pairs(g4, { x0: 250, x1: 800, v0: 0, v1: 1.0, y0: 290, rowH: 90, t0: 26.2, dt: 0.6, ticks: [0, 0.5, 1.0],
      rows: [{ label: 'RMSE', a: 0.38, b: 0.71, la: 'PMF 0.38', lb: 'Cap-PMF 0.71' }] });
    S.l4 = T(g4, 70, 460, 'BPR では容量の損失 4.51 → 0.08、ペアの 0/1 損失 0.12 → 0.14', { 'font-size': 15, fill: C.ink });
    TZ.note(g4, '値が小さいほど良い。橙：従来法　青：容量つき');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['容量の損失（MovieLens 100K）', '11.29 → 1.65'], ['RMSE', '0.38 → 0.71']],
      venue: 'CIKM 2017', title: ['Recommendation with', 'Capacity Constraints'], tsize: 32,
      sub: '容量の制約のある推薦', authors: ['Konstantina Christakopoulou, Jaya Kawale, Arindam Banerjee'], url: 'arxiv.org/abs/1701.05228'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.b1.forEach(function (b) { b.bar.setAttribute('width', b.w * H.ease(seg(t, b.t0, b.t0 + 0.8))); });
    S.over1.setAttribute('opacity', seg(t, 2.6, 3.2));
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.6));
    S.r2.forEach(function (r) { r.g.setAttribute('opacity', seg(t, r.t0, r.t0 + 0.4)); });
    S.s2.setAttribute('opacity', seg(t, 11.6, 12.2));
    S.p2.setAttribute('opacity', seg(t, 12.4, 13.2));
    S.curve3.setAttribute('stroke-dashoffset', S.len3 * (1 - seg(t, 16.8, 18.6)));
    S.p3.setAttribute('opacity', seg(t, 18.6, 19.4));
    S.f3.setAttribute('opacity', seg(t, 19.8, 20.4));
    TZ.renderBars(S.bars4a, t);
    TZ.renderBars(S.bars4b, t);
    S.l4.setAttribute('opacity', seg(t, 28.0, 28.7));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
