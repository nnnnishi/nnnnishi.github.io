// =====================================================================
// teaser-scenes.js — Lemaire, Aglin, Nijssen, Interpretable Quantile Regression by
// Optimal Decision Trees (IDA 2024, arXiv:2604.21042), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: A mean or a single quantile hides the shape of the conditional distribution (toy data).
// Scene 2: One DL8.5 search per quantile: time grows with the number of trees (paper Fig. 1 values).
// Scene 3: QDL8.5: one search, per-quantile error/bound vectors, prune only when no quantile can improve.
// Scene 4: Running time vs number of trees, log-log (paper Fig. 1 values from the LaTeX source).
// Scene 5: Takeaway + title card.
// Colours: orange = single tree / naive per-quantile search; blue = QDL8.5.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '平均を予測する木からは目的変数のばらつきが分からない。<span class="A">1 本の分位点回帰木</span>では分位点 q を 1 つ選ぶしかない。', en: '' },
    { ja: '分位点ごとに <span class="A">DL8.5 を独立に実行</span>すると同じ探索を繰り返し、計算時間が木の数に比例して増える。', en: '' },
    { ja: '<span class="B">QDL8.5</span> は誤差と上界を分位点ごとに並べて持ち、1 回の探索ですべての分位点の最適な木を求める。', en: '' },
    { ja: '木を 5 本から 300 本に増やしても、<span class="B">QDL8.5 の計算時間は 126〜171 秒</span>にとどまった。', en: '' },
    { ja: '分位点ごとの最適な浅い木を一度の探索で求め、条件つき分布の全体を読める形で表す。', en: '' }
  ];

  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  // paper Fig. 1 (coordinates in the arXiv LaTeX source)
  var NTREES = [5, 15, 25, 50, 100, 300];
  var NAIVE = [597.77, 1831.66, 3095.14, 6046.33, 12408.28, 35297.62];
  var QDL = [126.06, 169.22, 134.32, 150.47, 170.55, 152.22];

  function fmt(v) { return Math.round(v).toLocaleString('en-US'); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: a mean or one quantile hides the distribution (toy) =====
    var g1 = S.g[0];
    t2(g1, 70, 78, 'ある葉に届いたデータの目的変数 y の分布（架空の例）', '', { 'font-size': 16.5, 'font-weight': 650, fill: C.ink });
    var X0 = 90, X1 = 580, BASE = 400, YMAX = 18, NB = 30;
    function px(y) { return X0 + (X1 - X0) * y / YMAX; }
    function dens(y) {
      var a = Math.exp(-0.5 * Math.pow((y - 3) / 1, 2)) / 1;
      var b = Math.exp(-0.5 * Math.pow((y - 10.5) / 2.4, 2)) / 2.4;
      return 0.35 * a + 0.65 * b;
    }
    var w = (X1 - X0) / NB, dmax = 0, ds = [];
    for (var i = 0; i < NB; i++) { var d = dens((i + 0.5) * YMAX / NB); ds.push(d); if (d > dmax) dmax = d; }
    S.s1bars = ds.map(function (d, i) {
      var h = 230 * d / dmax;
      return { r: el('rect', { x: X0 + i * w + 1, y: BASE, width: w - 2, height: 0, fill: '#CBD2DC' }, g1), h: h };
    });
    el('line', { x1: X0, y1: BASE, x2: X1, y2: BASE, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    t2(g1, X1, BASE + 26, 'y', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    // mean and 0.9 quantile of the toy mixture
    var mean = 0.35 * 3 + 0.65 * 10.5;
    var cum = 0, tot = 0, q90 = 0, step = 0.01, y;
    for (y = 0; y < YMAX; y += step) tot += dens(y) * step;
    for (y = 0; y < YMAX; y += step) { cum += dens(y) * step; if (cum >= 0.9 * tot) { q90 = y; break; } }
    S.s1mean = el('g', {}, g1);
    el('line', { x1: px(mean), y1: BASE, x2: px(mean), y2: 140, stroke: C.ink, 'stroke-width': 2.5, 'stroke-dasharray': '6 5' }, S.s1mean);
    t2(S.s1mean, px(mean), 128, '平均', '', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    S.s1q = el('g', {}, g1);
    el('line', { x1: px(q90), y1: BASE, x2: px(q90), y2: 140, stroke: C.a, 'stroke-width': 3 }, S.s1q);
    t2(S.s1q, px(q90), 128, 'q = 0.9 の予測', '', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    t2(g1, 70, 456, '山が 2 つあっても、予測は 1 つの値しか返さない', '', { 'font-size': 15, fill: C.muted });

    var p1 = S.p1 = el('g', {}, g1);
    el('rect', { x: PX, y: 96, width: 284, height: 300, rx: 12, fill: '#FCEBDF' }, p1);
    t2(p1, PX + 20, 132, '1 本の木が返すのは', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX + 20, 160, '葉ごとに 1 つの値', '', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    t2(p1, PX + 20, 210, '・平均：ばらつきが見えない', '', { 'font-size': 15, fill: C.ink });
    t2(p1, PX + 20, 244, '・分位点回帰木：q を 1 つ', '', { 'font-size': 15, fill: C.ink });
    t2(p1, PX + 20, 268, '　選ばなければならない', '', { 'font-size': 15, fill: C.ink });
    t2(p1, PX + 20, 318, '知りたいのは', '', { 'font-size': 15, fill: C.muted });
    t2(p1, PX + 20, 346, '分布の全体', '', { 'font-size': 19, 'font-weight': 700, fill: C.ink });
    t2(g1, 936, 514, '模式図（データは架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 2: one search per quantile =====
    var g2 = S.g[1];
    t2(g2, 70, 78, '分位点ごとに DL8.5 の探索をやり直す', '', { 'font-size': 16.5, 'font-weight': 650, fill: C.ink });
    S.s2trees = [0, 1, 2, 3, 4].map(function (k) {
      var g = el('g', {}, g2), cx = 118 + k * 104;
      el('rect', { x: cx - 44, y: 96, width: 88, height: 104, rx: 8, fill: '#fff', stroke: C.a, 'stroke-width': 1.5 }, g);
      t2(g, cx, 118, 'q' + ['₁', '₂', '₃', '₄', '₅'][k], '', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
      el('circle', { cx: cx, cy: 138, r: 6, fill: C.a }, g);
      el('line', { x1: cx, y1: 144, x2: cx - 20, y2: 166, stroke: C.a, 'stroke-width': 1.5 }, g);
      el('line', { x1: cx, y1: 144, x2: cx + 20, y2: 166, stroke: C.a, 'stroke-width': 1.5 }, g);
      el('circle', { cx: cx - 20, cy: 171, r: 5, fill: C.a }, g);
      el('circle', { cx: cx + 20, cy: 171, r: 5, fill: C.a }, g);
      t2(g, cx, 194, '{a}, {¬a} …', '', { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'middle' });
      return g;
    });
    t2(g2, 70, 236, '素朴な方法の計算時間（論文の Figure 1 の値）', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.ink });
    var BX = 170, BW = 330;
    S.s2bars = NTREES.map(function (n, i) {
      var yy = 262 + i * 34;
      t2(g2, BX - 12, yy + 17, n + ' 本', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'end' });
      var r = el('rect', { x: BX, y: yy, width: 0, height: 24, rx: 3, fill: C.a }, g2);
      var wv = BW * NAIVE[i] / NAIVE[5];
      var l = t2(g2, BX + wv + 8, yy + 17, fmt(NAIVE[i]) + ' 秒', '', { 'font-size': 14, 'font-weight': 600, fill: C.a });
      return { r: r, l: l, w: wv, t0: 10.2 + i * 0.45 };
    });
    var p2 = S.p2 = el('g', {}, g2);
    el('rect', { x: PX, y: 96, width: 284, height: 190, rx: 12, fill: '#FCEBDF' }, p2);
    t2(p2, PX + 142, 132, '300 本を独立に学習', '', { 'font-size': 15.5, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    t2(p2, PX + 142, 196, '35,298 秒', '', { 'font-size': 40, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    t2(p2, PX + 142, 236, '木の数にほぼ比例して増える', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    t2(p2, PX, 330, '近い分位点の木は似ているのに、', '', { 'font-size': 15, fill: C.ink });
    t2(p2, PX, 358, '同じアイテム集合を何度も調べる', '', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    t2(g2, 936, 514, '上は模式図、棒は論文の Figure 1 の値', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 3: QDL8.5 shared search =====
    var g3 = S.g[2];
    t2(g3, 70, 78, 'QDL8.5：1 つの探索の各ノードに分位点ごとの誤差を持つ', '', { 'font-size': 16.5, 'font-weight': 650, fill: C.ink });
    var nodes = [
      { x: 330, y: 134, p: -1, lab: '∅' },
      { x: 200, y: 232, p: 0, lab: '{¬a}' }, { x: 460, y: 232, p: 0, lab: '{a}' },
      { x: 130, y: 340, p: 1, lab: '{¬a, ¬b}' }, { x: 270, y: 340, p: 1, lab: '{¬a, b}' },
      { x: 390, y: 340, p: 2, lab: '{a, ¬c}' }, { x: 530, y: 340, p: 2, lab: '{a, c}' }
    ];
    var NV = 5, vals = [[.9, .8, .7, .8, .9], [.5, .6, .4, .5, .6], [.7, .5, .6, .7, .5], [.3, .4, .2, .3, .4], [.4, .3, .5, .2, .3], [.5, .4, .3, .4, .5], [.6, .7, .6, .5, .7]];
    nodes.forEach(function (n) { if (n.p >= 0) el('line', { x1: nodes[n.p].x, y1: nodes[n.p].y + 30, x2: n.x, y2: n.y - 30, stroke: C.gray, 'stroke-width': 2 }, g3); });
    S.s3nodes = nodes.map(function (n, k) {
      var g = el('g', {}, g3);
      var box = el('rect', { x: n.x - 58, y: n.y - 30, width: 116, height: 60, rx: 8, fill: '#fff', stroke: C.b, 'stroke-width': 1.6 }, g);
      t2(g, n.x, n.y - 10, n.lab, '', { 'font-size': 14, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
      var bars = [];
      for (var j = 0; j < NV; j++) {
        var bh = 22 * vals[k][j];
        bars.push(el('rect', { x: n.x - 44 + j * 18, y: n.y + 24 - bh, width: 12, height: bh, fill: C.b, opacity: 0.25 }, g));
      }
      return { g: g, box: box, bars: bars };
    });
    // prune marks on the last node: all quantiles hopeless -> pruned
    S.s3x = el('g', {}, g3);
    el('line', { x1: 500, y1: 310, x2: 560, y2: 370, stroke: C.ink, 'stroke-width': 3 }, S.s3x);
    el('line', { x1: 560, y1: 310, x2: 500, y2: 370, stroke: C.ink, 'stroke-width': 3 }, S.s3x);
    S.s3lab = t2(g3, 530, 406, '全分位点で見込みなし → 刈る', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    S.s3lab2 = t2(g3, 270, 406, '1 つでも見込みあり → 調べる', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    t2(g3, 70, 458, '棒 1 本が 1 つの分位点の誤差（5 本は q₁〜q₅ のイメージ）', '', { 'font-size': 14.5, fill: C.muted });

    var p3 = S.p3 = el('g', {}, g3);
    el('rect', { x: PX, y: 96, width: 284, height: 330, rx: 12, fill: C.bsoft }, p3);
    t2(p3, PX + 20, 132, '変えたのは 3 点', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p3, PX + 20, 176, '① 誤差・上界・下界を', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX + 20, 200, '　分位点ごとのベクトルに', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX + 20, 244, '② どの分位点にも見込みが', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX + 20, 268, '　ないときだけ枝を刈る', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX + 20, 312, '③ 葉の損失は全分位点ぶんを', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX + 20, 336, '　まとめて計算しキャッシュ', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX + 20, 384, 'O(N + |q|) で計算できる', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    t2(g3, 936, 514, '論文の 4 節と Algorithm 2 にもとづく模式図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 4: running time vs number of trees (log-log) =====
    var g4 = S.g[3];
    t2(g4, 70, 70, '木の数と計算時間（両軸とも対数目盛、論文の Figure 1 の値）', '', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    var CX0 = 130, CX1 = 580, CY0 = 96, CY1 = 420;
    function lx(n) { return CX0 + (Math.log(n) - Math.log(4)) / (Math.log(350) - Math.log(4)) * (CX1 - CX0); }
    function ly(v) { return CY1 - (Math.log(v) - Math.log(80)) / (Math.log(45000) - Math.log(80)) * (CY1 - CY0); }
    el('rect', { x: CX0, y: CY0, width: CX1 - CX0, height: CY1 - CY0, fill: '#fff', stroke: C.hair }, g4);
    [100, 1000, 10000].forEach(function (v) {
      el('line', { x1: CX0, y1: ly(v), x2: CX1, y2: ly(v), stroke: C.hair, 'stroke-dasharray': '4 4' }, g4);
      t2(g4, CX0 - 10, ly(v) + 5, v.toLocaleString('en-US'), '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    });
    NTREES.forEach(function (n) {
      t2(g4, lx(n), CY1 + 24, String(n), '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    t2(g4, (CX0 + CX1) / 2, CY1 + 50, '学習する木の数', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    t2(g4, CX0 - 10, CY0 - 10, '秒', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    function series(vals, col) {
      var segs = [], pts = [];
      for (var i = 0; i < vals.length; i++) {
        if (i > 0) segs.push(el('line', { x1: lx(NTREES[i - 1]), y1: ly(vals[i - 1]), x2: lx(NTREES[i]), y2: ly(vals[i]), stroke: col, 'stroke-width': 2.6 }, g4));
        pts.push(el('rect', { x: lx(NTREES[i]) - 5, y: ly(vals[i]) - 5, width: 10, height: 10, fill: '#fff', stroke: col, 'stroke-width': 2.2 }, g4));
      }
      return { segs: segs, pts: pts };
    }
    S.s4n = series(NAIVE, C.a);
    S.s4q = series(QDL, C.b);
    S.s4ln = t2(g4, lx(300) - 14, ly(NAIVE[5]) + 6, '独立に探索', '', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'end' });
    S.s4lq = t2(g4, lx(300) - 14, ly(QDL[5]) - 14, 'QDL8.5', '', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'end' });

    var p4 = S.p4 = el('g', {}, g4);
    el('rect', { x: PX, y: 96, width: 284, height: 176, rx: 12, fill: C.bsoft }, p4);
    t2(p4, PX + 142, 128, '300 本の木を学習', '', { 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    t2(p4, PX + 142, 182, '152 秒', '', { 'font-size': 40, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(p4, PX + 142, 220, '独立に探索すると 35,298 秒', '', { 'font-size': 14.5, fill: C.a, 'text-anchor': 'middle' });
    t2(p4, PX + 142, 248, '5 本で 126 秒、100 本で 171 秒', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    el('rect', { x: PX, y: 292, width: 284, height: 132, rx: 12, fill: '#F2F4F7' }, p4);
    t2(p4, PX + 142, 326, '5 本のときの速さの比', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    t2(p4, PX + 142, 372, '4.74 倍', '', { 'font-size': 32, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(p4, PX + 142, 404, '（論文の本文の値）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    t2(g4, 936, 514, 'データと深さは本文に記載なし', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 5: takeaway + title card =====
    var g5 = S.g[4];
    el('rect', { x: 120, y: 44, width: 330, height: 66, rx: 12, fill: C.bsoft }, g5);
    t2(g5, 285, 72, '探索', '', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
    t2(g5, 285, 98, '全分位点の最適な木を 1 回で', '', { 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    el('rect', { x: 510, y: 44, width: 330, height: 66, rx: 12, fill: C.bsoft }, g5);
    t2(g5, 675, 72, '精度（4 データ）', '', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
    t2(g5, 675, 98, 'QRF・CaDET RF と同じ水準', '', { 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });

    el('text', { x: 480, y: 168, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.2 }, g5).textContent = 'IDA 2024 · ARXIV:2604.21042';
    el('text', { x: 480, y: 218, 'font-size': 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Interpretable Quantile Regression';
    el('text', { x: 480, y: 256, 'font-size': 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'by Optimal Decision Trees';
    t2(g5, 480, 304, '分位点ごとの最適な回帰木を一度の探索でまとめて求める', '', { 'font-size': 17, fill: C.muted, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 358, 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Valentin Lemaire, Gaël Aglin, Siegfried Nijssen';
    el('text', { x: 480, y: 396, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'Euranova · UCLouvain · arxiv.org/abs/2604.21042';
    t2(g5, 480, 468, '非公式の解説（著者によるものではありません）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });

    // scene 1
    S.s1bars.forEach(function (b, i) {
      var h = b.h * seg(t, 0.4 + i * 0.03, 1.4 + i * 0.03);
      b.r.setAttribute('height', h);
      b.r.setAttribute('y', 400 - h);
    });
    S.s1mean.setAttribute('opacity', seg(t, 2.2, 2.8));
    S.s1q.setAttribute('opacity', seg(t, 3.6, 4.2));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));

    // scene 2
    S.s2trees.forEach(function (g, k) { g.setAttribute('opacity', seg(t, 8.5 + k * 0.3, 8.9 + k * 0.3)); });
    S.s2bars.forEach(function (b) {
      b.r.setAttribute('width', b.w * seg(t, b.t0, b.t0 + 0.8));
      b.l.setAttribute('opacity', seg(t, b.t0 + 0.6, b.t0 + 1.0));
    });
    S.p2.setAttribute('opacity', seg(t, 12.4, 13.2));

    // scene 3: visit nodes in DFS order, fill their per-quantile bars
    var order = [0, 1, 3, 4, 2, 5, 6];
    order.forEach(function (k, r) {
      var s = seg(t, 16.6 + r * 0.45, 17.0 + r * 0.45);
      S.s3nodes[k].g.setAttribute('opacity', 0.25 + 0.75 * s);
      S.s3nodes[k].bars.forEach(function (b) { b.setAttribute('opacity', 0.25 + 0.65 * s); });
    });
    var px6 = seg(t, 20.2, 20.8), px4 = seg(t, 20.6, 21.2);
    S.s3nodes[6].box.setAttribute('fill', H.mix('#FFFFFF', '#EEF0F3', px6));
    S.s3nodes[6].bars.forEach(function (b) { b.setAttribute('fill', H.mix(C.b, '#CBD2DC', px6)); });
    S.s3x.setAttribute('opacity', px6);
    S.s3lab.setAttribute('opacity', px6);
    S.s3lab2.setAttribute('opacity', px4);
    S.p3.setAttribute('opacity', seg(t, 18.0, 18.8));

    // scene 4: points appear in order, naive first
    function draw(sr, t0) {
      sr.pts.forEach(function (p, i) { p.setAttribute('opacity', seg(t, t0 + i * 0.4, t0 + i * 0.4 + 0.3)); });
      sr.segs.forEach(function (l, i) { l.setAttribute('opacity', seg(t, t0 + (i + 1) * 0.4, t0 + (i + 1) * 0.4 + 0.3)); });
    }
    draw(S.s4n, 24.8);
    draw(S.s4q, 27.4);
    S.s4ln.setAttribute('opacity', seg(t, 27.0, 27.4));
    S.s4lq.setAttribute('opacity', seg(t, 29.6, 30.0));
    S.p4.setAttribute('opacity', seg(t, 30.0, 30.8));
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
