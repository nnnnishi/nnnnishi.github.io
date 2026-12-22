// =====================================================================
// teaser-scenes.js — Sabyasachi Chatterjee, Subhajit Goswami,
// Adaptive Estimation of Multivariate Piecewise Polynomials and Bounded Variation Functions
// by Optimal Decision Trees (The Annals of Statistics 2021, Vol. 49, No. 5, arXiv:1911.11562),
// unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: Limits of greedy CART, exhaustive rectangular search & convex TVD/TF (模式図).
// Scene 2: Nested partition classes & bottom-up dynamic programming (Lemma 1.1, 模式図).
// Scene 3: Unified oracle risk bound (Thm 2.1) -> 3 function classes (BSP, GNS, 1D BV).
// Scene 4: Reported simulation log-MSE vs log-N slopes (Section 6, Fig. 3-5 captions).
// Scene 5: Takeaway badges + title card.
// Colours: orange = limits of existing approaches & convex baselines (TVD / Trend Filtering);
//          blue   = Dyadic CART, ORT, bottom-up DP & minimax adaptive guarantees.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '貪欲 CART は解析が難しく、<span class="A">全矩形探索は計算困難、多変量 TVD も区分定数で N^(−3/4) にとどまる</span>。', en: '' },
    { ja: '固定格子設計では <span class="B">Dyadic CART と最適回帰木（ORT）</span>を動的計画法で多項式時間に厳密計算できる。', en: '' },
    { ja: '共通の<span class="B">オラクル不等式</span>と計算幾何・離散 Sobolev 不等式により、3 つの関数族で最適率を導く。', en: '' },
    { ja: 'シミュレーションでも <span class="B">ORT・Dyadic CART</span> が理論どおりの収束傾きを示し、<span class="A">理想調整 TVD</span> を上回る場面を確認した。', en: '' },
    { ja: '動的計画法による厳密最適化と有限標本オラクル不等式を結び、最適回帰木の統計的保証を示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 655;
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: Limits of existing methods =====
    var g1 = S.g[0];
    t2(g1, 60, 84, '非滑らかな多変量回帰に残っていた 3 つの壁', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });

    var cards1 = [
      { y: 110, t: '1. 貪欲法（CART）の限界', d1: 'トップダウンの局所最適分割にとどまる', d2: 'データ依存の逐次分割が理論解析を阻む' },
      { y: 228, t: '2. 全矩形分割の完全罰則 LSE', d1: '理想的なオラクル率 O(k log N / N) を持つが', d2: '候補分割数が標本数 N に対して指数的に増大' },
      { y: 346, t: '3. 凸最適化（TVD・トレンドフィルタリング）', d1: '2 次元 TVD は k = 2 の区分定数でも N^(−3/4) が下界', d2: '1 次元 TF も最小区間長や離散スプライン仮定が必要' }
    ];
    S.s1cards = cards1.map(function (c) {
      var cg = el('g', {}, g1);
      el('rect', { x: 60, y: c.y, width: 550, height: 98, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.7 }, cg);
      t2(cg, 84, c.y + 32, c.t, '', { 'font-size': 16, 'font-weight': 700, fill: C.a });
      t2(cg, 84, c.y + 60, c.d1, '', { 'font-size': 14.5, fill: C.ink });
      t2(cg, 84, c.y + 84, c.d2, '', { 'font-size': 14, fill: C.muted });
      return cg;
    });

    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 134, '本論文の問い', '', { 'font-size': 19, 'font-weight': 700, fill: C.b });
    t2(p1, PX, 178, '多項式時間で計算でき、', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 206, '区分多項式や有界変動で', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 234, 'ミニマックス最適率を', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 262, '適応的に達成する推定量は', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 290, '存在するか。', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 344, '→ 固定格子設計上の', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    t2(p1, PX, 372, '最適決定木（Dyadic CART・', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    t2(p1, PX, 400, 'ORT）で答える。', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    t2(g1, 940, 518, '模式図（論文 1 節・3.1 節）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: Partition hierarchy + Bottom-up DP =====
    var g2 = S.g[1];
    t2(g2, 60, 82, '固定格子 L_{d,n}（N = n^d）上の 3 分割クラスと動的計画法', '', { 'font-size': 16.5, 'font-weight': 700, fill: C.ink });

    // Three partition boxes across x=60..610, y=104..304
    S.s2b1 = el('g', {}, g2);
    el('rect', { x: 60, y: 106, width: 170, height: 196, rx: 10, fill: '#F8FAFF', stroke: C.b, 'stroke-width': 1.8 }, S.s2b1);
    t2(S.s2b1, 145, 134, 'Dyadic CART', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    el('rect', { x: 95, y: 148, width: 100, height: 80, fill: '#FFFFFF', stroke: C.ink, 'stroke-width': 1.5 }, S.s2b1);
    el('line', { x1: 145, y1: 148, x2: 145, y2: 228, stroke: C.b, 'stroke-width': 2 }, S.s2b1);
    el('line', { x1: 95, y1: 188, x2: 195, y2: 188, stroke: C.b, 'stroke-width': 1.8 }, S.s2b1);
    el('line', { x1: 170, y1: 148, x2: 170, y2: 188, stroke: C.b, 'stroke-width': 1.5 }, S.s2b1);
    t2(S.s2b1, 145, 256, '中点分割のみ', '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    t2(S.s2b1, 145, 282, 'O(2^d · N · d)', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });

    S.s2b2 = el('g', {}, g2);
    el('rect', { x: 250, y: 106, width: 170, height: 196, rx: 10, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 2 }, S.s2b2);
    t2(S.s2b2, 335, 134, 'ORT（階層分割）', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    el('rect', { x: 285, y: 148, width: 100, height: 80, fill: '#FFFFFF', stroke: C.ink, 'stroke-width': 1.5 }, S.s2b2);
    el('line', { x1: 318, y1: 148, x2: 318, y2: 228, stroke: C.b, 'stroke-width': 2 }, S.s2b2);
    el('line', { x1: 318, y1: 202, x2: 385, y2: 202, stroke: C.b, 'stroke-width': 1.8 }, S.s2b2);
    el('line', { x1: 285, y1: 172, x2: 318, y2: 172, stroke: C.b, 'stroke-width': 1.8 }, S.s2b2);
    t2(S.s2b2, 335, 256, '任意位置の決定木', '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    t2(S.s2b2, 335, 282, 'O(N² · n · d)', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });

    S.s2b3 = el('g', {}, g2);
    el('rect', { x: 440, y: 106, width: 170, height: 196, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.7 }, S.s2b3);
    t2(S.s2b3, 525, 134, '全矩形（非階層）', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    el('rect', { x: 475, y: 148, width: 100, height: 80, fill: '#FFFFFF', stroke: C.ink, 'stroke-width': 1.5 }, S.s2b3);
    el('line', { x1: 506, y1: 148, x2: 506, y2: 204, stroke: C.a, 'stroke-width': 2 }, S.s2b3);
    el('line', { x1: 506, y1: 172, x2: 575, y2: 172, stroke: C.a, 'stroke-width': 2 }, S.s2b3);
    el('line', { x1: 544, y1: 172, x2: 544, y2: 228, stroke: C.a, 'stroke-width': 2 }, S.s2b3);
    el('line', { x1: 475, y1: 204, x2: 544, y2: 204, stroke: C.a, 'stroke-width': 2 }, S.s2b3);
    t2(S.s2b3, 525, 256, '貫通分割線なし', '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    t2(S.s2b3, 525, 282, '計算困難（指数）', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });

    // Bottom DP card
    S.s2dp = el('g', {}, g2);
    el('rect', { x: 60, y: 326, width: 550, height: 146, rx: 12, fill: '#16202E' }, S.s2dp);
    t2(S.s2dp, 78, 360, 'ボトムアップ動的計画法の再帰式（Lemma 1.1・8.1 節）', '', { 'font-size': 15, 'font-weight': 700, fill: '#93C5FD' });
    t2(S.s2dp, 78, 396, 'OPT(R) = min { min(OPT(R₁)+OPT(R₂)), ‖y_R − O_R y_R‖² + λ }', '', { 'font-size': 14.5, 'font-weight': 650, fill: '#FFFFFF' });
    t2(S.s2dp, 78, 428, '辺長和 Size(R) の昇順に全矩形を走査し、和と行列積を加算更新', '', { 'font-size': 14, fill: '#CBD5E1' });
    t2(S.s2dp, 78, 454, 'r ≥ 1：ORT は O(N²(nd + d^(3r)))、Dyadic CART は O(2^d N d^(3r))', '', { 'font-size': 14, fill: '#94A3B8' });

    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 134, 'MIO を使わず厳密解', '', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    t2(p2, PX, 174, '目的関数が部分矩形ごとに', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 202, '分離できる性質を使い、', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 230, '任意次数 ' + m('r') + ' の多項式木を', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 258, '多項式時間で厳密に解く。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 314, '特に Dyadic CART は', '', { 'font-size': 15, fill: C.muted });
    t2(p2, PX, 340, '固定次元 ' + m('d') + ' で', '', { 'font-size': 15, fill: C.muted });
    t2(p2, PX, 366, '標本数 ' + m('N') + ' に線形な計算量。', '', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    t2(g2, 940, 518, '模式図＋Lemma 1.1', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: Unified Oracle Bound -> 3 Function Classes =====
    var g3 = S.g[2];
    t2(g3, 60, 80, '統一的オラクル不等式（Thm 2.1）から 3 つの関数族へ展開', '', { 'font-size': 16.5, 'font-weight': 700, fill: C.ink });

    S.s3top = el('g', {}, g3);
    el('rect', { x: 60, y: 98, width: 550, height: 84, rx: 12, fill: '#16202E' }, S.s3top);
    t2(S.s3top, 78, 128, 'E‖θ̂_a − θ*‖² ≤ inf_θ [ (1+δ)/(1−δ)‖θ−θ*‖² + λ/(1−δ) k_a(θ) ] + Cσ²', '', { 'font-size': 14, 'font-weight': 650, fill: '#FFFFFF' });
    t2(S.s3top, 78, 160, 'λ ≥ C K_{r,d} σ² log N / δ ：近似誤差と複雑度 k_a(θ) の最適化へ帰着', '', { 'font-size': 14, fill: '#93C5FD' });

    var cls3 = [
      { y: 200, h: 86, t: '1. 多変量区分多項式（ORT、Thm 3.4・3.8）', b1: '計算幾何学（BSP 細分化：d=2 で高々 2 倍、d>2 太い分割で定数倍）', b2: '→ 非階層分割上でもミニマックス最適率 O(σ² k log N / N)' },
      { y: 298, h: 86, t: '2. 多変量有界変動（Dyadic CART、Thm 4.2）', b1: '(TV, δ) 巡回二進分割 ＋ 離散 Gagliardo–Nirenberg–Sobolev 不等式', b2: '→ 線形時間でミニマックス最適、未知の有効座標 S へ自動適応' },
      { y: 396, h: 86, t: '3. 1 次元高階有界変動（Dyadic CART、Thm 5.1・5.2）', b1: '単一の罰則 λ で低速率 Õ(n^(−2r/(2r+1))) と高速率 Õ(k/n) を両立', b2: '→ トレンドフィルタリングが要する最小区間長・離散スプライン仮定が不要' }
    ];
    S.s3cards = cls3.map(function (c) {
      var cg = el('g', {}, g3);
      el('rect', { x: 60, y: c.y, width: 550, height: c.h, rx: 10, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 1.6 }, cg);
      t2(cg, 82, c.y + 28, c.t, '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
      t2(cg, 82, c.y + 52, c.b1, '', { 'font-size': 14, fill: C.ink });
      t2(cg, 82, c.y + 74, c.b2, '', { 'font-size': 14, 'font-weight': 650, fill: C.ink });
      return cg;
    });

    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 134, '異分野の道具を結合', '', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 174, '・動的計画法', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 202, '・計算幾何学（BSP）', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 230, '・離散 Sobolev 不等式', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 282, 'の 3 つを結び付け、', '', { 'font-size': 15.5, fill: C.muted });
    t2(p3, PX, 310, '凸最適化に代わる', '', { 'font-size': 15.5, fill: C.muted });
    t2(p3, PX, 338, '高速で適応的な', '', { 'font-size': 15.5, fill: C.muted });
    t2(p3, PX, 366, '最適回帰木理論を構築。', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    t2(g3, 940, 518, '論文 2〜5 節の理論構造（模式図）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Real simulation slopes from Section 6 (Fig. 3-5) =====
    var g4 = S.g[3];
    t2(g4, 60, 80, 'シミュレーションの収束傾き（−log MSE / log N、大きいほど速い）', '', { 'font-size': 16.5, 'font-weight': 700, fill: C.ink });
    t2(g4, 60, 106, '論文 6 節・Fig. 3〜5 の報告値（理想調整した制約つき TVD / TF との比較）', '', { 'font-size': 14.5, fill: C.muted });

    // 4 pairs of horizontal bars inside x=220..560 (scale: 0..1.4 -> 340px)
    var rows = [
      { label: '2D 非階層区分定数', sub: 'ORT vs 理想 TVD', ours: 0.90, base: 0.67, oursTag: 'ORT −0.90', baseTag: 'TVD −0.67' },
      { label: '2D 2 片区分定数', sub: 'Dyadic CART vs TVD', ours: 1.23, base: 0.71, oursTag: 'DC −1.23*', baseTag: 'TVD −0.71' },
      { label: '2D 滑らかな関数', sub: 'sin 積（有界変動）', ours: 0.56, base: 0.55, oursTag: 'DC −0.56', baseTag: 'TVD −0.55' },
      { label: '1D 非二進区分線形', sub: 'DC(次数1) vs 理想 TF', ours: 0.70, base: 0.65, oursTag: 'DC −0.70', baseTag: 'TF −0.65' }
    ];
    var BX = 230, BW = 300, MAXV = 1.4;
    // Axis gridlines
    [0, 0.5, 1.0].forEach(function (v) {
      var gx = BX + (v / MAXV) * BW;
      el('line', { x1: gx, y1: 128, x2: gx, y2: 454, stroke: '#E5E7EB', 'stroke-width': 1.2 }, g4);
      t2(g4, gx, 476, v === 0 ? '0' : '−' + v.toFixed(1), '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });

    S.bars = rows.map(function (r, idx) {
      var ry = 136 + idx * 80;
      t2(g4, 60, ry + 20, r.label, '', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
      t2(g4, 60, ry + 42, r.sub, '', { 'font-size': 14, fill: C.muted });

      // Ours (blue)
      var b1 = el('rect', { x: BX, y: ry + 4, width: 0, height: 22, rx: 5, fill: C.b }, g4);
      var l1 = t2(g4, BX + (r.ours / MAXV) * BW + 8, ry + 20, r.oursTag, '', { 'font-size': 14, 'font-weight': 700, fill: C.b });

      // Baseline (orange)
      var b2 = el('rect', { x: BX, y: ry + 32, width: 0, height: 22, rx: 5, fill: C.a }, g4);
      var l2 = t2(g4, BX + (r.base / MAXV) * BW + 8, ry + 48, r.baseTag, '', { 'font-size': 14, 'font-weight': 600, fill: C.a });

      return { b1: b1, l1: l1, w1: (r.ours / MAXV) * BW, b2: b2, l2: l2, w2: (r.base / MAXV) * BW };
    });

    var p4 = S.p4 = el('g', {}, g4);
    t2(p4, PX, 146, '実験の裏付け', '', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    t2(p4, PX, 186, '区分定数では最適木が', '', { 'font-size': 15.5, fill: C.ink });
    t2(p4, PX, 214, '理論どおり −1 に近い', '', { 'font-size': 15.5, fill: C.ink });
    t2(p4, PX, 242, '傾きを示し、理想 TVD', '', { 'font-size': 15.5, fill: C.ink });
    t2(p4, PX, 270, '（−0.67〜−0.71）を上回る。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p4, PX, 326, '滑らかな関数でも −0.56 で', '', { 'font-size': 15, fill: C.muted });
    t2(p4, PX, 352, '有界変動の最適率に一致。', '', { 'font-size': 15, fill: C.muted });
    t2(p4, PX, 396, 'Dyadic CART は高速で', '', { 'font-size': 15, fill: C.b });
    t2(p4, PX, 422, '2¹⁵×2¹⁵ 格子まで実行可能。', '', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    t2(g4, 60, 514, '* Fig. 4 注は −1.23（本文 6.2.1 節は −1.26）', '', { 'font-size': 14, fill: C.muted });
    t2(g4, 940, 514, '論文 6 節・Fig. 3〜5 の報告値', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: Takeaway + Title card =====
    var g5 = S.g[4];
    var badges = [
      { x: 60, t: '動的計画法で厳密計算', d1: 'Dyadic CART：O(N) 線形時間', d2: 'ORT：O(N² n d) 多項式時間' },
      { x: 355, t: '非階層でもミニマックス最適', d1: '2D ORT で O(k log N / N)', d2: 'BSP 細分化（d>2 太い分割も同率）' },
      { x: 650, t: '有界変動・内在次元適応', d1: '未知の有効座標 S に自動適応', d2: '1D は最小長・スプライン仮定不要' }
    ];
    S.s5b = badges.map(function (b) {
      var bg = el('g', {}, g5);
      el('rect', { x: b.x, y: 74, width: 270, height: 112, rx: 12, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 1.5 }, bg);
      t2(bg, b.x + 16, 108, b.t, '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
      t2(bg, b.x + 16, 138, b.d1, '', { 'font-size': 14, fill: C.ink });
      t2(bg, b.x + 16, 164, b.d2, '', { 'font-size': 14, fill: C.muted });
      return bg;
    });

    S.s5card = el('g', {}, g5);
    el('rect', { x: 60, y: 214, width: 860, height: 254, rx: 16, fill: '#16202E' }, S.s5card);
    t2(S.s5card, 96, 260, 'THE ANNALS OF STATISTICS · 2021 · VOL. 49, NO. 5, PP. 2531–2551', '', { 'font-size': 14.5, 'font-weight': 700, fill: '#93C5FD', 'letter-spacing': '0.08em' });
    t2(S.s5card, 96, 304, 'Adaptive Estimation of Multivariate Piecewise Polynomials', '', { 'font-size': 23, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 96, 338, 'and Bounded Variation Functions by Optimal Decision Trees', '', { 'font-size': 23, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 96, 386, 'Sabyasachi Chatterjee (UIUC)  ·  Subhajit Goswami (TIFR)', '', { 'font-size': 16.5, fill: '#CBD5E1' });
    t2(S.s5card, 96, 434, 'DOI: 10.1214/20-AOS2045   ·   arXiv:1911.11562', '', { 'font-size': 15, fill: '#94A3B8' });

    return S;
  }

  function render(S, t) {
    // Scene visibility (pure function of t)
    var vis = [
      t < 8 ? 1 : 0,
      t >= 8 && t < 16 ? 1 : 0,
      t >= 16 && t < 24 ? 1 : 0,
      t >= 24 && t < 33 ? 1 : 0,
      t >= 33 ? 1 : 0
    ];
    for (var i = 0; i < 5; i++) {
      S.g[i].setAttribute('display', vis[i] ? 'inline' : 'none');
    }

    // Scene 1 animations (0..8s)
    if (vis[0]) {
      S.s1cards.forEach(function (cg, k) {
        var p = seg(t, 0.3 + k * 1.1, 1.3 + k * 1.1);
        cg.setAttribute('opacity', p);
        cg.setAttribute('transform', 'translate(' + ((1 - p) * -14).toFixed(1) + ',0)');
      });
      S.p1.setAttribute('opacity', seg(t, 3.0, 4.4));
    }

    // Scene 2 animations (8..16s)
    if (vis[1]) {
      S.s2b1.setAttribute('opacity', seg(t, 8.2, 9.2));
      S.s2b2.setAttribute('opacity', seg(t, 9.2, 10.2));
      S.s2b3.setAttribute('opacity', seg(t, 10.2, 11.2));
      S.s2dp.setAttribute('opacity', seg(t, 11.4, 12.6));
      S.p2.setAttribute('opacity', seg(t, 11.8, 13.0));
    }

    // Scene 3 animations (16..24s)
    if (vis[2]) {
      S.s3top.setAttribute('opacity', seg(t, 16.2, 17.2));
      S.s3cards.forEach(function (cg, k) {
        var p = seg(t, 17.3 + k * 1.1, 18.3 + k * 1.1);
        cg.setAttribute('opacity', p);
        cg.setAttribute('transform', 'translate(0,' + ((1 - p) * 10).toFixed(1) + ')');
      });
      S.p3.setAttribute('opacity', seg(t, 19.8, 21.0));
    }

    // Scene 4 animations (24..33s)
    if (vis[3]) {
      S.bars.forEach(function (row, k) {
        var p1 = seg(t, 24.4 + k * 1.0, 25.6 + k * 1.0);
        var p2 = seg(t, 24.8 + k * 1.0, 26.0 + k * 1.0);
        row.b1.setAttribute('width', (row.w1 * p1).toFixed(1));
        row.l1.setAttribute('opacity', seg(t, 25.2 + k * 1.0, 26.0 + k * 1.0));
        row.b2.setAttribute('width', (row.w2 * p2).toFixed(1));
        row.l2.setAttribute('opacity', seg(t, 25.6 + k * 1.0, 26.4 + k * 1.0));
      });
      S.p4.setAttribute('opacity', seg(t, 28.0, 29.4));
    }

    // Scene 5 animations (33..40s)
    if (vis[4]) {
      S.s5b.forEach(function (bg, k) {
        bg.setAttribute('opacity', seg(t, 33.2 + k * 0.5, 34.0 + k * 0.5));
      });
      S.s5card.setAttribute('opacity', seg(t, 34.4, 35.6));
    }
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 30.0
  });
})();
