// =====================================================================
// teaser-scenes.js — den Boer & Zwart, Simultaneously Learning and
// Optimizing Using Controlled Variance Pricing (Management Science 60(3),
// 2014). Player: ../../../assets/teaser-engine.js.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 restates Theorem 1,
// Corollary 1 and two cells of the paper's numerical table.
// Colours: orange = certainty-equivalent pricing / MLE-cycle benchmark,
//          blue   = controlled variance pricing (CVP).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '期待需要は <span class="B">h(a₀ + a₁p)</span>、分散は期待需要の関数。正規・ポアソン・ベルヌーイの需要をまとめて扱い、パラメータは最尤（擬似尤度）で推定する。', en: '' },
    { ja: '推定値で最適な価格をそのまま付ける<span class="A">確実性等価の価格</span>は、正の確率で最適でない価格に収束する（Proposition 1）。', en: '' },
    { ja: '<span class="B">CVP</span> は、これまでの価格の平均のまわりに<span class="B">縮んでいく禁止区間</span>を置き、価格の標本分散を c·t<sup>α−1</sup> 以上に保つ。', en: '' },
    { ja: 'regret は <span class="B">O(T<sup>1/2+δ</sup>)</span>（δ &gt; 0 は任意）。数値例では多くの設定で MLE-cycle より小さい相対 regret になった。', en: '' },
    { ja: '確実性等価の価格に「価格のばらつきの下限」を一つ加えるだけで、一致性と regret の上界が得られる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 620;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sup(s) { return '<tspan baseline-shift="super" font-size="12">' + s + '</tspan>'; }
  function sub(s) { return '<tspan baseline-shift="sub" font-size="12">' + s + '</tspan>'; }

  var ox = 90, oy = 420, W = 460, Hh = 280;
  function axes(g, ylab, xlab) {
    el('line', { x1: ox, y1: oy, x2: ox + W, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g);
    el('line', { x1: ox, y1: oy, x2: ox, y2: oy - Hh - 10, stroke: C.ink, 'stroke-width': 1.5 }, g);
    T(g, ox - 6, oy - Hh - 22, ylab, { 'font-size': 14, fill: C.muted });
    T(g, ox + W, oy + 28, xlab, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
  }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: GLM demand, three families =====
    var g1 = S.g[0];
    axes(g1, '期待需要', '価格 ' + m('p'));
    var curves = [
      { f: function (u) { return 0.9 - 0.75 * u; }, c: C.b, n: '正規・線形' },
      { f: function (u) { return Math.exp(-2.2 * u) * 0.95; }, c: '#3B6FE0', n: 'ポアソン・指数' },
      { f: function (u) { return 1 / (1 + Math.exp(8 * (u - 0.5))); }, c: '#7C9BEA', n: 'ベルヌーイ・ロジット' }
    ];
    S.c1 = curves.map(function (cv, k) {
      var d = '';
      for (var i = 0; i <= 40; i++) { var u = i / 40; d += (i ? ' L' : 'M') + (ox + u * W).toFixed(1) + ',' + (oy - cv.f(u) * Hh).toFixed(1); }
      var g = at(1.2 + k * 1.2, el('g', {}, g1));
      el('path', { d: d, fill: 'none', stroke: cv.c, 'stroke-width': 3 }, g);
      el('line', { x1: ox + W - 190, y1: oy - Hh + 6 + k * 24, x2: ox + W - 164, y2: oy - Hh + 6 + k * 24, stroke: cv.c, 'stroke-width': 3 }, g);
      T(g, ox + W - 156, oy - Hh + 11 + k * 24, cv.n, { 'font-size': 13, fill: cv.c, 'font-weight': 650 });
      return g;
    });
    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX + 60, 160, '需要モデル（2 節）', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX + 60, 206, 'E[' + m('D') + '(' + m('p') + ')] = ' + m('h') + '(' + m('a') + '₀' + ' + ' + m('a') + '₁' + m('p') + ')', { 'font-size': 20, 'font-weight': 700, fill: C.b });
    T(p1, PX + 60, 244, 'Var[' + m('D') + '(' + m('p') + ')] = σ²' + m('v') + '(E[' + m('D') + '])', { 'font-size': 16, fill: C.ink });
    T(p1, PX + 60, 290, '・' + m('h') + ' と ' + m('v') + ' は既知', { 'font-size': 15, fill: C.ink });
    T(p1, PX + 60, 318, '・' + m('a') + '₀' + '、' + m('a') + '₁' + '、σ は未知', { 'font-size': 15, fill: C.ink });
    T(p1, PX + 60, 346, '・最尤（擬似尤度）で推定', { 'font-size': 15, fill: C.ink });
    T(g1, 940, 520, '模式図（曲線の形は説明用）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: certainty-equivalent pricing gets stuck =====
    var g2 = S.g[1];
    axes(g2, '付けた価格', '期 ' + m('t'));
    var yOpt = oy - 150, yHigh = oy - 260;
    el('line', { x1: ox, y1: yOpt, x2: ox + W, y2: yOpt, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '7 5' }, g2);
    T(g2, ox + W - 4, yOpt + 22, '最適な価格', { 'font-size': 13.5, fill: C.b, 'text-anchor': 'end', 'font-weight': 650 });
    el('line', { x1: ox, y1: yHigh, x2: ox + W, y2: yHigh, stroke: C.hair, 'stroke-width': 1.4 }, g2);
    T(g2, ox + 8, yHigh - 8, '価格の上限 ' + m('p') + sub('h'), { 'font-size': 13, fill: C.muted });
    var d2 = 'M' + ox + ',' + (oy - 120) + ' L' + (ox + 30) + ',' + (oy - 200) + ' L' + (ox + 60) + ',' + yHigh + ' L' + (ox + W) + ',' + yHigh;
    S.ce = el('path', { d: d2, fill: 'none', stroke: C.a, 'stroke-width': 3.2, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1' }, g2);
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 160, '確実性等価の価格', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    T(p2, PX, 204, '推定値で最適な価格を毎期付ける', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 250, '正規・線形の需要でも、', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 276, '正の確率で最適な価格に', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 302, '収束しない（Proposition 1）', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(p2, PX, 348, '証明では、ある確率で', { 'font-size': 14, fill: C.muted });
    T(p2, PX, 372, '3 期目以降ずっと上限 ' + m('p') + sub('h') + ' に張り付く', { 'font-size': 14, fill: C.muted });
    T(g2, 940, 520, '模式図（経路は説明用）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: taboo interval =====
    var g3 = S.g[2];
    var lx = 90, lw = 470, ly = 300;
    el('line', { x1: lx, y1: ly, x2: lx + lw, y2: ly, stroke: C.ink, 'stroke-width': 1.6 }, g3);
    T(g3, lx, ly + 30, m('p') + sub('l'), { 'font-size': 15, fill: C.muted });
    T(g3, lx + lw, ly + 30, m('p') + sub('h'), { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    S.taboo = el('rect', { x: 0, y: ly - 26, width: 0, height: 52, rx: 6, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6 }, g3);
    S.mean = el('line', { x1: 0, y1: ly - 40, x2: 0, y2: ly + 40, stroke: C.ink, 'stroke-width': 2 }, g3);
    S.meanLab = T(g3, 0, ly - 50, '価格の平均 ' + m('p̄') + sub(m('t')), { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    S.ceDot = el('circle', { cx: 0, cy: ly, r: 8, fill: C.a }, g3);
    S.cvpDot = el('circle', { cx: 0, cy: ly, r: 8, fill: C.b }, g3);
    var lab3 = at(19.0, el('g', {}, g3));
    T(lab3, lx, ly + 84, '橙の点：確実性等価の価格（禁止区間の中）', { 'font-size': 14, fill: C.a });
    T(lab3, lx, ly + 110, '青の点：CVP が代わりに付ける価格（区間の外）', { 'font-size': 14, fill: C.b });
    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX + 20, 160, '制御された分散の価格（CVP）', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p3, PX + 20, 212, 'Var(' + m('p') + ')' + sub(m('t')) + ' ≥ ' + m('c') + '·' + m('t') + sup('α−1'), { 'font-size': 26, 'font-weight': 700, fill: C.b });
    T(p3, PX + 20, 258, '確実性等価の価格でこれが崩れる', { 'font-size': 15, fill: C.ink });
    T(p3, PX + 20, 284, 'ときだけ、禁止区間の外の価格に', { 'font-size': 15, fill: C.ink });
    T(p3, PX + 20, 330, '区間の幅は ' + m('t') + ' とともに縮む', { 'font-size': 15, fill: C.ink });
    T(g3, 940, 520, '模式図（点の動きは説明用）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: regret and numbers =====
    var g4 = S.g[3];
    var rows = [
      { y: 108, t: 'Theorem 1（α &gt; 1/2）', v: 'O(' + m('T') + sup('α') + ' + ' + m('T') + sup('1−α') + ' log ' + m('T') + ')', c: C.b, bg: C.bsoft },
      { y: 206, t: 'Corollary 1（α = 1/2 + δ）', v: 'O(' + m('T') + sup('1/2+δ') + ')', c: C.b, bg: C.bsoft }
    ];
    rows.forEach(function (r, k) {
      var g = at(24.6 + k * 1.4, el('g', {}, g4));
      el('rect', { x: 90, y: r.y, width: 780, height: 80, rx: 12, fill: r.bg, stroke: r.c, 'stroke-width': 1.8 }, g);
      T(g, 116, r.y + 34, r.t, { 'font-size': 16, 'font-weight': 650, fill: r.c });
      T(g, 116, r.y + 62, 'regret のオーダー', { 'font-size': 13, fill: C.muted });
      T(g, 846, r.y + 52, r.v, { 'font-size': 26, 'font-weight': 700, fill: r.c, 'text-anchor': 'end' });
    });
    var g4b = at(27.6, el('g', {}, g4));
    T(g4b, 90, 330, '数値例：ベルヌーイ・ロジットの需要、' + m('T') + ' = 1000 の平均相対 regret', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    var bx = 320, bs = 60;   // px per percent
    S.bar1 = el('rect', { x: bx, y: 350, width: 0, height: 34, rx: 5, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, g4b);
    S.bar2 = el('rect', { x: bx, y: 396, width: 0, height: 34, rx: 5, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, g4b);
    T(g4b, bx - 12, 373, 'CVP（' + m('c') + ' = 1）', { 'font-size': 14, fill: C.b, 'text-anchor': 'end', 'font-weight': 650 });
    T(g4b, bx - 12, 419, 'MLE-cycle（1 段）', { 'font-size': 14, fill: C.a, 'text-anchor': 'end', 'font-weight': 650 });
    S.v1 = T(g4b, bx + 2.08 * bs + 10, 373, '2.08%', { 'font-size': 15, fill: C.b, 'font-weight': 700 });
    S.v2 = T(g4b, bx + 6.08 * bs + 10, 419, '6.08%', { 'font-size': 15, fill: C.a, 'font-weight': 700 });
    S.bs = bs;
    T(g4, 940, 520, '出典：論文の Theorem 1・Corollary 1 と数値例の表（問題集合 5）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: title card =====
    var g5 = S.g[4];
    var card = at(32.4, el('g', {}, g5));
    var boxes = [
      { x: 76, t: '確実性等価の価格', v: '収束しないことがある', col: C.a, bg: '#FCEBDF' },
      { x: 356, t: 'CVP の regret', v: 'O(' + m('T') + sup('1/2+δ') + ')', col: C.b, bg: C.bsoft },
      { x: 636, t: '需要の分布', v: '一般化線形モデル', col: C.b, bg: C.bsoft }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card);
      T(card, b.x + 126, 148, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 194, b.v, { 'font-size': 19, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card);
    T(card, 76, 304, 'Management Science 60(3) · 2014', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card, 76, 344, 'Simultaneously Learning and Optimizing', { 'font-size': 24, 'font-weight': 700, fill: C.ink });
    T(card, 76, 376, 'Using Controlled Variance Pricing', { 'font-size': 24, 'font-weight': 700, fill: C.ink });
    T(card, 76, 420, 'Arnoud V. den Boer · Bert Zwart', { 'font-size': 14.5, fill: C.muted });
    T(card, 76, 456, 'https://doi.org/10.1287/mnsc.2013.1788', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

    S.lx = lx; S.lw = lw; S.ly = ly;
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

    // Scene 2
    S.ce.setAttribute('stroke-dashoffset', (1 - seg(t, 8.8, 12.0)).toFixed(3));

    // Scene 3: taboo interval shrinks around a drifting mean
    var k = seg(t, 17.2, 22.5);
    var mx = S.lx + S.lw * (0.42 + 0.06 * k);
    var half = S.lw * (0.16 - 0.10 * k);
    S.taboo.setAttribute('x', (mx - half).toFixed(1));
    S.taboo.setAttribute('width', (2 * half).toFixed(1));
    S.mean.setAttribute('x1', mx.toFixed(1)); S.mean.setAttribute('x2', mx.toFixed(1));
    S.meanLab.setAttribute('transform', 'translate(' + mx.toFixed(1) + ',0)');
    var ce = mx + half * 0.45;
    S.ceDot.setAttribute('cx', ce.toFixed(1));
    S.ceDot.setAttribute('opacity', seg(t, 18.4, 18.9).toFixed(3));
    var mv = seg(t, 19.2, 20.2);
    S.cvpDot.setAttribute('cx', (ce + (mx + half + 14 - ce) * mv).toFixed(1));
    S.cvpDot.setAttribute('opacity', seg(t, 19.0, 19.3).toFixed(3));

    // Scene 4: bars
    S.bar1.setAttribute('width', (2.08 * S.bs * seg(t, 28.0, 29.0)).toFixed(1));
    S.bar2.setAttribute('width', (6.08 * S.bs * seg(t, 28.4, 29.6)).toFixed(1));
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
