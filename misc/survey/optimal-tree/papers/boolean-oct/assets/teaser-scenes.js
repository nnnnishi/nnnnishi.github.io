// =====================================================================
// teaser-scenes.js — Jiancheng Tu, Wenqi Fan, Zhibin Wu,
// BooleanOCT: Optimal Classification Trees based on multivariate Boolean
// Rules (arXiv:2401.16133, 2024), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: Limitations of univariate trees & oblique hyperplanes vs RF.
// Scene 2: Example 1 (at least 2 of f1, f2, f3): CART depth 3 vs BooleanOCT depth 1.
// Scene 3: Unified MIP/MIQCP framework (multivariate Boolean split + 3 imbalanced metrics).
// Scene 4: Results (UCI small/medium accuracy vs CART/STreeD/RF + imbalanced BA & F1).
// Scene 5: Summary + title card.
// Colours: orange = univariate trees / CART / OCT / FlowOCT / STreeD / RF baselines;
//          blue   = proposed BooleanOCT & imbalanced extensions.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '<span class="A">単変量の最適分類木</span>はランダムフォレストに精度で及ばず、複雑な規則では木が深くなりやすい。', en: '' },
    { ja: '「3 特徴量のうち 2 つ以上が真」の規則は、CART だと<span class="A">深さ 3・5 分岐</span>だが、<span class="B">BooleanOCT なら深さ 1</span> で表せる。', en: '' },
    { ja: '各ノードで真の特徴量数をしきい値と比べる <span class="B">MIP</span> を組み、誤分類コスト・均衡正解率・F1 スコアへ拡張する。', en: '' },
    { ja: 'UCI の小・中規模データで<span class="B">ランダムフォレストを平均 +3.1pt・+1.5pt 上回り</span>、均衡正解率と F1 でも有意差を示した。', en: '' },
    { ja: '解釈しやすい多変量ブール規則と MIP を統合し、浅く高精度な最適分類木を学ぶ BooleanOCT を提案した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 665;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: Existing limitations =====
    var g1 = S.g[0];
    t2(g1, 56, 76, '既存の最適分類木に残る 3 つの制約', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.ink });

    var cards1 = [
      { y: 106, t: '1. 単変量分岐の木（CART・OCT・FlowOCT・STreeD）', d1: 'ランダムフォレストなどのブラックボックスより精度が低い', d2: '同じ部分木が重複して現れ、木が深くなり過学習しやすい' },
      { y: 224, t: '2. 超平面分岐の木（OCT-H など）', d1: '複数特徴量の線形結合で精度を高める', d2: '一方で単変量木より分岐規則の解釈性が下がる' },
      { y: 342, t: '3. 不均衡データ向けの指標と計算規模', d1: '多くの MIP 手法は通常の誤分類最小化に限られる', d2: '深さ D が増えると二値変数数が O(2ᴰ |I|) で急増する' }
    ];
    S.s1cards = cards1.map(function (c) {
      var cg = el('g', {}, g1);
      el('rect', { x: 56, y: c.y, width: 566, height: 100, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.7 }, cg);
      t2(cg, 78, c.y + 32, c.t, '', { 'font-size': 16, 'font-weight': 700, fill: C.a });
      t2(cg, 78, c.y + 60, c.d1, '', { 'font-size': 14.5, fill: C.ink });
      t2(cg, 78, c.y + 84, c.d2, '', { 'font-size': 14, fill: C.muted });
      return cg;
    });

    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 128, 'BooleanOCT の狙い', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p1, PX, 174, '・多変量ブール規則で', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 202, '  解釈性を保ちつつ', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 230, '  木を浅くする', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 274, '・MIP で木全体を', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 302, '  大域最適化する', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 346, '・不均衡指標も', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 374, '  同じ枠組みで扱う', '', { 'font-size': 15.5, fill: C.ink });
    t2(g1, 940, 518, '模式図（論文 1・2 節の問題設定）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: Example 1 (CART depth 3 vs BooleanOCT depth 1) =====
    var g2 = S.g[1];
    t2(g2, 56, 72, 'Example 1：f₁, f₂, f₃ のうち 2 つ以上が真ならクラス 1', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });

    // Left box: CART depth 3 (5 branch nodes, 4 features)
    S.s2cart = el('g', {}, g2);
    el('rect', { x: 56, y: 100, width: 320, height: 372, rx: 12, fill: '#FFF9F5', stroke: C.a, 'stroke-width': 1.7 }, S.s2cart);
    t2(S.s2cart, 76, 130, '単変量 CART（深さ 3・5 分岐）', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.a });
    // Edges for CART tree
    var cEdges = [
      [216, 180, 136, 236], [216, 180, 296, 236],
      [136, 266, 94, 326], [136, 266, 174, 326],
      [296, 266, 256, 326], [296, 266, 336, 326],
      [174, 356, 134, 410], [174, 356, 186, 410],
      [256, 356, 246, 410], [256, 356, 298, 410]
    ];
    cEdges.forEach(function (e) {
      el('line', { x1: e[0], y1: e[1], x2: e[2], y2: e[3], stroke: C.a, 'stroke-width': 1.6 }, S.s2cart);
    });
    function nodeBox(parent, cx, cy, w, txt, bg, col) {
      el('rect', { x: cx - w / 2, y: cy - 15, width: w, height: 30, rx: 6, fill: bg, stroke: col, 'stroke-width': 1.4 }, parent);
      t2(parent, cx, cy + 5, txt, '', { 'font-size': 14, 'font-weight': 650, fill: col, 'text-anchor': 'middle' });
    }
    nodeBox(S.s2cart, 216, 165, 76, 'f₁ = 0?', '#fff', C.a);
    nodeBox(S.s2cart, 136, 251, 72, 'f₂ = 0?', '#fff', C.a);
    nodeBox(S.s2cart, 296, 251, 72, 'f₂ = 0?', '#fff', C.a);
    nodeBox(S.s2cart, 94, 341, 46, 'C:0', '#FCEBDF', C.ink);
    nodeBox(S.s2cart, 174, 341, 70, 'f₃ = 0?', '#fff', C.a);
    nodeBox(S.s2cart, 256, 341, 70, 'f₄ = 0?', '#fff', C.a);
    nodeBox(S.s2cart, 336, 341, 46, 'C:1', '#FCEBDF', C.ink);
    nodeBox(S.s2cart, 134, 424, 44, 'C:0', '#FCEBDF', C.ink);
    nodeBox(S.s2cart, 186, 424, 44, 'C:1', '#FCEBDF', C.ink);
    nodeBox(S.s2cart, 246, 424, 44, 'C:0', '#FCEBDF', C.ink);
    nodeBox(S.s2cart, 298, 424, 44, 'C:1', '#FCEBDF', C.ink);
    t2(S.s2cart, 216, 462, '4 特徴量を使い f₂ が重複', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    // Right box: BooleanOCT depth 1
    S.s2bool = el('g', {}, g2);
    el('rect', { x: 396, y: 100, width: 236, height: 372, rx: 12, fill: '#F8FAFF', stroke: C.b, 'stroke-width': 2 }, S.s2bool);
    t2(S.s2bool, 414, 130, 'BooleanOCT（深さ 1）', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    el('line', { x1: 514, y1: 232, x2: 454, y2: 334, stroke: C.b, 'stroke-width': 2.2 }, S.s2bool);
    el('line', { x1: 514, y1: 232, x2: 574, y2: 334, stroke: C.b, 'stroke-width': 2.2 }, S.s2bool);
    nodeBox(S.s2bool, 514, 214, 174, 'f₁ + f₂ + f₃ ≤ 1 ?', '#fff', C.b);
    t2(S.s2bool, 466, 286, 'Yes', '', { 'font-size': 14, 'font-weight': 650, fill: C.b, 'text-anchor': 'end' });
    t2(S.s2bool, 562, 286, 'No', '', { 'font-size': 14, 'font-weight': 650, fill: C.b, 'text-anchor': 'start' });
    nodeBox(S.s2bool, 454, 350, 74, 'Class 0', '#E7EEFC', C.ink);
    nodeBox(S.s2bool, 574, 350, 74, 'Class 1', '#E7EEFC', C.ink);
    t2(S.s2bool, 514, 424, '分岐 1 個・10/10 正解', '', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(S.s2bool, 514, 452, '過学習と変数数を抑える', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 128, '浅い木になる効果', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p2, PX, 174, '単変量木では深さ 3〜4 が', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 202, '必要な規則を、深さ 1〜2 に', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 230, '圧縮できる。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 284, '中規模データでは', '', { 'font-size': 15, fill: C.muted });
    t2(p2, PX, 312, '深さ 2 で最高精度に達し、', '', { 'font-size': 15, fill: C.muted });
    t2(p2, PX, 340, '深さ 4 の OCT より', '', { 'font-size': 15, fill: C.muted });
    t2(p2, PX, 370, '二値変数が約 1/4 で済む。', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    t2(g2, 940, 518, '論文 Example 1（Table 2・Figure 2）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: Unified MIP & Imbalanced extensions =====
    var g3 = S.g[2];
    t2(g3, 56, 76, '多変量ブール規則の MIP 定式化と不均衡データへの拡張', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.ink });

    S.s3a = el('g', {}, g3);
    el('rect', { x: 56, y: 104, width: 566, height: 128, rx: 12, fill: '#F8FAFF', stroke: C.b, 'stroke-width': 1.8 }, S.s3a);
    t2(S.s3a, 78, 134, '1. 基本の BooleanOCT（OCT を多変量ブール規則へ拡張）', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(S.s3a, 78, 166, '・各ノード t で特徴量集合 a_tf ∈ {0,1}（最大 F_max 個）を選択', '', { 'font-size': 14.5, fill: C.ink });
    t2(S.s3a, 78, 192, '・整数しきい値 b_t ∈ {0,…,F_max−1} で Σ x_if a_tf ≤ b_t ? を判定', '', { 'font-size': 14.5, fill: C.ink });
    t2(S.s3a, 78, 218, '・目的：誤分類率 (1/n) Σ e_t ＋ 複雑度罰則 α Σ a_tf を最小化', '', { 'font-size': 14, fill: C.muted });

    S.s3b = el('g', {}, g3);
    el('rect', { x: 56, y: 250, width: 566, height: 104, rx: 12, fill: '#FFFFFF', stroke: C.b, 'stroke-width': 1.6 }, S.s3b);
    t2(S.s3b, 78, 280, '2. 線形な不均衡指標（葉の誤分類数 e_t0 = FN, e_t1 = FP）', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(S.s3b, 78, 310, '・コスト考慮（CSBooleanOCT）：C_FP·FP ＋ C_FN·FN を最小化', '', { 'font-size': 14.5, fill: C.ink });
    t2(S.s3b, 78, 338, '・均衡正解率：1 − (FN/n⁺ ＋ FP/n⁻)/2 を最大化（線形 MIP）', '', { 'font-size': 14.5, fill: C.ink });

    S.s3c = el('g', {}, g3);
    el('rect', { x: 56, y: 372, width: 566, height: 100, rx: 12, fill: '#FFFFFF', stroke: C.b, 'stroke-width': 1.6 }, S.s3c);
    t2(S.s3c, 78, 402, '3. 非線形指標：F1 スコア最大化（MIQCP）', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(S.s3c, 78, 432, '・二次制約 F₁(2n⁺ ＋ Σ e_t1 − Σ e_t0) ≤ 2(n⁺ − Σ e_t0) を導入', '', { 'font-size': 14.5, fill: C.ink });
    t2(S.s3c, 78, 458, '・木構造制約は共通のまま、Gurobi で F₁ − α Σ a_tf を最適化', '', { 'font-size': 14, fill: C.muted });

    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 128, '既存手法との包含関係', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 174, '・F_max = 1 に制限', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 200, '  → 単変量 OCT に一致', '', { 'font-size': 14.5, fill: C.muted });
    t2(p3, PX, 244, '・b_t = 1 に固定', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 270, '  → bsnsing の分岐規則', '', { 'font-size': 14.5, fill: C.muted });
    t2(p3, PX, 326, 'b_t を決定変数にした', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 354, '大域最適化で表現力と', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 382, '精度を両立する。', '', { 'font-size': 15, fill: C.ink });
    t2(g3, 940, 518, '模式図（論文 3・4 節、Remark 2）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Real Results =====
    var g4 = S.g[3];
    t2(g4, 56, 72, '実験結果：UCI 36 データの正解率と不均衡 9 データの指標比較', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });

    // Top chart: Small (20) & Medium (11) mean test accuracy (Tables 7 & 8)
    t2(g4, 56, 108, '小規模 20 データ平均テスト正解率（論文 Table 7）', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.muted });
    var accS = [
      { label: 'CART', val: 0.826, col: C.a, y: 122, note: '0.826' },
      { label: 'STreeD', val: 0.849, col: C.a, y: 152, note: '0.849' },
      { label: 'Random Forest', val: 0.871, col: C.a, y: 182, note: '0.871' },
      { label: 'BooleanOCT', val: 0.902, col: C.b, y: 212, note: '0.902（対 RF +3.1pt）' }
    ];
    S.s4top = accS.map(function (d) {
      var rg = el('g', {}, g4);
      t2(rg, 184, d.y + 16, d.label, '', { 'font-size': 14, 'font-weight': 600, fill: C.ink, 'text-anchor': 'end' });
      var w = ((d.val - 0.65) / 0.30) * 265;
      var rect = el('rect', { x: 198, y: d.y + 1, width: 0, height: 20, rx: 4, fill: d.col }, rg);
      var txt = t2(rg, 198 + w + 10, d.y + 16, d.note, '', { 'font-size': 14, 'font-weight': 700, fill: d.col });
      return { rect: rect, w: w, txt: txt };
    });

    el('line', { x1: 56, y1: 252, x2: 634, y2: 252, stroke: C.hair, 'stroke-width': 1.2 }, g4);

    // Bottom chart: Imbalanced 9-dataset averages (Tables 12 & 13)
    t2(g4, 56, 282, '不均衡 9 データ平均：均衡正解率・F1 スコア（論文 Table 12・13）', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.muted });
    var imb = [
      { label: '均衡正解率（FlowOCT）', val: 0.711, col: C.a, y: 300, note: '0.711' },
      { label: '均衡正解率（BooleanOCT）', val: 0.791, col: C.b, y: 332, note: '0.791（+8.0pt, p=0.012）' },
      { label: 'F1 スコア（STreeD）', val: 0.709, col: C.a, y: 380, note: '0.709' },
      { label: 'F1 スコア（BooleanOCT）', val: 0.732, col: C.b, y: 412, note: '0.732（+2.3pt, p=0.028）' }
    ];
    S.s4bot = imb.map(function (d) {
      var rg = el('g', {}, g4);
      t2(rg, 232, d.y + 16, d.label, '', { 'font-size': 14, 'font-weight': 600, fill: C.ink, 'text-anchor': 'end' });
      var w = ((d.val - 0.50) / 0.40) * 240;
      var rect = el('rect', { x: 246, y: d.y + 1, width: 0, height: 20, rx: 4, fill: d.col }, rg);
      var txt = t2(rg, 246 + w + 10, d.y + 16, d.note, '', { 'font-size': 14, 'font-weight': 700, fill: d.col });
      return { rect: rect, w: w, txt: txt };
    });

    var p4 = S.p4 = el('g', {}, g4);
    t2(p4, PX, 124, '主な数値', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p4, PX, 168, '・中規模 11 データ平均', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 196, '  0.823（RF 0.808）', '', { 'font-size': 16.5, 'font-weight': 700, fill: C.b });
    t2(p4, PX, 238, '・31 データ平均順位', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 266, '  1.452（単変量比 p=0.001）', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(p4, PX, 308, '・コスト考慮（9 件）', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 336, '  CSDT に 9/9 勝', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(p4, PX, 362, '  CSRF に 6/9 勝', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 408, '※大規模 5 件では STreeD と', '', { 'font-size': 14, fill: C.muted });
    t2(p4, PX, 432, '  精度拮抗（速度は STreeD 優位）', '', { 'font-size': 14, fill: C.muted });
    t2(g4, 940, 518, '論文 Table 7・8・10・11・12・13 の数値', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: Title card =====
    var g5 = S.g[4];
    S.s5card = el('g', {}, g5);
    el('rect', { x: 76, y: 112, width: 808, height: 316, rx: 18, fill: '#F8FAFF', stroke: C.b, 'stroke-width': 2 }, S.s5card);
    t2(S.s5card, 114, 162, 'ARXIV:2401.16133 · 2024', '', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'letter-spacing': '0.12em' });
    t2(S.s5card, 114, 214, 'BooleanOCT: Optimal Classification Trees', '', { 'font-size': 28, 'font-weight': 700, fill: C.ink });
    t2(S.s5card, 114, 254, 'based on multivariate Boolean Rules', '', { 'font-size': 28, 'font-weight': 700, fill: C.ink });
    t2(S.s5card, 114, 302, 'Jiancheng Tu, Wenqi Fan, Zhibin Wu', '', { 'font-size': 17, 'font-weight': 600, fill: C.muted });
    t2(S.s5card, 114, 344, '多変量ブール規則分岐  ·  MIP / MIQCP 定式化  ·  不均衡データ 3 指標対応', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    t2(S.s5card, 114, 388, 'https://arxiv.org/abs/2401.16133', '', { 'font-size': 15, fill: C.muted });

    return S;
  }

  function render(S, t) {
    var vis = [
      seg(t, 0, 0.35) * (1 - seg(t, 7.6, 8.0)),
      seg(t, 7.9, 8.35) * (1 - seg(t, 15.6, 16.0)),
      seg(t, 15.9, 16.35) * (1 - seg(t, 23.6, 24.0)),
      seg(t, 23.9, 24.35) * (1 - seg(t, 32.6, 33.0)),
      seg(t, 32.9, 33.4) * (1 - seg(t, 39.6, 40.0))
    ];
    S.g.forEach(function (g, i) {
      g.setAttribute('opacity', vis[i].toFixed(3));
      g.style.display = vis[i] > 0.005 ? '' : 'none';
    });

    // Scene 1
    S.s1cards.forEach(function (c, i) {
      c.setAttribute('opacity', seg(t, 0.3 + i * 0.9, 1.0 + i * 0.9).toFixed(3));
    });
    S.p1.setAttribute('opacity', seg(t, 3.2, 4.1).toFixed(3));

    // Scene 2
    S.s2cart.setAttribute('opacity', seg(t, 8.2, 9.1).toFixed(3));
    S.s2bool.setAttribute('opacity', seg(t, 9.6, 10.6).toFixed(3));
    S.p2.setAttribute('opacity', seg(t, 11.0, 12.0).toFixed(3));

    // Scene 3
    S.s3a.setAttribute('opacity', seg(t, 16.2, 17.1).toFixed(3));
    S.s3b.setAttribute('opacity', seg(t, 17.6, 18.6).toFixed(3));
    S.s3c.setAttribute('opacity', seg(t, 19.2, 20.2).toFixed(3));
    S.p3.setAttribute('opacity', seg(t, 20.4, 21.4).toFixed(3));

    // Scene 4
    S.s4top.forEach(function (b, i) {
      var k = seg(t, 24.3 + i * 0.5, 25.3 + i * 0.5);
      b.rect.setAttribute('width', (b.w * k).toFixed(1));
      b.txt.setAttribute('opacity', k.toFixed(3));
    });
    S.s4bot.forEach(function (b, i) {
      var k = seg(t, 26.8 + i * 0.5, 27.8 + i * 0.5);
      b.rect.setAttribute('width', (b.w * k).toFixed(1));
      b.txt.setAttribute('opacity', k.toFixed(3));
    });
    S.p4.setAttribute('opacity', seg(t, 29.0, 30.0).toFixed(3));

    // Scene 5
    S.s5card.setAttribute('opacity', seg(t, 33.2, 34.2).toFixed(3));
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
