// =====================================================================
// teaser-scenes.js — Loh, Khandelwal, Regan & Little, Promotheus: An End-to-End Machine Learning
// Framework for Optimizing Markdown in Online Fashion E-commerce (arXiv 2207.01137 v2; KDD 2022),
// unofficial explainer. Player: teaser-engine.js.
// Scenes 1–3 are schematics (labelled 模式図). Scene 2 uses the cover-band example of Table 1,
// scene 4 the WAPE values of Table 2 (threshold 0.55), scene 5 the median uplifts of Table 5.
// Colours: orange = manual decisions, spurious correlation, infeasible depths; blue = Ithax / Promotheus.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '値下げでは、売れ行きの悪い在庫ほど深く割り引いて売り切りたい。', en: '' },
    { ja: '<span class="B">Ithax</span> は需要を推定せず、消化週数の区間と割引率の対応を目標に合うまで調整する。', en: '' },
    { ja: '<span class="B">Promotheus</span> は、割引率について単調な需要モデルで販売数を予測する。', en: '' },
    { ja: '予測が当たる割引率だけを候補に残し、<span class="A">外れやすい範囲</span>は使わない。', en: '' },
    { ja: 'オンラインのテストで、商品あたり利益の中央値は<span class="A">手作業</span>より大きく上がった。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 610;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== scene 1: cover = stock / weekly sales =====
    var g1 = S.g[0];
    var prods = [{ n: '商品 A', k: 100, s: 50 }, { n: '商品 B', k: 100, s: 10 }, { n: '商品 C', k: 100, s: 5 }, { n: '商品 D', k: 100, s: 1.5 }];
    S.cov = [];
    prods.forEach(function (p, i) {
      var y = 150 + i * 80;
      T(g1, 110, y + 26, p.n, { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
      el('rect', { x: 130, y: y, width: 200, height: 40, rx: 6, fill: C.panel }, g1);
      T(g1, 230, y + 26, '在庫 ' + p.k + '・週 ' + p.s + ' 個', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
      var c = p.k / p.s, w = Math.min(320, c * 4.2);
      var bar = el('rect', { x: 350, y: y + 6, width: 0, height: 28, rx: 5, fill: c > 20 ? C.a : C.gray }, g1);
      var lab = at(2.6 + i * 0.3, el('g', {}, g1));
      T(lab, 350 + w + 10, y + 27, Math.round(c) + ' 週', { 'font-size': 15, 'font-weight': 650, fill: c > 20 ? C.a : C.muted });
      S.cov.push({ r: bar, w: w });
    });
    T(g1, 350, 130, '消化週数（cover）＝ 在庫 ÷ 週の販売数', { 'font-size': 15, fill: C.muted });
    var p1 = at(4.6, el('g', {}, g1));
    T(p1, 480, 482, '週数が大きいほど売れ行きが悪く、値下げが必要', { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
    T(g1, 940, 520, '模式図（値は例）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 2: Ithax cover bands -> depths (Table 1) =====
    var g2 = S.g[1];
    var bands = [['0〜20', '0%', 0], ['20〜40', '15%', 1], ['40〜60', '30%', 1], ['60〜70', '50%', 1], ['70〜100', '75%', 1], ['100 超', '除外', 2]];
    T(g2, 60, 150, '消化週数', { 'font-size': 15, fill: C.muted });
    T(g2, 60, 250, '割引率', { 'font-size': 15, fill: C.muted });
    S.bandRects = [];
    bands.forEach(function (b, i) {
      var x = 60 + i * 84;
      var r = el('rect', { x: x, y: 165, width: 78, height: 50, rx: 8, fill: C.panel }, g2);
      T(g2, x + 39, 196, b[0], { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
      var d = el('rect', { x: x, y: 262, width: 78, height: 50, rx: 8, fill: '#fff', stroke: b[2] === 1 ? C.b : b[2] === 2 ? C.a : C.hair, 'stroke-width': 1.8 }, g2);
      T(g2, x + 39, 293, b[1], { 'font-size': 16, 'font-weight': 650, fill: b[2] === 1 ? C.b : b[2] === 2 ? C.a : C.muted, 'text-anchor': 'middle' });
      S.bandRects.push({ r: d, t0: 9.0 + i * 0.25 });
    });
    var p2 = at(11.0, el('g', {}, g2));
    T(p2, 60, 370, '目標', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    T(p2, 60, 400, '在庫価値 ' + m('V') + '*（販売量の代わり）', { 'font-size': 15, fill: C.ink });
    T(p2, 60, 426, '割引の深さ ' + m('M') + '*（利益の代わり）', { 'font-size': 15, fill: C.ink });
    S.slider = el('rect', { x: 60 + 4 * 84, y: 160, width: 78, height: 60, rx: 10, fill: 'none', stroke: C.b, 'stroke-width': 3 }, g2);
    var p2b = at(12.4, el('g', {}, g2));
    T(p2b, PX + 10, 380, m('M') + ' が深すぎ → 区間を狭める', { 'font-size': 15, fill: C.ink });
    T(p2b, PX + 10, 406, m('M') + ' が浅すぎ → 区間を広げる', { 'font-size': 15, fill: C.ink });
    T(p2b, PX + 10, 446, '25 回以内の反復で収束', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(g2, 940, 520, '区間と割引率は論文 Table 1 の例', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 3: monotone demand model =====
    var g3 = S.g[2];
    var X0 = 110, X1 = 500, Y0 = 430, Y1 = 150;
    el('line', { x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: X0, y1: Y0, x2: X0, y2: Y1, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, X1, Y0 + 30, '割引率 →', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g3, X0 - 6, Y1 - 12, '予測販売数', { 'font-size': 15, fill: C.muted });
    var bad = 'M110,250 C190,280 260,330 330,350 C390,365 450,355 500,370';
    S.bad = el('path', { d: bad, stroke: C.a, 'stroke-width': 3, fill: 'none', 'stroke-dasharray': '8 6' }, g3);
    var badLab = at(17.6, el('g', {}, g3));
    T(badLab, 130, 236, 'そのまま学習すると：深い割引ほど売れない？', { 'font-size': 14, fill: C.a });
    var curves = ['M110,400 C220,390 330,350 500,250', 'M110,380 C230,360 350,300 500,190', 'M110,410 C250,405 370,385 500,330'];
    S.good = curves.map(function (d) { return el('path', { d: d, stroke: C.b, 'stroke-width': 3, fill: 'none', 'stroke-dasharray': '600', 'stroke-dashoffset': '600' }, g3); });
    var p3 = at(19.6, el('g', {}, g3));
    T(p3, PX - 20, 170, 'log 販売数 = ' + m('f') + '(割引率, 特徴量)', { 'font-size': 17, fill: C.ink });
    T(p3, PX - 20, 214, 'lightgbm に割引率の単調制約', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    T(p3, PX - 20, 262, '全商品で、値下げすると', { 'font-size': 15, fill: C.ink });
    T(p3, PX - 20, 286, '予測販売数が減らなかった', { 'font-size': 15, fill: C.ink });
    T(p3, PX - 20, 334, 'WAPE ≈ 0.53', { 'font-size': 20, 'font-weight': 700, fill: C.b });
    T(p3, PX - 20, 362, '（回帰 ≈ 0.68、NN ≈ 0.71）', { 'font-size': 15, fill: C.muted });
    T(g3, 940, 520, '曲線は模式図、数値は論文 6.2 節', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 4: feasible region from WAPE (Table 2) =====
    var g4 = S.g[3];
    var W = [[0.57, 0.579, 0.397, 0.844], [0.460, 0.453, 0.474, 0.449], [0.458, 0.466, 0.496, 0.441], [0.450, 0.507, 0.505, 0.445],
             [0.496, 0.526, 0.540, 0.485], [0.505, 0.509, 0.566, 0.461], [0.641, 0.632, 0.626, 0.537]];
    var deps = ['0.2', '0.3', '0.4', '0.5', '0.6', '0.7', '0.8'];
    ['A', 'B', 'C', 'D'].forEach(function (g, j) { T(g4, 200 + j * 90, 120, 'グループ ' + g, { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }); });
    S.cells = [];
    W.forEach(function (row, i) {
      T(g4, 130, 157 + i * 44, deps[i], { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
      row.forEach(function (v, j) {
        var x = 158 + j * 90, y = 134 + i * 44;
        var r = el('rect', { x: x, y: y, width: 84, height: 38, rx: 6, fill: C.panel }, g4);
        T(g4, x + 42, y + 25, v === 0.57 ? '0.57' : v.toFixed(3), { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
        S.cells.push({ r: r, bad: v > 0.55 });
      });
    });
    T(g4, 130, 118, '割引率', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    var p4 = at(26.4, el('g', {}, g4));
    T(p4, PX, 170, '時系列の交差検証の WAPE', { 'font-size': 17, fill: C.ink });
    T(p4, PX, 220, '閾値 0.55 を超える組は', { 'font-size': 17, fill: C.a });
    T(p4, PX, 246, '候補から外す', { 'font-size': 17, fill: C.a });
    T(p4, PX, 310, '残った候補の中で', { 'font-size': 16, fill: C.ink });
    T(p4, PX, 336, '期待販売数 × 期待利益', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p4, PX, 362, 'が最大の割引率を選ぶ', { 'font-size': 16, fill: C.ink });
    T(g4, 940, 520, '値は論文 Table 2（割引率は任意の単位）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 5: online test (Table 5, median uplift vs manual) =====
    var g5 = S.g[4];
    var base = 420, sc = 2.6;
    el('line', { x1: 100, y1: base, x2: 560, y2: base, stroke: C.ink, 'stroke-width': 1.5 }, g5);
    S.b5 = [
      { x: 150, v: 0, col: C.a, lab: '手作業', val: '基準' },
      { x: 300, v: 79.3, col: C.b, lab: 'Ithax', val: '+79.3%' },
      { x: 450, v: 86.6, col: C.b, lab: 'Promotheus', val: '+86.6%' }
    ].map(function (b) {
      var r = el('rect', { x: b.x - 45, y: base, width: 90, height: 0, fill: b.col }, g5);
      el('rect', { x: b.x - 45, y: base - 6, width: 90, height: 6, fill: b.col }, g5);
      T(g5, b.x, base + 28, b.lab, { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
      var lg = el('g', {}, g5);
      T(lg, b.x, base - b.v * sc - 16, b.val, { 'font-size': 18, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      return { r: r, v: b.v, lg: lg };
    });
    var p5 = at(35.0, el('g', {}, g5));
    T(p5, PX, 170, '商品あたり利益の中央値', { 'font-size': 17, fill: C.ink });
    T(p5, PX, 196, '（手作業との比）', { 'font-size': 15, fill: C.muted });
    T(p5, PX, 250, '平均では +31.3% と +27.7%', { 'font-size': 16, fill: C.ink });
    T(p5, PX, 290, 'Promotheus ＞ Ithax も', { 'font-size': 16, fill: C.ink });
    T(p5, PX, 316, '中央値 +4.1%（p < 0.05）', { 'font-size': 16, fill: C.b });
    T(p5, PX, 370, 'ASOS で運用中', { 'font-size': 16, fill: C.muted });
    T(g5, 940, 520, '値は論文 Table 5（棒の高さは中央値の改善）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
    items.forEach(function (it) { it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.6)); });
    S.cov.forEach(function (c, i) { c.r.setAttribute('width', c.w * seg(t, 1.2 + i * 0.3, 2.6 + i * 0.3)); });
    S.bandRects.forEach(function (b) { b.r.setAttribute('opacity', 0.15 + 0.85 * seg(t, b.t0, b.t0 + 0.5)); });
    // band adjustment: the highlighted band slides back and forth like a binary search
    var k = seg(t, 12.4, 13.4) - 0.5 * seg(t, 13.6, 14.4) + 0.25 * seg(t, 14.6, 15.2);
    S.slider.setAttribute('x', 60 + 4 * 84 - 84 * k);
    S.slider.setAttribute('opacity', seg(t, 11.8, 12.3));
    S.bad.setAttribute('opacity', seg(t, 17.0, 17.6) * (1 - 0.75 * seg(t, 18.6, 19.4)));
    S.good.forEach(function (p, i) { p.setAttribute('stroke-dashoffset', String(600 * (1 - seg(t, 18.6 + i * 0.4, 19.8 + i * 0.4)))); });
    var f = seg(t, 25.0, 26.0);
    S.cells.forEach(function (c) { c.r.setAttribute('fill', c.bad ? H.mix(C.panel, '#FCEBDF', f) : H.mix(C.panel, C.bsoft, f)); });
    S.b5.forEach(function (b, i) {
      var h = b.v * 2.6 * seg(t, 33.0 + i * 0.3, 34.4 + i * 0.3);
      b.r.setAttribute('y', 420 - h); b.r.setAttribute('height', h);
      b.lg.setAttribute('opacity', seg(t, 34.2 + i * 0.3, 34.8 + i * 0.3));
    });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 37.5 });
})();
