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
// teaser-scenes.js — Wang, Samii, Chang & Aronow, Design-Based Inference for Spatial Experiments
// under Unknown Interference (Annals of Applied Statistics 2025; read as arXiv v5). Unofficial explainer.
// All scenes are schematics (labelled 模式図). Scene 1 shows effects bleeding out of treated nodes;
// scene 2 the circle average at distance d; scene 3 the Hajek contrast of circle averages;
// scene 4 a made-up AME curve over distance with a confidence band.
// Colours: orange = spillover that standard analyses ignore; blue = treated nodes / AME.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '処置の効果は周囲へ<span class="A">漏れ出し、ほかの処置地点からの効果と重なる</span>。', en: '' },
    { ja: '各地点のまわり、距離 d の円周上で結果を平均する（円平均）。', en: '' },
    { ja: '処置地点と対照地点の円平均の差が、距離 d の<span class="B">平均周辺化効果（AME）</span>を推定する。', en: '' },
    { ja: 'd を動かすと距離ごとの効果曲線が得られ、空間 HAC 分散で信頼区間をつける。', en: '' },
    { ja: '干渉の形を指定せずに、ランダム化だけで空間の波及を測る。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  // a fixed set of intervention nodes on a jittered grid (map area 60..580 x 70..470)
  var rnd = H.rng(11), NODES = [];
  for (var r = 0; r < 4; r++) for (var c = 0; c < 5; c++) {
    NODES.push({ x: 100 + c * 110 + (rnd() - 0.5) * 50, y: 110 + r * 105 + (rnd() - 0.5) * 40, z: rnd() < 0.5 ? 1 : 0 });
  }
  NODES[7].z = 1; NODES[12].z = 0;   // keep the scene-2 focus node treated, a neighbour control

  function map(g) {
    el('rect', { x: 40, y: 60, width: 560, height: 430, rx: 12, fill: '#F7F8FA', stroke: C.hair }, g);
  }
  function dots(g, rad) {
    return NODES.map(function (n) {
      return el('circle', { cx: n.x, cy: n.y, r: rad || 9, fill: n.z ? C.b : C.gray }, g);
    });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: spillovers bleed out and overlap =====
    var g1 = S.g[0];
    map(g1);
    S.r1 = [];
    NODES.forEach(function (n) {
      if (!n.z) return;
      for (var k = 0; k < 3; k++) S.r1.push({ e: el('circle', { cx: n.x, cy: n.y, r: 0, fill: 'none', stroke: C.a, 'stroke-width': 1.6 }, g1), k: k });
    });
    dots(g1);
    S.p1 = TZ.panel(g1, PX, 170, '空間実験', C.ink, [['地点ごとに処置を無作為に割り当てる', 15], null, ['効果は距離とともに広がり、', 15, C.a, 600], ['ほかの地点の効果と重なる', 15, C.a, 600], null, ['波及の形（曝露写像）は', 15, C.muted], ['事前にはわからない', 15, C.muted]]);
    T(g1, 40, 515, '青 = 処置地点、灰 = 対照地点', { 'font-size': 14, fill: C.muted });
    TZ.note(g1, '模式図');

    // ===== scene 2: circle average =====
    var g2 = S.g[1];
    map(g2);
    dots(g2);
    var F = NODES[7];
    S.ring2 = el('circle', { cx: F.x, cy: F.y, r: 0, fill: 'none', stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': '7 5' }, g2);
    S.rad2 = el('line', { x1: F.x, y1: F.y, x2: F.x, y2: F.y, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    S.dl2 = el('text', { x: F.x, y: F.y - 8, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g2);
    S.pts2 = [];
    for (var k = 0; k < 16; k++) S.pts2.push({ e: el('circle', { cx: F.x, cy: F.y, r: 4.5, fill: C.b }, g2), a: k / 16 * 2 * Math.PI });
    S.p2 = TZ.panel(g2, PX, 170, '円平均', C.b, [['地点 i から距離 d の円周上の', 15], ['結果の平均 μ_i(d)', 15, C.ink, 650], null, ['ほかの地点からの効果も含む', 15, C.muted], ['円どうしは重なってよい', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: Hajek contrast =====
    var g3 = S.g[2];
    var AX0 = 120, AX1 = 560;
    function ax(v) { return AX0 + v * (AX1 - AX0); }
    [[200, '処置地点の円平均', C.b, 1, 0.58], [340, '対照地点の円平均', C.gray, 0, 0.40]].forEach(function (row) {
      T(g3, AX0, row[0] - 50, row[1], { 'font-size': 16, 'font-weight': 650, fill: row[2] === C.gray ? C.muted : C.b });
      el('line', { x1: AX0, x2: AX1, y1: row[0], y2: row[0], stroke: C.hair, 'stroke-width': 1.5 }, g3);
    });
    var r3 = H.rng(5);
    S.d3 = [];
    for (var j = 0; j < 20; j++) {
      var tr = j % 2 === 0, v = (tr ? 0.58 : 0.40) + (r3() - 0.5) * 0.36;
      S.d3.push({ e: el('circle', { cx: ax(v), cy: (tr ? 200 : 340) + (r3() - 0.5) * 26, r: 7, fill: tr ? C.b : C.gray, opacity: 0 }, g3), j: j });
    }
    S.m3 = [[200, 0.58, C.b], [340, 0.40, C.ink]].map(function (m) {
      return el('line', { x1: ax(m[1]), x2: ax(m[1]), y1: m[0] - 26, y2: m[0] + 26, stroke: m[2], 'stroke-width': 4, opacity: 0 }, g3);
    });
    S.gap3 = el('g', { opacity: 0 }, g3);
    el('line', { x1: ax(0.40), x2: ax(0.58), y1: 420, y2: 420, stroke: C.b, 'stroke-width': 4 }, S.gap3);
    el('line', { x1: ax(0.40), x2: ax(0.40), y1: 366, y2: 430, stroke: C.ink, 'stroke-width': 1, 'stroke-dasharray': '3 3' }, S.gap3);
    el('line', { x1: ax(0.58), x2: ax(0.58), y1: 226, y2: 430, stroke: C.b, 'stroke-width': 1, 'stroke-dasharray': '3 3' }, S.gap3);
    T(S.gap3, ax(0.49), 452, '差 = AME(d) の推定', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.p3 = TZ.panel(g3, PX, 170, 'Hajek 推定量', C.b, [['円平均を処置指標に回帰した係数', 15], null, ['割当がベルヌーイなら', 15], ['HT 推定量は AME に不偏', 15, C.ink, 600], null, ['干渉の届く距離に上限があれば', 15, C.muted], ['漸近正規', 15, C.muted]]);
    TZ.note(g3, '模式図（距離 d を1つ固定）');

    // ===== scene 4: AME curve over distance =====
    var g4 = S.g[3];
    var X0 = 100, X1 = 580, Y0 = 280;
    function cx(d) { return X0 + d / 15 * (X1 - X0); }
    function cy(v) { return Y0 - v * 180; }
    function curve(d) { return -0.9 * Math.exp(-d / 1.6) + 0.35 * Math.exp(-Math.pow(d - 4.5, 2) / 4) ; }
    function half(d) { return 0.18 + d * 0.025; }
    el('line', { x1: X0, x2: X1, y1: cy(0), y2: cy(0), stroke: C.ink, 'stroke-width': 1.2 }, g4);
    el('line', { x1: X0, x2: X0, y1: 110, y2: 470, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    [0, 5, 10, 15].forEach(function (d) { T(g4, cx(d), 496, d + ' km', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }); });
    T(g4, X1, 522, '処置地点からの距離 d', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g4, X0 - 10, 96, 'AME(d)', { 'font-size': 15, fill: C.muted });
    T(g4, X0 - 8, cy(0) + 5, '0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var up = '', lo = '', mid = '';
    for (var d = 0; d <= 15.001; d += 0.25) {
      up += (d ? 'L' : 'M') + cx(d).toFixed(1) + ' ' + cy(curve(d) + half(d)).toFixed(1);
      mid += (d ? 'L' : 'M') + cx(d).toFixed(1) + ' ' + cy(curve(d)).toFixed(1);
    }
    for (var d2 = 15; d2 >= -0.001; d2 -= 0.25) lo += 'L' + cx(d2).toFixed(1) + ' ' + cy(curve(d2) - half(d2)).toFixed(1);
    S.band4 = el('path', { d: up + lo + 'Z', fill: C.bsoft, opacity: 0 }, g4);
    g4.insertBefore(S.band4, g4.firstChild);
    S.cur4 = el('path', { d: mid, fill: 'none', stroke: C.b, 'stroke-width': 4, 'stroke-dasharray': 1400, 'stroke-dashoffset': 1400 }, g4);
    S.mk4 = el('line', { x1: cx(0), x2: cx(0), y1: 110, y2: 470, stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '5 4', opacity: 0 }, g4);
    S.p4 = TZ.panel(g4, PX, 170, '距離ごとの効果曲線', C.b, [['d = 0：処置地点そのものへの効果', 15], ['d > 0：周囲への波及', 15], null, ['帯 = 空間 HAC 分散による', 15, C.muted], ['各点の信頼区間', 15, C.muted], null, ['区間での合計や最大は', 15, C.muted], ['ランダム化検定で検定できる', 15, C.muted]]);
    TZ.note(g4, '模式図（曲線は架空）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['推定対象', '距離 d ごとの AME'], ['推定と推論', 'Hajek ＋ 空間 HAC']],
      venue: 'ANNALS OF APPLIED STATISTICS 2025', title: ['Design-Based Inference for Spatial', 'Experiments under Unknown Interference'], tsize: 29,
      sub: '干渉の形がわからない空間実験に対するデザインベースの推論',
      authors: ['Ye Wang, Cyrus Samii, Haoge Chang, P. M. Aronow'], url: 'doi.org/10.1214/24-AOAS1986'
    });
    S.F = F;
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1: three expanding rings per treated node
    S.r1.forEach(function (o) {
      var u = ((t - 0.8 - o.k * 1.2) / 3.6);
      if (t < 0.8 + o.k * 1.2) { o.e.setAttribute('r', 0); o.e.setAttribute('opacity', 0); return; }
      u = u - Math.floor(u);
      o.e.setAttribute('r', 8 + u * 70);
      o.e.setAttribute('opacity', 0.75 * (1 - u));
    });
    S.p1.setAttribute('opacity', seg(t, 2.0, 2.8));
    // scene 2: ring grows to radius 120
    var u2 = seg(t, 9.0, 11.5), R = 20 + 100 * u2, F = S.F;
    S.ring2.setAttribute('r', R);
    S.rad2.setAttribute('x2', F.x + R);
    S.dl2.setAttribute('x', F.x + R / 2);
    S.dl2.textContent = 'd';
    S.pts2.forEach(function (p, i) {
      var o = seg(t, 11.8 + i * 0.08, 12.1 + i * 0.08);
      p.e.setAttribute('cx', F.x + R * Math.cos(p.a));
      p.e.setAttribute('cy', F.y + R * Math.sin(p.a));
      p.e.setAttribute('opacity', o);
    });
    S.p2.setAttribute('opacity', seg(t, 12.8, 13.6));
    // scene 3
    S.d3.forEach(function (d) { d.e.setAttribute('opacity', seg(t, 16.8 + d.j * 0.08, 17.2 + d.j * 0.08)); });
    S.m3.forEach(function (m) { m.setAttribute('opacity', seg(t, 19.0, 19.6)); });
    S.gap3.setAttribute('opacity', seg(t, 20.0, 20.8));
    S.p3.setAttribute('opacity', seg(t, 21.0, 21.8));
    // scene 4
    S.band4.setAttribute('opacity', seg(t, 27.0, 28.0));
    S.cur4.setAttribute('stroke-dashoffset', 1400 * (1 - seg(t, 24.8, 27.5)));
    var m = seg(t, 28.0, 31.5);
    S.mk4.setAttribute('opacity', seg(t, 27.8, 28.2) * (1 - seg(t, 31.6, 32.2)));
    S.mk4.setAttribute('x1', 100 + m * 480); S.mk4.setAttribute('x2', 100 + m * 480);
    S.p4.setAttribute('opacity', seg(t, 26.0, 26.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
