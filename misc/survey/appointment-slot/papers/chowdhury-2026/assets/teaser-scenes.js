// =====================================================================
// teaser-scenes.js — Pratik Chowdhury, Optimal Deterministic Matching of Reusable Resources
// (arXiv 2612.01684v1, 2026). Unofficial explainer.
// Scenes 1-3 are schematics with an explainer-chosen resource of c = 3 units and r = 1 (labelled 模式図);
// the discounted weights in scene 3 are computed from the paper's psi_c(n) = (1 + 1/c)^(n - c).
// Scene 4 uses only guarantees stated in the paper's text and Table 1: greedy 1/2, periodic reranking 0.5893,
// reranking with the optimal gain 0.5994, alpha_c for c = 2, 4, 10 (Section 4.3), and the bound 1 - 1/e.
// Colours: orange = earlier results; blue = this paper's results.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, attrs) { return H.t2(g, x, y, s, '', attrs || {}); }
  function panel(g, x, y, title, color, lines) {
    var p = el('g', {}, g), yy = y;
    if (title) { T(p, x, yy, title, { 'font-size': 18, 'font-weight': 650, fill: color || C.ink }); yy += 44; }
    lines.forEach(function (l) {
      if (l === null) { yy += 22; return; }
      if (typeof l === 'string') l = [l];
      T(p, x, yy, l[0], { 'font-size': l[1] || 16, fill: l[2] || C.ink, 'font-weight': l[3] || 400 });
      yy += (l[1] || 16) + 10;
    });
    return p;
  }
  function note(g, s) { return T(g, 940, 520, s, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }); }

  var CAPTIONS = [
    { ja: '資源を c 個の玉が入った壺とみなす。取り出した玉は一定時間 l のあと戻ってくる。', en: '' },
    { ja: '単位は戻ってまた引かれるので、使用中の単位を水準 0 で数える<span class="A">素朴な解析</span>は 1/2 止まりだった。', en: '' },
    { ja: '<span class="B">Urn-Balance</span> は使用中の単位が多い資源ほど重みを割り引き、割り引いた重みが最大の資源に割り当てる。', en: '' },
    { ja: '最小在庫 c に対し <span class="B">1−(1+1/c)<sup>−c</sup></span> を達成し、決定的なアルゴリズムではこれが最良である。', en: '' },
    { ja: '在庫が少ない再利用資源で、決定的なアルゴリズムの最良の競争比を確定させた研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 660;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: three units, each busy for a fixed duration l =====
    var g1 = S.g[0];
    T(g1, 70, 70, '資源 i の 3 単位と、その利用（利用時間は一定の l）', { 'font-size': 15, fill: C.muted });
    var X0 = 160, X1 = 590;
    for (var k = 0; k < 3; k++) {
      var y = 110 + k * 70;
      T(g1, X0 - 14, y + 26, '単位 ' + (k + 1), { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      el('rect', { x: X0, y: y + 6, width: X1 - X0, height: 30, rx: 4, fill: C.panel }, g1);
    }
    el('line', { x1: X0, x2: X1 + 10, y1: 340, y2: 340, stroke: C.ink, 'stroke-width': 1.4 }, g1);
    T(g1, X1 + 14, 345, '時間', { 'font-size': 14, fill: C.muted });
    var L = 0.33;
    var uses = [[0, 0.04], [1, 0.12], [2, 0.22], [0, 0.40], [1, 0.50], [2, 0.60]];
    S.u1 = uses.map(function (u, i) {
      var x0 = X0 + u[1] * (X1 - X0), w = L * (X1 - X0), y = 110 + u[0] * 70;
      var r = el('rect', { x: x0, y: y + 6, width: 0, height: 30, rx: 4, fill: C.gray }, g1);
      var a = el('line', { x1: x0, x2: x0, y1: 100, y2: 340, stroke: C.ink, 'stroke-width': 1, 'stroke-dasharray': '3 4' }, g1);
      return { r: r, a: a, w: w, t0: 1.0 + i * 0.6 };
    });
    // the duration l, drawn under the first use
    S.lmark = el('g', {}, g1);
    var lx0 = X0 + 0.04 * (X1 - X0), lx1 = lx0 + L * (X1 - X0);
    el('line', { x1: lx0, x2: lx1, y1: 372, y2: 372, stroke: C.ink, 'stroke-width': 1.5 }, S.lmark);
    el('line', { x1: lx0, x2: lx0, y1: 364, y2: 380, stroke: C.ink, 'stroke-width': 1.5 }, S.lmark);
    el('line', { x1: lx1, x2: lx1, y1: 364, y2: 380, stroke: C.ink, 'stroke-width': 1.5 }, S.lmark);
    T(S.lmark, (lx0 + lx1) / 2, 400, 'l', { 'font-size': 17, fill: C.ink, 'text-anchor': 'middle', 'font-style': 'italic' });
    T(g1, X0, 440, '点線：要求が来た時刻（順番は敵が決める）', { 'font-size': 14, fill: C.muted });
    S.p1 = panel(g1, PX, 120, '再利用資源を壺とみなす', C.ink, [['在庫 c 個 = 玉 c 個', 16], ['割り当て = 玉を取り出す', 16], ['玉は l ステップ後に戻る', 16], null, ['取り出されている玉の数', 15, C.muted], ['n を壺の水準と呼ぶ', 15, C.muted]]);
    note(g1, '模式図（c = 3 は解説者が置いた例）');

    // ===== scene 2: naive accounting gives 1/2 =====
    var g2 = S.g[1];
    T(g2, 70, 90, '要求が来たとき使用中の 3 単位', { 'font-size': 16, fill: C.ink });
    S.n2 = [0, 1, 2].map(function (k) {
      var x = 90 + k * 160;
      var gg = el('g', {}, g2);
      el('rect', { x: x, y: 115, width: 130, height: 48, rx: 8, fill: C.gray }, gg);
      T(gg, x + 65, 146, '単位 ' + (k + 1), { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
      T(gg, x + 65, 190, '水準 0 と数える', { 'font-size': 15, fill: C.a, 'text-anchor': 'middle', 'font-weight': 600 });
      return gg;
    });
    S.big2 = el('text', { x: 300, y: 350, 'font-size': 110, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' }, g2);
    S.big2.textContent = '1/2';
    T(g2, 300, 400, 'この数え方で示せる競争比（どの c でも）', { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' });
    S.p2 = panel(g2, PX, 140, '水準が上下する', C.a, [['単位が戻ると水準が下がり、', 15], ['敵は低い水準で', 15], ['引き直させられる', 15], null, ['工夫しないと貪欲法と', 15, C.muted], ['同じ 1/2 にとどまる', 15, C.muted]]);
    note(g2, '論文 Remark 8 の内容を模式化');

    // ===== scene 3: urn level and discounted weight =====
    var g3 = S.g[2];
    T(g3, 70, 76, '在庫 c = 3 の資源（r = 1）', { 'font-size': 15, fill: C.muted });
    // urn
    el('path', { d: 'M 90 110 L 90 330 Q 90 350 110 350 L 230 350 Q 250 350 250 330 L 250 110', fill: 'none', stroke: C.b, 'stroke-width': 2.2 }, g3);
    S.balls3 = [0, 1, 2].map(function (k) {
      var c = el('circle', { cx: 170, cy: 310 - k * 70, r: 26, fill: C.b }, g3);
      return c;
    });
    T(g3, 170, 385, '壺の中の玉 = 空いている単位', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, 290, 120, '水準 n（使用中の単位数）', { 'font-size': 15, fill: C.ink });
    S.n3 = el('text', { x: 290, y: 160, 'font-size': 28, 'font-weight': 700, fill: C.b }, g3);
    T(g3, 290, 215, '割り引いた重み r(1 − ψ(n))', { 'font-size': 15, fill: C.ink });
    el('rect', { x: 290, y: 232, width: 300, height: 26, rx: 4, fill: C.panel }, g3);
    S.bar3 = el('rect', { x: 290, y: 232, width: 0, height: 26, rx: 4, fill: C.b }, g3);
    S.val3 = el('text', { x: 290, y: 290, 'font-size': 15, fill: C.b, 'font-weight': 600 }, g3);
    S.ev3 = el('text', { x: 290, y: 330, 'font-size': 15, fill: C.muted }, g3);
    T(g3, 290, 372, 'ψ(n) = (1 + 1/c)^(n − c)', { 'font-size': 15, fill: C.ink });
    S.p3 = panel(g3, PX, 140, 'Urn-Balance', C.b, [['使用中の単位が多いほど', 15], ['重みを割り引く', 15], null, ['解析では使用中の単位を', 15, C.muted], ['引いた順に水準 0, 1, 2 以上', 15, C.muted], ['として数えられる', 15, C.muted]]);
    note(g3, '模式図（値は論文の ψ の式から計算）');

    // ===== scene 4: guarantees as a dot plot =====
    var g4 = S.g[3];
    T(g4, 70, 64, '証明された競争比', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var DX0 = 400, DX1 = 880, V0 = 0.48, V1 = 0.65;
    function sx(v) { return DX0 + (v - V0) / (V1 - V0) * (DX1 - DX0); }
    var Y0 = 100, YH = 52, NR = 6;
    [0.5, 0.55, 0.6, 0.65].forEach(function (v) {
      el('line', { x1: sx(v), x2: sx(v), y1: Y0 - 10, y2: Y0 + NR * YH, stroke: C.hair }, g4);
      el('text', { x: sx(v), y: Y0 + NR * YH + 24, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g4).textContent = v.toFixed(2);
    });
    S.ub4 = el('g', {}, g4);
    var ub = 1 - 1 / Math.E;
    el('line', { x1: sx(ub), x2: sx(ub), y1: Y0 - 10, y2: Y0 + NR * YH, stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' }, S.ub4);
    T(S.ub4, sx(ub), Y0 - 18, '1 − 1/e ≈ 0.632（上限）', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    var rows = [
      ['貪欲法', 0.5, '0.5', C.a],
      ['周期的再順位付け（Delong ら）', 0.5893, '0.5893', C.a],
      ['再順位付け＋最適な利得 g*', 0.5994, '0.5994', C.b],
      ['Urn-Balance、c = 2', 0.5556, '0.5556', C.b],
      ['Urn-Balance、c = 4', 0.5904, '0.5904', C.b],
      ['Urn-Balance、c = 10', 0.6145, '0.6145', C.b]
    ];
    S.dots4 = rows.map(function (r, i) {
      var y = Y0 + i * YH + YH / 2;
      var gg = el('g', {}, g4);
      T(gg, DX0 - 16, y + 5, r[0], { 'font-size': 15, fill: r[3], 'text-anchor': 'end' });
      el('line', { x1: DX0, x2: sx(r[1]), y1: y, y2: y, stroke: r[3], 'stroke-width': 1.5, opacity: 0.35 }, gg);
      el('circle', { cx: sx(r[1]), cy: y, r: 8, fill: r[3] }, gg);
      var lab = el('text', { x: sx(r[1]) + (i === 5 ? -14 : 14), y: y + 5, 'font-size': 14, 'font-weight': 650, fill: r[3], 'text-anchor': i === 5 ? 'end' : 'start' }, gg);
      lab.textContent = r[2];
      return { g: gg, t0: 24.6 + i * 0.9 };
    });
    note(g4, '論文の本文と Table 1 の値から作図（横軸は 0.48 から）');

    // ===== scene 5: title card =====
    var g5 = S.g[4];
    [['決定的で最良', '1 − (1 + 1/c)^(−c)'], ['再順位付けの解析の上限', '0.5994']].forEach(function (c, i) {
      var cx = 480 - 330 + i * 360, w = 300;
      el('rect', { x: cx, y: 40, width: w, height: 70, rx: 12, fill: C.bsoft }, g5);
      T(g5, cx + w / 2, 68, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g5, cx + w / 2, 96, c[1], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 170, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g5).textContent = 'ARXIV 2026';
    ['Optimal Deterministic Matching', 'of Reusable Resources'].forEach(function (l, i) {
      el('text', { x: 480, y: 222 + i * 42, 'font-size': 32, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = l;
    });
    T(g5, 480, 310, '再利用資源の決定的なオンラインマッチングで最適な競争比', { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 358, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Pratik Chowdhury';
    el('text', { x: 480, y: 404, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'arxiv.org/abs/2612.01684';
    T(g5, 480, 512, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    return S;
  }

  // scene 3: level n over time (c = 3, r = 1); weights 1 - (4/3)^(n-3)
  var NSTEPS = [[16.0, 0, '3 単位とも空いている'], [17.4, 1, '1 単位を割り当てた'], [18.6, 2, 'もう 1 単位を割り当てた'], [19.8, 3, '3 単位とも使用中'], [21.4, 1, '2 単位が戻った']];
  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
    // scene 1
    S.u1.forEach(function (u) {
      u.a.setAttribute('opacity', seg(t, u.t0 - 0.3, u.t0));
      u.r.setAttribute('width', u.w * seg(t, u.t0, u.t0 + 0.8));
    });
    S.lmark.setAttribute('opacity', seg(t, 2.2, 2.8));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    // scene 2
    S.n2.forEach(function (g, k) { g.setAttribute('opacity', seg(t, 8.6 + k * 0.5, 9.1 + k * 0.5)); });
    S.big2.setAttribute('opacity', seg(t, 10.6, 11.4));
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));
    // scene 3
    var st = NSTEPS[0];
    NSTEPS.forEach(function (s) { if (t >= s[0]) st = s; });
    var n = st[1];
    S.balls3.forEach(function (b, k) {
      var inUrn = k < 3 - n;
      b.setAttribute('fill', inUrn ? C.b : '#fff');
      b.setAttribute('stroke', inUrn ? C.b : C.gray);
      b.setAttribute('stroke-width', 2);
      b.setAttribute('stroke-dasharray', inUrn ? '' : '4 4');
    });
    S.n3.textContent = 'n = ' + n;
    if (n < 3) {
      var w = 1 - Math.pow(4 / 3, n - 3);
      S.bar3.setAttribute('width', 300 * w);
      S.val3.textContent = '1 − (4/3)^(' + (n - 3) + ') ≈ ' + w.toFixed(3);
    } else {
      S.bar3.setAttribute('width', 0);
      S.val3.textContent = '空きなし（割り当てない）';
    }
    S.ev3.textContent = st[2];
    S.p3.setAttribute('opacity', seg(t, 18.0, 18.8));
    // scene 4
    S.ub4.setAttribute('opacity', seg(t, 24.2, 24.8));
    S.dots4.forEach(function (d) { d.g.setAttribute('opacity', seg(t, d.t0, d.t0 + 0.6)); });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
