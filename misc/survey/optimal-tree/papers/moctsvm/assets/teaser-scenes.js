// =====================================================================
// teaser-scenes.js — Víctor Blanco, Alberto Japón, Justo Puerto,
// "Multiclass Optimal Classification Trees with SVM-splits" (arXiv:2111.08674, 2021),
// unofficial explainer.
// Player: ../../../assets/teaser-engine.js (shared across all survey explainers).
// Scene 1: Limitations of existing approaches (greedy CART, margin-free OCT-H,
//          binary-only OCTSVM, linear OVA/OVO multiclass SVMs).
// Scene 2: Why binary SVM splits do not directly fit multiclass trees (schematic).
// Scene 3: Proposed MOCTSVM mechanism — animated fictitious 2-class SVM splits
//          at branch nodes + original multiclass recovery at leaves (schematic).
// Scene 4: Real numerical results from Table 3 (13 UCI datasets, depth 3, 300s limit).
// Scene 5: Summary + title card.
// Colours: --a orange = existing methods & limitations;
//          --b blue   = proposed MOCTSVM.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '<span class="A">従来の斜め最適分類木（OCT-H）</span>はマージンを制御せず、SVM 分岐つきの最適木は二値分類に限られていた。', en: '' },
    { ja: '3 クラス以上では分岐ノードに二値 SVM をそのまま当てはめられず、線形の OVA・OVO も離れた同クラス点群を分けられない。', en: '' },
    { ja: '<span class="B">MOCTSVM</span> は分岐ノードで元のラベルを外して仮想 2 クラスを SVM 超平面で分け、葉ノードでのみ多クラス誤分類を評価する。', en: '' },
    { ja: 'UCI の 13 データ（2〜7 クラス、深さ 3）の比較では、<span class="B">MOCTSVM が 11 データで首位</span>となり最良既存法から最大 +5.91 ポイント上回った。', en: '' },
    { ja: '仮想 2 クラスの SVM 分岐と葉での多クラス評価を 1 つの MISOCP に統合し、高精度で安定した多クラス最適分類木を実現した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 664;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: Existing methods and limitations =====
    var g1 = S.g[0];
    t2(g1, 56, 72, '従来の分類木と SVM 拡張の 3 つの課題', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });

    var cards1 = [
      { y: 108, tag: 'CART（貪欲法）', l1: '各ノードで局所的に軸平行分岐を選ぶ', l2: '後続の分岐を見通せず深い木になり過学習しやすい' },
      { y: 228, tag: 'OCT-H（斜め最適分類木）', l1: '木全体を最適化するが境界と点の距離を見ない', l2: '訓練誤り 0 でもマージンが狭く未知データで誤りやすい' },
      { y: 348, tag: '従来の SVM 分岐木（OCTSVM）と多クラス SVM', l1: 'OCTSVM は二値分類（2 クラス）専用', l2: '線形の OVA・OVO は同じクラスの離れた点群を分離できない' }
    ];
    S.s1cards = cards1.map(function (c) {
      var cg = el('g', {}, g1);
      el('rect', { x: 56, y: c.y, width: 576, height: 100, rx: 12, fill: '#FFF8F4', stroke: C.a, 'stroke-width': 1.6 }, cg);
      t2(cg, 78, c.y + 30, c.tag, '', { 'font-size': 16, 'font-weight': 700, fill: C.a });
      t2(cg, 78, c.y + 58, c.l1, '', { 'font-size': 14.5, fill: C.ink });
      t2(cg, 78, c.y + 83, c.l2, '', { 'font-size': 14, fill: C.muted });
      return cg;
    });

    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 140, '目指す分類器', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 188, '・3 クラス以上（K ≥ 2）に', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 214, '  そのまま対応する最適木', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 262, '・各分岐で SVM の広い', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 288, '  マージンを保つ', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 336, '・木の複雑さも抑えて', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 362, '  解釈しやすさを守る', '', { 'font-size': 15.5, fill: C.a, 'font-weight': 650 });
    t2(g1, 940, 518, '模式図（論文 Section 1・2 の課題整理）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: The multiclass obstacle (schematic) =====
    var g2 = S.g[1];
    t2(g2, 56, 72, '多クラスでは分岐ノードに二値 SVM をそのまま置けない', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    el('rect', { x: 56, y: 98, width: 576, height: 376, rx: 12, fill: '#FAFBFD', stroke: C.hair, 'stroke-width': 1.5 }, g2);

    // 4 colored clusters in 2D (schematic)
    var clCols = ['#1D4ED8', '#0F766E', '#C2410C', '#475569'];
    var pts2 = [
      // Class 1 (top-left)
      [130, 175, 0], [170, 160, 0], [148, 212, 0], [192, 198, 0],
      // Class 2 (bottom-left)
      [142, 345, 1], [186, 330, 1], [164, 388, 1], [214, 372, 1],
      // Class 3 (top-right)
      [410, 168, 2], [456, 156, 2], [434, 206, 2], [486, 192, 2],
      // Class 4 (bottom-right)
      [424, 348, 3], [472, 336, 3], [448, 392, 3], [500, 378, 3]
    ];
    pts2.forEach(function (p) {
      el('circle', { cx: p[0], cy: p[1], r: 9.5, fill: clCols[p[2]], stroke: '#fff', 'stroke-width': 2 }, g2);
    });
    // Conflicted attempted binary line
    S.s2Line = el('line', { x1: 90, y1: 280, x2: 590, y2: 260, stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '8 5' }, g2);
    S.s2Q = el('g', {}, g2);
    el('rect', { x: 248, y: 242, width: 192, height: 46, rx: 23, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, S.s2Q);
    t2(S.s2Q, 344, 271, 'どの 2 群に分ける？', '', { 'font-size': 16, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });

    t2(g2, 80, 128, '<tspan fill="#1D4ED8">●</tspan> クラス 1　<tspan fill="#0F766E">●</tspan> クラス 2　<tspan fill="#C2410C">●</tspan> クラス 3　<tspan fill="#475569">●</tspan> クラス 4', '', { 'font-size': 14, fill: C.muted });

    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 140, '多クラス分岐の壁', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.a });
    t2(p2, PX, 204, 'K ≥ 3', '', { 'font-size': 42, 'font-weight': 700, fill: C.a });
    t2(p2, PX, 236, '二分木の 1 分岐は 2 方向だけ', '', { 'font-size': 15, fill: C.muted });
    t2(p2, PX, 294, '・どのクラス同士を先に', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 320, '  まとめるかは自明でない', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 366, '・同じクラスが複数領域に', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 392, '  分かれる場合もある', '', { 'font-size': 15.5, fill: C.ink });
    t2(g2, 940, 518, '模式図（論文 Section 2・3）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: Proposed MOCTSVM mechanism (animated schematic) =====
    var g3 = S.g[2];
    t2(g3, 56, 72, 'MOCTSVM：仮想 2 クラスで SVM 分岐し、葉で元のラベルを復元', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    el('rect', { x: 56, y: 98, width: 576, height: 376, rx: 12, fill: '#FAFBFD', stroke: C.hair, 'stroke-width': 1.5 }, g3);

    // Margin band for root split (widens)
    S.s3Band1 = el('polygon', { points: '310,110 310,110 326,462 326,462', fill: C.bsoft }, g3);
    S.s3Root = el('line', { x1: 310, y1: 110, x2: 326, y2: 462, stroke: C.b, 'stroke-width': 3.2 }, g3);
    // Child splits
    S.s3Child = el('g', {}, g3);
    el('polygon', { points: '70,254 316,242 318,282 70,294', fill: C.bsoft, opacity: 0.75 }, S.s3Child);
    el('line', { x1: 70, y1: 274, x2: 317, y2: 262, stroke: C.b, 'stroke-width': 2.5 }, S.s3Child);
    el('polygon', { points: '317,254 616,242 616,282 319,294', fill: C.bsoft, opacity: 0.75 }, S.s3Child);
    el('line', { x1: 318, y1: 274, x2: 616, y2: 262, stroke: C.b, 'stroke-width': 2.5 }, S.s3Child);

    // Animated points: fade from fictitious dark/white to original 4 colors
    S.s3Pts = pts2.map(function (p) {
      var ficDark = (p[0] > 320); // right side = dark fictitious class at root
      var dot = el('circle', {
        cx: p[0], cy: p[1], r: 9.5,
        fill: ficDark ? C.ink : '#FFFFFF',
        stroke: C.ink, 'stroke-width': 2.2
      }, g3);
      return { dot: dot, col: clCols[p[2]], ficDark: ficDark };
    });

    S.s3LeafTags = el('g', {}, g3);
    t2(S.s3LeafTags, 90, 128, '葉 4：クラス 1', '', { 'font-size': 14.5, 'font-weight': 700, fill: clCols[0] });
    t2(S.s3LeafTags, 90, 446, '葉 5：クラス 2', '', { 'font-size': 14.5, 'font-weight': 700, fill: clCols[1] });
    t2(S.s3LeafTags, 598, 128, '葉 6：クラス 3', '', { 'font-size': 14.5, 'font-weight': 700, fill: clCols[2], 'text-anchor': 'end' });
    t2(S.s3LeafTags, 598, 446, '葉 7：クラス 4', '', { 'font-size': 14.5, 'font-weight': 700, fill: clCols[3], 'text-anchor': 'end' });

    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 132, '1 つの MISOCP で同時最適化', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    S.s3Items = [
      t2(p3, PX, 182, '1. 最小マージン最大化（δ）', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.b }),
      t2(p3, PX, 224, '2. 葉の多クラス誤分類（c<tspan font-size="11" dy="3">1</tspan><tspan dy="-3"> Σ L</tspan><tspan font-size="11" dy="3">t</tspan><tspan dy="-3">）</tspan>', '', { 'font-size': 15.5, fill: C.ink }),
      t2(p3, PX, 266, '3. SVM 距離誤差（c<tspan font-size="11" dy="3">2</tspan><tspan dy="-3"> Σ e</tspan><tspan font-size="11" dy="3">it</tspan><tspan dy="-3">）</tspan>', '', { 'font-size': 15.5, fill: C.ink }),
      t2(p3, PX, 308, '4. 分岐数の複雑さ（c<tspan font-size="11" dy="3">3</tspan><tspan dy="-3"> Σ d</tspan><tspan font-size="11" dy="3">t</tspan><tspan dy="-3">）</tspan>', '', { 'font-size': 15.5, fill: C.ink })
    ];
    el('rect', { x: PX, y: 344, width: 274, height: 100, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.4 }, p3);
    t2(p3, PX + 14, 374, '剪定の工夫（C6a–C6d）', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(p3, PX + 14, 402, '全点を片側へ寄せて d<tspan font-size="11" dy="3">t</tspan><tspan dy="-3"> = 0 とし</tspan>', '', { 'font-size': 14, fill: C.ink });
    t2(p3, PX + 14, 426, '不要な SVM 誤差 e<tspan font-size="11" dy="3">it</tspan><tspan dy="-3"> = 1 を防ぐ</tspan>', '', { 'font-size': 14, fill: C.ink });
    t2(g3, 940, 518, '模式図（論文 Section 3・4）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Real numerical results from Table 3 =====
    var g4 = S.g[3];
    t2(g4, 56, 70, 'UCI 実データ（深さ 3・300 秒）でのテスト精度（論文 Table 3）', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    el('rect', { x: 56, y: 96, width: 576, height: 382, rx: 12, fill: '#FAFBFC', stroke: C.hair, 'stroke-width': 1.4 }, g4);

    // Axis 60..100 -> x0=198, cw=362
    var x0 = 198, cw = 362;
    function bx(v) { return x0 + ((v - 60) / 40) * cw; }
    [60, 70, 80, 90, 100].forEach(function (gv) {
      el('line', { x1: bx(gv), y1: 124, x2: bx(gv), y2: 438, stroke: gv === 60 ? C.ink : '#E2E7EE', 'stroke-width': gv === 60 ? 1.5 : 1 }, g4);
      t2(g4, bx(gv), 460, gv + '%', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });

    // Legend
    el('rect', { x: 198, y: 104, width: 14, height: 10, rx: 2, fill: C.b }, g4);
    t2(g4, 218, 114, 'MOCTSVM', '', { 'font-size': 13.5, 'font-weight': 700, fill: C.b });
    el('rect', { x: 318, y: 104, width: 14, height: 10, rx: 2, fill: C.a }, g4);
    t2(g4, 338, 114, '最良の既存手法（OCT / OCT-H）', '', { 'font-size': 13.5, 'font-weight': 650, fill: C.a });

    // Top 8 datasets by Diff (covering binary & multiclass 2-7 classes, all exact Table 3 values)
    var rows4 = [
      { name: 'Parkinson (K=2)', m: 80.83, b: 74.92, d: '+5.91' },
      { name: 'Dermatology (K=6)', m: 95.39, b: 91.41, d: '+3.98' },
      { name: 'Zoo (K=7)', m: 92.31, b: 89.11, d: '+3.20' },
      { name: 'Thyroid (K=3)', m: 94.57, b: 92.46, d: '+2.11' },
      { name: 'Wine (K=3)', m: 94.13, b: 92.22, d: '+1.90' },
      { name: 'Seeds (K=3)', m: 92.98, b: 91.12, d: '+1.85' },
      { name: 'Heart (K=5)', m: 66.41, b: 65.14, d: '+1.26' },
      { name: 'BreastCancer (K=2)', m: 96.27, b: 95.10, d: '+1.17' }
    ];
    S.s4bars = rows4.map(function (r, idx) {
      var y = 138 + idx * 37;
      t2(g4, x0 - 10, y + 18, r.name, '', { 'font-size': 13.5, fill: C.ink, 'text-anchor': 'end' });
      var b1 = el('rect', { x: x0, y: y, width: 0, height: 12, rx: 3, fill: C.b }, g4);
      var b2 = el('rect', { x: x0, y: y + 14, width: 0, height: 10, rx: 3, fill: C.a }, g4);
      var lbl = t2(g4, bx(r.m) + 8, y + 12, r.d, '', { 'font-size': 13.5, 'font-weight': 700, fill: C.b });
      return { b1: b1, b2: b2, lbl: lbl, w1: bx(r.m) - x0, w2: bx(r.b) - x0 };
    });

    var p4 = S.p4 = el('g', {}, g4);
    t2(p4, PX, 128, 'Table 3 の戦績', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    t2(p4, PX, 186, '11 / 13', '', { 'font-size': 44, 'font-weight': 700, fill: C.b });
    t2(p4, PX, 218, 'UCI データで平均首位', '', { 'font-size': 16, fill: C.ink });
    el('rect', { x: PX, y: 248, width: 274, height: 112, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, p4);
    t2(p4, PX + 14, 278, '多クラスでも高精度', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 14, 306, 'Dermatology（6 クラス）95.39%', '', { 'font-size': 14.5, fill: C.ink });
    t2(p4, PX + 14, 330, 'Zoo（7 クラス）92.31%', '', { 'font-size': 14.5, fill: C.ink });
    t2(p4, PX + 14, 352, 'CART より 17〜19 ポイント超向上', '', { 'font-size': 13.5, fill: C.muted });

    t2(p4, PX, 396, '・Australian・BalanceScale は', '', { 'font-size': 14, fill: C.ink });
    t2(p4, PX, 420, '  OCT-H と 1 ポイント未満の差', '', { 'font-size': 14, fill: C.ink });
    t2(p4, PX, 452, '・標準偏差も全般に小さく安定', '', { 'font-size': 14, fill: C.muted });
    t2(g4, 940, 518, '出典：論文 Table 3（横軸は 60% から開始）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: Summary + Title card =====
    var g5 = S.g[4];
    t2(g5, 56, 108, 'ARXIV:2111.08674 · 2021', '', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'letter-spacing': '0.1em' });
    t2(g5, 56, 166, 'Multiclass Optimal Classification Trees', '', { 'font-size': 32, 'font-weight': 700, fill: C.ink });
    t2(g5, 56, 210, 'with SVM-splits', '', { 'font-size': 32, 'font-weight': 700, fill: C.ink });
    t2(g5, 56, 254, 'SVM 分岐による多クラス最適分類木', '', { 'font-size': 18, fill: C.muted });
    t2(g5, 56, 294, 'Víctor Blanco · Alberto Japón · Justo Puerto', '', { 'font-size': 17, 'font-weight': 600, fill: C.ink });

    el('line', { x1: 56, y1: 324, x2: 904, y2: 324, stroke: C.hair, 'stroke-width': 1.5 }, g5);

    var pts5 = [
      { x: 56, t: '仮想 2 クラスの SVM 分岐', d1: '分岐ノードで元のラベルを外し', d2: '広いマージンで 2 群へ分離' },
      { x: 356, t: '1 つの MISOCP ＋ 強化策', d1: '葉で多クラス誤分類を評価し', d2: '5 種の妥当不等式と前処理で強化' },
      { x: 656, t: 'UCI 13 データ中 11 件首位', d1: '2〜7 クラスで CART・OCT・OCT-H', d2: 'を上回り、ぶれも小さい結果' }
    ];
    pts5.forEach(function (pt) {
      el('rect', { x: pt.x, y: 348, width: 276, height: 108, rx: 10, fill: '#F8FAFF', stroke: C.b, 'stroke-width': 1.4 }, g5);
      t2(g5, pt.x + 16, 382, pt.t, '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
      t2(g5, pt.x + 16, 412, pt.d1, '', { 'font-size': 14, fill: C.ink });
      t2(g5, pt.x + 16, 436, pt.d2, '', { 'font-size': 14, fill: C.ink });
    });
    t2(g5, 56, 496, 'https://arxiv.org/abs/2111.08674   |   非公式の解説（著者によるものではありません）', '', { 'font-size': 14, fill: C.muted });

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
      c.setAttribute('opacity', idx === 0 ? '1' : seg(t, 0.4 + idx * 0.9, 1.2 + idx * 0.9));
    });
    S.p1.setAttribute('opacity', seg(t, 0.3, 1.4));

    // Scene 2 (8..16)
    var k2 = seg(t, 9.0, 10.6);
    S.s2Line.setAttribute('opacity', k2);
    S.s2Q.setAttribute('opacity', seg(t, 10.2, 11.4));
    S.p2.setAttribute('opacity', seg(t, 9.2, 10.6));

    // Scene 3 (16..24): root SVM margin widens -> child splits appear -> original colors return
    var mW = 28 * seg(t, 16.5, 18.2);
    S.s3Band1.setAttribute('points',
      (310 - mW).toFixed(1) + ',110 ' + (310 + mW).toFixed(1) + ',110 ' +
      (326 + mW).toFixed(1) + ',462 ' + (326 - mW).toFixed(1) + ',462');
    S.s3Child.setAttribute('opacity', seg(t, 18.4, 19.6));
    var restore = seg(t, 20.4, 21.4);
    S.s3Pts.forEach(function (o) {
      if (restore > 0.5) {
        o.dot.setAttribute('fill', o.col);
        o.dot.setAttribute('stroke', '#FFFFFF');
      } else {
        o.dot.setAttribute('fill', o.ficDark ? C.ink : '#FFFFFF');
        o.dot.setAttribute('stroke', C.ink);
      }
    });
    S.s3LeafTags.setAttribute('opacity', seg(t, 20.8, 21.8));
    S.p3.setAttribute('opacity', seg(t, 16.4, 17.4));
    S.s3Items.forEach(function (item, idx) {
      item.setAttribute('opacity', seg(t, 17.0 + idx * 0.65, 17.6 + idx * 0.65));
    });

    // Scene 4 (24..33)
    S.s4bars.forEach(function (b, idx) {
      var k = seg(t, 24.3 + idx * 0.34, 25.2 + idx * 0.34);
      b.b1.setAttribute('width', (b.w1 * k).toFixed(1));
      b.b2.setAttribute('width', (b.w2 * k).toFixed(1));
      b.lbl.setAttribute('opacity', seg(t, 24.9 + idx * 0.34, 25.5 + idx * 0.34));
    });
    S.p4.setAttribute('opacity', seg(t, 26.6, 28.0));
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
