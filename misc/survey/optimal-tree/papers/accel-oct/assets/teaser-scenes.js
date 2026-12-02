// =====================================================================
// teaser-scenes.js — Keegan, Forbes, Corry, Abolghasemi, Acceleration Techniques for
// Learning Optimal Classification Trees with Integer Programming (arXiv:2511.18791),
// unofficial explainer. Player: ../../../assets/teaser-engine.js.
// Scene 1: MIP flexibility vs scaling gap (BendOCT: 582/1,620 solved in 1 hour; schematic).
// Scene 2: LBBD strengthened cuts + EQP valid inequalities (worked example from Sec. 5.3).
// Scene 3: Path Bound Cutting Planes (PBCP) using MurTree's D2S subroutine (BNS + BSt).
// Scene 4: Real benchmark results across 33 UCI datasets / 1,620 instances (Sec. 6.3, Table 1).
// Scene 5: Takeaway + title card.
// Colours: orange = unaccelerated BendOCT & MIP limits; blue = acceleration techniques & results.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '<span class="A">混合整数最適化（MIP）</span>は制約を柔軟に書けるが、データ数や深さが増えると最適性の証明が遅い。', en: '' },
    { ja: '<span class="B">LBBD の再導出</span>で末端のカットを強め、ほぼ一致するデータ群（<span class="B">EQP</span>）に正解数の上界を課す。', en: '' },
    { ja: '緩和解の整数経路の先を <span class="B">D2S</span> で厳密に解き、上界と構造を切除平面（<span class="B">PBCP</span>）として返す。', en: '' },
    { ja: '33 データ・1,620 例で、<span class="A">BendOCT</span> の 1 時間分を 12 秒（<span class="B">300 倍</span>）で解き、証明数を 1,173 例へ伸ばした。', en: '' },
    { ja: 'DP 由来の構造的な上界と部分木解法を MIP に組み込み、BendOCT の最適性証明を 300 倍速くし、証明数を 2 倍超に広げた。', en: '' }
  ];

  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: MIP flexibility vs scaling bottleneck (schematic) =====
    var g1 = S.g[0];
    // Top card: DP (fast, restricted)
    el('rect', { x: 64, y: 74, width: 520, height: 152, rx: 12, fill: '#F2F4F7', stroke: C.gray, 'stroke-width': 2 }, g1);
    t2(g1, 88, 108, '動的計画法（DP：OSDT, MurTree など）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    t2(g1, 88, 138, 'データ数に線形で高速（100 万行規模まで対応）', '', { 'font-size': 15, fill: C.ink });
    S.s1barDP = el('rect', { x: 88, y: 156, width: 0, height: 22, rx: 4, fill: '#64748B' }, g1);
    t2(g1, 88, 206, '制約の壁：部分木の独立性が必要で、大域制約を書きにくい', '', { 'font-size': 14.5, fill: C.muted });

    // Bottom card: MIP (flexible, slow)
    el('rect', { x: 64, y: 256, width: 520, height: 184, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, g1);
    t2(g1, 88, 290, '混合整数最適化（MIP：BendOCT など）', '', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    t2(g1, 88, 320, '任意の線形目的・大域制約を柔軟に表現できるが…', '', { 'font-size': 15, fill: C.ink });
    S.s1barMIP = el('rect', { x: 88, y: 340, width: 0, height: 26, rx: 4, fill: C.a }, g1);
    S.s1labMIP = t2(g1, 88, 398, '1,620 例のベンチマーク（制限 1 時間）：582 例のみ証明', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.a });
    t2(g1, 88, 424, '残り 1,038 例は時間切れ（segmentation 等は 0 / 60）', '', { 'font-size': 14, fill: C.muted });

    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 146, '本論文の狙い', '', { 'font-size': 20, 'font-weight': 650, fill: C.a });
    t2(p1, PX, 196, 'DP が探索を速める仕組みを', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 224, '整数計画法の道具へ翻訳する', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 274, '・論理ベースのカット強化', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 304, '・等価点の妥当不等式（EQP）', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 334, '・深さ 2 部分木の切除平面', '', { 'font-size': 15.5, fill: C.ink });
    t2(g1, 936, 514, '模式図（582 / 1,620 は論文 6.3 節の実験結果）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 2: LBBD strengthened cuts + EQP valid inequalities =====
    var g2 = S.g[1];
    // Top block: EQP worked example from Section 5.3
    el('rect', { x: 64, y: 66, width: 520, height: 222, rx: 12, fill: '#fff', stroke: C.b, 'stroke-width': 2 }, g2);
    t2(g2, 86, 98, '等価点・ほぼ等価な点の集合（EQP：論文 5.3 節の例）', '', { 'font-size': 16, 'font-weight': 650, fill: C.b });

    // 3 sample rows
    var rows = [
      ['x₁ = (1, 0, 1)', 'クラス 0', 136],
      ['x₂ = (1, 0, 1)', 'クラス 1', 176],
      ['x₃ = (1, 0, 0)', 'クラス 2', 216]
    ];
    S.eqpRows = rows.map(function (r) {
      var g = el('g', {}, g2);
      el('rect', { x: 86, y: r[2] - 22, width: 280, height: 30, rx: 6, fill: '#F2F4F7' }, g);
      t2(g, 102, r[2] - 2, r[0], '', { 'font-size': 15, 'font-weight': 600, fill: C.ink });
      t2(g, 260, r[2] - 2, r[1], '', { 'font-size': 15, 'font-weight': 600, fill: C.a });
      return g;
    });
    // Highlight box around feature 3
    S.eqpHi = el('rect', { x: 382, y: 116, width: 184, height: 108, rx: 8, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, g2);
    S.eqpHiTxt = el('g', {}, g2);
    t2(S.eqpHiTxt, 474, 146, '分割集合 F* = {3}', '', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(S.eqpHiTxt, 474, 174, '特徴量 3 で分けないと', '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    t2(S.eqpHiTxt, 474, 198, '3 件中 最大 1 件しか', '', { 'font-size': 14, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    t2(S.eqpHiTxt, 474, 218, '正解できない', '', { 'font-size': 14, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    t2(g2, 86, 266, '再帰型連結制約 H_DA^Recursive ＋ グループ選択 G^GS（|F*| ≤ 2）', '', { 'font-size': 14, fill: C.muted });

    // Bottom block: LBBD strengthened Benders cut
    S.lbbdBox = el('g', {}, g2);
    el('rect', { x: 64, y: 312, width: 520, height: 144, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, S.lbbdBox);
    t2(S.lbbdBox, 86, 344, 'LBBD による末端葉の強化ベンダーズカット（EC）', '', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    t2(S.lbbdBox, 86, 378, '兄弟葉 n_s も誤分類なら、親の分岐項に係数 ½ を掛け', '', { 'font-size': 15, fill: C.ink });
    t2(S.lbbdBox, 86, 404, '「兄弟葉へ流す」かつ「兄弟葉が正解予測」を要求する', '', { 'font-size': 15, fill: C.ink });
    t2(S.lbbdBox, 86, 434, '単独では 582 → 649 例に改善（併用時は他手法の邪魔に）', '', { 'font-size': 14, fill: C.muted });

    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 134, '構造から上界を締める', '', { 'font-size': 20, 'font-weight': 650, fill: C.b });
    t2(p2, PX, 186, '・MIP なら「ほぼ等価」な点', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 214, '　（|F*| ≤ 2）まで表現できる', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 262, '・制約分解（DA）で補助変数 β', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 290, '　の整数条件を緩和できる', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 338, '・PBCP が使えない大域制約下でも', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 366, '　EQP と EC で改善できる', '', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    t2(g2, 936, 514, '論文 5.1・5.3 節にもとづく模式図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 3: PBCP with D2S =====
    var g3 = S.g[2];
    // Left tree diagram
    el('rect', { x: 64, y: 204, width: 492, height: 152, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '7 5' }, g3);
    t2(g3, 84, 232, '深さ 2 部分木 D^sub(P)', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(g3, 84, 256, 'MurTree の D2S で', '', { 'font-size': 14, fill: C.b });
    t2(g3, 84, 276, '厳密最適化', '', { 'font-size': 14, fill: C.b });
    el('rect', { x: 64, y: 376, width: 492, height: 60, rx: 10, fill: '#F2F4F7', stroke: C.gray, 'stroke-width': 1.5 }, g3);
    t2(g3, 310, 411, '下流ノード群 D^down(P)（葉を置かなければ relax^P = 0）', '', { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'middle' });

    // Integral path lines (shifted right so edge never touches left label)
    S.p3e1 = el('line', { x1: 310, y1: 86, x2: 390, y2: 146, stroke: C.gray, 'stroke-width': 4 }, g3);
    S.p3e2 = el('line', { x1: 390, y1: 146, x2: 350, y2: 248, stroke: C.gray, 'stroke-width': 4 }, g3);
    el('line', { x1: 310, y1: 86, x2: 235, y2: 146, stroke: C.gray, 'stroke-width': 2 }, g3);
    el('line', { x1: 390, y1: 146, x2: 465, y2: 196, stroke: C.gray, 'stroke-width': 2 }, g3);
    // Nodes on path
    el('circle', { cx: 310, cy: 86, r: 18, fill: C.b }, g3);
    t2(g3, 310, 92, '1', '', { 'font-size': 15, 'font-weight': 700, fill: '#fff', 'text-anchor': 'middle' });
    el('circle', { cx: 390, cy: 146, r: 18, fill: C.b }, g3);
    t2(g3, 390, 152, '3', '', { 'font-size': 15, 'font-weight': 700, fill: '#fff', 'text-anchor': 'middle' });
    t2(g3, 424, 114, '緩和解の整数経路 P', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    t2(g3, 424, 138, '（経路上の b = 1）', '', { 'font-size': 14, fill: C.muted });

    // Depth-2 subtree inside blue zone (centered at x=350)
    S.p3sub = el('g', {}, g3);
    [['350,248', '280,294'], ['350,248', '420,294'], ['280,294', '245,334'], ['280,294', '315,334'], ['420,294', '385,334'], ['420,294', '455,334']].forEach(function (pair) {
      var a = pair[0].split(','), b = pair[1].split(',');
      el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: C.b, 'stroke-width': 2.2 }, S.p3sub);
    });
    el('circle', { cx: 350, cy: 248, r: 16, fill: '#fff', stroke: C.b, 'stroke-width': 2.5 }, S.p3sub);
    t2(S.p3sub, 350, 253, 'n', '', { 'font-size': 14, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    el('circle', { cx: 280, cy: 294, r: 12, fill: '#fff', stroke: C.b, 'stroke-width': 2 }, S.p3sub);
    el('circle', { cx: 420, cy: 294, r: 12, fill: '#fff', stroke: C.b, 'stroke-width': 2 }, S.p3sub);
    [245, 315, 385, 455].forEach(function (lx) {
      el('rect', { x: lx - 14, y: 324, width: 28, height: 16, rx: 4, fill: '#fff', stroke: C.b, 'stroke-width': 1.8 }, S.p3sub);
    });

    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 120, 'PBCP（最大の高速化要因）', '', { 'font-size': 19, 'font-weight': 650, fill: C.b });
    t2(p3, PX, 168, 'D2S（O(|I|·|F|²)）の結果から', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 194, '強力な切除平面を動的に追加：', '', { 'font-size': 15.5, fill: C.ink });
    S.p3bns = el('g', {}, p3);
    el('rect', { x: PX - 10, y: 218, width: 296, height: 84, rx: 10, fill: C.bsoft }, S.p3bns);
    t2(S.p3bns, PX + 6, 248, '1. 誤分類データの制約（BNS）', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    t2(S.p3bns, PX + 6, 276, '最適部分木で誤分類の θ_i を 0 に固定', '', { 'font-size': 14, fill: C.ink });

    S.p3bst = el('g', {}, p3);
    el('rect', { x: PX - 10, y: 316, width: 296, height: 92, rx: 10, fill: C.bsoft }, S.p3bst);
    t2(S.p3bst, PX + 6, 346, '2. 木構造の制約（BSt）', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    t2(S.p3bst, PX + 6, 374, '部分木の分岐・予測を最適構造に絞り', '', { 'font-size': 14, fill: C.ink });
    t2(S.p3bst, PX + 6, 396, '対称解への無駄な分枝を防ぐ', '', { 'font-size': 14, fill: C.ink });
    t2(g3, 936, 514, '論文 Figure 3・5.4 節にもとづく模式図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 4: real benchmark results (Sec 6.3 & Table 1) =====
    var g4 = S.g[3];
    t2(g4, 68, 78, '582 例の最適性を証明するまでの時間', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var tBars = [
      ['元の BendOCT', 3600, 126, C.a, '3,600 秒（1 時間）'],
      ['加速版 BendOCT', 12, 174, C.b, '12 秒']
    ];
    S.s4time = tBars.map(function (b, i) {
      t2(g4, 206, b[2] + 6, b[0], '', { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'end' });
      var w = Math.max(8, 250 * b[1] / 3600);
      var r = el('rect', { x: 218, y: b[2] - 14, width: 0, height: 28, rx: 4, fill: b[3] }, g4);
      var l = t2(g4, 218 + w + 10, b[2] + 6, b[4], '', { 'font-size': 15.5, 'font-weight': 650, fill: b[3] });
      return { r: r, l: l, w: w, t0: 24.6 + i * 0.55 };
    });

    t2(g4, 68, 252, '制限時間 1 時間での最適性証明数（全 1,620 例）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var sBars = [
      ['元の BendOCT', 582, 300, C.a, '582 / 1,620'],
      ['加速版（PBCP なし）', 816, 348, '#60A5FA', '816 / 1,620'],
      ['加速版 BendOCT', 1173, 396, C.b, '1,173 / 1,620']
    ];
    S.s4sol = sBars.map(function (b, i) {
      t2(g4, 206, b[2] + 6, b[0], '', { 'font-size': 14.5, 'font-weight': 600, fill: C.ink, 'text-anchor': 'end' });
      var w = 280 * b[1] / 1620;
      var r = el('rect', { x: 218, y: b[2] - 14, width: 0, height: 28, rx: 4, fill: b[3] }, g4);
      var l = t2(g4, 218 + w + 10, b[2] + 6, b[4], '', { 'font-size': 15, 'font-weight': 650, fill: i === 1 ? C.b : b[3] });
      return { r: r, l: l, w: w, t0: 26.2 + i * 0.5 };
    });

    var p4 = S.p4 = el('g', {}, g4);
    el('rect', { x: PX, y: 92, width: 284, height: 140, rx: 12, fill: C.bsoft }, p4);
    t2(p4, PX + 142, 132, '582 例到達までの速度比', '', { 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    t2(p4, PX + 142, 192, '300 倍', '', { 'font-size': 48, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(p4, PX + 142, 220, '3,600 秒 → 12 秒', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });

    el('rect', { x: PX, y: 256, width: 284, height: 162, rx: 12, fill: '#F2F4F7' }, p4);
    t2(p4, PX + 142, 288, '元が 0 / 60 の難データでも', '', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    t2(p4, PX + 142, 324, 'segmentation：0 → 24 例', '', { 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    t2(p4, PX + 142, 354, 'spambase：0 → 20 例', '', { 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    t2(p4, PX + 142, 384, 'biodeg：0 → 29 例', '', { 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    t2(g4, 936, 514, '論文 6.3 節・Table 1 の数値から作図（UCI 33 データ）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 5: takeaway + title card =====
    var g5 = S.g[4];
    el('rect', { x: 140, y: 44, width: 310, height: 64, rx: 12, fill: C.bsoft }, g5);
    t2(g5, 295, 72, '582 例到達までの速度', '', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
    t2(g5, 295, 97, '300 倍高速（1 時間 → 12 秒）', '', { 'font-size': 17.5, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });

    el('rect', { x: 510, y: 44, width: 310, height: 64, rx: 12, fill: C.bsoft }, g5);
    t2(g5, 665, 72, '最適性証明数（全 1,620 例）', '', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
    t2(g5, 665, 97, '582 例 → 1,173 例（2 倍超）', '', { 'font-size': 17.5, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });

    el('text', { x: 480, y: 168, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.2 }, g5).textContent = 'ARXIV:2511.18791 · 2025';
    el('text', { x: 480, y: 218, 'font-size': 29, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Acceleration Techniques for Learning';
    el('text', { x: 480, y: 256, 'font-size': 29, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Optimal Classification Trees with Integer Programming';
    t2(g5, 480, 304, '整数計画法による最適な分類木学習の高速化手法', '', { 'font-size': 17, fill: C.muted, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 356, 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Mitchell Keegan, Michael Forbes, Paul Corry, Mahdi Abolghasemi';
    el('text', { x: 480, y: 398, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'github.com/mitchellkeegan/accel-OCT';
    t2(g5, 480, 468, '非公式の解説（著者によるものではありません）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });

    // scene 1
    S.s1barDP.setAttribute('width', 440 * seg(t, 0.8, 2.2));
    S.s1barMIP.setAttribute('width', 160 * seg(t, 2.4, 3.8));
    S.s1labMIP.setAttribute('opacity', seg(t, 3.2, 4.0));
    S.p1.setAttribute('opacity', seg(t, 1.4, 2.2));

    // scene 2
    S.eqpRows.forEach(function (row, i) {
      row.setAttribute('opacity', seg(t, 8.6 + i * 0.4, 9.2 + i * 0.4));
    });
    var eqOn = seg(t, 10.2, 11.0);
    S.eqpHi.setAttribute('opacity', eqOn);
    S.eqpHiTxt.setAttribute('opacity', eqOn);
    S.lbbdBox.setAttribute('opacity', seg(t, 11.6, 12.6));
    S.p2.setAttribute('opacity', seg(t, 9.2, 10.0));

    // scene 3
    var p1on = t > 16.8 && t < 23.6;
    var p2on = t > 17.6 && t < 23.6;
    S.p3e1.setAttribute('stroke', p1on ? C.b : C.gray);
    S.p3e2.setAttribute('stroke', p2on ? C.b : C.gray);
    S.p3sub.setAttribute('opacity', seg(t, 18.2, 19.2));
    S.p3.setAttribute('opacity', seg(t, 17.0, 17.8));
    S.p3bns.setAttribute('opacity', seg(t, 19.4, 20.2));
    S.p3bst.setAttribute('opacity', seg(t, 20.6, 21.4));

    // scene 4
    S.s4time.forEach(function (b) {
      var s = seg(t, b.t0, b.t0 + 0.8);
      b.r.setAttribute('width', b.w * s);
      b.l.setAttribute('opacity', seg(t, b.t0 + 0.6, b.t0 + 1.0));
    });
    S.s4sol.forEach(function (b) {
      var s = seg(t, b.t0, b.t0 + 0.8);
      b.r.setAttribute('width', b.w * s);
      b.l.setAttribute('opacity', seg(t, b.t0 + 0.6, b.t0 + 1.0));
    });
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.9));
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
