// =====================================================================
// teaser-scenes.js — Víctor Blanco, Alberto Japón, Justo Puerto, Peter Zhang,
// "Weighted Optimal Classification Forests" (INFORMS Journal on Computing 2026;
// arXiv:2211.10502 "A Mathematical Programming Approach to Optimal Classification Forests"),
// unofficial explainer.
// Player: ../../../assets/teaser-engine.js (shared across all survey explainers).
// Scene 1: Existing approaches — one deep tree vs. a forest of hundreds of trees.
// Scene 2: One shallow tree leaves training errors (toy data made by the explainer).
// Scene 3: WOCF mechanism — three shallow trees err on different points, the
//          weighted majority vote removes the errors (same toy data).
// Scene 4: Real numbers from Table 2 (arXiv v3): best of CART/OCT vs 3-WOCF vs 500-RF.
// Scene 5: Summary + title card.
// Colours: --a orange = existing approaches & limitations; --b blue = WOCF.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '<span class="A">1本の深い木</span>は後の分岐が前の分岐に縛られ、<span class="A">数百本の木の森</span>は精度が高いが解釈しにくい。', en: '' },
    { ja: '浅い木を1本だけ使うと、訓練データにも誤分類が残る（解説者が作った模式図）。', en: '' },
    { ja: '<span class="B">WOCF</span> は浅い木を数本並べ、各点で誤る木が少数なら重みつき多数決で正しく分類する。', en: '' },
    { ja: 'UCI の 20 データでは、深さ 2 の木 3 本の <span class="B">3-WOCF</span> が 15 データで CART と OCT の両方を上回り、500 本の RF に近い精度だった。', en: '' },
    { ja: '木の形と票の重みを1つの混合整数最適化で決め、少ない木で精度を上げながら解釈しやすさを保つ。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 668;

  // toy data (same as the interactive figure on the page)
  var PTS = [[0.10,0.15],[0.20,0.60],[0.15,0.85],[0.35,0.10],[0.40,0.40],[0.35,0.70],[0.60,0.15],[0.70,0.35],[0.65,0.65],
             [0.85,0.80],[0.90,0.10],[0.80,0.55],[0.30,0.90],[0.55,0.30],[0.30,0.30],[0.10,0.40],[0.45,0.20],[0.75,0.90]];
  var TREES = [
    function (x) { return x[0] >= 0.5 ? 1 : 0; },
    function (x) { return x[1] >= 0.5 ? 1 : 0; },
    function (x) { return (x[0] >= 0.25 && x[1] >= 0.25) ? 1 : 0; }
  ];
  function label(x) { return (TREES[0](x) + TREES[1](x) + TREES[2](x)) >= 2 ? 1 : 0; }
  var BX = 96, BY = 460, BS = 340;   // feature square
  function px(v) { return BX + v * BS; }
  function py(v) { return BY - v * BS; }

  function field(g, shadeFn, fill) {
    el('rect', { x: BX, y: BY - BS, width: BS, height: BS, fill: '#FFFFFF', stroke: C.hair, 'stroke-width': 1.5 }, g);
    var sh = el('g', {}, g);
    var n = 34, c = BS / n;
    for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) {
      if (shadeFn([(i + 0.5) / n, (j + 0.5) / n]))
        el('rect', { x: (BX + i * c).toFixed(1), y: (BY - (j + 1) * c).toFixed(1), width: (c + 0.4).toFixed(1), height: (c + 0.4).toFixed(1), fill: fill }, sh);
    }
    el('rect', { x: BX, y: BY - BS, width: BS, height: BS, fill: 'none', stroke: C.hair, 'stroke-width': 1.5 }, g);
    t2(g, BX + BS / 2, BY + 28, 'x₁', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    t2(g, BX - 22, BY - BS / 2, 'x₂', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    return sh;
  }
  function dots(g) {
    PTS.forEach(function (p) {
      var y = label(p);
      el('circle', { cx: px(p[0]), cy: py(p[1]), r: 8, fill: y ? C.ink : '#FFFFFF', stroke: C.ink, 'stroke-width': 2.2 }, g);
    });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: existing approaches =====
    var g1 = S.g[0];
    t2(g1, 56, 72, '分類木と森、それぞれの弱み', '', { 'font-size': 19, 'font-weight': 700, fill: C.ink });
    // deep tree (left)
    var dt = S.s1deep = el('g', {}, g1);
    el('rect', { x: 56, y: 100, width: 280, height: 360, rx: 12, fill: '#FFF8F4', stroke: C.a, 'stroke-width': 1.6 }, dt);
    t2(dt, 76, 132, '1本の深い木（CART・OCT）', '', { 'font-size': 16, 'font-weight': 700, fill: C.a });
    var nodes = [[196, 170]], lv;
    for (lv = 1; lv <= 3; lv++) {
      var w = 120 / Math.pow(2, lv - 1);
      var next = [];
      nodes.forEach(function (n) {
        [[n[0] - w / 2, n[1] + 62], [n[0] + w / 2, n[1] + 62]].forEach(function (m) {
          el('line', { x1: n[0], y1: n[1], x2: m[0], y2: m[1], stroke: C.a, 'stroke-width': 1.8 }, dt);
          next.push(m);
        });
      });
      nodes.forEach(function (n) { el('circle', { cx: n[0], cy: n[1], r: 9, fill: '#fff', stroke: C.a, 'stroke-width': 2 }, dt); });
      nodes = next;
    }
    nodes.forEach(function (n) { el('rect', { x: n[0] - 7, y: n[1] - 7, width: 14, height: 14, rx: 2, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6 }, dt); });
    t2(dt, 76, 400, '深い分岐は前の分岐に縛られ、', '', { 'font-size': 14.5, fill: C.ink });
    t2(dt, 76, 424, '一部の点にしか効かないことがある', '', { 'font-size': 14.5, fill: C.ink });
    // big forest (right)
    var bf = S.s1forest = el('g', {}, g1);
    el('rect', { x: 356, y: 100, width: 276, height: 360, rx: 12, fill: '#FFF8F4', stroke: C.a, 'stroke-width': 1.6 }, bf);
    t2(bf, 376, 132, '数百本の木の森（RF・XGBoost）', '', { 'font-size': 16, 'font-weight': 700, fill: C.a });
    for (var i = 0; i < 60; i++) {
      var cx = 384 + (i % 10) * 24, cy = 170 + Math.floor(i / 10) * 32;
      el('path', { d: 'M' + cx + ',' + (cy - 9) + ' l-8,16 h16 z', fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.2 }, bf);
    }
    t2(bf, 376, 400, '精度は高いが、木が多くて', '', { 'font-size': 14.5, fill: C.ink });
    t2(bf, 376, 424, '予測の理由を読み解けない', '', { 'font-size': 14.5, fill: C.ink });
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 150, '欲しいもの', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 200, '・木は少なく浅く', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 236, '・精度は森に近く', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 272, '・木の組み方は最適化で', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 330, '最適な「森」を求める研究は', '', { 'font-size': 14.5, fill: C.muted });
    t2(p1, PX, 354, '見当たらなかった（論文 1 節）', '', { 'font-size': 14.5, fill: C.muted });
    t2(g1, 940, 518, '模式図（論文 1・2 節の議論にもとづく）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: one shallow tree leaves errors =====
    var g2 = S.g[1];
    t2(g2, 56, 72, '浅い木 1 本（x₁ < 0.5 なら ○）では誤りが残る', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    field(g2, TREES[0], '#EEF0F3');
    dots(g2);
    S.s2err = el('g', {}, g2);
    PTS.forEach(function (p) {
      if (TREES[0](p) !== label(p))
        el('circle', { cx: px(p[0]), cy: py(p[1]), r: 15, fill: 'none', stroke: C.a, 'stroke-width': 2.6, 'stroke-dasharray': '4 3' }, S.s2err);
    });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 150, '訓練データの誤分類', '', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    t2(p2, PX, 214, '4 / 18', '', { 'font-size': 46, 'font-weight': 700, fill: C.a });
    t2(p2, PX, 270, '1本の木で誤りを減らすには', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 296, '木を深くするしかない', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 346, '● クラス 1　○ クラス 0', '', { 'font-size': 14.5, fill: C.muted });
    t2(p2, PX, 372, '灰色の領域を ● と予測', '', { 'font-size': 14.5, fill: C.muted });
    t2(g2, 940, 518, '模式図（解説者が作った 18 点。論文のデータではない）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: three trees + weighted majority vote =====
    var g3 = S.g[2];
    t2(g3, 56, 72, '浅い木 3 本の誤りは重ならず、多数決で消える', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    S.s3shade = field(g3, function (x) { return label(x) === 1; }, C.bsoft);
    dots(g3);
    S.s3tags = [0, 1, 2].map(function (r) {
      var g = el('g', {}, g3);
      PTS.forEach(function (p) {
        if (TREES[r](p) !== label(p)) {
          el('circle', { cx: px(p[0]), cy: py(p[1]), r: 15, fill: 'none', stroke: C.a, 'stroke-width': 2.4, 'stroke-dasharray': '4 3' }, g);
          t2(g, px(p[0]) + 13, py(p[1]) - 12, String(r + 1), '', { 'font-size': 15, 'font-weight': 700, fill: C.a });
        }
      });
      return g;
    });
    var p3 = S.p3 = el('g', {}, g3);
    S.s3rows = [['木 1：x₁ で分ける', '誤り 4'], ['木 2：x₂ で分ける', '誤り 4'], ['木 3：深さ 2', '誤り 2']].map(function (rw, r) {
      var g = el('g', {}, p3);
      t2(g, PX, 140 + r * 32, rw[0], '', { 'font-size': 15.5, fill: C.ink });
      t2(g, PX + 200, 140 + r * 32, rw[1], '', { 'font-size': 15.5, 'font-weight': 650, fill: C.a });
      return g;
    });
    S.s3vote = el('g', {}, p3);
    el('rect', { x: PX, y: 236, width: 270, height: 176, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, S.s3vote);
    t2(S.s3vote, PX + 14, 266, '重みつき多数決（重み 1/3 ずつ）', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(S.s3vote, PX + 14, 298, '● への票の重みの合計が', '', { 'font-size': 15.5, fill: C.ink });
    t2(S.s3vote, PX + 14, 322, '1/2 を超えれば ● と予測', '', { 'font-size': 15.5, fill: C.ink });
    t2(S.s3vote, PX + 14, 362, '誤り 0 / 18', '', { 'font-size': 30, 'font-weight': 700, fill: C.b });
    t2(S.s3vote, PX + 14, 396, '重みも最適化の変数', '', { 'font-size': 14.5, fill: C.ink });
    t2(g3, 940, 518, '模式図（論文 2・3 節の考え方。点と木は解説者の例）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Table 2 numbers =====
    var g4 = S.g[3];
    t2(g4, 56, 70, 'UCI のデータでの平均テスト精度（%、論文 Table 2 から 8 データ）', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    el('rect', { x: 56, y: 92, width: 584, height: 392, rx: 12, fill: '#FAFBFC', stroke: C.hair, 'stroke-width': 1.4 }, g4);
    var x0 = 196, cw = 400;
    function bx(v) { return x0 + ((v - 65) / 30) * cw; }
    [65, 70, 75, 80, 85, 90, 95].forEach(function (gv) {
      el('line', { x1: bx(gv), y1: 132, x2: bx(gv), y2: 446, stroke: '#E2E7EE', 'stroke-width': 1 }, g4);
      t2(g4, bx(gv), 468, String(gv), '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('circle', { cx: 210, cy: 112, r: 6, fill: '#fff', stroke: C.a, 'stroke-width': 2.4 }, g4);
    t2(g4, 222, 117, 'CART・OCT の良いほう', '', { 'font-size': 14, fill: C.a, 'font-weight': 650 });
    el('rect', { x: 394, y: 106, width: 12, height: 12, fill: C.gray }, g4);
    t2(g4, 412, 117, '500-RF', '', { 'font-size': 14, fill: C.muted, 'font-weight': 650 });
    el('circle', { cx: 492, cy: 112, r: 7, fill: C.b }, g4);
    t2(g4, 504, 117, '3-WOCF', '', { 'font-size': 14, fill: C.b, 'font-weight': 700 });
    var rows4 = [
      { name: 'sonar', ct: 71.04, rf: 72.72, w: 73.48 },
      { name: 'ionosphere', ct: 88.55, rf: 90.68, w: 90.40 },
      { name: 's-heart', ct: 76.69, rf: 78.27, w: 78.66 },
      { name: 'australian', ct: 84.36, rf: 85.12, w: 85.39 },
      { name: 'ttt', ct: 72.77, rf: 67.32, w: 75.99 },
      { name: 'chess', ct: 90.68, rf: 93.55, w: 92.11 },
      { name: 'heart', ct: 76.91, rf: 80.16, w: 77.53 },
      { name: 'biodeg', ct: 78.76, rf: 79.29, w: 78.13 }
    ];
    S.s4rows = rows4.map(function (r, idx) {
      var y = 152 + idx * 38;
      t2(g4, x0 - 14, y + 5, r.name, '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'end' });
      el('line', { x1: x0, y1: y, x2: x0 + cw, y2: y, stroke: '#EEF0F3', 'stroke-width': 1 }, g4);
      var g = el('g', {}, g4);
      el('circle', { cx: bx(r.ct), cy: y, r: 6, fill: '#fff', stroke: C.a, 'stroke-width': 2.4 }, g);
      el('rect', { x: bx(r.rf) - 6, y: y - 6, width: 12, height: 12, fill: C.gray }, g);
      var gw = el('g', {}, g4);
      el('circle', { cx: bx(r.w), cy: y, r: 7, fill: C.b }, gw);
      return { g: g, gw: gw };
    });
    var p4 = S.p4 = el('g', {}, g4);
    t2(p4, PX, 132, '20 データの集計', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    t2(p4, PX, 190, '15 / 20', '', { 'font-size': 44, 'font-weight': 700, fill: C.b });
    t2(p4, PX, 220, 'CART と OCT の両方を上回る', '', { 'font-size': 15.5, fill: C.ink });
    t2(p4, PX, 272, '8 / 20', '', { 'font-size': 30, 'font-weight': 700, fill: C.b });
    t2(p4, PX, 300, '500-RF も上回る', '', { 'font-size': 15.5, fill: C.ink });
    t2(p4, PX, 348, '木 3 本どうしでは XGBoost に', '', { 'font-size': 14.5, fill: C.ink });
    t2(p4, PX, 372, '1 ポイント超の差で 7 勝 2 敗', '', { 'font-size': 14.5, fill: C.ink });
    t2(p4, PX, 412, '500-XGB の精度には届かない', '', { 'font-size': 14.5, fill: C.a });
    t2(g4, 940, 518, '出典：論文 Table 2・Table 3（arXiv v3）。データ数は解説者の集計', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: title card =====
    var g5 = S.g[4];
    t2(g5, 56, 108, 'INFORMS JOURNAL ON COMPUTING · 2026', '', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'letter-spacing': '0.1em' });
    t2(g5, 56, 170, 'Weighted Optimal Classification Forests', '', { 'font-size': 34, 'font-weight': 700, fill: C.ink });
    t2(g5, 56, 214, '重みつき多数決で分類する最適な決定木の森', '', { 'font-size': 18, fill: C.muted });
    t2(g5, 56, 256, 'Víctor Blanco · Alberto Japón · Justo Puerto · Peter Zhang', '', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    el('line', { x1: 56, y1: 300, x2: 904, y2: 300, stroke: C.hair, 'stroke-width': 1.5 }, g5);
    var pts5 = [
      { x: 56, t: '浅い木を横に並べる', d1: '深い 1 本の代わりに深さ 2 の', d2: '木を数本、重みつき多数決で' },
      { x: 356, t: '1 つの MILP で同時に', d1: '木の形と票の重みを決め、', d2: '木の番号の対称性を除く' },
      { x: 656, t: '少ない木で高い精度', d1: '3 本で CART・OCT をおおむね', d2: '上回り、500-RF に近い精度' }
    ];
    pts5.forEach(function (pt) {
      el('rect', { x: pt.x, y: 324, width: 276, height: 112, rx: 10, fill: '#F8FAFF', stroke: C.b, 'stroke-width': 1.4 }, g5);
      t2(g5, pt.x + 16, 358, pt.t, '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
      t2(g5, pt.x + 16, 390, pt.d1, '', { 'font-size': 14.5, fill: C.ink });
      t2(g5, pt.x + 16, 414, pt.d2, '', { 'font-size': 14.5, fill: C.ink });
    });
    t2(g5, 56, 486, 'doi.org/10.1287/ijoc.2025.1475   |   非公式の解説（著者によるものではありません）', '', { 'font-size': 14, fill: C.muted });

    return S;
  }

  function render(S, t) {
    for (var i = 0; i < 5; i++) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      var vis = (t >= a && t < b) || (i === 4 && t >= BOUNDS[4]);
      S.g[i].setAttribute('opacity', vis ? '1' : '0');
    }
    // Scene 1 (0..8)
    S.s1deep.setAttribute('opacity', seg(t, 0.2, 1.2));
    S.s1forest.setAttribute('opacity', seg(t, 1.6, 2.8));
    S.p1.setAttribute('opacity', seg(t, 3.4, 4.6));
    // Scene 2 (8..16)
    S.s2err.setAttribute('opacity', seg(t, 9.6, 10.6));
    S.p2.setAttribute('opacity', seg(t, 10.2, 11.4));
    // Scene 3 (16..24): each tree's errors appear in turn, then the vote removes them
    var vote = seg(t, 21.0, 21.9);
    S.s3tags.forEach(function (g, r) {
      g.setAttribute('opacity', (seg(t, 16.4 + r * 1.4, 17.0 + r * 1.4) * (1 - vote)).toFixed(3));
    });
    S.s3rows.forEach(function (g, r) { g.setAttribute('opacity', seg(t, 16.4 + r * 1.4, 17.0 + r * 1.4)); });
    S.s3shade.setAttribute('opacity', vote);
    S.s3vote.setAttribute('opacity', vote);
    // Scene 4 (24..33)
    S.s4rows.forEach(function (r, idx) {
      r.g.setAttribute('opacity', seg(t, 24.3 + idx * 0.3, 24.9 + idx * 0.3));
      r.gw.setAttribute('opacity', seg(t, 26.4 + idx * 0.3, 27.0 + idx * 0.3));
    });
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.6));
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
