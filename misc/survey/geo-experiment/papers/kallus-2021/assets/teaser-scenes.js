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
// teaser-scenes.js — Kallus, On the Optimality of Randomization in Experimental Design (JRSS B 2021).
// Unofficial explainer. All scenes are schematics (labelled 模式図).
// Scene 1: designs as probability distributions over the 35 partitions of 8 units.
// Scene 2: worst-case B of a single partition = (n−1) × complete randomization.
// Scene 3: optimal design moves from CR to a single partition as the structure K gets stronger.
// Scene 4: inference constraint sigma(W) <= alpha/2 (alpha = 0.05).
// Colours: orange = single partition (deterministic up to labels); blue = randomized designs (CR / MSOD).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '設計とは、単位の<span class="B">分割の上の確率分布</span>である。', en: '' },
    { ja: '構造を仮定しなければ完全ランダム化が最適で、<span class="A">1つの分割だけでは最悪の場合 n−1 倍</span>悪い。', en: '' },
    { ja: '仮定する構造が強いほど最適な設計は1つの分割に近づくが、その間では<span class="B">複数の分割の混合</span>が最適になる。', en: '' },
    { ja: 'ランダム化検定のために、<span class="B">各割当の確率を α/2 以下</span>に制約して最適化する。', en: '' },
    { ja: '分散の最悪の場合を最小にしても、ランダム化は残る。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var NP = 35;   // partitions of 8 units into 4 + 4, up to label swap

  // bar chart of probabilities over NP partitions; returns rect array
  function barRow(g, x0, y0, w, h, label, color) {
    T(g, x0 - 14, y0 - h / 2 + 6, label, { 'font-size': 16, 'font-weight': 650, fill: color, 'text-anchor': 'end' });
    el('line', { x1: x0, x2: x0 + w, y1: y0, y2: y0, stroke: C.ink, 'stroke-width': 1.2 }, g);
    var bw = w / NP, rs = [];
    for (var k = 0; k < NP; k++) rs.push(el('rect', { x: x0 + k * bw + 1, y: y0, width: bw - 2, height: 0, fill: color }, g));
    return { rs: rs, y0: y0, h: h };
  }
  function setBars(row, probs, u, pmax) {
    row.rs.forEach(function (r, k) {
      var hh = row.h * Math.min(1, (probs[k] || 0) / pmax) * u;
      r.setAttribute('y', row.y0 - hh); r.setAttribute('height', hh);
    });
  }
  var CR = [], SINGLE = [], MSOD = [];
  for (var k = 0; k < NP; k++) { CR.push(1 / NP); SINGLE.push(k === 12 ? 1 : 0); }
  [[4, 0.3], [9, 0.22], [12, 0.18], [20, 0.14], [27, 0.1], [31, 0.06]].forEach(function (p) { MSOD[p[0]] = p[1]; });

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    // eight units, coloured by one example partition
    var part = [1, 0, 0, 1, 1, 0, 1, 0];
    S.u1 = part.map(function (p, i) {
      return el('circle', { cx: 330 + i * 44, cy: 70, r: 15, fill: '#fff', stroke: C.ink, 'stroke-width': 1.5 }, g1);
    });
    S.part1 = part;
    T(g1, 310, 76, '8単位', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g1, 690, 76, '分割は 35 通り', { 'font-size': 15, fill: C.muted });
    S.r1 = [barRow(g1, 250, 220, 600, 90, '完全ランダム化', C.b), barRow(g1, 250, 345, 600, 90, 'MSOD（混合）', C.b), barRow(g1, 250, 470, 600, 90, '1つの分割', C.a)];
    T(g1, 550, 500, '横 = 35 通りの分割、高さ = 選ぶ確率', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 80, 90, '置換対称な集合 M での最悪の誤差項 B', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    var BX = 300, BWID = 560;
    T(g2, BX - 14, 196, '完全ランダム化', { 'font-size': 16, fill: C.b, 'text-anchor': 'end', 'font-weight': 650 });
    T(g2, BX - 14, 296, '1つの分割', { 'font-size': 16, fill: C.a, 'text-anchor': 'end', 'font-weight': 650 });
    S.cr2 = el('rect', { x: BX, y: 170, width: 0, height: 40, fill: C.b }, g2);
    S.sg2 = el('rect', { x: BX, y: 270, width: 0, height: 40, fill: C.a }, g2);
    S.crl2 = T(g2, BX + 8, 236, 'C', { 'font-size': 15, fill: C.b, 'font-weight': 600 });
    S.sgl2 = el('text', { x: BX, y: 336, 'font-size': 15, fill: C.a, 'font-weight': 600 }, g2);
    S.n2 = el('text', { x: 80, y: 420, 'font-size': 26, 'font-weight': 650, fill: C.ink }, g2);
    T(g2, 80, 460, 'C が n の程度なら、完全ランダム化の分散は 1/n で減るが、1つの分割では減らない', { 'font-size': 15, fill: C.muted });
    S.BX = BX; S.BWID = BWID;
    TZ.note(g2, '模式図（横棒の長さは比 n−1 を表す）');

    // ===== scene 3 =====
    var g3 = S.g[2];
    S.r3 = barRow(g3, 250, 250, 600, 140, '最適な設計', C.b);
    var AX0 = 250, AX1 = 850, AY = 360;
    el('line', { x1: AX0, x2: AX1, y1: AY, y2: AY, stroke: C.hair, 'stroke-width': 8, 'stroke-linecap': 'round' }, g3);
    T(g3, AX0, AY + 36, 'K ∝ I（構造なし）', { 'font-size': 15, fill: C.muted });
    T(g3, AX1, AY + 36, 'K の階数 1', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g3, (AX0 + AX1) / 2, AY + 70, '仮定する構造の強さ', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.dot3 = el('circle', { cx: AX0, cy: AY, r: 12, fill: C.b }, g3);
    S.lab3 = el('text', { x: 550, y: 80, 'font-size': 20, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' }, g3);
    S.AX0 = AX0; S.AX1 = AX1;
    TZ.note(g3, '模式図（混合の重みは例示）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    var IX0 = 140, IW = 700, IY = 330, IH = 220, NB = 40;
    el('line', { x1: IX0, x2: IX0 + IW, y1: IY, y2: IY, stroke: C.ink, 'stroke-width': 1.2 }, g4);
    S.cap4 = el('line', { x1: IX0, x2: IX0 + IW, y1: IY - IH * 0.1, y2: IY - IH * 0.1, stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, g4);
    T(g4, IX0 + IW + 6, IY - IH * 0.1 + 5, 'α/2', { 'font-size': 15, fill: C.a, 'font-weight': 650 });
    S.b4 = [];
    for (var j = 0; j < NB; j++) S.b4.push(el('rect', { x: IX0 + j * IW / NB + 2, y: IY, width: IW / NB - 4, height: 0, fill: C.b }, g4));
    S.IX = [IX0, IW, IY, IH, NB];
    S.t4a = T(g4, 140, 400, '1つの分割（W と −W に 1/2 ずつ）：両側検定の p 値は常に 1', { 'font-size': 16, fill: C.a, 'font-weight': 600 });
    S.t4b = T(g4, 140, 400, '上位 2T 個の割当に確率を分ける：T ≥ 1/α が必要（α = 0.05 なら 20）', { 'font-size': 16, fill: C.b, 'font-weight': 600 });
    T(g4, 140, 440, '重みは半正定値計画で決める（各重み ≤ α/2）', { 'font-size': 15, fill: C.muted });
    TZ.note(g4, '模式図（縦軸は割当の確率、上端は切っている）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['1つの分割の最悪の場合', '完全ランダム化の n−1 倍'], ['推論の制約つき MSOD', '各割当の確率 ≤ α/2']],
      venue: 'JRSS SERIES B 2021', title: ['On the Optimality of Randomization', 'in Experimental Design'], tsize: 30,
      sub: '実験計画におけるランダム化の最適性',
      authors: ['Nathan Kallus'], url: 'doi.org/10.1111/rssb.12412'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1
    var u0 = seg(t, 0.5, 1.5);
    S.u1.forEach(function (c, i) { c.setAttribute('fill', u0 > 0.5 ? (S.part1[i] ? C.b : C.gray) : '#fff'); });
    setBars(S.r1[0], CR, seg(t, 1.5, 3.0), 0.35);
    setBars(S.r1[1], MSOD, seg(t, 3.0, 4.5), 0.35);
    setBars(S.r1[2], SINGLE, seg(t, 4.5, 6.0), 0.35);
    // scene 2
    S.cr2.setAttribute('width', S.BWID / 19 * seg(t, 8.6, 9.4));
    var n = 4 + Math.round(16 * seg(t, 10.0, 14.0));
    var w = S.BWID * (n - 1) / 19 * seg(t, 9.4, 10.0);
    S.sg2.setAttribute('width', w);
    S.sgl2.setAttribute('x', S.BX + 8);
    S.sgl2.textContent = 'C × (n − 1) = ' + (n - 1) + 'C';
    S.sgl2.setAttribute('opacity', seg(t, 9.6, 10.0));
    S.n2.textContent = 'n = ' + n + '：' + (n - 1) + ' 倍';
    S.n2.setAttribute('opacity', seg(t, 9.8, 10.4));
    // scene 3
    var u = seg(t, 17.5, 22.5);
    S.dot3.setAttribute('cx', S.AX0 + u * (S.AX1 - S.AX0));
    var m = Math.max(1, Math.round(Math.pow(NP, 1 - u)));
    var pr = []; for (var k = 0; k < NP; k++) pr.push(0);
    for (var j = 0; j < m; j++) pr[Math.floor((j * 11 + 12) % NP)] = 1 / m;
    setBars(S.r3, pr, seg(t, 16.6, 17.4), 1 / 3);
    S.lab3.textContent = m === NP ? '完全ランダム化（35 通りに等確率）' : m === 1 ? '1つの分割' : 'MSOD：' + m + ' 通りの分割の混合';
    // scene 4
    var v = seg(t, 28.0, 30.0), X = S.IX;
    S.b4.forEach(function (r, j) {
      var single = (j === 19 || j === 20) ? 0.5 : 0;
      var p = single * (1 - v) + (1 / X[4]) * v;
      var hh = Math.min(X[3], X[3] * p / 0.25) * seg(t, 24.8, 25.6);
      r.setAttribute('y', X[2] - hh); r.setAttribute('height', hh);
      r.setAttribute('fill', v < 0.5 ? C.a : C.b);
    });
    S.t4a.setAttribute('opacity', seg(t, 25.4, 26.0) * (1 - seg(t, 27.4, 28.0)));
    S.t4b.setAttribute('opacity', seg(t, 29.6, 30.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
