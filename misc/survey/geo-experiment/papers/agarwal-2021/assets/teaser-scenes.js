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
// teaser-scenes.js — Agarwal, Shah, Shen & Song, On Robustness of Principal Component Regression
// (JASA 2021; read as arXiv:1902.10920v8). Unofficial explainer.
// All scenes are schematics with made-up matrices, spectra and curves (labelled 模式図). The rates in
// scene 4 are the orders stated in Corollary 6 and Theorem 18.
// Colours: orange = OLS / convex SC that break under noise and missing data; blue = PCR (= RSC).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '対照単位の時系列は<span class="A">雑音を含み、一部が欠測している</span>。そのまま回帰すると過学習する。', en: '' },
    { ja: '<span class="B">PCR</span> は上位 k 個の特異値だけを残して雑音を除き、その上で回帰するのと同じである。', en: '' },
    { ja: '合成コントロールでは PCR は <span class="B">Robust Synthetic Control</span> そのもので、線形の合成コントロールの存在も導ける。', en: '' },
    { ja: '学習誤差は r/(n ∧ p) の程度、汎化の罰則は k<sup>5/2</sup>/√n。<span class="B">上界を最小にする k</span> を選ぶ。', en: '' },
    { ja: '雑音と欠測のある共変量に対する PCR の頑健性を、有限標本の上界で示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: noisy, missing matrix =====
    var g1 = S.g[0], R = 9, Cc = 12, CW = 36, CH = 30, MX = 90, MY = 130;
    var rnd = H.rng(4);
    S.cells1 = []; S.miss1 = [];
    for (var i = 0; i < R; i++) for (var j = 0; j < Cc; j++) {
      var v = 0.5 + 0.35 * Math.sin(i / 2 + j / 5) * Math.cos(j / 3);
      var miss = rnd() < 0.15, noise = (rnd() - 0.5) * 0.5;
      var cell = el('rect', { x: MX + j * CW, y: MY + i * CH, width: CW - 3, height: CH - 3, rx: 3, fill: H.mix('#FFFFFF', C.b, v) }, g1);
      S.cells1.push({ e: cell, v: v, n: Math.max(0, Math.min(1, v + noise)), miss: miss });
      if (miss) {
        var q = T(g1, MX + j * CW + CW / 2 - 1, MY + i * CH + CH / 2 + 5, '?', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle', opacity: 0 });
        S.miss1.push(q);
      }
    }
    T(g1, MX, MY - 20, '対照単位（列）× 時点（行）', { 'font-size': 15, fill: C.muted });
    S.p1 = TZ.panel(g1, 600, 190, '', C.ink, [['各要素は確率 ρ で観測', 16], ['観測されても雑音を含む', 16], null, ['最小二乗：雑音に過学習', 16, C.a, 650], ['凸結合の SC：欠測に弱い', 16, C.a, 650]]);
    TZ.note(g1, '模式図（値は架空）');

    // ===== scene 2: singular value spectrum and threshold =====
    var g2 = S.g[1];
    var sv = [1.0, 0.42, 0.12, 0.1, 0.09, 0.08, 0.07, 0.065, 0.06, 0.055, 0.05, 0.045];
    S.sv2 = sv.map(function (v, i) {
      return el('rect', { x: 110 + i * 40, y: 440 - v * 290, width: 28, height: v * 290, fill: C.gray }, g2);
    });
    el('line', { x1: 95, x2: 600, y1: 440, y2: 440, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, 110, 470, '特異値（大きい順）', { 'font-size': 15, fill: C.muted });
    S.th2 = el('g', {}, g2);
    el('line', { x1: 95, x2: 600, y1: 440 - 0.25 * 290, y2: 440 - 0.25 * 290, stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, S.th2);
    T(S.th2, 600, 440 - 0.25 * 290 - 10, '上位 k 個を残す', { 'font-size': 14, fill: C.a, 'text-anchor': 'end' });
    S.p2 = TZ.panel(g2, 640, 180, '命題1', C.b, [['PCR の予測', 16], ['＝ 特異値の閾値処理（HSVT）', 16], ['　をした共変量での最小二乗', 16], null, ['雑音の分布を知らなくてよい', 15, C.muted], ['行列推定の結果で解析できる', 15, C.muted]]);
    TZ.note(g2, '模式図（特異値は架空）');

    // ===== scene 3: RSC and existence =====
    var g3 = S.g[2];
    S.box3 = [
      ['Robust Synthetic Control', ['① 対照単位の行列を HSVT', '② 処置前に最小二乗で重み', '③ 処置後に当てはめる']],
      ['PCR', ['主成分に射影して回帰', '（命題1で同じ予測）', '']]
    ].map(function (b, i) {
      var gg = el('g', {}, g3), x = 90 + i * 400;
      el('rect', { x: x, y: 110, width: 340, height: 170, rx: 14, fill: i ? C.bsoft : '#fff', stroke: C.b, 'stroke-width': 2 }, gg);
      T(gg, x + 170, 148, b[0], { 'font-size': 19, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
      b[1].forEach(function (l, k) { T(gg, x + 170, 186 + k * 28, l, { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }); });
      return gg;
    });
    S.eq3 = T(g3, 480, 206, '＝', { 'font-size': 36, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.p3 = TZ.panel(g3, 90, 340, '', C.ink, [['潜在変数モデル（一般化された因子モデル）なら', 16], ['近似的な線形の合成コントロールが存在する（命題4.1）', 17, C.b, 650], ['存在を仮定しなくてよい。ただし重みは非負・和が1とは限らない', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: train + generalisation penalty =====
    var g4 = S.g[3];
    var AX0 = 110, AX1 = 560, AY0 = 430, AY1 = 120;
    function kx(k) { return AX0 + (k - 1) / 11 * (AX1 - AX0); }
    function ey(e) { return AY0 - e / 1.2 * (AY0 - AY1); }
    el('line', { x1: AX0, x2: AX1 + 10, y1: AY0, y2: AY0, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: AX0, x2: AX0, y1: AY0, y2: AY1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    T(g4, AX1, AY0 + 30, '主成分の数 k', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g4, AX0 - 10, AY1 - 22, '誤差の上界', { 'font-size': 15, fill: C.muted });
    function curve(f) { var d = ''; for (var k = 1; k <= 12; k += 0.25) d += (k === 1 ? 'M' : 'L') + kx(k).toFixed(1) + ' ' + ey(f(k)).toFixed(1); return d; }
    var tr = function (k) { return 0.9 / k + 0.05; }, pen = function (k) { return 0.0035 * Math.pow(k, 2.5) * 0.6; };
    S.c4 = [
      el('path', { d: curve(tr), fill: 'none', stroke: C.gray, 'stroke-width': 3, 'stroke-dasharray': 900, 'stroke-dashoffset': 900 }, g4),
      el('path', { d: curve(pen), fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': 900, 'stroke-dashoffset': 900 }, g4),
      el('path', { d: curve(function (k) { return tr(k) + pen(k); }), fill: 'none', stroke: C.b, 'stroke-width': 4, 'stroke-dasharray': 900, 'stroke-dashoffset': 900 }, g4)
    ];
    var best = 1, bv = 9;
    for (var k = 1; k <= 12; k += 0.25) { var v = tr(k) + pen(k); if (v < bv) { bv = v; best = k; } }
    S.m4 = el('circle', { cx: kx(best), cy: ey(bv), r: 8, fill: C.b }, g4);
    S.p4 = TZ.panel(g4, 610, 160, '', C.ink, [['学習誤差（系6）', 16, C.muted, 650], ['≈ ρ⁻⁴ r/(n ∧ p) ＋ ‖φ‖²/n', 16], null, ['汎化の罰則（定理18）', 16, C.a, 650], ['k^(5/2)/√n', 16, C.a], null, ['和を最小にする k を選ぶ', 16, C.b, 650]]);
    TZ.note(g4, '模式図（曲線の形は架空、オーダーは本文の定理）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['PCR の頑健性', '雑音・欠測でも誤差が減る'], ['合成コントロール', 'RSC ＝ PCR、存在も導く']],
      venue: 'JOURNAL OF THE AMERICAN STATISTICAL ASSOCIATION 2021', title: ['On Robustness of', 'Principal Component Regression'], tsize: 32,
      sub: '主成分回帰の頑健性について',
      authors: ['Anish Agarwal, Devavrat Shah, Dennis Shen, Dogyoon Song'], url: 'doi.org/10.1080/01621459.2021.1928513'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var u = seg(t, 1.0, 3.0), m = seg(t, 3.2, 4.4);
    S.cells1.forEach(function (c) {
      var v = c.v + (c.n - c.v) * u;
      c.e.setAttribute('fill', c.miss && m > 0.5 ? '#FFFFFF' : H.mix('#FFFFFF', C.b, v));
      c.e.setAttribute('stroke', c.miss && m > 0.5 ? C.hair : 'none');
    });
    S.miss1.forEach(function (q) { q.setAttribute('opacity', m); });
    S.p1.setAttribute('opacity', seg(t, 4.8, 5.6));
    S.sv2.forEach(function (r, i) { r.setAttribute('fill', i < 2 ? H.mix(C.gray, C.b, seg(t, 11.4, 12.2)) : C.gray); r.setAttribute('opacity', seg(t, 8.6 + i * 0.12, 9.0 + i * 0.12)); });
    S.th2.setAttribute('opacity', seg(t, 10.6, 11.2));
    S.p2.setAttribute('opacity', seg(t, 12.4, 13.2));
    S.box3[0].setAttribute('opacity', seg(t, 16.6, 17.4));
    S.box3[1].setAttribute('opacity', seg(t, 17.8, 18.6));
    S.eq3.setAttribute('opacity', seg(t, 18.8, 19.4));
    S.p3.setAttribute('opacity', seg(t, 20.0, 20.8));
    S.c4.forEach(function (c, i) { c.setAttribute('stroke-dashoffset', 900 * (1 - seg(t, 24.8 + i * 1.2, 26.2 + i * 1.2))); });
    S.m4.setAttribute('opacity', seg(t, 28.4, 29.0));
    S.p4.setAttribute('opacity', seg(t, 25.2, 26.0));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
