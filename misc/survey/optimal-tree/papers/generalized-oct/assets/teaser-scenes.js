// =====================================================================
// teaser-scenes.js — Jiancheng Tu, Wenqi Fan, Zhibin Wu,
// Generalized Optimal Classification Trees: A Mixed-Integer Programming
// Approach (arXiv:2602.02173, 2026), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: Limitations of existing MIP, non-convex MIQP, and DP under nonlinear metrics.
// Scene 2: Weighted instance aggregation (WFlowOCT) shrinking dataset size before MIP.
// Scene 3: Exact linearization (binary expansion + McCormick) + conflict cuts & injection.
// Scene 4: Results (200 settings vs BendersOCT, 18-dataset D=5 test F1 & MCC gains).
// Scene 5: Summary + title card.
// Colours: orange = existing linear MIP / MIQP / DP baselines and bottlenecks;
//          blue   = proposed WFlowOCT, exact MIP linearization, BendersOCT-cut.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '従来の MIP は<span class="A">線形指標中心で大規模データに弱く</span>、非線形指標向け MIQP や DP も計算規模に課題がある。', en: '' },
    { ja: '重複する特徴量・ラベルを重み付き集約し（<span class="B">WFlowOCT</span>）、最適性を保ったまま変数数を大きく減らす。', en: '' },
    { ja: '<span class="B">二値展開と McCormick 包絡</span>で F1・MCC を厳密線形化し、衝突カットで緩和を強くし初期解注入で収束を速める。', en: '' },
    { ja: '50 データで <span class="B">BendersOCT より 20 倍以上速く</span>同じ証明数に達し、テスト F1・MCC も大きく改善した。', en: '' },
    { ja: 'データ集約・厳密線形化・分枝カットを統合し、不均衡データ向けの一般化最適分類木を MIP で解く枠組みを示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 665;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: Existing bottlenecks =====
    var g1 = S.g[0];
    t2(g1, 56, 76, '不均衡データでの最適分類木に残る 3 つの壁', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.ink });

    var cards1 = [
      { y: 106, t: '1. 従来の MIP（OCT・FlowOCT / BendersOCT）', d1: '正解率などの線形指標しか直接最適化できない', d2: '標本数 |I| に応じて変数が増え中規模でも時間を要する' },
      { y: 224, t: '2. 非凸 MIQP による F1 最大化（Tu & Wu 2025）', d1: '混同行列の積を含む非凸制約をそのまま扱う', d2: '緩和が弱く大規模データや深い木で解きにくい' },
      { y: 342, t: '3. 動的計画法（Demirović & Stuckey 2021・STreeD）', d1: '目的関数の分離可能性に条件が付く', d2: 'F1 最大化の深さ 4〜5 では実行可能解を逃す例がある' }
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
    t2(p1, PX, 128, '本論文の狙い', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p1, PX, 174, '・重み付きデータ集約', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 206, '・非線形指標の厳密線形化', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 238, '・衝突カットと初期解注入', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 298, '1 つの MIP 枠組みで', '', { 'font-size': 15, fill: C.muted });
    t2(p1, PX, 326, 'Fβ・MCC・IoU などを', '', { 'font-size': 15, fill: C.muted });
    t2(p1, PX, 354, '高速に最適化する。', '', { 'font-size': 15, fill: C.muted });
    t2(g1, 940, 518, '模式図（論文 1 節の問題設定）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: WFlowOCT duplicate aggregation =====
    var g2 = S.g[1];
    t2(g2, 56, 76, 'WFlowOCT：同一の (x, y) を重み wᵢ にまとめて圧縮', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.ink });

    S.s2box = el('g', {}, g2);
    el('rect', { x: 56, y: 102, width: 566, height: 96, rx: 12, fill: '#F8FAFF', stroke: C.b, 'stroke-width': 1.7 }, S.s2box);
    t2(S.s2box, 78, 134, '元データ I  →  一意標本集合 U ＋ 重み wᵢ（Σ wᵢ = |I|）', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(S.s2box, 78, 164, 'FlowOCT と最適解が 1 対 1 に対応（命題 1）', '', { 'font-size': 14.5, fill: C.ink });
    t2(S.s2box, 78, 186, 'ベンダーズ分離も元の最小カット手順をそのまま使える（命題 2）', '', { 'font-size': 14, fill: C.muted });

    // Compression bars (Table 5 exact numbers, log10 scale from 1 to 6)
    var comp = [
      { name: 'sepsis', orig: 110204, uniq: 140, lbl: '110,204 → 140（1/787）', y: 238 },
      { name: 'skin', orig: 245057, uniq: 5466, lbl: '245,057 → 5,466（1/45）', y: 298 },
      { name: 'compas', orig: 6907, uniq: 213, lbl: '6,907 → 213（1/32）', y: 358 },
      { name: 'banknote', orig: 1372, uniq: 52, lbl: '1,372 → 52（1/26）', y: 418 }
    ];
    t2(g2, 56, 228, '実データでの圧縮例（対数軸・論文 Table 5）', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.muted });
    S.s2bars = comp.map(function (d) {
      var bg = el('g', {}, g2);
      t2(bg, 148, d.y + 30, d.name, '', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'end' });
      var wOrig = ((Math.log(d.orig) / Math.LN10) - 1) * 56;
      var wUniq = ((Math.log(d.uniq) / Math.LN10) - 1) * 56;
      var r1 = el('rect', { x: 162, y: d.y + 8, width: 0, height: 14, rx: 3, fill: C.a }, bg);
      var r2 = el('rect', { x: 162, y: d.y + 26, width: 0, height: 14, rx: 3, fill: C.b }, bg);
      var tx = t2(bg, 434, d.y + 30, d.lbl, '', { 'font-size': 14, 'font-weight': 600, fill: C.b });
      return { r1: r1, r2: r2, wOrig: wOrig, wUniq: wUniq, tx: tx };
    });

    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 128, 'データ圧縮の効果', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p2, PX, 174, '離散化・二値化後は', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 202, '同一の (x, y) が多く、', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 230, '標本数に比例していた', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 258, 'フロー変数 gⁱ を劇的に', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 286, '減らせる。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 342, 'sepsis では変数が', '', { 'font-size': 15, fill: C.muted });
    t2(p2, PX, 368, '約 1/787 に縮小する。', '', { 'font-size': 15, fill: C.b, 'font-weight': 650 });
    t2(g2, 940, 518, '論文 2 節・Table 5 の数値', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: Nonlinear linearization + Cuts & Injection =====
    var g3 = S.g[2];
    t2(g3, 56, 76, '非線形指標の厳密線形化と 2 つの高速化手法', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.ink });

    S.s3a = el('g', {}, g3);
    el('rect', { x: 56, y: 104, width: 566, height: 122, rx: 12, fill: '#F8FAFF', stroke: C.b, 'stroke-width': 1.8 }, S.s3a);
    t2(S.s3a, 78, 134, '1. 二値展開 ＋ McCormick 包絡（厳密 MIP 化）', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(S.s3a, 78, 164, '・Fβ：分母の整数項を Σ 2ᵏ δₖ と展開し γₖ = Fβ·δₖ を線形化', '', { 'font-size': 14.5, fill: C.ink });
    t2(S.s3a, 78, 190, '・MCC：A ≥ 0 で MCC² 最大化に帰着し U, V, A を二値展開', '', { 'font-size': 14.5, fill: C.ink });
    t2(S.s3a, 78, 214, '→ 追加変数は対数〜多対数規模（G-Mean²・FM²・IoU・DOR も対応）', '', { 'font-size': 14, fill: C.muted });

    S.s3b = el('g', {}, g3);
    el('rect', { x: 56, y: 244, width: 566, height: 108, rx: 12, fill: '#FFFFFF', stroke: C.b, 'stroke-width': 1.6 }, S.s3b);
    t2(S.s3b, 78, 274, '2. 衝突部分集合カットと特徴量活性化カット', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(S.s3b, 78, 304, 'LP 緩和で未使用の特徴量 F\' により区別不能となる組 G\'ₛ を検出', '', { 'font-size': 14.5, fill: C.ink });
    t2(S.s3b, 78, 332, 'Σ gⁱ ≤ max_k |G\'ₛₖ| ＋ (|G\'ₛ| − max_k |G\'ₛₖ|) Σ bₙf を動的追加', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.ink });

    S.s3c = el('g', {}, g3);
    el('rect', { x: 56, y: 370, width: 566, height: 102, rx: 12, fill: '#FFFFFF', stroke: C.hair, 'stroke-width': 1.6 }, S.s3c);
    t2(S.s3c, 78, 400, '3. 実行可能解注入（深さ漸増 ＋ ノード発見的手法）', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    t2(S.s3c, 78, 430, '・d = 2 → D へ RF 重要度順に特徴量を広げながら初期解を持ち上げ', '', { 'font-size': 14.5, fill: C.ink });
    t2(S.s3c, 78, 456, '・探索中も LP 緩和上位 3 特徴量で部分 MIP を解き cbSetSolution()', '', { 'font-size': 14.5, fill: C.muted });

    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 128, '統一枠組みの強み', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 174, '衝突カットは (b, g) のみに', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 202, '依存するため、正解率でも', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 230, 'F1・MCC でも同じ', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 258, '分枝カット法がそのまま', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 286, '機能する。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 342, '複数指標の凸結合も', '', { 'font-size': 15, fill: C.muted });
    t2(p3, PX, 368, '容易に組み込める。', '', { 'font-size': 15, fill: C.muted });
    t2(g3, 940, 518, '模式図（論文 3・4 節）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Real Results =====
    var g4 = S.g[3];
    t2(g4, 56, 76, '計算実験：高速化と不均衡データのテスト性能改善', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.ink });

    // Top chart: Solved instances out of 200 (50 datasets x 4 depths, 900s)
    t2(g4, 56, 114, '50 データ × 深さ 2〜5（計 200 設定・900 秒）の最適性証明数', '', { 'font-size': 15, 'font-weight': 650, fill: C.muted });
    var sol = [
      { label: 'BendersOCT', val: 118, col: C.a, y: 132, note: '118 / 200（900 秒）' },
      { label: 'BendersOCT-weighted', val: 129, col: C.b, y: 170, note: '129 / 200' },
      { label: 'BendersOCT-weighted-cut', val: 140, col: C.b, y: 208, note: '140 / 200（118 件 < 45秒）' }
    ];
    S.s4top = sol.map(function (d) {
      var rg = el('g', {}, g4);
      t2(rg, 260, d.y + 19, d.label, '', { 'font-size': 14.5, 'font-weight': 600, fill: C.ink, 'text-anchor': 'end' });
      var w = (d.val / 200) * 185;
      var rect = el('rect', { x: 274, y: d.y + 2, width: 0, height: 24, rx: 4, fill: d.col }, rg);
      var txt = t2(rg, 274 + w + 10, d.y + 19, d.note, '', { 'font-size': 14, 'font-weight': 700, fill: d.col });
      return { rect: rect, w: w, txt: txt };
    });

    // Divider
    el('line', { x1: 56, y1: 258, x2: 632, y2: 258, stroke: C.hair, 'stroke-width': 1.2 }, g4);

    // Bottom chart: Out-of-sample mean F1 and MCC (18 datasets, D=5, Table 4)
    t2(g4, 56, 290, '18 データ平均のテスト性能（深さ 5・論文 Table 4）', '', { 'font-size': 15, 'font-weight': 650, fill: C.muted });
    var oos = [
      { label: 'テスト F1（正解率目的）', val: 0.717, col: C.a, y: 310, note: '0.717' },
      { label: 'テスト F1（F1 目的）', val: 0.760, col: C.b, y: 346, note: '0.760（+4.3pt）' },
      { label: 'テスト MCC（正解率目的）', val: 0.551, col: C.a, y: 396, note: '0.551' },
      { label: 'テスト MCC（MCC 目的）', val: 0.575, col: C.b, y: 432, note: '0.575（+2.4pt）' }
    ];
    S.s4bot = oos.map(function (d) {
      var rg = el('g', {}, g4);
      t2(rg, 260, d.y + 18, d.label, '', { 'font-size': 14.5, 'font-weight': 600, fill: C.ink, 'text-anchor': 'end' });
      var w = d.val * 220;
      var rect = el('rect', { x: 274, y: d.y + 2, width: 0, height: 22, rx: 4, fill: d.col }, rg);
      var txt = t2(rg, 274 + w + 10, d.y + 18, d.note, '', { 'font-size': 14.5, 'font-weight': 700, fill: d.col });
      return { rect: rect, w: w, txt: txt };
    });

    var p4 = S.p4 = el('g', {}, g4);
    t2(p4, PX, 128, '主な結果', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p4, PX, 174, '・BendersOCT 比', '', { 'font-size': 15.5, fill: C.ink });
    t2(p4, PX, 200, '  20 倍以上高速', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p4, PX, 244, '・F1 深さ 5（STreeD 比）', '', { 'font-size': 15.5, fill: C.ink });
    t2(p4, PX, 270, '  11 勝 2 敗', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p4, PX, 296, '  （STreeD は 5 件解なし）', '', { 'font-size': 14, fill: C.muted });
    t2(p4, PX, 340, '・MCC 線形化（MIQP 比）', '', { 'font-size': 15.5, fill: C.ink });
    t2(p4, PX, 366, '  平均ギャップ', '', { 'font-size': 15, fill: C.muted });
    t2(p4, PX, 394, '  80.2% → 55.3%', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(g4, 940, 518, '論文 Figure 2・Table 1・3・4 の数値', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: Title card =====
    var g5 = S.g[4];
    S.s5card = el('g', {}, g5);
    el('rect', { x: 76, y: 112, width: 808, height: 316, rx: 18, fill: '#F8FAFF', stroke: C.b, 'stroke-width': 2 }, S.s5card);
    t2(S.s5card, 114, 162, 'ARXIV:2602.02173 · 2026', '', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'letter-spacing': '0.12em' });
    t2(S.s5card, 114, 214, 'Generalized Optimal Classification Trees:', '', { 'font-size': 28, 'font-weight': 700, fill: C.ink });
    t2(S.s5card, 114, 254, 'A Mixed-Integer Programming Approach', '', { 'font-size': 28, 'font-weight': 700, fill: C.ink });
    t2(S.s5card, 114, 302, 'Jiancheng Tu, Wenqi Fan, Zhibin Wu', '', { 'font-size': 17, 'font-weight': 600, fill: C.muted });
    t2(S.s5card, 114, 344, 'WFlowOCT 重み付き集約  ·  非線形指標の厳密線形化  ·  衝突カット＆実行可能解注入', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    t2(S.s5card, 114, 388, 'https://arxiv.org/abs/2602.02173', '', { 'font-size': 15, fill: C.muted });

    return S;
  }

  function render(S, t) {
    // Scene visibilities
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

    // Scene 1 stagger
    S.s1cards.forEach(function (c, i) {
      c.setAttribute('opacity', seg(t, 0.3 + i * 0.9, 1.0 + i * 0.9).toFixed(3));
    });
    S.p1.setAttribute('opacity', seg(t, 3.2, 4.1).toFixed(3));

    // Scene 2 bars animate
    S.s2box.setAttribute('opacity', seg(t, 8.2, 9.0).toFixed(3));
    S.s2bars.forEach(function (b, i) {
      var k1 = seg(t, 9.2 + i * 0.65, 10.2 + i * 0.65);
      var k2 = seg(t, 9.8 + i * 0.65, 11.0 + i * 0.65);
      b.r1.setAttribute('width', (b.wOrig * k1).toFixed(1));
      b.r2.setAttribute('width', (b.wUniq * k2).toFixed(1));
      b.tx.setAttribute('opacity', k2.toFixed(3));
    });
    S.p2.setAttribute('opacity', seg(t, 11.4, 12.4).toFixed(3));

    // Scene 3 blocks
    S.s3a.setAttribute('opacity', seg(t, 16.2, 17.1).toFixed(3));
    S.s3b.setAttribute('opacity', seg(t, 17.6, 18.6).toFixed(3));
    S.s3c.setAttribute('opacity', seg(t, 19.2, 20.2).toFixed(3));
    S.p3.setAttribute('opacity', seg(t, 20.4, 21.4).toFixed(3));

    // Scene 4 bars
    S.s4top.forEach(function (b, i) {
      var k = seg(t, 24.3 + i * 0.6, 25.3 + i * 0.6);
      b.rect.setAttribute('width', (b.w * k).toFixed(1));
      b.txt.setAttribute('opacity', k.toFixed(3));
    });
    S.s4bot.forEach(function (b, i) {
      var k = seg(t, 26.6 + i * 0.55, 27.6 + i * 0.55);
      b.rect.setAttribute('width', (b.w * k).toFixed(1));
      b.txt.setAttribute('opacity', k.toFixed(3));
    });
    S.p4.setAttribute('opacity', seg(t, 28.8, 29.8).toFixed(3));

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
