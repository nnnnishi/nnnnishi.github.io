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
// teaser-scenes.js — Ben-Michael, Feller & Rothstein, The Augmented Synthetic Control Method
// (JASA 2021; read as arXiv:1811.04170v3, July 2020). Unofficial explainer.
// All scenes are schematics (labelled 模式図); numbers quoted in panels come from the paper's text
// (2-4% pre-period gap in 2004-05 for Kansas, ~3% average decrease, >75% / >90% bias reduction).
// Colours: orange = plain SCM (imbalance left over); blue = Augmented SCM.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '処置単位が対照の範囲の外にあると、<span class="A">合成コントロールは介入前を合わせきれない</span>。', en: '' },
    { ja: '<span class="B">結果モデルで残った差の影響を推定し、差し引く</span>。これが Augmented SCM である。', en: '' },
    { ja: 'ridge 版は、合成コントロールの重みに近いまま、負の重みを少しだけ許す重みになる。', en: '' },
    { ja: 'カンザス州の 2012 年の減税では、総生産の約 3% の減少を推定した。', en: '' },
    { ja: '当てはまりが悪いときの既定の選択として、合成コントロールを ridge で補正することを勧める。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 660;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: treated outside the convex hull =====
    var g1 = S.g[0];
    var pts = [[150, 380], [210, 200], [330, 160], [460, 220], [470, 370], [330, 430], [260, 300], [380, 300], [300, 240], [420, 280]];
    el('polygon', { points: '150,380 210,200 330,160 460,220 470,370 330,430', fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, g1);
    pts.forEach(function (p) { el('circle', { cx: p[0], cy: p[1], r: 7, fill: '#8C96A6' }, g1); });
    T(g1, 300, 470, '灰色：対照の単位（介入前の特徴）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.tr1 = el('g', {}, g1);
    el('circle', { cx: 575, cy: 160, r: 11, fill: C.ink }, S.tr1);
    T(S.tr1, 575, 136, '処置単位', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    S.sc1 = el('g', {}, g1);
    el('circle', { cx: 452, cy: 216, r: 10, fill: C.a }, S.sc1);
    T(S.sc1, 440, 196, '合成', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'end' });
    S.gap1 = el('g', {}, g1);
    el('line', { x1: 464, y1: 211, x2: 562, y2: 166, stroke: C.a, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }, S.gap1);
    T(S.gap1, 520, 212, '残る差', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    S.p1 = TZ.panel(g1, PX + 20, 200, '凸結合の限界', C.a, [['重み ≥ 0、合計 = 1 では', 15], ['範囲の外に届かない', 15], null, ['残った差は推定の', 15, C.muted], ['偏りになる', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: outcome-model correction (time series) =====
    var g2 = S.g[1];
    var X0 = 90, X1 = 560, Y0 = 430, Y1 = 120, Tn = 30, Tc = 20;
    function px(t) { return X0 + t / Tn * (X1 - X0); }
    function trt(t) { return 300 - 3.2 * t - 18 * Math.sin(t / 3.1); }
    function scm(t) { return trt(t) - 38 + 0.3 * t + 6 * Math.sin(t / 2); }
    function asc(t) { return trt(t) + 3 * Math.sin(t / 2.2); }
    function trtObs(t) { return trt(t) + (t > Tc ? 4 * (t - Tc) : 0); }
    function line(f, a, b) { var d = ''; for (var t = a; t <= b + 1e-9; t += 0.5) d += (t === a ? 'M' : 'L') + px(t).toFixed(1) + ' ' + f(t).toFixed(1); return d; }
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: X0, x2: X0, y1: Y0, y2: Y1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: px(Tc), x2: px(Tc), y1: Y0, y2: Y1, stroke: C.muted, 'stroke-dasharray': '4 4' }, g2);
    T(g2, px(Tc) + 6, Y1 + 4, '介入', { 'font-size': 14, fill: C.muted });
    T(g2, X0 - 10, Y1 - 24, '結果', { 'font-size': 15, fill: C.muted });
    T(g2, X1, Y0 + 26, '時点', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    el('path', { d: line(trtObs, 0, Tn), fill: 'none', stroke: C.ink, 'stroke-width': 3.5 }, g2);
    T(g2, px(Tn) + 6, trtObs(Tn) + 5, '処置単位', { 'font-size': 14, 'font-weight': 600, fill: C.ink });
    el('path', { d: line(scm, 0, Tn), fill: 'none', stroke: C.a, 'stroke-width': 3 }, g2);
    T(g2, px(Tn) + 6, scm(Tn) + 5, '合成', { 'font-size': 14, 'font-weight': 600, fill: C.a });
    S.as2 = el('path', { d: line(asc, 0, Tn), fill: 'none', stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': 1400, 'stroke-dashoffset': 1400 }, g2);
    S.la2 = T(g2, px(Tn) + 6, asc(Tn) - 4, 'ASCM', { 'font-size': 14, 'font-weight': 600, fill: C.b });
    S.p2 = TZ.panel(g2, PX, 150, '補正', C.b, [['合成の推定', 15], ['＋（処置単位の m̂', 15], ['　 − 合成の重みでの m̂）', 15], null, ['m̂：対照の単位で学習した', 14, C.muted], ['結果モデル（ridge など）', 14, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: weights =====
    var g3 = S.g[2];
    var base = 300, k = 2.2;
    var sets = [
      { x: 70, name: '合成コントロール', col: C.a, w: [40, 22, 13, 0, 0, 0, 0, 0] },
      { x: 360, name: 'ridge ASCM', col: C.b, w: [38, 25, 16, 6, -8, 0, 0, 0] },
      { x: 650, name: 'ridge 回帰だけ', col: '#8C96A6', w: [26, -15, 19, -22, 14, 23, -11, 11] }
    ];
    S.b3 = [];
    sets.forEach(function (s, si) {
      T(g3, s.x, 110, s.name, { 'font-size': 18, 'font-weight': 650, fill: s.col });
      el('line', { x1: s.x, x2: s.x + 240, y1: base, y2: base, stroke: C.ink, 'stroke-width': 1.2 }, g3);
      s.w.forEach(function (v, i) {
        var r = el('rect', { x: s.x + 6 + i * 29, y: base, width: 20, height: 0, fill: s.col }, g3);
        S.b3.push({ r: r, v: v * k, t0: 17.0 + si * 1.4 + i * 0.08 });
      });
    });
    T(g3, 190, 420, '非負・和 1・疎', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, 480, 420, '合成に近く、負は少し', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, 770, 420, '正負が多い（外挿）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.p3 = T(g3, 480, 470, '介入前の不釣り合い ≤ λ/(d² + λ) × 合成コントロールの不釣り合い', { 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    TZ.note(g3, '模式図（値は架空）');

    // ===== scene 4: Kansas =====
    var g4 = S.g[3];
    var KX0 = 90, KX1 = 560, KY = 300, ks = 26;
    function kx(y) { return KX0 + (y - 2005) / 11 * (KX1 - KX0); }
    function ky(v) { return KY - v * ks; }
    el('line', { x1: KX0, x2: KX1, y1: KY, y2: KY, stroke: C.ink, 'stroke-width': 1.2 }, g4);
    el('line', { x1: kx(2012.25), x2: kx(2012.25), y1: 110, y2: 470, stroke: C.muted, 'stroke-dasharray': '4 4' }, g4);
    T(g4, kx(2012.25) + 6, 122, '2012 年 Q2 減税', { 'font-size': 14, fill: C.muted });
    T(g4, KX0, 96, 'カンザス州 − 反実仮想（%）', { 'font-size': 15, fill: C.muted });
    [-4, -2, 0, 2].forEach(function (v) { T(g4, KX0 - 8, ky(v) + 5, String(v), { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }); });
    [2005, 2008, 2011, 2014].forEach(function (y) { T(g4, kx(y), 494, String(y), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }); });
    var R = H.rng(11), d = '', v = 0;
    for (var y = 2005; y <= 2016; y += 0.25) {
      var pre = y < 2012.25;
      v = pre ? 0.4 * v + (R() - 0.5) * 0.7 : -3 + 0.6 * Math.sin((y - 2012) * 2.1) + (R() - 0.5) * 0.6;
      d += (y === 2005 ? 'M' : 'L') + kx(y).toFixed(1) + ' ' + ky(v).toFixed(1);
    }
    S.k4 = el('path', { d: d, fill: 'none', stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': 1600, 'stroke-dashoffset': 1600 }, g4);
    S.avg4 = el('g', {}, g4);
    el('line', { x1: kx(2012.25), x2: KX1, y1: ky(-3), y2: ky(-3), stroke: C.b, 'stroke-width': 1.5, 'stroke-dasharray': '6 4' }, S.avg4);
    T(S.avg4, KX1 + 6, ky(-3) + 5, '平均 約 −3%', { 'font-size': 14, 'font-weight': 650, fill: C.b });
    S.p4 = TZ.panel(g4, PX + 20, 160, 'カンザス州の減税', C.b, [['4つの推定法すべてで負', 15], ['介入後の平均で約 3% 減', 15, C.b, 600], null, ['2009〜2011 年の', 15, C.muted], ['プラセボはほぼ 0', 15, C.muted], null, ['合成だけでは 2004〜05 年に', 14, C.a], ['2〜4% ずれる', 14, C.a]]);
    TZ.note(g4, '模式図（数値は論文の本文）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['偏りの減少（因子モデル）', '75% 超'], ['偏りの減少（固定効果）', '90% 超']],
      venue: 'JOURNAL OF THE AMERICAN STATISTICAL ASSOCIATION 2021', title: ['The Augmented', 'Synthetic Control Method'], tsize: 32,
      sub: '拡張された合成コントロール法', authors: ['Eli Ben-Michael, Avi Feller, Jesse Rothstein'], url: 'arxiv.org/abs/1811.04170'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.tr1.setAttribute('opacity', seg(t, 1.0, 1.8));
    S.sc1.setAttribute('opacity', seg(t, 2.4, 3.2));
    S.gap1.setAttribute('opacity', seg(t, 3.6, 4.4));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    S.as2.setAttribute('stroke-dashoffset', 1400 * (1 - seg(t, 9.6, 12.6)));
    S.la2.setAttribute('opacity', seg(t, 12.2, 12.8));
    S.p2.setAttribute('opacity', seg(t, 10.4, 11.2));
    S.b3.forEach(function (b) {
      var h = b.v * H.ease(seg(t, b.t0, b.t0 + 0.7));
      b.r.setAttribute('height', Math.abs(h));
      b.r.setAttribute('y', h >= 0 ? 300 - h : 300);
    });
    S.p3.setAttribute('opacity', seg(t, 21.2, 22.0));
    S.k4.setAttribute('stroke-dashoffset', 1600 * (1 - seg(t, 25.0, 28.4)));
    S.avg4.setAttribute('opacity', seg(t, 28.2, 28.9));
    S.p4.setAttribute('opacity', seg(t, 28.8, 29.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
