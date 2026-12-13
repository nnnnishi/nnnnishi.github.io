// =====================================================================
// teaser-scenes.js — J. Tu & W. Fan,
// Scaling Optimal Classification Trees via Adaptive Feature and Sample Reduction
// (arXiv:2609.05826, 2026), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: Standard DP (STreeD) scans n records across p binary features (模式図).
// Scene 2: Full-feature STreeD hits 607.11s at depth 4 and returns no feasible tree at depths 5-7 (Sec 5.2).
// Scene 3: Adaptive STreeD restricts features (p -> q <= K) & Weighted STreeD merges duplicate records (n -> u_t) (模式図).
// Scene 4: Measured runtime across depths 2-7 (Sec 5.2) & Weighted STreeD speedups across 5 datasets (Table 2).
// Scene 5: Takeaway badges + title card.
// Colours: orange = full-feature unaggregated DP / bottlenecks;
//          blue   = Weighted STreeD + Adaptive STreeD joint reduction / speedups.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '動的計画法の最適分類木（STreeD）は<span class="A">全特徴量と全標本を各状態で走査する</span>ため大規模データで重い。', en: '' },
    { ja: '深さ 4 で全特徴量 STreeD の実行時間中央値は <span class="A">607.11 秒に達し深さ 5 以上では解を返せない</span>。', en: '' },
    { ja: '候補特徴量を上限 K 個に絞って射影し、<span class="B">重複標本を重み付き代表点へ無損失集約しながら反復更新する</span>。', en: '' },
    { ja: 'Weighted STreeD は<span class="B">最大 121.41 倍速く</span>、Adaptive STreeD は深さ 4 で 34.02 倍短縮し深さ 5〜7 でも全試行で解を返す。', en: '' },
    { ja: '特徴量削減と無損失な標本集約の連携により動的計画法の最適分類木を大規模・深い木へ広げられる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 655;
  function sub(s) { return '<tspan baseline-shift="sub" font-size="11">' + s + '</tspan>'; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: Standard DP bottleneck (schematic) =====
    var g1 = S.g[0];
    t2(g1, 60, 82, '二値化後の大規模データに対する標準 STreeD の探索', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });

    // Feature-sample matrix
    el('rect', { x: 60, y: 108, width: 258, height: 224, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, g1);
    t2(g1, 189, 136, '二値化後の訓練データ', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    t2(g1, 189, 160, '最大 786,363 標本 × 最大 758 特徴量', '', { 'font-size': 13.5, fill: C.ink, 'text-anchor': 'middle' });
    S.s1rows = [];
    for (var r = 0; r < 5; r++) {
      var rg = el('g', {}, g1);
      el('rect', { x: 80, y: 176 + r * 28, width: 218, height: 20, rx: 4, fill: '#FFFFFF', stroke: '#E8B89A', 'stroke-width': 1 }, rg);
      t2(rg, 189, 190 + r * 28, 'xᵢ ∈ {0,1}ᵖ  (i = ' + (r + 1) + ' ... n)', '', { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'middle' });
      S.s1rows.push(rg);
    }

    // Arrow to DP states
    el('line', { x1: 318, y1: 220, x2: 364, y2: 220, stroke: C.a, 'stroke-width': 2.2 }, g1);
    el('polygon', { points: '358,213 370,220 358,227', fill: C.a }, g1);

    // DP states box
    S.s1dp = el('g', {}, g1);
    el('rect', { x: 374, y: 108, width: 234, height: 224, rx: 12, fill: '#FFFFFF', stroke: C.a, 'stroke-width': 1.8 }, S.s1dp);
    t2(S.s1dp, 491, 136, '動的計画法の状態 (A, d, m)', '', { 'font-size': 15, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    el('rect', { x: 392, y: 156, width: 198, height: 64, rx: 8, fill: '#FCEBDF' }, S.s1dp);
    t2(S.s1dp, 491, 182, '特徴量側の負荷', '', { 'font-size': 14, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    t2(S.s1dp, 491, 206, 'H_D(p) = O((2p)^D)', '', { 'font-size': 14, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    el('rect', { x: 392, y: 236, width: 198, height: 74, rx: 8, fill: '#FCEBDF' }, S.s1dp);
    t2(S.s1dp, 491, 262, '標本側の負荷', '', { 'font-size': 14, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    t2(S.s1dp, 491, 286, '毎状態で n_A 件を走査', '', { 'font-size': 13.5, fill: C.ink, 'text-anchor': 'middle' });
    t2(S.s1dp, 491, 304, 'ビットセット長 n / b', '', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });

    // Bottom dark formula banner
    S.s1eq = el('g', {}, g1);
    el('rect', { x: 60, y: 356, width: 548, height: 96, rx: 12, fill: '#16202E' }, S.s1eq);
    t2(S.s1eq, 334, 392, 'T_STreeD = O( Σ [(|K| + p) n_A + p m] )', '', { 'font-size': 16.5, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });
    t2(S.s1eq, 334, 424, '二値化で p が数百次元になると状態数と標本処理が掛け算で増大する', '', { 'font-size': 14, fill: '#CBD5E1', 'text-anchor': 'middle' });

    // Right column
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 140, '二重のボトルネック', '', { 'font-size': 19, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 182, '連続特徴量を分位点で', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 210, '二値化すると特徴量数 p は', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 238, '230〜758 次元に膨らむ。', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 286, '多くの状態で訓練標本を', '', { 'font-size': 15.5, fill: C.muted });
    t2(p1, PX, 314, '繰り返し走査するため、', '', { 'font-size': 15.5, fill: C.muted });
    t2(p1, PX, 342, '深い木ほど負荷が急増する。', '', { 'font-size': 15.5, fill: C.muted });
    t2(g1, 940, 518, '模式図（論文 1・3.2 節の計算量モデル）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: Why it fails (Sec 5.2 measured medians) =====
    var g2 = S.g[1];
    t2(g2, 60, 82, '全特徴量 STreeD の実行時間中央値（5 データ × 5 分割、600 秒制限）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });

    var s2Data = [
      { label: '深さ 2', val: '7.19 秒',   w: 44,  fail: false },
      { label: '深さ 3', val: '98.48 秒',  w: 162, fail: false },
      { label: '深さ 4', val: '607.11 秒', w: 430, fail: false },
      { label: '深さ 5〜7', val: '全 75 試行で実行可能解なし', w: 430, fail: true }
    ];
    S.s2bars = [];
    s2Data.forEach(function (d, idx) {
      var y = 122 + idx * 62;
      t2(g2, 138, y + 26, d.label, '', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink, 'text-anchor': 'end' });
      el('rect', { x: 152, y: y + 4, width: 450, height: 34, rx: 6, fill: '#F2F4F7' }, g2);
      var bar = el('rect', { x: 152, y: y + 4, width: 0, height: 34, rx: 6, fill: d.fail ? '#FCEBDF' : C.a, stroke: d.fail ? C.a : 'none', 'stroke-width': d.fail ? 2 : 0, 'stroke-dasharray': d.fail ? '6 4' : 'none' }, g2);
      var lbl = t2(g2, d.fail ? 377 : (164 + d.w), y + 26, d.val, '', { 'font-size': d.fail ? 15 : 16, 'font-weight': 700, fill: d.fail ? C.a : (d.w > 350 ? '#FFFFFF' : C.a), 'text-anchor': d.fail ? 'middle' : (d.w > 350 ? 'end' : 'start') });
      if (!d.fail && d.w > 350) lbl.querySelector('text').setAttribute('x', 152 + d.w - 12);
      S.s2bars.push({ bar: bar, lbl: lbl, w: d.w });
    });

    S.s2box = el('g', {}, g2);
    el('rect', { x: 60, y: 382, width: 542, height: 100, rx: 14, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, S.s2box);
    t2(S.s2box, 331, 424, '607.11 秒（深さ 4） ／ 解なし（深さ 5〜7）', '', { 'font-size': 22, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    t2(S.s2box, 331, 460, 'DL8.5 も深さ 4 で 23/25、深さ 5〜7 で全 75/75 試行が時間上限に到達', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });

    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 144, '全特徴量探索の限界', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.a });
    t2(p2, PX, 186, '深さ 4 で全特徴量 STreeD の', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 214, '最適性の証明率が急落し、', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 242, '中央値が制限時間に達する。', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 290, '深さ 5 以上では時間または', '', { 'font-size': 16, fill: C.a });
    t2(p2, PX, 318, 'メモリ上限により実行可能な', '', { 'font-size': 16, fill: C.a });
    t2(p2, PX, 346, '木を 1 本も返せなくなる。', '', { 'font-size': 16, fill: C.a });
    t2(g2, 940, 518, '論文 5.2 節の測定値から作図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: Proposed joint reduction (schematic) =====
    var g3 = S.g[2];
    t2(g3, 60, 80, '候補制限と射影後の重み付き集約を連携させる 2 段階フレームワーク', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });

    // Step 1 box
    S.s3b1 = el('g', {}, g3);
    el('rect', { x: 60, y: 106, width: 548, height: 108, rx: 12, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 1.8 }, S.s3b1);
    t2(S.s3b1, 82, 136, '1. 特徴量空間の制限（Adaptive STreeD：p → q_t ≤ K）', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(S.s3b1, 82, 166, '初回は RF 上位 K 個、2 回目以降は支持 C を残し CART で新規候補を補充', '', { 'font-size': 13.5, fill: C.ink });
    t2(S.s3b1, 82, 194, '深さ D の木は最大 2^D − 1 個の特徴量しか使わない疎性を活用', '', { 'font-size': 14, fill: C.muted });

    // Step 2 box
    S.s3b2 = el('g', {}, g3);
    el('rect', { x: 60, y: 232, width: 548, height: 124, rx: 12, fill: '#FFFFFF', stroke: C.b, 'stroke-width': 2 }, S.s3b2);
    t2(S.s3b2, 82, 262, '2. 射影後の無損失な標本集約（Weighted STreeD：n → u_t）', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    // Toy merge visual
    el('rect', { x: 82, y: 280, width: 204, height: 56, rx: 8, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.3 }, S.s3b2);
    t2(S.s3b2, 184, 303, '射影後に同一となる標本', '', { 'font-size': 13.5, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    t2(S.s3b2, 184, 324, '(x_S, y) が一致する w_u 件', '', { 'font-size': 13, fill: C.ink, 'text-anchor': 'middle' });
    t2(S.s3b2, 314, 314, '⇒', '', { 'font-size': 22, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    el('rect', { x: 340, y: 280, width: 246, height: 56, rx: 8, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 1.5 }, S.s3b2);
    t2(S.s3b2, 463, 303, '重み付き代表点 1 件に統合', '', { 'font-size': 13.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(S.s3b2, 463, 324, 'u_t ≤ min{n, |K| 2^{q_t}}（無損失）', '', { 'font-size': 13, fill: C.ink, 'text-anchor': 'middle' });

    // Step 3 box
    S.s3b3 = el('g', {}, g3);
    el('rect', { x: 60, y: 374, width: 548, height: 92, rx: 12, fill: C.b }, S.s3b3);
    t2(S.s3b3, 334, 408, '3. 縮小問題（u_t × q_t）を Weighted STreeD で厳密求解し反復更新', '', { 'font-size': 15.5, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });
    t2(S.s3b3, 334, 440, '固定候補では最適解が不変 ／ 暫定木スコアは単調非減少', '', { 'font-size': 14.5, fill: '#DBEAFE', 'text-anchor': 'middle' });

    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 144, '連携が効く理由', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 186, '特徴量を K 個に絞るほど', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX, 214, '射影後に同じ二値パターンを', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX, 242, '持つ標本が増え、圧縮率', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX, 270, 'n / u_t が大きく高まる。', '', { 'font-size': 16, fill: C.b, 'font-weight': 650 });
    t2(p3, PX, 318, '内側の厳密最適性を保ちつつ', '', { 'font-size': 15.5, fill: C.muted });
    t2(p3, PX, 346, '外側探索で有望な特徴量を', '', { 'font-size': 15.5, fill: C.muted });
    t2(p3, PX, 374, '入れ替えて木を改善する。', '', { 'font-size': 15.5, fill: C.muted });
    t2(g3, 940, 518, '模式図（論文 3・4 節）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Measured results (Sec 5.2 & Table 2) =====
    var g4 = S.g[3];
    t2(g4, 60, 74, '5 つの公開データでの計算時間短縮と重み付き集約の高速化', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });

    // Sub-chart A: Adaptive vs Full STreeD median runtime (D=2,3,4)
    t2(g4, 60, 108, '全体比較：実行時間中央値（論文 5.2 節・対数幅）', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });
    var cmpRows = [
      { d: '深さ 2', f: 7.19,   a: 5.38,  sp: '1.34×' },
      { d: '深さ 3', f: 98.48,  a: 12.70, sp: '7.75×' },
      { d: '深さ 4', f: 607.11, a: 17.84, sp: '34.02×' }
    ];
    S.s4cmp = [];
    cmpRows.forEach(function (r, idx) {
      var y = 122 + idx * 46;
      t2(g4, 114, y + 22, r.d, '', { 'font-size': 14, 'font-weight': 650, fill: C.ink, 'text-anchor': 'end' });
      var wF = Math.round((Math.log10(r.f) / 3) * 340);
      var wA = Math.round((Math.log10(r.a) / 3) * 340);
      var bF = el('rect', { x: 126, y: y + 2, width: 0, height: 15, rx: 3, fill: C.a }, g4);
      var tF = t2(g4, 134 + wF, y + 14, '全特徴量 ' + r.f.toFixed(2) + 's', '', { 'font-size': 12.5, fill: C.a, 'font-weight': 600 });
      var bA = el('rect', { x: 126, y: y + 20, width: 0, height: 15, rx: 3, fill: C.b }, g4);
      var tA = t2(g4, 134 + wA, y + 32, 'Adaptive ' + r.a.toFixed(2) + 's（' + r.sp + '）', '', { 'font-size': 13, fill: C.b, 'font-weight': 700 });
      S.s4cmp.push({ bF: bF, tF: tF, wF: wF, bA: bA, tA: tA, wA: wA });
    });

    // Divider
    el('line', { x1: 60, y1: 274, x2: 610, y2: 274, stroke: '#D9DEE6', 'stroke-width': 1.2 }, g4);

    // Sub-chart B: Weighted STreeD mean speedup by dataset (Table 2)
    t2(g4, 60, 300, '固定候補アブレーション：Weighted STreeD の平均高速化倍率（論文 Table 2）', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });
    var spRows = [
      { ds: 'Transactions', mean: 23.05, max: '最大 121.41×' },
      { ds: 'Give Me Some Credit', mean: 9.53, max: '最大 40.02×' },
      { ds: 'Diabetic', mean: 3.83, max: '最大 36.68×' },
      { ds: 'COMPAS', mean: 2.44, max: '最大 7.48×' },
      { ds: 'FICO', mean: 2.14, max: '最大 7.96×' }
    ];
    S.s4sp = [];
    spRows.forEach(function (r, idx) {
      var y = 316 + idx * 34;
      t2(g4, 212, y + 18, r.ds, '', { 'font-size': 13.5, 'font-weight': 600, fill: C.ink, 'text-anchor': 'end' });
      var w = Math.max(18, Math.round((r.mean / 25) * 220));
      var b = el('rect', { x: 224, y: y + 4, width: 0, height: 18, rx: 4, fill: C.b }, g4);
      var lbl = t2(g4, 232 + w, y + 18, r.mean.toFixed(2) + '×（' + r.max + '）', '', { 'font-size': 13, 'font-weight': 650, fill: C.b });
      S.s4sp.push({ b: b, lbl: lbl, w: w });
    });

    // Right panel highlights
    var p4 = S.p4 = el('g', {}, g4);
    el('rect', { x: PX, y: 106, width: 274, height: 112, rx: 12, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 1.6 }, p4);
    t2(p4, PX + 16, 134, 'Weighted STreeD（150 設定）', '', { 'font-size': 14, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 168, '平均 8.20× ／ 最大 121.41×', '', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 198, '深さ 4 以上は全設定で高速化', '', { 'font-size': 14, fill: C.ink });

    el('rect', { x: PX, y: 236, width: 274, height: 124, rx: 12, fill: '#F2F4F7', stroke: '#CBD2DC', 'stroke-width': 1.4 }, p4);
    t2(p4, PX + 16, 264, '深さ 2〜4 の精度比較（75 設定）', '', { 'font-size': 14, 'font-weight': 700, fill: C.ink });
    t2(p4, PX + 16, 294, '訓練精度差：−0.0553 pp', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.ink });
    t2(p4, PX + 16, 322, 'テスト精度差：＋0.08 pp', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    t2(p4, PX + 16, 348, '系統的な予測性能の低下なし', '', { 'font-size': 13.5, fill: C.muted });

    el('rect', { x: PX, y: 378, width: 274, height: 100, rx: 12, fill: '#FFFFFF', stroke: C.b, 'stroke-width': 1.4 }, p4);
    t2(p4, PX + 16, 406, '深さ 5〜7（各 25 試行）', '', { 'font-size': 14, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 434, '全試行で実行可能木を返却', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink });
    t2(p4, PX + 16, 460, '中央値 42.1s / 94.9s / 223.9s', '', { 'font-size': 14, fill: C.muted });

    t2(g4, 940, 518, '論文 5.2 節・Table 2 の数値から作図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: Takeaway + title card =====
    var g5 = S.g[4];
    var badges = [
      { y: 74,  title: 'Weighted STreeD：固定候補で無損失集約', desc: '射影後の重複標本を重み付き統合。150 設定で平均 8.20 倍・最大 121.41 倍高速化。' },
      { y: 158, title: 'Adaptive STreeD：反復候補更新で深い木へ拡張', desc: '深さ 4 で中央値 34.02 倍短縮、深さ 5〜7 でも全試行で実行可能木を返却。' },
      { y: 242, title: '厳密性とヒューリスティックの明確な分離', desc: '各反復の内側解は候補集合上で最適、外側探索には条件付き期待近似比の下界を導出。' }
    ];
    S.s5b = badges.map(function (b) {
      var bg = el('g', {}, g5);
      el('rect', { x: 60, y: b.y, width: 840, height: 68, rx: 12, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 1.5 }, bg);
      t2(bg, 82, b.y + 28, b.title, '', { 'font-size': 16.5, 'font-weight': 700, fill: C.b });
      t2(bg, 82, b.y + 52, b.desc, '', { 'font-size': 14.5, fill: C.ink });
      return bg;
    });

    S.s5card = el('g', {}, g5);
    el('rect', { x: 60, y: 334, width: 840, height: 158, rx: 14, fill: '#16202E' }, S.s5card);
    t2(S.s5card, 88, 368, 'arXiv:2609.05826 · 2026', '', { 'font-size': 14, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 404, 'Scaling Optimal Classification Trees via Adaptive Feature and Sample Reduction', '', { 'font-size': 19.5, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 438, 'Jiancheng Tu, Wenqi Fan（The Hong Kong Polytechnic University）', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 468, 'https://arxiv.org/abs/2609.05826  ·  github.com/Tommytutu/AdaptiveSTreeD', '', { 'font-size': 14, fill: '#94A3B8' });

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
      S.s1rows.forEach(function (rg, i) { rg.setAttribute('opacity', seg(t, 0.4 + i * 0.25, 0.9 + i * 0.25).toFixed(3)); });
      S.s1dp.setAttribute('opacity', seg(t, 1.8, 2.6).toFixed(3));
      S.s1eq.setAttribute('opacity', seg(t, 3.2, 4.0).toFixed(3));
      S.p1.setAttribute('opacity', seg(t, 2.2, 3.0).toFixed(3));
    }

    // Scene 2
    if (a2 > 0.002) {
      S.s2bars.forEach(function (it, i) {
        var k = seg(t, 8.5 + i * 0.9, 9.4 + i * 0.9);
        it.bar.setAttribute('width', (it.w * k).toFixed(1));
        it.lbl.setAttribute('opacity', seg(t, 9.0 + i * 0.9, 9.6 + i * 0.9).toFixed(3));
      });
      S.s2box.setAttribute('opacity', seg(t, 12.2, 13.0).toFixed(3));
      S.p2.setAttribute('opacity', seg(t, 10.5, 11.4).toFixed(3));
    }

    // Scene 3
    if (a3 > 0.002) {
      S.s3b1.setAttribute('opacity', seg(t, 16.4, 17.2).toFixed(3));
      S.s3b2.setAttribute('opacity', seg(t, 18.0, 19.0).toFixed(3));
      S.s3b3.setAttribute('opacity', seg(t, 19.8, 20.8).toFixed(3));
      S.p3.setAttribute('opacity', seg(t, 18.6, 19.6).toFixed(3));
    }

    // Scene 4
    if (a4 > 0.002) {
      S.s4cmp.forEach(function (it, i) {
        var k = seg(t, 24.4 + i * 0.65, 25.2 + i * 0.65);
        it.bF.setAttribute('width', (it.wF * k).toFixed(1));
        it.bA.setAttribute('width', (it.wA * k).toFixed(1));
        it.tF.setAttribute('opacity', seg(t, 24.9 + i * 0.65, 25.4 + i * 0.65).toFixed(3));
        it.tA.setAttribute('opacity', seg(t, 24.9 + i * 0.65, 25.4 + i * 0.65).toFixed(3));
      });
      S.s4sp.forEach(function (it, i) {
        var k = seg(t, 27.0 + i * 0.45, 27.7 + i * 0.45);
        it.b.setAttribute('width', (it.w * k).toFixed(1));
        it.lbl.setAttribute('opacity', seg(t, 27.4 + i * 0.45, 27.9 + i * 0.45).toFixed(3));
      });
      S.p4.setAttribute('opacity', seg(t, 28.5, 29.5).toFixed(3));
    }

    // Scene 5
    if (a5 > 0.002) {
      S.s5b.forEach(function (bg, i) { bg.setAttribute('opacity', seg(t, 33.4 + i * 0.6, 34.0 + i * 0.6).toFixed(3)); });
      S.s5card.setAttribute('opacity', seg(t, 35.4, 36.2).toFixed(3));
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
