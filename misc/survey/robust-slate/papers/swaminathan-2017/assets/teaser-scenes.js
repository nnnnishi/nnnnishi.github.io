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
// teaser-scenes.js — Swaminathan et al., Off-policy evaluation for slate recommendation (NeurIPS 2017).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図); the weights in scene 3 follow Example 4 of
// the paper with 3 slots, 5 candidates, uniform logging. Scene 4 plots Table 1.
// Colours: orange = IPS, matching whole slates; blue = PI, matching slot by slot.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">IPS</span> は、新しい方策のリストとログのリストが丸ごと一致した記録だけを使う。', en: '' },
    { ja: '並べ方の数は件数に対して指数的に増えるので、<span class="A">リスト全体の一致</span>はほとんど起きない。', en: '' },
    { ja: '<span class="B">PI</span> は報酬がアイテムごとの値の和だと仮定し、位置ごとの一致の数から重みを決める。', en: '' },
    { ja: 'ページ単位の報酬だけで学んだ <span class="B">PI-OPT</span> は、関連度の正解を使う教師あり学習に近い性能だった。', en: '' },
    { ja: '報酬が和で書けるなら、件数 × 候補数の規模のログで、偏りなくリストの方策を評価できる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  var TARGET = ['a', 'b', 'c'];
  var LOGS = [['a', 'd', 'c'], ['e', 'b', 'd'], ['b', 'a', 'e'], ['d', 'b', 'c']];
  function hits(l) { return l.map(function (v, j) { return v === TARGET[j]; }); }

  function slate(g, x, y, items, style) {   // style(j) -> [fill, stroke, text]
    return items.map(function (v, j) {
      var s = style(j), r = el('rect', { x: x + j * 78, y: y, width: 68, height: 50, rx: 9, fill: s[0], stroke: s[1], 'stroke-width': 1.8 }, g);
      var t = T(g, x + j * 78 + 34, y + 33, v, { 'font-size': 21, 'font-weight': 650, fill: s[2], 'text-anchor': 'middle' });
      return { r: r, t: t };
    });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    var plain = function () { return [C.panel, C.muted, C.ink]; }, pale = function () { return ['#fff', C.gray, C.muted]; };

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 82, '新しい方策', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    slate(g1, 210, 50, TARGET, plain);
    el('line', { x1: 70, x2: 620, y1: 128, y2: 128, stroke: C.hair, 'stroke-width': 1.5 }, g1);
    S.s1 = LOGS.map(function (l, i) {
      var y = 152 + i * 80, g = el('g', {}, g1);
      T(g, 70, y + 32, 'ログ ' + (i + 1), { 'font-size': 17, fill: C.ink });
      slate(g, 210, y, l, pale);
      var x = T(g, 480, y + 32, '一致しない', { 'font-size': 17, 'font-weight': 600, fill: C.a });
      return { g: g, x: x };
    });
    S.p1 = TZ.panel(g1, PX, 210, 'IPS の重み', C.a, [['4件とも 0', 20, C.a, 650], null, ['一部が同じでも、丸ごと', 16], ['一致しなければ使わない', 16]]);
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 70, 66, '100 件の候補から 10 件を並べる場合', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.a2 = el('g', {}, g2); S.b2 = el('g', {}, g2);
    el('rect', { x: 70, y: 100, width: 550, height: 160, rx: 14, fill: '#FCEBDF' }, S.a2);
    T(S.a2, 100, 140, 'リストの種類', { 'font-size': 17, 'font-weight': 600, fill: C.a });
    T(S.a2, 100, 212, '約 6.3 × 10<tspan dy="-18" font-size="30">19</tspan><tspan dy="18"> 通り</tspan>', { 'font-size': 46, 'font-weight': 650, fill: C.a });
    el('rect', { x: 70, y: 290, width: 550, height: 160, rx: 14, fill: C.bsoft }, S.b2);
    T(S.b2, 100, 330, '位置とアイテムの組', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    T(S.b2, 100, 402, '10 × 100 = 1,000 組', { 'font-size': 46, 'font-weight': 650, fill: C.b });
    S.p2a = TZ.panel(g2, PX, 160, 'IPS に必要なログ', C.a, [['リストの種類の', 16], ['数の規模', 16]]);
    S.p2b = TZ.panel(g2, PX, 350, 'PI に必要なログ', C.b, [['組の数の規模', 16]]);
    TZ.note(g2, '解説者の計算');

    // ===== scene 3 =====
    var g3 = S.g[2];
    T(g3, 70, 82, '新しい方策', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    slate(g3, 190, 50, TARGET, plain);
    T(g3, 494, 82, '一致', { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    T(g3, 594, 82, 'PI の重み', { 'font-size': 16, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    el('line', { x1: 70, x2: 640, y1: 128, y2: 128, stroke: C.hair, 'stroke-width': 1.5 }, g3);
    S.s3 = LOGS.map(function (l, i) {
      var y = 152 + i * 80, h = hits(l), n = h.filter(Boolean).length, g = el('g', {}, g3);
      T(g, 70, y + 32, 'ログ ' + (i + 1), { 'font-size': 17, fill: C.ink });
      slate(g, 190, y, l, function (j) { return h[j] ? [C.bsoft, C.b, C.b] : ['#fff', C.gray, C.muted]; });
      T(g, 494, y + 33, String(n), { 'font-size': 20, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      T(g, 594, y + 33, String(5 * n - 2).replace('-', '−'), { 'font-size': 22, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
      return g;
    });
    S.p3 = TZ.panel(g3, PX, 190, '重み', C.b, [['5 × 一致の数 − 3 + 1', 18, C.b, 650], null, ['ログは5件の候補から', 16], ['位置ごとに均等に選んだ', 16], null, ['一部の一致も使える', 16, C.ink, 600]]);
    TZ.note(g3, '模式図（論文の例 4 の式で計算）');

    // ===== scene 4 =====
    var g4 = S.g[3], X0 = 270, W = 330 / 0.5;
    T(g4, 70, 56, 'NDCG@3（関連度の並びの良さ。高いほど良い）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('line', { x1: X0, x2: X0, y1: 80, y2: 440, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.s4 = [['一様ランダム', '', 0.152, C.gray, C.ink], ['LambdaMART', 'リスト単位の方法', 0.457, C.gray, C.ink], ['教師あり SUP', '関連度の正解', 0.438, C.gray, C.ink], ['PI-OPT', 'ページ単位の報酬', 0.421, C.b, C.b]].map(function (r, i) {
      var y = 96 + i * 88;
      T(g4, X0 - 16, y + (r[1] ? 24 : 34), r[0], { 'font-size': 17, 'font-weight': 600, fill: r[4], 'text-anchor': 'end' });
      if (r[1]) T(g4, X0 - 16, y + 47, r[1], { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
      return { r: el('rect', { x: X0, y: y, width: 0, height: 56, fill: r[3] }, g4), w: r[2] * W,
        n: T(g4, X0 + r[2] * W + 12, y + 35, r[2].toFixed(3), { 'font-size': 18, 'font-weight': 650, fill: r[4] }) };
    });
    S.p4 = TZ.panel(g4, PX, 170, '学習に使ったもの', C.ink, [['SUP', 16, C.ink, 600], ['関連度の判定 80 万件', 16], null, ['PI-OPT', 16, C.b, 600], ['一様な方策で集めた', 16], ['1,000 万件のログ', 16]]);
    TZ.note(g4, '論文の Table 1 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['PI に必要なログの規模', '件数 × 候補数'], ['不偏になる条件', '報酬が和で書ける']],
      venue: 'NEURIPS 2017', title: ['Off-policy evaluation', 'for slate recommendation'], tsize: 34,
      sub: 'スレート推薦のオフ方策評価', authors: ['Adith Swaminathan, Akshay Krishnamurthy, Alekh Agarwal,', 'Miroslav Dudík, John Langford, Damien Jose, Imed Zitouni'], url: 'arxiv.org/abs/1605.04812'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (r, i) {
      r.g.setAttribute('opacity', seg(t, 0.9 + i * 0.7, 1.4 + i * 0.7));
      r.x.setAttribute('opacity', seg(t, 1.5 + i * 0.7, 2.0 + i * 0.7));
    });
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    S.a2.setAttribute('opacity', seg(t, 8.6, 9.4)); S.p2a.setAttribute('opacity', seg(t, 9.6, 10.3));
    S.b2.setAttribute('opacity', seg(t, 11.4, 12.2)); S.p2b.setAttribute('opacity', seg(t, 12.4, 13.1));
    S.s3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.8 + i * 0.8, 17.5 + i * 0.8)); });
    S.p3.setAttribute('opacity', seg(t, 18.4, 19.2));
    S.s4.forEach(function (r, i) {
      var k = seg(t, 24.8 + i * 0.7, 25.9 + i * 0.7);
      r.r.setAttribute('width', r.w * k); r.n.setAttribute('opacity', k);
    });
    S.p4.setAttribute('opacity', seg(t, 26.6, 27.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
