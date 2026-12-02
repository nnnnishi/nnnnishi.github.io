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
// teaser-scenes.js — Chenreddy, Bandi, Delage, Data-Driven Conditional Robust Optimization (NeurIPS 2022).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses the average VaR at the
// 0.99 level from the paper's Table 1 (overall): 2017 DDDRO 1.46 / IDCC 1.37, 2018 3.17 / 2.86, 2019 2.35 / 2.02.
// Colours: orange = one set for every context; blue = context-dependent sets (IDCC).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'ふつうの頑健最適化はどんな状況でも<span class="A">同じ1つの集合</span>で不確実なパラメータに備える。', en: '' },
    { ja: '市場の状態でばらつき方が変わると、1つの集合は2つの山を覆うために大きくなる。', en: '' },
    { ja: '<span class="B">提案法</span>は特徴量で文脈をクラスタに分け、クラスタごとに小さな集合を作る。', en: '' },
    { ja: '米国株のポートフォリオでは、水準 0.99 の平均 VaR が DDDRO より小さくなった。', en: '' },
    { ja: '特徴量で変わる不確実性集合を、クラスタリングと一緒に学ぶ。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  var R = H.rng(11), P1 = [], P2 = [];
  function gauss() { return (R() + R() + R() + R() - 2) * 0.9; }
  for (var i = 0; i < 26; i++) P1.push([215 + gauss() * 55, 320 + gauss() * 40]);
  for (var j = 0; j < 26; j++) P2.push([455 + gauss() * 55, 200 + gauss() * 40]);

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    function cloud(g, col1, col2) {
      return P1.map(function (p) { return el('circle', { cx: p[0], cy: p[1], r: 5, fill: col1 }, g); })
        .concat(P2.map(function (p) { return el('circle', { cx: p[0], cy: p[1], r: 5, fill: col2 }, g); }));
    }

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 100, 62, '株の収益率 ξ（2 銘柄）の過去のデータ', { 'font-size': 15, fill: C.muted });
    S.d1 = cloud(g1, C.gray, C.gray);
    S.e1 = el('ellipse', { cx: 335, cy: 260, rx: 250, ry: 150, transform: 'rotate(-22 335 260)', fill: C.a, 'fill-opacity': 0.06, stroke: C.a, 'stroke-width': 2.4 }, g1);
    S.p1 = TZ.panel(g1, PX, 160, '1 つの集合', C.a, [['文脈によらず', 15], ['同じ範囲の最悪に備える', 15]]);
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 100, 62, '色は文脈（例：市場が落ち着いた日 / 荒れた日）', { 'font-size': 15, fill: C.muted });
    S.d2 = cloud(g2, C.gray, C.gray);
    el('ellipse', { cx: 335, cy: 260, rx: 250, ry: 150, transform: 'rotate(-22 335 260)', fill: C.a, 'fill-opacity': 0.06, stroke: C.a, 'stroke-width': 2.4 }, g2);
    S.w2 = el('g', {}, g2);
    T(S.w2, 470, 380, 'データのない所まで覆う', { 'font-size': 16, fill: C.a, 'font-weight': 650 });
    S.p2 = TZ.panel(g2, PX, 160, '守りすぎ', C.a, [['今日の文脈では起きにくい', 15], ['ξ にまで備えてしまう', 15]]);
    TZ.note(g2, '模式図');

    // ===== scene 3 =====
    var g3 = S.g[2];
    T(g3, 100, 62, '文脈 ψ をクラスタに割り当て、クラスタごとに集合を作る', { 'font-size': 15, fill: C.muted });
    S.d3 = cloud(g3, C.b, '#7C9BEA');
    S.e3a = el('ellipse', { cx: 215, cy: 320, rx: 105, ry: 78, fill: C.b, 'fill-opacity': 0.08, stroke: C.b, 'stroke-width': 2.4 }, g3);
    S.e3b = el('ellipse', { cx: 455, cy: 200, rx: 105, ry: 78, fill: C.b, 'fill-opacity': 0.08, stroke: '#7C9BEA', 'stroke-width': 2.4 }, g3);
    S.l3 = el('g', {}, g3);
    T(S.l3, 215, 430, 'クラスタ 1 の集合', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
    T(S.l3, 572, 205, 'クラスタ 2 の集合', { 'font-size': 15, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 160, 'IDCC', C.b, [['割当と集合を', 15], ['1 つの損失で学ぶ', 15], null, ['半径は被覆 1 − ε に', 15, C.muted], ['なるよう二分法で決める', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 70, 'ポートフォリオの平均 VaR（水準 0.99、全体。小さいほどよい。論文の表 1）', { 'font-size': 16, 'font-weight': 600 });
    S.b4 = TZ.pairs(g4, {
      x0: 170, x1: 620, v0: 0, v1: 3.5, y0: 130, rowH: 90, t0: 24.6, dt: 0.7, ticks: [0, 1, 2, 3],
      rows: [
        { label: '2017 年', a: 1.46, b: 1.37, la: 'DDDRO 1.46', lb: 'IDCC 1.37' },
        { label: '2018 年', a: 3.17, b: 2.86, la: 'DDDRO 3.17', lb: 'IDCC 2.86' },
        { label: '2019 年', a: 2.35, b: 2.02, la: 'DDDRO 2.35', lb: 'IDCC 2.02' }
      ]
    });
    S.p4 = TZ.panel(g4, PX + 30, 150, '最大で約 15% 減', C.b, [['2019 年、水準 0.99', 15], null, ['低い水準では', 15, C.muted], ['改善が消える', 15, C.muted]]);
    TZ.note(g4, '論文の表の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['問題', '条件付きの頑健最適化'], ['方法', 'クラスタごとの集合']],
      venue: 'NEURIPS 2022', title: ['Data-Driven Conditional', 'Robust Optimization'], tsize: 32,
      sub: 'データにもとづく条件付きの頑健最適化', authors: ['Abhilash Chenreddy, Nymisha Bandi, Erick Delage'], url: 'proceedings.neurips.cc（NeurIPS 2022）'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.d1.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 0.6 + i * 0.04, 1.1 + i * 0.04)); });
    S.e1.setAttribute('opacity', seg(t, 3.2, 4.0));
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    S.d2.forEach(function (c, i) {
      var k = seg(t, 9.0, 10.0);
      c.setAttribute('fill', H.mix('#CBD2DC', i < P1.length ? '#16202E' : '#8A94A6', k));
    });
    S.w2.setAttribute('opacity', seg(t, 10.8, 11.6));
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));
    var k3 = seg(t, 17.2, 19.0);
    S.e3a.setAttribute('opacity', k3); S.e3b.setAttribute('opacity', seg(t, 17.8, 19.6));
    S.l3.setAttribute('opacity', seg(t, 19.6, 20.4));
    S.p3.setAttribute('opacity', seg(t, 20.4, 21.2));
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
