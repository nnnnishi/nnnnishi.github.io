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
    T(g, 480, 512, o.foot || '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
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
// teaser-scenes.js — Lei & Sudijono, Inference for Synthetic Controls via Refined Placebo Tests
// (arXiv 2401.07152v3). Unofficial explainer.
// Scenes 1-3 are schematics (scene 3's grids are computed from 1/N and 1/((N-1)(N-2)) for N = 17).
// Scene 4 uses the p-values printed in Table 1 of the paper.
// Colours: orange = placebo test (coarse p-values); blue = leave-two-out (LTO) placebo test.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'placebo 検定は各単位を順に処置単位とみなして順位を見る。<span class="A">p 値は 1/N 刻み</span>しかない。', en: '' },
    { ja: '<span class="B">LTO</span> は処置単位と2単位を組にして3単位を除き、合成コントロールを作り直して勝敗を数える。', en: '' },
    { ja: 'N = 17 なら、placebo は 1/17 刻み、<span class="B">LTO は 1/240 刻み</span>になる。', en: '' },
    { ja: '西ドイツ統一の事例では、<span class="B">LTO だけが 5% 水準で有意</span>になる。', en: '' },
    { ja: '少ない対照単位でも、有限標本の保証を保ったまま検定の刻みを細かくする。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: placebo ranking, N = 10 =====
    var g1 = S.g[0];
    var vals = [0.9, 1.4, 2.1, 1.1, 3.6, 1.7, 0.7, 2.6, 1.3, 1.9];  // schematic RMSPE ratios; unit 5 = treated
    var order = vals.map(function (v, i) { return i; }).sort(function (a, b) { return vals[b] - vals[a]; });
    var BX = 90, BY = 430, BW = 38, SC = 80;
    el('line', { x1: BX - 10, x2: BX + 10 * 50, y1: BY, y2: BY, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    S.b1 = order.map(function (i, r) {
      var tr = i === 4;
      var rect = el('rect', { x: BX + r * 50, y: BY, width: BW, height: 0, rx: 4, fill: tr ? C.a : C.gray }, g1);
      var lab = T(g1, BX + r * 50 + BW / 2, BY + 24, tr ? '処置' : '対照', { 'font-size': 13, fill: tr ? C.a : C.muted, 'text-anchor': 'middle' });
      return { r: rect, h: vals[i] * SC, l: lab };
    });
    T(g1, BX - 10, 110, '各単位の当てはまりの悪さ（処置後 / 処置前の予測誤差）', { 'font-size': 15, fill: C.muted });
    S.p1 = TZ.panel(g1, 650, 170, '', C.a, [['処置単位が1位なら', 16], ['p = 1/N = 0.1', 20, C.a, 650], null, ['N が小さいと α = 0.05 に', 16], ['届かない', 16, C.a, 600]]);
    TZ.note(g1, '模式図（N = 10）');

    // ===== scene 2: LTO tournament =====
    var g2 = S.g[1];
    var CX = 250, CY = 280, RR = 160, NN = 10;
    S.n2 = [];
    for (var k = 0; k < NN; k++) {
      var ang = -Math.PI / 2 + k * 2 * Math.PI / NN;
      var x = CX + RR * Math.cos(ang), y = CY + RR * Math.sin(ang);
      var c = el('circle', { cx: x, cy: y, r: 22, fill: k === 0 ? C.a : '#fff', stroke: k === 0 ? C.a : C.ink, 'stroke-width': 1.6 }, g2);
      var tx = T(g2, x, y + 6, k === 0 ? 'I' : String(k), { 'font-size': 16, 'font-weight': 650, fill: k === 0 ? '#fff' : C.ink, 'text-anchor': 'middle' });
      S.n2.push({ c: c, x: x, y: y });
    }
    S.tri2 = el('polygon', { points: '', fill: C.bsoft, stroke: C.b, 'stroke-width': 2, opacity: 0.9 }, g2);
    g2.insertBefore(S.tri2, g2.firstChild);
    S.p2 = TZ.panel(g2, 520, 140, '1回の対戦 {I, i, j}', C.b, [['① I, i, j を除いた残りで', 16], ['　3つの合成コントロールを作る', 16], ['② I の当てはまりの悪さが', 16], ['　i, j の大きいほうを上回れば I の勝ち', 16], null, ['p = I が勝たなかった対戦の割合', 17, C.b, 650], ['対戦は (N − 1)(N − 2) 通り', 16, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: granularity, N = 17 =====
    var g3 = S.g[2];
    var LX0 = 80, LX1 = 880, VMAX = 0.24;
    function lx(v) { return LX0 + v / VMAX * (LX1 - LX0); }
    [[170, '厳密な placebo（1/17 刻み）', C.a], [340, 'LTO（1/240 刻み）', C.b]].forEach(function (r) {
      el('line', { x1: LX0, x2: LX1, y1: r[0], y2: r[0], stroke: C.ink, 'stroke-width': 1.3 }, g3);
      T(g3, LX0, r[0] - 50, r[1], { 'font-size': 17, 'font-weight': 650, fill: r[2] });
    });
    S.d3 = [];
    for (var q = 1; q <= 4; q++) S.d3.push(el('circle', { cx: lx(q / 17), cy: 170, r: 7, fill: C.a, opacity: 0 }, g3));
    S.t3 = [];
    for (var m = 0; m <= 57; m++) S.t3.push(el('line', { x1: lx(m / 240), x2: lx(m / 240), y1: 328, y2: 352, stroke: C.b, 'stroke-width': 2, opacity: 0 }, g3));
    el('line', { x1: lx(0.05), x2: lx(0.05), y1: 100, y2: 400, stroke: C.muted, 'stroke-width': 1.6, 'stroke-dasharray': '6 5' }, g3);
    T(g3, lx(0.05), 426, 'α = 0.05', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, LX0, 426, '0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, LX1, 426, '0.24', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.s3 = T(g3, LX0, 476, '保証：N > 6 で Nα < 4(1 − 2/((N−1)(N−2))) なら第1種の誤りの上界は近似 placebo と同じ', { 'font-size': 15, fill: C.ink });
    TZ.note(g3, 'p 値がとりうる値（N = 17）');

    // ===== scene 4: Table 1 p-values =====
    var g4 = S.g[3];
    S.bars4 = TZ.pairs(g4, {
      x0: 300, x1: 860, v0: 0, v1: 0.08, y0: 140, rowH: 110, t0: 25.0, dt: 1.0, ticks: [0, 0.02, 0.04, 0.06, 0.08],
      fmt: function (v) { return v.toFixed(2); },
      rows: [
        { label: 'Proposition 99（N = 39）', a: 0.026, b: 0.024, la: '厳密な placebo 0.026', lb: 'LTO 0.024' },
        { label: '西ドイツ統一（N = 17）', a: 0.059, b: 0.042, la: '厳密な placebo 0.059', lb: 'LTO 0.042' }
      ]
    });
    var ax = 300 + 0.05 / 0.08 * 560;
    el('line', { x1: ax, x2: ax, y1: 120, y2: 370, stroke: C.ink, 'stroke-width': 1.6, 'stroke-dasharray': '6 5' }, g4);
    T(g4, ax, 112, 'α = 0.05', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    S.n4 = T(g4, 300, 440, 'バスク地方（N = 17）はどちらも有意でない（0.41 と 0.67）', { 'font-size': 15, fill: C.muted });
    TZ.note(g4, '論文の表 1 の値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['p 値の刻み', '1/N から 1/((N−1)(N−2)) へ'], ['第1種の誤りの保証', '近似 placebo と同じ']],
      venue: 'ARXIV 2024', title: ['Inference for Synthetic Controls', 'via Refined Placebo Tests'], tsize: 30,
      sub: '改良した placebo 検定による合成コントロールの推論',
      authors: ['Lihua Lei, Timothy Sudijono'], url: 'arxiv.org/abs/2401.07152'
    });
    return S;
  }

  var TRI = [[0, 3, 7], [0, 1, 5], [0, 8, 2], [0, 4, 6], [0, 9, 3]];
  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.b1.forEach(function (b, r) {
      var h = b.h * seg(t, 0.8 + r * 0.25, 1.6 + r * 0.25);
      b.r.setAttribute('y', 430 - h); b.r.setAttribute('height', h);
      b.l.setAttribute('opacity', seg(t, 1.2 + r * 0.25, 1.8 + r * 0.25));
    });
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    var k = Math.floor(Math.max(0, t - 9.0) / 1.2) % TRI.length;
    var on = t >= 9.0 ? 1 : 0;
    S.tri2.setAttribute('points', TRI[k].map(function (i) { return S.n2[i].x + ',' + S.n2[i].y; }).join(' '));
    S.tri2.setAttribute('opacity', on * 0.9);
    S.n2.forEach(function (n, i) {
      if (i === 0) return;
      var inTri = on && TRI[k].indexOf(i) >= 0;
      n.c.setAttribute('stroke', inTri ? C.b : C.ink);
      n.c.setAttribute('stroke-width', inTri ? 3 : 1.6);
    });
    S.p2.setAttribute('opacity', seg(t, 10.0, 10.8));
    S.d3.forEach(function (d, i) { d.setAttribute('opacity', seg(t, 17.0 + i * 0.3, 17.4 + i * 0.3)); });
    S.t3.forEach(function (l, i) { l.setAttribute('opacity', seg(t, 18.8 + i * 0.04, 19.1 + i * 0.04)); });
    S.s3.setAttribute('opacity', seg(t, 21.6, 22.4));
    TZ.renderBars(S.bars4, t);
    S.n4.setAttribute('opacity', seg(t, 28.0, 28.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
