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
// teaser-scenes.js — Chen, Krishnamurthy & Wang, Robust Dynamic Assortment Optimization in the Presence of Outlier
// Customers (Operations Research 2024; read as arXiv 1910.04183v2). Unofficial explainer.
// Scenes 1-3 are schematics. Scene 4 states Theorems 1-2 and Proposition 1 with K and log factors dropped.
// Colours: orange = outlier customers and the existing policies they mislead; blue = the active-elimination policy.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg, T = TZ.T;
  var CAPTIONS = [
    { ja: '選択モデルに従わない<span class="A">外れ値の客</span>が、早い時期に続けて来ることがある。', en: '' },
    { ja: '<span class="A">既存の方法</span>は少ないデータを信じすぎて、人気のない商品を選び続ける。', en: '' },
    { ja: '<span class="B">論文の方策</span>は候補を均等に試し、見込みのない商品を区間ごとに外す。', en: '' },
    { ja: '損失は外れ値の人数に比例する分と、学習に要る分の和に収まる。', en: '' },
    { ja: '外れ値の割合を知らなくても、学習しながら良い品揃えに近づける。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40], PX = 690;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // scene 1: stream of customers
    var g1 = S.g[0], rnd = H.rng(7);
    T(g1, 70, 74, '来る客の順番', { 'font-size': 17, 'font-weight': 600 });
    S.d1 = [];
    for (var i = 0; i < 100; i++) {
      var out = i < 8 || i === 47 || i === 71, x = 84 + (i % 20) * 27, y = 116 + Math.floor(i / 20) * 62;
      var g = el('g', {}, g1), c = out ? C.a : C.gray;
      el('circle', { cx: x, cy: y, r: 6, fill: c }, g);
      el('path', { d: 'M' + (x - 9) + ' ' + (y + 22) + ' a9 12 0 0 1 18 0 z', fill: c }, g);
      S.d1.push(g);
    }
    T(g1, 70, 452, '左上から右へ、100 人', { 'font-size': 15, fill: C.muted });
    S.p1 = TZ.panel(g1, PX, 150, '外れ値の客', C.a, [['何をどう買ってもよい', 16], ['いつ来てもよい', 16], ['店には見分けられない', 16], null, ['仮定は人数だけ：', 16, C.muted], ['全体の ε 以下', 18, C.a, 650], null, ['この図では ε = 10%', 16, C.muted]]);
    TZ.note(g1, '模式図');

    // scene 2: narrow interval around a wrong value
    var g2 = S.g[1], X = function (v) { return 210 + v * 400; };
    T(g2, 70, 74, '商品の魅力の推定', { 'font-size': 17, 'font-weight': 600 });
    [0, 1].forEach(function (v) { el('line', { x1: X(v), x2: X(v), y1: 110, y2: 420, stroke: C.hair, 'stroke-width': 1.5 }, g2); });
    T(g2, X(0), 446, '低い', { 'font-size': 15, 'text-anchor': 'middle', fill: C.muted }); T(g2, X(1), 446, '高い', { 'font-size': 15, 'text-anchor': 'middle', fill: C.muted });
    S.i2 = [['人気のない商品', 0.08, 0.80], ['良い商品', 0.62, 0.45]].map(function (q, k) {
      var y = 180 + k * 150;
      T(g2, 192, y + 6, q[0], { 'font-size': 17, 'font-weight': 600, 'text-anchor': 'end' });
      el('line', { x1: X(q[1]), x2: X(q[1]), y1: y - 26, y2: y + 26, stroke: C.ink, 'stroke-width': 3 }, g2);
      T(g2, X(q[1]), y + 48, '本当の値', { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
      var g = el('g', {}, g2), w = 0.10;
      el('rect', { x: X(q[2] - w), y: y - 11, width: 2 * w * 400, height: 22, rx: 11, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, g);
      el('circle', { cx: X(q[2]), cy: y, r: 7, fill: C.a }, g);
      T(g, X(q[2]), y - 24, '推定', { 'font-size': 15, 'font-weight': 600, 'text-anchor': 'middle', fill: C.a });
      return g;
    });
    S.p2 = TZ.panel(g2, PX, 150, '自信をもって間違える', C.a, [['外れ値の客が好む商品が', 16], ['人気に見える', 16], null, ['誤差の範囲が狭すぎて、', 16], ['本当の値が入らない', 16], null, ['良い商品を試さなくなり、', 16, C.muted], ['間違いに気づきにくい', 16, C.muted]]);
    TZ.note(g2, '模式図');

    // scene 3: elimination in doubling epochs
    var g3 = S.g[2], n = [8, 8, 6, 4, 3], ws = [34, 68, 136, 272], xs = 70;
    T(g3, 70, 74, '区間ごとに残る候補の商品', { 'font-size': 17, 'font-weight': 600 });
    S.e3 = [];
    var act = [[0, 1, 2, 3, 4, 5, 6, 7], [0, 1, 2, 3, 5, 6, 7], [0, 2, 3, 5, 6], [2, 3, 6]];
    for (var e = 0; e < 4; e++) {
      var ge = el('g', {}, g3);
      for (var k = 0; k < 8; k++) {
        var on = act[e].indexOf(k) >= 0;
        el('rect', { x: xs, y: 100 + k * 38, width: ws[e] - 6, height: 28, rx: 4, fill: on ? C.b : '#fff', 'fill-opacity': on ? 0.85 : 1, stroke: on ? 'none' : C.hair, 'stroke-width': 1.5 }, ge);
      }
      T(ge, xs + (ws[e] - 6) / 2, 428, String(e + 1), { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'middle' });
      S.e3.push(ge); xs += ws[e];
    }
    T(g3, 325, 456, '区間の番号（長さは2倍ずつ伸びる）', { 'font-size': 16, 'text-anchor': 'middle', fill: C.muted });
    S.p3 = TZ.panel(g3, PX, 140, '候補を均等に試す', C.b, [['残った候補を', 16], ['同じ確率で試す', 16], null, ['誤差の幅に、外れ値の', 16], ['影響も加える', 16], null, ['区間が長いほど外れ値の', 16, C.muted], ['割合は小さくなるので、', 16, C.muted], ['外す判断がしやすい', 16, C.muted]]);
    TZ.note(g3, '模式図。行は商品、青は候補に残った商品');

    // scene 4: bounds
    var g4 = S.g[3];
    function bound(g, x, y, bar, c) {   // draws eps T + sqrt(NT); bar: overline on eps
      var it = function (dx, s) { T(g, x + dx, y, '<tspan ' + H.MI + '>' + s + '</tspan>', { 'font-size': 34, fill: c }); };
      it(0, 'ε'); it(17, 'T'); T(g, x + 48, y, '+', { 'font-size': 28, fill: c }); it(98, 'N'); it(123, 'T');
      if (bar) el('line', { x1: x + 1, x2: x + 15, y1: y - 22, y2: y - 22, stroke: c, 'stroke-width': 2 }, g);
      el('path', { d: 'M' + (x + 75) + ' ' + (y - 9) + ' l5 -3 l7 14 l9 -33 h52', fill: 'none', stroke: c, 'stroke-width': 2, 'stroke-linejoin': 'round' }, g);
    }
    T(g4, 70, 74, 'T 人の客に対する累積の損失', { 'font-size': 17, 'font-weight': 600 });
    S.r4 = [['割合の上限を知っている方策', true, '程度に収まる', C.b], ['割合を知らない方策', false, '程度に収まる', C.b], ['どんな方策でも', false, '程度は避けられない', C.ink]].map(function (r, i) {
      var g = el('g', {}, g4), y = 136 + i * 112;
      T(g, 70, y, r[0], { 'font-size': 18, 'font-weight': 600 });
      bound(g, 72, y + 44, r[1], r[3]);
      T(g, 320, y + 42, r[2], { 'font-size': 18, fill: r[3], 'font-weight': 600 });
      el('line', { x1: 70, x2: 640, y1: y + 68, y2: y + 68, stroke: C.hair, 'stroke-width': 1.5 }, g);
      return g;
    });
    S.p4 = TZ.panel(g4, PX, 140, '2つの項の意味', C.ink, [['第1項：外れ値の客の人数', 16, C.a, 600], ['第2項：N 個の商品への', 16, C.b, 600], ['好みを学ぶための分', 16, C.b, 600], null, ['K と対数の係数は省いた', 16, C.muted], ['1段目の ε の上の線は、', 16, C.muted], ['割合の上限を表す', 16, C.muted], ['3段目は最悪の場合の値', 16, C.muted]]);
    TZ.note(g4, '論文の定理1、定理2、命題1による');

    TZ.title(S.g[4], {
      cards: [['備えるもの', 'モデルに従わない客'], ['保証の対象', '累積の損失の期待値']],
      venue: 'OPERATIONS RESEARCH 2024', title: ['Robust Dynamic Assortment Optimization', 'in the Presence of Outlier Customers'], tsize: 30,
      sub: '外れ値の客がいるときの、ロバストな動的品揃え最適化', authors: ['Xi Chen, Akshay Krishnamurthy, Yining Wang'], url: 'doi.org/10.1287/opre.2020.0281'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.d1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.6 + i * 0.03, 0.9 + i * 0.03)); });
    S.p1.setAttribute('opacity', seg(t, 4, 4.8));
    S.i2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 9.4 + i * 1.4, 10.1 + i * 1.4)); });
    S.p2.setAttribute('opacity', seg(t, 12, 12.8));
    S.e3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.7 + i * 0.9, 17.4 + i * 0.9)); });
    S.p3.setAttribute('opacity', seg(t, 20.2, 21));
    S.r4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.7 + i * 1.1, 25.4 + i * 1.1)); });
    S.p4.setAttribute('opacity', seg(t, 28.2, 29));
  }
  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 22 });
})();
