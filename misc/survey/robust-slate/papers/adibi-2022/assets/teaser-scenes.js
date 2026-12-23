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
// teaser-scenes.js — Adibi, Mokhtari & Hassani, Minimax Optimization: The Case of Convex-Submodular (AISTATS 2022). Unofficial explainer.
// Scenes 1-3 are schematics; scenes 2-3 use a toy: f(x,{1}) = x, f(x,{2}) = 1 - x, one element allowed.
// Scene 3 runs Gradient Greedy on the toy here. Scene 4 restates Table 1 of the paper.
// Orange = saddle point / fixed set; blue = approximate minimax solution and its algorithms.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg, T = TZ.T;
  var CAPTIONS = [
    { ja: 'こちらが<span class="B">連続変数 x</span> を決めたあと、相手が<span class="A">集合 S</span> を選んで損失を大きくする。', en: '' },
    { ja: '<span class="A">両者が釣り合う点</span>はないことがあり、近似するだけでも難しい。', en: '' },
    { ja: '<span class="B">勾配法で x を動かし、貪欲法で集合を選び直す</span>ことを繰り返し、x の平均を答えにする。', en: '' },
    { ja: '件数の制約なら、<span class="B">比 1−1/e</span> まで近似できる。計算を軽くすると比は 1/2 になる。', en: '' },
    { ja: '保証がつくのは x の最悪の損失で、選んだ集合の良さではない。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40], PX = 690;
  var X = function (x) { return 110 + x * 470; }, Y = function (v) { return 430 - v * 300; };
  var RUN = (function () { var x = .92, r = []; for (var t = 0; t < 14; t++) { r.push(x); x += (x >= .5 ? -1 : 1) * .14 / Math.sqrt(1 + t / 3); } return r; })();

  function axes(g) {
    el('path', { d: 'M110 110 V430 H600', stroke: C.ink, 'stroke-width': 1.5, fill: 'none' }, g);
    T(g, 110, 92, '損失', { 'font-size': 16, 'text-anchor': 'middle' });
    [0, .5, 1].forEach(function (v) { T(g, X(v), 456, String(v), { 'font-size': 15, 'text-anchor': 'middle', fill: C.muted }); T(g, 98, Y(v) + 5, String(v), { 'font-size': 15, 'text-anchor': 'end', fill: C.muted }); });
    T(g, 345, 484, 'x', { 'font-size': 17, 'text-anchor': 'middle' });
  }
  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // scene 1: slider, then the opponent picks a set
    var g1 = S.g[0];
    T(g1, 70, 90, '① こちらが x を決める', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    el('line', { x1: 90, x2: 590, y1: 140, y2: 140, stroke: C.hair, 'stroke-width': 10, 'stroke-linecap': 'round' }, g1);
    S.k1 = el('circle', { cx: 340, cy: 140, r: 16, fill: C.b }, g1);
    S.o1 = el('g', {}, g1);
    T(S.o1, 70, 230, '② 相手が x を見て、集合 S を選ぶ', { 'font-size': 17, 'font-weight': 600, fill: C.a });
    S.i1 = [];
    for (var i = 0; i < 10; i++) S.i1.push(el('rect', { x: 90 + (i % 5) * 104, y: 262 + Math.floor(i / 5) * 90, width: 84, height: 70, rx: 10, fill: '#fff', stroke: C.hair, 'stroke-width': 2 }, S.o1));
    S.p1 = TZ.panel(g1, PX, 150, '損失 f(x, S)', C.ink, [['x について凸', 16, C.b, 600], ['S について劣モジュラ', 16, C.a, 600], null, ['要素を足す効果は、', 16, C.muted], ['選んだ数が多いほど', 16, C.muted], ['小さくなる', 16, C.muted], null, ['こちらは最悪の損失を', 16], ['最小にしたい', 16]]);
    TZ.note(g1, '模式図');

    // scene 2: toy without a saddle point
    var g2 = S.g[1];
    axes(g2);
    S.s2 = [['M' + X(0) + ' ' + Y(0) + ' L' + X(1) + ' ' + Y(1), '要素1を固定', 0.86], ['M' + X(0) + ' ' + Y(1) + ' L' + X(1) + ' ' + Y(0), '要素2を固定', 0.14]].map(function (r, j) {
      var g = el('g', {}, g2);
      el('path', { d: r[0], stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '8 6', fill: 'none' }, g);
      T(g, j ? X(.80) : X(.20), Y(.02) - 6, r[1], { 'font-size': 16, fill: C.a, 'text-anchor': 'middle' });
      return g;
    });
    S.v2 = el('g', {}, g2);
    el('path', { d: 'M' + X(0) + ' ' + Y(1) + ' L' + X(.5) + ' ' + Y(.5) + ' L' + X(1) + ' ' + Y(1), stroke: C.b, 'stroke-width': 5, fill: 'none' }, S.v2);
    el('circle', { cx: X(.5), cy: Y(.5), r: 10, fill: C.b }, S.v2);
    T(S.v2, X(.5), Y(.9), '最悪の損失の最小値 0.5', { 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle', fill: C.b });
    S.p2 = TZ.panel(g2, PX, 150, '集合を先に固定すると', C.a, [['x を合わせられて', 16], ['損失は 0 になる', 16]]);
    S.q2 = TZ.panel(g2, PX, 270, 'x を先に決めると', C.b, [['最悪でも 0.5 で済む', 16], null, ['0 と 0.5 が違うので、', 16], ['釣り合う点はない', 16]]);
    TZ.note(g2, '小さな例による模式図');

    // scene 3: GG on the toy
    var g3 = S.g[2];
    axes(g3);
    el('path', { d: 'M' + X(0) + ' ' + Y(1) + ' L' + X(.5) + ' ' + Y(.5) + ' L' + X(1) + ' ' + Y(1), stroke: C.gray, 'stroke-width': 4, fill: 'none' }, g3);
    S.d3 = RUN.map(function (x) { return el('circle', { cx: X(x), cy: Y(Math.max(x, 1 - x)), r: 8, fill: C.b, 'fill-opacity': 0.75 }, g3); });
    var av = RUN.reduce(function (a, b) { return a + b; }, 0) / RUN.length;
    S.a3 = el('g', {}, g3);
    el('line', { x1: X(av), x2: X(av), y1: Y(Math.max(av, 1 - av)) + 6, y2: 430, stroke: C.b, 'stroke-width': 2.5, 'stroke-dasharray': '5 5' }, S.a3);
    T(S.a3, X(av) + 12, 410, 'x の平均', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 150, 'Gradient Greedy', C.b, [['1. 今の集合での損失が', 16], ['減る向きに x を動かす', 16], null, ['2. 新しい x に対して、', 16], ['貪欲法で集合を選ぶ', 16]]);
    S.t3 = el('text', { x: PX, y: 360, 'font-size': 20, 'font-weight': 700, fill: C.b }, g3);
    S.u3 = el('text', { x: PX, y: 392, 'font-size': 16, fill: C.a, 'font-weight': 600 }, g3);
    TZ.note(g3, '小さな例での計算');

    // scene 4: Table 1
    var g4 = S.g[3], cols = [80, 230, 400, 560];
    ['方法', '比 α', '反復回数', '1反復の f の計算'].forEach(function (h, j) { T(g4, cols[j], 90, h, { 'font-size': 16, 'font-weight': 600, fill: C.muted }); });
    el('line', { x1: 70, x2: 890, y1: 106, y2: 106, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.r4 = [['GG', '1−1/e', 'O(1/ε²)', 'nk 回'], ['EGG', '1−1/e', 'O(1/ε²)', '2nk 回'], ['GRG', '1/2', 'O(1/ε²)', 'n + k 回'], ['EGRG', '1/2', 'O(1/ε²)', '2(n + k) 回'], ['EGCE', '1/2', 'O(1/ε)', '（緩めた関数の勾配）']].map(function (r, j) {
      var g = el('g', {}, g4), y = 150 + j * 68;
      r.forEach(function (c, m) { T(g, cols[m], y, c, { 'font-size': m ? 20 : 19, 'font-weight': m < 2 ? 700 : 500, fill: m === 1 ? C.b : C.ink }); });
      el('line', { x1: 70, x2: 890, y1: y + 24, y2: y + 24, stroke: C.hair, 'stroke-width': 1.2 }, g);
      return g;
    });
    TZ.note(g4, '論文の Table 1 から（k 件までの制約。n は候補の数）');

    TZ.title(S.g[4], {
      cards: [['件数の制約での近似', '比 1−1/e、これより上は困難'], ['集合を先に選ぶ逆の問題', '件数を超えた和集合に保証']],
      venue: 'AISTATS 2022', title: ['Minimax Optimization:', 'The Case of Convex-Submodular'], tsize: 32,
      sub: '凸関数と劣モジュラ関数が組み合わさるミニマックス最適化', authors: ['Arman Adibi, Aryan Mokhtari, Hamed Hassani'], url: 'proceedings.mlr.press/v151/adibi22a.html'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.k1.setAttribute('cx', 340 + 150 * Math.sin(Math.min(t, 3) * 1.6));
    S.o1.setAttribute('opacity', seg(t, 3, 3.6));
    S.i1.forEach(function (r, i) { var on = [1, 4, 7].indexOf(i); var k = on >= 0 && t > 3.8 + on * 0.5; r.setAttribute('fill', k ? C.a : '#fff'); r.setAttribute('stroke', k ? C.a : C.hair); });
    S.p1.setAttribute('opacity', seg(t, 1, 1.8));
    S.s2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.8 + i * 0.7, 9.4 + i * 0.7)); });
    S.p2.setAttribute('opacity', seg(t, 10, 10.8)); S.v2.setAttribute('opacity', seg(t, 11.4, 12.2)); S.q2.setAttribute('opacity', seg(t, 12.2, 13));
    var n = Math.max(0, Math.min(RUN.length, Math.floor((t - 16.8) / 0.32) + 1));
    S.d3.forEach(function (d, i) { d.setAttribute('opacity', i < n ? (i === n - 1 ? 1 : 0.55) : 0); });
    var c = Math.max(0, n - 1); S.t3.textContent = n ? '反復 ' + n : ''; S.u3.textContent = n ? '相手の選択：要素' + (RUN[c] >= 0.5 ? 1 : 2) : '';
    S.p3.setAttribute('opacity', seg(t, 16.6, 17.2)); S.a3.setAttribute('opacity', seg(t, 21.2, 21.8));
    S.r4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.8 + i * 0.6, 25.4 + i * 0.6)); });
  }
  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
