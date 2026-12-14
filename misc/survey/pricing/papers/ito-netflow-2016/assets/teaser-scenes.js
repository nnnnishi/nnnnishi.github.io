// =====================================================================
// teaser-scenes.js — Ito & Fujimaki, Large-Scale Price Optimization via
// Network Flow (NIPS 2016), unofficial explainer.
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–4 are schematics (labelled 模式図). Scene 5 shows the values of
// Table 2 (beer, 50 products x 20 days) and the title card.
// Colours: orange = NP-hard general BQP, complementary pairs, QPBO;
//          blue   = substitute-goods property, min-cut, proposed method.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '多数の商品の価格を候補から選ぶと、粗利の最大化は<span class="A">NP 困難な二値二次計画</span>になる。', en: '' },
    { ja: 'ほかの商品の値上げで自分の需要が減らない<span class="B">代替財の性質</span>があれば、粗利は優モジュラになる。', en: '' },
    { ja: 'そのとき問題は<span class="B">最小 s-t カット</span>に書き直せ、厳密な最適解が多項式時間で求まる。', en: '' },
    { ja: '<span class="A">補完財の組</span>が混じっても、最小カットを繰り返す緩和で近似解と<span class="B">最適値の上界</span>が出る。', en: '' },
    { ja: 'ビール 50 商品 × 20 日の 1,000 個の価格を <span class="B">36 秒</span>で決め、上界まで 1% 未満の解を得た。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 620;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sub(b, s) { return m(b) + '<tspan baseline-shift="sub" font-size="12">' + m(s) + '</tspan>'; }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: price candidates -> BQP, combinatorial explosion =====
    var g1 = S.g[0];
    S.s1 = [];
    var pick = [2, 0, 3, 1, 4, 2, 1];
    for (var r = 0; r < 7; r++) {
      T(g1, 100, 140 + r * 46, '商品 ' + (r + 1), { 'font-size': 14, fill: C.ink, 'text-anchor': 'end' });
      for (var k = 0; k < 5; k++) {
        var c = el('rect', { x: 116 + k * 72, y: 118 + r * 46, width: 62, height: 32, rx: 7, fill: C.panel }, g1);
        S.s1.push({ r: c, on: pick[r] === k, t0: 1.6 + r * 0.5 });
      }
    }
    ['候補 1', '候補 2', '候補 3', '候補 4', '候補 5'].forEach(function (s, k) {
      T(g1, 147 + k * 72, 104, s, { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    });
    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 150, '各行で価格を 1 つ選ぶ', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 190, '粗利は選択の二次式', { 'font-size': 16, fill: C.ink });
    T(p1, PX, 218, '（交差効果の項が組の積になる）', { 'font-size': 14.5, fill: C.muted });
    var p1b = at(4.6, el('g', {}, g1));
    T(p1b, PX, 290, '組合せは', { 'font-size': 16, fill: C.ink });
    T(p1b, PX, 340, m('K') + '<tspan dy="-14" font-size="22">' + m('M') + '</tspan><tspan dy="14"> 通り</tspan>', { 'font-size': 40, 'font-weight': 700, fill: C.a });
    T(p1b, PX, 380, '一般には NP 困難', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: substitute-goods property =====
    var g2 = S.g[1];
    var ox = 110, oy = 400, w = 380, h = 250;
    el('line', { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: ox, y1: oy, x2: ox, y2: oy - h, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, ox + w, oy + 30, '商品 B の価格 ' + sub('p', 'B'), { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'end' });
    T(g2, ox - 6, oy - h - 14, '商品 A の需要への効果 ' + sub('f', 'AB'), { 'font-size': 14.5, fill: C.muted });
    S.s2Sub = el('path', { d: 'M' + ox + ',' + (oy - 50) + ' C' + (ox + 120) + ',' + (oy - 70) + ' ' + (ox + 240) + ',' + (oy - 150) + ' ' + (ox + w) + ',' + (oy - 220), fill: 'none', stroke: C.b, 'stroke-width': 4, 'stroke-dasharray': 600, 'stroke-dashoffset': 600 }, g2);
    S.s2Comp = el('path', { d: 'M' + ox + ',' + (oy - 200) + ' C' + (ox + 140) + ',' + (oy - 170) + ' ' + (ox + 260) + ',' + (oy - 90) + ' ' + (ox + w) + ',' + (oy - 60), fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '8 6', opacity: 0 }, g2);
    var lb2 = at(10.5, el('g', {}, g2));
    T(lb2, ox + w - 10, oy - 228, '代替財：単調非減少', { 'font-size': 14.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'end' });
    var lb2b = at(12.8, el('g', {}, g2));
    T(lb2b, ox + w - 10, oy - 44, '補完財：減少', { 'font-size': 14.5, 'font-weight': 700, fill: C.a, 'text-anchor': 'end' });
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 150, '代替財の性質（Definition 1）', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    T(p2, PX, 190, 'ほかの商品の価格の効果 ' + sub('f', 'ij') + ' が', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 216, 'すべて単調非減少', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 242, '（相手の値上げで需要が減らない）', { 'font-size': 14, fill: C.muted });
    var p2b = at(11.8, el('g', {}, g2));
    T(p2b, PX, 300, 'すべての商品で成り立てば', { 'font-size': 15, fill: C.ink });
    T(p2b, PX, 338, '粗利は優モジュラ', { 'font-size': 24, 'font-weight': 700, fill: C.b });
    T(p2b, PX, 368, '（Proposition 2）', { 'font-size': 14, fill: C.muted });
    T(g2, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: min s-t cut =====
    var g3 = S.g[2];
    el('circle', { cx: 80, cy: 290, r: 24, fill: C.ink }, g3);
    T(g3, 80, 297, 's', { 'font-size': 18, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });
    el('circle', { cx: 540, cy: 290, r: 24, fill: C.ink }, g3);
    T(g3, 540, 297, 't', { 'font-size': 18, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });
    var cols = [170, 260, 350, 440], ys = [160, 225, 290, 355, 420];
    cols.forEach(function (cx, ci) {
      T(g3, cx, 130, '商品 ' + (ci + 1), { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });
      for (var j = 0; j < 4; j++) el('line', { x1: cx, y1: ys[j] + 11, x2: cx, y2: ys[j + 1] - 11, stroke: C.ink, 'stroke-width': 2.4 }, g3);
      ys.forEach(function (y) { el('circle', { cx: cx, cy: y, r: 11, fill: C.panel, stroke: C.muted, 'stroke-width': 1.3 }, g3); });
    });
    var cr = at(17.0, el('g', {}, g3));
    [[0, 1, 1, 2], [1, 2, 3, 2], [2, 3, 2, 1], [0, 1, 3, 3]].forEach(function (e) {
      el('line', { x1: cols[e[0]] + 11, y1: ys[e[2]], x2: cols[e[1]] - 11, y2: ys[e[3]], stroke: C.b, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, cr);
    });
    S.s3Cut = el('path', { d: 'M130,200 C160,200 175,250 215,255 C245,258 245,190 305,190 C335,190 345,320 395,320 C430,320 430,385 480,385', fill: 'none', stroke: C.b, 'stroke-width': 4, 'stroke-dasharray': 520, 'stroke-dashoffset': 520 }, g3);
    var p3 = at(17.5, el('g', {}, g3));
    T(p3, PX, 150, '最小 s-t カット', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p3, PX, 190, '・カットが列を横切る位置 = 価格', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 218, '・列の中の太線は重み ∞', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 242, '　（1 商品に 1 つの価格）', { 'font-size': 14.5, fill: C.muted });
    T(p3, PX, 270, '・破線は交差効果（重み ≥ 0）', { 'font-size': 14.5, fill: C.b });
    var p3b = at(20.5, el('g', {}, g3));
    T(p3b, PX, 330, '最大流を 1 回解けば', { 'font-size': 16, fill: C.ink });
    T(p3b, PX, 366, '厳密な最適解', { 'font-size': 26, 'font-weight': 700, fill: C.b });
    T(g3, 940, 520, '模式図（グラフの形は簡略化）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: general case — relaxation with Gamma =====
    var g4 = S.g[3];
    var ox4 = 100, oy4 = 420, w4 = 400, h4 = 260;
    el('line', { x1: ox4, y1: oy4, x2: ox4 + w4, y2: oy4, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: ox4, y1: oy4, x2: ox4, y2: oy4 - h4, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    T(g4, ox4 + w4, oy4 + 30, '反復（' + m('Γ') + ' の更新）', { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'end' });
    T(g4, ox4 - 6, oy4 - h4 - 14, '粗利', { 'font-size': 14.5, fill: C.muted });
    var optY = oy4 - 170;
    el('line', { x1: ox4, y1: optY, x2: ox4 + w4, y2: optY, stroke: C.ink, 'stroke-width': 1.2, 'stroke-dasharray': '3 4' }, g4);
    T(g4, ox4 + 10, optY - 8, '真の最適値', { 'font-size': 13, fill: C.ink });
    S.s4Up = el('path', { d: '', fill: 'none', stroke: C.b, 'stroke-width': 3.2 }, g4);
    S.s4Lo = el('path', { d: '', fill: 'none', stroke: C.a, 'stroke-width': 3.2 }, g4);
    S.s4ox = ox4; S.s4oy = oy4; S.s4w = w4; S.s4opt = optY;
    var lb4 = at(26.0, el('g', {}, g4));
    T(lb4, ox4 + 20, oy4 - h4 + 8, '上界（緩和の最適値）', { 'font-size': 14, 'font-weight': 700, fill: C.b });
    T(lb4, ox4 + 20, oy4 - 24, '近似解の粗利', { 'font-size': 14, 'font-weight': 700, fill: C.a });
    var p4 = at(25.0, el('g', {}, g4));
    T(p4, PX, 150, '補完財の組を含む一般の場合', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    T(p4, PX, 190, '扱いにくい部分を ' + m('Γ') + ' ∈ [0, 1] で', { 'font-size': 15, fill: C.ink });
    T(p4, PX, 216, '一次式に置き換える', { 'font-size': 15, fill: C.ink });
    T(p4, PX, 252, '・' + m('Γ') + ' を固定すれば最小カット', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 280, '・' + m('Γ') + ' は近接勾配法で更新', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 330, '近似解 ≤ 最適値 ≤ 上界', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p4, PX, 360, '差を見れば解の良さが分かる', { 'font-size': 14.5, fill: C.muted });
    T(g4, 940, 520, '模式図（曲線の形は例）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: beer experiment (Table 2) + title card =====
    var g5 = S.g[4];
    var r5 = at(32.3, el('g', {}, g5));
    T(r5, 76, 96, 'ビール 50 商品 × 20 日（1,000 個の価格）・論文 Table 2', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    T(r5, 76, 128, '計算時間', { 'font-size': 14, fill: C.muted });
    S.s5T = [
      { v: 36, lab: '提案法 36 秒', col: C.b, y: 140 },
      { v: 964, lab: 'QPBO 964 秒', col: C.a, y: 172 }
    ].map(function (d) {
      var r = el('rect', { x: 76, y: d.y, width: 0, height: 22, rx: 4, fill: d.col }, r5);
      var lx = d.v > 500 ? 84 : 76 + d.v / 964 * 300 + 8;
      T(r5, lx, d.y + 16, d.lab, { 'font-size': 13.5, 'font-weight': 650, fill: d.v > 500 ? '#FFFFFF' : d.col });
      return { r: r, w: d.v / 964 * 300 };
    });
    T(r5, 76, 222, 'QPBOI と SDP 緩和は 8 時間で終わらず', { 'font-size': 13, fill: C.muted });
    T(r5, 470, 128, '推定した粗利', { 'font-size': 14, fill: C.muted });
    S.s5P = [
      { v: 1403700, lab: '実際の価格 1,403,700', col: C.gray },
      { v: 1883252, lab: '提案法 1,883,252', col: C.b },
      { v: 1245568, lab: 'QPBO 1,245,568', col: C.a }
    ].map(function (d, i) {
      var y = 140 + i * 30;
      var r = el('rect', { x: 470, y: y, width: 0, height: 22, rx: 4, fill: d.col }, r5);
      T(r5, 476, y + 16, d.lab, { 'font-size': 13, 'font-weight': 650, fill: i === 0 ? C.ink : '#FFFFFF' });
      return { r: r, w: d.v / 2000000 * 420 };
    });
    var ubx = 470 + 1897393 / 2000000 * 420;
    el('line', { x1: ubx, y1: 134, x2: ubx, y2: 232, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, r5);
    T(r5, ubx, 250, '上界 1,897,393', { 'font-size': 12.5, fill: C.ink, 'text-anchor': 'end' });

    var card5 = at(34.2, el('g', {}, g5));
    el('line', { x1: 76, y1: 282, x2: 888, y2: 282, stroke: C.hair, 'stroke-width': 1.5 }, card5);
    T(card5, 76, 322, 'NeurIPS (NIPS) 2016', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card5, 76, 366, 'Large-Scale Price Optimization via Network Flow', { 'font-size': 28, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 410, 'Shinji Ito · Ryohei Fujimaki（NEC Corporation）', { 'font-size': 15, fill: C.muted });
    T(card5, 76, 446, '粗利は推定した需要の式で計算した値（実際の販売結果ではない）', { 'font-size': 14, fill: C.muted });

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

    // Scene 1: chosen candidates light up row by row
    S.s1.forEach(function (c) {
      var k = c.on ? seg(t, c.t0, c.t0 + 0.4) : 0;
      c.r.setAttribute('fill', k > 0.5 ? C.b : C.panel);
    });

    // Scene 2: draw the substitute curve, then the complementary counter-example
    S.s2Sub.setAttribute('stroke-dashoffset', (600 * (1 - seg(t, 9.2, 11.2))).toFixed(1));
    S.s2Comp.setAttribute('opacity', seg(t, 12.2, 12.9).toFixed(3));

    // Scene 3: draw the cut
    S.s3Cut.setAttribute('stroke-dashoffset', (520 * (1 - seg(t, 18.5, 21.0))).toFixed(1));

    // Scene 4: upper bound decreasing and solution value increasing toward the optimum (schematic)
    var k4 = seg(t, 25.4, 30.0);
    var n = 40, up = [], lo = [];
    for (var j = 0; j <= n; j++) {
      var u = j / n;
      if (u > k4 + 1e-9) break;
      var x = S.s4ox + 10 + u * (S.s4w - 20);
      var yu = S.s4opt - 70 * Math.exp(-4.2 * u) - 6;
      var yl = S.s4opt + 120 * Math.exp(-3.6 * u) + 8;
      up.push((j ? 'L' : 'M') + x.toFixed(1) + ',' + yu.toFixed(1));
      lo.push((j ? 'L' : 'M') + x.toFixed(1) + ',' + yl.toFixed(1));
    }
    S.s4Up.setAttribute('d', up.length > 1 ? up.join(' ') : 'M0,0');
    S.s4Lo.setAttribute('d', lo.length > 1 ? lo.join(' ') : 'M0,0');

    // Scene 5: bars grow
    S.s5T.forEach(function (d, i) { d.r.setAttribute('width', (d.w * seg(t, 32.6 + i * 0.3, 33.6 + i * 0.3)).toFixed(1)); });
    S.s5P.forEach(function (d, i) { d.r.setAttribute('width', (d.w * seg(t, 32.8 + i * 0.3, 33.8 + i * 0.3)).toFixed(1)); });
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 38.5
  });
})();
