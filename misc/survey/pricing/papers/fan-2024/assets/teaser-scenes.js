// =====================================================================
// teaser-scenes.js — Fan, Guo & Yu, Policy Optimization Using Semiparametric Models
// for Dynamic Pricing (JASA 2024; arXiv 2109.06368).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–3 are schematics (labelled 模式図). Scene 4 plots the exponent (2m+1)/(4m-1)
// of Theorem 4.1 (computed exactly) and the 1/2 of Theorem 4.3. Scene 5 is the title card.
// Colours: orange = parametric noise assumptions of prior work, exploration phases;
//          blue   = the semiparametric policy (uniform exploration, least squares, kernel F) and its regret.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '評価額は特徴量の線形関数＋雑音で、売り手には売れたかどうかしか見えない。先行研究は<span class="A">雑音の分布を既知の族</span>と仮定していた。', en: '' },
    { ja: '価格を<span class="B">一様分布から選ぶと、B × 売れたか の期待値が特徴量の線形関数</span>になり、最小二乗で θ を推定できる。', en: '' },
    { ja: '雑音の分布 F と F′ をカーネル法で推定し、倍々に伸びるエピソードで<span class="A">探索</span>と<span class="B">推定した最適価格</span>を繰り返す。', en: '' },
    { ja: 'F が m 回微分可能なら regret は <span class="B">Õ((Td)<sup>(2m+1)/(4m−1)</sup>)</span>。m が大きいほど √T に近づく。', en: '' },
    { ja: '雑音の分布を知らないまま、特徴量つき動的価格で √T に近い regret を示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 640;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  // theta with a hat drawn as a raised caret (the combining hat renders unevenly in some fonts)
  var TH = '<tspan ' + MI + '>θ</tspan><tspan dx="-8" dy="-10" font-size="11">^</tspan><tspan dy="10" dx="1">\u200b</tspan>';

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== scene 1: model =====
    var g1 = S.g[0];
    el('rect', { x: 70, y: 120, width: 500, height: 90, rx: 12, fill: C.panel, stroke: C.hair }, g1);
    T(g1, 320, 160, '評価額 ' + m('v') + ' = ' + m('θ') + '<tspan dy="-6" font-size="11">⊤</tspan><tspan dy="6">' + '</tspan>' + m('x') + ' + ' + m('z') + '、　' + m('z') + ' ～ ' + m('F') + '（未知）', { 'font-size': 19, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g1, 320, 192, '提示価格 ' + m('p') + ' ≤ ' + m('v') + ' なら売れる', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    var obs = at(1.6, el('g', {}, g1));
    var ys = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1];
    ys.forEach(function (y, i) {
      var x = 95 + i * 40;
      el('rect', { x: x, y: 250, width: 30, height: 30, rx: 6, fill: y ? C.b : '#FFFFFF', stroke: C.b, 'stroke-width': 1.6 }, obs);
      T(obs, x + 15, 271, String(y), { 'font-size': 14, 'font-weight': 650, fill: y ? '#FFFFFF' : C.b, 'text-anchor': 'middle' });
    });
    T(obs, 95, 310, '観測できるのは売れたか（1）売れなかったか（0）だけ', { 'font-size': 15, fill: C.ink });
    var ass = at(3.6, el('g', {}, g1));
    el('rect', { x: 70, y: 345, width: 500, height: 80, rx: 12, fill: '#FFFFFF', stroke: C.a, 'stroke-width': 1.8, 'stroke-dasharray': '7 5' }, ass);
    T(ass, 320, 377, '先行研究：' + m('F') + ' は既知、または既知の対数凹の族', { 'font-size': 16, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(ass, 320, 405, '（RMLP-2 など）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    var p1 = at(2.4, el('g', {}, g1));
    T(p1, PX, 150, '売れる確率', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    T(p1, PX, 190, '1 − ' + m('F') + '(' + m('p') + ' − ' + m('θ') + '<tspan dy="-6" font-size="11">⊤</tspan><tspan dy="6">' + m('x') + ')</tspan>', { 'font-size': 18, fill: C.ink });
    T(p1, PX, 240, 'リンク関数が未知の', { 'font-size': 15.5, fill: C.ink });
    T(p1, PX, 266, '一般化線形モデル', { 'font-size': 15.5, fill: C.ink });
    T(p1, PX, 318, m('θ') + '（パラメトリック）と', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    T(p1, PX, 344, m('F') + '（ノンパラメトリック）を', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    T(p1, PX, 370, '同時に学ぶ', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 2: uniform price trick =====
    var g2 = S.g[1];
    var ox = 90, oy = 420, w = 470, hh = 280;
    el('line', { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: ox, y1: oy, x2: ox, y2: oy - hh - 10, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, ox + w, oy + 26, '特徴量の線形結合 x̃⊤θ', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g2, ox + 8, oy - hh - 2, m('B') + ' × 売れたか', { 'font-size': 14, fill: C.muted });
    var rng = H.rng(7);
    S.pts = [];
    for (var i = 0; i < 46; i++) {
      var u = rng();
      var prob = 0.15 + 0.7 * u;
      var y = rng() < prob ? 1 : 0;
      var cx = ox + 20 + u * (w - 40), cy = y ? oy - hh + 20 : oy - 14;
      S.pts.push(el('circle', { cx: cx.toFixed(1), cy: (cy + (rng() - 0.5) * 14).toFixed(1), r: 4.5, fill: y ? C.b : '#FFFFFF', stroke: C.b, 'stroke-width': 1.4 }, g2));
    }
    S.fit = el('line', { x1: ox + 20, y1: oy - 14 - 0.15 * (hh - 34), x2: ox + w - 20, y2: oy - 14 - 0.85 * (hh - 34), stroke: C.b, 'stroke-width': 3.4, 'stroke-dasharray': 520, 'stroke-dashoffset': 520 }, g2);
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 150, '一様な価格のしかけ', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    T(p2, PX, 190, m('p') + ' ～ Unif(0, ' + m('B') + ') なら', { 'font-size': 16, fill: C.ink });
    T(p2, PX, 228, 'E[' + m('B') + m('y') + ' | ' + 'x̃' + '] = ' + 'x̃' + '<tspan dy="-6" font-size="11">⊤</tspan><tspan dy="6">' + m('θ') + '</tspan>', { 'font-size': 19, 'font-weight': 650, fill: C.b });
    T(p2, PX, 276, m('F') + ' を知らなくても', { 'font-size': 15.5, fill: C.ink });
    T(p2, PX, 302, '最小二乗で ' + m('θ') + ' を推定（式 3.1）', { 'font-size': 15.5, fill: C.ink });
    T(p2, PX, 352, 'この性質を保つ価格の分布は', { 'font-size': 14.5, fill: C.muted });
    T(p2, PX, 376, '一様分布だけ（3.1 節）', { 'font-size': 14.5, fill: C.muted });
    T(g2, 940, 520, '模式図（点は説明のための例）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 3: episodes and kernel estimate =====
    var g3 = S.g[2];
    var segs = [[70, 28, 30], [128, 40, 64], [232, 58, 132], [422, 84, 70]];
    S.ep = [];
    segs.forEach(function (s, k) {
      var gE = at(16.4 + 0.7 * k, el('g', {}, g3));
      el('rect', { x: s[0], y: 130, width: s[1], height: 46, rx: 5, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.5 }, gE);
      el('rect', { x: s[0] + s[1], y: 130, width: s[2], height: 46, rx: 5, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, gE);
      T(gE, s[0] + (s[1] + s[2]) / 2, 200, 'k = ' + (k + 1), { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });
    });
    T(g3, 70, 110, '長さが倍々に伸びるエピソード', { 'font-size': 15.5, 'font-weight': 650, fill: C.ink });
    // kernel estimate of 1-F
    var kx = 90, ky = 440, kw = 440, kh = 170;
    el('line', { x1: kx, y1: ky, x2: kx + kw, y2: ky, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: kx, y1: ky, x2: kx, y2: ky - kh - 10, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, kx + kw, ky + 24, m('w') + ' = ' + m('p') + ' − ' + 'x̃' + '<tspan dy="-6" font-size="11">⊤</tspan><tspan dy="6">' + TH + '</tspan>', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g3, kx + 8, ky - kh - 2, '売れる確率 1 − ' + m('F'), { 'font-size': 14, fill: C.muted });
    var dK = '';
    for (var j = 0; j <= 60; j++) {
      var uu = j / 60;
      var v = 1 / (1 + Math.exp(10 * (uu - 0.5)));
      dK += (j ? 'L' : 'M') + (kx + uu * kw).toFixed(1) + ',' + (ky - v * kh).toFixed(1);
    }
    S.kern = el('path', { d: dK, fill: 'none', stroke: C.b, 'stroke-width': 3.2, 'stroke-dasharray': 560, 'stroke-dashoffset': 560 }, g3);
    var p3 = at(17.4, el('g', {}, g3));
    T(p3, PX, 150, '探索期の終わりに', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    T(p3, PX, 182, TH + '：最小二乗', { 'font-size': 15.5, fill: C.ink });
    T(p3, PX, 210, m('F') + '、' + m('F') + '′：' + m('m') + ' 次のカーネル推定', { 'font-size': 15.5, fill: C.ink });
    T(p3, PX, 266, '活用期の価格', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    T(p3, PX, 300, m('p') + ' = ' + 'ĝ' + '(' + 'x̃' + '<tspan dy="-6" font-size="11">⊤</tspan><tspan dy="6">' + TH + ')</tspan>', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    T(p3, PX, 334, m('g') + '(' + m('u') + ') = ' + m('u') + ' + ' + m('φ') + '<tspan dy="-6" font-size="11">−1</tspan><tspan dy="6">(−' + m('u') + ')</tspan>', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 360, m('φ') + '(' + m('u') + ') = ' + m('u') + ' − (1 − ' + m('F') + ') / ' + m('F') + '′', { 'font-size': 15, fill: C.ink });
    T(g3, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 4: exponent vs m =====
    var g4 = S.g[3];
    var ax = 110, ay = 430, aw = 440, ah = 280; // y: 0.45..0.75
    function yv(v) { return ay - (v - 0.45) / 0.30 * ah; }
    function xv(mm) { return ax + (mm - 2) / 10 * aw; }
    el('line', { x1: ax, y1: ay, x2: ax + aw, y2: ay, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: ax, y1: ay, x2: ax, y2: ay - ah - 10, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    [0.5, 0.6, 0.7].forEach(function (v) {
      el('line', { x1: ax, y1: yv(v), x2: ax + aw, y2: yv(v), stroke: C.hair, 'stroke-dasharray': '4 4' }, g4);
      T(g4, ax - 10, yv(v) + 5, v.toFixed(1), { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'end' });
    });
    [2, 4, 6, 8, 10, 12].forEach(function (mm) { T(g4, xv(mm), ay + 22, String(mm), { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' }); });
    T(g4, ax + aw, ay + 46, '滑らかさ ' + m('m'), { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g4, ax + 6, ay - ah - 16, 'regret の ' + m('T') + ' の指数', { 'font-size': 14, fill: C.muted });
    el('line', { x1: ax, y1: yv(0.5), x2: ax + aw, y2: yv(0.5), stroke: C.ink, 'stroke-width': 1.6, 'stroke-dasharray': '7 5' }, g4);
    T(g4, ax + aw, yv(0.5) + 20, '1/2（非常に滑らか、Theorem 4.3）', { 'font-size': 13.5, fill: C.ink, 'text-anchor': 'end' });
    var dE = '';
    for (var q = 0; q <= 100; q++) {
      var mm = 2 + q / 10;
      dE += (q ? 'L' : 'M') + xv(mm).toFixed(1) + ',' + yv((2 * mm + 1) / (4 * mm - 1)).toFixed(1);
    }
    S.exp = el('path', { d: dE, fill: 'none', stroke: C.b, 'stroke-width': 3.4, 'stroke-dasharray': 520, 'stroke-dashoffset': 520 }, g4);
    S.dots = [];
    [[2, '5/7'], [4, '9/15'], [6, '13/23']].forEach(function (d, i) {
      var v = (2 * d[0] + 1) / (4 * d[0] - 1);
      var gD = at(26.0 + 0.5 * i, el('g', {}, g4));
      el('circle', { cx: xv(d[0]), cy: yv(v), r: 6.5, fill: C.b }, gD);
      T(gD, xv(d[0]) + 10, yv(v) - 12, d[1], { 'font-size': 15, 'font-weight': 700, fill: C.b });
    });
    var p4 = at(25.0, el('g', {}, g4));
    T(p4, PX, 150, 'Theorem 4.1', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    T(p4, PX, 196, 'Õ((' + m('Td') + ')<tspan dy="-8" font-size="12">(2m+1)/(4m−1)</tspan><tspan dy="8">)</tspan>', { 'font-size': 22, 'font-weight': 650, fill: C.b });
    T(p4, PX, 244, m('m') + ' = 2 で ' + m('T') + '<tspan dy="-6" font-size="11">5/7</tspan>', { 'font-size': 15.5, fill: C.ink });
    T(p4, PX, 274, '探索期の損失と ' + m('F') + '′ の推定誤差を', { 'font-size': 15, fill: C.ink });
    T(p4, PX, 300, '釣り合わせた次数', { 'font-size': 15, fill: C.ink });
    T(p4, PX, 350, '下界は ' + m('F') + ' が尺度族のとき Ω(√' + m('T') + ')', { 'font-size': 14.5, fill: C.muted });
    T(g4, 940, 520, '曲線は (2m+1)/(4m−1) の値（論文の式から計算）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 5: title card =====
    var g5 = S.g[4];
    el('text', { x: 480, y: 120, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g5).textContent = 'JASA 2024 · ARXIV 2109.06368';
    el('text', { x: 480, y: 186, 'font-size': 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Policy Optimization Using Semiparametric';
    el('text', { x: 480, y: 226, 'font-size': 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Models for Dynamic Pricing';
    T(g5, 480, 274, '評価額の雑音の分布を推定する、特徴量つきの動的価格', { 'font-size': 17, fill: C.muted, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 322, 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Jianqing Fan · Yongyi Guo · Mengxin Yu';
    el('rect', { x: 230, y: 352, width: 500, height: 58, rx: 12, fill: C.bsoft }, g5);
    T(g5, 480, 388, 'Õ((Td)<tspan dy="-7" font-size="12">(2m+1)/(4m−1)</tspan><tspan dy="7">)、非常に滑らかなら Õ(√(Td))</tspan>', { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 444, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'doi.org/10.1080/01621459.2022.2128359 · arxiv.org/abs/2109.06368';
    T(g5, 480, 484, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
    items.forEach(function (it) { it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.6)); });

    var n = Math.floor(S.pts.length * seg(t, 8.4, 10.6));
    S.pts.forEach(function (c, i) { c.setAttribute('opacity', i < n ? 1 : 0); });
    S.fit.setAttribute('stroke-dashoffset', 520 * (1 - seg(t, 10.8, 12.4)));

    S.kern.setAttribute('stroke-dashoffset', 560 * (1 - seg(t, 19.0, 21.0)));

    S.exp.setAttribute('stroke-dashoffset', 520 * (1 - seg(t, 24.6, 26.2)));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 29.5 });
})();
