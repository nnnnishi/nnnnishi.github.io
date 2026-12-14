// ---- shared helpers for the reciprocal-rec explainer teasers (Japanese-only pages) ----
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
  // paired horizontal bars (orange vs blue) on a common linear axis
  // o: {x0, x1, v0, v1, y0, rowH, rows:[{label, a, b, la, lb}], t0, dt, ticks:[..], fmt}
  function pairs(g, o) {
    var sc = function (v) { return o.x0 + (v - o.v0) / (o.v1 - o.v0) * (o.x1 - o.x0); };
    var yEnd = o.y0 + o.rows.length * o.rowH;
    (o.ticks || []).forEach(function (v) {
      el('line', { x1: sc(v), x2: sc(v), y1: o.y0 - 8, y2: yEnd, stroke: C.hair, 'stroke-width': 1 }, g);
      el('text', { x: sc(v), y: yEnd + 22, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.fmt ? o.fmt(v) : String(v);
    });
    el('line', { x1: o.x0, x2: o.x0, y1: o.y0 - 8, y2: yEnd, stroke: C.ink, 'stroke-width': 1.5 }, g);
    var items = [];
    o.rows.forEach(function (r, i) {
      var y = o.y0 + i * o.rowH, bh = (o.rowH - 14) / 2;
      T(g, o.x0 - 12, y + bh + 6, r.label, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      [['a', C.a, 0], ['b', C.b, 1]].forEach(function (k) {
        if (r[k[0]] == null) return;
        var rect = el('rect', { x: o.x0, y: y + k[2] * (bh + 2), width: 0, height: bh, fill: k[1] }, g);
        var lab = el('text', { x: sc(r[k[0]]) + 6, y: y + k[2] * (bh + 2) + bh - 3, 'font-size': 14, 'font-weight': 600, fill: k[1] }, g);
        lab.textContent = r['l' + k[0]] || String(r[k[0]]);
        items.push({ rect: rect, lab: lab, w: sc(r[k[0]]) - o.x0, t0: o.t0 + i * (o.dt || 0.5) + k[2] * 0.25 });
      });
    });
    return items;
  }
  function renderBars(items, t) {
    items.forEach(function (b) {
      b.rect.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.7))));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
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
    el('text', { x: 480, y: 170, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g).textContent = o.venue;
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
  // a small binary tree drawn from a nested spec: {l:'B', y:[..], n:[..]} or {leaf:'1'}
  // returns {g, nodes:[{el, depth}], edges:[...]} ; dx halves per level
  function tree(g, spec, x, y, dx, dy, color) {
    var out = { nodes: [], edges: [] };
    (function rec(s, x, y, dx, d) {
      if (s.leaf != null) {
        var r = el('rect', { x: x - 20, y: y - 16, width: 40, height: 32, rx: 6, fill: '#fff', stroke: color, 'stroke-width': 1.8 }, g);
        var tx = el('text', { x: x, y: y + 6, 'font-size': 16, 'text-anchor': 'middle', fill: C.ink }, g); tx.textContent = s.leaf;
        out.nodes.push({ el: r, tx: tx, d: d, leaf: true });
        return;
      }
      [[s.yes, -1, '1'], [s.no, 1, '0']].forEach(function (c) {
        var e = el('line', { x1: x, y1: y + 18, x2: x + c[1] * dx, y2: y + dy - 18, stroke: color, 'stroke-width': 1.8 }, g);
        var lb = el('text', { x: x + c[1] * dx / 2 + c[1] * 10, y: y + dy / 2 + 4, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g); lb.textContent = c[2];
        out.edges.push({ el: e, lb: lb, d: d });
        rec(c[0], x + c[1] * dx, y + dy, dx / 2, d + 1);
      });
      var ci = el('circle', { cx: x, cy: y, r: 20, fill: color }, g);
      var tx = el('text', { x: x, y: y + 6, 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle', fill: '#fff' }, g); tx.textContent = s.l;
      out.nodes.push({ el: ci, tx: tx, d: d });
    })(spec, x, y, dx, 0);
    return out;
  }
  return { T: T, panel: panel, pairs: pairs, renderBars: renderBars, title: title, note: note, fades: fades, tree: tree };
})();
// =====================================================================
// teaser-scenes.js — R. Johari, V. Kamble, Y. Kanoria, Matching While Learning (Operations Research 2021).
// Unofficial explainer.
// Scene 1: workers of unknown type and limited jobs (模式図).
// Scene 2: the example of Section 4.1: payoff matrix A and shadow prices p* = (0, 0.2, 0) (exact values, Eq. 35).
// Scene 3: one worker's lifetime split into guessing / confirmation / exploitation; the log-odds path is a 模式図.
// Scene 4: average performance ratios over 350 instances (legends of Figure 6, arXiv v7).
// Scene 5: title card. The regret statements are Theorem 1.
// Colours: orange = price-adjusted Thompson sampling (PA-TS) and wasted exploration; blue = DEEM / DEEM+.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '新しく来た働き手の種類は分からない。試すために仕事を使うと、その仕事はほかの人に回らない。', en: '' },
    { ja: '容量の制約の<span class="B">影の価格</span>を報酬から引く。足りないデザインの仕事は 0.2 だけ割り引いて考える。', en: '' },
    { ja: '働き手ごとに推測、確認、活用の順に進む。確認では学習 1 単位あたりの後悔が最小の仕事を選ぶ。', en: '' },
    { ja: '350 例のシミュレーションで、DEEM+ は<span class="A">価格で調整したトンプソン抽出</span>より高い性能比だった。', en: '' },
    { ja: '後悔は下限 C log N / N に一致する。容量のある市場で学びながらマッチングする研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: unknown workers, limited jobs =====
    var g1 = S.g[0];
    T(g1, 80, 80, '働き手（種類は未知）', { 'font-size': 15, fill: C.muted });
    T(g1, 380, 80, '仕事（種類ごとに数が限られる）', { 'font-size': 15, fill: C.muted });
    S.w1 = [];
    for (var i = 0; i < 6; i++) {
      var wg = el('g', {}, g1), y = 120 + i * 56;
      el('circle', { cx: 120, cy: y, r: 20, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, wg);
      T(wg, 120, y + 6, '?', { 'font-size': 18, 'font-weight': 650, 'text-anchor': 'middle', fill: C.ink });
      S.w1.push({ g: wg, t0: 0.6 + i * 0.25 });
    }
    var jobs = [['プログラミング', 4], ['デザイン', 2], ['混合', 3]];
    S.j1 = jobs.map(function (jb, k) {
      var jg = el('g', {}, g1), y = 130 + k * 100;
      T(jg, 380, y + 6, jb[0], { 'font-size': 15, fill: C.ink });
      for (var n = 0; n < jb[1]; n++) el('rect', { x: 500 + n * 30, y: y - 12, width: 22, height: 22, rx: 4, fill: k === 1 ? C.a : C.b, 'fill-opacity': 0.85 }, jg);
      return { g: jg, t0: 2.2 + k * 0.4 };
    });
    S.arrow1 = el('g', {}, g1);
    el('path', { d: 'M 150 232 C 260 232 300 232 372 232', fill: 'none', stroke: C.a, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }, S.arrow1);
    T(S.arrow1, 260, 220, '試しに割り当てる', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX + 20, 140, '学ぶことの費用', C.a, [['結果（成功か失敗か）を見て', 15], ['種類を学ぶ', 15], null, ['足りない種類の仕事を', 15, C.muted], ['試しに使うと、', 15, C.muted], ['ほかの人に回らない', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: payoff matrix and shadow prices =====
    var g2 = S.g[1];
    var rows = ['プログラミングだけ', 'デザインだけ', '両方できる'], cols = ['プログラミング', 'デザイン', '混合'];
    var A = [[0.5, 0.2, 0.1], [0.3, 0.8, 0.2], [0.5, 0.8, 0.6]], P = [0, 0.2, 0];
    var best = [[1, 0, 0], [0, 1, 0], [0, 1, 1]];
    var MX = 230, MY = 150, CW = 120, CH = 64;
    T(g2, 60, 80, '成功確率 A(i, j) と、影の価格を引いた値', { 'font-size': 15, fill: C.muted });
    cols.forEach(function (c, j) { T(g2, MX + j * CW + CW / 2, MY - 20, c, { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink }); });
    S.price2 = el('g', {}, g2);
    P.forEach(function (p, j) {
      T(S.price2, MX + j * CW + CW / 2, MY + 3 * CH + 32, 'p* = ' + p.toFixed(1), { 'font-size': 15, 'font-weight': 600, 'text-anchor': 'middle', fill: p > 0 ? C.a : C.muted });
    });
    S.cells2 = [];
    rows.forEach(function (r, i) {
      T(g2, MX - 14, MY + i * CH + 38, r, { 'font-size': 15, 'text-anchor': 'end', fill: C.ink });
      A[i].forEach(function (a, j) {
        el('rect', { x: MX + j * CW + 6, y: MY + i * CH + 6, width: CW - 12, height: CH - 12, rx: 8, fill: C.panel }, g2);
        var hi = el('rect', { x: MX + j * CW + 6, y: MY + i * CH + 6, width: CW - 12, height: CH - 12, rx: 8, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, g2);
        var t1 = T(g2, MX + j * CW + CW / 2, MY + i * CH + 39, a.toFixed(1), { 'font-size': 17, 'text-anchor': 'middle', fill: C.ink });
        var adj = (a - P[j]);
        var t2 = T(g2, MX + j * CW + CW / 2, MY + i * CH + 39, adj.toFixed(1), { 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle', fill: best[i][j] ? C.b : C.ink });
        S.cells2.push({ hi: hi, t1: t1, t2: t2, best: best[i][j] });
      });
    });
    S.p2 = TZ.panel(g2, PX + 20, 150, '影の価格', C.b, [['デザインの仕事だけが', 15], ['使い切られるので p* = 0.2', 15], null, ['引いた値で最大の仕事に', 15, C.muted], ['回すのが種類ごとの最適', 15, C.muted]]);
    TZ.note(g2, '論文 4.1 節の例（式 35 の値）');

    // ===== scene 3: lifetime of one worker =====
    var g3 = S.g[2];
    var LX0 = 80, LX1 = 880, LY = 150;
    T(g3, LX0, 90, '働き手 1 人の生涯（N 期間）', { 'font-size': 15, fill: C.muted });
    var ph = [[0, 0.12, '推測', C.gray, '仕事を一様に選ぶ'], [0.12, 0.3, '確認', C.a, 'α(i) で選ぶ'], [0.3, 1, '活用', C.b, '確定した種類の最適な仕事']];
    S.ph3 = ph.map(function (p, k) {
      var g = el('g', {}, g3), x0 = LX0 + p[0] * (LX1 - LX0), x1 = LX0 + p[1] * (LX1 - LX0);
      el('rect', { x: x0, y: LY - 22, width: x1 - x0 - 3, height: 44, rx: 6, fill: p[3], 'fill-opacity': k === 0 ? 1 : 0.85 }, g);
      T(g, (x0 + x1) / 2, LY + 6, p[2], { 'font-size': 16, 'font-weight': 650, 'text-anchor': 'middle', fill: k === 0 ? C.ink : '#fff' });
      T(g, (x0 + x1) / 2 + (k === 0 ? -10 : 0), LY + 46, p[4], { 'font-size': 14, 'text-anchor': 'middle', fill: C.muted });
      return { g: g, t0: 16.6 + k * 0.9 };
    });
    // log posterior odds path
    var GX0 = 120, GX1 = 520, GY0 = 470, GY1 = 250;
    el('line', { x1: GX0, y1: GY0, x2: GX1, y2: GY0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: GX0, y1: GY0, x2: GX0, y2: GY1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, GX0 - 10, GY1 - 20, '事後の比の対数（MAP と他の種類）', { 'font-size': 14, fill: C.muted });
    T(g3, GX1, GY0 + 24, '割り当てた仕事の数', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var thr = [[0.42, 'log log N', C.gray], [0.85, 'log N', C.a]];
    thr.forEach(function (h) {
      var y = GY0 - h[0] * (GY0 - GY1);
      el('line', { x1: GX0, y1: y, x2: GX1, y2: y, stroke: h[2] === C.gray ? '#8A94A3' : h[2], 'stroke-width': 1.4, 'stroke-dasharray': '5 4' }, g3);
      T(g3, GX1 + 8, y + 5, h[1], { 'font-size': 14, fill: h[2] === C.gray ? C.muted : h[2] });
    });
    var d = '', rnd = H.rng(7), v = 0;
    for (var s = 0; s <= 40; s++) {
      var xx = GX0 + s / 40 * (GX1 - GX0);
      v = Math.min(0.95, Math.max(0, v + (s < 12 ? 0.035 : 0.022) + (rnd() - 0.5) * 0.05));
      d += (s ? 'L' : 'M') + xx.toFixed(1) + ' ' + (GY0 - v * (GY0 - GY1)).toFixed(1);
    }
    S.path3 = el('path', { d: d, fill: 'none', stroke: C.ink, 'stroke-width': 2.4 }, g3);
    S.path3.setAttribute('stroke-dasharray', 800);
    S.p3 = TZ.panel(g3, PX - 20, 290, '学習 1 単位あたりの後悔', C.a, [['損をしてでも見分ける必要が', 15], ['ある種類とは誤り 1/N まで、', 15], ['困らない種類とは 1/log N まで', 15], ['区別すれば足りる', 15]]);
    TZ.note(g3, '模式図（段階の長さと事後の比の動きは解説者が描いた例）');

    // ===== scene 4: performance ratios =====
    var g4 = S.g[3];
    T(g4, 60, 70, '350 例の平均の性能比（種類が既知のときの最適値 = 1）', { 'font-size': 15, fill: C.muted });
    S.bars4 = TZ.pairs(g4, {
      x0: 170, x1: 560, v0: 0.8, v1: 0.96, y0: 110, rowH: 82, t0: 24.6, dt: 0.6,
      ticks: [0.8, 0.85, 0.9, 0.95], fmt: function (v) { return v.toFixed(2); },
      rows: [
        { label: 'N = 10', a: 0.856, b: 0.877, la: '0.856', lb: '0.877' },
        { label: 'N = 20', a: 0.892, b: 0.916, la: '0.892', lb: '0.916' },
        { label: 'N = 30', a: 0.912, b: 0.933, la: '0.912', lb: '0.933' },
        { label: 'N = 40', a: 0.924, b: 0.943, la: '0.924', lb: '0.943' }
      ]
    });
    S.leg4 = el('g', {}, g4);
    el('rect', { x: PX + 20, y: 130, width: 18, height: 18, fill: C.a }, S.leg4);
    T(S.leg4, PX + 46, 145, 'PA-TS', { 'font-size': 15, fill: C.ink });
    el('rect', { x: PX + 20, y: 160, width: 18, height: 18, fill: C.b }, S.leg4);
    T(S.leg4, PX + 46, 175, 'DEEM+', { 'font-size': 15, fill: C.ink });
    S.p4 = TZ.panel(g4, PX + 20, 240, '', C.ink, [['PA-TS は役に立たなくなっても', 15], ['探索を続けてしまう', 15], null, ['N が大きいほど DEEM+ は', 15, C.b, 600], ['最適値に近づく', 15, C.b, 600]]);
    TZ.note(g4, '論文 Figure 6 の凡例の値（横軸は 0.8 から）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['後悔', '下限 C log N / N に一致'], ['シミュレーション（350 例）', 'DEEM+ が PA-TS を上回る']],
      venue: 'OPERATIONS RESEARCH 2021', title: ['Matching While Learning'], tsize: 34,
      sub: '学びながらマッチングする',
      authors: ['R. Johari, V. Kamble, Y. Kanoria'], url: 'doi.org/10.1287/opre.2020.2013'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.w1.forEach(function (w) { w.g.setAttribute('opacity', seg(t, w.t0, w.t0 + 0.5)); });
    S.j1.forEach(function (j) { j.g.setAttribute('opacity', seg(t, j.t0, j.t0 + 0.5)); });
    S.arrow1.setAttribute('opacity', seg(t, 3.8, 4.4));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    var k2 = seg(t, 11.0, 11.8);
    S.price2.setAttribute('opacity', seg(t, 10.0, 10.6));
    S.cells2.forEach(function (c) {
      c.t1.setAttribute('opacity', 1 - k2);
      c.t2.setAttribute('opacity', k2);
      c.hi.setAttribute('opacity', c.best ? seg(t, 12.2, 12.8) : 0);
    });
    S.p2.setAttribute('opacity', seg(t, 13.0, 13.8));
    S.ph3.forEach(function (p) { p.g.setAttribute('opacity', seg(t, p.t0, p.t0 + 0.6)); });
    S.path3.setAttribute('stroke-dashoffset', 800 * (1 - seg(t, 18.4, 21.0)));
    S.p3.setAttribute('opacity', seg(t, 20.4, 21.2));
    TZ.renderBars(S.bars4, t);
    S.leg4.setAttribute('opacity', seg(t, 24.4, 25.0));
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
