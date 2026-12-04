// ---- shared helpers for the geo-experiment explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Kerman, Wang & Vaver, Estimating Ad Effectiveness using Geo Experiments in a
// Time-Based Regression Framework (Google, 2017). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses the design example in Section 4.3
// (predicted $11,000 vs actual about $11,329 per unit half-width; expected half-width 0.55 vs actual 0.62).
// Colours: orange = counterfactual predicted from the control series; blue = observed treatment / effect.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '地域ベースの回帰は地域1つが1つの点なので、地域が少ないと点が足りない。', en: '' },
    { ja: 'TBR は地域を<span class="B">処置群</span>と対照群の2本の時系列にまとめ、時点を観測の単位にする。', en: '' },
    { ja: '実験前の回帰で<span class="A">反実仮想</span>を予測し、観測との差を積み上げて累積の効果を出す。', en: '' },
    { ja: '設計の例では、区間の半幅1単位あたりの広告費の予測と実際の差は約3%だった。', en: '' },
    { ja: '観測の単位を時点に移し、地域が1対1でも効果を推定できるようにした。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 660;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: GBR with many vs few geos =====
    var g1 = S.g[0];
    function axes(g, x0, y0, w, h, title) {
      el('line', { x1: x0, x2: x0 + w, y1: y0, y2: y0, stroke: C.ink, 'stroke-width': 1.4 }, g);
      el('line', { x1: x0, x2: x0, y1: y0, y2: y0 - h, stroke: C.ink, 'stroke-width': 1.4 }, g);
      T(g, x0 + w / 2, y0 + 30, title, { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    }
    axes(g1, 70, 400, 240, 240, '210地域：点が多い');
    axes(g1, 370, 400, 240, 240, '2地域：点が2つ');
    var R1 = H.rng(3);
    S.d1 = [];
    for (var i = 0; i < 40; i++) {
      var u = R1();
      S.d1.push(el('circle', { cx: 85 + u * 210, cy: 385 - u * 190 - (R1() - 0.5) * 50, r: 5, fill: C.b, opacity: 0 }, g1));
    }
    S.f1 = el('line', { x1: 80, y1: 390, x2: 300, y2: 180, stroke: C.ink, 'stroke-width': 2.5, opacity: 0 }, g1);
    S.d2 = [[440, 330], [540, 230]].map(function (p) { return el('circle', { cx: p[0], cy: p[1], r: 8, fill: C.b, opacity: 0 }, g1); });
    S.q1 = T(g1, 490, 200, '回帰できない', { 'font-size': 18, fill: C.a, 'font-weight': 650, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX + 10, 170, 'GBR の限界', C.a, [['精度は地域の数から', 15], ['来る', 15], null, ['小さな国や', 15, C.muted], ['1対1の市場の比較', 15, C.muted], ['では使えない', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: aggregate into two series =====
    var g2 = S.g[1];
    var N = 40, X0 = 300, X1 = 620, TS = 24;
    function px(t) { return X0 + t / (N - 1) * (X1 - X0); }
    function w(t) { return Math.sin(t / 4) + 0.3 * Math.sin(t / 1.7); }
    S.geo2 = [];
    for (var k = 0; k < 8; k++) {
      var tr = k < 3, y = 120 + k * 38;
      var r = el('rect', { x: 70, y: y, width: 110, height: 28, rx: 6, fill: tr ? C.b : C.gray }, g2);
      var tx = T(g2, 125, y + 19, (tr ? '処置' : '対照') + '地域 ' + (k + 1), { 'font-size': 13, fill: tr ? '#fff' : C.ink, 'text-anchor': 'middle' });
      S.geo2.push([r, tx]);
    }
    S.ar2 = el('g', {}, g2);
    el('path', { d: 'M190 160 C240 160 250 175 290 175', fill: 'none', stroke: C.b, 'stroke-width': 2 }, S.ar2);
    el('path', { d: 'M190 330 C240 330 250 300 290 300', fill: 'none', stroke: C.muted, 'stroke-width': 2 }, S.ar2);
    var dy = '', dx = '';
    for (var t = 0; t < N; t++) {
      dy += (t ? 'L' : 'M') + px(t).toFixed(1) + ' ' + (175 - 30 * w(t)).toFixed(1);
      dx += (t ? 'L' : 'M') + px(t).toFixed(1) + ' ' + (300 - 24 * w(t)).toFixed(1);
    }
    S.ly2 = el('path', { d: dy, fill: 'none', stroke: C.b, 'stroke-width': 3.5, 'stroke-dasharray': 900, 'stroke-dashoffset': 900 }, g2);
    S.lx2 = el('path', { d: dx, fill: 'none', stroke: C.gray, 'stroke-width': 3.5, 'stroke-dasharray': 900, 'stroke-dashoffset': 900 }, g2);
    S.lb2 = el('g', {}, g2);
    T(S.lb2, px(N - 1) + 8, 180, 'yₜ', { 'font-size': 18, fill: C.b, 'font-weight': 650 });
    T(S.lb2, px(N - 1) + 8, 305, 'xₜ', { 'font-size': 18, fill: C.muted, 'font-weight': 650 });
    T(S.lb2, (X0 + X1) / 2, 400, '時点ごとに合計した2本の系列', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, PX + 40, 440, '', C.ink, [['観測の単位は地域でなく時点', 15, C.b, 600]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: counterfactual and cumulative effect =====
    var g3 = S.g[2];
    var Z0 = 70, Z1 = 600;
    function zx(t) { return Z0 + t / (N - 1) * (Z1 - Z0); }
    el('rect', { x: zx(TS - 0.5), y: 90, width: Z1 - zx(TS - 0.5), height: 380, fill: C.bsoft }, g3);
    T(g3, (Z0 + zx(TS)) / 2, 82, '実験前：y = α + βx を推定', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, (zx(TS) + Z1) / 2, 82, '試験期間', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle', 'font-weight': 600 });
    function lift(t) { return t < TS ? 0 : t < TS + 10 ? 45 * Math.min(1, (t - TS + 1) / 3) : 45 * Math.exp(-(t - TS - 9) / 2); }
    var dObs = '', dCf = '', dArea = '', dCum = '', cum = 0, cums = [];
    for (var t3 = 0; t3 < N; t3++) { cum += lift(t3); cums.push(cum); }
    var CM = cums[N - 1];
    for (var t4 = 0; t4 < N; t4++) {
      var yv = 200 - 30 * w(t4);
      dObs += (t4 ? 'L' : 'M') + zx(t4).toFixed(1) + ' ' + (yv - lift(t4)).toFixed(1);
      if (t4 >= TS - 1) dCf += (t4 === TS - 1 ? 'M' : 'L') + zx(t4).toFixed(1) + ' ' + yv.toFixed(1);
      if (t4 >= TS - 1) dCum += (t4 === TS - 1 ? 'M' : 'L') + zx(t4).toFixed(1) + ' ' + (450 - 110 * (t4 < TS ? 0 : cums[t4] / CM)).toFixed(1);
    }
    var top = '', bot = '';
    for (var t5 = TS - 1; t5 < N; t5++) { top += (t5 === TS - 1 ? 'M' : 'L') + zx(t5).toFixed(1) + ' ' + (200 - 30 * w(t5) - lift(t5)).toFixed(1); }
    for (var t6 = N - 1; t6 >= TS - 1; t6--) { bot += 'L' + zx(t6).toFixed(1) + ' ' + (200 - 30 * w(t6)).toFixed(1); }
    S.area3 = el('path', { d: top + bot + 'Z', fill: C.b, opacity: 0 }, g3);
    S.obs3 = el('path', { d: dObs, fill: 'none', stroke: C.b, 'stroke-width': 3.5 }, g3);
    S.cf3 = el('path', { d: dCf, fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '8 6', opacity: 0 }, g3);
    S.cfl = T(g3, Z1 - 4, 268, '反実仮想 yₜ*', { 'font-size': 15, fill: C.a, 'font-weight': 600, 'text-anchor': 'end' });
    T(g3, Z0 + 4, 150, '処置群 yₜ', { 'font-size': 15, fill: C.b, 'font-weight': 600 });
    el('line', { x1: zx(TS - 1), x2: Z1, y1: 450, y2: 450, stroke: C.ink, 'stroke-width': 1.2 }, g3);
    S.cum3 = el('path', { d: dCum, fill: 'none', stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': 600, 'stroke-dashoffset': 600 }, g3);
    S.cuml = T(g3, zx(TS) - 10, 400, '累積の効果 Δ(T)', { 'font-size': 15, fill: C.b, 'font-weight': 600, 'text-anchor': 'end' });
    S.p3 = TZ.panel(g3, PX + 10, 150, '累積の効果と iROAS', C.b, [['φₜ = yₜ − yₜ*', 16, C.ink, 600], ['Δ(T) = Σ φₜ', 16, C.ink, 600], null, ['iROAS = Δ反応 / Δ広告費', 15], null, ['事後分布は t 分布', 15, C.muted], ['（自由度 n − 2）', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: design example =====
    var g4 = S.g[3];
    S.b4 = TZ.pairs(g4, {
      x0: 300, x1: 560, v0: 0, v1: 12000, y0: 150, rowH: 80, t0: 25.0, dt: 0.8, ticks: [0, 4000, 8000, 12000],
      fmt: function (v) { return '$' + (v / 1000) + 'k'; },
      rows: [{ label: '半幅1単位あたりの広告費', a: 11000, la: '予測 $11,000', b: 11329, lb: '実際 約 $11,329' }]
    });
    S.b4b = TZ.pairs(g4, {
      x0: 300, x1: 560, v0: 0, v1: 0.8, y0: 320, rowH: 80, t0: 26.8, dt: 0.8, ticks: [0, 0.2, 0.4, 0.6, 0.8],
      fmt: function (v) { return v.toFixed(1); },
      rows: [{ label: '区間の半幅', a: 0.55, la: '予測 0.55', b: 0.62, lb: '実際 0.62' }]
    });
    S.p4 = TZ.panel(g4, PX + 50, 160, '設計の例', C.ink, [['210 DMA を 105 ずつ', 15], ['実験前 8 週・介入 4 週', 15], ['クールダウン 1 週', 15], null, ['予算 $20,000', 15, C.muted], ['実際の支出 $18,273', 15, C.muted]]);
    TZ.note(g4, '論文 4.3 節の本文の値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['観測の単位', '地域 → 時点'], ['使える地域の数', '1対1から']],
      venue: 'GOOGLE TECHNICAL REPORT 2017', title: ['Estimating Ad Effectiveness using Geo Experiments', 'in a Time-Based Regression Framework'], tsize: 26,
      sub: '時間ベースの回帰（TBR）', authors: ['Jouni Kerman, Peng Wang, Jon Vaver'], url: 'research.google/pubs/pub45950'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.d1.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 0.8 + i * 0.03, 1.2 + i * 0.03)); });
    S.f1.setAttribute('opacity', seg(t, 2.4, 3.0));
    S.d2.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 3.4 + i * 0.4, 3.8 + i * 0.4)); });
    S.q1.setAttribute('opacity', seg(t, 4.6, 5.2));
    S.p1.setAttribute('opacity', seg(t, 5.4, 6.2));
    S.ar2.setAttribute('opacity', seg(t, 9.6, 10.2));
    S.ly2.setAttribute('stroke-dashoffset', 900 * (1 - seg(t, 10.2, 12.6)));
    S.lx2.setAttribute('stroke-dashoffset', 900 * (1 - seg(t, 10.2, 12.6)));
    S.lb2.setAttribute('opacity', seg(t, 12.6, 13.2));
    S.p2.setAttribute('opacity', seg(t, 13.2, 13.8));
    S.cf3.setAttribute('opacity', seg(t, 17.0, 17.8));
    S.cfl.setAttribute('opacity', seg(t, 17.4, 18.0));
    S.area3.setAttribute('opacity', 0.22 * seg(t, 18.4, 19.2));
    S.cum3.setAttribute('stroke-dashoffset', 600 * (1 - seg(t, 19.4, 21.4)));
    S.cuml.setAttribute('opacity', seg(t, 20.0, 20.6));
    S.p3.setAttribute('opacity', seg(t, 21.0, 21.8));
    TZ.renderBars(S.b4, t);
    TZ.renderBars(S.b4b, t);
    S.p4.setAttribute('opacity', seg(t, 28.6, 29.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
