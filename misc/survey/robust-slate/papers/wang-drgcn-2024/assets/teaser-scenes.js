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
// teaser-scenes.js — Wang et al., DR-GNN (WWW 2024).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図); the improvement rates in scene 1 are from the text.
// Scene 2 computes exp(-similarity / alpha) for toy values. Scene 4 plots NDCG@20 from Table 1.
// Colours: orange = LightGCN (observed neighbours as they are); blue = DR-GNN.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'グラフを使う推薦は<span class="A">過去の反応の「隣」</span>から特徴を作るので、分布が変わると強みが薄れる。', en: '' },
    { ja: '<span class="B">DR-GNN</span> は最悪の分布に合わせて、似ていない隣ほど重みを増やす。', en: '' },
    { ja: '隣が少ないと備えられる範囲も狭いので、<span class="B">似ているアイテムを隣に足す</span>。', en: '' },
    { ja: '人気の分布が変わる4つのデータのすべてで、<span class="B">DR-GNN</span> の NDCG が最も高かった。', en: '' },
    { ja: '集約の重みを付け直して、隣の分布が変わる場合に備える。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  var SIM = [0.9, 0.7, 0.2, -0.1];
  function tilt(a) { var w = SIM.map(function (s) { return Math.exp(-s / a); }), z = w.reduce(function (p, v) { return p + v; }, 0); return w.map(function (v) { return v / z; }); }
  function node(g, x, y, r, fill, label, tc) {
    var n = el('g', {}, g);
    el('circle', { cx: x, cy: y, r: r, fill: fill }, n);
    T(n, x, y + 6, label, { 'font-size': 16, 'font-weight': 650, fill: tc || '#fff', 'text-anchor': 'middle' });
    return n;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0], ys = [120, 220, 320, 420];
    T(g1, 70, 60, '隣のアイテムの特徴を集めて、利用者の特徴を作る', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.l1 = ys.map(function (y) { return el('line', { x1: 440, y1: y, x2: 440, y2: y, stroke: C.a, 'stroke-width': 5, 'stroke-opacity': 0.7 }, g1); });
    ys.forEach(function (y, i) { node(g1, 440, y, i < 2 ? 38 : 26, C.a, 'ABCD'[i]); });
    T(g1, 494, 126, '人気のアイテム', { 'font-size': 15, fill: C.muted });
    T(g1, 494, 226, '人気のアイテム', { 'font-size': 15, fill: C.muted });
    node(g1, 160, 270, 46, C.ink, '利用者');
    S.p1 = TZ.panel(g1, PX, 130, 'GNN を使う効果', C.a, [['MF からの改善率', 15, C.muted], ['（Recall@20）', 15, C.muted], null, ['Yelp2018', 16, C.ink, 600]]);
    S.v1 = [[284, '40.12% → 13.57%'], [386, '6.97% → 2.76%']].map(function (r) { return T(g1, PX, r[0], r[1], { 'font-size': 24, 'font-weight': 650, fill: C.a }); });
    S.q1 = T(g1, PX, 350, 'MovieLens-1M', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.r1 = T(g1, PX, 426, '左：分布が同じ　右：変化後', { 'font-size': 14, fill: C.muted });
    TZ.note(g1, '左は模式図、数値は論文の1章による');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 70, 60, 'もとの重み（点線）と付け直した重み（青）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('line', { x1: 70, x2: 640, y1: 430, y2: 430, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    S.b2 = SIM.map(function (s, i) {
      var x = 95 + i * 138, b = el('rect', { x: x, width: 96, fill: C.b }, g2);
      el('rect', { x: x, y: 430 - 0.25 * 600, width: 96, height: 150, fill: 'none', stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, g2);
      var n = el('text', { x: x + 48, 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' }, g2);
      T(g2, x + 48, 458, '隣 ' + 'ABCD'[i], { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
      T(g2, x + 48, 484, '類似 ' + (s < 0 ? '−0.1' : s.toFixed(1)), { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
      return { b: b, n: n };
    });
    S.v2 = el('text', { x: PX, y: 160, 'font-size': 30, 'font-weight': 650, fill: C.b }, g2);
    S.p2 = TZ.panel(g2, PX, 206, '', C.b, [['小さいほど備える範囲が', 16], ['広く、重みの差も大きい', 16], null, ['最悪の分布は、グラフの', 16], ['辺の重みとして使える', 16], null, ['小さすぎると最悪の隣に', 15, C.muted], ['重みが寄りすぎる', 15, C.muted]]);
    TZ.note(g2, '模式図（類似の値は解説者が置いた）');

    // ===== scene 3 =====
    var g3 = S.g[2], pos = [[330, 130], [400, 215], [430, 310], [400, 405], [330, 475]];
    T(g3, 70, 60, '反応の少ない利用者', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.old3 = [0, 1].map(function (i) { return el('line', { x1: 150, y1: 300, x2: pos[i * 2][0], y2: pos[i * 2][1], stroke: C.a, 'stroke-width': 5, 'stroke-opacity': 0.7 }, g3); });
    S.new3 = el('line', { x1: 150, y1: 300, x2: pos[3][0], y2: pos[3][1], stroke: C.b, 'stroke-width': 5, 'stroke-dasharray': '10 7' }, g3);
    pos.forEach(function (p, i) { node(g3, p[0], p[1], 27, i === 0 || i === 2 ? C.a : C.gray, 'ABCDE'[i], i === 0 || i === 2 ? '#fff' : C.ink); });
    S.n3 = el('circle', { cx: pos[3][0], cy: pos[3][1], r: 32, fill: 'none', stroke: C.b, 'stroke-width': 4 }, g3);
    node(g3, 150, 300, 46, C.ink, '利用者');
    T(g3, pos[0][0] + 42, pos[0][1] + 6, '反応した', { 'font-size': 15, fill: C.a });
    T(g3, pos[2][0] + 42, pos[2][1] + 6, '反応した', { 'font-size': 15, fill: C.a });
    S.t3 = T(g3, pos[3][0] + 42, pos[3][1] + 6, '似ているので隣に足す', { 'font-size': 15, 'font-weight': 600, fill: C.b });
    S.p3 = [
      TZ.panel(g3, PX, 160, '足す前', C.a, [['備えられるのは', 16], ['A と C の割合の変化だけ', 16]]),
      TZ.panel(g3, PX, 300, '足した後', C.b, [['D の割合が増える', 16], ['場合にも備えられる', 16]])
    ];
    TZ.note(g3, '模式図');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 56, 'NDCG@20（人気の変化）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var Y0 = 430, K = 3000;
    [0, 0.05, 0.1].forEach(function (v) {
      el('line', { x1: 125, x2: 665, y1: Y0 - v * K, y2: Y0 - v * K, stroke: v ? C.hair : C.ink, 'stroke-width': v ? 1 : 1.5 }, g4);
      T(g4, 113, Y0 - v * K + 5, v.toFixed(2), { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    });
    S.s4 = [['Gowalla', 0.0369, 0.0517], ['Douban', 0.0792, 0.1044], ['Amazon-Book', 0.0227, 0.0327], ['Yelp2018', 0.0136, 0.0193]].map(function (r, i) {
      var x = 136 + i * 133;
      T(g4, x + 59, Y0 + 30, r[0], { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      return [r[1], r[2]].map(function (v, j) {
        var b = el('rect', { x: x + j * 61, y: Y0, width: 57, height: 0, fill: [C.a, C.b][j] }, g4), l = el('g', {}, g4);
        T(l, x + j * 61 + 28, Y0 - v * K - 10, v.toFixed(4), { 'font-size': 15, 'font-weight': 650, fill: [C.a, C.b][j], 'text-anchor': 'middle' });
        return { b: b, l: l, h: v * K };
      });
    });
    S.p4 = TZ.panel(g4, PX + 10, 150, '', C.b, [['■ LightGCN', 16, C.a, 600], ['■ DR-GNN', 16, C.b, 600], null, ['時間や露出の変化では、', 15, C.muted], ['ほかの方法が上回る', 15, C.muted], ['指標もあった', 15, C.muted]]);
    TZ.note(g4, '論文の Table 1 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['備える対象', 'グラフの隣の分布'], ['変えるところ', '辺の重みと隣の追加']],
      venue: 'WWW 2024', title: ['Distributionally Robust Graph-based', 'Recommendation System'], tsize: 32,
      sub: '分布ロバストな、グラフにもとづく推薦システム', authors: ['Bohao Wang, Jiawei Chen, Changdong Li, Sheng Zhou, Qihao Shi,', 'Yang Gao, Yan Feng, Chun Chen, Can Wang'], url: 'doi.org/10.1145/3589334.3645598'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var ys = [120, 220, 320, 420];
    S.l1.forEach(function (l, i) {
      var k = seg(t, 0.8 + i * 0.3, 1.8 + i * 0.3);
      l.setAttribute('x2', 440 + (160 - 440) * k); l.setAttribute('y2', ys[i] + (270 - ys[i]) * k);
    });
    S.p1.setAttribute('opacity', seg(t, 2.8, 3.6));
    S.v1[0].setAttribute('opacity', seg(t, 3.2, 4.0));
    S.q1.setAttribute('opacity', seg(t, 4.0, 4.6));
    S.v1[1].setAttribute('opacity', seg(t, 4.2, 4.8));
    S.r1.setAttribute('opacity', seg(t, 4.2, 4.8));
    var a = 6 * Math.pow(0.5 / 6, seg(t, 9.4, 13.0)), q = tilt(a), e = seg(t, 8.6, 9.4);
    S.b2.forEach(function (r, i) {
      var h = q[i] * 600 * e;
      r.b.setAttribute('height', h); r.b.setAttribute('y', 430 - h);
      r.n.setAttribute('y', 430 - Math.max(h, 150) - 12);
      r.n.textContent = q[i].toFixed(2);
    });
    S.v2.textContent = 'α = ' + a.toFixed(1);
    S.p2.setAttribute('opacity', seg(t, 9.6, 10.6));
    var k3 = seg(t, 19.2, 20.4);
    S.new3.setAttribute('opacity', k3); S.n3.setAttribute('opacity', k3); S.t3.setAttribute('opacity', k3);
    S.p3[0].setAttribute('opacity', seg(t, 17.0, 17.8));
    S.p3[1].setAttribute('opacity', seg(t, 20.0, 20.8));
    S.s4.forEach(function (g, i) {
      g.forEach(function (r, j) {
        var b = 24.6 + i * 0.9 + j * 0.4, k = seg(t, b, b + 0.8);
        r.b.setAttribute('height', r.h * k); r.b.setAttribute('y', 430 - r.h * k);
        r.l.setAttribute('opacity', seg(t, b + 0.6, b + 1.0));
      });
    });
    S.p4.setAttribute('opacity', seg(t, 25.0, 25.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
