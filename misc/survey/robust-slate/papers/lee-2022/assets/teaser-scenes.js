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
// teaser-scenes.js — Lee, Ho-Nguyen & Lee, Non-Smooth, Hoelder-Smooth, and Robust Submodular Maximization (arXiv 2210.06061).
// Unofficial explainer. Scenes 1 and 3 are toy examples computed below (scene 3 runs the Euclidean mirror-prox method);
// scene 2 lists what the paper says about earlier methods; scene 4 shows the ratios proved in the paper.
// Colours: orange = kinks and the workarounds of earlier methods; blue = the mirror-prox method and its solution.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T, PX = 690;

  var CAPTIONS = [
    { ja: '候補のうち最悪の値を取ると、入れ替わる点に<span class="A">角</span>ができ、勾配が急に変わる。', en: '' },
    { ja: 'これまでの方法は<span class="A">制約を超える、平滑化する、条件を足す</span>のどれかで対処していた。', en: '' },
    { ja: '<span class="B">mirror-prox 法</span>は仮に進んだ先で勾配を測り直し、制約の中だけを動く。', en: '' },
    { ja: '角のある関数でも、<span class="B">制約を守る1つの連続解</span>に最適値の半分を保証する。', en: '' },
    { ja: '保証は連続の解に対するもので、集合にするには丸めが要る。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 25, 33, 40];

  // scene 1: two curves and their minimum
  var fA = function (x) { return 0.34 + 0.30 * x - 0.06 * x * x; }, fB = function (x) { return 0.95 * (1 - (1 - x) * (1 - x)); };
  var dA = function (x) { return 0.30 - 0.12 * x; }, dB = function (x) { return 1.9 * (1 - x); };

  // scene 3: F(x) = min of two multilinear functions on {x >= 0, x1 + x2 <= 1}
  var P = [[0.9, 0.2], [0.15, 0.8]];
  function fi(i, x) { return 1 - (1 - P[i][0] * x[0]) * (1 - P[i][1] * x[1]); }
  function F(x) { return Math.min(fi(0, x), fi(1, x)); }
  function grad(x) { var p = P[fi(0, x) <= fi(1, x) ? 0 : 1]; return [p[0] * (1 - p[1] * x[1]), p[1] * (1 - p[0] * x[0])]; }
  function proj(y) {
    var a = [Math.max(0, y[0]), Math.max(0, y[1])];
    if (a[0] + a[1] <= 1) return a;
    var d = (y[0] + y[1] - 1) / 2, b = [y[0] - d, y[1] - d];
    return b[0] < 0 ? [0, 1] : b[1] < 0 ? [1, 0] : b;
  }
  function step(v, g, c) { return proj([v[0] + c * g[0], v[1] + c * g[1]]); }
  var RUN = (function () {
    var v = [0, 0], out = [];
    for (var t = 1; t <= 12; t++) { var c = 0.32 / Math.sqrt(t), x = step(v, grad(v), c), w = step(v, grad(x), c); out.push({ v: v, x: x, w: w, f: F(x) }); v = w; }
    return out;
  })();
  var OPT = 0;
  for (var i = 0; i <= 1000; i++) OPT = Math.max(OPT, F([i / 1000, 1 - i / 1000]));

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0], X = function (x) { return 90 + x * 510; }, Y = function (v) { return 440 - v * 350; };
    el('path', { d: 'M90 76 V440 H610', fill: 'none', stroke: C.ink, 'stroke-width': 1.6 }, g1);
    var line = function (f) { var d = []; for (var i = 0; i <= 200; i++) d.push(X(i / 200).toFixed(1) + ' ' + Y(f(i / 200)).toFixed(1)); return 'M' + d.join(' L'); };
    [fA, fB].forEach(function (f) { el('path', { d: line(f), fill: 'none', stroke: C.gray, 'stroke-width': 3 }, g1); });
    S.m1 = el('path', { d: line(function (x) { return Math.min(fA(x), fB(x)); }), fill: 'none', stroke: C.b, 'stroke-width': 5, 'stroke-linejoin': 'round' }, g1);
    T(g1, 470, 84, '候補 1', { 'font-size': 17, 'font-weight': 600, fill: C.muted });
    T(g1, 100, 306, '候補 2', { 'font-size': 17, 'font-weight': 600, fill: C.muted });
    T(g1, 610, 466, '選ぶ度合い', { 'font-size': 16, 'text-anchor': 'end', fill: C.muted });
    S.t1 = el('line', { stroke: C.a, 'stroke-width': 4, 'stroke-linecap': 'round' }, g1);
    S.d1 = el('circle', { r: 10, fill: C.a }, g1);
    S.p1 = TZ.panel(g1, PX, 130, '最悪値を最大にする', C.ink, [['青：2つの候補の', 16, C.b, 600], ['小さいほうの値', 16, C.b, 600], null, ['点を右に動かすと、角で', 16], ['傾きが急に変わる', 16]]);
    T(g1, PX, 350, 'いまの傾き', { 'font-size': 17, 'font-weight': 600, fill: C.a });
    S.n1 = el('text', { x: PX, y: 390, 'font-size': 32, 'font-weight': 700, fill: C.a }, g1);
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    S.k2 = [
      ['制約を超えることを許す', '件数を増やした集合で保証を得る', 'Krause ら（2008）、Chen ら（2017）など'],
      ['平滑化してから解く', '手間のかかる平滑化の手順が要る', 'Wilder（2018）'],
      ['標本の分散が大きいと仮定する', '仮定が成り立てば目的関数が滑らかになる', 'Staib ら（2019）']
    ].map(function (r, i) {
      var g = el('g', {}, g2), y = 70 + i * 132;
      el('rect', { x: 90, y: y, width: 540, height: 112, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.5 }, g);
      T(g, 116, y + 36, r[0], { 'font-size': 21, 'font-weight': 700, fill: C.a });
      T(g, 116, y + 66, r[1], { 'font-size': 17, fill: C.ink });
      T(g, 116, y + 94, r[2], { 'font-size': 15, fill: C.muted });
      return g;
    });
    S.p2 = TZ.panel(g2, PX, 150, '残っていた課題', C.ink, [['・制約を守る', 18], ['・平滑化に頼らない', 18], ['・分散の条件を置かない', 18], null, ['この3つを満たす方法で、', 16, C.b, 600], ['最悪値を最大にしたい', 16, C.b, 600]]);
    TZ.note(g2, '論文の先行研究の説明による');

    // ===== scene 3 =====
    var g3 = S.g[2], X3 = function (x) { return 110 + x * 390; }, Y3 = function (y) { return 460 - y * 390; }, N = 20, w = 390 / N;
    el('path', { d: 'M' + X3(0) + ' ' + Y3(1) + ' L' + X3(1) + ' ' + Y3(0) + ' L' + X3(0) + ' ' + Y3(0) + ' Z' }, el('clipPath', { id: 'tri3' }, g3));
    var heat = el('g', { 'clip-path': 'url(#tri3)' }, g3);
    for (var a = 0; a < N; a++) for (var b = 0; a + b < N; b++) {
      var q = F([(a + 0.5) / N, (b + 0.5) / N]) / OPT;
      el('rect', { x: X3(a / N), y: Y3((b + 1) / N), width: w - 0.6, height: w - 0.6, fill: H.mix('#F6F8FD', '#8FB0F5', H.clamp(q)) }, heat);
    }
    el('path', { d: 'M' + X3(0) + ' ' + Y3(1) + ' L' + X3(1) + ' ' + Y3(0) + ' L' + X3(0) + ' ' + Y3(0) + ' Z', fill: 'none', stroke: C.ink, 'stroke-width': 2, 'stroke-linejoin': 'round' }, g3);
    T(g3, X3(0.62), Y3(0.62), '制約：x₁ + x₂ ≤ 1', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    T(g3, X3(1), Y3(0) + 28, 'アイテム1を入れる度合い x₁', { 'font-size': 15, 'text-anchor': 'end', fill: C.muted });
    T(g3, X3(0) - 40, Y3(1) - 14, 'アイテム2を入れる度合い x₂', { 'font-size': 15, fill: C.muted });
    S.a3 = RUN.map(function (r) {
      var g = el('g', {}, g3);
      return {
        g: g,
        l: el('line', { x1: X3(r.v[0]), y1: Y3(r.v[1]), x2: X3(r.x[0]), y2: Y3(r.x[1]), stroke: C.a, 'stroke-width': 2.4, 'stroke-dasharray': '5 4' }, g),
        m: el('line', { x1: X3(r.v[0]), y1: Y3(r.v[1]), x2: X3(r.w[0]), y2: Y3(r.w[1]), stroke: C.b, 'stroke-width': 3 }, g3)
      };
    });
    S.x3 = el('circle', { r: 8, fill: '#fff', stroke: C.a, 'stroke-width': 3 }, g3);
    S.v3 = el('circle', { r: 9, fill: C.b, stroke: '#fff', 'stroke-width': 2 }, g3);
    S.p3 = TZ.panel(g3, PX, 96, 'mirror-prox 法', C.b, [['1. 青の点から仮に進み、', 16], ['　 白い点で勾配を測る', 16], ['2. 青の点に戻り、測った', 16], ['　 向きに進み直す', 16], null, ['色が濃いほど最悪値が高い', 15, C.muted]]);
    T(g3, PX, 306, '白い点での最悪値', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    el('rect', { x: PX, y: 322, width: 220, height: 28, rx: 4, fill: C.panel }, g3);
    S.b3 = el('rect', { x: PX, y: 322, width: 0, height: 28, rx: 4, fill: C.b }, g3);
    [[0.5, '半分'], [1, '最適値']].forEach(function (k) {
      el('line', { x1: PX + 220 * k[0], x2: PX + 220 * k[0], y1: 316, y2: 358, stroke: C.ink, 'stroke-width': 1.8 }, g3);
      T(g3, PX + 220 * k[0], 378, k[1], { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
    });
    TZ.note(g3, '2アイテムの数値例による模式図');

    // ===== scene 4 =====
    var g4 = S.g[3], X4 = function (v) { return 90 + v * 760; };
    T(g4, 90, 72, '制約を守る1つの連続解の値（最適値に対する比。ここから ε を引く）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.b4 = [['mirror-prox 法', '微分できない関数でもよい', 0.5, '1/2', C.b], ['連続貪欲法', '微分でき、勾配の変化がヘルダー連続の場合', 1 - Math.exp(-1), '1−1/e ≈ 0.63', C.muted]].map(function (r, i) {
      var y = 160 + i * 150;
      T(g4, 90, y - 38, r[0], { 'font-size': 20, 'font-weight': 700, fill: r[4] });
      T(g4, 90, y - 13, r[1], { 'font-size': 16, fill: C.ink });
      var b = el('rect', { x: 90, y: y, width: 0, height: 54, rx: 4, fill: r[4] }, g4);
      var l = T(g4, X4(r[2]) - 14, y + 36, r[3], { 'font-size': 24, 'font-weight': 700, 'text-anchor': 'end', fill: '#fff' });
      return { b: b, l: l, w: X4(r[2]) - 90 };
    });
    T(g4, 90, 432, '最悪値を取った関数は一般に微分できず、1/2 のほうが当てはまる', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    S.p4 = TZ.panel(g4, PX, 150, '反復の回数', C.ink, [['最悪値の最大化では', 16], ['O(1/ε²) 回', 22, C.b, 700], null, ['各回で、いまの点で', 16], ['最悪の候補を1つ', 16], ['正確に求める', 16]]);
    TZ.note(g4, '論文の定理の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['制約を守る1つの連続解', '最適値の 1/2 − ε'], ['使える目的関数', '微分できない最悪値']],
      venue: 'ARXIV 2022', title: ['Non-Smooth, Hölder-Smooth,', 'and Robust Submodular Maximization'], tsize: 32,
      sub: '滑らかでない場合とヘルダー平滑な場合の劣モジュラ最大化', authors: ['Duksang Lee, Nam Ho-Nguyen, Dabeen Lee'], url: 'arxiv.org/abs/2210.06061'
    });
    return S;

  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1: a point slides through the kink
    var X = function (x) { return 90 + x * 510; }, Y = function (v) { return 440 - v * 350; };
    var x = 0.06 + 0.6 * seg(t, 1.8, 7), onB = fB(x) < fA(x), v = onB ? fB(x) : fA(x), d = onB ? dB(x) : dA(x);
    var px = 510, py = 350, n = 62 / Math.hypot(px, py * d);
    S.t1.setAttribute('x1', X(x) - px * n); S.t1.setAttribute('x2', X(x) + px * n);
    S.t1.setAttribute('y1', Y(v) + py * d * n); S.t1.setAttribute('y2', Y(v) - py * d * n);
    S.d1.setAttribute('cx', X(x)); S.d1.setAttribute('cy', Y(v));
    S.n1.textContent = d.toFixed(2);
    S.m1.setAttribute('opacity', seg(t, 0.6, 1.4)); S.p1.setAttribute('opacity', seg(t, 1, 1.8));
    // scene 2
    S.k2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.8 + i * 1.3, 9.6 + i * 1.3)); });
    S.p2.setAttribute('opacity', seg(t, 12.6, 13.4));
    // scene 3: per iteration, look ahead then move
    var D = 0.62, u = Math.max(0, (t - 16.9) / D), k = Math.min(RUN.length - 1, Math.floor(u)), q = u >= RUN.length ? 1 : u - k, r = RUN[k];
    var a = H.ease(H.clamp(q / 0.4)), b = H.ease(H.clamp((q - 0.5) / 0.4)), X3 = function (x) { return 110 + x * 390; }, Y3 = function (y) { return 460 - y * 390; };
    S.a3.forEach(function (o, i) { o.g.setAttribute('opacity', i === k ? a : 0); o.m.setAttribute('opacity', i < k ? 0.75 : i === k ? b * 0.75 : 0); });
    var lx = r.v[0] + (r.x[0] - r.v[0]) * a, ly = r.v[1] + (r.x[1] - r.v[1]) * a, wx = r.v[0] + (r.w[0] - r.v[0]) * b, wy = r.v[1] + (r.w[1] - r.v[1]) * b;
    S.x3.setAttribute('cx', X3(lx)); S.x3.setAttribute('cy', Y3(ly)); S.x3.setAttribute('opacity', u > 0 ? 1 : 0);
    S.v3.setAttribute('cx', X3(wx)); S.v3.setAttribute('cy', Y3(wy));
    var f0 = k ? RUN[k - 1].f : 0;
    S.b3.setAttribute('width', 220 * (f0 + (r.f - f0) * a) / OPT);
    S.p3.setAttribute('opacity', seg(t, 16.6, 17.4));
    // scene 4
    S.b4.forEach(function (o, i) {
      o.b.setAttribute('width', o.w * seg(t, 26 + i * 1.1, 26.9 + i * 1.1)); o.l.setAttribute('opacity', seg(t, 26.7 + i * 1.1, 27.2 + i * 1.1));
    });
    S.p4.setAttribute('opacity', seg(t, 28.2, 29));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
