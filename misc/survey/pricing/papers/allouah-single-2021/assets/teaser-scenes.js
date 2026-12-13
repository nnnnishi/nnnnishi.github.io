// =====================================================================
// teaser-scenes.js — Amine Allouah, Achraf Bahamou, Omar Besbes,
// Optimal Pricing with a Single Point (Management Science 2023 / arXiv:2103.05611).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–3 are schematics (labelled 模式図; Scene 3 uses the exact
// closed-form Theorem 2 curves). Scene 4 displays exact numbers from
// Table 1 of the paper. Scene 5 is the title card.
// Colours: orange = adversarial worst-case demand, general-class impossibility,
//                   and deterministic-mechanism limits near q -> 0 or q -> 1;
//          blue   = 1D reduction to GPD family, closed-form deterministic pricing,
//                   finite-LP randomized pricing, and high maximin guarantees.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '過去価格が 1 点しかないと需要曲線は特定できず、一般分布では<span class="A">最悪収益比 0</span> しか保証できない。', en: '' },
    { ja: '正則分布・MHR 分布では、自然の最悪分布探索が <span class="B">1 変数の一般化パレート族</span>へ厳密に還元される。', en: '' },
    { ja: '決定的価格は購買率に応じた <span class="B">3 領域の閉じた式</span>で求まり、確率的価格は有限次元線形計画で近似できる。', en: '' },
    { ja: 'MHR の購買率 50% で <span class="B">85.30%</span>、1% でも <span class="B">51.17%</span> を保証し、確率化が端点での劣化を大きく抑える。', en: '' },
    { ja: '1 点の購買率だけでも高い収益比を保証でき、<span class="B">複数価格データや価格実験研究の出発点</span>となった。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 626;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }

  // Exact Theorem 2 regular deterministic helpers for Scene 3
  function regDetP(q) {
    if (q <= 0.25) return 2 * Math.sqrt(q) / (1 + Math.sqrt(q));
    if (q <= 0.50) return q * (3 - 4 * q) / (1 - q);
    return 1.0;
  }
  function regDetR(q) {
    if (q <= 0.25) return 2 * Math.sqrt(q) / (1 + Math.sqrt(q));
    if (q <= 0.50) return (3 - 4 * q) / (4 * (1 - q));
    return 1 - q;
  }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: Single historical price & impossibility for general class =====
    var g1 = S.g[0];
    el('rect', { x: 64, y: 74, width: 528, height: 374, rx: 12, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.4 }, g1);
    T(g1, 86, 108, '観測は過去価格 1 点の購買率 (w, q) のみ', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink });

    var x10 = 114, x11 = 554, y10 = 398, y11 = 152;
    el('line', { x1: x10, y1: y10, x2: x11, y2: y10, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: x10, y1: y10, x2: x10, y2: y11, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, x10 - 10, y11 + 6, '1', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g1, x10 - 10, y10 + 4, '0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g1, x11, y10 + 28, '価格 v', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g1, x10 + 6, y11 - 10, '購買率 F̄(v)', { 'font-size': 14, fill: C.muted });

    function sx1(u) { return x10 + u * (x11 - x10); }
    function sy1(q) { return y10 - q * (y10 - y11); }

    // Several wildly different demand curves passing through (0.45, 0.5)
    var curves1 = [
      [[0, 1], [0.45, 0.5], [0.95, 0.48], [0.98, 0.0]],
      [[0, 1], [0.22, 0.78], [0.45, 0.5], [0.68, 0.25], [0.92, 0.04], [1, 0]],
      [[0, 1], [0.06, 0.99], [0.08, 0.52], [0.45, 0.5], [0.46, 0.0], [1, 0]]
    ];
    S.s1Curves = curves1.map(function (pts, idx) {
      var d = pts.map(function (pt, k) { return (k === 0 ? 'M' : 'L') + sx1(pt[0]).toFixed(1) + ',' + sy1(pt[1]).toFixed(1); }).join(' ');
      return el('path', {
        d: d, fill: 'none',
        stroke: idx === 2 ? C.a : (idx === 0 ? '#EA580C' : '#94A3B8'),
        'stroke-width': idx === 2 ? 3 : 2.3,
        'stroke-dasharray': idx === 1 ? '6 4' : 'none',
        opacity: 0
      }, g1);
    });
    S.s1Dot = el('g', { opacity: 1 }, g1);
    el('line', { x1: sx1(0.45), y1: y10, x2: sx1(0.45), y2: sy1(0.5), stroke: C.muted, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, S.s1Dot);
    el('circle', { cx: sx1(0.45), cy: sy1(0.5), r: 6.5, fill: C.ink, stroke: '#fff', 'stroke-width': 2 }, S.s1Dot);
    T(S.s1Dot, sx1(0.45) + 12, sy1(0.5) - 10, '(w, q)', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink });
    T(S.s1Dot, sx1(0.45), y10 + 22, 'w', { 'font-size': 14.5, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });

    var p1 = el('g', {}, g1);
    T(p1, PX, 118, '価格分散のない履歴データ', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    T(p1, PX, 158, '・過去価格は既存価格 w の 1 点だけ', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 188, '・価格弾力性を推定できない', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 236, '一般分布 G(w, I) の限界（Prop. 1）', { 'font-size': 15.5, 'font-weight': 700, fill: C.a });
    T(p1, PX, 284, 'inf R(Ψ, F) = 0', { 'font-size': 28, 'font-weight': 700, fill: C.a });
    T(p1, PX, 326, '形状制約がなければ、どんな確率的', { 'font-size': 14.5, fill: C.muted });
    T(p1, PX, 354, '価格方策でも正の収益比を保証不能。', { 'font-size': 14.5, fill: C.muted });
    T(p1, PX, 394, '→ 正則分布・MHR 分布の仮定が鍵', { 'font-size': 14.5, 'font-weight': 650, fill: C.b });
    T(g1, 940, 512, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: Exact 1D reduction to GPD family (Theorem 1) =====
    var g2 = S.g[1];
    el('rect', { x: 64, y: 98, width: 528, height: 358, rx: 12, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.4 }, g2);
    T(g2, 86, 130, '自然の最悪分布族 S_α,w,q（α = 0, w = 1, q = 0.4）', { 'font-size': 15, 'font-weight': 700, fill: C.ink });

    var x20 = 114, x21 = 554, y20 = 408, y21 = 166;
    el('line', { x1: x20, y1: y20, x2: x21, y2: y20, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: x20, y1: y20, x2: x20, y2: y21, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, x20 - 10, y21 + 6, '1', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g2, x20 - 10, y20 + 4, '0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g2, x21, y20 + 28, '価格 v（上限 2.2w）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g2, x20 + 6, y21 - 10, '残余分布 F̄_α(v | r)', { 'font-size': 14, fill: C.muted });

    function sx2(v) { return x20 + (v / 2.2) * (x21 - x20); }
    function sy2(q) { return y20 - q * (y20 - y21); }

    // Reference marker at w = 1, q = 0.4
    el('line', { x1: sx2(1), y1: y20, x2: sx2(1), y2: sy2(0.4), stroke: C.muted, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, g2);
    T(g2, sx2(1), y20 + 22, 'w = 1', { 'font-size': 14, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });

    S.s2Curve = el('path', { d: '', fill: 'none', stroke: C.b, 'stroke-width': 3.2 }, g2);
    S.s2Drop = el('line', { x1: sx2(1), y1: y20, x2: sx2(1), y2: y21, stroke: C.b, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }, g2);
    S.s2Rdot = el('circle', { cx: sx2(0.5), cy: sy2(1), r: 6, fill: C.b, stroke: '#fff', 'stroke-width': 2 }, g2);
    S.s2Rlbl = el('text', { x: sx2(0.5), y: y21 - 8, 'font-size': 14, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' }, g2);
    el('circle', { cx: sx2(1), cy: sy2(0.4), r: 6, fill: C.ink, stroke: '#fff', 'stroke-width': 2 }, g2);
    T(g2, sx2(1) + 10, sy2(0.4) - 8, '(w, q)', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });

    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 140, 'Theorem 1：1 次元還元', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    T(p2, PX, 178, '非凸・無限次元の分布空間 F_α(w, q) を', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 206, 'オラクル最適価格 r だけの 1 変数族へ', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 234, '厳密に圧縮する（任意の方策クラス P\'）。', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 278, '・r ∈ [r̲_α, w)：台 [r, w]、w に質量', { 'font-size': 14.5, 'font-weight': 650, fill: C.a });
    T(p2, PX, 308, '・r ∈ [w, r̄_α]：台 [0, r]、r に質量', { 'font-size': 14.5, 'font-weight': 650, fill: C.b });
    T(p2, PX, 354, '単一交差性（Lemma 1）と最悪購買率の', { 'font-size': 14.5, fill: C.muted });
    T(p2, PX, 382, '単調減少性により GPD 境界だけが残る。', { 'font-size': 14.5, fill: C.muted });
    T(g2, 940, 520, '模式図（式 (3.2) から描画）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: Closed-form deterministic 3 regimes + LP randomization =====
    var g3 = S.g[2];
    el('rect', { x: 64, y: 74, width: 528, height: 374, rx: 12, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.4 }, g3);
    T(g3, 86, 108, '決定的価格の 3 領域（正則分布：Theorem 2 の厳密式）', { 'font-size': 15, 'font-weight': 700, fill: C.ink });

    var x30 = 114, x31 = 554, y30 = 398, y31 = 166;
    function sx3(u) { return x30 + u * (x31 - x30); }
    function sy3(v) { return y30 - v * (y30 - y31); }

    // Shaded regimes
    el('rect', { x: sx3(0), y: y31, width: sx3(0.25) - sx3(0), height: y30 - y31, fill: '#E7EEFC', opacity: 0.45 }, g3);
    el('rect', { x: sx3(0.25), y: y31, width: sx3(0.5) - sx3(0.25), height: y30 - y31, fill: '#F2F4F7', opacity: 0.7 }, g3);
    el('rect', { x: sx3(0.5), y: y31, width: sx3(1) - sx3(0.5), height: y30 - y31, fill: '#FCEBDF', opacity: 0.45 }, g3);

    el('line', { x1: x30, y1: y30, x2: x31, y2: y30, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: x30, y1: y30, x2: x30, y2: y31, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, x30 - 10, y31 + 6, '100%', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'end' });
    T(g3, x30 - 10, sy3(0.5) + 4, '50%', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'end' });
    T(g3, x30 - 10, y30 + 4, '0%', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'end' });
    T(g3, sx3(0.125), y31 - 12, '低 q', { 'font-size': 13.5, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(g3, sx3(0.375), y31 - 12, '中間 q', { 'font-size': 13.5, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g3, sx3(0.75), y31 - 12, '高 q（p*_d = w 維持）', { 'font-size': 13.5, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(g3, x31, y30 + 28, '観測購買率 q', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // Static exact curves for regular deterministic p*_d/w and R
    var dP = [], dR = [];
    for (var k = 1; k <= 198; k++) {
      var u = k / 200;
      dP.push((k === 1 ? 'M' : 'L') + sx3(u).toFixed(1) + ',' + sy3(regDetP(u)).toFixed(1));
      dR.push((k === 1 ? 'M' : 'L') + sx3(u).toFixed(1) + ',' + sy3(regDetR(u)).toFixed(1));
    }
    el('path', { d: dP.join(' '), fill: 'none', stroke: C.a, 'stroke-width': 2.5, 'stroke-dasharray': '7 4' }, g3);
    el('path', { d: dR.join(' '), fill: 'none', stroke: C.b, 'stroke-width': 3 }, g3);

    // Sweeping cursor in Scene 3
    S.s3Line = el('line', { x1: sx3(0.1), y1: y30, x2: sx3(0.1), y2: y31, stroke: C.ink, 'stroke-width': 1.4, 'stroke-dasharray': '3 3' }, g3);
    S.s3DotP = el('circle', { cx: sx3(0.1), cy: sy3(0.5), r: 6, fill: C.a, stroke: '#fff', 'stroke-width': 2 }, g3);
    S.s3DotR = el('circle', { cx: sx3(0.1), cy: sy3(0.5), r: 6.5, fill: C.b, stroke: '#fff', 'stroke-width': 2 }, g3);

    // Live readout panel on the right
    T(g3, PX, 140, '決定的価格と確率的 LP', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    el('rect', { x: PX, y: 158, width: 296, height: 112, rx: 10, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.4 }, g3);
    S.s3ValQ = el('text', { x: PX + 16, y: 186, 'font-size': 15, 'font-weight': 700, fill: C.ink }, g3);
    S.s3ValP = el('text', { x: PX + 16, y: 218, 'font-size': 15.5, 'font-weight': 700, fill: C.a }, g3);
    S.s3ValR = el('text', { x: PX + 16, y: 250, 'font-size': 15.5, 'font-weight': 700, fill: C.b }, g3);

    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX, 304, '確率的価格方策（Theorem 3）', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    T(p3, PX, 334, '・2N+1 点の格子上で有限 LP を解く', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 362, '・O(1/√N) 誤差で近似最適方策を得る', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 390, '・高購買率では w より上にも分散可能', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 418, '・購買率の区間 [q_l, q_h] にも拡張（Thm 4）', { 'font-size': 14.5, fill: C.muted });
    T(g3, 940, 520, '模式図（Theorem 2 厳密式）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Real Table 1 Results (Deterministic vs Randomized) =====
    var g4 = S.g[3];
    el('rect', { x: 64, y: 98, width: 528, height: 358, rx: 12, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.4 }, g4);
    T(g4, 86, 130, '最大最小収益比の比較（論文 Table 1 の実値）', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink });

    // Exact Table 1 data: 4 q values for Regular and MHR
    var T1 = [
      { lbl: 'Reg 1%',  det: 18.18, rand: 31.12 },
      { lbl: 'Reg 25%', det: 66.62, rand: 67.75 },
      { lbl: 'Reg 50%', det: 50.00, rand: 55.99 },
      { lbl: 'Reg 75%', det: 25.00, rand: 41.35 },
      { lbl: 'MHR 1%',  det: 47.55, rand: 51.17 },
      { lbl: 'MHR 25%', det: 74.35, rand: 74.71 },
      { lbl: 'MHR 50%', det: 85.23, rand: 85.30 },
      { lbl: 'MHR 75%', det: 58.65, rand: 64.14 }
    ];

    var bx0 = 176, bx1 = 532, by0 = 152, rowH = 34;
    // Grid lines
    [0, 25, 50, 75, 100].forEach(function (pct) {
      var x = bx0 + (pct / 100) * (bx1 - bx0);
      el('line', { x1: x, y1: by0 - 4, x2: x, y2: by0 + 8 * rowH, stroke: '#E2E8F0', 'stroke-width': 1 }, g4);
      T(g4, x, by0 + 8 * rowH + 18, pct + '%', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    });

    S.s4Bars = T1.map(function (d, i) {
      var y = by0 + i * rowH;
      if (i === 4) {
        el('line', { x1: 86, y1: y - 3, x2: 566, y2: y - 3, stroke: C.hair, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, g4);
      }
      T(g4, bx0 - 10, y + 18, d.lbl, { 'font-size': 13.5, 'font-weight': 650, fill: i < 4 ? C.ink : C.b, 'text-anchor': 'end' });
      var bDet = el('rect', { x: bx0, y: y + 3, width: 0, height: 11, rx: 3, fill: C.a }, g4);
      var bRand = el('rect', { x: bx0, y: y + 16, width: 0, height: 11, rx: 3, fill: C.b }, g4);
      var txt = el('text', { x: bx0 + 4, y: y + 25, 'font-size': 12.5, 'font-weight': 700, fill: C.b, opacity: 0 }, g4);
      txt.textContent = d.rand.toFixed(1) + '%';
      return { d: d, bDet: bDet, bRand: bRand, txt: txt, wDet: (d.det / 100) * (bx1 - bx0), wRand: (d.rand / 100) * (bx1 - bx0) };
    });

    // Legend inside Scene 4 right column
    var p4 = at(24.6, el('g', {}, g4));
    T(p4, PX, 140, 'Table 1 の主な数値', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    el('rect', { x: PX, y: 158, width: 16, height: 12, rx: 3, fill: C.a }, p4);
    T(p4, PX + 24, 169, '決定的価格方策（厳密解）', { 'font-size': 14, fill: C.ink });
    el('rect', { x: PX, y: 180, width: 16, height: 12, rx: 3, fill: C.b }, p4);
    T(p4, PX + 24, 191, '確率的価格方策（誤差 1% 以内）', { 'font-size': 14, fill: C.ink });

    T(p4, PX, 234, 'MHR・q = 50%：85.30%', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    T(p4, PX, 262, '決定的でも 85.23% を保証。', { 'font-size': 14.5, fill: C.muted });
    T(p4, PX, 300, 'MHR・q = 1%：51.17%', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    T(p4, PX, 328, '1% の購買率でも半分超を維持。', { 'font-size': 14.5, fill: C.muted });
    T(p4, PX, 368, '正則・端点での確率化効果', { 'font-size': 15.5, 'font-weight': 700, fill: C.a });
    T(p4, PX, 396, 'q = 1%：18.18% → 31.12%', { 'font-size': 14.5, 'font-weight': 650, fill: C.ink });
    T(p4, PX, 422, 'q = 75%：25.00% → 41.35%', { 'font-size': 14.5, 'font-weight': 650, fill: C.ink });
    T(g4, 940, 520, '出典：論文 Table 1', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: Takeaway + Title Card =====
    var g5 = S.g[4];
    el('rect', { x: 64, y: 74, width: 832, height: 374, rx: 16, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.5 }, g5);
    T(g5, 100, 128, 'MANAGEMENT SCIENCE 2023 · ARXIV 2103.05611', { 'font-size': 14, 'font-weight': 700, fill: C.b, 'letter-spacing': '0.1em' });
    T(g5, 100, 182, 'Optimal Pricing with a Single Point', { 'font-size': 32, 'font-weight': 700, fill: C.ink });
    T(g5, 100, 222, 'Amine Allouah · Achraf Bahamou · Omar Besbes', { 'font-size': 18, fill: C.muted });

    var cards5 = [
      { x: 100, t: '1 次元還元', d: 'GPD 族 S_α,w,q で最悪分布を特定' },
      { x: 360, t: '閉じた式と有限 LP', d: '決定的 3 領域 + O(1/√N) 近似' },
      { x: 620, t: '1 点の高い価値', d: 'MHR 50%: 85.3% / 1%: 51.2%' }
    ];
    cards5.forEach(function (c, i) {
      var cg = at(33.8 + i * 0.6, el('g', {}, g5));
      el('rect', { x: c.x, y: 266, width: 240, height: 110, rx: 10, fill: '#fff', stroke: C.b, 'stroke-width': 1.4 }, cg);
      T(cg, c.x + 16, 304, c.t, { 'font-size': 16.5, 'font-weight': 700, fill: C.b });
      T(cg, c.x + 16, 338, c.d, { 'font-size': 13, fill: C.ink });
    });
    T(g5, 100, 418, 'doi.org/10.1287/mnsc.2023.4683 · arxiv.org/abs/2103.05611', { 'font-size': 14, fill: C.muted });

    return S;
  }

  function render(S, t) {
    // Fade scenes cleanly
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      var op = (t >= a && t < b) ? Math.min(seg(t, a, a + 0.4), 1 - seg(t, b - 0.35, b)) : 0;
      g.setAttribute('opacity', op.toFixed(3));
      g.style.display = op > 0.005 ? '' : 'none';
    });

    items.forEach(function (it) {
      it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.6).toFixed(3));
    });

    // Scene 1 curves & dot (visible immediately at t = 0 so initial frame is populated)
    if (t < 8.5) {
      S.s1Dot.setAttribute('opacity', '1');
      S.s1Curves.forEach(function (p, idx) {
        p.setAttribute('opacity', idx === 0 ? '1' : seg(t, 0.8 + idx * 1.1, 1.5 + idx * 1.1).toFixed(3));
      });
    }

    // Scene 2 animated GPD worst-case family as r sweeps from 0.4 to 1.85
    if (t >= 7.5 && t < 16.5) {
      var u = seg(t, 8.8, 15.2);
      var q0 = 0.4; // alpha = 0 -> Gamma_0(x) = 1/(1+x), Gamma_0^{-1}(q) = 1/q - 1 = 1.5
      var rMin = 1 / (1 / q0); // 0.4
      var r = rMin + u * (1.85 - rMin);
      var x20 = 114, x21 = 554, y20 = 408, y21 = 166;
      function sx2(v) { return x20 + (v / 2.2) * (x21 - x20); }
      function sy2(q) { return y20 - q * (y20 - y21); }

      var pts = [];
      var col = r < 1 ? C.a : C.b;
      if (r < 1) {
        pts.push('M' + sx2(0).toFixed(1) + ',' + sy2(1).toFixed(1));
        pts.push('L' + sx2(r).toFixed(1) + ',' + sy2(1).toFixed(1));
        for (var k = 1; k <= 40; k++) {
          var v = r + (1 - r) * (k / 40);
          var gv = 1 / (1 + (1 / q0 - 1) * (v - r) / (1 - r));
          pts.push('L' + sx2(v).toFixed(1) + ',' + sy2(gv).toFixed(1));
        }
        pts.push('L' + sx2(1).toFixed(1) + ',' + sy2(0).toFixed(1));
        pts.push('L' + sx2(2.2).toFixed(1) + ',' + sy2(0).toFixed(1));
        S.s2Rdot.setAttribute('cx', sx2(r).toFixed(1));
        S.s2Rdot.setAttribute('cy', sy2(1).toFixed(1));
        S.s2Drop.setAttribute('x1', sx2(r).toFixed(1));
        S.s2Drop.setAttribute('x2', sx2(r).toFixed(1));
        S.s2Drop.setAttribute('y1', y20);
        S.s2Drop.setAttribute('y2', sy2(1).toFixed(1));
        S.s2Rlbl.setAttribute('x', sx2(r).toFixed(1));
        S.s2Rlbl.setAttribute('y', sy2(1) - 10);
        S.s2Rlbl.textContent = 'r = ' + r.toFixed(2) + ' (< w)';
      } else {
        for (var j = 0; j <= 50; j++) {
          var vv = r * (j / 50);
          var gvv = 1 / (1 + (1 / q0 - 1) * vv);
          pts.push((j === 0 ? 'M' : 'L') + sx2(vv).toFixed(1) + ',' + sy2(gvv).toFixed(1));
        }
        var qr = 1 / (1 + (1 / q0 - 1) * r);
        pts.push('L' + sx2(r).toFixed(1) + ',' + sy2(0).toFixed(1));
        pts.push('L' + sx2(2.2).toFixed(1) + ',' + sy2(0).toFixed(1));
        S.s2Rdot.setAttribute('cx', sx2(r).toFixed(1));
        S.s2Rdot.setAttribute('cy', sy2(qr).toFixed(1));
        S.s2Drop.setAttribute('x1', sx2(r).toFixed(1));
        S.s2Drop.setAttribute('x2', sx2(r).toFixed(1));
        S.s2Drop.setAttribute('y1', y20);
        S.s2Drop.setAttribute('y2', sy2(qr).toFixed(1));
        S.s2Rlbl.setAttribute('x', Math.min(sx2(r), 500).toFixed(1));
        S.s2Rlbl.setAttribute('y', sy2(qr) - 12);
        S.s2Rlbl.textContent = 'r = ' + r.toFixed(2) + ' (≥ w)';
      }
      S.s2Curve.setAttribute('d', pts.join(' '));
      S.s2Curve.setAttribute('stroke', col);
      S.s2Rdot.setAttribute('fill', col);
      S.s2Drop.setAttribute('stroke', col);
      S.s2Rlbl.setAttribute('fill', col);
    }

    // Scene 3 sweeping q
    if (t >= 15.5 && t < 24.5) {
      var u3 = seg(t, 16.5, 23.2);
      var q3 = 0.02 + u3 * 0.94;
      var p3 = regDetP(q3), r3 = regDetR(q3);
      var x30 = 114, x31 = 554, y30 = 398, y31 = 166;
      var cx = x30 + q3 * (x31 - x30);
      var yp = y30 - p3 * (y30 - y31);
      var yr = y30 - r3 * (y30 - y31);
      S.s3Line.setAttribute('x1', cx.toFixed(1));
      S.s3Line.setAttribute('x2', cx.toFixed(1));
      S.s3DotP.setAttribute('cx', cx.toFixed(1));
      S.s3DotP.setAttribute('cy', yp.toFixed(1));
      S.s3DotR.setAttribute('cx', cx.toFixed(1));
      S.s3DotR.setAttribute('cy', yr.toFixed(1));
      S.s3ValQ.textContent = '観測購買率 q = ' + q3.toFixed(2);
      S.s3ValP.textContent = '最適決定的価格 p*_d = ' + p3.toFixed(2) + ' w';
      S.s3ValR.textContent = '最大最小収益比 R = ' + (r3 * 100).toFixed(1) + '%';
    }

    // Scene 4 bars appearing in order
    if (t >= 23.5 && t < 33.5) {
      var bx0 = 176;
      S.s4Bars.forEach(function (b, idx) {
        var k = seg(t, 24.4 + idx * 0.42, 25.2 + idx * 0.42);
        b.bDet.setAttribute('width', (b.wDet * k).toFixed(1));
        b.bRand.setAttribute('width', (b.wRand * k).toFixed(1));
        b.txt.setAttribute('x', (bx0 + b.wRand * k + 6).toFixed(1));
        b.txt.setAttribute('opacity', seg(t, 25.0 + idx * 0.42, 25.4 + idx * 0.42).toFixed(3));
      });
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
