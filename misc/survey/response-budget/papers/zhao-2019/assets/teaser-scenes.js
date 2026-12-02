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
// teaser-scenes.js — Zhao, Hua, Yan, Zhang, Xu, Yang, A Unified Framework for Marketing Budget Allocation
// (KDD 2019). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses numbers stated in the paper's text
// (A/B test: sales above +6% on average, ROI above +40%; sensitivity: <1% objective error at 20% bias).
// Colours: orange = per-segment logit / uniform allocation; blue = semi-black-box model / proposed method.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'セグメントごとに<span class="A">ロジットの需要曲線</span>を当てはめると、データが少なく曲線が定まらない。', en: '' },
    { ja: '<span class="B">半ブラックボックスのモデル</span>は曲線の形を残し、市場の費用での弾力性をセグメントの特徴からニューラルネットで予測する。', en: '' },
    { ja: '配分は双対変数 λ の二分探索だけで決まり、たいてい10回以内で収束する。', en: '' },
    { ja: '映画チケットの A/B テストで、予算を一様に配る群より売上が平均で 6% 以上多かった。', en: '' },
    { ja: '大規模な予算配分を速く解く枠組みだが、推定した反応は真値とみなしている。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 670;

  function logit(x, a, b) { return 1 / (1 + Math.exp(-(a + b * x))); }
  function curvePath(x0, y0, w, h, a, b) {
    var d = '';
    for (var k = 0; k <= 40; k++) {
      var u = k / 40, x = -4 + 8 * u;
      d += (k ? 'L' : 'M') + (x0 + u * w).toFixed(1) + ',' + (y0 + h - logit(x, a, b) * h).toFixed(1);
    }
    return d;
  }
  function axes(g, x0, y0, w, h) {
    el('line', { x1: x0, y1: y0 + h, x2: x0 + w, y2: y0 + h, stroke: C.ink, 'stroke-width': 1.3 }, g);
    el('line', { x1: x0, y1: y0, x2: x0, y2: y0 + h, stroke: C.ink, 'stroke-width': 1.3 }, g);
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    var rnd = H.rng(7);

    // ===== scene 1: per-segment logit fits with few points =====
    var g1 = S.g[0];
    S.s1 = [0, 1, 2].map(function (i) {
      var g = el('g', {}, g1), x0 = 80 + i * 190, y0 = 140, w = 150, h = 150;
      axes(g, x0, y0, w, h);
      T(g, x0, y0 - 16, 'セグメント ' + (i + 1), { 'font-size': 15, fill: C.ink });
      var pts = el('g', {}, g);
      for (var k = 0; k < 3; k++) {
        var u = 0.2 + 0.3 * k + 0.1 * rnd();
        el('circle', { cx: x0 + u * w, cy: y0 + h - (0.2 + 0.6 * rnd()) * h, r: 5, fill: C.ink }, pts);
      }
      var cs = [[-0.5, 0.4], [0.3, 1.6], [0, 0.9]].map(function (p, j) {
        return el('path', { d: curvePath(x0, y0, w, h, p[0] + i * 0.2, p[1]), fill: 'none', stroke: C.a, 'stroke-width': 2, 'stroke-opacity': 0.75, 'stroke-dasharray': j ? '5 4' : '' }, g);
      });
      T(g, x0 + w / 2, y0 + h + 24, '販促の費用 c', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      return { g: g, cs: cs };
    });
    S.n1 = T(g1, 80, 380, '点が少ないと、どの曲線も同じくらい当てはまる', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    S.p1 = TZ.panel(g1, PX, 140, 'セグメントごとの当てはめ', C.a, [['dᵢ(c) = Dᵢ / (1 + e^−(aᵢ + bᵢc))', 15], null, ['セグメントの間で', 15, C.muted], ['情報を共有できない', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: features -> NN -> slope =====
    var g2 = S.g[1];
    function box(g, x, y, w, h, s, col) {
      el('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: '#fff', stroke: col, 'stroke-width': 2 }, g);
      T(g, x + w / 2, y + h / 2 + 6, s, { 'font-size': 15, fill: col, 'text-anchor': 'middle' });
    }
    S.b2 = [el('g', {}, g2), el('g', {}, g2), el('g', {}, g2)];
    box(S.b2[0], 70, 100, 150, 70, '特徴 xᵢ', C.ink);
    T(S.b2[0], 145, 200, '館・曜日・都市など', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    box(S.b2[1], 270, 100, 150, 70, 'ネットワーク e(xᵢ)', C.b);
    T(S.b2[1], 345, 200, '全セグメントで共有', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    box(S.b2[2], 470, 100, 150, 70, 'aᵢ = −2e(xᵢ)', C.b);
    [[220, 270], [420, 470]].forEach(function (a) {
      el('line', { x1: a[0] + 4, y1: 135, x2: a[1] - 6, y2: 135, stroke: C.muted, 'stroke-width': 2 }, g2);
      el('path', { d: 'M' + (a[1] - 6) + ',129 L' + (a[1] + 2) + ',135 L' + (a[1] - 6) + ',141 Z', fill: C.muted }, g2);
    });
    S.c2 = el('g', {}, g2);
    axes(S.c2, 120, 250, 420, 200);
    [[-1.2, 0.9], [0.4, 0.9], [1.5, 0.9]].forEach(function (p) {
      el('path', { d: curvePath(120, 250, 420, 200, p[0], p[1]), fill: 'none', stroke: C.b, 'stroke-width': 2.4 }, S.c2);
    });
    T(S.c2, 330, 478, '販促の費用 c', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(S.c2, 130, 242, '販売の割合 qᵢ', { 'font-size': 14, fill: C.muted });
    S.p2 = TZ.panel(g2, PX, 140, '半ブラックボックス', C.b, [['曲線の形はロジットのまま', 15], ['市場の費用での弾力性 = −aᵢ/2', 15], null, ['セグメントの間で', 15, C.muted], ['情報が移る', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: bisection on lambda =====
    var g3 = S.g[2];
    var X0 = 90, Y0 = 110, W = 480, HH = 300;
    axes(g3, X0, Y0, W, HH);
    var zeroY = Y0 + HH * 0.55;
    el('line', { x1: X0, y1: zeroY, x2: X0 + W, y2: zeroY, stroke: C.gray, 'stroke-width': 1.4, 'stroke-dasharray': '6 4' }, g3);
    T(g3, X0 + W + 6, zeroY + 5, '0', { 'font-size': 14, fill: C.muted });
    function gfun(u) { return 0.55 * HH - HH * 0.9 * (1 - Math.exp(-2.2 * u)) + 0.2 * HH * u; }
    var d = '';
    for (var k = 0; k <= 60; k++) { var u = k / 60; d += (k ? 'L' : 'M') + (X0 + u * W).toFixed(1) + ',' + (zeroY - gfun(u)).toFixed(1); }
    el('path', { d: d, fill: 'none', stroke: C.ink, 'stroke-width': 2.2 }, g3);
    T(g3, X0 + 8, Y0 - 12, 'g(λ)：予算に対する費用の超過', { 'font-size': 15, fill: C.muted });
    T(g3, X0 + W, Y0 + HH + 26, 'λ', { 'font-size': 17, fill: C.ink, 'text-anchor': 'end', 'class': 'mi' });
    // bisection iterates on u in [0,1]
    S.iters = (function () {
      var lo = 0, hi = 1, out = [];
      for (var i = 0; i < 6; i++) { var m = (lo + hi) / 2; out.push([lo, hi, m]); if (gfun(m) > 0) lo = m; else hi = m; }
      return out;
    })();
    S.br = el('rect', { x: X0, y: Y0 + HH + 4, width: W, height: 10, rx: 3, fill: C.b, 'fill-opacity': 0.25 }, g3);
    S.mk = el('circle', { cx: X0, cy: zeroY, r: 7, fill: C.b }, g3);
    S.it = el('text', { x: PX, y: 400, 'font-size': 16, fill: C.ink }, g3);
    S.p3 = TZ.panel(g3, PX, 140, '双対変数の二分探索', C.b, [['q について凸に書き換える', 15], ['qᵢ(λ) は閉じた式', 15], ['g(λ) は単調に減る', 15], null, ['1 回の反復は O(N)', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: A/B test numbers =====
    var g4 = S.g[3];
    T(g4, 70, 80, 'Taopiaopiao の A/B テスト（約 400 館ずつ、5 週間）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.k4 = [['売上（市場シェア）', '+6% 以上', '一様に配る群に対する週ごとの平均'], ['ROI', '+40% 以上', '平均']].map(function (r, i) {
      var g = el('g', {}, g4), y = 150 + i * 150;
      T(g, 90, y, r[0], { 'font-size': 17, fill: C.muted });
      T(g, 90, y + 66, r[1], { 'font-size': 56, 'font-weight': 700, fill: C.b });
      T(g, 90, y + 96, r[2], { 'font-size': 14, fill: C.muted });
      return g;
    });
    S.p4 = TZ.panel(g4, PX, 140, '推定の偏りへの感度', C.ink, [['係数の偏り ±20% でも', 15], ['目的の誤差は 1% 未満', 15, C.ink, 600], null, ['予算の超過は敏感で、', 15, C.a], ['配分を毎日やり直す', 15, C.a]]);
    TZ.note(g4, '論文の本文の値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['A/B テストの売上', '+6% 以上'], ['配分の計算', 'λ の二分探索']],
      venue: 'KDD 2019', title: ['A Unified Framework for', 'Marketing Budget Allocation'], tsize: 32,
      sub: 'マーケティング予算の配分のための統一的な枠組み', authors: ['K. Zhao, J. Hua, L. Yan, Q. Zhang, H. Xu, C. Yang'], url: 'arxiv.org/abs/1902.01128'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (s, i) {
      s.g.setAttribute('opacity', seg(t, 0.6 + i * 0.5, 1.2 + i * 0.5));
      s.cs.forEach(function (c, j) { c.setAttribute('opacity', seg(t, 2.4 + j * 0.8, 3.0 + j * 0.8)); });
    });
    S.n1.setAttribute('opacity', seg(t, 4.8, 5.4));
    S.p1.setAttribute('opacity', seg(t, 1.6, 2.4));
    S.b2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.6 + i * 0.7, 9.2 + i * 0.7)); });
    S.c2.setAttribute('opacity', seg(t, 11.0, 11.8));
    S.p2.setAttribute('opacity', seg(t, 12.2, 13.0));
    var k = Math.max(0, Math.min(5, Math.floor((t - 17.0) / 0.95)));
    var it = S.iters[k], X0 = 90, W = 480;
    S.br.setAttribute('x', X0 + it[0] * W); S.br.setAttribute('width', (it[1] - it[0]) * W);
    var u = it[2], HH = 300, zeroY = 110 + HH * 0.55;
    var gv = 0.55 * HH - HH * 0.9 * (1 - Math.exp(-2.2 * u)) + 0.2 * HH * u;
    S.mk.setAttribute('cx', X0 + u * W); S.mk.setAttribute('cy', zeroY - gv);
    S.it.textContent = '反復 ' + (k + 1) + '：区間を半分にする';
    S.p3.setAttribute('opacity', seg(t, 16.8, 17.6));
    S.k4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.6 + i * 1.2, 25.2 + i * 1.2)); });
    S.p4.setAttribute('opacity', seg(t, 27.4, 28.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
