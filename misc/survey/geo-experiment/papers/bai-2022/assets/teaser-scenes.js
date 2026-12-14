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
// teaser-scenes.js — Yuehao Bai, Optimality of Matched-Pair Designs in Randomized Controlled Trials
// (American Economic Review 2022; read as arXiv 2206.07845v1). Unofficial explainer.
// Scenes 1-3 are schematics. Scene 4 bars are the averages in the paper's Table 2
// (MSE and standard error relative to no stratification, across 10 RCTs and 3 models).
// Colours: orange = original stratification / badly matched pairs; blue = pairs adjacent in g.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '半数を処置する層別ランダム化の中で、<span class="B">平均の差の MSE を最小にする層の作り方</span>を探す。', en: '' },
    { ja: '<span class="B">g(x) = E[Y(1)+Y(0) | X=x] で並べて隣どうしをペア</span>にすると、事後の偏りのばらつきが最小になる。', en: '' },
    { ja: 'どの層別もペア化設計の混合なので、<span class="B">最良のペア化設計より良くはならない</span>。', en: '' },
    { ja: '10本の RCT のデータでは、ベースラインの結果でペアにするだけで<span class="B">元の層別より MSE が平均 24% 下がる</span>。', en: '' },
    { ja: 'ペア化設計の最適性を、効果の異質性を許したまま任意の標本サイズで示す。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];

  // eight units on a g-axis (schematic)
  var GX = [110, 170, 290, 340, 470, 530, 660, 740];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: choices of stratification =====
    var g1 = S.g[0];
    var rows = [['層なし（1つの層）', [[0, 7]]], ['2つの層', [[0, 3], [4, 7]]], ['ペア（4つの層）', [[0, 1], [2, 3], [4, 5], [6, 7]]]];
    S.r1 = rows.map(function (r, i) {
      var g = el('g', {}, g1), y = 130 + i * 120;
      T(g, 60, y - 34, r[0], { 'font-size': 17, 'font-weight': 650, fill: C.ink });
      r[1].forEach(function (b) {
        el('rect', { x: GX[b[0]] - 24, y: y - 22, width: GX[b[1]] - GX[b[0]] + 48, height: 44, rx: 22, fill: 'none', stroke: i === 2 ? C.b : C.muted, 'stroke-width': 2 }, g);
      });
      GX.forEach(function (x, k) {
        var tr = (i === 0 ? [0, 2, 5, 7] : i === 1 ? [1, 2, 4, 7] : [0, 3, 5, 6]).indexOf(k) >= 0;
        el('circle', { cx: x, cy: y, r: 11, fill: tr ? C.b : '#fff', stroke: C.b, 'stroke-width': 2 }, g);
      });
      return g;
    });
    T(g1, 60, 500, '青 = 処置、白 = 対照。各層の半数をランダムに処置する（割当は一例）', { 'font-size': 15, fill: C.muted });
    TZ.note(g1, '模式図');

    // ===== scene 2: pair adjacent in g =====
    var g2 = S.g[1];
    var Y2 = 270;
    el('line', { x1: 70, x2: 800, y1: Y2, y2: Y2, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, 800, Y2 + 30, 'g(X)', { 'font-size': 16, fill: C.muted, 'text-anchor': 'end' });
    GX.forEach(function (x) { el('circle', { cx: x, cy: Y2, r: 10, fill: C.ink }, g2); });
    function arc(a, b, up, col) {
      var xa = GX[a], xb = GX[b], h = Math.min(150, 30 + (xb - xa) * 0.35);
      return el('path', { d: 'M' + xa + ' ' + (Y2 + (up ? -14 : 14)) + ' Q' + ((xa + xb) / 2) + ' ' + (Y2 + (up ? -h : h)) + ' ' + xb + ' ' + (Y2 + (up ? -14 : 14)),
        fill: 'none', stroke: col, 'stroke-width': 3.5, 'stroke-dasharray': 900, 'stroke-dashoffset': 900 }, g2);
    }
    S.good2 = [[0, 1], [2, 3], [4, 5], [6, 7]].map(function (p) { return arc(p[0], p[1], true, C.b); });
    S.bad2 = [[0, 4], [1, 7], [2, 6], [3, 5]].map(function (p) { return arc(p[0], p[1], false, C.a); });
    S.t2a = T(g2, 70, 120, '隣どうし：ペア内の g の差が小さい', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    S.t2b = T(g2, 70, 470, '離れた単位どうし：差が大きい', { 'font-size': 16, 'font-weight': 600, fill: C.a });
    S.p2 = TZ.panel(g2, 830, 200, null, null, [['V(λ) ∝', 16, C.ink, 600], ['Σ (ペア内の', 15], ['　g の差)²', 15]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: any stratification is a mixture of pair designs =====
    var g3 = S.g[2];
    function four(g, x0, y0, pairs, col, lab) {
      var xs = [x0, x0 + 50, x0 + 100, x0 + 150];
      if (pairs) pairs.forEach(function (p) {
        el('path', { d: 'M' + xs[p[0]] + ' ' + (y0 - 12) + ' Q' + ((xs[p[0]] + xs[p[1]]) / 2) + ' ' + (y0 - 30 - (p[1] - p[0]) * 18) + ' ' + xs[p[1]] + ' ' + (y0 - 12), fill: 'none', stroke: col, 'stroke-width': 3 }, g);
      });
      else el('rect', { x: x0 - 22, y: y0 - 22, width: 194, height: 44, rx: 22, fill: 'none', stroke: col, 'stroke-width': 2.2 }, g);
      xs.forEach(function (x, k) { el('circle', { cx: x, cy: y0, r: 10, fill: C.ink }, g); T(g, x, y0 + 32, String(k + 1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }); });
      T(g, x0 + 75, y0 + 64, lab, { 'font-size': 15, fill: col, 'text-anchor': 'middle', 'font-weight': 600 });
    }
    S.m3 = [];
    var gA = el('g', {}, g3); four(gA, 370, 140, null, C.a, '4単位を1つの層にして2単位を処置'); S.m3.push(gA);
    var gE = el('g', {}, g3); T(gE, 480, 260, '＝ 次の3つを 1/3 ずつの確率で選ぶ', { 'font-size': 17, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }); S.m3.push(gE);
    [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]].forEach(function (pp, i) {
      var g = el('g', {}, g3); four(g, 110 + i * 290, 370, pp, C.b, 'ペア化設計 ' + (i + 1)); S.m3.push(g);
    });
    S.t3 = T(g3, 480, 500, '混合の MSE ≥ 最良のペア化設計の MSE', { 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    TZ.note(g3, '補題2.2 の例');

    // ===== scene 4: simulation (Table 2) =====
    var g4 = S.g[3];
    T(g4, 80, 60, '層別しない場合に対する比（10本の RCT・3モデルの平均、表2）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    S.b4 = TZ.pairs(g4, { x0: 360, x1: 820, v0: 0, v1: 1.1, y0: 100, rowH: 84, t0: 25.0, dt: 0.9, ticks: [0, 0.5, 1],
      rows: [{ label: '元の論文の層別', a: 1.007, b: 0.980, la: 'MSE 1.007', lb: '標準誤差 0.980' },
             { label: 'ベースラインでペア', a: 0.762, b: 0.886, la: 'MSE 0.762', lb: '標準誤差 0.886' },
             { label: '全共変量で4単位の組', a: 0.695, b: 0.828, la: 'MSE 0.695', lb: '標準誤差 0.828' },
             { label: '全共変量でペア', a: 0.549, b: 0.870, la: 'MSE 0.549', lb: '標準誤差 0.870' }] });
    T(g4, 360, 500, '橙 = MSE の比、青 = 標準誤差の比（adj の検定）', { 'font-size': 14, fill: C.muted });
    TZ.note(g4, '論文の表2の値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['最適な層別', 'g で並べて隣どうしをペア'], ['元の層別に対する MSE', '平均 24% 減（最大 56%）']],
      venue: 'AMERICAN ECONOMIC REVIEW 2022', title: ['Optimality of Matched-Pair Designs', 'in Randomized Controlled Trials'], tsize: 30,
      sub: 'ランダム化比較試験におけるマッチドペア設計の最適性',
      authors: ['Yuehao Bai'], url: 'doi.org/10.1257/aer.20201856'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.r1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.8 + i * 1.6, 1.6 + i * 1.6)); });
    S.good2.forEach(function (p, i) { p.setAttribute('stroke-dashoffset', 900 * (1 - seg(t, 9.0 + i * 0.4, 10.0 + i * 0.4))); });
    S.t2a.setAttribute('opacity', seg(t, 9.6, 10.2));
    S.bad2.forEach(function (p, i) { p.setAttribute('stroke-dashoffset', 900 * (1 - seg(t, 11.4 + i * 0.4, 12.4 + i * 0.4))); });
    S.t2b.setAttribute('opacity', seg(t, 12.0, 12.6));
    S.p2.setAttribute('opacity', seg(t, 13.4, 14.0));
    S.m3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.8 + i * 0.9, 17.4 + i * 0.9)); });
    S.t3.setAttribute('opacity', seg(t, 21.4, 22.0));
    TZ.renderBars(S.b4, t);
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
