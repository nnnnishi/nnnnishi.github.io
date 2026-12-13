// =====================================================================
// teaser-scenes.js — Tommaso Aldinucci, Matteo Lapucci,
// Loss-Optimal Classification Trees: A Generalized Framework and the Logistic Case
// (arXiv:2306.00857v2, 2023), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: Bottlenecks of existing MIP trees (OCT-H extra binary vars / over-regularization,
//          MARGOT MIQP l2^2, SFS-MARGOT binary l0).
// Scene 2: Generalized Loss-Optimal Classification Tree framework (Loss ξ + Regularizer Ω,
//          no leaf tracking -> half as many nodes).
// Scene 3: OLCT mechanism — animated piecewise-linear tangent lower bound (V0 -> V1 -> V2)
//          of logistic loss + linear l1 Lasso regularization + last-layer refinement.
// Scene 4: Real numerical results from Table 2 (9 LIBSVM larger-scale datasets, depth 2, 3600s)
//          plus UCI 50-instance summary (Section 5.3) and depth-3 note (Table 3).
// Scene 5: Summary + title card.
// Colours: orange = existing MIP approaches & their computational / modeling burdens;
//          blue   = generalized loss-optimal framework & proposed OLCT.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '<span class="A">従来の MIP 最適分類木</span>は誤分類用の二値変数や二次項・ℓ₀ 罰則により、精度・疎性・計算負荷の両立が難しかった。', en: '' },
    { ja: '本論文は損失関数と正則化項を切り離し、OCT と MARGOT を含む<span class="B">損失最適分類木の一般化枠組み</span>を示した。', en: '' },
    { ja: '<span class="B">OLCT</span> はロジスティック損失を接線で下界近似し、ℓ₁ 正則化と合わせて純粋な MILP として疎な斜め木を学ぶ。', en: '' },
    { ja: 'UCI 50 例の<span class="B">約 50% で最高精度</span>かつ MARGOT 系より疎な木を得て、大規模 9 データ中 6 件でも最高値を示した。', en: '' },
    { ja: '損失関数の一般化とロジスティック損失の MILP 化により、高精度で解釈しやすい斜め最適分類木 OLCT を実現した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 668;

  function logLoss(v) { return Math.log(1 + Math.exp(-v)); }
  function tangentVal(vk, v) {
    if (vk === Infinity) return 0;
    if (vk === -Infinity) return -v;
    return logLoss(vk) + (-1 / (1 + Math.exp(vk))) * (v - vk);
  }
  function approxPts(pts, mx, my) {
    var out = [];
    for (var v = -5.2; v <= 5.201; v += 0.1) {
      var best = -Infinity;
      for (var i = 0; i < pts.length; i++) {
        var val = tangentVal(pts[i], v);
        if (val > best) best = val;
      }
      if (best <= 5.6) out.push(mx(v).toFixed(1) + ',' + my(best).toFixed(1));
    }
    return out.join(' ');
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: Existing MIP tree limitations =====
    var g1 = S.g[0];
    t2(g1, 56, 72, '従来の MIP 最適分類木が抱えていた 3 つの制約', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });

    var cards1 = [
      { y: 108, tag: 'OCT / OCT-H（Bertsimas & Dunn 2017）', l1: '誤分類損失のために予測クラス二値変数 ŷ_i を追加', l2: '特徴数罰則＋単位 ℓ₁ 制約で過度に正則化されやすい' },
      { y: 228, tag: 'MARGOT（D\'Onofrio ら 2022）', l1: '全層にヒンジ損失と二乗 ℓ₂ 正則化 ‖w‖₂² を導入', l2: '目的関数が二次になり MIQP として解く必要がある' },
      { y: 348, tag: 'SFS-MARGOT（ℓ₀ ソフト特徴選択）', l1: '疎性を得るため二値変数 δ_t と層ごとの罰則 α_h を追加', l2: '二値変数と交差検証の候補が増えて計算負荷が上がる' }
    ];
    S.s1cards = cards1.map(function (c) {
      var cg = el('g', {}, g1);
      el('rect', { x: 56, y: c.y, width: 570, height: 100, rx: 12, fill: '#FFF8F4', stroke: C.a, 'stroke-width': 1.6 }, cg);
      t2(cg, 78, c.y + 30, c.tag, '', { 'font-size': 16, 'font-weight': 700, fill: C.a });
      t2(cg, 78, c.y + 58, c.l1, '', { 'font-size': 14.5, fill: C.ink });
      t2(cg, 78, c.y + 83, c.l2, '', { 'font-size': 14, fill: C.muted });
      return cg;
    });

    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 134, '何が足りないか', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 182, '・精度と疎性を保ちつつ', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 208, '  純粋な MILP に収める', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 234, '  損失と正則化の設計', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 282, '・斜め分岐の予測確率や', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 308, '  特徴量影響度まで', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 334, '  自然に解釈できる枠組み', '', { 'font-size': 15.5, fill: C.a, 'font-weight': 650 });
    t2(g1, 940, 518, '模式図（論文 Section 1・2 の課題整理）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: Generalized Loss-Optimal Framework =====
    var g2 = S.g[1];
    t2(g2, 56, 72, '損失最適分類木の一般化枠組み（Section 3）', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });

    // Top equation card
    S.s2eq = el('g', {}, g2);
    el('rect', { x: 56, y: 102, width: 570, height: 86, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.s2eq);
    t2(S.s2eq, 341, 134, '共通の目的関数（各層 h ∈ {1, …, d} の和）', '', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(S.s2eq, 341, 168, 'min   Σ_h ( Σ_i ξ_{i,h}  +  λ_h Σ_{t∈T_h} Ω(w_t) )', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });

    // Three instantiation rows
    var rows2 = [
      { y: 208, m: 'OCT', l: '誤分類損失（最下層）', r: 'λ = 0', col: C.a, bg: '#FFF8F4' },
      { y: 294, m: 'MARGOT', l: 'ヒンジ損失（全層）', r: 'Ω = ‖w‖₂²（MIQP）', col: C.a, bg: '#FFF8F4' },
      { y: 380, m: 'OLCT（提案）', l: 'ロジスティック損失（全層）', r: 'Ω = ‖w‖₁（MILP）', col: C.b, bg: '#F8FAFF' }
    ];
    S.s2rows = rows2.map(function (rw) {
      var rg = el('g', {}, g2);
      el('rect', { x: 56, y: rw.y, width: 570, height: 72, rx: 10, fill: rw.bg, stroke: rw.col, 'stroke-width': rw.col === C.b ? 2 : 1.4 }, rg);
      t2(rg, 78, rw.y + 42, rw.m, '', { 'font-size': 16.5, 'font-weight': 700, fill: rw.col });
      t2(rg, 232, rw.y + 42, rw.l, '', { 'font-size': 14.5, fill: C.ink });
      t2(rg, 444, rw.y + 42, rw.r, '', { 'font-size': 14.5, 'font-weight': 650, fill: rw.col });
      return rg;
    });

    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 134, '構造の簡略化', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p2, PX, 180, '・各分岐ノードが二値', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 206, '  線形分類器として機能', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 250, '・最下層分岐だけで', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 276, '  最終予測が決まるため', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 302, '  2ᵈ 個の葉追跡を省略', '', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    t2(p2, PX, 350, '・モデル化するノード数を', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 376, '  半分に削減', '', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    t2(g2, 940, 518, '模式図（論文 Section 3.1・3.2）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: OLCT Piecewise-linear logistic loss + L1 =====
    var g3 = S.g[2];
    t2(g3, 56, 72, 'OLCT：接線による区分線形下界近似と ℓ₁ 正則化', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });

    // Plot area (exact mathematical curve)
    el('rect', { x: 56, y: 100, width: 570, height: 374, rx: 12, fill: '#FAFBFC', stroke: C.hair, 'stroke-width': 1.5 }, g3);
    function mx3(v) { return 112 + ((v + 5.2) / 10.4) * 484; }
    function my3(y) { return 426 - (y / 5.6) * 292; }

    [-4, -2, 0, 2, 4].forEach(function (gv) {
      el('line', { x1: mx3(gv), y1: 128, x2: mx3(gv), y2: 426, stroke: gv === 0 ? '#CBD2DC' : '#E8EDF3', 'stroke-width': gv === 0 ? 1.5 : 1 }, g3);
      t2(g3, mx3(gv), 448, String(gv), '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    [0, 2, 4].forEach(function (gy) {
      el('line', { x1: 112, y1: my3(gy), x2: 596, y2: my3(gy), stroke: gy === 0 ? C.ink : '#E8EDF3', 'stroke-width': gy === 0 ? 1.5 : 1 }, g3);
      t2(g3, 100, my3(gy) + 5, String(gy), '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    });
    t2(g3, 354, 468, 'マージン v = y_i (w_tᵀ x_i + b_t)', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    // True log loss
    var truePts = [];
    for (var v = -5.2; v <= 5.201; v += 0.1) {
      var y = logLoss(v);
      if (y <= 5.6) truePts.push(mx3(v).toFixed(1) + ',' + my3(y).toFixed(1));
    }
    el('polyline', { points: truePts.join(' '), fill: 'none', stroke: C.ink, 'stroke-width': 3 }, g3);
    t2(g3, 128, 128, '黒線：真のロジスティック損失 log(1 + e⁻ᵛ)', '', { 'font-size': 14, 'font-weight': 650, fill: C.ink });

    // V0, V1, V2 curves
    var V0 = [-Infinity, 0, Infinity];
    var V1 = [-Infinity, -1.9, 0, 1.9, Infinity];
    var V2 = [-Infinity, -3.55, -1.9, -0.89, 0, 0.89, 1.9, 3.55, Infinity];

    S.s3v0 = el('g', {}, g3);
    el('polyline', { points: approxPts(V0, mx3, my3), fill: 'none', stroke: C.b, 'stroke-width': 3.2 }, S.s3v0);
    el('circle', { cx: mx3(0), cy: my3(logLoss(0)), r: 5.5, fill: '#fff', stroke: C.b, 'stroke-width': 2.4 }, S.s3v0);
    t2(S.s3v0, 392, 168, 'V₀ = {0, ±∞}（3 本）', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });

    S.s3v1 = el('g', {}, g3);
    el('polyline', { points: approxPts(V1, mx3, my3), fill: 'none', stroke: C.b, 'stroke-width': 3.2 }, S.s3v1);
    [-1.9, 0, 1.9].forEach(function (vk) {
      el('circle', { cx: mx3(vk), cy: my3(logLoss(vk)), r: 5, fill: '#fff', stroke: C.b, 'stroke-width': 2.2 }, S.s3v1);
    });
    t2(S.s3v1, 392, 168, 'V₁ = V₀ ∪ {±1.9}（5 本）', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });

    S.s3v2 = el('g', {}, g3);
    el('polyline', { points: approxPts(V2, mx3, my3), fill: 'none', stroke: C.b, 'stroke-width': 3.2 }, S.s3v2);
    [-3.55, -1.9, -0.89, 0, 0.89, 1.9, 3.55].forEach(function (vk) {
      el('circle', { cx: mx3(vk), cy: my3(logLoss(vk)), r: 4.6, fill: '#fff', stroke: C.b, 'stroke-width': 2 }, S.s3v2);
    });
    t2(S.s3v2, 392, 168, 'V₂ = V₁ ∪ {±0.89, ±3.55}（9 本）', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.b });

    // Right column
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 128, 'OLCT の 3 工夫', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    el('rect', { x: PX, y: 148, width: 272, height: 92, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, p3);
    t2(p3, PX + 14, 178, '1. 接線集合 V₀（3 本）', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    t2(p3, PX + 14, 206, '制約を抑えつつ大域最適化', '', { 'font-size': 14, fill: C.ink });
    t2(p3, PX + 14, 228, '（精度と速度の均衡）', '', { 'font-size': 14, fill: C.muted });

    t2(p3, PX, 276, '2. ℓ₁ 正則化（w = w⁺ − w⁻）', '', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    t2(p3, PX, 302, '   二次項・ℓ₀ 二値変数なしで', '', { 'font-size': 14.5, fill: C.muted });
    t2(p3, PX, 326, '   疎な斜め分岐を誘導', '', { 'font-size': 14.5, fill: C.muted });

    t2(p3, PX, 368, '3. 最下層の精密再学習', '', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    t2(p3, PX, 394, '   到達標本で厳密な ℓ₁ ロジス', '', { 'font-size': 14.5, fill: C.muted });
    t2(p3, PX, 418, '   ティック回帰を当て直す', '', { 'font-size': 14.5, fill: C.muted });
    t2(g3, 940, 518, '論文 Section 4（Sato ら 2016 の接点集合にもとづく計算図）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Real numerical results (Table 2 + Section 5.3) =====
    var g4 = S.g[3];
    t2(g4, 56, 70, '大規模 9 データ（LIBSVM・深さ 2）でのテスト均衡正解率（Table 2）', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });

    // Bar chart panel (left): 9 datasets, scale 40..100
    el('rect', { x: 56, y: 96, width: 570, height: 382, rx: 12, fill: '#FAFBFC', stroke: C.hair, 'stroke-width': 1.4 }, g4);
    var x0 = 186, cw = 376; // maps 40..100 -> 0..376
    function bx(val) { return x0 + ((val - 40) / 60) * cw; }

    [50, 70, 90].forEach(function (gv) {
      el('line', { x1: bx(gv), y1: 118, x2: bx(gv), y2: 438, stroke: gv === 50 ? '#CBD2DC' : '#E2E7EE', 'stroke-width': gv === 50 ? 1.5 : 1 }, g4);
      t2(g4, bx(gv), 460, gv + '%', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });

    // Legend top inside chart
    el('rect', { x: 186, y: 104, width: 14, height: 10, rx: 2, fill: C.b }, g4);
    t2(g4, 206, 114, 'OLCT-V₀', '', { 'font-size': 13.5, 'font-weight': 700, fill: C.b });
    el('rect', { x: 300, y: 104, width: 14, height: 10, rx: 2, fill: '#64748B' }, g4);
    t2(g4, 320, 114, 'MARGOT', '', { 'font-size': 13.5, 'font-weight': 650, fill: '#64748B' });
    el('rect', { x: 416, y: 104, width: 14, height: 10, rx: 2, fill: C.a }, g4);
    t2(g4, 436, 114, 'OCT-H', '', { 'font-size': 13.5, 'font-weight': 650, fill: C.a });

    var rows4 = [
      { name: 'a6a (11,220)', olct: 74.49, margot: 73.57, octh: 50.00 },
      { name: 'phishing (11,055)', olct: 94.44, margot: 93.93, octh: 50.00 },
      { name: 'w5a (9,888)', olct: 79.91, margot: 78.97, octh: 50.00 },
      { name: 'w4a (7,366)', olct: 83.02, margot: 86.62, octh: 50.00 },
      { name: 'a5a (6,414)', olct: 76.72, margot: 77.50, octh: 50.00 },
      { name: 'svmguide1 (3,089)', olct: 94.98, margot: 94.62, octh: 94.52 },
      { name: 'svmguide3 (1,243)', olct: 66.86, margot: 67.91, octh: 63.62 },
      { name: 'splice (1,000)', olct: 88.14, margot: 83.16, octh: 80.26 },
      { name: 'german (1,000)', olct: 69.76, margot: 69.76, octh: 65.60 }
    ];
    S.s4bars = rows4.map(function (r, idx) {
      var y = 132 + idx * 33;
      t2(g4, x0 - 10, y + 17, r.name, '', { 'font-size': 13.5, fill: C.ink, 'text-anchor': 'end' });
      var b1 = el('rect', { x: x0, y: y, width: 0, height: 8, rx: 2, fill: C.b }, g4);
      var b2 = el('rect', { x: x0, y: y + 9, width: 0, height: 7, rx: 2, fill: '#64748B' }, g4);
      var b3 = el('rect', { x: x0, y: y + 17, width: 0, height: 7, rx: 2, fill: C.a }, g4);
      var maxX = Math.max(bx(r.olct), bx(r.margot), bx(r.octh));
      var lbl = t2(g4, maxX + 7, y + 12, r.olct.toFixed(2), '', { 'font-size': 13, 'font-weight': 700, fill: C.b });
      return {
        b1: b1, b2: b2, b3: b3, lbl: lbl,
        w1: bx(r.olct) - x0, w2: bx(r.margot) - x0, w3: bx(r.octh) - x0
      };
    });

    // Right column summary
    var p4 = S.p4 = el('g', {}, g4);
    t2(p4, PX, 124, '実験結果の要点', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });

    el('rect', { x: PX, y: 144, width: 272, height: 92, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, p4);
    t2(p4, PX + 14, 174, 'UCI 50 例（深さ 2）', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 14, 200, '約 50% の例で最高 B_Acc', '', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    t2(p4, PX + 14, 224, 'MARGOT・SFS より疎な分岐', '', { 'font-size': 14, fill: C.muted });

    el('rect', { x: PX, y: 252, width: 272, height: 100, rx: 10, fill: '#FFF8F4', stroke: C.a, 'stroke-width': 1.6 }, p4);
    t2(p4, PX + 14, 282, '大規模 9 データ（3,600 秒）', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.a });
    t2(p4, PX + 14, 308, 'OCT-H：5 件で 50.00（自明）', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.a });
    t2(p4, PX + 14, 334, 'OLCT-V₀：6 件で最高（1 件同率）', '', { 'font-size': 14.5, fill: C.ink });

    t2(p4, PX, 388, '・深さ 3（UCI 5 データ）でも', '', { 'font-size': 14, fill: C.ink });
    t2(p4, PX, 412, '  3 件で最高 B_Acc（Table 3）', '', { 'font-size': 14, fill: C.ink });
    t2(p4, PX, 444, '・大規模例は全モデル最適性未証明', '', { 'font-size': 13.5, fill: C.muted });
    t2(g4, 940, 518, '出典：論文 Table 2・Table 3・Section 5.3', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: Summary + title card =====
    var g5 = S.g[4];
    t2(g5, 56, 108, 'ARXIV:2306.00857 · 2023', '', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'letter-spacing': '0.1em' });
    t2(g5, 56, 162, 'Loss-Optimal Classification Trees:', '', { 'font-size': 30, 'font-weight': 700, fill: C.ink });
    t2(g5, 56, 204, 'A Generalized Framework and the Logistic Case', '', { 'font-size': 28, 'font-weight': 700, fill: C.ink });
    t2(g5, 56, 250, 'Tommaso Aldinucci · Matteo Lapucci', '', { 'font-size': 17, 'font-weight': 600, fill: C.muted });
    t2(g5, 56, 280, 'University of Florence', '', { 'font-size': 15.5, fill: C.muted });

    el('line', { x1: 56, y1: 316, x2: 904, y2: 316, stroke: C.hair, 'stroke-width': 1.5 }, g5);

    var pts5 = [
      { x: 56, t: '損失最適分類木の一般化', d1: '損失 ξ と正則化 Ω の選択で', d2: 'OCT・MARGOT を統一的に表現' },
      { x: 356, t: 'ロジスティック損失 × ℓ₁ MILP', d1: '3 本の接線 V₀ と ℓ₁ 正則化で', d2: '疎で確率解釈できる斜め木を学習' },
      { x: 656, t: '精度・疎性・速度の均衡', d1: 'UCI 50 例の約 50% で最高精度', d2: '大規模 9 データでも非自明解' }
    ];
    pts5.forEach(function (pt) {
      el('rect', { x: pt.x, y: 344, width: 276, height: 108, rx: 10, fill: '#F8FAFF', stroke: C.b, 'stroke-width': 1.4 }, g5);
      t2(g5, pt.x + 16, 378, pt.t, '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
      t2(g5, pt.x + 16, 408, pt.d1, '', { 'font-size': 14, fill: C.ink });
      t2(g5, pt.x + 16, 432, pt.d2, '', { 'font-size': 14, fill: C.ink });
    });
    t2(g5, 56, 496, 'https://arxiv.org/abs/2306.00857   |   github.com/tom1092/Optimal-Logistic-Classification-Trees', '', { 'font-size': 14, fill: C.muted });

    return S;
  }

  function render(S, t) {
    for (var i = 0; i < 5; i++) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      var vis = (t >= a && t < b) || (i === 4 && t >= BOUNDS[4]);
      S.g[i].setAttribute('opacity', vis ? '1' : '0');
    }

    // Scene 1 (0..8)
    S.s1cards.forEach(function (c, idx) {
      c.setAttribute('opacity', idx === 0 ? '1' : seg(t, 0.3 + idx * 0.9, 1.1 + idx * 0.9));
    });
    S.p1.setAttribute('opacity', seg(t, 0.2, 1.4));

    // Scene 2 (8..16)
    S.s2eq.setAttribute('opacity', seg(t, 8.1, 8.9));
    S.s2rows.forEach(function (r, idx) {
      r.setAttribute('opacity', seg(t, 9.0 + idx * 0.8, 9.8 + idx * 0.8));
    });
    S.p2.setAttribute('opacity', seg(t, 9.2, 10.6));

    // Scene 3 (16..24): cycle V0 -> V1 -> V2
    var o0 = seg(t, 16.1, 16.8) * (1 - seg(t, 18.8, 19.3));
    var o1 = seg(t, 18.9, 19.5) * (1 - seg(t, 21.1, 21.6));
    var o2 = seg(t, 21.2, 21.8);
    S.s3v0.setAttribute('opacity', o0.toFixed(3));
    S.s3v1.setAttribute('opacity', o1.toFixed(3));
    S.s3v2.setAttribute('opacity', o2.toFixed(3));
    S.p3.setAttribute('opacity', seg(t, 16.2, 17.2));

    // Scene 4 (24..33)
    S.s4bars.forEach(function (b, idx) {
      var k = seg(t, 24.3 + idx * 0.32, 25.2 + idx * 0.32);
      b.b1.setAttribute('width', (b.w1 * k).toFixed(1));
      b.b2.setAttribute('width', (b.w2 * k).toFixed(1));
      b.b3.setAttribute('width', (b.w3 * k).toFixed(1));
      b.lbl.setAttribute('opacity', seg(t, 24.9 + idx * 0.32, 25.5 + idx * 0.32));
    });
    S.p4.setAttribute('opacity', seg(t, 26.8, 28.4));
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 31.0
  });
})();
