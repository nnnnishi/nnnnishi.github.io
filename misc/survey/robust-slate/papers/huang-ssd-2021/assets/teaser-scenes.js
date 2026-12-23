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
// teaser-scenes.js — Huang, Wang, Zhang & Xu, Sliding Spectrum Decomposition (KDD 2021).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図); scene 4 plots Table 3.
// Colours: orange = window-based methods that drop out-of-window items; blue = SSD.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">直近の数件だけを窓で見る方法</span>では、窓から外れたアイテムが計算に入らない。', en: '' },
    { ja: '窓を広げれば補えるかもしれないが、<span class="A">DPP の計算は窓の幅とともに増える</span>。', en: '' },
    { ja: '<span class="B">SSD</span> はずらした窓を重ねて1つのテンソルにし、その体積で系列全体の多様性を測る。', en: '' },
    { ja: 'オンライン A/B テストでは、<span class="B">SSD</span> が DPP より滞在時間も多様性も増やした。', en: '' },
    { ja: 'フィードを時系列とみなし、窓の外の情報も残したまま、軽い計算で多様にする。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 700;
  function item(g, x, y, w, h, s, fill, stroke, col) {
    var q = el('g', {}, g);
    var r = el('rect', { x: x, y: y, width: w, height: h, rx: 7, fill: fill, stroke: stroke, 'stroke-width': 1.5 }, q);
    var n = el('text', { x: x + w / 2, y: y + h / 2 + 6, 'font-size': 18, 'font-weight': 600, fill: col, 'text-anchor': 'middle' }, q); n.textContent = s;
    return { g: q, r: r, n: n };
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 70, '利用者が見ていくアイテムの列', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.s1 = []; for (var i = 0; i < 9; i++) S.s1.push(item(g1, 76 + i * 90, 200, 74, 74, String(i + 1), '#fff', C.gray, C.ink));
    S.w1 = el('g', {}, g1);
    el('rect', { x: 66, y: 186, width: 364, height: 102, rx: 12, fill: 'none', stroke: C.a, 'stroke-width': 3.5 }, S.w1);
    T(S.w1, 248, 172, '計算に使う窓（4件）', { 'font-size': 17, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    S.o1 = el('g', {}, g1);
    el('path', { d: 'M76 306 V318 H510 V306', fill: 'none', stroke: C.muted, 'stroke-width': 2 }, S.o1);
    T(S.o1, 293, 348, '見終えたアイテムは計算に入らない', { 'font-size': 18, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    S.o1b = T(g1, 480, 430, '記憶を通じて多様さの感じ方に影響すると著者らは考えている', { 'font-size': 18, fill: C.ink, 'text-anchor': 'middle' });
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 70, 70, '窓の幅と、1件を選ぶたびの計算の量', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.s2 = [2, 4, 8].map(function (w, j) {
      var g = el('g', {}, g2), y = 110 + j * 118;
      T(g, 70, y + 26, '窓の幅 ' + w, { 'font-size': 17, 'font-weight': 600, fill: C.ink });
      for (var k = 0; k < w; k++) el('rect', { x: 180 + k * 54, y: y, width: 46, height: 38, rx: 6, fill: C.a, opacity: 0.88 }, g);
      T(g, 180, y + 64, '直近の ' + w + ' 件ぶんの計算', { 'font-size': 15, fill: C.muted });
      return g;
    });
    S.p2 = TZ.panel(g2, PX, 150, '窓つきの DPP の貪欲法', C.a, [['O(NTdw + N²d)', 26, C.a, 650], null, ['N：候補の数', 16], ['T：並べる件数', 16], ['d：埋め込みの次元', 16], ['w：窓の幅', 16, C.a, 600]]);
    TZ.note(g2, '模式図（計算量は論文の Table 1）');

    // ===== scene 3 =====
    var g3 = S.g[2];
    S.s3 = []; for (i = 0; i < 7; i++) S.s3.push(item(g3, 76 + i * 78, 48, 66, 54, String(i + 1), '#fff', C.gray, C.ink));
    S.w3 = el('g', {}, g3);
    el('rect', { x: 68, y: 40, width: 316, height: 70, rx: 11, fill: 'none', stroke: C.b, 'stroke-width': 3.5 }, S.w3);
    S.r3 = [0, 1, 2, 3].map(function (r) {
      var g = el('g', {}, g3), y = 150 + r * 72;
      T(g, 76, y + 36, '窓 ' + (r + 1), { 'font-size': 16, fill: C.muted });
      for (var k = 0; k < 4; k++) {
        el('rect', { x: 162 + k * 88, y: y - 7, width: 78, height: 54, rx: 7, fill: '#fff', stroke: C.b, 'stroke-width': 1.2, opacity: 0.5 }, g);
        item(g, 154 + k * 88, y, 78, 54, String(r + k + 1), C.bsoft, C.b, C.b);
      }
      return g;
    });
    S.p3 = TZ.panel(g3, PX, 170, '重ねた窓の体積', C.b, [['= 特異値の積', 22, C.b, 650], null, ['似たものが多いと小さく、', 16], ['違うものが多いと大きい', 16], null, ['品質の和 + γ × 体積', 18, C.ink, 600], ['を大きくする列を選ぶ', 16]]);
    TZ.note(g3, '模式図（数はアイテムの番号）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 50, 'DPP からの増加', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    var Y0 = 430, K = 400;
    [0, 0.2, 0.4, 0.6, 0.8].forEach(function (v) {
      el('line', { x1: 128, x2: 668, y1: Y0 - v * K, y2: Y0 - v * K, stroke: v ? C.hair : C.a, 'stroke-width': v ? 1 : 2.5 }, g4);
      T(g4, 116, Y0 - v * K + 5, v.toFixed(1) + '%', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    });
    S.s4 = [['滞在時間', 0.25, 0.42], ['反応の数', 0.71, 0.81], ['ILAD', 0.37, 0.32], ['MRT', 0.53, 0.68]].map(function (r, i) {
      var x = 140 + i * 134;
      T(g4, x + 58, Y0 + 30, r[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      return [[r[1], '#93B0F2', x], [r[2], C.b, x + 60]].map(function (q) {
        var b = el('rect', { x: q[2], y: Y0, width: 54, height: 0, fill: q[1] }, g4), l = el('g', {}, g4);
        T(l, q[2] + 27, Y0 - q[0] * K - 9, q[0].toFixed(2) + '%', { 'font-size': 14.5, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
        return { b: b, l: l, h: q[0] * K };
      });
    });
    S.p4 = TZ.panel(g4, PX + 10, 130, '', C.b, [['■ SSD', 17, '#7396EA', 600], ['■ SSD*（目的関数の変種）', 17, C.b, 600], ['— DPP（基準）', 17, C.a, 600], null, ['利用者の 10% ずつで7日間', 16], ['600 件から 80 件を並べる', 16], null, ['ILAD と MRT は', 16, C.muted], ['多様性の指標', 16, C.muted]]);
    TZ.note(g4, '論文の Table 3 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['窓があるときの計算量', 'O(NTd)'], ['滞在時間（A/B テスト）', '+0.25%、SSD* は +0.42%']],
      venue: 'KDD 2021', title: ['Sliding Spectrum Decomposition', 'for Diversified Recommendation'],
      sub: '多様な推薦のためのスライド窓によるスペクトル分解', authors: ['Yanhua Huang, Weikun Wang, Lei Zhang, Ruiwen Xu'], url: 'arxiv.org/abs/2107.05204'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1: the window moves from items 1-4 to items 6-9
    var m = seg(t, 1.6, 4.6) * 5;
    S.w1.setAttribute('transform', 'translate(' + (m * 90) + ',0)');
    S.s1.forEach(function (q, i) {
      var inw = H.clamp(i + 1 - m) * H.clamp(m + 4 - i), out = H.clamp(m - i);
      q.r.setAttribute('fill', H.mix('#FFFFFF', '#FCEBDF', H.clamp(inw)));
      q.r.setAttribute('stroke', H.mix(C.gray, C.a, H.clamp(inw)));
      q.g.setAttribute('opacity', 1 - 0.62 * out);
    });
    S.o1.setAttribute('opacity', seg(t, 4.6, 5.3));
    S.o1b.setAttribute('opacity', seg(t, 5.2, 5.9));
    S.s2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.7 + i * 1.0, 9.4 + i * 1.0)); });
    S.p2.setAttribute('opacity', seg(t, 11.6, 12.4));
    // scene 3: window slides one item at a time; each stop leaves a row
    var p = seg(t, 17.9, 18.4) + seg(t, 18.9, 19.4) + seg(t, 19.9, 20.4);
    S.w3.setAttribute('transform', 'translate(' + (p * 78) + ',0)');
    S.r3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 17.2 + i, 17.8 + i)); });
    S.p3.setAttribute('opacity', seg(t, 20.8, 21.6));
    S.s4.forEach(function (g, i) {
      g.forEach(function (q, j) {
        var k = seg(t, 24.7 + i * 0.7 + j * 0.3, 25.5 + i * 0.7 + j * 0.3);
        q.b.setAttribute('height', q.h * k); q.b.setAttribute('y', 430 - q.h * k);
        q.l.setAttribute('opacity', seg(t, 25.3 + i * 0.7 + j * 0.3, 25.8 + i * 0.7 + j * 0.3));
      });
    });
    S.p4.setAttribute('opacity', seg(t, 25.0, 25.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
