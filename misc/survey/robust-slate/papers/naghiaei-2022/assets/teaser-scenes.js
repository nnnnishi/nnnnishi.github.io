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
// teaser-scenes.js — Naghiaei et al., Towards Confidence-aware Calibrated Recommendation (CIKM 2022).
// Unofficial explainer. Scene 1 is a toy picture of uniform calibration; scene 2 draws the two beta posteriors
// given in the paper's Section 1; scene 3 applies W = min(|I_u| / mean, 1) to a sweeping toy history size
// (mean 100, K = 20); scene 4 plots Table 1 (MovieLensSmall).
// Colours: orange = uniform calibration (CL); blue = confidence-aware calibration (CCL).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;
  var CAPTIONS = [
    { ja: '<span class="A">一律の較正</span>では、履歴が 100 件の人も 10 件の人も、同じ強さで過去の割合に合わせる。', en: '' },
    { ja: '割合が同じ9対1でも、<span class="A">履歴が 10 件</span>なら、本当の好みがその割合に近いとは言い切れない。', en: '' },
    { ja: '<span class="B">CCL</span> は履歴が少ない人ほど<span class="B">較正の枠</span>を小さくし、残りを関連度で選ぶ。', en: '' },
    { ja: '<span class="A">一律の較正</span>と比べて、<span class="B">CCL</span> は recall が高く、較正のずれは元の推薦と一律の較正の間になる。', en: '' },
    { ja: '好みの割合の推定が不確かな人には、割合に合わせる件数を減らす。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690, K = 20;
  function lpdf(x, a, b, c) { return Math.exp((a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x) + c); }
  // log normalising constants of Beta(91,11) and Beta(10,2) for integer parameters
  function lc(a, b) { var s = 0, i; for (i = 1; i < a + b; i++) s += Math.log(i); for (i = 1; i < a; i++) s -= Math.log(i); for (i = 1; i < b; i++) s -= Math.log(i); return s; }
  function path(a, b) {
    var c = lc(a, b), d = '';
    for (var k = 0; k <= 200; k++) { var x = 0.4 + 0.5985 * k / 200; d += (k ? ' L' : 'M') + (70 + (x - 0.4) / 0.6 * 560).toFixed(1) + ',' + (420 - lpdf(x, a, b, c) / 14 * 320).toFixed(1); }
    return d;
  }
  var MOD = ['BPR', 'WMF', 'NeuMF', 'VAECF'];
  var REC = [[0.0668, 0.0673, 0.0712], [0.0806, 0.0820, 0.0847], [0.0784, 0.0766, 0.0809], [0.0672, 0.0741, 0.0743]];
  var JS = [[0.290, 0.130, 0.221], [0.275, 0.125, 0.210], [0.282, 0.128, 0.209], [0.294, 0.136, 0.208]];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    // ===== scene 1 =====
    var g1 = S.g[0];
    S.u1 = [['利用者 A', '履歴 100 件', 100], ['利用者 B', '履歴 10 件', 10]].map(function (u, r) {
      var g = el('g', {}, g1), y = 60 + r * 230;
      T(g, 70, y, u[0] + '：' + u[1], { 'font-size': 17, 'font-weight': 600, fill: C.ink });
      for (var i = 0; i < u[2]; i++) {
        var com = i % 10 !== 9;
        el('circle', { cx: 78 + (i % 25) * 13, cy: y + 24 + Math.floor(i / 25) * 14, r: 4.6, fill: com ? C.muted : '#fff', stroke: C.muted, 'stroke-width': 1.6 }, g);
      }
      T(g, 420, y + 28, '喜劇 9：アクション 1', { 'font-size': 15, fill: C.muted });
      T(g, 70, y + 108, '推薦リスト', { 'font-size': 15, 'font-weight': 600, fill: C.a });
      for (var j = 0; j < 10; j++) el('rect', { x: 70 + j * 55, y: y + 120, width: 47, height: 46, rx: 7, fill: j < 9 ? C.a : '#fff', stroke: C.a, 'stroke-width': 2 }, g);
      return g;
    });
    S.p1 = TZ.panel(g1, PX, 210, '一律の較正', C.a, [['履歴の件数を見ずに、', 16], ['どちらのリストも', 16], ['9対1に合わせる', 16]]);
    TZ.note(g1, '論文の1節の例による模式図');
    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 70, 56, '喜劇を見る割合の事後分布', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('line', { x1: 70, x2: 630, y1: 420, y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].forEach(function (v) { T(g2, 70 + (v - 0.4) / 0.6 * 560, 444, v.toFixed(1), { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }); });
    S.c2 = [[10, 2, C.a], [91, 11, C.b]].map(function (c) {
      return el('path', { d: path(c[0], c[1]), fill: 'none', stroke: c[2], 'stroke-width': 3.5, pathLength: 100, 'stroke-dasharray': '100 100' }, g2);
    });
    S.l2 = [el('g', {}, g2), el('g', {}, g2)];
    T(S.l2[0], 330, 300, '利用者 B：履歴 10 件', { 'font-size': 16, 'font-weight': 600, fill: C.a, 'text-anchor': 'end' });
    T(S.l2[0], 330, 324, 'Beta(10, 2)', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(S.l2[1], 460, 130, '利用者 A：履歴 100 件', { 'font-size': 16, 'font-weight': 600, fill: C.b, 'text-anchor': 'end' });
    T(S.l2[1], 460, 154, 'Beta(91, 11)', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    S.p2 = TZ.panel(g2, PX, 180, '件数で広がりが違う', C.ink, [['B の分布は広く、', 16], ['9割という推定は', 16], ['あまり当てにならない', 16], null, ['後の期間の好みとの', 16], ['ずれも、履歴の少ない', 16], ['人ほど大きかった', 16]]);
    TZ.note(g2, '論文の1節の分布を解説者が計算');
    // ===== scene 3 =====
    var g3 = S.g[2];
    T(g3, 70, 64, '履歴の件数', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.n3 = el('text', { x: 180, y: 68, 'font-size': 30, 'font-weight': 650, fill: C.ink }, g3);
    el('rect', { x: 70, y: 92, width: 560, height: 26, rx: 5, fill: C.panel }, g3);
    S.b3 = el('rect', { x: 70, y: 92, width: 0, height: 26, rx: 5, fill: C.muted }, g3);
    el('line', { x1: 443.3, x2: 443.3, y1: 84, y2: 128, stroke: C.ink, 'stroke-width': 2.5 }, g3);
    T(g3, 443, 148, '平均 100 件', { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    T(g3, 70, 212, '20 件の推薦リスト', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.s3 = [];
    for (var i = 0; i < K; i++) S.s3.push(el('rect', { x: 70 + (i % 10) * 56, y: 230 + Math.floor(i / 10) * 66, width: 48, height: 54, rx: 7, 'stroke-width': 2 }, g3));
    el('rect', { x: 70, y: 384, width: 20, height: 20, rx: 4, fill: C.b }, g3);
    T(g3, 100, 400, '較正の枠', { 'font-size': 16, fill: C.ink });
    el('rect', { x: 210, y: 384, width: 20, height: 20, rx: 4, fill: '#fff', stroke: C.muted, 'stroke-width': 2 }, g3);
    T(g3, 240, 400, '関連度の枠', { 'font-size': 16, fill: C.ink });
    S.k3 = el('text', { x: 70, y: 460, 'font-size': 26, 'font-weight': 650, fill: C.b }, g3);
    S.p3 = TZ.panel(g3, PX, 190, '件数に応じて増やす', C.b, [['較正の枠の割合は', 16], ['履歴の件数 ÷ 平均', 16, C.ink, 600], ['（上限は 1）', 16], null, ['平均以上の人は', 16], ['全体を較正する', 16]]);
    TZ.note(g3, '模式図（論文の式から計算）');
    // ===== scene 4 =====
    var g4 = S.g[3], COL = [C.gray, C.a, C.b], bars = [];
    function chart(y0, label, D, max, dec, col) {
      T(g4, 70, y0 - 158, label, { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      el('line', { x1: 70, x2: 650, y1: y0, y2: y0, stroke: C.ink, 'stroke-width': 1.5 }, g4);
      D.forEach(function (d, m) {
        d.forEach(function (v, j) {
          var g = el('g', {}, g4), h = v / max * 112, x = 76 + m * 147 + j * 45;
          el('rect', { x: x, y: y0 - h, width: 40, height: h, fill: COL[j] }, g);
          T(g, x + 20, y0 - h - 7, v.toFixed(3).slice(1), { 'font-size': 14, 'font-weight': j ? 650 : 400, fill: j ? COL[j] : C.muted, 'text-anchor': 'middle' });
          bars.push([g, m]);
        });
      });
    }
    chart(214, 'recall（大きいほど良い）', REC, 0.0847);
    chart(434, '較正のずれ JS（小さいほど良い）', JS, 0.294);
    MOD.forEach(function (m, i) { T(g4, 141 + i * 147, 458, m, { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' }); });
    S.b4 = bars;
    S.p4 = TZ.panel(g4, PX + 10, 130, 'MovieLensSmall', C.ink, [['灰：元の推薦', 16, C.muted, 600], ['橙：一律の較正 CL', 16, C.a, 600], ['青：CCL', 16, C.b, 600], null, ['CCL は、recall が', 16], ['4種とも最も高い', 16], null, ['較正のずれは', 16], ['CL より大きく、', 16], ['元の推薦より小さい', 16]]);
    TZ.note(g4, '論文の Table 1 から作図（上位 20 件）');
    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['平均以上の履歴', 'リスト全体を較正'], ['平均より少ない履歴', '較正の枠を小さく']],
      venue: 'CIKM 2022', title: ['Towards Confidence-aware', 'Calibrated Recommendation'],
      sub: '確信度を考えた較正つき推薦に向けて', authors: ['M. Naghiaei, H. A. Rahmani, M. Aliannejadi, N. Sonboli'], url: 'doi.org/10.1145/3511808.3557713'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.u1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.8 + i * 1.6, 1.6 + i * 1.6)); });
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.6));
    S.c2.forEach(function (p, i) { p.setAttribute('stroke-dashoffset', 100 * (1 - seg(t, 8.8 + i * 1.6, 10.2 + i * 1.6))); });
    S.l2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 9.8 + i * 1.6, 10.4 + i * 1.6)); });
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));
    var n = Math.round(10 + 130 * seg(t, 17.2, 22.4)), k = Math.round(Math.min(n / 100, 1) * K);
    S.n3.textContent = n + ' 件';
    S.b3.setAttribute('width', n / 150 * 560);
    S.s3.forEach(function (r, i) { r.setAttribute('fill', i < k ? C.b : '#fff'); r.setAttribute('stroke', i < k ? C.b : C.muted); });
    S.k3.textContent = '較正の枠 ' + k + ' 件、関連度の枠 ' + (K - k) + ' 件';
    S.p3.setAttribute('opacity', seg(t, 17.0, 17.8));
    S.b4.forEach(function (b) { b[0].setAttribute('opacity', seg(t, 24.7 + b[1] * 0.6, 25.2 + b[1] * 0.6)); });
    S.p4.setAttribute('opacity', seg(t, 27.2, 28.0));
  }
  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
