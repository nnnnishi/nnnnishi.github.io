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
// teaser-scenes.js — Kallus, Optimal A Priori Balance in the Design of Controlled Experiments
// (JRSS B 2018; read as arXiv v4). Unofficial explainer.
// Scene 1: schematic of an unlucky complete randomisation (group means of a covariate differ).
// Scene 2: Theorem 1 (no structure => complete randomisation is minimax) with the Example 1 formulas.
// Scene 3: norm on the function class -> known design (Sections 2.3-2.4).
// Scene 4: Example 3 (diabetes data) relative variances, approximate values stated in the text.
// Colours: orange = classical balancing designs / imbalance; blue = kernel allocation.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '完全ランダム化でも、引いた割当では<span class="A">群の共変量が偏る</span>ことがある。', en: '' },
    { ja: '結果と共変量の関係に構造を仮定しなければ、<span class="A">完全ランダム化が最悪の場合の分散で最適</span>になる。', en: '' },
    { ja: '構造を関数の空間のノルムで表すと、既存の設計がそれぞれの<span class="B">最適設計</span>として現れる。', en: '' },
    { ja: '糖尿病データでは、<span class="B">カーネル割当</span>の分散が完全ランダム化の約 35〜40% になる。', en: '' },
    { ja: '割当前のバランスを、構造の仮定と最悪の場合の分散で統一的に扱う。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: units on a covariate axis, unlucky split =====
    var g1 = S.g[0];
    var AX0 = 90, AX1 = 870, AY = 300;
    el('line', { x1: AX0, x2: AX1, y1: AY, y2: AY, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, AX1, AY + 34, '共変量 x（たとえば過去の売上）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    var xs = [], rnd = H.rng(11);
    for (var i = 0; i < 16; i++) xs.push(0.04 + 0.92 * (i + rnd() * 0.6) / 16);
    // unlucky assignment: treated mostly on the right
    var trt = [0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1];
    S.dots1 = xs.map(function (x, i) {
      var cx = AX0 + x * (AX1 - AX0);
      return el('circle', { cx: cx, cy: AY - 24, r: 12, fill: C.gray, stroke: '#fff', 'stroke-width': 2 }, g1);
    });
    S.trt1 = trt;
    var mT = 0, mC = 0, nT = 0;
    xs.forEach(function (x, i) { if (trt[i]) { mT += x; nT++; } else mC += x; });
    mT /= nT; mC /= (xs.length - nT);
    S.means1 = el('g', {}, g1);
    [[mT, C.b, '処置群の平均', 150], [mC, C.gray, '対照群の平均', 200]].forEach(function (m) {
      var cx = AX0 + m[0] * (AX1 - AX0);
      el('line', { x1: cx, x2: cx, y1: AY - 70, y2: AY + 8, stroke: m[1] === C.gray ? C.muted : m[1], 'stroke-width': 3, 'stroke-dasharray': '6 4' }, S.means1);
      T(S.means1, cx, AY - 80 - (m[3] - 150), m[2], { 'font-size': 15, fill: m[1] === C.gray ? C.muted : m[1], 'text-anchor': 'middle', 'font-weight': 600 });
    });
    S.gap1 = T(g1, 480, 420, '平均がずれた割当では、効果の推定がこのずれに引きずられる', { 'font-size': 17, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    T(g1, 480, 460, '青 = 処置、灰 = 対照', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    TZ.note(g1, '模式図');

    // ===== scene 2: theorem 1 and Example 1 =====
    var g2 = S.g[1];
    // adversarial wiggly function
    var FX0 = 80, FX1 = 440, FY = 250;
    el('line', { x1: FX0, x2: FX1, y1: FY + 90, y2: FY + 90, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, FX0, 110, '結果の条件つき期待値 f(x) に制約がないと…', { 'font-size': 16, fill: C.ink });
    var d = '';
    for (var k = 0; k <= 120; k++) {
      var x = k / 120, y = Math.sin(x * 40) * 50 * (0.6 + 0.4 * Math.cos(x * 9));
      d += (k ? 'L' : 'M') + (FX0 + x * (FX1 - FX0)).toFixed(1) + ' ' + (FY - y).toFixed(1);
    }
    S.wig2 = el('path', { d: d, fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': 2000, 'stroke-dashoffset': 2000 }, g2);
    T(g2, FX0, FY + 120, 'どんな「そろえ方」にも、それを裏切る f がある', { 'font-size': 15, fill: C.muted });
    S.p2 = TZ.panel(g2, 520, 130, '例1：条件つき分散', C.a, [
      ['完全ランダム化　4/(n−1)', 16, C.ink, 600],
      ['ブロック化　　　4/(n−8)', 16],
      ['ペアマッチング　8/n', 16],
      ['再ランダム化（極限）　4', 16],
      null,
      ['定理1：構造がなければ', 15, C.muted],
      ['完全ランダム化が最悪の場合で最適', 15, C.a, 600]
    ]);
    TZ.note(g2, '式は本文の例1（反例として作った人工データ）');

    // ===== scene 3: norms -> designs =====
    var g3 = S.g[2];
    T(g3, 120, 90, '関数の空間（ノルム）', { 'font-size': 16, fill: C.muted, 'font-weight': 600 });
    T(g3, 560, 90, '最適設計', { 'font-size': 16, fill: C.muted, 'font-weight': 600 });
    var rows = [
      ['上限ノルム ‖f‖∞', 'ブロック化', C.a],
      ['Lipschitz ノルム', 'ペアマッチング', C.a],
      ['線形関数', 'Mahalanobis 距離（再ランダム化）', C.a],
      ['有限個の基底とモーメント', 'Bertsimas ら の方法', C.a],
      ['再生核ヒルベルト空間（カーネル）', 'カーネル割当（提案）', C.b]
    ];
    S.r3 = rows.map(function (r, i) {
      var g = el('g', {}, g3), y = 140 + i * 66;
      el('rect', { x: 100, y: y - 26, width: 380, height: 44, rx: 8, fill: r[2] === C.b ? C.bsoft : C.panel }, g);
      T(g, 120, y + 2, r[0], { 'font-size': 16, fill: C.ink });
      el('line', { x1: 490, x2: 540, y1: y - 4, y2: y - 4, stroke: r[2], 'stroke-width': 2.5 }, g);
      el('path', { d: 'M540 ' + (y - 10) + ' L550 ' + (y - 4) + ' L540 ' + (y + 2) + 'Z', fill: r[2] }, g);
      T(g, 560, y + 2, r[1], { 'font-size': 17, 'font-weight': 650, fill: r[2] });
      return g;
    });
    T(g3, 480, 480, '不均衡 = その空間の最悪の f についての群平均の差', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });

    // ===== scene 4: diabetes example =====
    var g4 = S.g[3];
    T(g4, 140, 90, '例3：糖尿病データ（完全ランダム化に対する分散の比）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.bars4 = TZ.pairs(g4, {
      x0: 260, x1: 860, v0: 0, v1: 100, y0: 150, rowH: 120, t0: 25.2, dt: 1.2,
      ticks: [0, 25, 50, 75, 100], fmt: function (v) { return v + '%'; },
      rows: [
        { label: '4 共変量', a: 53, b: 40, la: '約 53%（再ランダム化）', lb: '約 40%（カーネル割当）' },
        { label: '10 共変量', a: 60, b: 35, la: '約 60%', lb: '約 35%' }
      ]
    });
    T(g4, 140, 470, '再ランダム化は共変量を足すと悪化し、カーネル割当は改善する', { 'font-size': 16, fill: C.ink });
    TZ.note(g4, '本文の文章に書かれた概数');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['構造がないとき', '完全ランダム化が最適'], ['カーネル割当の分散', '完全ランダム化の約 35〜40%']],
      venue: 'JRSS B 2018', title: ['Optimal A Priori Balance in the', 'Design of Controlled Experiments'], tsize: 30,
      sub: '比較実験の設計における、割当前の最適なバランス',
      authors: ['Nathan Kallus'], url: 'doi.org/10.1111/rssb.12240'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var u = seg(t, 1.0, 3.0);
    S.dots1.forEach(function (c, i) {
      c.setAttribute('fill', u * 16 > i ? (S.trt1[i] ? C.b : C.gray) : '#fff');
      c.setAttribute('stroke', u * 16 > i ? '#fff' : C.hair);
    });
    S.means1.setAttribute('opacity', seg(t, 3.4, 4.2));
    S.gap1.setAttribute('opacity', seg(t, 4.6, 5.4));
    S.wig2.setAttribute('stroke-dashoffset', 2000 * (1 - seg(t, 8.8, 11.0)));
    S.p2.setAttribute('opacity', seg(t, 11.2, 12.0));
    S.r3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.8 + i * 1.0, 17.4 + i * 1.0)); });
    TZ.renderBars(S.bars4, t);
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
