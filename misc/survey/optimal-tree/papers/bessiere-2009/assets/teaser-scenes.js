// =====================================================================
// teaser-scenes.js — Bessiere, Hebrard & O'Sullivan, Minimising decision tree size as combinatorial
// optimisation (CP 2009), unofficial explainer. Player: teaser-engine.js.
// The full text could not be obtained: scenes 1 to 3 restate the abstract with schematic drawings
// (labelled 模式図), and scene 4 uses the Mouse timings printed in Avellaneda (2020, arXiv v1, Table 1).
// Colours: orange = greedy induction and its cost; blue = exact formulations and the minimum tree.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '訓練データを誤りなく分ける木はいくつもある。<span class="A">貪欲法</span>の木が最小とは限らない。', en: '' },
    { ja: 'すべての例を正しく分類することを制約にして、<span class="B">ノードの数を最小</span>にする組合せ最適化の問題として解く。', en: '' },
    { ja: '<span class="B">SAT</span>、<span class="B">制約プログラミング</span>、<span class="B">整数線形計画との混成</span>の 3 つの定式化を調べる。', en: '' },
    { ja: '後の論文はこの論文の SAT の定式化を比較の基準にし、同じ Mouse データをずっと速く解いた。', en: '' },
    { ja: '抄録によれば、貪欲法の半分未満の木が得られることがあり、精度でも枝刈りした貪欲法に劣らない。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 660;
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }

  // draw a small binary tree: nodes = [[x, y, label, isLeaf, cls]], edges = [[i, j]]
  function tree(g, nodes, edges, col) {
    edges.forEach(function (e) {
      el('line', { x1: nodes[e[0]][0], y1: nodes[e[0]][1], x2: nodes[e[1]][0], y2: nodes[e[1]][1], stroke: C.ink, 'stroke-width': 1.8 }, g);
    });
    nodes.forEach(function (n) {
      if (n[3]) {
        el('rect', { x: n[0] - 17, y: n[1] - 14, width: 34, height: 28, rx: 6, fill: n[4] ? C.bsoft : '#fff', stroke: C.ink, 'stroke-width': 1.4 }, g);
        t2(g, n[0], n[1] + 5, n[2], '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
      } else {
        el('circle', { cx: n[0], cy: n[1], r: 18, fill: '#fff', stroke: col, 'stroke-width': 2 }, g);
        t2(g, n[0], n[1] + 5, m(n[2]), '', { 'font-size': 15, fill: col, 'text-anchor': 'middle' });
      }
    });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: a large greedy tree and a small tree, both consistent (schematic) =====
    var g1 = S.g[0];
    S.big1 = el('g', {}, g1);
    t2(S.big1, 230, 70, '貪欲法の木', '', { 'font-size': 18, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    tree(S.big1, [
      [230, 120, 'a', 0], [140, 200, 'b', 0], [320, 200, 'c', 0],
      [90, 280, 'c', 0], [190, 280, '−', 1], [270, 280, '−', 1], [370, 280, 'b', 0],
      [55, 360, '−', 1], [125, 360, '＋', 1, 1], [335, 360, '＋', 1, 1], [405, 360, '−', 1]
    ], [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6], [3, 7], [3, 8], [6, 9], [6, 10]], C.a);
    S.cnt1a = t2(g1, 230, 420, 'ノード 11', '', { 'font-size': 20, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.small1 = el('g', {}, g1);
    t2(S.small1, 650, 70, 'ノードが最小の木', '', { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    tree(S.small1, [
      [650, 120, 'b', 0], [570, 200, 'c', 0], [730, 200, '−', 1],
      [520, 280, '−', 1], [620, 280, '＋', 1, 1]
    ], [[0, 1], [0, 2], [1, 3], [1, 4]], C.b);
    S.cnt1b = t2(g1, 650, 420, 'ノード 5', '', { 'font-size': 20, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.both1 = t2(g1, 440, 470, 'どちらも訓練データの例をすべて正しく分ける', '', { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
    t2(g1, 940, 520, '模式図（架空の木）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 2: the optimisation problem =====
    var g2 = S.g[1];
    S.obj2 = el('g', {}, g2);
    el('rect', { x: 120, y: 120, width: 720, height: 90, rx: 14, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.obj2);
    t2(S.obj2, 160, 160, '目的', '', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    t2(S.obj2, 160, 192, '木のノードの数 |' + m('T') + '| を最小にする', '', { 'font-size': 22, 'font-weight': 650, fill: C.ink });
    S.con2 = el('g', {}, g2);
    el('rect', { x: 120, y: 240, width: 720, height: 90, rx: 14, fill: '#fff', stroke: C.ink, 'stroke-width': 1.8 }, S.con2);
    t2(S.con2, 160, 280, '制約', '', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    t2(S.con2, 160, 312, 'すべての訓練例 ' + m('q') + ' で ' + m('T') + '(' + m('x') + '<tspan dy="5" font-size="13" ' + MI + '>q</tspan><tspan dy="-5">) ＝ </tspan>' + m('y') + '<tspan dy="5" font-size="13" ' + MI + '>q</tspan>', '', { 'font-size': 22, fill: C.ink });
    S.note2 = el('g', {}, g2);
    t2(S.note2, 480, 390, 'オッカムの剃刀の「小さい木を好む」考えを極端まで進める', '', { 'font-size': 17, fill: C.muted, 'text-anchor': 'middle' });
    t2(S.note2, 480, 424, '最小の木を求める問題は NP 困難（Hyafil と Rivest 1976 を参照）', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });

    // ===== scene 3: three formulations =====
    var g3 = S.g[2];
    var F3 = [
      [170, 'SAT', '充足可能性', ['後の論文によれば', '小さな木なら', '最適性を証明できた']],
      [480, 'CP', '制約プログラミング', ['後の論文によれば', '大きめの問題で', '近似の解']],
      [790, 'ILP との混成', '整数線形計画', ['Car で 92 ノード', '（Avellaneda の DT3、', '最適の保証なし）']]
    ];
    S.box3 = F3.map(function (f) {
      var g = el('g', {}, g3);
      el('rect', { x: f[0] - 135, y: 110, width: 270, height: 280, rx: 14, fill: '#fff', stroke: C.b, 'stroke-width': 2 }, g);
      el('rect', { x: f[0] - 135, y: 110, width: 270, height: 80, rx: 14, fill: C.bsoft }, g);
      t2(g, f[0], 150, f[1], '', { 'font-size': 26, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
      t2(g, f[0], 178, f[2], '', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      f[3].forEach(function (s, i) { t2(g, f[0], 250 + i * 34, s, '', { 'font-size': 16, fill: i === 0 ? C.muted : C.ink, 'text-anchor': 'middle' }); });
      return g;
    });
    t2(g3, 480, 440, '同じ問題（誤りなく分ける最小の木）を 3 通りに書く', '', { 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' });
    t2(g3, 940, 520, '本文は未確認。特徴は後の論文の記述による', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 4: Mouse timings (Avellaneda 2020, arXiv v1, Table 1), log scale =====
    var g4 = S.g[3];
    var X0 = 300, DEC = 110; // x of 0.01 s, px per decade
    function xs(v) { return X0 + DEC * (Math.log(v) / Math.LN10 + 2); }
    t2(g4, 80, 90, 'Mouse データ（1,728 例）で最小の木（15 ノード）を求める時間', '', { 'font-size': 18, 'font-weight': 600, fill: C.ink });
    el('line', { x1: X0, x2: xs(1000), y1: 400, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    [0.01, 0.1, 1, 10, 100, 1000].forEach(function (v) {
      el('line', { x1: xs(v), x2: xs(v), y1: 130, y2: 400, stroke: C.hair, 'stroke-width': 1 }, g4);
      t2(g4, xs(v), 424, String(v), '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    t2(g4, xs(1), 456, '秒（対数目盛）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    var R4 = [['Bessiere ら（SAT）', 577, C.a, '577 秒'], ['Narodytska ら 2018', 12.9, '#E7A27F', '12.9 秒'], ['Avellaneda 2020', 0.075, C.b, '0.075 秒']];
    S.bars4 = R4.map(function (r, i) {
      var y = 160 + i * 80;
      t2(g4, X0 - 14, y + 26, r[0], '', { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: X0, y: y, width: 0, height: 38, fill: r[2] }, g4);
      var lab = t2(g4, xs(r[1]) + 10, y + 26, r[3], '', { 'font-size': 16, 'font-weight': 650, fill: r[2] === C.b ? C.b : C.a });
      return { r: rect, lab: lab, w: xs(r[1]) - X0, t0: 25.0 + i * 1.2 };
    });
    t2(g4, 940, 520, 'Avellaneda 2020（arXiv 前版）Table 1 の値から作図。計算機は論文ごとに違う', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 5: takeaway + title card =====
    var g5 = S.g[4];
    el('rect', { x: 150, y: 46, width: 300, height: 64, rx: 12, fill: C.bsoft }, g5);
    t2(g5, 300, 74, '木の大きさ', '', { 'font-size': 16, fill: C.b, 'text-anchor': 'middle' });
    t2(g5, 300, 98, '貪欲法の半分未満のことも', '', { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    el('rect', { x: 510, y: 46, width: 300, height: 64, rx: 12, fill: C.bsoft }, g5);
    t2(g5, 660, 74, '精度', '', { 'font-size': 16, fill: C.b, 'text-anchor': 'middle' });
    t2(g5, 660, 98, '枝刈りした貪欲法にも劣らない', '', { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 172, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g5).textContent = 'CP 2009';
    el('text', { x: 480, y: 222, 'font-size': 32, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Minimising Decision Tree Size';
    el('text', { x: 480, y: 262, 'font-size': 32, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'as Combinatorial Optimisation';
    t2(g5, 480, 304, '決定木の大きさの最小化を組合せ最適化として解く', '', { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 354, 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = "Christian Bessiere, Emmanuel Hebrard, Barry O'Sullivan";
    el('text', { x: 480, y: 406, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'doi.org/10.1007/978-3-642-04244-7_16';
    t2(g5, 480, 466, '非公式の解説（著者によるものではありません）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
    S.big1.setAttribute('opacity', seg(t, 0.6, 1.4));
    S.cnt1a.setAttribute('opacity', seg(t, 1.8, 2.4));
    S.small1.setAttribute('opacity', seg(t, 3.0, 3.8));
    S.cnt1b.setAttribute('opacity', seg(t, 4.2, 4.8));
    S.both1.setAttribute('opacity', seg(t, 5.2, 5.8));
    S.obj2.setAttribute('opacity', seg(t, 8.6, 9.4));
    S.con2.setAttribute('opacity', seg(t, 10.2, 11.0));
    S.note2.setAttribute('opacity', seg(t, 12.0, 12.8));
    S.box3.forEach(function (b, i) { b.setAttribute('opacity', seg(t, 16.8 + i * 1.4, 17.4 + i * 1.4)); });
    S.bars4.forEach(function (b) {
      var s = seg(t, b.t0, b.t0 + 0.9);
      b.r.setAttribute('width', b.w * s);
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.7, b.t0 + 1.1));
    });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 29 });
})();
