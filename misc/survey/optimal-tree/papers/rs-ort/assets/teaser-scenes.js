// =====================================================================
// teaser-scenes.js — Heredia, Chumpitaz-Flores, Hua, RS-ORT: A Reduced-Space
// Branch-and-Bound Algorithm for Optimal Regression Trees (arXiv:2510.23901),
// unofficial explainer. Player: ../../../assets/teaser-engine.js.
// Scene 1: Bottlenecks of existing methods (full-space MIQP & binarized OSRT; Theorem 1).
// Scene 2: Two-stage reformulation & reduced-space BB (branching only on m, parallel Q_i).
// Scene 3: Three regression bound-tightening techniques (closed-form c_t, empirical b_t, depth-1 CART).
// Scene 4: Real benchmark results on 10 continuous datasets (Table 1).
// Scene 5: Takeaway + title card.
// Colours: orange = existing MIQP/OSRT limits; blue = RS-ORT mechanisms & results.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '連続特徴量の最適回帰木では、<span class="A">全空間 MIQP</span> はデータ数で変数が膨らみ、<span class="A">OSRT</span> は二値化で精度やメモリに制約が出る。', en: '' },
    { ja: '<span class="B">RS-ORT</span> は二段階最適化へ書き換え、木構造変数だけで分枝し、第 2 段階をデータごとに並列分解する。', en: '' },
    { ja: '<span class="B">閉形式の葉予測</span>・<span class="B">観測値でのしきい値二分割</span>・<span class="B">深さ 1 の CART 厳密評価</span>で、最適性を保ったまま探索を絞る。', en: '' },
    { ja: '連続 10 データ（深さ 2・制限 4 時間）で <span class="B">8 データの最適性を証明</span>し、200 万行超でも既存手法を上回った。', en: '' },
    { ja: 'データ数に依存しない縮約空間の分枝限定法と 3 つの限界引き締めにより、二値化なしで大規模な最適回帰木を学習する。', en: '' }
  ];

  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 636;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: bottlenecks of existing methods =====
    var g1 = S.g[0];
    // Top card: Full-space MIQP
    el('rect', { x: 64, y: 66, width: 524, height: 170, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, g1);
    t2(g1, 88, 100, '全空間 MIQP（Bertsimas & Dunn）', '', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    t2(g1, 88, 130, '各データの葉割当て変数 z_it がデータ数 n とともに膨張', '', { 'font-size': 15, fill: C.ink });
    S.s1barMIQP = el('rect', { x: 88, y: 148, width: 0, height: 24, rx: 4, fill: C.a }, g1);
    t2(g1, 88, 206, '10 データ中 最適性証明は 2 件のみ（Household は OoM）', '', { 'font-size': 15, 'font-weight': 600, fill: C.a });

    // Bottom card: Binarized DP (OSRT)
    el('rect', { x: 64, y: 262, width: 524, height: 174, rx: 12, fill: '#F2F4F7', stroke: C.a, 'stroke-width': 2 }, g1);
    t2(g1, 88, 296, '二値化前提の DP（OSRT）', '', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    t2(g1, 88, 326, '粗い二値化は最適性を損ねて木が深くなり、', '', { 'font-size': 15, fill: C.ink });
    t2(g1, 88, 352, '細かい二値化は列数が膨らんでメモリや時間を使い切る', '', { 'font-size': 15, fill: C.ink });
    S.s1barOSRT = el('rect', { x: 88, y: 370, width: 0, height: 24, rx: 4, fill: '#EA580C' }, g1);
    t2(g1, 88, 420, '連続 10 データ中 5 件で OoM または TOWT', '', { 'font-size': 15, 'font-weight': 600, fill: C.a });

    // Right column: Theorem 1 bound
    var p1 = S.p1 = el('g', {}, g1);
    el('rect', { x: PX, y: 86, width: 288, height: 164, rx: 12, fill: '#FCEBDF' }, p1);
    t2(p1, PX + 144, 120, '探索空間の組合せ爆発', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    t2(p1, PX + 144, 174, '1.39 × 10¹¹', '', { 'font-size': 36, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    t2(p1, PX + 144, 206, 'Concrete（n=1,030, P=8）', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    t2(p1, PX + 144, 230, '深さ 2 でも構造上界が 10¹¹ 超', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    t2(p1, PX, 294, '本論文の目標', '', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    t2(p1, PX, 328, '連続特徴量を二値化せずに', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 356, '数百万行規模まで厳密に解く', '', { 'font-size': 15.5, fill: C.ink });
    t2(g1, 936, 514, '模式図（数値は論文 Theorem 1・Table 1）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 2: two-stage & reduced-space BB =====
    var g2 = S.g[1];
    // Stage 1 box
    el('rect', { x: 64, y: 68, width: 520, height: 128, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 2.2 }, g2);
    t2(g2, 88, 102, '第 1 段階：木構造変数 m = (a, b, d) のみで分枝', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(g2, 88, 134, '分枝空間の次元は深さ D と特徴量数 P だけで決まる', '', { 'font-size': 15, fill: C.ink });
    t2(g2, 88, 166, '訓練データ数 n が増えても分枝空間は膨らまない', '', { 'font-size': 15, 'font-weight': 600, fill: C.b });

    // Arrows down
    S.s2arrows = el('g', {}, g2);
    [164, 324, 484].forEach(function (ax) {
      el('line', { x1: ax, y1: 196, x2: ax, y2: 244, stroke: C.b, 'stroke-width': 2.5 }, S.s2arrows);
      el('polygon', { points: (ax - 6) + ',238 ' + ax + ',250 ' + (ax + 6) + ',238', fill: C.b }, S.s2arrows);
    });

    // Stage 2 parallel blocks
    var qData = [
      ['Q₁(m)', 'データ 1', 76],
      ['Q₂(m)', 'データ 2', 246],
      ['… Qₙ(m)', 'データ n', 416]
    ];
    S.s2qs = qData.map(function (q) {
      var g = el('g', {}, g2);
      el('rect', { x: q[2], y: 254, width: 152, height: 102, rx: 10, fill: '#FFFFFF', stroke: C.b, 'stroke-width': 1.8 }, g);
      t2(g, q[2] + 76, 294, q[0], '', { 'font-size': 18, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
      t2(g, q[2] + 76, 324, q[1], '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
      t2(g, q[2] + 76, 344, '独立に評価', '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });
      return g;
    });

    // Bottom banner
    S.s2bot = el('g', {}, g2);
    el('rect', { x: 64, y: 382, width: 520, height: 68, rx: 10, fill: '#F2F4F7', stroke: C.gray, 'stroke-width': 1.5 }, S.s2bot);
    t2(S.s2bot, 324, 412, '非予見性制約の緩和で下界 β(M) を並列計算', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    t2(S.s2bot, 324, 436, '実行可能解で上界 α(M) を更新 → lim α_t = lim β_t = f*', '', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });

    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 126, '縮約空間 BB の利点', '', { 'font-size': 19.5, 'font-weight': 650, fill: C.b });
    t2(p2, PX, 178, '・探索次元が n に依存しない', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 212, '・第 2 段階に二値・連続が', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 238, '　混在しても収束を保証', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 282, '・Julia 分散ワーカーで', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 308, '　40〜1,000 コアへ容易に並列化', '', { 'font-size': 15.5, 'font-weight': 600, fill: C.b });
    t2(g2, 936, 514, '論文 3 節・Theorem 2 にもとづく模式図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 3: three bound-tightening techniques =====
    var g3 = S.g[2];
    var cards = [
      { y: 66, title: '1. 葉予測値 c_t の陰変数化（Theorem 3）', l1: 'ルーティング確定後は平均値 c_t* = mean(y_i) が一意に最適', l2: '→ |T_L| 個の連続変数を分枝対象から完全に除外' },
      { y: 196, title: '2. しきい値 b_t の経験的離散化', l1: '観測値の間は同じ分割 → 候補を観測値 {x_ij} に損失なく限定', l2: '→ 区間内の中央インデックス b̂ で二分割し有限回へ帰着' },
      { y: 326, title: '3. 深さ 1 末端部分木の厳密評価', l1: '祖父ノード確定で親ノード P のデータ集合 (X_P, Y_P) が固定', l2: '→ 深さ 1 の CART で最適分岐を即決し、下位の分枝を刈り込む' }
    ];
    S.s3cards = cards.map(function (c) {
      var g = el('g', {}, g3);
      el('rect', { x: 64, y: c.y, width: 526, height: 112, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, g);
      t2(g, 86, c.y + 32, c.title, '', { 'font-size': 16.5, 'font-weight': 700, fill: C.b });
      t2(g, 86, c.y + 64, c.l1, '', { 'font-size': 14.5, fill: C.ink });
      t2(g, 86, c.y + 92, c.l2, '', { 'font-size': 14.5, 'font-weight': 600, fill: C.ink });
      return g;
    });

    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 128, '分枝の優先順位（付録 C）', '', { 'font-size': 18.5, 'font-weight': 650, fill: C.b });
    el('rect', { x: PX, y: 152, width: 280, height: 222, rx: 12, fill: '#F2F4F7' }, p3);
    t2(p3, PX + 20, 192, '① 分岐有無 d', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    t2(p3, PX + 36, 218, '木の骨格を先に確定', '', { 'font-size': 14, fill: C.muted });
    t2(p3, PX + 20, 260, '② 分岐特徴量 a', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    t2(p3, PX + 36, 286, '根に近いノードを優先', '', { 'font-size': 14, fill: C.muted });
    t2(p3, PX + 20, 328, '③ しきい値 b', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    t2(p3, PX + 36, 354, '重みつき区間幅最大を選択', '', { 'font-size': 14, fill: C.muted });
    t2(p3, PX, 412, '※ c は分枝から除外', '', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    t2(g3, 936, 514, '論文 4 節・付録 C にもとづく模式図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 4: real benchmark results (Table 1) =====
    var g4 = S.g[3];
    t2(g4, 68, 76, '連続 10 データでの最適性証明数（Gap < 0.01%、制限 4 時間）', '', { 'font-size': 16.5, 'font-weight': 650, fill: C.ink });
    var pBars = [
      ['RS-ORT', 8, 126, C.b, '8 / 10 データ'],
      ['OSRT', 5, 174, '#64748B', '5 / 10（残り 5 件は OoM / TOWT）'],
      ['Bertsimas MIQP', 2, 222, C.a, '2 / 10（残り 8 件は未収束 / OoM）']
    ];
    S.s4prov = pBars.map(function (b, i) {
      t2(g4, 210, b[2] + 6, b[0], '', { 'font-size': 15, 'font-weight': 650, fill: i === 0 ? C.b : C.ink, 'text-anchor': 'end' });
      var w = 220 * b[1] / 10;
      var r = el('rect', { x: 222, y: b[2] - 14, width: 0, height: 28, rx: 4, fill: b[3] }, g4);
      var l = t2(g4, 222 + w + 10, b[2] + 6, b[4], '', { 'font-size': 14.5, 'font-weight': 650, fill: b[3] });
      return { r: r, l: l, w: w, t0: 24.5 + i * 0.5 };
    });

    t2(g4, 68, 290, '大規模データでのテスト RMSE（深さ 2、論文 Table 1）', '', { 'font-size': 16.5, 'font-weight': 650, fill: C.ink });
    // Two highlight cards side-by-side in left area
    S.s4cards = el('g', {}, g4);
    el('rect', { x: 68, y: 312, width: 256, height: 146, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, S.s4cards);
    t2(S.s4cards, 88, 342, 'Steel Industry（35,040 行）', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(S.s4cards, 88, 376, 'RS-ORT：7.61（1,980 秒で証明）', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.b });
    t2(S.s4cards, 88, 404, 'CART / MIQP：8.33', '', { 'font-size': 14.5, fill: C.ink });
    t2(S.s4cards, 88, 432, 'OSRT：OoM（メモリ不足）', '', { 'font-size': 14.5, fill: C.a });

    el('rect', { x: 342, y: 312, width: 256, height: 146, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, S.s4cards);
    t2(S.s4cards, 362, 342, 'Household（2,049,280 行）', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(S.s4cards, 362, 376, 'RS-ORT：0.29（Gap 33.47%）', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.b });
    t2(S.s4cards, 362, 404, 'CART：0.30', '', { 'font-size': 14.5, fill: C.ink });
    t2(S.s4cards, 362, 432, 'MIQP：OoM ／ OSRT：TOWT', '', { 'font-size': 14.5, fill: C.a });

    var p4 = S.p4 = el('g', {}, g4);
    el('rect', { x: PX, y: 96, width: 288, height: 152, rx: 12, fill: C.bsoft }, p4);
    t2(p4, PX + 144, 134, '最大規模の連続データ', '', { 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    t2(p4, PX + 144, 192, '200 万行超', '', { 'font-size': 42, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(p4, PX + 144, 224, '二値化なしで 4 時間以内に学習', '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });

    el('rect', { x: PX, y: 274, width: 288, height: 184, rx: 12, fill: '#F2F4F7' }, p4);
    t2(p4, PX + 144, 308, '二値化 OSRT（深さ 2〜5）と比較', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    t2(p4, PX + 144, 344, '深さ 2 の RS-ORT が', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    t2(p4, PX + 144, 372, 'Insurance・Airfoil・Household で', '', { 'font-size': 14.5, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    t2(p4, PX + 144, 400, 'テスト RMSE を上回る', '', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    t2(p4, PX + 144, 434, '（Household は半分未満）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    t2(g4, 936, 514, '論文 Table 1・5.2 節の報告値から作図（RS-ORT は 40〜1,000 コア並列）', '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 5: takeaway + title card =====
    var g5 = S.g[4];
    el('rect', { x: 120, y: 44, width: 330, height: 66, rx: 12, fill: C.bsoft }, g5);
    t2(g5, 285, 72, '分枝空間の設計', '', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
    t2(g5, 285, 98, '木構造変数のみ（n に非依存）', '', { 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });

    el('rect', { x: 510, y: 44, width: 330, height: 66, rx: 12, fill: C.bsoft }, g5);
    t2(g5, 675, 72, '連続 10 データの実験（深さ 2）', '', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
    t2(g5, 675, 98, '8 データ証明・200 万行超に対応', '', { 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });

    el('text', { x: 480, y: 168, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.2 }, g5).textContent = 'ARXIV:2510.23901 · 2025';
    el('text', { x: 480, y: 218, 'font-size': 28, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'RS-ORT: A Reduced-Space Branch-and-Bound';
    el('text', { x: 480, y: 256, 'font-size': 28, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Algorithm for Optimal Regression Trees';
    t2(g5, 480, 304, '縮約空間の分枝限定法による最適回帰木の学習', '', { 'font-size': 17, fill: C.muted, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 358, 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Cristobal Heredia Galleguillos, Pedro Chumpitaz-Flores, Kaixun Hua';
    el('text', { x: 480, y: 396, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'University of South Florida · arxiv.org/abs/2510.23901';
    t2(g5, 480, 468, '非公式の解説（著者によるものではありません）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });

    // scene 1
    S.s1barMIQP.setAttribute('width', 420 * seg(t, 0.8, 2.2));
    S.s1barOSRT.setAttribute('width', 360 * seg(t, 2.4, 3.8));
    S.p1.setAttribute('opacity', seg(t, 1.5, 2.4));

    // scene 2
    S.s2arrows.setAttribute('opacity', seg(t, 8.8, 9.6));
    S.s2qs.forEach(function (q, i) {
      q.setAttribute('opacity', seg(t, 9.2 + i * 0.4, 9.9 + i * 0.4));
    });
    S.s2bot.setAttribute('opacity', seg(t, 10.8, 11.6));
    S.p2.setAttribute('opacity', seg(t, 9.6, 10.4));

    // scene 3
    S.s3cards.forEach(function (c, i) {
      c.setAttribute('opacity', seg(t, 16.5 + i * 0.9, 17.3 + i * 0.9));
    });
    S.p3.setAttribute('opacity', seg(t, 18.5, 19.4));

    // scene 4
    S.s4prov.forEach(function (b) {
      var s = seg(t, b.t0, b.t0 + 0.8);
      b.r.setAttribute('width', b.w * s);
      b.l.setAttribute('opacity', seg(t, b.t0 + 0.55, b.t0 + 0.95));
    });
    S.s4cards.setAttribute('opacity', seg(t, 26.6, 27.5));
    S.p4.setAttribute('opacity', seg(t, 27.8, 28.7));
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 30
  });
})();
