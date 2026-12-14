// =====================================================================
// teaser-scenes.js — Dubé & Misra, Personalized Pricing and Consumer
// Welfare (J. Political Economy 131(1), 2023).
// Player: shared ../../../assets/teaser-engine.js.
// Scene 1: experiment design (10 price cells, Sec. IV). Scene 2: model
// schematic; price range and median from Sec. IV.C. Scene 3: revenue per
// consumer (Sec. IV.C). Scene 4: validation experiment (Sec. IV.E).
// Scene 5: consumer surplus and share of consumers with lower prices (Sec. V.A).
// Colours: orange = baseline / uniform price and consumer-surplus loss;
//          blue = personalized pricing.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '求人サービスの新規の小さな顧客企業 7,867 社に、<span class="A">従来の 99 ドル</span>と 19〜399 ドルの計 10 の月額料金を無作為に割り当てた。', en: '' },
    { ja: '登録時の属性から作った 133 個のダミーで<span class="B">価格への反応が顧客ごとに変わる</span>ロジットを推定し、個別価格を作る。', en: '' },
    { ja: '顧客あたりの売上は 99 ドルで 25.09 ドル、最適な一律価格で 39.01 ドル、<span class="B">個別価格で 46.57 ドル（一律より約 19% 増）</span>。', en: '' },
    { ja: '別の期間の実験でも、99 ドルに対し<span class="B">個別価格（上限 499 ドル）は利益を 84.4% 増やした</span>（一律 249 ドルは 67.74%）。', en: '' },
    { ja: '<span class="A">消費者余剰の合計は約 25% 減る</span>が、<span class="B">約 63% の顧客は一律価格より安くなる</span>。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 620;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };
    var rng = H.rng(7);

    // ===== Scene 1: randomized price cells =====
    var g1 = S.g[0];
    var prices = [19, 39, 59, 79, 99, 159, 199, 249, 299, 399];
    T(g1, 70, 120, '料金の画面で提示する月額（ドル）', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    S.s1Cells = [];
    prices.forEach(function (p, i) {
      var x = 70 + (i % 5) * 96, y = 140 + Math.floor(i / 5) * 70;
      var isCtl = p === 99;
      var r = el('rect', { x: x, y: y, width: 84, height: 54, rx: 8, fill: isCtl ? '#FCEBDF' : '#F8FAFC', stroke: isCtl ? C.a : C.hair, 'stroke-width': 1.6 }, g1);
      T(g1, x + 42, y + 34, (i === 0 || i === 9 || isCtl) ? String(p) : '…', { 'font-size': 18, 'font-weight': 700, fill: isCtl ? C.a : C.ink, 'text-anchor': 'middle' });
      S.s1Cells.push(r);
    });
    T(g1, 70, 310, '（19 と 399 の間の 9 つの試験価格。中間の値は省略）', { 'font-size': 13.5, fill: C.muted });
    S.s1Dots = [];
    for (var k = 0; k < 60; k++) {
      var d = el('circle', { cx: 70 + rng() * 470, cy: 360 + rng() * 90, r: 4.5, fill: C.gray }, g1);
      S.s1Dots.push({ d: d, c: Math.floor(rng() * 10) });
    }
    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 150, '実験 1（2015 年 8〜9 月）', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 190, '1〜3 人を採用する小さな企業', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 218, '7,867 社に無作為に割り当て', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 266, '対照：従来の 99 ドル', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(p1, PX, 312, '価格の効果を交絡なしで', { 'font-size': 14.5, fill: C.muted });
    T(p1, PX, 336, '識別できる', { 'font-size': 14.5, fill: C.muted });
    T(g1, 940, 520, '模式図（割り当ては説明用）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: heterogeneous logit and price distribution =====
    var g2 = S.g[1];
    var ox = 80, oy = 420;
    el('line', { x1: ox, y1: oy, x2: 540, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, 540, oy + 48, '個別価格（ドル、対数目盛の模式）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    function LX(p) { return ox + (Math.log(p) - Math.log(100)) / (Math.log(7000) - Math.log(100)) * 450; }
    [126, 277, 499, 6292].forEach(function (p) {
      el('line', { x1: LX(p), y1: oy, x2: LX(p), y2: oy + 6, stroke: C.ink }, g2);
    });
    T(g2, LX(126), oy + 22, '126', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    T(g2, LX(499), oy + 22, '499', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    T(g2, LX(6292), oy + 22, '6,292', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    S.s2Bars = [];
    var hist = [0.55, 0.9, 1.0, 0.8, 0.55, 0.35, 0.22, 0.14, 0.09, 0.06, 0.04, 0.03, 0.02, 0.015];
    var bw = (LX(6292) - LX(126)) / hist.length;
    hist.forEach(function (h, i) {
      var r = el('rect', { x: LX(126) + i * bw + 1, y: oy, width: bw - 2, height: 0, rx: 2, fill: C.b, opacity: 0.85 }, g2);
      S.s2Bars.push({ r: r, h: h * 220 });
    });
    var med = at(12.0, el('g', {}, g2));
    el('line', { x1: LX(277), y1: oy - 250, x2: LX(277), y2: oy, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, med);
    T(med, LX(277) + 6, oy - 236, '中央値 277', { 'font-size': 14, 'font-weight': 700, fill: C.ink });
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 150, '異質な価格反応のロジット', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p2, PX, 192, '切片 ' + m('a') + '(' + m('x') + ') と価格係数 ' + m('b') + '(' + m('x') + ')', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 220, 'に 133 個のダミー', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 260, '重みつき尤度ブートストラップ', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 288, 'の LASSO で事後分布', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 336, '事後の期待利益を最大化', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(p2, PX, 380, '個別価格 126〜6,292 ドル', { 'font-size': 14.5, fill: C.muted });
    T(g2, 940, 520, '分布の形は模式図（範囲と中央値は 4 節 C）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: revenue per consumer =====
    var g3 = S.g[2];
    var b3 = [['99 ドル', 25.09, C.a], ['一律 327 ドル', 39.01, C.gray], ['個別価格', 46.57, C.b], ['個別（上限 499）', 42.21, '#93B4F5']];
    var base3 = 420;
    el('line', { x1: 70, y1: base3, x2: 560, y2: base3, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, 70, 120, '顧客あたりの売上（ドル、実験 1 のモデル）', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    S.s3 = [];
    b3.forEach(function (b, i) {
      var x = 90 + i * 118;
      var r = el('rect', { x: x, y: base3, width: 86, height: 0, rx: 4, fill: b[2] }, g3);
      var v = el('text', { x: x + 43, y: base3 - 8, 'font-size': 17, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' }, g3);
      v.textContent = b[1].toFixed(2);
      T(g3, x + 43, base3 + 26, b[0], { 'font-size': 13.5, fill: C.ink, 'text-anchor': 'middle' });
      S.s3.push({ r: r, v: v, h: b[1] * 5.6, i: i });
    });
    var p3 = at(19.0, el('g', {}, g3));
    T(p3, PX + 10, 170, '一律価格でも', { 'font-size': 15, fill: C.ink });
    T(p3, PX + 10, 204, '99 ドル比 +55% 超', { 'font-size': 22, 'font-weight': 700, fill: C.ink });
    T(p3, PX + 10, 256, '個別価格は', { 'font-size': 15, fill: C.ink });
    T(p3, PX + 10, 290, '一律比 +19%', { 'font-size': 24, 'font-weight': 700, fill: C.b });
    T(p3, PX + 10, 322, '99 ドル比 +86%', { 'font-size': 17, 'font-weight': 650, fill: C.b });

    // ===== Scene 4: validation =====
    var g4 = S.g[3];
    var b4 = [['99 ドル', 22.57, 25.50, C.a], ['一律 249 ドル', 37.79, 38.37, C.gray], ['個別価格', 41.59, 41.05, C.b]];
    var base4 = 420;
    el('line', { x1: 70, y1: base4, x2: 520, y2: base4, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    T(g4, 70, 120, '実験 2：実現した顧客あたりの売上（ドル）', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    S.s4 = [];
    b4.forEach(function (b, i) {
      var x = 100 + i * 140;
      var r = el('rect', { x: x, y: base4, width: 90, height: 0, rx: 4, fill: b[3] }, g4);
      var v = el('text', { x: x + 45, y: base4 - 8, 'font-size': 17, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' }, g4);
      v.textContent = b[1].toFixed(2);
      var pr = el('line', { x1: x - 6, x2: x + 96, y1: base4 - b[2] * 6.2, y2: base4 - b[2] * 6.2, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '5 3', opacity: 0 }, g4);
      T(g4, x + 45, base4 + 26, b[0], { 'font-size': 13.5, fill: C.ink, 'text-anchor': 'middle' });
      S.s4.push({ r: r, v: v, pr: pr, h: b[1] * 6.2, i: i });
    });
    T(g4, 70, 470, '破線 = 実験前の予測（25.50 / 38.37 / 41.05）', { 'font-size': 13.5, fill: C.muted });
    var p4 = at(26.5, el('g', {}, g4));
    T(p4, PX, 150, '実験 2（2015 年 10〜11 月）', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    T(p4, PX, 178, 'starters 5,315 社', { 'font-size': 14.5, fill: C.muted });
    T(p4, PX, 230, '99 ドルに対する利益の増加', { 'font-size': 15, fill: C.ink });
    T(p4, PX, 270, '個別 +84.4%', { 'font-size': 26, 'font-weight': 700, fill: C.b });
    T(p4, PX, 304, '一律 249 ドル +67.74%', { 'font-size': 16, 'font-weight': 650, fill: C.muted });
    T(p4, PX, 350, '個別と一律の差は ' + m('p') + ' = 0.069', { 'font-size': 14.5, fill: C.muted });

    // ===== Scene 5: welfare =====
    var g5 = S.g[4];
    T(g5, 70, 120, '消費者余剰の合計（最適な一律価格との比較）', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    S.s5a = el('rect', { x: 80, y: 150, width: 0, height: 46, rx: 4, fill: C.gray }, g5);
    S.s5b = el('rect', { x: 80, y: 214, width: 0, height: 46, rx: 4, fill: C.a }, g5);
    S.s5at = at(33.2, el('g', {}, g5));
    T(S.s5at, 80 + 94.78 * 4.4 + 10, 180, '一律 94.78', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    S.s5bt = at(34.0, el('g', {}, g5));
    T(S.s5bt, 80 + 71.41 * 4.4 + 10, 244, '個別 71.41（−25%）', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    T(g5, 70, 320, '一律 327 ドルより安い個別価格になる顧客', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    S.s5p = [];
    for (var q = 0; q < 100; q++) {
      var c = el('rect', { x: 80 + (q % 25) * 18, y: 340 + Math.floor(q / 25) * 18, width: 14, height: 14, rx: 2, fill: '#F2F4F7' }, g5);
      S.s5p.push(c);
    }
    var p5 = at(35.0, el('g', {}, g5));
    T(p5, PX, 150, 'Dubé &amp; Misra', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    T(p5, PX, 176, 'JPE 2023', { 'font-size': 15, fill: C.muted });
    T(p5, PX, 230, '約 63% が安くなる', { 'font-size': 22, 'font-weight': 700, fill: C.b });
    T(p5, PX, 276, '不平等を嫌う厚生の基準', { 'font-size': 15, fill: C.ink });
    T(p5, PX, 302, '（調和平均・幾何平均）では', { 'font-size': 15, fill: C.ink });
    T(p5, PX, 328, '個別価格が好まれる', { 'font-size': 15, 'font-weight': 650, fill: C.b });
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

    // Scene 1: dots take cell colours
    S.s1Dots.forEach(function (d, k) {
      var on = t >= 2.0 + k * 0.06;
      d.d.setAttribute('fill', on ? (d.c === 4 ? C.a : C.muted) : C.gray);
      d.d.setAttribute('opacity', on ? 1 : 0.4);
    });

    S.s2Bars.forEach(function (b, k) {
      var h = b.h * seg(t, 9.5 + k * 0.12, 10.5 + k * 0.12);
      b.r.setAttribute('y', (420 - h).toFixed(1));
      b.r.setAttribute('height', h.toFixed(1));
    });

    S.s3.forEach(function (b) {
      var h = b.h * seg(t, 17.0 + b.i * 0.6, 18.2 + b.i * 0.6);
      b.r.setAttribute('y', (420 - h).toFixed(1));
      b.r.setAttribute('height', h.toFixed(1));
      b.v.setAttribute('y', (412 - h).toFixed(1));
      b.v.setAttribute('opacity', seg(t, 17.8 + b.i * 0.6, 18.3 + b.i * 0.6).toFixed(3));
    });

    S.s4.forEach(function (b) {
      var h = b.h * seg(t, 25.0 + b.i * 0.6, 26.2 + b.i * 0.6);
      b.r.setAttribute('y', (420 - h).toFixed(1));
      b.r.setAttribute('height', h.toFixed(1));
      b.v.setAttribute('y', (412 - h).toFixed(1));
      b.v.setAttribute('opacity', seg(t, 25.8 + b.i * 0.6, 26.3 + b.i * 0.6).toFixed(3));
      b.pr.setAttribute('opacity', seg(t, 28.0, 28.6).toFixed(3));
    });

    S.s5a.setAttribute('width', (94.78 * 4.4 * seg(t, 32.4, 33.4)).toFixed(1));
    S.s5b.setAttribute('width', (71.41 * 4.4 * seg(t, 33.2, 34.2)).toFixed(1));
    S.s5p.forEach(function (c, q) {
      var on = q < 63 && t >= 34.6 + q * 0.02;
      c.setAttribute('fill', on ? C.b : '#F2F4F7');
    });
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
