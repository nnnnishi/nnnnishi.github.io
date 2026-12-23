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
// teaser-scenes.js — Yang, He, Zhang, Wu, Xin, Chen & Wang, DROS (SIGIR 2023).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図); scene 3 computes mu0 * exp(loss / beta0)
// for toy values. Scene 4 plots HR@20 of GRU4Rec with BCE from Table 1.
// Colours: orange = ERM; blue = DROS.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'アイテムの人気は時間とともに変わるのに、<span class="A">ふつうの学習</span>は過去と未来の分布が同じだとみなす。', en: '' },
    { ja: '<span class="B">DROS</span> は過去の人気の分布を中心に、少しずれた分布にも備えて学習する。', en: '' },
    { ja: '備える範囲を広げるほど、<span class="B">損失の大きいアイテム</span>の重みが増える。', en: '' },
    { ja: '3つのデータすべてで、<span class="B">DROS</span> を加えるともとの学習より当たりやすくなった。', en: '' },
    { ja: 'モデルの種類を変えずに、損失を1つ加えるだけで分布の変化に備えられる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  // scene 1: toy popularity, past and future
  var P0 = [0.30, 0.24, 0.18, 0.13, 0.09, 0.06], P1 = [0.12, 0.10, 0.20, 0.13, 0.17, 0.28];
  // scene 3: toy nominal distribution and losses
  var M0 = [0.4, 0.3, 0.2, 0.1], LS = [0.1, 0.2, 0.6, 0.9];
  function tilt(b) { var w = M0.map(function (p, i) { return p * Math.exp(LS[i] / b); }), s = w.reduce(function (a, v) { return a + v; }, 0); return w.map(function (v) { return v / s; }); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 60, 'アイテムの人気の分布', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.t1 = T(g1, 70, 92, '学習に使う過去のデータ', { 'font-size': 15, fill: C.a, 'font-weight': 600 });
    S.u1 = T(g1, 70, 92, '運用するときの未来のデータ', { 'font-size': 15, fill: C.ink, 'font-weight': 600 });
    el('line', { x1: 70, x2: 640, y1: 440, y2: 440, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    S.b1 = P0.map(function (p, i) {
      var x = 90 + i * 92;
      T(g1, x + 33, 466, 'ABCDEF'[i], { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' });
      el('rect', { x: x, y: 440 - p * 1000, width: 66, height: p * 1000, fill: 'none', stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, g1);
      return el('rect', { x: x, width: 66, fill: C.a, 'fill-opacity': 0.75 }, g1);
    });
    S.p1 = TZ.panel(g1, PX, 170, '分布がずれる', C.a, [['点線：学習時の人気', 16], null, ['時期が離れるほど', 16], ['分布の差は大きくなり、', 16], ['推薦の精度が下がった', 16], ['（YooChoose での観察）', 15, C.muted]]);
    TZ.note(g1, '模式図（人気の値は解説者が置いた）');

    // ===== scene 2 =====
    var g2 = S.g[1], cx = 300, cy = 285;
    T(g2, 70, 60, '分布どうしの近さを平面で表した図', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.c2 = el('circle', { cx: cx, cy: cy, r: 0, fill: C.bsoft, stroke: C.b, 'stroke-width': 2.5 }, g2);
    el('circle', { cx: cx, cy: cy, r: 11, fill: C.a }, g2);
    T(g2, cx, cy + 36, '過去の人気 μ₀', { 'font-size': 16, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    S.r2 = el('g', {}, g2);
    el('line', { x1: cx, y1: cy, x2: cx - 150, y2: cy - 80, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, S.r2);
    T(S.r2, cx - 84, cy - 66, '半径 ρ', { 'font-size': 16, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    S.d2 = [[372, 226], [436, 190], [520, 150]].map(function (p, i) {
      var g = el('g', {}, g2);
      el('circle', { cx: p[0], cy: p[1], r: 9, fill: C.ink }, g);
      T(g, p[0] + 16, p[1] + 5, '未来 ' + (i + 1), { 'font-size': 15, fill: C.ink });
      return g;
    });
    S.p2 = TZ.panel(g2, PX, 170, '備える範囲を決める', C.b, [['円の中で最も悪い', 16], ['分布での損失を下げる', 16], null, ['近い未来は過去の人気の', 16], ['近くにあると仮定する', 16], null, ['円の外に出た分布には', 15, C.muted], ['備えていない', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3 =====
    var g3 = S.g[2];
    T(g3, 70, 60, '基準の分布（点線）と最悪の分布（青）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('line', { x1: 70, x2: 640, y1: 430, y2: 430, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    S.b3 = M0.map(function (p, i) {
      var x = 95 + i * 138, b = el('rect', { x: x, width: 96, fill: C.b }, g3);
      el('rect', { x: x, y: 430 - p * 780, width: 96, height: p * 780, fill: 'none', stroke: C.muted, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, g3);
      var n = el('text', { x: x + 48, 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' }, g3);
      T(g3, x + 48, 458, 'アイテム ' + 'ABCD'[i], { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      T(g3, x + 48, 482, '損失 ' + LS[i].toFixed(1), { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
      return { b: b, n: n, p: p };
    });
    S.p3 = TZ.panel(g3, PX, 130, '最悪の分布', C.b, [['μ₀ × exp(損失 / β₀) に', 16], ['比例する', 16]]);
    S.v3 = el('text', { x: PX, y: 270, 'font-size': 30, 'font-weight': 650, fill: C.b }, g3);
    S.q3 = TZ.panel(g3, PX, 316, '', C.b, [['β₀ が小さいほど', 16], ['備える範囲が広い', 16], null, ['広すぎると、実験では', 15, C.muted], ['性能が大きく崩れた', 15, C.muted]]);
    TZ.note(g3, '模式図（μ₀ と損失は解説者が置いた値）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 56, 'HR@20（GRU4Rec、損失は BCE）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var Y0 = 430, K = 2400;
    [0, 0.05, 0.1].forEach(function (v) {
      el('line', { x1: 125, x2: 645, y1: Y0 - v * K, y2: Y0 - v * K, stroke: v ? C.hair : C.ink, 'stroke-width': v ? 1 : 1.5 }, g4);
      T(g4, 113, Y0 - v * K + 5, v.toFixed(2), { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    });
    S.s4 = [['YooChoose', 0.0389, 0.0506], ['KuaiRec', 0.0332, 0.0437], ['RetailRocket', 0.0686, 0.1308]].map(function (r, i) {
      var x = 145 + i * 172;
      T(g4, x + 69, Y0 + 30, r[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      return [r[1], r[2]].map(function (v, j) {
        var b = el('rect', { x: x + j * 71, y: Y0, width: 66, height: 0, fill: [C.a, C.b][j] }, g4), l = el('g', {}, g4);
        T(l, x + j * 71 + 33, Y0 - v * K - 10, v.toFixed(4), { 'font-size': 16, 'font-weight': 650, fill: [C.a, C.b][j], 'text-anchor': 'middle' });
        return { b: b, l: l, h: v * K };
      });
    });
    S.p4 = TZ.panel(g4, PX + 10, 150, '', C.b, [['■ ふつうの学習（ERM）', 16, C.a, 600], ['■ DROS', 16, C.b, 600], null, ['次に選ばれたアイテムが', 16], ['上位 20 件に入る割合', 16], null, ['ほかの2つのモデルでも', 15, C.muted], ['DROS が高かった', 15, C.muted]]);
    TZ.note(g4, '論文の Table 1 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['備える範囲', '過去の人気の近くの分布'], ['平均の改善率（9通り）', '35.5〜73.3%']],
      venue: 'SIGIR 2023', title: ['A Generic Learning Framework for Sequential', 'Recommendation with Distribution Shifts'], tsize: 30,
      sub: '分布の変化に対応する、系列推薦の汎用的な学習の枠組み', authors: ['Zhengyi Yang, Xiangnan He, Jizhi Zhang, Jiancan Wu,', 'Xin Xin, Jiawei Chen, Xiang Wang'], url: 'doi.org/10.1145/3539618.3591624'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var k = seg(t, 2.6, 5.0);
    S.b1.forEach(function (b, i) {
      var h = (P0[i] + (P1[i] - P0[i]) * k) * 1000 * seg(t, 0.6, 1.6);
      b.setAttribute('height', h); b.setAttribute('y', 440 - h);
      b.setAttribute('fill', H.mix(C.a, C.muted, k));
    });
    S.t1.setAttribute('opacity', 1 - seg(t, 2.4, 2.9));
    S.u1.setAttribute('opacity', seg(t, 3.0, 3.6));
    S.p1.setAttribute('opacity', seg(t, 3.6, 4.4));
    S.c2.setAttribute('r', 170 * seg(t, 9.8, 11.4));
    S.r2.setAttribute('opacity', seg(t, 11.2, 11.8));
    S.d2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.6 + i * 0.4, 9.1 + i * 0.4)); });
    S.p2.setAttribute('opacity', seg(t, 11.0, 11.8));
    // beta0 sweeps from 3 down to 0.5
    var b0 = 3 * Math.pow(0.5 / 3, seg(t, 17.4, 21.4)), q = tilt(b0);
    S.b3.forEach(function (r, i) {
      var h = q[i] * 780;
      r.b.setAttribute('height', h); r.b.setAttribute('y', 430 - h);
      r.n.setAttribute('y', 430 - Math.max(h, r.p * 780) - 12);
      r.n.textContent = q[i].toFixed(2);
    });
    S.v3.textContent = 'β₀ = ' + b0.toFixed(1);
    S.q3.setAttribute('opacity', seg(t, 18.4, 19.2));
    S.s4.forEach(function (g, i) {
      g.forEach(function (r, j) {
        var a = 24.8 + i * 1.1 + j * 0.45, e = seg(t, a, a + 0.9);
        r.b.setAttribute('height', r.h * e); r.b.setAttribute('y', 430 - r.h * e);
        r.l.setAttribute('opacity', seg(t, a + 0.7, a + 1.1));
      });
    });
    S.p4.setAttribute('opacity', seg(t, 25.0, 25.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
