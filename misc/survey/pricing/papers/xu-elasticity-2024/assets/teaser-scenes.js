// =====================================================================
// teaser-scenes.js — J. Xu, Y.-X. Wang,
// Pricing with Contextual Elasticity and Heteroscedastic Valuation
// (ICML 2024; arXiv:2312.15999), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: products differ in how steeply demand falls with price; older models share one slope (模式図).
// Scene 2: RMLP-2 explores at fixed rounds k(k+1)/2; the adversary puts x = [1,0] exactly there (Sec 5, 模式図).
// Scene 3: PwP perturbs the greedy price by +/- Delta; d log T / Delta^2 vs T Delta^2 trade-off (Eq. 9, 模式図).
// Scene 4: fitted log-log slopes printed in the legends of Figure 1a / 1b.
// Scene 5: takeaway badges + title card.
// Colours: orange = existing models / RMLP-2 / shared elasticity;
//          blue   = contextual elasticity and PwP.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '価格への反応の強さ（弾力性）は商品ごとに違うのに、従来のモデルは<span class="A">弾力性をどの商品でも同じ</span>にしていた。', en: '' },
    { ja: '決まった時刻だけで探索する方法は、<span class="A">その時刻を狙った特徴量の系列</span>を与えられると学習が止まる。', en: '' },
    { ja: '貪欲な価格を<span class="B">±Δ だけ揺らす</span>と、失う収益も得る情報も Δ² の程度で、両者を釣り合わせると O(√(dT log T)) になる。', en: '' },
    { ja: 'シミュレーションでは、敵対的な系列で RMLP-2 の regret の傾きが 0.959 に上がり、<span class="B">PwP は 0.513</span> にとどまった。', en: '' },
    { ja: '弾力性が特徴量で変わるモデルで、敵対的な特徴量にも耐える regret の上界を示し、下界と log T の因子を除いて一致させた。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 670;
  function sup(s) { return '<tspan baseline-shift="super" font-size="70%">' + s + '</tspan>'; }
  function op(node, v) { node.setAttribute('opacity', v.toFixed(3)); }

  // ---------- Scene 1: toy purchase probability S(beta p - u), logistic ----------
  var S1 = { x0: 90, x1: 580, yTop: 150, yBot: 420 };
  function prob(p, beta, u) { return 1 / (1 + Math.exp((beta * p - u) / 0.07)); }
  function curve1(beta, u) {
    var d = '';
    for (var i = 0; i <= 80; i++) {
      var p = i / 80, x = S1.x0 + p * (S1.x1 - S1.x0), y = S1.yBot - prob(p, beta, u) * (S1.yBot - S1.yTop);
      d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    }
    return d;
  }

  // ---------- Scene 2: timeline ----------
  var NR = 28, EXPL = [1, 3, 6, 10, 15, 21, 28];
  function rx(i) { return 80 + (i - 1) * 18.2; }

  // ---------- Scene 3: trade-off (schematic shapes of d log T / Delta^2 and T Delta^2) ----------
  var S3 = { x0: 90, x1: 580, yTop: 250, yBot: 470 };
  function est(dl) { return 0.035 / (dl * dl); }      // toy constants
  function loss(dl) { return 3.5 * dl * dl; }
  var DOPT = Math.pow(0.035 / 3.5, 0.25);              // where the two terms meet
  function dx3(dl) { return S3.x0 + (dl - 0.13) / (0.62 - 0.13) * (S3.x1 - S3.x0); }
  function dy3(v) { return S3.yBot - Math.min(v, 2.2) / 2.2 * (S3.yBot - S3.yTop); }
  function path3(f) {
    var d = '';
    for (var i = 0; i <= 80; i++) {
      var dl = 0.13 + i / 80 * 0.49;
      d += (i ? 'L' : 'M') + dx3(dl).toFixed(1) + ' ' + dy3(f(dl)).toFixed(1);
    }
    return d;
  }
  function deltaAt(t) {                                // sweep, then settle at the balance point
    var a = seg(t, 18.2, 20.0), b = seg(t, 20.0, 21.6);
    return 0.15 + (0.55 - 0.15) * a - (0.55 - DOPT) * b;
  }

  // ---------- Scene 4: slopes from the legends of Figure 1a / 1b ----------
  var BARS = [
    { grp: 0, name: 'PwP', v: 0.557, col: C.b },
    { grp: 0, name: 'RMLP-2', v: 0.552, col: C.a },
    { grp: 1, name: 'PwP', v: 0.513, col: C.b },
    { grp: 1, name: 'RMLP-2', v: 0.959, col: C.a }
  ];
  var S4 = { yBot: 450, yTop: 150, x0: 100, x1: 580 };
  function py4(v) { return S4.yBot - v / 1.0 * (S4.yBot - S4.yTop - 20); }
  function bx4(i) { return [140, 225, 370, 455][i]; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1 =====
    var g1 = S.g[0];
    t2(g1, 60, 82, '価格を上げたときの購買確率の下がり方', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: S1.x0, y1: S1.yBot, x2: S1.x1 + 10, y2: S1.yBot, stroke: C.ink, 'stroke-width': 1.4 }, g1);
    el('line', { x1: S1.x0, y1: S1.yBot, x2: S1.x0, y2: S1.yTop - 12, stroke: C.ink, 'stroke-width': 1.4 }, g1);
    t2(g1, S1.x1, S1.yBot + 30, '価格 p', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    t2(g1, S1.x0 - 10, S1.yTop + 4, '1', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    t2(g1, S1.x0 - 10, S1.yBot + 5, '0', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    t2(g1, S1.x0 + 8, S1.yTop - 20, '購買確率 S(xᵀη*·p − xᵀθ*)', '', { 'font-size': 14.5, fill: C.muted });
    S.s1old = el('g', {}, g1);
    el('path', { d: curve1(1.0, 0.30), fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '9 6' }, S.s1old);
    el('path', { d: curve1(1.0, 0.62), fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '9 6' }, S.s1old);
    el('line', { x1: 420, y1: 194, x2: 452, y2: 194, stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '9 6' }, S.s1old);
    t2(S.s1old, 460, 199, '従来：傾きが共通', '', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    S.s1new = el('g', {}, g1);
    el('path', { d: curve1(2.2, 0.66), fill: 'none', stroke: C.b, 'stroke-width': 3.4 }, S.s1new);
    el('path', { d: curve1(0.75, 0.40), fill: 'none', stroke: C.b, 'stroke-width': 3.4 }, S.s1new);
    el('line', { x1: 420, y1: 226, x2: 452, y2: 226, stroke: C.b, 'stroke-width': 3.4 }, S.s1new);
    t2(S.s1new, 460, 231, '本論文：商品ごと', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(S.s1new, 104, 336, '商品 A：急', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(S.s1new, 430, 360, '商品 B：なだらか', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 140, '売り手に見えるもの', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 174, '特徴量 x_t、出した価格 p_t、', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 200, '買ったかどうかだけ', '', { 'font-size': 15.5, fill: C.ink });
    S.p1b = el('g', {}, g1);
    t2(S.p1b, PX, 258, '本論文のモデル', '', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    t2(S.p1b, PX, 292, '傾き（弾力性の係数）', '', { 'font-size': 15.5, fill: C.ink });
    t2(S.p1b, PX, 318, 'xᵀη* が特徴量で変わる。', '', { 'font-size': 15.5, fill: C.ink });
    t2(S.p1b, PX, 354, '評価額で見ると、雑音が', '', { 'font-size': 15.5, fill: C.ink });
    t2(S.p1b, PX, 380, '1/xᵀη* 倍される異分散', '', { 'font-size': 15.5, fill: C.ink });
    t2(S.p1b, PX, 406, 'なモデルと同値になる。', '', { 'font-size': 15.5, fill: C.ink });
    t2(g1, 940, 518, '模式図（論文 1 節の式 (1)(2)、曲線は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2 =====
    var g2 = S.g[1];
    t2(g2, 60, 82, 'RMLP-2 の純粋な探索の時刻と、敵対的な特徴量の系列', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    t2(g2, 60, 150, '時刻 t', '', { 'font-size': 14.5, fill: C.muted });
    S.s2r = [];
    for (var i = 1; i <= NR; i++) {
      var isE = EXPL.indexOf(i) >= 0, g = el('g', {}, g2);
      var box = el('rect', { x: rx(i) - 7.5, y: 170, width: 15, height: 46, rx: 3, fill: isE ? C.a : '#E5E9F0' }, g);
      S.s2r.push({ g: g, box: box, e: isE, i: i });
    }
    [1, 3, 6, 10, 15, 21, 28].forEach(function (k) {
      t2(g2, rx(k), 238, String(k), '', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle' });
    });
    S.s2leg = el('g', {}, g2);
    el('rect', { x: 80, y: 272, width: 18, height: 18, rx: 3, fill: C.a }, S.s2leg);
    t2(S.s2leg, 108, 287, '探索の回（t = k(k+1)/2）：x_t = [1, 0]', '', { 'font-size': 15, fill: C.ink });
    el('rect', { x: 80, y: 304, width: 18, height: 18, rx: 3, fill: '#CBD2DC' }, S.s2leg);
    t2(S.s2leg, 108, 319, 'それ以外の回：x_t = [0, 1]', '', { 'font-size': 15, fill: C.ink });
    S.s2box = el('g', {}, g2);
    el('rect', { x: 80, y: 360, width: 510, height: 96, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, S.s2box);
    t2(S.s2box, 335, 396, '探索の回に2番目の成分が現れない', '', { 'font-size': 19, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    t2(S.s2box, 335, 428, 'θ*[2] と η*[2] をまったく学べない', '', { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 144, 'RMLP-2 の弱点', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.a });
    t2(p2, PX, 184, 'エポックの最初の回だけで', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 210, '純粋な探索をし、推定は', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 236, '特徴量の分布に頼る。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 284, '探索の時刻は決まっている', '', { 'font-size': 15.5, fill: C.muted });
    t2(p2, PX, 310, 'ので、事前に系列を決める', '', { 'font-size': 15.5, fill: C.muted });
    t2(p2, PX, 336, '敵対者でも狙える。', '', { 'font-size': 15.5, fill: C.muted });
    t2(g2, 940, 518, '模式図（論文 5 節の敵対的な系列の作り方）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3 =====
    var g3 = S.g[2];
    t2(g3, 60, 82, 'PwP：貪欲な価格を ±Δ だけ揺らして出す', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: 90, y1: 170, x2: 580, y2: 170, stroke: C.ink, 'stroke-width': 1.4 }, g3);
    t2(g3, 580, 198, '価格', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.s3hat = el('g', {}, g3);
    el('line', { x1: 335, y1: 150, x2: 335, y2: 190, stroke: C.ink, 'stroke-width': 2.4 }, S.s3hat);
    t2(S.s3hat, 335, 140, '貪欲な価格 p̂_t', '', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    S.s3span = el('rect', { x: 335, y: 163, width: 0, height: 14, rx: 4, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.4 }, g3);
    S.s3m = el('circle', { cx: 0, cy: 170, r: 8, fill: C.b }, g3);
    S.s3p = el('circle', { cx: 0, cy: 170, r: 8, fill: C.b }, g3);
    S.s3lm = t2(g3, 0, 210, 'p̂ − Δ', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.s3lp = t2(g3, 0, 210, 'p̂ + Δ', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    el('line', { x1: S3.x0, y1: S3.yBot, x2: S3.x1, y2: S3.yBot, stroke: C.ink, 'stroke-width': 1.4 }, g3);
    el('line', { x1: S3.x0, y1: S3.yBot, x2: S3.x0, y2: S3.yTop - 6, stroke: C.ink, 'stroke-width': 1.4 }, g3);
    t2(g3, S3.x1, S3.yBot + 24, '摂動の大きさ Δ', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    el('path', { d: path3(est), fill: 'none', stroke: C.a, 'stroke-width': 2.4, 'stroke-dasharray': '7 5' }, g3);
    el('path', { d: path3(loss), fill: 'none', stroke: C.a, 'stroke-width': 2.4 }, g3);
    el('path', { d: path3(function (d) { return est(d) + loss(d); }), fill: 'none', stroke: C.b, 'stroke-width': 3.4 }, g3);
    [['7 5', C.a, 2.4, '推定の誤差 d log T / Δ²'], ['', C.a, 2.4, '揺らして失う収益 TΔ²'], ['', C.b, 3.4, '合計']].forEach(function (L, i) {
      var y = 262 + i * 22;
      el('line', { x1: 330, y1: y, x2: 360, y2: y, stroke: L[1], 'stroke-width': L[2], 'stroke-dasharray': L[0] }, g3);
      t2(g3, 368, y + 5, L[3], '', { 'font-size': 14, fill: L[1] });
    });
    S.s3dot = el('circle', { cx: 0, cy: 0, r: 7, fill: C.b }, g3);
    S.s3opt = t2(g3, dx3(DOPT), S3.yBot + 24, 'Δ ≈ (d log T / T)' + sup('1/4'), '', { 'font-size': 14.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 144, '揺らす理由', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 182, 'E[p_t²] = p̂_t² + Δ² なので、', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 208, '対数尤度が θ と η の両方向', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 234, 'に強く凸になる。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 280, '収益の損失　O(Δ²)', '', { 'font-size': 15.5, fill: C.a, 'font-weight': 650 });
    t2(p3, PX, 308, 'Fisher 情報　+O(Δ²)·I', '', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    t2(p3, PX, 354, '更新は Online Newton Step', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 380, 'を1回、計算量は O(d²)。', '', { 'font-size': 15.5, fill: C.ink });
    S.p3r = t2(g3, PX, 432, '合計 O(√(dT log T))', '', { 'font-size': 19, 'font-weight': 700, fill: C.b });
    t2(g3, 940, 518, '模式図（論文 4.1 節・式 (9)、曲線の定数は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4 =====
    var g4 = S.g[3];
    t2(g4, 60, 82, '累積 regret の log-log の傾き（T = 2' + sup('16') + '、d = 2、20 回）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: S4.x0, x2: S4.x1, y1: S4.yBot, y2: S4.yBot, stroke: C.ink, 'stroke-width': 1.4 }, g4);
    [[0.5, '0.5（√T）'], [1.0, '1（T に比例）']].forEach(function (r) {
      el('line', { x1: S4.x0, x2: S4.x1, y1: py4(r[0]), y2: py4(r[0]), stroke: C.muted, 'stroke-width': 1.2, 'stroke-dasharray': '5 4' }, g4);
      t2(g4, S4.x1 + 6, py4(r[0]) + 5, r[1], '', { 'font-size': 14, fill: C.muted });
    });
    t2(g4, 182, S4.yBot + 30, '確率的な特徴量', '', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    t2(g4, 412, S4.yBot + 30, '敵対的な特徴量', '', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    S.s4 = BARS.map(function (b, i) {
      var g = el('g', {}, g4);
      var r = el('rect', { x: bx4(i) - 30, y: S4.yBot, width: 60, height: 0, rx: 4, fill: b.col }, g);
      var lab = t2(g, bx4(i), py4(b.v) - 10, b.v.toFixed(3), '', { 'font-size': 16, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      var nm = t2(g, bx4(i), S4.yBot - 12, b.name, '', { 'font-size': 13.5, 'font-weight': 700, fill: '#fff', 'text-anchor': 'middle' });
      return { g: g, r: r, lab: lab, nm: nm, b: b, i: i };
    });
    var p4 = S.p4 = el('g', {}, g4);
    el('rect', { x: PX, y: 120, width: 270, height: 150, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, p4);
    t2(p4, PX + 16, 150, '敵対的な系列で', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 186, 'PwP 0.513', '', { 'font-size': 21, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 218, 'RMLP-2 の改良版 0.959', '', { 'font-size': 16, fill: C.a, 'font-weight': 650 });
    t2(p4, PX + 16, 248, 'RMLP-2 はほぼ線形の regret', '', { 'font-size': 14.5, fill: C.ink });
    el('rect', { x: PX, y: 288, width: 270, height: 112, rx: 12, fill: '#F2F4F7', stroke: '#CBD2DC', 'stroke-width': 1.4 }, p4);
    t2(p4, PX + 16, 318, '確率的な系列では', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });
    t2(p4, PX + 16, 346, 'どちらも約 0.56', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    t2(p4, PX + 16, 374, '（理論の √(T log T) に近い）', '', { 'font-size': 14.5, fill: C.ink });
    t2(g4, 940, 518, '論文 Figure 1a・1b の凡例に印字された傾き', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5 =====
    var g5 = S.g[4];
    var badges = [
      { y: 60, title: '弾力性が特徴量で変わる需要モデル', desc: '係数 xᵀη* の需要は、雑音が商品ごとに違う異分散な評価額のモデルと同値（1 節）。' },
      { y: 144, title: 'PwP：O(√(dT log T))、敵対的な特徴量でも', desc: '価格を ±Δ 揺らして対数尤度を強く凸にし、Online Newton Step で学ぶ（Theorem 4.1）。' },
      { y: 228, title: '下界 Ω(√(dT)) と log T の因子を除いて一致', desc: 'd 個の1次元の問題に分けて下界を作る（Theorem 4.5）。' }
    ];
    S.s5b = badges.map(function (b) {
      var bg = el('g', {}, g5);
      el('rect', { x: 60, y: b.y, width: 840, height: 70, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, bg);
      t2(bg, 82, b.y + 29, b.title, '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
      t2(bg, 82, b.y + 55, b.desc, '', { 'font-size': 14.5, fill: C.ink });
      return bg;
    });
    S.s5card = el('g', {}, g5);
    el('rect', { x: 60, y: 326, width: 840, height: 166, rx: 14, fill: '#16202E' }, S.s5card);
    t2(S.s5card, 88, 360, 'ICML 2024 · PMLR 235 · arXiv 2312.15999', '', { 'font-size': 14, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 396, 'Pricing with Contextual Elasticity', '', { 'font-size': 20, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 422, 'and Heteroscedastic Valuation', '', { 'font-size': 20, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 452, 'Jianyu Xu, Yu-Xiang Wang（UC Santa Barbara）', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 478, 'https://arxiv.org/abs/2312.15999  ·  proceedings.mlr.press/v235/xu24x.html', '', { 'font-size': 14, fill: '#94A3B8' });

    return S;
  }

  function render(S, t) {
    var a1 = seg(t, 0.0, 0.5) * (1 - seg(t, 7.6, 8.0));
    var a2 = seg(t, 8.0, 8.5) * (1 - seg(t, 15.6, 16.0));
    var a3 = seg(t, 16.0, 16.5) * (1 - seg(t, 23.6, 24.0));
    var a4 = seg(t, 24.0, 24.5) * (1 - seg(t, 32.6, 33.0));
    var a5 = seg(t, 33.0, 33.5) * (1 - seg(t, 39.6, 40.0));
    [a1, a2, a3, a4, a5].forEach(function (v, i) {
      S.g[i].setAttribute('opacity', v.toFixed(3));
      S.g[i].style.display = v > 0.002 ? '' : 'none';
    });

    if (a1 > 0.002) {
      op(S.s1old, seg(t, 0.5, 1.4) * (1 - 0.75 * seg(t, 3.6, 4.4)));
      op(S.s1new, seg(t, 3.6, 4.6));
      op(S.p1, seg(t, 1.0, 1.8));
      op(S.p1b, seg(t, 4.6, 5.4));
    }

    if (a2 > 0.002) {
      S.s2r.forEach(function (r) {
        var k = seg(t, 8.4 + r.i * 0.08, 8.8 + r.i * 0.08);
        op(r.g, k);
        var c = seg(t, 10.8, 11.6);
        r.box.setAttribute('fill', r.e ? C.a : H.mix('#E5E9F0', '#CBD2DC', c));
      });
      op(S.s2leg, seg(t, 10.8, 11.6));
      op(S.s2box, seg(t, 12.6, 13.4));
      op(S.p2, seg(t, 9.8, 10.6));
    }

    if (a3 > 0.002) {
      var dl = deltaAt(t), w = dl / 0.62 * 200;
      var side = Math.floor((t - 16) * 1.6) % 2 === 0 ? 1 : 0;
      S.s3span.setAttribute('x', (335 - w).toFixed(1));
      S.s3span.setAttribute('width', (2 * w).toFixed(1));
      S.s3m.setAttribute('cx', (335 - w).toFixed(1));
      S.s3p.setAttribute('cx', (335 + w).toFixed(1));
      op(S.s3m, seg(t, 16.6, 17.2) * (side ? 1 : 0.25));
      op(S.s3p, seg(t, 16.6, 17.2) * (side ? 0.25 : 1));
      S.s3lm.querySelector('text').setAttribute('x', (335 - w).toFixed(1));
      S.s3lp.querySelector('text').setAttribute('x', (335 + w).toFixed(1));
      op(S.s3lm, seg(t, 16.8, 17.4)); op(S.s3lp, seg(t, 16.8, 17.4));
      S.s3dot.setAttribute('cx', dx3(dl).toFixed(1));
      S.s3dot.setAttribute('cy', dy3(est(dl) + loss(dl)).toFixed(1));
      op(S.s3dot, seg(t, 18.0, 18.4));
      op(S.s3opt, seg(t, 21.4, 22.0));
      op(S.p3, seg(t, 17.2, 18.0));
      op(S.p3r, seg(t, 21.8, 22.4));
    }

    if (a4 > 0.002) {
      S.s4.forEach(function (it) {
        var k = seg(t, 24.6 + it.i * 0.7, 25.6 + it.i * 0.7), h = (S4.yBot - py4(it.b.v)) * k;
        it.r.setAttribute('y', (S4.yBot - h).toFixed(1));
        it.r.setAttribute('height', h.toFixed(1));
        op(it.lab, seg(t, 25.4 + it.i * 0.7, 25.9 + it.i * 0.7));
        op(it.nm, seg(t, 25.0 + it.i * 0.7, 25.5 + it.i * 0.7));
      });
      op(S.p4, seg(t, 28.4, 29.2));
    }

    if (a5 > 0.002) {
      S.s5b.forEach(function (bg, i) { op(bg, seg(t, 33.4 + i * 0.6, 34.0 + i * 0.6)); });
      op(S.s5card, seg(t, 35.4, 36.2));
    }
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 31.5
  });
})();
