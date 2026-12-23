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
// teaser-scenes.js — Ben-Tal et al., Robust Solutions of Optimization Problems Affected by Uncertain
// Probabilities (Management Science 2013; read as CentER DP 2011-061). Unofficial explainer.
// Scenes 1, 2, 4 use item 9 of Table 5; profits and worst cases (KL ball, N = 10, 95%) are computed by the
// explainer (work file calc.py). Scene 3 draws the KL confidence region of item 1 from the radius formula.
// Orange = sample frequencies taken as true; blue = phi-divergence confidence set / robust solution.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg, T = TZ.T;
  var CAPTIONS = [
    { ja: '<span class="A">標本の頻度を真の確率とみなして</span>、期待利益が最大の仕入れ量を選ぶ。', en: '' },
    { ja: '標本が少ないと頻度は外れやすく、<span class="A">選んだ仕入れ量</span>が大きな損失を生むことがある。', en: '' },
    { ja: '頻度の周りに<span class="B">確率の信頼集合</span>を作る。標本が増えるほど集合は小さくなる。', en: '' },
    { ja: '<span class="B">集合の中の最悪の確率に備える</span>と、この例では期待利益を少し下げるだけで大きな損失を避けられる。', en: '' },
    { ja: '確率の見積もりの誤差に、データで決めた大きさで備え、しかも解きやすい形で計算できる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40], PX = 690;
  var Q9 = [.679, .079, .242], DEM = ['需要 4', '需要 8', '需要 10'], W4 = [.311, .109, .580];
  var Q1 = [.375, .375, .25], CHI = -2 * Math.log(0.05);

  function contour(rho) {
    var pts = [], n = 90, s2 = Math.SQRT1_2, s6 = 1 / Math.sqrt(6);
    for (var k = 0; k < n; k++) {
      var a = 2 * Math.PI * k / n, d = [Math.cos(a) * s2 + Math.sin(a) * s6, -Math.cos(a) * s2 + Math.sin(a) * s6, -2 * Math.sin(a) * s6];
      var hi = Infinity, lo = 0;
      d.forEach(function (v, i) { if (v < 0) hi = Math.min(hi, -Q1[i] / v); });
      var kl = function (t) { return Q1.reduce(function (z, q, i) { var p = Math.max(q + t * d[i], 1e-15); return z + p * Math.log(p / q); }, 0); };
      if (kl(hi) <= rho) lo = hi; else for (var j = 0; j < 30; j++) { var m = (lo + hi) / 2; if (kl(m) < rho) lo = m; else hi = m; }
      pts.push(Q1.map(function (q, i) { return q + lo * d[i]; }));
    }
    return pts;
  }
  var A = [330, 80], B = [90, 430], D = [570, 430];
  function xy(p) { return (p[1] * A[0] + p[0] * B[0] + p[2] * D[0]).toFixed(1) + ',' + (p[1] * A[1] + p[0] * B[1] + p[2] * D[1]).toFixed(1); }

  function bars(g, vals, color) {
    el('line', { x1: 70, x2: 620, y1: 420, y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g);
    return vals.map(function (v, i) {
      var x = 110 + i * 180, h = v * 420;
      var b = el('rect', { x: x, y: 420 - h, width: 110, height: h, rx: 5, fill: color }, g);
      T(g, x + 55, 446, DEM[i], { 'font-size': 17, 'text-anchor': 'middle' });
      var t = T(g, x + 55, 410 - h, v.toFixed(3), { 'font-size': 18, 'font-weight': 650, 'text-anchor': 'middle', fill: color });
      return { b: b, t: t, h: h };
    });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    var g1 = S.g[0];
    T(g1, 70, 70, '標本から見積もった需要の確率', { 'font-size': 17, 'font-weight': 600 });
    S.b1 = bars(g1, Q9, C.a);
    S.p1 = TZ.panel(g1, PX, 160, '頻度を信じる', C.a, [['期待利益が最大なのは', 16], ['', 6], ['4 個の仕入れ', 22, C.a, 700], null, ['期待利益', 16, C.muted], ['', 10], ['3.16', 34, C.a, 700]]);
    TZ.note(g1, '論文の Table 5 の商品9、利益は解説者の計算');

    var g2 = S.g[1];
    T(g2, 70, 70, '標本が 10 個のとき、4 個の仕入れにとって最悪の確率', { 'font-size': 17, 'font-weight': 600 });
    S.b2 = bars(g2, W4, C.a);
    S.p2 = TZ.panel(g2, PX, 160, '需要が多かったら', C.a, [['品切れの損が膨らむ', 16], null, ['期待利益', 16, C.muted], ['', 10], ['−7.59', 34, C.a, 700], null, ['95% の信頼集合の', 16, C.muted], ['中での最悪の値', 16, C.muted]]);
    TZ.note(g2, '解説者の計算（KL ダイバージェンス）');

    var g3 = S.g[2];
    el('polygon', { points: [A, B, D].map(function (p) { return p.join(','); }).join(' '), fill: C.panel, stroke: C.muted, 'stroke-width': 1.5 }, g3);
    S.c3 = el('polygon', { fill: C.b, 'fill-opacity': 0.35, stroke: C.b, 'stroke-width': 2.5 }, g3);
    var qp = xy(Q1).split(',');
    el('circle', { cx: qp[0], cy: qp[1], r: 7, fill: C.a }, g3);
    T(g3, 330, 66, '需要 8', { 'font-size': 16, 'text-anchor': 'middle' });
    T(g3, 90, 456, '需要 4', { 'font-size': 16, 'text-anchor': 'middle' });
    T(g3, 570, 456, '需要 10', { 'font-size': 16, 'text-anchor': 'middle' });
    T(g3, 450, 130, '橙の点：標本の頻度', { 'font-size': 16, 'font-weight': 600, fill: C.a });
    T(g3, 450, 156, '青：信頼集合', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    T(g3, PX, 130, '標本数 N', { 'font-size': 16 });
    S.n3 = el('text', { x: PX, y: 168, 'font-size': 32, 'font-weight': 700, fill: C.b }, g3);
    S.p3 = TZ.panel(g3, PX, 214, '', C.b, [['集合の大きさ ρ は', 16], ['標本数と信頼水準', 16], ['から決まる', 16], null, ['KL のほか χ² や', 16, C.muted], ['ヘリンガー距離でも', 16, C.muted], ['同じように作れる', 16, C.muted]]);
    TZ.note(g3, '論文の半径の式から計算した模式図（商品1、95%）');

    var g4 = S.g[3], X = function (v) { return 400 + v * 28; };
    T(g4, 70, 74, '商品9の仕入れ量と期待利益', { 'font-size': 17, 'font-weight': 600 });
    el('line', { x1: X(0), x2: X(0), y1: 100, y2: 460, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.r4 = [['4 個', '（頻度を信じる）', 3.16, -7.59, C.a], ['6.5 個', '（最悪に備える）', 2.79, 2.00, C.b]].map(function (r, i) {
      var g = el('g', {}, g4), y = 130 + i * 175;
      T(g, 70, y - 6, r[0] + r[1], { 'font-size': 18, 'font-weight': 650, fill: r[4] });
      return { g: g, bs: [['頻度のとおり', r[2], 0.5], ['最悪の確率', r[3], 1]].map(function (q, j) {
        var yy = y + 14 + j * 54;
        T(g, 70, yy + 26, q[0], { 'font-size': 16 });
        var b = el('rect', { x: X(0), y: yy, width: 0, height: 38, rx: 4, fill: r[4], 'fill-opacity': q[2] }, g);
        T(g, q[1] < 0 ? X(0) + 12 : X(q[1]) + 10, yy + 27, (q[1] < 0 ? '−' : '') + Math.abs(q[1]).toFixed(2), { 'font-size': 20, 'font-weight': 700, fill: r[4] });
        return [b, q[1]];
      }) };
    });
    S.X4 = X;
    S.p4 = TZ.panel(g4, PX, 150, '6.5 個なら', C.b, [['需要が 4、8、10 の', 16], ['どれでも利益は', 16], ['2 以上になる', 16], null, ['論文の 12 商品の例でも、', 16, C.muted], ['最小の利益を最大にする', 16, C.muted], ['場合に、ロバストな解が', 16, C.muted], ['大きな損失を避けた', 16, C.muted]]);
    TZ.note(g4, '解説者の計算（KL ダイバージェンス、標本 10、95%）');

    TZ.title(S.g[4], {
      cards: [['集合の大きさ', '標本数と信頼水準で決まる'], ['書き換えた問題', '線形計画や2次錐計画など']],
      venue: 'MANAGEMENT SCIENCE 2013', title: ['Robust Solutions of Optimization Problems', 'Affected by Uncertain Probabilities'], tsize: 30,
      sub: '不確かな確率に左右される最適化問題のロバストな解', authors: ['A. Ben-Tal, D. den Hertog, A. De Waegenaere,', 'B. Melenberg, G. Rennen'], url: 'doi.org/10.1287/mnsc.1120.1641'
    });
    return S;
  }

  function grow(bs, t, t0) {
    bs.forEach(function (r, i) { var k = seg(t, t0 + i * 0.5, t0 + 0.9 + i * 0.5); r.b.setAttribute('height', r.h * k); r.b.setAttribute('y', 420 - r.h * k); r.t.setAttribute('opacity', seg(t, t0 + 0.6 + i * 0.5, t0 + 1 + i * 0.5)); });
  }
  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    grow(S.b1, t, 0.8); S.p1.setAttribute('opacity', seg(t, 3.2, 4));
    grow(S.b2, t, 8.8); S.p2.setAttribute('opacity', seg(t, 11.2, 12));
    var N = Math.round(10 * Math.pow(100, H.clamp((t - 17.5) / 4)));
    S.c3.setAttribute('points', contour(CHI / 2 / N).map(xy).join(' '));
    S.n3.textContent = String(N); S.p3.setAttribute('opacity', seg(t, 17.4, 18.2));
    S.r4.forEach(function (r, i) {
      r.g.setAttribute('opacity', seg(t, 24.8 + i * 1.6, 25.3 + i * 1.6));
      r.bs.forEach(function (b, j) { var v = b[1] * seg(t, 25 + i * 1.6 + j * 0.5, 25.8 + i * 1.6 + j * 0.5), x0 = S.X4(0), x1 = S.X4(v); b[0].setAttribute('x', Math.min(x0, x1)); b[0].setAttribute('width', Math.abs(x1 - x0)); });
    });
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.2));
  }
  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
