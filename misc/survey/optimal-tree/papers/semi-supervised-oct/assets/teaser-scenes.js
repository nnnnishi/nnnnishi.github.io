// =====================================================================
// teaser-scenes.js — Jan Pablo Burgard, Maria Eduarda Pinheiro, Martin Schmidt,
// Mixed-Integer Linear Optimization for Semi-Supervised Optimal Classification Trees
// (arXiv:2401.09848, 2024 / v3 2026), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: Biased non-probability samples (10% labeled, 85% from class A) -> OCT-H over-predicts A.
// Scene 2: External aggregated class-size information λ (total unlabeled points in class A).
// Scene 3: S²OCT MILP formulation (leaf error LE + SOS1/McCormick + cardinality constraint + exact big-M).
// Scene 4: PMLB 97 datasets (485 biased instances): Table 3 & 4 accuracy/MCC gains & runtime trade-off.
// Scene 5: Summary + title card.
// Colours: orange = supervised-only OCT-H & biased sampling limitations;
//          blue   = proposed S²OCT & cardinality-constrained semi-supervised learning.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg, rng = H.rng;

  var CAPTIONS = [
    { ja: '非確率標本ではラベル付き標本に偏りが生じ、<span class="A">ラベル付きだけで学ぶ OCT-H</span> では精度が下がりやすい。', en: '' },
    { ja: '個別ラベルが不明でも、外部の集計情報から<span class="B">未ラベル標本中のクラス総数 λ</span> が分かることがある。', en: '' },
    { ja: '<span class="B">S²OCT</span> は葉誤差の線形化と未ラベル標本の基数制約を 1 つの MILP にまとめ、厳密な big-M を導く。', en: '' },
    { ja: 'PMLB 97 データの偏り標本 485 例のうち <span class="B">75% で正解率を上回り</span>、両手法の完了例では平均 AC 差 +0.097・MCC 差 +0.114 を示した。', en: '' },
    { ja: '外部のクラス総数情報を取り入れ、偏りのある半教師あり標本に対応する多変量最適分類木 S²OCT を提案した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 665;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: Biased sampling & OCT-H distortion =====
    var g1 = S.g[0];
    t2(g1, 56, 72, '非確率標本での偏り（実験設定：ラベル率 10%・クラス A 抽出確率 85%）', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });

    // Feature-space box (toy schematic)
    el('rect', { x: 56, y: 100, width: 566, height: 368, rx: 12, fill: '#FAFBFC', stroke: C.hair, 'stroke-width': 1.5 }, g1);
    t2(g1, 76, 128, '特徴空間（模式図）', '', { 'font-size': 14.5, 'font-weight': 600, fill: C.muted });

    // True boundary (dashed gray)
    el('line', { x1: 340, y1: 140, x2: 340, y2: 446, stroke: '#9AA3B0', 'stroke-width': 2, 'stroke-dasharray': '7 6' }, g1);
    t2(g1, 340, 134, '真の境界', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    // Unlabeled points (gray circles)
    var r1 = rng(2401);
    for (var i = 0; i < 42; i++) {
      var ux = 88 + r1() * 500;
      var uy = 158 + r1() * 270;
      el('circle', { cx: ux.toFixed(1), cy: uy.toFixed(1), r: 5.5, fill: '#D9DEE6', stroke: '#9AA3B0', 'stroke-width': 1 }, g1);
    }

    // Labeled points (biased: mostly class A on left, very few class B on right)
    var labA = [[120, 200], [156, 265], [190, 185], [225, 310], [260, 230], [295, 360], [148, 375], [240, 395], [305, 195]];
    var labB = [[505, 355], [545, 250]];
    S.s1lab = el('g', {}, g1);
    labA.forEach(function (pt) {
      el('circle', { cx: pt[0], cy: pt[1], r: 8, fill: C.a, stroke: '#fff', 'stroke-width': 1.8 }, S.s1lab);
      t2(S.s1lab, pt[0], pt[1] + 4.5, 'A', '', { 'font-size': 12, 'font-weight': 700, fill: '#fff', 'text-anchor': 'middle' });
    });
    labB.forEach(function (pt) {
      el('circle', { cx: pt[0], cy: pt[1], r: 8, fill: C.ink, stroke: '#fff', 'stroke-width': 1.8 }, S.s1lab);
      t2(S.s1lab, pt[0], pt[1] + 4.5, 'B', '', { 'font-size': 12, 'font-weight': 700, fill: '#fff', 'text-anchor': 'middle' });
    });

    // Distorted OCT-H boundary shifting right
    S.s1octh = el('g', {}, g1);
    el('rect', { x: 340, y: 146, width: 120, height: 300, fill: '#FCEBDF', opacity: 0.65 }, S.s1octh);
    el('line', { x1: 460, y1: 140, x2: 460, y2: 446, stroke: C.a, 'stroke-width': 3 }, S.s1octh);
    t2(S.s1octh, 460, 460, 'OCT-H の境界（クラス A 側へ偏る）', '', { 'font-size': 14, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });

    // Right explanation column
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 130, 'なぜ偏るのか', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 174, '・全標本の 90% は', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 200, '  ラベルなしデータ', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 242, '・非確率標本では', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 268, '  抽出確率が未知で', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 294, '  逆確率重み付け不可', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 336, '・ラベル付きのみの', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 362, '  OCT-H はクラス A を', '', { 'font-size': 15.5, fill: C.a, 'font-weight': 650 });
    t2(p1, PX, 388, '  過剰予測しやすい', '', { 'font-size': 15.5, fill: C.a, 'font-weight': 650 });
    t2(g1, 940, 518, '模式図（論文 1・4.1 節の問題設定）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: External aggregated class-size information λ =====
    var g2 = S.g[1];
    t2(g2, 56, 72, '外部の集計情報から分かる「クラス A の総数 λ」', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });

    // Three real-world examples from Section 1
    var ex2 = [
      { y: 108, t: '小売（スーパーマーケット）', d: '現金決済の総件数は分かるが、個別顧客との紐づけは不明' },
      { y: 202, t: '公的統計（人口・労働調査）', d: '統計機関が全体の就業者総数を公表している' },
      { y: 296, t: '銀行融資の審査', d: '融資承認・非承認の総件数は把握できる' }
    ];
    S.s2cards = ex2.map(function (c) {
      var cg = el('g', {}, g2);
      el('rect', { x: 56, y: c.y, width: 566, height: 78, rx: 12, fill: '#F8FAFF', stroke: C.b, 'stroke-width': 1.6 }, cg);
      t2(cg, 78, c.y + 30, c.t, '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
      t2(cg, 78, c.y + 58, c.d, '', { 'font-size': 14.5, fill: C.ink });
      return cg;
    });

    // Bottom formula box for cardinality constraint
    S.s2eq = el('g', {}, g2);
    el('rect', { x: 56, y: 394, width: 566, height: 84, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.s2eq);
    t2(S.s2eq, 339, 426, '未ラベル標本 m = N − n 件に対する基数制約', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(S.s2eq, 339, 458, 'λ − ξ  ≤  クラス A と予測する未ラベル件数  ≤  λ + ξ', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });

    // Right column
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 130, 'λ がもたらす効果', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p2, PX, 178, '・個別のラベル付与', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 204, '  （対面調査など）より', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 230, '  はるかに低コスト', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 274, '・クラス A への過剰な', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 300, '  割当てを制約で抑え、', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 326, '  標本偏りを補正する', '', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    t2(g2, 940, 518, '模式図（論文 1・2 節の動機と定式化）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: S²OCT MILP architecture =====
    var g3 = S.g[2];
    t2(g3, 56, 72, 'S²OCT の 3 つの構成要素（問題 P2：MILP 定式化）', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });

    var boxes3 = [
      { y: 108, tag: '1. ラベル付き標本の葉誤差（Lemma 1）', l1: '超平面 (ωᵇ)ᵀxⁱ − γ_b ≤ −1 / ≥ 1 の違反和 LE(xⁱ, t)', l2: 'SOS1 二値変数 α と McCormick 変数 β で min LE を線形化' },
      { y: 228, tag: '2. 未ラベル標本の経路と件数制約', l1: '二値変数 zᵢᵇ（分岐方向）と δᵢᵗ（葉への到達）を導入', l2: 'λ − ξ ≤ Σ δᵢᵗ ≤ λ + ξ でクラス A 予測件数を λ に近づける' },
      { y: 348, tag: '3. データ径 η からの厳密な上界（Prop. 1・2）', l1: '−s ≤ ωⱼᵇ ≤ s と η = max ‖xⁱ − xᵏ‖ から上界を陽に導出', l2: 'M = η s √p + 1、B(s) = D(η s √p + 1) で実行可能解を保持' }
    ];
    S.s3boxes = boxes3.map(function (b) {
      var bg = el('g', {}, g3);
      el('rect', { x: 56, y: b.y, width: 566, height: 102, rx: 12, fill: '#F8FAFF', stroke: C.b, 'stroke-width': 1.7 }, bg);
      t2(bg, 78, b.y + 31, b.tag, '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
      t2(bg, 78, b.y + 60, b.l1, '', { 'font-size': 14.5, fill: C.ink });
      t2(bg, 78, b.y + 85, b.l2, '', { 'font-size': 14, fill: C.muted });
      return bg;
    });

    // Right column: objective & trade-off
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 128, '目的関数', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    el('rect', { x: PX, y: 146, width: 274, height: 66, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, p3);
    t2(p3, PX + 137, 186, 'min  Σ βᵢᵗ  +  C ξ', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    t2(p3, PX, 248, '・深さ D 固定の多変量木', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 278, '・偶数葉 → クラス A', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 304, '  奇数葉 → クラス B', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 344, '・単一の MILP として', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 370, '  Gurobi で大域最適化', '', { 'font-size': 15, fill: C.b, 'font-weight': 650 });
    t2(g3, 940, 518, '論文 2・3 節の定式化と命題 1・2', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Real numerical results (Table 3, Table 4, Section 4.4.1) =====
    var g4 = S.g[3];
    t2(g4, 56, 70, '偏り標本 485 例での性能差（S²OCT − OCT-H、論文 Table 3・4）', '', { 'font-size': 17.5, 'font-weight': 700, fill: C.ink });

    // Bar chart panel (left)
    el('rect', { x: 56, y: 98, width: 566, height: 378, rx: 12, fill: '#FAFBFC', stroke: C.hair, 'stroke-width': 1.4 }, g4);
    var chartX0 = 230, chartW = 340; // maps 0..0.13 -> 0..340
    var maxVal = 0.13;
    // Grid lines
    [0, 0.04, 0.08, 0.12].forEach(function (v) {
      var gx = chartX0 + (v / maxVal) * chartW;
      el('line', { x1: gx, y1: 124, x2: gx, y2: 432, stroke: v === 0 ? C.ink : '#E2E7EE', 'stroke-width': v === 0 ? 1.6 : 1 }, g4);
      t2(g4, gx, 454, (v === 0 ? '0' : '+' + v.toFixed(2)), '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });

    var barsData = [
      { y: 142, label: 'AC 差（全標本・全例）', val: 0.041, col: '#60A5FA' },
      { y: 184, label: 'AC 差（全標本・完了例）', val: 0.097, col: C.b },
      { y: 226, label: 'AC 差（未ラベル・全例）', val: 0.056, col: '#60A5FA' },
      { y: 268, label: 'AC 差（未ラベル・完了例）', val: 0.108, col: C.b },
      { y: 318, label: 'MCC 差（全標本・全例）', val: 0.011, col: '#60A5FA' },
      { y: 356, label: 'MCC 差（全標本・完了例）', val: 0.114, col: C.b },
      { y: 394, label: 'MCC 差（未ラベル・完了例）', val: 0.106, col: C.b }
    ];
    S.s4bars = barsData.map(function (b) {
      t2(g4, chartX0 - 12, b.y + 18, b.label, '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'end' });
      var w = (b.val / maxVal) * chartW;
      var rect = el('rect', { x: chartX0, y: b.y, width: 0, height: 24, rx: 4, fill: b.col }, g4);
      var lbl = t2(g4, chartX0 + w + 8, b.y + 18, '+' + b.val.toFixed(3), '', { 'font-size': 14, 'font-weight': 700, fill: b.col });
      return { rect: rect, lbl: lbl, targetW: w };
    });

    // Right column: completion rate trade-off & key takeaways
    var p4 = S.p4 = el('g', {}, g4);
    t2(p4, PX, 126, '精度と計算時間の対比', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });

    // 75% highlight card
    el('rect', { x: PX, y: 146, width: 274, height: 84, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, p4);
    t2(p4, PX + 16, 178, '75% の例で AC > 0', '', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 208, '適合率も 75% 超で改善', '', { 'font-size': 14.5, fill: C.ink });

    // Completion rate card
    el('rect', { x: PX, y: 248, width: 274, height: 112, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6 }, p4);
    t2(p4, PX + 16, 278, '7,200 秒以内の完了率', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.a });
    t2(p4, PX + 16, 310, 'OCT-H : 86%', '', { 'font-size': 16.5, 'font-weight': 700, fill: C.a });
    t2(p4, PX + 16, 340, 'S²OCT : 58%（変数増が課題）', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });

    t2(p4, PX, 398, '・未ラベル・全例の MCC 差は', '', { 'font-size': 14, fill: C.muted });
    t2(p4, PX, 420, '  +0.005（Table 4）', '', { 'font-size': 14, fill: C.muted });
    t2(p4, PX, 450, '・単純無作為抽出では同等以上', '', { 'font-size': 14, fill: C.ink });
    t2(g4, 940, 518, '出典：論文 Table 3・4・4.4 節・付録 A・B', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: Summary + title card =====
    var g5 = S.g[4];
    t2(g5, 56, 108, 'ARXIV:2401.09848 · 2024', '', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'letter-spacing': '0.1em' });
    t2(g5, 56, 162, 'Mixed-Integer Linear Optimization for', '', { 'font-size': 30, 'font-weight': 700, fill: C.ink });
    t2(g5, 56, 204, 'Semi-Supervised Optimal Classification Trees', '', { 'font-size': 30, 'font-weight': 700, fill: C.ink });
    t2(g5, 56, 250, 'Jan Pablo Burgard · Maria Eduarda Pinheiro · Martin Schmidt', '', { 'font-size': 17, 'font-weight': 600, fill: C.muted });
    t2(g5, 56, 280, 'Trier University', '', { 'font-size': 15.5, fill: C.muted });

    el('line', { x1: 56, y1: 316, x2: 904, y2: 316, stroke: C.hair, 'stroke-width': 1.5 }, g5);

    var pts5 = [
      { x: 56, t: '外部集計情報（λ）を統合', d1: '未ラベル標本とクラス総数制約を', d2: '単一の MILP で解く' },
      { x: 356, t: '厳密な上界 B(s) と big-M', d1: 'データ径 η と重み制限 s から', d2: '実行可能解を保つ値を導出' },
      { x: 656, t: '偏り標本で高精度', d1: 'PMLB 485 例の 75% で', d2: 'OCT-H の正解率を上回る' }
    ];
    pts5.forEach(function (pt) {
      el('rect', { x: pt.x, y: 344, width: 276, height: 108, rx: 10, fill: '#F8FAFF', stroke: C.b, 'stroke-width': 1.4 }, g5);
      t2(g5, pt.x + 16, 378, pt.t, '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
      t2(g5, pt.x + 16, 408, pt.d1, '', { 'font-size': 14, fill: C.ink });
      t2(g5, pt.x + 16, 432, pt.d2, '', { 'font-size': 14, fill: C.ink });
    });
    t2(g5, 56, 496, 'https://arxiv.org/abs/2401.09848   |   https://github.com/mariaepinheiro/S2OCT', '', { 'font-size': 14, fill: C.muted });

    return S;
  }

  function render(S, t) {
    // Active scene visibility
    for (var i = 0; i < 5; i++) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      var vis = (t >= a && t < b) || (i === 4 && t >= BOUNDS[4]);
      S.g[i].setAttribute('opacity', vis ? '1' : '0');
    }

    // Scene 1 animations (0..8)
    S.s1lab.setAttribute('opacity', seg(t, 0.4, 1.8));
    S.s1octh.setAttribute('opacity', seg(t, 2.2, 4.0));
    S.p1.setAttribute('opacity', seg(t, 1.0, 2.6));

    // Scene 2 animations (8..16)
    S.s2cards.forEach(function (c, idx) {
      c.setAttribute('opacity', seg(t, 8.3 + idx * 0.9, 9.2 + idx * 0.9));
    });
    S.s2eq.setAttribute('opacity', seg(t, 11.4, 12.8));
    S.p2.setAttribute('opacity', seg(t, 10.2, 11.8));

    // Scene 3 animations (16..24)
    S.s3boxes.forEach(function (b, idx) {
      b.setAttribute('opacity', seg(t, 16.3 + idx * 1.1, 17.4 + idx * 1.1));
    });
    S.p3.setAttribute('opacity', seg(t, 18.2, 19.8));

    // Scene 4 animations (24..33)
    S.s4bars.forEach(function (b, idx) {
      var k = seg(t, 24.4 + idx * 0.45, 25.4 + idx * 0.45);
      b.rect.setAttribute('width', (b.targetW * k).toFixed(1));
      b.lbl.setAttribute('opacity', seg(t, 25.0 + idx * 0.45, 25.7 + idx * 0.45));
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
