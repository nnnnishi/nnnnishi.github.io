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
// teaser-scenes.js — Chen, Zhang & Zhou, Fast Greedy MAP Inference for DPP (NeurIPS 2018).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図): scene 3 runs Algorithm 1 on a toy kernel
// L_ij = r_i r_j S_ij with r = (1, .95, .9, .8, .7, .6), S = 0.9 within a kind and 0.2 across kinds.
// Scene 4 plots Table 2.
// Colours: orange = relevance alone / earlier implementations; blue = the paper's algorithm and DPP lists.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">関連度の高い順に選ぶだけ</span>では、似たアイテムばかりが並ぶことがある。', en: '' },
    { ja: '行列式を使えば集合全体の多様さを測れるが、<span class="A">毎回計算し直すと候補の数の4乗の計算量</span>がかかる。', en: '' },
    { ja: '<span class="B">論文の方法</span>は候補ごとの値 d² を1件選ぶたびに少しだけ更新し、最大の候補を選ぶ。', en: '' },
    { ja: '映画の推薦の A/B テストでは、<span class="B">DPP のリスト</span>が MMR より視聴を増やした。', en: '' },
    { ja: '貪欲法と同じリストを、実時間の推薦で使える速さで作れるようになった。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  var R = [1.0, 0.95, 0.9, 0.8, 0.7, 0.6], KIND = ['A', 'A', 'A', 'B', 'B', 'C'];
  // d^2 after 0, 1, 2 selections (computed with Algorithm 1)
  var D = [[1.0, 0.9025, 0.81, 0.64, 0.49, 0.36], [1.0, 0.1715, 0.1539, 0.6144, 0.4704, 0.3456], [1.0, 0.1711, 0.1536, 0.6144, 0.0929, 0.3360]];
  var PICK = [0, 3, 5];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 60, '関連度の高い順に並べた候補', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.s1 = R.map(function (r, i) {
      var g = el('g', {}, g1), y = 84 + i * 66;
      T(g, 70, y + 31, '種類 ' + KIND[i], { 'font-size': 17, 'font-weight': 600, fill: C.ink });
      el('rect', { x: 150, y: y + 6, width: r * 330, height: 38, rx: 5, fill: C.gray }, g);
      T(g, 150 + r * 330 + 12, y + 32, r.toFixed(2), { 'font-size': 15, fill: C.muted });
      return g;
    });
    S.box1 = el('g', {}, g1);
    el('rect', { x: 56, y: 80, width: 520, height: 194, rx: 12, fill: 'none', stroke: C.a, 'stroke-width': 3 }, S.box1);
    T(S.box1, 590, 182, '上から3件', { 'font-size': 16, 'font-weight': 600, fill: C.a });
    S.p1 = TZ.panel(g1, PX + 20, 250, '関連度だけで選ぶ', C.a, [['3件とも種類 A に', 16], ['なり、B と C は', 16], ['1件も入らない', 16]]);
    TZ.note(g1, '模式図（点数は解説者が置いた値）');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 70, 60, '候補を1件足すたびに計算する行列式', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.s2 = [1, 2, 3, 4].map(function (k, j) {
      var g = el('g', {}, g2), y = 92 + [0, 66, 152, 262][j], c = 26;
      T(g, 70, y + k * c / 2 + 8, k + ' 件目', { 'font-size': 16, fill: C.ink });
      for (var m = 0; m < 3; m++) {
        var x0 = 170 + m * 130;
        for (var a = 0; a < k; a++) for (var b = 0; b < k; b++)
          el('rect', { x: x0 + b * c, y: y + a * c, width: c - 3, height: c - 3, rx: 3, fill: (a === k - 1 || b === k - 1) ? C.a : '#F3C9B0' }, g);
      }
      T(g, 560, y + k * c / 2 + 8, '× 残りの候補', { 'font-size': 15, fill: C.muted });
      return g;
    });
    S.p2 = TZ.panel(g2, PX, 190, 'それまでの厳密な実装', C.a, [null, ['O(M<tspan dy="-9" font-size="20">4</tspan><tspan dy="9">)</tspan>', 38, C.a, 650], null, ['M は候補の数', 16], ['実時間の推薦には重い', 16]]);
    TZ.note(g2, '模式図');

    // ===== scene 3 =====
    var g3 = S.g[2];
    T(g3, 70, 60, '候補ごとの d²（足したときに行列式が何倍になるか）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.s3 = R.map(function (r, i) {
      var y = 84 + i * 66;
      T(g3, 70, y + 31, '種類 ' + KIND[i], { 'font-size': 17, 'font-weight': 600, fill: C.ink });
      el('rect', { x: 150, y: y + 6, width: 330, height: 38, rx: 5, fill: C.panel }, g3);
      var b = el('rect', { x: 150, y: y + 6, width: 330, height: 38, rx: 5, fill: C.b }, g3);
      var n = el('text', { x: 494, y: y + 32, 'font-size': 15, 'font-weight': 600, fill: C.b }, g3);
      var k = PICK.indexOf(i), p = null;
      if (k >= 0) {
        p = el('g', {}, g3);
        el('rect', { x: 548, y: y + 9, width: 92, height: 32, rx: 16, fill: C.b }, p);
        T(p, 594, y + 31, (k + 1) + ' 件目', { 'font-size': 15, 'font-weight': 600, fill: '#fff', 'text-anchor': 'middle' });
      }
      return { b: b, n: n, p: p };
    });
    S.p3 = TZ.panel(g3, PX, 160, '1件選ぶごとの更新', C.b, [['d² ← d² − e²', 22, C.b, 650], null, ['選んだものと似た', 16], ['候補の d² が大きく減る', 16], null, ['N 件を O(N<tspan dy="-6" font-size="14">2</tspan><tspan dy="6">M) で選ぶ</tspan>', 18, C.ink, 600]]);
    TZ.note(g3, '模式図（解説者が置いた値で Algorithm 1 を計算）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 56, '対照群（関連度の高い順）からの増加', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var Y0 = 430, K = 200;
    [0, 0.5, 1.0, 1.5].forEach(function (v) {
      el('line', { x1: 130, x2: 630, y1: Y0 - v * K, y2: Y0 - v * K, stroke: v ? C.hair : C.ink, 'stroke-width': v ? 1 : 1.5 }, g4);
      T(g4, 118, Y0 - v * K + 5, v.toFixed(1) + '%', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    });
    S.s4 = [['見た作品の数', 0.84, 1.33], ['視聴時間', 0.86, 1.52]].map(function (r, i) {
      var x = 170 + i * 240;
      T(g4, x + 90, Y0 + 30, r[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      return [[r[1], C.gray, C.muted, 'MMR', x], [r[2], C.b, C.b, 'DPP', x + 95]].map(function (q) {
        var b = el('rect', { x: q[4], y: Y0, width: 82, height: 0, fill: q[1] }, g4), l = el('g', {}, g4);
        T(l, q[4] + 41, Y0 - q[0] * K - 12, q[0].toFixed(2) + '%', { 'font-size': 17, 'font-weight': 650, fill: q[2], 'text-anchor': 'middle' });
        return { b: b, l: l, h: q[0] * K };
      });
    });
    S.p4 = TZ.panel(g4, PX + 10, 150, '', C.b, [['■ MMR', 16, C.muted, 600], ['■ DPP', 16, C.b, 600], null, ['映画の推薦で4週間', 16], ['1人に 8 件を表示', 16], ['各群は利用者の 5%', 16], null, ['計算は平均 0.73 ミリ秒', 15, C.muted], ['（Netflix Prize）', 15, C.muted]]);
    TZ.note(g4, '論文の Table 1、2 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['N 件を選ぶ計算量', 'O(N²M)'], ['視聴時間（A/B テスト）', '+1.52%']],
      venue: 'NEURIPS 2018', title: ['Fast Greedy MAP Inference for Determinantal', 'Point Process to Improve Recommendation Diversity'], tsize: 28,
      sub: '推薦の多様性を高めるための、行列式点過程の高速な貪欲 MAP 推論', authors: ['Laming Chen, Guoxin Zhang, Hanning Zhou'], url: 'arxiv.org/abs/1709.05135'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.8 + i * 0.35, 1.3 + i * 0.35)); });
    S.box1.setAttribute('opacity', seg(t, 3.6, 4.2));
    S.p1.setAttribute('opacity', seg(t, 4.2, 5.0));
    S.s2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.8 + i * 0.9, 9.4 + i * 0.9)); });
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));
    // scene 3: picks at 17.4, 19.4, 21.4 s; updates follow each of the first two picks
    var p = [seg(t, 17.2, 17.7), seg(t, 19.2, 19.7), seg(t, 21.2, 21.7)], u = [seg(t, 17.8, 18.8), seg(t, 19.8, 20.8)];
    S.s3.forEach(function (r, i) {
      var v = D[0][i] + (D[1][i] - D[0][i]) * u[0] + (D[2][i] - D[1][i]) * u[1], k = PICK.indexOf(i);
      r.b.setAttribute('width', v * 330 * seg(t, 16.2, 17.0));
      r.n.textContent = v.toFixed(2);
      if (r.p) r.p.setAttribute('opacity', p[k]);
      r.b.setAttribute('opacity', r.p ? 1 - 0.65 * p[k] : 1);
      r.n.setAttribute('opacity', r.p ? 1 - 0.65 * p[k] : 1);
    });
    S.p3.setAttribute('opacity', seg(t, 17.6, 18.4));
    S.s4.forEach(function (g, i) {
      g.forEach(function (q, j) {
        var k = seg(t, 24.8 + i * 1.0 + j * 0.5, 25.8 + i * 1.0 + j * 0.5);
        q.b.setAttribute('height', q.h * k); q.b.setAttribute('y', 430 - q.h * k);
        q.l.setAttribute('opacity', seg(t, 25.6 + i * 1.0 + j * 0.5, 26.1 + i * 1.0 + j * 0.5));
      });
    });
    S.p4.setAttribute('opacity', seg(t, 25.0, 25.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
