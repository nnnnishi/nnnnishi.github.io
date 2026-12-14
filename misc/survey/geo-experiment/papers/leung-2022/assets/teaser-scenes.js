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
// teaser-scenes.js — Leung, Rate-Optimal Cluster-Randomized Designs for Spatial Interference
// (Annals of Statistics 2022; read as arXiv v4). Unofficial explainer.
// All scenes are schematics (labelled 模式図). Scene 2/3 draw a 4x4 square partition with random cluster
// assignment; scene 4 draws bias ~ (n/m)^-1 and variance ~ 1/m against log m (worst-case decay).
// Colours: orange = bias from interference across small clusters; blue = cluster design / chosen m_n.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '処置の影響は距離とともに弱まるが、<span class="A">どこかで0になるとは限らない</span>。', en: '' },
    { ja: '空間を <span class="B">m<sub>n</sub> 個の正方形</span>に分け、クラスタごとに処置か対照かを決める。', en: '' },
    { ja: '近傍（クラスタの半分の半径）が<span class="B">すべて処置かすべて対照</span>の単位を比べて推定する。', en: '' },
    { ja: 'クラスタが小さいと<span class="A">偏り</span>、少ないと分散が大きい。最悪の場合は m<sub>n</sub> = n<sup>2/3</sup>。', en: '' },
    { ja: '地域をどの粒度で区切るかを、偏りと分散の釣り合いで決める。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  // square map shared by scenes 1-3
  var MX = 120, MY = 70, MS = 400, G = 4;
  var rnd = H.rng(11), PTS = [];
  for (var k = 0; k < 150; k++) PTS.push([MX + 8 + rnd() * (MS - 16), MY + 8 + rnd() * (MS - 16)]);
  var ASSIGN = [1, 0, 0, 1, 0, 1, 1, 0, 1, 1, 0, 0, 0, 1, 0, 1];
  function cell(x, y) { return Math.min(G - 1, Math.floor((y - MY) / (MS / G))) * G + Math.min(G - 1, Math.floor((x - MX) / (MS / G))); }
  function frame(g) { el('rect', { x: MX, y: MY, width: MS, height: MS, fill: 'none', stroke: C.ink, 'stroke-width': 1.5 }, g); }
  function dots(g) {
    return PTS.map(function (p) { return el('circle', { cx: p[0], cy: p[1], r: 4.5, fill: C.gray }, g); });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: decaying interference =====
    var g1 = S.g[0];
    frame(g1);
    S.d1 = dots(g1);
    var cx = MX + MS * 0.45, cy = MY + MS * 0.5;
    S.ring1 = [150, 100, 55].map(function (r, i) {
      return el('circle', { cx: cx, cy: cy, r: r, fill: C.a, 'fill-opacity': 0.08 + i * 0.08, stroke: 'none' }, g1);
    });
    S.src1 = el('circle', { cx: cx, cy: cy, r: 9, fill: C.a }, g1);
    S.p1 = TZ.panel(g1, PX, 150, '空間的な干渉', C.a, [['影響の大きさ ≤ ψ(距離)', 16, C.ink, 600], ['ψ は s^−2 より速く減衰', 15], null, ['既知の距離 K で切れる', 15, C.muted], ['とは仮定しない', 15, C.muted], null, ['推定したいのは全員処置と', 15], ['誰も処置しない場合の差', 15]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: square clusters =====
    var g2 = S.g[1];
    S.cells2 = [];
    for (var c = 0; c < G * G; c++) {
      var r = el('rect', { x: MX + (c % G) * MS / G, y: MY + Math.floor(c / G) * MS / G, width: MS / G, height: MS / G, fill: ASSIGN[c] ? C.bsoft : '#fff', stroke: C.ink, 'stroke-width': 1.2 }, g2);
      S.cells2.push(r);
    }
    frame(g2);
    S.d2 = dots(g2);
    S.p2 = TZ.panel(g2, PX, 150, 'クラスタ・ランダム化', C.b, [['m_n 個の同じ大きさの正方形', 15], ['半径 r_n ≈ √(n / m_n)', 15, C.ink, 600], null, ['各クラスタを確率 p で処置', 15], ['クラスタ内は全員同じ割当', 15], null, ['青 = 処置、白 = 対照', 14, C.muted]]);
    TZ.note(g2, '模式図（m_n = 16）');

    // ===== scene 3: neighbourhood exposure =====
    var g3 = S.g[2];
    for (var c = 0; c < G * G; c++) el('rect', { x: MX + (c % G) * MS / G, y: MY + Math.floor(c / G) * MS / G, width: MS / G, height: MS / G, fill: ASSIGN[c] ? C.bsoft : '#fff', stroke: C.ink, 'stroke-width': 1.2 }, g3);
    frame(g3);
    var kap = MS / G / 4;   // kappa = r/2 (half side length of cluster = r)
    S.nb3 = []; S.d3 = [];
    PTS.forEach(function (p) {
      var x0 = p[0] - kap, x1 = p[0] + kap, y0 = p[1] - kap, y1 = p[1] + kap;
      var cs = [cell(Math.max(MX, x0), Math.max(MY, y0)), cell(Math.min(MX + MS - 1, x1), Math.max(MY, y0)), cell(Math.max(MX, x0), Math.min(MY + MS - 1, y1)), cell(Math.min(MX + MS - 1, x1), Math.min(MY + MS - 1, y1))];
      var all1 = cs.every(function (q) { return ASSIGN[q] === 1; }), all0 = cs.every(function (q) { return ASSIGN[q] === 0; });
      var d = el('circle', { cx: p[0], cy: p[1], r: 4.5, fill: C.gray }, g3);
      S.d3.push({ e: d, col: all1 ? C.b : all0 ? C.ink : C.gray, use: all1 || all0 });
    });
    // two example neighbourhoods
    [[MX + MS / G * 0.5, MY + MS / G * 0.5], [MX + MS / G * 1.5 + 30, MY + MS / G * 1.5 - 10]].forEach(function (p) {
      S.nb3.push(el('rect', { x: p[0] - kap, y: p[1] - kap, width: 2 * kap, height: 2 * kap, fill: 'none', stroke: C.a, 'stroke-width': 2.5, 'stroke-dasharray': '5 4' }, g3));
    });
    S.p3 = TZ.panel(g3, PX, 140, 'Horvitz-Thompson 推定量', C.b, [['半径 κ_n = r_n / 2 の近傍が', 15], ['すべて処置（青）と', 15, C.b, 600], ['すべて対照（黒）の単位を', 15, C.ink, 600], ['確率の逆数で重みづけて比べる', 15], null, ['灰 = 近傍に両方が混じる単位', 14, C.muted], ['（推定には使わない）', 14, C.muted]]);
    TZ.note(g3, '模式図（点線は近傍の例）');

    // ===== scene 4: bias-variance in m =====
    var g4 = S.g[3];
    var X0 = 110, X1 = 560, Y0 = 440, Y1 = 110;
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: X0, x2: X0, y1: Y0, y2: Y1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    T(g4, X1, Y0 + 44, 'クラスタの数 m_n（対数）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g4, X0 - 10, Y1 - 24, '誤差の2乗の大きさ（対数）', { 'font-size': 15, fill: C.muted });
    // a = log_n m in [0.3, 1]; bias^2 ~ (n/m)^-2 -> exponent 2(a-1); var ~ m^-1 -> exponent -a
    function px(a) { return X0 + (a - 0.3) / 0.7 * (X1 - X0); }
    function py(e) { return Y0 - (e + 1.0) / 1.0 * (Y0 - Y1); }
    T(g4, px(2 / 3), Y0 + 22, 'n^(2/3)', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    T(g4, px(1), Y0 + 22, 'n', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    var db = '', dv = '';
    for (var i = 0; i <= 70; i++) {
      var a = 0.3 + i / 100;
      db += (i ? 'L' : 'M') + px(a).toFixed(1) + ' ' + py(Math.max(-1, 2 * (a - 1))).toFixed(1);
      dv += (i ? 'L' : 'M') + px(a).toFixed(1) + ' ' + py(-a).toFixed(1);
    }
    S.cb4 = el('path', { d: db, fill: 'none', stroke: C.a, 'stroke-width': 3.5, 'stroke-dasharray': 800, 'stroke-dashoffset': 800 }, g4);
    S.cv4 = el('path', { d: dv, fill: 'none', stroke: C.muted, 'stroke-width': 3.5, 'stroke-dasharray': 800, 'stroke-dashoffset': 800 }, g4);
    S.lb4 = T(g4, px(0.98), py(-0.04) + 22, '偏り²', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'end' });
    S.lv4 = T(g4, px(0.34), py(-0.34) - 12, '分散 ≈ 1/m_n', { 'font-size': 15, 'font-weight': 650, fill: C.muted });
    S.opt4 = el('g', {}, g4);
    el('line', { x1: px(2 / 3), x2: px(2 / 3), y1: Y1, y2: Y0, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, S.opt4);
    el('circle', { cx: px(2 / 3), cy: py(-2 / 3), r: 9, fill: C.b }, S.opt4);
    S.p4 = TZ.panel(g4, PX, 150, '最悪の場合の減衰', C.ink, [['偏り ≈ (n / m_n)^−1', 15, C.a, 600], ['分散 ≈ 1 / m_n', 15], null, ['釣り合う m_n = n^(2/3)', 16, C.b, 650], ['収束の速さ n^(−1/3)', 15], null, ['干渉が距離 K で切れるなら', 14, C.muted], ['n^(−1/2) まで速くなる', 14, C.muted]]);
    TZ.note(g4, '模式図（次数のみ）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['偏りと分散', 'ψ(r_n / 2) と 1 / m_n'], ['推奨するクラスタ数', 'm_n = n^(2/3)']],
      venue: 'ANNALS OF STATISTICS 2022', title: ['Rate-Optimal Cluster-Randomized Designs', 'for Spatial Interference'], tsize: 30,
      sub: '空間的な干渉のもとでレート最適なクラスタ・ランダム化設計',
      authors: ['Michael P. Leung'], url: 'doi.org/10.1214/22-AOS2224'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.ring1.forEach(function (r, i) { r.setAttribute('opacity', seg(t, 1.6 + (2 - i) * 0.6, 2.2 + (2 - i) * 0.6)); });
    S.src1.setAttribute('opacity', seg(t, 1.0, 1.6));
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.6));
    S.cells2.forEach(function (r, i) { r.setAttribute('opacity', seg(t, 9.0 + i * 0.15, 9.5 + i * 0.15)); });
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.8));
    var u3 = seg(t, 17.0, 18.0);
    S.d3.forEach(function (d) {
      d.e.setAttribute('fill', u3 > 0.5 ? d.col : C.gray);
      d.e.setAttribute('r', d.use ? 4.5 + 1.5 * u3 : 4.5);
    });
    S.nb3.forEach(function (r, i) { r.setAttribute('opacity', seg(t, 18.4 + i * 0.6, 19.0 + i * 0.6)); });
    S.p3.setAttribute('opacity', seg(t, 19.6, 20.4));
    S.cv4.setAttribute('stroke-dashoffset', 800 * (1 - seg(t, 24.8, 26.6)));
    S.lv4.setAttribute('opacity', seg(t, 26.2, 26.8));
    S.cb4.setAttribute('stroke-dashoffset', 800 * (1 - seg(t, 26.8, 28.6)));
    S.lb4.setAttribute('opacity', seg(t, 28.2, 28.8));
    S.opt4.setAttribute('opacity', seg(t, 29.2, 30.0));
    S.p4.setAttribute('opacity', seg(t, 29.6, 30.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
