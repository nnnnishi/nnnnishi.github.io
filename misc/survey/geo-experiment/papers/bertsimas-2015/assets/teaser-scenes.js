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
// teaser-scenes.js — Bertsimas, Johnson & Kallus, The Power of Optimization Over Randomization in Designing
// Experiments Involving Small Samples (Operations Research 2015; read as the MIT DSpace author version).
// Scenes 1-2 are schematics (labelled 模式図). Scene 3 draws the orders 1/sqrt(k) and 2^{-k} (illustrative constants).
// Scene 4 uses Table 1 of the paper (eps = 0.01: Opt 5, pairwise 65, re-randomisation 83, randomisation 12,833).
// Colours: orange = randomisation; blue = optimisation.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '標本が小さいと、<span class="A">ランダムに分けた群は処置の前から偶然に違う</span>。', en: '' },
    { ja: '<span class="B">混合整数計画で群間の平均と2次モーメントの差を最小にし</span>、処置のラベルだけをランダムに付ける。', en: '' },
    { ja: '群の差はランダム化では 1/√k、最適化では 2<sup>−k</sup> の程度で縮む。', en: '' },
    { ja: '平均の差を標準偏差の 0.01 倍にするのに、1群 5 個体で足りる（ランダム化では 12,833）。', en: '' },
    { ja: '少数の単位を処置と対照に分けるなら、ランダム化より最適化を。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;
  var W = [-1.5, -0.9, -0.6, -0.1, 0.3, 0.8, 1.1, 1.6];
  var RAND = [0, 0, 0, 1, 1, 0, 1, 1];   // group of each unit under a random split
  var OPT = [0, 1, 0, 1, 1, 0, 1, 0];    // balanced split: means 0.075 vs 0.100
  function wx(w) { return 320 + w * 130; }
  var ROWY = [200, 330];

  function axisRows(g) {
    ['群1', '群2'].forEach(function (s, r) {
      el('line', { x1: 90, x2: 560, y1: ROWY[r], y2: ROWY[r], stroke: C.hair, 'stroke-width': 2 }, g);
      T(g, 70, ROWY[r] + 6, s, { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
    });
    T(g, 560, 420, '処置の前の腫瘍の大きさ（標準化）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
  }
  function means(assign) {
    var s = [0, 0], n = [0, 0];
    assign.forEach(function (a, i) { s[a] += W[i]; n[a]++; });
    return [s[0] / n[0], s[1] / n[1]];
  }
  function dots(g, color) {
    return W.map(function (w) { return el('circle', { cx: wx(w), cy: ROWY[0], r: 13, fill: color, 'fill-opacity': 0.85 }, g); });
  }
  function meanMarks(g, color) {
    return [0, 1].map(function (r) { return el('line', { x1: 0, x2: 0, y1: ROWY[r] - 30, y2: ROWY[r] + 30, stroke: color, 'stroke-width': 4 }, g); });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: random split =====
    var g1 = S.g[0];
    axisRows(g1);
    S.d1 = dots(g1, C.a);
    S.m1 = meanMarks(g1, C.a);
    var mr = means(RAND);
    S.m1.forEach(function (l, r) { l.setAttribute('x1', wx(mr[r])); l.setAttribute('x2', wx(mr[r])); });
    S.gap1 = el('g', {}, g1);
    el('line', { x1: wx(mr[0]), x2: wx(mr[1]), y1: 265, y2: 265, stroke: C.a, 'stroke-width': 2.5 }, S.gap1);
    T(S.gap1, (wx(mr[0]) + wx(mr[1])) / 2, 255, '平均の差', { 'font-size': 15, fill: C.a, 'text-anchor': 'middle', 'font-weight': 600 });
    S.p1 = TZ.panel(g1, PX, 170, 'ランダム化', C.a, [['1群 8〜10 匹のマウス', 15], ['腫瘍の大きさの変動係数 50% 超', 15], null, ['4群×10匹で平均の差は', 15, C.muted], ['標準偏差の約 0.66 倍', 15, C.a, 600]]);
    TZ.note(g1, '模式図（数値は論文 2 節）');

    // ===== scene 2: optimised split =====
    var g2 = S.g[1];
    axisRows(g2);
    S.d2 = dots(g2, C.b);
    S.m2 = meanMarks(g2, C.b);
    S.p2 = TZ.panel(g2, PX, 150, '最適化', C.b, [['min max（平均の差', 15, C.ink, 600], ['　＋ ρ × 2次モーメントの差）', 15, C.ink, 600], null, ['混合整数計画で群を決め、', 15], ['どの群を処置にするかは', 15], ['ランダムに決める', 15]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: rates =====
    var g3 = S.g[2];
    var X0 = 110, X1 = 560, Y0 = 440, Y1 = 110, K0 = 2, K1 = 20, L0 = -6, L1 = 0;
    function px(k) { return X0 + (k - K0) / (K1 - K0) * (X1 - X0); }
    function py(l) { return Y0 - (l - L0) / (L1 - L0) * (Y0 - Y1); }   // l = log10(discrepancy)
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: X0, x2: X0, y1: Y0, y2: Y1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    [0, -2, -4, -6].forEach(function (l) {
      el('line', { x1: X0, x2: X1, y1: py(l), y2: py(l), stroke: C.hair }, g3);
      T(g3, X0 - 8, py(l) + 5, l === 0 ? '1' : '10<tspan baseline-shift="super" font-size="70%">' + l + '</tspan>', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    });
    [5, 10, 15, 20].forEach(function (k) { T(g3, px(k), Y0 + 22, String(k), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }); });
    T(g3, X1, Y0 + 46, '1群の大きさ k', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g3, X0 - 10, Y1 - 24, '群間の平均の差（標準偏差を単位、対数目盛）', { 'font-size': 15, fill: C.muted });
    function curve(f) {
      var d = '';
      for (var i = 0; i <= 90; i++) { var k = K0 + (K1 - K0) * i / 90; d += (i ? 'L' : 'M') + px(k).toFixed(1) + ' ' + py(Math.max(L0, Math.log10(f(k)))).toFixed(1); }
      return d;
    }
    S.cr = el('path', { d: curve(function (k) { return Math.sqrt(2 / (Math.PI * k)) * 1.1; }), fill: 'none', stroke: C.a, 'stroke-width': 4, 'stroke-dasharray': 1000, 'stroke-dashoffset': 1000 }, g3);
    S.co = el('path', { d: curve(function (k) { return 0.6 * Math.pow(2, -k); }), fill: 'none', stroke: C.b, 'stroke-width': 4, 'stroke-dasharray': 1000, 'stroke-dashoffset': 1000 }, g3);
    S.lr = T(g3, px(14), py(-0.25) - 10, 'ランダム化 ∝ 1/√k', { 'font-size': 16, 'font-weight': 600, fill: C.a });
    S.lo = T(g3, px(11) + 10, py(-3.6), '最適化 ∝ 2<tspan baseline-shift="super" font-size="70%">−k</tspan>', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    S.p3 = TZ.panel(g3, PX + 20, 170, '縮み方の違い', C.b, [['2群なら数の分割問題になり', 15], ['最適な差は指数的に縮む', 15], null, ['ランダム化は多項式的', 15, C.muted]]);
    TZ.note(g3, '模式図（オーダーのみ。定数は解説者が置いた）');

    // ===== scene 4: sample sizes (log bars) =====
    var g4 = S.g[3];
    T(g4, 80, 100, '平均の差を標準偏差の 0.01 倍にするのに必要な1群の大きさ（2群）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var rows = [['最適化', 5, C.b], ['対にする', 65, C.muted], ['再ランダム化', 83, C.muted], ['ランダム化', 12833, C.a]];
    var BX = 230, BW = 110;   // px per decade
    [1, 10, 100, 1000, 10000].forEach(function (v, i) {
      el('line', { x1: BX + i * BW, x2: BX + i * BW, y1: 130, y2: 400, stroke: C.hair }, g4);
      T(g4, BX + i * BW, 424, v.toLocaleString('en-US'), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    T(g4, BX + 4 * BW, 448, '（対数目盛）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.bars4 = rows.map(function (r, i) {
      var y = 150 + i * 62, w = Math.log10(r[1]) * BW;
      T(g4, BX - 14, y + 26, r[0], { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: BX, y: y + 6, width: 0, height: 30, fill: r[2] }, g4);
      var lab = T(g4, BX + w + 10, y + 28, r[1].toLocaleString('en-US'), { 'font-size': 16, 'font-weight': 650, fill: r[2] });
      return { rect: rect, lab: lab, w: w, t0: 25 + i * 0.7 };
    });
    TZ.note(g4, '論文の表1の値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['差の縮み方', '1/√k → 2⁻ᵏ'], ['差 0.01 に必要な1群', '5（ランダム化 12,833）']],
      venue: 'OPERATIONS RESEARCH 2015', title: ['The Power of Optimization Over Randomization', 'in Designing Experiments Involving Small Samples'], tsize: 25,
      sub: '小さな標本の実験の設計では、ランダム化より最適化が強い',
      authors: ['Dimitris Bertsimas, Mac Johnson, Nathan Kallus'], url: 'doi.org/10.1287/opre.2015.1361'
    });
    return S;
  }

  function place(ds, from, to, u) {
    ds.forEach(function (d, i) { d.setAttribute('cy', ROWY[from[i]] + (ROWY[to[i]] - ROWY[from[i]]) * u); });
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1: dots drop from row 1 into the random groups
    var zero = W.map(function () { return 0; });
    place(S.d1, zero, RAND, seg(t, 1.2, 2.6));
    S.m1.forEach(function (l) { l.setAttribute('opacity', seg(t, 3.0, 3.6)); });
    S.gap1.setAttribute('opacity', seg(t, 3.6, 4.2));
    S.p1.setAttribute('opacity', seg(t, 4.8, 5.6));
    // scene 2: from random split to optimised split
    var u = seg(t, 10.5, 12.5);
    place(S.d2, RAND, OPT, u);
    var a = means(RAND), b = means(OPT);
    S.m2.forEach(function (l, r) { var x = wx(a[r] + (b[r] - a[r]) * u); l.setAttribute('x1', x); l.setAttribute('x2', x); });
    S.p2.setAttribute('opacity', seg(t, 8.8, 9.6));
    // scene 3
    S.cr.setAttribute('stroke-dashoffset', 1000 * (1 - seg(t, 16.8, 18.6)));
    S.lr.setAttribute('opacity', seg(t, 18.2, 18.8));
    S.co.setAttribute('stroke-dashoffset', 1000 * (1 - seg(t, 19.0, 20.8)));
    S.lo.setAttribute('opacity', seg(t, 20.4, 21.0));
    S.p3.setAttribute('opacity', seg(t, 21.2, 22.0));
    TZ.renderBars(S.bars4, t);
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
