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
// teaser-scenes.js — Coscrato & Bridge, Estimating and Evaluating the Uncertainty of Rating Predictions and
// Top-n Recommendations in Recommender Systems (ACM TORS 2023).
// Unofficial explainer. Scenes 1-2 use a toy set of four items (values set by the explainer; P(r >= 4) from a
// normal distribution); scene 3 is a schematic of the two ways of evaluating; scene 4 plots Tables 5 and 7 (MovieLens).
// Colours: orange = predicted rating alone / EB-Linear; blue = uncertainty-aware selection / CPMF.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;
  var CAPTIONS = [
    { ja: '<span class="A">予測した評価値だけで選ぶ</span>と、当てにならない予測も上位に入る。', en: '' },
    { ja: '<span class="B">不確かな候補を外す</span>か、<span class="B">気に入る確率の順に並べる</span>と、選ばれるアイテムが変わる。', en: '' },
    { ja: '不確かさに正解はないので、評価値の誤差や、推薦の当たり外れとの関係で良し悪しを測る。', en: '' },
    { ja: '誤差を最もよく見分けた <span class="A">EB-Linear</span> は、上位 n 件の当たり外れを見分けられなかった。', en: '' },
    { ja: '推薦に使う不確かさは、評価値の誤差だけでなく、上位 n 件の当たり外れでも確かめる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  // toy items: name, predicted rating, sd, P(r >= 4)
  var D = [['A', 4.6, 0.9, 0.75], ['B', 4.4, 0.5, 0.79], ['C', 4.2, 0.15, 0.91], ['D', 3.9, 0.1, 0.16]];
  function X(v) { return 110 + (v - 3.4) / 2.2 * 470; }
  function items(g, withSd) {
    el('line', { x1: X(4), x2: X(4), y1: 78, y2: 352, stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' }, g);
    T(g, X(4), 374, '基準 4', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    return D.map(function (d, i) {
      var q = el('g', {}, g), y = 104 + i * 70;
      T(q, 70, y + 7, d[0], { 'font-size': 21, 'font-weight': 650, fill: C.ink });
      if (withSd) el('line', { x1: X(d[1] - d[2]), x2: X(d[1] + d[2]), y1: y, y2: y, stroke: C.muted, 'stroke-opacity': 0.3, 'stroke-width': 13, 'stroke-linecap': 'round' }, q);
      el('circle', { cx: X(d[1]), cy: y, r: 9, fill: C.ink }, q);
      return q;
    });
  }
  function picks(g, x, y, lab, names, c) {
    var q = el('g', {}, g);
    T(q, x, y, lab, { 'font-size': 16, 'font-weight': 600, fill: c });
    names.forEach(function (n, i) {
      el('rect', { x: x + i * 62, y: y + 14, width: 52, height: 46, rx: 8, fill: c }, q);
      T(q, x + 26 + i * 62, y + 45, n, { 'font-size': 21, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' });
    });
    return q;
  }
  // MovieLens: Pearson (Table 5), URI (Table 7), label offset
  var M = [['NEG-ITEM-SUPPORT', 0.0218, 0.5070, 12, 20, 'start'], ['ITEM-VARIANCE', 0.1266, -0.0590, -13, 6, 'end'], ['RESAMPLE', 0.1187, -0.2371, 12, 8, 'start'],
    ['ENSEMBLE', 0.0327, -0.3399, 14, 6, 'start'], ['EB-FunkSVD', 0.1788, -0.0867, 12, 20, 'start'], ['EB-Linear', 0.3463, -0.1548, 0, 30, 'middle'],
    ['CPMF', 0.0449, 0.5196, 12, -8, 'start'], ['BeMF', 0.1114, 0.9527, 14, 6, 'start'], ['OrdRec', 0.2260, 0.2833, 14, 6, 'start']];
  function PXx(v) { return 120 + v / 0.38 * 510; }
  function PYy(v) { return 296 - v * 220; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 56, '予測した評価値', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.i1 = items(g1, false);
    S.k1 = picks(g1, 70, 416, '選ばれる2件', ['A', 'B'], C.a);
    S.p1 = TZ.panel(g1, PX, 190, '評価値の順（RBR）', C.a, [['予測値の高い順に選ぶ', 16], null, ['A の予測がどれだけ', 16], ['当てになるかは', 16], ['考えない', 16]]);
    TZ.note(g1, '模式図（値は解説者が決めた例）');
    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 70, 56, '予測した評価値と、その不確かさ（標準偏差）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.i2 = items(g2, true);
    S.x2 = el('g', {}, g2);
    el('rect', { x: 100, y: 84, width: 540, height: 40, fill: '#fff', 'fill-opacity': 0.94 }, S.x2);
    T(S.x2, 344, 110, 'A は不確かなので外す', { 'font-size': 17, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    S.q2 = D.map(function (d, i) { return T(g2, 634, 111 + i * 70, d[3].toFixed(2), { 'font-size': 17, 'font-weight': 600, fill: C.b, 'text-anchor': 'end' }); });
    S.h2 = T(g2, 634, 62, '4 以上の確率', { 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'end' });
    S.k2 = [picks(g2, 70, 416, '不確かなものを外す', ['B', 'C'], C.b), picks(g2, 350, 416, '確率の順', ['C', 'B'], C.b)];
    S.p2 = [TZ.panel(g2, PX, 136, '除外（UBF）', C.b, [['不確かさがしきい値を', 16], ['超える候補を外し、', 16], ['残りを評価値の順に', 16], ['選ぶ', 16]]),
      TZ.panel(g2, PX, 340, '確率の順（PRR）', C.b, [['評価値が 4 以上になる', 16], ['確率の高い順に選ぶ', 16]])];
    TZ.note(g2, '模式図（確率は正規分布で計算）');
    // ===== scene 3 =====
    var g3 = S.g[2];
    S.l3 = el('g', {}, g3); S.m3 = el('g', {}, g3);
    T(S.l3, 70, 62, '評価値の予測で測る', { 'font-size': 18, 'font-weight': 650, fill: C.a });
    el('line', { x1: 80, x2: 420, y1: 380, y2: 380, stroke: C.ink, 'stroke-width': 1.5 }, S.l3);
    el('line', { x1: 80, x2: 80, y1: 96, y2: 380, stroke: C.ink, 'stroke-width': 1.5 }, S.l3);
    T(S.l3, 92, 108, '誤差', { 'font-size': 15, fill: C.muted });
    T(S.l3, 420, 404, '不確かさ', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    var r = H.rng(5); S.d3 = [];
    for (var i = 0; i < 34; i++) { var u = (i + 0.5) / 34, v = Math.min(0.97, Math.max(0.04, 0.12 + 0.68 * u + (r() - 0.5) * 0.34)); S.d3.push(el('circle', { cx: 92 + u * 316, cy: 376 - v * 250, r: 5.5, fill: C.a, 'fill-opacity': 0.75 }, S.l3)); }
    T(S.l3, 70, 446, '不確かな予測ほど', { 'font-size': 16, fill: C.ink });
    T(S.l3, 70, 472, '誤差が大きければ良い', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    T(S.m3, 530, 62, '上位 n 件で測る', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    S.b3 = [[1, 0.25], [0, 0.72], [1, 0.32], [0, 0.6], [0, 0.85]].map(function (b, i) {
      var q = el('g', {}, S.m3), y = 96 + i * 58;
      el('rect', { x: 530, y: y, width: 92, height: 42, rx: 8, fill: b[0] ? C.b : '#fff', stroke: C.b, 'stroke-width': 2 }, q);
      T(q, 576, y + 27, b[0] ? '当たり' : '外れ', { 'font-size': 16, 'font-weight': 600, fill: b[0] ? '#fff' : C.b, 'text-anchor': 'middle' });
      el('rect', { x: 644, y: y + 10, width: 240 * b[1], height: 22, rx: 4, fill: C.gray }, q);
      return q;
    });
    el('line', { x1: 644 + 240 * 0.548, x2: 644 + 240 * 0.548, y1: 90, y2: 378, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, S.m3);
    T(S.m3, 644 + 240 * 0.548, 402, 'リストの平均の不確かさ', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(S.m3, 530, 446, '当たったアイテムの不確かさが', { 'font-size': 16, fill: C.ink });
    T(S.m3, 530, 472, '平均より小さければ良い（URI）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    TZ.note(g3, '模式図（実際のデータではない）');
    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 40, '上位 n 件の URI（上ほど良い）', { 'font-size': 15, 'font-weight': 600, fill: C.b });
    T(g4, 640, 430, '誤差との相関（Pearson、右ほど良い）', { 'font-size': 15, 'font-weight': 600, fill: C.a, 'text-anchor': 'end' });
    el('line', { x1: 120, x2: 640, y1: PYy(0), y2: PYy(0), stroke: C.gray, 'stroke-width': 2 }, g4);
    el('line', { x1: 120, x2: 640, y1: 390, y2: 390, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: 120, x2: 120, y1: 60, y2: 390, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    [0, 0.5, 1].forEach(function (v) { T(g4, 110, PYy(v) + 5, v.toFixed(1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }); });
    [0, 0.1, 0.2, 0.3].forEach(function (v) { T(g4, PXx(v), 410, v.toFixed(1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }); });
    S.d4 = M.map(function (m) {
      var g = el('g', {}, g4), c = m[0] === 'EB-Linear' ? C.a : m[0] === 'CPMF' ? C.b : C.muted, k = c !== C.muted;
      el('circle', { cx: PXx(m[1]), cy: PYy(m[2]), r: k ? 10 : 7, fill: c }, g);
      T(g, PXx(m[1]) + m[3], PYy(m[2]) + m[4], m[0], { 'font-size': k ? 17 : 14, 'font-weight': k ? 650 : 400, fill: k ? c : C.ink, 'text-anchor': m[5] });
      return g;
    });
    S.p4 = TZ.panel(g4, PX, 110, 'MovieLens の結果', C.ink, [['EB-Linear', 16, C.a, 600], ['誤差との相関 0.3463（1位）', 15], ['URI −0.1548', 15], null, ['CPMF', 16, C.b, 600], ['誤差との相関 0.0449', 15], ['URI 0.5196', 15], null, ['BeMF は URI が最も高いが、', 15, C.muted], ['推薦の精度は非常に低い', 15, C.muted]]);
    TZ.note(g4, '論文の Table 5 と Table 7 から作図');
    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['評価値の誤差の見分け', 'EB-Linear が良い'], ['上位 n 件の選び方', 'CPMF が良い']],
      venue: 'ACM TORS 2023', title: ['Estimating and Evaluating the Uncertainty of', 'Rating Predictions and Top-n Recommendations', 'in Recommender Systems'], tsize: 27,
      sub: '評価値の予測と上位 n 件の推薦の不確かさの推定と評価', authors: ['Victor Coscrato, Derek Bridge'], url: 'doi.org/10.1145/3584021'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.i1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.8 + i * 0.5, 1.3 + i * 0.5)); });
    S.k1.setAttribute('opacity', seg(t, 3.4, 4.2));
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.6));
    var u = seg(t, 9.4, 10.0) * (1 - seg(t, 11.8, 12.3)), p = seg(t, 12.3, 12.9);
    S.x2.setAttribute('opacity', u);
    S.q2.forEach(function (e) { e.setAttribute('opacity', p); }); S.h2.setAttribute('opacity', p);
    S.k2[0].setAttribute('opacity', seg(t, 10.2, 10.8)); S.p2[0].setAttribute('opacity', seg(t, 9.4, 10.0));
    S.k2[1].setAttribute('opacity', seg(t, 13.0, 13.6)); S.p2[1].setAttribute('opacity', p);
    S.l3.setAttribute('opacity', seg(t, 16.5, 17.1));
    S.d3.forEach(function (e, i) { e.setAttribute('opacity', seg(t, 17.0 + i * 0.05, 17.4 + i * 0.05)); });
    S.m3.setAttribute('opacity', seg(t, 19.0, 19.6));
    S.b3.forEach(function (e, i) { e.setAttribute('opacity', seg(t, 19.4 + i * 0.25, 19.8 + i * 0.25)); });
    S.d4.forEach(function (e, i) { e.setAttribute('opacity', seg(t, 24.8 + i * 0.35, 25.3 + i * 0.35)); });
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }
  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
