// =====================================================================
// teaser-scenes.js — Ban & Keskin, Personalized Dynamic Pricing with Machine
// Learning: High-Dimensional Features and Heterogeneous Elasticity
// (Management Science 67(9), 2021). Player: ../../../assets/teaser-engine.js.
// Built from the abstract only (full text not available to the explainer).
// Scenes 1 and 2 are schematics (labelled 模式図). Scenes 3-5 restate the
// regret orders and the 47% figure given in the abstract.
// Colours: orange = lower bound / benchmarks (myopic, segment-then-optimize),
//          blue   = the proposed experimentation-based policies.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '顧客の特徴量は <span class="B">' + 'd 次元</span>あるが、需要モデルのパラメータが依存するのはそのうち <span class="B">s 個</span>だけ。売り手はその関係を販売しながら学ぶ。', en: '' },
    { ja: '学ぶために価格を変えると今の収益を失う。需要を知る売り手との差（regret）は、どんな方策でも <span class="A">s√T のオーダー</span>より小さくならない。', en: '' },
    { ja: '効く特徴量を知る売り手は <span class="B">s√T log T</span>、知らない売り手も <span class="B">s√T (log d + log T)</span> のオーダーを達成できる。', en: '' },
    { ja: '自動車ローン会社のデータで、提案する方策は 6 か月間の期待収益を<span class="B">過去の価格より 47% 改善</span>した。', en: '' },
    { ja: '次元 d は対数でしか効かず、regret は効く特徴量の数 s に比例する。（本文は未確認。抄録にもとづく）', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 620;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }

  var ON = [0, 5, 11, 18];   // relevant features among 24 (illustrative)

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: d features, s relevant =====
    var g1 = S.g[0];
    T(g1, 80, 130, '特徴量 ' + m('x') + ' ∈ ℝ' + '<tspan baseline-shift="super" font-size="12">' + m('d') + '</tspan>', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    S.cells = [];
    for (var i = 0; i < 24; i++) {
      var cx = 80 + (i % 6) * 72, cy = 160 + Math.floor(i / 6) * 64;
      var r = el('rect', { x: cx, y: cy, width: 58, height: 48, rx: 8, fill: C.panel, stroke: C.hair, 'stroke-width': 1.5 }, g1);
      S.cells.push({ r: r, on: ON.indexOf(i) >= 0 });
    }
    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 160, '個別の動的価格', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 204, '・顧客ごとに価格を変えられる', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 234, '・' + m('d') + ' は大きい（高次元）', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 264, '・需要に効くのは ' + m('s') + ' 個だけ', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(p1, PX, 294, '・価格への反応も顧客で違う', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 340, m('T') + ' 期の販売で関係を学ぶ', { 'font-size': 15, fill: C.muted });
    T(g1, 940, 520, '模式図（マスの数は説明用）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: regret lower bound (schematic curve) =====
    var g2 = S.g[1];
    var ox = 100, oy = 430, W = 440, Hh = 280;
    el('line', { x1: ox, y1: oy, x2: ox + W, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: ox, y1: oy, x2: ox, y2: oy - Hh - 10, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, ox - 6, oy - Hh - 20, '累積 regret', { 'font-size': 14, fill: C.muted });
    T(g2, ox + W, oy + 28, '期 ' + m('t'), { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var dLow = '';
    for (var k = 0; k <= 40; k++) {
      var u = k / 40, x = ox + u * W, y = oy - Math.sqrt(u) * Hh * 0.62;
      dLow += (k ? ' L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1);
    }
    S.low = el('path', { d: dLow, fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '8 5' }, g2);
    S.lowLen = 600;
    S.low.setAttribute('stroke-dasharray', '8 5');
    S.shade = el('path', { d: dLow + ' L' + (ox + W) + ',' + oy + ' L' + ox + ',' + oy + ' Z', fill: '#FCEBDF', opacity: 0 }, g2);
    g2.insertBefore(S.shade, S.low);
    var lab2 = at(11.5, el('g', {}, g2));
    T(lab2, ox + W - 8, oy - Hh * 0.62 - 14, '下界 ' + m('s') + '√' + m('T'), { 'font-size': 16, 'font-weight': 700, fill: C.a, 'text-anchor': 'end' });
    T(lab2, ox + W / 2, oy - 40, 'この下には行けない', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle' });
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 160, 'regret の下界', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    T(p2, PX, 214, 'Ω(' + m('s') + '√' + m('T') + ')', { 'font-size': 40, 'font-weight': 700, fill: C.a });
    T(p2, PX, 262, '需要を知る売り手との', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 288, '期待収益の差', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 334, 'どんな許容される方策でも', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 360, 'このオーダー以上になる', { 'font-size': 15, fill: C.ink });
    T(g2, 940, 520, '曲線は模式図。オーダーは抄録による', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: upper bounds =====
    var g3 = S.g[2];
    var rows = [
      { y: 150, t: '下界（任意の方策）', v: m('s') + '√' + m('T'), c: C.a, bg: '#FCEBDF' },
      { y: 262, t: '効く ' + m('s') + ' 個を知る売り手', v: m('s') + '√' + m('T') + ' log ' + m('T'), c: C.b, bg: C.bsoft },
      { y: 374, t: '効く特徴量を知らない売り手', v: m('s') + '√' + m('T') + ' (log ' + m('d') + ' + log ' + m('T') + ')', c: C.b, bg: C.bsoft }
    ];
    S.rows = rows.map(function (r, k) {
      var g = at(16.6 + k * 1.6, el('g', {}, g3));
      el('rect', { x: 90, y: r.y, width: 780, height: 84, rx: 12, fill: r.bg, stroke: r.c, 'stroke-width': 1.8 }, g);
      T(g, 116, r.y + 34, r.t, { 'font-size': 16, 'font-weight': 650, fill: r.c });
      T(g, 116, r.y + 66, '期待 regret のオーダー', { 'font-size': 13, fill: C.muted });
      T(g, 846, r.y + 54, r.v, { 'font-size': 28, 'font-weight': 700, fill: r.c, 'text-anchor': 'end' });
      return g;
    });
    T(g3, 940, 520, '出典：論文の抄録', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: 47% =====
    var g4 = S.g[3];
    var by = 430;
    el('line', { x1: 110, y1: by, x2: 540, y2: by, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.b0 = el('rect', { x: 160, y: by, width: 130, height: 0, rx: 6, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, g4);
    S.b1 = el('rect', { x: 360, y: by, width: 130, height: 0, rx: 6, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, g4);
    T(g4, 225, by + 28, '会社の過去の価格', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle', 'font-weight': 650 });
    T(g4, 425, by + 28, '提案する方策', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle', 'font-weight': 650 });
    T(g4, 225, by - 190 - 12, '100', { 'font-size': 18, fill: C.a, 'text-anchor': 'middle', 'font-weight': 700 });
    S.l1 = at(27.0, el('g', {}, g4));
    T(S.l1, 425, by - 279 - 12, '147', { 'font-size': 18, fill: C.b, 'text-anchor': 'middle', 'font-weight': 700 });
    var p4 = at(25.0, el('g', {}, g4));
    T(p4, PX, 160, 'オンライン自動車ローン', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p4, PX, 230, '+47%', { 'font-size': 58, 'font-weight': 700, fill: C.b });
    T(p4, PX, 270, '6 か月間の期待収益', { 'font-size': 15.5, 'font-weight': 650, fill: C.ink });
    T(p4, PX, 316, '近視眼的な価格や', { 'font-size': 14.5, fill: C.a });
    T(p4, PX, 342, '「区分してから最適化」も上回る', { 'font-size': 14.5, fill: C.a });
    T(g4, 940, 520, '過去の価格を 100 とした模式的な棒。47% は抄録による', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: title card =====
    var g5 = S.g[4];
    var card = at(32.4, el('g', {}, g5));
    var boxes = [
      { x: 76, t: '下界', v: 'Ω(' + m('s') + '√' + m('T') + ')', col: C.a, bg: '#FCEBDF' },
      { x: 356, t: '効く特徴量を知らない場合', v: m('s') + '√' + m('T') + '(log ' + m('d') + ' + log ' + m('T') + ')', col: C.b, bg: C.bsoft },
      { x: 636, t: '自動車ローン', v: '+47%', col: C.b, bg: C.bsoft }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card);
      T(card, b.x + 126, 148, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 192, b.v, { 'font-size': 19, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card);
    T(card, 76, 304, 'Management Science 67(9) · 2021', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card, 76, 344, 'Personalized Dynamic Pricing with Machine Learning:', { 'font-size': 24, 'font-weight': 700, fill: C.ink });
    T(card, 76, 376, 'High-Dimensional Features and Heterogeneous Elasticity', { 'font-size': 24, 'font-weight': 700, fill: C.ink });
    T(card, 76, 420, 'Gah-Yi Ban · N. Bora Keskin', { 'font-size': 14.5, fill: C.muted });
    T(card, 76, 456, 'https://doi.org/10.1287/mnsc.2020.3680', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

    S.by = by;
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

    // Scene 1: relevant features light up
    var k1 = seg(t, 2.5, 4.5);
    S.cells.forEach(function (c) {
      c.r.setAttribute('fill', c.on ? H.mix('#EEF0F3', '#1D4ED8', k1) : C.panel);
      c.r.setAttribute('stroke', c.on && k1 > 0.5 ? C.b : C.hair);
    });

    // Scene 2: curve reveal
    var k2 = seg(t, 8.6, 11.2);
    S.low.setAttribute('opacity', k2.toFixed(3));
    S.shade.setAttribute('opacity', (0.8 * seg(t, 11.0, 12.0)).toFixed(3));

    // Scene 4: bars
    var h0 = 190 * seg(t, 24.4, 25.4), h1 = 279 * seg(t, 25.6, 26.8);
    S.b0.setAttribute('y', (S.by - h0).toFixed(1)); S.b0.setAttribute('height', h0.toFixed(1));
    S.b1.setAttribute('y', (S.by - h1).toFixed(1)); S.b1.setAttribute('height', h1.toFixed(1));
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
