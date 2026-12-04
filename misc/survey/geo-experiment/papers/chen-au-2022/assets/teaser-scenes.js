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
// teaser-scenes.js — Chen & Au, Robust causal inference for incremental return on ad spend with randomized
// paired geo experiments (Annals of Applied Statistics 2022; read as arXiv 1908.02922v2). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図) computed from a small made-up set of 12 pairs.
// Scene 4 draws the intervals of Table 4 (six US experiments, 105 pairs, rescaled so Trimmed Match = 1).
// Colours: orange = empirical / binomial estimators and the outlying pair; blue = Trimmed Match.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '地域の規模は裾が重く、規模の近い地域を対にして、対の中で無作為に処置を決める。', en: '' },
    { ja: '対ごとの広告費の差と反応の差の比をとる推定は、<span class="A">1組の外れたペア</span>に引きずられる。', en: '' },
    { ja: '<span class="B">Trimmed Match</span> は残差の両端を刈り込み、残りの平均が 0 になる θ を iROAS とする。', en: '' },
    { ja: '210 DMA・105 ペアの6つの実験で、Trimmed Match の区間は二項にもとづく推定の区間より狭かった。', en: '' },
    { ja: 'ペアの中の無作為化だけを根拠に、時系列モデルに頼らず iROAS を推定する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 660;

  // made-up pairs: X = spend difference, Y = response difference = 2 X + noise; pair 7 is an outlier
  var XS = [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 7, 9];
  var NZ = [0.6, -0.8, 0.4, -0.3, 0.9, -0.6, 20, 0.2, -0.4, 0.8, -1.0, 0.4];
  var YS = XS.map(function (x, i) { return 2 * x + NZ[i]; });
  var M = 1;
  function sum(a) { return a.reduce(function (s, v) { return s + v; }, 0); }
  var TH_EMP = sum(YS) / sum(XS);
  function res(th) { return XS.map(function (x, i) { return YS[i] - th * x; }); }
  function tmean(th) {
    var r = res(th).slice().sort(function (a, b) { return a - b; });
    return sum(r.slice(M, r.length - M)) / (r.length - 2 * M);
  }
  var TH_TRIM = (function () { var lo = 0, hi = 6; for (var k = 0; k < 60; k++) { var md = (lo + hi) / 2; if (tmean(md) > 0) lo = md; else hi = md; } return (lo + hi) / 2; })();

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: heavy-tailed sizes and pairs =====
    var g1 = S.g[0];
    var n1 = 16, sizes = [];
    for (var i = 0; i < n1; i++) { var u = 1 - (i + 0.5) / (n1 + 0.2); sizes.push(Math.min(300, 16 * Math.tan(Math.PI * (1 - u) / 2) + 8)); }
    sizes.sort(function (a, b) { return b - a; });
    T(g1, 60, 70, '地域の規模（大きい順）', { 'font-size': 15, fill: C.muted });
    S.bars1 = sizes.map(function (s, i) {
      var x = 60 + i * 34;
      var r = el('rect', { x: x, y: 400 - s, width: 26, height: 0, rx: 3, fill: C.gray }, g1);
      return { r: r, h: s, i: i };
    });
    S.pairs1 = [];
    for (var k = 0; k < n1 / 2; k++) {
      var g = el('g', {}, g1), x0 = 60 + 2 * k * 34;
      el('path', { d: 'M' + x0 + ' 412 v8 h60 v-8', fill: 'none', stroke: C.muted, 'stroke-width': 1.6 }, g);
      var tr = (k * 7) % 3 === 0 ? 0 : 1;
      el('circle', { cx: x0 + 13 + tr * 34, cy: 438, r: 6, fill: C.b }, g);
      el('circle', { cx: x0 + 13 + (1 - tr) * 34, cy: 438, r: 6, fill: '#fff', stroke: C.muted, 'stroke-width': 1.5 }, g);
      S.pairs1.push(g);
    }
    S.lg1 = el('g', {}, g1);
    el('circle', { cx: 66, cy: 476, r: 6, fill: C.b }, S.lg1); T(S.lg1, 78, 481, '処置', { 'font-size': 14, fill: C.ink });
    el('circle', { cx: 136, cy: 476, r: 6, fill: '#fff', stroke: C.muted, 'stroke-width': 1.5 }, S.lg1); T(S.lg1, 148, 481, '対照（対の中で無作為）', { 'font-size': 14, fill: C.ink });
    S.p1 = TZ.panel(g1, PX, 160, '裾の重いデータ', C.ink, [['6つの実験の尖度', 15], ['10〜87', 18, C.a, 650], ['（正規分布は 3）', 15, C.muted], null, ['地域の数も少ない', 15]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: scatter and two slopes =====
    var g2 = S.g[1];
    var A0 = 90, A1 = 560, B0 = 440, B1 = 100;
    function qx(v) { return A0 + v / 10 * (A1 - A0); }
    function qy(v) { return B0 - v / 30 * (B0 - B1); }
    el('line', { x1: A0, x2: A1, y1: B0, y2: B0, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: A0, x2: A0, y1: B0, y2: B1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, A1, B0 + 28, '広告費の差 Xᵢ（処置 − 対照）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g2, A0 - 6, B1 - 22, '反応の差 Yᵢ', { 'font-size': 15, fill: C.muted });
    S.pt2 = XS.map(function (x, i) {
      return el('circle', { cx: qx(x), cy: qy(YS[i]), r: 7, fill: i === 6 ? '#fff' : C.ink, stroke: i === 6 ? C.a : 'none', 'stroke-width': 2.5, opacity: 0 }, g2);
    });
    S.out2 = T(g2, qx(4) + 14, qy(YS[6]) + 5, '外れたペア', { 'font-size': 14, fill: C.a, 'font-weight': 600 });
    S.le2 = el('line', { x1: qx(0), y1: qy(0), x2: qx(10), y2: qy(10 * TH_EMP), stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '8 6', opacity: 0 }, g2);
    S.lt2 = el('line', { x1: qx(0), y1: qy(0), x2: qx(10), y2: qy(10 * TH_TRIM), stroke: C.b, 'stroke-width': 3.5, opacity: 0 }, g2);
    S.p2 = TZ.panel(g2, PX, 150, '2つの推定', C.ink, [['経験推定 ΣY / ΣX', 15, C.a, 600], ['= ' + TH_EMP.toFixed(2), 15, C.a], null, ['Trimmed Match', 15, C.b, 600], ['= ' + TH_TRIM.toFixed(2), 15, C.b], null, ['（作った例の真の値は 2）', 14, C.muted]]);
    TZ.note(g2, '模式図（作った12組の例）');

    // ===== scene 3: residuals on a number line =====
    var g3 = S.g[2];
    var L0 = 80, L1 = 580, LY = 280;
    function rx(v) { return L0 + (v + 6) / 28 * (L1 - L0); }
    el('line', { x1: L0, x2: L1, y1: LY, y2: LY, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: rx(0), x2: rx(0), y1: LY - 70, y2: LY + 40, stroke: C.ink, 'stroke-width': 1.2 }, g3);
    T(g3, rx(0), LY + 62, '0', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    T(g3, L1, LY + 62, '残差 εᵢ(θ) = Yᵢ − θXᵢ', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    S.dots3 = XS.map(function () { return el('circle', { cx: 0, cy: LY, r: 8, fill: C.b }, g3); });
    S.mk3 = el('g', {}, g3);
    el('path', { d: 'M0 -46 L-8 -60 L8 -60 Z', fill: C.b }, S.mk3);
    T(S.mk3, 0, -68, '刈り込み平均', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle', 'font-weight': 600 });
    S.th3 = el('text', { x: 80, y: 150, 'font-size': 20, 'font-weight': 650, fill: C.ink }, g3);
    S.ok3 = T(g3, 80, 400, '刈り込み平均が 0 になった θ が Trimmed Match の推定', { 'font-size': 16, fill: C.b, 'font-weight': 600 });
    S.p3 = TZ.panel(g3, PX, 150, 'Trimmed Match', C.b, [['両端の m 組の残差を除く', 15], ['（ここでは m = 1）', 15, C.muted], null, ['残りの平均 = 0 を解く', 15, C.ink, 600], null, ['刈り込み率 λ は', 15], ['推定した漸近分散が', 15], ['最小になるように選ぶ', 15]]);
    TZ.note(g3, '模式図（場面2と同じ12組）');

    // ===== scene 4: intervals of Table 4 =====
    var g4 = S.g[3];
    var D = [['A', [-0.31, 1.78, 0.78], [0.08, 1.72]], ['B', [0.23, 1.77, 0.82], [0.18, 1.71]], ['C', [-0.46, 0.73, 0.28], [0.44, 1.21]],
             ['D', [0.56, 1.94, 1.43], [0.27, 1.62]], ['E', [0.01, 1.06, 0.81], [0.81, 1.12]], ['F', [-1.39, 3.18, 1.20], [-1.08, 3.03]]];
    var V0 = -1.5, V1 = 3.3, U0 = 150, U1 = 600;
    function vx(v) { return U0 + (v - V0) / (V1 - V0) * (U1 - U0); }
    [-1, 0, 1, 2, 3].forEach(function (v) {
      el('line', { x1: vx(v), x2: vx(v), y1: 110, y2: 450, stroke: v === 0 ? C.ink : C.hair, 'stroke-width': v === 0 ? 1.4 : 1 }, g4);
      T(g4, vx(v), 474, String(v), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    S.iv4 = D.map(function (d, i) {
      var y = 130 + i * 54, g = el('g', {}, g4);
      T(g, U0 - 30, y + 14, '実験 ' + d[0], { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      el('line', { x1: vx(d[1][0]), x2: vx(d[1][1]), y1: y, y2: y, stroke: C.a, 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
      el('circle', { cx: vx(d[1][2]), cy: y, r: 6, fill: '#fff', stroke: C.a, 'stroke-width': 2.5 }, g);
      el('line', { x1: vx(d[2][0]), x2: vx(d[2][1]), y1: y + 18, y2: y + 18, stroke: C.b, 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
      el('circle', { cx: vx(1), cy: y + 18, r: 6, fill: C.b }, g);
      return g;
    });
    S.p4 = TZ.panel(g4, PX + 20, 160, '推定と区間', C.ink, [['Binomial', 15, C.a, 600], ['Trimmed Match', 15, C.b, 600], null, ['Trimmed Match の', 15], ['推定を 1 に合わせた尺度', 15], null, ['C と E は刈り込み率 0', 15, C.muted]]);
    TZ.note(g4, '論文の表4の値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['推定量', 'Trimmed Match'], ['実験', '105 ペア × 6 本']],
      venue: 'THE ANNALS OF APPLIED STATISTICS 2022', title: ['Robust Causal Inference for Incremental Return', 'on Ad Spend with Randomized Paired Geo Experiments'], tsize: 25,
      sub: 'ペア化した地域実験での iROAS のロバストな推定', authors: ['Aiyou Chen, Timothy C. Au'], url: 'doi.org/10.1214/21-AOAS1493'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.bars1.forEach(function (b) {
      var h = b.h * seg(t, 0.6 + b.i * 0.08, 1.2 + b.i * 0.08);
      b.r.setAttribute('height', h); b.r.setAttribute('y', 400 - h);
    });
    S.pairs1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 2.8 + i * 0.2, 3.2 + i * 0.2)); });
    S.lg1.setAttribute('opacity', seg(t, 4.4, 5.0));
    S.p1.setAttribute('opacity', seg(t, 5.0, 5.8));
    S.pt2.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 8.6 + i * 0.1, 9.0 + i * 0.1)); });
    S.out2.setAttribute('opacity', seg(t, 10.2, 10.8));
    S.le2.setAttribute('opacity', seg(t, 11.0, 11.6));
    S.lt2.setAttribute('opacity', seg(t, 12.6, 13.2));
    S.p2.setAttribute('opacity', seg(t, 11.4, 12.2));
    // scene 3: theta slides from the empirical estimate to the trimmed match root
    var k = seg(t, 18.0, 21.5), th = TH_EMP + (TH_TRIM - TH_EMP) * k;
    var r = res(th), order = r.map(function (v, i) { return [v, i]; }).sort(function (a, b) { return a[0] - b[0]; });
    var trimmed = {}; trimmed[order[0][1]] = 1; trimmed[order[order.length - 1][1]] = 1;
    var showTrim = seg(t, 16.8, 17.4);
    S.dots3.forEach(function (d, i) {
      var v = Math.max(-6, Math.min(22, r[i]));
      d.setAttribute('cx', 80 + (v + 6) / 28 * 500);
      d.setAttribute('cy', 280 + (i % 3 - 1) * 14);
      d.setAttribute('opacity', seg(t, 16.2, 16.8));
      var tr = trimmed[i] && showTrim > 0.5;
      d.setAttribute('fill', tr ? '#fff' : C.b);
      d.setAttribute('stroke', tr ? C.a : 'none');
      d.setAttribute('stroke-width', 2.5);
    });
    var tm = tmean(th);
    S.mk3.setAttribute('transform', 'translate(' + (80 + (tm + 6) / 28 * 500).toFixed(1) + ' 280)');
    S.mk3.setAttribute('opacity', seg(t, 17.4, 18.0));
    S.th3.textContent = 'θ = ' + th.toFixed(2) + '　刈り込み平均 = ' + tm.toFixed(2);
    S.th3.setAttribute('opacity', seg(t, 17.4, 18.0));
    S.ok3.setAttribute('opacity', seg(t, 21.6, 22.2));
    S.p3.setAttribute('opacity', seg(t, 19.0, 19.8));
    S.iv4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.8 + i * 0.5, 25.3 + i * 0.5)); });
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
