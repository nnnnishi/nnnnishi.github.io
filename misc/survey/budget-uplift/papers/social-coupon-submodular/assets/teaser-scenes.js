// =====================================================================
// teaser-scenes.js — Tang (arXiv 2018, 1802.00526), unofficial explainer. Player: ../../../assets/teaser-engine.js.
// Scenes 1-3 are schematics with explainer-chosen toy values (labelled 模式図).
// Scene 4 plots beta(eps, n) computed from the formula of Theorem 1 in arXiv v2 (the paper has no experiments).
// Colours: orange = classic influence maximisation (a chosen seed is surely activated, submodular spread);
//          blue   = the paper (adoption probability p_v(d), continuous greedy + rounding, beta(eps)).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '従来の影響最大化は、<span class="A">選んだ利用者は必ずシードになり、波及は劣モジュラ</span>だと仮定する。', en: '' },
    { ja: 'クーポンを渡された利用者がシードになるのは額で変わる確率 p<sub>v</sub>(d) で、波及も劣モジュラとは限らない。', en: '' },
    { ja: '各組を配る確率 y を<span class="B">連続貪欲法</span>で少しずつ増やし、最後に1人1枚の配り方に丸める。', en: '' },
    { ja: '近似比 β(ε) は ε→0 で 1−1/e になるが、利用者数 n が大きいと小さな ε でも下がる。', en: '' },
    { ja: '1人1枚と予算の制約のもとで、期待される波及を近似比つきで最大化する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;   // right-hand explanation column

  function txt(g, x, y, s, a) { var e = el('text', Object.assign({ x: x, y: y }, a || {}), g); e.innerHTML = s; return e; }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sub(s) { return '<tspan font-size="0.7em" dy="5">' + s + '</tspan><tspan dy="-5">\u200b</tspan>'; }

  // toy network (positions in the left area)
  var NODES = [[150, 170], [260, 130], [360, 190], [480, 150], [560, 240], [120, 300], [240, 280], [370, 320], [470, 300], [300, 420], [160, 420], [520, 410]];
  var EDGES = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [1, 6], [6, 7], [2, 7], [7, 8], [3, 8], [8, 4], [7, 9], [6, 10], [9, 10], [8, 11], [9, 11], [5, 10]];

  // toy fractional solution: 5 users x 3 coupons, each row sums to at most 1
  var Y = [[0, 0.2, 0.7], [0.5, 0.3, 0], [0, 0, 0.4], [0.8, 0, 0], [0.1, 0.6, 0.2]];
  var PICK = [2, 0, -1, 0, 1];   // one rounding outcome (column per user; -1 = no coupon)

  function beta(e, n) { return (1 - e) / (1 + e) * (1 - Math.exp(-(1 + 2 * e * n / (1 + e)))) * (1 - e) / (1 + (2 * n + 1) * e); }

  function network(g) {
    EDGES.forEach(function (e) {
      el('line', { x1: NODES[e[0]][0], y1: NODES[e[0]][1], x2: NODES[e[1]][0], y2: NODES[e[1]][1], stroke: C.gray, 'stroke-width': 2 }, g);
    });
    return NODES.map(function (p) { return el('circle', { cx: p[0], cy: p[1], r: 15, fill: '#fff', stroke: C.muted, 'stroke-width': 2 }, g); });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: classic IM; chosen seeds are surely activated and spread =====
    var g1 = S.g[0];
    t2(g1, 70, 70, 'ソーシャルネットワーク上の利用者', '', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.n1 = network(g1);
    S.seeds1 = [0, 7];
    S.spread1 = [[1, 5], [2, 6, 9, 8]];
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 130, '従来の影響最大化', '', { 'font-size': 18, 'font-weight': 650, fill: C.a });
    t2(p1, PX, 176, '選んだ利用者は', '', { 'font-size': 17, fill: C.ink });
    t2(p1, PX, 202, '必ずシードになる。', '', { 'font-size': 17, fill: C.ink });
    t2(p1, PX, 254, '波及の関数は', '', { 'font-size': 17, fill: C.ink });
    t2(p1, PX, 280, '劣モジュラと仮定する。', '', { 'font-size': 17, fill: C.ink });
    t2(g1, 940, 520, '模式図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 2: coupons with values; adoption is probabilistic =====
    var g2 = S.g[1];
    t2(g2, 70, 70, '額の違うクーポンを渡す', '', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    network(g2);
    S.cp2 = [[0, '1', 0.35], [3, '2', 0.6], [7, '3', 0.85]].map(function (c, i) {
      var p = NODES[c[0]], o = { t0: 9 + i * 1.2, p: c[2], x: p[0], y: p[1], g: el('g', {}, g2) };
      el('rect', { x: p[0] - 52, y: p[1] - 50, width: 42, height: 26, rx: 4, fill: '#fff', stroke: C.b, 'stroke-width': 1.8 }, o.g);
      txt(o.g, p[0] - 31, p[1] - 31, m('d') + sub(c[1]), { 'font-size': 16, fill: C.b, 'text-anchor': 'middle' });
      o.pie = el('path', { fill: C.b }, g2);
      o.lab = txt(g2, p[0] + 20, p[1] + 36, '', { 'font-size': 15, fill: C.b, 'font-weight': 600 });
      return o;
    });
    var th = NODES[9];
    S.th2 = el('g', {}, g2);
    el('circle', { cx: th[0], cy: th[1], r: 15, fill: '#fff', stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, S.th2);
    t2(S.th2, th[0] + 26, th[1] + 40, '友人の過半数が動いたときだけ動く', '', { 'font-size': 15, fill: C.ink });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 130, 'シードになる確率', '', { 'font-size': 17, fill: C.muted });
    txt(p2, PX, 190, m('p') + '<tspan font-size="26" dy="8">' + m('v') + '</tspan><tspan dy="-8">(</tspan>' + m('d') + ')', { 'font-size': 46, 'font-weight': 650, fill: C.b });
    t2(p2, PX, 240, '受け取った額 ' + m('d') + ' で変わる。', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 290, '破線の人がいると、波及は', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 314, '劣モジュラとは限らない。', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 364, '劣モジュラから ε だけ', '', { 'font-size': 16, fill: C.b, 'font-weight': 600 });
    t2(p2, PX, 388, 'ずれることを許す。', '', { 'font-size': 16, fill: C.b, 'font-weight': 600 });
    t2(g2, 940, 520, '模式図（額と確率は解説者が置いた例）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 3: continuous greedy on the user x coupon matrix, then rounding =====
    var g3 = S.g[2];
    t2(g3, 70, 70, '組 [' + m('v') + m('d') + '] を配る確率 ' + m('y') + sub('vd'), '', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    var X0 = 220, Y0 = 120, CW = 100, CH = 62;
    ['クーポン 1', 'クーポン 2', 'クーポン 3'].forEach(function (s, j) {
      t2(g3, X0 + j * CW + CW / 2 - 6, Y0 - 12, s, '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    });
    S.cells3 = [];
    Y.forEach(function (row, i) {
      t2(g3, X0 - 20, Y0 + i * CH + CH / 2 + 4, '利用者 ' + (i + 1), '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      row.forEach(function (v, j) {
        var x = X0 + j * CW, y = Y0 + i * CH, o = { v: v, x: x, y: y, pick: PICK[i] === j };
        o.box = el('rect', { x: x, y: y, width: CW - 12, height: CH - 10, rx: 5, fill: '#fff', stroke: C.hair, 'stroke-width': 1.5 }, g3);
        o.fill = el('rect', { x: x, y: y + CH - 10, width: CW - 12, height: 0, rx: 5, fill: C.bsoft }, g3);
        o.hl = el('rect', { x: x - 2, y: y - 2, width: CW - 8, height: CH - 6, rx: 6, fill: 'none', stroke: C.b, 'stroke-width': 3.5, opacity: 0 }, g3);
        o.val = txt(g3, x + (CW - 12) / 2, y + CH / 2 + 1, '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
        S.cells3.push(o);
      });
    });
    var p3 = el('g', {}, g3);
    S.tt3 = txt(p3, PX, 130, '', { 'font-size': 30, 'font-weight': 650, fill: C.ink });
    t2(p3, PX, 176, '各回、増分 ' + m('ω') + sub('vd') + ' を重みに', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX, 200, '線形計画を解き、δ ずつ足す。', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX, 250, '行の和 ≤ 1（1人1枚）', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX, 274, '期待費用 ≤ ' + m('B'), '', { 'font-size': 16, fill: C.ink });
    S.r3 = el('g', {}, p3);
    t2(S.r3, PX, 330, '丸め：1人に1枚以下', '', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    t2(S.r3, PX, 356, '（利用者 3 には配らない例）', '', { 'font-size': 15, fill: C.muted });
    t2(g3, 940, 520, '模式図（確率は解説者が置いた例）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 4: beta(eps, n) from the formula of Theorem 1 =====
    var g4 = S.g[3];
    t2(g4, 70, 70, '定理 1 の近似比 β（式から計算）', '', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    var L = 110, R = 600, T = 110, Bt = 440, LOG0 = -5, LOG1 = -1;
    function PXe(l) { return L + (l - LOG0) / (LOG1 - LOG0) * (R - L); }
    function PYb(b) { return Bt - b / 0.7 * (Bt - T); }
    [0, 0.2, 0.4, 0.6].forEach(function (v) {
      el('line', { x1: L, x2: R, y1: PYb(v), y2: PYb(v), stroke: C.hair, 'stroke-width': 1 }, g4);
      txt(g4, L - 10, PYb(v) + 5, v.toFixed(1), { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    });
    ['10⁻⁵', '10⁻⁴', '10⁻³', '10⁻²', '10⁻¹'].forEach(function (s, i) {
      txt(g4, PXe(-5 + i), Bt + 24, s, { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: L, x2: R, y1: Bt, y2: Bt, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: L, x2: L, y1: Bt, y2: T - 10, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: L, x2: R, y1: PYb(1 - 1 / Math.E), y2: PYb(1 - 1 / Math.E), stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '7 5' }, g4);
    t2(g4, R, PYb(1 - 1 / Math.E) - 10, '1 − 1/e', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
    t2(g4, R, Bt + 50, 'ずれの幅 ε（対数目盛）→', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
    var NS4 = [10, 100, 1000, 10000], COL = ['#93A9E8', '#5F7FE0', '#3B5FDC', C.b];
    S.curves4 = NS4.map(function (n, i) {
      var pts = [], k;
      for (k = 0; k <= 80; k++) { var l = LOG0 + (LOG1 - LOG0) * k / 80; pts.push([PXe(l), PYb(beta(Math.pow(10, l), n))]); }
      var o = { pts: pts, t0: 25 + i * 1.3, path: el('path', { fill: 'none', stroke: COL[i], 'stroke-width': 3 }, g4) };
      var cross = pts.filter(function (p) { return p[1] < PYb(0.3); }).pop() || pts[0];   // last point with beta > 0.3
      o.lab = txt(g4, cross[0] + 10, cross[1] + 4, m('n') + ' = ' + n.toLocaleString('en-US'), { 'font-size': 15, fill: COL[i], 'font-weight': 600 });
      return o;
    });
    var p4 = S.p4 = el('g', {}, g4);
    t2(p4, PX, 130, 'ε = 0 なら', '', { 'font-size': 16, fill: C.ink });
    txt(p4, PX, 180, '0.632', { 'font-size': 42, 'font-weight': 650, fill: C.b });
    t2(p4, PX, 206, '（1 − 1/e）', '', { 'font-size': 16, fill: C.ink });
    t2(p4, PX, 262, m('n') + ' = 1,000、ε = 0.001 で', '', { 'font-size': 16, fill: C.ink });
    t2(p4, PX, 288, 'β ≈ 0.316', '', { 'font-size': 18, 'font-weight': 600, fill: C.ink });
    t2(p4, PX, 336, '分母 1 + (2' + m('n') + ' + 1)ε に', '', { 'font-size': 16, fill: C.ink });
    t2(p4, PX, 360, '利用者数 ' + m('n') + ' が入る。', '', { 'font-size': 16, fill: C.ink });
    t2(g4, 940, 520, '定理 1 の式から解説者が計算（実験の結果ではない）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 5: title card =====
    var g5 = S.g[4];
    el('text', { x: 480, y: 150, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g5).textContent = 'ARXIV · 2018';
    el('text', { x: 480, y: 212, 'font-size': 32, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Toward Optimal Coupon Allocation in Social Networks:';
    el('text', { x: 480, y: 254, 'font-size': 32, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'An Approximate Submodular Optimization Approach';
    t2(g5, 480, 300, 'ソーシャルネットワークでの最適なクーポン配分に向けて', '', { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    t2(g5, 480, 350, 'Shaojie Tang（University of Texas at Dallas）', '', { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 408, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'arxiv.org/abs/1802.00526';
    t2(g5, 480, 470, '非公式の解説（著者によるものではありません）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    return S;
  }

  function pie(cx, cy, r, f) {
    if (f <= 0.001) return '';
    if (f >= 0.999) return 'M' + (cx - r) + ',' + cy + ' a' + r + ',' + r + ' 0 1,0 ' + 2 * r + ',0 a' + r + ',' + r + ' 0 1,0 ' + -2 * r + ',0 Z';
    var a = 2 * Math.PI * f, x = cx + r * Math.sin(a), y = cy - r * Math.cos(a);
    return 'M' + cx + ',' + cy + ' L' + cx + ',' + (cy - r) + ' A' + r + ',' + r + ' 0 ' + (f > 0.5 ? 1 : 0) + ',1 ' + x.toFixed(1) + ',' + y.toFixed(1) + ' Z';
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
    // scene 1: seeds turn orange, then the spread
    var s0 = seg(t, 1.2, 2), s1 = seg(t, 2.8, 3.6), s2 = seg(t, 4.2, 5);
    S.n1.forEach(function (c) { c.setAttribute('fill', '#fff'); c.setAttribute('stroke', C.muted); });
    S.seeds1.forEach(function (i) { S.n1[i].setAttribute('fill', H.mix('#FFFFFF', C.a, s0)); S.n1[i].setAttribute('stroke', s0 > 0.5 ? C.a : C.muted); });
    S.spread1[0].forEach(function (i) { S.n1[i].setAttribute('fill', H.mix('#FFFFFF', '#F4B48F', s1)); });
    S.spread1[1].forEach(function (i) { S.n1[i].setAttribute('fill', H.mix('#FFFFFF', '#F4B48F', s2)); });
    S.p1.setAttribute('opacity', seg(t, 5, 5.8));
    // scene 2: coupons appear, the adoption-probability pies fill
    S.cp2.forEach(function (o) {
      o.g.setAttribute('opacity', seg(t, o.t0, o.t0 + 0.5));
      var f = o.p * seg(t, o.t0 + 0.5, o.t0 + 1.5);
      o.pie.setAttribute('d', pie(o.x, o.y, 15, f));
      o.lab.innerHTML = f > 0 ? '確率 ' + f.toFixed(2) : '';
    });
    S.th2.setAttribute('opacity', seg(t, 12.6, 13.2));
    S.p2.setAttribute('opacity', seg(t, 10.5, 11.3));
    // scene 3: y(t) = t * (toy final y); then one rounding outcome
    var s = seg(t, 16.8, 21.4), r = seg(t, 21.8, 22.6);
    S.tt3.innerHTML = m('t') + ' = ' + s.toFixed(2);
    S.cells3.forEach(function (o) {
      var h = (62 - 10) * o.v * s;
      o.fill.setAttribute('y', o.y + 62 - 10 - h); o.fill.setAttribute('height', h);
      o.val.textContent = (o.v * s).toFixed(2);
      o.hl.setAttribute('opacity', o.pick ? r : 0);
      o.box.setAttribute('opacity', 1); o.fill.setAttribute('opacity', o.pick ? 1 : 1 - 0.6 * r);
      o.val.setAttribute('opacity', o.pick ? 1 : 1 - 0.6 * r);
    });
    S.r3.setAttribute('opacity', r);
    // scene 4: curves drawn from left to right in order of n
    S.curves4.forEach(function (o) {
      var k = Math.round(80 * seg(t, o.t0, o.t0 + 1.4)), d = '';
      for (var i = 0; i <= k; i++) d += (i ? 'L' : 'M') + o.pts[i][0].toFixed(1) + ',' + o.pts[i][1].toFixed(1);
      o.path.setAttribute('d', k > 0 ? d : '');
      o.lab.setAttribute('opacity', seg(t, o.t0 + 1.2, o.t0 + 1.6));
    });
    S.p4.setAttribute('opacity', seg(t, 30, 30.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31.5 });
})();
