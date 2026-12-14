// ---- shared helpers for the reciprocal-rec explainer teasers (Japanese-only pages) ----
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
  return { T: T, panel: panel, pairs: pairs, renderBars: renderBars, title: title, note: note, fades: fades, tree: tree };
})();
// =====================================================================
// teaser-scenes.js — Wang, Joachims, User Fairness, Item Fairness, and Diversity for Rankings in
// Two-Sided Markets (ICTIR 2021). Unofficial explainer.
// Scene 2 redraws Table 1 of the paper; scene 4 redraws Table 3 (arXiv v3). Scenes 1 and 3 are schematics
// (the matrix and the mixture weights in scene 3 are explainer-chosen).
// Colours: orange = policies optimising a single goal; blue = TSFD Rank.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '二面市場の順位づけには、利用者の公平性、項目の公平性、多様性の 3 つが求められる。', en: '' },
    { ja: '<span class="A">どれか 1 つだけを最適化</span>すると、ほかの目標の集団の効用が 0 になりうる。', en: '' },
    { ja: '<span class="B">TSFD Rank</span> は公平性を凸最適化で決め、その範囲で多様性の高い順位の混合を選ぶ。', en: '' },
    { ja: '映画のデータで、項目の公平性を完全に満たし、利用者の公平性も 2 番目に保った。', en: '' },
    { ja: '3 つの目標が別物であることを示し、同時に満たす方法を与えた研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];

  function card(g, x, y, w, h, title, lines, color) {
    var c = el('g', {}, g);
    el('rect', { x: x, y: y, width: w, height: h, rx: 12, fill: '#fff', stroke: color, 'stroke-width': 2 }, c);
    T(c, x + 18, y + 36, title, { 'font-size': 18, 'font-weight': 650, fill: color });
    lines.forEach(function (l, k) { T(c, x + 18, y + 74 + k * 26, l, { 'font-size': 15, fill: k === lines.length - 1 ? C.muted : C.ink }); });
    return c;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: three goals =====
    var g1 = S.g[0];
    S.c1 = [
      card(g1, 40, 110, 280, 230, '利用者の公平性', ['利用者の集団ごとに', '意図（好むジャンル）が違う', '集団の効用を凹関数で足す', '例：男性と女性'], C.ink),
      card(g1, 340, 110, 280, 230, '項目の公平性', ['項目の集団が受ける', '露出を、集団の平均の', '関連度に比例させる', '例：主演俳優の人種'], C.ink),
      card(g1, 640, 110, 280, 230, '多様性', ['1 つ 1 つの順位が、', '意図が分からない利用者の', 'どの意図にも効用を出す', '例：ジャンルを散らす'], C.ink)
    ];
    S.t1 = T(g1, 480, 400, '多様化すれば公平になる、とは限らない', { 'font-size': 18, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    TZ.note(g1, '模式図');

    // ===== scene 2: Table 1 =====
    var g2 = S.g[1];
    T(g2, 60, 66, '効用 0 の分析のまとめ（論文 Table 1）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var cols = [['どの利用者の集団も', '効用が正'], ['どの項目の集団も', '効用が正'], ['意図を最大限に', '覆う']];
    var CX = [440, 620, 800];
    cols.forEach(function (c, j) {
      T(g2, CX[j], 104, c[0], { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      T(g2, CX[j], 124, c[1], { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    var rows = [['効用だけを最大化', [0, 0, 0], C.a], ['利用者の公平性だけ', [1, 0, 0], C.a], ['項目の公平性だけ', [0, 1, 0], C.a], ['多様性だけ', [0, 0, 1], C.a], ['TSFD Rank', [1, 1, 0], C.b]];
    S.r2 = rows.map(function (r, k) {
      var y = 150 + k * 60, row = el('g', {}, g2);
      if (k === 4) el('rect', { x: 50, y: y, width: 850, height: 50, rx: 8, fill: C.bsoft }, row);
      T(row, 70, y + 32, r[0], { 'font-size': 16, 'font-weight': 600, fill: r[2] });
      r[1].forEach(function (v, j) {
        T(row, CX[j], y + 34, v ? '✓' : '×', { 'font-size': 24, 'font-weight': 700, fill: v ? C.b : C.a, 'text-anchor': 'middle' });
      });
      return row;
    });
    TZ.note(g2, '× は、その目標の集団や意図に効用 0 を与える例があることを表す');

    // ===== scene 3: two steps =====
    var g3 = S.g[2];
    T(g3, 60, 70, '1 段目：凸最適化', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    var M = [[0.6, 0.3, 0.1, 0.0], [0.2, 0.4, 0.3, 0.1], [0.2, 0.2, 0.3, 0.3], [0.0, 0.1, 0.3, 0.6]];
    ['A', 'B', 'C', 'D'].forEach(function (n, i) { T(g3, 58, 131 + i * 48, n, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }); });
    [1, 2, 3, 4].forEach(function (n, j) { T(g3, 95 + j * 56, 98, n + ' 位', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' }); });
    S.cells3 = [];
    M.forEach(function (row, i) {
      row.forEach(function (v, j) {
        var x = 70 + j * 56, y = 104 + i * 48;
        var r = el('rect', { x: x, y: y, width: 50, height: 42, rx: 5, fill: C.b, 'fill-opacity': 0.08 + 0.85 * v }, g3);
        var tx = el('text', { x: x + 25, y: y + 27, 'font-size': 14, 'text-anchor': 'middle', fill: v > 0.4 ? '#fff' : C.ink }, g3);
        tx.textContent = v.toFixed(1);
        S.cells3.push({ r: r, tx: tx, t0: 16.6 + (i * 4 + j) * 0.06 });
      });
    });
    S.s3a = TZ.panel(g3, 60, 330, '', null, [['Σ：項目 × 順位の確率（二重確率行列）', 14, C.muted], ['max 利用者の公平性 UF(Σ)', 15], ['s.t. 項目の露出がメリットに比例', 15]]);
    T(g3, 520, 70, '2 段目：多様性の高い順位に分解', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    var perms = [['0.3', ['A', 'B', 'C', 'D']], ['0.2', ['B', 'A', 'D', 'C']], ['0.2', ['A', 'C', 'B', 'D']], ['…', ['', '', '', '']]];
    [1, 2, 3, 4].forEach(function (n, j) { T(g3, 623 + j * 52, 104, n + ' 位', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' }); });
    S.p3 = perms.map(function (p, k) {
      var gg = el('g', {}, g3), y = 110 + k * 56;
      T(gg, 530, y + 26, p[0] === '…' ? '…' : p[0] + ' ×', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      if (p[0] !== '…') p[1].forEach(function (s, j) {
        el('rect', { x: 600 + j * 52, y: y + 4, width: 46, height: 34, rx: 6, fill: '#fff', stroke: C.b, 'stroke-width': 1.6 }, gg);
        T(gg, 623 + j * 52, y + 27, s, { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
      });
      return gg;
    });
    S.s3b = TZ.panel(g3, 520, 360, '', null, [['毎回、効用が最大の順位から始め、', 15], ['入れ替えで多様性が上がる限り入れ替える', 15], ['（Birkhoff–von Neumann 分解の貪欲版）', 14, C.muted]]);
    TZ.note(g3, '模式図（数値は解説者が置いた例）');

    // ===== scene 4: Table 3 =====
    var g4 = S.g[3];
    T(g4, 60, 66, '映画のデータ（論文 Table 3、50,000 回の平均）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var heads = ['効用', '項目の不公平', '利用者の公平性', '多様性'];
    var HX = [430, 580, 730, 860];
    heads.forEach(function (h, j) { T(g4, HX[j], 112, h, { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }); });
    T(g4, 580, 132, '（小さいほど良い）', { 'font-size': 12, fill: C.muted, 'text-anchor': 'middle' });
    var data = [['効用', ['1.518', '0.186', '1.447', '1.016'], [1, 0, 0, 0]], ['項目の公平性', ['1.509', '0.000', '1.437', '1.010'], [0, 1, 0, 0]], ['利用者の公平性', ['1.498', '0.193', '1.476', '1.052'], [0, 0, 1, 0]], ['多様性', ['1.428', '0.185', '1.390', '1.214'], [0, 0, 0, 1]], ['TSFD Rank', ['1.489', '0.000', '1.466', '1.045'], [0, 1, 0, 0]]];
    S.r4 = data.map(function (d, k) {
      var y = 150 + k * 58, row = el('g', {}, g4), tsfd = k === 4;
      if (tsfd) el('rect', { x: 50, y: y, width: 870, height: 48, rx: 8, fill: C.bsoft }, row);
      T(row, 70, y + 31, tsfd ? d[0] : d[0] + 'を最適化', { 'font-size': 15, 'font-weight': 600, fill: tsfd ? C.b : C.a });
      d[1].forEach(function (v, j) {
        T(row, HX[j], y + 31, v, { 'font-size': 16, 'text-anchor': 'middle', fill: tsfd ? C.b : C.ink, 'font-weight': d[2][j] || tsfd ? 700 : 400 });
      });
      return row;
    });
    TZ.note(g4, '太字は列ごとの最良。利用者の公平性と多様性は効用と同じ尺度に戻した値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['項目の不公平（効用最大化 → TSFD Rank）', '0.186 → 0.000'], ['効用（効用最大化 → TSFD Rank）', '1.518 → 1.489']],
      venue: 'ICTIR 2021', title: ['User Fairness, Item Fairness, and Diversity', 'for Rankings in Two-Sided Markets'], tsize: 28,
      sub: '二面市場の順位づけにおける利用者の公平性、項目の公平性、多様性', authors: ['Lequn Wang, Thorsten Joachims'], url: 'arxiv.org/abs/2010.01470'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.c1.forEach(function (c, k) { c.setAttribute('opacity', seg(t, 0.8 + k * 1.2, 1.4 + k * 1.2)); });
    S.t1.setAttribute('opacity', seg(t, 4.8, 5.4));
    S.r2.forEach(function (r, k) { r.setAttribute('opacity', seg(t, 8.8 + k * 0.9, 9.3 + k * 0.9)); });
    S.cells3.forEach(function (c) { var v = seg(t, c.t0, c.t0 + 0.3); c.r.setAttribute('opacity', v); c.tx.setAttribute('opacity', v); });
    S.s3a.setAttribute('opacity', seg(t, 17.8, 18.4));
    S.p3.forEach(function (p, k) { p.setAttribute('opacity', seg(t, 19.2 + k * 0.6, 19.7 + k * 0.6)); });
    S.s3b.setAttribute('opacity', seg(t, 21.4, 22.0));
    S.r4.forEach(function (r, k) { r.setAttribute('opacity', seg(t, 24.8 + k * 0.8, 25.3 + k * 0.8)); });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
