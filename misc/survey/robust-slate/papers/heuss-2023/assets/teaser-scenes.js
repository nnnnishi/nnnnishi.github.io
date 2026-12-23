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
// teaser-scenes.js — Heuss et al., Predictive Uncertainty-based Bias Mitigation in Ranking (CIKM 2023).
// Unofficial explainer. Scenes 1-3 use a toy list of five documents (scores set by the explainer) and apply
// Eqs. (1) and (3) of the paper while alpha grows; scene 4 plots nFaiRR@10 of Table 1.
// Colours: orange = biased documents / mean score only; blue = unbiased documents / PUFR.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;
  var CAPTIONS = [
    { ja: '<span class="A">スコアの平均だけで並べる</span>と、偏りのある文書が上位に残る。', en: '' },
    { ja: 'スコアは推定値で、文書ごとに幅がある。幅が重なる文書どうしの順序は、モデルにも自信がない。', en: '' },
    { ja: '<span class="B">PUFR</span> は幅の中でだけスコアを動かし、<span class="B">偏りのない文書</span>を上げ、<span class="A">偏りのある文書</span>を下げる。', en: '' },
    { ja: '有用性の低下を同じに抑えて比べると、<span class="B">PUFR</span> の公平性が最も高かった。', en: '' },
    { ja: 'モデルに自信のない順序だけを入れ替えて、有用性をあまり落とさずに偏りを減らす。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  // toy documents: name, mean, sd, unbiased?
  var D = [['D1', 3.2, 0.15, 1], ['D2', 2.4, 0.35, 0], ['D3', 2.0, 0.30, 1], ['D4', 1.3, 0.15, 0], ['D5', 0.8, 0.15, 1]];
  function X(v) { return 110 + (v - 0.4) / 3.2 * 520; }
  function shifted(a) { return D.map(function (d) { return d[1] + (d[3] ? 1 : -1) * a * d[2]; }); }
  function gauss(d, y0, h) {
    var p = '';
    for (var k = -30; k <= 30; k++) { var z = k / 10; p += (k === -30 ? 'M' : ' L') + X(d[1] + z * d[2]).toFixed(1) + ',' + (y0 - h * Math.exp(-z * z / 2)).toFixed(1); }
    return p;
  }
  function rows(g, dist) {
    return D.map(function (d, i) {
      var y = 96 + i * 76, c = d[3] ? C.b : C.a, r = el('g', {}, g);
      T(r, 60, y + 6, d[0], { 'font-size': 18, 'font-weight': 650, fill: c });
      el('line', { x1: 110, x2: 640, y1: y, y2: y, stroke: C.panel, 'stroke-width': 2 }, r);
      if (dist) el('path', { d: gauss(d, y, 44), fill: c, 'fill-opacity': 0.14, stroke: c, 'stroke-width': 1.5 }, r);
      return { g: r, y: y, c: c };
    });
  }
  // Table 1: nFaiRR@10
  var M = [['UNFAIR', 0.858, null, 'A'], ['FA*IR', 0.898, 0.944, ''], ['CVXOPT', 0.906, 0.949, ''], ['CODER', 0.920, 0.927, ''], ['PUFR', 0.938, 0.970, 'B']];
  function F(v) { return 170 + (v - 0.84) / 0.14 * 460; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    // ===== scene 1: list by mean score =====
    var g1 = S.g[0];
    T(g1, 70, 62, 'スコアの平均の高い順', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.r1 = D.map(function (d, i) {
      var g = el('g', {}, g1), y = 84 + i * 76, c = d[3] ? C.b : C.a;
      el('rect', { x: 70, y: y, width: 540, height: 62, rx: 9, fill: '#fff', stroke: c, 'stroke-width': 2.2 }, g);
      T(g, 94, y + 39, (i + 1) + ' 位', { 'font-size': 18, 'font-weight': 600, fill: C.ink });
      T(g, 170, y + 39, d[0] + '：' + (d[3] ? '偏りのない文書' : '偏りのある文書'), { 'font-size': 18, 'font-weight': 600, fill: c });
      T(g, 590, y + 39, 'スコア ' + d[1].toFixed(1), { 'font-size': 17, fill: C.muted, 'text-anchor': 'end' });
      return g;
    });
    S.p1 = TZ.panel(g1, PX, 180, '平均だけで並べる', C.a, [['性別と関係のない', 16], ['クエリでも、', 16], ['性別に偏った文書が', 16], ['上位に出ることがある', 16]]);
    TZ.note(g1, '模式図（スコアは解説者が決めた例）');
    // ===== scene 2: distributions =====
    var g2 = S.g[1];
    S.r2 = rows(g2, true);
    S.r2.forEach(function (r, i) { el('circle', { cx: X(D[i][1]), cy: r.y, r: 7, fill: '#fff', stroke: r.c, 'stroke-width': 2.6 }, r.g); });
    S.ov = el('g', {}, g2);
    var ox1 = X(2.4 - 0.35), ox2 = X(2.0 + 0.30);
    el('rect', { x: ox1, y: 126, width: ox2 - ox1, height: 134, fill: C.ink, 'fill-opacity': 0.08 }, S.ov);
    T(S.ov, ox2 + 12, 204, '区間が重なる', { 'font-size': 15, 'font-weight': 600, fill: C.ink });
    T(g2, 640, 440, 'スコア（高い）→', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    S.p2 = TZ.panel(g2, PX, 160, 'スコアの幅', C.ink, [['D2 と D3 の順序は', 16], ['逆かもしれない', 16, C.ink, 600], null, ['D4 と D5 の順序は', 16], ['かなり確か', 16, C.ink, 600]]);
    TZ.note(g2, '模式図（区間は平均 ± 標準偏差）');
    // ===== scene 3: alpha sweep =====
    var g3 = S.g[2];
    S.r3 = rows(g3, false);
    S.r3.forEach(function (r, i) {
      r.band = el('line', { y1: r.y, y2: r.y, stroke: r.c, 'stroke-opacity': 0.22, 'stroke-width': 14, 'stroke-linecap': 'round' }, r.g);
      el('circle', { cx: X(D[i][1]), cy: r.y, r: 7, fill: '#fff', stroke: r.c, 'stroke-width': 2.6 }, r.g);
      r.dot = el('circle', { cy: r.y, r: 8.5, fill: r.c }, r.g);
    });
    T(g3, 70, 468, '順位', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.o3 = [0, 1, 2, 3, 4].map(function (i) {
      return el('text', { x: 150 + i * 92, y: 470, 'font-size': 24, 'font-weight': 650 }, g3);
    });
    S.a3 = el('text', { x: PX, y: 150, 'font-size': 32, 'font-weight': 650, fill: C.b }, g3);
    S.p3 = TZ.panel(g3, PX, 200, '', C.b, [['標準偏差の α 倍まで', 16], ['スコアを動かす', 16], null, ['区間が重なった順に', 16], ['入れ替わる', 16], null, ['α を大きくすると', 16], ['公平性は上がるが、', 16], ['有用性が下がる', 16], ['おそれも増す', 16]]);
    TZ.note(g3, '模式図（論文の式 (1) と (3) で計算）');
    // ===== scene 4: Table 1 =====
    var g4 = S.g[3];
    T(g4, 70, 60, '公平性の指標 nFaiRR@10（右ほど良い）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    [0.86, 0.90, 0.94, 0.98].forEach(function (v) {
      el('line', { x1: F(v), x2: F(v), y1: 84, y2: 418, stroke: C.panel, 'stroke-width': 2 }, g4);
      T(g4, F(v), 442, v.toFixed(2), { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    });
    S.r4 = M.map(function (m, i) {
      var g = el('g', {}, g4), y = 116 + i * 68, c = m[3] === 'B' ? C.b : m[3] === 'A' ? C.a : C.muted;
      T(g, 70, y + 6, m[0], { 'font-size': 17, 'font-weight': 600, fill: c });
      if (m[2]) el('line', { x1: F(m[1]), x2: F(m[2]), y1: y, y2: y, stroke: c, 'stroke-width': 3, 'stroke-opacity': 0.4 }, g);
      el('circle', { cx: F(m[1]), cy: y, r: 9, fill: c }, g);
      T(g, F(m[1]), y - 16, m[1].toFixed(3), { 'font-size': 15, 'font-weight': 600, fill: c, 'text-anchor': 'middle' });
      if (m[2]) {
        el('circle', { cx: F(m[2]), cy: y, r: 9, fill: '#fff', stroke: c, 'stroke-width': 3 }, g);
        T(g, F(m[2]), m[0] === 'CODER' ? y + 30 : y - 16, m[2].toFixed(3), { 'font-size': 15, 'font-weight': 600, fill: c, 'text-anchor': 'middle' });
      }
      return g;
    });
    S.p4 = TZ.panel(g4, PX + 10, 150, '有用性の下限をそろえる', C.ink, [['●　nDCG@100 が', 16], ['　　0.31 以上', 16, C.ink, 600], ['○　nDCG@100 が', 16], ['　　0.30 以上', 16, C.ink, 600], null, ['UNFAIR は補正なしで、', 16, C.a], ['nDCG@100 は 0.32', 16, C.a]]);
    TZ.note(g4, '論文の Table 1 から作図');
    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['nFaiRR@10', '0.858 → 0.938'], ['そのときの nDCG@100', '0.32 → 0.31']],
      venue: 'CIKM 2023', title: ['Predictive Uncertainty-based', 'Bias Mitigation in Ranking'],
      sub: '予測の不確かさを使った、ランキングの偏りの軽減', authors: ['M. Heuss, D. Cohen, M. Mansoury,', 'M. de Rijke, C. Eickhoff'], url: 'doi.org/10.1145/3583780.3615011'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.r1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.8 + i * 0.45, 1.3 + i * 0.45)); });
    S.p1.setAttribute('opacity', seg(t, 3.6, 4.4));
    S.r2.forEach(function (r, i) { r.g.setAttribute('opacity', seg(t, 8.6 + i * 0.3, 9.1 + i * 0.3)); });
    S.ov.setAttribute('opacity', seg(t, 10.8, 11.6));
    S.p2.setAttribute('opacity', seg(t, 11.2, 12.0));
    var a = 2.0 * seg(t, 17.2, 22.2), s = shifted(a);
    S.r3.forEach(function (r, i) {
      r.band.setAttribute('x1', X(D[i][1] - a * D[i][2])); r.band.setAttribute('x2', X(D[i][1] + a * D[i][2]));
      r.dot.setAttribute('cx', X(s[i]));
    });
    S.a3.textContent = 'α = ' + a.toFixed(1);
    [0, 1, 2, 3, 4].sort(function (i, j) { return s[j] - s[i]; }).forEach(function (k, pos) {
      S.o3[pos].textContent = D[k][0]; S.o3[pos].setAttribute('fill', D[k][3] ? C.b : C.a);
    });
    S.p3.setAttribute('opacity', seg(t, 17.0, 17.8));
    S.r4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.8 + i * 0.6, 25.4 + i * 0.6)); });
    S.p4.setAttribute('opacity', seg(t, 25.4, 26.2));
  }
  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
