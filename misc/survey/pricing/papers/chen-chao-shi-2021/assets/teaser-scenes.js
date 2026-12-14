// =====================================================================
// teaser-scenes.js — Chen, Chao & Shi, Nonparametric Learning Algorithms
// for Joint Pricing and Inventory Control with Lost Sales and Censored
// Demand (Mathematics of Operations Research 46(2), 2021).
// Player: shared ../../../assets/teaser-engine.js.
// Only the publisher abstract was available: every scene is a schematic
// (labelled 模式図) built from statements in the abstract. No numbers.
// Colours: orange = censoring / lost sales, unobservable profit, multimodality;
//          blue   = spline estimation, sparse-grid surrogate problem, exploitation.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '欠品した需要は失われて観測されず、売り手に見えるのは<span class="A">在庫で打ち切られた販売数</span>だけである。', en: '' },
    { ja: '利益関数の値も微分も観測できず、販売データから推定した利益関数は<span class="A">価格について多峰</span>になる。', en: '' },
    { ja: '探索の段階では<span class="B">スプラインで需要の価格への反応を推定</span>し、粗い格子上の代わりの問題を解く。', en: '' },
    { ja: '活用の段階では推奨の価格と目標在庫を使い、regret は<span class="B">理論の下界にほぼ一致する平方根のレート</span>になる。', en: '' },
    { ja: '打ち切られた需要のもとで、価格と在庫を同時に学ぶ非パラメトリックなアルゴリズムを示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 610;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: lost sales & censoring =====
    var g1 = S.g[0];
    var ox = 80, oy = 420;
    el('line', { x1: ox, y1: oy, x2: 540, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: ox, y1: oy, x2: ox, y2: 120, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, ox - 6, 108, '数量', { 'font-size': 15, fill: C.muted });
    T(g1, 540, oy + 28, '期', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    var per = [{ x: 115, dem: 210, inv: 170 }, { x: 205, dem: 150, inv: 190 }, { x: 295, dem: 240, inv: 160 }, { x: 385, dem: 180, inv: 175 }, { x: 465, dem: 120, inv: 200 }];
    S.s1 = [];
    per.forEach(function (d, i) {
      var sale = Math.min(d.dem, d.inv), lost = Math.max(0, d.dem - d.inv);
      var rs = el('rect', { x: d.x, y: oy, width: 50, height: 0, rx: 4, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, g1);
      var rl = el('rect', { x: d.x, y: oy - sale, width: 50, height: 0, rx: 4, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6, 'stroke-dasharray': '5 3' }, g1);
      var li = el('line', { x1: d.x - 8, y1: oy - d.inv, x2: d.x + 58, y2: oy - d.inv, stroke: C.ink, 'stroke-width': 3, opacity: 0 }, g1);
      S.s1.push({ rs: rs, rl: rl, li: li, sale: sale, lost: lost, i: i });
    });
    var leg = at(2.6, el('g', {}, g1));
    el('line', { x1: 100, y1: 470, x2: 128, y2: 470, stroke: C.ink, 'stroke-width': 3 }, leg);
    T(leg, 136, 475, '在庫の水準（売り手が決める）', { 'font-size': 13.5, fill: C.ink });
    el('rect', { x: 330, y: 462, width: 16, height: 16, rx: 3, fill: '#FCEBDF', stroke: C.a, 'stroke-dasharray': '4 2' }, leg);
    T(leg, 354, 475, '失われた需要（観測されない）', { 'font-size': 13.5, fill: C.a });
    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 140, '価格と在庫の同時制御', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 180, '売り手は価格と在庫の水準を決める', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 228, '価格への反応も需要の分布も未知', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(p1, PX, 254, '欠品した需要は失われ観測されない', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(p1, PX, 306, '使えるのは販売数のデータだけ', { 'font-size': 14.5, fill: C.muted });
    T(p1, PX, 330, '（打ち切られた需要）', { 'font-size': 14.5, fill: C.muted });
    T(g1, 940, 520, '模式図（抄録にもとづく）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: multimodal estimated profit =====
    var g2 = S.g[1];
    el('line', { x1: ox, y1: oy, x2: 540, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: ox, y1: oy, x2: ox, y2: 120, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, ox - 6, 108, '推定した利益', { 'font-size': 15, fill: C.muted });
    T(g2, 540, oy + 28, '価格 ' + m('p'), { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    var d2 = '';
    for (var i = 0; i <= 60; i++) {
      var u = i / 60;
      var y = 0.55 * Math.exp(-Math.pow((u - 0.28) / 0.1, 2)) + 0.8 * Math.exp(-Math.pow((u - 0.68) / 0.12, 2)) + 0.1;
      d2 += (i ? ' L' : 'M') + (ox + 20 + u * 420).toFixed(1) + ',' + (oy - y * 300).toFixed(1);
    }
    S.s2Curve = el('path', { d: d2, fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': 900, 'stroke-dashoffset': 900 }, g2);
    S.s2Peaks = el('g', { opacity: 0 }, g2);
    T(S.s2Peaks, ox + 20 + 0.28 * 420, oy - 0.66 * 300 - 14, '局所的な山', { 'font-size': 13.5, fill: C.a, 'text-anchor': 'middle', 'font-weight': 650 });
    T(S.s2Peaks, ox + 20 + 0.68 * 420, oy - 0.91 * 300 - 14, '最も高い山', { 'font-size': 13.5, fill: C.a, 'text-anchor': 'middle', 'font-weight': 650 });
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 140, '従来の方法が使えない', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    T(p2, PX, 180, '確率近似・オンライン凸最適化・', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 204, '連続腕バンディット', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 250, '利益関数の値も微分も観測できない', { 'font-size': 14.5, 'font-weight': 650, fill: C.ink });
    T(p2, PX, 300, '販売データからの推定は', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(p2, PX, 326, '価格について多峰になる', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(g2, 940, 520, '模式図（抄録にもとづく。曲線の形は説明用）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: spline + sparse grid =====
    var g3 = S.g[2];
    el('line', { x1: ox, y1: oy, x2: 540, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: ox, y1: oy, x2: ox, y2: 120, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, ox - 6, 108, '需要の価格への反応', { 'font-size': 15, fill: C.muted });
    T(g3, 540, oy + 28, '価格 ' + m('p'), { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    var rng = H.rng(3);
    S.s3Pts = [];
    for (var k = 0; k < 18; k++) {
      var uu = 0.05 + 0.9 * (k / 17);
      var yy = 0.85 - 0.6 * uu + 0.08 * Math.sin(uu * 7) + (rng() - 0.5) * 0.1;
      S.s3Pts.push({ c: el('circle', { cx: (ox + 20 + uu * 420).toFixed(1), cy: (oy - yy * 280).toFixed(1), r: 5, fill: C.muted, opacity: 0 }, g3), k: k });
    }
    var d3 = '';
    for (var j = 0; j <= 60; j++) {
      var u3 = 0.05 + 0.9 * j / 60;
      var y3 = 0.85 - 0.6 * u3 + 0.08 * Math.sin(u3 * 7);
      d3 += (j ? ' L' : 'M') + (ox + 20 + u3 * 420).toFixed(1) + ',' + (oy - y3 * 280).toFixed(1);
    }
    S.s3Curve = el('path', { d: d3, fill: 'none', stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': 900, 'stroke-dashoffset': 900 }, g3);
    S.s3Grid = [];
    for (var q = 0; q < 6; q++) {
      var gx = ox + 20 + (0.08 + q * 0.168) * 420;
      S.s3Grid.push({ l: el('line', { x1: gx, y1: oy - 6, x2: gx, y2: oy + 6, stroke: C.b, 'stroke-width': 3, opacity: 0 }, g3), q: q });
    }
    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX, 140, '探索の段階', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p3, PX, 180, '① 販売データから需要の価格への', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 204, '　反応をスプラインで推定', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 244, '② 粗い格子の上で代わりの問題を解く', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 290, '→ 推奨の価格と目標在庫', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    T(g3, 940, 520, '模式図（抄録にもとづく）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: exploitation and regret =====
    var g4 = S.g[3];
    el('rect', { x: 80, y: 150, width: 300, height: 70, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, g4);
    T(g4, 230, 192, '探索', { 'font-size': 17, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    S.s4Bar = el('rect', { x: 380, y: 150, width: 0, height: 70, rx: 10, fill: '#fff', stroke: C.b, 'stroke-width': 1.6 }, g4);
    S.s4Lbl = at(25.2, el('g', {}, g4));
    T(S.s4Lbl, 630, 192, '活用：推奨の価格と目標在庫を使う', { 'font-size': 16, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    T(g4, 80, 250, '計画期間 →', { 'font-size': 14, fill: C.muted });
    var p4 = at(26.5, el('g', {}, g4));
    el('rect', { x: 80, y: 300, width: 800, height: 140, rx: 14, fill: C.panel, stroke: C.hair, 'stroke-width': 1.5 }, p4);
    T(p4, 110, 346, 'regret のレート', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    T(p4, 110, 392, '（ほぼ）平方根で、理論の下界に（ほぼ）一致する', { 'font-size': 22, 'font-weight': 700, fill: C.b });
    T(p4, 110, 424, '正確な式は全文を読めておらず未確認', { 'font-size': 13.5, fill: C.muted });
    T(g4, 940, 520, '模式図（抄録の記述）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: title card =====
    var g5 = S.g[4];
    var card = at(32.4, el('g', {}, g5));
    var boxes = [
      { x: 76, t: '観測', v: '販売数だけ', s: '欠品した需要は失われる', col: C.a, bg: '#FCEBDF' },
      { x: 356, t: '方法', v: 'スプライン + 格子', s: '探索と活用に分ける', col: C.b, bg: C.bsoft },
      { x: 636, t: 'regret', v: 'ほぼ平方根', s: '下界にほぼ一致（抄録）', col: C.ink, bg: C.panel }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card);
      T(card, b.x + 126, 144, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 182, b.v, { 'font-size': 22, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 212, b.s, { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card);
    T(card, 76, 304, 'Mathematics of Operations Research 46(2), 2021', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card, 76, 342, 'Nonparametric Learning Algorithms for Joint Pricing and', { 'font-size': 23, 'font-weight': 700, fill: C.ink });
    T(card, 76, 374, 'Inventory Control with Lost Sales and Censored Demand', { 'font-size': 23, 'font-weight': 700, fill: C.ink });
    T(card, 76, 416, 'Boxiao Chen · Xiuli Chao · Cong Shi', { 'font-size': 15, fill: C.muted });
    T(card, 76, 452, 'https://doi.org/10.1287/moor.2020.1084', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

    return S;
  }

  function render(S, t) {
    for (var i = 0; i < 5; i++) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      var op = seg(t, a, a + 0.45) * (1 - seg(t, b - 0.35, b));
      S.g[i].setAttribute('opacity', op.toFixed(3));
      S.g[i].setAttribute('visibility', op > 0.005 ? 'visible' : 'hidden');
    }
    items.forEach(function (it) {
      it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.5).toFixed(3));
    });

    // Scene 1
    var oy = 420;
    S.s1.forEach(function (d) {
      var k = seg(t, 0.5 + d.i * 0.3, 1.3 + d.i * 0.3);
      d.rs.setAttribute('y', (oy - d.sale * k).toFixed(1));
      d.rs.setAttribute('height', (d.sale * k).toFixed(1));
      d.li.setAttribute('opacity', seg(t, 1.6 + d.i * 0.2, 2.0 + d.i * 0.2).toFixed(3));
      var kl = seg(t, 3.0 + d.i * 0.3, 3.8 + d.i * 0.3);
      d.rl.setAttribute('y', (oy - d.sale - d.lost * kl).toFixed(1));
      d.rl.setAttribute('height', (d.lost * kl).toFixed(1));
    });

    // Scene 2
    S.s2Curve.setAttribute('stroke-dashoffset', (900 * (1 - seg(t, 8.6, 11.6))).toFixed(1));
    S.s2Peaks.setAttribute('opacity', seg(t, 11.8, 12.4).toFixed(3));

    // Scene 3
    S.s3Pts.forEach(function (p) { p.c.setAttribute('opacity', seg(t, 16.5 + p.k * 0.08, 16.9 + p.k * 0.08).toFixed(3)); });
    S.s3Curve.setAttribute('stroke-dashoffset', (900 * (1 - seg(t, 18.5, 20.5))).toFixed(1));
    S.s3Grid.forEach(function (g) { g.l.setAttribute('opacity', seg(t, 20.8 + g.q * 0.2, 21.1 + g.q * 0.2).toFixed(3)); });

    // Scene 4
    S.s4Bar.setAttribute('width', (500 * seg(t, 24.5, 26.0)).toFixed(1));
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 30.5
  });
})();
