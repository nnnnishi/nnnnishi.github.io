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
// teaser-scenes.js — V. Srivastava, F. Bullo, Knapsack problems with sigmoid utilities: Approximation algorithms
// via hybrid optimization (EJOR 2014). Unofficial explainer written from the abstract only.
// All scenes are schematics (labelled 模式図); no numbers from the paper are shown.
// Colours: orange = sigmoid utilities and the combinatorial difficulty; blue = hybrid (discrete + continuous) algorithms.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '配った量に対する効用が<span class="A">シグモイド（S 字）</span>だと、少しだけ配っても効用はほとんどない。', en: '' },
    { ja: 'そのため「どの対象に配るか」という<span class="A">組合せの選択</span>が問題に入り込む。', en: '' },
    { ja: '<span class="B">配る対象の選択（離散）と配る量の最適化（連続）</span>を組み合わせて近似アルゴリズムを作る。', en: '' },
    { ja: 'ナップサック、一般化割当、ビンパッキングのシグモイド版を扱う。', en: '' },
    { ja: 'S 字の配分の難しさを認めたうえで、保証つきの近似を目指した研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 690;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    var f = TZ.sig(11, 0.45);

    // ===== scene 1: a sigmoid utility, small allocation gives little =====
    var g1 = S.g[0], b1 = { x: 110, y: 120, w: 440, h: 270 };
    TZ.axes(g1, b1, '配る量（時間・予算）', '効用');
    S.c1 = TZ.curve(g1, b1, f, { stroke: C.a, 'stroke-width': 3 });
    S.m1 = el('g', {}, g1);
    var u = 0.2;
    el('circle', { cx: TZ.X(b1, u), cy: TZ.Y(b1, f(u)), r: 7, fill: C.a }, S.m1);
    T(S.m1, TZ.X(b1, 0.03), TZ.Y(b1, 0.32), '少しだけ → ほぼ 0', { 'font-size': 16, fill: C.a, 'font-weight': 650 });
    var u2 = 0.7;
    el('circle', { cx: TZ.X(b1, u2), cy: TZ.Y(b1, f(u2)), r: 7, fill: C.ink }, S.m1);
    T(S.m1, TZ.X(b1, u2) + 14, TZ.Y(b1, f(u2)) + 24, '閾値を超える', { 'font-size': 16, fill: C.ink });
    S.p1 = TZ.panel(g1, PX, 140, 'シグモイドの効用', C.a, [['はじめ凸、途中から凹', 15], null, ['例：人の注意の配分', 15, C.muted], ['（論文のキーワード）', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: spread vs focus =====
    var g2 = S.g[1];
    function mini(g, x, y, us, col, label) {
      T(g, x, y - 18, label, { 'font-size': 16, 'font-weight': 650, fill: col });
      us.forEach(function (v, i) {
        var bx = { x: x + i * 100, y: y, w: 80, h: 80 };
        TZ.axes(g, bx, '', '');
        TZ.curve(g, bx, f, { stroke: C.gray, 'stroke-width': 2 });
        if (v > 0) {
          el('line', { x1: TZ.X(bx, v), x2: TZ.X(bx, v), y1: TZ.Y(bx, 0), y2: TZ.Y(bx, f(v)), stroke: col, 'stroke-width': 3 }, g);
          el('circle', { cx: TZ.X(bx, v), cy: TZ.Y(bx, f(v)), r: 5, fill: col }, g);
        }
      });
    }
    S.a2 = el('g', {}, g2); mini(S.a2, 110, 140, [0.25, 0.25, 0.25, 0.25], C.a, '4 つに均等に配る');
    S.b2 = el('g', {}, g2); mini(S.b2, 110, 320, [0.5, 0.5, 0, 0], C.ink, '2 つに絞って配る');
    S.t2 = T(g2, 110, 470, '配る / 配らないの選択が効く → 組合せの要素', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    S.p2 = TZ.panel(g2, PX, 140, '難しさ', C.a, [['大域的な最適化が', 15], ['計算の面で難しい', 15], ['（要旨）', 15], null, ['図は解説者による', 15, C.muted], ['説明', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: hybrid optimization =====
    var g3 = S.g[2];
    S.d3 = el('g', {}, g3);
    el('rect', { x: 90, y: 150, width: 220, height: 120, rx: 14, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.d3);
    T(S.d3, 200, 200, '離散の最適化', { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.d3, 200, 232, 'どの対象に配るか', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    S.c3 = el('g', {}, g3);
    el('rect', { x: 380, y: 150, width: 220, height: 120, rx: 14, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.c3);
    T(S.c3, 490, 200, '連続の最適化', { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.c3, 490, 232, 'いくら配るか', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    S.x3 = el('g', {}, g3);
    el('path', { d: 'M318 200 L372 200', stroke: C.b, 'stroke-width': 3 }, S.x3);
    el('path', { d: 'M372 220 L318 220', stroke: C.b, 'stroke-width': 3 }, S.x3);
    el('path', { d: 'M362 193 L374 200 L362 207 Z', fill: C.b }, S.x3);
    el('path', { d: 'M328 213 L316 220 L328 227 Z', fill: C.b }, S.x3);
    el('path', { d: 'M345 280 L345 330', stroke: C.b, 'stroke-width': 3 }, S.x3);
    el('path', { d: 'M338 322 L345 336 L352 322 Z', fill: C.b }, S.x3);
    el('rect', { x: 200, y: 350, width: 290, height: 64, rx: 14, fill: C.b }, S.x3);
    T(S.x3, 345, 390, '近似アルゴリズム', { 'font-size': 19, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' });
    S.p3 = TZ.panel(g3, PX, 140, 'ハイブリッド最適化', C.b, [['離散と連続の手法を', 15], ['組み合わせる', 15], null, ['手順の細部は', 15, C.muted], ['要旨からはわからない', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: three problems =====
    var g4 = S.g[3];
    var probs = [['ナップサック問題', '容量のもとで効用の和を最大化'], ['一般化割当問題', '複数のナップサックに割り当てる'], ['ビンパッキング問題', '対象を箱に詰める']];
    S.r4 = probs.map(function (p, i) {
      var g = el('g', {}, g4), y = 140 + i * 100;
      el('rect', { x: 90, y: y, width: 520, height: 76, rx: 12, fill: '#fff', stroke: C.b, 'stroke-width': 1.8 }, g);
      T(g, 114, y + 32, p[0] + '（シグモイド版）', { 'font-size': 18, 'font-weight': 650, fill: C.b });
      T(g, 114, y + 58, p[1], { 'font-size': 15, fill: C.ink });
      return g;
    });
    S.p4 = TZ.panel(g4, PX, 140, 'NP 困難な問題', C.b, [['3 つすべてに', 15], ['近似アルゴリズム', 15], null, ['キーワードには複数選択', 15, C.muted], ['のナップサック問題も', 15, C.muted]]);
    TZ.note(g4, '模式図（説明は一般的な定義）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['難しさの源', '組合せの要素'], ['解き方', '離散 + 連続の近似']],
      venue: 'EUROPEAN JOURNAL OF OPERATIONAL RESEARCH 2014', title: ['Knapsack Problems with Sigmoid Utilities:', 'Approximation Algorithms via Hybrid Optimization'], tsize: 26,
      sub: 'シグモイドの効用をもつナップサック問題', authors: ['Vaibhav Srivastava, Francesco Bullo'], url: 'doi.org/10.1016/j.ejor.2013.12.035'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    TZ.drawPath(S.c1, seg(t, 0.6, 2.4));
    S.m1.setAttribute('opacity', seg(t, 2.8, 3.6));
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    S.a2.setAttribute('opacity', seg(t, 8.6, 9.4));
    S.b2.setAttribute('opacity', seg(t, 10.0, 10.8));
    S.t2.setAttribute('opacity', seg(t, 11.6, 12.2));
    S.p2.setAttribute('opacity', seg(t, 12.4, 13.2));
    S.d3.setAttribute('opacity', seg(t, 16.6, 17.4));
    S.c3.setAttribute('opacity', seg(t, 17.4, 18.2));
    S.x3.setAttribute('opacity', seg(t, 18.6, 19.4));
    S.p3.setAttribute('opacity', seg(t, 19.8, 20.6));
    S.r4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.6 + i * 0.8, 25.2 + i * 0.8)); });
    S.p4.setAttribute('opacity', seg(t, 27.4, 28.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
