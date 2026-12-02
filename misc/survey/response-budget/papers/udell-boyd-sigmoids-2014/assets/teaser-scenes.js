// ---- shared helpers for the response-budget explainer teasers (Japanese-only pages) ----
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
// ---- extra helpers for S-shaped response curves (response-budget explainers) ----
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el;
  // logistic-type S curve on [0,1] -> [0,1] (schematic shape only)
  function sig(k, z) { var lo = 1 / (1 + Math.exp(k * z)), hi = 1 / (1 + Math.exp(-k * (1 - z))); return function (x) { return (1 / (1 + Math.exp(-k * (x - z))) - lo) / (hi - lo); }; }
  // tangent point w of the concave envelope from (0, f(0)) for an S curve f on [0,1]
  function tangent(f) {
    var best = 1, bs = -1;
    for (var i = 1; i <= 400; i++) { var x = i / 400, s = (f(x) - f(0)) / x; if (s > bs) { bs = s; best = x; } }
    return best;
  }
  function env(f) { var w = tangent(f); return function (x) { return x < w ? f(0) + (f(w) - f(0)) * x / w : f(x); }; }
  // box: {x, y, w, h}; returns path d of f sampled on [a,b] (default [0,1])
  function pathOf(box, f, a, b) {
    a = a == null ? 0 : a; b = b == null ? 1 : b;
    var d = '';
    for (var i = 0; i <= 80; i++) {
      var u = a + (b - a) * i / 80, X = box.x + u * box.w, Y = box.y + box.h - f(u) * box.h;
      d += (i ? 'L' : 'M') + X.toFixed(1) + ' ' + Y.toFixed(1);
    }
    return d;
  }
  function axes(g, box, xl, yl) {
    el('line', { x1: box.x, y1: box.y + box.h, x2: box.x + box.w + 8, y2: box.y + box.h, stroke: C.ink, 'stroke-width': 1.5 }, g);
    el('line', { x1: box.x, y1: box.y + box.h, x2: box.x, y2: box.y - 8, stroke: C.ink, 'stroke-width': 1.5 }, g);
    if (xl) TZ.T(g, box.x + box.w, box.y + box.h + 24, xl, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    if (yl) TZ.T(g, box.x - 8, box.y - 14, yl, { 'font-size': 14, fill: C.muted });
  }
  function curve(g, box, f, attrs, a, b) {
    var p = { d: pathOf(box, f, a, b), fill: 'none', stroke: C.ink, 'stroke-width': 2.5 };
    for (var k in attrs) p[k] = attrs[k];
    return el('path', p, g);
  }
  // reveal a path progressively: k in [0,1]
  function draw(path, k) {
    var L = path.__len || (path.__len = path.getTotalLength ? path.getTotalLength() : 1000);
    path.setAttribute('stroke-dasharray', L + ' ' + L);
    path.setAttribute('stroke-dashoffset', L * (1 - k));
  }
  function X(box, u) { return box.x + u * box.w; }
  function Y(box, v) { return box.y + box.h - v * box.h; }
  TZ.sig = sig; TZ.tangent = tangent; TZ.env = env; TZ.pathOf = pathOf; TZ.axes = axes; TZ.curve = curve; TZ.drawPath = draw; TZ.X = X; TZ.Y = Y;
})();
// =====================================================================
// teaser-scenes.js — M. Udell, S. Boyd, Maximizing a Sum of Sigmoids (working paper, 2014). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses the paper's Table 1 (bidding example,
// tolerance 0.01n, averages over 5 instances): convex subproblems 7.6, 9.0, 6.4, 2.0, 2.0, 2.0, 2.0, 2.0
// for n = 10, 20, 50, 100, 200, 300, 400, 500.
// Colours: orange = original S-shaped functions; blue = concave envelopes / bounds.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">S 字の関数の和</span>を、予算のような凸な制約のもとで最大にしたい。', en: '' },
    { ja: '各項を 0 か 1 でだけ 0 になる凸関数にすれば整数計画を埋め込めるので、問題は NP 困難である。', en: '' },
    { ja: '各関数を<span class="B">凹包絡</span>に置き換えて上界を求め、誤差の大きい変数で領域を分けて詰める。', en: '' },
    { ja: '入札の例では、変数が 100 以上でも 2 個の凸問題で許容誤差に達した。', en: '' },
    { ja: '制約の少ない S 字の配分を、凸最適化の道具で大域的に解く枠組み。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 25, 33, 40];
  var PX = 690;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: three S curves and a budget =====
    var g1 = S.g[0];
    var fs = [TZ.sig(10, 0.45), TZ.sig(12, 0.3), TZ.sig(9, 0.6)];
    var names = ['f₁', 'f₂', 'f₃'];
    S.c1 = fs.map(function (f, i) {
      var box = { x: 80 + i * 190, y: 150, w: 150, h: 150 }, g = el('g', {}, g1);
      TZ.axes(g, box, '', '');
      var p = TZ.curve(g, box, f, { stroke: C.a });
      T(g, box.x + 6, box.y + 4, names[i] + '(x' + ['₁', '₂', '₃'][i] + ')', { 'font-size': 16, fill: C.a });
      return { g: g, p: p };
    });
    S.b1 = el('g', {}, g1);
    T(S.b1, 80, 370, 'maximize  f₁(x₁) + f₂(x₂) + f₃(x₃)', { 'font-size': 18, 'font-weight': 600, fill: C.ink });
    T(S.b1, 80, 404, 'subject to  x₁ + x₂ + x₃ ≤ B（予算などの凸な制約）', { 'font-size': 17, fill: C.ink });
    S.p1 = TZ.panel(g1, PX, 150, 'シグモイド計画', C.a, [['はじめ凸、途中から凹', 15], ['の関数の和を最大化', 15], null, ['例：広告の反応、', 15, C.muted], ['入札で勝つ確率', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: NP-hardness via x(x-1) =====
    var g2 = S.g[1];
    var box2 = { x: 120, y: 140, w: 300, h: 200 };
    TZ.axes(g2, box2, '', '');
    // g(x) = x(x-1) on [0,1]: 0 at ends, -1/4 at middle; map v in [-0.25, 0] to [0,1]
    var gx = function (u) { return 1 + 4 * u * (u - 1); };
    S.c2 = TZ.curve(g2, box2, gx, { stroke: C.a });
    T(g2, box2.x - 14, box2.y + 6, '0', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g2, box2.x + 4, box2.y + box2.h + 24, '0', { 'font-size': 15, fill: C.muted });
    T(g2, box2.x + box2.w, box2.y + box2.h + 24, '1', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.d2 = el('g', {}, g2);
    [0, 1].forEach(function (u) { el('circle', { cx: TZ.X(box2, u), cy: TZ.Y(box2, 1), r: 7, fill: C.b }, S.d2); });
    T(S.d2, box2.x + box2.w / 2, box2.y + box2.h - 20, 'x(x − 1) < 0', { 'font-size': 17, fill: C.a, 'text-anchor': 'middle' });
    S.t2 = el('g', {}, g2);
    T(S.t2, 120, 420, '目的 Σ xᵢ(xᵢ − 1)、制約 Ax = b、0 ≤ xᵢ ≤ 1', { 'font-size': 17, fill: C.ink });
    T(S.t2, 120, 452, '最適値が 0 ⇔ 0/1 の整数解がある', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    S.p2 = TZ.panel(g2, PX, 150, 'NP 困難', C.a, [['整数線形計画からの帰着', 15], null, ['ただし緩和の精度は', 15, C.muted], ['変数の数ではなく', 15, C.muted], ['制約の本数で決まる', 15, C.muted]]);
    TZ.note(g2, '帰着は論文 5 節による');

    // ===== scene 3: concave envelope + branching =====
    var g3 = S.g[2];
    var f3 = TZ.sig(11, 0.5), box3 = { x: 100, y: 120, w: 420, h: 260 };
    TZ.axes(g3, box3, 'x', 'f(x)');
    TZ.curve(g3, box3, f3, { stroke: C.a });
    var w = TZ.tangent(f3);
    S.e3 = TZ.curve(g3, box3, function (u) { return f3(0) + (f3(w) - f3(0)) * u / w; }, { stroke: C.b, 'stroke-width': 3 }, 0, w);
    S.w3 = el('g', {}, g3);
    el('circle', { cx: TZ.X(box3, w), cy: TZ.Y(box3, f3(w)), r: 6, fill: C.b }, S.w3);
    T(S.w3, TZ.X(box3, w) + 12, TZ.Y(box3, f3(w)) + 22, '接点 w', { 'font-size': 15, fill: C.b });
    // a solution x* in the chord region: error bar
    var xs = 0.42;
    S.x3 = el('g', {}, g3);
    el('line', { x1: TZ.X(box3, xs), x2: TZ.X(box3, xs), y1: TZ.Y(box3, f3(xs)), y2: TZ.Y(box3, f3(0) + (f3(w) - f3(0)) * xs / w), stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, S.x3);
    T(S.x3, TZ.X(box3, xs) - 10, TZ.Y(box3, 0.46), '誤差', { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
    T(S.x3, TZ.X(box3, xs), box3.y + box3.h + 24, 'x*', { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
    // after the split at x*: left envelope on [0, xs] is the chord to f(xs); right part [xs, 1]
    S.s3 = el('g', {}, g3);
    el('line', { x1: TZ.X(box3, xs), x2: TZ.X(box3, xs), y1: box3.y - 6, y2: box3.y + box3.h, stroke: C.b, 'stroke-width': 1.5 }, S.s3);
    TZ.curve(S.s3, box3, function (u) { return f3(0) + (f3(xs) - f3(0)) * u / xs; }, { stroke: C.b, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }, 0, xs);
    var wr = (function () { var best = 1, bs = -1; for (var i = 1; i <= 300; i++) { var x = xs + (1 - xs) * i / 300, s = (f3(x) - f3(xs)) / (x - xs); if (s > bs) { bs = s; best = x; } } return best; })();
    TZ.curve(S.s3, box3, function (u) { return f3(xs) + (f3(wr) - f3(xs)) * (u - xs) / (wr - xs); }, { stroke: C.b, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }, xs, wr);
    T(S.s3, TZ.X(box3, xs) + 8, box3.y + 6, '分枝', { 'font-size': 15, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 140, '分枝限定法', C.b, [['凹包絡の凸問題 → 上界', 15], ['その解での f → 下界', 15], null, ['誤差最大の変数を', 15, C.muted], ['x* で二つに分ける', 15, C.muted]]);
    TZ.note(g3, '模式図（手順は論文 6 節による）');

    // ===== scene 4: Table 1 =====
    var g4 = S.g[3];
    T(g4, 70, 70, '許容誤差に達するまでの凸の部分問題の数（入札の例、論文 Table 1）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var d = [['10', 7.6], ['20', 9.0], ['50', 6.4], ['100', 2.0], ['200', 2.0], ['300', 2.0], ['400', 2.0], ['500', 2.0]];
    S.b4 = d.map(function (r, i) {
      var x = 100 + i * 66, h = r[1] * 30, col = C.b;
      var rect = el('rect', { x: x, y: 400 - h, width: 44, height: 0, rx: 4, fill: col }, g4);
      var lab = el('text', { x: x + 22, y: 390 - h, 'font-size': 16, 'font-weight': 650, fill: col, 'text-anchor': 'middle' }, g4);
      lab.textContent = r[1].toFixed(1);
      T(g4, x + 22, 426, r[0], { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      return { r: rect, lab: lab, h: h, t0: 25.6 + i * 0.4 };
    });
    el('line', { x1: 86, x2: 640, y1: 400, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    T(g4, 363, 460, '変数の数 n（各 5 例の平均、許容誤差 0.01n）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.p4 = TZ.panel(g4, PX + 10, 140, '制約は予算 1 本', C.b, [['n = 36 では 17 個で', 15], ['誤差 0.01 以内', 15], null, ['帯域の配分（n = 500）は', 15, C.muted], ['14 回で 3% 以内', 15, C.muted]]);
    TZ.note(g4, '論文 Table 1 と 7 節の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['上界', '凹包絡の凸問題'], ['精度を決めるもの', '制約の本数']],
      venue: 'WORKING PAPER 2014', title: ['Maximizing a Sum of Sigmoids'], tsize: 34,
      sub: 'シグモイド関数の和の最大化', authors: ['Madeleine Udell, Stephen Boyd'], url: 'web.stanford.edu/~boyd/papers/max_sum_sigmoids.html'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.c1.forEach(function (c, i) { c.g.setAttribute('opacity', seg(t, 0.6 + i * 0.7, 1.2 + i * 0.7)); TZ.drawPath(c.p, seg(t, 0.8 + i * 0.7, 2.2 + i * 0.7)); });
    S.b1.setAttribute('opacity', seg(t, 3.4, 4.2));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    TZ.drawPath(S.c2, seg(t, 8.6, 10.2));
    S.d2.setAttribute('opacity', seg(t, 10.2, 10.8));
    S.t2.setAttribute('opacity', seg(t, 11.0, 11.8));
    S.p2.setAttribute('opacity', seg(t, 12.4, 13.2));
    TZ.drawPath(S.e3, seg(t, 16.8, 18.2));
    S.w3.setAttribute('opacity', seg(t, 18.0, 18.6));
    S.x3.setAttribute('opacity', seg(t, 19.2, 19.8));
    S.p3.setAttribute('opacity', seg(t, 18.4, 19.2));
    S.s3.setAttribute('opacity', seg(t, 21.0, 21.8));
    S.b4.forEach(function (b) { var k = H.ease(seg(t, b.t0, b.t0 + 0.6)); b.r.setAttribute('height', b.h * k); b.r.setAttribute('y', 400 - b.h * k); b.lab.setAttribute('opacity', seg(t, b.t0 + 0.4, b.t0 + 0.8)); });
    S.p4.setAttribute('opacity', seg(t, 29.4, 30.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
