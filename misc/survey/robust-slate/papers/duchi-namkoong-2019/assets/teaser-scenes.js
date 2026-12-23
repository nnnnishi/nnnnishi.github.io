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
// teaser-scenes.js — Duchi & Namkoong, Variance-based Regularization with Convex Objectives (JMLR 2019).
// Unofficial explainer. Scenes 1-3 use the median example of Section 3.3 with a hand-made sample of 20 points
// (11 ones, 1 zero, 8 minus-ones); every value is computed from the paper's formula. Scene 4: Table 3 (test columns).
// Orange = empirical risk minimization; blue = robustly regularized risk.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg, T = TZ.T;
  var CAPTIONS = [
    { ja: '真の分布は左右対称でも、手元の<span class="A">標本</span>は偶然どちらかに偏る。', en: '' },
    { ja: '<span class="A">標本平均を最小にする</span>と、偏りにつられて真の最適解から大きく外れることがある。', en: '' },
    { ja: '<span class="B">重みをずらした最悪の平均</span>には分散の罰則が入り、最小の位置が真の最適解に戻る。', en: '' },
    { ja: '分類の実験では、<span class="B">備えを強めるほど</span>まれなクラスの誤りが減った。', en: '' },
    { ja: '分散の罰則を凸な形で入れ、偏りと分散を自動で釣り合わせる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40], PX = 690;
  var NS = [8, 1, 11], VAL = [-1, 0, 1], N = 20;
  function stat(th) {
    var m = 0, q = 0;
    VAL.forEach(function (x, k) { var z = Math.abs(th - x) - Math.abs(x); m += NS[k] * z / N; q += NS[k] * z * z / N; });
    return { m: m, v: Math.max(0, q - m * m) };
  }
  function rob(th, rho) { var s = stat(th); return s.m + Math.sqrt(2 * rho * s.v / N); }
  var X = function (t) { return 110 + (t + 1) * 250; }, Y = function (v) { return 360 - v * 480; };

  function axes(g) {
    [0, 0.2, 0.4].forEach(function (v) {
      el('line', { x1: 100, x2: 620, y1: Y(v), y2: Y(v), stroke: v ? C.hair : C.ink, 'stroke-width': 1.5 }, g);
      T(g, 90, Y(v) + 6, v.toFixed(1), { 'font-size': 16, 'text-anchor': 'end', fill: C.muted });
    });
    [-1, 0, 1].forEach(function (t) { T(g, X(t), 460, 'θ = ' + String(t).replace('-', '−'), { 'font-size': 17, 'text-anchor': 'middle' }); });
    el('line', { x1: X(0), x2: X(0), y1: 110, y2: 432, stroke: C.muted, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' }, g);
    T(g, X(0), 98, '真の最適解', { 'font-size': 16, 'text-anchor': 'middle', fill: C.muted });
  }
  function pts(f) { return [-1, 0, 1].map(function (t) { return X(t) + ',' + Y(f(t)); }).join(' '); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // scene 1: 20 draws from a symmetric three-point distribution
    var g1 = S.g[0]; S.c1 = [];
    T(g1, 70, 76, '標本 20 個の値', { 'font-size': 17, 'font-weight': 600 });
    el('line', { x1: 80, x2: 620, y1: 430, y2: 430, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    VAL.forEach(function (x, k) {
      var cx = 160 + k * 190;
      T(g1, cx, 460, '値 ' + String(x).replace('-', '−'), { 'font-size': 18, 'text-anchor': 'middle' });
      for (var j = 0; j < NS[k]; j++)
        S.c1.push({ e: el('circle', { cx: cx + (j % 2 ? 21 : -21) * (NS[k] > 1 ? 1 : 0), cy: 406 - Math.floor(j / 2) * 44, r: 17, fill: C.a }, g1), k: k, j: j });
      T(g1, cx, 406 - Math.ceil(NS[k] / 2) * 44 + 8, NS[k] + ' 個', { 'font-size': 18, 'font-weight': 650, 'text-anchor': 'middle', fill: C.a });
    });
    S.o1 = S.c1.map(function (c, i) { return (i * 7) % 20; });
    S.p1 = TZ.panel(g1, PX, 150, '中央値を求める', C.a, [['真の分布では、', 16], ['1 と −1 の確率は同じ。', 16], ['真の最適解は 0', 16], null, ['この標本では、1 が', 16, C.muted], ['半分を超えた', 16, C.muted]]);
    TZ.note(g1, '論文の 3.3 節の例に、解説者が作った標本を入れた');

    // scene 2: the sample average
    var g2 = S.g[1];
    T(g2, 50, 62, '標本平均（損失）', { 'font-size': 17, 'font-weight': 600, fill: C.a }); axes(g2);
    S.l2 = el('polyline', { points: pts(function (t) { return stat(t).m; }), fill: 'none', stroke: C.a, 'stroke-width': 4 }, g2);
    S.d2 = el('circle', { r: 11, fill: C.a }, g2);
    S.p2 = TZ.panel(g2, PX, 160, '経験リスク最小化', C.a, [['標本平均が最小に', 16], ['なるのは θ = 1', 16], null, ['1 がわずかに多い', 16, C.muted], ['だけで、端の値まで', 16, C.muted], ['動いてしまう', 16, C.muted]]);
    TZ.note(g2, '標本 20 個の数値例による計算');

    // scene 3: robust risk as rho grows
    var g3 = S.g[2];
    T(g3, 50, 62, '最悪の平均（損失）', { 'font-size': 17, 'font-weight': 600, fill: C.b }); axes(g3);
    el('polyline', { points: pts(function (t) { return stat(t).m; }), fill: 'none', stroke: C.a, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, g3);
    S.l3 = el('polyline', { fill: 'none', stroke: C.b, 'stroke-width': 4 }, g3);
    S.d3 = el('circle', { r: 11, fill: C.b }, g3);
    T(g3, PX, 130, '備えの強さ ρ', { 'font-size': 17 });
    S.q3 = el('text', { x: PX, y: 170, 'font-size': 32, 'font-weight': 700, fill: C.b }, g3);
    T(g3, PX, 220, '最小になる θ', { 'font-size': 17 });
    S.e3 = el('text', { x: PX, y: 260, 'font-size': 32, 'font-weight': 700, fill: C.b }, g3);
    S.p3 = TZ.panel(g3, PX, 316, '', C.b, [['θ = 0 では損失が', 16], ['どの標本でも同じで、', 16], ['分散が 0 になる', 16], null, ['破線は標本平均', 16, C.a]]);
    TZ.note(g3, '標本 20 個の数値例による計算');

    // scene 4: Table 3 test columns
    var g4 = S.g[3];
    T(g4, 60, 66, 'HIV-1 の分類：テストデータの誤り率（%）', { 'font-size': 17, 'font-weight': 600 });
    T(g4, 170, 104, 'まれなクラス', { 'font-size': 16, 'font-weight': 600 });
    T(g4, 170, 314, '多いクラス', { 'font-size': 16, 'font-weight': 600 });
    S.b4 = [];
    [[['ERM', 18.79, '18.79'], ['ρ = 100', 17.04, '17.04'], ['ρ = 1000', 16.33, '16.33'], ['ρ = 10000', 14.65, '14.65']],
     [['ERM', 3.17, '3.17'], ['ρ = 100', 3.02, '3.02'], ['ρ = 1000', 3.2, '3.2'], ['ρ = 10000', 3.32, '3.32']]].forEach(function (rows, k) {
      rows.forEach(function (r, i) {
        var g = el('g', {}, g4), y = 116 + k * 210 + i * 40, col = i ? C.b : C.a, w = r[1] * 21;
        T(g, 158, y + 21, r[0], { 'font-size': 16, 'text-anchor': 'end' });
        var b = el('rect', { x: 170, y: y, width: 0, height: 30, rx: 4, fill: col }, g);
        T(g, 170 + w + 10, y + 22, r[2], { 'font-size': 18, 'font-weight': 700, fill: col });
        S.b4.push({ g: g, b: b, w: w, t0: 24.8 + i * 0.7 + k * 0.3 });
      });
    });
    S.p4 = TZ.panel(g4, PX, 150, '難しい側が良くなる', C.b, [['まれなクラスの誤りは', 16], ['大きく減り、多い', 16], ['クラスの変化は小さい', 16], null, ['6,590 件のうち、', 16, C.muted], ['まれなクラスは', 16, C.muted], ['1,360 件', 16, C.muted]]);
    TZ.note(g4, '論文の Table 3 の値から作図');

    TZ.title(S.g[4], {
      cards: [['もとの損失が凸なら', '目的関数も凸のまま'], ['標本の分散が十分大きければ', '標準偏差の罰則と一致']],
      venue: 'JMLR 2019', title: ['Variance-based Regularization', 'with Convex Objectives'],
      sub: '凸な目的関数による、分散にもとづく正則化', authors: ['John Duchi, Hongseok Namkoong'], url: 'jmlr.org/papers/v20/17-750.html'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.c1.forEach(function (c, i) { c.e.setAttribute('opacity', seg(t, 0.6 + S.o1[i] * 0.14, 0.9 + S.o1[i] * 0.14)); });
    S.p1.setAttribute('opacity', seg(t, 3.6, 4.4));
    var th = seg(t, 9.4, 11.6);
    S.d2.setAttribute('cx', X(th)); S.d2.setAttribute('cy', Y(stat(th).m));
    S.p2.setAttribute('opacity', seg(t, 11.4, 12.2));
    var rho = H.ease(H.clamp((t - 17.2) / 4.6)), at = rob(1, rho) < 0 ? 1 : 0;
    S.l3.setAttribute('points', pts(function (x) { return rob(x, rho); }));
    S.d3.setAttribute('cx', X(at)); S.d3.setAttribute('cy', Y(rob(at, rho)));
    S.q3.textContent = rho.toFixed(2); S.e3.textContent = String(at);
    S.p3.setAttribute('opacity', seg(t, 19, 19.8));
    S.b4.forEach(function (r) { r.g.setAttribute('opacity', seg(t, r.t0, r.t0 + 0.4)); r.b.setAttribute('width', r.w * seg(t, r.t0 + 0.1, r.t0 + 0.8)); });
    S.p4.setAttribute('opacity', seg(t, 28.2, 29));
  }
  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
