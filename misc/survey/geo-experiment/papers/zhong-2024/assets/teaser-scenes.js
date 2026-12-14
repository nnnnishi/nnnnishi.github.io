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
  // a row of slot cells (one resource's timeline). returns array of rects; fill set in render or here
  // o: {x, y, n, w, h, label, states:[0 free | 1 booked | 2 highlight-a | 3 highlight-b], gap}
  function slots(g, o) {
    var cells = [], gap = o.gap == null ? 3 : o.gap;
    if (o.label) T(g, o.x - 12, o.y + o.h / 2 + 6, o.label, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
    for (var k = 0; k < o.n; k++) {
      var s = o.states ? o.states[k] : 0;
      cells.push(el('rect', { x: o.x + k * o.w, y: o.y, width: o.w - gap, height: o.h, rx: 4,
        fill: s === 1 ? C.gray : s === 2 ? C.a : s === 3 ? C.b : '#fff', stroke: s ? 'none' : C.hair, 'stroke-width': 1.4 }, g));
    }
    return cells;
  }
  function fillOf(s) { return s === 1 ? C.gray : s === 2 ? C.a : s === 3 ? C.b : s === 4 ? '#FCEBDF' : s === 5 ? C.bsoft : '#fff'; }
  return { T: T, panel: panel, pairs: pairs, renderBars: renderBars, title: title, note: note, fades: fades, tree: tree, slots: slots, fillOf: fillOf };
})();
// =====================================================================
// teaser-scenes.js — Zhong, Cheung & Tan, Achieving the Pareto Frontier of Regret Minimization and
// Best Arm Identification in Multi-Armed Bandits (ICLR 2024; read as arXiv v3). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses Table H.3 of the paper
// (average regret, failure probability <= 1%, gamma = 9e-1 for BoBW, alpha = 3.0 for UCB-alpha).
// Colours: orange = algorithms tuned for only one objective / UCB-alpha; blue = BoBW-lil'UCB.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '後悔最小化は<span class="A">良い腕に寄せ</span>、最良腕識別は<span class="A">劣る腕も引いて見分ける</span>。', en: '' },
    { ja: '<span class="B">BoBW-lil\'UCB</span> は信頼半径を γ で伸縮させ、活用と探索の比重を変える。', en: '' },
    { ja: '誤り確率を e<sup>−φ</sup> まで下げると、後悔は φ に比例して増える。両方の最適は同時に取れない。', en: '' },
    { ja: '合成データでは、誤り 1% 以下のまま<span class="B">後悔が UCBα の半分以下</span>になる。', en: '' },
    { ja: '回数が決まった実験で、損失と識別のトレードオフを定量化する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 650;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: pull counts under RM vs BAI =====
    var g1 = S.g[0];
    var RM = [70, 10, 8, 7, 5], BAI = [26, 22, 20, 18, 14];
    S.b1 = [];
    [['後悔最小化（RM）', 90, RM, '試験中の損失は小さい', '劣る腕の比較は粗い'], ['最良腕識別（BAI）', 500, BAI, '最良の腕を確実に選べる', '試験中の損失は大きい']].forEach(function (row) {
      var x0 = row[1];
      T(g1, x0, 90, row[0], { 'font-size': 18, 'font-weight': 650, fill: C.ink });
      row[2].forEach(function (v, i) {
        var h = v * 3.2;
        var r = el('rect', { x: x0 + i * 66, y: 400 - h, width: 48, height: h, fill: i === 0 ? C.b : C.gray }, g1);
        T(g1, x0 + i * 66 + 24, 424, '腕' + (i + 1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
        S.b1.push({ r: r, h: h, y: 400, i: i });
      });
      el('line', { x1: x0 - 6, x2: x0 + 330, y1: 400, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g1);
      var lg = el('g', {}, g1);
      T(lg, x0, 462, row[3], { 'font-size': 15, fill: C.ink });
      T(lg, x0, 488, row[4], { 'font-size': 15, 'font-weight': 600, fill: C.a });
      S.b1.push({ lab: lg });
    });
    T(g1, 90, 130, '決まった回数 T の中で各腕を引いた回数', { 'font-size': 14, fill: C.muted });
    TZ.note(g1, '模式図（腕1 が最良）');

    // ===== scene 2: UCB = mean + radius, radius scaled by gamma =====
    var g2 = S.g[1];
    var MEAN = [0.62, 0.55, 0.50, 0.42], NPULL = [40, 12, 8, 5];
    var X0 = 120, Y0 = 430, SC = 380;
    el('line', { x1: X0 - 20, x2: X0 + 4 * 110, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    S.r2 = MEAN.map(function (m, i) {
      var x = X0 + i * 110 + 30;
      el('circle', { cx: x, cy: Y0 - m * SC * 0.6, r: 7, fill: C.ink }, g2);
      var bar = el('rect', { x: x - 14, y: 0, width: 28, height: 0, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, g2);
      g2.insertBefore(bar, g2.firstChild);
      var top = el('line', { x1: x - 18, x2: x + 18, y1: 0, y2: 0, stroke: C.b, 'stroke-width': 3 }, g2);
      T(g2, x, Y0 + 24, '腕' + (i + 1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      T(g2, x, Y0 + 44, 'N=' + NPULL[i], { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
      return { bar: bar, top: top, m: m, n: NPULL[i], x: x };
    });
    S.gl2 = el('text', { x: X0, y: 110, 'font-size': 22, 'font-weight': 650, fill: C.b }, g2);
    S.ph2 = el('text', { x: X0, y: 140, 'font-size': 15, fill: C.muted }, g2);
    S.p2 = TZ.panel(g2, PX, 170, 'BoBW-lil\'UCB(γ)', C.b, [['U = 標本平均 + 信頼半径', 15, C.ink, 600], null, ['γ 大：半径が縮む → 活用', 15], ['γ 小：半径が広がる → 探索', 15], null, ['T 回走って、標本平均が', 15, C.muted], ['最大の腕を出力する', 15, C.muted]]);
    TZ.note(g2, '模式図（黒丸 = 標本平均、枠 = 信頼半径）');

    // ===== scene 3: lower bound =====
    var g3 = S.g[2];
    var AX0 = 110, AX1 = 560, AY0 = 440, AY1 = 120;
    el('line', { x1: AX0, x2: AX1 + 30, y1: AY0, y2: AY0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: AX0, x2: AX0, y1: AY0, y2: AY1 - 20, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, AX1 + 30, AY0 + 52, '誤り確率の指数 φ（e ≈ e^−φ）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g3, AX0 - 10, AY1 - 34, '後悔 R', { 'font-size': 15, fill: C.muted });
    T(g3, AX0 + 20, AY0 + 30, 'log T', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, AX1, AY0 + 24, '∝ T', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.inf3 = el('polygon', { points: [AX0, AY0, AX1, AY0, AX1, AY1].join(' '), fill: C.panel }, g3);
    g3.insertBefore(S.inf3, g3.firstChild);
    S.it3 = T(g3, 330, 410, '達成できない', { 'font-size': 16, fill: C.muted });
    S.fr3 = el('line', { x1: AX0, y1: AY0, x2: AX1, y2: AY1, stroke: C.b, 'stroke-width': 4 }, g3);
    S.dot3 = el('circle', { cx: AX0 + 20, cy: AY0 - 14, r: 10, fill: C.b }, g3);
    S.p3 = TZ.panel(g3, PX, 170, '下界（定理5.1）', C.b, [['e ≤ e^−φ/4 なら', 16], ['R ≥ φ(L−1)R̄/(8Δ)', 18, C.ink, 650], null, ['後悔 log T → 誤りは多項式', 15], ['誤り exp(−Θ(T)) → 後悔 ∝ T', 15], null, ['γ で直線に沿って動く', 15, C.b, 600], ['（系5.4 の条件のもとで）', 14, C.muted]]);
    TZ.note(g3, '模式図（R̄ は報酬の幅）');

    // ===== scene 4: regret vs UCB-alpha (Table H.3) =====
    var g4 = S.g[3];
    T(g4, 300, 90, '平均の後悔（×10³、誤り確率 1% 以下）', { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    S.bars4 = TZ.pairs(g4, {
      x0: 230, x1: 590, v0: 0, v1: 20, y0: 130, rowH: 76, t0: 25.0, dt: 0.6, ticks: [0, 5, 10, 15, 20],
      rows: [
        { label: 'L=64, Δ=0.05', a: 18.4, b: 6.45, la: '18.4', lb: '6.45' },
        { label: 'L=64, Δ=0.1', a: 8.89, b: 3.78, la: '8.89', lb: '3.78' },
        { label: 'L=128, Δ=0.1', a: 18.4, b: 6.82, la: '18.4', lb: '6.82' },
        { label: 'L=128, Δ=0.2', a: 8.72, b: 3.87, la: '8.72', lb: '3.87' }
      ]
    });
    T(g4, 700, 200, 'UCBα（α = 3）', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    T(g4, 700, 232, 'BoBW-lil\'UCB（γ = 0.9）', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    T(g4, 700, 290, 'ベルヌーイの合成データ', { 'font-size': 15, fill: C.muted });
    T(g4, 700, 316, '各 10⁴ 回の試行の平均', { 'font-size': 15, fill: C.muted });
    T(g4, 700, 342, 'UCBα は止まるまでの累積', { 'font-size': 15, fill: C.muted });
    TZ.note(g4, '論文の表 H.3 の値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['後悔の下界', 'R ≥ φ(L−1)R̄/(8Δ)'], ['1 つのパラメータ', 'γ で RM と BAI を調整']],
      venue: 'ICLR 2024', title: ['Achieving the Pareto Frontier of Regret Minimization', 'and Best Arm Identification in Multi-Armed Bandits'], tsize: 24,
      sub: '多腕バンディットにおける後悔最小化と最良腕識別のパレートフロンティア',
      authors: ['Zixin Zhong, Wang Chi Cheung, Vincent Y. F. Tan'], url: 'arxiv.org/abs/2110.08627'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var u1 = seg(t, 0.8, 3.5);
    S.b1.forEach(function (b) {
      if (b.lab) { b.lab.setAttribute('opacity', seg(t, 4.0, 4.8)); return; }
      var h = b.h * u1; b.r.setAttribute('height', h); b.r.setAttribute('y', b.y - h);
    });
    // gamma sweeps from small (wide radius) to large (narrow radius) and back
    var k = seg(t, 9.5, 12.5) - seg(t, 13.0, 15.0) * 0.5;
    var lg = -6 + 5.5 * k;             // log10 gamma from -6 to -0.5
    var w = Math.sqrt(Math.max(0.2, Math.log(8 / Math.pow(10, lg))));
    var best = 0, bestU = -1;
    S.r2.forEach(function (r, i) {
      var rad = 0.09 * w / Math.sqrt(r.n) * 3;
      var u = r.m + rad;
      if (u > bestU) { bestU = u; best = i; }
      var yT = 430 - u * 380 * 0.6, yB = 430 - Math.max(0, r.m - rad) * 380 * 0.6;
      r.bar.setAttribute('y', yT); r.bar.setAttribute('height', Math.max(0, yB - yT));
      r.top.setAttribute('y1', yT); r.top.setAttribute('y2', yT);
    });
    S.r2.forEach(function (r, i) { r.top.setAttribute('stroke', i === best ? C.b : C.gray); });
    S.gl2.textContent = 'γ = 10^' + lg.toFixed(1);
    S.ph2.textContent = '次に引く腕：腕' + (best + 1) + (best === 0 ? '（活用）' : '（探索）');
    S.p2.setAttribute('opacity', seg(t, 9.0, 9.8));
    S.inf3.setAttribute('opacity', seg(t, 16.8, 17.6));
    S.it3.setAttribute('opacity', seg(t, 17.2, 18.0));
    S.fr3.setAttribute('opacity', seg(t, 17.8, 18.6));
    S.p3.setAttribute('opacity', seg(t, 18.8, 19.6));
    var a = seg(t, 20.0, 23.0);
    S.dot3.setAttribute('cx', 130 + a * 400);
    S.dot3.setAttribute('cy', 426 - a * 296);
    S.dot3.setAttribute('opacity', seg(t, 19.6, 20.0));
    TZ.renderBars(S.bars4, t);
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
