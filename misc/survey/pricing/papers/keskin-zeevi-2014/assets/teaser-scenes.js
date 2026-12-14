// =====================================================================
// teaser-scenes.js — Keskin & Zeevi, Dynamic Pricing with an Unknown Demand
// Model: Asymptotically Optimal Semi-Myopic Policies (Operations Research
// 62(5), 2014). Player: ../../../assets/teaser-engine.js.
// Scenes 1-3 are schematics (labelled 模式図): the price paths are drawn by
// the explainer, not taken from the paper's figures. Scene 4 restates the
// regret orders of Theorems 1-4.
// Colours: orange = greedy ILS / incomplete learning / lower bounds,
//          blue   = semi-myopic policies (CILS etc.) and their upper bounds.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '需要は価格の一次式 <span class="B">D = α + βp + ε</span>。売り手は α と β を知らず、価格を付けて売れた量を見ながら学ぶ。', en: '' },
    { ja: '推定値で最適な価格をそのまま付ける<span class="A">貪欲な反復最小二乗（ILS）</span>は、価格が動かなくなり学習が止まることがある（不完全な学習）。', en: '' },
    { ja: '価格のばらつきの累積 <span class="B">J<sub>t</sub></span> が √t の速さで増えるように、貪欲な価格を少しだけずらす。これが<span class="B">半近視眼的な方策</span>である。', en: '' },
    { ja: 'regret の下界は <span class="A">√T</span>、条件を満たす方策は <span class="B">√T log T</span>。既存の価格での需要を知っていれば <span class="B">log T</span> まで下がる。', en: '' },
    { ja: '最適な方策は「推定値どおりの価格」と「十分な探索」の両方を満たす広い族として特徴づけられる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 620;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }

  // price-path axes shared by scenes 2 and 3
  var ox = 90, oy = 420, W = 460, Hh = 280;
  function axes(g, ylab, xlab) {
    el('line', { x1: ox, y1: oy, x2: ox + W, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g);
    el('line', { x1: ox, y1: oy, x2: ox, y2: oy - Hh - 10, stroke: C.ink, 'stroke-width': 1.5 }, g);
    T(g, ox - 6, oy - Hh - 22, ylab, { 'font-size': 14, fill: C.muted });
    T(g, ox + W, oy + 28, xlab || ('期 ' + m('t')), { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
  }
  var POPT = oy - 170;   // y of the optimal price (schematic)

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };
    var rnd = H.rng(7);

    // ===== Scene 1: linear demand with unknown parameters =====
    var g1 = S.g[0];
    axes(g1, '売れた量 ' + m('D'), '価格 ' + m('p'));
    S.pts = [];
    for (var i = 0; i < 26; i++) {
      var u = 0.08 + 0.84 * rnd(), y = oy - (250 - 190 * u) + (rnd() - 0.5) * 60;
      S.pts.push({ c: el('circle', { cx: ox + u * W, cy: y, r: 5, fill: C.gray }, g1), k: i / 26 });
    }
    S.line1 = el('line', { x1: ox + 10, y1: oy - 245, x2: ox + W - 10, y2: oy - 62, stroke: C.b, 'stroke-width': 3, opacity: 0 }, g1);
    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 160, '需要モデル（2 節）', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 214, m('D') + ' = α + β' + m('p') + ' + ε', { 'font-size': 30, 'font-weight': 700, fill: C.b });
    T(p1, PX, 262, '・α、β は未知（β &lt; 0）', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 292, '・雑音 ε は平均 0', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 322, '・' + m('T') + ' 期の販売で学ぶ', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 368, '複数商品では ' + m('D') + ' = ' + m('a') + ' + ' + m('Bp') + ' + ε', { 'font-size': 14.5, fill: C.muted });
    T(g1, 940, 520, '模式図（点は説明用）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: greedy ILS gets stuck =====
    var g2 = S.g[1];
    axes(g2, '付けた価格');
    el('line', { x1: ox, y1: POPT, x2: ox + W, y2: POPT, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '7 5' }, g2);
    T(g2, ox + W - 4, POPT - 10, '最適な価格', { 'font-size': 13.5, fill: C.b, 'text-anchor': 'end', 'font-weight': 650 });
    var d2 = '', N = 60;
    for (var k = 0; k <= N; k++) {
      var s = k / N, x = ox + s * W;
      var y2 = oy - 90 - 40 * Math.exp(-8 * s) * Math.cos(14 * s) - 20 * (1 - Math.exp(-6 * s));
      d2 += (k ? ' L' : 'M') + x.toFixed(1) + ',' + y2.toFixed(1);
    }
    S.greedy = el('path', { d: d2, fill: 'none', stroke: C.a, 'stroke-width': 3, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1' }, g2);
    var lab2 = at(12.0, el('g', {}, g2));
    T(lab2, ox + W - 4, oy - 126, '価格が動かず学習が止まる', { 'font-size': 14, fill: C.a, 'text-anchor': 'end', 'font-weight': 650 });
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 160, '貪欲な ILS', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    T(p2, PX, 204, '1. 最小二乗で α、β を推定', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 234, '2. 推定値で最適な価格を付ける', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 280, '価格が同じ値に留まると', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 306, '傾き β の情報が増えない', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 352, 'regret が ' + m('T') + ' に比例しうる', { 'font-size': 16, 'font-weight': 700, fill: C.a });
    T(g2, 940, 520, '模式図（価格の経路は説明用）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: CILS keeps prices dispersed =====
    var g3 = S.g[2];
    axes(g3, '付けた価格');
    el('line', { x1: ox, y1: POPT, x2: ox + W, y2: POPT, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '7 5', opacity: 0.6 }, g3);
    var d3 = '';
    for (var k3 = 0; k3 <= 40; k3++) {
      var s3 = k3 / 40, x3 = ox + s3 * W;
      var amp = 80 * Math.pow(k3 + 1, -0.25);
      var y3 = POPT + (k3 % 2 ? 1 : -1) * amp * 0.9 + 60 * Math.exp(-6 * s3);
      d3 += (k3 ? ' L' : 'M') + x3.toFixed(1) + ',' + y3.toFixed(1);
    }
    S.cils = el('path', { d: d3, fill: 'none', stroke: C.b, 'stroke-width': 2.4, 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1' }, g3);
    var lab3 = at(19.5, el('g', {}, g3));
    T(lab3, ox + W - 4, oy - 36, 'ずらす幅 κ' + m('t') + '<tspan baseline-shift="super" font-size="11">−1/4</tspan>', { 'font-size': 14, fill: C.b, 'text-anchor': 'end', 'font-weight': 650 });
    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX, 160, '制約つき ILS（CILS）', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p3, PX, 204, '貪欲な価格では価格が動かないときだけ', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 230, 'κ' + m('t') + '<tspan baseline-shift="super" font-size="11">−1/4</tspan> だけずらした価格を付ける', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 276, '価格のばらつき', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 312, m('J') + '<tspan baseline-shift="sub" font-size="12">' + m('t') + '</tspan> = Σ(' + m('p') + '<tspan baseline-shift="sub" font-size="12">' + m('s') + '</tspan> − ' + m('p̄') + '<tspan baseline-shift="sub" font-size="12">' + m('t') + '</tspan>)² ≥ κ₀√' + m('t'), { 'font-size': 19, 'font-weight': 700, fill: C.b });
    T(p3, PX, 352, 'を保ちつつ、貪欲な価格から', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 378, '離れすぎない（Theorem 2）', { 'font-size': 15, fill: C.ink });
    T(g3, 940, 520, '模式図（経路は説明用。条件は論文 3 節）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: regret orders =====
    var g4 = S.g[3];
    var rows = [
      { y: 120, t: '下界（任意の方策、Theorem 1）', v: 'Ω(√' + m('T') + ')', c: C.a, bg: '#FCEBDF' },
      { y: 222, t: '条件を満たす半近視眼的な方策（Theorem 2）', v: 'O(√' + m('T') + ' log ' + m('T') + ')', c: C.b, bg: C.bsoft },
      { y: 324, t: '既存の価格での需要を知る場合（Theorem 3・4）', v: 'Θ(log ' + m('T') + ')', c: C.b, bg: C.bsoft }
    ];
    rows.forEach(function (r, k) {
      var g = at(24.6 + k * 1.6, el('g', {}, g4));
      el('rect', { x: 90, y: r.y, width: 780, height: 84, rx: 12, fill: r.bg, stroke: r.c, 'stroke-width': 1.8 }, g);
      T(g, 116, r.y + 34, r.t, { 'font-size': 16, 'font-weight': 650, fill: r.c });
      T(g, 116, r.y + 66, '最悪の場合の regret のオーダー', { 'font-size': 13, fill: C.muted });
      T(g, 846, r.y + 54, r.v, { 'font-size': 28, 'font-weight': 700, fill: r.c, 'text-anchor': 'end' });
    });
    T(g4, 90, 452, '複数商品でも同じオーダー（Theorem 5〜8）', { 'font-size': 15, fill: C.ink });
    T(g4, 940, 520, '出典：論文の Theorem 1〜8', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: title card =====
    var g5 = S.g[4];
    var card = at(32.4, el('g', {}, g5));
    var boxes = [
      { x: 76, t: '貪欲な ILS', v: '学習が止まりうる', col: C.a, bg: '#FCEBDF' },
      { x: 356, t: '半近視眼的な方策', v: '√' + m('T') + ' log ' + m('T'), col: C.b, bg: C.bsoft },
      { x: 636, t: '既存の価格の情報あり', v: 'log ' + m('T'), col: C.b, bg: C.bsoft }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card);
      T(card, b.x + 126, 148, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 196, b.v, { 'font-size': 22, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card);
    T(card, 76, 304, 'Operations Research 62(5) · 2014', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card, 76, 344, 'Dynamic Pricing with an Unknown Demand Model:', { 'font-size': 24, 'font-weight': 700, fill: C.ink });
    T(card, 76, 376, 'Asymptotically Optimal Semi-Myopic Policies', { 'font-size': 24, 'font-weight': 700, fill: C.ink });
    T(card, 76, 420, 'N. Bora Keskin · Assaf Zeevi', { 'font-size': 14.5, fill: C.muted });
    T(card, 76, 456, 'https://doi.org/10.1287/opre.2014.1294', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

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

    // Scene 1: observations appear, then the fitted line
    S.pts.forEach(function (p) { p.c.setAttribute('opacity', seg(t, 1.5 + 3 * p.k, 1.8 + 3 * p.k).toFixed(3)); });
    S.line1.setAttribute('opacity', seg(t, 5.0, 6.0).toFixed(3));

    // Scene 2: greedy path draws
    S.greedy.setAttribute('stroke-dashoffset', (1 - seg(t, 8.8, 12.0)).toFixed(3));

    // Scene 3: CILS path draws
    S.cils.setAttribute('stroke-dashoffset', (1 - seg(t, 16.8, 20.5)).toFixed(3));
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
