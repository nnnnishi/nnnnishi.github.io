// =====================================================================
// teaser-scenes.js — A. Behrouz, M. Lécuyer, C. Rudin, M. Seltzer,
// Fast Optimization of Weighted Sparse Decision Trees for use in
// Optimal Treatment Regimes and Optimal Policy Design
// (arXiv:2210.06825v2, 2022), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: Policy design needs real-valued sample weights (IPW / cost) (模式図).
// Scene 2: Direct weighted inner product slows GOSDTwG by 1-2 orders of magnitude (Fig 1 data).
// Scene 3: Data duplication & weighted sampling restore unweighted bitvector ops (模式図).
// Scene 4: Real runtime comparison on FICO (Fig 1 Machine 1 LaTeX coordinates).
// Scene 5: Takeaway badges + title card.
// Colours: orange = direct weighted inner product / slowdown;
//          blue   = data duplication / weighted sampling / bitvector speedup.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg, ease = H.ease;

  var CAPTIONS = [
    { ja: '治療方針や方策の設計には逆傾向スコアなどの<span class="A">実数値の標本重み</span>が必要になる。', en: '' },
    { ja: '高速な最適木に重みをそのまま入れると内積計算が要り、<span class="A">実行時間が 1〜2 桁遅くなる</span>。', en: '' },
    { ja: '<span class="B">データ複製</span>と<span class="B">重みつきサンプリング</span>で無重みデータへ変換し、ビットベクトル演算を活かす。', en: '' },
    { ja: 'FICO データの比較では、複製倍率が 100 倍未満なら<span class="B">データ複製が直接法より最大 2 桁速い</span>。', en: '' },
    { ja: '誤差上界を保ちながら高速に重みつき疎決定木を最適化でき、解釈可能な治療方針木を得られる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 655;
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sub(s) { return '<tspan baseline-shift="sub" font-size="11">' + s + '</tspan>'; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: Policy design requires real-valued sample weights (schematic) =====
    var g1 = S.g[0];
    t2(g1, 60, 84, '方策設計・最適治療方針における重みつき訓練データ', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });

    var samples = [
      { y: 112, label: '患者 A（重症・低傾向スコア）', w: 'w₁ = 4.82', bar: 210, note: '誤分類コスト大', col: C.a, bg: '#FCEBDF' },
      { y: 204, label: '患者 B（中等症・標準）',       w: 'w₂ = 1.95', bar: 92,  note: '中程度の重み',   col: C.ink, bg: '#F2F4F7' },
      { y: 296, label: '患者 C（軽症・高傾向スコア）', w: 'w₃ = 0.64', bar: 36,  note: '重み小',         col: C.ink, bg: '#F2F4F7' }
    ];
    S.s1cards = samples.map(function (sp) {
      var cg = el('g', {}, g1);
      el('rect', { x: 60, y: sp.y, width: 540, height: 76, rx: 12, fill: sp.bg, stroke: sp.col === C.a ? C.a : '#CBD2DC', 'stroke-width': sp.col === C.a ? 2 : 1.4 }, cg);
      t2(cg, 82, sp.y + 30, sp.label, '', { 'font-size': 15, 'font-weight': 650, fill: sp.col });
      t2(cg, 82, sp.y + 56, sp.w, '', { 'font-size': 15, 'font-weight': 700, fill: C.a });
      el('rect', { x: 212, y: sp.y + 42, width: sp.bar, height: 16, rx: 4, fill: C.a, opacity: sp.col === C.a ? 0.95 : 0.55 }, cg);
      t2(cg, 580, sp.y + 55, sp.note, '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
      return cg;
    });

    S.s1eq = el('g', {}, g1);
    el('rect', { x: 60, y: 392, width: 540, height: 78, rx: 12, fill: '#16202E' }, S.s1eq);
    t2(S.s1eq, 330, 424, 'L' + sub('w') + '(t) = (1 / Σwᵢ) Σ 1[yᵢ ≠ ŷᵢ] · wᵢ ＋ λ H' + sub('t'), '', { 'font-size': 16, 'font-weight': 650, fill: '#FFFFFF', 'text-anchor': 'middle' });
    t2(S.s1eq, 330, 452, '既存の高速な最適決定木は全標本が等重み（wᵢ = 1）を前提としていた', '', { 'font-size': 14, fill: '#CBD5E1', 'text-anchor': 'middle' });

    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 140, 'なぜ重みが要るか', '', { 'font-size': 19, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 182, '観察データから治療方針や', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 210, '方策を学ぶには、標本ごとの', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 238, '逆傾向スコアや誤分類コストを', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 266, '実数値の重みで入れる要がある。', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 316, '損失が離散値をとらなくなるため', '', { 'font-size': 15, fill: C.muted });
    t2(p1, PX, 342, '従来の高速手法にそのまま', '', { 'font-size': 15, fill: C.muted });
    t2(p1, PX, 368, '組み込めない。', '', { 'font-size': 15, fill: C.muted });
    t2(g1, 940, 518, '模式図（論文 1・3.1 節の問題設定）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: Direct inner product slows down by 1-2 orders of magnitude =====
    var g2 = S.g[1];
    t2(g2, 60, 86, 'FICO データでの計算時間比較（論文 Figure 1・q = 0% の測定値）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });

    // Unweighted bitvector bar
    t2(g2, 60, 148, '無重みビットベクトル演算（データ複製 q = 0%、計算機 1）', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    el('rect', { x: 60, y: 162, width: 540, height: 46, rx: 8, fill: '#E7EEFC' }, g2);
    S.bar2fast = el('rect', { x: 60, y: 162, width: 0, height: 46, rx: 8, fill: C.b }, g2);
    S.txt2fast = t2(g2, 92, 192, '7.92 秒', '', { 'font-size': 20, 'font-weight': 700, fill: C.b });

    // Direct weighted inner product bar
    t2(g2, 60, 250, '直接法の重みベクトル内積 w · I（計算機 1）', '', { 'font-size': 16, 'font-weight': 700, fill: C.a });
    el('rect', { x: 60, y: 264, width: 540, height: 46, rx: 8, fill: '#FCEBDF' }, g2);
    S.bar2slow = el('rect', { x: 60, y: 264, width: 0, height: 46, rx: 8, fill: C.a }, g2);
    S.txt2slow = t2(g2, 586, 294, '1,134.83 秒', '', { 'font-size': 20, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'end' });

    S.big2 = el('g', {}, g2);
    el('rect', { x: 60, y: 344, width: 540, height: 126, rx: 14, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, S.big2);
    t2(S.big2, 330, 392, '1〜2 桁の低速化', '', { 'font-size': 32, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    t2(S.big2, 330, 428, '計算機 1：1,134.83 秒 対 7.92 秒 ／ 計算機 2：1,985.95 秒 対 14.80 秒', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    t2(S.big2, 330, 452, '探索中に目的関数評価を反復するため、内積計算の負荷が積み上がる', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 144, 'ボトルネックの正体', '', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    t2(p2, PX, 184, '無重み GOSDTwG は', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 212, 'ビット演算で誤分類数を', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 240, '一括集計できる。', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 288, '重みを直接掛けると', '', { 'font-size': 16, fill: C.a });
    t2(p2, PX, 316, '実数ベクトルの内積に変わり、', '', { 'font-size': 16, fill: C.a });
    t2(p2, PX, 344, '大規模データで重くなる。', '', { 'font-size': 16, fill: C.a });
    t2(g2, 940, 518, '論文 Figure 1 の LaTeX 測定値から作図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: Data Duplication & Weighted Sampling (schematic) =====
    var g3 = S.g[2];
    t2(g3, 60, 82, '前処理で無重みデータへ変換し、ビットベクトル演算を取り戻す', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });

    // Top method: Data Duplication
    S.s3top = el('g', {}, g3);
    el('rect', { x: 60, y: 106, width: 540, height: 162, rx: 12, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 1.8 }, S.s3top);
    t2(S.s3top, 84, 136, '手法 2：データ複製（Data Duplication）', '', { 'font-size': 16.5, 'font-weight': 700, fill: C.b });
    t2(S.s3top, 84, 166, '重みを正規化・p 倍して整数 w̃ᵢ へ丸め、標本 xᵢ を w̃ᵢ 回複製する', '', { 'font-size': 14.5, fill: C.ink });
    // Toy duplication pills
    el('rect', { x: 84, y: 184, width: 112, height: 32, rx: 6, fill: '#FFFFFF', stroke: C.a, 'stroke-width': 1.4 }, S.s3top);
    t2(S.s3top, 140, 205, 'x₁（w=3.1）', '', { 'font-size': 14, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    t2(S.s3top, 214, 206, '→', '', { 'font-size': 18, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    S.s3dups = [0, 1, 2].map(function (k) {
      var dg = el('g', {}, S.s3top);
      el('rect', { x: 236 + k * 74, y: 184, width: 64, height: 32, rx: 6, fill: C.b }, dg);
      t2(dg, 268 + k * 74, 205, 'x₁', '', { 'font-size': 14, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });
      return dg;
    });
    t2(S.s3top, 472, 205, '×3（無重み）', '', { 'font-size': 14, 'font-weight': 650, fill: C.b });
    t2(S.s3top, 84, 248, '・丸め誤差に対する最適値の差の上界を保証（Theorem 2）', '', { 'font-size': 14, fill: C.ink });

    // Bottom method: Weighted Sampling
    S.s3bot = el('g', {}, g3);
    el('rect', { x: 60, y: 288, width: 540, height: 162, rx: 12, fill: '#FFFFFF', stroke: C.b, 'stroke-width': 1.6 }, S.s3bot);
    t2(S.s3bot, 84, 318, '手法 3：重みつきサンプリング（Weighted Sampling）', '', { 'font-size': 16.5, 'font-weight': 700, fill: C.b });
    t2(S.s3bot, 84, 348, '重み比が大きい大規模データ向けに確率 wᵢ / Σwⱼ で S = rN 点抽出', '', { 'font-size': 14.5, fill: C.ink });
    el('rect', { x: 84, y: 368, width: 492, height: 34, rx: 8, fill: '#F2F4F7' }, S.s3bot);
    t2(S.s3bot, 330, 390, '不偏推定 E[L̃] = L_w ／ 抽出後はいずれも任意の無重み最適木解法へ渡せる', '', { 'font-size': 14, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    t2(S.s3bot, 84, 430, '・Hoeffding 不等式による偏差確率の上界を導出（Theorem 3）', '', { 'font-size': 14, fill: C.ink });

    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 138, 'なぜ複製で速いか', '', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 178, 'データ複製は標本数を', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX, 206, '増やすが、ビットベクトル', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX, 234, '演算は標本数に対して', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX, 262, '劣線形にしか増えない。', '', { 'font-size': 16, fill: C.b });
    t2(p3, PX, 312, '重みの最大・最小比が', '', { 'font-size': 15, fill: C.muted });
    t2(p3, PX, 338, '極端に大きい場合は', '', { 'font-size': 15, fill: C.muted });
    t2(p3, PX, 364, '確率サンプリングで対応する。', '', { 'font-size': 15, fill: C.muted });
    t2(g3, 940, 518, '模式図（論文 3.2 節の手法）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Real runtime data on FICO (Machine 1, Fig 1 LaTeX coords) =====
    var g4 = S.g[3];
    t2(g4, 60, 80, 'FICO データでの学習時間（計算機 1・論文 Figure 1 の測定値）', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });

    // Plot area: x 116..596 (width 480, log10(q) 1..4 -> 160/dec), y 112..424 (height 312, log10(t) 0.7..3.4 -> 115.56/dec)
    el('rect', { x: 116, y: 112, width: 480, height: 312, fill: '#FAFBFC', stroke: '#CBD2DC', 'stroke-width': 1.4 }, g4);
    // Horizontal grid: 10(1.0)->389.3, 100(2.0)->273.8, 1000(3.0)->158.2
    [389.3, 273.8, 158.2].forEach(function (gy) {
      el('line', { x1: 116, y1: gy, x2: 596, y2: gy, stroke: '#E5E9F0', 'stroke-dasharray': '4 3' }, g4);
    });
    // Vertical grid: 100->276, 1000->436
    [276, 436].forEach(function (gx) {
      el('line', { x1: gx, y1: 112, x2: gx, y2: 424, stroke: '#E5E9F0', 'stroke-dasharray': '4 3' }, g4);
    });

    t2(g4, 104, 394, '10¹', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    t2(g4, 104, 278, '10²', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    t2(g4, 104, 163, '10³', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    t2(g4, 116, 448, '10%', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    t2(g4, 276, 448, '100%', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    t2(g4, 436, 448, '1,000%', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    t2(g4, 596, 448, '10,000%', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    t2(g4, 356, 476, '追加複製割合 q（%）', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });

    function px4(q) { return 116 + 160 * (Math.log10(q) - 1); }
    function py4(t) { return 424 - 115.56 * (Math.log10(t) - 0.7); }

    var directPts = [[10,1133.56],[20,1102.95],[50,1138.19],[100,1136.62],[200,1136],[1000,1137],[2000,1139],[4000,1137],[6000,1138],[10000,1138]];
    var dupPts    = [[10,8.072],[20,8.9],[50,13.26],[100,18.6],[200,31],[1000,117],[2000,233],[4000,507],[6000,754],[10000,1229]];

    S.s4dirLine = el('polyline', {
      fill: 'none', stroke: C.a, 'stroke-width': 3,
      points: directPts.map(function (p) { return px4(p[0]).toFixed(1) + ',' + py4(p[1]).toFixed(1); }).join(' ')
    }, g4);
    S.s4dupLine = el('polyline', {
      fill: 'none', stroke: C.b, 'stroke-width': 3.2,
      points: dupPts.map(function (p) { return px4(p[0]).toFixed(1) + ',' + py4(p[1]).toFixed(1); }).join(' ')
    }, g4);

    S.s4dirDots = directPts.map(function (p) {
      return el('circle', { cx: px4(p[0]).toFixed(1), cy: py4(p[1]).toFixed(1), r: 5, fill: C.a }, g4);
    });
    S.s4dupDots = dupPts.map(function (p) {
      return el('rect', { x: (px4(p[0]) - 4.5).toFixed(1), y: (py4(p[1]) - 4.5).toFixed(1), width: 9, height: 9, rx: 1.5, fill: C.b }, g4);
    });

    S.s4lblDir = t2(g4, 128, 136, '直接法（約 1,103〜1,139 秒で横ばい）', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.a });
    S.s4lblDup = t2(g4, 286, 398, 'データ複製（8.1 秒 → 18.6 秒 → 117 秒）', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.b });

    var p4 = S.p4 = el('g', {}, g4);
    el('rect', { x: PX, y: 112, width: 280, height: 102, rx: 12, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 1.6 }, p4);
    t2(p4, PX + 18, 140, 'データ複製（q = 100%・2倍）', '', { 'font-size': 14, fill: C.b, 'font-weight': 650 });
    t2(p4, PX + 18, 178, '18.6 秒', '', { 'font-size': 30, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 18, 202, '直接法（1,137 秒）の約 1/61', '', { 'font-size': 14, fill: C.ink });

    el('rect', { x: PX, y: 228, width: 280, height: 102, rx: 12, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 1.6 }, p4);
    t2(p4, PX + 18, 256, '高速性の目安（論文 4.3 節）', '', { 'font-size': 14, fill: C.b, 'font-weight': 650 });
    t2(p4, PX + 18, 294, '100 倍未満', '', { 'font-size': 28, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 18, 318, '複製倍率が 100 倍未満なら有利', '', { 'font-size': 14, fill: C.ink });

    el('rect', { x: PX, y: 344, width: 280, height: 96, rx: 12, fill: '#F2F4F7', stroke: '#CBD2DC', 'stroke-width': 1.4 }, p4);
    t2(p4, PX + 18, 372, '7 つの実データでの比較', '', { 'font-size': 14, 'font-weight': 700, fill: C.ink });
    t2(p4, PX + 18, 398, 'CART・DL8.5・GBDT と比較し', '', { 'font-size': 14.5, fill: C.ink });
    t2(p4, PX + 18, 422, '疎さと精度で優位に立つ', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.b });

    t2(g4, 940, 518, '論文 Figure 1 の LaTeX 測定値・4.3 節より作図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: Takeaway + Title card =====
    var g5 = S.g[4];
    var badges = [
      { x: 60,  w: 266, t1: '直接法＋重みつき下界', t2: '参照モデルとの誤差上界' },
      { x: 347, w: 266, t1: 'データ複製・抽出',     t2: '最大 2 桁速くビット演算維持' },
      { x: 634, w: 266, t1: '治療方針への応用',     t2: 'Lalonde で深さ 3 の方針木' }
    ];
    badges.forEach(function (b) {
      el('rect', { x: b.x, y: 44, width: b.w, height: 68, rx: 12, fill: C.bsoft }, g5);
      t2(g5, b.x + b.w / 2, 72, b.t1, '', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
      t2(g5, b.x + b.w / 2, 98, b.t2, '', { 'font-size': 16, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 164, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g5).textContent = 'ARXIV:2210.06825 · 2022';
    el('text', { x: 480, y: 212, 'font-size': 24, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Fast Optimization of Weighted Sparse Decision Trees';
    el('text', { x: 480, y: 248, 'font-size': 24, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'for use in Optimal Treatment Regimes and Optimal Policy Design';
    t2(g5, 480, 294, '最適治療方針と最適方策設計に向けた重みつき疎決定木の高速最適化', '', { 'font-size': 17, fill: C.muted, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 348, 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Ali Behrouz, Mathias Lécuyer, Cynthia Rudin, Margo Seltzer（UBC / Duke）';
    el('text', { x: 480, y: 396, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'arxiv.org/abs/2210.06825';
    t2(g5, 480, 466, '非公式の解説（著者によるものではありません）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
    // Scene 1
    S.s1cards.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 0.7 + i * 0.8, 1.4 + i * 0.8)); });
    S.s1eq.setAttribute('opacity', seg(t, 3.2, 4.0));
    S.p1.setAttribute('opacity', seg(t, 2.4, 3.2));

    // Scene 2
    S.bar2fast.setAttribute('width', 22 * ease(seg(t, 8.6, 9.6)));
    S.txt2fast.setAttribute('opacity', seg(t, 9.1, 9.7));
    S.bar2slow.setAttribute('width', 540 * ease(seg(t, 9.8, 11.4)));
    S.txt2slow.setAttribute('opacity', seg(t, 10.6, 11.4));
    S.big2.setAttribute('opacity', seg(t, 11.6, 12.4));
    S.p2.setAttribute('opacity', seg(t, 11.2, 12.0));

    // Scene 3
    S.s3top.setAttribute('opacity', seg(t, 16.4, 17.2));
    S.s3dups.forEach(function (d, i) { d.setAttribute('opacity', seg(t, 17.3 + i * 0.4, 17.8 + i * 0.4)); });
    S.s3bot.setAttribute('opacity', seg(t, 19.0, 20.0));
    S.p3.setAttribute('opacity', seg(t, 17.6, 18.6));

    // Scene 4
    S.s4dirLine.setAttribute('opacity', seg(t, 24.4, 25.2));
    S.s4lblDir.setAttribute('opacity', seg(t, 24.8, 25.5));
    S.s4dirDots.forEach(function (d, i) { d.setAttribute('opacity', seg(t, 24.5 + i * 0.14, 24.9 + i * 0.14)); });
    S.s4dupLine.setAttribute('opacity', seg(t, 25.6, 26.6));
    S.s4lblDup.setAttribute('opacity', seg(t, 26.2, 27.0));
    S.s4dupDots.forEach(function (d, i) { d.setAttribute('opacity', seg(t, 25.7 + i * 0.18, 26.1 + i * 0.18)); });
    S.p4.setAttribute('opacity', seg(t, 27.2, 28.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 29.0 });
})();
