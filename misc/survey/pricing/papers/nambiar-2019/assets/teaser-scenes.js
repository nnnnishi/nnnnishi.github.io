// =====================================================================
// teaser-scenes.js — Nambiar, Simchi-Levi & Wang, Dynamic Learning and
// Pricing with Model Misspecification (Management Science 65(11), 2019).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–4 are schematics (labelled 模式図); scene 4's true slope −0.9
// is the synthetic setting of Sec. 4.1. Scene 5 shows Table 8
// (RPS vs greedy, four subclasses) and the title card.
// Colours: orange = misspecified linear model, greedy / biased estimate;
//          blue   = random price shocks (RPS) as an instrument.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '真の需要は特徴量について非線形なのに、売り手は<span class="A">線形の需要モデル</span>で学習する。', en: '' },
    { ja: 'モデルの誤りは特徴量の関数として誤差に残り、特徴量で決めた価格と相関して<span class="A">価格の係数の推定が偏る</span>。', en: '' },
    { ja: 'RPS は貪欲な価格に<span class="B">符号が無作為の揺らぎ ±δ<sub>t</sub></span> を加え、揺らぎの幅を t<sup>−1/4</sup> で小さくする。', en: '' },
    { ja: '揺らぎは特徴量とも雑音とも独立なので、<span class="B">操作変数として価格の係数を一致推定できる</span>。regret は O(√T)。', en: '' },
    { ja: 'ファッション小売のデータの模擬で、RPS の収益は<span class="B">貪欲法より 7.91〜21.23% 高かった</span>。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 620;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sub(b, s) { return m(b) + '<tspan baseline-shift="sub" font-size="11">' + s + '</tspan>'; }

  // plot frame
  var OX = 80, OY = 420, W = 460, HH = 280;
  function axes(g, xl, yl) {
    el('line', { x1: OX, y1: OY, x2: OX + W, y2: OY, stroke: C.ink, 'stroke-width': 1.5 }, g);
    el('line', { x1: OX, y1: OY, x2: OX, y2: OY - HH, stroke: C.ink, 'stroke-width': 1.5 }, g);
    T(g, OX + W, OY + 30, xl, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g, OX + 8, OY - HH - 10, yl, { 'font-size': 14, fill: C.muted });
  }
  function fTrue(u) { return 1 / (2 * (u + 1.03)); }   // Sec. 4.1, u in [-1, 1]

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };
    var rng = H.rng(5);

    // ===== Scene 1: nonlinear truth vs linear fit =====
    var g1 = S.g[0];
    axes(g1, '特徴量 ' + m('x'), '需要の特徴量の部分');
    function X(u) { return OX + (u + 1) / 2 * W; }
    function Y(v) { return OY - Math.min(v, 6) / 6 * HH; }
    var dTrue = '', dLin = '';
    for (var k = 0; k <= 60; k++) {
      var u = -1 + 2 * k / 60;
      dTrue += (k ? 'L' : 'M') + X(u).toFixed(1) + ',' + Y(fTrue(u) * 0.35 + 0.6).toFixed(1);
    }
    S.s1True = el('path', { d: dTrue, fill: 'none', stroke: C.ink, 'stroke-width': 3 }, g1);
    S.s1Lin = el('line', { x1: X(-1), y1: Y(3.2), x2: X(1), y2: Y(0.2), stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '8 5' }, g1);
    S.s1Len = S.s1True.getTotalLength ? 1 : 1;
    var leg1 = at(2.5, el('g', {}, g1));
    el('line', { x1: 330, y1: 160, x2: 360, y2: 160, stroke: C.ink, 'stroke-width': 3 }, leg1);
    T(leg1, 368, 165, '真の ' + m('f') + '(' + m('x') + ')（非線形）', { 'font-size': 14, fill: C.ink });
    el('line', { x1: 330, y1: 188, x2: 360, y2: 188, stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '8 5' }, leg1);
    T(leg1, 368, 193, '線形モデル ' + m('a') + ' + ' + m('c') + m('x'), { 'font-size': 14, fill: C.a });
    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 150, '真の需要（2 節）', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 186, sub('D', 't') + '(' + m('p') + ') = ' + m('bp') + ' + ' + m('f') + '(' + sub('x', 't') + ') + ' + sub('ε', 't'), { 'font-size': 17, fill: C.ink });
    T(p1, PX, 238, '売り手のモデル', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    T(p1, PX, 274, sub('D', 't') + '(' + m('p') + ') = ' + m('a') + ' + ' + m('bp') + ' + ' + m('c') + '<tspan baseline-shift="super" font-size="11">⊤</tspan>' + sub('x', 't') + ' + ' + sub('ν', 't'), { 'font-size': 17, fill: C.a });
    T(p1, PX, 326, '特徴量の部分の形が違う', { 'font-size': 14.5, fill: C.muted });
    T(p1, PX, 350, '（価格の部分は線形で共通）', { 'font-size': 14.5, fill: C.muted });
    T(g1, 940, 520, '模式図（曲線は 4.1 節の f の形を縮めたもの）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: endogeneity — residual correlated with price =====
    var g2 = S.g[1];
    axes(g2, '価格 ' + sub('p', 't'), '誤差 ' + sub('ν', 't'));
    el('line', { x1: OX, y1: OY - HH / 2, x2: OX + W, y2: OY - HH / 2, stroke: C.hair, 'stroke-width': 1.2 }, g2);
    S.s2Dots = [];
    for (var i = 0; i < 70; i++) {
      var px = rng(), noise = (rng() - 0.5) * 0.35;
      var ny = 0.5 + 0.55 * (px - 0.5) + noise;
      var c = el('circle', { cx: OX + 20 + px * (W - 40), cy: OY - Math.max(0.03, Math.min(0.97, ny)) * HH, r: 4.5, fill: C.a, opacity: 0 }, g2);
      S.s2Dots.push({ c: c, k: i });
    }
    S.s2Line = el('line', { x1: OX + 20, y1: OY - 0.22 * HH, x2: OX + W - 20, y2: OY - 0.78 * HH, stroke: C.a, 'stroke-width': 3, opacity: 0 }, g2);
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 150, '価格の内生性', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    T(p2, PX, 190, sub('ν', 't') + ' に ' + m('f') + '(' + sub('x', 't') + ') の残りが入る', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 218, '価格は ' + sub('x', 't') + ' を見て決める', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 256, 'だから ' + sub('p', 't') + ' と ' + sub('ν', 't') + ' が相関する', { 'font-size': 15.5, 'font-weight': 700, fill: C.a });
    T(p2, PX, 304, '最小二乗の価格の係数は', { 'font-size': 14.5, fill: C.muted });
    T(p2, PX, 328, '一致性を失い、貪欲法は', { 'font-size': 14.5, fill: C.muted });
    T(p2, PX, 352, '誤った価格に止まる', { 'font-size': 14.5, fill: C.muted });
    T(g2, 940, 520, '模式図（点は説明用）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: RPS prices =====
    var g3 = S.g[2];
    axes(g3, '期 ' + m('t'), '価格');
    var NT = 26;
    S.s3 = [];
    var greedy = [];
    for (var j = 0; j < NT; j++) {
      var gx = OX + 18 + j * (W - 36) / (NT - 1);
      var gv = 0.5 + 0.12 * Math.sin(j * 0.9) + 0.06 * Math.cos(j * 2.3);
      greedy.push([gx, OY - gv * HH]);
      var sign = rng() < 0.5 ? -1 : 1;
      var dlt = 0.24 * Math.pow(j + 1, -0.25);
      var dot = el('circle', { cx: gx, cy: OY - (gv + sign * dlt) * HH, r: 5, fill: C.b, opacity: 0 }, g3);
      var stem = el('line', { x1: gx, y1: OY - gv * HH, x2: gx, y2: OY - (gv + sign * dlt) * HH, stroke: C.b, 'stroke-width': 1.6, opacity: 0 }, g3);
      S.s3.push({ dot: dot, stem: stem, j: j });
    }
    el('path', { d: greedy.map(function (q, k) { return (k ? 'L' : 'M') + q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(''), fill: 'none', stroke: C.a, 'stroke-width': 2.4, 'stroke-dasharray': '6 4' }, g3);
    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX, 150, 'Random Price Shock（RPS）', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    T(p3, PX, 190, '価格 = 貪欲な価格 + ' + sub('Δp', 't'), { 'font-size': 15.5, fill: C.ink });
    T(p3, PX, 218, sub('Δp', 't') + ' = ±' + sub('δ', 't') + '（確率 1/2 ずつ）', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    T(p3, PX, 246, sub('δ', 't') + ' = (δ/2) · ' + m('t') + '<tspan baseline-shift="super" font-size="11">−1/4</tspan>', { 'font-size': 15.5, fill: C.ink });
    T(p3, PX, 296, '破線：貪欲な価格', { 'font-size': 14.5, fill: C.a });
    T(p3, PX, 322, '点：実際に出す価格', { 'font-size': 14.5, fill: C.b });
    T(g3, 940, 520, '模式図（Algorithm 1 の説明にもとづく）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: estimates converge =====
    var g4 = S.g[3];
    axes(g4, '期 ' + m('t'), '価格の係数の推定 ' + m('b̂'));
    function YB(v) { return OY - (v + 1.2) / 1.2 * HH; }   // v in [-1.2, 0]
    el('line', { x1: OX, y1: YB(-0.9), x2: OX + W, y2: YB(-0.9), stroke: C.ink, 'stroke-width': 1.4, 'stroke-dasharray': '3 4' }, g4);
    T(g4, OX + W + 6, YB(-0.9) + 5, '真の −0.9', { 'font-size': 13.5, fill: C.ink });
    S.s4Rps = el('path', { d: '', fill: 'none', stroke: C.b, 'stroke-width': 3.2 }, g4);
    S.s4Grd = el('path', { d: '', fill: 'none', stroke: C.a, 'stroke-width': 3.2 }, g4);
    S.s4YB = YB;
    var p4 = at(25.0, el('g', {}, g4));
    T(p4, PX, 150, '揺らぎを操作変数に', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p4, PX, 192, m('b̂') + ' = Σ ' + sub('Δp', 's') + sub('d', 's') + ' / Σ ' + sub('Δp', 's') + '<tspan baseline-shift="super" font-size="11">2</tspan>', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    T(p4, PX, 238, 'regret ' + m('O') + '(√' + m('T') + ')（Theorem 1）', { 'font-size': 15, fill: C.ink });
    T(p4, PX, 264, '下界 Ω(√' + m('T') + ')（Theorem 2）', { 'font-size': 15, fill: C.ink });
    T(p4, PX, 312, '青：RPS の推定', { 'font-size': 14.5, fill: C.b });
    T(p4, PX, 338, 'オレンジ：貪欲法の推定（偏る）', { 'font-size': 14.5, fill: C.a });
    T(g4, 940, 520, '模式図（曲線は説明用、真の値は 4.1 節の設定）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: Table 8 + title =====
    var g5 = S.g[4];
    var vals = [7.91, 6.98, 21.23, 21.04];
    S.s5 = [];
    T(g5, 80, 112, 'RPS の収益の貪欲法に対する増加（Table 8）', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink });
    vals.forEach(function (v, i) {
      var y = 132 + i * 38;
      T(g5, 170, y + 21, 'サブクラス ' + (i + 1), { 'font-size': 14, fill: C.ink, 'text-anchor': 'end' });
      var r = el('rect', { x: 184, y: y + 4, width: 0, height: 24, rx: 4, fill: C.b }, g5);
      var lb = T(g5, 0, y + 22, '+' + v.toFixed(2) + '%', { 'font-size': 14, 'font-weight': 700, fill: C.b });
      S.s5.push({ r: r, lb: lb, w: v * 22 });
    });
    var card5 = at(34.0, el('g', {}, g5));
    el('line', { x1: 76, y1: 300, x2: 888, y2: 300, stroke: C.hair, 'stroke-width': 1.5 }, card5);
    T(card5, 76, 336, 'Management Science 2019 · Vol. 65, No. 11', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card5, 76, 378, 'Dynamic Learning and Pricing with Model Misspecification', { 'font-size': 26, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 416, 'Mila Nambiar · David Simchi-Levi · He Wang', { 'font-size': 15, fill: C.muted });
    T(card5, 76, 450, 'https://doi.org/10.1287/mnsc.2018.3194', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });
    T(card5, 76, 490, '百貨店チェーンのデータから作った需要で 35 週を 100 回模擬した平均（4.2 節）', { 'font-size': 13, fill: C.muted });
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

    S.s1True.setAttribute('opacity', seg(t, 0.6, 1.6).toFixed(3));
    S.s1Lin.setAttribute('opacity', seg(t, 2.2, 3.2).toFixed(3));

    S.s2Dots.forEach(function (d) { d.c.setAttribute('opacity', (0.75 * seg(t, 8.5 + d.k * 0.04, 9.0 + d.k * 0.04)).toFixed(3)); });
    S.s2Line.setAttribute('opacity', seg(t, 12.0, 13.0).toFixed(3));

    S.s3.forEach(function (q) {
      var k = seg(t, 16.6 + q.j * 0.2, 17.0 + q.j * 0.2);
      q.dot.setAttribute('opacity', k.toFixed(3));
      q.stem.setAttribute('opacity', (0.7 * k).toFixed(3));
    });

    var k4 = seg(t, 24.6, 30.5), YB = S.s4YB, n = 60, dr = '', dg = '';
    for (var j = 0; j <= n; j++) {
      var u = j / n; if (u > k4) break;
      var x = OX + u * W;
      var rps = -0.9 + (-0.2 - (-0.9)) * Math.exp(-6 * u) + 0.04 * Math.sin(u * 23) * Math.exp(-3 * u);
      var grd = -0.5 + (-0.2 - (-0.5)) * Math.exp(-6 * u) + 0.03 * Math.sin(u * 19) * Math.exp(-3 * u);
      dr += (j ? 'L' : 'M') + x.toFixed(1) + ',' + YB(rps).toFixed(1);
      dg += (j ? 'L' : 'M') + x.toFixed(1) + ',' + YB(grd).toFixed(1);
    }
    S.s4Rps.setAttribute('d', dr || 'M0,0');
    S.s4Grd.setAttribute('d', dg || 'M0,0');

    S.s5.forEach(function (q, i) {
      var w = q.w * seg(t, 32.6 + i * 0.3, 33.6 + i * 0.3);
      q.r.setAttribute('width', w.toFixed(1));
      var tx = q.lb.querySelectorAll('text');
      for (var z = 0; z < tx.length; z++) tx[z].setAttribute('x', (192 + w).toFixed(1));
      q.lb.setAttribute('opacity', seg(t, 33.4 + i * 0.3, 33.8 + i * 0.3).toFixed(3));
    });
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 37.0
  });
})();
