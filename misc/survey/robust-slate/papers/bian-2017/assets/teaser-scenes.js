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
// teaser-scenes.js — Bian et al., Guaranteed Non-convex Optimization: Submodular Maximization over
// Continuous Domains (AISTATS 2017; read as arXiv 1606.05615v5).
// Unofficial explainer. Every picture uses a toy function made for this page and runs the paper's algorithms on it
// in the browser; no value is taken from the paper's figures.
// Colours: orange = non-concave directions / the upper particle; blue = the paper's algorithms.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;
  var CAPTIONS = [
    { ja: '広告費の配分のような連続の問題では、目的関数が<span class="A">凹にならない</span>ことが多い。', en: '' },
    { ja: 'DR 劣モジュラ関数なら、<span class="B">どの変数も減らさない向き</span>に進む限り、必ず凹になる。', en: '' },
    { ja: 'そこで Frank-Wolfe 法の変種は原点から始め、<span class="B">値を足すだけ</span>で進む。', en: '' },
    { ja: '単調でない場合は、<span class="A">上限</span>と<span class="B">下限</span>の2点を、変数を1つずつそろえて近づける。', en: '' },
    { ja: '保証は<span class="B">連続の解</span>につく。集合を選ぶには、別に丸めが要る。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  // toy 1: budget allocation with 2 channels and 4 customers (the influence function of Section 6 of the paper)
  var Q = [[0.5, 0.05], [0.4, 0.1], [0.05, 0.45], [0, 0.4]], VT = [[3, 1], [1, 3], [3, 0], [0, 3]], KK = 8;
  function miss(q, x) { return Math.pow(1 - q[0], x[0]) * Math.pow(1 - q[1], x[1]); }
  function f(x) { return Q.reduce(function (s, q) { return s + 1 - miss(q, x); }, 0); }
  function grad(x) { return [0, 1].map(function (i) { return Q.reduce(function (s, q) { return s - Math.log(1 - q[i]) * miss(q, x); }, 0); }); }
  function runFW() {
    var x = [0, 0], out = [x];
    for (var k = 0; k < KK; k++) {
      var d = grad(x), v = VT.slice().sort(function (a, b) { return b[0] * d[0] + b[1] * d[1] - a[0] * d[0] - a[1] * d[1]; })[0];
      x = [x[0] + v[0] / KK, x[1] + v[1] / KK]; out.push(x);
    }
    return out;
  }
  // toy 2: non-monotone submodular quadratic on [0,1]^2
  function h(x) { return 2 * x[0] + 1.4 * x[1] - 1.2 * x[0] * x[0] - x[1] * x[1] - 1.8 * x[0] * x[1] + 0.6; }

  // heat map: o = {x, y, w, n, max, fn, lo, hi, cut}
  function heat(g, o) {
    var s = o.w / o.n;
    for (var i = 0; i < o.n; i++) for (var j = 0; j < o.n; j++) {
      var a = (i + 0.5) / o.n * o.max, b = (j + 0.5) / o.n * o.max, out = o.cut && a + b > o.cut + o.max / o.n;
      el('rect', { x: o.x + i * s, y: o.y + o.w - (j + 1) * s, width: s + 0.4, height: s + 0.4, fill: out ? '#F6F7F9' : H.mix('#FFFFFF', '#6F93F2', Math.pow(H.clamp((o.fn([a, b]) - o.lo) / (o.hi - o.lo)), 1.4)) }, g);
    }
    el('path', { d: 'M' + o.x + ' ' + o.y + ' V' + (o.y + o.w) + ' H' + (o.x + o.w), stroke: C.ink, 'stroke-width': 1.6, fill: 'none' }, g);
    return function (p) { return [o.x + p[0] / o.max * o.w, o.y + o.w - p[1] / o.max * o.w]; };
  }

  function curvePanel(g, x0, fn, col, title, cap) {
    var q = el('g', {}, g), pts = [];
    T(q, x0 + 130, 110, title, { 'font-size': 17, 'font-weight': 600, 'text-anchor': 'middle', fill: col });
    el('path', { d: 'M' + x0 + ' 140 V360 H' + (x0 + 262), stroke: C.ink, 'stroke-width': 1.6, fill: 'none' }, q);
    for (var i = 0; i <= 40; i++) pts.push((x0 + i / 40 * 250).toFixed(1) + ',' + (360 - fn(i / 40) * 190).toFixed(1));
    el('line', { x1: x0, y1: 360 - fn(0) * 190, x2: x0 + 250, y2: 360 - fn(1) * 190, stroke: C.muted, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' }, q);
    var pl = el('polyline', { points: pts.join(' '), fill: 'none', stroke: col, 'stroke-width': 4 }, q);
    T(q, x0 + 130, 396, cap[0], { 'font-size': 16, 'text-anchor': 'middle', fill: C.ink });
    T(q, x0 + 130, 424, cap[1], { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'middle', fill: col });
    return { g: q, pl: pl };
  }
  function dot(g, col) { return el('circle', { r: 9, fill: col, stroke: '#fff', 'stroke-width': 2 }, g); }

  function build(svg) {
    var S = {};
    S.g = BOUNDS.slice(0, 5).map(function () { return el('g', {}, svg); });
    // scene 1
    var g1 = S.g[0];
    T(g1, 70, 62, 'f(x) = x₁ + x₂ − x₁x₂ を2つの向きに沿って見る', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.c1 = curvePanel(g1, 72, function (s) { return 2 * s - s * s; }, C.b, '両方を増やす', ['(0, 0) → (1, 1)', '凹']);
    S.c2 = curvePanel(g1, 384, function (s) { return 1 - s * (1 - s); }, C.a, '片方を増やし、片方を減らす', ['(1, 0) → (0, 1)', '凹ではない']);
    S.p1 = TZ.panel(g1, PX, 140, '凹でないと', C.a, [['登り切ったところが', 16], ['最適値に近いとは', 16], ['限らない', 16], null, ['論文は、関数の形に', 16], ['劣モジュラ性があれば', 16], ['近似の保証がつくことを', 16], ['示した', 16]]);
    TZ.note(g1, '解説者による模式図');
    // scene 2: arrows in the positive quadrant
    var g2 = S.g[1];
    T(g2, 70, 62, '2つの変数の平面で見た、進む向き', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    var cx = 330, cy = 290, R = 150;
    S.q2 = el('path', { d: 'M' + cx + ' ' + cy + ' H' + (cx + R + 20) + ' V' + (cy - R - 20) + ' H' + cx + ' Z', fill: C.bsoft }, g2);
    el('line', { x1: cx - R - 40, x2: cx + R + 40, y1: cy, y2: cy, stroke: C.gray, 'stroke-width': 1.5 }, g2);
    el('line', { x1: cx, x2: cx, y1: cy - R - 40, y2: cy + R + 30, stroke: C.gray, 'stroke-width': 1.5 }, g2);
    T(g2, cx + R + 48, cy + 6, 'x₁', { 'font-size': 17, fill: C.ink }); T(g2, cx - 8, cy - R - 50, 'x₂', { 'font-size': 17, fill: C.ink });
    S.a2 = [[0, 1], [22, 1], [45, 1], [68, 1], [90, 1], [125, 0], [-35, 0]].map(function (a) {
      var th = a[0] * Math.PI / 180, x = cx + R * Math.cos(th), y = cy - R * Math.sin(th), col = a[1] ? C.b : C.a, q = el('g', {}, g2), u = th + 2.6, w = th - 2.6;
      el('line', { x1: cx, y1: cy, x2: x, y2: y, stroke: col, 'stroke-width': 4 }, q);
      el('path', { d: 'M' + (x + 14 * Math.cos(u)) + ' ' + (y - 14 * Math.sin(u)) + ' L' + x + ' ' + y + ' L' + (x + 14 * Math.cos(w)) + ' ' + (y - 14 * Math.sin(w)), stroke: col, 'stroke-width': 4, fill: 'none' }, q);
      return q;
    });
    S.l2a = T(g2, 510, 110, '必ず凹', { 'font-size': 19, 'font-weight': 650, fill: C.b });
    S.l2b = T(g2, 100, 150, '凹とは限らない', { 'font-size': 17, 'font-weight': 600, fill: C.a });
    S.l2c = T(g2, 478, 400, '凹とは限らない', { 'font-size': 17, 'font-weight': 600, fill: C.a });
    S.p2 = TZ.panel(g2, PX, 140, 'DR 劣モジュラ', C.b, [['どの変数を増やしても、', 16], ['すべての変数について', 16], ['増やす効果が増えない', 16], null, ['ヘッセ行列の成分が', 16], ['すべて 0 以下', 17, C.b, 600]]);
    TZ.note(g2, '解説者による模式図');
    // scene 3: Frank-Wolfe on the budget toy
    var g3 = S.g[2];
    T(g3, 70, 52, '2つの媒体への予算配分（合計 4 まで、各 3 まで）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.m3 = heat(g3, { x: 130, y: 76, w: 370, n: 26, max: 3, fn: f, lo: 0, hi: 2.75, cut: 4 });
    var A = S.m3([1, 3]), B = S.m3([3, 1]);
    el('path', { d: 'M' + A + ' L' + B + ' V76 Z', fill: '#F6F7F9' }, g3);
    el('line', { x1: A[0], y1: A[1], x2: B[0], y2: B[1], stroke: C.ink, 'stroke-width': 2 }, g3);
    T(g3, 315, 476, '媒体1の予算（濃いほど値が高い）', { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
    T(g3, 122, 94, '媒体2', { 'font-size': 15, 'text-anchor': 'end', fill: C.ink });
    T(g3, 512, 98, '予算の外', { 'font-size': 15, fill: C.muted });
    S.fw = runFW();
    S.l3 = []; S.d3 = [];
    for (var k = 0; k < KK; k++) { var a = S.m3(S.fw[k]), b = S.m3(S.fw[k + 1]); S.l3.push(el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: C.b, 'stroke-width': 4 }, g3)); }
    S.fw.forEach(function (x) { var c = S.m3(x), e = dot(g3, C.b); e.setAttribute('cx', c[0]); e.setAttribute('cy', c[1]); e.setAttribute('r', 7); S.d3.push(e); });
    S.p3 = TZ.panel(g3, PX, 140, 'Frank-Wolfe 法の変種', C.b, [['1. 勾配との内積が最大の', 16], ['　 点 v を制約の中で選ぶ', 16], ['2. v を幅 1/K だけ足す', 16], ['3. これを K 回繰り返す', 16], null, ['K を増やすと、保証は最適値', 16], ['の 1−1/e 倍に近づく', 17, C.b, 600], ['（f(0) = 0 の場合）', 15, C.muted], null, ['図は K = 8', 15, C.muted]]);
    TZ.note(g3, '解説者が作った小さな数値例');
    // scene 4: DoubleGreedy
    var g4 = S.g[3];
    T(g4, 70, 52, '単調でない関数を、上下限の箱の中で最大にする例', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.m4 = heat(g4, { x: 130, y: 76, w: 370, n: 26, max: 1, fn: h, lo: 0, hi: 1.434 });
    T(g4, 315, 476, '変数1（濃いほど値が高い）', { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
    T(g4, 122, 94, '変数2', { 'font-size': 15, 'text-anchor': 'end', fill: C.ink });
    S.tr = [C.b, C.a].map(function (c) { return el('polyline', { fill: 'none', stroke: c, 'stroke-width': 3, 'stroke-dasharray': '7 5' }, g4); });
    S.pt = [dot(g4, C.b), dot(g4, C.a)];
    T(g4, 520, 420, '下限の点', { 'font-size': 15, 'font-weight': 600, fill: C.b }); el('circle', { cx: 510, cy: 415, r: 6, fill: C.b }, g4);
    T(g4, 520, 446, '上限の点', { 'font-size': 15, 'font-weight': 600, fill: C.a }); el('circle', { cx: 510, cy: 441, r: 6, fill: C.a }, g4);
    S.e4 = T(g4, 520, 220, '2点が一致', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    S.p4 = TZ.panel(g4, PX, 140, 'DoubleGreedy', C.b, [['1. 変数を1つ取り上げる', 16], ['2. 2点それぞれで最もよい', 16], ['　 値を探す', 16], ['3. 伸びが大きいほうの値に', 16], ['　 両方をそろえる', 16], null, ['最適値の 1/3 倍を保証', 17, C.b, 600], null, ['この例では最適値の', 15, C.muted], ['約 0.80 倍になった', 15, C.muted]]);
    TZ.note(g4, '解説者が作った小さな数値例');
    // scene 5
    TZ.title(S.g[4], {
      cards: [['単調な DR 劣モジュラ関数', '最適値の 1−1/e 倍'], ['単調でない場合（上下限だけ）', '最適値の 1/3 倍']],
      venue: 'AISTATS 2017', title: ['Guaranteed Non-convex Optimization:', 'Submodular Maximization over Continuous Domains'], tsize: 29,
      sub: '保証つきの非凸最適化：連続領域での劣モジュラ関数の最大化', authors: ['Andrew An Bian, Baharan Mirzasoleiman,', 'Joachim M. Buhmann, Andreas Krause'], url: 'proceedings.mlr.press/v54/bian17a.html'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.c1.g.setAttribute('opacity', seg(t, 0.8, 1.6)); S.c2.g.setAttribute('opacity', seg(t, 2.4, 3.2));
    S.p1.setAttribute('opacity', seg(t, 4, 4.8));
    S.a2.forEach(function (q, i) { var a = i < 5 ? 9 + i * 0.35 : 11.6 + (i - 5) * 0.4; q.setAttribute('opacity', seg(t, a, a + 0.5)); });
    S.q2.setAttribute('opacity', seg(t, 9.8, 10.6)); S.l2a.setAttribute('opacity', seg(t, 10.4, 11));
    S.l2b.setAttribute('opacity', seg(t, 11.8, 12.4)); S.l2c.setAttribute('opacity', seg(t, 12.2, 12.8));
    S.p2.setAttribute('opacity', seg(t, 10.8, 11.6));
    S.d3.forEach(function (d, k) { d.setAttribute('opacity', k ? seg(t, 17.2 + k * 0.55, 17.4 + k * 0.55) : 1); });
    S.l3.forEach(function (l, k) { l.setAttribute('opacity', seg(t, 17.5 + k * 0.55, 17.75 + k * 0.55)); });
    S.p3.setAttribute('opacity', seg(t, 16.8, 17.6));
    var P = [[[0, 0], [1 / 12, 0], [1 / 12, 0.625]], [[1, 1], [1 / 12, 1], [1 / 12, 0.625]]], u = [seg(t, 25.6, 27), seg(t, 28, 29.4)];
    P.forEach(function (p, i) {
      var c = [p[0][0] + (p[1][0] - p[0][0]) * u[0], p[1][1] + (p[2][1] - p[1][1]) * u[1]], m = S.m4(c), a = S.m4(p[0]), b = S.m4([c[0], p[0][1]]);
      S.pt[i].setAttribute('cx', m[0]); S.pt[i].setAttribute('cy', m[1]);
      S.tr[i].setAttribute('points', a + ' ' + b + ' ' + m);
    });
    S.e4.setAttribute('opacity', seg(t, 29.4, 30));
    S.p4.setAttribute('opacity', seg(t, 25, 25.8));
  }
  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
