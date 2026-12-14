// =====================================================================
// teaser-scenes.js — Harsha, Subramanian & Ettl, A Practical Price
// Optimization Approach for Omnichannel Retailing (INFORMS J. Optim.
// 1(3), 2019).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–3 are schematics (labelled 模式図). Scene 4 shows the projected
// value-assessment figures of Sec. 6 (7% gross profit, ~12% online price
// cut, ~2.5% store price rise). Scene 5: computation times and title card.
// Values were read from the authors' manuscript.
// Colours: orange = channel-by-channel pricing / non-convexity;
//          blue   = omnichannel model and MIP.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '実店舗と EC の価格を<span class="A">チャネルごとに別々に</span>決めると、チャネルをまたぐ利益を調整できない。', en: '' },
    { ja: 'EC の需要を店舗の場所ごとの<span class="B">仮想店舗</span>に分け、場所ごとのチャネル間の弾力性と競合の効果を推定する。', en: '' },
    { ja: '価格の最適化は<span class="A">非凸で NP 困難</span>。価格のはしごと線形化で<span class="B">混合整数計画</span>にして解く。', en: '' },
    { ja: '効果の見積もりでは、EC を約 12% 下げ店舗を約 2.5% 上げて、<span class="B">粗利が 7% 増える</span>と予測した。', en: '' },
    { ja: '導入した仕組みでは<span class="B">1 UPC あたり平均 1.7 秒</span>で解ける。小売 3 社との共同の開発にもとづく。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 620;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: siloed pricing =====
    var g1 = S.g[0];
    el('rect', { x: 80, y: 130, width: 210, height: 280, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6 }, g1);
    T(g1, 185, 162, '実店舗の価格', { 'font-size': 16, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    el('rect', { x: 340, y: 130, width: 210, height: 280, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6 }, g1);
    T(g1, 445, 162, 'EC の価格', { 'font-size': 16, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    ['店舗の担当', '競合に合わせる'].forEach(function (s, i) { T(g1, 185, 230 + i * 36, s, { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' }); });
    ['EC の担当', '競合に合わせる'].forEach(function (s, i) { T(g1, 445, 230 + i * 36, s, { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' }); });
    S.s1Wall = el('line', { x1: 315, y1: 120, x2: 315, y2: 420, stroke: C.a, 'stroke-width': 4, 'stroke-dasharray': '8 6', opacity: 0 }, g1);
    S.s1Q = T(g1, 315, 460, '顧客はチャネルをまたいで買うのに、価格は別々', { 'font-size': 14.5, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 150, 'チャネルごとの価格', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    T(p1, PX, 190, '・EC の値下げは店舗の需要を奪う', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 218, '・その関係は場所によって違う', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 246, '・競合の価格の効果もある', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 294, '別々に決めると、全体の利益を', { 'font-size': 14.5, fill: C.muted });
    T(p1, PX, 318, '調整できない', { 'font-size': 14.5, fill: C.muted });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: virtual stores =====
    var g2 = S.g[1];
    var locs = [{ x: 110, y: 170 }, { x: 330, y: 150 }, { x: 220, y: 330 }, { x: 450, y: 320 }];
    S.s2 = [];
    locs.forEach(function (L, i) {
      el('circle', { cx: L.x, cy: L.y, r: 74, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.4 }, g2);
      el('rect', { x: L.x - 58, y: L.y - 18, width: 52, height: 36, rx: 6, fill: '#FCEBDF', stroke: C.a }, g2);
      T(g2, L.x - 32, L.y + 6, '店舗', { 'font-size': 13, fill: C.ink, 'text-anchor': 'middle' });
      var v = el('rect', { x: L.x + 6, y: L.y - 18, width: 52, height: 36, rx: 6, fill: C.bsoft, stroke: C.b, 'stroke-dasharray': '4 3', opacity: 0 }, g2);
      var vt = T(g2, L.x + 32, L.y + 6, '仮想', { 'font-size': 13, fill: C.b, 'text-anchor': 'middle' });
      T(g2, L.x, L.y - 40, '場所 ' + (i + 1), { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
      S.s2.push({ v: v, vt: vt, i: i });
    });
    S.s2Dots = [];
    var rng = H.rng(9);
    for (var k = 0; k < 28; k++) {
      var L = locs[Math.floor(rng() * 4)];
      var a = rng() * 6.28, r = 20 + rng() * 45;
      S.s2Dots.push({ c: el('circle', { cx: L.x + 32 + Math.cos(a) * 6, cy: L.y + Math.sin(a) * 6, r: 3.5, fill: C.b, opacity: 0 }, g2), sx: L.x + Math.cos(a) * r, sy: L.y + 40 + Math.sin(a) * r * 0.4, tx: L.x + 32, ty: L.y, k: k });
    }
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 150, '仮想店舗', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p2, PX, 190, 'EC の取引を出荷先に最も近い', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 214, 'ゾーンに割り当てる', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 256, '市場規模つきの MNL で', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(p2, PX, 282, '場所ごとのチャネル間の', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(p2, PX, 308, '弾力性と競合の効果を推定', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(p2, PX, 352, '品切れの販売機会の損失は', { 'font-size': 14, fill: C.muted });
    T(p2, PX, 376, '補完して推定する', { 'font-size': 14, fill: C.muted });
    T(g2, 940, 520, '模式図（場所の配置は説明用）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: nonconvex -> MIP =====
    var g3 = S.g[2];
    var ox = 90, oy = 420, w = 440, hh = 260;
    el('line', { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: ox, y1: oy, x2: ox, y2: oy - hh, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, ox + w, oy + 30, '価格', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g3, ox + 8, oy - hh - 10, '利益', { 'font-size': 14, fill: C.muted });
    function f(u) { return 0.35 + 0.3 * Math.exp(-Math.pow((u - 0.28) / 0.12, 2)) + 0.45 * Math.exp(-Math.pow((u - 0.7) / 0.13, 2)) - 0.15 * u; }
    var d = '';
    for (var j = 0; j <= 80; j++) { var u = j / 80; d += (j ? 'L' : 'M') + (ox + u * w).toFixed(1) + ',' + (oy - f(u) * hh).toFixed(1); }
    S.s3Curve = el('path', { d: d, fill: 'none', stroke: C.a, 'stroke-width': 3 }, g3);
    S.s3Lad = [];
    for (var q = 0; q < 12; q++) {
      var uu = 0.04 + q * 0.083;
      var c = el('circle', { cx: ox + uu * w, cy: oy - f(uu) * hh, r: 6, fill: C.b, opacity: 0 }, g3);
      S.s3Lad.push({ c: c, q: q, u: uu });
    }
    var best = 0; S.s3Lad.forEach(function (s, i) { if (f(s.u) > f(S.s3Lad[best].u)) best = i; });
    S.s3Best = el('circle', { cx: ox + S.s3Lad[best].u * w, cy: oy - f(S.s3Lad[best].u) * hh, r: 12, fill: 'none', stroke: C.b, 'stroke-width': 3, opacity: 0 }, g3);
    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX, 150, '最適化', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p3, PX, 190, '連続のままでは非凸', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(p3, PX, 216, '場所が 2 つ以上で NP 困難', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(p3, PX, 262, '価格のはしご（離散の候補）', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 288, '＋ 比の変換と RLT の制約で', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 314, '厳密な混合整数計画にする', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(p3, PX, 358, '入れ子のモデルは区分線形近似', { 'font-size': 14, fill: C.muted });
    T(p3, PX, 382, '（節点を増やすと漸近的に厳密）', { 'font-size': 14, fill: C.muted });
    T(g3, 940, 520, '模式図（曲線は非凸の例）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: value assessment =====
    var g4 = S.g[3];
    T(g4, 80, 120, '効果の見積もり（実際の価格でのモデルの予測との比較）', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink });
    var base = 300, sc = 9;
    el('line', { x1: 90, y1: base, x2: 560, y2: base, stroke: C.ink, 'stroke-width': 1.4 }, g4);
    var bars = [
      { n: 'EC の価格', v: -12, col: C.b, lab: '約 −12%' },
      { n: '店舗の価格', v: 2.5, col: C.a, lab: '約 +2.5%' },
      { n: '粗利', v: 7, col: C.b, lab: '+7%' }
    ];
    S.s4 = bars.map(function (b, i) {
      var x = 130 + i * 150;
      T(g4, x + 40, base + (b.v < 0 ? -14 : 30), b.n, { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
      var r = el('rect', { x: x, y: base, width: 80, height: 0, rx: 5, fill: b.col }, g4);
      var l = T(g4, x + 40, 0, b.lab, { 'font-size': 17, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      return { r: r, l: l, v: b.v, i: i };
    });
    var p4 = at(25.0, el('g', {}, g4));
    T(p4, PX, 170, '米国の大手小売（1,500 店超）', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    T(p4, PX, 200, 'インクカートリッジ 50 UPC', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 226, 'マーカー・蛍光ペン 50 UPC', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 252, '推定に使っていない最後の 8 週', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 298, '販売量は +1%・+3%', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(p4, PX, 344, '需要モデルにもとづく予測で、', { 'font-size': 14, fill: C.muted });
    T(p4, PX, 368, '実際に価格を変えた試験ではない', { 'font-size': 14, fill: C.muted });
    T(g4, 940, 520, '出典：論文 6 節の記載（粗利は両カテゴリとも 7%）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: computation + title card =====
    var g5 = S.g[4];
    var card5 = at(32.4, el('g', {}, g5));
    var boxes = [
      { x: 76, t: '導入した仕組み', v: '平均 1.7 秒', s: '1 UPC あたり（最大 3 秒）' },
      { x: 356, t: 'RLT の制約の効果', v: '12.7 秒から 0.22 秒', s: '合成データでの計算時間' },
      { x: 636, t: '共同の開発', v: '小売 3 社', s: 'IBM Commerce とともに' }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, card5);
      T(card5, b.x + 126, 144, b.t, { 'font-size': 14, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
      T(card5, b.x + 126, 186, b.v, { 'font-size': 24, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
      T(card5, b.x + 126, 214, b.s, { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card5);
    T(card5, 76, 304, 'INFORMS Journal on Optimization 2019 · Vol. 1, No. 3', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card5, 76, 346, 'A Practical Price Optimization Approach', { 'font-size': 27, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 380, 'for Omnichannel Retailing', { 'font-size': 27, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 420, 'Pavithra Harsha · Shivaram Subramanian · Markus Ettl (IBM)', { 'font-size': 15, fill: C.muted });
    T(card5, 76, 456, 'https://doi.org/10.1287/ijoo.2019.0018', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });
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

    S.s1Wall.setAttribute('opacity', seg(t, 2.0, 2.8).toFixed(3));
    S.s1Q.setAttribute('opacity', seg(t, 3.5, 4.2).toFixed(3));

    S.s2.forEach(function (s) {
      var k = seg(t, 9.2 + s.i * 0.5, 9.8 + s.i * 0.5);
      s.v.setAttribute('opacity', k.toFixed(3)); s.vt.setAttribute('opacity', k.toFixed(3));
    });
    S.s2Dots.forEach(function (d) {
      var k = seg(t, 11.0 + d.k * 0.1, 12.2 + d.k * 0.1);
      d.c.setAttribute('cx', (d.sx + (d.tx - d.sx) * k).toFixed(1));
      d.c.setAttribute('cy', (d.sy + (d.ty - d.sy) * k).toFixed(1));
      d.c.setAttribute('opacity', (seg(t, 10.6 + d.k * 0.1, 11.0 + d.k * 0.1) * (1 - 0.8 * seg(t, 12.2 + d.k * 0.1, 12.6 + d.k * 0.1))).toFixed(3));
    });

    S.s3Curve.setAttribute('opacity', (1 - 0.5 * seg(t, 19.5, 20.5)).toFixed(3));
    S.s3Lad.forEach(function (s) { s.c.setAttribute('opacity', seg(t, 19.0 + s.q * 0.15, 19.4 + s.q * 0.15).toFixed(3)); });
    S.s3Best.setAttribute('opacity', seg(t, 21.8, 22.4).toFixed(3));

    var base = 300, sc = 9;
    S.s4.forEach(function (q) {
      var k = seg(t, 24.6 + q.i * 0.7, 25.6 + q.i * 0.7);
      var h = Math.abs(q.v) * sc * k;
      if (q.v < 0) { q.r.setAttribute('y', base); }
      else { q.r.setAttribute('y', (base - h).toFixed(1)); }
      q.r.setAttribute('height', h.toFixed(1));
      var ly = q.v < 0 ? base + Math.abs(q.v) * sc + 24 : base - Math.abs(q.v) * sc - 10;
      var tx = q.l.querySelectorAll('text');
      for (var z = 0; z < tx.length; z++) tx[z].setAttribute('y', ly.toFixed(1));
      q.l.setAttribute('opacity', seg(t, 25.4 + q.i * 0.7, 25.9 + q.i * 0.7).toFixed(3));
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
