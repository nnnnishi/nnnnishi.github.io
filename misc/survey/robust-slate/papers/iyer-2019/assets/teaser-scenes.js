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
// teaser-scenes.js — Iyer, A Unified Framework of Constrained Robust Submodular Optimization with
// Applications (arXiv 1906.06393v2). Unofficial explainer.
// Scene 1 uses toy costs made for this page; scene 2 restates Problems 1-4; scene 3 is a one-dimensional
// schematic of majorization-minimization; scene 4 shows figures stated in Sections 6.2 and 6.3 of the paper.
// Colours: orange = optimising the average / upper bounds; blue = optimising the worst case.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">平均</span>がよい選び方でも、どれか1つの関数で大きく損をすることがある。', en: '' },
    { ja: '論文は<span class="B">最悪値をよくする</span>問題を、費用と価値、目的と制約の組み合わせで4つに整理した。', en: '' },
    { ja: '費用の関数を<span class="A">足し算で済む上界</span>に置き換えて解き、その結果から上界を作り直す。', en: '' },
    { ja: '簡単な上界の方法は近似比のよい方法と<span class="B">同程度の結果を短い時間で</span>出した。', en: '' },
    { ja: '最小化では制約を守れる。最大化の保証は予算を対数倍まで超えた集合につく。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  function build(svg) {
    var S = {};
    S.g = BOUNDS.slice(0, 5).map(function () { return el('g', {}, svg); });

    // ===== scene 1: average vs worst case (costs: lower is better) =====
    var g1 = S.g[0];
    S.s1 = [['選び方1', [2, 2, 9], '4.3', '9', C.a], ['選び方2', [5, 5, 6], '5.3', '6', C.b]].map(function (r, h) {
      var g = el('g', {}, g1), y = 70 + h * 226;
      T(g, 70, y + 12, r[0], { 'font-size': 18, 'font-weight': 650, fill: r[4] });
      T(g, 70, y + 56, '費用の平均', { 'font-size': 16, fill: C.muted });
      T(g, 180, y + 58, r[2], { 'font-size': 24, 'font-weight': h ? 400 : 700, fill: h ? C.ink : r[4] });
      T(g, 70, y + 104, '最悪の費用', { 'font-size': 16, fill: C.muted });
      T(g, 180, y + 108, r[3], { 'font-size': 34, 'font-weight': h ? 700 : 400, fill: h ? r[4] : C.ink });
      el('line', { x1: 290, x2: 640, y1: y + 150, y2: y + 150, stroke: C.ink, 'stroke-width': 1.5 }, g);
      var b = r[1].map(function (v, i) {
        T(g, 350 + i * 110, y + 176, '関数' + (i + 1), { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
        return { e: el('rect', { x: 318 + i * 110, y: y + 150, width: 64, height: 0, rx: 4, fill: i === 2 ? r[4] : C.gray }, g), v: v * 15, y: y + 150 };
      });
      return { g: g, b: b };
    });
    S.p1 = TZ.panel(g1, PX, 140, '費用は小さいほどよい', C.ink, [['平均では選び方1がよい', 16, C.a], null, ['最悪の費用では', 16, C.b], ['選び方2がよい', 16, C.b], null, ['関数はデータから作る。', 16, C.muted], ['どれが正しいかは', 16, C.muted], ['わからない', 16, C.muted]]);
    TZ.note(g1, '小さな数値例による模式図');

    // ===== scene 2: the four problems =====
    var g2 = S.g[1];
    T(g2, 240, 72, '費用を小さくする', { 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle', fill: C.ink });
    T(g2, 530, 72, '価値を大きくする', { 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle', fill: C.ink });
    S.q2 = [
      [104, 96, '問題1', '最悪の費用を最小に', '制約：経路、件数など'],
      [394, 96, '問題2', '最悪の価値を最大に', '制約：件数、予算など'],
      [104, 268, '問題3', '最悪の費用を最小に', '制約：価値の下限'],
      [394, 268, '問題4', '最悪の価値を最大に', '制約：費用の上限']
    ].map(function (q, i) {
      var g = el('g', {}, g2), old = i === 1;
      el('rect', { x: q[0], y: q[1], width: 272, height: 150, rx: 12, fill: old ? '#fff' : C.bsoft, stroke: old ? C.gray : C.b, 'stroke-width': 1.8 }, g);
      T(g, q[0] + 20, q[1] + 38, q[2], { 'font-size': 18, 'font-weight': 700, fill: old ? C.muted : C.b });
      T(g, q[0] + 20, q[1] + 78, q[3], { 'font-size': 18, fill: C.ink });
      T(g, q[0] + 20, q[1] + 112, q[4], { 'font-size': 16, fill: C.muted });
      return g;
    });
    S.k2 = el('g', {}, g2);
    el('path', { d: 'M240 424 V446 H530 V424', stroke: C.muted, 'stroke-width': 1.8, fill: 'none' }, S.k2);
    T(S.k2, 385, 472, '一方が解ければ、二分探索でもう一方も解ける', { 'font-size': 16, 'text-anchor': 'middle', fill: C.ink });
    S.p2 = TZ.panel(g2, PX + 15, 140, 'これまでの研究', C.ink, [['問題2に集中していた', 16], null, ['論文は青の3つにも', 16, C.b], ['近似の保証を与え、', 16, C.b], ['問題2では、予算が複数', 16, C.b], ['ある場合を加えた', 16, C.b]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: majorization-minimization in 1D (moves from right to left along a concave cost) =====
    var g3 = S.g[2];
    S.X = function (u) { return 90 + u * 540; }; S.Y = function (v) { return 420 - v * 300; };
    S.f = function (u) { return Math.sqrt(u); };
    el('path', { d: 'M90 420 H650 M90 420 V84', stroke: C.ink, 'stroke-width': 1.5, fill: 'none' }, g3);
    T(g3, 98, 78, '費用', { 'font-size': 16, fill: C.muted });
    T(g3, 370, 452, '選んだ量（集合を1次元で代用）', { 'font-size': 16, 'text-anchor': 'middle', fill: C.muted });
    var d = ''; for (var i = 0; i <= 120; i++) { var u = Math.pow(i / 120, 2); d += (i ? 'L' : 'M') + S.X(u).toFixed(1) + ' ' + S.Y(S.f(u)).toFixed(1); }
    el('rect', { x: 90, y: 84, width: S.X(0.16) - 90, height: 336, fill: C.panel }, g3);
    T(g3, 100, 112, '制約の外', { 'font-size': 15, fill: C.muted });
    el('path', { d: d, stroke: C.b, 'stroke-width': 3.5, fill: 'none' }, g3);
    T(g3, 520, 196, '費用の関数', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    S.l3 = el('line', { stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '8 6' }, g3);
    S.d3 = el('circle', { r: 9, fill: C.ink }, g3);
    S.t3 = [0, 1, 2].map(function (k) { return T(g3, 440, 342, ['上界を作る', '上界を最小にする', '上界を作り直す'][k], { 'font-size': 18, 'font-weight': 650, fill: k === 1 ? C.ink : C.a }); });
    S.p3 = TZ.panel(g3, PX, 140, '足し算の上界', C.a, [['いまの集合では費用と', 16], ['一致し、ほかでは', 16], ['費用以上になる', 16], null, ['要素ごとの和なので、', 16], ['既存の解き方が使える', 16], null, ['候補の関数が複数あれば', 16, C.muted], ['それぞれ上界に替え、', 16, C.muted], ['最大値を小さくする', 16, C.muted]]);
    TZ.note(g3, '模式図（関数が1つの場合）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    S.r4 = [
      ['音声データの選択（計算時間）', '100 件から選ぶ', [['約3分', '楕円体近似', C.a], ['約1.2秒', '足し算の上界', C.b]]],
      ['画像の対応点（正解率の差）', '最悪値を直接扱う方法の優位', [['約2〜5%', '1つの関数だけの方法、線形の方法と比べて', C.b]]]
    ].map(function (r, i) {
      var g = el('g', {}, g4), y = 84 + i * 206;
      T(g, 70, y, r[0], { 'font-size': 18, 'font-weight': 650, fill: C.ink });
      T(g, 70, y + 28, r[1], { 'font-size': 15, fill: C.muted });
      r[2].forEach(function (c, k) {
        T(g, 70 + k * 300, y + 92, c[0], { 'font-size': 40, 'font-weight': 700, fill: c[2] });
        T(g, 70 + k * 300, y + 124, c[1], { 'font-size': 16, fill: c[2] });
      });
      if (!i) el('line', { x1: 70, x2: 650, y1: y + 158, y2: y + 158, stroke: C.hair, 'stroke-width': 1.5 }, g);
      return g;
    });
    S.p4 = TZ.panel(g4, PX + 15, 140, '平均での代用との差', C.ink, [['平均で代用する方法も', 15], ['比べた3つの実験では、', 15], ['最悪値を直接扱うほうが', 15], ['どれも結果がよかった', 15], null, ['楕円体近似は理論の近似比', 15, C.muted], ['がよいが、結果は足し算の', 15, C.muted], ['上界と同程度だった', 15, C.muted]]);
    TZ.note(g4, '論文の 6.2 節と 6.3 節の本文の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['費用の最小化', '制約を守った1つの集合'], ['価値の最大化', '予算を対数倍まで超える']],
      venue: 'ARXIV 2019', title: ['A Unified Framework of Constrained Robust', 'Submodular Optimization with Applications'], tsize: 31,
      sub: '制約つきロバスト劣モジュラ最適化の統一的な枠組みと応用', authors: ['Rishabh Iyer'], url: 'arxiv.org/abs/1906.06393'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (s, r) {
      var a = 0.8 + r * 2;
      s.g.setAttribute('opacity', seg(t, a, a + 0.6));
      s.b.forEach(function (b, i) { var h = b.v * seg(t, a + 0.4 + i * 0.25, a + 1.1 + i * 0.25); b.e.setAttribute('height', h); b.e.setAttribute('y', b.y - h); });
    });
    S.p1.setAttribute('opacity', seg(t, 4.2, 5));
    S.q2.forEach(function (g, i) { var a = 8.7 + [1, 0, 1.6, 2.2][i]; g.setAttribute('opacity', seg(t, a, a + 0.6)); });
    S.k2.setAttribute('opacity', seg(t, 12, 12.6));
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));
    // scene 3: tangent at u; the minimiser over u >= 0.16 slides left, then a new tangent is drawn
    var u0 = 0.72, u1 = 0.16, slide = seg(t, 19.2, 20.6), re = seg(t, 21, 21.6);
    var base = u0 + (u1 - u0) * re, pt = u0 + (u1 - u0) * slide, sl = 0.5 / Math.sqrt(base);
    var L = function (u) { return S.f(base) + sl * (u - base); };
    var ue = Math.min(1, base + (1.08 - S.f(base)) / sl);
    S.l3.setAttribute('x1', S.X(0)); S.l3.setAttribute('y1', S.Y(L(0))); S.l3.setAttribute('x2', S.X(ue)); S.l3.setAttribute('y2', S.Y(L(ue)));
    S.l3.setAttribute('opacity', seg(t, 17.4, 18));
    S.d3.setAttribute('cx', S.X(pt)); S.d3.setAttribute('cy', S.Y(re > 0 ? S.f(pt) : L(pt)));
    S.t3[0].setAttribute('opacity', seg(t, 17.4, 18) * (1 - seg(t, 18.9, 19.2)));
    S.t3[1].setAttribute('opacity', seg(t, 19.2, 19.5) * (1 - seg(t, 20.7, 21)));
    S.t3[2].setAttribute('opacity', seg(t, 21, 21.3));
    S.p3.setAttribute('opacity', seg(t, 17, 17.8));
    S.r4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.9 + i * 1.6, 25.6 + i * 1.6)); });
    S.p4.setAttribute('opacity', seg(t, 28, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
