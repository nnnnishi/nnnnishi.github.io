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
// =====================================================================
// teaser-scenes.js — Elmachtoub & Grigas, Smart "Predict, then Optimize" (Management Science 2022).
// Unofficial explainer. All scenes are schematics (labelled 模式図). The paper reports its experimental
// results only in figures, so scene 4 lists the experimental grid and the findings stated in the text.
// Colours: orange = least-squares predict-then-optimize; blue = SPO / SPO+.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'ふつうは係数の予測モデルを<span class="A">二乗誤差</span>で学習し、予測で最適化問題を解く。', en: '' },
    { ja: '誤差が小さくても、2つの経路の順位が入れ替われば決定は変わり、損をする。', en: '' },
    { ja: '<span class="B">SPO</span> はその損（後悔）を損失にし、凸な上界 SPO+ で学習する。', en: '' },
    { ja: '真のモデルが線形から外れるほど、SPO+ が最小二乗より小さい後悔になった。', en: '' },
    { ja: '予測モデルは予測の誤差ではなく決定の質で学習する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    function box(g, x, y, w, label, col, fill) {
      el('rect', { x: x, y: y, width: w, height: 60, rx: 10, fill: fill || '#fff', stroke: col, 'stroke-width': 1.6 }, g);
      T(g, x + w / 2, y + 37, label, { 'font-size': 16, 'text-anchor': 'middle', fill: fill && fill !== '#fff' && fill !== '#FCEBDF' ? '#fff' : col });
    }
    function arrow(g, x1, x2, y) { el('line', { x1: x1, x2: x2, y1: y, y2: y, stroke: C.ink, 'stroke-width': 1.6 }, g); }

    // ===== scene 1 =====
    var g1 = S.g[0];
    box(g1, 70, 220, 110, '特徴量 x', C.ink);
    S.s1a = el('g', {}, g1);
    arrow(S.s1a, 182, 230, 250); box(S.s1a, 232, 220, 170, '予測 ĉ = Bx', C.a, '#FCEBDF');
    T(S.s1a, 317, 310, '二乗誤差 ‖ĉ − c‖² で学習', { 'font-size': 15, fill: C.a, 'text-anchor': 'middle' });
    S.s1b = el('g', {}, g1);
    arrow(S.s1b, 404, 452, 250); box(S.s1b, 454, 220, 180, 'min ĉᵀw（w ∈ S）', C.a, C.a);
    S.p1 = TZ.panel(g1, PX + 20, 160, '予測してから最適化', C.a, [['学習のときに', 15], ['最適化を見ない', 15]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: two routes =====
    var g2 = S.g[1];
    T(g2, 90, 62, '2 本の経路のコスト（例）', { 'font-size': 15, fill: C.muted });
    var rows = [['経路 A', 10, 9.4], ['経路 B', 9.6, 10.0]];
    S.r2 = rows.map(function (r, i) {
      var g = el('g', {}, g2), y = 140 + i * 120;
      T(g, 160, y + 30, r[0], { 'font-size': 16, 'text-anchor': 'end' });
      el('rect', { x: 180, y: y, width: r[1] * 34, height: 26, fill: C.ink }, g);
      T(g, 180 + r[1] * 34 + 10, y + 20, '真 ' + r[1], { 'font-size': 15 });
      el('rect', { x: 180, y: y + 32, width: r[2] * 34, height: 26, fill: C.a }, g);
      T(g, 180 + r[2] * 34 + 10, y + 52, '予測 ' + r[2], { 'font-size': 15, fill: C.a });
      return g;
    });
    S.m2 = el('g', {}, g2);
    T(S.m2, 90, 420, '予測では A が安い → A を選ぶ。真の最適は B', { 'font-size': 17, fill: C.a, 'font-weight': 650 });
    T(S.m2, 90, 452, '後悔 = 10 − 9.6 = 0.4', { 'font-size': 17, fill: C.ink });
    S.p2 = TZ.panel(g2, PX, 160, '誤差は小さいのに', C.a, [['二乗誤差は小さくても', 15], ['決定は外れる', 15]]);
    TZ.note(g2, '模式図（数値は例）');

    // ===== scene 3: SPO vs SPO+ =====
    var g3 = S.g[2];
    T(g3, 90, 62, '予測 ĉ を動かしたときの損失（1 方向の断面）', { 'font-size': 15, fill: C.muted });
    var X0 = 120, X1 = 600, Y0 = 430;
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: X0, x2: X0, y1: 110, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, X1, Y0 + 26, 'ĉ', { 'font-size': 16, 'text-anchor': 'end' });
    var XS = X0 + 0.35 * (X1 - X0), XZ = X0 + 0.55 * (X1 - X0);
    S.spo = el('path', { d: 'M' + X0 + ' ' + (Y0 - 100) + ' H ' + XS + ' V ' + Y0 + ' H ' + X1, fill: 'none', stroke: C.b, 'stroke-width': 3 }, g3);
    T(g3, 135, Y0 - 112, 'SPO 損失', { 'font-size': 15, fill: C.b, 'font-weight': 650 });
    T(g3, 135, Y0 - 60, '階段状・凸でない', { 'font-size': 14, fill: C.b });
    S.spop = el('path', { d: 'M' + X0 + ' ' + (Y0 - 275) + ' L ' + XZ + ' ' + (Y0 - 2) + ' H ' + X1, fill: 'none', stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': '8 5' }, g3);
    S.spopl = T(g3, 300, 250, 'SPO+（凸な上界）', { 'font-size': 15, fill: C.b, 'font-weight': 650 });
    S.p3 = TZ.panel(g3, PX, 160, 'SPO+', C.b, [['双対で導く凸な損失', 15], ['劣勾配は最適化の', 15], ['解法を呼ぶだけ', 15]]);
    TZ.note(g3, '模式図');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 80, 80, '最短経路（5×5 の格子、各 50 回）で本文が述べる結果', { 'font-size': 16, 'font-weight': 600 });
    T(g4, 80, 112, '辺のコスト = [(線形の予測 + 3)^deg + 1] × ノイズ', { 'font-size': 15, fill: C.muted });
    var lines = [
      ['deg = 1, 2（ほぼ線形）', '各方法が同程度。ノイズありでは最小二乗がわずかによい', C.ink],
      ['deg が大きい', 'SPO+ がおおむね最もよい', C.b],
      ['n = 1000、deg = 6, 8', 'SPO+ が大きく上回る', C.b],
      ['n = 5000', 'ランダムフォレストが SPO+ と同程度', C.ink]
    ];
    S.l4 = lines.map(function (l, i) {
      var g = el('g', {}, g4), y = 170 + i * 70;
      T(g, 80, y, l[0], { 'font-size': 16, 'font-weight': 650, fill: l[2] });
      T(g, 80, y + 26, l[1], { 'font-size': 15, fill: C.ink });
      return g;
    });
    S.p4 = TZ.panel(g4, PX + 20, 150, '誤指定に強い', C.b, [['正規化した SPO 損失', 15, C.muted], ['の値は図のみ', 15, C.muted]]);
    TZ.note(g4, '論文の本文の記述から作成');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['損失', '決定の後悔（SPO）'], ['学習', '凸な上界 SPO+']],
      venue: 'MANAGEMENT SCIENCE 2022', title: ['Smart "Predict, then Optimize"'], tsize: 34,
      sub: '賢い「予測してから最適化」', authors: ['Adam N. Elmachtoub, Paul Grigas'], url: 'doi.org/10.1287/mnsc.2020.3922'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1a.setAttribute('opacity', seg(t, 1.0, 1.8));
    S.s1b.setAttribute('opacity', seg(t, 2.6, 3.4));
    S.p1.setAttribute('opacity', seg(t, 4.2, 5.0));
    S.r2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.8 + i * 0.8, 9.4 + i * 0.8)); });
    S.m2.setAttribute('opacity', seg(t, 11.0, 11.8));
    S.p2.setAttribute('opacity', seg(t, 12.4, 13.2));
    S.spo.setAttribute('opacity', seg(t, 17.0, 17.8));
    S.spop.setAttribute('opacity', seg(t, 18.6, 19.4));
    S.spopl.setAttribute('opacity', seg(t, 18.6, 19.4));
    S.p3.setAttribute('opacity', seg(t, 19.6, 20.4));
    S.l4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.8 + i * 1.0, 25.4 + i * 1.0)); });
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
