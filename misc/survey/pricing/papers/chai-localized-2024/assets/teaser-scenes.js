// =====================================================================
// teaser-scenes.js — J. Chai, Y. Duan, J. Fan, K. Wang,
// Localized Exploration in Contextual Dynamic Pricing Achieves Dimension-Free Regret
// (arXiv:2412.19252, 2024), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: per-context linear demand and quadratic revenue; p*(x) moves with x (模式図, toy values).
// Scene 2: prices at p*(x) cannot separate theta* from theta* + c(alpha*, 2 beta*) (Lemma 1);
//          extreme-price exploration (ETC) costs d sqrt(T) (Ban & Keskin 2021, Sec 1 / 4.1.2) (模式図).
// Scene 3: the three LetC stages over time (Algorithm 1; lengths not to scale) (模式図).
// Scene 4: regret upper bound vs T in log-log, three regimes of eq. (4.15), lower bound (Theorem 3)
//          — formula curves with constants and log factors omitted, no data.
// Scene 5: takeaway badges + title card.
// Colours: orange = extreme-price (pure) exploration / ETC / d-dependent regret;
//          blue   = localized exploration around the estimated optimal price / dimension-free regret.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '特徴量ごとに需要の直線が変わり、収益を最大にする価格 p*(x) も変わる。', en: '' },
    { ja: '最適な価格だけで売ると見分けられないパラメータの方向が残り、<span class="A">両端の価格で探索すると regret は d√T</span> になる。', en: '' },
    { ja: 'LetC は両端で短く探索したあと、<span class="B">推定した最適価格の ±η だけで価格を揺らして</span>推定を磨く。', en: '' },
    { ja: '期間が次元の4乗程度を超えると、regret の上界は<span class="B">次元によらない √T log T</span> になり、下界と一致する。', en: '' },
    { ja: '揺らしの幅を臨界不等式で決めれば、短い期間から長い期間まで regret を抑えられる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 680;
  function op(node, v) { node.setAttribute('opacity', v.toFixed(3)); }
  function sup(s) { return '<tspan baseline-shift="super" font-size="70%">' + s + '</tspan>'; }

  // ---------- Scene 1 & 2: toy demand lines D = a + b p on p in [0, 1] ----------
  var P = { x0: 100, x1: 560, top: 120, bot: 300, dMax: 1.6 };      // demand panel
  var R = { top: 340, bot: 470, rMax: 0.32 };                        // revenue panel (scene 1)
  function px(p) { return P.x0 + p * (P.x1 - P.x0); }
  function pyD(d) { return P.bot - d / P.dMax * (P.bot - P.top); }
  function pyR(r) { return R.bot - r / R.rMax * (R.bot - R.top); }
  function lineD(a, b) {
    // clip to D >= 0 and p in [0, 1]
    var pEnd = Math.min(1, -a / b);
    return 'M' + px(0).toFixed(1) + ' ' + pyD(a).toFixed(1) + 'L' + px(pEnd).toFixed(1) + ' ' + pyD(a + b * pEnd).toFixed(1);
  }
  function pathR(a, b) {
    var d = '';
    for (var i = 0; i <= 50; i++) {
      var p = i / 50, r = Math.max(0, p * (a + b * p));
      d += (i ? 'L' : 'M') + px(p).toFixed(1) + ' ' + pyR(r).toFixed(1);
    }
    return d;
  }
  var CA = { a: 1.0, b: -1.0 }, CB = { a: 1.2, b: -2.0 };          // toy customers A, B
  function custAt(t) {
    var k = seg(t, 3.2, 4.6) - seg(t, 6.0, 7.2);
    return { a: CA.a + k * (CB.a - CA.a), b: CA.b + k * (CB.b - CA.b), k: k };
  }

  // ---------- Scene 3: stage timeline ----------
  var S3 = { x0: 90, x1: 600, yU: 150, yL: 410, t1: 0.16, t2: 0.50 };
  function py3(p) { return S3.yL - p * (S3.yL - S3.yU); }          // price in [0, 1] (l = 0, u = 1)

  // ---------- Scene 4: log-log chart, u = log_d T in [0, 6.5], v = log_d R in [0, 4.4] ----------
  var S4 = { x0: 100, x1: 590, y0: 440, y1: 110, uMax: 6.5, vMax: 4.4 };
  function X4(u) { return S4.x0 + u / S4.uMax * (S4.x1 - S4.x0); }
  function Y4(v) { return S4.y0 - v / S4.vMax * (S4.y0 - S4.y1); }
  function poly(f, u0, u1, n) {
    var pts = [];
    for (var i = 0; i <= n; i++) { var u = u0 + (u1 - u0) * i / n; pts.push(X4(u).toFixed(1) + ',' + Y4(f(u)).toFixed(1)); }
    return pts.join(' ');
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: setting =====
    var g1 = S.g[0];
    t2(g1, 60, 82, '顧客ごとの需要の直線と収益の放物線', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    [[P.top - 10, P.bot], [R.top - 10, R.bot]].forEach(function (yy) {
      el('line', { x1: P.x0, y1: yy[1], x2: P.x1 + 10, y2: yy[1], stroke: C.ink, 'stroke-width': 1.4 }, g1);
      el('line', { x1: P.x0, y1: yy[1], x2: P.x0, y2: yy[0], stroke: C.ink, 'stroke-width': 1.4 }, g1);
    });
    t2(g1, P.x0 + 8, P.top - 14, '需要の期待値 x⊤α* + p·x⊤β*', '', { 'font-size': 14.5, fill: C.muted });
    t2(g1, P.x0 + 8, R.top - 14, '期待収益 r = p × 需要', '', { 'font-size': 14.5, fill: C.muted });
    t2(g1, P.x1 + 10, R.bot + 26, '価格 p', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    S.s1D = el('path', { d: lineD(CA.a, CA.b), fill: 'none', stroke: C.ink, 'stroke-width': 3 }, g1);
    S.s1R = el('path', { d: pathR(CA.a, CA.b), fill: 'none', stroke: C.ink, 'stroke-width': 3 }, g1);
    S.s1V = el('line', { x1: 0, x2: 0, y1: P.top - 6, y2: R.bot, stroke: C.ink, 'stroke-width': 1.6, 'stroke-dasharray': '6 5' }, g1);
    S.s1Vlab = t2(g1, 0, R.bot + 26, 'p*(x)', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    S.s1dot = el('circle', { cx: 0, cy: 0, r: 6, fill: C.ink }, g1);
    S.s1ctx = [t2(g1, 470, P.top + 18, '特徴量 x_A の顧客', '', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }),
               t2(g1, 470, P.top + 18, '特徴量 x_B の顧客', '', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' })];
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 140, '売り手に見えるもの', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 176, '特徴量 x_t', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 204, '出した価格 p_t', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 232, '需要 D_t（雑音つき）', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 290, '見えないもの', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 326, '切片の係数 α* と', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 354, '価格への感度の係数 β*', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 404, 'p*(x) = −x⊤α* / (2x⊤β*)', '', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    t2(g1, 940, 518, '模式図（論文 2 節の設定、値は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: what greedy pricing cannot learn; ETC cost =====
    var g2 = S.g[1];
    t2(g2, 60, 82, 'p*(x) だけで売ると、2つのモデルを見分けられない', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: P.x0, y1: P.bot, x2: P.x1 + 10, y2: P.bot, stroke: C.ink, 'stroke-width': 1.4 }, g2);
    el('line', { x1: P.x0, y1: P.bot, x2: P.x0, y2: P.top - 10, stroke: C.ink, 'stroke-width': 1.4 }, g2);
    t2(g2, P.x1 + 10, P.bot + 50, '価格 p', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    // true model (A) and alternative theta* + c (alpha*, 2 beta*) with c = 0.5: a' = 1.5, b' = -2
    el('path', { d: lineD(1.0, -1.0), fill: 'none', stroke: C.ink, 'stroke-width': 3 }, g2);
    S.s2alt = el('path', { d: lineD(1.5, -2.0), fill: 'none', stroke: C.muted, 'stroke-width': 2.6, 'stroke-dasharray': '8 6' }, g2);
    t2(g2, px(0.08), pyD(1.0) - 12, '真のモデル', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.ink });
    S.s2altLab = t2(g2, px(0.08), pyD(1.5) - 12, '別のモデル θ* + c(α*, 2β*)', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.muted });
    el('line', { x1: px(0.5), x2: px(0.5), y1: P.top, y2: P.bot, stroke: C.ink, 'stroke-width': 1.4, 'stroke-dasharray': '5 5' }, g2);
    t2(g2, px(0.5), P.bot + 26, 'p*(x)', '', { 'font-size': 15, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    var rnd = H.rng(11);
    S.s2obs = [];
    for (var i = 0; i < 7; i++) {
      var yy = pyD(0.5) + (rnd() - 0.5) * 22, xx = px(0.5) + (rnd() - 0.5) * 10;
      S.s2obs.push({ c: el('circle', { cx: xx, cy: yy, r: 5, fill: '#fff', stroke: C.ink, 'stroke-width': 2 }, g2), t: 8.8 + i * 0.25 });
    }
    // extreme prices (orange): l = 0.05, u = 0.95
    S.s2ext = el('g', {}, g2);
    [0.05, 0.95].forEach(function (p) {
      for (var j = 0; j < 4; j++) {
        var yy2 = pyD(1.0 - 1.0 * p) + (rnd() - 0.5) * 20;
        el('circle', { cx: px(p) + (rnd() - 0.5) * 8, cy: yy2, r: 5, fill: C.a }, S.s2ext);
      }
    });
    t2(S.s2ext, px(0.05), P.bot + 26, 'ℓ', '', { 'font-size': 16, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    t2(S.s2ext, px(0.95), P.bot + 26, 'u', '', { 'font-size': 16, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    S.s2box = el('g', {}, g2);
    el('rect', { x: 60, y: 360, width: 540, height: 110, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, S.s2box);
    t2(S.s2box, 330, 398, '両端で探索してから確定（ETC）', '', { 'font-size': 18, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    t2(S.s2box, 330, 432, 'regret は d√T（Ban & Keskin, 2021）', '', { 'font-size': 18, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    t2(S.s2box, 330, 458, '両端の価格では1回ごとの損失が大きい', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 144, '不完全な学習（Lemma 1）', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.ink });
    t2(p2, PX, 184, 'どの x でも', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 210, 'x⊤α* + 2p*(x)·x⊤β* = 0', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 236, 'なので、p*(x) での観測は', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 262, '(α*, 2β*) 方向のずれに', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 288, '反応しない。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 336, '2つのモデルの最適価格は', '', { 'font-size': 15.5, fill: C.muted });
    t2(p2, PX, 362, '違うので、区別しないと', '', { 'font-size': 15.5, fill: C.muted });
    t2(p2, PX, 388, '価格を正せない。', '', { 'font-size': 15.5, fill: C.muted });
    t2(g2, 940, 518, '模式図（論文 4.1.1 節の Lemma 1・1 節、値は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: three stages =====
    var g3 = S.g[2];
    t2(g3, 60, 82, 'LetC の3つの段階（横軸は時刻、長さは模式的）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: S3.x0, y1: S3.yL + 20, x2: S3.x1, y2: S3.yL + 20, stroke: C.ink, 'stroke-width': 1.4 }, g3);
    el('line', { x1: S3.x0, y1: S3.yU - 20, x2: S3.x0, y2: S3.yL + 20, stroke: C.ink, 'stroke-width': 1.4 }, g3);
    t2(g3, S3.x0 - 10, py3(0) + 5, 'ℓ', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    t2(g3, S3.x0 - 10, py3(1) + 5, 'u', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    t2(g3, S3.x0 + 6, S3.yU - 30, '価格', '', { 'font-size': 14, fill: C.muted });
    var xs1 = S3.x0 + S3.t1 * (S3.x1 - S3.x0), xs2 = S3.x0 + S3.t2 * (S3.x1 - S3.x0);
    [xs1, xs2].forEach(function (x) { el('line', { x1: x, x2: x, y1: S3.yU - 20, y2: S3.yL + 20, stroke: C.gray, 'stroke-width': 1.4, 'stroke-dasharray': '5 4' }, g3); });
    S.s3lab = [
      t2(g3, (S3.x0 + xs1) / 2, S3.yL + 46, '段階 1', '', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' }),
      t2(g3, (xs1 + xs2) / 2, S3.yL + 46, '段階 2：p̃(x) ± η', '', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' }),
      t2(g3, (xs2 + S3.x1) / 2, S3.yL + 46, '段階 3：p̂(x)', '', { 'font-size': 15, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' })
    ];
    t2(g3, S3.x1, S3.yL + 72, '時刻 t → T', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var r3 = H.rng(5), N3 = 46;
    S.s3pts = [];
    for (var k = 0; k < N3; k++) {
      var f = (k + 0.5) / N3, x3 = S3.x0 + f * (S3.x1 - S3.x0);
      var pstar = 0.5 + 0.17 * Math.sin(k * 1.7) + 0.06 * (r3() - 0.5);   // toy p*(x_t)
      var stage = f < S3.t1 ? 1 : f < S3.t2 ? 2 : 3;
      var g = el('g', {}, g3), price, col;
      if (stage === 1) { price = r3() < 0.5 ? 0 : 1; col = C.a; }
      else if (stage === 2) { price = pstar + (r3() < 0.5 ? -0.1 : 0.1) + 0.03 * (r3() - 0.5); col = C.b; }
      else { price = pstar + 0.015 * (r3() - 0.5); col = C.ink; }
      el('circle', { cx: x3, cy: py3(pstar), r: 3, fill: C.gray }, g);
      if (stage === 2) el('line', { x1: x3, x2: x3, y1: py3(pstar), y2: py3(price), stroke: C.b, 'stroke-width': 1.4 }, g);
      el('circle', { cx: x3, cy: py3(price), r: 5, fill: col }, g);
      S.s3pts.push({ g: g, t: 16.4 + f * 4.4 });
    }
    S.s3key = t2(g3, S3.x1, S3.yU - 30, '● 灰色：最適な価格 p*(x_t)', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 140, '各段階の損失', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.ink });
    t2(p3, PX, 178, '段階 1：長さ T₁ に比例', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.a });
    t2(p3, PX, 202, 'T₁ = ⌈√T log T⌉', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 240, '段階 2：η² × T₂', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    t2(p3, PX, 264, 'T₂ = ⌈T/(2d)⌉', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 302, '段階 3：推定誤差で決まる', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.ink });
    t2(p3, PX, 326, '‖θ̂ − θ*‖² ≲ Σ 1/(λ_k + η²)', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 350, '　　　　　 × log T / T₂', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 392, 'η² がリッジ回帰の正則化の', '', { 'font-size': 15, fill: C.b, 'font-weight': 650 });
    t2(p3, PX, 416, 'ように固有値 0 の方向を補う', '', { 'font-size': 15, fill: C.b, 'font-weight': 650 });
    t2(g3, 940, 518, '模式図（論文 3 節・Lemma 3、値は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: regimes (formula curves, eq. 4.15) =====
    var g4 = S.g[3];
    t2(g4, 60, 82, 'regret の上界と期間 T（両対数、定数と対数因子は省略）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: S4.x0, y1: S4.y0, x2: S4.x1, y2: S4.y0, stroke: C.ink, 'stroke-width': 1.4 }, g4);
    el('line', { x1: S4.x0, y1: S4.y0, x2: S4.x0, y2: S4.y1 - 10, stroke: C.ink, 'stroke-width': 1.4 }, g4);
    [[1, 'd'], [4, 'd' + sup('4')], [6, 'd' + sup('6')]].forEach(function (m) {
      el('line', { x1: X4(m[0]), x2: X4(m[0]), y1: S4.y1, y2: S4.y0, stroke: '#E5E9F0', 'stroke-width': 1 }, g4);
      t2(g4, X4(m[0]), S4.y0 + 24, m[1], '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    });
    t2(g4, S4.x1, S4.y0 + 50, '期間 T', '', { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'end' });
    t2(g4, S4.x0 + 8, S4.y1 + 4, 'regret', '', { 'font-size': 14.5, fill: C.muted });
    S.s4etc = el('polyline', { points: poly(function (u) { return 1 + 0.5 * u; }, 2, 6.5, 2), fill: 'none', stroke: C.a, 'stroke-width': 2.6, 'stroke-dasharray': '8 6' }, g4);
    S.s4etcLab = t2(g4, X4(3.9), Y4(2.95) - 12, 'd√T（ETC）', '', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'end' });
    S.s4lin = el('polyline', { points: poly(function (u) { return u; }, 0, 1, 2), fill: 'none', stroke: C.ink, 'stroke-width': 3 }, g4);
    S.s4linLab = t2(g4, X4(0.55) - 12, Y4(0.55) - 10, 'T', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink, 'text-anchor': 'end' });
    var band = [];
    for (var q = 0; q <= 6; q++) { var u = 1 + 3 * q / 6; band.push(X4(u).toFixed(1) + ',' + Y4(0.5 * (1 + u)).toFixed(1)); }
    for (q = 6; q >= 0; q--) { u = 1 + 3 * q / 6; band.push(X4(u).toFixed(1) + ',' + Y4(0.5 * u).toFixed(1)); }
    S.s4band = el('polygon', { points: band.join(' '), fill: C.bsoft, stroke: C.b, 'stroke-width': 1.4, 'stroke-dasharray': '6 4' }, g4);
    S.s4bandLab = t2(g4, X4(3.2), 425, '√(d̃T)：d̃ は d → 1', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.s4free = el('polyline', { points: poly(function (u) { return 0.5 * u; }, 4, 6.5, 2), fill: 'none', stroke: C.b, 'stroke-width': 4 }, g4);
    S.s4freeLab = t2(g4, X4(5.35), Y4(2.675) + 36, '√T（次元によらない）', '', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    S.s4lb = el('g', {}, g4);
    el('polyline', { points: poly(function (u) { return 0.5 * u - 0.12; }, 6, 6.5, 2), fill: 'none', stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '4 4' }, S.s4lb);
    t2(S.s4lb, X4(6.25), Y4(3.0) + 34, '下界 √T', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    var p4 = S.p4 = el('g', {}, g4);
    el('rect', { x: PX - 10, y: 118, width: 270, height: 170, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, p4);
    t2(p4, PX + 6, 148, 'Theorem 1', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 6, 176, 'T ≥ C₁d' + sup('4') + ' log' + sup('2') + ' T なら', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX + 6, 208, 'R(T) ≤ C√T log T', '', { 'font-size': 19, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 6, 240, '（Assumption 1〜3）', '', { 'font-size': 14, fill: C.muted });
    t2(p4, PX + 6, 268, 'η ≍ √((d/√T) log T)', '', { 'font-size': 14.5, fill: C.ink });
    el('rect', { x: PX - 10, y: 304, width: 270, height: 118, rx: 12, fill: '#F2F4F7', stroke: '#CBD2DC', 'stroke-width': 1.4 }, p4);
    t2(p4, PX + 6, 334, 'Theorem 3（下界）', '', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    t2(p4, PX + 6, 362, '正規分布の雑音、T > d' + sup('6'), '', { 'font-size': 14.5, fill: C.ink });
    t2(p4, PX + 6, 388, 'どの方策も regret ≳ √T', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.ink });
    t2(p4, PX + 6, 410, '→ 対数因子を除いて最適', '', { 'font-size': 14.5, fill: C.ink });
    t2(g4, 940, 518, '式 (4.15)・Theorem 1〜3 の上下界を描いた模式図（データではない）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: takeaway + title card =====
    var g5 = S.g[4];
    var badges = [
      { y: 60, title: '両端での探索 → 局所的な探索 → 確定', desc: '推定した最適価格の ±η で揺らし、損失は 1 回 η² で済ませながら推定を磨く（3 節）。' },
      { y: 144, title: '長い期間では次元によらない √T log T', desc: 'T ≥ C₁d' + sup('4') + ' log' + sup('2') + ' T で成り立ち、下界 √T と一致する（Theorem 1・3）。' },
      { y: 228, title: '臨界不等式で η を決め、どの期間でも上界', desc: '縮退次元 d̃(η) を使い、T、√(d̃T)、√T の3つの領域をつなぐ（Theorem 2）。' }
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
    t2(S.s5card, 88, 360, 'Preprint · 2024 · arXiv 2412.19252', '', { 'font-size': 14, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 396, 'Localized Exploration in Contextual Dynamic Pricing', '', { 'font-size': 20, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 422, 'Achieves Dimension-Free Regret', '', { 'font-size': 20, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 452, 'Jinhang Chai, Yaqi Duan, Jianqing Fan, Kaizheng Wang（Princeton, NYU, Columbia）', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 478, 'https://arxiv.org/abs/2412.19252  ·  github.com/jasonchaijh/LetC', '', { 'font-size': 14, fill: '#94A3B8' });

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

    // Scene 1
    if (a1 > 0.002) {
      var c = custAt(t), ps = -c.a / (2 * c.b), rs = -c.a * c.a / (4 * c.b);
      S.s1D.setAttribute('d', lineD(c.a, c.b));
      S.s1R.setAttribute('d', pathR(c.a, c.b));
      var xv = px(ps).toFixed(1);
      S.s1V.setAttribute('x1', xv); S.s1V.setAttribute('x2', xv);
      S.s1Vlab.querySelector('text').setAttribute('x', xv);
      S.s1dot.setAttribute('cx', xv); S.s1dot.setAttribute('cy', pyR(rs).toFixed(1));
      var on = seg(t, 1.2, 2.0);
      op(S.s1V, on); op(S.s1Vlab, on); op(S.s1dot, on);
      op(S.s1ctx[0], 1 - c.k); op(S.s1ctx[1], c.k);
      op(S.p1, seg(t, 1.0, 1.8));
    }

    // Scene 2
    if (a2 > 0.002) {
      S.s2obs.forEach(function (o) { op(o.c, seg(t, o.t, o.t + 0.3)); });
      var alt = seg(t, 10.0, 10.8);
      op(S.s2alt, alt); op(S.s2altLab, alt);
      op(S.p2, seg(t, 10.6, 11.4));
      op(S.s2ext, seg(t, 12.4, 13.0));
      op(S.s2box, seg(t, 13.2, 14.0));
    }

    // Scene 3
    if (a3 > 0.002) {
      S.s3pts.forEach(function (q) { op(q.g, seg(t, q.t, q.t + 0.25)); });
      op(S.s3lab[0], seg(t, 16.4, 16.9));
      op(S.s3lab[1], seg(t, 17.2, 17.7));
      op(S.s3lab[2], seg(t, 19.0, 19.5));
      op(S.s3key, seg(t, 16.6, 17.2));
      op(S.p3, seg(t, 18.0, 18.8));
    }

    // Scene 4
    if (a4 > 0.002) {
      op(S.s4lin, seg(t, 24.5, 25.1)); op(S.s4linLab, seg(t, 24.5, 25.1));
      op(S.s4band, seg(t, 25.4, 26.2)); op(S.s4bandLab, seg(t, 25.4, 26.2));
      op(S.s4free, seg(t, 26.6, 27.4)); op(S.s4freeLab, seg(t, 26.6, 27.4));
      op(S.s4etc, seg(t, 27.8, 28.6)); op(S.s4etcLab, seg(t, 27.8, 28.6));
      op(S.s4lb, seg(t, 29.2, 30.0));
      op(S.p4, seg(t, 26.0, 26.8));
    }

    // Scene 5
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
