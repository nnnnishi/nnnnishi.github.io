// =====================================================================
// teaser-scenes.js — W. Liu, Z. Zhang,
// Solving Data-Driven Newsvendor Pricing Problems with Decision-Dependent Effect
// (arXiv:2304.13924, 2023), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: the price moves the demand distribution; decide p and q (模式図, toy values).
// Scene 2: kNN weights depend on p, so the approximate profit is a step function (模式図, toy values; Sec 3.1).
// Scene 3: AGD moves (p, q) along the approximate gradient (模式図, toy path; Sec 3.2, Algorithm 1).
// Scene 4: profit with decision-dependent vs decision-independent weights (Table 1 of the paper).
// Scene 5: takeaway badges + title card.
// Colours: orange = ignoring / failing on the decision-dependent effect (independent weights,
//                   pure SAA, the discontinuous kNN approximate model);
//          blue   = decision-dependent weights, approximate gradient, AGD.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '価格を変えると需要の分布も動くので、価格と発注量を決めるには<span class="B">価格ごとの需要の分布</span>をデータから推定しなければならない。', en: '' },
    { ja: '重みが価格にも依存するので、k 近傍で近似した利益は<span class="A">価格について不連続になり、そのままでは解けない</span>。', en: '' },
    { ja: '近傍の標本で利益の勾配を重み付き平均した<span class="B">近似勾配</span>の方向に、価格と発注量を少しずつ動かす。', en: '' },
    { ja: 'シミュレーションでは、<span class="A">価格を重みから外したモデルの利益が負になり</span>、<span class="B">AGD の最適性ギャップは 0.64〜16.88% だった</span>。', en: '' },
    { ja: 'AGD の極限点は最適性の必要条件を満たし、凸な場合には誤差の上界も示される。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 670;
  function sup(s) { return '<tspan baseline-shift="super" font-size="70%">' + s + '</tspan>'; }
  function sub(s) { return '<tspan baseline-shift="sub" font-size="70%">' + s + '</tspan>'; }
  function op(node, v) { node.setAttribute('opacity', v.toFixed(3)); }

  // ---------- Scene 1: toy demand histogram that moves with the price ----------
  var S1 = { x0: 90, x1: 590, yBot: 430, hMax: 200, nb: 14, sx0: 150, sx1: 530, sy: 150 };
  function priceAt(t) { return 0.25 + 0.5 * seg(t, 2.2, 4.2) - 0.5 * seg(t, 5.4, 7.0); }
  function histH(p) {              // toy: mean demand falls as the price rises
    var m = 0.68 - 0.42 * (p - 0.25), sd = 0.12, hs = [];
    for (var b = 0; b < S1.nb; b++) {
      var c = (b + 0.5) / S1.nb, z = (c - m) / sd;
      hs.push(Math.exp(-0.5 * z * z));
    }
    return hs;
  }

  // ---------- Scene 2: toy approximate profit (step function) ----------
  var S2 = { x0: 90, x1: 590, yBot: 440, yTop: 150 };
  function fTrue(p) { return 0.86 - 2.6 * (p - 0.55) * (p - 0.55); }
  var STEPS = (function () {        // irregular breakpoints with deterministic jumps
    var r = H.rng(5), out = [], p = 0;
    while (p < 1) {
      var w = 0.04 + 0.07 * r(), mid = Math.min(1, p + w / 2);
      out.push({ a: p, b: Math.min(1, p + w), v: fTrue(mid) + (r() - 0.5) * 0.16 });
      p += w;
    }
    return out;
  })();
  function sx2(p) { return S2.x0 + p * (S2.x1 - S2.x0); }
  function sy2(v) { return S2.yBot - v * (S2.yBot - S2.yTop); }

  // ---------- Scene 3: toy AGD path in the (p, q) plane ----------
  var S3 = { x0: 90, x1: 590, yBot: 440, yTop: 130, cx: 0.64, cy: 0.58 };
  function sx3(p) { return S3.x0 + p * (S3.x1 - S3.x0); }
  function sy3(q) { return S3.yBot - q * (S3.yBot - S3.yTop); }
  var PATH = (function () {
    var r = H.rng(3), x = 0.14, y = 0.16, out = [[x, y]];
    for (var k = 0; k < 7; k++) {
      var eta = 0.42 - 0.03 * k;
      x += eta * (S3.cx - x) * 1.3 + (r() - 0.5) * 0.05;
      y += eta * (S3.cy - y) * 0.9 + (r() - 0.5) * 0.05;
      out.push([x, y]);
    }
    return out;
  })();

  // ---------- Scene 4: Table 1 of the paper ----------
  var T1 = [
    { name: 'k 近傍', dep: 674.37, ind: -220.88 },
    { name: 'カーネル', dep: 698.20, ind: -212.52 },
    { name: 'CART', dep: 689.94, ind: -139.59 },
    { name: 'RF', dep: 584.07, ind: -170.46 },
    { name: 'SAA', dep: null, ind: -283.62 }
  ];
  var S4 = { x0: 100, gw: 96, y0: 340, k: 170 / 700 };
  function fmt(v) { return (v < 0 ? '−' : '') + Math.abs(v).toFixed(2); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1 =====
    var g1 = S.g[0];
    t2(g1, 60, 82, '価格を動かすと、需要の分布が動く', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: S1.sx0, y1: S1.sy, x2: S1.sx1, y2: S1.sy, stroke: C.gray, 'stroke-width': 6, 'stroke-linecap': 'round' }, g1);
    t2(g1, S1.sx0 - 14, S1.sy + 5, '価格 p', '', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'end' });
    t2(g1, S1.sx0, S1.sy + 28, '安い', '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });
    t2(g1, S1.sx1, S1.sy + 28, '高い', '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });
    S.s1knob = el('circle', { cx: S1.sx0, cy: S1.sy, r: 11, fill: C.ink }, g1);
    el('line', { x1: S1.x0, y1: S1.yBot, x2: S1.x1, y2: S1.yBot, stroke: C.ink, 'stroke-width': 1.4 }, g1);
    t2(g1, S1.x1, S1.yBot + 28, '需要 D', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    t2(g1, S1.x0, S1.yBot - S1.hMax - 14, '需要の分布 f' + sub('D') + '(p, z)（未知）', '', { 'font-size': 14.5, fill: C.muted });
    var bw = (S1.x1 - S1.x0) / S1.nb;
    S.s1bars = [];
    for (var b = 0; b < S1.nb; b++) {
      S.s1bars.push(el('rect', { x: (S1.x0 + b * bw + 2).toFixed(1), y: S1.yBot, width: (bw - 4).toFixed(1), height: 0, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.4 }, g1));
    }
    var qx = S1.x0 + 0.55 * (S1.x1 - S1.x0);
    S.s1q = el('g', {}, g1);
    el('line', { x1: qx, y1: S1.yBot - S1.hMax - 4, x2: qx, y2: S1.yBot + 8, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, S.s1q);
    t2(S.s1q, qx + 8, S1.yBot - S1.hMax + 14, '発注量 q', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.ink });
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 140, '決めるもの', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 174, '価格 p と発注量 q を同時に', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 226, '分かっていないもの', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 260, '需要の分布 f' + sub('D') + '(p, z)', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 286, '（価格と特徴量 z で変わる）', '', { 'font-size': 15, fill: C.muted });
    t2(p1, PX, 338, '手元にあるもの', '', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    t2(p1, PX, 372, '過去の価格・特徴量・需要', '', { 'font-size': 16, fill: C.b });
    t2(p1, PX, 398, '(p' + sup('i') + ', z' + sup('i') + ', D' + sup('i') + '), i = 1, …, N', '', { 'font-size': 16, fill: C.b });
    t2(g1, 940, 518, '模式図（論文 1・3.1 節の設定、値は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2 =====
    var g2 = S.g[1];
    t2(g2, 60, 82, 'k 近傍の重みで近似した利益 f̂(p)（q と z は固定）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: S2.x0, y1: S2.yBot, x2: S2.x1, y2: S2.yBot, stroke: C.ink, 'stroke-width': 1.4 }, g2);
    el('line', { x1: S2.x0, y1: S2.yBot, x2: S2.x0, y2: S2.yTop - 20, stroke: C.ink, 'stroke-width': 1.4 }, g2);
    t2(g2, S2.x1, S2.yBot + 28, '価格 p', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    t2(g2, S2.x0 + 8, S2.yTop - 26, '期待利益', '', { 'font-size': 14.5, fill: C.muted });
    var d = '';
    for (var i = 0; i <= 80; i++) { var pp = i / 80; d += (i ? 'L' : 'M') + sx2(pp).toFixed(1) + ' ' + sy2(fTrue(pp)).toFixed(1); }
    S.s2true = el('path', { d: d, fill: 'none', stroke: C.gray, 'stroke-width': 2.4, 'stroke-dasharray': '6 5' }, g2);
    S.s2trueLab = t2(g2, sx2(0.03), sy2(0.95), '真の期待利益 f（未知）', '', { 'font-size': 14, fill: C.muted });
    var clip = el('clipPath', { id: 'lnv-s2clip' }, g2);
    S.s2clipRect = el('rect', { x: S2.x0, y: 0, width: 0, height: 540 }, clip);
    var sg = el('g', { 'clip-path': 'url(#lnv-s2clip)' }, g2);
    STEPS.forEach(function (s) {
      el('line', { x1: sx2(s.a).toFixed(1), x2: sx2(s.b).toFixed(1), y1: sy2(s.v).toFixed(1), y2: sy2(s.v).toFixed(1), stroke: C.a, 'stroke-width': 3.2 }, sg);
    });
    S.s2lab = t2(g2, sx2(0.62), sy2(0.98), '近似した利益 f̂（階段状）', '', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 144, 'なぜ解きにくいか', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.a });
    t2(p2, PX, 184, '重み w' + sub('i') + '(p, z) が価格 p にも', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 210, '依存し、p を少し動かすと', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 236, '近傍の標本が入れ替わる。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 282, 'f̂ は非線形で不連続になり、', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 308, 'そのままでは解きにくい。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 354, 'k 近傍では混合整数非線形', '', { 'font-size': 15.5, fill: C.a, 'font-weight': 650 });
    t2(p2, PX, 380, '計画（式 (10)）と同値になる。', '', { 'font-size': 15.5, fill: C.a, 'font-weight': 650 });
    t2(g2, 940, 518, '模式図（論文 3.1 節、値は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3 =====
    var g3 = S.g[2];
    t2(g3, 60, 82, '近似勾配の方向に (p, q) を更新する', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: S3.x0, y1: S3.yBot, x2: S3.x1, y2: S3.yBot, stroke: C.ink, 'stroke-width': 1.4 }, g3);
    el('line', { x1: S3.x0, y1: S3.yBot, x2: S3.x0, y2: S3.yTop - 10, stroke: C.ink, 'stroke-width': 1.4 }, g3);
    t2(g3, S3.x1, S3.yBot + 28, '価格 p', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    t2(g3, S3.x0 + 8, S3.yTop - 16, '発注量 q', '', { 'font-size': 15, fill: C.muted });
    [0.12, 0.24, 0.36, 0.48].forEach(function (rr) {
      el('ellipse', { cx: sx3(S3.cx), cy: sy3(S3.cy), rx: (rr * 1.15 * (S3.x1 - S3.x0)).toFixed(1), ry: (rr * 0.8 * (S3.yBot - S3.yTop)).toFixed(1), fill: 'none', stroke: '#E5E9F0', 'stroke-width': 1.6 }, g3);
    });
    S.s3steps = [];
    for (var k = 1; k < PATH.length; k++) {
      var a0 = PATH[k - 1], a1 = PATH[k], g = el('g', {}, g3);
      var x0 = sx3(a0[0]), y0 = sy3(a0[1]), x1 = sx3(a1[0]), y1 = sy3(a1[1]);
      var ang = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0);
      var xe = x1 - Math.cos(ang) * 9, ye = y1 - Math.sin(ang) * 9;
      el('line', { x1: x0.toFixed(1), y1: y0.toFixed(1), x2: xe.toFixed(1), y2: ye.toFixed(1), stroke: C.b, 'stroke-width': 2.6 }, g);
      var hx = xe - Math.cos(ang) * 10, hy = ye - Math.sin(ang) * 10, nx = -Math.sin(ang) * 6, ny = Math.cos(ang) * 6;
      if (L > 22) el('path', { d: 'M' + xe.toFixed(1) + ' ' + ye.toFixed(1) + 'L' + (hx + nx).toFixed(1) + ' ' + (hy + ny).toFixed(1) + 'L' + (hx - nx).toFixed(1) + ' ' + (hy - ny).toFixed(1) + 'Z', fill: C.b }, g);
      el('circle', { cx: x1.toFixed(1), cy: y1.toFixed(1), r: 5.5, fill: C.b }, g);
      S.s3steps.push(g);
    }
    el('circle', { cx: sx3(PATH[0][0]), cy: sy3(PATH[0][1]), r: 6, fill: '#fff', stroke: C.b, 'stroke-width': 2.4 }, g3);
    t2(g3, sx3(PATH[0][0]) + 12, sy3(PATH[0][1]) + 22, '初期解 (p' + sup('0') + ', q' + sup('0') + ')', '', { 'font-size': 14, fill: C.ink });
    S.s3end = t2(g3, sx3(PATH[PATH.length - 1][0]) + 16, sy3(PATH[PATH.length - 1][1]) - 14, '勾配の期待値が小さい点', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.b });
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 140, '近似勾配（式 (12)）', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 178, 'G' + sup('N') + ' = Σ' + sub('i') + ' w' + sub('i') + '(p, z) ∂π(p, q, D' + sup('i') + ')', '', { 'font-size': 16.5, fill: C.b, 'font-weight': 650 });
    t2(p3, PX, 222, '標本ごとの利益の劣勾配を、', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 248, '今の (p, z) で計算し直した', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 274, '重みで平均する。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 320, '更新：(p, q) ← (p, q) + η G' + sup('N'), '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 346, 'ステップ幅 η は Armijo 則', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 392, 'N → ∞ で勾配の期待値に', '', { 'font-size': 15.5, fill: C.muted });
    t2(p3, PX, 418, '一様に収束（Proposition 1）', '', { 'font-size': 15.5, fill: C.muted });
    t2(g3, 940, 518, '模式図（論文 3.2 節・Algorithm 1、経路は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4 =====
    var g4 = S.g[3];
    t2(g4, 60, 82, 'シミュレーションでの利益（論文 Table 1）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: 80, y1: S4.y0, x2: 590, y2: S4.y0, stroke: C.ink, 'stroke-width': 1.4 }, g4);
    t2(g4, 74, S4.y0 + 5, '0', '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'end' });
    S.s4 = T1.map(function (r, i) {
      var cx = S4.x0 + 48 + i * S4.gw, o = { };
      t2(g4, cx, 500, r.name, '', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
      if (r.dep !== null) {
        o.dep = el('rect', { x: cx - 34, y: S4.y0, width: 32, height: 0, fill: C.b }, g4);
        o.depLab = t2(g4, cx - 18, S4.y0 - r.dep * S4.k - 10, fmt(r.dep), '', { 'font-size': 13.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
      }
      o.ind = el('rect', { x: cx + (r.dep !== null ? 2 : -16), y: S4.y0, width: 32, height: 0, fill: C.a }, g4);
      o.indLab = t2(g4, cx + (r.dep !== null ? 18 : 0), S4.y0 - r.ind * S4.k + 22, fmt(r.ind), '', { 'font-size': 13.5, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
      o.r = r; o.i = i;
      return o;
    });
    var lg = el('g', {}, g4);
    el('rect', { x: 90, y: 100, width: 16, height: 16, fill: C.b }, lg);
    t2(lg, 112, 114, '決定依存の重み（AGD）', '', { 'font-size': 14, fill: C.ink });
    el('rect', { x: 330, y: 100, width: 16, height: 16, fill: C.a }, lg);
    t2(lg, 352, 114, '決定非依存の重み', '', { 'font-size': 14, fill: C.ink });
    var p4 = S.p4 = el('g', {}, g4);
    el('rect', { x: PX, y: 120, width: 270, height: 140, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, p4);
    t2(p4, PX + 16, 150, '決定依存の重み', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 182, '利益 584.07〜698.20', '', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 212, '最適性ギャップ', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX + 16, 238, '0.64%（カーネル）〜16.88%', '', { 'font-size': 15, fill: C.ink });
    el('rect', { x: PX, y: 276, width: 270, height: 140, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6 }, p4);
    t2(p4, PX + 16, 306, '決定非依存の重み', '', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    t2(p4, PX + 16, 338, '利益 −139.59〜−220.88', '', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    t2(p4, PX + 16, 368, '最適性ギャップ', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX + 16, 394, '119.87〜131.43%', '', { 'font-size': 15, fill: C.ink });
    t2(g4, 940, 518, '論文 Table 1 の値から作図（SAA は重みなし）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5 =====
    var g5 = S.g[4];
    var badges = [
      { y: 60, title: '近似勾配で決定依存の近似モデルを解く', desc: '利益の劣勾配を同じ重みで平均する。標本数を増やすと勾配の期待値に一様に収束する（Proposition 1）。' },
      { y: 144, title: '極限点は最適性の必要条件を満たす', desc: '最適解でも勾配の期待値の大きさは L₁ε 以下としか言えず、σ = 0 の Armijo 則の AGD の極限点も同じ上界を満たす。' },
      { y: 228, title: '価格を重みに入れることが効く', desc: 'シミュレーションでは、価格を重みから外すと利益が負になった（Table 1）。' }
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
    t2(S.s5card, 88, 360, 'arXiv · 2023 · arXiv 2304.13924', '', { 'font-size': 14, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 396, 'Solving Data-Driven Newsvendor Pricing Problems', '', { 'font-size': 20, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 422, 'with Decision-Dependent Effect', '', { 'font-size': 20, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 452, 'Wenxuan Liu, Zhihai Zhang（Tsinghua University）', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 478, 'https://arxiv.org/abs/2304.13924', '', { 'font-size': 14, fill: '#94A3B8' });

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
      var p = priceAt(t), hs = histH(p), grow = seg(t, 0.4, 1.4);
      S.s1knob.setAttribute('cx', (S1.sx0 + (p - 0.25) / 0.5 * (S1.sx1 - S1.sx0)).toFixed(1));
      S.s1bars.forEach(function (r, b) {
        var h = hs[b] * S1.hMax * grow;
        r.setAttribute('y', (S1.yBot - h).toFixed(1));
        r.setAttribute('height', h.toFixed(1));
      });
      op(S.s1q, seg(t, 1.2, 1.8));
      op(S.p1, seg(t, 0.8, 1.6));
    }

    if (a2 > 0.002) {
      op(S.s2true, seg(t, 8.4, 9.0)); op(S.s2trueLab, seg(t, 8.6, 9.2));
      S.s2clipRect.setAttribute('width', (seg(t, 9.2, 12.0) * (S2.x1 - S2.x0) + 2).toFixed(1));
      op(S.s2lab, seg(t, 11.6, 12.2));
      op(S.p2, seg(t, 10.0, 10.8));
    }

    if (a3 > 0.002) {
      S.s3steps.forEach(function (g, k) { op(g, seg(t, 17.0 + k * 0.7, 17.4 + k * 0.7)); });
      op(S.s3end, seg(t, 21.8, 22.4));
      op(S.p3, seg(t, 16.6, 17.4));
    }

    if (a4 > 0.002) {
      S.s4.forEach(function (o) {
        var kk = seg(t, 24.6 + o.i * 0.4, 25.6 + o.i * 0.4), kk2 = seg(t, 26.8 + o.i * 0.4, 27.8 + o.i * 0.4);
        if (o.dep) {
          var h = o.r.dep * S4.k * kk;
          o.dep.setAttribute('y', (S4.y0 - h).toFixed(1)); o.dep.setAttribute('height', h.toFixed(1));
          op(o.depLab, seg(t, 25.4 + o.i * 0.4, 25.9 + o.i * 0.4));
        }
        o.ind.setAttribute('height', (-o.r.ind * S4.k * kk2).toFixed(1));
        op(o.indLab, seg(t, 27.6 + o.i * 0.4, 28.1 + o.i * 0.4));
      });
      op(S.p4, seg(t, 29.6, 30.4));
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
