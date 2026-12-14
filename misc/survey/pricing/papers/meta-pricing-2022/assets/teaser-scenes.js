// =====================================================================
// teaser-scenes.js — Bastani, Simchi-Levi & Zhu, Meta Dynamic Pricing: Transfer Learning Across
// Experiments (arXiv 1902.10918 v4; Management Science 2022), unofficial explainer. Player: teaser-engine.js.
// Scenes 1–4 are schematics (labelled 模式図). Scene 5 draws the qualitative shape described in Sec. 5.1
// (curves are illustrative) and quotes the 39% / 48% stated in the text.
// Colours: orange = prior-independent Thompson sampling / greedy prior; blue = Meta-DP, Meta-DP++, meta oracle.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '似た商品について、T 期ずつの価格の実験を N 回続けて行う。', en: '' },
    { ja: '商品ごとの需要パラメータは違うが、<span class="B">未知の共通の事前分布</span>から出ると考える。', en: '' },
    { ja: '<span class="B">Meta-DP</span>：過去の実験から事前分布の平均を推定し、トンプソンサンプリングに使う。', en: '' },
    { ja: '共分散も未知なら、推定誤差の分だけ事前分布を<span class="B">広げて</span>使う（Meta-DP++）。', en: '' },
    { ja: '<span class="A">事前分布を使わない方法</span>は実験の数に比例して損を重ね、Meta-DP は探索の後ほとんど増えない。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 640;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  var rnd = H.rng(7);
  function gauss() { var u = rnd() || 1e-9, v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== scene 1: sequence of epochs =====
    var g1 = S.g[0];
    S.ep = [];
    ['商品 1', '商品 2', '商品 3', '…', '商品 N'].forEach(function (n, i) {
      var x = 70 + i * 170;
      var r = el('rect', { x: x, y: 200, width: 150, height: 90, rx: 12, fill: C.panel, stroke: C.hair, 'stroke-width': 1.5 }, g1);
      T(g1, x + 75, 238, n, { 'font-size': 18, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
      if (n !== '…') T(g1, x + 75, 268, m('T') + ' 期の価格の実験', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      S.ep.push({ r: r, t0: 0.8 + i * 0.6 });
    });
    var p1 = at(4.2, el('g', {}, g1));
    T(p1, 480, 360, '需要 ＝ 〈α, ' + m('x') + '〉 ＋ 価格 × 〈β, ' + m('x') + '〉 ＋ 雑音', { 'font-size': 18, fill: C.ink, 'text-anchor': 'middle' });
    T(p1, 480, 400, '例：数日間のセールで新商品を次々に売る', { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' });
    T(p1, 480, 436, 'ふつうは商品ごとに一から学習する', { 'font-size': 16, fill: C.a, 'text-anchor': 'middle' });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 2: shared prior =====
    var g2 = S.g[1];
    var cx = 300, cy = 290;
    el('line', { x1: 90, y1: 460, x2: 520, y2: 460, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: 90, y1: 460, x2: 90, y2: 120, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, 520, 486, '基準の需要 α', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g2, 100, 118, '価格への感応度 β', { 'font-size': 14, fill: C.muted });
    S.prior = el('ellipse', { cx: cx, cy: cy, rx: 130, ry: 80, fill: C.bsoft, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '6 4', opacity: 0 }, g2);
    S.dots = [];
    for (var k = 0; k < 26; k++) {
      var dx = gauss() * 60, dy = gauss() * 36;
      S.dots.push({ c: el('circle', { cx: cx + dx, cy: cy + dy, r: 6, fill: C.ink, opacity: 0 }, g2), t0: 9.0 + k * 0.08 });
    }
    el('circle', { cx: cx, cy: cy, r: 7, fill: C.b }, g2);
    var p2 = at(11.6, el('g', {}, g2));
    T(p2, PX, 170, '点：商品ごとの需要パラメータ ' + m('θ') + '<tspan font-size="12" dy="4">' + m('i') + '</tspan>', { 'font-size': 16, fill: C.ink });
    T(p2, PX, 220, m('θ') + '<tspan font-size="13" dy="5">' + m('i') + '</tspan><tspan dy="-5"> ～ N(' + m('θ') + '*, Σ*)</tspan>', { 'font-size': 22, fill: C.b });
    T(p2, PX, 270, '真の事前分布を知っていれば', { 'font-size': 16, fill: C.ink });
    T(p2, PX, 296, 'トンプソンサンプリングが強い', { 'font-size': 16, fill: C.ink });
    T(p2, PX, 340, '（メタオラクル）', { 'font-size': 15, fill: C.muted });
    T(g2, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 3: Meta-DP =====
    var g3 = S.g[2];
    S.blocks = [];
    for (var b = 0; b < 12; b++) {
      var x = 70 + b * 44, expl = b < 3;
      var r = el('rect', { x: x, y: 330, width: 38, height: 60, rx: 6, fill: C.panel }, g3);
      S.blocks.push({ r: r, col: expl ? C.gray : C.b, t0: 16.6 + b * 0.25 });
    }
    T(g3, 70 + 1.5 * 44 + 19, 420, '探索 ' + m('N') + '<tspan font-size="12" dy="4">0</tspan><tspan dy="-4"> ＝ Õ(' + m('d') + ') 個</tspan>', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, 70 + 7.5 * 44 + 19, 420, '推定した事前分布で TS', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    // estimated mean converging to true mean
    el('circle', { cx: 300, cy: 200, r: 8, fill: 'none', stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '3 3' }, g3);
    T(g3, 316, 186, m('θ') + '*', { 'font-size': 16, fill: C.ink });
    S.est = el('circle', { cx: 200, cy: 250, r: 7, fill: C.b }, g3);
    S.estLab = T(g3, 0, 0, '推定値', { 'font-size': 14, fill: C.b });
    var p3 = at(18.6, el('g', {}, g3));
    T(p3, PX, 150, '事前分布の平均の推定値 ＝', { 'font-size': 16, fill: C.ink });
    T(p3, PX, 174, '過去の商品の最小二乗推定の平均', { 'font-size': 16, fill: C.ink });
    T(p3, PX, 214, 'メタ regret', { 'font-size': 16, fill: C.ink });
    T(p3, PX, 252, 'Õ(' + m('d') + '² √(' + m('NT') + ') ＋ ' + m('d') + '³ √' + m('T') + ')', { 'font-size': 22, 'font-weight': 700, fill: C.b });
    T(p3, PX, 300, '事前分布なしの TS は', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 324, 'Õ(' + m('d') + '² ' + m('N') + ' √' + m('T') + ')', { 'font-size': 18, fill: C.a });
    T(p3, PX, 374, '証明の鍵：事前分布の位置合わせ', { 'font-size': 15, fill: C.muted });
    T(g3, 940, 520, '模式図（上界は Theorem 2）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 4: Meta-DP++ widening =====
    var g4 = S.g[3];
    el('ellipse', { cx: 300, cy: 260, rx: 90, ry: 55, fill: 'none', stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, g4);
    T(g4, 300, 340, '破線：真の事前分布', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.greedy = el('ellipse', { cx: 330, cy: 250, rx: 40, ry: 20, fill: 'none', stroke: C.a, 'stroke-width': 2.5 }, g4);
    S.wide = el('ellipse', { cx: 330, cy: 250, rx: 40, ry: 20, fill: C.bsoft, 'fill-opacity': 0.5, stroke: C.b, 'stroke-width': 3 }, g4);
    var l4 = at(25.0, el('g', {}, g4));
    T(l4, 100, 420, '細い楕円（オレンジ）：推定した共分散をそのまま使う', { 'font-size': 14, fill: C.a });
    T(l4, 100, 446, '太い楕円（青）：推定誤差の分だけ広げる', { 'font-size': 14, fill: C.b });
    var p4 = at(26.0, el('g', {}, g4));
    T(p4, PX, 140, '推定した共分散に足す項', { 'font-size': 15, fill: C.ink });
    T(p4, PX, 170, m('c') + '·√(5' + m('d') + ' log(2' + m('N') + '²' + m('T') + ') / ' + m('i') + ')·' + m('I'), { 'font-size': 18, fill: C.b });
    T(p4, PX, 210, '初めは慎重に、', { 'font-size': 16, fill: C.ink });
    T(p4, PX, 236, '実験が増えるほど情報の多い事前分布へ', { 'font-size': 16, fill: C.ink });
    T(p4, PX, 290, 'メタ regret', { 'font-size': 16, fill: C.ink });
    T(p4, PX, 326, 'Õ(' + m('d') + '³ (' + m('NT') + ')<tspan dy="-9" font-size="13">5/6</tspan><tspan dy="9">)</tspan>', { 'font-size': 22, 'font-weight': 700, fill: C.b });
    T(p4, PX, 370, '短い実験が多い（N ≫ T）ほど有利', { 'font-size': 15, fill: C.muted });
    T(g4, 940, 520, '模式図（上界は Theorem 3）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 5: regret curves (schematic) =====
    var g5 = S.g[4];
    var A0 = 100, A1 = 520, B0 = 430, B1 = 140;
    el('line', { x1: A0, y1: B0, x2: A1, y2: B0, stroke: C.ink, 'stroke-width': 1.5 }, g5);
    el('line', { x1: A0, y1: B0, x2: A0, y2: B1, stroke: C.ink, 'stroke-width': 1.5 }, g5);
    T(g5, A1, B0 + 30, '商品の数（エポック）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g5, A0 + 6, B1 - 8, '累積のメタ regret', { 'font-size': 14, fill: C.muted });
    var xe = A0 + 70;
    el('rect', { x: A0, y: B1, width: xe - A0, height: B0 - B1, fill: C.panel, opacity: 0.7 }, g5);
    T(g5, (A0 + xe) / 2, B1 + 20, '探索', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    S.c5a = el('path', { d: 'M' + A0 + ',' + B0 + ' L' + A1 + ',' + (B1 + 20), stroke: C.a, 'stroke-width': 3.2, fill: 'none', 'stroke-dasharray': '700', 'stroke-dashoffset': '700' }, g5);
    S.c5b = el('path', { d: 'M' + A0 + ',' + B0 + ' L' + xe + ',' + (B0 - 41) + ' C' + (xe + 60) + ',' + (B0 - 60) + ' ' + (xe + 120) + ',' + (B0 - 64) + ' ' + A1 + ',' + (B0 - 66), stroke: C.b, 'stroke-width': 3.2, fill: 'none', 'stroke-dasharray': '700', 'stroke-dashoffset': '700' }, g5);
    var lg = at(34.2, el('g', {}, g5));
    T(lg, A1 - 4, B1 + 10, '事前分布なしの TS', { 'font-size': 14, fill: C.a, 'text-anchor': 'end' });
    T(lg, A1 - 4, B0 - 76, 'Meta-DP', { 'font-size': 14, fill: C.b, 'text-anchor': 'end' });
    var p5 = at(35.0, el('g', {}, g5));
    T(p5, PX, 160, '人工データ（' + m('N') + ' = 700, ' + m('T') + ' = 300, ' + m('d') + ' = 5）', { 'font-size': 16, fill: C.ink });
    T(p5, PX, 210, '事前分布なしの TS のベイズ regret は', { 'font-size': 15, fill: C.ink });
    T(p5, PX, 254, 'Meta-DP より 39% 大きい', { 'font-size': 21, 'font-weight': 700, fill: C.b });
    T(p5, PX, 290, 'メタオラクルより 48% 大きい', { 'font-size': 17, fill: C.ink });
    T(p5, PX, 344, '自動車ローン（589 商品）でも', { 'font-size': 15, fill: C.muted });
    T(p5, PX, 368, 'Meta-DP++ が最良', { 'font-size': 15, fill: C.muted });
    T(g5, 940, 520, '曲線は模式図（論文 5.1 節の記述にもとづく）、数値は本文', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
    items.forEach(function (it) { it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.6)); });
    S.ep.forEach(function (e) { e.r.setAttribute('fill', H.mix('#EEF0F3', '#E7EEFC', seg(t, e.t0, e.t0 + 0.5))); });
    S.dots.forEach(function (d) { d.c.setAttribute('opacity', seg(t, d.t0, d.t0 + 0.3)); });
    S.prior.setAttribute('opacity', seg(t, 11.0, 11.8));
    S.blocks.forEach(function (b) { b.r.setAttribute('fill', t > b.t0 ? b.col : C.panel); });
    var k = seg(t, 17.6, 22.0);
    var ex = 200 + 100 * k + 6 * Math.sin(t * 5) * (1 - k), ey = 250 - 50 * k;
    S.est.setAttribute('cx', ex); S.est.setAttribute('cy', ey);
    S.estLab.querySelectorAll('text').forEach(function (n) { n.setAttribute('x', ex - 50); n.setAttribute('y', ey + 26); });
    // widening: blue ellipse starts wide and shrinks toward the true size; greedy stays narrow and off-centre
    var w = seg(t, 24.6, 25.4), s = seg(t, 26.4, 30.0);
    S.wide.setAttribute('rx', 40 + (170 - 40) * w - (170 - 92) * s);
    S.wide.setAttribute('ry', 20 + (110 - 20) * w - (110 - 57) * s);
    S.wide.setAttribute('cx', 330 - 28 * s); S.wide.setAttribute('cy', 250 + 9 * s);
    S.greedy.setAttribute('cx', 330 - 28 * s); S.greedy.setAttribute('cy', 250 + 9 * s);
    S.c5a.setAttribute('stroke-dashoffset', String(700 * (1 - seg(t, 32.6, 34.2))));
    S.c5b.setAttribute('stroke-dashoffset', String(700 * (1 - seg(t, 32.6, 34.2))));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 37.5 });
})();
