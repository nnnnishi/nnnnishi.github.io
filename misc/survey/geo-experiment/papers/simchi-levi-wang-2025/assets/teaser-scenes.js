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
// teaser-scenes.js — Simchi-Levi & Wang, Multi-armed Bandit Experimental Design: Online Decision-Making and
// Adaptive Inference (Management Science 2025; read as the AISTATS 2023 short version). Unofficial explainer.
// All scenes are schematics (labelled 模式図). Scene 2/4 draw the frontier e^2 R = const on log-log axes;
// scene 3 draws the forced-exploration probability 1/(2 t^alpha) of EXP3E for alpha = 0, 0.5, 1.
// Colours: orange = regret-minimising bandit / RCT extremes; blue = Pareto-optimal EXP3E.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'バンディットは後悔が小さいが<span class="A">効果の推定が粗く</span>、RCT は推定が正確だが<span class="A">後悔が大きい</span>。', en: '' },
    { ja: 'どの設計でも、<span class="B">推定誤差の2乗 × 後悔</span>は定数より小さくならない。', en: '' },
    { ja: '<span class="B">EXP3E</span> は劣る腕を見つけた後も、確率 1/(2t<sup>α</sup>) で割り当て続ける。', en: '' },
    { ja: 'α を 0 から 1 に動かすと、RCT から後悔最小化までパレートフロンティアの上を移動する。', en: '' },
    { ja: '後悔と推定精度のトレードオフを、パレート最適性で定量化する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 650;

  // log-log frontier axes shared by scenes 2 and 4: x = log_n R in [0,1], y = log_n e in [-0.5, 0]
  var FX0 = 110, FX1 = 560, FY0 = 440, FY1 = 120;
  function fx(lr) { return FX0 + lr * (FX1 - FX0); }
  function fy(le) { return FY0 - (le + 0.6) / 0.6 * (FY0 - FY1); }
  function frontierAxes(g) {
    el('line', { x1: FX0, x2: FX1 + 30, y1: FY0, y2: FY0, stroke: C.ink, 'stroke-width': 1.5 }, g);
    el('line', { x1: FX0, x2: FX0, y1: FY0, y2: FY1 - 20, stroke: C.ink, 'stroke-width': 1.5 }, g);
    T(g, fx(0), FY0 + 22, 'log n', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g, fx(0.5), FY0 + 22, '√n', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g, fx(1), FY0 + 22, 'n', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g, FX1 + 30, FY0 + 46, '後悔 R（対数）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g, FX0 - 8, fy(0) + 5, '1', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g, FX0 - 8, fy(-0.5) + 5, '1/√n', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g, FX0 - 10, FY1 - 34, '推定誤差 e（対数）', { 'font-size': 15, fill: C.muted });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: bandit vs RCT allocation =====
    var g1 = S.g[0];
    var NT = 24, BW = 18;
    S.b1 = [];
    [['バンディット', 130, function (k) { return Math.max(0.04, 0.5 * Math.pow(0.82, k)); }], ['RCT', 330, function () { return 0.5; }]].forEach(function (row) {
      T(g1, 70, row[1] - 20, row[0], { 'font-size': 17, 'font-weight': 650, fill: C.ink });
      for (var k = 0; k < NT; k++) {
        var p = row[2](k), h = 100;
        var top = el('rect', { x: 70 + k * (BW + 3), y: row[1], width: BW, height: h * (1 - p), fill: C.b }, g1);
        var bot = el('rect', { x: 70 + k * (BW + 3), y: row[1] + h * (1 - p), width: BW, height: h * p, fill: C.gray }, g1);
        S.b1.push({ e: [top, bot], k: k });
      }
    });
    T(g1, 70, 252, '→ 時間', { 'font-size': 14, fill: C.muted });
    T(g1, 70, 452, '→ 時間', { 'font-size': 14, fill: C.muted });
    S.l1 = [[150, '後悔は小さい', '劣る腕のデータが少なく推定が粗い'], [350, '推定は正確', '半分を劣る腕に当て後悔が大きい']].map(function (r) {
      var g = el('g', {}, g1);
      T(g, 600, r[0] + 20, r[1], { 'font-size': 16, fill: C.ink });
      T(g, 600, r[0] + 50, r[2], { 'font-size': 16, 'font-weight': 600, fill: C.a });
      return g;
    });
    T(g1, 600, 470, '青 = 良い腕、灰 = 劣る腕の割当の割合', { 'font-size': 14, fill: C.muted });
    TZ.note(g1, '模式図');

    // ===== scene 2: lower bound =====
    var g2 = S.g[1];
    frontierAxes(g2);
    S.inf2 = el('polygon', { points: [fx(0), fy(0), fx(0), FY0, fx(1), FY0, fx(1), fy(-0.5)].join(' '), fill: C.panel }, g2);
    g2.insertBefore(S.inf2, g2.firstChild);
    S.fr2 = el('line', { x1: fx(0), y1: fy(0), x2: fx(1), y2: fy(-0.5), stroke: C.b, 'stroke-width': 4 }, g2);
    S.it2 = T(g2, fx(0.12), fy(-0.5) + 10, '達成できない領域', { 'font-size': 16, fill: C.muted });
    S.p2 = TZ.panel(g2, PX, 170, '下界（定理1）', C.b, [['e² · R = Ω(1)', 18, C.ink, 650], null, ['後悔 log n の方策では', 15], ['推定誤差は 1/√log n 以上', 15], null, ['下界を達成する設計が', 15, C.muted], ['ちょうどパレート最適', 15, C.muted]]);
    TZ.note(g2, '模式図（両対数）');

    // ===== scene 3: EXP3E allocation probability =====
    var g3 = S.g[2];
    var X0 = 110, X1 = 560, Y0 = 430, Y1 = 130, TM = 100;
    function px(t) { return X0 + t / TM * (X1 - X0); }
    function py(p) { return Y0 - p / 0.5 * (Y0 - Y1); }
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: X0, x2: X0, y1: Y0, y2: Y1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, X0 - 8, py(0.5) + 5, '1/2', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g3, X0 - 8, py(0) + 5, '0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g3, X1, Y0 + 30, '時間 t', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g3, X0 - 10, Y1 - 24, '劣る腕に割り当てる確率', { 'font-size': 15, fill: C.muted });
    var TE = 15;   // end of phase 1 (schematic)
    el('rect', { x: px(0), y: Y1, width: px(TE) - px(0), height: Y0 - Y1, fill: C.panel }, g3);
    T(g3, px(TE / 2), Y1 + 20, '第1段階', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, px(TE) + 10, Y1 + 20, '第2段階：強制探索', { 'font-size': 14, fill: C.muted });
    var rnd = H.rng(3), ph1 = [];
    for (var k = 0; k <= TE; k++) ph1.push(0.5 - 0.25 * (k / TE) + (rnd() - 0.5) * 0.06);
    S.cv3 = [[0, 'α = 0'], [0.5, 'α = 0.5'], [1, 'α = 1']].map(function (a, i) {
      var d = '';
      for (var k = 0; k <= TE; k++) d += (k ? 'L' : 'M') + px(k).toFixed(1) + ' ' + py(ph1[k]).toFixed(1);
      for (var t = TE; t <= TM; t += 1) {
        var p = 0.5 / Math.pow(1 + (t - TE) / 3, a[0]);
        d += 'L' + px(t).toFixed(1) + ' ' + py(p).toFixed(1);
      }
      var col = [C.b, '#5B7FE0', '#123A9E'][i];
      var path = el('path', { d: d, fill: 'none', stroke: col, 'stroke-width': 3.5, 'stroke-dasharray': 1200, 'stroke-dashoffset': 1200 }, g3);
      var lab = T(g3, X1 + 8, py(0.5 / Math.pow(1 + (TM - TE) / 3, a[0])) + 5 + (i === 2 ? 6 : 0), a[1], { 'font-size': 15, 'font-weight': 650, fill: col });
      return { p: path, l: lab };
    });
    S.p3 = TZ.panel(g3, PX + 40, 170, 'EXP3E', C.b, [['① 指数重みで割り当て、', 15], ['　劣る腕を見つける', 15], ['② その腕にも確率', 15], ['　1/(2t^α) で割り当てる', 15, C.ink, 600], null, ['推定は IPW で偏りなく', 15, C.muted]]);
    TZ.note(g3, '模式図（第2段階の確率は 1/(2t^α) の形）');

    // ===== scene 4: moving along the frontier =====
    var g4 = S.g[3];
    frontierAxes(g4);
    var inf4 = el('polygon', { points: [fx(0), fy(0), fx(0), FY0, fx(1), FY0, fx(1), fy(-0.5)].join(' '), fill: C.panel }, g4);
    g4.insertBefore(inf4, g4.firstChild);
    el('line', { x1: fx(0), y1: fy(0), x2: fx(1), y2: fy(-0.5), stroke: C.b, 'stroke-width': 4 }, g4);
    T(g4, fx(1) - 8, fy(-0.5) - 18, 'RCT', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'end' });
    T(g4, fx(0) + 14, fy(0) - 14, '後悔を最小化', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    S.dot4 = el('circle', { cx: fx(1), cy: fy(-0.5), r: 11, fill: C.b }, g4);
    S.al4 = el('text', { x: 700, y: 240, 'font-size': 30, 'font-weight': 650, fill: C.b }, g4);
    S.rt4 = el('text', { x: 700, y: 290, 'font-size': 17, fill: C.ink }, g4);
    S.er4 = el('text', { x: 700, y: 322, 'font-size': 17, fill: C.ink }, g4);
    T(g4, 700, 370, 'どの α もパレート最適', { 'font-size': 16, fill: C.muted });
    TZ.note(g4, '模式図（オーダーのみ）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['後悔と推定誤差の下界', 'e² · R = Ω(1)'], ['EXP3E の後悔と誤差', 'n^(1−α) と n^(−(1−α)/2)']],
      venue: 'MANAGEMENT SCIENCE 2025', title: ['Multi-armed Bandit Experimental Design:', 'Online Decision-Making and Adaptive Inference'], tsize: 27,
      sub: '多腕バンディットによる実験の設計：オンラインの意思決定と適応的な推論',
      authors: ['David Simchi-Levi, Chonghuan Wang'], url: 'doi.org/10.1287/mnsc.2023.00492'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var u1 = seg(t, 0.8, 4.0);
    S.b1.forEach(function (b) { var o = u1 * 24 > b.k ? 1 : 0; b.e[0].setAttribute('opacity', o); b.e[1].setAttribute('opacity', o); });
    S.l1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 4.2 + i * 0.8, 4.8 + i * 0.8)); });
    S.inf2.setAttribute('opacity', seg(t, 9.0, 10.0));
    S.it2.setAttribute('opacity', seg(t, 9.6, 10.4));
    S.fr2.setAttribute('opacity', seg(t, 10.4, 11.2));
    S.p2.setAttribute('opacity', seg(t, 11.6, 12.4));
    S.cv3.forEach(function (c, i) {
      c.p.setAttribute('stroke-dashoffset', 1200 * (1 - seg(t, 16.8 + i * 1.2, 18.4 + i * 1.2)));
      c.l.setAttribute('opacity', seg(t, 18.0 + i * 1.2, 18.6 + i * 1.2));
    });
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.4));
    var a = seg(t, 25.5, 30.5);
    S.dot4.setAttribute('cx', fx(1 - a));
    S.dot4.setAttribute('cy', fy(-(1 - a) / 2));
    S.al4.textContent = 'α = ' + a.toFixed(2);
    S.rt4.textContent = '後悔 ≈ n^' + (1 - a).toFixed(2);
    S.er4.textContent = '推定誤差 ≈ n^−' + ((1 - a) / 2).toFixed(2);
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
