// =====================================================================
// teaser-scenes.js — N. Upadhya & E. Cohen,
// Literati: Towards Anytime Optimal Shape Generalized Trees via AO*
// (NeurIPS 2026, arXiv:2609.09299), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: A threshold tree needs two splits on the same feature for a "middle band" class (模式図).
// Scene 2: Existing SGT learners are greedy; enumerating shape functions explodes, |S| = O((M N^K)^(D+1)) (App. A.4).
// Scene 3: Literati's AND/OR graph (split λ+α → shape-function state → refine α / commit AND) + two selection rules (模式図).
// Scene 4: Table 1 train accuracy at D = 6 and Table 2 average test accuracy.
// Scene 5: Takeaway badges + title card.
// Colours: orange = threshold splits / greedy SGT / existing optimal-tree baselines;
//          blue   = shape-function splits searched optimally by Literati.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '最適決定木の分岐はしきい値だけなので、<span class="A">中央の区間だけを分けるにも同じ特徴量で2回分岐する</span>。', en: '' },
    { ja: '形状関数で分岐する木（SGT）は表現力が高いが、<span class="A">学習法は貪欲法だけで、候補をすべて並べると探索が爆発する</span>。', en: '' },
    { ja: 'Literati は<span class="B">形状関数を変化点1つずつ組み立てる AND/OR グラフを AO* で解き、選び方を2か所変えて良い木を早く見つける</span>。', en: '' },
    { ja: '24 データの深さ 6 で訓練精度 <span class="B">92.69%</span>、調整後のテスト精度の平均も <span class="B">90.6%</span> で、比べた手法で最も高い。', en: '' },
    { ja: '形状関数の分岐を最適に学習でき、途中で打ち切っても良い木を返す。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 660;

  function txt(g, x, y, s, a) { return t2(g, x, y, s, '', a); }

  // toy 1-D data: class "o" (orange-ish dots) in the middle band, class "x" outside
  var DOTS = (function () {
    var r = H.rng ? H.rng(7) : Math.random, out = [];
    for (var i = 0; i < 26; i++) {
      var v = 0.03 + 0.94 * (i + 0.5 * r()) / 26;
      out.push({ v: v, mid: v > 0.38 && v < 0.68, dy: (r() - 0.5) * 18 });
    }
    return out;
  })();

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: threshold tree needs two splits on the same feature (schematic) =====
    var g1 = S.g[0];
    txt(g1, 60, 72, '中央の区間だけが別のクラスになる 1 つの特徴量（模式図）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var AX0 = 80, AXW = 500, AY = 150;
    el('line', { x1: AX0, y1: AY + 22, x2: AX0 + AXW, y2: AY + 22, stroke: C.gray, 'stroke-width': 2 }, g1);
    txt(g1, AX0 + AXW, AY + 46, 'x_j', { 'font-size': 16, fill: C.muted, 'text-anchor': 'end', 'font-style': 'italic' });
    S.s1dots = DOTS.map(function (d) {
      var cx = AX0 + d.v * AXW;
      return el('circle', { cx: cx, cy: AY + d.dy * 0.6, r: 7, fill: d.mid ? '#16202E' : '#FFFFFF', stroke: '#16202E', 'stroke-width': 1.8 }, g1);
    });
    var th1 = AX0 + 0.38 * AXW, th2 = AX0 + 0.68 * AXW;
    S.s1th = el('g', {}, g1);
    [th1, th2].forEach(function (x, i) {
      el('line', { x1: x, y1: AY - 26, x2: x, y2: AY + 30, stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '7 5' }, S.s1th);
      txt(S.s1th, x, AY - 34, i === 0 ? 'θ₁' : 'θ₂', { 'font-size': 16, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    });
    // threshold tree (two nodes, same feature)
    S.s1tree = el('g', {}, g1);
    var T = S.s1tree;
    el('rect', { x: 230, y: 232, width: 200, height: 46, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, T);
    txt(T, 330, 262, 'x_j ≤ θ₁ ?', { 'font-size': 17, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    el('line', { x1: 290, y1: 278, x2: 170, y2: 330, stroke: C.a, 'stroke-width': 2 }, T);
    el('line', { x1: 370, y1: 278, x2: 440, y2: 330, stroke: C.a, 'stroke-width': 2 }, T);
    el('circle', { cx: 160, cy: 352, r: 20, fill: '#FFFFFF', stroke: '#16202E', 'stroke-width': 2 }, T);
    el('rect', { x: 345, y: 330, width: 200, height: 46, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, T);
    txt(T, 445, 360, 'x_j ≤ θ₂ ?', { 'font-size': 17, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    el('line', { x1: 405, y1: 376, x2: 360, y2: 420, stroke: C.a, 'stroke-width': 2 }, T);
    el('line', { x1: 485, y1: 376, x2: 530, y2: 420, stroke: C.a, 'stroke-width': 2 }, T);
    el('circle', { cx: 352, cy: 440, r: 20, fill: '#16202E' }, T);
    el('circle', { cx: 538, cy: 440, r: 20, fill: '#FFFFFF', stroke: '#16202E', 'stroke-width': 2 }, T);
    txt(T, 60, 498, '同じ特徴量 x_j で 2 回分岐し、木が 1 段深くなる', { 'font-size': 15.5, 'font-weight': 650, fill: C.a });

    var p1 = S.p1 = el('g', {}, g1);
    txt(p1, PX, 150, 'しきい値の木の限界', { 'font-size': 19, 'font-weight': 700, fill: C.a });
    txt(p1, PX, 192, 'GOSDT、STreeD、ConTree など', { 'font-size': 16, fill: C.ink });
    txt(p1, PX, 220, '最適決定木の手法の分岐は', { 'font-size': 16, fill: C.ink });
    txt(p1, PX, 248, 'すべて x_j ≤ θ の形。', { 'font-size': 16, fill: C.ink });
    txt(p1, PX, 296, '非線形な関係を表すには', { 'font-size': 15.5, fill: C.muted });
    txt(p1, PX, 324, '同じ特徴量での分岐を重ねた', { 'font-size': 15.5, fill: C.muted });
    txt(p1, PX, 352, '深い木が必要になる。', { 'font-size': 15.5, fill: C.muted });
    txt(g1, 940, 522, '模式図（論文の 1 節・2.3 節の説明から）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: greedy SGT learners, and the explosion of shape-function candidates =====
    var g2 = S.g[1];
    txt(g2, 60, 72, '形状関数で分岐する木（SGT）を最適に学習する難しさ', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('circle', { cx: 330, cy: 132, r: 30, fill: '#FFFFFF', stroke: '#16202E', 'stroke-width': 2 }, g2);
    txt(g2, 330, 138, 'ノード', { 'font-size': 14, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    // fan of candidate shape functions (toy patterns: which intervals go right)
    var PAT = [
      [0, 1, 1, 1, 1], [0, 0, 1, 1, 1], [0, 0, 0, 1, 1], [0, 1, 0, 0, 0], [0, 1, 1, 0, 0],
      [0, 0, 1, 0, 0], [0, 1, 0, 1, 1], [0, 0, 1, 1, 0], [0, 1, 1, 0, 1], [0, 1, 0, 1, 0]
    ];
    S.s2c = PAT.map(function (pt, i) {
      var g = el('g', {}, g2);
      var col = i % 5, row = Math.floor(i / 5);
      var x = 70 + col * 106, y = 214 + row * 74;
      el('line', { x1: 330, y1: 162, x2: x + 46, y2: y, stroke: '#E8B89A', 'stroke-width': 1.4 }, g);
      el('rect', { x: x, y: y, width: 92, height: 34, rx: 4, fill: '#FFFFFF', stroke: C.a, 'stroke-width': 1.5 }, g);
      pt.forEach(function (b, k) {
        if (b) el('rect', { x: x + 1 + k * 18, y: y + 1, width: 18, height: 32, fill: '#FCEBDF' }, g);
      });
      for (var k = 1; k < 5; k++) el('line', { x1: x + k * 18.4, y1: y + 26, x2: x + k * 18.4, y2: y + 34, stroke: C.a, 'stroke-width': 1.2 }, g);
      return g;
    });
    txt(g2, 590, 372, '…', { 'font-size': 26, fill: C.a, 'text-anchor': 'end' });
    S.s2box = el('g', {}, g2);
    el('rect', { x: 60, y: 396, width: 552, height: 96, rx: 14, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, S.s2box);
    txt(S.s2box, 336, 438, '状態の数 O((M·N^K)^(D+1))', { 'font-size': 23, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    txt(S.s2box, 336, 472, '変化点の候補をすべて使うと、形状関数の状態が深さとともに爆発する', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });

    var p2 = S.p2 = el('g', {}, g2);
    txt(p2, PX, 150, 'これまでの SGT の学習', { 'font-size': 19, 'font-weight': 700, fill: C.a });
    txt(p2, PX, 192, 'ShapeCART はノードごとに', { 'font-size': 16, fill: C.ink });
    txt(p2, PX, 220, '不純度を改善する貪欲法で、', { 'font-size': 16, fill: C.ink });
    txt(p2, PX, 248, '最適性の保証がない。', { 'font-size': 16, fill: C.ink });
    txt(p2, PX, 296, '1 ノードの形状関数の候補は', { 'font-size': 15.5, fill: C.muted });
    txt(p2, PX, 324, 'しきい値よりはるかに多く、', { 'font-size': 15.5, fill: C.muted });
    txt(p2, PX, 352, 'そのまま並べると解けない。', { 'font-size': 15.5, fill: C.muted });
    txt(g2, 940, 522, '模式図（状態の数は論文の Appendix A.4、Eq. 22）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: Literati's AND/OR graph (schematic) =====
    var g3 = S.g[2];
    txt(g3, 60, 72, 'Literati の AND/OR グラフ：形状関数を変化点 1 つずつ組み立てる（模式図）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.s3root = el('g', {}, g3);
    el('circle', { cx: 300, cy: 128, r: 34, fill: '#FFFFFF', stroke: '#16202E', 'stroke-width': 2.2 }, S.s3root);
    txt(S.s3root, 300, 134, '(D_s, d)', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    txt(S.s3root, 380, 112, 'データ状態', { 'font-size': 14, fill: C.muted });
    // split edges
    S.s3split = el('g', {}, g3);
    var SX = [110, 250, 390, 530];
    var SL = ['x₁: {1}', 'x₁: {2}', 'x₂: {1}', 'x₃: {2}'];
    SX.forEach(function (x, i) {
      el('line', { x1: 300, y1: 162, x2: x + 50, y2: 218, stroke: C.b, 'stroke-width': 2 }, S.s3split);
      el('rect', { x: x, y: 220, width: 100, height: 40, rx: 4, fill: i === 0 ? '#E7EEFC' : '#FFFFFF', stroke: C.b, 'stroke-width': 1.8 }, S.s3split);
      txt(S.s3split, x + 50, 245, SL[i], { 'font-size': 14.5, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    txt(S.s3split, 152, 196, 'Split：λ + α', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'end' });
    // refine
    S.s3ref = el('g', {}, g3);
    el('line', { x1: 160, y1: 260, x2: 330, y2: 338, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '7 4' }, S.s3ref);
    el('rect', { x: 290, y: 340, width: 120, height: 40, rx: 4, fill: '#FFFFFF', stroke: C.b, 'stroke-width': 1.8 }, S.s3ref);
    txt(S.s3ref, 350, 365, 'x₁: {1, 3}', { 'font-size': 14.5, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    txt(S.s3ref, 262, 298, 'Refine：+α', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    // commit (AND)
    S.s3com = el('g', {}, g3);
    el('line', { x1: 160, y1: 260, x2: 100, y2: 410, stroke: '#16202E', 'stroke-width': 2 }, S.s3com);
    el('line', { x1: 160, y1: 260, x2: 220, y2: 410, stroke: '#16202E', 'stroke-width': 2 }, S.s3com);
    el('path', { d: 'M 135 322 Q 160 340 185 322', fill: 'none', stroke: '#16202E', 'stroke-width': 2 }, S.s3com);
    el('circle', { cx: 96, cy: 438, r: 28, fill: '#FFFFFF', stroke: '#16202E', 'stroke-width': 2 }, S.s3com);
    el('circle', { cx: 224, cy: 438, r: 28, fill: '#FFFFFF', stroke: '#16202E', 'stroke-width': 2 }, S.s3com);
    txt(S.s3com, 96, 444, 'L, d−1', { 'font-size': 13, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    txt(S.s3com, 224, 444, 'R, d−1', { 'font-size': 13, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    txt(S.s3com, 60, 308, 'Commit', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    txt(S.s3com, 60, 328, '（AND）', { 'font-size': 14, fill: C.muted });
    S.s3rr = el('g', {}, g3);
    txt(S.s3rr, 160, 498, '左 → 右 → 左 …（ラウンドロビン）', { 'font-size': 14.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    S.s3hl = [el('circle', { cx: 96, cy: 438, r: 33, fill: 'none', stroke: C.b, 'stroke-width': 3.5 }, S.s3rr),
              el('circle', { cx: 224, cy: 438, r: 33, fill: 'none', stroke: C.b, 'stroke-width': 3.5 }, S.s3rr)];

    var p3 = S.p3 = el('g', {}, g3);
    el('rect', { x: PX - 14, y: 112, width: 290, height: 146, rx: 12, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 1.6 }, p3);
    txt(p3, PX, 142, 'OR の選択', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    txt(p3, PX, 172, '許容ヒューリスティックでは', { 'font-size': 15, fill: C.ink });
    txt(p3, PX, 197, '候補の値が λ + 2α で並ぶ。', { 'font-size': 15, fill: C.ink });
    txt(p3, PX, 228, 'CART の先読み Ṽ で選ぶ', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    el('rect', { x: PX - 14, y: 274, width: 290, height: 146, rx: 12, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 1.6 }, p3);
    txt(p3, PX, 304, 'AND の選択', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    txt(p3, PX, 334, '値が悪い子ばかり選ぶと', { 'font-size': 15, fill: C.ink });
    txt(p3, PX, 359, 'もう片方が手つかずになる。', { 'font-size': 15, fill: C.ink });
    txt(p3, PX, 390, '左右を交互に展開する', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    txt(p3, PX - 14, 452, '枝刈りと完了の判定は許容な V だけで', { 'font-size': 14, fill: C.muted });
    txt(p3, PX - 14, 476, '行うので、終了時の木は最適のまま。', { 'font-size': 14, fill: C.muted });
    txt(g3, 940, 522, '模式図（論文の 3.1 節・3.2 節、Figure 1）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: results (Table 1 at D = 6, Table 2) =====
    var g4 = S.g[3];
    txt(g4, 60, 70, '24 データの平均（論文の Table 1・Table 2）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    txt(g4, 60, 104, '訓練精度、深さ 6・1 時間の制限（横軸は 70% から）', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });
    var tr = [
      { m: 'Literati（K=3）', v: 92.69, c: C.b },
      { m: 'Literati（K=1）', v: 92.28, c: C.b },
      { m: 'LDS-DL8.5', v: 90.50, c: C.a },
      { m: 'ShapeTAO（K=3）', v: 89.49, c: '#94A3B8' },
      { m: 'STreeD', v: 88.26, c: C.a },
      { m: 'ConTree', v: 84.35, c: C.a },
      { m: 'DPDT', v: 71.52, c: C.a }
    ];
    function wOf(v, lo, hi, W) { return Math.max(4, (v - lo) / (hi - lo) * W); }
    S.s4a = tr.map(function (r, i) {
      var y = 118 + i * 30;
      txt(g4, 196, y + 17, r.m, { 'font-size': 14, 'font-weight': r.c === C.b ? 700 : 500, fill: r.c === C.b ? C.b : C.ink, 'text-anchor': 'end' });
      var w = wOf(r.v, 70, 95, 330);
      var b = el('rect', { x: 206, y: y + 3, width: 0, height: 19, rx: 3, fill: r.c }, g4);
      var l = txt(g4, 214 + w, y + 18, r.v.toFixed(2) + '%', { 'font-size': 14, 'font-weight': 700, fill: r.c === '#94A3B8' ? C.muted : r.c });
      return { b: b, l: l, w: w };
    });
    el('line', { x1: 60, y1: 340, x2: 612, y2: 340, stroke: '#D9DEE6', 'stroke-width': 1.2 }, g4);
    txt(g4, 60, 368, 'テスト精度の平均、15 分の学習予算で調整（横軸は 80% から）', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });
    var te = [
      { m: 'Literati', v: 90.6, c: C.b },
      { m: 'ShapeTAO', v: 89.6, c: '#94A3B8' },
      { m: 'LDS-DL8.5', v: 89.6, c: C.a },
      { m: 'DPDT', v: 89.3, c: C.a }
    ];
    S.s4b = te.map(function (r, i) {
      var y = 380 + i * 30;
      txt(g4, 196, y + 17, r.m, { 'font-size': 14, 'font-weight': r.c === C.b ? 700 : 500, fill: r.c === C.b ? C.b : C.ink, 'text-anchor': 'end' });
      var w = wOf(r.v, 80, 92, 330);
      var b = el('rect', { x: 206, y: y + 3, width: 0, height: 19, rx: 3, fill: r.c }, g4);
      var l = txt(g4, 214 + w, y + 18, r.v.toFixed(1) + '%', { 'font-size': 14, 'font-weight': 700, fill: r.c === '#94A3B8' ? C.muted : r.c });
      return { b: b, l: l, w: w };
    });
    var p4 = S.p4 = el('g', {}, g4);
    el('rect', { x: PX - 14, y: 108, width: 290, height: 120, rx: 12, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 1.6 }, p4);
    txt(p4, PX, 138, '形状関数の効果', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    txt(p4, PX, 168, 'K を 1 → 2 で約 0.4 ポイント', { 'font-size': 15, fill: C.ink });
    txt(p4, PX, 194, 'K = 3 はどの深さでも最高', { 'font-size': 15, fill: C.ink });
    el('rect', { x: PX - 14, y: 244, width: 290, height: 120, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6 }, p4);
    txt(p4, PX, 274, 'DPDT は途中の解を返さない', { 'font-size': 15.5, 'font-weight': 700, fill: C.a });
    txt(p4, PX, 304, '時間切れで深さ 6 は 71.52%', { 'font-size': 15, fill: C.ink });
    txt(p4, PX, 330, '（葉 1 つの木の精度で補完）', { 'font-size': 14, fill: C.muted });
    el('rect', { x: PX - 14, y: 380, width: 290, height: 100, rx: 12, fill: '#FFFFFF', stroke: C.b, 'stroke-width': 1.6 }, p4);
    txt(p4, PX, 410, '平均順位でも有意に上', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    txt(p4, PX, 440, 'どのベースラインより高い', { 'font-size': 15, fill: C.ink });
    txt(p4, PX, 464, '（Wilcoxon、論文の Figure 4）', { 'font-size': 14, fill: C.muted });
    txt(g4, 940, 522, '論文の Table 1・Table 2 の数値から作図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: takeaway + title card =====
    var g5 = S.g[4];
    var badges = [
      { y: 66,  title: 'SGT の最適な学習', desc: '木の構造と形状関数の複雑さ（変化点の数）を、AND/OR グラフ上で同時に最適にする。' },
      { y: 150, title: '最適性を保ったまま途中でも良い木', desc: 'OR は CART の先読みで、AND は左右交互に選ぶ。展開の順番だけを変えるので最適性は崩れない。' },
      { y: 234, title: '24 データで最も高い精度', desc: '深さ 6 の訓練精度 92.69%（K = 3）、調整後のテスト精度の平均 90.6%。' }
    ];
    S.s5b = badges.map(function (b) {
      var bg = el('g', {}, g5);
      el('rect', { x: 60, y: b.y, width: 840, height: 68, rx: 12, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 1.5 }, bg);
      txt(bg, 82, b.y + 28, b.title, { 'font-size': 16.5, 'font-weight': 700, fill: C.b });
      txt(bg, 82, b.y + 53, b.desc, { 'font-size': 14.5, fill: C.ink });
      return bg;
    });
    S.s5card = el('g', {}, g5);
    el('rect', { x: 60, y: 328, width: 840, height: 162, rx: 14, fill: '#16202E' }, S.s5card);
    txt(S.s5card, 88, 362, 'NeurIPS 2026 · arXiv:2609.09299', { 'font-size': 14, 'font-weight': 650, fill: '#93C5FD' });
    txt(S.s5card, 88, 400, 'Literati: Towards Anytime Optimal Shape Generalized Trees via AO*', { 'font-size': 21, 'font-weight': 700, fill: '#FFFFFF' });
    txt(S.s5card, 88, 436, 'Nakul Upadhya, Eldan Cohen（University of Toronto）', { 'font-size': 15, fill: '#E2E8F0' });
    txt(S.s5card, 88, 468, 'https://arxiv.org/abs/2609.09299  ·  github.com/upadhyan/literati', { 'font-size': 14, fill: '#94A3B8' });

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

    if (a1 > 0.002) {
      S.s1dots.forEach(function (d, i) { d.setAttribute('opacity', seg(t, 0.3 + i * 0.04, 0.8 + i * 0.04).toFixed(3)); });
      S.s1th.setAttribute('opacity', seg(t, 2.0, 2.8).toFixed(3));
      S.s1tree.setAttribute('opacity', seg(t, 3.0, 4.0).toFixed(3));
      S.p1.setAttribute('opacity', seg(t, 1.6, 2.4).toFixed(3));
    }
    if (a2 > 0.002) {
      S.s2c.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.5 + i * 0.25, 9.0 + i * 0.25).toFixed(3)); });
      S.s2box.setAttribute('opacity', seg(t, 11.6, 12.4).toFixed(3));
      S.p2.setAttribute('opacity', seg(t, 9.4, 10.2).toFixed(3));
    }
    if (a3 > 0.002) {
      S.s3root.setAttribute('opacity', seg(t, 16.3, 16.8).toFixed(3));
      S.s3split.setAttribute('opacity', seg(t, 16.9, 17.7).toFixed(3));
      S.s3com.setAttribute('opacity', seg(t, 18.0, 18.8).toFixed(3));
      S.s3ref.setAttribute('opacity', seg(t, 18.8, 19.6).toFixed(3));
      S.p3.setAttribute('opacity', seg(t, 19.6, 20.4).toFixed(3));
      S.s3rr.setAttribute('opacity', seg(t, 20.4, 21.0).toFixed(3));
      var side = Math.floor(Math.max(0, t - 20.4) / 0.8) % 2;
      S.s3hl[0].setAttribute('opacity', side === 0 ? '1' : '0');
      S.s3hl[1].setAttribute('opacity', side === 1 ? '1' : '0');
    }
    if (a4 > 0.002) {
      S.s4a.forEach(function (it, i) {
        var k = seg(t, 24.4 + i * 0.35, 25.1 + i * 0.35);
        it.b.setAttribute('width', (it.w * k).toFixed(1));
        it.l.setAttribute('opacity', seg(t, 24.8 + i * 0.35, 25.3 + i * 0.35).toFixed(3));
      });
      S.s4b.forEach(function (it, i) {
        var k = seg(t, 27.4 + i * 0.4, 28.1 + i * 0.4);
        it.b.setAttribute('width', (it.w * k).toFixed(1));
        it.l.setAttribute('opacity', seg(t, 27.8 + i * 0.4, 28.3 + i * 0.4).toFixed(3));
      });
      S.p4.setAttribute('opacity', seg(t, 29.4, 30.2).toFixed(3));
    }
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
