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
// teaser-scenes.js — Teevan, Dumais, Liebling, To Personalize or Not to Personalize: Modeling Queries with
// Variation in User Intent (SIGIR 2008). Unofficial explainer.
// Scenes 1-3 are schematics; the curve in scene 2 is a toy calculation by the explainer (each user wants one of
// four pages with equal probability, discount 1/log2(rank+1)); scene 4 plots Table 4 (Click entropy, all queries).
// Colours: orange = uniform personalization / click entropy / baseline; blue = potential for personalization.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;
  var CAPTIONS = [
    { ja: '検索の個人化は<span class="A">どの検索語にも同じように</span>使われてきた。', en: '' },
    { ja: '<span class="B">個人化の余地</span>は全員に同じ並びを見せたときに足りない分で測る。', en: '' },
    { ja: '<span class="A">クリックの散らばり</span>が同じでも、人による違いは同じとは限らない。', en: '' },
    { ja: '検索語だけでも散らばりを見分けられ、<span class="B">クリックの履歴</span>があれば約8割当たる。', en: '' },
    { ja: '求めるものの違いが大きい検索語を見分けられれば、個人化を使う検索語を選べる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  var Y = [1.0, 0.8616, 0.8222, 0.8008, 0.7832, 0.7698, 0.7606, 0.753];
  function X(n) { return 120 + (n - 1) * 70; }
  function V(v) { return 420 - (v - 0.65) / 0.35 * 310; }
  function line(g, x1, y1, x2, y2, c, w, d) { return el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: c, 'stroke-width': w || 2, 'stroke-dasharray': d || 'none' }, g); }
  function who(g, x, y, i) { el('circle', { cx: x, cy: y, r: 17, fill: '#fff', stroke: C.ink, 'stroke-width': 2 }, g); T(g, x, y + 6, String(i), { 'font-size': 16, 'text-anchor': 'middle', fill: C.ink }); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    // ===== scene 1 =====
    var g1 = S.g[0];
    S.s1 = [['検索語「microsoft earth」', [0, 0, 0, 0], 70], ['検索語「street maps」', [0, 1, 2, 3], 300]].map(function (d) {
      var q = el('g', {}, g1), y0 = d[2];
      T(q, 70, y0, d[0], { 'font-size': 18, 'font-weight': 650, fill: C.ink });
      [0, 1, 2, 3].forEach(function (i) {
        var yb = y0 + 42 + i * 40;
        line(q, 108, yb, 440, y0 + 42 + d[1][i] * 40, C.gray, 2.5);
      });
      [0, 1, 2, 3].forEach(function (i) {
        var yb = y0 + 42 + i * 40, hit = d[1].indexOf(i) >= 0;
        who(q, 90, yb, i + 1);
        el('rect', { x: 440, y: yb - 15, width: 150, height: 30, rx: 6, fill: hit ? C.ink : '#fff', stroke: hit ? C.ink : C.gray, 'stroke-width': 2 }, q);
        T(q, 515, yb + 6, 'ページ ' + (i + 1), { 'font-size': 15, 'text-anchor': 'middle', fill: hit ? '#fff' : C.muted });
      });
      return q;
    });
    S.k1 = [146, 376].map(function (y) {
      var q = el('g', {}, g1);
      el('rect', { x: 196, y: y - 2, width: 146, height: 38, rx: 19, fill: C.a }, q);
      T(q, 269, y + 23, '同じ個人化', { 'font-size': 17, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' });
      return q;
    });
    S.p1 = [TZ.panel(g1, PX, 110, '全員が同じものを求める', C.ink, [['個人の情報より', 16], ['集団の情報が役に立つ', 16]]),
      TZ.panel(g1, PX, 340, '人によって違う', C.ink, [['個人の情報を', 16], ['重く見る意味がある', 16]])];
    TZ.note(g1, '模式図（人数とページは解説者が決めた例）');
    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 70, 62, '1つの並びで得られる nDCG の平均', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    [0.7, 0.8, 0.9, 1].forEach(function (v) { line(g2, 120, V(v), 610, V(v), C.gray, 1); T(g2, 106, V(v) + 5, v.toFixed(1), { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' }); });
    line(g2, 120, 420, 610, 420, C.ink, 1.5);
    S.x2 = Y.map(function (v, i) { return T(g2, X(i + 1), 446, String(i + 1), { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }); });
    T(g2, 365, 476, 'グループの人数', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.a2 = []; S.b2 = [];
    Y.forEach(function (v, i) {
      var a = el('g', {}, g2), b = el('g', {}, g2);
      if (i) { line(a, X(i), V(1), X(i + 1), V(1), C.ink, 3.5); line(b, X(i), V(Y[i - 1]), X(i + 1), V(v), C.b, 3.5); }
      el('circle', { cx: X(i + 1), cy: V(1), r: 6, fill: C.ink }, a);
      el('circle', { cx: X(i + 1), cy: V(v), r: 7, fill: C.b }, b);
      S.a2.push(a); S.b2.push(b);
    });
    S.d2 = el('g', {}, g2);
    line(S.d2, X(8), V(1) + 12, X(8), V(Y[7]) - 12, C.b, 3, '7 5');
    T(S.d2, X(8) - 14, (V(1) + V(Y[7])) / 2 + 6, '個人化の余地', { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'end' });
    S.p2 = [TZ.panel(g2, PX, 100, '全員が同じものを求める', C.ink, [['何人いても1つの並びで', 16], ['足りる', 16]]),
      TZ.panel(g2, PX, 250, '求めるものが違う', C.b, [['人数が増えるほど', 16], ['1つの並びでは足りない', 16], null, ['論文の例「street maps」は', 15, C.muted], ['2人で 0.904 に下がる', 15, C.muted]])];
    TZ.note(g2, '模式図（求めるページが4つに分かれる場合の計算例）');
    // ===== scene 3 =====
    var g3 = S.g[2];
    S.s3 = [['2人ずつ別のページをクリック', [[1, 0], [1, 0], [0, 1], [0, 1]], C.b, '人による違いが大きい'], ['4人とも両方をクリック', [[1, 1], [1, 1], [1, 1], [1, 1]], C.ink, '人による違いはない']].map(function (d, k) {
      var q = el('g', {}, g3), x = 90 + k * 430;
      T(q, x, 62, d[0], { 'font-size': 19, 'font-weight': 650, fill: d[2] });
      T(q, x + 170, 104, 'ページ 1', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }); T(q, x + 280, 104, 'ページ 2', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
      d[1].forEach(function (r, i) {
        var y = 142 + i * 52; who(q, x + 20, y, i + 1);
        r.forEach(function (v, j) { el('circle', { cx: x + 170 + j * 110, cy: y, r: 16, fill: v ? d[2] : '#fff', stroke: v ? d[2] : C.gray, 'stroke-width': 2 }, q); });
      });
      return q;
    });
    line(g3, 480, 44, 480, 470, C.gray, 1.5);
    S.e3 = [0, 1].map(function (k) {
      var q = el('g', {}, g3), x = 90 + k * 430;
      el('rect', { x: x, y: 344, width: 320, height: 46, rx: 8, fill: C.asoft || '#FCEBDF' }, q);
      T(q, x + 16, 373, 'クリックエントロピー', { 'font-size': 17, fill: C.a }); T(q, x + 304, 373, '1 ビット', { 'font-size': 18, 'font-weight': 650, fill: C.a, 'text-anchor': 'end' });
      return q;
    });
    S.f3 = [['個人化の余地がある', C.b], ['個人化の余地はない', C.ink]].map(function (d, k) {
      return T(g3, 90 + k * 430, 436, d[0], { 'font-size': 20, 'font-weight': 650, fill: d[1] });
    });
    TZ.note(g3, '論文の例を4人で描いた模式図');
    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 56, 'クリックエントロピーの4段階を当てる正解率', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.b4 = [['基準（最も多い答え）', 0.254, C.a], ['検索語', 0.399, C.ink], ['検索語＋結果', 0.399, C.ink], ['検索語＋使われた履歴', 0.426, C.ink], ['すべて', 0.813, C.b]].map(function (d, i) {
      var q = el('g', {}, g4), y = 92 + i * 76;
      T(q, 70, y + 31, d[0], { 'font-size': 17, 'font-weight': i === 0 || i === 4 ? 650 : 400, fill: d[2] });
      var r = el('rect', { x: 270, y: y, width: 0, height: 46, rx: 5, fill: d[2], 'fill-opacity': d[2] === C.ink ? 0.55 : 1 }, q);
      var n = T(q, 0, y + 31, d[1].toFixed(3), { 'font-size': 19, 'font-weight': 650, fill: d[2] });
      return { g: q, r: r, n: n, v: d[1] };
    });
    S.p4 = TZ.panel(g4, PX, 170, '「すべて」に入る特徴', C.b, [['検索語、検索結果、', 16], ['使われた履歴に加え、', 16], ['クリックの履歴も使う', 16], null, ['予測する対象の', 15, C.muted], ['クリックエントロピーは除く', 15, C.muted]]);
    TZ.note(g4, '論文の Table 4 から作図（すべての検索語）');
    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['初めての検索語', '検索語の特徴で予測'], ['よく使われる検索語', 'クリックの履歴で判断']],
      venue: 'SIGIR 2008', title: ['To Personalize or Not to Personalize:', 'Modeling Queries with Variation in User Intent'], tsize: 30,
      sub: '利用者の意図がばらつく検索語のモデル化', authors: ['Jaime Teevan, Susan T. Dumais, Daniel J. Liebling'], url: 'doi.org/10.1145/1390334.1390364'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.6 + i * 1.4, 1.3 + i * 1.4)); });
    S.p1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 1.2 + i * 1.4, 1.9 + i * 1.4)); });
    S.k1.forEach(function (g) { g.setAttribute('opacity', seg(t, 4.2, 4.9)); });
    S.a2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.8 + i * 0.15, 9.1 + i * 0.15)); });
    S.b2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 10.6 + i * 0.2, 10.9 + i * 0.2)); });
    S.p2[0].setAttribute('opacity', seg(t, 9.4, 10.0)); S.p2[1].setAttribute('opacity', seg(t, 11.4, 12.0));
    S.d2.setAttribute('opacity', seg(t, 12.6, 13.2));
    S.s3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.6 + i * 1.0, 17.2 + i * 1.0)); });
    S.e3.forEach(function (g) { g.setAttribute('opacity', seg(t, 18.8, 19.4)); });
    S.f3.forEach(function (g) { g.setAttribute('opacity', seg(t, 20.4, 21.0)); });
    S.b4.forEach(function (b, i) {
      var u = seg(t, 24.8 + i * 0.8, 25.7 + i * 0.8), w = b.v * 400 * u;
      b.g.setAttribute('opacity', seg(t, 24.6 + i * 0.8, 25.0 + i * 0.8)); b.r.setAttribute('width', w); b.n.setAttribute('transform', 'translate(' + (270 + w + 12) + ' 0)');
    });
    S.p4.setAttribute('opacity', seg(t, 29.0, 29.7));
  }
  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
