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
// teaser-scenes.js — Feit & Berman, Test & Roll: Profit-Maximizing A/B Tests (Marketing Science 2019;
// read as arXiv 1811.00457, May 2019 version). Unofficial explainer.
// Scenes 1-2 are schematics (labelled 模式図). Scene 3 draws the paper's expected-profit formula for the website
// example (N = 100,000, mu = 0.68, sigma = 0.03, s = 0.466): it reproduces the table (n* = 2,284 -> 69,536;
// n = 18,468 -> 69,060). Scene 4 uses the regret column of the website table.
// Colours: orange = hypothesis-test sample size; blue = profit-maximising test & roll.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'A/B テストは、一部の顧客で2つの案を試し、<span class="B">残りの顧客に良かった方を展開する</span>。', en: '' },
    { ja: '<span class="A">仮説検定で決めた標本サイズは母集団の大きさを考えず</span>、劣る案を多くの人に見せる。', en: '' },
    { ja: 'テスト中と展開後の期待利益の合計を最大にすると、<span class="B">最適な標本は √N に比例する</span>。', en: '' },
    { ja: 'ウェブサイトの例では、標本は検定の約8分の1で、後悔は 0.91% から 0.22% に下がる。', en: '' },
    { ja: 'テストの規模は、検出力ではなく利益で決める。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 660;
  var NC = 20, NR = 10, CW = 26, GX = 70, GY = 150;   // 200 cells = the population

  function grid(g) {
    var cells = [];
    for (var k = 0; k < NC * NR; k++) {
      var c = k % NC, r = Math.floor(k / NC);
      cells.push(el('rect', { x: GX + c * CW, y: GY + r * CW, width: CW - 4, height: CW - 4, rx: 4, fill: '#fff', stroke: C.hair, 'stroke-width': 1.2 }, g));
    }
    T(g, GX, GY - 20, '母集団 N 人', { 'font-size': 15, fill: C.muted });
    return cells;
  }
  // cell k is in the test if its column < nTestCols; arms alternate by row parity
  function paint(cells, nTestCols, u, rollU, testA, testB) {
    cells.forEach(function (e, k) {
      var c = k % NC, r = Math.floor(k / NC);
      var inTest = c < nTestCols * u;
      var fill = '#fff', stroke = C.hair;
      if (inTest) { fill = r % 2 ? testB : testA; stroke = 'none'; }
      else if (rollU > 0) { fill = H.mix('#FFFFFF', '#7C9CE8', rollU); stroke = 'none'; }
      e.setAttribute('fill', fill); e.setAttribute('stroke', stroke);
    });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: test & roll =====
    var g1 = S.g[0];
    S.c1 = grid(g1);
    S.p1 = TZ.panel(g1, PX, 170, 'テストして展開', C.b, [['① 一部で案1と案2を試す', 15], ['② 残りに良かった方を展開', 15], null, ['テストを大きくすると', 15, C.muted], ['判断は正確になるが、', 15, C.muted], ['劣る案を見る人が増える', 15, C.muted]]);
    T(g1, GX, GY + NR * CW + 24, '黒・灰 = テストの案1・案2、薄い青 = 展開', { 'font-size': 14, fill: C.muted });
    TZ.note(g1, '模式図');

    // ===== scene 2: hypothesis-test size =====
    var g2 = S.g[1];
    S.c2 = grid(g2);
    S.p2 = TZ.panel(g2, PX, 160, '仮説検定の標本', C.a, [['n ∝ (z₁₋α/₂ + z_β)² · 2s² / d²', 15, C.ink, 600], ['N によらない', 15], null, ['ディスプレイ広告の例では', 15, C.muted], ['各群 478 万人と', 15, C.a, 600], ['母集団（100 万）を超える', 15, C.a, 600]]);
    TZ.note(g2, '模式図（数値は論文の表）');

    // ===== scene 3: profit curve =====
    var g3 = S.g[2];
    var N = 1e5, mu = 0.68, sg = 0.03, s = 0.466;
    function E(n) { return 2 * n * mu + (N - 2 * n) * (mu + Math.SQRT2 * sg * sg / (Math.sqrt(Math.PI) * Math.sqrt(2 * sg * sg + 2 * s * s / n))); }
    var X0 = 110, X1 = 590, Y0 = 430, Y1 = 120, NM = 25000, E0 = 68800, E1 = 69600;
    function px(n) { return X0 + n / NM * (X1 - X0); }
    function py(v) { return Y0 - (v - E0) / (E1 - E0) * (Y0 - Y1); }
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: X0, x2: X0, y1: Y0, y2: Y1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    [68800, 69000, 69200, 69400, 69600].forEach(function (v) {
      el('line', { x1: X0, x2: X1, y1: py(v), y2: py(v), stroke: C.hair }, g3);
      T(g3, X0 - 8, py(v) + 5, v.toLocaleString('en-US'), { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    });
    [0, 5000, 10000, 15000, 20000, 25000].forEach(function (n) { T(g3, px(n), Y0 + 22, n.toLocaleString('en-US'), { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' }); });
    T(g3, X1, Y0 + 46, '各群の標本サイズ n', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g3, X0 - 10, Y1 - 24, '期待コンバージョン（テスト＋展開）', { 'font-size': 15, fill: C.muted });
    var d = '';
    for (var k = 0; k <= 120; k++) { var n = 150 + (NM - 150) * k / 120; d += (k ? 'L' : 'M') + px(n).toFixed(1) + ' ' + py(E(n)).toFixed(1); }
    S.cv = el('path', { d: d, fill: 'none', stroke: C.ink, 'stroke-width': 3.5, 'stroke-dasharray': 1400, 'stroke-dashoffset': 1400 }, g3);
    S.mk = [[2284, C.b, 'Test & Roll 2,284', -16], [18468, C.a, '仮説検定 18,468', -16]].map(function (m) {
      var g = el('g', {}, g3);
      el('line', { x1: px(m[0]), x2: px(m[0]), y1: py(E(m[0])), y2: Y0, stroke: m[1], 'stroke-width': 2, 'stroke-dasharray': '5 4' }, g);
      el('circle', { cx: px(m[0]), cy: py(E(m[0])), r: 8, fill: m[1] }, g);
      T(g, px(m[0]) + 10, py(E(m[0])) + m[3], m[2], { 'font-size': 15, 'font-weight': 650, fill: m[1] });
      return g;
    });
    S.p3 = TZ.panel(g3, PX + 10, 160, '最適な標本', C.b, [['n* ≤ √N · s / (2σ)', 15, C.ink, 600], null, ['N = 100,000 のウェブ', 15], ['サイトの例で n* = 2,284', 15], null, ['大きすぎるテストは', 15, C.muted], ['展開できる人を減らす', 15, C.muted]]);
    TZ.note(g3, '論文の期待利益の式とウェブサイトの例の値から作図');

    // ===== scene 4: regret =====
    var g4 = S.g[3];
    T(g4, 80, 100, 'ウェブサイトの例の後悔（完全な情報との差）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var rows = [['仮説検定', 0.91, C.a], ['検定（有限母集団の補正）', 0.67, C.a], ['Test & Roll', 0.22, C.b], ['Thompson sampling', 0.03, C.muted]];
    var BX = 300, SC = 380;   // px per 1%
    S.bars4 = rows.map(function (r, i) {
      var y = 140 + i * 62;
      T(g4, BX - 14, y + 26, r[0], { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: BX, y: y + 6, width: 0, height: 30, fill: r[2] }, g4);
      var lab = T(g4, BX + r[1] * SC + 10, y + 28, r[1].toFixed(2) + '%', { 'font-size': 16, 'font-weight': 650, fill: r[2] });
      return { rect: rect, lab: lab, w: r[1] * SC, t0: 25 + i * 0.7 };
    });
    el('line', { x1: BX, x2: BX, y1: 130, y2: 390, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.p4 = T(g4, 80, 440, 'Thompson sampling（動的な割当）とも後悔のオーダーは同じ O(√N)', { 'font-size': 15, fill: C.muted });
    TZ.note(g4, '論文のウェブサイトの例の表');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['最適な標本', '√N に比例'], ['ウェブサイトの例の標本', '2,284（検定 18,468）']],
      venue: 'MARKETING SCIENCE 2019', title: ['Test & Roll:', 'Profit-Maximizing A/B Tests'], tsize: 32,
      sub: 'テストして展開する：利益を最大にする A/B テスト',
      authors: ['Elea McDonnell Feit, Ron Berman'], url: 'doi.org/10.1287/mksc.2019.1194'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    paint(S.c1, 3, seg(t, 1.0, 2.6), seg(t, 3.6, 5.0), C.ink, '#9AA4B2');
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    paint(S.c2, 14, seg(t, 9.0, 11.5), seg(t, 12.0, 13.0), C.ink, '#9AA4B2');
    S.p2.setAttribute('opacity', seg(t, 10.0, 10.8));
    S.cv.setAttribute('stroke-dashoffset', 1400 * (1 - seg(t, 16.6, 19.0)));
    S.mk.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 19.2 + i * 0.9, 19.8 + i * 0.9)); });
    S.p3.setAttribute('opacity', seg(t, 21.0, 21.8));
    TZ.renderBars(S.bars4, t);
    S.p4.setAttribute('opacity', seg(t, 28.5, 29.3));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
