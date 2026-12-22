// ---- shared helpers for the robust-slate explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Yanagi, Ikeda, Kobayashi & Takano, Distributionally robust optimization for
// recommendation selection (arXiv 2603.22090). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses the computation times printed in Table 1:
// for each method and dataset, the longest average time over N = 3, 5 and the parameter settings.
// Colours: orange = existing approach; blue = distributionally robust choice.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '予測した評価値の高い順に N 件を選ぶ方法は、<span class="A">予測の誤差</span>を考えない。', en: '' },
    { ja: '<span class="A">成分ごとにずれを置く</span>既存のロバスト化には、理論上の弱点があった。', en: '' },
    { ja: '推定値のまわりに分布の集合を置き、<span class="B">その中で最悪の分布</span>に備えて N 件を選ぶ。', en: '' },
    { ja: '同じ精度の水準でより多様なリストを選び、計算時間は1人あたり平均 4 秒以内だった。', en: '' },
    { ja: '評価値の分布の不確実性に備えて、推薦リストを選べるようにした。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  var R = [4.8, 4.6, 4.5, 4.3, 4.2, 4.0, 3.8];

  // ellipse of possible expectations: centre, half axes (at scale 1), angle
  var E = { x: 350, y: 270, a: 190, b: 85, th: -35 * Math.PI / 180 };
  function worst(k) {   // point of the ellipse (scaled by k) that minimises the sum of the two expectations
    var c = Math.cos(E.th), s = Math.sin(E.th), a2 = E.a * E.a, b2 = E.b * E.b;
    var xx = a2 * c * c + b2 * s * s, xy = (a2 - b2) * s * c, yy = a2 * s * s + b2 * c * c;
    var ux = -1, uy = 1, mx = xx * ux + xy * uy, my = xy * ux + yy * uy, n = Math.sqrt(ux * mx + uy * my);
    return [E.x + k * mx / n, E.y + k * my / n];
  }

  function build(svg) {
    var S = { g: [] };
    for (var i = 0; i < 5; i++) S.g.push(el('g', { opacity: 0 }, svg));
    function axes(g) {
      el('line', { x1: 90, x2: 630, y1: 450, y2: 450, stroke: '#9AA6B6', 'stroke-width': 2 }, g);
      el('line', { x1: 90, x2: 90, y1: 450, y2: 70, stroke: '#9AA6B6', 'stroke-width': 2 }, g);
      T(g, 630, 478, 'アイテム1の期待値', { 'font-size': 16, fill: C.muted, 'text-anchor': 'end' });
      T(g, 104, 84, 'アイテム2の期待値', { 'font-size': 16, fill: C.muted });
    }
    function centre(g, dy) {
      el('circle', { cx: E.x, cy: E.y, r: 7, fill: C.ink }, g);
      T(g, E.x + 14, E.y + (dy || 6), '推定値', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    }

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 80, '予測した評価値', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.b1 = R.map(function (r, i) {
      T(g1, 170, 122 + i * 54, 'アイテム ' + (i + 1), { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
      return el('rect', { x: 186, y: 100 + i * 54, width: 0, height: 34, rx: 3, fill: C.gray }, g1);
    });
    S.p1 = TZ.panel(g1, PX, 130, '通常の推薦', C.a, [['評価値の合計が', 15], ['最大になるように', 15], ['N 件を選ぶ', 15], null, ['橙：上位 3 件', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    axes(g2);
    S.box = el('rect', { x: E.x - 170, y: E.y - 120, width: 340, height: 240, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, g2);
    S.cr = el('g', { stroke: C.a, 'stroke-width': 7, 'stroke-linecap': 'round' }, g2);
    S.ch = el('line', { y1: E.y, y2: E.y }, S.cr); S.cv = el('line', { x1: E.x, x2: E.x }, S.cr);
    centre(g2, -16);
    S.p2 = TZ.panel(g2, PX, 130, '個数で抑えた集合', C.a, [['太線：1個までずれる', 15], ['点線：2個までずれる', 15], null, ['論文が挙げる弱点', 15, C.ink, 650], ['・共分散行列が', 15], ['　半正定値とは限らない', 15], ['・期待値と共分散の', 15], ['　不確実性の関係を', 15], ['　無視している', 15]]);
    TZ.note(g2, '模式図');

    // ===== scene 3 =====
    var g3 = S.g[2];
    axes(g3);
    S.el3 = el('ellipse', { cx: E.x, cy: E.y, fill: C.bsoft, stroke: C.b, 'stroke-width': 3, transform: 'rotate(-35 ' + E.x + ' ' + E.y + ')' }, g3);
    centre(g3);
    S.ln = el('line', { x1: E.x, y1: E.y, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, g3);
    S.wp = el('circle', { r: 9, fill: C.b }, g3);
    S.wt = el('g', {}, g3); T(S.wt, 0, 0, '最悪の期待値', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 130, '分布の集合', C.b, [['期待値は、共分散の', 15], ['向きに合わせた', 15], ['楕円の中で動く', 15], null, ['集合を広げるほど', 15], ['最悪の期待値は', 15], ['推定値から離れる', 15], null, ['2件とも薦める場合', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 62, '1人あたりの計算時間の平均（秒、設定の中で最も長いもの）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    var x0 = 200, sc = 130;
    [0, 1, 2, 3, 4].forEach(function (v) {
      el('line', { x1: x0 + v * sc, x2: x0 + v * sc, y1: 90, y2: 446, stroke: v === 4 ? C.muted : C.hair, 'stroke-width': 1.5, 'stroke-dasharray': v === 4 ? '6 5' : 'none' }, g4);
      T(g4, x0 + v * sc, 470, v + '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    });
    var D = [['MovieLens', 0.02, 0.33, 3.82], ['Yahoo! R3', 0.01, 0.03, 0.58], ['BookCrossing', 0.01, 0.14, 2.45]];
    S.b4 = [];
    D.forEach(function (d, i) {
      var y = 100 + i * 118;
      T(g4, x0 - 14, y + 54, d[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'end' });
      [['MV', C.a, '#E39A78'], ['RMV', C.a, C.a], ['提案', C.b, C.b]].forEach(function (m, k) {
        var v = d[k + 1], inside = v > 2, r = el('rect', { x: x0, y: y + k * 32, width: 0, height: 26, rx: 2, fill: m[2] }, g4);
        var tx = T(g4, x0 + v * sc + (inside ? -10 : 8), y + k * 32 + 19, m[0] + ' ' + v.toFixed(2), { 'font-size': 15, 'font-weight': 600, fill: inside ? '#fff' : m[1], 'text-anchor': inside ? 'end' : 'start', stroke: inside ? 'none' : '#fff', 'stroke-width': 5, 'paint-order': 'stroke' });
        S.b4.push({ r: r, tx: tx, w: v * sc, t0: 25 + i * 1.3 + k * 0.4 });
      });
    });
    S.p4 = TZ.panel(g4, 800, 300, '', C.ink, [['MV：平均・分散', 14, C.muted], ['RMV：個数で', 14, C.muted], ['抑えたロバスト化', 14, C.muted]]);
    TZ.note(g4, '論文の Table 1 の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['備える対象', '評価値の分布の集合'], ['解き方', '罰則つき交互方向法']],
      venue: 'arXiv 2026', title: ['Distributionally robust optimization', 'for recommendation selection'], tsize: 32,
      sub: '推薦するアイテムの選択のための分布ロバスト最適化', authors: ['Tomoya Yanagi, Shunnosuke Ikeda, Ken Kobayashi, Yuichi Takano'], url: 'arxiv.org/abs/2603.22090'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1
    var on = seg(t, 4.0, 4.8);
    S.b1.forEach(function (b, i) {
      b.setAttribute('width', R[i] * 80 * seg(t, 0.8 + i * 0.25, 1.6 + i * 0.25));
      b.setAttribute('fill', i < 3 ? H.mix('#CBD2DC', '#C2410C', on * 0.8) : '#CBD2DC');
    });
    S.p1.setAttribute('opacity', seg(t, 3.0, 3.8));
    // scene 2
    var k = seg(t, 9.0, 10.2);
    S.ch.setAttribute('x1', E.x - 170 * k); S.ch.setAttribute('x2', E.x + 170 * k);
    S.cv.setAttribute('y1', E.y - 120 * k); S.cv.setAttribute('y2', E.y + 120 * k);
    S.box.setAttribute('opacity', seg(t, 11.0, 11.8));
    S.p2.setAttribute('opacity', seg(t, 9.6, 10.4));
    // scene 3
    var r = 0.3 + 0.7 * seg(t, 18.4, 21.4), w = worst(r);
    S.el3.setAttribute('rx', E.a * r); S.el3.setAttribute('ry', E.b * r);
    S.wp.setAttribute('cx', w[0]); S.wp.setAttribute('cy', w[1]);
    S.ln.setAttribute('x2', w[0]); S.ln.setAttribute('y2', w[1]);
    S.wt.setAttribute('transform', 'translate(' + (w[0] - 10) + ',' + (w[1] + 42) + ')');
    S.p3.setAttribute('opacity', seg(t, 17.0, 17.8));
    // scene 4
    S.b4.forEach(function (b) {
      b.r.setAttribute('width', b.w * seg(t, b.t0, b.t0 + 0.8));
      b.tx.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
