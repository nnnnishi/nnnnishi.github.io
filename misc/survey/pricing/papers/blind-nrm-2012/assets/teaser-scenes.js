// =====================================================================
// teaser-scenes.js — Besbes & Zeevi, Blind Network Revenue Management
// (Operations Research 60(6), 2012). Player: ../../../assets/teaser-engine.js.
// Scenes 1-2 are schematics (labelled 模式図). Scene 3 restates the rates of
// Theorems 1-5; scene 4 restates percentages stated in the paper's text.
// Colours: orange = what the blind seller lacks / lower bounds / curse of
//          dimensionality, blue = the proposed blind policies.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '複数の商品が限られた資源（座席・部屋など）を共有する。需要の強度 λ(p) は価格のベクトルで決まるが、売り手は<span class="A">その関数を知らない</span>。', en: '' },
    { ja: '<span class="B">ブラインドな方策</span>：最初の短い期間でいくつかの価格を試して需要を推定し、残りの期間は推定にもとづく最適化の結果に従う。', en: '' },
    { ja: '有限個の価格なら損失の割合は <span class="B">n<sup>−1/3</sup></span> で商品数に依らない。連続な価格では <span class="A">n<sup>−1/(d+3)</sup></span> となり、商品数 d とともに遅くなる。', en: '' },
    { ja: '数値例（2 商品・3 資源）では、市場の大きさ n = 10³ で需要を知る場合の収益の <span class="B">83% 以上</span>を得た（有限個の価格の場合）。', en: '' },
    { ja: '推定と制御を分けた単純な方策で、需要を知らなくても市場が大きくなれば最適に近づく。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 620;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sup(s) { return '<tspan baseline-shift="super" font-size="18">' + s + '</tspan>'; }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: products and resources =====
    var g1 = S.g[0];
    var prods = [{ y: 170, n: '商品 1' }, { y: 260, n: '商品 2' }, { y: 350, n: '商品 3' }];
    var ress = [{ y: 190, n: '資源 A' }, { y: 330, n: '資源 B' }];
    var links = [[0, 0], [1, 0], [1, 1], [2, 1]];
    S.links = links.map(function (l, k) {
      return el('line', { x1: 230, y1: prods[l[0]].y, x2: 420, y2: ress[l[1]].y, stroke: C.gray, 'stroke-width': 3, opacity: 0 }, g1);
    });
    prods.forEach(function (p) {
      el('rect', { x: 110, y: p.y - 24, width: 120, height: 48, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, g1);
      T(g1, 170, p.y + 6, p.n, { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    ress.forEach(function (r) {
      el('rect', { x: 420, y: r.y - 30, width: 120, height: 60, rx: 10, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g1);
      T(g1, 480, r.y - 4, r.n, { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
      T(g1, 480, r.y + 18, '容量 ' + m('x'), { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    });
    T(g1, 110, 120, '価格 ' + m('p') + ' → 需要の強度 λ(' + m('p') + ')', { 'font-size': 15, fill: C.ink });
    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 160, 'ネットワーク型の収益管理', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 204, '・' + m('d') + ' 商品、ℓ 資源、行列 ' + m('A'), { 'font-size': 15, fill: C.ink });
    T(p1, PX, 234, '・需要はポアソン過程', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 264, '・期間 [0, ' + m('T') + '] で売り切る', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 310, 'λ(·) は未知（ブラインド）', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    T(p1, PX, 352, '容量と需要を ' + m('n') + ' 倍した極限を見る', { 'font-size': 14.5, fill: C.muted });
    T(g1, 940, 520, '模式図（商品と資源の数は説明用）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: explore then exploit timeline =====
    var g2 = S.g[1];
    var tx = 90, tw = 780, ty = 250;
    T(g2, tx, ty - 30, '販売期間', { 'font-size': 15, fill: C.muted });
    el('rect', { x: tx, y: ty, width: tw, height: 56, rx: 8, fill: '#fff', stroke: C.hair, 'stroke-width': 1.5 }, g2);
    S.learn = [];
    var nTest = 6, lw = 150;
    for (var i = 0; i < nTest; i++) {
      S.learn.push(el('rect', { x: tx + i * lw / nTest, y: ty, width: lw / nTest - 2, height: 56, fill: i % 2 ? '#F6C9AE' : '#FCEBDF', opacity: 0 }, g2));
    }
    S.exploit = el('rect', { x: tx + lw, y: ty, width: 0, height: 56, rx: 0, fill: C.bsoft }, g2);
    var l2a = at(9.2, el('g', {}, g2));
    T(l2a, tx, ty + 86, '学習：' + m('κ') + ' 個の価格を', { 'font-size': 15, fill: C.a, 'font-weight': 650 });
    T(l2a, tx, ty + 110, '長さ ' + m('τ') + '/' + m('κ') + ' ずつ試す', { 'font-size': 15, fill: C.a, 'font-weight': 650 });
    var l2b = at(11.5, el('g', {}, g2));
    T(l2b, tx + lw + 30, ty + 86, '活用：推定した需要で最適化した価格（有限個の価格では', { 'font-size': 15, fill: C.b, 'font-weight': 650 });
    T(l2b, tx + lw + 30, ty + 110, '線形計画で各価格の時間配分を決め、連続な価格では試した中の最良の価格）', { 'font-size': 15, fill: C.b, 'font-weight': 650 });
    var l2c = at(13.0, el('g', {}, g2));
    T(l2c, tx, 150, '学習を長くすると推定は正確になるが、売る時間が減る。', { 'font-size': 16, fill: C.ink });
    T(l2c, tx, 178, '試す価格を増やすと格子は細かくなるが、1 つあたりの推定は粗くなる。', { 'font-size': 16, fill: C.ink });
    T(g2, 940, 520, '模式図（区間の長さは説明用）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: rates =====
    var g3 = S.g[2];
    var rows = [
      { y: 92, t: '有限個の価格（Theorem 1）', v: 'n' + sup('−1/3'), c: C.b, bg: C.bsoft, s: '商品数 d に依らない（対数因子を除く）' },
      { y: 186, t: '連続な価格（Theorem 4）', v: 'n' + sup('−1/(d+3)'), c: C.a, bg: '#FCEBDF', s: '商品数 d が増えると遅くなる' },
      { y: 280, t: '需要が s 回微分可能（Theorem 5）', v: 'n' + sup('−1/(3+d/s)'), c: C.b, bg: C.bsoft, s: '滑らかなほど次元の影響が弱まる' },
      { y: 374, t: '下界（Theorem 2、1 商品・2 価格）', v: 'n' + sup('−1/2'), c: C.a, bg: '#FCEBDF', s: 'どんな方策もこれより速くならない' }
    ];
    rows.forEach(function (r, k) {
      var g = at(16.6 + k * 1.4, el('g', {}, g3));
      el('rect', { x: 90, y: r.y, width: 780, height: 80, rx: 12, fill: r.bg, stroke: r.c, 'stroke-width': 1.8 }, g);
      T(g, 116, r.y + 34, r.t, { 'font-size': 16, 'font-weight': 650, fill: r.c });
      T(g, 116, r.y + 62, r.s, { 'font-size': 13, fill: C.muted });
      T(g, 846, r.y + 52, r.v, { 'font-size': 28, 'font-weight': 700, fill: r.c, 'text-anchor': 'end' });
    });
    T(g3, 90, 74, '需要を知る場合の収益に対する損失の割合（最悪の場合）', { 'font-size': 15, fill: C.ink });
    T(g3, 940, 520, '出典：論文の Theorem 1・2・4・5', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: numbers =====
    var g4 = S.g[3];
    var by = 430, full = 300;
    el('line', { x1: 110, y1: by, x2: 560, y2: by, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: 110, y1: by - full, x2: 560, y2: by - full, stroke: C.muted, 'stroke-width': 1.4, 'stroke-dasharray': '6 5' }, g4);
    T(g4, 556, by - full - 10, '需要を知る場合の上界 = 100%', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    S.b1 = el('rect', { x: 170, y: by, width: 130, height: 0, rx: 6, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, g4);
    S.b2 = el('rect', { x: 370, y: by, width: 130, height: 0, rx: 6, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, g4);
    T(g4, 235, by + 26, '有限個の価格', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle', 'font-weight': 650 });
    T(g4, 435, by + 26, '連続な価格・局所多項式', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle', 'font-weight': 650 });
    var l4 = at(27.0, el('g', {}, g4));
    T(l4, 235, by - 0.83 * full - 12, '83% 以上', { 'font-size': 17, fill: C.b, 'text-anchor': 'middle', 'font-weight': 700 });
    T(l4, 435, by - 0.76 * full - 12, '76% 超', { 'font-size': 17, fill: C.b, 'text-anchor': 'middle', 'font-weight': 700 });
    var p4 = at(25.0, el('g', {}, g4));
    T(p4, PX, 160, '数値例（3.4 節・4.4 節）', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p4, PX, 204, '・2 商品、3 資源', { 'font-size': 15, fill: C.ink });
    T(p4, PX, 234, '・線形・指数・ロジットの需要', { 'font-size': 15, fill: C.ink });
    T(p4, PX, 264, '・市場の大きさ ' + m('n') + ' = 10³', { 'font-size': 15, fill: C.ink });
    T(p4, PX, 310, '有限個の価格では学習に', { 'font-size': 15, fill: C.ink });
    T(p4, PX, 336, '期間の約 10% を使う', { 'font-size': 15, fill: C.ink });
    T(g4, 940, 520, '棒の高さは本文が述べる下限を示す模式的なもの', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: title card =====
    var g5 = S.g[4];
    var card = at(32.4, el('g', {}, g5));
    var boxes = [
      { x: 76, t: '有限個の価格', v: 'n' + sup('−1/3'), col: C.b, bg: C.bsoft },
      { x: 356, t: '連続な価格', v: 'n' + sup('−1/(d+3)'), col: C.a, bg: '#FCEBDF' },
      { x: 636, t: '下界', v: 'n' + sup('−1/2'), col: C.a, bg: '#FCEBDF' }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card);
      T(card, b.x + 126, 148, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 198, b.v, { 'font-size': 26, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card);
    T(card, 76, 304, 'Operations Research 60(6) · 2012', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card, 76, 352, 'Blind Network Revenue Management', { 'font-size': 30, 'font-weight': 700, fill: C.ink });
    T(card, 76, 404, 'Omar Besbes · Assaf Zeevi', { 'font-size': 14.5, fill: C.muted });
    T(card, 76, 440, 'https://doi.org/10.1287/opre.1120.1103', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

    S.by = by; S.full = full; S.tx = tx; S.tw = tw; S.lw = lw;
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

    S.links.forEach(function (l, k) { l.setAttribute('opacity', seg(t, 2.0 + 0.6 * k, 2.5 + 0.6 * k).toFixed(3)); });

    S.learn.forEach(function (r, k) { r.setAttribute('opacity', seg(t, 8.6 + 0.3 * k, 8.9 + 0.3 * k).toFixed(3)); });
    S.exploit.setAttribute('width', ((S.tw - S.lw) * seg(t, 10.8, 12.6)).toFixed(1));

    var h1 = 0.83 * S.full * seg(t, 25.0, 26.2), h2 = 0.76 * S.full * seg(t, 25.4, 26.6);
    S.b1.setAttribute('y', (S.by - h1).toFixed(1)); S.b1.setAttribute('height', h1.toFixed(1));
    S.b2.setAttribute('y', (S.by - h2).toFixed(1)); S.b2.setAttribute('height', h2.toFixed(1));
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
