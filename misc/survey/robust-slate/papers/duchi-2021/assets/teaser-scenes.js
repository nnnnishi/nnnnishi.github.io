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
// teaser-scenes.js — Duchi, Glynn, Namkoong, Statistics of Robust Optimization (arXiv 1610.03425v3 / MOR 2021).
// Unofficial explainer. Scenes 1-2 are schematic toys; scene 3 computes P(chi^2_1 <= rho); scene 4 shows Table 1.
// Orange = sample average / normal approximation; blue = f-divergence ball and its interval.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg, T = TZ.T;
  var CAPTIONS = [
    { ja: '<span class="A">標本平均の最小値</span>は平均的にみると真の最小値以下になり、楽観的に出る。', en: '' },
    { ja: '標本の分布に<span class="B">近い分布すべて</span>で最適値を求め、その範囲を信頼区間とみなす。', en: '' },
    { ja: '<span class="B">半径を決める ρ</span> をカイ二乗分布の分位点にとれば、被覆率は漸近的に狙った値になる。', en: '' },
    { ja: '標本が増えると狙いの 95% に近づく。少ないうちや裾の重い分布では足りない。', en: '' },
    { ja: '備えの強さを、最適値の信頼区間の被覆率から決められる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40], PX = 690;
  function erf(x) { var t = 1 / (1 + 0.3275911 * x); return 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); }
  function poly(p) { return p.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' '); }

  // scene 4 data: Table 1 (coverage, %)
  var NN = [20, 40, 100, 200, 400, 1000, 2000, 4000, 10000];
  var D4 = [
    { name: '資産配分', n: NN, el: [75.16, 86.96, 91, 92.96, 94.28, 95.25, 95.48, 96.36, 96.43], no: [89.2, 93.02, 93.8, 93.68, 94.52, 95.15, 95.25, 95.81, 95.51] },
    { name: '裾の重い CVaR（a = 3）', n: NN.concat([20000, 40000, 100000]), el: [29, 48.4, 46.33, 48.4, 48.67, 53.07, 54.07, 58.6, 66.87, 74.27, 81.8, 94.2], no: [100, 100, 100, 99.8, 98.93, 98.47, 96.8, 96, 94.73, 95.8, 94.2, 94.33] }
  ];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // scene 1: eight samples, five options with the same true loss
    var g1 = S.g[0], rnd = H.rng(5), Y0 = 250;
    T(g1, 60, 76, '5つの選択肢の標本平均（真の損失はどれも同じ）', { 'font-size': 17, 'font-weight': 600 });
    el('line', { x1: 60, x2: 640, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '7 5' }, g1);
    T(g1, 640, Y0 - 146, '破線：真の最小値', { 'font-size': 16, 'text-anchor': 'end' });
    S.c1 = [];
    for (var s = 0; s < 8; s++) {
      var g = el('g', {}, g1), x = 100 + s * 70, v = [];
      for (var k = 0; k < 5; k++) v.push((rnd() + rnd() + rnd() - 1.5) * 150);
      var m = Math.max.apply(null, v);
      v.slice().sort(function (p, q) { return p - q; }).forEach(function (d) { el('circle', { cx: x, cy: Y0 + d, r: d === m ? 11 : 7, fill: d === m ? C.a : C.gray }, g); });
      S.c1.push(g);
      T(g, x, 446, String(s + 1), { 'font-size': 16, 'text-anchor': 'middle', fill: C.muted });
    }
    T(g1, 345, 476, '標本をとり直した回', { 'font-size': 16, 'text-anchor': 'middle', fill: C.muted });
    S.p1 = TZ.panel(g1, PX, 150, '良く見えすぎる', C.a, [['下ほど損失が小さい。', 16], ['オレンジの点が、', 16], ['その標本での最小値', 16], null, ['たまたま良く見えた', 16, C.muted], ['選択肢を選ぶので、', 16, C.muted], ['低いほうへ偏る', 16, C.muted]]);
    TZ.note(g1, '模式図');

    // scene 2: ball of distributions -> interval of optimal values
    var g2 = S.g[1], cx = 200, cy = 260;
    S.r2 = el('circle', { cx: cx, cy: cy, r: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 2.5 }, g2);
    var r2 = H.rng(21); S.d2 = [];
    for (var i = 0; i < 46; i++) {
      var a = r2() * 6.2832, r = Math.sqrt(r2()) * 128, dx = cx + r * Math.cos(a), dy = cy + r * Math.sin(a);
      if (Math.abs(dy - cy + 24) < 22 && Math.abs(dx - cx) < 70) continue;
      S.d2.push({ e: el('circle', { cx: dx, cy: dy, r: 5, fill: C.b, 'fill-opacity': 0.6 }, g2), r: r });
    }
    el('circle', { cx: cx, cy: cy, r: 10, fill: C.a }, g2);
    T(g2, cx, cy - 18, '標本の分布', { 'font-size': 17, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(g2, cx, 440, 'f ダイバージェンスが', { 'font-size': 16, 'text-anchor': 'middle' });
    T(g2, cx, 464, 'ρ / n 以下の分布', { 'font-size': 16, 'text-anchor': 'middle' });
    T(g2, 400, 268, '→', { 'font-size': 34, 'text-anchor': 'middle', fill: C.muted });
    el('line', { x1: 500, x2: 500, y1: 100, y2: 420, stroke: C.hair, 'stroke-width': 3 }, g2);
    S.i2 = el('line', { x1: 500, x2: 500, y1: cy, y2: cy, stroke: C.b, 'stroke-width': 10, 'stroke-linecap': 'round' }, g2);
    el('circle', { cx: 500, cy: cy, r: 9, fill: C.a }, g2);
    S.u2 = T(g2, 524, 150, '上限', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    S.w2 = T(g2, 524, 380, '下限', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    T(g2, 500, 464, '最適値', { 'font-size': 16, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, PX, 150, '範囲が信頼区間になる', C.b, [['分布を1つ決めると、', 16], ['最適値が1つ決まる', 16], null, ['上限は、最悪の分布に', 16], ['備えたときの最適値', 16], null, ['標本が増えると半径', 16, C.muted], ['ρ / n が小さくなり、', 16, C.muted], ['区間は狭くなる', 16, C.muted]]);
    TZ.note(g2, '模式図');

    // scene 3: normal density, |z| <= sqrt(rho)
    var g3 = S.g[2]; S.X3 = function (z) { return 340 + z * 80; }; S.Y3 = function (z) { return 420 - 700 * 0.39894 * Math.exp(-z * z / 2); };
    T(g3, 60, 76, '標準正規分布で、2乗が ρ 以下になる範囲', { 'font-size': 17, 'font-weight': 600 });
    S.a3 = el('polygon', { fill: C.b, 'fill-opacity': 0.25 }, g3);
    var c = []; for (var z = -3.4; z <= 3.401; z += 0.05) c.push([S.X3(z), S.Y3(z)]);
    el('polyline', { points: poly(c), fill: 'none', stroke: C.ink, 'stroke-width': 2 }, g3);
    el('line', { x1: 60, x2: 620, y1: 420, y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    [-2, 0, 2].forEach(function (z) { T(g3, S.X3(z), 446, String(z).replace('-', '−'), { 'font-size': 16, 'text-anchor': 'middle', fill: C.muted }); });
    T(g3, PX, 130, 'ρ', { 'font-size': 18 });
    S.q3 = el('text', { x: PX, y: 170, 'font-size': 34, 'font-weight': 700, fill: C.b }, g3);
    T(g3, PX, 222, '極限の被覆率', { 'font-size': 17 });
    S.e3 = el('text', { x: PX, y: 264, 'font-size': 34, 'font-weight': 700, fill: C.b }, g3);
    S.p3 = TZ.panel(g3, PX, 324, '', C.b, [['決定の次元にも、', 16], ['f の選び方にも', 16], ['よらない', 16], null, ['最適解がただ1つで', 16, C.muted], ['あることなどが条件', 16, C.muted]]);
    TZ.note(g3, '定理 3 の極限の式による計算');

    // scene 4: coverage, two panels
    var g4 = S.g[3], w = 230, top = 130, bot = 410;
    T(g4, 60, 62, '信頼区間が真の最適値を含んだ割合（%）', { 'font-size': 17, 'font-weight': 600 });
    S.l4 = [];
    D4.forEach(function (d, k) {
      var x0 = 90 + k * 310, sx = function (n) { return x0 + (Math.log(n) - Math.log(20)) / (Math.log(100000) - Math.log(20)) * w; }, sy = function (v) { return bot - v / 100 * (bot - top); };
      T(g4, x0, 104, d.name, { 'font-size': 16, 'font-weight': 600 });
      [0, 50, 100].forEach(function (v) { el('line', { x1: x0, x2: x0 + w, y1: sy(v), y2: sy(v), stroke: v ? C.hair : C.ink, 'stroke-width': 1.5 }, g4); T(g4, x0 - 8, sy(v) + 5, String(v), { 'font-size': 15, 'text-anchor': 'end', fill: C.muted }); });
      el('line', { x1: x0, x2: x0 + w, y1: sy(95), y2: sy(95), stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, g4);
      [[20, '20'], [1000, '1千'], [100000, '10万']].forEach(function (n) { T(g4, sx(n[0]), bot + 24, n[1], { 'font-size': 15, 'text-anchor': 'middle', fill: C.muted }); });
      T(g4, x0 + w / 2, bot + 50, '標本数', { 'font-size': 15, 'text-anchor': 'middle', fill: C.muted });
      [['no', C.a], ['el', C.b]].forEach(function (q) {
        var pts = d.n.map(function (n, i) { return [sx(n), sy(d[q[0]][i])]; });
        var pl = el('polyline', { fill: 'none', stroke: q[1], 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, g4);
        var ds = pts.map(function (p) { return el('circle', { cx: p[0], cy: p[1], r: 4.5, fill: q[1] }, g4); });
        S.l4.push({ pl: pl, ds: ds, pts: pts });
      });
    });
    S.p4 = TZ.panel(g4, PX + 12, 150, '小標本では足りない', C.b, [['青：論文の方法', 16, C.b, 650], ['オレンジ：正規近似', 16, C.a, 650], ['破線：狙いの 95%', 16], null, ['裾が重いと、95% に', 16, C.muted], ['近づくのに 10 万個', 16, C.muted], ['ほどの標本が要った', 16, C.muted]]);
    TZ.note(g4, '論文の Table 1 の値から作図（横軸は対数）');

    TZ.title(S.g[4], {
      cards: [['信頼水準 95% なら', 'ρ は約 3.84'], ['最悪に備えることは', '標準偏差の罰則に近い']],
      venue: 'MATHEMATICS OF OPERATIONS RESEARCH 2021', title: ['Statistics of Robust Optimization:', 'A Generalized Empirical Likelihood Approach'], tsize: 29,
      sub: 'ロバスト最適化の統計学：一般化経験尤度による方法', authors: ['John C. Duchi, Peter W. Glynn, Hongseok Namkoong'], url: 'doi.org/10.1287/moor.2020.1085'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.c1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.7 + i * 0.4, 1.1 + i * 0.4)); });
    S.p1.setAttribute('opacity', seg(t, 3.6, 4.4));
    var k = H.ease(H.clamp((t - 9) / 3)), R = 10 + 130 * k, h = 125 * k;
    S.r2.setAttribute('r', R);
    S.d2.forEach(function (d) { d.e.setAttribute('opacity', H.clamp((R - d.r - 4) / 8)); });
    S.i2.setAttribute('y1', 260 - h); S.i2.setAttribute('y2', 260 + h);
    S.u2.setAttribute('opacity', seg(t, 11.8, 12.4)); S.w2.setAttribute('opacity', seg(t, 11.8, 12.4));
    S.p2.setAttribute('opacity', seg(t, 10, 10.8));
    var rho = 0.05 + 3.79 * H.ease(H.clamp((t - 17) / 4)), q = Math.sqrt(rho), pg = [[S.X3(-q), 420]];
    for (var i = 0; i <= 60; i++) { var z = -q + 2 * q * i / 60; pg.push([S.X3(z), S.Y3(z)]); }
    pg.push([S.X3(q), 420]);
    S.a3.setAttribute('points', poly(pg));
    S.q3.textContent = rho.toFixed(2); S.e3.textContent = (100 * erf(q / Math.SQRT2)).toFixed(1) + '%';
    S.p3.setAttribute('opacity', seg(t, 19, 19.8));
    var u = H.clamp((t - 24.8) / 3.4);
    S.l4.forEach(function (l) {
      var m = Math.max(1, Math.ceil(u * l.pts.length));
      l.pl.setAttribute('points', poly(l.pts.slice(0, m)));
      l.ds.forEach(function (d, i) { d.setAttribute('opacity', i < m ? 1 : 0); });
    });
    S.p4.setAttribute('opacity', seg(t, 27, 27.8));
  }
  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
