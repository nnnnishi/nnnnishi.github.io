// ---- shared helpers for the explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Bogunovic, Mitrovic, Scarlett & Cevher, Robust Submodular Maximization (ICML 2017).
// Unofficial explainer. Scene 1 is the paper's Table 2 example with n = 10, eps = 1; scenes 2-3 draw the set sizes used
// by OSU and PRo; scene 4 plots tau^2 and tau log2 tau (the sizes used in the paper's experiments).
// Colours: orange = OSU, plain greedy, removed elements; blue = PRo and what remains.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T, PX = 690;

  var CAPTIONS = [
    { ja: '<span class="A">貪欲法</span>は価値の重なる要素を見送るので、1件が消えると代わりが残らないことがある。', en: '' },
    { ja: '先行研究の方法は備えに <span class="A">τ² 件ほど</span>を使い、τ が √k に近づくと枠を使い切る。', en: '' },
    { ja: '<span class="B">PRo</span> は小さいバケットを多く、大きいバケットを少なく作り、どの段にも損失の小さいものを残す。', en: '' },
    { ja: '同じ 100 件の枠で、<span class="B">備えられる削除の数</span>が 10 件から 22 件に増える。', en: '' },
    { ja: '件数を守った1つの集合に、k が大きいとき 0.387 倍に近づく保証がつく。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 25, 33, 40];

  // scene 3: tau = 8, eta = 2. removed cells are chosen by hand (8 of them), one list per row
  var TAU = 8, ETA = 2, CELL = 34;
  var CUT = [[1, 8], [2, 3], [9, 11], [6, 13]];
  var ROWS = [0, 1, 2, 3].map(function (i) {
    var size = Math.pow(2, i) * ETA, nb = Math.ceil(TAU / Math.pow(2, i)), hit = [];
    for (var j = 0; j < nb; j++) hit.push(CUT[i].filter(function (c) { return Math.floor(c / size) === j; }).length);
    var best = hit.indexOf(Math.min.apply(null, hit));
    return { size: size, nb: nb, best: best, lost: hit[best] };
  });
  var F4 = { a: function (t) { return t * t; }, b: function (t) { return t * Math.log2(t); } };

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0], U = 38;
    S.r1 = [['貪欲法が選ぶ s₁ と s₂', C.a, 10, 1, '1'], ['備えのある s₁ と s₃', C.b, 1, 9, '9']].map(function (r, k) {
      var y = 130 + k * 190;
      T(g1, 90, y - 24, r[0], { 'font-size': 19, 'font-weight': 650, fill: r[1] });
      el('rect', { x: 90, y: y, width: (r[2] + r[3]) * U, height: 60, rx: 4, fill: '#fff', stroke: r[1], 'stroke-width': 1.8, 'stroke-dasharray': '6 5' }, g1);
      var a = el('rect', { x: 90, y: y, width: r[2] * U - 1, height: 60, rx: 4, fill: r[1] }, g1);
      el('rect', { x: 90 + r[2] * U, y: y, width: r[3] * U, height: 60, rx: 4, fill: r[1] }, g1);
      T(g1, 90, y + 92, k ? 's₁ だけが持つ価値は 1。残り 9 は s₃ と重なる' : 's₁ の価値 10 に、代わりがない', { 'font-size': 16, fill: C.muted });
      T(g1, 530, y + 40, String(r[2] + r[3]), { 'font-size': 28, 'font-weight': 700, fill: r[1] });
      var n = T(g1, 576, y + 40, '→ ' + r[4], { 'font-size': 28, 'font-weight': 700, fill: r[1] });
      return { a: a, n: n };
    });
    S.p1 = TZ.panel(g1, PX, 130, '2件を選ぶ例', C.ink, [['棒：集合の値', 16], ['破線：最悪の1件が', 16], ['消えて失う分', 16], null, ['最初の値は少し低くても、', 16, C.b, 600], ['重なりを残しておくと', 16, C.b, 600], ['消えた後の値が高い', 16, C.b, 600]]);
    TZ.note(g1, '論文の例を n = 10、ε = 1 で計算');

    // ===== scene 2: 10 x 10 slots, tau x tau used =====
    var g2 = S.g[1];
    S.c2 = [];
    for (var y = 0; y < 10; y++) for (var x = 0; x < 10; x++)
      S.c2.push({ m: Math.max(x, y), e: el('rect', { x: 150 + x * 38, y: 70 + y * 38, width: 34, height: 34, rx: 5, fill: C.panel, stroke: C.hair }, g2) });
    T(g2, 340, 484, '1マスが1件、全部で k = 100 件', { 'font-size': 17, 'text-anchor': 'middle', fill: C.muted });
    S.p2 = TZ.panel(g2, PX, 120, '先行研究の OSU', C.a, [['同じ大きさのバケットを', 16], ['τ 個つくる', 16], ['（実験では τ² 件）', 16], null, ['備えが増えるほど、', 16], ['値を伸ばすための枠が', 16], ['残らない', 16]]);
    S.t2 = el('text', { x: PX, y: 390, 'font-size': 24, 'font-weight': 700, fill: C.a }, g2);
    S.u2 = el('text', { x: PX, y: 424, 'font-size': 18, 'font-weight': 600, fill: C.a }, g2);
    TZ.note(g2, '模式図（定数と対数の因子は省略）');

    // ===== scene 3 =====
    var g3 = S.g[2];
    S.r3 = ROWS.map(function (r, i) {
      var y0 = 74 + i * 98, g = el('g', {}, g3), cells = [];
      T(g, 44, y0 + 25, '段 ' + i, { 'font-size': 17, 'font-weight': 600, 'text-anchor': 'middle', fill: C.ink });
      for (var c = 0; c < 16; c++) {
        var b = Math.floor(c / r.size), e = el('rect', { x: 84 + c * CELL + 1, y: y0, width: CELL - 3, height: 36, rx: 4, fill: C.b, 'fill-opacity': 0.75 }, g);
        cells.push({ e: e, best: b === r.best, x: null });
        if (CUT[i].indexOf(c) >= 0) cells[c].x = el('path', { d: 'M' + (84 + c * CELL + 7) + ' ' + (y0 + 8) + ' l20 20 m0 -20 l-20 20', stroke: C.a, 'stroke-width': 4.5, 'stroke-linecap': 'round' }, g3);
      }
      for (var j = 0; j < r.nb; j++) el('rect', { x: 84 + j * r.size * CELL - 1.5, y: y0 - 5, width: r.size * CELL - 2, height: 46, rx: 7, fill: 'none', stroke: C.gray, 'stroke-width': 1.6 }, g);
      var k = el('g', {}, g3), bx = 84 + r.best * r.size * CELL;
      el('rect', { x: bx - 2, y: y0 - 6, width: r.size * CELL - 1, height: 48, rx: 7, fill: 'none', stroke: C.b, 'stroke-width': 3.5 }, k);
      var lx = r.size * CELL >= 130 ? bx : Math.min(bx, 480);
      T(k, lx, y0 + 64, r.size + ' 件のうち ' + r.lost + ' 件を失う', { 'font-size': 15, 'font-weight': 600, fill: C.b });
      return { g: g, cells: cells, k: k };
    });
    S.p3 = TZ.panel(g3, PX, 110, 'PRo の備える部分', C.b, [['灰色の枠が1つの', 16], ['バケット。段が進むと', 16], ['大きさは2倍、', 16], ['個数は半分になる', 16], null, ['×：除かれた 8 件', 16, C.a, 600], null, ['どう除かれても、段 i に', 16, C.b, 600], ['2ⁱ 件以下しか失わない', 16, C.b, 600], ['バケットが必ずある', 16, C.b, 600]]);
    TZ.note(g3, '模式図（τ = 8、η = 2。除く場所は一例）');

    // ===== scene 4 =====
    var g4 = S.g[3], X = function (t) { return 120 + (t - 2) / 23 * 500; }, Y = function (v) { return 420 - v / 130 * 340; };
    el('line', { x1: X(2), x2: X(25), y1: Y(0), y2: Y(0), stroke: C.ink, 'stroke-width': 1.6 }, g4);
    [5, 10, 15, 20, 25].forEach(function (t) { T(g4, X(t), Y(0) + 24, String(t), { 'font-size': 15, 'text-anchor': 'middle', fill: C.muted }); });
    [0, 50, 100].forEach(function (v) {
      T(g4, 104, Y(v) + 5, String(v), { 'font-size': 15, 'text-anchor': 'end', fill: C.muted });
      if (v) el('line', { x1: X(2), x2: X(25), y1: Y(v), y2: Y(v), stroke: v === 100 ? C.ink : C.hair, 'stroke-width': v === 100 ? 2 : 1, 'stroke-dasharray': v === 100 ? '7 5' : '' }, g4);
    });
    T(g4, 80, 56, '備える部分の件数', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    T(g4, X(25), Y(0) + 50, '除かれる件数 τ', { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'end', fill: C.ink });
    T(g4, X(15.5), Y(100) - 10, '枠 k = 100', { 'font-size': 15, 'font-weight': 600, 'text-anchor': 'middle', fill: C.ink });
    S.l4 = [['a', C.a, 11.2], ['b', C.b, 25]].map(function (r) {
      var d = [], L = 0, px = null;
      for (var i = 0; i <= 80; i++) { var t = 2 + (r[2] - 2) * i / 80, p = [X(t), Y(F4[r[0]](t))]; if (px) L += Math.hypot(p[0] - px[0], p[1] - px[1]); px = p; d.push(p[0].toFixed(1) + ' ' + p[1].toFixed(1)); }
      return { e: el('path', { d: 'M' + d.join(' L'), fill: 'none', stroke: r[1], 'stroke-width': 4, 'stroke-dasharray': L + ' ' + L, 'stroke-dashoffset': L }, g4), L: L };
    });
    S.m4 = [['a', C.a, 10, 'OSU：τ²', X(8), Y(82), 'end'], ['b', C.b, 22, 'PRo：τ log τ', X(15.6), Y(38), 'start']].map(function (r) {
      var g = el('g', {}, g4);
      el('line', { x1: X(r[2]), x2: X(r[2]), y1: Y(100), y2: Y(0), stroke: r[1], 'stroke-width': 1.6, 'stroke-dasharray': '4 4' }, g);
      el('circle', { cx: X(r[2]), cy: Y(F4[r[0]](r[2])), r: 8, fill: r[1] }, g);
      T(g, r[4], r[5], r[3], { 'font-size': 18, 'font-weight': 650, 'text-anchor': r[6], fill: r[1] });
      return g;
    });
    S.p4 = TZ.panel(g4, PX, 130, 'k = 100 で使える τ', C.ink, [['OSU　10 件まで', 20, C.a, 700], ['PRo　22 件まで', 20, C.b, 700], null, ['備える部分が枠に', 16], ['収まる範囲を、実験の', 16], ['設定の式から求めた', 16], null, ['log の底は 2', 16, C.muted]]);
    TZ.note(g4, '論文の実験の設定の式から解説者が作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['k 件の1つの集合への保証', '漸近的に 0.387 倍'], ['扱える削除の数 τ', 'o(√k) から o(k) へ（対数を除く）']],
      venue: 'ICML 2017', title: ['Robust Submodular Maximization:', 'A Non-Uniform Partitioning Approach'], tsize: 32,
      sub: '要素の削除に強い劣モジュラ最大化：不均一な分割による方法', authors: ['Ilija Bogunovic, Slobodan Mitrović, Jonathan Scarlett, Volkan Cevher'], url: 'proceedings.mlr.press/v70/bogunovic17a.html'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1
    S.r1.forEach(function (r, k) {
      var q = seg(t, 2.6 + k * 1.4, 3.4 + k * 1.4);
      r.a.setAttribute('opacity', 1 - q); r.n.setAttribute('opacity', q);
    });
    S.p1.setAttribute('opacity', seg(t, 1, 1.8));
    // scene 2: tau grows from 2 to 10
    var tau = Math.min(10, 2 + Math.floor(8.999 * H.clamp((t - 9.2) / 4.6)));
    S.c2.forEach(function (c) { c.e.setAttribute('fill', c.m < tau ? C.a : C.panel); });
    S.t2.textContent = 'τ = ' + tau + '：' + tau * tau + ' 件'; S.u2.textContent = '残る枠 ' + (100 - tau * tau) + ' 件';
    S.p2.setAttribute('opacity', seg(t, 8.6, 9.4));
    // scene 3: rows appear, cells removed, surviving buckets framed
    S.r3.forEach(function (r, i) {
      r.g.setAttribute('opacity', seg(t, 16.6 + i * 0.6, 17.2 + i * 0.6));
      var cut = seg(t, 19.6, 20.2), hi = seg(t, 21.2, 21.8);
      r.cells.forEach(function (c) {
        if (c.x) c.x.setAttribute('opacity', cut);
        c.e.setAttribute('fill-opacity', (c.best ? 0.75 : 0.75 - 0.5 * hi) * (c.x ? 1 - 0.8 * cut : 1));
      });
      r.k.setAttribute('opacity', hi);
    });
    S.p3.setAttribute('opacity', seg(t, 16.8, 17.6));
    // scene 4
    S.l4.forEach(function (l, i) { l.e.setAttribute('stroke-dashoffset', l.L * (1 - seg(t, 25.8 + i * 1.5, 27.2 + i * 1.5))); });
    S.m4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 27 + i * 1.5, 27.6 + i * 1.5)); });
    S.p4.setAttribute('opacity', seg(t, 28.8, 29.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
