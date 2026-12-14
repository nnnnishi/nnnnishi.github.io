// =====================================================================
// teaser-scenes.js — Ferreira, Simchi-Levi & Wang, Online Network Revenue
// Management Using Thompson Sampling (Operations Research 66(6), 2018).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 shows the ranges
// reported in Sec. 3.2.2 (T = 10,000). Scene 5 is the summary card.
// Colours: orange = inventory-blind Thompson sampling and the BZ baseline,
//          blue   = TS-fixed / TS-update (sample, then solve the LP).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '在庫を共有する複数の商品の価格を、<span class="B">販売期間中に需要を学びながら</span>決める。需要の分布は分からず、在庫は補充できない。', en: '' },
    { ja: '<span class="A">在庫を見ないトンプソンサンプリングは 1 期の収益が最大の安い価格を選び続け</span>、在庫を早く売り切る。', en: '' },
    { ja: '<span class="B">事後分布から需要を 1 回抽出し、在庫の制約つきの線形計画を解いて</span>、その解の確率で価格を選ぶ。', en: '' },
    { ja: '2 商品・3 資源の例で、提案の方策は<span class="B">最適な収益の 99〜100%</span>、<span class="A">Besbes &amp; Zeevi の方法は 92〜98%</span>だった。', en: '' },
    { ja: 'ベイズ regret は O(√(TK log K))。連続価格、顧客の文脈、bandits with knapsacks にも広げた。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 610;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sub(b, s) { return m(b) + '<tspan baseline-shift="sub" font-size="11">' + s + '</tspan>'; }

  var PRICES = ['$29.90', '$34.90', '$39.90', '$44.90'];

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: network of resources and products =====
    var g1 = S.g[0];
    var res = [['資源 1', 140], ['資源 2', 260], ['資源 3', 380]];
    var prod = [['商品 1', 180], ['商品 2', 340]];
    var r1 = at(0.6, el('g', {}, g1));
    res.forEach(function (r) {
      el('rect', { x: 70, y: r[1] - 30, width: 150, height: 60, rx: 10, fill: '#fff', stroke: C.ink, 'stroke-width': 1.8 }, r1);
      T(r1, 145, r[1] + 6, r[0], { 'font-size': 15, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    });
    S.inv = res.map(function (r) { return el('rect', { x: 80, y: r[1] + 18, width: 130, height: 6, fill: C.b }, r1); });
    var r2 = at(1.6, el('g', {}, g1));
    [[0, 0], [1, 0], [1, 1], [2, 1], [0, 1]].forEach(function (e) {
      el('line', { x1: 220, y1: res[e[0]][1], x2: 380, y2: prod[e[1]][1], stroke: C.gray, 'stroke-width': 2 }, r2);
    });
    prod.forEach(function (p) {
      el('rect', { x: 380, y: p[1] - 30, width: 150, height: 60, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, r2);
      T(r2, 455, p[1] + 6, p[0], { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    });
    T(g1, 145, 100, '在庫（補充なし）', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });
    T(g1, 455, 130, '価格をつけて販売', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });
    var p1 = at(2.6, el('g', {}, g1));
    T(p1, PX, 160, 'ネットワーク収益管理', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 204, '・' + m('N') + ' 商品、' + m('M') + ' 資源、' + m('T') + ' 期', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 234, '・' + m('K') + ' 個の価格ベクトルから選ぶ', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 264, '・需要の分布は未知（' + m('θ') + '）', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 312, '学びながら期間全体の収益を', { 'font-size': 15, fill: C.b, 'font-weight': 650 });
    T(p1, PX, 336, '最大にしたい', { 'font-size': 15, fill: C.b, 'font-weight': 650 });
    T(g1, 940, 520, '模式図（資源と商品の結び付きは説明用）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: inventory-blind TS sells out early =====
    var g2 = S.g[1];
    var ox = 90, oy = 410, W = 450, Hh = 250;
    el('line', { x1: ox, y1: oy, x2: ox + W, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: ox, y1: oy, x2: ox, y2: oy - Hh, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, ox + W, oy + 28, '期 ' + m('t') + '（販売期間）', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'end' });
    T(g2, ox - 4, oy - Hh - 12, '残りの在庫', { 'font-size': 13.5, fill: C.muted });
    S.blind = el('path', { d: 'M' + ox + ',' + (oy - Hh) + ' L' + (ox + W * 0.36) + ',' + oy + ' L' + (ox + W) + ',' + oy, fill: 'none', stroke: C.a, 'stroke-width': 3 }, g2);
    S.blindLen = W * 0.36 * 1.6 + W;
    S.aware = el('path', { d: 'M' + ox + ',' + (oy - Hh) + ' L' + (ox + W) + ',' + (oy - 6), fill: 'none', stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': '8 5' }, g2);
    S.bl = T(g2, ox + W * 0.36 + 10, oy - 16, '早く売り切る', { 'font-size': 14, 'font-weight': 700, fill: C.a });
    S.al = T(g2, ox + W * 0.55, oy - Hh * 0.38, '期間に合わせて売る', { 'font-size': 14, 'font-weight': 700, fill: C.b });
    var p2 = at(8.8, el('g', {}, g2));
    T(p2, PX, 140, '1 商品の例（3.2.1 節）', { 'font-size': 16.5, 'font-weight': 700, fill: C.ink });
    T(p2, PX, 166, '平均需要（価格の安い順）0.8, 0.6, 0.3, 0.1', { 'font-size': 13.5, fill: C.muted });
    PRICES.forEach(function (p, k) {
      var y = 196 + k * 34;
      var hl = k === 0;
      el('rect', { x: PX, y: y, width: 110, height: 26, rx: 6, fill: hl ? '#FCEBDF' : '#fff', stroke: hl ? C.a : C.hair, 'stroke-width': 1.6 }, p2);
      T(p2, PX + 55, y + 18, p, { 'font-size': 14, 'font-weight': 700, fill: hl ? C.a : C.ink, 'text-anchor': 'middle' });
    });
    T(p2, PX + 124, 214, '← 在庫を見ない TS が', { 'font-size': 14, fill: C.a, 'font-weight': 650 });
    T(p2, PX + 124, 236, '　収束する価格', { 'font-size': 14, fill: C.a, 'font-weight': 650 });
    T(p2, PX, 368, '在庫 ' + m('I') + ' = ' + m('α') + m('T') + '（' + m('α') + ' = 0.25, 0.5）', { 'font-size': 14, fill: C.muted });
    T(g2, 940, 520, '模式図（在庫の減り方は説明用）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: sample then LP =====
    var g3 = S.g[2];
    function box(g, x, y, w, h, t1, t2s, col, bg) {
      el('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: bg, stroke: col, 'stroke-width': 1.8 }, g);
      T(g, x + w / 2, y + 30, t1, { 'font-size': 15, 'font-weight': 700, fill: col, 'text-anchor': 'middle' });
      if (t2s) T(g, x + w / 2, y + 53, t2s, { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'middle' });
    }
    var s1 = at(16.6, el('g', {}, g3)); box(s1, 70, 110, 220, 70, '1. 事後分布から抽出', m('θ') + '(' + m('t') + ') から平均需要 ' + sub('d', 'ik'), C.ink, '#fff');
    var s2 = at(17.6, el('g', {}, g3)); box(s2, 70, 210, 220, 70, '2. 線形計画', '在庫の消費の速さ ≤ ' + sub('c', 'j'), C.b, C.bsoft);
    var s3 = at(18.6, el('g', {}, g3)); box(s3, 70, 310, 220, 70, '3. 確率 ' + sub('x', 'k') + ' で ' + sub('p', 'k'), '残りは販売停止の価格', C.b, C.bsoft);
    var s4 = at(19.6, el('g', {}, g3)); box(s4, 70, 410, 220, 70, '4. 観測して更新', '事後分布が狭まる', C.ink, '#fff');
    // mixture bars
    S.mix = [];
    var mixv = [0, 0.15, 0.6, 0.25];
    PRICES.forEach(function (p, k) {
      var x = 360 + k * 50;
      var r = el('rect', { x: x, y: 360, width: 34, height: 0, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, g3);
      T(g3, x + 17, 382, p, { 'font-size': 11.5, fill: C.muted, 'text-anchor': 'middle' });
      S.mix.push({ r: r, v: mixv[k], k: k });
    });
    T(g3, 360, 170, '線形計画の解 ' + sub('x', 'k') + '（価格の混合）', { 'font-size': 13.5, fill: C.b, 'font-weight': 650 });
    el('line', { x1: 352, y1: 360, x2: 560, y2: 360, stroke: C.ink, 'stroke-width': 1.4 }, g3);
    var p3 = at(18.0, el('g', {}, g3));
    T(p3, PX, 150, 'TS-fixed', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p3, PX, 178, '右辺 ' + sub('c', 'j') + ' = 初期在庫 / ' + m('T'), { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 230, 'TS-update', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p3, PX, 258, '右辺 = 残りの在庫 / 残りの期間', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 314, '探索は抽出のばらつきに任せ、', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 338, '在庫は制約として守る', { 'font-size': 14.5, fill: C.ink });
    T(g3, 940, 520, '模式図（混合の割合は説明用）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: ranges at T = 10,000 =====
    var g4 = S.g[3];
    var lx = 120, ly = 420, lt = 185, lo = 0.88, hi = 1.0;
    function Y(v) { return ly - (v - lo) / (hi - lo) * (ly - lt); }
    el('line', { x1: lx, y1: ly, x2: 560, y2: ly, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    [0.90, 0.92, 0.94, 0.96, 0.98, 1.0].forEach(function (v) {
      el('line', { x1: lx, y1: Y(v), x2: 560, y2: Y(v), stroke: C.hair, 'stroke-width': 1 }, g4);
      T(g4, lx - 8, Y(v) + 5, Math.round(v * 100) + '%', { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'end' });
    });
    T(g4, lx - 8, 128, '最適な収益に対する割合（範囲）', { 'font-size': 14, fill: C.muted });
    var R = [['TS-update', 0.99, 1.0, C.b, C.bsoft], ['TS-fixed', 0.99, 1.0, C.b, C.bsoft], ['BZ', 0.92, 0.98, C.a, '#FCEBDF']];
    S.s4 = [];
    R.forEach(function (r, k) {
      var x0 = lx + 50 + k * 130;
      var rect = el('rect', { x: x0, y: Y(r[2]), width: 70, height: 0, fill: r[4], stroke: r[3], 'stroke-width': 1.8 }, g4);
      var lab = T(g4, x0 + 35, Y(r[2]) - 10, Math.round(r[1] * 100) + '〜' + Math.round(r[2] * 100) + '%', { 'font-size': 14, 'font-weight': 700, fill: r[3], 'text-anchor': 'middle' });
      T(g4, x0 + 35, ly + 26, r[0], { 'font-size': 13.5, fill: r[3], 'text-anchor': 'middle', 'font-weight': 650 });
      S.s4.push({ rect: rect, lab: lab, a: r[1], b: r[2], k: k });
    });
    var p4 = at(25.0, el('g', {}, g4));
    T(p4, PX, 150, '2 商品・3 資源の例', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    T(p4, PX, 176, 'Besbes &amp; Zeevi（2012）の設定', { 'font-size': 14, fill: C.muted });
    T(p4, PX, 238, '99〜100%', { 'font-size': 44, 'font-weight': 700, fill: C.b });
    T(p4, PX, 272, '提案の 2 つの方策', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(p4, PX, 322, '線形・指数・ロジットの需要、', { 'font-size': 14, fill: C.ink });
    T(p4, PX, 346, '2 通りの在庫、' + m('T') + ' = 10,000', { 'font-size': 14, fill: C.ink });
    T(g4, 940, 520, '出典：論文 3.2.2 節の本文の値（棒は範囲）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: title card =====
    var g5 = S.g[4];
    var card = at(32.4, el('g', {}, g5));
    var boxes = [
      { x: 76, t: '方策', v: '抽出 + 線形計画', s: 'TS-fixed / TS-update', col: C.b, bg: C.bsoft },
      { x: 356, t: 'ベイズ regret', v: 'O(√(TK log K))', s: 'Theorem 1・2', col: C.b, bg: C.bsoft },
      { x: 636, t: '数値例', v: '99〜100%', s: '最適な収益に対する割合', col: C.b, bg: C.bsoft }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card);
      T(card, b.x + 126, 144, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 182, b.v, { 'font-size': 22, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 212, b.s, { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card);
    T(card, 76, 304, 'Operations Research 66(6) · 2018', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card, 76, 352, 'Online Network Revenue Management Using Thompson Sampling', { 'font-size': 25, 'font-weight': 700, fill: C.ink });
    T(card, 76, 400, 'Kris Johnson Ferreira (HBS) · David Simchi-Levi (MIT) · He Wang (Georgia Tech)', { 'font-size': 14.5, fill: C.muted });
    T(card, 76, 436, 'https://doi.org/10.1287/opre.2018.1755', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

    S.Y = Y;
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

    // Scene 1: inventory bars shrink slowly
    var ik = seg(t, 3.5, 7.5);
    S.inv.forEach(function (r, k) { r.setAttribute('width', (130 * (1 - ik * (0.3 + 0.15 * k))).toFixed(1)); });

    // Scene 2: draw inventory paths
    var bk = seg(t, 9.0, 12.0), ak = seg(t, 11.0, 14.0);
    S.blind.setAttribute('stroke-dasharray', S.blindLen + ' ' + S.blindLen);
    S.blind.setAttribute('stroke-dashoffset', (S.blindLen * (1 - bk)).toFixed(1));
    S.bl.setAttribute('opacity', seg(t, 11.0, 11.5).toFixed(3));
    S.aware.setAttribute('opacity', ak.toFixed(3));
    S.al.setAttribute('opacity', seg(t, 13.0, 13.5).toFixed(3));

    // Scene 3: mixture bars
    S.mix.forEach(function (b) {
      var k = seg(t, 18.4 + b.k * 0.3, 19.4 + b.k * 0.3);
      var h = 160 * b.v * k;
      b.r.setAttribute('y', (360 - h).toFixed(1));
      b.r.setAttribute('height', h.toFixed(1));
    });

    // Scene 4: range bars
    S.s4.forEach(function (r) {
      var k = seg(t, 24.4 + r.k * 0.6, 25.4 + r.k * 0.6);
      var y0 = S.Y(r.b), y1 = S.Y(r.a);
      r.rect.setAttribute('y', y0.toFixed(1));
      r.rect.setAttribute('height', Math.max(3, (y1 - y0) * k).toFixed(1));
      r.rect.setAttribute('opacity', seg(t, 24.4 + r.k * 0.6, 24.8 + r.k * 0.6).toFixed(3));
      r.lab.setAttribute('opacity', seg(t, 25.2 + r.k * 0.6, 25.6 + r.k * 0.6).toFixed(3));
    });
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
