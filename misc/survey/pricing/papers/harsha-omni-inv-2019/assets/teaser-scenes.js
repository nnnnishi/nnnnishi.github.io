// =====================================================================
// teaser-scenes.js — Harsha, Subramanian & Uichanco, Dynamic Pricing of
// Omnichannel Inventories (M&SOM 21(1), 2019).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–3 are schematics (labelled 模式図). Scene 4 shows the average
// profit-loss ranges over 27 simulated instances stated in the text.
// Scene 5 shows the business-value and causal-analysis figures and the
// title card. Values were read from the authors' manuscript.
// Colours: orange = legacy channel pricing; blue = partition-based OCPX.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: 'EC の注文を店舗の在庫から出荷するので、<span class="B">実店舗と EC が在庫を共有</span>し、顧客もチャネルをまたぐ。', en: '' },
    { ja: 'どの在庫で EC の注文を満たすかは、価格ではなく<span class="A">別の受注管理システムが決める</span>（外生）。', en: '' },
    { ja: '店舗在庫を店舗向けと EC 向けに分けた<span class="B">パーティションを見込み</span>、価格を混合整数計画で決める（D-OCPX）。', en: '' },
    { ja: '27 の模擬の事例で、利益の損失は<span class="B">D-OCPX が 5〜8%</span>、<span class="A">従来の価格は約 20〜40%</span>。', en: '' },
    { ja: '商用版の導入後の分析で、値下げ販売の<span class="B">収益の改善を 13.7%</span> と推定した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 620;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }

  var STORES = [{ x: 90 }, { x: 250 }, { x: 410 }];

  function network(g) {
    // EFC at top, stores at bottom, EC order box on the left top
    el('rect', { x: 210, y: 120, width: 160, height: 56, rx: 10, fill: C.panel, stroke: C.hair, 'stroke-width': 1.5 }, g);
    T(g, 290, 154, 'EC 出荷センター', { 'font-size': 15, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    var boxes = STORES.map(function (s, i) {
      el('rect', { x: s.x, y: 300, width: 130, height: 130, rx: 10, fill: '#FFFFFF', stroke: C.hair, 'stroke-width': 1.5 }, g);
      T(g, s.x + 65, 324, '店舗 ' + (i + 1), { 'font-size': 15, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
      return s;
    });
    return boxes;
  }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: shared inventory =====
    var g1 = S.g[0];
    network(g1);
    S.s1Inv = STORES.map(function (s) {
      return el('rect', { x: s.x + 15, y: 340, width: 100, height: 0, rx: 4, fill: C.gray }, g1);
    });
    S.s1Arrows = STORES.map(function (s) {
      return el('path', { d: 'M' + (s.x + 65) + ',300 C' + (s.x + 65) + ',250 ' + (s.x + 120) + ',230 560,215', fill: 'none', stroke: C.b, 'stroke-width': 2.4, 'stroke-dasharray': '7 5', opacity: 0 }, g1);
    });
    var ec1 = at(1.2, el('g', {}, g1));
    el('rect', { x: 470, y: 190, width: 110, height: 50, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, ec1);
    T(ec1, 525, 221, 'EC の注文', { 'font-size': 14.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 150, 'オムニチャネルの在庫', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 190, '・EC の価格は全国で 1 つ', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 218, '・店舗の価格は店舗ごと', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 246, '・店舗から EC 注文を出荷', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(p1, PX, 274, '・期間中の補充なし', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 322, '顧客の乗り換えは MNL で表す', { 'font-size': 14.5, fill: C.muted });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: OMS decides fulfilment =====
    var g2 = S.g[1];
    network(g2);
    el('rect', { x: 440, y: 120, width: 140, height: 56, rx: 10, fill: '#F8FAFC', stroke: C.a, 'stroke-width': 1.8 }, g2);
    T(g2, 510, 146, '受注管理', { 'font-size': 14.5, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    T(g2, 510, 166, '（OMS）', { 'font-size': 13, fill: C.a, 'text-anchor': 'middle' });
    S.s2Paths = [
      el('path', { d: 'M440,148 L370,148', fill: 'none', stroke: C.a, 'stroke-width': 2.6, opacity: 0 }, g2),
      el('path', { d: 'M480,176 C470,250 200,250 155,300', fill: 'none', stroke: C.a, 'stroke-width': 2.6, opacity: 0 }, g2),
      el('path', { d: 'M500,176 C500,240 330,250 315,300', fill: 'none', stroke: C.a, 'stroke-width': 2.6, opacity: 0 }, g2),
      el('path', { d: 'M520,176 C520,240 480,260 475,300', fill: 'none', stroke: C.a, 'stroke-width': 2.6, opacity: 0 }, g2)
    ];
    S.s2Q = T(g2, 290, 470, 'どの店舗の在庫が EC に回るかは事前に分からない', { 'font-size': 14.5, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX + 10, 230, '出荷元は OMS が決める', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    T(p2, PX + 10, 266, '価格の側からは外生', { 'font-size': 15, fill: C.ink });
    T(p2, PX + 10, 312, 'チャネルごとに別々に', { 'font-size': 14.5, fill: C.muted });
    T(p2, PX + 10, 336, '価格を決めると、この', { 'font-size': 14.5, fill: C.muted });
    T(p2, PX + 10, 360, 'つながりを考えられない', { 'font-size': 14.5, fill: C.muted });
    T(g2, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: partitions =====
    var g3 = S.g[2];
    network(g3);
    var parts = [0.65, 0.4, 0.8];
    S.s3 = STORES.map(function (s, i) {
      var st = el('rect', { x: s.x + 15, y: 340, width: 100, height: 0, rx: 3, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.2 }, g3);
      var ec = el('rect', { x: s.x + 15, y: 340, width: 100, height: 0, rx: 3, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.2 }, g3);
      return { st: st, ec: ec, f: parts[i] };
    });
    var leg3 = at(18.5, el('g', {}, g3));
    el('rect', { x: 92, y: 450, width: 16, height: 14, fill: '#FCEBDF', stroke: C.a }, leg3);
    T(leg3, 114, 462, '店舗の客に売る分', { 'font-size': 13.5, fill: C.ink });
    el('rect', { x: 260, y: 450, width: 16, height: 14, fill: C.bsoft, stroke: C.b }, leg3);
    T(leg3, 282, 462, 'EC の注文に回る分', { 'font-size': 13.5, fill: C.ink });
    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX, 150, 'パーティションにもとづく価格', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    T(p3, PX, 190, 'D-OCPX：期待需要の決定的な', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 214, 'モデルで分け方と価格を決める', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 252, 'R-OCPX：最悪の利益の下界を', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 276, '最大にする頑健版', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 322, '価格の問題は混合整数計画', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(p3, PX, 348, '（MNL では二値変数 O(I) 個）', { 'font-size': 14, fill: C.muted });
    T(g3, 940, 520, '模式図（分け方の値は説明用）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: profit loss ranges =====
    var g4 = S.g[3];
    var ox = 230, oy = 140, sc = 10; // 1% = 10px
    T(g4, 80, 112, '上界に対する利益の損失（27 事例の平均の範囲）', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink });
    el('line', { x1: ox, y1: oy - 6, x2: ox, y2: oy + 230, stroke: C.ink, 'stroke-width': 1.4 }, g4);
    [0, 10, 20, 30, 40].forEach(function (v) {
      el('line', { x1: ox + v * sc, y1: oy + 230, x2: ox + v * sc, y2: oy + 236, stroke: C.ink }, g4);
      T(g4, ox + v * sc, oy + 256, v + '%', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    });
    var rows = [
      { n: 'D-OCPX', lo: 5, hi: 8, col: C.b },
      { n: 'Legacy+OCPX', lo: 15, hi: 30, col: C.gray },
      { n: 'Legacy', lo: 20, hi: 40, col: C.a }
    ];
    S.s4 = rows.map(function (r, i) {
      var y = oy + 20 + i * 66;
      T(g4, ox - 12, y + 24, r.n, { 'font-size': 15, 'font-weight': 650, fill: r.col === C.gray ? C.ink : r.col, 'text-anchor': 'end' });
      var bar = el('rect', { x: ox + r.lo * sc, y: y + 6, width: 0, height: 26, rx: 6, fill: r.col }, g4);
      var lab = T(g4, ox + r.hi * sc + 10, y + 25, r.lo + '〜' + r.hi + '%', { 'font-size': 14, 'font-weight': 700, fill: r.col === C.gray ? C.ink : r.col });
      return { bar: bar, lab: lab, w: (r.hi - r.lo) * sc, i: i };
    });
    var p4 = at(28.0, el('g', {}, g4));
    T(p4, PX + 50, 200, 'Legacy+Adjust は', { 'font-size': 14, fill: C.muted });
    T(p4, PX + 50, 222, 'Legacy よりわずかに小さい', { 'font-size': 14, fill: C.muted });
    T(p4, PX + 50, 266, 'R-OCPX は EC の需要が', { 'font-size': 14, fill: C.ink });
    T(p4, PX + 50, 288, '予想外に低いとき改善が大きい', { 'font-size': 14, fill: C.ink });
    T(g4, 940, 520, '出典：論文の模擬の節の本文の記載', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: business value + title card =====
    var g5 = S.g[4];
    var card5 = at(32.4, el('g', {}, g5));
    var boxes = [
      { x: 76, t: '効果の見積もり（195 SKU）', v: '約 1,250 万ドル', s: '値下げ販売の収益の増加の見込み' },
      { x: 356, t: '導入後の因果分析', v: '13.7%', s: '全 SKU のデータでの収益の改善' },
      { x: 636, t: '対応づけた SKU の分析', v: '20〜24%', s: '収益の改善の推定' }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, card5);
      T(card5, b.x + 126, 144, b.t, { 'font-size': 14, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
      T(card5, b.x + 126, 186, b.v, { 'font-size': 27, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
      T(card5, b.x + 126, 214, b.s, { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card5);
    T(card5, 76, 304, 'M&amp;SOM 2019 · Vol. 21, No. 1', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card5, 76, 350, 'Dynamic Pricing of Omnichannel Inventories', { 'font-size': 30, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 392, 'Pavithra Harsha (IBM) · Shivaram Subramanian (IBM) · Joline Uichanco (Michigan)', { 'font-size': 14.5, fill: C.muted });
    T(card5, 76, 428, 'https://doi.org/10.1287/msom.2018.0737', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });
    T(card5, 76, 470, '統制された実験ではなく、統計的な調整による推定（論文の記載）', { 'font-size': 13, fill: C.muted });
    return S;
  }

  function render(S, t) {
    for (var i = 0; i < 5; i++) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      var op = seg(t, a, a + 0.45) * (1 - seg(t, b - 0.35, b));
      S.g[i].setAttribute('opacity', op.toFixed(3));
      S.g[i].setAttribute('visibility', op > 0.005 ? 'visible' : 'hidden');
    }
    items.forEach(function (it) { it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.5).toFixed(3)); });

    S.s1Inv.forEach(function (r, i) {
      var h = 75 * seg(t, 0.6 + i * 0.3, 1.4 + i * 0.3);
      r.setAttribute('y', (415 - h).toFixed(1)); r.setAttribute('height', h.toFixed(1));
    });
    S.s1Arrows.forEach(function (p, i) { p.setAttribute('opacity', seg(t, 3.0 + i * 0.6, 3.6 + i * 0.6).toFixed(3)); });

    S.s2Paths.forEach(function (p, i) {
      var cyc = (t - 10) / 1.2;
      var on = t > 9.5 && Math.floor(cyc) % 4 === i;
      p.setAttribute('opacity', (on ? 1 : 0.15 * seg(t, 9.0, 9.6)).toFixed(3));
    });
    S.s2Q.setAttribute('opacity', seg(t, 12.5, 13.2).toFixed(3));

    var k3 = seg(t, 16.8, 19.5);
    S.s3.forEach(function (q) {
      var total = 75 * seg(t, 16.4, 17.2);
      var hs = total * (1 - (1 - q.f) * k3), he = total - hs;
      q.st.setAttribute('y', (415 - total).toFixed(1)); q.st.setAttribute('height', hs.toFixed(1));
      q.ec.setAttribute('y', (415 - he).toFixed(1)); q.ec.setAttribute('height', he.toFixed(1));
    });

    S.s4.forEach(function (q) {
      var k = seg(t, 24.6 + q.i * 0.8, 25.6 + q.i * 0.8);
      q.bar.setAttribute('width', (q.w * k).toFixed(1));
      q.lab.setAttribute('opacity', seg(t, 25.4 + q.i * 0.8, 25.9 + q.i * 0.8).toFixed(3));
    });
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 35.0
  });
})();
