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
// teaser-scenes.js — M. W. Sasieni, Optimal Advertising Expenditure (Management Science 1971). Unofficial explainer.
// Written from the account of the result in Feinberg (1992); all scenes are schematics (labelled 模式図).
// Colours: orange = constant spending (concave response); blue = switching between 0 and the tangency level u_h.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '売上は広告費に反応して時間とともに変わる。広告費を時間の中でどう配るのがよいか。', en: '' },
    { ja: '反応が広告費について凹なら、<span class="A">一定の額を出し続ける</span>のが最適になる。', en: '' },
    { ja: '反応が S 字なら、<span class="B">出稿 0 と接点の水準を切り替える</span>のが最適になる。', en: '' },
    { ja: '切り替えると、時間で平均した効果は 0 と接点を結ぶ線分の上に乗る。', en: '' },
    { ja: 'S 字の反応のもとで予算を時間の方向にまとめて使う、という考えの起点。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 690;
  var BX = { x: 90, y: 150, w: 500, h: 150 };

  function timeAxes(g, label) {
    el('line', { x1: BX.x, y1: BX.y + BX.h, x2: BX.x + BX.w + 10, y2: BX.y + BX.h, stroke: C.ink, 'stroke-width': 1.5 }, g);
    el('line', { x1: BX.x, y1: BX.y + BX.h, x2: BX.x, y2: BX.y - 10, stroke: C.ink, 'stroke-width': 1.5 }, g);
    T(g, BX.x + BX.w, BX.y + BX.h + 26, '時間 t', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g, BX.x - 8, BX.y - 20, label, { 'font-size': 14, fill: C.muted });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: dynamic model =====
    var g1 = S.g[0];
    var bx = { x: 90, y: 130, w: 500, h: 220 };
    TZ.axes(g1, bx, '時間 t', '売上 x(t)');
    var d = '', x = 0.15;
    for (var i = 0; i <= 200; i++) { var tt = i / 200; if (i) x += (0.9 * (1 - x) * 0.55 - 0.35 * x) * 0.03; d += (i ? 'L' : 'M') + TZ.X(bx, tt).toFixed(1) + ' ' + TZ.Y(bx, x).toFixed(1); }
    S.c1 = el('path', { d: d, stroke: C.ink, 'stroke-width': 3, fill: 'none' }, g1);
    S.e1 = el('g', {}, g1);
    T(S.e1, 110, 420, 'x′ = g(x, u)', { 'font-size': 22, 'font-weight': 650, fill: C.ink });
    T(S.e1, 110, 456, '利益の割引和 ∫ e^(−rt) (x − u) dt を最大にする', { 'font-size': 16, fill: C.ink });
    S.p1 = TZ.panel(g1, PX, 140, '動的なモデル', C.ink, [['Vidale–Wolfe や', 15], ['Nerlove–Arrow の形', 15], null, ['式は Feinberg（1992）', 15, C.muted], ['の尺度による整理', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: concave -> constant =====
    var g2 = S.g[1];
    timeAxes(g2, '広告費 u(t)');
    S.u2 = el('path', { d: 'M' + BX.x + ' ' + TZ.Y(BX, 0.45) + 'L' + (BX.x + BX.w) + ' ' + TZ.Y(BX, 0.45), stroke: C.a, 'stroke-width': 4, fill: 'none' }, g2);
    var cb = { x: 120, y: 380, w: 120, h: 90 };
    S.i2 = el('g', {}, g2);
    TZ.axes(S.i2, cb, 'u', '');
    TZ.curve(S.i2, cb, function (u) { return 1 - Math.pow(1 - u, 2.2); }, { stroke: C.a, 'stroke-width': 2.2 });
    T(S.i2, cb.x + cb.w + 30, cb.y + 54, '反応 g が u について凹', { 'font-size': 16, fill: C.ink });
    S.p2 = TZ.panel(g2, PX, 140, '一定の出稿', C.a, [['凹なら、均等に', 15], ['出し続けるのが最適', 15]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: S-shaped -> switch between 0 and u_h =====
    var g3 = S.g[2];
    var f = TZ.sig(10, 0.45), w = TZ.tangent(f);
    var cb3 = { x: 110, y: 120, w: 300, h: 230 };
    TZ.axes(g3, cb3, '広告費 u', '反応');
    TZ.curve(g3, cb3, f, { stroke: C.ink, 'stroke-width': 2.5 });
    S.t3 = TZ.curve(g3, cb3, function (u) { return f(0) + (f(w) - f(0)) * u / w; }, { stroke: C.b, 'stroke-width': 3 }, 0, w);
    S.m3 = el('g', {}, g3);
    el('circle', { cx: TZ.X(cb3, 0), cy: TZ.Y(cb3, f(0)), r: 7, fill: C.b }, S.m3);
    el('circle', { cx: TZ.X(cb3, w), cy: TZ.Y(cb3, f(w)), r: 7, fill: C.b }, S.m3);
    T(S.m3, TZ.X(cb3, w) + 12, TZ.Y(cb3, f(w)) + 24, '接点 u_h', { 'font-size': 16, fill: C.b, 'font-weight': 650 });
    T(S.m3, TZ.X(cb3, 0) - 6, TZ.Y(cb3, 0) + 26, '0', { 'font-size': 16, fill: C.b, 'font-weight': 650 });
    // switching strip
    S.s3 = el('g', {}, g3);
    T(S.s3, 450, 150, '広告費 u(t)', { 'font-size': 14, fill: C.muted });
    var dd = '';
    for (var k = 0; k < 40; k++) { var a = 450 + k * 5, hi = 170, lo = 260; dd += (k ? 'L' : 'M') + a + ' ' + hi + 'L' + (a + 3) + ' ' + hi + 'L' + (a + 3) + ' ' + lo + 'L' + (a + 5) + ' ' + lo; }
    el('path', { d: dd, stroke: C.b, 'stroke-width': 1.2, fill: 'none' }, S.s3);
    T(S.s3, 450, 290, '0 と u_h をすばやく切り替える', { 'font-size': 15, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 330, '', C.b, [['S 字なら切り替え', 16, C.b, 650], ['（chattering）', 15], ['周期の速さに限りがない', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: averaging lands on the chord (concave envelope) =====
    var g4 = S.g[3];
    var cb4 = { x: 110, y: 120, w: 420, h: 280 };
    TZ.axes(g4, cb4, '時間で平均した広告費', '平均の反応');
    TZ.curve(g4, cb4, f, { stroke: C.a, 'stroke-width': 2.5 });
    TZ.curve(g4, cb4, function (u) { return f(0) + (f(w) - f(0)) * u / w; }, { stroke: C.b, 'stroke-width': 3 }, 0, w);
    var ub = w * 0.5;
    S.d4 = el('g', {}, g4);
    el('circle', { cx: TZ.X(cb4, ub), cy: TZ.Y(cb4, f(ub)), r: 7, fill: C.a }, S.d4);
    el('circle', { cx: TZ.X(cb4, ub), cy: TZ.Y(cb4, f(0) + (f(w) - f(0)) * 0.5), r: 7, fill: C.b }, S.d4);
    el('line', { x1: TZ.X(cb4, ub), x2: TZ.X(cb4, ub), y1: TZ.Y(cb4, f(ub)) - 8, y2: TZ.Y(cb4, f(0) + (f(w) - f(0)) * 0.5) + 8, stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }, S.d4);
    T(S.d4, cb4.x + 16, cb4.y + 20, '青の点：切り替え（時間の半分を u_h）', { 'font-size': 15, fill: C.b });
    T(S.d4, TZ.X(cb4, ub) + 14, TZ.Y(cb4, f(ub)) + 22, '同じ平均額を均等に', { 'font-size': 15, fill: C.a });
    S.p4 = TZ.panel(g4, PX, 140, '凹包絡の値', C.b, [['平均の効果は線分の上', 15], ['= 反応の凹包絡', 15], null, ['この見方は解説者', 15, C.muted], ['による説明', 15, C.muted]]);
    TZ.note(g4, '模式図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['反応が凹なら', '一定の出稿'], ['反応が S 字なら', '0 と u_h の切り替え']],
      venue: 'MANAGEMENT SCIENCE 1971', title: ['Optimal Advertising Expenditure'], tsize: 34,
      sub: '最適な広告支出', authors: ['M. W. Sasieni'], url: 'doi.org/10.1287/mnsc.18.4.P64'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    TZ.drawPath(S.c1, seg(t, 0.6, 3.0));
    S.e1.setAttribute('opacity', seg(t, 3.2, 4.0));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    TZ.drawPath(S.u2, seg(t, 8.6, 10.4));
    S.i2.setAttribute('opacity', seg(t, 10.4, 11.2));
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));
    TZ.drawPath(S.t3, seg(t, 16.8, 18.2));
    S.m3.setAttribute('opacity', seg(t, 18.2, 18.8));
    S.s3.setAttribute('opacity', seg(t, 19.4, 20.2));
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.4));
    S.d4.setAttribute('opacity', seg(t, 25.4, 26.2));
    S.p4.setAttribute('opacity', seg(t, 27.4, 28.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
