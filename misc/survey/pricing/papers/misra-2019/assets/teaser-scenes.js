// =====================================================================
// teaser-scenes.js — Misra, Schwartz & Abernethy, Dynamic Online Pricing
// with Incomplete Information Using Multiarmed Bandit Experiments
// (Marketing Science 38(2), 2019).
// Player: shared ../../../assets/teaser-engine.js.
// Only the abstract was available. Scenes 1–4 are generic schematics
// (labelled 模式図) of what the abstract describes; scene 5 shows the two
// numbers stated in the abstract (43% test month, 4% annual) and the title.
// Colours: orange = balanced field experiment;
//          blue   = bandit experiment with economic structure.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: 'オンライン小売は、<span class="A">需要の情報が不完全なまま</span>多数の商品の価格を実時間で決めなければならない。', en: '' },
    { ja: '価格を均等に割り当てる<span class="A">釣り合った実験</span>は、悪い価格にも同じだけ顧客を回すので利益を失う。', en: '' },
    { ja: '多腕バンディットは<span class="B">よく売れる価格に次第に多くの顧客を回し</span>、学習と利益の釣り合いを取る。', en: '' },
    { ja: '本論文は<span class="B">需要が右下がりという経済学の構造</span>をバンディットに入れ、分布を仮定せずに学ぶ。', en: '' },
    { ja: '抄録によれば、既存の実験に合わせた模擬で<span class="B">試験の月の利益 43%、年間 4%</span> の増加と見積もられた。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 620;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }

  var PRICES = ['p₁', 'p₂', 'p₃', 'p₄', 'p₅'];
  var GOOD = 2; // index of the most profitable price in the schematic

  function bars(g, x0, y0) {
    var out = [];
    PRICES.forEach(function (lab, i) {
      var x = x0 + i * 92;
      el('line', { x1: x - 6, y1: y0, x2: x + 66, y2: y0, stroke: C.ink, 'stroke-width': 1.2 }, g);
      T(g, x + 30, y0 + 26, lab, { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
      var r = el('rect', { x: x, y: y0, width: 60, height: 0, rx: 5, fill: C.gray }, g);
      out.push(r);
    });
    return out;
  }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: many products, unknown demand =====
    var g1 = S.g[0];
    S.s1 = [];
    for (var r = 0; r < 4; r++) for (var c = 0; c < 6; c++) {
      var x = 80 + c * 78, y = 130 + r * 72;
      var box = el('rect', { x: x, y: y, width: 64, height: 56, rx: 8, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.4 }, g1);
      var q = T(g1, x + 32, y + 36, '?', { 'font-size': 22, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
      S.s1.push({ box: box, q: q, k: r * 6 + c });
    }
    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 150, 'オンラインの動的価格', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 190, '・商品が多い', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 218, '・価格は実時間で変えられる', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 246, '・需要曲線は分からない', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(p1, PX, 296, '価格を変えて反応を見ながら', { 'font-size': 14.5, fill: C.muted });
    T(p1, PX, 320, '学ぶしかない', { 'font-size': 14.5, fill: C.muted });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: balanced experiment =====
    var g2 = S.g[1];
    T(g2, 80, 130, '各価格に割り当てた顧客の数', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    S.s2 = bars(g2, 90, 420);
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 150, '釣り合った実地実験', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    T(p2, PX, 190, '全価格に均等に割り当てる', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 236, '学びは確実だが、', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 262, '悪い価格にも同じだけ回す', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(p2, PX, 308, 'その間の利益を失う', { 'font-size': 14.5, fill: C.muted });
    T(g2, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: bandit allocation =====
    var g3 = S.g[2];
    T(g3, 80, 130, '各価格に割り当てた顧客の数', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    S.s3 = bars(g3, 90, 420);
    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX, 150, '多腕バンディット', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p3, PX, 190, '価格を「腕」とみなし、', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 216, '利益の出る価格に次第に', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 242, '多くの顧客を回す', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(p3, PX, 290, '探索（学ぶ）と活用（稼ぐ）', { 'font-size': 14.5, fill: C.muted });
    T(p3, PX, 314, 'の釣り合いを取る', { 'font-size': 14.5, fill: C.muted });
    T(g3, 940, 520, '模式図（割り当ては説明用）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: economic structure (downward-sloping demand) =====
    var g4 = S.g[3];
    var ox = 90, oy = 420, w = 440, h = 270;
    el('line', { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: ox, y1: oy, x2: ox, y2: oy - h, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    T(g4, ox + w, oy + 30, '価格', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g4, ox + 8, oy - h - 10, '購買の確率', { 'font-size': 14, fill: C.muted });
    S.s4Curves = [];
    var shapes = [
      function (u) { return 0.9 - 0.8 * u; },
      function (u) { return 0.92 / (1 + Math.exp(9 * (u - 0.45))); },
      function (u) { return u < 0.35 ? 0.85 : (u < 0.7 ? 0.5 : 0.18); }
    ];
    shapes.forEach(function (f, i) {
      var d = '';
      for (var k = 0; k <= 50; k++) { var u = k / 50; d += (k ? 'L' : 'M') + (ox + u * w).toFixed(1) + ',' + (oy - f(u) * h).toFixed(1); }
      S.s4Curves.push(el('path', { d: d, fill: 'none', stroke: C.b, 'stroke-width': 2.6, opacity: 0 }, g4));
    });
    var p4 = at(25.0, el('g', {}, g4));
    T(p4, PX, 150, '経済学の構造を入れる', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p4, PX, 190, '需要は価格について', { 'font-size': 15, fill: C.ink });
    T(p4, PX, 216, '弱く右下がり', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(p4, PX, 242, 'それ以外の形は仮定しない', { 'font-size': 15, fill: C.ink });
    T(p4, PX, 290, 'どの右下がりの曲線でも', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 314, '漸近的に最適（抄録）', { 'font-size': 14.5, 'font-weight': 650, fill: C.b });
    T(g4, 940, 520, '模式図（曲線は右下がりの需要の例）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: abstract numbers + title card =====
    var g5 = S.g[4];
    var card5 = at(32.4, el('g', {}, g5));
    [{ x: 76, v: '+43%', s: '試験の月の利益' }, { x: 356, v: '+4%', s: '年間の利益' }].forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, card5);
      T(card5, b.x + 126, 178, b.v, { 'font-size': 40, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
      T(card5, b.x + 126, 212, b.s, { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    T(card5, 640, 150, '既存の価格の実地実験に', { 'font-size': 14, fill: C.ink });
    T(card5, 640, 174, '合わせて較正した模擬での', { 'font-size': 14, fill: C.ink });
    T(card5, 640, 198, '見積もり（抄録）', { 'font-size': 14, fill: C.ink });
    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card5);
    T(card5, 76, 304, 'Marketing Science 2019 · Vol. 38, No. 2', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card5, 76, 344, 'Dynamic Online Pricing with Incomplete Information', { 'font-size': 25, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 376, 'Using Multiarmed Bandit Experiments', { 'font-size': 25, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 416, 'Kanishka Misra · Eric M. Schwartz · Jacob Abernethy', { 'font-size': 15, fill: C.muted });
    T(card5, 76, 450, 'https://doi.org/10.1287/mksc.2018.1129', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });
    T(card5, 76, 490, 'このページは抄録と書誌情報だけにもとづく', { 'font-size': 13, fill: C.muted });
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

    S.s1.forEach(function (q) {
      var k = seg(t, 0.6 + q.k * 0.08, 1.0 + q.k * 0.08);
      q.box.setAttribute('opacity', k.toFixed(3));
      q.q.setAttribute('opacity', seg(t, 2.5 + q.k * 0.06, 2.9 + q.k * 0.06).toFixed(3));
    });

    var k2 = seg(t, 8.8, 14.0);
    S.s2.forEach(function (r) {
      var hgt = 200 * k2;
      r.setAttribute('y', (420 - hgt).toFixed(1)); r.setAttribute('height', hgt.toFixed(1));
      r.setAttribute('fill', '#F2B58F');
    });

    var k3 = seg(t, 16.8, 22.5);
    var target = [0.06, 0.18, 0.52, 0.18, 0.06];
    S.s3.forEach(function (r, i) {
      var share = (1 - k3) * 0.2 + k3 * target[i];
      var hgt = 200 * share / 0.52 * seg(t, 16.4, 17.2);
      r.setAttribute('y', (420 - hgt).toFixed(1)); r.setAttribute('height', hgt.toFixed(1));
      r.setAttribute('fill', i === GOOD ? C.b : '#A9BEEF');
    });

    S.s4Curves.forEach(function (p, i) {
      p.setAttribute('opacity', (seg(t, 24.6 + i * 1.6, 25.2 + i * 1.6) * (i === 2 ? 1 : 1 - 0.6 * seg(t, 26.2 + i * 1.6, 27.0 + i * 1.6))).toFixed(3));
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
