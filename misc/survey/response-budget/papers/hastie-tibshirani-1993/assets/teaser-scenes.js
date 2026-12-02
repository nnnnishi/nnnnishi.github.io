// ---- shared helpers for the appointment-slot explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — T. Hastie, R. Tibshirani, Varying-Coefficient Models (JRSS-B 55(4), 1993).
// Unofficial explainer written from the abstract. All scenes are schematics (labelled 模式図).
// Colours: orange = one constant coefficient (or window-by-window constants); blue = a smooth coefficient function.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'ふつうの回帰では、係数は<span class="A">データ全体で1つの定数</span>である。', en: '' },
    { ja: '可変係数モデルでは、<span class="B">係数がほかの変数（時間など）の滑らかな関数</span>として変わってよい。', en: '' },
    { ja: '一般化加法モデルと動的一般化線形モデルは、この族で一つの枠組みにまとまる。', en: '' },
    { ja: '期間を区切った回帰は<span class="A">区間ごとの定数</span>、可変係数モデルは<span class="B">滑らかな曲線</span>で係数の動きを表す。', en: '' },
    { ja: '効き目が時間で変わる MMM の推定につながる、統計の枠組み。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690, X0 = 80, X1 = 620, Y0 = 420;

  function f(u) { return 1.7 + 0.8 * Math.sin(u * 4.4 + 0.3) + 0.3 * Math.sin(u * 9); }
  function px(u) { return X0 + u * (X1 - X0); }
  function py(v) { return Y0 - v * 90; }
  function axes(g, lab) {
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.2 }, g);
    el('line', { x1: X0, x2: X0, y1: 130, y2: Y0, stroke: C.ink, 'stroke-width': 1.2 }, g);
    T(g, X1, Y0 + 26, lab || '修飾する変数 R（例：時間）→', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g, X0 + 8, 142, '係数 β', { 'font-size': 14, fill: C.muted });
  }
  function curve(g, fn, attrs) {
    var pts = [];
    for (var k = 0; k <= 100; k++) pts.push(px(k / 100) + ',' + py(fn(k / 100)));
    var a = { points: pts.join(' '), fill: 'none' }; for (var key in attrs) a[key] = attrs[key];
    return el('polyline', a, g);
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: constant coefficient =====
    var g1 = S.g[0];
    axes(g1);
    S.c1 = curve(g1, function () { return 1.7; }, { stroke: C.a, 'stroke-width': 3.5 });
    S.e1 = el('g', {}, g1);
    T(S.e1, X0 + 20, 230, 'y = β₀ + β₁ X₁ + … + βₚ Xₚ', { 'font-size': 18, fill: C.ink });
    S.p1 = TZ.panel(g1, PX, 140, '一定の係数', C.a, [['β は R によらず同じ', 15], null, ['効き目が変わっても', 15, C.muted], ['平均した 1 つの値になる', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: smooth coefficient function =====
    var g2 = S.g[1];
    axes(g2);
    curve(g2, function () { return 1.7; }, { stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '6 6', opacity: 0.5 });
    S.c2 = curve(g2, f, { stroke: C.b, 'stroke-width': 3.5, 'stroke-dasharray': 1300, 'stroke-dashoffset': 1300 });
    S.e2 = el('g', {}, g2);
    T(S.e2, X0, 112, 'η = β₀ + X₁ β₁(R₁) + … + Xₚ βₚ(Rₚ)', { 'font-size': 18, fill: C.b });
    S.p2 = TZ.panel(g2, PX, 140, '可変係数', C.b, [['β(R) を柔軟に推定する', 15], ['一般的なアルゴリズム', 15], null, ['一般化回帰にも使える', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: framework boxes =====
    var g3 = S.g[2];
    S.big3 = el('g', {}, g3);
    el('rect', { x: 70, y: 120, width: 560, height: 330, rx: 16, fill: C.bsoft }, S.big3);
    T(S.big3, 90, 152, '可変係数モデル：係数 = 修飾する変数の滑らかな関数', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    S.sub3 = [['一般化加法モデル', '説明変数を定数 1 にする', 'η = f₁(R₁) + … + fₚ(Rₚ)'], ['動的一般化線形モデル', '修飾する変数を時間にする', 'η = X₁β₁(t) + … + Xₚβₚ(t)']].map(function (d, i) {
      var g = el('g', {}, g3), x = 95 + i * 270;
      el('rect', { x: x, y: 190, width: 245, height: 150, rx: 12, fill: '#fff', stroke: C.b, 'stroke-width': 1.8 }, g);
      T(g, x + 122, 228, d[0], { 'font-size': 16, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
      T(g, x + 122, 262, d[1], { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      T(g, x + 122, 304, d[2], { 'font-size': 16, fill: C.b, 'text-anchor': 'middle' });
      return g;
    });
    S.ph3 = T(g3, 95, 400, '比例ハザードモデルでは、効果が時間で変わる＝比例ハザードからのずれ', { 'font-size': 15, fill: C.ink });
    S.p3 = TZ.panel(g3, PX, 140, '一つの枠組み', C.b, [['二つのモデルを', 15], ['共通の形にまとめる', 15]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: window regression vs smooth function =====
    var g4 = S.g[3];
    axes(g4, '時間 →');
    var r = H.rng(5), dots = [];
    for (var k = 0; k < 60; k++) { var u = (k + 0.5) / 60; dots.push(el('circle', { cx: px(u), cy: py(f(u) + (r() - 0.5) * 0.7), r: 3.5, fill: C.gray }, g4)); }
    S.d4 = dots;
    S.w4 = el('g', {}, g4);
    for (var w = 0; w < 4; w++) {
      var a = w / 4, b = (w + 1) / 4, m = 0;
      for (var q = 0; q < 20; q++) m += f(a + (b - a) * (q + 0.5) / 20);
      m /= 20;
      el('line', { x1: px(a), x2: px(b), y1: py(m), y2: py(m), stroke: C.a, 'stroke-width': 4 }, S.w4);
      if (w) el('line', { x1: px(a), x2: px(a), y1: 140, y2: Y0, stroke: C.a, 'stroke-dasharray': '3 5', 'stroke-width': 1 }, S.w4);
    }
    S.c4 = curve(g4, f, { stroke: C.b, 'stroke-width': 3.5, 'stroke-dasharray': 1300, 'stroke-dashoffset': 1300 });
    S.p4 = TZ.panel(g4, PX, 140, '推定の違い', C.ink, [['橙 = 期間を区切った回帰', 15, C.a], ['（区間ごとの定数）', 15, C.a], null, ['青 = 滑らかな β(t)', 15, C.b], null, ['区切り方の代わりに', 15, C.muted], ['滑らかさを選ぶ', 15, C.muted]]);
    TZ.note(g4, '模式図（解説者の整理）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['係数', 'ほかの変数の滑らかな関数'], ['まとめるもの', 'GAM と動的 GLM']],
      venue: 'JRSS SERIES B 1993', title: ['Varying-Coefficient Models'], tsize: 34,
      sub: '可変係数モデル', authors: ['T. Hastie, R. Tibshirani'], url: 'doi.org/10.1111/j.2517-6161.1993.tb01939.x'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.c1.setAttribute('opacity', seg(t, 0.8, 1.6));
    S.e1.setAttribute('opacity', seg(t, 2.2, 2.8));
    S.p1.setAttribute('opacity', seg(t, 3.6, 4.2));
    S.c2.setAttribute('stroke-dashoffset', 1300 * (1 - seg(t, 9.0, 11.4)));
    S.e2.setAttribute('opacity', seg(t, 11.0, 11.6));
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.4));
    S.big3.setAttribute('opacity', seg(t, 16.6, 17.2));
    S.sub3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 17.6 + i * 1.0, 18.2 + i * 1.0)); });
    S.ph3.setAttribute('opacity', seg(t, 20.2, 20.8));
    S.p3.setAttribute('opacity', seg(t, 19.6, 20.2));
    S.d4.forEach(function (d, i) { d.setAttribute('opacity', seg(t, 24.4 + i * 0.02, 24.8 + i * 0.02)); });
    S.w4.setAttribute('opacity', seg(t, 26.0, 26.8));
    S.c4.setAttribute('stroke-dashoffset', 1300 * (1 - seg(t, 27.4, 29.4)));
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
