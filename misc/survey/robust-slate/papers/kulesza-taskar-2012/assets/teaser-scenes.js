// ---- shared helpers for the survey explainer teasers (Japanese-only pages) ----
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
  return { T: T, panel: panel, title: title, note: note, fades: fades };
})();
// =====================================================================
// teaser-scenes.js — Kulesza & Taskar, Determinantal point processes for machine learning (FnT ML 2012).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図) with values set by the explainer:
// q = (1, .95, .7, .6), kinds A A B C, similarity .9 within a kind and .2 across kinds.
// Scene 3 lists all six pairs and their 2-DPP probabilities for that kernel. Scene 4 plots Table 7.
// Colours: orange = quality alone / MMR; blue = DPPs and k-DPPs.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">質の高い順に選ぶだけ</span>では、似たものが重なり、別のものを探す人に応えられない。', en: '' },
    { ja: '行列式は特徴ベクトルが張る面積の2乗で、<span class="B">2件が似ていないほど大きくなる</span>。', en: '' },
    { ja: '<span class="B">k-DPP</span> は件数を固定し、質が高く似ていない組み合わせほど高い確率で選ぶ。', en: '' },
    { ja: '画像検索の実験では、<span class="B">k-DPP</span> の判断が3種類のうち2種類で MMR より有意に人の判断に近かった。', en: '' },
    { ja: '質と多様性を1つの行列式にまとめると、集合の確率を厳密に計算できる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  var Q = [1, 0.95, 0.7, 0.6], KIND = ['A', 'A', 'B', 'C'], NAME = ['A₁', 'A₂', 'B', 'C'];
  // [pair, share by quality alone (product of q^2), 2-DPP probability], computed from the kernel above
  var PAIRS = [['A₁ と A₂', 0.3348, 0.0906], ['A₁ と B', 0.1818, 0.2485], ['A₂ と B', 0.1640, 0.2242], ['A₁ と C', 0.1335, 0.1825], ['A₂ と C', 0.1205, 0.1647], ['B と C', 0.0654, 0.0894]];
  var RES = [['自動車', 59.59, 64.58], ['都市', 60.99, 61.29], ['犬', 57.39, 59.84]];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 66, '質の高い順に並べた候補', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.s1 = Q.map(function (q, i) {
      var g = el('g', {}, g1), y = 104 + i * 92;
      T(g, 70, y + 38, '種類 ' + KIND[i], { 'font-size': 18, 'font-weight': 600, fill: C.ink });
      el('rect', { x: 150, y: y + 8, width: q * 330, height: 46, rx: 6, fill: C.gray }, g);
      T(g, 150 + q * 330 + 12, y + 38, '質 ' + q, { 'font-size': 16, fill: C.muted });
      return g;
    });
    S.box1 = el('g', {}, g1);
    el('rect', { x: 54, y: 98, width: 510, height: 164, rx: 12, fill: 'none', stroke: C.a, 'stroke-width': 3 }, S.box1);
    T(S.box1, 578, 186, '上から2件', { 'font-size': 16, 'font-weight': 600, fill: C.a });
    S.p1 = TZ.panel(g1, PX + 20, 210, '質だけで選ぶ', C.a, [['2件とも種類 A になり、', 16], ['B や C を探す人には', 16], ['見たいものがない', 16]]);
    TZ.note(g1, '模式図（質の値は解説者が置いた）');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 70, 66, '2件の特徴ベクトルが張る平行四辺形', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.par = el('polygon', { fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, g2);
    S.v1 = el('line', { x1: 110, y1: 430, x2: 390, y2: 430, stroke: C.b, 'stroke-width': 5, 'stroke-linecap': 'round' }, g2);
    S.v2 = el('line', { x1: 110, y1: 430, stroke: C.b, 'stroke-width': 5, 'stroke-linecap': 'round' }, g2);
    T(g2, 250, 464, '1件目', { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    S.l2 = T(g2, 0, 0, '2件目', { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    T(g2, PX, 150, '類似度', { 'font-size': 18, fill: C.muted });
    S.sim = el('text', { x: PX, y: 200, 'font-size': 40, 'font-weight': 650, fill: C.ink }, g2);
    T(g2, PX, 270, '行列式（面積の2乗）', { 'font-size': 18, fill: C.muted });
    S.det = el('text', { x: PX, y: 320, 'font-size': 40, 'font-weight': 650, fill: C.b }, g2);
    T(g2, PX, 384, '1 − 類似度の2乗', { 'font-size': 16, fill: C.ink });
    T(g2, PX, 410, '（質はどちらも 1）', { 'font-size': 16, fill: C.ink });
    TZ.note(g2, '模式図');

    // ===== scene 3 =====
    var g3 = S.g[2];
    T(g3, 70, 60, '4件から2件を選ぶ6通りの確率', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.s3 = PAIRS.map(function (p, i) {
      var y = 84 + i * 68;
      T(g3, 70, y + 34, p[0], { 'font-size': 17, 'font-weight': 600, fill: C.ink });
      var a = el('rect', { x: 170, y: y + 6, width: 0, height: 18, rx: 3, fill: C.a, opacity: 0.55 }, g3);
      var b = el('rect', { x: 170, y: y + 28, width: 0, height: 24, rx: 3, fill: C.b }, g3);
      var la = T(g3, 170 + p[1] * 1150 + 10, y + 21, p[1].toFixed(2), { 'font-size': 15, fill: C.a });
      var lb = T(g3, 170 + p[2] * 1150 + 10, y + 46, p[2].toFixed(2), { 'font-size': 16, 'font-weight': 600, fill: C.b });
      return { a: a, b: b, la: la, lb: lb, p: p };
    });
    S.p3a = TZ.panel(g3, PX, 130, '質だけ', C.a, [['似た A₁ と A₂ が', 16], ['最も選ばれやすい', 16]]);
    S.p3b = TZ.panel(g3, PX, 260, 'k-DPP（k = 2）', C.b, [['A₁ と B が最も', 16], ['選ばれやすく、A₁ と A₂ は', 16], ['0.09 に下がる', 16]]);
    TZ.note(g3, '模式図（質と類似度は解説者が置き、6通りを計算した）');

    // ===== scene 4 =====
    var g4 = S.g[3], Y0 = 420, K = 20;
    T(g4, 70, 56, '人の多数意見と一致した割合', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    [50, 55, 60, 65].forEach(function (v) {
      var y = Y0 - (v - 50) * K;
      el('line', { x1: 130, x2: 650, y1: y, y2: y, stroke: v > 50 ? C.hair : C.ink, 'stroke-width': v > 50 ? 1 : 1.5 }, g4);
      T(g4, 118, y + 5, v + '%', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    });
    S.s4 = RES.map(function (r, i) {
      var x = 150 + i * 168;
      T(g4, x + 72, Y0 + 30, r[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      return [[r[1], C.a, x], [r[2], C.b, x + 76]].map(function (q) {
        var h = (q[0] - 50) * K, b = el('rect', { x: q[2], y: Y0, width: 68, height: 0, fill: q[1] }, g4), l = el('g', {}, g4);
        T(l, q[2] + 34, Y0 - h - 10, q[0].toFixed(2), { 'font-size': 16, 'font-weight': 650, fill: q[1], 'text-anchor': 'middle' });
        return { b: b, l: l, h: h };
      });
    });
    T(g4, 130, Y0 + 62, '縦軸は、無作為に選んだときの 50% から始めている', { 'font-size': 14, fill: C.muted });
    S.p4 = TZ.panel(g4, PX + 10, 150, '', C.b, [['■ MMR', 16, C.a, 600], ['■ k-DPP', 16, C.b, 600], null, ['どちらも 55 種類の', 16], ['類似度の混合を学習', 16], null, ['自動車と犬の差は', 16], ['99% の信頼水準で有意', 16]]);
    TZ.note(g4, '論文の Table 7 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['集合の確率', '質の2乗の積 × 行列式'], ['件数を固定しても', '厳密に計算できる']],
      venue: 'FOUNDATIONS AND TRENDS IN ML 2012', title: ['Determinantal point processes', 'for machine learning'],
      sub: '機械学習のための行列式点過程', authors: ['Alex Kulesza, Ben Taskar'], url: 'arxiv.org/abs/1207.6083'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.8 + i * 0.4, 1.3 + i * 0.4)); });
    S.box1.setAttribute('opacity', seg(t, 3.2, 3.8));
    S.p1.setAttribute('opacity', seg(t, 3.9, 4.7));
    // scene 2: similarity falls from 0.95 to 0.20
    var s = 0.95 - 0.75 * seg(t, 9.4, 13.4), n = Math.sqrt(1 - s * s), R = 280, x = 110 + R * s, y = 430 - R * n;
    S.par.setAttribute('points', '110,430 390,430 ' + (x + 280) + ',' + y + ' ' + x + ',' + y);
    S.v2.setAttribute('x2', x); S.v2.setAttribute('y2', y);
    S.l2.setAttribute('transform', 'translate(' + x + ' ' + (y - 14) + ')');
    S.sim.textContent = s.toFixed(2);
    S.det.textContent = (1 - s * s).toFixed(2);
    // scene 3
    S.s3.forEach(function (r, i) {
      r.a.setAttribute('width', r.p[1] * 1150 * seg(t, 16.8 + i * 0.12, 17.6 + i * 0.12));
      r.la.setAttribute('opacity', seg(t, 17.5 + i * 0.12, 17.9 + i * 0.12));
      r.b.setAttribute('width', r.p[2] * 1150 * seg(t, 19.4 + i * 0.12, 20.2 + i * 0.12));
      r.lb.setAttribute('opacity', seg(t, 20.1 + i * 0.12, 20.5 + i * 0.12));
    });
    S.p3a.setAttribute('opacity', seg(t, 17.6, 18.3));
    S.p3b.setAttribute('opacity', seg(t, 20.2, 20.9));
    // scene 4
    S.s4.forEach(function (g, i) {
      g.forEach(function (q, j) {
        var a = 24.8 + i * 1.0 + j * 0.5, k = seg(t, a, a + 0.9);
        q.b.setAttribute('height', q.h * k); q.b.setAttribute('y', 420 - q.h * k);
        q.l.setAttribute('opacity', seg(t, a + 0.7, a + 1.2));
      });
    });
    S.p4.setAttribute('opacity', seg(t, 25.0, 25.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
