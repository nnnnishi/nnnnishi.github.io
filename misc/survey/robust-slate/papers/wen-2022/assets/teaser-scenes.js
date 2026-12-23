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
// teaser-scenes.js — Wen, Yi, Yao, Tang, Hong & Chi, Distributionally-robust Recommendations (WWW 2022).
// Unofficial explainer. Scene 1 uses the user shares of Section 3.1.1, scene 2 the two values of Section 3.1.4,
// scene 3 is a schematic with random numbers (labelled 模式図), scene 4 plots WORST of Table 1.
// Colours: orange = ERM (average loss); blue = DRO / S-DRO.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">平均の損失だけを下げる学習</span>では、数の多い群の影響が大きくなりやすい。', en: '' },
    { ja: '学習と推薦を 10 回繰り返すと、全体の平均は同じ水準のまま、<span class="A">ニッチ層の関連度が下がった</span>。', en: '' },
    { ja: '<span class="B">S-DRO</span> は群ごとの損失をならして見積もり、損失の大きい群の重みを増やす。', en: '' },
    { ja: '最も悪い群の Recall@100 は、2つのデータのどちらでも <span class="B">S-DRO</span> が最も高かった。', en: '' },
    { ja: '最も悪い群に合わせて学習しても、全体の平均は下がらなかった。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  // scene 3: noisy batch losses and their streaming estimate (alpha = 0.1)
  var rnd = H.rng(11), RAW = [], EMA = [], e = 1.7;
  for (var i = 0; i < 90; i++) { var v = 1.85 - 0.007 * i + (rnd() - 0.5) * 1.3; RAW.push(v); e = 0.9 * e + 0.1 * v; EMA.push(e); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 60, 'MovieLens-1M の利用者の3つの群と、その割合', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.s1 = [['人気作層', 'ほとんど人気作を見る', 54, C.a], ['多様層', '人気作もほかの作品も見る', 27, '#E39A74'], ['ニッチ層', '人気の低い作品を見る', 20, '#E39A74']].map(function (r, i) {
      var y = 100 + i * 120, g = el('g', {}, g1);
      T(g, 70, y + 16, r[0], { 'font-size': 18, 'font-weight': 650, fill: C.ink });
      T(g, 160, y + 16, r[1], { 'font-size': 15, fill: C.muted });
      var b = el('rect', { x: 70, y: y + 32, width: 0, height: 44, rx: 5, fill: r[3] }, g);
      T(g, 70 + r[2] * 8.4 + 14, y + 61, r[2] + '%', { 'font-size': 18, 'font-weight': 600, fill: C.ink });
      return { g: g, b: b, w: r[2] * 8.4 };
    });
    S.p1 = TZ.panel(g1, PX, 170, '平均の損失', C.a, [['どのデータも同じ重みで', 16], ['数えるので、数の多い群に', 16], ['合わせた学習になりやすい', 16]]);
    TZ.note(g1, '割合は論文の 3.1.1 節の値');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 70, 60, 'ニッチ層への推薦の関連度', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('line', { x1: 110, x2: 600, y1: 420, y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    S.s2 = [['最初', 0.3, '0.3', 170], ['10 回後', 0.09, '0.09', 410]].map(function (r) {
      var g = el('g', {}, g2), h = r[1] * 1000;
      el('rect', { x: r[3], y: 420 - h, width: 120, height: h, fill: C.a }, g);
      T(g, r[3] + 60, 420 - h - 14, r[2], { 'font-size': 26, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
      T(g, r[3] + 60, 450, r[0], { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
      return g;
    });
    S.ar2 = el('path', { d: 'M310 170 L396 290 M397 274 L397 291 L380 287', stroke: C.muted, 'stroke-width': 2.5, fill: 'none' }, g2);
    S.p2 = TZ.panel(g2, PX, 150, '平均では気づかない', C.a, [['全体の平均は', 16], ['同じ水準のまま', 16, C.ink, 600], null, ['推薦 → 反応 → 再学習を', 16], ['10 回繰り返した', 16], ['シミュレーション', 16]]);
    TZ.note(g2, '論文の 3.1.4 節の値から作図');

    // ===== scene 3 =====
    var g3 = S.g[2];
    T(g3, 70, 60, '小さい群の損失（横軸は学習の反復）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('line', { x1: 80, x2: 640, y1: 440, y2: 440, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    var X = function (i) { return 90 + i * 6.1; }, Y = function (v) { return 440 - v * 140; };
    S.pts = function (a, n) { return a.slice(0, Math.max(1, Math.round(n))).map(function (v, i) { return X(i).toFixed(1) + ',' + Y(v).toFixed(1); }).join(' '); };
    S.l3a = el('polyline', { fill: 'none', stroke: '#E39A74', 'stroke-width': 2 }, g3);
    S.l3b = el('polyline', { fill: 'none', stroke: C.b, 'stroke-width': 4.5, 'stroke-linejoin': 'round' }, g3);
    S.p3 = TZ.panel(g3, PX, 130, '損失の見積もり方', C.b, [['― バッチごとの損失', 16, C.a, 600], ['― S-DRO の見積もり', 16, C.b, 600], null, ['新しい損失を割合 α で', 16], ['過去の見積もりに混ぜる', 16], ['（この図は α = 0.1）', 15, C.muted], null, ['ならした値で群の重みを', 16], ['決めるので安定する', 16]]);
    TZ.note(g3, '模式図（損失は乱数で作った値）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 56, '最も悪い群の Recall@100', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var Y0 = 430, K = 1400;
    [0, 0.1, 0.2].forEach(function (v) {
      el('line', { x1: 120, x2: 640, y1: Y0 - v * K, y2: Y0 - v * K, stroke: v ? C.hair : C.ink, 'stroke-width': v ? 1 : 1.5 }, g4);
      T(g4, 108, Y0 - v * K + 5, v.toFixed(1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    });
    S.s4 = [['MovieLens-20M', [0.193, 0.218, 0.222]], ['Amazon 書籍', [0.123, 0.132, 0.139]]].map(function (r, i) {
      var x = 145 + i * 255;
      T(g4, x + 111, Y0 + 30, r[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      return r[1].map(function (v, j) {
        var b = el('rect', { x: x + j * 76, y: Y0, width: 68, height: 0, fill: [C.a, '#9DB4F0', C.b][j] }, g4), l = el('g', {}, g4);
        T(l, x + j * 76 + 34, Y0 - v * K - 10, v.toFixed(3), { 'font-size': 16, 'font-weight': 650, fill: [C.a, C.b, C.b][j], 'text-anchor': 'middle' });
        return { b: b, l: l, h: v * K };
      });
    });
    S.p4 = TZ.panel(g4, PX + 10, 150, '', C.b, [['■ 平均の損失（ERM）', 16, C.a, 600], ['■ DRO', 16, '#6E8FE6', 600], ['■ S-DRO', 16, C.b, 600], null, ['全体の平均も上がった', 16, C.ink, 600], ['0.356 → 0.365（ML）', 15], ['0.130 → 0.146（Amazon）', 15], ['ERM → S-DRO', 15, C.muted]]);
    TZ.note(g4, '論文の Table 1 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['下げる損失', '最も悪い群の損失'], ['最も悪い群（ML-20M）', '0.193 → 0.222']],
      venue: 'WWW 2022', title: ['Distributionally-robust Recommendations for', 'Improving Worst-case User Experience'], tsize: 30,
      sub: '最も悪い場合の利用者体験を改善する、分布ロバストな推薦', authors: ['Hongyi Wen, Xinyang Yi, Tiansheng Yao,', 'Jiaxi Tang, Lichan Hong, Ed H. Chi'], url: 'doi.org/10.1145/3485447.3512255'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (r, i) {
      r.g.setAttribute('opacity', seg(t, 0.8 + i * 0.9, 1.3 + i * 0.9));
      r.b.setAttribute('width', r.w * seg(t, 1.0 + i * 0.9, 1.9 + i * 0.9));
    });
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    S.s2[0].setAttribute('opacity', seg(t, 8.8, 9.5));
    S.ar2.setAttribute('opacity', seg(t, 10.0, 10.6));
    S.s2[1].setAttribute('opacity', seg(t, 10.6, 11.3));
    S.p2.setAttribute('opacity', seg(t, 11.4, 12.2));
    S.l3a.setAttribute('points', S.pts(RAW, 90 * H.clamp((t - 16.8) / 4)));
    S.l3b.setAttribute('points', S.pts(EMA, 90 * H.clamp((t - 17.6) / 4)));
    S.l3b.setAttribute('opacity', t > 17.6 ? 1 : 0);
    S.p3.setAttribute('opacity', seg(t, 17.2, 18.0));
    S.s4.forEach(function (g, i) {
      g.forEach(function (q, j) {
        var a = 24.8 + i * 1.6 + j * 0.45, k = seg(t, a, a + 0.9);
        q.b.setAttribute('height', q.h * k); q.b.setAttribute('y', 430 - q.h * k);
        q.l.setAttribute('opacity', seg(t, a + 0.7, a + 1.1));
      });
    });
    S.p4.setAttribute('opacity', seg(t, 25.0, 25.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
