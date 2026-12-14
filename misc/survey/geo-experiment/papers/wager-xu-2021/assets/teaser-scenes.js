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
    T(g, 480, 512, o.foot || '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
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
// teaser-scenes.js — Wager & Xu, Experimenting in Equilibrium (Management Science 2021; read as arXiv v5).
// Unofficial explainer. Scenes 1–4 are schematics (labelled 模式図) with made-up numbers; the payment path
// in scene 4 only mimics the paper's description (start at 30, settle near 17). The title-card regrets are
// the paper's Section 6 figures. Colours: orange = A/B test / global experimentation; blue = local experimentation.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '半分の供給者だけ報酬を上げると参加が増え、<span class="A">残りの供給者の仕事が減る</span>（干渉）。', en: '' },
    { ja: '日ごとに全員の報酬を変える実験は、<span class="A">天候などの需要の日次変動に埋もれる</span>。', en: '' },
    { ja: '<span class="B">全員の報酬を ±ζ だけ対称に動かす</span>と、均衡を保ったまま個人の反応 Δ を測れる。', en: '' },
    { ja: '平均場モデルで Δ を<span class="B">全体の勾配に直し</span>、報酬を勾配法で更新する。', en: '' },
    { ja: '均衡を通じた干渉を、構造のモデル化と微小な摂動で扱う。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    var rnd = H.rng(7);

    // ===== scene 1: interference in an A/B test =====
    var g1 = S.g[0];
    S.d1 = [];
    for (var k = 0; k < 40; k++) {
      var tr = k < 20, cx = (tr ? 90 : 340) + (k % 5) * 42, cy = 130 + Math.floor((k % 20) / 5) * 52;
      var c = el('circle', { cx: cx, cy: cy, r: 15, fill: tr ? C.a : C.gray }, g1);
      S.d1.push({ c: c, tr: tr, on: tr ? (k % 20) < 17 : (k % 20) < 8, base: (k % 20) < 12 });
    }
    T(g1, 174, 100, '報酬 +（処置群）', { 'font-size': 16, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(g1, 424, 100, 'そのまま（対照群）', { 'font-size': 16, 'font-weight': 650, fill: C.muted, 'text-anchor': 'middle' });
    T(g1, 90, 380, '濃い丸 = 参加している供給者', { 'font-size': 14, fill: C.muted });
    S.p1 = TZ.panel(g1, PX, 150, '需要は一定', C.ink, [['処置群の参加が増えると', 15], ['対照群に回る仕事が減り', 15], ['対照群の参加も下がる', 15], null, ['処置群と対照群の差は', 15, C.a, 600], ['全員に払う効果を過大評価', 15, C.a, 600]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: global experimentation =====
    var g2 = S.g[1], X0 = 90, X1 = 580, Y0 = 420, Y1 = 120, ND = 30;
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: X0, x2: X0, y1: Y0, y2: Y1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, X1, Y0 + 28, '日 →', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g2, X0, Y1 - 24, '日々の利益', { 'font-size': 15, fill: C.muted });
    S.pt2 = [];
    for (var d = 0; d < ND; d++) {
      var pay = rnd(), noise = (rnd() - 0.5) * 2;
      var y = 270 - 25 * (pay - 0.5) - 110 * noise;
      var x = X0 + 10 + d * (X1 - X0 - 20) / (ND - 1);
      S.pt2.push({ c: el('circle', { cx: x, cy: y, r: 5 + 7 * pay, fill: C.a, 'fill-opacity': 0.75 }, g2), d: d });
    }
    T(g2, X0 + 10, Y0 + 50, '丸の大きさ = その日の報酬', { 'font-size': 14, fill: C.muted });
    S.p2 = TZ.panel(g2, PX, 150, '大域実験', C.a, [['報酬の違いの効果より', 15], ['日次の需要変動が大きい', 15], null, ['大きく報酬を動かす必要があり', 15], ['累積後悔は √T より', 15, C.a, 600], ['良くならない', 15, C.a, 600]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: local experimentation =====
    var g3 = S.g[2];
    S.d3 = [];
    var signs = [];
    for (var k = 0; k < 40; k++) signs.push(k < 20);
    for (var k = 39; k > 0; k--) { var j = Math.floor(rnd() * (k + 1)), tmp = signs[k]; signs[k] = signs[j]; signs[j] = tmp; }
    for (var k = 0; k < 40; k++) {
      var cx = 90 + (k % 10) * 48, cy = 140 + Math.floor(k / 10) * 56, plus = signs[k];
      var c = el('circle', { cx: cx, cy: cy, r: 16, fill: plus ? C.b : '#9DB4EE' }, g3);
      var tx = el('text', { x: cx, y: cy + 6, 'font-size': 18, 'font-weight': 700, fill: '#fff', 'text-anchor': 'middle' }, g3);
      tx.textContent = plus ? '+' : '−';
      S.d3.push({ c: c, tx: tx, k: k });
    }
    T(g3, 90, 100, '報酬 p ± ζ（全員、等確率）', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    S.eq3 = T(g3, 90, 400, '参加 Z を摂動 ε に回帰 → 限界反応 Δ', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.p3 = TZ.panel(g3, PX, 150, '局所実験', C.b, [['半分に +ζ、半分に −ζ', 15], ['全体の供給はほぼ不変', 15], null, ['ζ は市場が大きいほど', 15], ['小さくてよい', 15], ['損失は ζ² の程度', 15, C.b, 600]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: mean-field correction + gradient ascent =====
    var g4 = S.g[3], A0 = 90, A1 = 560, B0 = 420, B1 = 150;
    el('line', { x1: A0, x2: A1, y1: B0, y2: B0, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: A0, x2: A0, y1: B0, y2: B1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    function py(p) { return B0 - (p - 10) / 22 * (B0 - B1); }
    T(g4, A0 - 8, py(30) + 5, '30', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g4, A0 - 8, py(17) + 5, '17', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g4, A0 - 8, py(10) + 5, '10', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g4, A1, B0 + 28, '期間 →', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g4, A0, B1 - 26, '報酬 p（模式図）', { 'font-size': 15, fill: C.muted });
    el('line', { x1: A0, x2: A1, y1: py(17), y2: py(17), stroke: C.hair, 'stroke-width': 1.5, 'stroke-dasharray': '6 4' }, g4);
    var d = '', p = 30;
    for (var s = 0; s <= 60; s++) {
      d += (s ? 'L' : 'M') + (A0 + s * (A1 - A0) / 60).toFixed(1) + ' ' + py(p).toFixed(1);
      p = 17 + (p - 17) * 0.86 + (rnd() - 0.5) * 0.8;
    }
    S.path4 = el('path', { d: d, fill: 'none', stroke: C.b, 'stroke-width': 3.5, 'stroke-dasharray': 1400, 'stroke-dashoffset': 1400 }, g4);
    S.p4 = TZ.panel(g4, PX, 140, '干渉の補正', C.b, [['μ′(p) = Δ / (1 + R)', 18, C.ink, 650], null, ['R = 限界感応度 × 弾力性', 15], null, ['この勾配で報酬を更新し', 15], ['最適に近い報酬へ', 15], ['後悔は log T の程度', 15, C.b, 600]]);
    TZ.note(g4, '模式図（論文の2節の例は30から約17へ）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['学習後の期待後悔：局所実験', '0.0045'], ['大域実験（最良の設定）', '0.12']],
      venue: 'MANAGEMENT SCIENCE 2021', title: ['Experimenting in Equilibrium'], tsize: 34,
      sub: '均衡を保ったまま実験する',
      authors: ['Stefan Wager, Kuang Xu'], url: 'doi.org/10.1287/mnsc.2020.3844'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var u1 = seg(t, 2.0, 4.5);
    S.d1.forEach(function (d) {
      var on = u1 < 0.5 ? d.base : d.on;
      d.c.setAttribute('fill-opacity', on ? 1 : 0.25);
    });
    S.p1.setAttribute('opacity', seg(t, 4.5, 5.3));
    S.pt2.forEach(function (p) { p.c.setAttribute('opacity', seg(t, 8.6 + p.d * 0.08, 9.0 + p.d * 0.08)); });
    S.p2.setAttribute('opacity', seg(t, 11.5, 12.3));
    S.d3.forEach(function (d) { var o = seg(t, 16.4 + d.k * 0.03, 16.8 + d.k * 0.03); d.c.setAttribute('opacity', o); d.tx.setAttribute('opacity', o); });
    S.eq3.setAttribute('opacity', seg(t, 18.6, 19.4));
    S.p3.setAttribute('opacity', seg(t, 19.8, 20.6));
    S.p4.setAttribute('opacity', seg(t, 24.6, 25.4));
    S.path4.setAttribute('stroke-dashoffset', 1400 * (1 - seg(t, 25.6, 30.5)));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
