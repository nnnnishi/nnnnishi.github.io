// =====================================================================
// teaser-scenes.js — Biggs & Perakis, Tight mixed-integer optimization formulations for prescriptive trees
// (Machine Learning 2025; arXiv 2302.14744v2), unofficial explainer. Player: ../../../assets/teaser-engine.js.
// Scene 1 follows Example 1 / Figure 2a of the paper (tree w<=5, w<=2; extreme point z=(0,.5,.5), x=.5).
// Scene 2 uses Table 2 (depth 8, 5 features, 8 trees: constraint counts).
// Scene 3 draws formulation (4) for the tree of Figure 1 with 0<=w<=3 (the bounds used in Example 4):
//   the box [sum_l b_l z_l, sum_l u_l z_l] for z moving between the leaves (labelled 模式図).
// Scene 4 uses Table 3 (depth 20; 16 trees mean solve time; 32 trees share unsolved in 1,800 s).
// Scene 5: guidance from Theorems 1 and 4 + title card.
// Colours: orange = existing formulations (Mišić, big-M, multilinear); blue = this paper's formulations.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '学習済みの木を MIO で表す<span class="A">既存の定式化</span>は、木が1本で特徴量が1つでも、LP 緩和に端数の端点が残る。', en: '' },
    { ja: '端点が整数になる<span class="A">既存の定式化</span>は制約が多すぎる。深さ8の木8本で 183 万本を超えるが、<span class="B">射影した定式化</span>は 88 本で済む。', en: '' },
    { ja: '<span class="B">射影した定式化</span>は入力を葉の上下限の z による重みつき和で挟む。木1本なら端点はすべて整数になる。', en: '' },
    { ja: '深さ20の木16本では、<span class="B">射影した定式化</span>が平均 103 秒で、<span class="A">Mišić</span> の 1,111 秒や <span class="A">big-M</span> の 628 秒より速かった。', en: '' },
    { ja: '木が少なければ<span class="B">射影した定式化</span>、特徴量が少なければ <span class="B">expset</span> が強くなりやすい。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 660;
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sub(s) { return '<tspan baseline-shift="sub" font-size="12">' + s + '</tspan>'; }

  // scene 3 geometry: leaves of the Figure 1 tree on [0,3]^2
  var LEAVES = [
    { b: [0, 0], u: [2, 2], name: 's' },   // L1: w1<=2, w2<=2
    { b: [0, 2], u: [2, 3], name: 's' },   // L2: w1<=2, w2>=2
    { b: [2, 0], u: [3, 3], name: 's' }    // L3: w1>=2
  ];
  var GX = 120, GY = 430, U = 100;          // origin (w=0) and pixels per unit
  function gx(v) { return GX + U * v; }
  function gy(v) { return GY - U * v; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: Example 1, Mišić's relaxation has a fractional extreme point =====
    var g1 = S.g[0];
    var N = { r: [300, 120], c: [180, 250], z3: [420, 250], z1: [110, 390], z2: [250, 390] };
    [['r', 'c'], ['r', 'z3'], ['c', 'z1'], ['c', 'z2']].forEach(function (e) {
      el('line', { x1: N[e[0]][0], y1: N[e[0]][1], x2: N[e[1]][0], y2: N[e[1]][1], stroke: C.gray, 'stroke-width': 3 }, g1);
    });
    ['r', 'c', 'z3', 'z1', 'z2'].forEach(function (k) {
      el('circle', { cx: N[k][0], cy: N[k][1], r: 16, fill: k.charAt(0) === 'z' ? '#fff' : C.panel, stroke: C.ink, 'stroke-width': 2 }, g1);
    });
    t2(g1, 300, 90, m('w') + ' ≤ 5', '', { 'font-size': 18, fill: C.ink, 'text-anchor': 'middle' });
    t2(g1, 180, 220, m('w') + ' ≤ 2', '', { 'font-size': 18, fill: C.ink, 'text-anchor': 'end' });
    t2(g1, 222, 180, m('x') + sub('11') + ' = 1', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    t2(g1, 378, 180, m('x') + sub('11') + ' = 0', '', { 'font-size': 15, fill: C.muted });
    t2(g1, 128, 320, m('x') + sub('12') + ' = 1', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    t2(g1, 232, 320, m('x') + sub('12') + ' = 0', '', { 'font-size': 15, fill: C.muted });
    [['z1', '1'], ['z2', '2'], ['z3', '3']].forEach(function (a) {
      t2(g1, N[a[0]][0], N[a[0]][1] + 42, m('z') + sub(a[1]), '', { 'font-size': 18, fill: C.ink, 'text-anchor': 'middle' });
    });
    S.v1 = [['z1', '0'], ['z2', '0.5'], ['z3', '0.5']].map(function (a) {
      return t2(g1, N[a[0]][0], N[a[0]][1] + 72, a[1], '', { 'font-size': 20, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    });
    S.x1 = t2(g1, 326, 127, m('x') + sub('11') + ' = 0.5', '', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    S.x2 = t2(g1, 206, 257, m('x') + sub('12') + ' = 0.5', '', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 130, 'Mišić（2020）の LP 緩和', '', { 'font-size': 18, 'font-weight': 650, fill: C.a });
    t2(p1, PX, 176, '端点 ' + m('z') + ' = (0, 0.5, 0.5)', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 202, m('x') + sub('11') + ' = ' + m('x') + sub('12') + ' = 0.5', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 240, '→ 整数でない端点がある', '', { 'font-size': 16, 'font-weight': 600, fill: C.a });
    t2(p1, PX, 296, 'big-M の定式化（Biggs ら', '', { 'font-size': 15, fill: C.muted });
    t2(p1, PX, 320, '2022）にも、同じ木で端数', '', { 'font-size': 15, fill: C.muted });
    t2(p1, PX, 344, 'の端点がある（Example 2）', '', { 'font-size': 15, fill: C.muted });
    t2(g1, 940, 520, '論文の Example 1・Figure 2(a) の木', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 2: constraint counts (Table 2, depth 8, 5 features, 8 trees) =====
    var g2 = S.g[1];
    var BX = 250, BW = 360;
    function lw(v) { return BW * (Math.log(v) / Math.LN10 - 1) / 6; }   // log axis 10 .. 10^7
    t2(g2, 70, 100, '制約の数（深さ8・特徴量5つ・木8本、対数軸）', '', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    [10, 1000, 100000, 10000000].forEach(function (v, i) {
      var x = BX + lw(v);
      el('line', { x1: x, x2: x, y1: 130, y2: 420, stroke: C.hair, 'stroke-width': 1 }, g2);
      t2(g2, x, 444, ['10', '10³', '10⁵', '10⁷'][i], '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    var bars = [['multilinear（Kim ら）', 1839109, 160, C.a, '1,839,109'], ['big-M', 9036, 230, C.a, '9,036'], ['Mišić', 4546, 300, C.a, '4,546'], ['射影（提案）', 88, 370, C.b, '88']];
    S.bars2 = bars.map(function (b, i) {
      t2(g2, BX - 14, b[2] + 6, b[0], '', { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
      var r = el('rect', { x: BX, y: b[2] - 17, width: 0, height: 34, fill: b[3] }, g2);
      var lab = t2(g2, BX + lw(b[1]) + 10, b[2] + 6, b[4], '', { 'font-size': 16, 'font-weight': 650, fill: b[3] });
      return { r: r, lab: lab, w: lw(b[1]), t0: 8.9 + i * 0.9 };
    });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX + 20, 150, 'Kim ら（2022）', '', { 'font-size': 18, 'font-weight': 650, fill: C.a });
    t2(p2, PX + 20, 194, '木1本なら ideal だが、', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX + 20, 220, '制約がおよそ Σ' + m('K') + sub('i') + '² 本', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX + 20, 274, 'ほかの定式化で約1秒の', '', { 'font-size': 15, fill: C.muted });
    t2(p2, PX + 20, 298, '問題が 30 分で解けない', '', { 'font-size': 15, fill: C.muted });
    t2(g2, 940, 520, '論文 Table 2 の数値から作図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 3: projected formulation (4) as a z-weighted box =====
    var g3 = S.g[2];
    el('line', { x1: gx(0), x2: gx(3.3), y1: gy(0), y2: gy(0), stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: gx(0), x2: gx(0), y1: gy(0), y2: gy(3.3), stroke: C.ink, 'stroke-width': 1.5 }, g3);
    t2(g3, gx(3.3) + 6, gy(0) + 6, m('w') + sub('1'), '', { 'font-size': 18, fill: C.ink });
    t2(g3, gx(0) - 8, gy(3.3) - 8, m('w') + sub('2'), '', { 'font-size': 18, fill: C.ink, 'text-anchor': 'middle' });
    [0, 2, 3].forEach(function (v) {
      t2(g3, gx(v), gy(0) + 24, String(v), '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
      if (v) t2(g3, gx(0) - 10, gy(v) + 5, String(v), '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    });
    S.leafR = LEAVES.map(function (L, i) {
      var r = el('rect', { x: gx(L.b[0]), y: gy(L.u[1]), width: U * (L.u[0] - L.b[0]), height: U * (L.u[1] - L.b[1]), fill: '#fff', stroke: C.gray, 'stroke-width': 2 }, g3);
      t2(g3, gx((L.b[0] + L.u[0]) / 2), gy((L.b[1] + L.u[1]) / 2) + 6, m('s') + sub(String(i + 1)), '', { 'font-size': 20, fill: C.muted, 'text-anchor': 'middle' });
      return r;
    });
    S.box = el('rect', { x: gx(0), y: gy(2), width: 200, height: 200, fill: C.b, 'fill-opacity': 0.16, stroke: C.b, 'stroke-width': 3.5 }, g3);
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX - 40, 110, '射影した定式化（式 4）', '', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    t2(p3, PX - 40, 152, 'Σ' + m('b') + sub('l') + m('z') + sub('l') + ' ≤ ' + m('w') + ' ≤ Σ' + m('u') + sub('l') + m('z') + sub('l'), '', { 'font-size': 18, fill: C.ink });
    t2(p3, PX - 40, 184, m('y') + ' = Σ' + m('s') + sub('l') + m('z') + sub('l') + ',  Σ' + m('z') + sub('l') + ' = 1', '', { 'font-size': 18, fill: C.ink });
    S.zt = t2(p3, PX - 40, 240, '', '', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    S.zn = t2(p3, PX - 40, 268, '', '', { 'font-size': 15, fill: C.muted });
    t2(p3, PX - 40, 320, '制約は 2' + m('d') + ' + 2 本', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX - 40, 348, '木1本なら ideal（定理1）', '', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    t2(g3, 940, 520, '模式図（論文 Figure 1 の木、0 ≤ w ≤ 3）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 4: mean solve time, 16 trees, depth 20 (Table 3) =====
    var g4 = S.g[3];
    var CX = 250, CW = 330, MAXT = 1800;
    function tw(v) { return CW * v / MAXT; }
    t2(g4, 70, 100, '深さ20の木16本：最適解までの平均時間', '', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('line', { x1: CX + CW, x2: CX + CW, y1: 125, y2: 420, stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, g4);
    t2(g4, CX + CW, 444, '制限 1,800 秒', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    var bars4 = [['射影（提案）', 103.30, 160, C.b, '103 秒'], ['elbow（提案）', 914.28, 230, C.b, '914 秒'], ['big-M', 628.49, 300, C.a, '628 秒'], ['Mišić', 1111.25, 370, C.a, '1,111 秒']];
    S.bars4 = bars4.map(function (b, i) {
      t2(g4, CX - 14, b[2] + 6, b[0], '', { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
      var r = el('rect', { x: CX, y: b[2] - 17, width: 0, height: 34, fill: b[3] }, g4);
      var lab = t2(g4, CX + tw(b[1]) + 10, b[2] + 6, b[4], '', { 'font-size': 16, 'font-weight': 650, fill: b[3] });
      return { r: r, lab: lab, w: tw(b[1]), t0: 24.8 + i * 0.7 };
    });
    var p4 = S.p4 = el('g', {}, g4);
    t2(p4, PX + 40, 150, '木32本で 1,800 秒', '', { 'font-size': 16, fill: C.ink });
    t2(p4, PX + 40, 174, '以内に解けなかった割合', '', { 'font-size': 16, fill: C.ink });
    t2(p4, PX + 40, 236, '32%', '', { 'font-size': 44, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 150, 236, '射影', '', { 'font-size': 16, fill: C.b });
    t2(p4, PX + 40, 300, '76%', '', { 'font-size': 44, 'font-weight': 700, fill: C.a });
    t2(p4, PX + 150, 300, 'Mišić', '', { 'font-size': 16, fill: C.a });
    t2(g4, 940, 520, '論文 Table 3 の数値から作図（合成データ、50 試行の平均）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 5: guidance + title card =====
    var g5 = S.g[4];
    el('rect', { x: 120, y: 40, width: 340, height: 84, rx: 12, fill: C.bsoft }, g5);
    t2(g5, 290, 72, '木が少なく特徴量が多い', '', { 'font-size': 16, fill: C.b, 'text-anchor': 'middle' });
    t2(g5, 290, 102, '射影（木1本で ideal）', '', { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    el('rect', { x: 500, y: 40, width: 340, height: 84, rx: 12, fill: C.bsoft }, g5);
    t2(g5, 670, 72, '木が多く特徴量が少ない', '', { 'font-size': 16, fill: C.b, 'text-anchor': 'middle' });
    t2(g5, 670, 102, 'expset（特徴量1つで ideal）', '', { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 180, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g5).textContent = 'MACHINE LEARNING 2025';
    el('text', { x: 480, y: 226, 'font-size': 32, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Tight Mixed-Integer Optimization';
    el('text', { x: 480, y: 266, 'font-size': 32, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Formulations for Prescriptive Trees';
    t2(g5, 480, 308, '処方に使う決定木のためのタイトな混合整数最適化の定式化', '', { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 358, 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Max Biggs, Georgia Perakis';
    el('text', { x: 480, y: 404, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'doi.org/10.1007/s10994-025-06771-8';
    t2(g5, 480, 466, '非公式の解説（著者によるものではありません）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    return S;
  }

  // z path for scene 3: leaf 1 -> leaf 2 -> leaf 3 (pure function of t)
  function zAt(t) {
    var a = seg(t, 17.6, 19.6), b = seg(t, 20.4, 22.4);
    var z = [1 - a, a - b, b];
    return z.map(function (v) { return Math.abs(v) < 1e-9 ? 0 : v; });
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
    // scene 1
    S.v1.forEach(function (v, i) { v.setAttribute('opacity', seg(t, 1.6 + 0.4 * i, 2.0 + 0.4 * i)); });
    S.x1.setAttribute('opacity', seg(t, 3.0, 3.4));
    S.x2.setAttribute('opacity', seg(t, 3.4, 3.8));
    S.p1.setAttribute('opacity', seg(t, 2.4, 3.2));
    // scene 2
    S.bars2.forEach(function (b) {
      var s = seg(t, b.t0, b.t0 + 0.9);
      b.r.setAttribute('width', b.w * s);
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.7, b.t0 + 1.1));
    });
    S.p2.setAttribute('opacity', seg(t, 11.6, 12.4));
    // scene 3
    var z = zAt(t), lo = [0, 0], hi = [0, 0];
    LEAVES.forEach(function (L, l) { for (var i = 0; i < 2; i++) { lo[i] += L.b[i] * z[l]; hi[i] += L.u[i] * z[l]; } });
    S.box.setAttribute('x', gx(lo[0])); S.box.setAttribute('y', gy(hi[1]));
    S.box.setAttribute('width', U * (hi[0] - lo[0])); S.box.setAttribute('height', U * (hi[1] - lo[1]));
    S.box.setAttribute('opacity', seg(t, 16.6, 17.2));
    S.leafR.forEach(function (r, l) { r.setAttribute('stroke', z[l] > 0.999 ? C.b : C.gray); });
    var frac = z.some(function (v) { return v > 0.001 && v < 0.999; });
    S.zt.querySelector('text').innerHTML = m('z') + ' = (' + z.map(function (v) { return v.toFixed(2); }).join(', ') + ')';
    S.zn.querySelector('text').textContent = frac ? '端数の z：葉の上下限を混ぜた範囲' : '整数の z：ちょうど1つの葉';
    S.p3.setAttribute('opacity', seg(t, 16.6, 17.4));
    // scene 4
    S.bars4.forEach(function (b) {
      var s = seg(t, b.t0, b.t0 + 0.9);
      b.r.setAttribute('width', b.w * s);
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.7, b.t0 + 1.1));
    });
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
