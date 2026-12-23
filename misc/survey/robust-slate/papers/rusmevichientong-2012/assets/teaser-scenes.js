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
// teaser-scenes.js — Rusmevichientong & Topaloglu, Robust Assortment Optimization under the MNL Model
// (Operations Research 2012). Unofficial explainer. Scenes 1-3 use the 10 products and two customer types
// printed in Table 2 of the paper; the expected revenues are computed here from the MNL formula.
// Scene 4 shows ratios printed in Table 1. Orange = trusting an estimate (Mixture); blue = robust.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg, T = TZ.T;
  var CAPTIONS = [
    { ja: '選択モデルのパラメータが正しければ、<span class="A">収益の高い順に上位を並べた品揃え</span>が最適になる。', en: '' },
    { ja: '客のタイプの見込みが外れると、<span class="A">最適なはずの品揃え</span>の収益は大きく下がる。', en: '' },
    { ja: '最悪の場合に備える<span class="B">ロバストな品揃え</span>も収益順になり、並べる商品が増える。', en: '' },
    { ja: '<span class="B">ロバストな品揃え</span>では収益の下振れとばらつきが小さくなり、平均は少し下がる。', en: '' },
    { ja: 'パラメータが不確かなままでも、最悪の場合に最適な品揃えを効率よく求められる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40], PX = 690;
  var R = [600, 550, 475, 400, 300, 280, 240, 200, 185, 175];
  var V = [[.407, .438, .490, .549, .638, .657, .698, .741, .758, .769], [.050, .064, .093, .135, .223, .247, .301, .368, .397, .417]];
  function f(k, w) { var a = 0, b = 1; for (var i = 0; i < k; i++) { a += R[i] * w[i]; b += w[i]; } return a / b; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // scene 1: product bars
    var g1 = S.g[0];
    T(g1, 70, 80, '商品の収益', { 'font-size': 17, 'font-weight': 600 });
    S.b1 = R.map(function (r, i) {
      var h = r * 0.5, x = 74 + i * 54;
      var b = el('rect', { x: x, y: 440 - h, width: 40, height: h, rx: 4, fill: C.gray }, g1);
      T(g1, x + 20, 432 - h, String(r), { 'font-size': 14, 'text-anchor': 'middle', fill: C.muted });
      T(g1, x + 20, 464, String(i + 1), { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
      return b;
    });
    S.p1 = TZ.panel(g1, PX, 150, '客はタイプ1だと信じる', C.a, [['上位4商品を並べると、', 16], ['期待収益が最大になる', 16], null, ['客1人あたり', 16, C.muted], ['', 10], ['325', 34, C.a, 700]]);
    TZ.note(g1, '商品と重みは論文の Table 2、期待収益は解説者の計算');

    // scene 2: two big numbers
    var g2 = S.g[1];
    T(g2, 70, 90, '上位4商品を並べたときの、客1人あたりの期待収益', { 'font-size': 17, 'font-weight': 600 });
    S.r2 = [['客がタイプ1だった', 325, C.gray, C.ink], ['客がタイプ2だった', 122, C.a, C.a]].map(function (r, i) {
      var g = el('g', {}, g2), y = 160 + i * 140;
      T(g, 70, y, r[0], { 'font-size': 18 });
      var b = el('rect', { x: 70, y: y + 18, width: r[1] * 1.4, height: 54, rx: 5, fill: r[2] }, g);
      T(g, 70 + r[1] * 1.4 + 14, y + 57, String(r[1]), { 'font-size': 32, 'font-weight': 700, fill: r[3] });
      return { g: g, b: b, w: r[1] * 1.4 };
    });
    S.p2 = TZ.panel(g2, PX, 170, '見込み違いの損失', C.a, [['タイプ2の客は、高い', 16], ['商品をあまり買わない', 16], null, ['どのタイプの客が来るかは', 16, C.muted], ['見積もりでしか分からない', 16, C.muted]]);
    TZ.note(g2, '論文の Table 2 の値から解説者が計算');

    // scene 3: worst-case curve
    var g3 = S.g[2], X = function (k) { return 100 + (k - 1) * 54; }, Y = function (v) { return 430 - v; };
    T(g3, 70, 52, '上位 i 商品を並べたときの期待収益', { 'font-size': 17, 'font-weight': 600 });
    [0, 100, 200, 300].forEach(function (v) {
      el('line', { x1: 80, x2: 610, y1: Y(v), y2: Y(v), stroke: C.hair, 'stroke-width': 1 }, g3);
      T(g3, 70, Y(v) + 5, String(v), { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    });
    for (var k = 1; k <= 10; k++) T(g3, X(k), 456, String(k), { 'font-size': 15, 'text-anchor': 'middle', fill: C.muted });
    S.l3 = V.map(function (w, j) {
      var g = el('g', {}, g3), c = j ? C.b : C.a;
      var segs = [];
      for (var k = 1; k <= 10; k++) {
        if (k > 1) segs.push([k, el('line', { x1: X(k - 1), y1: Y(f(k - 1, w)), x2: X(k), y2: Y(f(k, w)), stroke: c, 'stroke-width': 3 }, g)]);
        segs.push([k, el('circle', { cx: X(k), cy: Y(f(k, w)), r: 5, fill: c }, g)]);
      }
      return segs;
    });
    T(g3, 330, 84 + 4, 'タイプ1（4商品で最大）', { 'font-size': 16, 'font-weight': 600, fill: C.a });
    T(g3, 330, 292, 'タイプ2（9商品で最大）', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    S.o3 = el('circle', { cx: X(9), cy: Y(f(9, V[1])), r: 13, fill: 'none', stroke: C.b, 'stroke-width': 3 }, g3);
    S.p3 = TZ.panel(g3, PX, 140, 'ロバストな品揃え', C.b, [['最悪の場合の期待収益', 16], ['Z* を超える収益の', 16], ['商品をすべて並べる', 16], null, ['この例では上位9商品', 16, C.b, 600], ['', 6], ['Z* = 180', 26, C.b, 700], null, ['調べるのは収益順の', 16, C.muted], ['n 通りだけ（定理 3.2）', 16, C.muted]]);
    TZ.note(g3, '論文の Table 2 の値から解説者が計算');

    // scene 4: ratios
    var g4 = S.g[3], x0 = 290, sc = 270;
    T(g4, 70, 74, '推定値を信じる品揃え（Mixture）を 1 としたときの比', { 'font-size': 17, 'font-weight': 600 });
    S.r4 = [['ϵ = 0.5', 1.19, 0.69, 0.92], ['ϵ = 0.1', 1.17, 0.78, 0.96], ['ϵ = 0.01', 1.04, 0.94, 0.99]].map(function (r, i) {
      var g = el('g', {}, g4), y = 108 + i * 122;
      T(g, 70, y + 48, r[0], { 'font-size': 20, 'font-weight': 650, fill: C.b });
      var bs = [['1 パーセンタイル', r[1]], ['標準偏差', r[2]], ['平均', r[3]]].map(function (q, j) {
        T(g, x0 - 10, y + 20 + j * 32, q[0], { 'font-size': 15, 'text-anchor': 'end', fill: C.ink });
        var b = el('rect', { x: x0, y: y + 3 + j * 32, width: 0, height: 24, rx: 3, fill: C.b, 'fill-opacity': j === 0 ? 1 : 0.55 }, g);
        T(g, x0 + 1.24 * sc, y + 21 + j * 32, q[1].toFixed(2), { 'font-size': 16, 'font-weight': 650, fill: C.b });
        return [b, q[1] * sc];
      });
      return { g: g, bs: bs };
    });
    el('line', { x1: x0 + sc, x2: x0 + sc, y1: 98, y2: 452, stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, g4);
    T(g4, x0 + sc, 474, 'Mixture = 1', { 'font-size': 15, 'text-anchor': 'middle', fill: C.a, 'font-weight': 600 });
    S.p4 = TZ.panel(g4, PX + 20, 140, 'ϵ で釣り合いを選ぶ', C.ink, [['ϵ を大きくすると、', 16], ['下振れとばらつきが', 16], ['減り、平均も下がる', 16], null, ['客のタイプは 12 種類、', 16, C.muted], ['割合の変動係数は 3.0', 16, C.muted], ['250 題の平均', 16, C.muted]]);
    TZ.note(g4, '論文の Table 1 の値から作図');

    TZ.title(S.g[4], {
      cards: [['最適な品揃え', '収益の高い順に上位を並べる'], ['不確実性が大きいほど', '品揃えは広がる']],
      venue: 'OPERATIONS RESEARCH 2012', title: ['Robust Assortment Optimization in Revenue Management', 'Under the Multinomial Logit Choice Model'], tsize: 28,
      sub: '多項ロジット選択モデルのもとでのロバスト品揃え最適化', authors: ['Paat Rusmevichientong, Huseyin Topaloglu'], url: 'doi.org/10.1287/opre.1120.1063'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.b1.forEach(function (b, i) { b.setAttribute('fill', i < 4 ? H.mix(C.gray, C.a, seg(t, 2 + i * 0.6, 2.5 + i * 0.6)) : C.gray); });
    S.p1.setAttribute('opacity', seg(t, 4.2, 5));
    S.r2.forEach(function (r, i) { r.g.setAttribute('opacity', seg(t, 8.8 + i * 1.8, 9.3 + i * 1.8)); r.b.setAttribute('width', r.w * seg(t, 9 + i * 1.8, 10 + i * 1.8)); });
    S.p2.setAttribute('opacity', seg(t, 12, 12.8));
    S.l3.forEach(function (sg) { sg.forEach(function (q) { q[1].setAttribute('opacity', seg(t, 16.6 + q[0] * 0.28, 16.9 + q[0] * 0.28)); }); });
    S.o3.setAttribute('opacity', seg(t, 20, 20.5));
    S.p3.setAttribute('opacity', seg(t, 20, 20.8));
    S.r4.forEach(function (r, i) { r.g.setAttribute('opacity', seg(t, 24.8 + i, 25.3 + i)); r.bs.forEach(function (b, j) { b[0].setAttribute('width', b[1] * seg(t, 25 + i + j * 0.2, 25.8 + i + j * 0.2)); }); });
    S.p4.setAttribute('opacity', seg(t, 28.2, 29));
  }
  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
