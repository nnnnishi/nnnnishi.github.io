// =====================================================================
// teaser-scenes.js — James Cussens, Julia Hatamyar, Vishalie Shah, Noemi Kreif,
// Fast Learning of Optimal Policy Trees (arXiv:2506.15435v1, 2025),
// unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: Existing policytree exhaustive recursion & Boost flat_set O(n) shift overhead (25-30%).
// Scene 2: Runtime explosion at depth 3 / large N (12.06 hrs continuous, 40.86 min discrete)
//          and split.step=10 approximation trade-off.
// Scene 3: fastpolicytree discrete optimization — animated incremental upper bound pruning
//          (eq. 5), Method 1/2 set representation, subtree cache (up to 1,000,000 trees).
// Scene 4: Real numerical benchmark results from Table 1 and Table 2 (log-scale runtime bars).
// Scene 5: Summary + title card.
// Colours: orange = existing policytree & bottlenecks;
//          blue   = proposed fastpolicytree discrete optimization & C/R implementation.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '<span class="A">既存の policytree</span> は全分割を再帰探索し、Boost flat_set の要素移動に実行時間の 25%〜30% を費やす。', en: '' },
    { ja: '深さ 3 や大規模データでは学習が <span class="A">12 時間超</span>に達し、近似の split.step は小標本で最適性を失う。', en: '' },
    { ja: '<span class="B">fastpolicytree</span> は移動する標本の増分上界による枝刈り・集合表現の切替え・キャッシュを C 実装に組み込む。', en: '' },
    { ja: '同一の最適方策木を得たまま、連続・深さ 3 で<span class="B">約 50 倍</span>、離散・深さ 3 では 40.86 分を 5.452 秒へ短縮した。', en: '' },
    { ja: '離散最適化と C 実装により、policy_tree を直接置き換える高速な厳密方策木パッケージ fastpolicytree を公開した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 668;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: Existing policytree bottlenecks =====
    var g1 = S.g[0];
    t2(g1, 56, 72, '既存 policytree の厳密探索が抱える 2 つの負荷', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });

    var cards1 = [
      { y: 108, tag: '1. 枝刈りなしの全分割再帰探索（tree_search）', l1: 'すべての共変量 j と分割値 v について左右の部分集合を生成', l2: '暫定最良解を超えない分割や重複する部分問題も毎回再計算' },
      { y: 238, tag: '2. Boost flat_set による p 個のソート済み配列更新', l1: '論文記述は二分探索木 O(log n) だが、実体はソート済み配列', l2: '1 標本の移動ごとに p 集合で O(n) の要素シフトが発生' }
    ];
    S.s1cards = cards1.map(function (c) {
      var cg = el('g', {}, g1);
      el('rect', { x: 56, y: c.y, width: 570, height: 112, rx: 12, fill: '#FFF8F4', stroke: C.a, 'stroke-width': 1.6 }, cg);
      t2(cg, 78, c.y + 34, c.tag, '', { 'font-size': 16, 'font-weight': 700, fill: C.a });
      t2(cg, 78, c.y + 66, c.l1, '', { 'font-size': 14.5, fill: C.ink });
      t2(cg, 78, c.y + 92, c.l2, '', { 'font-size': 14, fill: C.muted });
      return cg;
    });

    // Bottom perf bar
    S.s1perf = el('g', {}, g1);
    el('rect', { x: 56, y: 374, width: 570, height: 86, rx: 12, fill: '#FAFBFC', stroke: C.hair, 'stroke-width': 1.4 }, S.s1perf);
    t2(S.s1perf, 78, 404, 'Linux perf による policytree 実行時間の内訳（Section 2.1）', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.ink });
    el('rect', { x: 78, y: 418, width: 526, height: 24, rx: 6, fill: '#E2E7EE' }, S.s1perf);
    S.s1bar = el('rect', { x: 78, y: 418, width: 0, height: 24, rx: 6, fill: C.a }, S.s1perf);
    t2(S.s1perf, 240, 435, '約 25%〜30%：要素シフト', '', { 'font-size': 14, 'font-weight': 700, fill: C.a });

    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 134, '何がボトルネックか', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 182, '・共変量数 p と標本数 n が', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 208, '  増えるほど移動コストが膨張', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 256, '・深さ d=1 は専用高速化が', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 282, '  あるが、d≥2 で負荷が顕在化', '', { 'font-size': 15.5, fill: C.a, 'font-weight': 650 });
    t2(g1, 940, 518, '模式図（論文 Section 2.1 の分析）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: Why that fails — big runtime numbers =====
    var g2 = S.g[1];
    t2(g2, 56, 72, '深さ 3・大規模データでの計算時間と近似の代償', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });

    var bigCards = [
      { y: 108, num: '12.06 時間', sub: '連続共変量・深さ 3（N=2,000, p=10, 行動 3）', note: 'policytree デフォルト厳密探索の平均 CPU 時間（Table 1）' },
      { y: 230, num: '40.86 分', sub: '離散共変量・深さ 3（N=10,000, p=60, 行動 2）', note: '二値データでも全配列更新が重く 40 分超を要する（Table 1）' },
      { y: 352, num: '43.51 時間', sub: '連続・split.step=10（N=100,000, p=30, 行動 20, d=2）', note: '候補を間引いても大標本は重く、N=1,000 では RMSE 最大 0.005（Table 2）' }
    ];
    S.s2cards = bigCards.map(function (c) {
      var cg = el('g', {}, g2);
      el('rect', { x: 56, y: c.y, width: 570, height: 104, rx: 12, fill: '#FFF8F4', stroke: C.a, 'stroke-width': 1.6 }, cg);
      t2(cg, 78, c.y + 42, c.num, '', { 'font-size': 28, 'font-weight': 700, fill: C.a });
      t2(cg, 248, c.y + 39, c.sub, '', { 'font-size': 14.5, 'font-weight': 650, fill: C.ink });
      t2(cg, 78, c.y + 78, c.note, '', { 'font-size': 14, fill: C.muted });
      return cg;
    });

    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 134, '実務上の壁', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.a });
    t2(p2, PX, 182, '・厳密な深さ 3 の木は', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 208, '  数時間〜十数時間かかり', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 234, '  反復検証が難しい', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 286, '・split.step で間引くと', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 312, '  最適性の保証が失われる', '', { 'font-size': 15.5, fill: C.a, 'font-weight': 650 });
    t2(g2, 940, 518, '出典：論文 Table 1・Table 2（100 回反復平均）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: fastpolicytree mechanism =====
    var g3 = S.g[2];
    t2(g3, 56, 72, 'fastpolicytree：厳密解を保ったまま探索と実装を刷新', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });

    // Top box: Incremental Upper Bound animation
    el('rect', { x: 56, y: 100, width: 570, height: 194, rx: 12, fill: '#F8FAFF', stroke: C.b, 'stroke-width': 1.8 }, g3);
    t2(g3, 76, 130, '1. 移動する標本 N₃ による増分上界と枝刈り（式 (5)）', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(g3, 76, 158, 'UB = R*_{d−1,N₁} + R*_{d−1,N₂} + Σ_{i∈N₃} (max_a r − min_a r)', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.ink });

    // Animated bar inside top box (base + moving delta vs incumbent line)
    el('rect', { x: 76, y: 184, width: 220, height: 26, rx: 4, fill: '#94A3B8' }, g3);
    t2(g3, 186, 202, '基準分割 R* 和', '', { 'font-size': 14, 'font-weight': 650, fill: '#FFFFFF', 'text-anchor': 'middle' });
    S.s3delta = el('rect', { x: 296, y: 184, width: 40, height: 26, rx: 4, fill: C.b }, g3);
    el('line', { x1: 454, y1: 174, x2: 454, y2: 224, stroke: C.ink, 'stroke-width': 2.2, 'stroke-dasharray': '5 3' }, g3);
    t2(g3, 454, 244, '暫定最良解（incumbent）', '', { 'font-size': 14, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    S.s3tag = t2(g3, 76, 274, 'UB < incumbent → 左右の再帰探索を省略', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.b });

    // Bottom 2 cards: Method 2 & Cache
    S.s3m2 = el('g', {}, g3);
    el('rect', { x: 56, y: 312, width: 276, height: 158, rx: 12, fill: '#FAFBFC', stroke: C.b, 'stroke-width': 1.5 }, S.s3m2);
    t2(S.s3m2, 74, 342, '2. 集合表現の切替え', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    t2(S.s3m2, 74, 372, '・連続（値 > 30）：C 構造体配列', '', { 'font-size': 14, fill: C.ink });
    t2(S.s3m2, 74, 398, '・離散（値 ≤ 30）：単一集合＋', '', { 'font-size': 14, fill: C.ink });
    t2(S.s3m2, 74, 422, '  計数・基数ソート（二値直振分）', '', { 'font-size': 14, fill: C.ink });
    t2(S.s3m2, 74, 450, '→ p−1 集合の更新を回避', '', { 'font-size': 14, 'font-weight': 650, fill: C.b });

    S.s3ca = el('g', {}, g3);
    el('rect', { x: 350, y: 312, width: 276, height: 158, rx: 12, fill: '#FAFBFC', stroke: C.b, 'stroke-width': 1.5 }, S.s3ca);
    t2(S.s3ca, 368, 342, '3. キャッシュと実装最適化', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    t2(S.s3ca, 368, 372, '・同一 (d, N) の最適部分木を', '', { 'font-size': 14, fill: C.ink });
    t2(S.s3ca, 368, 396, '  最大 100 万木までキャッシュ', '', { 'font-size': 14, fill: C.ink });
    t2(S.s3ca, 368, 424, '・完全木での早期終了', '', { 'font-size': 14, fill: C.ink });
    t2(S.s3ca, 368, 450, '・メモリの事前確保と上書き再利用', '', { 'font-size': 14, 'font-weight': 650, fill: C.b });

    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 134, '厳密性の保証', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 182, '・どの工夫も最適解を', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 208, '  変えない厳密最適化', '', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    t2(p3, PX, 260, '・max/min 報酬は探索前に', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 286, '  各標本で 1 回だけ計算', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 338, '・本体は C 実装＋R ラッパー', '', { 'font-size': 15.5, fill: C.ink });
    t2(g3, 940, 518, '模式図（論文 Section 2.3）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Real numerical benchmark results (log-scale seconds) =====
    var g4 = S.g[3];
    t2(g4, 56, 70, '平均学習時間の比較（対数軸・論文 Table 1・Table 2）', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });

    el('rect', { x: 56, y: 96, width: 570, height: 382, rx: 12, fill: '#FAFBFC', stroke: C.hair, 'stroke-width': 1.4 }, g4);
    var x0 = 216, cw = 350; // log10(sec) in [0, 6.0] -> x0..x0+cw
    function bx(sec) {
      var lg = Math.log(sec) / Math.LN10;
      return x0 + (lg / 6.0) * cw;
    }

    var ticks = [
      { sec: 1, lbl: '1秒' },
      { sec: 60, lbl: '1分' },
      { sec: 3600, lbl: '1時間' },
      { sec: 36000, lbl: '10時間' }
    ];
    ticks.forEach(function (tk) {
      var gx = bx(tk.sec);
      el('line', { x1: gx, y1: 126, x2: gx, y2: 438, stroke: tk.sec === 1 ? C.ink : '#E2E7EE', 'stroke-width': tk.sec === 1 ? 1.4 : 1 }, g4);
      t2(g4, gx, 460, tk.lbl, '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });

    // Legend
    el('rect', { x: 216, y: 105, width: 14, height: 10, rx: 2, fill: C.a }, g4);
    t2(g4, 236, 115, 'policytree', '', { 'font-size': 14, 'font-weight': 700, fill: C.a });
    el('rect', { x: 344, y: 105, width: 14, height: 10, rx: 2, fill: C.b }, g4);
    t2(g4, 364, 115, 'fastpolicytree', '', { 'font-size': 14, 'font-weight': 700, fill: C.b });

    var rows4 = [
      { l1: '離散 N=10,000, p=60', l2: '行動 2, d=3（Table 1）', pt: 40.86 * 60, fpt: 5.452, ptl: '40.86分', fptl: '5.452秒' },
      { l1: '離散 N=10,000, p=60', l2: '行動 10, d=3（Table 1）', pt: 39.247 * 60, fpt: 11.397, ptl: '39.25分', fptl: '11.40秒' },
      { l1: '連続 N=2,000, p=10', l2: '行動 2, d=3（Table 1）', pt: 9.273 * 3600, fpt: 46.807 * 60, ptl: '9.27時間', fptl: '46.81分' },
      { l1: '連続 N=2,000, p=10', l2: '行動 3, d=3（Table 1）', pt: 12.06 * 3600, fpt: 14.442 * 60, ptl: '12.06時間', fptl: '14.44分' },
      { l1: '連続 step=10 対 厳密', l2: 'N=10万, 行動 3, d=2', pt: 8.363 * 3600, fpt: 2.32 * 3600, ptl: '8.36時間', fptl: '2.32時間' },
      { l1: '連続 step=10 対 厳密', l2: 'N=10万, 行動 20, d=2', pt: 43.51 * 3600, fpt: 11.573 * 3600, ptl: '43.51時間', fptl: '11.57時間' }
    ];
    S.s4bars = rows4.map(function (r, idx) {
      var y = 136 + idx * 50;
      t2(g4, x0 - 10, y + 14, r.l1, '', { 'font-size': 14, 'font-weight': 650, fill: C.ink, 'text-anchor': 'end' });
      t2(g4, x0 - 10, y + 32, r.l2, '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'end' });
      var bPt = el('rect', { x: x0, y: y + 2, width: 0, height: 13, rx: 3, fill: C.a }, g4);
      var bFpt = el('rect', { x: x0, y: y + 19, width: 0, height: 13, rx: 3, fill: C.b }, g4);
      var wPt = bx(r.pt) - x0;
      var wFpt = bx(r.fpt) - x0;
      var lbPt = t2(g4, x0 + wPt + 6, y + 13, r.ptl, '', { 'font-size': 13.5, 'font-weight': 650, fill: C.a });
      var lbFpt = t2(g4, x0 + wFpt + 6, y + 30, r.fptl, '', { 'font-size': 13.5, 'font-weight': 700, fill: C.b });
      return { bPt: bPt, bFpt: bFpt, wPt: wPt, wFpt: wFpt, lbPt: lbPt, lbFpt: lbFpt };
    });

    var p4 = S.p4 = el('g', {}, g4);
    t2(p4, PX, 124, '実験結果の要点', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });

    el('rect', { x: PX, y: 144, width: 272, height: 96, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, p4);
    t2(p4, PX + 14, 174, '連続・深さ 3（N=2,000）', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 14, 202, '12.06 時間 → 14.44 分', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    t2(p4, PX + 14, 226, '約 50 倍高速・方策価値は一致', '', { 'font-size': 14, fill: C.muted });

    el('rect', { x: PX, y: 256, width: 272, height: 96, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, p4);
    t2(p4, PX + 14, 286, '離散・深さ 3（N=10,000）', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 14, 314, '40.86 分 → 5.452 秒', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    t2(p4, PX + 14, 338, 'Method 2 とキャッシュが効果的', '', { 'font-size': 14, fill: C.muted });

    t2(p4, PX, 392, '・N=100,000・行動 20 では', '', { 'font-size': 14.5, fill: C.ink });
    t2(p4, PX, 418, '  近似 split.step=10 より約 4 倍速く', '', { 'font-size': 14.5, fill: C.ink });
    t2(p4, PX, 444, '  厳密最適性を維持（Table 2）', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.b });
    t2(g4, 940, 518, '出典：論文 Table 1・Table 2（100 回反復平均）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: Summary + title card =====
    var g5 = S.g[4];
    t2(g5, 56, 108, 'ARXIV:2506.15435 · 2025', '', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'letter-spacing': '0.1em' });
    t2(g5, 56, 168, 'Fast Learning of Optimal Policy Trees', '', { 'font-size': 34, 'font-weight': 700, fill: C.ink });
    t2(g5, 56, 218, 'James Cussens · Julia Hatamyar · Vishalie Shah · Noemi Kreif', '', { 'font-size': 17, 'font-weight': 600, fill: C.muted });
    t2(g5, 56, 250, 'University of Bristol · University of York · IQVIA · University of Washington', '', { 'font-size': 15, fill: C.muted });

    el('line', { x1: 56, y1: 292, x2: 904, y2: 292, stroke: C.hair, 'stroke-width': 1.5 }, g5);

    var pts5 = [
      { x: 56, t: '増分上界とキャッシュ', d1: '移動標本の報酬幅から上界を評価し', d2: '部分木キャッシュで重複探索を削減' },
      { x: 356, t: 'C 実装と集合表現の切替え', d1: '離散変数では単一集合＋計数ソート', d2: 'Boost flat_set のシフト負荷を解消' },
      { x: 656, t: '公開 R パッケージ', d1: 'policy_tree の直接の代替として動作', d2: '同一の最適方策木を桁違いに高速化' }
    ];
    pts5.forEach(function (pt) {
      el('rect', { x: pt.x, y: 326, width: 276, height: 112, rx: 10, fill: '#F8FAFF', stroke: C.b, 'stroke-width': 1.4 }, g5);
      t2(g5, pt.x + 16, 362, pt.t, '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
      t2(g5, pt.x + 16, 394, pt.d1, '', { 'font-size': 14, fill: C.ink });
      t2(g5, pt.x + 16, 420, pt.d2, '', { 'font-size': 14, fill: C.ink });
    });
    t2(g5, 56, 492, 'https://arxiv.org/abs/2506.15435   |   https://github.com/jcussens/tailoring', '', { 'font-size': 14.5, fill: C.muted });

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
      c.setAttribute('opacity', idx === 0 ? '1' : seg(t, 0.8, 1.8));
    });
    S.s1perf.setAttribute('opacity', seg(t, 2.0, 2.8));
    S.s1bar.setAttribute('width', (148 * seg(t, 2.6, 4.2)).toFixed(1));
    S.p1.setAttribute('opacity', seg(t, 0.4, 1.6));

    // Scene 2 (8..16)
    S.s2cards.forEach(function (c, idx) {
      c.setAttribute('opacity', seg(t, 8.2 + idx * 1.1, 9.1 + idx * 1.1));
    });
    S.p2.setAttribute('opacity', seg(t, 9.0, 10.4));

    // Scene 3 (16..24): animate delta growing while staying below incumbent
    var grow = seg(t, 16.5, 19.8);
    S.s3delta.setAttribute('width', (24 + 92 * grow).toFixed(1));
    S.s3tag.setAttribute('opacity', seg(t, 18.0, 19.2));
    S.s3m2.setAttribute('opacity', seg(t, 19.2, 20.2));
    S.s3ca.setAttribute('opacity', seg(t, 20.2, 21.2));
    S.p3.setAttribute('opacity', seg(t, 16.4, 17.6));

    // Scene 4 (24..33)
    S.s4bars.forEach(function (b, idx) {
      var k = seg(t, 24.3 + idx * 0.42, 25.3 + idx * 0.42);
      b.bPt.setAttribute('width', (b.wPt * k).toFixed(1));
      b.bFpt.setAttribute('width', (b.wFpt * k).toFixed(1));
      var lo = seg(t, 25.0 + idx * 0.42, 25.6 + idx * 0.42);
      b.lbPt.setAttribute('opacity', lo.toFixed(3));
      b.lbFpt.setAttribute('opacity', lo.toFixed(3));
    });
    S.p4.setAttribute('opacity', seg(t, 26.5, 28.0));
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
