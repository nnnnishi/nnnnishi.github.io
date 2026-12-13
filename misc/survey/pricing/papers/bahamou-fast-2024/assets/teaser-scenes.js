// =====================================================================
// teaser-scenes.js — Achraf Bahamou, Omar Besbes, Omar Mouchtaki,
// Fast Revenue Maximization (arXiv:2407.07316).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–3 are schematics (labelled 模式図; Scene 3 uses the exact
// envelope formulas from Section 3.1). Scene 4 displays numbers stated
// in the paper text (Sections 5.1–5.3 & 6). Scene 5 is the title card.
// Colours: orange = worst-case demand ambiguity, loose bounds, and
//                   non-adaptive baselines;
//          blue   = 1D reduction, admissible-grid LP, and data-adaptive
//                   price experimentation / stopping.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '限られた過去価格の購買率だけでは、観測と整合する需要曲線が<span class="A">無限に存在</span>し最悪収益の評価が難しい。', en: '' },
    { ja: '単一価格の保証は最低 30% 台にとどまり、従来の三分探索は 99% 保証に<span class="A">固定 44 回の価格照会</span>を要する。', en: '' },
    { ja: '上下包絡線と <span class="B">1 次元還元</span>により、許容格子上の線形計画で情報価値と近似最適方策を <span class="B">O(1/M)</span> 誤差で求められる。', en: '' },
    { ja: '情報価値の厳密評価により、勾配符号で <span class="B">60% → 83%</span>、第 2 価格で <span class="B">50% 超</span>、三分探索は <span class="B">1/2〜1/5</span> へ削減できた。', en: '' },
    { ja: '限られた過去価格データの情報価値を厳密に測り、<span class="B">頑健な価格決定と効率的な価格実験</span>をつなぐ枠組みを示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 628;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }

  // Exact regular envelope helpers for Scene 3 (Section 3.1 4-point example)
  var PTS = [[0.0, 1.0], [0.47, 0.25], [0.70, 0.055], [0.89, 0.017], [0.98, 0.006], [1.0, 0.0]];
  function Ginv(q) { return 1 / q - 1; }
  function Gam(x) { return 1 / (1 + x); }
  function G_F(v, pA, qA, pB, qB) {
    if (qB <= 0) return v <= pA ? qA : 0;
    var val = Ginv(qA) + ((Ginv(qB) - Ginv(qA)) / (pB - pA)) * (v - pA);
    return val <= 0 ? 1 : Gam(val);
  }
  function lowerF(v, pts) {
    if (v >= 1) return 0;
    for (var i = 0; i < pts.length - 1; i++) {
      if (v >= pts[i][0] && v < pts[i + 1][0]) return G_F(v, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
    }
    return 0;
  }
  function upperF(v) {
    if (v >= 1) return 0;
    if (v < PTS[1][0]) return Math.min(1, G_F(v, PTS[1][0], PTS[1][1], PTS[2][0], PTS[2][1]));
    if (v < PTS[2][0]) return Math.min(G_F(v, PTS[0][0], PTS[0][1], PTS[1][0], PTS[1][1]), G_F(v, PTS[2][0], PTS[2][1], PTS[3][0], PTS[3][1]));
    if (v < PTS[3][0]) return Math.min(G_F(v, PTS[1][0], PTS[1][1], PTS[2][0], PTS[2][1]), G_F(v, PTS[3][0], PTS[3][1], PTS[4][0], PTS[4][1]));
    if (v < PTS[4][0]) return G_F(v, PTS[2][0], PTS[2][1], PTS[3][0], PTS[3][1]);
    return G_F(v, PTS[3][0], PTS[3][1], PTS[4][0], PTS[4][1]);
  }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: Infinite consistent demand distributions =====
    var g1 = S.g[0];
    el('rect', { x: 64, y: 100, width: 526, height: 356, rx: 12, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.4 }, g1);
    T(g1, 86, 132, '過去の観測データ I = {(p₁, q₁), …, (p_N, q_N)}', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink });

    // Axes
    var x10 = 114, x11 = 552, y10 = 408, y11 = 170;
    el('line', { x1: x10, y1: y10, x2: x11, y2: y10, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: x10, y1: y10, x2: x10, y2: y11, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, x10 - 10, y11 + 6, '1', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g1, x10 - 10, y10 + 4, '0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g1, x11, y10 + 28, '価格 p', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g1, x10 + 6, y11 - 10, '購買率 F̄(p)', { 'font-size': 14, fill: C.muted });

    // Three observed points in schematic
    var obs1 = [[0.28, 0.68], [0.58, 0.34], [0.84, 0.11]];
    function sx1(u) { return x10 + u * (x11 - x10); }
    function sy1(q) { return y10 - q * (y10 - y11); }

    // Several consistent monotone curves passing through the same 3 points
    var curves1 = [
      [[0, 1], [0.14, 0.96], [0.28, 0.68], [0.43, 0.64], [0.58, 0.34], [0.71, 0.31], [0.84, 0.11], [0.95, 0.09], [1, 0]],
      [[0, 1], [0.14, 0.82], [0.28, 0.68], [0.43, 0.49], [0.58, 0.34], [0.71, 0.21], [0.84, 0.11], [0.92, 0.05], [1, 0]],
      [[0, 1], [0.06, 0.72], [0.28, 0.68], [0.32, 0.38], [0.58, 0.34], [0.62, 0.14], [0.84, 0.11], [0.87, 0.02], [1, 0]]
    ];
    S.s1Curves = curves1.map(function (pts, idx) {
      var d = pts.map(function (pt, k) { return (k === 0 ? 'M' : 'L') + sx1(pt[0]).toFixed(1) + ',' + sy1(pt[1]).toFixed(1); }).join(' ');
      return el('path', {
        d: d, fill: 'none',
        stroke: idx === 2 ? C.a : (idx === 0 ? '#EA580C' : '#94A3B8'),
        'stroke-width': idx === 2 ? 3 : 2.2,
        'stroke-dasharray': idx === 1 ? '6 4' : 'none',
        opacity: 0
      }, g1);
    });
    S.s1Dots = obs1.map(function (pt, idx) {
      var g = el('g', { opacity: 0 }, g1);
      el('circle', { cx: sx1(pt[0]), cy: sy1(pt[1]), r: 6, fill: C.ink, stroke: '#fff', 'stroke-width': 2 }, g);
      T(g, sx1(pt[0]) + 10, sy1(pt[1]) - 8, '(p' + (idx + 1) + ', q' + (idx + 1) + ')', { 'font-size': 14, 'font-weight': 650, fill: C.ink });
      return g;
    });

    var p1 = at(1.2, el('g', {}, g1));
    T(p1, PX, 142, '有限価格データからの価格付け', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    T(p1, PX, 184, '・実務では頻繁な価格変更が困難', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 214, '・観測は有限 N 点の購買率だけ', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 258, '最悪収益比（最大最小問題）', { 'font-size': 15.5, 'font-weight': 700, fill: C.a });
    T(p1, PX, 290, 'sup_Ψ inf_{F ∈ C(I)} Rev(Ψ, F) / opt(F)', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 336, '同じ観測を通る需要分布 F は無限個。', { 'font-size': 14.5, fill: C.muted });
    T(p1, PX, 364, '分布空間も方策空間も無限次元のまま', { 'font-size': 14.5, fill: C.muted });
    T(p1, PX, 392, 'では厳密に評価・最適化できない。', { 'font-size': 14.5, fill: C.muted });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: Limits of naive baselines & fixed stopping =====
    var g2 = S.g[1];
    el('rect', { x: 64, y: 100, width: 526, height: 356, rx: 12, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.4 }, g2);
    T(g2, 86, 132, 'データ適応がないときの 2 つの壁（論文 5 節の基準）', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink });

    // Card A: single-price guarantee
    S.s2Box1 = el('g', { opacity: 0 }, g2);
    el('rect', { x: 86, y: 158, width: 482, height: 124, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6 }, S.s2Box1);
    T(S.s2Box1, 108, 192, '① 単一価格データだけでは保証の下限が低い（5.2 節）', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    T(S.s2Box1, 108, 238, '最低 30% 台', { 'font-size': 32, 'font-weight': 700, fill: C.a });
    T(S.s2Box1, 312, 224, 'q₁ ∈ [0.01, 0.99] 全体での', { 'font-size': 14, fill: C.ink });
    T(S.s2Box1, 312, 248, '単一価格時の最低保証比', { 'font-size': 14, fill: C.ink });

    // Card B: ternary search fixed queries
    S.s2Box2 = el('g', { opacity: 0 }, g2);
    el('rect', { x: 86, y: 304, width: 482, height: 128, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6 }, S.s2Box2);
    T(S.s2Box2, 108, 338, '② 非適応的な三分探索は実験回数が固定で膨らむ（5.3 節）', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    T(S.s2Box2, 108, 388, '44 回', { 'font-size': 38, 'font-weight': 700, fill: C.a });
    T(S.s2Box2, 236, 372, '99% 保証に必要な価格照会数', { 'font-size': 14.5, 'font-weight': 650, fill: C.ink });
    T(S.s2Box2, 236, 398, '観測済みの購買率を活かせない固定規則', { 'font-size': 14, fill: C.muted });

    var p2 = at(9.2, el('g', {}, g2));
    T(p2, PX, 142, 'なぜ厳密な情報価値が要るか', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    T(p2, PX, 188, '・N = 1 の解析（Allouah+ 2023）では', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 216, '  複数価格の実験設計に届かない', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 254, '・N > 1 の正則分布では、包絡線の', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 282, '  採用枝が区間途中で切り替わる', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 326, '→ 素朴な格子離散化では', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    T(p2, PX, 354, '  セル内単調性が崩れ保証が壊れる', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    T(g2, 940, 520, '数値は論文 5.2・5.3 節本文より', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: Exact 1D reduction & admissible grid LP (animated p* sweep) =====
    var g3 = S.g[2];
    el('rect', { x: 64, y: 100, width: 526, height: 356, rx: 12, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.4 }, g3);
    T(g3, 86, 132, '正則クラス F の上下包絡線と 1 次元最悪分布（3.1 節の例）', { 'font-size': 15, 'font-weight': 700, fill: C.ink });

    var x30 = 116, x31 = 552, y30 = 408, y31 = 170;
    function sx3(v) { return x30 + v * (x31 - x30); }
    function sy3(q) { return y30 - q * (y30 - y31); }
    el('line', { x1: x30, y1: y30, x2: x31, y2: y30, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: x30, y1: y30, x2: x30, y2: y31, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, x30 - 10, y31 + 6, '1', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g3, x30 - 10, y30 + 4, '0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g3, x31, y30 + 28, '価格 v（台 [0, 1]）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // Envelope polygon [L_F, U_F]
    var xs3 = [];
    for (var s = 0; s <= 120; s++) xs3.push(s / 120);
    var up3 = xs3.map(function (v) { return sx3(v).toFixed(1) + ',' + sy3(upperF(v)).toFixed(1); });
    var lo3 = xs3.slice().reverse().map(function (v) { return sx3(v).toFixed(1) + ',' + sy3(lowerF(v, PTS)).toFixed(1); });
    el('polygon', { points: up3.concat(lo3).join(' '), fill: '#E7EEFC', stroke: '#93C5FD', 'stroke-width': 1.2 }, g3);

    // Feasible optimal set S(I) band on x-axis [0.1175, 0.6405]
    el('rect', { x: sx3(0.1175), y: y30 - 6, width: sx3(0.6405) - sx3(0.1175), height: 6, fill: C.b, opacity: 0.7 }, g3);
    T(g3, sx3(0.38), y30 + 26, '候補最適価格 S(I)', { 'font-size': 14, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });

    // Switching cutoff c1 ≈ 0.639
    el('line', { x1: sx3(0.6387), y1: y30, x2: sx3(0.6387), y2: sy3(upperF(0.6387)), stroke: C.b, 'stroke-width': 1.4, 'stroke-dasharray': '4 3' }, g3);
    el('line', { x1: sx3(0.6387), y1: sy3(upperF(0.6387)), x2: sx3(0.68), y2: sy3(upperF(0.6387)) - 34, stroke: C.b, 'stroke-width': 1.1 }, g3);
    T(g3, sx3(0.685), sy3(upperF(0.6387)) - 32, '切替点 c₁ ≈ 0.639', { 'font-size': 14, 'font-weight': 700, fill: C.b });

    // Animated worst-case distribution path & p* marker
    S.s3WorstPath = el('path', { d: '', fill: 'none', stroke: C.b, 'stroke-width': 3 }, g3);
    S.s3VLine = el('line', { x1: sx3(0.3), y1: y30, x2: sx3(0.3), y2: y31, stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, g3);
    S.s3Dot = el('circle', { cx: sx3(0.3), cy: sy3(0.5), r: 6.5, fill: C.a, stroke: '#fff', 'stroke-width': 2 }, g3);
    S.s3Label = el('text', { x: sx3(0.3), y: y31 + 14, 'font-size': 14, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' }, g3);
    S.s3Label.textContent = 'p* = 0.30';

    // Observed points
    PTS.slice(1, 5).forEach(function (pt) {
      el('circle', { cx: sx3(pt[0]), cy: sy3(pt[1]), r: 4.5, fill: C.ink, stroke: '#fff', 'stroke-width': 1.5 }, g3);
    });

    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX, 142, '2 段階の厳密な簡約', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    T(p3, PX, 184, '① 1 次元還元（Theorem 1）', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    T(p3, PX, 212, '任意の N 点データで最悪分布探索が', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 238, 'p* ∈ S(I) の 1 変数最適化に一致。', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 286, '② 許容格子 LP（Theorem 2）', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    T(p3, PX, 314, '観測価格 {pᵢ} と切替点 {cᵢ} を格子に', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 340, '含めるとセル内単調性が回復し、', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 366, '有限 LP が誤差 O(1/M) の保証を与える。', { 'font-size': 14.5, fill: C.ink });
    T(g3, 940, 520, '式 (3.1)–(3.3), (3.5) による計算図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Quantitative results from Section 5 & 6 text =====
    var g4 = S.g[3];
    el('rect', { x: 64, y: 100, width: 526, height: 356, rx: 12, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.4 }, g4);
    T(g4, 86, 132, '価格実験への 3 つの応用（論文 5 節本文の数値）', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink });

    // 3 horizontal comparison blocks (bars animated)
    // Block 1: Gradient sign at q1=0.5 (60% -> 83%)
    T(g4, 88, 174, '① 局所勾配の負符号のみ（q₁ = 0.5、5.1 節）', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });
    S.b4_1a = el('rect', { x: 184, y: 186, width: 0, height: 22, rx: 4, fill: C.a }, g4);
    S.b4_1b = el('rect', { x: 184, y: 214, width: 0, height: 22, rx: 4, fill: C.b }, g4);
    T(g4, 176, 202, '単一価格', { 'font-size': 14, fill: C.a, 'text-anchor': 'end' });
    T(g4, 176, 230, '＋負符号', { 'font-size': 14, 'font-weight': 700, fill: C.b, 'text-anchor': 'end' });
    S.v4_1a = T(g4, 384, 202, '約 60%', { 'font-size': 14, 'font-weight': 700, fill: C.a });
    S.v4_1b = T(g4, 460, 230, '83%', { 'font-size': 14, 'font-weight': 700, fill: C.b });

    // Block 2: Optimal 2nd price minimum guarantee (30% -> 50%+)
    T(g4, 88, 274, '② 最適な第 2 価格の最低保証（q₁ ∈ [0.01, 0.99]、5.2 節）', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });
    S.b4_2a = el('rect', { x: 184, y: 286, width: 0, height: 22, rx: 4, fill: C.a }, g4);
    S.b4_2b = el('rect', { x: 184, y: 314, width: 0, height: 22, rx: 4, fill: C.b }, g4);
    T(g4, 176, 302, '1 価格のみ', { 'font-size': 14, fill: C.a, 'text-anchor': 'end' });
    T(g4, 176, 330, '＋最適 p₂', { 'font-size': 14, 'font-weight': 700, fill: C.b, 'text-anchor': 'end' });
    S.v4_2a = T(g4, 286, 302, '30% 以上', { 'font-size': 14, 'font-weight': 700, fill: C.a });
    S.v4_2b = T(g4, 352, 330, '50% 超（+10〜20%）', { 'font-size': 14, 'font-weight': 700, fill: C.b });

    // Block 3: Ternary search 99% guarantee queries (44 -> ~1/2 unimodal, ~1/5 regular, min 5)
    T(g4, 88, 374, '③ 99% 保証の三分探索照会数（少ないほど良い、5.3 節）', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });
    S.b4_3a = el('rect', { x: 184, y: 386, width: 0, height: 22, rx: 4, fill: C.a }, g4);
    S.b4_3b = el('rect', { x: 184, y: 414, width: 0, height: 22, rx: 4, fill: C.b }, g4);
    T(g4, 176, 402, '固定停止則', { 'font-size': 14, fill: C.a, 'text-anchor': 'end' });
    T(g4, 176, 430, '正則停止則', { 'font-size': 14, 'font-weight': 700, fill: C.b, 'text-anchor': 'end' });
    S.v4_3a = T(g4, 496, 402, '44 回', { 'font-size': 14, 'font-weight': 700, fill: C.a });
    S.v4_3b = T(g4, 254, 430, '平均 約 1/5（最短 5 回）', { 'font-size': 14, 'font-weight': 700, fill: C.b });

    var p4 = at(25.2, el('g', {}, g4));
    T(p4, PX, 142, 'ノイズありデータへの耐性（6 節）', { 'font-size': 16.5, 'font-weight': 700, fill: C.b });
    T(p4, PX, 196, '25〜100 標本', { 'font-size': 34, 'font-weight': 700, fill: C.b });
    T(p4, PX, 232, '1 価格あたりの二値購買標本で', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 258, '真の購買率使用時の 10% 以内', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });
    T(p4, PX, 304, '・一般分布：等張回帰で単調射影', { 'font-size': 14.5, fill: C.muted });
    T(p4, PX, 332, '・正則分布：Γ⁻¹ 空間で離散凸射影', { 'font-size': 14.5, fill: C.muted });
    T(p4, PX, 368, '射影後に LP を解くだけで、有限標本', { 'font-size': 14.5, fill: C.muted });
    T(p4, PX, 394, 'ノイズ下でも高い頑健性を保つ。', { 'font-size': 14.5, fill: C.muted });
    T(g4, 940, 520, '数値は論文 5.1–5.3 節・6 節本文より', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: Title card =====
    var g5 = S.g[4];
    var card = at(33.4, el('g', {}, g5));
    T(card, 92, 162, 'arXiv 2407.07316 · 2024', { 'font-size': 16, 'font-weight': 700, fill: C.b, 'letter-spacing': '0.12em' });
    T(card, 92, 226, 'Fast Revenue Maximization', { 'font-size': 40, 'font-weight': 700, fill: C.ink });
    T(card, 92, 272, '限られた過去価格データからの頑健な価格最適化と価格実験の設計', { 'font-size': 19, 'font-weight': 600, fill: C.muted });
    T(card, 92, 330, 'Achraf Bahamou · Omar Besbes · Omar Mouchtaki', { 'font-size': 18, 'font-weight': 600, fill: C.ink });
    T(card, 92, 364, 'Columbia University / NYU Stern School of Business', { 'font-size': 15, fill: C.muted });
    el('line', { x1: 92, y1: 400, x2: 868, y2: 400, stroke: C.hair, 'stroke-width': 1.5 }, card);
    T(card, 92, 440, 'https://arxiv.org/abs/2407.07316', { 'font-size': 16, 'font-weight': 600, fill: C.b });

    return S;
  }

  function render(S, t) {
    for (var k = 0; k < 5; k++) {
      var a = BOUNDS[k], b = BOUNDS[k + 1];
      var op = seg(t, a, a + 0.45) * (1 - seg(t, b - 0.35, b));
      S.g[k].setAttribute('opacity', op.toFixed(3));
      S.g[k].style.display = op > 0.002 ? '' : 'none';
    }
    items.forEach(function (it) {
      it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.5).toFixed(3));
    });

    // Scene 1 animations
    if (t < 8.5) {
      S.s1Dots.forEach(function (d, i) { d.setAttribute('opacity', seg(t, 0.5 + i * 0.4, 1.0 + i * 0.4).toFixed(3)); });
      S.s1Curves.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 2.0 + i * 0.9, 2.8 + i * 0.9).toFixed(3)); });
    }

    // Scene 2 animations
    if (t >= 7.5 && t < 16.5) {
      S.s2Box1.setAttribute('opacity', seg(t, 8.4, 9.2).toFixed(3));
      S.s2Box2.setAttribute('opacity', seg(t, 10.6, 11.4).toFixed(3));
    }

    // Scene 3: animate p* sweeping across S(I) = [0.15, 0.62]
    if (t >= 15.5 && t < 24.5) {
      var k3 = seg(t, 16.6, 22.8);
      var pStar = 0.16 + k3 * (0.62 - 0.16);
      var uStar = upperF(pStar - 1e-6);
      var aug = PTS.slice();
      if (Math.abs(pStar - 0.47) > 0.008) {
        aug.push([pStar, uStar]);
        aug.sort(function (a, b) { return a[0] - b[0]; });
      }
      var x30 = 116, x31 = 552, y30 = 408, y31 = 170;
      function sx3(v) { return x30 + v * (x31 - x30); }
      function sy3(q) { return y30 - q * (y30 - y31); }
      var xs = [];
      for (var i = 0; i <= 100; i++) xs.push(i / 100);
      xs.push(pStar - 1e-4, pStar, pStar + 1e-4);
      xs.sort(function (a, b) { return a - b; });
      var d = xs.map(function (v, idx) {
        return (idx === 0 ? 'M' : 'L') + sx3(v).toFixed(1) + ',' + sy3(lowerF(v, aug)).toFixed(1);
      }).join(' ');
      S.s3WorstPath.setAttribute('d', d);
      S.s3VLine.setAttribute('x1', sx3(pStar).toFixed(1));
      S.s3VLine.setAttribute('x2', sx3(pStar).toFixed(1));
      S.s3VLine.setAttribute('y2', sy3(uStar).toFixed(1));
      S.s3Dot.setAttribute('cx', sx3(pStar).toFixed(1));
      S.s3Dot.setAttribute('cy', sy3(uStar).toFixed(1));
      S.s3Label.setAttribute('x', (pStar > 0.45 ? sx3(pStar) - 6 : sx3(pStar) + 10).toFixed(1));
      S.s3Label.setAttribute('text-anchor', pStar > 0.45 ? 'end' : 'start');
      S.s3Label.setAttribute('y', Math.max(y31 + 18, sy3(uStar) - 24).toFixed(1));
      S.s3Label.textContent = 'p* = ' + pStar.toFixed(2);
    }

    // Scene 4: animated bars
    if (t >= 23.5 && t < 33.5) {
      var k41 = seg(t, 24.5, 26.0);
      var k42 = seg(t, 26.2, 27.7);
      var k43 = seg(t, 28.0, 29.5);
      // 100% -> 320px for bars 1 & 2; 44 queries -> 304px for bar 3
      S.b4_1a.setAttribute('width', (192 * k41).toFixed(1));
      S.b4_1b.setAttribute('width', (266 * k41).toFixed(1));
      S.v4_1a.setAttribute('opacity', seg(t, 25.4, 26.0).toFixed(3));
      S.v4_1b.setAttribute('opacity', seg(t, 25.6, 26.2).toFixed(3));

      S.b4_2a.setAttribute('width', (96 * k42).toFixed(1));
      S.b4_2b.setAttribute('width', (160 * k42).toFixed(1));
      S.v4_2a.setAttribute('opacity', seg(t, 27.1, 27.7).toFixed(3));
      S.v4_2b.setAttribute('opacity', seg(t, 27.3, 27.9).toFixed(3));

      S.b4_3a.setAttribute('width', (304 * k43).toFixed(1));
      S.b4_3b.setAttribute('width', (61 * k43).toFixed(1));
      S.v4_3a.setAttribute('opacity', seg(t, 28.9, 29.5).toFixed(3));
      S.v4_3b.setAttribute('opacity', seg(t, 29.1, 29.7).toFixed(3));
    }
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
