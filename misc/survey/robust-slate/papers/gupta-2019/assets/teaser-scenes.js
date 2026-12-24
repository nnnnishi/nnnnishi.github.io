// ---- shared helpers for the survey explainer teasers (Japanese-only pages) ----
window.TZ = (function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, attrs) { return H.t2(g, x, y, s, '', attrs || {}); }
  // explanation column: title + lines [[text, size?, fill?, weight?], ...]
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
  // title card: o = {cards:[[label, value]...], venue, title:[l1,l2], sub, authors:[..lines], url}
  function title(g, o) {
    var n = o.cards.length, w = 300, gap = 60, x = 480 - (n * w + (n - 1) * gap) / 2;
    o.cards.forEach(function (c, i) {
      var cx = x + i * (w + gap);
      el('rect', { x: cx, y: 40, width: w, height: 70, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 68, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 96, c[1], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 170, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 1.5 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 220 + i * 40, 'font-size': o.tsize || 32, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 220 + o.title.length * 40;
    T(g, 480, y + 2, o.sub, { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 50 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 60 + o.authors.length * 26 + 20, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
    T(g, 480, 512, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
  }
  function note(g, s) { return T(g, 940, 520, s, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }); }
  function fades(gs, B, t) {
    gs.forEach(function (g, i) {
      var a = B[i], b = B[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
  }
  return { T: T, panel: panel, title: title, note: note, fades: fades };
})();
// =====================================================================
// teaser-scenes.js — Gupta (Management Science 2019), near-optimal Bayesian ambiguity sets.
// Unofficial explainer. Scenes 1-3 are schematics: the posterior is drawn as a standard bivariate normal.
// Radii in scenes 2 and 3 are computed here: sqrt(chi2_{r,0.9}) and the 0.9 normal quantile.
// Scene 4: relative sizes for epsilon = 0.1 from the table in Figure 1 of the paper.
// Colours: orange = sets that must contain the true distribution; blue = the paper's sets.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg, T = TZ.T;
  var CAPTIONS = [
    { ja: '推定した分布には誤差がある。ありえる分布の集合を作り、その中の最悪の場合に備える。', en: '' },
    { ja: 'よく使われる集合は<span class="A">真の分布を高い確率で含む</span>。次元が増えるほど大きくなる。', en: '' },
    { ja: '制約を守りたいだけなら、<span class="B">どの向きの境界でも片側に 90% が入る</span>小さい集合で足りる。', en: '' },
    { ja: '最小の集合と比べると、<span class="B">論文の集合</span>は次元によらず定数倍に収まる。', en: '' },
    { ja: '小さい集合が守るのは、分布について凹な制約である。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40], PX = 690, CX = 330, CY = 285, R = 72, Z = 1.2816;
  var RAD = [[2, 2.15], [4, 2.79], [9, 3.83], [19, 5.22]];
  var RES = [['KL', 1.67, 'b'], ['χ²', 2.34, 'b'], ['d = 3', 1.95, 'a'], ['d = 5', 2.37, 'a'], ['d = 10', 3.12, 'a'], ['d = 20', 4.16, 'a']];
  var PTS = (function () {
    var r = H.rng(11), out = [];
    while (out.length < 170) {
      var u = Math.sqrt(-2 * Math.log(1 - r())), a = 2 * Math.PI * r();
      if (u < 2.85) out.push([u * Math.cos(a), u * Math.sin(a)]);
    }
    return out;
  })();
  function cloud(g) { return PTS.map(function (p) { return el('circle', { cx: CX + R * p[0], cy: CY - R * p[1], r: 3.6, fill: C.muted }, g); }); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g = S.g[0];
    S.set1 = el('path', { d: 'M185 275 C190 170 300 110 400 150 C500 190 500 330 430 400 C350 470 180 420 185 275 Z', fill: C.bsoft, stroke: C.b, 'stroke-width': 2.5 }, g);
    S.p1 = cloud(g);
    el('circle', { cx: CX, cy: CY, r: 9, fill: C.ink, stroke: '#fff', 'stroke-width': 2 }, g);
    S.x1 = el('g', {}, g);
    el('path', { d: 'M410 182 l16 16 m0 -16 l-16 16', stroke: C.b, 'stroke-width': 4, fill: 'none' }, S.x1);
    S.k1 = TZ.panel(g, PX, 140, '曖昧性集合', C.b, [['黒い点：推定した分布', 16], ['灰色の点：真の分布の', 16], ['候補（事後分布）', 16], ['× 印：最悪の分布', 16], null, ['集合が大きいほど慎重で', 16, C.muted], ['目的の値は悪くなる', 16, C.muted]]);
    TZ.note(g, '模式図');

    // ===== scene 2 =====
    g = S.g[1];
    S.c2 = el('circle', { cx: CX, cy: CY, r: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 3 }, g);
    S.p2 = cloud(g);
    T(g, PX - 40, 128, '90% を含む球の半径', { 'font-size': 18, 'font-weight': 650, fill: C.a });
    S.b2 = RAD.map(function (r, i) {
      var y = 160 + i * 58, q = el('g', {}, g);
      T(q, PX + 38, y + 23, r[0] + ' 次元', { 'font-size': 16, 'text-anchor': 'end', fill: C.ink });
      el('rect', { x: PX + 50, y: y, width: r[1] * 26, height: 34, rx: 3, fill: C.a }, q);
      T(q, PX + 60 + r[1] * 26, y + 23, r[1].toFixed(2), { 'font-size': 16, 'font-weight': 650, fill: C.a });
      return q;
    });
    T(g, PX - 40, 420, '標準正規分布の場合', { 'font-size': 15, fill: C.muted });
    TZ.note(g, '模式図。半径は解説者の計算');

    // ===== scene 3: a rotating half-plane =====
    g = S.g[2];
    var cp = el('clipPath', { id: 'gup-clip' }, g);
    el('rect', { x: 90, y: 60, width: 480, height: 450 }, cp);
    var w = el('g', { 'clip-path': 'url(#gup-clip)' }, g);
    S.h3 = el('g', {}, w);
    el('rect', { x: CX - 900, y: CY - 900, width: 900 + Z * R, height: 1800, fill: C.bsoft }, S.h3);
    el('line', { x1: CX + Z * R, x2: CX + Z * R, y1: CY - 900, y2: CY + 900, stroke: C.b, 'stroke-width': 3 }, S.h3);
    el('circle', { cx: CX, cy: CY, r: 2.146 * R, fill: 'none', stroke: C.a, 'stroke-width': 1.8, 'stroke-dasharray': '6 6' }, g);
    el('circle', { cx: CX, cy: CY, r: Z * R, fill: '#fff', 'fill-opacity': 0.75, stroke: C.b, 'stroke-width': 3 }, g);
    S.p3 = cloud(g);
    S.k3 = TZ.panel(g, PX, 150, '集合に接する境界', C.b, [['どの向きでも', 16], ['青い側に 90% が入る', 16], null, ['円の半径は 1.28', 16], ['円の中に入るのは 56%', 16], null, ['点線は 90% を含む円', 16, C.a], ['（半径 2.15）', 16, C.a]]);
    TZ.note(g, '模式図。半径と割合は解説者の計算');

    // ===== scene 4: Figure 1 table, epsilon = 0.1 =====
    g = S.g[3];
    var X0 = 160, U = 96, Y = function (i) { return 104 + i * 58 + (i > 1 ? 40 : 0); };
    T(g, X0, 86, '論文の集合（次元によらない）', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    T(g, X0, 242, '真の分布を含む集合（φ ダイバージェンス）', { 'font-size': 16, 'font-weight': 600, fill: C.a });
    S.b4 = RES.map(function (r, i) {
      var y = Y(i), col = r[2] === 'a' ? C.a : C.b;
      T(g, X0 - 14, y + 26, r[0], { 'font-size': 17, 'font-weight': 600, 'text-anchor': 'end', fill: C.ink });
      var bar = el('rect', { x: X0, y: y, width: 0, height: 38, rx: 3, fill: col }, g);
      var l = T(g, X0 + r[1] * U + 10, y + 26, r[1].toFixed(2), { 'font-size': 18, 'font-weight': 700, fill: col });
      return { bar: bar, w: r[1] * U, l: l };
    });
    [[98, 208], [254, Y(5) + 46]].forEach(function (v) { el('line', { x1: X0 + U, x2: X0 + U, y1: v[0], y2: v[1], stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '5 5' }, g); });
    T(g, X0 + U, Y(5) + 66, '最小の集合 = 1', { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
    S.k4 = TZ.panel(g, PX, 150, '最小の集合との比', C.ink, [['ε = 0.1 で、', 16], ['データが多いときの値', 16], null, ['d は分布がとる値の', 16, C.muted], ['種類の数', 16, C.muted]]);
    TZ.note(g, '論文の Figure 1 の表の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['小さくできる理由', '凹な制約だけを守る'], ['大きさ', '次元によらない定数倍']],
      venue: 'MANAGEMENT SCIENCE 2019', title: ['Near-Optimal Bayesian Ambiguity Sets', 'for Distributionally Robust Optimization'], tsize: 31,
      sub: '分布ロバスト最適化のための、最適に近いベイズの曖昧性集合', authors: ['Vishal Gupta'], url: 'doi.org/10.1287/mnsc.2018.3140'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1
    S.p1.forEach(function (c, i) { c.setAttribute('opacity', 0.75 * seg(t, 0.8 + i * 0.008, 1.2 + i * 0.008)); });
    S.set1.setAttribute('opacity', seg(t, 2.8, 3.6));
    S.x1.setAttribute('opacity', seg(t, 4.2, 4.8));
    S.k1.setAttribute('opacity', seg(t, 1.6, 2.4));
    // scene 2: the ball grows until it holds 90%
    var r2 = 2.146 * H.ease(seg(t, 9, 11.4));
    S.c2.setAttribute('r', Math.max(1, r2 * R));
    S.p2.forEach(function (c, i) { c.setAttribute('fill', Math.hypot(PTS[i][0], PTS[i][1]) <= r2 ? C.a : C.gray); });
    S.b2.forEach(function (q, i) { q.setAttribute('opacity', seg(t, 11.2 + i * 0.6, 11.7 + i * 0.6)); });
    // scene 3: direction of the boundary turns
    var a = -0.5 + 3.4 * H.ease(H.clamp((t - 17.5) / 5));
    S.h3.setAttribute('transform', 'rotate(' + (-a * 180 / Math.PI) + ' ' + CX + ' ' + CY + ')');
    S.p3.forEach(function (c, i) { c.setAttribute('fill', PTS[i][0] * Math.cos(a) + PTS[i][1] * Math.sin(a) <= Z ? C.b : C.gray); });
    S.k3.setAttribute('opacity', seg(t, 17, 17.8));
    // scene 4
    S.b4.forEach(function (b, i) { b.bar.setAttribute('width', b.w * H.ease(seg(t, 24.8 + i * 0.6, 25.6 + i * 0.6))); b.l.setAttribute('opacity', seg(t, 25.4 + i * 0.6, 25.8 + i * 0.6)); });
    S.k4.setAttribute('opacity', seg(t, 26, 26.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
