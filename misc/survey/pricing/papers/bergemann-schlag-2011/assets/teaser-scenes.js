// =====================================================================
// teaser-scenes.js — Bergemann & Schlag, Robust Monopoly Pricing
// (Journal of Economic Theory 146(6), 2011). Player: ../../../assets/teaser-engine.js.
// Built from the Cowles Foundation discussion paper 1527RR (Sept. 2008) and the
// published abstract. All plots are schematics (labelled 模式図): scene 2 uses a
// uniform model distribution worked out by the explainer from Proposition 1, and
// the support a < b < c in scene 3 is illustrative, only the functional form of
// Proposition 5 is from the paper.
// Colours: orange = maximin utility (worst-case profit), blue = minimax regret.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '売り手は買い手の評価額の分布を正確には知らず、<span class="B">基準の分布 F₀ の近く（半径 ε の近傍）</span>にあることだけを知っている。', en: '' },
    { ja: '<span class="A">最悪の場合の利益を最大にする</span>と、最悪の分布は評価額を ε だけ下にずらしたものになり、価格は<span class="A">一つの決まった値</span>で、F₀ の最適な価格より低い。', en: '' },
    { ja: '<span class="B">最大の後悔を最小にする</span>と、価格を<span class="B">ランダムに選ぶ</span>のが最適になる。分布は区間 [a, c] 上で密度 1/p をもち、途中の b に点の質量がある。', en: '' },
    { ja: '公刊版の抄録によれば、どちらの基準でも価格は不確実性がない場合より低くなり、<span class="B">評価額の低い買い手により多くの情報レント</span>を残す。', en: '' },
    { ja: '分布の不確実性を近傍で表すと、頑健な独占価格は基準によって「決まった価格」と「ランダムな価格」に分かれる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 620;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sub(s) { return '<tspan baseline-shift="sub" font-size="12">' + s + '</tspan>'; }

  var ox = 100, oy = 420, W = 420, Hh = 280;
  function X(u) { return ox + u * W; }
  function Y(f) { return oy - f * Hh; }
  function axes(g, ylab, xlab) {
    el('line', { x1: ox, y1: oy, x2: ox + W, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g);
    el('line', { x1: ox, y1: oy, x2: ox, y2: oy - Hh - 10, stroke: C.ink, 'stroke-width': 1.5 }, g);
    T(g, ox - 6, oy - Hh - 24, ylab, { 'font-size': 14, fill: C.muted });
    T(g, ox + W, oy + 28, xlab, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g, ox - 8, oy + 5, '0', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    T(g, ox - 8, Y(1) + 5, '1', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
  }
  function path(f, u0, u1) {
    var d = '';
    for (var i = 0; i <= 60; i++) { var u = u0 + (u1 - u0) * i / 60; d += (i ? ' L' : 'M') + X(u).toFixed(1) + ',' + Y(f(u)).toFixed(1); }
    return d;
  }
  var EPS = 0.08;

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: model distribution and neighbourhood =====
    var g1 = S.g[0];
    axes(g1, '累積分布 ' + m('F') + '(' + m('v') + ')', '評価額 ' + m('v') + '（0〜1）');
    var bp = [], bl = [];
    for (var q = 0; q <= 40; q++) { var uq = q / 40; bp.push(X(uq).toFixed(1) + ',' + Y(Math.min(uq + 2 * EPS, 1)).toFixed(1)); bl.push(X(uq).toFixed(1) + ',' + Y(Math.max(uq - 2 * EPS, 0)).toFixed(1)); }
    S.band = el('path', { d: 'M' + bp.join(' L') + ' L' + bl.reverse().join(' L') + ' Z', fill: C.bsoft, opacity: 0 }, g1);
    el('path', { d: path(function (u) { return u; }, 0, 1), fill: 'none', stroke: C.b, 'stroke-width': 3 }, g1);
    T(g1, X(0.62), Y(0.56), m('F') + sub('0'), { 'font-size': 16, 'font-weight': 700, fill: C.b });
    var l1 = at(3.4, el('g', {}, g1));
    T(l1, X(0.08), Y(0.5), 'ε の近傍', { 'font-size': 14, fill: C.b, 'font-weight': 650 });
    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 160, '設定（2 節）', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 204, '・買い手は 1 人、1 単位を欲しい', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 234, '・評価額 ' + m('v') + ' ∈ [0, 1]、費用は 0', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 264, '・真の分布は ' + m('F') + sub('0') + ' の近傍のどれか', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 294, '・近さはプロホロフ距離で測る', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 340, m('F') + sub('0') + ' の最適な価格を ' + m('p') + sub('0') + ' とする', { 'font-size': 15, fill: C.muted });
    T(g1, 940, 520, '模式図（' + m('F') + sub('0') + ' は一様分布、帯は説明用）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: maximin =====
    var g2 = S.g[1];
    axes(g2, '売れる確率 1 − ' + m('F') + '(' + m('p') + ')', '価格 ' + m('p'));
    el('path', { d: path(function (u) { return 1 - u; }, 0, 1), fill: 'none', stroke: C.b, 'stroke-width': 2.4, 'stroke-dasharray': '7 5' }, g2);
    S.worst = el('path', { d: path(function (u) { return Math.max(1 - u - 2 * EPS, 0); }, 0, 1), fill: 'none', stroke: C.a, 'stroke-width': 3, opacity: 0 }, g2);
    S.p0 = el('line', { x1: X(0.5), y1: oy, x2: X(0.5), y2: Y(0.5), stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '4 4' }, g2);
    T(g2, X(0.5), oy + 48, m('p') + sub('0'), { 'font-size': 15, fill: C.b, 'text-anchor': 'middle', 'font-weight': 700 });
    var l2 = at(12.0, el('g', {}, g2));
    el('line', { x1: X(0.5 - EPS), y1: oy, x2: X(0.5 - EPS), y2: Y(0.5 - EPS), stroke: C.a, 'stroke-width': 2.4 }, l2);
    T(l2, X(0.5 - EPS) - 4, oy + 48, m('p') + sub('m'), { 'font-size': 15, fill: C.a, 'text-anchor': 'end', 'font-weight': 700 });
    T(l2, X(0.3), Y(0.12), '最悪の分布', { 'font-size': 14, fill: C.a, 'font-weight': 650 });
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 160, '最悪の場合の利益の最大化', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    T(p2, PX, 206, '最悪の分布（Proposition 1）', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 240, m('F') + sub('m') + '(' + m('v') + ') = min{' + m('F') + sub('0') + '(' + m('v') + ' + ε) + ε, 1}', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    T(p2, PX, 286, '最適なのは一つの決まった価格 ' + m('p') + sub('m'), { 'font-size': 15, fill: C.ink });
    T(p2, PX, 314, 'ε が小さいとき ' + m('p') + sub('m') + ' &lt; ' + m('p') + sub('0') + '（Proposition 2）', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 360, '一様分布なら ' + m('p') + sub('m') + ' = 1/2 − ε（解説者の計算）', { 'font-size': 14, fill: C.muted });
    T(g2, 940, 520, '模式図（' + m('F') + sub('0') + ' は一様分布、ε = 0.08）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: minimax regret randomized price =====
    var g3 = S.g[2];
    axes(g3, '価格の分布 σ(' + m('p') + ')', '価格 ' + m('p'));
    var A = 0.40, B = 0.50, Cc = 0.64;
    var d3 = 'M' + X(0) + ',' + oy + ' L' + X(A) + ',' + oy;
    for (var i = 1; i <= 30; i++) { var u = A + (B - A) * i / 30; d3 += ' L' + X(u).toFixed(1) + ',' + Y(Math.log(u / A)).toFixed(1); }
    for (var j = 0; j <= 30; j++) { var u2 = B + (Cc - B) * j / 30; d3 += ' L' + X(u2).toFixed(1) + ',' + Y(1 - Math.log(Cc / u2)).toFixed(1); }
    d3 += ' L' + X(1) + ',' + Y(1);
    S.rand = el('path', { d: d3, fill: 'none', stroke: C.b, 'stroke-width': 3, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1' }, g3);
    var l3 = at(20.0, el('g', {}, g3));
    [['a', A], ['b', B], ['c', Cc]].forEach(function (q) { T(l3, X(q[1]), oy + 48, m(q[0]), { 'font-size': 15, fill: C.b, 'text-anchor': 'middle', 'font-weight': 700 }); });
    T(l3, X(B) + 10, Y(0.48), '点の質量', { 'font-size': 13.5, fill: C.b, 'font-weight': 650 });
    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX, 160, '最大の後悔の最小化', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p3, PX, 204, '後悔 = 評価額 − 得た利益', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 250, 'ε が小さいときの最適な方策', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 280, '（Proposition 5）', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 318, 'σ(' + m('p') + ') = ln(' + m('p') + '/' + m('a') + ')　（' + m('a') + ' ≤ ' + m('p') + ' &lt; ' + m('b') + '）', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    T(p3, PX, 348, 'σ(' + m('p') + ') = 1 − ln(' + m('c') + '/' + m('p') + ')　（' + m('b') + ' ≤ ' + m('p') + ' ≤ ' + m('c') + '）', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    T(p3, PX, 392, 'ランダムな価格は量と支払いのメニューと同じ', { 'font-size': 14, fill: C.muted });
    T(g3, 940, 520, '模式図（' + m('a') + '、' + m('b') + '、' + m('c') + ' の値は説明用。式の形は論文による）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: comparison =====
    var g4 = S.g[3];
    var cols = [
      { x: 90, t: '最悪の場合の利益の最大化', c: C.a, bg: '#FCEBDF', r: ['一つの決まった価格', '不確実性がない場合より低い', '最悪の分布は評価額を下にずらす'] },
      { x: 490, t: '最大の後悔の最小化', c: C.b, bg: C.bsoft, r: ['ランダムな価格（メニュー）', '公刊版の抄録：価格は低くなる', '低い評価額の買い手に情報レント'] }
    ];
    cols.forEach(function (cl, k) {
      var g = at(24.6 + k * 1.6, el('g', {}, g4));
      el('rect', { x: cl.x, y: 110, width: 380, height: 300, rx: 14, fill: cl.bg, stroke: cl.c, 'stroke-width': 1.8 }, g);
      T(g, cl.x + 24, 150, cl.t, { 'font-size': 18, 'font-weight': 700, fill: cl.c });
      cl.r.forEach(function (s, i) { T(g, cl.x + 24, 210 + i * 56, '・' + s, { 'font-size': 16, fill: C.ink }); });
    });
    T(g4, 90, 452, 'どちらの方策の族も、論文の定義の意味で頑健（Proposition 3・8）', { 'font-size': 15, fill: C.ink });
    T(g4, 940, 520, '出典：討議論文 1527RR と公刊版の抄録', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: title card =====
    var g5 = S.g[4];
    var card = at(32.4, el('g', {}, g5));
    var boxes = [
      { x: 76, t: '不確実性', v: m('F') + sub('0') + ' の ε 近傍', col: C.ink, bg: '#F2F4F7' },
      { x: 356, t: '最悪の場合の利益', v: '決まった価格', col: C.a, bg: '#FCEBDF' },
      { x: 636, t: '最大の後悔', v: 'ランダムな価格', col: C.b, bg: C.bsoft }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card);
      T(card, b.x + 126, 148, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 196, b.v, { 'font-size': 21, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card);
    T(card, 76, 304, 'Journal of Economic Theory 146(6) · 2011', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card, 76, 352, 'Robust Monopoly Pricing', { 'font-size': 30, 'font-weight': 700, fill: C.ink });
    T(card, 76, 404, 'Dirk Bergemann · Karl Schlag', { 'font-size': 14.5, fill: C.muted });
    T(card, 76, 440, 'https://doi.org/10.1016/j.jet.2011.10.018', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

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

    S.band.setAttribute('opacity', seg(t, 2.4, 3.6).toFixed(3));
    S.worst.setAttribute('opacity', seg(t, 9.6, 11.0).toFixed(3));
    S.rand.setAttribute('stroke-dashoffset', (1 - seg(t, 17.4, 20.5)).toFixed(3));
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 30.5
  });
})();
