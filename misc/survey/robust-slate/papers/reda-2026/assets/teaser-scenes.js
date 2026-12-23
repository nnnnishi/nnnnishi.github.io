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
// teaser-scenes.js — Réda et al., Adaptive Quality-Diversity Trade-offs (arXiv 2026).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図); scene 3 uses toy vectors with
// angles (20, 52, 80, 102, 150) deg, lengths (.95, .9, .8, .75, .7), history at 36 deg, alpha = 0.05.
// Scene 4 plots div+ from Table 4.
// Colours: orange = existing approaches (relevance first, MMR, conditional DPP); blue = B-DivRec.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">関連度だけで選ぶ</span>と、これまでに薦めたものと似たアイテムが続きやすい。', en: '' },
    { ja: '<span class="A">履歴の全体を条件にする DPP</span> では、計算が履歴の件数の3乗以上の速さで増える。', en: '' },
    { ja: '<span class="B">B-DivRec</span> は履歴に似すぎた候補を除いてから、関連度が高く互いに違うものを選ぶ。', en: '' },
    { ja: '好まれるものの幅広さを表す値は、7つのデータのうち6つで <span class="B">B-DivRec</span> が MMR を上回った。', en: '' },
    { ja: '履歴も含めて多様にし、多様性の強さは反応を見ながら利用者ごとに変える。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 700;
  function chip(g, x, y, s, fill, stroke, col) {
    var q = el('g', {}, g);
    el('rect', { x: x, y: y, width: 92, height: 66, rx: 9, fill: fill, stroke: stroke, 'stroke-width': 1.8 }, q);
    T(q, x + 46, y + 40, s, { 'font-size': 17, 'font-weight': 600, fill: col, 'text-anchor': 'middle' });
    return q;
  }
  var ANG = [20, 52, 80, 102, 150], LEN = [0.95, 0.9, 0.8, 0.75, 0.7], OX = 292, OY = 440, K = 330;
  function pt(a, l) { return [OX + K * l * Math.cos(a * Math.PI / 180), OY - K * l * Math.sin(a * Math.PI / 180)]; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 84, 'これまでに薦めたもの', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.h1 = ['種類 A', '種類 A', '種類 B', '種類 A', '種類 B'].map(function (s, i) { return chip(g1, 70 + i * 108, 106, s, '#F2F4F7', C.gray, C.ink); });
    T(g1, 70, 250, '次に出す3件', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.n1 = ['種類 A', '種類 A', '種類 B'].map(function (s, i) { return chip(g1, 70 + i * 108, 272, s, '#FCEBDF', C.a, C.a); });
    S.l1 = T(g1, 70, 400, '種類 C や D が出てこない', { 'font-size': 19, 'font-weight': 600, fill: C.a });
    S.p1 = TZ.panel(g1, PX, 150, '2種類の多様性', C.ink, [['一度に出す数件の', 16], ['中での違い（局所的）', 16], null, ['履歴も含めた全体で', 16], ['の違い（大域的）', 16], null, ['論文は両方を扱う', 17, C.b, 600]]);
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 70, 70, '履歴の件数と、条件づけの計算の量', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.s2 = [1, 2, 4].map(function (m, j) {
      var g = el('g', {}, g2), n = m * m * m, x = [80, 220, 400][j], y0 = 400, c = 28, cols = [1, 2, 8][j];
      for (var k = 0; k < n; k++) el('rect', { x: x + (k % cols) * c, y: y0 - (Math.floor(k / cols) + 1) * c, width: c - 4, height: c - 4, rx: 3, fill: C.a, opacity: 0.88 }, g);
      T(g, x, 434, ['履歴が短い', '件数が2倍', '件数が4倍'][j], { 'font-size': 17, 'font-weight': 600, fill: C.ink });
      T(g, x, 460, ['計算 1', '計算 8 倍', '計算 64 倍'][j], { 'font-size': 17, 'font-weight': 600, fill: C.a });
      return g;
    });
    S.p2 = TZ.panel(g2, PX, 190, '件数の3乗で増えるとき', C.a, [['履歴の行列の逆行列を', 16], ['計算する必要がある', 16], null, ['長く使っている', 16], ['利用者ほど重い', 16]]);
    TZ.note(g2, '模式図（3乗で増える場合の比）');

    // ===== scene 3 =====
    var g3 = S.g[2];
    var c1 = pt(36 - 18.2, 1.0), c2 = pt(36 + 18.2, 1.0);
    S.cone = el('path', { d: 'M' + OX + ' ' + OY + ' L' + c1[0] + ' ' + c1[1] + ' A' + K + ' ' + K + ' 0 0 0 ' + c2[0] + ' ' + c2[1] + ' Z', fill: '#FCEBDF' }, g3);
    var a = pt(80, 0.8), b = pt(150, 0.7);
    S.para = el('polygon', { points: [OX, OY, a[0], a[1], a[0] + b[0] - OX, a[1] + b[1] - OY, b[0], b[1]].join(' '), fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' }, g3);
    var h = pt(36, 1.0);
    S.hist = el('g', {}, g3);
    el('line', { x1: OX, y1: OY, x2: h[0], y2: h[1], stroke: C.a, 'stroke-width': 4.5 }, S.hist);
    el('circle', { cx: h[0], cy: h[1], r: 8, fill: C.a }, S.hist);
    T(S.hist, h[0] + 14, h[1] + 4, '履歴にあるもの', { 'font-size': 16, 'font-weight': 600, fill: C.a });
    S.v3 = ANG.map(function (an, i) {
      var p = pt(an, LEN[i]), g = el('g', {}, g3), q = pt(an, LEN[i] + 0.08);
      var ln = el('line', { x1: OX, y1: OY, x2: p[0], y2: p[1], stroke: C.muted, 'stroke-width': 3 }, g), ci = el('circle', { cx: p[0], cy: p[1], r: 7, fill: C.muted }, g);
      var tx = el('text', { x: q[0], y: q[1] + 6, 'font-size': 18, 'font-weight': 650, fill: C.muted, 'text-anchor': 'middle' }, g); tx.textContent = String(i + 1);
      return { g: g, l: ln, c: ci, t: tx };
    });
    el('circle', { cx: OX, cy: OY, r: 5, fill: C.ink }, g3);
    S.p3a = TZ.panel(g3, PX, 130, '1. 似すぎた候補を除く', C.a, [['履歴とのコサイン類似度', 16], ['が 1 − α 以上なら外す', 16]]);
    S.p3b = TZ.panel(g3, PX, 280, '2. 張る面積が最大の組', C.b, [['矢印の長さは関連度、', 16], ['向きはアイテムの内容', 16], null, ['関連度が高く、', 16, C.b, 600], ['向きの違う 3 と 5 を選ぶ', 16, C.b, 600]]);
    TZ.note(g3, '模式図（向きと長さは解説者が置いた値）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 44, '有効な多様性 div⁺', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    var Y0 = 430, KK = 330;
    [0, 0.25, 0.5, 0.75, 1.0].forEach(function (v) {
      el('line', { x1: 116, x2: 706, y1: Y0 - v * KK, y2: Y0 - v * KK, stroke: v ? C.hair : C.ink, 'stroke-width': v ? 1 : 1.5 }, g4);
      T(g4, 106, Y0 - v * KK + 5, v.toFixed(2), { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    });
    S.s4 = [['C', 0.36, 0.52], ['DN', 0.19, 0.25], ['F', 0.35, 0.64], ['Gottlieb', 0.64, 0.78], ['LRSSL', 0.82, 0.86], ['PREDICT', 0.70, 1.02], ['MovieLens', 0.77, 0.60]].map(function (r, i) {
      var x = 122 + i * 84;
      T(g4, x + 37, Y0 + 26, r[0], { 'font-size': 14.5, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      return [[r[1], C.a, x], [r[2], C.b, x + 38]].map(function (q) {
        var bar = el('rect', { x: q[2], y: Y0, width: 35, height: 0, fill: q[1] }, g4), l = el('g', {}, g4);
        T(l, q[2] + 17.5, Y0 - q[0] * KK - 7, q[0].toFixed(2), { 'font-size': 14, 'font-weight': 650, fill: q[1], 'text-anchor': 'middle' });
        return { b: bar, l: l, h: q[0] * KK };
      });
    });
    T(g4, 122 + 247, Y0 + 54, '既存薬の転用（C、DN、F は Cdataset など）', { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'middle' });
    T(g4, 122 + 541, Y0 + 54, '映画', { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'middle' });
    S.p4 = TZ.panel(g4, 736, 130, '', C.b, [['■ MMR', 17, C.a, 600], ['■ B-DivRec', 17, C.b, 600], null, ['各データの利用者は4人、', 16], ['1回に3件', 16], null, ['関連度は PREDICT', 16], ['以外で MMR が高い', 16]]);
    TZ.note(g4, '論文の Table 4 から作図（Epinions はどちらも 0.0）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['1,500 件から 900 件を選ぶ時間', '0.32 秒（MMR は 4.16 秒）'], ['多様性の強さ', '反応から利用者ごとに調整']],
      venue: 'ARXIV 2026', title: ['Adaptive Quality-Diversity Trade-offs', 'for Large-Scale Batch Recommendation'],
      sub: '大規模なバッチ推薦のための、品質と多様性の適応的な釣り合わせ', authors: ['Clémence Réda, Tomas Rigaux, Hiba Bederina,', 'Koh Takeuchi, Hisashi Kashima, Jill-Jênn Vie'], url: 'arxiv.org/abs/2602.02024'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.h1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.7 + i * 0.3, 1.2 + i * 0.3)); });
    S.n1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 2.8 + i * 0.35, 3.3 + i * 0.35)); });
    S.l1.setAttribute('opacity', seg(t, 4.2, 4.9));
    S.p1.setAttribute('opacity', seg(t, 4.8, 5.6));
    S.s2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.8 + i * 1.0, 9.5 + i * 1.0)); });
    S.p2.setAttribute('opacity', seg(t, 11.6, 12.4));
    // scene 3: vectors, then the filter, then the chosen pair
    S.hist.setAttribute('opacity', seg(t, 16.8, 17.4));
    S.cone.setAttribute('opacity', seg(t, 18.0, 18.6));
    S.p3a.setAttribute('opacity', seg(t, 18.0, 18.6));
    var f = seg(t, 18.8, 19.4), p = seg(t, 20.0, 20.7);
    S.v3.forEach(function (v, i) {
      var out = i < 2, pick = i === 2 || i === 4;
      v.g.setAttribute('opacity', seg(t, 16.4 + i * 0.15, 16.9 + i * 0.15) * (out ? 1 - 0.68 * f : 1));
      var col = pick ? H.mix(C.muted, C.b, p) : C.muted;
      v.l.setAttribute('stroke', col); v.c.setAttribute('fill', col); v.t.setAttribute('fill', col);
      v.l.setAttribute('stroke-width', pick ? 3 + 2 * p : 3);
    });
    S.para.setAttribute('opacity', p);
    S.p3b.setAttribute('opacity', p);
    S.s4.forEach(function (g, i) {
      g.forEach(function (q, j) {
        var k = seg(t, 24.6 + i * 0.45 + j * 0.25, 25.4 + i * 0.45 + j * 0.25);
        q.b.setAttribute('height', q.h * k); q.b.setAttribute('y', 430 - q.h * k);
        q.l.setAttribute('opacity', seg(t, 25.2 + i * 0.45 + j * 0.25, 25.7 + i * 0.45 + j * 0.25));
      });
    });
    S.p4.setAttribute('opacity', seg(t, 25.0, 25.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
