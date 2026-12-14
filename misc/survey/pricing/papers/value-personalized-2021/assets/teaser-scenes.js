// =====================================================================
// teaser-scenes.js — Elmachtoub, Gupta & Hamilton, The Value of
// Personalized Pricing (Management Science 2021).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–2 are schematics (labelled 模式図). Scenes 3–4 plot the
// closed-form bounds of Theorems 1–3, evaluated numerically by the
// explainer (not read off the paper's figures). Scene 5 summarises
// Theorems 1, 3 and 5 with the title card.
// Colours: orange = single price (what it leaves on the table), loose
//                   shape-based bounds, lower bounds;
//          blue   = personalized pricing, the tight upper bounds in S, M, D.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '<span class="B">個別価格</span>は評価額どおりに売って平均まで取れるが、<span class="A">単一の価格</span>は一部しか取れない。その比が個別価格の価値。', en: '' },
    { ja: '分布全体ではなく、<span class="B">尺度 S・マージン M・偏差係数 D</span> の 3 つの簡単な統計量だけを使う。', en: '' },
    { ja: '尺度とマージンだけで、比の<span class="B">きつい上界</span>が Lambert W 関数で閉じた形に書ける（Theorem 1）。', en: '' },
    { ja: '偏差係数を加えると上界はさらに鋭くなり、単峰で対称な分布なら<span class="A">下界 1/(1 − 2D/M)</span> も成り立つ。', en: '' },
    { ja: '特徴量で顧客を分ける価格の利益は、特徴量で説明しきれない<span class="B">残りのばらつき</span>で決まる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 610;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sub(b, s) { return m(b) + '<tspan baseline-shift="sub" font-size="11">' + s + '</tspan>'; }

  // -W_{-1}(-x) for x in (0, 1/e]: the root y >= 1 of y e^{-y} = x
  function negW(x) {
    var lo = 1, hi = 200;
    for (var i = 0; i < 80; i++) { var mid = (lo + hi) / 2; if (mid * Math.exp(-mid) > x) lo = mid; else hi = mid; }
    return lo;
  }
  function thm1(S, M) { return negW(M / (Math.E * (S + M - 1))); }
  function lowUB(x) { return negW((1 - x) / Math.E) / (1 - x); }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: customers sorted by valuation =====
    var g1 = S.g[0];
    var ox = 90, oy = 430, n = 16, bw = 26, hmax = 260;
    el('line', { x1: ox, y1: oy, x2: ox + n * bw + 10, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: ox, y1: oy, x2: ox, y2: oy - hmax - 20, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, ox + n * bw + 10, oy + 28, '顧客（評価額の高い順）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g1, ox + 8, oy - hmax - 26, '評価額', { 'font-size': 14, fill: C.muted });
    var vals = [];
    for (var i = 0; i < n; i++) vals.push(1.0 - 0.9 * Math.pow(i / (n - 1), 0.8));
    S.s1Bars = []; S.s1Sp = [];
    var price = 0.55, priceY = oy - price * hmax;
    vals.forEach(function (v, i) {
      var x = ox + 4 + i * bw;
      var r = el('rect', { x: x, y: oy - v * hmax, width: bw - 5, height: v * hmax, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.2 }, g1);
      S.s1Bars.push(r);
      if (v >= price) S.s1Sp.push(el('rect', { x: x, y: priceY, width: bw - 5, height: oy - priceY, fill: C.a, opacity: 0 }, g1));
    });
    S.s1Line = el('line', { x1: ox, y1: priceY, x2: ox + n * bw + 6, y2: priceY, stroke: C.a, 'stroke-width': 3, opacity: 0 }, g1);
    var lab1 = at(3.4, el('g', {}, g1));
    T(lab1, ox + n * bw + 14, priceY + 5, '単一の価格 ' + m('p'), { 'font-size': 14, 'font-weight': 700, fill: C.a });
    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 150, '個別価格の価値', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 194, '個別価格：' + sub('R', 'PP') + ' = ' + m('μ') + ' − ' + m('c'), { 'font-size': 16, 'font-weight': 700, fill: C.b });
    T(p1, PX, 220, '　（青い棒の面積の全部）', { 'font-size': 14, fill: C.muted });
    T(p1, PX, 260, '単一の価格：' + sub('R', 'SP') + ' = max (' + m('p') + ' − ' + m('c') + ') P(' + m('V') + ' ≥ ' + m('p') + ')', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    T(p1, PX, 286, '　（オレンジの長方形だけ）', { 'font-size': 14, fill: C.muted });
    T(p1, PX, 340, '問い：比 ' + sub('R', 'PP') + ' / ' + sub('R', 'SP') + ' は最大で何倍か', { 'font-size': 15.5, 'font-weight': 650, fill: C.ink });
    T(g1, 940, 520, '模式図（費用 c = 0 として描いた）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: three statistics =====
    var g2 = S.g[1];
    var cards = [
      { t: '尺度 ' + m('S'), f: '評価額の上限 ÷ 平均', d: '上限がなければ無限大' },
      { t: 'マージン ' + m('M'), f: '1 − ' + m('c') + ' / ' + m('μ'), d: '平均的な顧客の利幅の割合' },
      { t: '偏差係数 ' + m('D'), f: 'E|' + m('V') + ' − ' + m('μ') + '| / (2' + m('μ') + ')', d: '市場の異質性' }
    ];
    S.s2 = cards.map(function (c, i) {
      var g = el('g', { opacity: 0 }, g2);
      var x = 80 + i * 280;
      el('rect', { x: x, y: 150, width: 250, height: 170, rx: 14, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, g);
      T(g, x + 125, 196, c.t, { 'font-size': 21, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
      T(g, x + 125, 248, c.f, { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
      T(g, x + 125, 290, c.d, { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      return g;
    });
    var n2 = at(12.0, el('g', {}, g2));
    T(n2, 80, 380, 'どれも単位を持たず、データや経験から見積もりやすい。', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    T(n2, 80, 412, '従来の上界（単調なハザード率で ' + m('e') + ' 倍など）は分布の形を仮定し、きつくなかった。', { 'font-size': 15, fill: C.a });
    T(g2, 940, 520, '定義は論文 2 節', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: Theorem 1 curve =====
    var g3 = S.g[2];
    var ax = 100, ay = 430, aw = 440, ah = 280;
    function X3(s) { return ax + (s - 1) / 9 * aw; }
    function Y3(r) { return ay - (r - 1) / 5 * ah; }
    el('line', { x1: ax, y1: ay, x2: ax + aw + 6, y2: ay, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: ax, y1: ay, x2: ax, y2: ay - ah - 10, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    [1, 2, 4, 6, 8, 10].forEach(function (s) { T(g3, X3(s), ay + 24, String(s), { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' }); });
    [1, 2, 3, 4, 5, 6].forEach(function (r) { T(g3, ax - 10, Y3(r) + 5, String(r), { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' }); });
    T(g3, ax + aw, ay + 50, '尺度 ' + m('S') + '（' + m('M') + ' = 1）', { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'end' });
    T(g3, ax + 8, ay - ah - 16, '比の上界', { 'font-size': 14.5, fill: C.muted });
    el('line', { x1: ax, y1: Y3(Math.E), x2: ax + aw, y2: Y3(Math.E), stroke: C.gray, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, g3);
    T(g3, ax + aw, Y3(Math.E) + 20, m('e') + '（単調なハザード率での上界）', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    var d = '';
    for (var k = 0; k <= 180; k++) { var s = 1 + k * 0.05; d += (k ? 'L' : 'M') + X3(s).toFixed(1) + ',' + Y3(thm1(s, 1)).toFixed(1); }
    S.s3Path = el('path', { d: d, fill: 'none', stroke: C.b, 'stroke-width': 3.5 }, g3);
    S.s3Len = 800;
    S.s3Path.setAttribute('stroke-dasharray', S.s3Len);
    S.s3Pts = [2, 4, 10].map(function (s, i) {
      var v = thm1(s, 1), g = el('g', { opacity: 0 }, g3);
      el('circle', { cx: X3(s), cy: Y3(v), r: 6, fill: C.b }, g);
      T(g, X3(s) + (s === 10 ? -8 : 10), Y3(v) + (s === 2 ? 24 : -12), v.toFixed(2), { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': s === 10 ? 'end' : 'start' });
      return { g: g, i: i };
    });
    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX, 150, 'きつい上界（Theorem 1）', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p3, PX, 196, sub('R', 'PP') + ' / ' + sub('R', 'SP') + ' ≤ −' + sub('W', '−1') + '(−' + m('M') + ' / (' + m('e') + '(' + m('S') + ' + ' + m('M') + ' − 1)))', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 242, '等号を達成する最悪の分布：', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 266, '等収益分布（切断 Pareto）＋点質量', { 'font-size': 14.5, 'font-weight': 650, fill: C.ink });
    T(p3, PX, 316, m('S') + ' によって ' + m('e') + ' より大きくも', { 'font-size': 14.5, fill: C.muted });
    T(p3, PX, 340, '小さくもなる', { 'font-size': 14.5, fill: C.muted });
    T(g3, 940, 520, '値は解説者が Theorem 1 の式から計算', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: band in D/M =====
    var g4 = S.g[3];
    function X4(x) { return ax + x / 0.2 * aw; }
    function Y4(r) { return ay - (r - 1) / 1.5 * ah; }
    el('line', { x1: ax, y1: ay, x2: ax + aw + 6, y2: ay, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: ax, y1: ay, x2: ax, y2: ay - ah - 10, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    [0, 0.05, 0.1, 0.15, 0.2].forEach(function (x) { T(g4, X4(x), ay + 24, String(x), { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' }); });
    [1, 1.5, 2, 2.5].forEach(function (r) { T(g4, ax - 10, Y4(r) + 5, String(r), { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' }); });
    T(g4, ax + aw, ay + 50, '偏差係数 ' + m('D') + ' / ' + m('M'), { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'end' });
    T(g4, ax + 8, ay - ah - 16, '比 ' + sub('R', 'PP') + ' / ' + sub('R', 'SP'), { 'font-size': 14.5, fill: C.muted });
    var up = [], lo = [];
    for (var j = 0; j <= 100; j++) { var x = j * 0.002; up.push(X4(x).toFixed(1) + ',' + Y4(lowUB(x)).toFixed(1)); lo.push(X4(x).toFixed(1) + ',' + Y4(1 / (1 - 2 * x)).toFixed(1)); }
    S.s4Band = el('polygon', { points: up.join(' ') + ' ' + lo.slice().reverse().join(' '), fill: C.bsoft, opacity: 0 }, g4);
    S.s4Up = el('polyline', { points: up.join(' '), fill: 'none', stroke: C.b, 'stroke-width': 3.2 }, g4);
    S.s4Lo = el('polyline', { points: lo.join(' '), fill: 'none', stroke: C.a, 'stroke-width': 3.2 }, g4);
    S.s4Up.setAttribute('stroke-dasharray', 700); S.s4Lo.setAttribute('stroke-dasharray', 700);
    var p4 = at(25.0, el('g', {}, g4));
    T(p4, PX, 150, 'ばらつきが小さい範囲', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p4, PX, 194, '上界（Theorem 2）', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    T(p4, PX, 220, '≈ 1 + √(2' + m('D') + '/' + m('M') + ')（' + m('D') + ' → 0）', { 'font-size': 15, fill: C.ink });
    T(p4, PX, 262, '下界（Theorem 3）', { 'font-size': 15.5, 'font-weight': 700, fill: C.a });
    T(p4, PX, 288, '1 / (1 − 2' + m('D') + '/' + m('M') + ')（単峰・対称）', { 'font-size': 15, fill: C.ink });
    T(p4, PX, 336, '形の仮定がなければ下界は 1', { 'font-size': 14.5, fill: C.muted });
    T(p4, PX, 360, '（2 点分布の例、Example 1）', { 'font-size': 14.5, fill: C.muted });
    T(g4, 940, 520, '値は解説者が式から計算（上界は D ≤ Γ_L の範囲の式）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: features + title =====
    var g5 = S.g[4];
    var card = at(32.4, el('g', {}, g5));
    var boxes = [
      { x: 76, t: '理想の個別価格', v: '≤ −' + sub('W', '−1') + '(…)', s: 'Theorem 1・2（きつい上界）', col: C.b, bg: C.bsoft },
      { x: 356, t: '単峰・対称な分布', v: '≥ 1/(1 − 2' + m('D') + '/' + m('M') + ')', s: 'Theorem 3（きつい下界）', col: C.a, bg: '#FCEBDF' },
      { x: 636, t: '特徴量による価格', v: '× (1 − 2' + sub('D', 'ε') + '/' + m('M') + ')', s: 'Theorem 5（残りのばらつき）', col: C.b, bg: C.bsoft }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card);
      T(card, b.x + 126, 144, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 184, b.v, { 'font-size': 20, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 212, b.s, { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card);
    T(card, 76, 304, 'Management Science 2021 · 67(10)', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card, 76, 348, 'The Value of Personalized Pricing', { 'font-size': 28, 'font-weight': 700, fill: C.ink });
    T(card, 76, 392, 'Adam N. Elmachtoub (Columbia) · Vishal Gupta (USC) · Michael L. Hamilton (Pittsburgh)', { 'font-size': 14.5, fill: C.muted });
    T(card, 76, 428, 'https://doi.org/10.1287/mnsc.2020.3821', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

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

    // Scene 1
    S.s1Line.setAttribute('opacity', seg(t, 2.8, 3.3).toFixed(3));
    S.s1Sp.forEach(function (r, k) { r.setAttribute('opacity', (0.85 * seg(t, 3.6 + k * 0.12, 4.0 + k * 0.12)).toFixed(3)); });

    // Scene 2
    S.s2.forEach(function (g, k) { g.setAttribute('opacity', seg(t, 8.8 + k * 0.9, 9.3 + k * 0.9).toFixed(3)); });

    // Scene 3
    S.s3Path.setAttribute('stroke-dashoffset', (S.s3Len * (1 - seg(t, 16.6, 20.0))).toFixed(1));
    S.s3Pts.forEach(function (p) { p.g.setAttribute('opacity', seg(t, 18.0 + p.i * 0.9, 18.4 + p.i * 0.9).toFixed(3)); });

    // Scene 4
    S.s4Up.setAttribute('stroke-dashoffset', (700 * (1 - seg(t, 24.6, 27.0))).toFixed(1));
    S.s4Lo.setAttribute('stroke-dashoffset', (700 * (1 - seg(t, 25.4, 27.8))).toFixed(1));
    S.s4Band.setAttribute('opacity', seg(t, 27.8, 28.6).toFixed(3));
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 38
  });
})();
