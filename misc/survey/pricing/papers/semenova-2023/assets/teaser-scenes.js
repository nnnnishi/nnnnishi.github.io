// =====================================================================
// teaser-scenes.js — Semenova, Goldman, Chernozhukov & Taddy, Inference on
// Heterogeneous Treatment Effects in High-Dimensional Dynamic Panels under
// Weak Dependence (Quantitative Economics 14(2), 2023; arXiv:1712.09988v5).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–4 are schematics (labelled 模式図). Scene 5 uses counts in Sec. 6
// (1,163 products, 8 sites, 2 channels, 208 weeks; 7 of 40 OLS estimates
// positive; Lasso pools 40 groups into 7 values).
// Colours: orange = noisy OLS / held-out block; blue = orthogonal Lasso.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: 'グループを細かく分けて価格弾力性を推定すると、<span class="A">雑音が大きく、経済理論に合わない正の弾力性も出る</span>。', en: '' },
    { ja: '<span class="B">結果と価格から統制変数と個体効果を機械学習で取り除き</span>、残差どうしを回帰する。', en: '' },
    { ja: '時系列の依存があるので、<span class="B">自分と隣のブロックを除いた時点で学習する</span>クロスフィッティングを使う。', en: '' },
    { ja: '<span class="B">Lasso で弾力性の差を疎にし</span>、脱バイアス化した Lasso で多数の係数の同時推論を行う。', en: '' },
    { ja: '欧州の食品卸の週次データで、最小二乗では 40 グループ中 <span class="A">7 グループが正の弾力性</span>だったが、<span class="B">Lasso では正のものは無かった</span>。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 620;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };
    var rng = H.rng(5);

    // ===== Scene 1: noisy OLS estimates per group =====
    var g1 = S.g[0];
    var y0 = 280, sc = 90;
    el('line', { x1: 70, y1: y0, x2: 560, y2: y0, stroke: C.ink, 'stroke-width': 1.2 }, g1);
    T(g1, 62, y0 + 5, '0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g1, 70, 118, 'グループごとの価格弾力性（推定値）', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    S.s1 = [];
    for (var i = 0; i < 40; i++) {
      var tv = -1.6 + 0.25 * Math.sin(i * 0.7);
      var noisy = tv + (rng() - 0.5) * 3.0;
      if (i % 6 === 2) noisy = 0.3 + rng() * 0.6; // a few positive (schematic)
      var c = el('circle', { cx: 85 + i * 12, cy: y0 - noisy * sc * 0.6, r: 5, fill: noisy > 0 ? C.a : C.gray, opacity: 0 }, g1);
      S.s1.push({ c: c, i: i });
    }
    T(g1, 70, 470, '正の弾力性（橙）は需要の法則に反する', { 'font-size': 14, fill: C.a });
    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 150, '柔軟さと精度のトレードオフ', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 192, '・グループを細かくすると柔軟', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 220, '・だが 1 グループの観測が少ない', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 268, '試行錯誤でグループを決めると', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(p1, PX, 294, '推論を誤りやすい', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: orthogonalization =====
    var g2 = S.g[1];
    function box(g, x, y, w, h, t, col, fill) {
      el('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: fill || '#FFFFFF', stroke: col, 'stroke-width': 1.8 }, g);
      T(g, x + w / 2, y + h / 2 + 6, t, { 'font-size': 16, 'font-weight': 700, fill: col, 'text-anchor': 'middle' });
    }
    box(g2, 70, 140, 150, 56, '販売量 ' + m('Y'), C.ink);
    box(g2, 70, 300, 150, 56, '価格 ' + m('P'), C.ink);
    var mid = at(9.4, el('g', {}, g2));
    box(mid, 245, 186, 160, 124, '', C.muted, '#F2F4F7');
    T(mid, 325, 216, '機械学習で', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(mid, 325, 240, 'E[· | ' + m('X') + '] を除く', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(mid, 325, 272, '過去の価格・販売量', { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'middle' });
    T(mid, 325, 292, '固定効果・個体効果', { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'middle' });
    var rr = at(10.6, el('g', {}, g2));
    box(rr, 430, 140, 130, 56, m('Ỹ'), C.b, C.bsoft);
    box(rr, 430, 300, 130, 56, m('P̃'), C.b, C.bsoft);
    el('line', { x1: 220, y1: 168, x2: 430, y2: 168, stroke: C.muted, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, rr);
    el('line', { x1: 220, y1: 328, x2: 430, y2: 328, stroke: C.muted, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, rr);
    var p2 = at(12.0, el('g', {}, g2));
    T(p2, PX, 160, '残差どうしの回帰', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p2, PX, 206, m('Ỹ') + ' = (' + m('K') + '(' + m('X') + ')ᵀβ₀) ' + m('P̃') + ' + ' + m('U'), { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p2, PX, 252, m('K') + '(' + m('X') + ')ᵀβ₀ = 異質な弾力性', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 300, '残差がよく学べれば', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 326, '真の残差と同じ速さ（オラクル性）', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(g2, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: NLO cross-fitting =====
    var g3 = S.g[2];
    T(g3, 70, 130, '時間のブロック（' + m('K') + ' = 10）', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    S.s3 = [];
    for (var b = 0; b < 10; b++) {
      var r = el('rect', { x: 70 + b * 50, y: 160, width: 44, height: 70, rx: 6, fill: '#F2F4F7', stroke: C.hair, 'stroke-width': 1.4 }, g3);
      T(g3, 92 + b * 50, 254, 'M' + (b + 1), { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
      S.s3.push(r);
    }
    S.s3Lab = el('text', { x: 70, y: 300, 'font-size': 16, 'font-weight': 700, fill: C.a }, g3);
    T(g3, 70, 350, '青：学習　橙：残差を作る　灰：使わない隣', { 'font-size': 14, fill: C.muted });
    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX, 150, '隣を除くクロスフィッティング', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    T(p3, PX, 192, '隣り合う時点は依存している', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 220, 'ので、両隣を外して学習', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 268, 'β-混合のもとで Strassen の', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 294, 'カップリングにより', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 320, 'ほぼ独立とみなせる', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(p3, PX, 366, '学習に 7 割以上：' + m('K') + ' ≥ 10', { 'font-size': 14.5, fill: C.muted });
    T(g3, 940, 520, '模式図（Definition 3.1）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Lasso sparsity =====
    var g4 = S.g[3];
    var y4 = 280;
    el('line', { x1: 70, y1: y4, x2: 560, y2: y4, stroke: C.ink, 'stroke-width': 1.2 }, g4);
    T(g4, 62, y4 + 5, '0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g4, 70, 118, '基準の弾力性からの差（係数）', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    S.s4 = [];
    var rng4 = H.rng(9);
    for (var j = 0; j < 40; j++) {
      var raw = (rng4() - 0.5) * 120;
      var keep = (j === 4 || j === 11 || j === 19 || j === 27 || j === 33 || j === 37);
      var fin = keep ? (j % 2 ? -70 : 55) : 0;
      var rr4 = el('rect', { x: 78 + j * 12, y: y4, width: 8, height: 0, fill: C.b }, g4);
      S.s4.push({ r: rr4, raw: raw, fin: fin });
    }
    var p4 = at(25.0, el('g', {}, g4));
    T(p4, PX, 150, 'Orthogonal Lasso', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p4, PX, 190, '少数の例外だけが基準と違う', { 'font-size': 15, fill: C.ink });
    T(p4, PX, 216, '速さ √(' + m('s') + ' log ' + m('d') + ' / ' + m('n') + ')', { 'font-size': 15, fill: C.ink });
    T(p4, PX, 268, '脱バイアス化した Lasso', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    T(p4, PX, 300, '・係数の漸近正規性（Thm 4.2）', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 326, '・ブートストラップで同時信頼帯', { 'font-size': 14.5, fill: C.ink });
    T(g4, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: application =====
    var g5 = S.g[4];
    var facts = [['1,163', '商品'], ['8', '拠点'], ['2', 'チャネル'], ['208', '週']];
    facts.forEach(function (f, k) {
      var x = 70 + k * 122;
      var gg = at(32.4 + k * 0.4, el('g', {}, g5));
      el('rect', { x: x, y: 120, width: 110, height: 84, rx: 10, fill: '#F8FAFC', stroke: C.hair }, gg);
      T(gg, x + 55, 164, f[0], { 'font-size': 24, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
      T(gg, x + 55, 190, f[1], { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    T(g5, 70, 250, '40 グループ（Level 3）のうち正の弾力性', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    S.s5 = [];
    [['最小二乗', 7, C.a], ['Lasso', 0, C.b], ['脱バイアス化 Lasso', 0, C.b]].forEach(function (r, k) {
      var y = 270 + k * 62;
      T(g5, 70, y + 26, r[0], { 'font-size': 15, 'font-weight': 650, fill: r[2] });
      for (var q = 0; q < 40; q++) {
        var cc = el('rect', { x: 230 + (q % 20) * 16, y: y + (q < 20 ? 0 : 18), width: 12, height: 14, rx: 2, fill: '#F2F4F7' }, g5);
        S.s5.push({ c: cc, on: q < r[1], col: r[2], t0: 34.0 + k * 0.8 + q * 0.02 });
      }
      var n = at(34.6 + k * 0.8, el('g', {}, g5));
      T(n, 570, y + 26, r[1] + ' / 40', { 'font-size': 18, 'font-weight': 700, fill: r[2] });
    });
    var p5 = at(36.0, el('g', {}, g5));
    T(p5, PX + 40, 300, 'Lasso では', { 'font-size': 15, fill: C.ink });
    T(p5, PX + 40, 330, '40 から 7 つの値', { 'font-size': 22, 'font-weight': 700, fill: C.b });
    T(p5, PX + 40, 358, 'にまとまる', { 'font-size': 15, fill: C.ink });
    T(p5, PX + 40, 400, '欧州の食品卸の週次データ', { 'font-size': 14, fill: C.muted });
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

    S.s1.forEach(function (d) { d.c.setAttribute('opacity', seg(t, 1.5 + d.i * 0.08, 1.9 + d.i * 0.08).toFixed(3)); });

    // Scene 3: cycle the held-out block
    var k = Math.min(9, Math.max(0, Math.floor((t - 16.6) / 1.4)));
    S.s3.forEach(function (r, b) {
      var held = b === k, nb = Math.abs(b - k) === 1;
      r.setAttribute('fill', held ? C.a : (nb ? '#F2F4F7' : C.bsoft));
      r.setAttribute('stroke', held ? C.a : (nb ? C.hair : C.b));
      r.setAttribute('stroke-dasharray', nb ? '4 3' : '');
    });
    S.s3Lab.textContent = 'ブロック ' + (k + 1) + ' の残差を作る';

    // Scene 4: raw noisy coefficients shrink to sparse
    var s = seg(t, 26.0, 29.0);
    S.s4.forEach(function (c) {
      var v = c.raw * (1 - s) + c.fin * s;
      var h = Math.abs(v) * seg(t, 24.4, 25.4);
      c.r.setAttribute('y', (v >= 0 ? 280 - h : 280).toFixed(1));
      c.r.setAttribute('height', h.toFixed(1));
      c.r.setAttribute('fill', s > 0.5 ? C.b : C.gray);
    });

    S.s5.forEach(function (c) { c.c.setAttribute('fill', c.on && t >= c.t0 ? c.col : '#F2F4F7'); });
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
