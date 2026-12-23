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
// teaser-scenes.js — Steck, Calibrated Recommendations (RecSys 2018).
// Unofficial explainer. Scenes 1-2 draw the running example of Section 2; scene 3 is a toy run of the greedy
// step computed from Eqs. 4-5 (alpha = 0.01, no rank weights, calibration term only); scene 4 plots Table 2.
// Colours: orange = ranking by score alone; blue = calibrated re-ranking.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '恋愛映画を7割、アクション映画を3割見た人でも、<span class="A">精度だけを目標にする</span>と 10 本すべてが恋愛になりうる。', en: '' },
    { ja: '10 番目の恋愛映画のほうが、1番目のアクション映画より<span class="A">見られる確率が高い</span>からである。', en: '' },
    { ja: '<span class="B">較正の指標が小さくなる映画</span>を1本ずつ足すと、リストの割合が過去の割合に近づく。', en: '' },
    { ja: 'MovieLens 20M では、λ = 0.8 まで上げても recall@50 はほぼ変わらず、<span class="B">較正は大きく改善した</span>。', en: '' },
    { ja: '過去の関心の割合がリストにも表れるように、推薦器の出力を後処理で並べ替える。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  // scene 3: greedy picks with the calibration term only (p = 0.7 / 0.3)
  var P = [0.7, 0.3], AL = 0.01, SEQ = [], VAL = [], SHARE = [];
  function ckl(n) {
    var N = n[0] + n[1], s = 0;
    for (var g = 0; g < 2; g++) s += P[g] * Math.log(P[g] / ((1 - AL) * n[g] / N + AL * P[g]));
    return Math.max(0, s);
  }
  (function () {
    var n = [0, 0];
    for (var k = 0; k < 10; k++) {
      var a = ckl([n[0] + 1, n[1]]), b = ckl([n[0], n[1] + 1]), j = a <= b ? 0 : 1;
      n[j]++; SEQ.push(j); VAL.push(Math.min(a, b)); SHARE.push(n[0] / (n[0] + n[1]));
    }
  })();
  // scene 4: Table 2 (@50)
  var LAM = ['0', '0.2', '0.5', '0.8', '0.9', '0.95', '0.99', '0.999'];
  var REC = [0.464, 0.464, 0.464, 0.463, 0.460, 0.453, 0.417, 0.339];
  var CAL = [0.185, 0.171, 0.141, 0.092, 0.061, 0.037, 0.009, 0.005];

  function card(g, x, y, w, h, romance, color, num) {
    var q = el('g', {}, g);
    el('rect', { x: x, y: y, width: w, height: h, rx: 9, fill: romance ? color : '#fff', stroke: color, 'stroke-width': 2 }, q);
    if (num) T(q, x + w / 2, y + h * 0.36, String(num), { 'font-size': 15, fill: romance ? '#fff' : color, 'text-anchor': 'middle' });
    T(q, x + w / 2, y + (num ? h * 0.72 : h / 2 + 6), romance ? '恋愛' : 'アクション', { 'font-size': romance ? 17 : 15, 'font-weight': 600, fill: romance ? '#fff' : color, 'text-anchor': 'middle' });
    return q;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 70, '過去に見た 100 本', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('rect', { x: 70, y: 86, width: 385, height: 44, fill: C.muted }, g1);
    el('rect', { x: 455, y: 87, width: 164, height: 42, fill: '#fff', stroke: C.muted, 'stroke-width': 2 }, g1);
    T(g1, 262, 114, '恋愛 70 本', { 'font-size': 17, 'font-weight': 600, fill: '#fff', 'text-anchor': 'middle' });
    T(g1, 537, 114, 'アクション 30 本', { 'font-size': 16, 'font-weight': 600, fill: C.muted, 'text-anchor': 'middle' });
    T(g1, 70, 194, 'スコアの高い順に薦めた 10 本', { 'font-size': 16, 'font-weight': 600, fill: C.a });
    S.s1 = [];
    for (var i = 0; i < 10; i++) S.s1.push(card(g1, 70 + (i % 5) * 112, 214 + Math.floor(i / 5) * 126, 101, 108, true, C.a, i + 1));
    S.p1 = TZ.panel(g1, PX, 230, 'スコアだけの順', C.a, [['好みの分布しか', 16], ['分からなければ、', 16], ['多いほうだけを薦めるのが', 16], ['最もよく当たる', 16], null, ['3割の関心が消える', 16, C.ink, 600]]);
    TZ.note(g1, '論文の2節の例による模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 70, 64, '見られる確率 = 映画の人気（ジャンルの中） × 好みの割合', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    // bars proportional to p(i|g) p(g|u): action no.1 = 1 x 0.3, romance no.10 = (1/2.1) x 0.7
    var U = 1500;
    S.b2 = [['アクションの1番目', '1 × 0.3', 0.3, C.gray, C.ink, 140], ['恋愛の 10 番目', '1/2.1 × 0.7', 0.7 / 2.1, C.a, C.a, 270]].map(function (r) {
      var g = el('g', {}, g2);
      T(g, 70, r[5], r[0], { 'font-size': 17, 'font-weight': 600, fill: r[4] });
      var b = el('rect', { x: 70, y: r[5] + 16, width: r[2] * U, height: 46, rx: 5, fill: r[3] }, g);
      T(g, 86, r[5] + 46, r[1], { 'font-size': 17, 'font-weight': 600, fill: r[3] === C.a ? '#fff' : C.ink });
      return { g: g, b: b, w: r[2] * U };
    });
    S.r2 = el('g', {}, g2);
    T(S.r2, 70, 420, '2.33 ÷ 2.1 &gt; 1', { 'font-size': 40, 'font-weight': 650, fill: C.a });
    T(S.r2, 70, 456, '好みの比 0.7/0.3 が、10 番目と1番目の人気の差を上回る', { 'font-size': 16, fill: C.ink });
    S.p2 = TZ.panel(g2, PX, 156, '10 番目でも上に来る', C.a, [['2.1 は MovieLens 20M の', 16], ['データから求めた値', 16], null, ['1番目の映画の人気は', 16], ['どちらのジャンルでも', 16], ['同じだと仮定', 16]]);
    TZ.note(g2, '論文の式 (1) から作図');

    // ===== scene 3 =====
    var g3 = S.g[2];
    T(g3, 70, 58, 'リストに足した映画（1本目から順に）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.s3 = SEQ.map(function (j, i) { return card(g3, 70 + (i % 5) * 112, 76 + Math.floor(i / 5) * 96, 101, 82, j === 0, C.b, i + 1); });
    T(g3, 70, 316, 'リストの中の恋愛の割合', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('rect', { x: 70, y: 332, width: 550, height: 38, rx: 5, fill: C.panel }, g3);
    S.b3 = el('rect', { x: 70, y: 332, width: 0, height: 38, rx: 5, fill: C.b }, g3);
    el('line', { x1: 455, x2: 455, y1: 322, y2: 382, stroke: C.ink, 'stroke-width': 2.5 }, g3);
    T(g3, 455, 404, '過去の割合 70%', { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    T(g3, 70, 460, '較正の指標', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.n3 = el('text', { x: 172, y: 464, 'font-size': 30, 'font-weight': 650, fill: C.b }, g3);
    S.p3 = TZ.panel(g3, PX, 150, '1本ずつ選ぶ', C.b, [['割合の差が最も', 16], ['小さくなるほうを足す', 16], null, ['10 本で 7 対 3 になり、', 16, C.ink, 600], ['指標は 0 になる', 16, C.ink, 600], null, ['実際には推薦スコアも', 15, C.muted], ['合わせて選ぶ', 15, C.muted]]);
    TZ.note(g3, '模式図（較正の項だけを使い、論文の式から計算）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    function panel4(y0, label, vals, max, color, dec) {
      T(g4, 70, y0 - 150, label, { 'font-size': 16, 'font-weight': 600, fill: color });
      el('line', { x1: 70, x2: 650, y1: y0, y2: y0, stroke: C.ink, 'stroke-width': 1.5 }, g4);
      return vals.map(function (v, i) {
        var g = el('g', {}, g4), h = v / max * 108, x = 78 + i * 72;
        el('rect', { x: x, y: y0 - h, width: 52, height: Math.max(1.5, h), fill: color, opacity: i === 3 ? 1 : 0.55 }, g);
        T(g, x + 26, y0 - h - 8, v.toFixed(dec), { 'font-size': 15, 'font-weight': i === 3 || i === 0 ? 650 : 400, fill: C.ink, 'text-anchor': 'middle' });
        return g;
      });
    }
    S.r4 = panel4(212, 'recall@50（大きいほど良い）', REC, 0.464, C.muted, 3);
    S.c4 = panel4(434, '較正の指標 C<tspan dy="4" font-size="14">KL</tspan><tspan dy="-4">@50</tspan>（小さいほど良い）', CAL, 0.185, C.b, 3);
    LAM.forEach(function (l, i) { T(g4, 104 + i * 72, 460, l, { 'font-size': 15, 'font-weight': i === 3 ? 650 : 400, fill: i === 3 ? C.b : C.muted, 'text-anchor': 'middle' }); });
    T(g4, 70, 488, '較正の強さ λ', { 'font-size': 15, fill: C.muted });
    S.p4 = TZ.panel(g4, PX + 10, 150, 'λ = 0.8 のとき', C.b, [['recall@50', 16], ['0.464 → 0.463', 18, C.ink, 650], null, ['較正の指標', 16], ['0.185 → 0.092', 18, C.b, 650], null, ['さらに上げると', 15, C.muted], ['recall も下がる', 15, C.muted]]);
    TZ.note(g4, '論文の Table 2 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['較正の指標（50 件）', '0.185 → 0.092'], ['そのときの recall@50', '0.464 → 0.463']],
      venue: 'RECSYS 2018', title: ['Calibrated Recommendations'], tsize: 36,
      sub: '較正された推薦', authors: ['Harald Steck'], url: 'doi.org/10.1145/3240323.3240372'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 1.2 + i * 0.28, 1.6 + i * 0.28)); });
    S.p1.setAttribute('opacity', seg(t, 4.2, 5.0));
    S.b2.forEach(function (r, i) {
      r.g.setAttribute('opacity', seg(t, 8.8 + i * 1.2, 9.3 + i * 1.2));
      r.b.setAttribute('width', r.w * seg(t, 9.0 + i * 1.2, 10.0 + i * 1.2));
    });
    S.r2.setAttribute('opacity', seg(t, 11.4, 12.2));
    S.p2.setAttribute('opacity', seg(t, 10.4, 11.2));
    var last = -1, w = 0;
    S.s3.forEach(function (g, i) {
      var k = seg(t, 16.9 + i * 0.5, 17.3 + i * 0.5);
      g.setAttribute('opacity', k);
      if (k > 0.5) last = i;
      w += ((SHARE[i]) - (i ? SHARE[i - 1] : 0)) * k;
    });
    S.b3.setAttribute('width', Math.max(0, w * 550));
    S.n3.textContent = last < 0 ? '' : (VAL[last] < 0.00005 ? '0' : VAL[last].toFixed(4));
    S.p3.setAttribute('opacity', seg(t, 17.0, 17.8));
    S.r4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.7 + i * 0.35, 25.1 + i * 0.35)); });
    S.c4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 25.0 + i * 0.35, 25.4 + i * 0.35)); });
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
