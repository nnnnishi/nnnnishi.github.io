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
// teaser-scenes.js — Tang & Yuan, Adaptive Robust Optimization with Nearly Submodular Structure
// (arXiv 1905.05339v3, 2019). Unofficial explainer.
// Scenes 1-3 use one toy example made for this page (item a hits target 1 or 2 with probability 1/2 each; b always
// hits target 1, c always hits target 2); scene 4 draws the ratios 1, 1/2 and (1-1/e)/2 stated in the paper.
// Colours: orange = adaptive policy; blue = non-adaptive randomized policy.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;
  var CAPTIONS = [
    { ja: '1件選んで<span class="A">結果を見てから次を決める</span>と、選び方を状況に合わせられる。', en: '' },
    { ja: '結果を見ずに集合を<span class="A">1つに決める</span>と、どちらかの的が外れやすくなる。', en: '' },
    { ja: '<span class="B">仮の結果をくじで引き</span>、それに合わせて選べば、2つの的の値がそろう。', en: '' },
    { ja: '報酬が劣モジュラなら、先に決める方策でも最良の適応的な方策の<span class="B">半分以上</span>に届く。', en: '' },
    { ja: '保証は<span class="B">集合を引くくじ</span>につく。引いた1つの集合への保証ではない。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  function item(g, x, y, s, col, r) {
    var q = el('g', {}, g);
    el('circle', { cx: x, cy: y, r: r || 26, fill: col }, q);
    T(q, x, y + 7, s, { 'font-size': 20, 'font-weight': 650, 'text-anchor': 'middle', fill: '#fff' });
    return q;
  }
  function box(g, x, y, w, s, col, soft) {
    var q = el('g', {}, g);
    el('rect', { x: x - w / 2, y: y - 22, width: w, height: 44, rx: 9, fill: soft, stroke: col, 'stroke-width': 1.6 }, q);
    T(q, x, y + 6, s, { 'font-size': 17, 'text-anchor': 'middle', fill: C.ink });
    return q;
  }
  function line(g, x1, y1, x2, y2, col) { return el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, 'stroke-width': 2.2 }, g); }
  // two bars: expected value of f1 and f2 (0..1), minimum highlighted
  function bars(g, x, y, h, v, col) {
    var mn = Math.min(v[0], v[1]);
    el('line', { x1: x - 10, x2: x + 190, y1: y, y2: y, stroke: C.ink, 'stroke-width': 1.5 }, g);
    return v.map(function (a, i) {
      T(g, x + 40 + i * 100, y + 26, '的' + (i + 1), { 'font-size': 16, 'text-anchor': 'middle', fill: C.ink });
      return { e: el('rect', { x: x + 8 + i * 100, y: y, width: 64, height: 0, rx: 4, fill: a === mn ? col : C.gray }, g), l: T(g, x + 40 + i * 100, y - a * h - 8, a === 1 ? '1' : String(a), { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'middle', fill: a === mn ? col : C.muted }), h: a * h, y: y };
    });
  }

  function build(svg) {
    var S = {};
    S.g = BOUNDS.slice(0, 5).map(function () { return el('g', {}, svg); });
    // scene 1: decision tree
    var g1 = S.g[0];
    T(g1, 70, 62, '1件目は a、2件目は b か c を選ぶ例', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.t1 = [el('g', {}, g1), el('g', {}, g1), el('g', {}, g1), el('g', {}, g1)];
    item(S.t1[0], 350, 116, 'a', C.a);
    [[200, '的1に当たった', 'c', 'c は必ず的2に当たる'], [500, '的2に当たった', 'b', 'b は必ず的1に当たる']].forEach(function (k) {
      line(S.t1[1], 350 + (k[0] < 350 ? -20 : 20), 134, k[0], 200, C.a);
      T(S.t1[1], k[0] < 350 ? 228 : 472, 158, '確率 1/2', { 'font-size': 15, 'text-anchor': 'middle', fill: C.muted });
      box(S.t1[1], k[0], 222, 176, k[1], C.a, '#FCEBDF');
      line(S.t1[2], k[0], 244, k[0], 292, C.a);
      item(S.t1[2], k[0], 318, k[2], C.a);
      T(S.t1[2], k[0], 372, k[3], { 'font-size': 16, 'text-anchor': 'middle', fill: C.ink });
    });
    T(S.t1[3], 350, 440, 'どちらの結果でも、2つの的の両方に当たる', { 'font-size': 18, 'font-weight': 650, 'text-anchor': 'middle', fill: C.a });
    S.p1 = TZ.panel(g1, PX, 140, '適応的な方策', C.a, [['選ぶと結果がわかり、', 16], ['それを見て次を決める', 16], null, ['起こりうる結果が増えると、', 16], ['結果ごとの次の手を', 16], ['決めておくのは大変になる', 16]]);
    TZ.note(g1, '解説者による数値例');
    // scene 2: one fixed set
    var g2 = S.g[1];
    T(g2, 70, 62, 'いつも a と b を選ぶ', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    item(g2, 110, 130, 'a', C.a); item(g2, 180, 130, 'b', C.a);
    T(g2, 230, 126, 'b は必ず的1に当たる', { 'font-size': 16, fill: C.ink });
    T(g2, 230, 152, '的2には、a が確率 1/2 で当たるだけ', { 'font-size': 16, fill: C.ink });
    T(g2, 230, 210, '当たる確率', { 'font-size': 16, fill: C.muted });
    S.b2 = bars(g2, 240, 430, 170, [1, 0.5], C.a);
    S.p2 = TZ.panel(g2, PX, 140, '最悪の値で評価する', C.a, [['どの的で評価されるかは', 16], ['わからないとする', 16], null, ['的1なら 1、的2なら 0.5', 16], ['最小値は 0.5', 18, C.a, 600], null, ['いつも a と c を選んでも、', 16, C.muted], ['的が入れ替わるだけで', 16, C.muted], ['最小値は同じになる', 16, C.muted]]);
    TZ.note(g2, '解説者による数値例');
    // scene 3: virtual draw
    var g3 = S.g[2];
    T(g3, 70, 62, 'a の結果を仮に引く（実際の結果は見ない）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.r3 = [['仮の結果が「的1」', 'c', 126], ['仮の結果が「的2」', 'b', 206]].map(function (k) {
      var q = el('g', {}, g3);
      box(q, 178, k[2], 200, k[0], C.b, C.bsoft);
      line(q, 282, k[2], 344, k[2], C.b);
      el('path', { d: 'M336 ' + (k[2] - 8) + ' L346 ' + k[2] + ' L336 ' + (k[2] + 8), stroke: C.b, 'stroke-width': 2.2, fill: 'none' }, q);
      item(q, 380, k[2], 'a', C.b); item(q, 444, k[2], k[1], C.b);
      T(q, 486, k[2] + 6, 'を選ぶ', { 'font-size': 16, fill: C.ink });
      return q;
    });
    T(g3, 230, 274, '当たる確率', { 'font-size': 16, fill: C.muted });
    S.b3 = bars(g3, 240, 444, 130, [0.75, 0.75], C.b);
    S.p3 = TZ.panel(g3, PX, 140, 'くじで先に決める', C.b, [['1. 結果を仮に引く', 16], ['2. 適応的な方策なら選ぶ', 16], ['　 はずの要素をまとめて', 16], ['　 選ぶ', 16], null, ['最小値は 0.5 から', 16], ['0.75 に上がる', 18, C.b, 600]]);
    TZ.note(g3, '解説者による数値例');
    // scene 4: ratios
    var g4 = S.g[3];
    T(g4, 70, 66, '期待値の最小値（最良の適応的な方策を 1 とする）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.b4 = [['最良の', '適応的な方策', 1, C.a, '1', 25], ['先に決める', '最良の方策', 0.5, C.b, '1/2 以上', 26.4], ['論文の', 'アルゴリズム', 0.5 * (1 - 1 / Math.E), C.b, '約 0.32 以上', 27.8]].map(function (k, i) {
      var y = 120 + i * 108;
      T(g4, 200, y + 24, k[0], { 'font-size': 16, 'text-anchor': 'end', fill: C.ink }); T(g4, 200, y + 48, k[1], { 'font-size': 16, 'text-anchor': 'end', fill: C.ink });
      return { e: el('rect', { x: 216, y: y, width: 0, height: 60, rx: 4, fill: k[3] }, g4), w: k[2] * 400, l: T(g4, 216 + k[2] * 400 + 12, y + 37, k[4], { 'font-size': 18, 'font-weight': 650, fill: k[3] }), t0: k[5] };
    });
    el('line', { x1: 216, x2: 216, y1: 104, y2: 412, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.p4 = TZ.panel(g4, PX, 140, '条件', C.b, [['報酬関数はすべて劣モジュラ', 16], ['要素の状態は互いに独立', 16], ['制約はマトロイド（件数の', 16], ['上限など）', 16], null, ['青の2本は保証の下限で、', 16, C.muted], ['実際の値ではない', 16, C.muted]]);
    TZ.note(g4, '論文の定理1・定理2 の比から作図');
    // scene 5
    TZ.title(S.g[4], {
      cards: [['適応の利点（劣モジュラの場合）', '2倍まで'], ['アルゴリズムの保証', '適応的な方策の (1−1/e)/2 倍']],
      venue: 'ARXIV 2019', title: ['Adaptive Robust Optimization', 'with Nearly Submodular Structure'], tsize: 32,
      sub: '劣モジュラに近い構造をもつ、適応的なロバスト最適化', authors: ['Shaojie Tang, Jing Yuan'], url: 'arxiv.org/abs/1905.05339'
    });
    return S;
  }

  function grow(bs, t, t0) { bs.forEach(function (b, i) { var h = b.h * seg(t, t0 + i * 0.4, t0 + 0.8 + i * 0.4); b.e.setAttribute('height', h); b.e.setAttribute('y', b.y - h); b.l.setAttribute('opacity', seg(t, t0 + 0.6 + i * 0.4, t0 + 1 + i * 0.4)); }); }
  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.t1.forEach(function (q, i) { q.setAttribute('opacity', seg(t, 0.7 + i * 1.1, 1.3 + i * 1.1)); });
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    grow(S.b2, t, 9.6); S.p2.setAttribute('opacity', seg(t, 11.4, 12.2));
    S.r3.forEach(function (q, i) { q.setAttribute('opacity', seg(t, 16.9 + i * 0.9, 17.5 + i * 0.9)); });
    grow(S.b3, t, 19); S.p3.setAttribute('opacity', seg(t, 17.4, 18.2));
    S.b4.forEach(function (b) { b.e.setAttribute('width', b.w * seg(t, b.t0, b.t0 + 0.8)); b.l.setAttribute('opacity', seg(t, b.t0 + 0.6, b.t0 + 1)); });
    S.p4.setAttribute('opacity', seg(t, 29, 29.8));
  }
  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
