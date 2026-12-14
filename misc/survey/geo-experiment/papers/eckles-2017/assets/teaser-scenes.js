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
// teaser-scenes.js — Eckles, Karrer & Ugander, Design and Analysis of Experiments in Networks:
// Reducing Bias from Interference (Journal of Causal Inference 2017; read as arXiv 1404.7530v2, Aug 2014).
// Unofficial explainer. Scenes 1-4 are schematics (labelled 模式図): a ring lattice of 40 vertices
// (each linked to 2 neighbours on each side) stands in for the small-world networks of the paper.
// Scene 4 illustrates Theorem 2.1 with made-up coefficients B_ij; the only paper number shown is the
// "approximately 40% RMSE reduction" stated in the text (p_rw = 0.01, gamma = 0.5).
// Colours: orange = independent assignment (biased); blue = graph cluster randomisation.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '知りたいのは、<span class="B">全員を処置した世界</span>と全員を対照にした世界の差である。', en: '' },
    { ja: '<span class="A">一人ずつ独立に割り当てると、処置の人の隣人の多くは対照</span>で、効果を小さく見積もる。', en: '' },
    { ja: '<span class="B">近い人をクラスタにまとめて同じ条件に割り当てる</span>と、全員処置の世界に近づく。', en: '' },
    { ja: '線形なモデルでは、どんな分け方でも、クラスタ単位の割当のバイアスは独立な割当以下になる。', en: '' },
    { ja: 'ネットワークの実験は、近い単位をまとめて割り当てる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;
  var NV = 40, CX = 300, CY = 285, R = 175;

  // 40 vertices on a ring, each linked to the 2 nearest on each side
  function ring(g) {
    var pos = [];
    for (var k = 0; k < NV; k++) {
      var a = -Math.PI / 2 + 2 * Math.PI * k / NV;
      pos.push([CX + R * Math.cos(a), CY + R * Math.sin(a)]);
    }
    for (var k = 0; k < NV; k++) [1, 2].forEach(function (d) {
      var j = (k + d) % NV;
      if (d === 1) el('line', { x1: pos[k][0], y1: pos[k][1], x2: pos[j][0], y2: pos[j][1], stroke: C.hair, 'stroke-width': 2 }, g);
      else el('path', { d: 'M' + pos[k][0].toFixed(1) + ' ' + pos[k][1].toFixed(1) + ' Q' + ((pos[k][0] + pos[j][0]) / 2 * 0.86 + CX * 0.14).toFixed(1) + ' ' + ((pos[k][1] + pos[j][1]) / 2 * 0.86 + CY * 0.14).toFixed(1) + ' ' + pos[j][0].toFixed(1) + ' ' + pos[j][1].toFixed(1), fill: 'none', stroke: C.hair, 'stroke-width': 1.5 }, g);
    });
    return pos.map(function (p) { return el('circle', { cx: p[0], cy: p[1], r: 10, fill: '#fff', stroke: C.muted, 'stroke-width': 1.5 }, g); });
  }
  function paint(nodes, assign, u) {
    nodes.forEach(function (c, k) {
      var col = assign[k] ? C.b : '#9AA4B2';
      c.setAttribute('fill', H.mix('#FFFFFF', col, u));
      c.setAttribute('stroke', u > 0.5 ? 'none' : C.muted);
    });
  }
  // deterministic independent assignment and 5-vertex cluster assignment
  var rnd = H.rng(7), IND = [], CL = [], CLW = [1, 0, 1, 1, 0, 0, 1, 0];
  for (var k = 0; k < NV; k++) { IND.push(rnd() < 0.5 ? 1 : 0); CL.push(CLW[Math.floor(k / 5)]); }
  function frac(assign) {   // share of the 4 neighbours of treated vertices that are also treated
    var s = 0, n = 0;
    for (var k = 0; k < NV; k++) if (assign[k]) [-2, -1, 1, 2].forEach(function (d) { n++; s += assign[(k + d + NV) % NV]; });
    return Math.round(100 * s / n);
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: two global worlds =====
    var g1 = S.g[0];
    S.n1 = ring(g1);
    S.lab1a = T(g1, CX, CY + 6, '全員を処置', { 'font-size': 20, 'font-weight': 650, 'text-anchor': 'middle', fill: C.b });
    S.lab1b = T(g1, CX, CY + 6, '全員を対照', { 'font-size': 20, 'font-weight': 650, 'text-anchor': 'middle', fill: C.muted });
    S.p1 = TZ.panel(g1, PX, 170, '全体の処置効果', C.b, [['τ = 全員処置 − 全員対照', 15, C.ink, 600], null, ['隣人の行動が自分に響く（干渉）', 15], ['ので、自分の処置だけでは', 15], ['結果が決まらない', 15], null, ['観測できる割当は1つだけ', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: independent assignment =====
    var g2 = S.g[1];
    S.n2 = ring(g2);
    S.p2 = TZ.panel(g2, PX, 170, '独立な割当', C.a, [['処置の人の隣人のうち処置は', 15], [frac(IND) + '%（この図の例）', 17, C.a, 650], null, ['平均の差は、全員処置の世界', 15], ['との差を見落とす', 15], null, ['青 = 処置、灰 = 対照', 14, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: cluster randomisation =====
    var g3 = S.g[2];
    S.arcs = [];
    for (var c = 0; c < 8; c++) {
      var a0 = -Math.PI / 2 + 2 * Math.PI * (c * 5 - 0.45) / NV, a1 = -Math.PI / 2 + 2 * Math.PI * (c * 5 + 4.45) / NV, RR = R + 24;
      S.arcs.push(el('path', { d: 'M' + (CX + RR * Math.cos(a0)).toFixed(1) + ' ' + (CY + RR * Math.sin(a0)).toFixed(1) + ' A' + RR + ' ' + RR + ' 0 0 1 ' + (CX + RR * Math.cos(a1)).toFixed(1) + ' ' + (CY + RR * Math.sin(a1)).toFixed(1), fill: 'none', stroke: CLW[c] ? C.b : C.muted, 'stroke-width': 4, 'stroke-linecap': 'round' }, g3));
    }
    S.n3 = ring(g3);
    S.p3 = TZ.panel(g3, PX, 170, 'グラフクラスタ・ランダム化', C.b, [['5人ずつのクラスタで割当', 15], ['処置の人の隣人のうち処置は', 15], [frac(CL) + '%（この図の例）', 17, C.b, 650], null, ['論文のシミュレーションでは', 15, C.muted], ['3-net のクラスタを使う', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: Theorem 2.1 =====
    var g4 = S.g[3];
    T(g4, 80, 96, '線形モデル E[Yᵢ] = aᵢ + Σⱼ Bᵢⱼ zⱼ（Bᵢⱼ ≥ 0）での推定量の期待値', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var rows = [['真の効果　Σ すべての Bᵢⱼ', 1.0, C.ink], ['クラスタ単位　同じクラスタの Bᵢⱼ', 0.72, C.b], ['独立な割当　自分の Bᵢᵢ だけ', 0.35, C.a]];
    var BX = 400, SC = 400;
    S.bars4 = rows.map(function (r, i) {
      var y = 140 + i * 72;
      T(g4, BX - 14, y + 28, r[0], { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: BX, y: y + 8, width: 0, height: 32, fill: r[2] }, g4);
      var lab = T(g4, BX + 8, y + 30, '', { 'font-size': 15, fill: '#fff' });
      return { rect: rect, lab: lab, w: r[1] * SC, t0: 25 + i * 0.8 };
    });
    el('line', { x1: BX, x2: BX, y1: 132, y2: 360, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.p4 = TZ.panel(g4, 80, 400, '', C.ink, [['どんなクラスタの分け方でもバイアスは独立な割当以下（定理 2.1）。', 15], ['シミュレーション（張り替え確率 0.01、γ = 0.5）では RMSE が約40%下がる。', 15, C.b, 600]]);
    TZ.note(g4, '模式図（棒の長さは例示。40% は論文本文の記述）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['設計', 'クラスタ単位で割り当てる'], ['RMSE（クラスタ性が強い例）', '約40%減']],
      venue: 'JOURNAL OF CAUSAL INFERENCE 2017', title: ['Design and Analysis of Experiments', 'in Networks'], tsize: 30,
      sub: 'ネットワーク上の実験の設計と分析：干渉によるバイアスを減らす',
      authors: ['Dean Eckles, Brian Karrer, Johan Ugander'], url: 'doi.org/10.1515/jci-2015-0021'
    });
    return S;
  }

  var ALL1 = [], ALL0 = [];
  for (var k = 0; k < NV; k++) { ALL1.push(1); ALL0.push(0); }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var sw = seg(t, 3.4, 4.2);
    paint(S.n1, ALL1, seg(t, 0.8, 1.8) * (1 - sw));
    if (sw > 0) S.n1.forEach(function (c) { c.setAttribute('fill', H.mix('#FFFFFF', '#9AA4B2', sw)); c.setAttribute('stroke', 'none'); });
    S.lab1a.setAttribute('opacity', seg(t, 1.2, 1.8) * (1 - sw));
    S.lab1b.setAttribute('opacity', sw);
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    paint(S.n2, IND, seg(t, 9.0, 10.5));
    S.p2.setAttribute('opacity', seg(t, 11.0, 11.8));
    S.arcs.forEach(function (a, i) { a.setAttribute('opacity', seg(t, 17.0 + i * 0.15, 17.6 + i * 0.15)); });
    paint(S.n3, CL, seg(t, 18.6, 20.0));
    S.p3.setAttribute('opacity', seg(t, 20.4, 21.2));
    TZ.renderBars(S.bars4, t);
    S.p4.setAttribute('opacity', seg(t, 28.6, 29.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
