// =====================================================================
// teaser-scenes.js — Ferreira, Lee & Simchi-Levi, Analytics for an Online
// Retailer: Demand Forecasting and Price Optimization (M&SOM 2016),
// unofficial explainer. Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–4 are schematics (labelled 模式図). Scene 5 shows the field
// experiment values of Sec. 6 (price tiers A–E, overall 9.7%) and the title card.
// Colours: orange = no history / censored demand / tier A loss / incumbent;
//          blue   = relative price, k-decomposition, LP bound, revenue gains.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: 'フラッシュセールの売上の多くは<span class="A">初めて売る商品</span>で、過去の販売が無く、売り切れで需要も打ち切られる。', en: '' },
    { ja: '失われた販売を補正し、競合商品との<span class="B">相対価格</span>を入れた回帰木の集まりで需要を予測する。', en: '' },
    { ja: '競合商品の<span class="B">価格の合計 k</span> を固定すると、価格の決定は k ごとの整数計画に分かれる。', en: '' },
    { ja: '<span class="B">線形緩和の上界</span>が最良の解に届かない k は解かずに捨て、解く整数計画を数個に絞る。', en: '' },
    { ja: '2014 年の現場の実験で、価格を上げた商品群の売上は<span class="B">推定 9.7% 増えた</span>。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 610;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: first-exposure styles, censored sales =====
    var g1 = S.g[0];
    var ox = 90, oy = 420;
    el('line', { x1: ox, y1: oy, x2: 540, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, ox, 112, '新商品ごとの需要と在庫', { 'font-size': 15, fill: C.muted });
    var prods = [{ d: 150, s: 230 }, { d: 260, s: 150 }, { d: 120, s: 190 }, { d: 240, s: 120 }, { d: 200, s: 200 }];
    S.s1 = prods.map(function (p, i) {
      var x = 120 + i * 84;
      var sold = Math.min(p.d, p.s), lost = Math.max(0, p.d - p.s);
      var rs = el('rect', { x: x, y: oy, width: 52, height: 0, rx: 4, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, g1);
      var rl = el('rect', { x: x, y: oy - sold, width: 52, height: 0, rx: 4, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6, 'stroke-dasharray': '5 3' }, g1);
      var li = el('line', { x1: x - 6, y1: oy - p.s, x2: x + 58, y2: oy - p.s, stroke: C.a, 'stroke-width': 3, opacity: 0 }, g1);
      T(g1, x + 26, oy + 24, '新 ' + (i + 1), { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });
      return { rs: rs, rl: rl, li: li, sold: sold, lost: lost, i: i };
    });
    var lg1 = at(3.0, el('g', {}, g1));
    el('line', { x1: 110, y1: 136, x2: 136, y2: 136, stroke: C.a, 'stroke-width': 3 }, lg1);
    T(lg1, 142, 141, '在庫', { 'font-size': 13.5, fill: C.a });
    el('rect', { x: 196, y: 128, width: 14, height: 14, rx: 3, fill: '#FCEBDF', stroke: C.a, 'stroke-dasharray': '4 2' }, lg1);
    T(lg1, 216, 141, '売り切れで見えない需要', { 'font-size': 13.5, fill: C.a });
    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 150, 'Rue La La のフラッシュセール', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 188, '・1〜4 日の短いイベント', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 214, '・売上の大半は初めて売る商品', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 240, '・SKU の平均在庫は 10 点未満', { 'font-size': 15, fill: C.ink });
    var p1b = at(4.2, el('g', {}, g1));
    T(p1b, PX, 300, '過去の販売データが無く', { 'font-size': 15.5, 'font-weight': 650, fill: C.a });
    T(p1b, PX, 326, '売り切れた商品の本当の需要も', { 'font-size': 15.5, 'font-weight': 650, fill: C.a });
    T(p1b, PX, 352, '観測できない', { 'font-size': 15.5, 'font-weight': 650, fill: C.a });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: relative price + bagged regression trees =====
    var g2 = S.g[1];
    var feats = [['価格', C.ink], ['定価からの割引', C.ink], ['ブランド・部門など', C.ink], ['相対価格', C.b]];
    feats.forEach(function (f, i) {
      var y = 130 + i * 62;
      el('rect', { x: 70, y: y, width: 190, height: 44, rx: 9, fill: i === 3 ? C.bsoft : C.panel, stroke: i === 3 ? C.b : 'none', 'stroke-width': 1.8 }, g2);
      T(g2, 165, y + 28, f[0], { 'font-size': 15, 'font-weight': i === 3 ? 700 : 500, fill: f[1], 'text-anchor': 'middle' });
    });
    var rel = at(10.6, el('g', {}, g2));
    T(rel, 70, 400, '相対価格 = 自分の価格 ÷ 競合商品の平均価格', { 'font-size': 14.5, 'font-weight': 650, fill: C.b });
    T(rel, 70, 424, '（同じイベント・同じ小分類の中で）', { 'font-size': 13.5, fill: C.muted });
    S.s2Trees = [];
    for (var k = 0; k < 6; k++) {
      var gx = 330 + (k % 3) * 68, gy = 150 + Math.floor(k / 3) * 110;
      var tg = el('g', { opacity: 0 }, g2);
      el('line', { x1: gx + 25, y1: gy + 8, x2: gx + 8, y2: gy + 40, stroke: C.muted, 'stroke-width': 1.6 }, tg);
      el('line', { x1: gx + 25, y1: gy + 8, x2: gx + 42, y2: gy + 40, stroke: C.muted, 'stroke-width': 1.6 }, tg);
      el('line', { x1: gx + 42, y1: gy + 40, x2: gx + 32, y2: gy + 70, stroke: C.muted, 'stroke-width': 1.6 }, tg);
      el('line', { x1: gx + 42, y1: gy + 40, x2: gx + 52, y2: gy + 70, stroke: C.muted, 'stroke-width': 1.6 }, tg);
      [[25, 8], [8, 40], [42, 40], [32, 70], [52, 70]].forEach(function (n) { el('circle', { cx: gx + n[0], cy: gy + n[1], r: 6, fill: C.b }, tg); });
      S.s2Trees.push({ g: tg, t0: 9.2 + k * 0.35 });
    }
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 150, '需要予測', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p2, PX, 188, '・売り切れ前の販売の割合から', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 212, '　失われた販売を補正', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 246, '・6 種の回帰を比べ、', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 270, '　回帰木 100 本のバギングが', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 294, '　どの部門でも最良', { 'font-size': 14.5, 'font-weight': 650, fill: C.b });
    T(p2, PX, 340, '需要は競合商品の価格に', { 'font-size': 14.5, fill: C.muted });
    T(p2, PX, 364, '相対価格を通じて依存する', { 'font-size': 14.5, fill: C.muted });
    T(g2, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: k decomposition =====
    var g3 = S.g[2];
    var p3a = at(16.6, el('g', {}, g3));
    T(p3a, 90, 150, '全部の価格の組合せ', { 'font-size': 16, fill: C.ink });
    T(p3a, 90, 206, m('M') + '<tspan dy="-14" font-size="22">' + m('N') + '</tspan><tspan dy="14"> 通り</tspan>', { 'font-size': 42, 'font-weight': 700, fill: C.a });
    T(p3a, 90, 240, m('N') + '：商品数、' + m('M') + '：価格の候補数', { 'font-size': 14, fill: C.muted });
    var p3b = at(18.8, el('g', {}, g3));
    T(p3b, 90, 316, '価格の合計 ' + m('k') + ' の値の数', { 'font-size': 16, fill: C.ink });
    T(p3b, 90, 372, '高々 ' + m('N') + '(' + m('M') + ' − 1) + 1', { 'font-size': 34, 'font-weight': 700, fill: C.b });
    T(p3b, 90, 406, '（候補が 5 ドル刻みのとき）', { 'font-size': 14, fill: C.muted });
    var p3 = at(17.2, el('g', {}, g3));
    T(p3, PX, 150, m('k') + ' を固定すると', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p3, PX, 186, '各商品の需要の予測値が決まり', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 212, '収益は ' + m('x') + ' の一次式になる', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 262, 'IP' + '<tspan baseline-shift="sub" font-size="12">' + m('k') + '</tspan>：', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    T(p3, PX, 290, '・各商品に価格を 1 つ', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 316, '・価格の合計が ' + m('k'), { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 362, '全部の ' + m('k') + ' を解くと', { 'font-size': 14.5, fill: C.muted });
    T(p3, PX, 388, '平均約 6 時間、最長 3 日超', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(g3, 940, 520, '数値は論文 4 節', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: LP bound algorithm =====
    var g4 = S.g[3];
    var ox4 = 80, oy4 = 430;
    el('line', { x1: ox4, y1: oy4, x2: 540, y2: oy4, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    T(g4, 540, oy4 + 28, '価格の合計 ' + m('k'), { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'end' });
    var hs = [60, 92, 128, 170, 214, 248, 258, 236, 196, 152, 116, 84, 58];
    var keep = [4, 5, 6, 7];
    S.s4 = hs.map(function (hh, i) {
      var x = ox4 + 18 + i * 34;
      var r = el('rect', { x: x, y: oy4 - hh, width: 24, height: hh, rx: 3, fill: C.panel, stroke: C.hair, 'stroke-width': 1.2, opacity: 0 }, g4);
      return { r: r, keep: keep.indexOf(i) >= 0, t0: 24.6 + i * 0.12 };
    });
    var inc = oy4 - 200;
    S.s4Line = el('line', { x1: ox4, y1: inc, x2: 540, y2: inc, stroke: C.a, 'stroke-width': 2.4, 'stroke-dasharray': '7 5', opacity: 0 }, g4);
    S.s4LineLab = T(g4, ox4 + 4, inc - 10, '最良の整数解', { 'font-size': 13.5, 'font-weight': 700, fill: C.a });
    var p4 = at(25.0, el('g', {}, g4));
    T(p4, PX, 150, 'LP Bound Algorithm', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p4, PX, 188, '・全部の ' + m('k') + ' で線形緩和を解く', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 214, '・上界が最良の整数解に', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 238, '　届かない ' + m('k') + ' は捨てる', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 264, '・緩和との差は問題の大きさに', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 288, '　依存しない（Theorem 1）', { 'font-size': 14.5, fill: C.ink });
    var p4b = at(28.4, el('g', {}, g4));
    T(p4b, PX, 340, '3 か月の運用で解いた IP は', { 'font-size': 15, fill: C.ink });
    T(p4b, PX, 376, '多くても 7 個', { 'font-size': 26, 'font-weight': 700, fill: C.b });
    T(p4b, PX, 408, '平均 1 時間未満（最長約 4.5 時間）', { 'font-size': 14, fill: C.muted });
    T(g4, 940, 520, '棒は模式図、数値は論文 4〜5 節', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: field experiment + title card =====
    var g5 = S.g[4];
    var r5 = at(32.3, el('g', {}, g5));
    T(r5, 76, 96, '2014 年 1〜5 月の現場の実験：価格帯別の売上の変化（推定）', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    var tiers = [['A', -3.4], ['B', 11.4], ['C', 12.5], ['D', 13.7], ['E', 23.8]];
    var zx = 260, sc = 11;
    el('line', { x1: zx, y1: 110, x2: zx, y2: 270, stroke: C.ink, 'stroke-width': 1.4 }, r5);
    S.s5 = tiers.map(function (d, i) {
      var y = 116 + i * 30;
      T(r5, 150, y + 16, '価格帯 ' + d[0], { 'font-size': 13.5, fill: C.ink, 'text-anchor': 'end' });
      var r = el('rect', { x: zx, y: y, width: 0, height: 22, rx: 4, fill: d[1] < 0 ? C.a : C.b }, r5);
      var lx = d[1] < 0 ? zx - Math.abs(d[1]) * sc - 6 : zx + d[1] * sc + 8;
      T(r5, d[1] < 0 ? zx - 6 - Math.abs(d[1]) * sc - 4 : lx, y + 16, (d[1] > 0 ? '+' : '−') + Math.abs(d[1]).toFixed(1) + '%', { 'font-size': 13.5, 'font-weight': 700, fill: d[1] < 0 ? C.a : C.b, 'text-anchor': d[1] < 0 ? 'end' : 'start' });
      return { r: r, v: d[1] };
    });
    S.s5zx = zx; S.s5sc = sc;
    T(r5, 640, 150, '全体', { 'font-size': 15, fill: C.ink });
    T(r5, 640, 206, '+9.7%', { 'font-size': 50, 'font-weight': 700, fill: C.b });
    T(r5, 640, 236, '90% 信頼区間 [2.3%, 17.8%]', { 'font-size': 14, fill: C.muted });
    T(r5, 640, 258, '無作為化ではない割り当て', { 'font-size': 13, fill: C.muted });

    var card5 = at(34.2, el('g', {}, g5));
    el('line', { x1: 76, y1: 290, x2: 888, y2: 290, stroke: C.hair, 'stroke-width': 1.5 }, card5);
    T(card5, 76, 328, 'Manufacturing &amp; Service Operations Management 2016', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card5, 76, 368, 'Analytics for an Online Retailer:', { 'font-size': 26, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 402, 'Demand Forecasting and Price Optimization', { 'font-size': 26, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 442, 'Kris Johnson Ferreira · Bin Hong Alex Lee · David Simchi-Levi', { 'font-size': 15, fill: C.muted });
    T(card5, 76, 472, 'https://doi.org/10.1287/msom.2015.0561', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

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

    // Scene 1: sales bars grow, then the stock line and the hidden demand appear
    var oy = 420;
    S.s1.forEach(function (p) {
      var k = seg(t, 0.6 + p.i * 0.3, 1.5 + p.i * 0.3);
      p.rs.setAttribute('y', (oy - p.sold * k).toFixed(1));
      p.rs.setAttribute('height', (p.sold * k).toFixed(1));
      p.li.setAttribute('opacity', seg(t, 2.0 + p.i * 0.2, 2.5 + p.i * 0.2).toFixed(3));
      var kl = seg(t, 3.0 + p.i * 0.25, 3.8 + p.i * 0.25);
      p.rl.setAttribute('y', (oy - p.sold - p.lost * kl).toFixed(1));
      p.rl.setAttribute('height', (p.lost * kl).toFixed(1));
    });

    // Scene 2: trees appear one by one
    S.s2Trees.forEach(function (tr) { tr.g.setAttribute('opacity', seg(t, tr.t0, tr.t0 + 0.4).toFixed(3)); });

    // Scene 4: LP bars rise; after the incumbent line appears, pruned bars fade
    var kLine = seg(t, 26.4, 27.0);
    S.s4Line.setAttribute('opacity', kLine.toFixed(3));
    S.s4LineLab.setAttribute('opacity', kLine.toFixed(3));
    var kPrune = seg(t, 27.4, 28.4);
    S.s4.forEach(function (d) {
      var on = seg(t, d.t0, d.t0 + 0.3);
      d.r.setAttribute('opacity', (on * (d.keep ? 1 : 1 - 0.65 * kPrune)).toFixed(3));
      d.r.setAttribute('fill', d.keep && kPrune > 0.5 ? C.b : C.panel);
      d.r.setAttribute('stroke', d.keep && kPrune > 0.5 ? C.b : C.hair);
    });

    // Scene 5: tier bars grow from zero
    S.s5.forEach(function (d, i) {
      var k = seg(t, 32.6 + i * 0.25, 33.5 + i * 0.25);
      var w = Math.abs(d.v) * S.s5sc * k;
      d.r.setAttribute('width', w.toFixed(1));
      d.r.setAttribute('x', (d.v < 0 ? S.s5zx - w : S.s5zx).toFixed(1));
    });
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 38.5
  });
})();
