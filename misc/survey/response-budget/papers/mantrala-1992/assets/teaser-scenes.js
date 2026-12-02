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
// teaser-scenes.js — M. K. Mantrala, P. Sinha, A. A. Zoltners, Impact of Resource Allocation Rules on Marketing
// Investment-Level Decisions and Profitability (JMR 1992). Unofficial explainer written from the title and from how
// later papers cite it (flat maximum principle). All scenes are schematics (labelled 模式図); no data are drawn.
// Colours: orange = non-optimal allocation rules; blue = optimal allocation / flat profit curve.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'マーケティングの予算では<span class="B">総額</span>と<span class="A">その配り方</span>の二つを決める。', en: '' },
    { ja: 'この論文は、配分のルールが総額の決定と利益にどう影響するかを問う。', en: '' },
    { ja: '後続の研究はこの論文を、最適な総額の近くで利益の曲線が平らになる原理の出典として引く。', en: '' },
    { ja: '後続の研究は、総額の変更より配分の見直しで利益が大きく改善する理由を、この原理で説明する。', en: '' },
    { ja: '配分の良し悪しが利益を左右する、という見方の出典として引かれる研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 690;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: total and allocation =====
    var g1 = S.g[0];
    S.t1 = el('g', {}, g1);
    el('rect', { x: 90, y: 150, width: 500, height: 50, rx: 10, fill: C.b }, S.t1);
    T(S.t1, 340, 182, '予算の総額', { 'font-size': 18, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' });
    S.a1 = el('g', {}, g1);
    var parts = [['製品 A', 0.4], ['製品 B', 0.25], ['地域 C', 0.2], ['担当 D', 0.15]], x = 90;
    parts.forEach(function (p, i) {
      var w = p[1] * 500;
      el('rect', { x: x + 2, y: 280, width: w - 4, height: 50, rx: 8, fill: C.a, 'fill-opacity': 0.9 - i * 0.15 }, S.a1);
      T(S.a1, x + w / 2, 312, p[0], { 'font-size': 15, fill: '#fff', 'text-anchor': 'middle', 'font-weight': 600 });
      el('path', { d: 'M' + (90 + 500 * (i + 0.5) / 4) + ' 206 L' + (x + w / 2) + ' 274', stroke: C.hair, 'stroke-width': 2 }, S.a1);
      x += w;
    });
    T(S.a1, 90, 380, '配分のルール：どう配るか', { 'font-size': 16, fill: C.a, 'font-weight': 650 });
    S.p1 = TZ.panel(g1, PX, 140, '二つの決定', C.ink, [['総額の水準', 15, C.b], ['配分のルール', 15, C.a]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: question =====
    var g2 = S.g[1];
    S.q2 = el('g', {}, g2);
    el('rect', { x: 90, y: 170, width: 200, height: 90, rx: 14, fill: '#fff', stroke: C.a, 'stroke-width': 2 }, S.q2);
    T(S.q2, 190, 222, '配分のルール', { 'font-size': 18, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    [['総額の決定', 120], ['利益', 290]].forEach(function (r) {
      el('rect', { x: 400, y: r[1], width: 200, height: 70, rx: 14, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.q2);
      T(S.q2, 500, r[1] + 42, r[0], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
      el('path', { d: 'M296 215 L394 ' + (r[1] + 35), stroke: C.ink, 'stroke-width': 2.5 }, S.q2);
    });
    T(S.q2, 90, 430, 'どう影響するか（論文の題名）', { 'font-size': 16, fill: C.muted });
    S.p2 = TZ.panel(g2, PX, 140, '論文の問い', C.ink, [['比べたルールや', 15], ['反応関数の形は', 15], ['このページでは未確認', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: flat maximum =====
    var g3 = S.g[2];
    var b3 = { x: 110, y: 130, w: 440, h: 260 };
    TZ.axes(g3, b3, '予算の総額', '利益');
    var prof = function (u) { return 0.92 - 2.2 * Math.pow(u - 0.5, 2); };
    S.c3 = TZ.curve(g3, b3, prof, { stroke: C.b, 'stroke-width': 3 });
    S.f3 = el('g', {}, g3);
    el('rect', { x: TZ.X(b3, 0.38), y: b3.y, width: TZ.X(b3, 0.62) - TZ.X(b3, 0.38), height: b3.h, fill: C.bsoft, opacity: 0.7 }, S.f3);
    el('circle', { cx: TZ.X(b3, 0.5), cy: TZ.Y(b3, prof(0.5)), r: 7, fill: C.b }, S.f3);
    T(S.f3, TZ.X(b3, 0.5), b3.y + b3.h + 24, '最適な総額', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
    T(S.f3, TZ.X(b3, 0.5), TZ.Y(b3, prof(0.5)) - 20, '近くでは利益がほぼ同じ', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
    S.p3 = TZ.panel(g3, PX, 140, 'フラット・マキシマム', C.b, [['後続の論文は ±25% まで', 15], ['ずらしても利益は', 15], ['わずかしか変わらないと説明', 15], null, ['曲線の形は説明用', 15, C.muted]]);
    TZ.note(g3, '模式図（原理の説明は後続の論文による）');

    // ===== scene 4: allocation matters more =====
    var g4 = S.g[3];
    S.r4 = el('g', {}, g4);
    [['総額を少し変える', 0.25, C.gray], ['配分を見直す', 0.8, C.b]].forEach(function (r, i) {
      var y = 170 + i * 110;
      T(S.r4, 290, y + 34, r[0], { 'font-size': 17, fill: C.ink, 'text-anchor': 'end' });
      el('rect', { x: 310, y: y, width: r[1] * 300, height: 50, rx: 6, fill: r[2], 'fill-opacity': 0.85 }, S.r4);
    });
    T(S.r4, 310, 160, '利益への効き方（模式）', { 'font-size': 15, fill: C.muted });
    T(S.r4, 90, 430, '棒の長さは説明用で、論文や後続の論文の値ではない', { 'font-size': 15, fill: C.muted });
    S.p4 = TZ.panel(g4, PX, 140, '後続の論文の説明', C.ink, [['利益の改善は配分の', 15], ['見直しから多く生まれ、', 15], ['総額の変更の分が', 15], ['小さい理由をこの原理で', 15], ['説明する', 15]]);
    TZ.note(g4, '模式図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['問い', '配分ルール → 総額・利益'], ['引かれ方', 'フラット・マキシマム']],
      venue: 'JOURNAL OF MARKETING RESEARCH 1992', title: ['Impact of Resource Allocation Rules on Marketing', 'Investment-Level Decisions and Profitability'], tsize: 26,
      sub: '資源の配分ルールがマーケティングの投資額の決定と収益性に与える影響', authors: ['Murali K. Mantrala, Prabhakant Sinha, Andris A. Zoltners'], url: 'Journal of Marketing Research 29, 162–175'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.t1.setAttribute('opacity', seg(t, 0.6, 1.4));
    S.a1.setAttribute('opacity', seg(t, 2.2, 3.0));
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    S.q2.setAttribute('opacity', seg(t, 8.6, 9.6));
    S.p2.setAttribute('opacity', seg(t, 11.0, 11.8));
    TZ.drawPath(S.c3, seg(t, 16.6, 18.4));
    S.f3.setAttribute('opacity', seg(t, 18.6, 19.4));
    S.p3.setAttribute('opacity', seg(t, 20.0, 20.8));
    S.r4.setAttribute('opacity', seg(t, 24.6, 25.4));
    S.p4.setAttribute('opacity', seg(t, 26.4, 27.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
