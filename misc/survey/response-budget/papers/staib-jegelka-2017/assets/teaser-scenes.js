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
// teaser-scenes.js — Staib & Jegelka, Robust Budget Allocation via Continuous Submodular Functions (ICML 2017).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図). Scene 4 shows the sizes of the Yahoo!
// instance and the typical 100–500 gap stated in the text of the paper.
// Colours: orange = nominal allocation (plug-in estimates); blue = robust allocation.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'チャネルに予算を配り、顧客に影響する人数の期待値を最大にする。<span class="A">確率は推定値</span>を使う。', en: '' },
    { ja: '影響の確率は推定値で、外れると、推定値を信じた配分は期待人数を落としうる。', en: '' },
    { ja: '信頼集合の中で敵が最悪の確率を選ぶとして、<span class="B">最悪の期待人数を最大にする配分</span>を求める。', en: '' },
    { ja: 'Yahoo! の入札データでは、2つの配分の期待人数の差は典型的に 100〜500 人だった。', en: '' },
    { ja: '内側の最小化が連続劣モジュラになることを使い、頑健な予算配分を保証つきで解いた。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690, CHX = 200, PPX = 520;
  var NC = 4, NP = 6;
  var EDGES = [[0, 0], [0, 1], [0, 2], [1, 1], [1, 3], [2, 2], [2, 3], [2, 4], [3, 4], [3, 5], [1, 5], [0, 4]];
  var NOM = [0.55, 0.1, 0.3, 0.05], ROB = [0.3, 0.25, 0.25, 0.2];

  function cy(i) { return 140 + i * 95; }
  function py(j) { return 110 + j * 66; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    function graph(g, edgeCol) {
      var es = EDGES.map(function (e) {
        return el('line', { x1: CHX + 24, y1: cy(e[0]), x2: PPX - 18, y2: py(e[1]), stroke: edgeCol, 'stroke-width': 2 }, g);
      });
      for (var i = 0; i < NC; i++) {
        el('rect', { x: CHX - 24, y: cy(i) - 20, width: 48, height: 40, rx: 8, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g);
        T(g, CHX, cy(i) + 6, 'S' + (i + 1), { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
      }
      for (var j = 0; j < NP; j++) el('circle', { cx: PPX, cy: py(j), r: 16, fill: C.panel, stroke: C.muted, 'stroke-width': 1.4 }, g);
      T(g, CHX, 90, 'チャネル', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
      T(g, PPX, 70, '顧客', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
      return es;
    }
    function budget(g, shares, col) {
      return shares.map(function (s, i) {
        return el('rect', { x: CHX - 34 - s * 200, y: cy(i) - 10, width: s * 200, height: 20, rx: 3, fill: col }, g);
      });
    }

    // ===== scene 1 =====
    var g1 = S.g[0];
    graph(g1, C.gray);
    S.b1 = budget(g1, NOM, C.a);
    T(g1, 70, 500, '左の棒 = チャネルへの予算 y(s)', { 'font-size': 15, fill: C.muted });
    S.p1 = TZ.panel(g1, PX, 140, '予算配分', C.a, [['辺 (s, t) に影響の確率 p', 15], ['I(y) = 影響する人数の', 15], ['期待値', 15], null, ['名目：推定した p を', 15, C.muted], ['そのまま使う', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    S.e2 = graph(g2, C.gray);
    budget(g2, NOM, C.a);
    S.p2 = TZ.panel(g2, PX, 140, '推定の不確かさ', C.a, [['各辺の観測は少なく、', 15], ['p はベータ事後分布で', 15], ['表される', 15], null, ['推定値を信じた配分は、', 15, C.muted], ['外れると成果を落としうる', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3 =====
    var g3 = S.g[2];
    S.e3 = graph(g3, C.gray);
    S.b3 = budget(g3, NOM, C.b);
    S.p3 = TZ.panel(g3, PX, 140, 'max_y min_x I(y; x)', C.b, [['x = 1 − p（失敗確率）', 15], ['x は楕円体や D ノルムの', 15], ['信頼集合の中で最悪に', 15], null, ['I は x について', 15, C.ink, 600], ['連続劣モジュラ', 15, C.ink, 600]]);
    TZ.note(g3, '模式図');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 70, 'Yahoo! Webscope の入札データ（論文の本文の値）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var cards = [['チャネル（検索語）', '1,000'], ['顧客（広告主）', '10,475'], ['辺（入札）', '5 万以上']];
    S.c4 = cards.map(function (c, i) {
      var g = el('g', {}, g4), x = 70 + i * 200;
      el('rect', { x: x, y: 110, width: 180, height: 90, rx: 12, fill: C.panel }, g);
      T(g, x + 90, 145, c[0], { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
      T(g, x + 90, 182, c[1], { 'font-size': 24, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
      return g;
    });
    S.r4 = el('g', {}, g4);
    el('rect', { x: 70, y: 250, width: 580, height: 130, rx: 14, fill: C.bsoft }, S.r4);
    T(S.r4, 360, 300, '名目の配分と頑健な配分の、影響する人数の期待値の差', { 'font-size': 16, fill: C.b, 'text-anchor': 'middle' });
    T(S.r4, 360, 350, '典型的に 100〜500 人', { 'font-size': 30, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(g4, 70, 430, '確率 p は [0, 0.4] の一様分布から作り、入札の回数から推定値を作った', { 'font-size': 15, fill: C.muted });
    TZ.note(g4, '論文の本文の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['Yahoo! データでの差', '100〜500 人'], ['近似の保証', '加法誤差 2G 以内']],
      venue: 'ICML 2017', title: ['Robust Budget Allocation via', 'Continuous Submodular Functions'], tsize: 30,
      sub: '連続劣モジュラ関数による頑健な予算配分', authors: ['Matthew Staib, Stefanie Jegelka'], url: 'proceedings.mlr.press/v70/staib17a.html'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.b1.forEach(function (r, i) { r.setAttribute('opacity', seg(t, 1.0 + i * 0.5, 1.6 + i * 0.5)); });
    S.p1.setAttribute('opacity', seg(t, 3.6, 4.4));
    S.e2.forEach(function (e, i) {
      var w = 0.5 + 0.5 * Math.sin((t - 8) * 2.2 + i * 1.7);
      e.setAttribute('stroke', t > 9 ? H.mix('#CBD2DC', '#C2410C', w * seg(t, 9, 10)) : '#CBD2DC');
      e.setAttribute('stroke-width', 1.5 + 2.5 * w * seg(t, 9, 10));
    });
    S.p2.setAttribute('opacity', seg(t, 10.6, 11.4));
    var k = seg(t, 18.0, 20.5);
    S.b3.forEach(function (r, i) { var s = NOM[i] + (ROB[i] - NOM[i]) * k; r.setAttribute('width', s * 200); r.setAttribute('x', 200 - 34 - s * 200); });
    S.e3.forEach(function (e, i) { var w = (i % 3 === 0) ? 1 : 0; e.setAttribute('stroke', H.mix('#CBD2DC', '#C2410C', w * seg(t, 17, 18))); e.setAttribute('stroke-dasharray', w ? '6 5' : 'none'); });
    S.p3.setAttribute('opacity', seg(t, 17.4, 18.2));
    S.c4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.6 + i * 0.6, 25.2 + i * 0.6)); });
    S.r4.setAttribute('opacity', seg(t, 27.0, 27.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
