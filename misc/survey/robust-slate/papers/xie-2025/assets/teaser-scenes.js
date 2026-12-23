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
// teaser-scenes.js — Xie, Chen, Wang & Li, Cascading Bandits Robust to Adversarial Corruptions (arXiv 2025).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図). Scene 4 plots Table 1 (synthetic data, periodic corruption).
// Colours: orange = corrupted clicks and what they break; blue = CascadeRKC / CascadeRAC.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'クリックから魅力度を学んでいるとき、<span class="A">敵がクリックの一部を書き換える</span>ことがある。', en: '' },
    { ja: '書き換えられたクリックをそのまま信じると、<span class="A">良いアイテムの推定値が下がり</span>、順位を取り違えることがある。', en: '' },
    { ja: '論文の方法は学習を並走させる。<span class="B">まれにしか動かない側</span>には汚れも少ししか届かない。', en: '' },
    { ja: '周期的に汚した合成データで、<span class="B">提案した2つの方法</span>のリグレットは既存の方法より小さかった。', en: '' },
    { ja: '汚れの総量がわからなくても使え、リグレットの上界は汚れの総量に比例して増える。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  // scene 2 toy numbers (chosen by the explainer): [label, true value, estimate after corruption]
  var EST = [['a', 0.42, 0.20], ['b', 0.36, 0.17], ['c', 0.27, 0.27], ['d', 0.23, 0.23]];
  // scene 3: 32 rounds, 8 corrupted, 4 sent to S (same as figure 1 of the page)
  var COR = [2, 3, 7, 11, 16, 21, 22, 28], SS = [5, 13, 22, 30];
  // scene 4: Table 1, synthetic, periodic
  var BARS = [['CascadeRKC', 2499, 1], ['CascadeRAC', 4930, 1], ['CascadeUCB1', 23290, 0], ['CascadeUCBV', 27311, 0], ['CascadeKL-UCB', 29371, 0], ['RBA', 31318, 0]];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: what happened vs what arrives =====
    var g1 = S.g[0];
    T(g1, 190, 56, '利用者の本当の反応', { 'font-size': 17, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    T(g1, 510, 56, '届いた記録', { 'font-size': 17, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    var lab = ['見て通り過ぎた', 'クリックした', '見ていない', '見ていない'];
    S.l1 = [0, 1, 2, 3].map(function (i) {
      var y = 80 + i * 92, hit = i === 1, g = el('g', {}, g1);
      T(g, 68, y + 43, String(i + 1), { 'font-size': 18, fill: C.muted, 'text-anchor': 'end' });
      el('rect', { x: 84, y: y, width: 212, height: 70, rx: 10, fill: hit ? '#E8EBF0' : '#fff', stroke: hit ? C.ink : C.gray, 'stroke-width': 1.8, 'stroke-dasharray': i > 1 ? '6 5' : 'none' }, g);
      T(g, 190, y + 42, lab[i], { 'font-size': 18, 'font-weight': hit ? 650 : 400, fill: i > 1 ? C.muted : C.ink, 'text-anchor': 'middle' });
      return g;
    });
    S.r1 = el('g', {}, g1);
    [0, 1, 2, 3].forEach(function (i) {
      var y = 80 + i * 92, hit = i === 1;
      el('rect', { x: 404, y: y, width: 212, height: 70, rx: 10, fill: hit ? '#FCEBDF' : '#fff', stroke: hit ? C.a : C.gray, 'stroke-width': 1.8 }, S.r1);
      T(S.r1, 510, y + 42, 'クリックなし', { 'font-size': 18, 'font-weight': hit ? 650 : 400, fill: hit ? C.a : C.muted, 'text-anchor': 'middle' });
    });
    S.a1 = el('g', {}, g1);
    el('path', { d: 'M304 207 H386', stroke: C.a, 'stroke-width': 3, fill: 'none' }, S.a1);
    el('path', { d: 'M384 198 L398 207 L384 216 Z', fill: C.a }, S.a1);
    T(S.a1, 350, 190, '消す', { 'font-size': 17, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 150, '敵がすること', C.a, [['リストと本当の反応を', 17], ['見てから書き換える', 17], null, ['受け取る側には', 17, C.muted], ['見分けがつかない', 17, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: estimates move =====
    var g2 = S.g[1];
    var X = function (v) { return 130 + v * 1050; };
    T(g2, 70, 56, '推定した魅力度（棒）と、本当の魅力度（縦線）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('line', { x1: X(0), x2: X(0), y1: 80, y2: 470, stroke: C.gray, 'stroke-width': 1.5 }, g2);
    S.s2 = EST.map(function (e, i) {
      var y = 96 + i * 96, bad = i < 2;
      T(g2, 104, y + 36, e[0], { 'font-size': 20, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      var r = el('rect', { x: X(0), y: y, width: 0, height: 56, rx: 5, fill: bad ? C.a : C.gray, opacity: bad ? 0.8 : 1 }, g2);
      el('line', { x1: X(e[1]), x2: X(e[1]), y1: y - 8, y2: y + 64, stroke: C.ink, 'stroke-width': 3 }, g2);
      return { r: r, e: e };
    });
    S.p2 = TZ.panel(g2, PX, 160, '順位が入れ替わる', C.a, [['本当に良いのは a と b', 17], null, ['クリックを消されると', 17], ['a と b の推定値が下がり', 17], ['c と d を選んでしまう', 17, C.a, 600]]);
    TZ.note(g2, '模式図（値は解説者が置いた例）');

    // ===== scene 3: two instances =====
    var g3 = S.g[2];
    var cell = function (g, x, y, c, s) { return el('rect', { x: x, y: y, width: 14, height: 34, rx: 3, fill: c ? C.a : C.hair, stroke: s ? C.b : 'none', 'stroke-width': s ? 3 : 0 }, g); };
    var x0 = function (j) { return 72 + j * 18.4; };
    T(g3, 70, 66, '32 回の表示（オレンジは汚された回）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.s3 = []; var nf = 0, ns = 0;
    for (var i = 0; i < 32; i++) {
      var c = COR.indexOf(i) >= 0, s = SS.indexOf(i) >= 0;
      cell(g3, x0(i), 84, c, false);
      S.s3.push({ r: cell(g3, x0(i), 84, c, s), x: x0(i), tx: s ? x0(ns++) : x0(nf++), ty: s ? 376 : 228, s: s });
    }
    S.f3 = el('g', {}, g3);
    T(S.f3, 70, 208, '速い学習 F：ほとんどの回で動く', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    T(S.f3, 70, 292, '28 回のうち 7 回が汚れている', { 'font-size': 16, fill: C.a });
    S.b3 = el('g', {}, g3);
    T(S.b3, 70, 356, '遅い学習 S：確率 1/C でだけ動く', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    T(S.b3, 70, 440, '4 回のうち、汚れているのは 1 回', { 'font-size': 16, fill: C.b });
    S.u3 = el('g', {}, g3);
    el('path', { d: 'M520 390 V314', stroke: C.b, 'stroke-width': 3, fill: 'none' }, S.u3);
    el('path', { d: 'M511 316 L520 302 L529 316 Z', fill: C.b }, S.u3);
    T(S.u3, 536, 350, 'S が外したら', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    T(S.u3, 536, 374, 'F でも外す', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    S.p3 = TZ.panel(g3, PX + 20, 130, 'CascadeRKC', C.b, [['劣るものを外しながら', 16], ['2 本を並走させる', 16], null, ['S は信頼区間を広げ', 16], ['届いた汚れに耐える', 16], null, ['C がわからなければ', 16, C.muted], ['log T 本を並走させる', 16, C.muted], ['（CascadeRAC）', 16, C.muted]]);
    TZ.note(g3, '模式図（C = 8 の例）');

    // ===== scene 4: Table 1 =====
    var g4 = S.g[3], W = 330 / 31318;
    T(g4, 70, 56, '100 万回後の累積リグレット（合成データ、周期型の汚し方）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('line', { x1: 230, x2: 230, y1: 78, y2: 480, stroke: C.gray, 'stroke-width': 1.5 }, g4);
    S.s4 = BARS.map(function (b, i) {
      var y = 90 + i * 65;
      T(g4, 216, y + 29, b[0], { 'font-size': 16, 'font-weight': b[2] ? 650 : 400, fill: b[2] ? C.b : C.ink, 'text-anchor': 'end' });
      var r = el('rect', { x: 230, y: y, width: 0, height: 44, rx: 4, fill: b[2] ? C.b : C.gray }, g4);
      var n = T(g4, 230 + b[1] * W + 12, y + 29, b[1].toLocaleString('en-US'), { 'font-size': 17, 'font-weight': 600, fill: b[2] ? C.b : C.ink });
      return { r: r, n: n, w: b[1] * W };
    });
    S.p4 = TZ.panel(g4, PX + 10, 170, '', C.b, [['■ 提案した方法', 16, C.b, 600], ['■ 既存の方法', 16, C.muted, 600], null, ['500 件から 5 件を薦める', 16], ['1 万回汚し、9 万回は', 16], ['そのままを繰り返す', 16], ['10 回の試行の平均', 16]]);
    TZ.note(g4, '論文の Table 1 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['汚れの総量がわかる', 'CascadeRKC：2 本'], ['汚れの総量がわからない', 'CascadeRAC：log T 本']],
      venue: 'ARXIV 2025', title: ['Cascading Bandits Robust to', 'Adversarial Corruptions'], tsize: 32,
      sub: '敵対的な汚染に頑健なカスケードバンディット', authors: ['Jize Xie, Cheng Chen, Zhiyong Wang, Shuai Li'], url: 'arxiv.org/abs/2502.08077'
    });
    S.X = X;
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.l1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.6 + i * 0.4, 1.1 + i * 0.4)); });
    S.a1.setAttribute('opacity', seg(t, 2.8, 3.4));
    S.r1.setAttribute('opacity', seg(t, 3.4, 4.1));
    S.p1.setAttribute('opacity', seg(t, 4.2, 5.0));
    var k2 = seg(t, 8.6, 9.6), m2 = seg(t, 10.8, 12.6);
    S.s2.forEach(function (r) { r.r.setAttribute('width', (r.e[1] + (r.e[2] - r.e[1]) * m2) * 1050 * k2); });
    S.p2.setAttribute('opacity', seg(t, 11.2, 12.0));
    var kf = seg(t, 17.4, 18.8), ks = seg(t, 19.0, 20.4);
    S.s3.forEach(function (r) {
      var k = r.s ? ks : kf;
      r.r.setAttribute('x', r.x + (r.tx - r.x) * k); r.r.setAttribute('y', 84 + (r.ty - 84) * k);
      r.r.setAttribute('opacity', k > 0 ? 1 : 0);
    });
    S.f3.setAttribute('opacity', seg(t, 18.2, 18.9));
    S.b3.setAttribute('opacity', seg(t, 19.8, 20.5));
    S.p3.setAttribute('opacity', seg(t, 18.4, 19.2));
    S.u3.setAttribute('opacity', seg(t, 20.8, 21.5));
    S.s4.forEach(function (r, i) {
      var k = seg(t, 24.7 + i * 0.55, 25.6 + i * 0.55);
      r.r.setAttribute('width', r.w * k); r.n.setAttribute('opacity', k);
    });
    S.p4.setAttribute('opacity', seg(t, 25.0, 25.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
