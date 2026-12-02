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
// teaser-scenes.js — F. M. Feinberg, Pulsing Policies for Aggregate Advertising Models (Marketing Science 1992).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses the benchmark values stated in
// the paper's Section 4 text: optimal constant spending u = 0.3507, x = 0.5605, profit 0.2098; optimal chattering
// mean u = 0.25, x = 0.5, profit 0.25 (3/4 of the time at the upper level). Filtered results are described
// qualitatively (profit approaches 0.25 as tau grows), as in the paper's text; Table 1 values are not used.
// Colours: orange = classical models (constant / chattering); blue = filtered model and finite pulsing.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '反応が凹の古典的なモデルでは、<span class="A">一定の出稿</span>が最適になる。', en: '' },
    { ja: '反応を S 字にすると、今度は<span class="A">無限に速い切り替え（chattering）</span>が最適になる。', en: '' },
    { ja: '広告の効果を<span class="B">指数平滑</span>してから売上に効かせると、<span class="B">有限の周期のパルシング</span>が最適になりうる。', en: '' },
    { ja: 'シミュレーションでは、τ が大きいほどパルシングの利益が 0.25 に近づいた（一定の出稿は 0.2098）。', en: '' },
    { ja: 'S 字の反応のもとで予算を時間方向にまとめて使う理由を、モデルの構造から説明した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 25, 33, 40];
  var PX = 690;
  var BX = { x: 90, y: 150, w: 500, h: 170 };

  function timeAxes(g, label) {
    el('line', { x1: BX.x, y1: BX.y + BX.h, x2: BX.x + BX.w + 10, y2: BX.y + BX.h, stroke: C.ink, 'stroke-width': 1.5 }, g);
    el('line', { x1: BX.x, y1: BX.y + BX.h, x2: BX.x, y2: BX.y - 10, stroke: C.ink, 'stroke-width': 1.5 }, g);
    T(g, BX.x + BX.w, BX.y + BX.h + 26, '時間 t', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g, BX.x - 8, BX.y - 20, label, { 'font-size': 14, fill: C.muted });
  }
  function square(period, duty, hi) {
    var d = '', n = Math.round(1 / period);
    for (var k = 0; k < n; k++) {
      var a = k * period, b = a + duty * period, c = (k + 1) * period;
      d += (k ? 'L' : 'M') + TZ.X(BX, a).toFixed(1) + ' ' + TZ.Y(BX, hi).toFixed(1) + 'L' + TZ.X(BX, b).toFixed(1) + ' ' + TZ.Y(BX, hi).toFixed(1) +
        'L' + TZ.X(BX, b).toFixed(1) + ' ' + TZ.Y(BX, 0).toFixed(1) + 'L' + TZ.X(BX, c).toFixed(1) + ' ' + TZ.Y(BX, 0).toFixed(1);
    }
    return d;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: concave -> constant =====
    var g1 = S.g[0];
    timeAxes(g1, '広告費 u(t)');
    S.u1 = el('path', { d: 'M' + BX.x + ' ' + TZ.Y(BX, 0.45) + 'L' + (BX.x + BX.w) + ' ' + TZ.Y(BX, 0.45), stroke: C.a, 'stroke-width': 4, fill: 'none' }, g1);
    T(g1, BX.x + 10, TZ.Y(BX, 0.45) - 14, '一定の出稿', { 'font-size': 16, fill: C.a, 'font-weight': 650 });
    var cb = { x: 120, y: 390, w: 120, h: 80 };
    S.i1 = el('g', {}, g1);
    TZ.axes(S.i1, cb, '', '');
    TZ.curve(S.i1, cb, function (u) { return 1 - Math.pow(1 - u, 2.2); }, { stroke: C.a, 'stroke-width': 2 });
    T(S.i1, cb.x + cb.w + 20, cb.y + 50, '反応 g が u について凹', { 'font-size': 16, fill: C.ink });
    S.p1 = TZ.panel(g1, PX, 150, '古典的なモデル', C.a, [['Vidale–Wolfe など', 15], ['1 階の集計モデル', 15], null, ['凹なら一定が最適', 15, C.muted], ['（Sasieni 1971）', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: S-shaped -> chattering =====
    var g2 = S.g[1];
    timeAxes(g2, '広告費 u(t)');
    S.u2 = el('path', { d: square(1 / 60, 0.75, 0.85), stroke: C.a, 'stroke-width': 1.2, fill: 'none' }, g2);
    T(g2, BX.x + BX.w + 14, TZ.Y(BX, 0.85) + 6, 'u_h', { 'font-size': 15, fill: C.a });
    T(g2, BX.x + BX.w + 14, TZ.Y(BX, 0) + 6, '0', { 'font-size': 15, fill: C.a });
    var cb2 = { x: 120, y: 390, w: 120, h: 80 };
    S.i2 = el('g', {}, g2);
    TZ.axes(S.i2, cb2, '', '');
    TZ.curve(S.i2, cb2, TZ.sig(10, 0.45), { stroke: C.a, 'stroke-width': 2 });
    T(S.i2, cb2.x + cb2.w + 20, cb2.y + 50, '反応が S 字 → 0 と u_h を無限に速く切り替える', { 'font-size': 16, fill: C.ink });
    S.p2 = TZ.panel(g2, PX, 150, 'chattering', C.a, [['周期 → 0 の極限', 15], ['実行できない', 15], null, ['どちらも有限の', 15, C.muted], ['周期にはならない', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: filter -> finite pulsing =====
    var g3 = S.g[2];
    timeAxes(g3, '広告費 u と平滑した効果 z');
    S.u3 = el('path', { d: square(1 / 4, 0.6, 0.85), stroke: C.b, 'stroke-width': 3, fill: 'none', 'stroke-opacity': 0.55 }, g3);
    // z' = tau (u - z), simulated on the square wave (schematic)
    var d = '', z = 0.3, tau = 14, dt = 1 / 2000;
    for (var i = 0; i <= 2000; i++) {
      var tt = i * dt, ph = (tt % 0.25) / 0.25, u = ph < 0.6 ? 0.85 : 0;
      if (i) z += tau * (u - z) * dt;
      if (i % 10 === 0) d += (i ? 'L' : 'M') + TZ.X(BX, tt).toFixed(1) + ' ' + TZ.Y(BX, z).toFixed(1);
    }
    S.z3 = el('path', { d: d, stroke: C.b, 'stroke-width': 3.5, fill: 'none' }, g3);
    S.l3 = el('g', {}, g3);
    T(S.l3, 110, 400, 'z′ = τ (u − z)', { 'font-size': 20, 'font-weight': 650, fill: C.b });
    T(S.l3, 110, 436, '売上は平滑した z に反応する', { 'font-size': 16, fill: C.ink });
    T(S.l3, 110, 466, 'chattering も一定の出稿も、z では同じ一定値になる', { 'font-size': 16, fill: C.muted });
    S.p3 = TZ.panel(g3, PX, 150, '有限の周期', C.b, [['τ が十分大きいとき', 15], ['パルシングの方策が', 15], ['最適になりうる', 15], null, ['（主定理）', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: profits =====
    var g4 = S.g[3];
    T(g4, 70, 80, '1 周期あたりの平均利益（論文 4 節の本文の値）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var rows = [['最適な一定の出稿', 0.2098, C.a, '0.2098'], ['chattering（フィルタなし）', 0.25, C.gray, '0.25']];
    var x0 = 330, sc = function (v) { return x0 + v / 0.3 * 300; };
    S.b4 = rows.map(function (r, i) {
      var y = 150 + i * 80;
      T(g4, x0 - 14, y + 30, r[0], { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: x0, y: y, width: 0, height: 44, rx: 4, fill: r[2] }, g4);
      var lab = el('text', { x: sc(r[1]) + 10, y: y + 30, 'font-size': 17, 'font-weight': 650, fill: r[2] === C.gray ? C.ink : r[2] }, g4);
      lab.textContent = r[3];
      return { r: rect, lab: lab, w: sc(r[1]) - x0, t0: 25.6 + i * 0.8 };
    });
    el('line', { x1: x0, x2: x0, y1: 136, y2: 320, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.a4 = el('g', {}, g4);
    var ya = 330;
    T(S.a4, x0 - 14, ya + 30, 'フィルタつきのパルシング', { 'font-size': 16, fill: C.b, 'text-anchor': 'end' });
    el('path', { d: 'M' + (sc(0.2098) + 4) + ' ' + (ya + 22) + 'L' + (sc(0.25) - 8) + ' ' + (ya + 22), stroke: C.b, 'stroke-width': 3, 'marker-end': '' }, S.a4);
    el('path', { d: 'M' + (sc(0.25) - 14) + ' ' + (ya + 14) + 'L' + (sc(0.25) - 2) + ' ' + (ya + 22) + 'L' + (sc(0.25) - 14) + ' ' + (ya + 30) + 'Z', fill: C.b }, S.a4);
    T(S.a4, x0 + 10, ya + 62, 'τ が大きいほど 0.25 に近づく（τ が約 6 未満では一定の出稿が最適）', { 'font-size': 15, fill: C.b });
    S.p4 = TZ.panel(g4, PX + 10, 150, '数値例', C.b, [['Vidale–Wolfe 型 + S 字', 15], ['τ = 6〜100 の 12 通り', 15], null, ['フィルタつきの値は', 15, C.muted], ['本文の記述による', 15, C.muted]]);
    TZ.note(g4, '論文の本文の値から作図。矢印は傾向のみ');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['古典モデルの最適', '一定 か chattering'], ['平滑化を加えると', '有限の周期のパルシング']],
      venue: 'MARKETING SCIENCE 1992', title: ['Pulsing Policies for Aggregate', 'Advertising Models'], tsize: 32,
      sub: '集計した広告モデルにおけるパルシングの方策', authors: ['Fred M. Feinberg'], url: 'doi.org/10.1287/mksc.11.3.221'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    TZ.drawPath(S.u1, seg(t, 0.8, 2.6));
    S.i1.setAttribute('opacity', seg(t, 3.0, 3.8));
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    TZ.drawPath(S.u2, seg(t, 8.6, 11.0));
    S.i2.setAttribute('opacity', seg(t, 10.6, 11.4));
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.8));
    TZ.drawPath(S.u3, seg(t, 16.6, 18.4));
    TZ.drawPath(S.z3, seg(t, 18.4, 20.6));
    S.l3.setAttribute('opacity', seg(t, 19.0, 19.8));
    S.p3.setAttribute('opacity', seg(t, 21.0, 21.8));
    S.b4.forEach(function (b) { b.r.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.8)))); b.lab.setAttribute('opacity', seg(t, b.t0 + 0.6, b.t0 + 1.0)); });
    S.a4.setAttribute('opacity', seg(t, 28.0, 28.8));
    S.p4.setAttribute('opacity', seg(t, 29.4, 30.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
