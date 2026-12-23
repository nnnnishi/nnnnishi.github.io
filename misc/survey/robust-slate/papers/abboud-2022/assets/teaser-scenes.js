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
// teaser-scenes.js — Abboud, Cohen-Addad, Lee & Manurangsi, Search-Diversification Problems (ICALP 2022).
// Unofficial explainer. Scenes 1 and 3 are schematics (labelled 模式図). Scenes 2 and 4 draw the ratios stated in the theorems.
// Colours: orange = the 0.5 guarantee known for polynomial time; blue = the ratios reached in this paper.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '似たものを避けて選ぶには、選んだものどうしの<span class="B">距離の和</span>を大きくする。', en: '' },
    { ja: '多項式時間の方法で知られていた保証は、<span class="A">最適値の 0.5 倍</span>だった。', en: '' },
    { ja: '論文は<span class="B">必ず選ばれる遠くの点</span>を先に決め、近くの点の選び方だけを調べる。', en: '' },
    { ja: '準多項式時間まで許すと、<span class="B">保証は 0.5 倍を超え</span>、理論上の限界に近づく。', en: '' },
    { ja: '距離の和だけならほぼ最適に、品質も足すとほぼ 1 − 1/e 倍の保証で選べる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  // scene 1 toy points; NEAR / FAR = indices of two choices of 4
  var P = [[180, 180], [225, 150], [240, 205], [195, 235], [520, 120], [560, 330], [330, 420], [430, 260], [120, 400], [360, 120]];
  var NEAR = [0, 1, 2, 3], FAR = [0, 4, 5, 8];
  function pairs(a) { var r = []; a.forEach(function (i, x) { a.slice(x + 1).forEach(function (j) { r.push([i, j]); }); }); return r; }
  function sum(a) { return pairs(a).reduce(function (s, q) { return s + Math.hypot(P[q[0]][0] - P[q[1]][0], P[q[0]][1] - P[q[1]][1]) / 100; }, 0); }

  // scene 3 toy points around u
  var U = [300, 280], V = [392, 222];
  var INSEL = [[256, 338], [348, 340]], INOFF = [[246, 244], [296, 208], [366, 286]];
  var MID = [[160, 200], [200, 410], [440, 350], [336, 122]], OUT = [[560, 130], [84, 452]];

  function ruler(g, y, label) {
    var X = function (v) { return 100 + v * 520; };
    if (label) T(g, 100, y - 74, label, { 'font-size': 18, 'font-weight': 600, fill: C.ink });
    el('rect', { x: X(0), y: y - 22, width: 520, height: 44, rx: 6, fill: C.panel }, g);
    [[0, '0'], [0.5, '0.5'], [1 - 1 / Math.E, '1 − 1/e'], [1, '1']].forEach(function (k) {
      el('line', { x1: X(k[0]), x2: X(k[0]), y1: y + 22, y2: y + 32, stroke: C.muted, 'stroke-width': 1.5 }, g);
      T(g, X(k[0]), y + 52, k[1], { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' });
    });
    return X;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 56, '点は候補、点の間の長さは違いの大きさ', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    function net(a, col) {
      var g = el('g', {}, g1);
      pairs(a).forEach(function (q) { el('line', { x1: P[q[0]][0], y1: P[q[0]][1], x2: P[q[1]][0], y2: P[q[1]][1], stroke: col, 'stroke-width': 2.2, opacity: 0.6 }, g); });
      return g;
    }
    S.n1 = net(NEAR, C.a); S.f1 = net(FAR, C.b);
    S.d1 = P.map(function (p) { return el('circle', { cx: p[0], cy: p[1], r: 11, fill: '#fff', stroke: C.muted, 'stroke-width': 2.5 }, g1); });
    S.p1a = TZ.panel(g1, PX, 150, '似た 4 件', C.a, [['距離の和 ' + sum(NEAR).toFixed(1), 20, C.a, 650]]);
    S.p1b = TZ.panel(g1, PX, 280, '離れた 4 件', C.b, [['距離の和 ' + sum(FAR).toFixed(1), 20, C.b, 650], null, ['max-sum dispersion は', 16], ['この和を最大にする', 16]]);
    TZ.note(g1, '模式図（位置は解説者が置いた例）');

    // ===== scene 2 =====
    var g2 = S.g[1];
    var X = ruler(g2, 270, '最適値の何倍を保証できるか');
    S.b2 = el('rect', { x: X(0), y: 248, width: 0, height: 44, rx: 6, fill: C.a }, g2);
    S.t2 = T(g2, X(0) + 18, 277, '多項式時間で 0.5 倍', { 'font-size': 18, 'font-weight': 650, fill: '#fff' });
    S.q2 = el('g', {}, g2);
    T(S.q2, X(0.75), 279, '？', { 'font-size': 26, 'font-weight': 650, fill: C.muted, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, PX, 160, '0.5 倍を超えるには', C.ink, [['計算量のある仮定の', 16], ['もとでは、n の', 16], ['log n 乗程度の', 16], ['時間が必ずかかる', 16], null, ['その時間をかけたら', 16], ['どこまで上がるか', 16, C.b, 650]]);
    TZ.note(g2, '論文の 1.2 節と系 23 による');

    // ===== scene 3 =====
    var g3 = S.g[2];
    S.o3 = el('circle', { cx: U[0], cy: U[1], r: 196, fill: C.panel, stroke: C.gray, 'stroke-width': 1.8, 'stroke-dasharray': '7 6' }, g3);
    S.i3 = el('circle', { cx: U[0], cy: U[1], r: 109, fill: '#fff', stroke: C.a, 'stroke-width': 2.5 }, g3);
    S.r3 = el('g', {}, g3);
    el('line', { x1: U[0], y1: U[1], x2: V[0], y2: V[1], stroke: C.a, 'stroke-width': 2.5 }, S.r3);
    T(S.r3, 340, 240, 'Δ', { 'font-size': 18, fill: C.a, 'text-anchor': 'middle' });
    function dots(a) { return a.map(function (p) { return el('circle', { cx: p[0], cy: p[1], r: 9, fill: '#fff', stroke: C.muted, 'stroke-width': 2.5 }, g3); }); }
    S.far3 = dots(MID.concat(OUT)); S.in3 = dots(INSEL); dots(INOFF);
    el('circle', { cx: V[0], cy: V[1], r: 9, fill: '#fff', stroke: C.a, 'stroke-width': 3 }, g3);
    el('circle', { cx: U[0], cy: U[1], r: 11, fill: C.b }, g3);
    T(g3, 276, 306, 'u', { 'font-size': 20, 'font-weight': 650, fill: C.b });
    T(g3, 408, 218, 'v', { 'font-size': 20, 'font-weight': 650, fill: C.a });
    S.p3a = TZ.panel(g3, PX, 96, 'u と v を総当たり', C.ink, [['v は選ばれなかった点の', 16], ['うち u から最も遠い点', 16]]);
    S.p3b = TZ.panel(g3, PX, 226, '円の外は必ず選ぶ', C.b, [['v より遠い点は、すべて', 16], ['最適な集合に入る', 16]]);
    S.p3c = TZ.panel(g3, PX, 356, '円の中だけを調べる', C.b, [['重みの平均が大きい', 16], ['点の集まりを探す', 16], ['既知の方法を使う', 16]]);
    TZ.note(g3, '模式図');

    // ===== scene 4 =====
    var g4 = S.g[3];
    S.s4 = [[170, '距離の和だけ（max-sum dispersion）', 0.985, '1 − ε 倍'], [380, '距離の和 ＋ 品質（max-sum diversification）', 1 - 1 / Math.E - 0.008, '1 − 1/e − ε 倍']].map(function (r) {
      var X4 = ruler(g4, r[0], r[1]);
      var b = el('rect', { x: X4(0), y: r[0] - 22, width: 0, height: 44, rx: 6, fill: C.b }, g4);
      el('rect', { x: X4(0), y: r[0] - 22, width: 260, height: 44, rx: 6, fill: C.a }, g4);
      T(g4, X4(0) + 16, r[0] + 6, 'これまで 0.5 倍', { 'font-size': 17, 'font-weight': 650, fill: '#fff' });
      var n = T(g4, X4(r[2]), r[0] - 34, r[3], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'end' });
      return { b: b, n: n, w: 520 * r[2] };
    });
    S.w4 = el('g', {}, g4);
    el('rect', { x: 100 + 520 * (1 - 1 / Math.E), y: 358, width: 520 / Math.E, height: 44, rx: 6, fill: '#E3E7ED' }, S.w4);
    T(S.w4, 100 + 520 * (1 - 0.5 / Math.E), 386, 'NP 困難', { 'font-size': 17, 'font-weight': 600, fill: C.muted, 'text-anchor': 'middle' });
    S.p4 = TZ.panel(g4, PX, 150, '準多項式時間', C.b, [['n の log n 乗程度の', 16], ['時間を使う', 16], null, ['品質は単調劣モジュラ', 16], ['関数とする', 16], null, ['ε は 0 より大きい定数で', 16, C.muted], ['小さいほど時間が増える', 16, C.muted]]);
    TZ.note(g4, '定理 3、4 の倍率。ε の幅は見やすさのための例');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['距離の和だけ', '1 − ε 倍'], ['距離の和 ＋ 品質', '1 − 1/e − ε 倍']],
      venue: 'ICALP 2022', title: ['Improved Approximation Algorithms and Lower', 'Bounds for Search-Diversification Problems'], tsize: 28,
      sub: '検索結果の多様化の問題に対する、近似アルゴリズムの改良と下界', authors: ['Amir Abboud, Vincent Cohen-Addad,', 'Euiwoong Lee, Pasin Manurangsi'], url: 'doi.org/10.4230/lipics.icalp.2022.7'
    });
    return S;
  }

  function mark(c, on, col) { c.setAttribute('fill', on ? col : '#fff'); c.setAttribute('stroke', on ? col : C.muted); }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var near = t > 1.2 && t < 3.9, far = t >= 3.9;
    S.n1.setAttribute('opacity', seg(t, 1.2, 1.9) * (1 - seg(t, 3.4, 3.9)));
    S.f1.setAttribute('opacity', seg(t, 3.9, 4.7));
    S.d1.forEach(function (c, i) { mark(c, (near && NEAR.indexOf(i) >= 0) || (far && FAR.indexOf(i) >= 0), near ? C.a : C.b); });
    S.p1a.setAttribute('opacity', seg(t, 1.6, 2.3));
    S.p1b.setAttribute('opacity', seg(t, 4.3, 5.0));
    S.b2.setAttribute('width', 260 * seg(t, 8.8, 10.0));
    S.t2.setAttribute('opacity', seg(t, 9.7, 10.3));
    S.q2.setAttribute('opacity', seg(t, 11.0, 11.6));
    S.p2.setAttribute('opacity', seg(t, 11.0, 11.8));
    S.p3a.setAttribute('opacity', seg(t, 16.6, 17.3));
    S.r3.setAttribute('opacity', seg(t, 16.9, 17.6));
    S.i3.setAttribute('opacity', seg(t, 17.4, 18.1));
    S.o3.setAttribute('opacity', seg(t, 18.2, 18.9));
    S.far3.forEach(function (c) { mark(c, t > 18.6, C.b); });
    S.p3b.setAttribute('opacity', seg(t, 18.4, 19.1));
    S.in3.forEach(function (c) { mark(c, t > 20.6, C.b); });
    S.p3c.setAttribute('opacity', seg(t, 20.2, 20.9));
    S.s4.forEach(function (r, i) {
      var k = seg(t, 25.0 + i * 1.6, 26.4 + i * 1.6);
      r.b.setAttribute('width', 260 + (r.w - 260) * k); r.n.setAttribute('opacity', seg(t, 26.0 + i * 1.6, 26.6 + i * 1.6));
    });
    S.w4.setAttribute('opacity', seg(t, 28.2, 28.9));
    S.p4.setAttribute('opacity', seg(t, 25.2, 26.0));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
