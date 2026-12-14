// =====================================================================
// teaser-scenes.js — Biggs, Sun & Ettl, Model Distillation for Revenue
// Optimization: Interpretable Personalized Pricing (ICML 2021, arXiv:2007.01903).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1 and 3 are schematics (labelled 模式図). Scene 2 uses the toy example
// of Appendix 1 (valuations 10 and 12). Scene 4 shows the mean revenues of
// Table 1 (synthetic datasets 1-6). Scene 5 summarises Theorem 1 and the
// Dunnhumby results (Sec. 4.3) with the title card.
// Colours: orange = black-box / naive distillation / existing prescriptive trees,
//          blue   = prescriptive student tree (SPT).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '予測モデルで顧客ごとに価格を最適化すると、<span class="A">特徴量ごとに違う価格が出るブラックボックスの方策</span>になり、確かめにくい。', en: '' },
    { ja: '最適価格を回帰木で近似する素朴な蒸留では、<span class="A">平均の価格 11 で収益 5.5</span>。収益を直接最大にすれば<span class="B">価格 10 で収益 10</span>になる。', en: '' },
    { ja: '<span class="B">処方的な生徒の木（SPT）</span>は、教師モデルが予測する収益の合計が最大になる分割を選び、葉ごとに1つの価格を付ける。', en: '' },
    { ja: '合成データ 6 種のすべてで、<span class="B">SPT の平均収益</span>が <span class="A">personalization tree と causal tree</span> を上回った。', en: '' },
    { ja: '近似誤差と教師の推定誤差に分ける上界を示し、食料品データでは予測収益がイチゴで 67%、牛乳で 22% 増えた。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 620;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }

  // Table 1 mean revenues: [optimal, PT, CT, SPT]
  var TAB = [
    [3.28, 3.07, 3.13, 3.19], [2.94, 1.75, 1.70, 2.14], [3.42, 3.20, 3.21, 3.34],
    [3.49, 3.13, 3.24, 3.36], [3.35, 3.11, 3.06, 3.26], [2.58, 2.01, 2.12, 2.40]
  ];

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };
    var rnd = H.rng(7);

    // ===== Scene 1: black-box personalised prices =====
    var g1 = S.g[0];
    el('rect', { x: 70, y: 110, width: 470, height: 330, rx: 14, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.5 }, g1);
    T(g1, 90, 140, '顧客の特徴量の空間', { 'font-size': 15, fill: C.muted });
    S.s1 = [];
    for (var i = 0; i < 28; i++) {
      var x = 100 + rnd() * 400, y = 165 + rnd() * 250;
      var price = (1.29 + Math.round(rnd() * 22) / 10).toFixed(2);
      var g = el('g', {}, g1);
      el('circle', { cx: x, cy: y, r: 5, fill: C.a }, g);
      T(g, x + 8, y + 5, '$' + price, { 'font-size': 12, fill: C.a });
      S.s1.push({ g: g, k: i });
    }
    var p1 = at(1.2, el('g', {}, g1));
    T(p1, PX, 160, 'ブラックボックスの個別価格', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    T(p1, PX, 200, m('τ') + '*(' + m('x') + ') = argmax ' + m('p') + ' f̂(' + m('x') + ', ' + m('p') + ')', { 'font-size': 16, fill: C.ink });
    T(p1, PX, 250, '・特徴量ごとに価格が違いうる', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 280, '・価格が妥当か、公平かを', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 304, '　確かめにくい', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 334, '・実装も面倒', { 'font-size': 15, fill: C.ink });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: toy example =====
    var g2 = S.g[1];
    var ox = 110, oy = 430, sc = 26;
    el('line', { x1: ox, y1: oy, x2: 560, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: ox, y1: oy, x2: ox, y2: 110, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, ox - 10, 104, '期待収益', { 'font-size': 14, fill: C.muted });
    [0, 5, 10].forEach(function (v) {
      T(g2, ox - 10, oy - v * sc + 5, String(v), { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
      el('line', { x1: ox, y1: oy - v * sc, x2: 560, y2: oy - v * sc, stroke: C.hair, 'stroke-width': 1 }, g2);
    });
    S.bA = el('rect', { x: 170, y: oy, width: 110, height: 0, rx: 6, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, g2);
    S.bB = el('rect', { x: 380, y: oy, width: 110, height: 0, rx: 6, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, g2);
    T(g2, 225, oy + 26, '価格 11（回帰木）', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle', 'font-weight': 650 });
    T(g2, 435, oy + 26, '価格 10（収益最大）', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle', 'font-weight': 650 });
    S.vA = at(11.2, el('g', {}, g2));
    T(S.vA, 225, oy - 5.5 * sc - 12, '5.5', { 'font-size': 22, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    S.vB = at(12.6, el('g', {}, g2));
    T(S.vB, 435, oy - 10 * sc - 12, '10', { 'font-size': 22, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 150, '補遺の例（価格は1つだけ）', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    T(p2, PX, 190, '評価額 10 と 12 の顧客が半数ずつ', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 236, '回帰木：最適価格の平均 11', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(p2, PX, 262, '評価額 12 の顧客だけが買う', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 306, '収益最大：価格 10', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(p2, PX, 332, '全員が買う', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 386, '予測が良い分割 ≠ 収益が良い分割', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    T(g2, 940, 520, '論文の補遺 1 節の例', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: student prescriptive tree =====
    var g3 = S.g[2];
    function node(g, x, y, w, txt, col, bg) {
      el('rect', { x: x - w / 2, y: y - 22, width: w, height: 44, rx: 9, fill: bg, stroke: col, 'stroke-width': 1.8 }, g);
      T(g, x, y + 5, txt, { 'font-size': 14, 'font-weight': 650, fill: col, 'text-anchor': 'middle' });
    }
    var teach = el('g', {}, g3);
    el('rect', { x: 60, y: 104, width: 210, height: 60, rx: 10, fill: C.panel, stroke: C.hair, 'stroke-width': 1.5 }, teach);
    T(teach, 165, 130, '教師（LightGBM など）', { 'font-size': 14, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(teach, 165, 152, '予測収益 ' + m('p') + ' f̂(' + m('x') + ', ' + m('p') + ')', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    S.t0 = at(16.6, el('g', {}, g3)); node(S.t0, 330, 200, 170, '特徴量 ' + m('j') + ' ≤ ' + m('s') + ' ?', C.ink, '#fff');
    S.t1 = at(18.2, el('g', {}, g3));
    el('line', { x1: 300, y1: 222, x2: 200, y2: 290, stroke: C.muted, 'stroke-width': 1.6 }, S.t1);
    el('line', { x1: 360, y1: 222, x2: 460, y2: 290, stroke: C.muted, 'stroke-width': 1.6 }, S.t1);
    node(S.t1, 200, 312, 150, '条件 A ?', C.ink, '#fff'); node(S.t1, 460, 312, 150, '条件 B ?', C.ink, '#fff');
    S.t2 = at(20.0, el('g', {}, g3));
    [[130, '価格 1.49'], [270, '価格 1.99'], [390, '価格 2.49'], [530, '価格 2.99']].forEach(function (d, k) {
      var px = k < 2 ? 200 : 460;
      el('line', { x1: px, y1: 334, x2: d[0], y2: 400, stroke: C.muted, 'stroke-width': 1.6 }, S.t2);
      node(S.t2, d[0], 422, 116, d[1], C.b, C.bsoft);
    });
    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX, 150, '処方的な生徒の木（SPT）', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p3, PX, 190, '分割の基準：', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 218, 'max ' + m('R') + '(' + m('S') + '₁) + ' + m('R') + '(' + m('S') + '₂)', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    T(p3, PX, 246, m('R') + '(' + m('S') + ') = max' + '<tspan font-size="11" baseline-shift="sub">p</tspan> Σ ' + m('p') + ' f̂(' + m('x') + '<tspan font-size="11" baseline-shift="sub">i</tspan>, ' + m('p') + ')', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 292, '・深さで価格の数が決まる', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 320, '・規則は分岐をたどれば確かめられる', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 348, '・教師が交絡を制御する', { 'font-size': 14.5, fill: C.ink });
    T(g3, 940, 520, '模式図（価格は説明用）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Table 1 =====
    var g4 = S.g[3];
    var bx = 90, by = 420, bh = 150, lo = 1.5; // y scale from 1.5 to 3.6
    function Y(v) { return by - (v - lo) / (3.6 - lo) * (by - 130); }
    el('line', { x1: bx, y1: by, x2: 580, y2: by, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    [2, 2.5, 3, 3.5].forEach(function (v) {
      el('line', { x1: bx, y1: Y(v), x2: 580, y2: Y(v), stroke: C.hair, 'stroke-width': 1 }, g4);
      T(g4, bx - 8, Y(v) + 5, v.toFixed(1), { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'end' });
    });
    T(g4, bx - 8, 118, '平均収益', { 'font-size': 14, fill: C.muted });
    S.s4 = [];
    TAB.forEach(function (r, d) {
      var x0 = bx + 14 + d * 80;
      var cols = [[r[1], '#FCEBDF', C.a], [r[2], C.panel, C.a], [r[3], C.bsoft, C.b]];
      cols.forEach(function (c, j) {
        var rect = el('rect', { x: x0 + j * 20, y: by, width: 17, height: 0, fill: c[1], stroke: c[2], 'stroke-width': 1.5 }, g4);
        S.s4.push({ rect: rect, v: c[0], d: d });
      });
      el('line', { x1: x0 - 4, y1: Y(r[0]), x2: x0 + 61, y2: Y(r[0]), stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, g4);
      T(g4, x0 + 28, by + 22, 'データ ' + (d + 1), { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'middle' });
    });
    var leg = el('g', {}, g4);
    [['PT', '#FCEBDF', C.a, 110], ['CT', C.panel, C.a, 190], ['SPT', C.bsoft, C.b, 270]].forEach(function (l) {
      el('rect', { x: l[3], y: 462, width: 14, height: 14, fill: l[1], stroke: l[2], 'stroke-width': 1.5 }, leg);
      T(leg, l[3] + 20, 475, l[0], { 'font-size': 13.5, fill: l[2], 'font-weight': 650 });
    });
    el('line', { x1: 350, y1: 469, x2: 378, y2: 469, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, leg);
    T(leg, 384, 475, '最適', { 'font-size': 13.5, fill: C.ink });
    var p4 = at(25.0, el('g', {}, g4));
    T(p4, PX, 150, '合成データ（Table 1）', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    T(p4, PX, 222, '6 / 6', { 'font-size': 56, 'font-weight': 700, fill: C.b });
    T(p4, PX, 262, 'データで SPT の平均が最高', { 'font-size': 15.5, 'font-weight': 650, fill: C.ink });
    T(p4, PX, 306, '最も差が大きいのはデータ 2', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 332, '（20 次元・疎な交互作用）', { 'font-size': 14.5, fill: C.muted });
    T(p4, PX, 358, 'SPT 2.14、PT 1.75、CT 1.70', { 'font-size': 14.5, 'font-weight': 650, fill: C.b });
    T(g4, 940, 520, '出典：論文 Table 1（深さ 1〜5 の平均）。縦軸は 1.5 から', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: summary + title card =====
    var g5 = S.g[4];
    var card = at(32.4, el('g', {}, g5));
    var boxes = [
      { x: 76, t: 'Theorem 1', v: '近似誤差 + 2' + m('K') + '(' + m('n') + ')', s: '2^(−k/d+1) L√d が木の深さで減る', col: C.b, bg: C.bsoft },
      { x: 356, t: 'イチゴ', v: '+67%', s: '現在の価格に対する予測収益', col: C.b, bg: C.bsoft },
      { x: 636, t: '牛乳', v: '+22%', s: '現在の価格に対する予測収益', col: C.b, bg: C.bsoft }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card);
      T(card, b.x + 126, 144, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 182, b.v, { 'font-size': 24, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 212, b.s, { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card);
    T(card, 76, 304, 'ICML 2021 · arXiv:2007.01903', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card, 76, 344, 'Model Distillation for Revenue Optimization:', { 'font-size': 25, 'font-weight': 700, fill: C.ink });
    T(card, 76, 378, 'Interpretable Personalized Pricing', { 'font-size': 25, 'font-weight': 700, fill: C.ink });
    T(card, 76, 420, 'Max Biggs (University of Virginia) · Wei Sun (IBM Research) · Markus Ettl (IBM Research)', { 'font-size': 14.5, fill: C.muted });
    T(card, 76, 456, 'https://arxiv.org/abs/2007.01903', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

    S.Y = Y; S.by = by;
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

    // Scene 1: dots appear one by one
    S.s1.forEach(function (d) { d.g.setAttribute('opacity', seg(t, 0.4 + d.k * 0.18, 0.8 + d.k * 0.18).toFixed(3)); });

    // Scene 2: bars grow
    var oy = 430, sc = 26;
    var hA = 5.5 * sc * seg(t, 9.6, 11.0), hB = 10 * sc * seg(t, 11.0, 12.4);
    S.bA.setAttribute('y', (oy - hA).toFixed(1)); S.bA.setAttribute('height', hA.toFixed(1));
    S.bB.setAttribute('y', (oy - hB).toFixed(1)); S.bB.setAttribute('height', hB.toFixed(1));

    // Scene 4: grouped bars grow
    S.s4.forEach(function (r) {
      var k = seg(t, 24.4 + r.d * 0.45, 25.4 + r.d * 0.45);
      var top = S.by - (S.by - S.Y(r.v)) * k;
      r.rect.setAttribute('y', top.toFixed(1));
      r.rect.setAttribute('height', (S.by - top).toFixed(1));
    });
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
