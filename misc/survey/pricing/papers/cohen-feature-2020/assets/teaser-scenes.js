// =====================================================================
// teaser-scenes.js — Cohen, Lobel & Paes Leme, Feature-Based Dynamic Pricing
// (Management Science 66(11), 2020). Player: ../../../assets/teaser-engine.js.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 shows Table 1
// (EXP4 regret minus each algorithm's regret, T = 50,000). Scene 5 summarises
// Theorems 1, 2 and 4 with the title card.
// Colours: orange = polytope binary search / discarded half / EXP4 baseline,
//          blue   = EllipsoidPricing and ShallowPricing.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '特徴量の違う商品が毎回届き、価値 θ<sup>⊤</sup>x の係数 θ は分からない。売り手に見えるのは<span class="B">売れたかどうかだけ</span>である。', en: '' },
    { ja: '価値の上下限の幅が狭ければ<span class="B">必ず売れる下限の価格</span>（活用）、広ければ<span class="A">中点の価格</span>（探索）を付ける。', en: '' },
    { ja: '探索のたびに楕円体を中心で切り、残った半分を含む<span class="B">最小の楕円体</span>に置き換える。多面体のままだと regret が次元に指数的になる。', en: '' },
    { ja: '雑音のある実験（T = 50,000）では、<span class="B">EllipsoidPricing と ShallowPricing</span> の regret はどの次元でも <span class="A">EXP4</span> より小さかった。', en: '' },
    { ja: '敵対的な特徴量のもとで regret を <span class="B">O(R d<sup>2</sup> ln(T/d))</span> に抑え、雑音や非線形のモデルにも広げた。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 620;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }

  // Table 1 (EXP4 regret minus algorithm regret)
  var TAB = [[2, 12450, 11715], [3, 18955, 19435], [4, 23855, 26365], [5, 30235, 30970]];
  // ellipse sequence for scene 3 (cx, cy, rx, ry, rot)
  var ELL = [[300, 290, 200, 120, -20], [330, 260, 150, 100, -40], [350, 280, 110, 76, 10], [340, 266, 78, 58, -30]];
  var CUTS = [-62, 35, -10];  // cut angles in degrees (schematic)

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };
    var rnd = H.rng(11);

    // ===== Scene 1: items arrive =====
    var g1 = S.g[0];
    S.items = [];
    for (var i = 0; i < 5; i++) {
      var g = el('g', {}, g1);
      var x = 70 + i * 100;
      el('rect', { x: x, y: 150, width: 84, height: 210, rx: 10, fill: '#fff', stroke: C.hair, 'stroke-width': 1.5 }, g);
      T(g, x + 42, 176, '商品 ' + (i + 1), { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
      for (var j = 0; j < 4; j++) {
        var w = 12 + rnd() * 56;
        el('rect', { x: x + 10, y: 192 + j * 26, width: w, height: 14, rx: 3, fill: C.gray }, g);
      }
      var sold = [1, 0, 1, 1, 0][i];
      T(g, x + 42, 324, '$' + (40 + Math.round(rnd() * 50)), { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
      var mk = el('g', {}, g);
      T(mk, x + 42, 400, sold ? '売れた' : '売れない', { 'font-size': 15, 'font-weight': 700, fill: sold ? C.b : C.a, 'text-anchor': 'middle' });
      S.items.push({ g: g, mk: mk, k: i });
    }
    T(g1, 70, 130, '特徴量 ' + m('x') + '<tspan font-size="11" baseline-shift="sub">t</tspan>（灰色の棒）と付けた価格', { 'font-size': 14, fill: C.muted });
    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 160, '特徴量つきの動的価格', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 202, '価値 ' + m('v') + '<tspan font-size="11" baseline-shift="sub">t</tspan> = ' + m('θ') + '<tspan font-size="11" baseline-shift="super">⊤</tspan>' + m('x') + '<tspan font-size="11" baseline-shift="sub">t</tspan>', { 'font-size': 17, fill: C.ink });
    T(p1, PX, 244, '・' + m('θ') + ' は未知（‖' + m('θ') + '‖ ≤ ' + m('R') + '）', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 274, '・特徴量は敵対的に選ばれてよい', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 304, '・' + m('p') + '<tspan font-size="11" baseline-shift="sub">t</tspan> ≤ ' + m('v') + '<tspan font-size="11" baseline-shift="sub">t</tspan> なら売れる', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 334, '・見えるのは売れたかどうかだけ', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: explore vs exploit =====
    var g2 = S.g[1];
    var L = 100, Rr = 540;
    function row(y, lo, hi, explore, lab) {
      var g = el('g', {}, g2);
      el('line', { x1: L, y1: y, x2: Rr, y2: y, stroke: C.hair, 'stroke-width': 2 }, g);
      var x0 = L + lo * (Rr - L), x1 = L + hi * (Rr - L);
      el('rect', { x: x0, y: y - 12, width: x1 - x0, height: 24, rx: 6, fill: explore ? '#FCEBDF' : C.bsoft, stroke: explore ? C.a : C.b, 'stroke-width': 1.8 }, g);
      var px = explore ? (x0 + x1) / 2 : x0;
      el('line', { x1: px, y1: y - 26, x2: px, y2: y + 26, stroke: explore ? C.a : C.b, 'stroke-width': 3 }, g);
      T(g, px, y - 34, explore ? '中点' : '下限', { 'font-size': 13, 'font-weight': 700, fill: explore ? C.a : C.b, 'text-anchor': 'middle' });
      T(g, L, y + 46, lab, { 'font-size': 13.5, fill: C.muted });
      return g;
    }
    S.r1 = at(9.0, row(170, 0.15, 0.85, true, '幅が広い：探索して楕円体を切る'));
    S.r2 = at(11.0, row(290, 0.38, 0.62, true, '幅がまだ ε より広い：探索'));
    S.r3 = at(13.0, row(410, 0.47, 0.52, false, '幅が ε 以下：下限の価格で必ず売る（活用）'));
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 160, '価格の付け方', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p2, PX, 200, '楕円体の上での ' + m('θ') + '<tspan font-size="11" baseline-shift="super">⊤</tspan>' + m('x') + '<tspan font-size="11" baseline-shift="sub">t</tspan> の範囲', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 230, '[' + m('b̲') + '<tspan font-size="11" baseline-shift="sub">t</tspan>, ' + m('b̄') + '<tspan font-size="11" baseline-shift="sub">t</tspan>] を閉じた式で計算', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 280, '探索：中点の価格', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(p2, PX, 310, '活用：下限の価格', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(p2, PX, 356, 'しきい値 ' + m('ε') + ' = ' + m('Rd') + '<tspan font-size="11" baseline-shift="super">2</tspan>/' + m('T'), { 'font-size': 15, fill: C.ink });
    T(g2, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: ellipsoid cuts =====
    var g3 = S.g[2];
    S.eOld = el('ellipse', { fill: C.panel, stroke: C.hair, 'stroke-width': 1.6 }, g3);
    S.eNew = el('ellipse', { fill: C.bsoft, stroke: C.b, 'stroke-width': 2.4 }, g3);
    S.cut = el('line', { stroke: C.a, 'stroke-width': 3 }, g3);
    S.dot = el('circle', { r: 5, fill: C.ink }, g3);
    T(g3, 330, 470, '★ は真の ' + m('θ') + '（売り手には見えない）', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });
    S.star = el('text', { x: 345, y: 247, 'font-size': 20, fill: C.ink, 'text-anchor': 'middle' }, g3);
    S.star.textContent = '★';
    var p3 = at(16.8, el('g', {}, g3));
    T(p3, PX, 150, 'EllipsoidPricing', { 'font-size': 19, 'font-weight': 700, fill: C.b });
    T(p3, PX, 192, '・中心を通る超平面で切る', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 222, '・残り半分を含む最小の楕円体へ', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 252, '・体積は毎回 ' + m('e') + '<tspan font-size="11" baseline-shift="super">−1/(2d)</tspan> 倍以下', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 300, '探索の回数 ≤ 2' + m('d') + '<tspan font-size="11" baseline-shift="super">2</tspan> ln(20' + m('R') + '(' + m('d') + '+1)/' + m('ε') + ')', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(p3, PX, 350, '多面体のままの二分探索は', { 'font-size': 14.5, fill: C.a });
    T(p3, PX, 376, 'regret が次元に指数的', { 'font-size': 14.5, 'font-weight': 650, fill: C.a });
    S.cutCount = el('text', { x: PX, y: 430, 'font-size': 20, 'font-weight': 700, fill: C.b }, g3);
    T(g3, 940, 520, '模式図（切断の向きは説明用）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Table 1 =====
    var g4 = S.g[3];
    var bx = 110, by = 420, top = 140, vmax = 32000;
    function Y(v) { return by - v / vmax * (by - top); }
    el('line', { x1: bx, y1: by, x2: 560, y2: by, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    [10000, 20000, 30000].forEach(function (v) {
      el('line', { x1: bx, y1: Y(v), x2: 560, y2: Y(v), stroke: C.hair, 'stroke-width': 1 }, g4);
      T(g4, bx - 8, Y(v) + 5, (v / 1000) + 'k', { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'end' });
    });
    T(g4, bx - 8, top - 16, 'EXP4 の regret − 各方策の regret', { 'font-size': 13.5, fill: C.muted });
    S.s4 = [];
    TAB.forEach(function (r, k) {
      var x0 = bx + 30 + k * 108;
      [[r[1], C.bsoft, C.b], [r[2], '#FFFFFF', C.b]].forEach(function (c, j) {
        var rect = el('rect', { x: x0 + j * 34, y: by, width: 30, height: 0, fill: c[1], stroke: c[2], 'stroke-width': 1.8, 'stroke-dasharray': j ? '4 2' : 'none' }, g4);
        S.s4.push({ rect: rect, v: c[0], k: k });
      });
      T(g4, x0 + 32, by + 24, m('d') + ' = ' + r[0], { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });
    });
    var leg = el('g', {}, g4);
    el('rect', { x: 130, y: 456, width: 14, height: 14, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, leg);
    T(leg, 150, 469, 'EllipsoidPricing', { 'font-size': 13.5, fill: C.b, 'font-weight': 650 });
    el('rect', { x: 300, y: 456, width: 14, height: 14, fill: '#fff', stroke: C.b, 'stroke-width': 1.5, 'stroke-dasharray': '4 2' }, leg);
    T(leg, 320, 469, 'ShallowPricing', { 'font-size': 13.5, fill: C.b, 'font-weight': 650 });
    var p4 = at(25.0, el('g', {}, g4));
    T(p4, PX, 160, '雑音あり（σ = 0.1）', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    T(p4, PX, 230, 'すべて正', { 'font-size': 46, 'font-weight': 700, fill: C.b });
    T(p4, PX, 270, 'どの次元でも EXP4 より', { 'font-size': 15.5, 'font-weight': 650, fill: C.ink });
    T(p4, PX, 296, 'regret が小さい', { 'font-size': 15.5, 'font-weight': 650, fill: C.ink });
    T(p4, PX, 344, m('d') + ' = 5：差は約 3 万', { 'font-size': 14.5, fill: C.muted });
    T(g4, 940, 520, '出典：論文 Table 1（T = 50,000）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: title card =====
    var g5 = S.g[4];
    var card = at(32.4, el('g', {}, g5));
    var boxes = [
      { x: 76, t: 'PolytopePricing', v: '次元に指数的', s: 'Theorem 1（最悪の場合）', col: C.a, bg: '#FCEBDF' },
      { x: 356, t: 'EllipsoidPricing', v: 'O(Rd² ln(T/d))', s: 'Theorem 2（雑音なし）', col: C.b, bg: C.bsoft },
      { x: 636, t: '雑音が大きい場合', v: 'Õ(T<tspan baseline-shift="super" font-size="14">2/3</tspan>)', s: 'Theorem 4（ShallowPricing + EXP4）', col: C.b, bg: C.bsoft }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card);
      T(card, b.x + 126, 144, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 182, b.v, { 'font-size': 22, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 212, b.s, { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card);
    T(card, 76, 304, 'Management Science 66(11) · 2020', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card, 76, 352, 'Feature-Based Dynamic Pricing', { 'font-size': 32, 'font-weight': 700, fill: C.ink });
    T(card, 76, 400, 'Maxime C. Cohen (McGill) · Ilan Lobel (NYU Stern) · Renato Paes Leme (Google Research)', { 'font-size': 14.5, fill: C.muted });
    T(card, 76, 436, 'https://doi.org/10.1287/mnsc.2019.3485', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

    S.Y = Y; S.by = by;
    return S;
  }

  function setE(e, p) {
    e.setAttribute('cx', p[0].toFixed(1)); e.setAttribute('cy', p[1].toFixed(1));
    e.setAttribute('rx', p[2].toFixed(1)); e.setAttribute('ry', p[3].toFixed(1));
    e.setAttribute('transform', 'rotate(' + p[4].toFixed(1) + ' ' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')');
  }
  function lerp(a, b, k) { return a.map(function (v, i) { return v + (b[i] - v) * k; }); }

  function render(S, t) {
    for (var i = 0; i < 5; i++) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      var op = seg(t, a, a + 0.45) * (1 - seg(t, b - 0.35, b));
      S.g[i].setAttribute('opacity', op.toFixed(3));
      S.g[i].setAttribute('visibility', op > 0.005 ? 'visible' : 'hidden');
    }
    items.forEach(function (it) { it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.5).toFixed(3)); });

    // Scene 1
    S.items.forEach(function (d) {
      d.g.setAttribute('opacity', seg(t, 0.4 + d.k * 0.7, 1.0 + d.k * 0.7).toFixed(3));
      d.mk.setAttribute('opacity', seg(t, 1.0 + d.k * 0.7, 1.5 + d.k * 0.7).toFixed(3));
    });

    // Scene 3: three cuts, each 1.8 s
    var tt = t - 17.4, idx = Math.max(0, Math.min(2, Math.floor(tt / 1.8)));
    var local = tt - idx * 1.8;
    var cur = ELL[idx], nxt = ELL[idx + 1];
    var kCut = seg(local, 0.1, 0.6), kMorph = seg(local, 0.8, 1.6);
    if (tt < 0) { kCut = 0; kMorph = 0; }
    setE(S.eOld, cur);
    setE(S.eNew, lerp(cur, nxt, kMorph));
    S.eOld.setAttribute('opacity', (kMorph > 0 ? 1 - kMorph : 1).toFixed(3));
    var ang = CUTS[idx] * Math.PI / 180, len = Math.max(cur[2], cur[3]) * 1.15 * kCut;
    S.cut.setAttribute('x1', (cur[0] - Math.cos(ang) * len).toFixed(1));
    S.cut.setAttribute('y1', (cur[1] - Math.sin(ang) * len).toFixed(1));
    S.cut.setAttribute('x2', (cur[0] + Math.cos(ang) * len).toFixed(1));
    S.cut.setAttribute('y2', (cur[1] + Math.sin(ang) * len).toFixed(1));
    S.cut.setAttribute('opacity', (1 - kMorph).toFixed(3));
    S.dot.setAttribute('cx', cur[0]); S.dot.setAttribute('cy', cur[1]);
    var n = tt < 0 ? 0 : Math.min(3, idx + (kMorph > 0.5 ? 1 : 0));
    S.cutCount.textContent = '切断の回数：' + n;

    // Scene 4
    S.s4.forEach(function (r) {
      var k = seg(t, 24.4 + r.k * 0.5, 25.4 + r.k * 0.5);
      var y = S.by - (S.by - S.Y(r.v)) * k;
      r.rect.setAttribute('y', y.toFixed(1));
      r.rect.setAttribute('height', (S.by - y).toFixed(1));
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
