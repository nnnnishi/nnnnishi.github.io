// =====================================================================
// teaser-scenes.js — Kleinberg, Ryu & Tardos, Calibrated Recommendations for Users with Decaying Attention (SAGT 2024).
// Unofficial explainer. Scenes 1-3 are schematics with a toy instance made by the explainer:
// target p = (0.7, 0.3), position weights w = (0.5, 0.3, 0.2). Scene 4 uses ratios stated in arXiv v2.
// Colours: orange = list treated as an unordered set; blue = ordered list with position weights.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, a) { return H.t2(g, x, y, s, '', a || {}); }
  function note(g, s) { T(g, 940, 522, s, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }); }
  function panel(g, y, title, color, lines) {
    var p = el('g', {}, g), yy = y;
    T(p, 690, yy, title, { 'font-size': 19, 'font-weight': 650, fill: color }); yy += 40;
    lines.forEach(function (l) {
      if (l === null) { yy += 16; return; }
      T(p, 690, yy, l[0], { 'font-size': 16, fill: l[1] || C.ink, 'font-weight': l[2] || 400 }); yy += 28;
    });
    return p;
  }

  var CAPTIONS = [
    { ja: 'ジャンルの割合を好みに合わせる推薦は、リストを<span class="A">順序のない集合</span>として扱ってきた。', en: '' },
    { ja: '下の順位ほど<span class="B">注意が薄れる</span>なら、同じ3件でも並べる順序で割合が変わる。', en: '' },
    { ja: '<span class="B">貪欲法</span>は、上の順位の重みから順に、重なりが最も増えるジャンルへ入れていく。', en: '' },
    { ja: 'ジャンルが1つに決まる場合の貪欲法は、最適なリストの 2/3 以上になると証明された。', en: '' },
    { ja: '集合で選ぶ場合に知られていた近似の保証を、順序のあるリストに広げた。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var W = [0.5, 0.3, 0.2], U = 520;           // U: px for total weight 1
  var X0 = 70;

  // one list drawn as three blocks; widths follow `ws`
  function blocks(g, y, h, genres, ws, col) {
    var x = X0, out = [];
    genres.forEach(function (s, i) {
      var w = ws[i] * U, gg = el('g', {}, g);
      el('rect', { x: x + 1.5, y: y + 1.5, width: w - 10, height: h - 3, rx: 9, fill: s === 'A' ? col : '#FFFFFF', stroke: col, 'stroke-width': 2.4 }, gg);
      T(gg, x + (w - 7) / 2, y + h / 2 + 7, s, { 'font-size': 20, 'font-weight': 650, fill: s === 'A' ? '#FFFFFF' : col, 'text-anchor': 'middle' });
      x += w; out.push(gg);
    });
    return out;
  }

  var BX = [130, 390], BW = 170, BASE = 440, SC = 330;   // bins of scene 3
  var STEPS = [{ b: 0, w: 0.5, at: 0, t: 17.4 }, { b: 1, w: 0.3, at: 0, t: 19.0 }, { b: 0, w: 0.2, at: 0.5, t: 20.6 }];
  var BARS = [
    { l: '貪欲法（一般の場合）', v: 0.5, s: '1/2', c: C.gray, tc: C.ink },
    { l: '連続貪欲法（混合）', v: 1 - Math.exp(-1), s: '1 − 1/e（約 0.632）', c: C.b, tc: C.b },
    { l: '貪欲法（ジャンル1つ）', v: 2 / 3, s: '2/3（約 0.667）', c: C.b, tc: C.b },
    { l: '同じ貪欲法の実験の最悪', v: 0.932, s: '0.932', c: '#5B6676', tc: C.ink }
  ];

  function build(svg) {
    var S = {}, g;
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // scene 1: the list as a set
    g = S.g[0];
    T(g, X0, 100, '3件の集合（どの件も同じ重み）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.b1 = blocks(g, 125, 90, ['A', 'A', 'B'], [1 / 3, 1 / 3, 1 / 3], C.a);
    T(g, X0, 270, 'ジャンル A の割合', { 'font-size': 16, fill: C.muted });
    el('rect', { x: X0, y: 285, width: U, height: 30, rx: 6, fill: C.panel }, g);
    S.r1 = el('rect', { x: X0, y: 285, width: 0, height: 30, rx: 6, fill: C.a }, g);
    el('line', { x1: X0 + 0.7 * U, x2: X0 + 0.7 * U, y1: 275, y2: 330, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, g);
    T(g, X0 + 0.7 * U, 352, '好みの割合 0.7', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    S.p1 = panel(g, 150, '順序を見ない', C.a, [['A が2件、B が1件なら、'], ['どう並べても'], ['A の割合は 2/3']]);
    note(g, '模式図（数値例は解説者による）');

    // scene 2: position weights
    g = S.g[1];
    T(g, X0, 62, '幅は注意の重み：1番目 0.5、2番目 0.3、3番目 0.2', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.r2 = [['B', 'A', 'A', 'A の割合 0.5'], ['A', 'B', 'A', 'A の割合 0.7'], ['A', 'A', 'B', 'A の割合 0.8']].map(function (r, i) {
      var gg = el('g', {}, g), y = 90 + i * 128;
      blocks(gg, y, 74, r.slice(0, 3), W, C.b);
      T(gg, X0, y + 100, r[3] + (i === 1 ? '（好みと一致）' : ''), { 'font-size': 16, 'font-weight': i === 1 ? 650 : 400, fill: i === 1 ? C.b : C.ink });
      return gg;
    });
    S.p2 = panel(g, 150, '注意の重みを入れる', C.b, [['上にあるジャンルほど、'], ['割合が大きくなる'], null, ['好みが A 0.7、B 0.3 なら、'], ['B は2番目がよい', C.b, 650]]);
    note(g, '模式図（数値例は解説者による）');

    // scene 3: greedy packing
    g = S.g[2];
    [['A', 0.7], ['B', 0.3]].forEach(function (b, i) {
      el('path', { d: 'M' + BX[i] + ' 90 V' + BASE + ' H' + (BX[i] + BW) + ' V90', fill: 'none', stroke: C.muted, 'stroke-width': 2 }, g);
      el('line', { x1: BX[i] - 14, x2: BX[i] + BW + 14, y1: BASE - b[1] * SC, y2: BASE - b[1] * SC, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, g);
      T(g, BX[i] + BW + 20, BASE - b[1] * SC + 5, '目標 ' + b[1], { 'font-size': 15, fill: C.ink });
      T(g, BX[i] + BW / 2, BASE + 30, 'ジャンル ' + b[0], { 'font-size': 17, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    });
    S.s3 = STEPS.map(function (s, i) {
      var gg = el('g', {}, g), h = s.w * SC, y = BASE - s.at * SC - h;
      el('rect', { x: BX[s.b] + 6, y: y + 2, width: BW - 12, height: h - 4, rx: 7, fill: C.b }, gg);
      T(gg, BX[s.b] + BW / 2, y + h / 2 + 6, (i + 1) + '番目 ' + s.w, { 'font-size': 17, 'font-weight': 600, fill: '#FFFFFF', 'text-anchor': 'middle' });
      return gg;
    });
    S.p3 = panel(g, 150, '重みを箱に詰める', C.b, [['1番目の 0.5 は A へ'], ['2番目の 0.3 は B へ'], ['3番目の 0.2 は A へ'], null, ['この例では目標と一致する', C.b, 650], null, ['いつも最適とは限らない', C.muted]]);
    note(g, '模式図（数値例は解説者による）');

    // scene 4: ratios
    g = S.g[3];
    T(g, 70, 62, '最適なリストの値に対する比（1 が最適）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    var bx = 270, bw = 380;
    [0, 0.5, 1].forEach(function (v) {
      el('line', { x1: bx + v * bw, x2: bx + v * bw, y1: 88, y2: 420, stroke: C.hair, 'stroke-width': 1.2 }, g);
      T(g, bx + v * bw, 444, String(v), { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    });
    S.b4 = BARS.map(function (b, i) {
      var y = 104 + i * 80;
      T(g, bx - 14, y + 27, b.l, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      var r = el('rect', { x: bx, y: y, width: 0, height: 42, fill: b.c }, g);
      var lab = T(g, bx + 10, y + 63, b.s, { 'font-size': 15, 'font-weight': 650, fill: b.tc });
      return { r: r, lab: lab, w: b.v * bw, t: 25 + i * 0.9 };
    });
    S.p4 = panel(g, 150, '保証と実験', C.b, [['上の3つは証明された'], ['下限'], null, ['いちばん下は、乱数で'], ['作った小さな問題での'], ['最も悪い値']]);
    note(g, '論文の定理と Table 2 の値から作図');

    // scene 5: title card
    g = S.g[4];
    [['ジャンルが1つに決まる', '貪欲法で 2/3'], ['ジャンルの混合、繰り返しなし', '連続貪欲法で 1 − 1/e']].forEach(function (c, i) {
      var x = 150 + i * 360;
      el('rect', { x: x, y: 44, width: 300, height: 76, rx: 12, fill: C.bsoft }, g);
      T(g, x + 150, 73, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, x + 150, 103, c[1], { 'font-size': 19, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    T(g, 480, 148, '（同じ長さの最適なリストに対する、重なりの値の比）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g, 480, 200, 'SAGT 2024', { 'font-size': 16, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 });
    T(g, 480, 248, 'Calibrated Recommendations for', { 'font-size': 32, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g, 480, 288, 'Users with Decaying Attention', { 'font-size': 32, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g, 480, 330, '注意が減衰する利用者に向けた、好みの割合に合う推薦', { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    T(g, 480, 382, 'Jon Kleinberg, Emily Ryu, Éva Tardos', { 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' });
    T(g, 480, 424, 'arxiv.org/abs/2302.03239', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g, 480, 500, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) { g.setAttribute('opacity', seg(t, BOUNDS[i], BOUNDS[i] + 0.6) * (1 - seg(t, BOUNDS[i + 1] - 0.5, BOUNDS[i + 1]))); });
    S.b1.forEach(function (b, i) { b.setAttribute('opacity', seg(t, 0.8 + i * 0.5, 1.4 + i * 0.5)); });
    S.r1.setAttribute('width', U * 2 / 3 * seg(t, 2.6, 3.8));
    S.p1.setAttribute('opacity', seg(t, 3.6, 4.4));
    S.r2.forEach(function (r, i) { r.setAttribute('opacity', seg(t, 8.8 + i * 1.2, 9.6 + i * 1.2)); });
    S.p2.setAttribute('opacity', seg(t, 12.2, 13));
    S.s3.forEach(function (s, i) {
      var k = seg(t, STEPS[i].t, STEPS[i].t + 0.9);
      s.setAttribute('opacity', k); s.setAttribute('transform', 'translate(0,' + (-60 * (1 - k)) + ')');
    });
    S.p3.setAttribute('opacity', seg(t, 18.4, 19.2));
    S.b4.forEach(function (b) { b.r.setAttribute('width', b.w * seg(t, b.t, b.t + 0.9)); b.lab.setAttribute('opacity', seg(t, b.t + 0.7, b.t + 1.1)); });
    S.p4.setAttribute('opacity', seg(t, 28.6, 29.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
