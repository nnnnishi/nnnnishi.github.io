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
// teaser-scenes.js — J. Pouget-Abadie, K. Aydin, W. Schudy, K. Brodersen, V. Mirrokni, Variance Reduction in
// Bipartite Experiments through Correlation Clustering (NeurIPS 2019). Unofficial explainer.
// Scenes 1-3 are schematics of a small bipartite graph (items = diversion units, users = outcome units).
// Scene 4 shows the reported numbers of the Amazon review-graph experiment (std of exposure "almost 70%"
// of the maximum sqrt(0.1 x 0.9) = 0.3, 86 clusters).
// Colours: orange = unit-level (unclustered) randomisation; blue = correlation-clustering design.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '二部グラフの実験では、<span class="B">商品（処置する単位）</span>を割り当て、<span class="B">利用者（結果を測る単位）</span>の曝露はつながる商品のうち処置された割合になる。', en: '' },
    { ja: '商品ごとにランダムに割り当てると、どの利用者の曝露も平均に近く、<span class="A">曝露のばらつきが小さく推定が不安定</span>になる。', en: '' },
    { ja: '同じ利用者につながる商品をまとめて割り当てると、<span class="B">曝露が 0 と 1 に分かれ、ばらつきが大きくなる</span>。', en: '' },
    { ja: 'Amazon のレビューのグラフで、相関クラスタリングは曝露の標準偏差を上限の約7割まで上げる。', en: '' },
    { ja: '回帰の分散を最小にするクラスタを、相関クラスタリングとして求める。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];

  // 4 user communities; each user links to 3 items, mostly inside its community
  var NI = 16, NU = 12, LINKS = [];
  (function () {
    var r = H.rng(8);
    for (var u = 0; u < NU; u++) {
      var com = Math.floor(u / 3), items = [];
      while (items.length < 3) {
        var it = r() < 0.85 ? com * 4 + Math.floor(r() * 4) : Math.floor(r() * NI);
        if (items.indexOf(it) < 0) items.push(it);
      }
      items.forEach(function (it) { LINKS.push([it, u]); });
    }
  })();
  var IX = 200, UX = 470;
  function iy(i) { return 100 + i * 24; }
  function uy(u) { return 112 + u * 30; }
  // assignments: item-level (scene 2) and cluster-level (scene 3, communities 0 and 2 treated)
  var Z_ITEM = [], Z_CL = [];
  (function () { var r = H.rng(15); for (var i = 0; i < NI; i++) { Z_ITEM.push(i % 2); r(); Z_CL.push((Math.floor(i / 4) % 2) === 0 ? 1 : 0); } })();
  function exposure(Z) {
    var e = [];
    for (var u = 0; u < NU; u++) { var n = 0, s = 0; LINKS.forEach(function (l) { if (l[1] === u) { n++; s += Z[l[0]]; } }); e.push(s / n); }
    return e;
  }
  var E_ITEM = exposure(Z_ITEM), E_CL = exposure(Z_CL);

  function graph(g) {
    var o = { l: [], i: [], u: [], bars: [] };
    LINKS.forEach(function (l) { o.l.push(el('line', { x1: IX, y1: iy(l[0]), x2: UX, y2: uy(l[1]), stroke: C.gray, 'stroke-width': 1.4 }, g)); });
    for (var i = 0; i < NI; i++) o.i.push(el('rect', { x: IX - 10, y: iy(i) - 9, width: 20, height: 18, rx: 4, fill: '#fff', stroke: C.muted, 'stroke-width': 1.5 }, g));
    for (var u = 0; u < NU; u++) {
      o.u.push(el('circle', { cx: UX, cy: uy(u), r: 10, fill: '#fff', stroke: C.muted, 'stroke-width': 1.5 }, g));
      el('rect', { x: UX + 22, y: uy(u) - 7, width: 120, height: 14, rx: 3, fill: C.panel }, g);
      o.bars.push(el('rect', { x: UX + 22, y: uy(u) - 7, width: 0, height: 14, rx: 3, fill: C.b }, g));
    }
    T(g, IX, 74, '商品', { 'font-size': 15, fill: C.ink, 'font-weight': 600, 'text-anchor': 'middle' });
    T(g, UX, 74, '利用者', { 'font-size': 15, fill: C.ink, 'font-weight': 600, 'text-anchor': 'middle' });
    T(g, UX + 82, 74, '曝露', { 'font-size': 15, fill: C.ink, 'font-weight': 600, 'text-anchor': 'middle' });
    return o;
  }
  function paint(o, Z, E, k) {
    o.i.forEach(function (r, i) { r.setAttribute('fill', k > 0.5 && Z[i] ? C.b : '#fff'); });
    o.bars.forEach(function (b, u) { b.setAttribute('width', 120 * E[u] * k); });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    var g1 = S.g[0];
    S.G1 = graph(g1);
    S.p1 = TZ.panel(g1, 680, 170, '', C.ink, [['曝露 e = つながる商品のうち', 15], ['処置された割合', 15, C.ink, 600], null, ['目標：全商品を処置したとき', 15, C.muted], ['としないときの差', 15, C.muted]]);
    TZ.note(g1, '模式図');

    var g2 = S.g[1];
    S.G2 = graph(g2);
    S.p2 = TZ.panel(g2, 680, 160, '商品ごとの割当', C.a, [['曝露はどれも中ほど', 15], ['結果を曝露に回帰した', 15], ['傾きの分散は', 15], ['σ² / Δ（Δ = 曝露の分散）', 15, C.ink, 650], null, ['Δ が小さいと推定が粗い', 15, C.a, 600]]);
    TZ.note(g2, '模式図');

    var g3 = S.g[2];
    S.G3 = graph(g3);
    S.cl3 = [];
    for (var c = 0; c < 4; c++) S.cl3.push(el('rect', { x: IX - 22, y: iy(c * 4) - 16, width: 44, height: 4 * 24 + 8, rx: 10, fill: 'none', stroke: C.b, 'stroke-width': 2.2, 'stroke-dasharray': '6 4' }, g3));
    S.p3 = TZ.panel(g3, 680, 160, 'クラスタ単位の割当', C.b, [['利用者を多く共有する商品を', 15], ['同じクラスタにまとめる', 15], null, ['曝露が 0 か 1 に近づき', 15], ['Δ が大きくなる', 15, C.b, 650], null, ['ただし全部を1つにすると', 15, C.muted], ['全員の曝露が同じで Δ = 0', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // scene 4: Amazon numbers
    var g4 = S.g[3];
    T(g4, 80, 130, 'Amazon のレビューのグラフ（利用者を絞り込んだ後）', { 'font-size': 17, fill: C.ink, 'font-weight': 650 });
    [['商品（処置する単位）', '240 万'], ['利用者（結果を測る単位）', '3.4 万'], ['辺（レビュー）', '770 万']].forEach(function (r, i) {
      T(g4, 80, 180 + i * 34, r[0], { 'font-size': 16, fill: C.ink });
      T(g4, 380, 180 + i * 34, r[1], { 'font-size': 16, fill: C.ink, 'font-weight': 650, 'text-anchor': 'end' });
    });
    T(g4, 80, 320, '商品のクラスタの 10% を処置したときの曝露の標準偏差', { 'font-size': 16, fill: C.ink, 'font-weight': 600 });
    var BX = 80, BW = 600;
    el('rect', { x: BX, y: 350, width: BW, height: 34, rx: 6, fill: C.panel }, g4);
    S.b4 = el('rect', { x: BX, y: 350, width: 0, height: 34, rx: 6, fill: C.b }, g4);
    el('line', { x1: BX + BW, x2: BX + BW, y1: 340, y2: 394, stroke: C.ink, 'stroke-width': 2 }, g4);
    T(g4, BX + BW, 416, '上限 √(0.1 × 0.9) = 0.3', { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
    S.l4 = T(g4, BX, 416, '相関クラスタリング：上限の約7割（86 クラスタ）', { 'font-size': 15, fill: C.b, 'font-weight': 650 });
    T(g4, 80, 470, '推定の平均2乗誤差も、σ ≤ 5 の範囲で比べた方法より小さい', { 'font-size': 15, fill: C.muted });
    TZ.note(g4, '論文の本文の値（約7割は概数）');

    TZ.title(S.g[4], {
      cards: [['推定量の分散', 'σ² / Δ（曝露の分散）'], ['Δ を最大にする', '相関クラスタリング']],
      venue: 'NEURIPS 2019', title: ['Variance Reduction in Bipartite Experiments', 'through Correlation Clustering'], tsize: 28,
      sub: '相関クラスタリングによる二部グラフ実験の分散の削減',
      authors: ['Jean Pouget-Abadie, Kevin Aydin, Warren Schudy,', 'Kay Brodersen, Vahab Mirrokni'], url: 'proceedings.neurips.cc（NeurIPS 2019）'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var k1 = seg(t, 2.0, 3.0);
    paint(S.G1, Z_ITEM, E_ITEM, k1);
    S.G1.l.forEach(function (l, i) { l.setAttribute('opacity', seg(t, 0.4 + i * 0.02, 1.0 + i * 0.02)); });
    S.p1.setAttribute('opacity', seg(t, 3.6, 4.4));
    paint(S.G2, Z_ITEM, E_ITEM, seg(t, 9.0, 10.0));
    S.p2.setAttribute('opacity', seg(t, 11.0, 11.8));
    S.cl3.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 16.8 + i * 0.3, 17.4 + i * 0.3)); });
    paint(S.G3, Z_CL, E_CL, seg(t, 18.4, 19.4));
    S.p3.setAttribute('opacity', seg(t, 19.8, 20.6));
    S.b4.setAttribute('width', 600 * 0.7 * seg(t, 25.5, 27.5));
    S.l4.setAttribute('opacity', seg(t, 27.4, 28.0));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
