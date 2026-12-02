// =====================================================================
// teaser-scenes.js — Xi He, Optimal hypersurface decision trees
// (arXiv:2509.12057), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: Expressivity limit of axis-parallel trees & O(N^G) explosion.
// Scene 2: Monomial lifting (R^D -> R^G) + vectorized solver sodt_vec.
// Scene 3: Safe fatal-pair pruning (straddling + lifted convex hull) fused into nestedCombsFA.
// Scene 4: Real benchmark results on UCI 30 datasets (Tables 2 & 8) & 1.2M trees in ~10 s.
// Scene 5: Takeaway + title card.
// Colours: orange = axis-parallel limits / recursive bottleneck; blue = HSDT/HDT & proposed solver.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '<span class="A">軸平行の決定木</span>は曲線境界の表現に多くの分岐を要し、分岐規則を広げると候補数が爆発する。', en: '' },
    { ja: '多項式超曲面を特徴写像で超平面へ帰着し、<span class="B">ベクトル化ソルバ sodt_vec</span> で CPU・GPU 並列探索を可能にする。', en: '' },
    { ja: '相互交差と凸包交差による<span class="B">安全枝刈り（fatal pair）</span>を生成と融合し、判定回数を O(K²) から O(K) へ抑える。', en: '' },
    { ja: 'UCI 30 データ（K∈{2,3}）の超平面木評価では <span class="B">21 データで ConTree を上回り</span>、最大約 28% ポイント改善した。', en: '' },
    { ja: '固有決定木分解・ベクトル化探索・安全枝刈りにより、多項式超曲面で分岐する最適決定木を単一の厳密枠組みで定式化する。', en: '' }
  ];

  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 636;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: expressivity limit & combinatorial explosion =====
    var g1 = S.g[0];
    t2(g1, 64, 72, '2 次多項式の合成データでの比較（論文 Figure 1）', '', { 'font-size': 16.5, 'font-weight': 650, fill: C.ink });

    // Left comparison cards: CART, ConTree (orange) vs HSDT (blue)
    var s1rows = [
      { y: 94, name: 'CART（軸平行・貪欲）', stat: 'K = 15, 深さ 5 → 誤分類 56 件', w: 460, col: C.a, bg: '#FCEBDF' },
      { y: 204, name: 'ConTree（軸平行・最適）', stat: 'K = 15, 深さ 4 → 誤分類 34 件', w: 280, col: '#EA580C', bg: '#F2F4F7' },
      { y: 314, name: 'HSDT（2 次超曲面・提案）', stat: 'K = 3, 深さ 3 → 誤分類 18 件', w: 148, col: C.b, bg: C.bsoft }
    ];
    S.s1bars = s1rows.map(function (r, i) {
      el('rect', { x: 64, y: r.y, width: 524, height: 92, rx: 12, fill: r.bg, stroke: r.col, 'stroke-width': 1.8 }, g1);
      t2(g1, 84, r.y + 30, r.name, '', { 'font-size': 16, 'font-weight': 700, fill: r.col });
      t2(g1, 84, r.y + 56, r.stat, '', { 'font-size': 14.5, fill: C.ink });
      var bar = el('rect', { x: 84, y: r.y + 66, width: 0, height: 14, rx: 4, fill: r.col }, g1);
      return { bar: bar, w: r.w, t0: 0.7 + i * 0.9 };
    });

    // Right column: combinatorial explosion
    var p1 = S.p1 = el('g', {}, g1);
    el('rect', { x: PX, y: 94, width: 288, height: 170, rx: 12, fill: '#FCEBDF' }, p1);
    t2(p1, PX + 144, 130, '超曲面分岐の候補数', '', { 'font-size': 16, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    t2(p1, PX + 144, 184, 'O(Nᴳ)', '', { 'font-size': 42, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    t2(p1, PX + 144, 218, '軸平行は O(N×D) なのに対し', '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    t2(p1, PX + 144, 244, '超平面 O(Nᴰ)・超曲面 O(Nᴳ) へ爆発', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    t2(p1, PX, 308, 'もう 1 つの壁', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    t2(p1, PX, 340, '既存 DP はデータ依存再帰のため', '', { 'font-size': 15, fill: C.ink });
    t2(p1, PX, 368, 'GPU で並列化しにくい', '', { 'font-size': 15, 'font-weight': 600, fill: C.a });
    t2(g1, 936, 514, '模式図（数値は論文 Figure 1・1 節）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 2: lifting & vectorized solver sodt_vec =====
    var g2 = S.g[1];
    // Box 1: Monomial lifting
    el('rect', { x: 64, y: 66, width: 522, height: 112, rx: 12, fill: '#F2F4F7', stroke: C.ink, 'stroke-width': 1.6 }, g2);
    t2(g2, 86, 100, '1. 単項式写像 φ_M : Rᴰ → Rᴳ（Theorem 1）', '', { 'font-size': 16.5, 'font-weight': 700, fill: C.ink });
    t2(g2, 86, 130, '次数 M の多項式超曲面を G = C(D+M, M) − 1 次元の超平面へ帰着', '', { 'font-size': 14.5, fill: C.ink });
    t2(g2, 86, 158, '→ 全 G 点組合せを列挙し、K 規則組ごとに独立な部分問題へ分解', '', { 'font-size': 14.5, fill: C.b, 'font-weight': 600 });

    // Down arrow
    S.s2arrow = el('g', {}, g2);
    el('line', { x1: 325, y1: 178, x2: 325, y2: 222, stroke: C.b, 'stroke-width': 2.5 }, S.s2arrow);
    el('polygon', { points: '318,216 325,228 332,216', fill: C.b }, S.s2arrow);

    // Box 2: Vectorized batch solver
    S.s2box = el('g', {}, g2);
    el('rect', { x: 64, y: 232, width: 522, height: 220, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 2.2 }, S.s2box);
    t2(S.s2box, 86, 266, '2. ベクトル化ソルバ sodt_vec（並列バッチ実行）', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(S.s2box, 86, 298, '祖先関係行列 A に従って内部ノードを 1 個ずつ追加（最大 K ステップ）', '', { 'font-size': 14.5, fill: C.ink });

    var bCards = [
      ['規則組 1 + A₁', '並列ワーカー', 86],
      ['規則組 2 + A₂', '並列ワーカー', 250],
      ['… 規則組 m', 'GPU / CPU', 414]
    ];
    S.s2batches = bCards.map(function (bc) {
      var g = el('g', {}, S.s2box);
      el('rect', { x: bc[2], y: 318, width: 150, height: 74, rx: 8, fill: '#FFFFFF', stroke: C.b, 'stroke-width': 1.5 }, g);
      t2(g, bc[2] + 75, 348, bc[0], '', { 'font-size': 14.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
      t2(g, bc[2] + 75, 374, bc[1], '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });
      return g;
    });
    t2(S.s2box, 325, 428, '再帰深さがコンパイル時に K で確定 → 連続配列テンソルで一括評価', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });

    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 118, 'sodt_vec の特徴', '', { 'font-size': 18.5, 'font-weight': 650, fill: C.b });
    t2(p2, PX, 166, '・ADT / HDT / HSDT を', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 194, '　単一の枠組みで解く', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 238, '・K < 4 は CPU が高速、', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 266, '　K > 4 は GPU が優位', '', { 'font-size': 15.5, 'font-weight': 600, fill: C.b });
    t2(p2, PX, 314, '・K = 2 で最大 120 万個の', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 342, '　候補木を約 10 秒で探索', '', { 'font-size': 15.5, 'font-weight': 600, fill: C.b });
    t2(g2, 936, 514, '論文 3 節・4.1 節にもとづく模式図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 3: safe fatal-pair pruning & filter fusion =====
    var g3 = S.g[2];
    var s3cards = [
      { y: 66, col: C.a, bg: '#FCEBDF', title: '落とし穴：相互交差（straddling）だけでは不十分', l1: '3 次元以上では、互いにまたぐ 2 超平面でも凸包が交わらなければ', l2: '第 3 の超平面で別々の枝に分離でき、有効な木に共存し得る（Figure 7）' },
      { y: 196, col: C.b, bg: C.bsoft, title: '解決：致命対（fatal pair）による安全枝刈り（Theorem 2）', l1: '相互交差 ∧ 持ち上げ空間での凸包交差 conv(Xᵢ) ∩ conv(Xⱼ) ≠ ∅', l2: '→ どの固有決定木にも共存不能。最適性を損なわず安全に除外' },
      { y: 326, col: C.b, bg: '#FFFFFF', title: '融合生成：nestedCombsFA（Theorem 3）', l1: '安全述語の前置閉性を使い、規則を 1 つ足すたびに既存規則とだけ判定', l2: '→ 候補ごとの判定回数を O(K²) から O(K) へ削減' }
    ];
    S.s3cards = s3cards.map(function (c) {
      var g = el('g', {}, g3);
      el('rect', { x: 64, y: c.y, width: 528, height: 112, rx: 12, fill: c.bg, stroke: c.col, 'stroke-width': 1.8 }, g);
      t2(g, 84, c.y + 32, c.title, '', { 'font-size': 16, 'font-weight': 700, fill: c.col });
      t2(g, 84, c.y + 64, c.l1, '', { 'font-size': 14, fill: C.ink });
      t2(g, 84, c.y + 92, c.l2, '', { 'font-size': 14, 'font-weight': 600, fill: C.ink });
      return g;
    });

    var p3 = S.p3 = el('g', {}, g3);
    el('rect', { x: PX, y: 92, width: 288, height: 198, rx: 12, fill: C.bsoft }, p3);
    t2(p3, PX + 144, 126, '安全枝刈りによる削減例', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    t2(p3, PX + 144, 184, '300 倍超', '', { 'font-size': 42, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(p3, PX + 144, 218, '理論上界 3 × 10⁹ → 実行可能 1 × 10⁷', '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    t2(p3, PX + 144, 246, '（blocksize=10, D=2, K=10）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    t2(p3, PX + 144, 274, '※ HDT・HSDT に適用可', '', { 'font-size': 13.5, fill: C.b, 'text-anchor': 'middle' });

    t2(p3, PX, 338, '全体の最悪計算量（Theorem 7）', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.ink });
    t2(p3, PX, 374, 'O(K! K N<tspan dy="-8" font-size="14">KG+1</tspan><tspan dy="8">)</tspan>', '', { 'font-size': 22, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 404, '（N ≥ K、定数コスト判定時）', '', { 'font-size': 14, fill: C.muted });
    t2(g3, 936, 514, '論文 3.4 節・付録 E.2 の報告値にもとづく模式図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 4: real UCI results (Tables 2 & 8) =====
    var g4 = S.g[3];
    t2(g4, 64, 72, 'UCI 実データのテスト精度比較（5 分割 CV、論文 Table 2・8）', '', { 'font-size': 16.5, 'font-weight': 650, fill: C.ink });
    // Legend
    el('rect', { x: 64, y: 88, width: 16, height: 12, rx: 2, fill: C.b }, g4);
    t2(g4, 88, 99, 'HDT（提案、K∈{2,3} 最良）', '', { 'font-size': 14, 'font-weight': 650, fill: C.b });
    el('rect', { x: 300, y: 88, width: 16, height: 12, rx: 2, fill: C.a }, g4);
    t2(g4, 324, 99, 'ConTree（最適軸平行、d=2）', '', { 'font-size': 14, 'font-weight': 650, fill: C.a });

    var uciData = [
      { name: 'BalScl', hdt: 94.56, con: 66.88, y: 136 },
      { name: 'Caesarian', hdt: 85.33, con: 57.33, y: 214 },
      { name: 'Diabetic', hdt: 76.52, con: 63.48, y: 292 },
      { name: 'TchAsst', hdt: 60.90, con: 41.81, y: 370 }
    ];
    S.s4bars = uciData.map(function (d, i) {
      t2(g4, 152, d.y + 24, d.name, '', { 'font-size': 15.5, 'font-weight': 650, fill: C.ink, 'text-anchor': 'end' });
      var wH = 3.4 * d.hdt, wC = 3.4 * d.con;
      var rH = el('rect', { x: 164, y: d.y, width: 0, height: 22, rx: 4, fill: C.b }, g4);
      var lH = t2(g4, 164 + wH + 8, d.y + 17, d.hdt.toFixed(2) + '%', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.b });
      var rC = el('rect', { x: 164, y: d.y + 26, width: 0, height: 22, rx: 4, fill: C.a }, g4);
      var lC = t2(g4, 164 + wC + 8, d.y + 43, d.con.toFixed(2) + '%', '', { 'font-size': 14.5, 'font-weight': 600, fill: C.a });
      return { rH: rH, lH: lH, wH: wH, rC: rC, lC: lC, wC: wC, t0: 24.5 + i * 0.65 };
    });

    var p4 = S.p4 = el('g', {}, g4);
    el('rect', { x: PX, y: 92, width: 288, height: 158, rx: 12, fill: C.bsoft }, p4);
    t2(p4, PX + 144, 128, 'UCI 30 データセット（K∈{2,3}）', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    t2(p4, PX + 144, 188, '21 / 30 勝', '', { 'font-size': 42, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(p4, PX + 144, 224, 'テスト精度で ConTree を上回る', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });

    el('rect', { x: PX, y: 274, width: 288, height: 172, rx: 12, fill: '#F2F4F7' }, p4);
    t2(p4, PX + 144, 308, '合成データ・ラベルノイズ 25%', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    t2(p4, PX + 144, 348, 'HDT：95.67%（K=2）', '', { 'font-size': 16.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(p4, PX + 144, 380, 'ConTree-2：87.06%', '', { 'font-size': 15.5, fill: C.a, 'text-anchor': 'middle' });
    t2(p4, PX + 144, 418, '※ 合成・実データ評価は M=1＋候補選択', '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });
    t2(g4, 936, 514, '論文 Table 1・Table 2・Table 8 の報告値から作図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 5: takeaway + title card =====
    var g5 = S.g[4];
    el('rect', { x: 110, y: 46, width: 340, height: 68, rx: 12, fill: C.bsoft }, g5);
    t2(g5, 280, 74, '厳密枠組みと高速化', '', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
    t2(g5, 280, 100, '多項式写像 ＋ sodt_vec ＋ 致命対枝刈り', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });

    el('rect', { x: 510, y: 46, width: 340, height: 68, rx: 12, fill: C.bsoft }, g5);
    t2(g5, 680, 74, 'UCI 30 データ評価（HDT, K∈{2,3}）', '', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
    t2(g5, 680, 100, '21 データで優位・最大約 28% pt 改善', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });

    el('text', { x: 480, y: 176, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.2 }, g5).textContent = 'ARXIV:2509.12057 · 2025';
    el('text', { x: 480, y: 236, 'font-size': 32, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Optimal hypersurface decision trees';
    t2(g5, 480, 286, '多項式超曲面で分岐する最適決定木の厳密解法', '', { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 346, 'font-size': 19, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Xi He';
    el('text', { x: 480, y: 386, 'font-size': 15.5, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'Department of Computer Science, Peking University · arxiv.org/abs/2509.12057';
    t2(g5, 480, 466, '非公式の解説（著者によるものではありません）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });

    // scene 1
    S.s1bars.forEach(function (b) {
      b.bar.setAttribute('width', b.w * seg(t, b.t0, b.t0 + 1.0));
    });
    S.p1.setAttribute('opacity', seg(t, 1.8, 2.7));

    // scene 2
    S.s2arrow.setAttribute('opacity', seg(t, 8.7, 9.4));
    S.s2box.setAttribute('opacity', seg(t, 9.0, 9.8));
    S.s2batches.forEach(function (b, i) {
      b.setAttribute('opacity', seg(t, 9.6 + i * 0.4, 10.3 + i * 0.4));
    });
    S.p2.setAttribute('opacity', seg(t, 10.2, 11.1));

    // scene 3
    S.s3cards.forEach(function (c, i) {
      c.setAttribute('opacity', seg(t, 16.4 + i * 0.9, 17.2 + i * 0.9));
    });
    S.p3.setAttribute('opacity', seg(t, 18.6, 19.5));

    // scene 4
    S.s4bars.forEach(function (b) {
      var s = seg(t, b.t0, b.t0 + 0.85);
      b.rH.setAttribute('width', b.wH * s);
      b.rC.setAttribute('width', b.wC * s);
      var lo = seg(t, b.t0 + 0.55, b.t0 + 0.95);
      b.lH.setAttribute('opacity', lo);
      b.lC.setAttribute('opacity', lo);
    });
    S.p4.setAttribute('opacity', seg(t, 27.2, 28.1));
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
