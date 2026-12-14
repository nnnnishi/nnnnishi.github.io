// =====================================================================
// teaser-scenes.js — Chen, Hu & Perakis, Distribution-Free Pricing
// (M&SOM 2022). Only the abstract and bibliographic records could be read.
// Player: shared ../../../assets/teaser-engine.js.
// All scenes are conceptual schematics by the explainer based on the
// abstract (labelled 模式図 / 概念図). Scene 3 uses the general Cantelli
// inequality, not a formula read from the paper. Scene 5 is the title card.
// Colours: orange = the unknown valuation distribution / worst case;
//          blue   = what the seller knows (mean, std), robust price, bundling.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '売り手は評価額の<span class="A">分布を知らない</span>。知っているのは<span class="B">平均と標準偏差</span>だけ。', en: '' },
    { ja: '同じ平均と分散を持つ分布はいくらでもある。その中で<span class="A">最悪の場合の利益</span>を最大にする価格を選ぶ。', en: '' },
    { ja: '最悪の場合の利益の下界を最大にすると、<span class="B">閉じた形の頑健な価格</span>が得られる（図は解説者による例）。', en: '' },
    { ja: '複数の商品では、<span class="B">束売り</span>が別々に売るより頑健に有利になる条件を、分布によらずに示す。', en: '' },
    { ja: '分布ではなく 2 つの問いに答えるだけで、性能保証つきの価格が決まる（抄録にもとづく要約）。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 610;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }

  // densities with mean ~0.5 (in [0,1] plot units) and similar spread
  function dens(k, u) {
    if (k === 0) return Math.exp(-Math.pow((u - 0.5) / 0.14, 2) / 2);
    if (k === 1) return 0.9 * Math.exp(-Math.pow((u - 0.36) / 0.07, 2) / 2) + 0.9 * Math.exp(-Math.pow((u - 0.64) / 0.07, 2) / 2);
    return u < 0.28 || u > 0.72 ? 0.05 : 0.62;
  }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };
    var ox = 90, oy = 420, W = 440, Hh = 250;
    function axes(g, xl) {
      el('line', { x1: ox, y1: oy, x2: ox + W, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g);
      el('line', { x1: ox, y1: oy, x2: ox, y2: oy - Hh - 10, stroke: C.ink, 'stroke-width': 1.5 }, g);
      T(g, ox + W, oy + 30, xl, { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'end' });
    }
    function curve(k) {
      var d = '';
      for (var i = 0; i <= 100; i++) { var u = i / 100; d += (i ? 'L' : 'M') + (ox + u * W).toFixed(1) + ',' + (oy - dens(k, u) * (Hh - 30)).toFixed(1); }
      return d;
    }

    // ===== Scene 1: unknown distribution, known mean/std =====
    var g1 = S.g[0];
    axes(g1, '評価額');
    S.s1Q = el('rect', { x: ox + 20, y: oy - Hh + 10, width: W - 40, height: Hh - 20, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-dasharray': '6 4', 'stroke-width': 1.6, opacity: 0 }, g1);
    var q = T(g1, ox + W / 2, oy - Hh + 60, '分布の形は分からない', { 'font-size': 18, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle', stroke: '#FDF3EC', 'stroke-width': 6, 'paint-order': 'stroke' });
    S.s1Qt = q;
    var mu = at(3.0, el('g', {}, g1));
    el('line', { x1: ox + W / 2, y1: oy, x2: ox + W / 2, y2: oy - Hh, stroke: C.b, 'stroke-width': 3 }, mu);
    T(mu, ox + W / 2, oy + 24, '平均 ' + m('μ'), { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    var sd = at(4.2, el('g', {}, g1));
    el('line', { x1: ox + W / 2 - 62, y1: oy - 40, x2: ox + W / 2 + 62, y2: oy - 40, stroke: C.b, 'stroke-width': 3 }, sd);
    el('line', { x1: ox + W / 2 - 62, y1: oy - 50, x2: ox + W / 2 - 62, y2: oy - 30, stroke: C.b, 'stroke-width': 3 }, sd);
    el('line', { x1: ox + W / 2 + 62, y1: oy - 50, x2: ox + W / 2 + 62, y2: oy - 30, stroke: C.b, 'stroke-width': 3 }, sd);
    T(sd, ox + W / 2 + 72, oy - 34, '標準偏差 ' + m('σ'), { 'font-size': 15, 'font-weight': 700, fill: C.b });
    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 150, '答えるのは 2 つの問いだけ', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 198, '1. 狙う顧客は平均いくら払うか', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    T(p1, PX, 232, '2. その標準偏差はいくらか', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    T(p1, PX, 290, '独占の売り手の価格を、', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 314, '分布を推定せずに決める', { 'font-size': 14.5, fill: C.ink });
    T(g1, 940, 520, '抄録にもとづく概念図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: many distributions, same moments =====
    var g2 = S.g[1];
    axes(g2, '評価額');
    S.s2C = [0, 1, 2].map(function (k) { return el('path', { d: curve(k), fill: 'none', stroke: k === 1 ? C.a : '#93B4F5', 'stroke-width': k === 1 ? 3.2 : 2.4, opacity: 0 }, g2); });
    el('line', { x1: ox + W / 2, y1: oy, x2: ox + W / 2, y2: oy - Hh, stroke: C.b, 'stroke-width': 1.6, 'stroke-dasharray': '4 4' }, g2);
    T(g2, ox + W / 2, oy + 24, m('μ'), { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 150, 'maximin の基準', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p2, PX, 194, '平均と分散が同じ分布の集合の中で', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 222, '最悪の場合の利益を考え、', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(p2, PX, 250, 'それを最大にする価格を選ぶ', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(p2, PX, 304, '多くの結果は最小最大の相対 regret', { 'font-size': 14.5, fill: C.muted });
    T(p2, PX, 328, 'の基準でも成り立つ（抄録）', { 'font-size': 14.5, fill: C.muted });
    T(g2, 940, 520, '模式図（曲線は説明用の例）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: Cantelli worst-case revenue (explainer example) =====
    var g3 = S.g[2];
    axes(g3, '価格 ' + m('p') + '（平均 = 1）');
    T(g3, ox + 8, oy - Hh - 16, '最悪の場合の収益', { 'font-size': 14.5, fill: C.muted });
    function rev(p, s) { return p * (1 - p) * (1 - p) / ((1 - p) * (1 - p) + s * s); }
    S.s3 = [[0.3, C.b], [0.6, '#93B4F5']].map(function (c, idx) {
      var d = '';
      for (var i = 0; i <= 100; i++) { var p = i / 100; d += (i ? 'L' : 'M') + (ox + p * W).toFixed(1) + ',' + (oy - rev(p, c[0]) / 0.5 * Hh).toFixed(1); }
      var path = el('path', { d: d, fill: 'none', stroke: c[1], 'stroke-width': 3.2 }, g3);
      path.setAttribute('stroke-dasharray', 900);
      var best = 0, bp = 0;
      for (var j = 1; j < 1000; j++) { var pp = j / 1000, r = rev(pp, c[0]); if (r > best) { best = r; bp = pp; } }
      var dot = el('g', { opacity: 0 }, g3);
      el('circle', { cx: ox + bp * W, cy: oy - best / 0.5 * Hh, r: 6.5, fill: c[1] }, dot);
      T(dot, ox + bp * W + 10, oy - best / 0.5 * Hh - 10, 'σ = ' + c[0] + '：p ≈ ' + bp.toFixed(2), { 'font-size': 14, 'font-weight': 700, fill: c[1] === C.b ? C.b : '#5B7FD6' });
      return { path: path, dot: dot, i: idx };
    });
    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX, 150, '頑健な価格の考え方', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p3, PX, 192, '最悪の場合の購入確率は', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 218, '(' + m('μ') + ' − ' + m('p') + ')² / ((' + m('μ') + ' − ' + m('p') + ')² + ' + m('σ') + '²)', { 'font-size': 15.5, fill: C.ink });
    T(p3, PX, 244, '（Cantelli の不等式、一般の事実）', { 'font-size': 13.5, fill: C.muted });
    T(p3, PX, 290, 'ばらつきが大きいほど', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 316, '頑健な価格は低くなる', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(p3, PX, 364, '本論文の式・数値ではない', { 'font-size': 14, 'font-weight': 650, fill: C.a });
    T(g3, 940, 520, '解説者による例（本文は未確認）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: bundling =====
    var g4 = S.g[3];
    var items4 = ['A', 'B', 'C', 'D'];
    S.s4Sep = items4.map(function (it, i) {
      var g = el('g', { opacity: 0 }, g4);
      el('rect', { x: 90 + i * 100, y: 150, width: 80, height: 60, rx: 10, fill: '#FFFFFF', stroke: C.ink, 'stroke-width': 1.6 }, g);
      T(g, 130 + i * 100, 187, '商品 ' + it, { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      T(g, 130 + i * 100, 232, '価格 ' + m('p') + '<tspan baseline-shift="sub" font-size="11">' + it + '</tspan>', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });
      return g;
    });
    T(g4, 90, 130, '別々に売る', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    T(g4, 90, 290, '束売り（pure bundling）', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    S.s4Bundle = el('g', { opacity: 0 }, g4);
    el('rect', { x: 90, y: 306, width: 380, height: 60, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.s4Bundle);
    T(S.s4Bundle, 280, 343, 'A + B + C + D を 1 つの価格で', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(g4, 90, 410, 'clustered bundling', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    S.s4Cl = el('g', { opacity: 0 }, g4);
    el('rect', { x: 90, y: 424, width: 180, height: 50, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.s4Cl);
    el('rect', { x: 290, y: 424, width: 180, height: 50, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.s4Cl);
    T(S.s4Cl, 180, 455, 'A + B', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
    T(S.s4Cl, 380, 455, 'C + D', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
    var p4 = at(25.0, el('g', {}, g4));
    T(p4, PX, 150, '束売りへの拡張（抄録）', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p4, PX, 194, '・束売りが別々に売るより', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 218, '　頑健に有利になる条件を', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 242, '　分布によらずに示す', { 'font-size': 14.5, 'font-weight': 650, fill: C.b });
    T(p4, PX, 282, '・単品と束を選ばせる方式の', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 306, '　発見的な方法を分析', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 346, '・まとまりごとに束売りする', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 370, '　方式と計算アルゴリズム', { 'font-size': 14.5, fill: C.ink });
    T(g4, 940, 520, '抄録にもとづく概念図（商品の数は説明用）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: title card =====
    var g5 = S.g[4];
    var card = at(32.4, el('g', {}, g5));
    var boxes = [
      { x: 76, t: '知っていること', v: '平均と標準偏差', s: '分布は知らない', col: C.b, bg: C.bsoft },
      { x: 356, t: '単一の商品', v: '閉じた形の価格', s: '最悪の場合の性能保証つき', col: C.b, bg: C.bsoft },
      { x: 636, t: '複数の商品', v: '束売りの条件', s: '分布によらない形で', col: C.b, bg: C.bsoft }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card);
      T(card, b.x + 126, 144, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 184, b.v, { 'font-size': 21, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 212, b.s, { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card);
    T(card, 76, 304, 'M&amp;SOM 2022 · 24(4)', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card, 76, 348, 'Distribution-Free Pricing', { 'font-size': 28, 'font-weight': 700, fill: C.ink });
    T(card, 76, 392, 'Hongqiao Chen (Nanjing) · Ming Hu (Toronto) · Georgia Perakis (MIT)', { 'font-size': 14.5, fill: C.muted });
    T(card, 76, 428, 'https://doi.org/10.1287/msom.2021.1055', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });
    T(card, 76, 462, '抄録と書誌だけにもとづく要約', { 'font-size': 14, fill: C.a });

    return S;
  }

  function render(S, t) {
    for (var i = 0; i < 5; i++) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      var op = seg(t, a, a + 0.45) * (1 - seg(t, b - 0.35, b));
      S.g[i].setAttribute('opacity', op.toFixed(3));
      S.g[i].setAttribute('visibility', op > 0.005 ? 'visible' : 'hidden');
    }
    items.forEach(function (it) { it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.5).toFixed(3)); });

    var q = seg(t, 0.6, 1.2) * (1 - 0.6 * seg(t, 2.6, 3.2));
    S.s1Q.setAttribute('opacity', q.toFixed(3));
    S.s1Qt.setAttribute('opacity', q.toFixed(3));

    S.s2C.forEach(function (c, k) { c.setAttribute('opacity', seg(t, 9.4 + k * 1.0, 9.9 + k * 1.0).toFixed(3)); });

    S.s3.forEach(function (c) {
      c.path.setAttribute('stroke-dashoffset', (900 * (1 - seg(t, 17.0 + c.i * 1.4, 19.0 + c.i * 1.4))).toFixed(1));
      c.dot.setAttribute('opacity', seg(t, 19.4 + c.i * 1.4, 19.8 + c.i * 1.4).toFixed(3));
    });

    S.s4Sep.forEach(function (g, k) { g.setAttribute('opacity', seg(t, 24.4 + k * 0.3, 24.8 + k * 0.3).toFixed(3)); });
    S.s4Bundle.setAttribute('opacity', seg(t, 26.2, 26.8).toFixed(3));
    S.s4Cl.setAttribute('opacity', seg(t, 27.6, 28.2).toFixed(3));
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 38
  });
})();
