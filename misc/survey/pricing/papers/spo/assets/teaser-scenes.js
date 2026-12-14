// =====================================================================
// teaser-scenes.js — Elmachtoub & Grigas, Smart "Predict, then Optimize"
// (arXiv 1710.08005 v5; Management Science 2022), unofficial explainer. Player: teaser-engine.js.
// Scenes 1–3 and 5 are schematics (labelled 模式図). Scene 4 draws the exact 1-D case of
// Propositions 1 and 4 (0-1 loss and hinge loss at 2ĉ, true label c = +1).
// Scene 5 shows only the qualitative trend stated in Sec. 6.1 (no numbers are read off the figures).
// Colours: orange = prediction-error losses and the wrong decision; blue = SPO / SPO+ and the right decision.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '特徴量から費用を予測し、その予測を入れた最適化問題を解いて決定する。', en: '' },
    { ja: '真の費用から同じ距離の予測でも、<span class="A">選ばれる決定が変わる</span>ことがある。', en: '' },
    { ja: '<span class="B">SPO 損失</span>は、予測で選んだ決定の真の費用と、真の最適値との差である。', en: '' },
    { ja: '非凸な SPO 損失を、凸な上界の <span class="B">SPO+</span> に置き換えて学習する。', en: '' },
    { ja: '誤特定が大きいほど、SPO+ の線形モデルが<span class="A">最小二乗</span>より良い決定を導いた。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 620;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function box(p, x, y, w, h, fill, stroke) {
    return el('rect', { x: x, y: y, width: w, height: h, rx: 12, fill: fill, stroke: stroke, 'stroke-width': 1.6 }, p);
  }
  function arrow(p, x1, y1, x2, y2, col) {
    el('line', { x1: x1, y1: y1, x2: x2 - 8, y2: y2, stroke: col, 'stroke-width': 2.2 }, p);
    el('polygon', { points: (x2) + ',' + y2 + ' ' + (x2 - 10) + ',' + (y2 - 6) + ' ' + (x2 - 10) + ',' + (y2 + 6), fill: col }, p);
  }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== scene 1: predict, then optimize =====
    var g1 = S.g[0];
    box(g1, 60, 210, 150, 80, C.panel, C.hair);
    T(g1, 135, 245, '特徴量 ' + m('x'), { 'font-size': 18, fill: C.ink, 'text-anchor': 'middle' });
    T(g1, 135, 272, '天気・曜日など', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    var s1a = at(1.0, el('g', {}, g1));
    arrow(s1a, 212, 250, 262, 250, C.ink);
    box(s1a, 265, 210, 170, 80, '#fff', C.ink);
    T(s1a, 350, 245, '予測モデル', { 'font-size': 17, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(s1a, 350, 272, m('ĉ') + ' = ' + m('f') + '(' + m('x') + ')', { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
    var s1b = at(2.4, el('g', {}, g1));
    arrow(s1b, 437, 250, 487, 250, C.ink);
    box(s1b, 490, 210, 200, 80, '#fff', C.ink);
    T(s1b, 590, 245, '最適化', { 'font-size': 17, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(s1b, 590, 272, 'min ' + m('ĉ') + '<tspan dy="-7" font-size="11">⊤</tspan><tspan dy="7">' + m('w') + '  s.t. ' + m('w') + ' ∈ ' + m('S') + '</tspan>', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    var s1c = at(3.8, el('g', {}, g1));
    arrow(s1c, 692, 250, 742, 250, C.ink);
    box(s1c, 745, 210, 160, 80, C.bsoft, C.b);
    T(s1c, 825, 245, '決定', { 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(s1c, 825, 272, m('w') + '*(' + m('ĉ') + ')', { 'font-size': 16, fill: C.b, 'text-anchor': 'middle' });
    var s1d = at(5.0, el('g', {}, g1));
    T(s1d, 480, 370, '例：所要時間を予測して経路を決める、需要を予測して在庫を決める', { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' });
    T(s1d, 480, 404, '学習はふつう予測の誤差 ‖' + m('ĉ') + ' − ' + m('c') + '‖² で行う', { 'font-size': 16, fill: C.a, 'text-anchor': 'middle' });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 2: same prediction error, different decisions =====
    var g2 = S.g[1];
    el('polygon', { points: '270,410 420,370 390,200 240,160 110,220 170,330', fill: C.panel, stroke: C.ink, 'stroke-width': 1.8 }, g2);
    T(g2, 270, 280, m('S'), { 'font-size': 22, fill: C.muted, 'text-anchor': 'middle' });
    // optimal vertex for true c (minimise c^T w): vertex (330,410) bottom
    S.vTrue = el('circle', { cx: 270, cy: 410, r: 9, fill: C.b }, g2);
    S.vWrong = el('circle', { cx: 420, cy: 370, r: 9, fill: C.a, opacity: 0 }, g2);
    var s2b = at(9.6, el('g', {}, g2));
    T(s2b, PX, 150, '真の費用 ' + m('c') + ' の最適解', { 'font-size': 17, fill: C.ink });
    el('circle', { cx: PX + 10, cy: 186, r: 8, fill: C.b }, s2b);
    T(s2b, PX + 28, 192, '予測 A：同じ頂点を選ぶ', { 'font-size': 16, fill: C.b });
    var s2c = at(11.6, el('g', {}, g2));
    el('circle', { cx: PX + 10, cy: 226, r: 8, fill: C.a }, s2c);
    T(s2c, PX + 28, 232, '予測 B：別の頂点を選ぶ', { 'font-size': 16, fill: C.a });
    T(s2c, PX, 290, 'A と B は ' + m('c') + ' からの距離が同じ', { 'font-size': 16, fill: C.ink });
    T(s2c, PX, 318, '＝二乗誤差は同じ', { 'font-size': 16, fill: C.ink });
    T(s2c, PX, 362, '決定の良し悪しは', { 'font-size': 16, fill: C.muted });
    T(s2c, PX, 386, '予測の誤差では測れない', { 'font-size': 16, fill: C.muted });
    // three direction arrows drawn from a point outside the polygon (directions of -c, -ĉA, -ĉB)
    var dg = el('g', {}, g2);
    S.dirs = [
      { col: C.ink, ang: 1.57, t0: 9.0, lab: '−' + '<tspan ' + MI + '>c</tspan>' },
      { col: C.b, ang: 2.07, t0: 10.0, lab: '−' + '<tspan ' + MI + '>ĉ</tspan>A' },
      { col: C.a, ang: 1.07, t0: 11.6, lab: '−' + '<tspan ' + MI + '>ĉ</tspan>B' }
    ].map(function (d) {
      var g = el('g', {}, dg);
      var bx = 520, by = 190, L = 80;
      var x2 = bx + L * Math.cos(d.ang), y2 = by + L * Math.sin(d.ang);
      el('line', { x1: bx, y1: by, x2: x2, y2: y2, stroke: d.col, 'stroke-width': 3 }, g);
      el('circle', { cx: x2, cy: y2, r: 4.5, fill: d.col }, g);
      T(g, x2 + (Math.cos(d.ang) < 0 ? -10 : 10), y2 + 22, d.lab, { 'font-size': 15, fill: d.col, 'text-anchor': Math.cos(d.ang) < 0 ? 'end' : 'start' });
      return { g: g, t0: d.t0 };
    });
    T(g2, 520, 172, '費用の向き', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    T(g2, 940, 520, '模式図（論文 Figure 1 の考え方を描き直した）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 3: SPO loss =====
    var g3 = S.g[2];
    el('line', { x1: 120, y1: 420, x2: 480, y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    S.bar3a = el('rect', { x: 160, y: 420, width: 110, height: 0, fill: C.b }, g3);
    S.bar3b = el('rect', { x: 330, y: 420, width: 110, height: 0, fill: C.a }, g3);
    S.gap3 = el('rect', { x: 330, y: 420, width: 110, height: 0, fill: 'none', stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, g3);
    T(g3, 215, 450, '真の最適値 ' + m('z') + '*(' + m('c') + ')', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    T(g3, 385, 450, m('c') + '<tspan dy="-7" font-size="10">⊤</tspan><tspan dy="7">' + m('w') + '*(' + m('ĉ') + ')</tspan>', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle' });
    T(g3, 300, 150, '小さいほど良い（費用）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    var p3 = at(18.6, el('g', {}, g3));
    T(p3, PX - 60, 180, 'SPO 損失', { 'font-size': 20, 'font-weight': 700, fill: C.b });
    T(p3, PX - 60, 226, 'ℓ<tspan font-size="12" dy="5">SPO</tspan><tspan dy="-5">(' + m('ĉ') + ', ' + m('c') + ') = ' + m('c') + '<tspan dy="-7" font-size="11">⊤</tspan><tspan dy="7">' + m('w') + '*(' + m('ĉ') + ') − ' + m('z') + '*(' + m('c') + ')</tspan></tspan>', { 'font-size': 19, fill: C.ink });
    var p3b = at(20.4, el('g', {}, g3));
    T(p3b, PX - 60, 290, '予測で選んだ決定を、真の費用で評価した損', { 'font-size': 16, fill: C.ink });
    T(p3b, PX - 60, 330, '非凸で、不連続にもなる', { 'font-size': 16, fill: C.a });
    T(p3b, PX - 60, 356, '（2 値分類の 0-1 損失を含む）', { 'font-size': 15, fill: C.muted });
    T(g3, 940, 520, '模式図（棒の高さは例）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 4: SPO+ as convex upper bound (1-D case, c = +1) =====
    var g4 = S.g[3];
    var X0 = 110, X1 = 530, Y0 = 420, sx = 105, sy = 70; // ĉ in [-2, 2], loss in [0, 5]
    function px(v) { return (X0 + X1) / 2 + v * sx; }
    function py(v) { return Y0 - v * sy; }
    el('line', { x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: px(0), y1: Y0 + 6, x2: px(0), y2: py(4.6), stroke: C.hair, 'stroke-width': 1.5 }, g4);
    T(g4, X1, Y0 + 28, '予測 ' + m('ĉ'), { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g4, px(0), Y0 + 28, '0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g4, px(0.5), Y0 + 28, '1/2', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    // SPO (0-1) loss: 1 for ĉ<0, 0 for ĉ>0
    el('path', { d: 'M' + px(-2) + ',' + py(1) + ' L' + px(0) + ',' + py(1) + ' M' + px(0) + ',' + py(0) + ' L' + px(2) + ',' + py(0), stroke: C.a, 'stroke-width': 4, fill: 'none' }, g4);
    T(g4, px(-1.95), py(1) - 12, 'SPO 損失（0-1 損失）', { 'font-size': 15, fill: C.a });
    S.plus = el('path', { d: 'M' + px(-2) + ',' + py(5) + ' L' + px(0.5) + ',' + py(0) + ' L' + px(2) + ',' + py(0), stroke: C.b, 'stroke-width': 4, fill: 'none', 'stroke-dasharray': '1000', 'stroke-dashoffset': '1000' }, g4);
    var lab4 = at(26.0, el('g', {}, g4));
    T(lab4, px(-0.9), py(3.2), 'SPO+ = max{0, 1 − 2' + m('ĉ') + '}', { 'font-size': 15, fill: C.b });
    var p4 = at(27.0, el('g', {}, g4));
    T(p4, PX, 160, '双対性で上から抑え、', { 'font-size': 17, fill: C.ink });
    T(p4, PX, 188, '凹な ' + m('z') + '* を 1 次で近似', { 'font-size': 17, fill: C.ink });
    T(p4, PX, 248, '凸で、SPO 損失の上界', { 'font-size': 20, 'font-weight': 700, fill: C.b });
    T(p4, PX, 290, '劣勾配 2(' + m('w') + '*(' + m('c') + ') − ' + m('w') + '*(2' + m('ĉ') + ' − ' + m('c') + '))', { 'font-size': 16, fill: C.ink });
    T(p4, PX, 316, '＝最適化を解くだけで計算できる', { 'font-size': 15, fill: C.muted });
    T(p4, PX, 370, '1 次元では SVM のヒンジ損失', { 'font-size': 15, fill: C.muted });
    T(g4, 940, 520, '真のラベル c = +1 の 1 次元の場合（Proposition 1・4）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 5: trend vs misspecification =====
    var g5 = S.g[4];
    var A0 = 120, A1 = 520, B0 = 420, B1 = 150;
    el('line', { x1: A0, y1: B0, x2: A1, y2: B0, stroke: C.ink, 'stroke-width': 1.5 }, g5);
    el('line', { x1: A0, y1: B0, x2: A0, y2: B1, stroke: C.ink, 'stroke-width': 1.5 }, g5);
    T(g5, (A0 + A1) / 2, B0 + 34, '多項式の次数（誤特定の大きさ）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g5, A0 - 10, B1 - 12, '決定の損失', { 'font-size': 15, fill: C.muted, 'text-anchor': 'start' });
    var degs = [1, 2, 4, 6, 8];
    degs.forEach(function (d, i) { T(g5, A0 + 40 + i * 85, B0 + 18, String(d), { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' }); });
    var ls = [0.05, 0.08, 0.35, 0.7, 0.95], spo = [0.06, 0.09, 0.2, 0.3, 0.36];
    function path(v) { return v.map(function (y, i) { return (i ? 'L' : 'M') + (A0 + 40 + i * 85) + ',' + (B0 - 20 - y * 230); }).join(' '); }
    S.l5a = el('path', { d: path(ls), stroke: C.a, 'stroke-width': 3.2, fill: 'none', 'stroke-dasharray': '700', 'stroke-dashoffset': '700' }, g5);
    S.l5b = el('path', { d: path(spo), stroke: C.b, 'stroke-width': 3.2, fill: 'none', 'stroke-dasharray': '700', 'stroke-dashoffset': '700' }, g5);
    var lg5 = at(34.4, el('g', {}, g5));
    T(lg5, A1 - 10, B0 - 20 - 0.95 * 230 + 4, '最小二乗', { 'font-size': 15, fill: C.a, 'text-anchor': 'end' });
    T(lg5, A1 + 8, B0 - 20 - 0.36 * 230 + 5, 'SPO+', { 'font-size': 15, fill: C.b });
    var p5 = at(35.0, el('g', {}, g5));
    T(p5, PX, 170, '5×5 格子の最短路', { 'font-size': 17, fill: C.ink });
    T(p5, PX, 196, '辺 40 本・特徴量 5 個', { 'font-size': 15, fill: C.muted });
    T(p5, PX, 250, '次数 1〜2：ほぼ同じ', { 'font-size': 17, fill: C.ink });
    T(p5, PX, 290, '次数が大きい：SPO+ が最良', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p5, PX, 330, '（n = 5000 ではランダム', { 'font-size': 15, fill: C.muted });
    T(p5, PX, 352, '　フォレストと同程度）', { 'font-size': 15, fill: C.muted });
    T(g5, 940, 520, '模式図（論文 6.1 節が述べる傾向だけを描いた。線の値は架空）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
    items.forEach(function (it) { it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.6)); });
    S.dirs.forEach(function (d) { d.g.setAttribute('opacity', seg(t, d.t0, d.t0 + 0.6)); });
    S.vWrong.setAttribute('opacity', seg(t, 11.6, 12.2));
    var h3 = seg(t, 17.0, 18.2);
    S.bar3a.setAttribute('y', 420 - 150 * h3); S.bar3a.setAttribute('height', 150 * h3);
    S.bar3b.setAttribute('y', 420 - 220 * h3); S.bar3b.setAttribute('height', 220 * h3);
    var gp = seg(t, 18.6, 19.4);
    S.gap3.setAttribute('y', 420 - 220 * h3); S.gap3.setAttribute('height', 70 * gp);
    S.plus.setAttribute('stroke-dashoffset', String(1000 * (1 - seg(t, 25.0, 26.6))));
    S.l5a.setAttribute('stroke-dashoffset', String(700 * (1 - seg(t, 32.8, 34.4))));
    S.l5b.setAttribute('stroke-dashoffset', String(700 * (1 - seg(t, 32.8, 34.4))));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 29.5 });
})();
