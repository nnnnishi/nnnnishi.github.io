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
// teaser-scenes.js — Johnstone & Cox, Conformal Uncertainty Sets for Robust Optimization (COPA 2021).
// Unofficial explainer. All scenes are schematics (labelled 模式図); the paper reports its results only in
// figures, so scene 4 shows the experimental grid and the paper's stated conclusions, not numbers.
// Colours: orange = ellipsoid sized under a normality assumption; blue = conformal ellipsoid.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '楕円の不確実性集合の半径は、<span class="A">正規分布を仮定して</span>決めることが多い。', en: '' },
    { ja: '分布の裾が重いと、その半径では被覆が名目の値からずれる。', en: '' },
    { ja: '<span class="B">提案法</span>は別のデータのマハラノビス距離を並べ、分位点を半径にする。', en: '' },
    { ja: '被覆は名目に近づいたが、最悪の場合のコストは正規分布の楕円と同程度だった。', en: '' },
    { ja: '楕円の大きさを、分布の仮定なしに較正データで決める。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690, CX = 320, CY = 280;
  var R = H.rng(5), PTS = [];
  for (var i = 0; i < 60; i++) {
    var a = (R() + R() + R() - 1.5), b = (R() + R() + R() - 1.5);
    var heavy = R() < 0.12 ? 2.4 : 1;  // a few far points (heavy tail, schematic)
    PTS.push([a * heavy, b * heavy]);
  }
  function xy(p) { return [CX + (p[0] + 0.5 * p[1]) * 95, CY - p[1] * 85]; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    function cloud(g, n) {
      return PTS.slice(0, n).map(function (p) { var q = xy(p); return el('circle', { cx: q[0], cy: q[1], r: 4.5, fill: C.gray }, g); });
    }

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 90, 62, '不確実なコスト u（2 成分、相関 0.5）', { 'font-size': 15, fill: C.muted });
    cloud(g1, 60);
    S.e1 = el('ellipse', { cx: CX, cy: CY, rx: 175, ry: 105, transform: 'rotate(-28 ' + CX + ' ' + CY + ')', fill: C.a, 'fill-opacity': 0.06, stroke: C.a, 'stroke-width': 2.4 }, g1);
    S.p1 = TZ.panel(g1, PX, 160, '正規分布の楕円', C.a, [['半径は χ² 分布の', 15], ['分位点から決める', 15]]);
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 90, 62, '裾の重い分布（t 分布など）からのデータ', { 'font-size': 15, fill: C.muted });
    S.d2 = PTS.map(function (p) { var q = xy(p); var far = Math.abs(p[0]) > 1.6 || Math.abs(p[1]) > 1.6;
      return { c: el('circle', { cx: q[0], cy: q[1], r: far ? 6 : 4.5, fill: C.gray }, g2), far: far }; });
    el('ellipse', { cx: CX, cy: CY, rx: 175, ry: 105, transform: 'rotate(-28 ' + CX + ' ' + CY + ')', fill: C.a, 'fill-opacity': 0.06, stroke: C.a, 'stroke-width': 2.4 }, g2);
    S.p2 = TZ.panel(g2, PX, 160, '仮定が外れる', C.a, [['外に出る点の割合が', 15], ['α とずれる', 15]]);
    TZ.note(g2, '模式図');

    // ===== scene 3 =====
    var g3 = S.g[2];
    el('rect', { x: 80, y: 110, width: 150, height: 56, rx: 10, fill: '#fff', stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, 155, 136, 'データ I₁', { 'font-size': 16, 'text-anchor': 'middle', 'font-weight': 650 });
    T(g3, 155, 156, '共分散 Σ を推定', { 'font-size': 14, 'text-anchor': 'middle', fill: C.muted });
    el('rect', { x: 80, y: 190, width: 150, height: 56, rx: 10, fill: '#fff', stroke: C.b, 'stroke-width': 1.5 }, g3);
    T(g3, 155, 216, 'データ I₂', { 'font-size': 16, 'text-anchor': 'middle', 'font-weight': 650, fill: C.b });
    T(g3, 155, 236, '距離 σᵢ を計算', { 'font-size': 14, 'text-anchor': 'middle', fill: C.muted });
    var ds = [0.3, 0.45, 0.5, 0.62, 0.7, 0.78, 0.85, 0.9, 1.0, 1.1, 1.2, 1.3, 1.45, 1.6, 1.8, 2.1, 2.3, 2.6, 3.1, 3.6];
    S.bars = ds.map(function (d, i) {
      var h = d * 62, x = 270 + i * 19;
      return el('rect', { x: x, y: 430 - h, width: 14, height: h, rx: 2, fill: i === 18 ? C.b : C.gray }, g3);
    });
    T(g3, 270, 460, '小さい順に並べた σᵢ（20 個、α = 0.1）', { 'font-size': 14, fill: C.muted });
    S.mk = el('g', {}, g3);
    el('line', { x1: 260, x2: 660, y1: 430 - 3.1 * 62, y2: 430 - 3.1 * 62, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, S.mk);
    T(S.mk, 270, 430 - 3.1 * 62 - 10, '小さいほうから ⌈21 × 0.9⌉ = 19 番目を半径 s に', { 'font-size': 15, fill: C.b, 'font-weight': 650 });
    S.p3 = TZ.panel(g3, PX, 160, '分割 conformal', C.b, [['集合は楕円のまま', 15], ['被覆 1 − α 以上', 15], null, ['正規分布を', 15, C.muted], ['仮定しない', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 80, 80, 'シミュレーションの条件（各 100 回、テスト 250 個）', { 'font-size': 16, 'font-weight': 600 });
    [['分布', '正規分布 / t 分布'], ['平均と分散', '独立・同一 / 独立・非同一 / 相関'], ['α', '0.05, 0.1, 0.25, 0.5'], ['n', '100, 250, 1000, 2500'], ['d', '2, 10']].forEach(function (r, i) {
      T(g4, 80, 130 + i * 34, r[0], { 'font-size': 15, fill: C.muted });
      T(g4, 210, 130 + i * 34, r[1], { 'font-size': 15 });
    });
    S.r4 = [
      [T(g4, 80, 340, '被覆：conformal は名目の値に近い', { 'font-size': 17, fill: C.b, 'font-weight': 650 })],
      [T(g4, 80, 380, '最悪の場合のコスト：正規分布の楕円と同程度', { 'font-size': 17, fill: C.ink, 'font-weight': 650 })],
      [T(g4, 80, 420, 'シナリオ (1)(2)：頑健でない最適化のほうがよかった', { 'font-size': 17, fill: C.a, 'font-weight': 650 })]
    ];
    S.p4 = TZ.panel(g4, PX + 20, 150, '論文の結論', C.ink, [['結果は図のみで', 15, C.muted], ['数値の表はない', 15, C.muted]]);
    TZ.note(g4, '論文の本文の記述から作成');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['非適合度', 'マハラノビス距離'], ['集合', '較正した楕円']],
      venue: 'COPA 2021 · PMLR 152', title: ['Conformal Uncertainty Sets', 'for Robust Optimization'], tsize: 32,
      sub: '頑健最適化のための conformal 予測による不確実性集合', authors: ['Chancellor Johnstone, Bruce Cox'], url: 'proceedings.mlr.press/v152/johnstone21a.html'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.e1.setAttribute('opacity', seg(t, 2.0, 2.8));
    S.p1.setAttribute('opacity', seg(t, 3.6, 4.4));
    var k2 = seg(t, 9.6, 10.6);
    S.d2.forEach(function (d) { d.c.setAttribute('fill', d.far ? H.mix('#CBD2DC', '#C2410C', k2) : C.gray); });
    S.p2.setAttribute('opacity', seg(t, 11.4, 12.2));
    S.bars.forEach(function (b, i) { b.setAttribute('opacity', seg(t, 17.0 + i * 0.12, 17.4 + i * 0.12)); });
    S.mk.setAttribute('opacity', seg(t, 20.0, 20.8));
    S.p3.setAttribute('opacity', seg(t, 18.0, 18.8));
    S.r4.forEach(function (r, i) { r[0].setAttribute('opacity', seg(t, 26.0 + i * 1.2, 26.6 + i * 1.2)); });
    S.p4.setAttribute('opacity', seg(t, 25.0, 25.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
