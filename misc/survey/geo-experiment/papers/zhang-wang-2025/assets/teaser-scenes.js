// ---- shared helpers for the geo-experiment explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Zhang & Wang, Online Experimental Design With Estimation-Regret Trade-off Under
// Network Interference (NeurIPS 2025; read as arXiv:2412.03727v3). Unofficial explainer.
// All scenes are schematics (labelled 模式図). Scene 1: super-arm explosion under interference;
// 2: exposure mapping + clusters shrink the arm space; 3: lower bound sqrt(R)*e = Omega(sqrt|U<tspan baseline-shift="sub" font-size="0.75em">E</tspan>|) on
// log-log axes; 4: UCB-TSN timeline (round-robin T1 then UCB); 5: title card.
// Colours: orange = pure UCB (low regret, poor estimate) / uniform (high regret); blue = UCB-TSN.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'ネットワークでは各単位の結果が近隣の処置にも依存し、<span class="A">割当の組合せは K<sup>N</sup> 通り</span>に膨らむ。', en: '' },
    { ja: 'exposure mapping とクラスタで、腕を「近隣の処置の状態」にまとめて数を減らす。', en: '' },
    { ja: 'どの方策でも <span class="B">√後悔 × 推定誤差</span> は √|U<sub>E</sub>| の程度より小さくならない。', en: '' },
    { ja: '<span class="B">UCB-TSN</span> は最初の T<sub>1</sub> 期で腕を順に試して効果を推定し、残りは UCB で後悔を抑える。', en: '' },
    { ja: '干渉のあるオンライン実験で、推定と後悔のパレート最適なトレードオフを示す。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  // a small network: 1 hub + 4 clusters of 5 nodes
  function network(g, cx, cy, rnd) {
    var nodes = [{ x: cx, y: cy, c: 0 }], edges = [];
    for (var q = 0; q < 4; q++) {
      var ang = Math.PI / 4 + q * Math.PI / 2, kx = cx + Math.cos(ang) * 150, ky = cy + Math.sin(ang) * 130;
      for (var k = 0; k < 5; k++) {
        var a2 = k / 5 * 2 * Math.PI + rnd();
        nodes.push({ x: kx + Math.cos(a2) * 42, y: ky + Math.sin(a2) * 36, c: q + 1 });
      }
    }
    for (var i = 1; i < nodes.length; i++) {
      edges.push([0, i]);
      for (var j = i + 1; j < nodes.length; j++) if (nodes[i].c === nodes[j].c && rnd() < 0.5) edges.push([i, j]);
    }
    var eg = el('g', {}, g);
    edges.forEach(function (e) { el('line', { x1: nodes[e[0]].x, y1: nodes[e[0]].y, x2: nodes[e[1]].x, y2: nodes[e[1]].y, stroke: C.hair, 'stroke-width': 1.4 }, eg); });
    nodes.forEach(function (n) { n.e = el('circle', { cx: n.x, cy: n.y, r: n.c === 0 ? 14 : 10, fill: '#fff', stroke: C.ink, 'stroke-width': 1.8 }, g); });
    return nodes;
  }

  // log-log axes: x = log R in [0,1] (log_T), y = log e
  var FX0 = 110, FX1 = 560, FY0 = 440, FY1 = 120;
  function fx(v) { return FX0 + v * (FX1 - FX0); }
  function fy(v) { return FY0 - v * (FY0 - FY1); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    S.n1 = network(g1, 320, 290, H.rng(11));
    S.p1 = TZ.panel(g1, PX, 150, '干渉のあるバンディット', C.a, [['単位 i の結果は全体の割当 A に依存', 15], null, ['腕 = 全単位への割当の組', 15], ['その数は K<tspan baseline-shift="super" font-size="0.75em">N</tspan>', 18, C.a, 650], ['K = 2、N = 30 でも 2<tspan baseline-shift="super" font-size="0.75em">30</tspan> 通り', 15], null, ['そのままでは後悔が', 15, C.muted], ['ほぼ T に比例してしまう（命題1）', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    var rnd2 = H.rng(11);
    S.n2 = network(g2, 320, 290, rnd2);
    S.hull2 = el('g', {}, g2);
    for (var q = 0; q < 4; q++) {
      var ang = Math.PI / 4 + q * Math.PI / 2;
      el('ellipse', { cx: 320 + Math.cos(ang) * 150, cy: 290 + Math.sin(ang) * 130, rx: 64, ry: 56, fill: 'none', stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, S.hull2);
    }
    S.p2 = TZ.panel(g2, PX, 150, 'exposure mapping', C.b, [['s<tspan baseline-shift="sub" font-size="0.75em">i</tspan> = S(i, A, H)：単位 i の', 15], ['「さらされ方」を d<tspan baseline-shift="sub" font-size="0.75em">s</tspan> 通りに要約', 15], ['例：処置された近隣が半分未満か', 15], null, ['同じクラスタは同じ exposure', 15], ['腕の数 |U<tspan baseline-shift="sub" font-size="0.75em">E</tspan>| ≤ d<tspan baseline-shift="sub" font-size="0.75em">s</tspan><tspan baseline-shift="super" font-size="0.75em">C</tspan>', 18, C.b, 650], null, ['青 = 処置、灰 = 対照', 14, C.muted]]);
    TZ.note(g2, '模式図（点線 = クラスタ）');

    // ===== scene 3: lower bound =====
    var g3 = S.g[2];
    el('line', { x1: FX0, x2: FX1 + 30, y1: FY0, y2: FY0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: FX0, x2: FX0, y1: FY0, y2: FY1 - 20, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, FX1 + 30, FY0 + 30, '後悔 R（対数）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g3, FX0 - 10, FY1 - 34, '推定誤差 e（対数）', { 'font-size': 15, fill: C.muted });
    S.inf3 = el('polygon', { points: [fx(0), fy(0.75), fx(0), FY0, fx(1), FY0, fx(1), fy(0.25)].join(' '), fill: C.panel }, g3);
    g3.insertBefore(S.inf3, g3.firstChild);
    S.f3a = el('line', { x1: fx(0), y1: fy(0.75), x2: fx(1), y2: fy(0.25), stroke: C.b, 'stroke-width': 4 }, g3);
    S.f3b = el('line', { x1: fx(0), y1: fy(0.95), x2: fx(1), y2: fy(0.45), stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': '8 6' }, g3);
    S.l3a = T(g3, fx(1) - 4, fy(0.25) + 26, '|U<tspan baseline-shift="sub" font-size="0.75em">E</tspan>| が小さい', { 'font-size': 14, fill: C.b, 'text-anchor': 'end' });
    S.l3b = T(g3, fx(0.62), fy(0.64) - 12, '|U<tspan baseline-shift="sub" font-size="0.75em">E</tspan>| が大きい', { 'font-size': 14, fill: C.b });
    S.it3 = T(g3, fx(0.08), fy(0.12), '達成できない領域', { 'font-size': 16, fill: C.muted });
    S.p3 = TZ.panel(g3, PX, 170, '下界（定理4）', C.b, [['√R · e = Ω(√|U<tspan baseline-shift="sub" font-size="0.75em">E</tspan>|)', 18, C.ink, 650], null, ['達成すればパレート最適（定理5）', 15], null, ['腕の数が増えるほど', 15, C.muted], ['フロンティアは外側へ', 15, C.muted]]);
    TZ.note(g3, '模式図（両対数）');

    // ===== scene 4: UCB-TSN timeline =====
    var g4 = S.g[3], LX0 = 80, LX1 = 880, NB = 64, BWd = (LX1 - LX0) / NB;
    function lane(y, label, color, t1, seed) {
      T(g4, LX0, y - 12, label, { 'font-size': 16, 'font-weight': 650, fill: color });
      var r = H.rng(seed), cells = [];
      var pal = [C.b, '#5B7FE0', '#9DB3EE', '#123A9E'];
      for (var k = 0; k < NB; k++) {
        var arm = k < t1 ? k % 4 : (r() < 0.9 ? 0 : 1 + Math.floor(r() * 3));
        if (color === C.a && t1 === NB) arm = k % 4;
        var f = color === C.a ? (arm === 0 ? C.a : ['#E8956A', '#F3C3A6', '#9A3412'][arm - 1]) : pal[arm];
        cells.push(el('rect', { x: LX0 + k * BWd, y: y, width: BWd - 1.5, height: 34, fill: f, opacity: 0 }, g4));
      }
      return cells;
    }
    S.c4 = [lane(120, 'UCB のみ（T₁ = 0）', C.a, 0, 3), lane(220, 'UCB-TSN（T₁ = √(|U<tspan baseline-shift="sub" font-size="0.75em">E</tspan>| T)）', C.b, 16, 5), lane(340, '一様に試し続ける（T₁ = T）', C.a, NB, 9)];
    S.br4 = el('g', {}, g4);
    el('path', { d: 'M' + LX0 + ' 266 l0 8 l' + (16 * BWd) + ' 0 l0 -8', fill: 'none', stroke: C.b, 'stroke-width': 2 }, S.br4);
    T(S.br4, LX0 + 8 * BWd, 294, '順番に試して効果を推定', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    T(S.br4, LX0 + 40 * BWd, 294, 'UCB で良い腕に寄せる', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    S.p4 = el('g', {}, g4);
    T(S.p4, LX0, 432, '推定誤差 Õ(√(|U<tspan baseline-shift="sub" font-size="0.75em">E</tspan>| / T₁))（定理6）', { 'font-size': 16, fill: C.ink });
    T(S.p4, LX0, 462, '後悔 Õ(√(|U<tspan baseline-shift="sub" font-size="0.75em">E</tspan>| T) + T₁)（定理7）', { 'font-size': 16, fill: C.ink });
    T(S.p4, 520, 432, 'T₁ = √(|U<tspan baseline-shift="sub" font-size="0.75em">E</tspan>| T) なら', { 'font-size': 16, fill: C.b, 'font-weight': 650 });
    T(S.p4, 520, 462, '√R · e = Õ(√|U<tspan baseline-shift="sub" font-size="0.75em">E</tspan>|)（系8）', { 'font-size': 16, fill: C.b, 'font-weight': 650 });
    T(g4, LX1, 100, '時間 →', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    TZ.note(g4, '模式図（色 = 選んだ exposure の腕）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['後悔と推定誤差の下界', '√R · e = Ω(√|U<tspan baseline-shift="sub" font-size="0.75em">E</tspan>|)'], ['達成するアルゴリズム', 'UCB-TSN / EXP3-TSN']],
      venue: 'NEURIPS 2025', title: ['Online Experimental Design With Estimation-Regret', 'Trade-off Under Network Interference'], tsize: 26,
      sub: 'ネットワーク干渉のもとで推定と後悔のトレードオフをとるオンライン実験の設計',
      authors: ['Zhiheng Zhang, Zichen Wang'], url: 'arxiv.org/abs/2412.03727'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.p1.setAttribute('opacity', seg(t, 2.0, 2.8));
    // scene 2: colour nodes by a fixed assignment (hub treated), clusters appear
    var asg = [1, 1, 0, 1, 0, 0, 1, 1, 1, 0, 0, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1];
    var k2 = seg(t, 8.8, 9.8);
    S.n2.forEach(function (n, i) { n.e.setAttribute('fill', H.mix('#FFFFFF', asg[i] ? C.b : C.gray, k2)); });
    S.hull2.setAttribute('opacity', seg(t, 10.4, 11.2));
    S.p2.setAttribute('opacity', seg(t, 11.2, 12.0));
    S.inf3.setAttribute('opacity', seg(t, 16.8, 17.6));
    S.it3.setAttribute('opacity', seg(t, 17.2, 17.9));
    S.f3a.setAttribute('opacity', seg(t, 17.8, 18.6));
    S.l3a.setAttribute('opacity', seg(t, 18.4, 19.0));
    S.p3.setAttribute('opacity', seg(t, 19.0, 19.8));
    S.f3b.setAttribute('opacity', seg(t, 21.0, 21.8));
    S.l3b.setAttribute('opacity', seg(t, 21.4, 22.0));
    var u = seg(t, 24.6, 29.0) * 64;
    S.c4.forEach(function (lane) { lane.forEach(function (c, k) { c.setAttribute('opacity', u > k ? 1 : 0); }); });
    S.br4.setAttribute('opacity', seg(t, 27.0, 27.8));
    S.p4.setAttribute('opacity', seg(t, 29.2, 30.0));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
