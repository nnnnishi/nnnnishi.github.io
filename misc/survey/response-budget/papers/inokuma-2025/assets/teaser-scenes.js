// ---- shared helpers for the appointment-slot explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Inokuma, Ikeda, Takano, Estimating profitable price bounds for prescriptive price
// optimization (arXiv 2025). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 summarises, cell by cell, the comparisons with the
// quantile baseline that the text of the paper states (no values are read from its figures).
// Colours: orange = bounds that ignore the data's uncertainty / quantile baseline; blue = proposed bounds.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '需要を回帰で推定し、価格の上限と下限の中で収益が最大になる価格を選ぶ。', en: '' },
    { ja: '<span class="A">範囲が広すぎる</span>と、推定の誤差のせいで現実的でない価格が選ばれる。', en: '' },
    { ja: '<span class="B">ブートストラップ</span>で最適価格のばらつきを測り、平均 ± κ × 標準偏差を範囲にする。', en: '' },
    { ja: '交差検証の収益で範囲を探す方法も含め、提案法は多くの設定で分位点の方法を上回った。', en: '' },
    { ja: '価格の上下限を、推定の不確かさを見込んでデータから決める。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690, AX0 = 110, AX1 = 590, AY = 420;
  function px(p) { return AX0 + (p - 0.5) / 0.6 * (AX1 - AX0); }
  function revT(p) { return 1.0 - 3.2 * (p - 0.82) * (p - 0.82); }
  function revE(p) { return 1.0 - 1.6 * (p - 0.95) * (p - 0.95) + 0.05; }
  function ry(v) { return AY - (v - 0.55) / 0.55 * 300; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    function axis(g) {
      el('line', { x1: AX0, x2: AX1, y1: AY, y2: AY, stroke: C.ink, 'stroke-width': 1.5 }, g);
      [0.5, 0.7, 0.9, 1.1].forEach(function (p) { T(g, px(p), AY + 24, p.toFixed(1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }); });
      T(g, AX1, AY + 50, '価格', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    }
    function curve(g, f, col, dash) {
      var d = '';
      for (var k = 0; k <= 60; k++) { var p = 0.5 + 0.6 * k / 60; d += (k ? 'L' : 'M') + px(p).toFixed(1) + ' ' + ry(f(p)).toFixed(1); }
      return el('path', { d: d, fill: 'none', stroke: col, 'stroke-width': 3, 'stroke-dasharray': dash || 'none' }, g);
    }
    function band(g, a, b, col) {
      return el('rect', { x: px(a), y: 110, width: px(b) - px(a), height: AY - 110, fill: col, 'fill-opacity': 0.12 }, g);
    }

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 80, '1 商品の例：推定した需要から計算した収益', { 'font-size': 15, fill: C.muted });
    band(g1, 0.7, 0.9, C.gray);
    axis(g1);
    S.c1 = curve(g1, revE, C.ink);
    T(g1, px(0.8), 135, '範囲 [α, β]', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    S.d1 = el('circle', { cx: px(0.9), cy: ry(revE(0.9)), r: 8, fill: C.ink }, g1);
    S.p1 = TZ.panel(g1, PX, 140, '処方的価格最適化', C.ink, [['需要 d = θ₀ + Σ θ p', 15], ['を最小二乗で推定し、', 15], ['収益 Σ d p を', 15], ['α ≤ p ≤ β で最大化', 15]]);
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 70, 80, '黒の破線 = 推定した収益、灰色 = 真の収益', { 'font-size': 15, fill: C.muted });
    S.band2 = band(g2, 0.5, 1.1, C.a);
    axis(g2);
    curve(g2, revT, C.gray);
    curve(g2, revE, C.ink, '7 5');
    S.d2 = el('g', {}, g2);
    el('circle', { cx: px(0.95), cy: ry(revE(0.95)), r: 8, fill: C.a }, S.d2);
    el('line', { x1: px(0.95), x2: px(0.95), y1: ry(revE(0.95)) + 10, y2: ry(revT(0.95)) - 6, stroke: C.a, 'stroke-width': 2.5 }, S.d2);
    el('circle', { cx: px(0.95), cy: ry(revT(0.95)), r: 6, fill: '#fff', stroke: C.a, 'stroke-width': 2.5 }, S.d2);
    T(S.d2, px(0.95) + 14, ry(revT(0.95)) + 26, '真の収益は低い', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    S.p2 = TZ.panel(g2, PX, 140, '範囲の置き方', C.a, [['狭すぎる：収益の上がる', 15], ['価格を逃す', 15], ['広すぎる：推定の誤差で', 15], ['現実的でない価格', 15], null, ['推定値の上の収益は', 15, C.muted], ['楽観的に偏る', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3 =====
    var g3 = S.g[2];
    T(g3, 70, 80, 'ブートストラップ標本ごとの最適価格（点）', { 'font-size': 15, fill: C.muted });
    axis(g3);
    var r = H.rng(11);
    S.dots = [];
    for (var i = 0; i < 40; i++) {
      var p = 0.84 + (r() + r() + r() - 1.5) * 0.09;
      S.dots.push(el('circle', { cx: px(p), cy: 380 - (i % 10) * 22 - Math.floor(i / 10) * 4, r: 6, fill: C.b, 'fill-opacity': 0.7 }, g3));
    }
    S.band3 = el('g', {}, g3);
    el('rect', { x: px(0.76), y: 110, width: px(0.92) - px(0.76), height: AY - 110, fill: C.b, 'fill-opacity': 0.12, stroke: C.b, 'stroke-width': 2 }, S.band3);
    T(S.band3, px(0.84), 135, 'p̄ ± κs', { 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.p3 = TZ.panel(g3, PX, 140, '方法 1：ブートストラップ', C.b, [['100 個の標本で推定し直し、', 15], ['最適価格を求める', 15], ['平均 p̄ と標準偏差 s から', 15], ['α = p̄ − κs、β = p̄ + κs', 15, C.ink, 600], null, ['方法 2：交差検証の収益を', 15, C.muted], ['幅の合計 ≤ Γ で最大化', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 70, '分位点の方法と比べた結果（論文の本文の記述）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var rowsL = ['n = 300, m = 5', 'n = 300, m = 10', 'n = 1000, m = 5', 'n = 1000, m = 10'];
    // 1 = proposed better, 0 = quantile better, 2 = only cross-validation better, 3 = slightly worse
    var grid = [[1, 1, 2], [1, 0, 0], [1, 1, 1], [1, 1, 3]];
    var dl = ['δ = 0.25', '0.50', '0.75'];
    dl.forEach(function (d, j) { T(g4, 300 + j * 110, 120, d, { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }); });
    S.cells = [];
    rowsL.forEach(function (lab, i) {
      var y = 140 + i * 66;
      T(g4, 230, y + 32, lab, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      grid[i].forEach(function (v, j) {
        var g = el('g', {}, g4), x = 250 + j * 110;
        el('rect', { x: x, y: y, width: 100, height: 52, rx: 8, fill: v === 1 ? C.b : v === 2 ? C.bsoft : v === 0 ? C.a : '#FCEBDF' }, g);
        T(g, x + 50, y + 32, v === 1 ? '提案法' : v === 2 ? '交差検証' : v === 0 ? '分位点' : '分位点（僅差）', { 'font-size': v === 3 ? 13 : 15, 'font-weight': 650, fill: v === 1 || v === 0 ? '#fff' : (v === 2 ? C.b : C.a), 'text-anchor': 'middle' });
        S.cells.push({ g: g, t0: 24.6 + (i * 3 + j) * 0.18 });
      });
    });
    T(g4, 70, 430, 'どちらの方法の収益が上だったか。「交差検証」は交差検証の方法だけが上', { 'font-size': 15, fill: C.muted });
    T(g4, 70, 458, '（ブートストラップは劣った）。数値は論文の図にある', { 'font-size': 15, fill: C.muted });
    S.p4 = TZ.panel(g4, PX + 20, 140, '傾向', C.b, [['データが多いほど', 15], ['提案法が有利', 15], null, ['商品が多くノイズが', 15, C.muted], ['大きいと分位点が', 15, C.muted], ['良いこともある', 15, C.muted]]);
    TZ.note(g4, '論文の本文の記述から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['方法 1', 'ブートストラップ'], ['方法 2', '交差検証 + Nelder–Mead']],
      venue: 'ARXIV 2025', title: ['Estimating Profitable Price Bounds', 'for Prescriptive Price Optimization'], tsize: 30,
      sub: '処方的価格最適化のための、収益の上がる価格の上下限の推定', authors: ['Masato Inokuma, Shunnosuke Ikeda, Yuichi Takano'], url: 'arxiv.org/abs/2508.15248'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.c1.setAttribute('opacity', seg(t, 0.8, 1.6));
    S.d1.setAttribute('opacity', seg(t, 2.4, 3.0));
    S.p1.setAttribute('opacity', seg(t, 3.6, 4.4));
    S.d2.setAttribute('opacity', seg(t, 10.0, 10.8));
    S.p2.setAttribute('opacity', seg(t, 11.4, 12.2));
    S.dots.forEach(function (d, i) { d.setAttribute('opacity', seg(t, 16.6 + i * 0.05, 16.9 + i * 0.05)); });
    S.band3.setAttribute('opacity', seg(t, 19.4, 20.2));
    S.p3.setAttribute('opacity', seg(t, 18.4, 19.2));
    S.cells.forEach(function (c) { c.g.setAttribute('opacity', seg(t, c.t0, c.t0 + 0.4)); });
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
