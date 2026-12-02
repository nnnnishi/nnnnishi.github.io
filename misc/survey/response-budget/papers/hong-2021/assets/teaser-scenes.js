// ---- shared helpers for the response-budget explainer teasers (Japanese-only pages) ----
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
  // a row of slot cells (one resource's timeline). returns array of rects; fill set in render or here
  // o: {x, y, n, w, h, label, states:[0 free | 1 booked | 2 highlight-a | 3 highlight-b], gap}
  function slots(g, o) {
    var cells = [], gap = o.gap == null ? 3 : o.gap;
    if (o.label) T(g, o.x - 12, o.y + o.h / 2 + 6, o.label, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
    for (var k = 0; k < o.n; k++) {
      var s = o.states ? o.states[k] : 0;
      cells.push(el('rect', { x: o.x + k * o.w, y: o.y, width: o.w - gap, height: o.h, rx: 4,
        fill: s === 1 ? C.gray : s === 2 ? C.a : s === 3 ? C.b : '#fff', stroke: s ? 'none' : C.hair, 'stroke-width': 1.4 }, g));
    }
    return cells;
  }
  function fillOf(s) { return s === 1 ? C.gray : s === 2 ? C.a : s === 3 ? C.b : s === 4 ? '#FCEBDF' : s === 5 ? C.bsoft : '#fff'; }
  return { T: T, panel: panel, pairs: pairs, renderBars: renderBars, title: title, note: note, fades: fades, tree: tree, slots: slots, fillOf: fillOf };
})();
// =====================================================================
// teaser-scenes.js — Hong, Huang, Lam, Learning-Based Robust Optimization: Procedures and Statistical
// Guarantees (Management Science 2021). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses the required sample sizes of the paper's Table 1
// (eps = delta = 0.05): scenario approach 181 / 336 / 1237 / 2331 for d = 5 / 11 / 50 / 100; proposed 59.
// Colours: orange = scenario approach; blue = learning-based RO.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">シナリオ法</span>はデータのすべての点で制約を満たす解を確率制約の近似にする。', en: '' },
    { ja: '保証に要る標本の数は決定変数の次元とともに増える。', en: '' },
    { ja: '<span class="B">提案法</span>は一部のデータで集合の形を学び、残りのデータの順位で大きさを決める。', en: '' },
    { ja: 'ε = δ = 0.05 なら、次元によらず 59 個の標本で大きさを較正できる。', en: '' },
    { ja: '形は学習で、大きさは順序統計量で。保証は分布によらない。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690, CX = 320, CY = 280;
  var R = H.rng(31), PTS = [];
  for (var i = 0; i < 44; i++) {
    var a = R() + R() + R() - 1.5, b = R() + R() + R() - 1.5;
    PTS.push([CX + (a + 0.4 * b) * 120, CY - b * 90]);
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 90, 62, 'ξ のデータ（2 成分）。すべての点で制約を満たす', { 'font-size': 15, fill: C.muted });
    S.d1 = PTS.map(function (p) { return el('circle', { cx: p[0], cy: p[1], r: 5, fill: C.a }, g1); });
    S.p1 = TZ.panel(g1, PX, 160, 'シナリオ法', C.a, [['データの点の数だけ', 15], ['制約を並べる', 15]]);
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 90, 62, '保証に要る標本の数（ε = δ = 0.05）', { 'font-size': 15, fill: C.muted });
    var sg = [[5, 181], [11, 336], [50, 1237], [100, 2331]];
    S.s2 = sg.map(function (d, k) {
      var x = 130 + k * 115, h = d[1] / 2331 * 300;
      var g = el('g', {}, g2);
      el('rect', { x: x, y: 430 - h, width: 64, height: h, rx: 4, fill: C.a }, g);
      el('text', { x: x + 32, y: 420 - h, 'font-size': 17, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' }, g).textContent = d[1];
      T(g, x + 32, 458, 'd = ' + d[0], { 'font-size': 15, 'text-anchor': 'middle' });
      return g;
    });
    el('line', { x1: 110, x2: 600, y1: 430, y2: 430, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    S.p2 = TZ.panel(g2, PX, 160, '次元とともに増える', C.a, [['決定変数の次元 d に', 15], ['ほぼ比例', 15]]);
    TZ.note(g2, '論文の表 1 の値');

    // ===== scene 3 =====
    var g3 = S.g[2];
    T(g3, 90, 62, 'D₁（○）で楕円の形を学び、D₂（●）の順位で大きさを決める', { 'font-size': 15, fill: C.muted });
    S.d3 = PTS.map(function (p, k) {
      return el('circle', { cx: p[0], cy: p[1], r: 5, fill: k % 2 ? C.b : '#fff', stroke: C.b, 'stroke-width': 1.6 }, g3);
    });
    S.shape = el('ellipse', { cx: CX, cy: CY, rx: 60, ry: 40, transform: 'rotate(-20 ' + CX + ' ' + CY + ')', fill: 'none', stroke: C.b, 'stroke-width': 1.8, 'stroke-dasharray': '6 5' }, g3);
    S.size = el('ellipse', { cx: CX, cy: CY, rx: 60, ry: 40, transform: 'rotate(-20 ' + CX + ' ' + CY + ')', fill: C.b, 'fill-opacity': 0.08, stroke: C.b, 'stroke-width': 2.4 }, g3);
    S.p3 = TZ.panel(g3, PX, 160, '2 段階', C.b, [['1. 形：楕円・和集合・PCA', 15], ['2. 大きさ：i* 番目の値', 15], null, ['i* は二項分布の和から', 15, C.muted], ['決まる順位', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 70, '保証に要る標本の数（ε = δ = 0.05。論文の表 1）', { 'font-size': 16, 'font-weight': 600 });
    S.b4 = TZ.pairs(g4, {
      x0: 160, x1: 600, v0: 0, v1: 2500, y0: 120, rowH: 82, t0: 24.6, dt: 0.6, ticks: [0, 1000, 2000],
      rows: [
        { label: 'd = 5', a: 181, b: 59 }, { label: 'd = 11', a: 336, b: 59 },
        { label: 'd = 50', a: 1237, b: 59 }, { label: 'd = 100', a: 2331, b: 59 }
      ]
    });
    S.p4 = TZ.panel(g4, PX + 30, 150, '次元によらない', C.b, [['提案法は常に 59', 15, C.b, 600], ['シナリオ法は 181〜2331', 15, C.a, 600], null, ['ただし 1/ε に', 15, C.muted], ['ほぼ比例して増える', 15, C.muted]]);
    TZ.note(g4, '論文の表の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['保証', '信頼度 1 − δ で実行可能'], ['較正の標本の数', 'log δ / log(1 − ε) 以上']],
      venue: 'MANAGEMENT SCIENCE 2021', title: ['Learning-Based Robust Optimization:', 'Procedures and Statistical Guarantees'], tsize: 28,
      sub: '学習にもとづく頑健最適化：手順と統計的な保証', authors: ['L. Jeff Hong, Zhiyuan Huang, Henry Lam'], url: 'doi.org/10.1287/mnsc.2020.3640'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.d1.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 0.8 + i * 0.06, 1.2 + i * 0.06)); });
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    S.s2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 9.0 + i * 0.8, 9.6 + i * 0.8)); });
    S.p2.setAttribute('opacity', seg(t, 12.4, 13.2));
    S.shape.setAttribute('opacity', seg(t, 17.2, 18.0));
    var k = 1 + 1.9 * seg(t, 19.0, 21.5);
    S.size.setAttribute('rx', 60 * k); S.size.setAttribute('ry', 40 * k);
    S.size.setAttribute('opacity', seg(t, 18.8, 19.2));
    S.p3.setAttribute('opacity', seg(t, 18.0, 18.8));
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
