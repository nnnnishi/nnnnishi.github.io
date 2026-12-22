// ---- shared helpers for the response-budget explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Wong et al., Estimating Media Mix Models with Demand–Marketing Interactions:
// A Constrained Genetic Algorithm Approach (arXiv 2608.10229v1, 2026). Unofficial explainer.
// Scenes 1 and 3 are schematics (labelled 模式図, invented values). Scenes 2 and 4 use numbers from
// the paper's Tables 1, 2 and 4 only.
// Colours: orange = conventional MMM / unconstrained MLE and LSE; blue = multiplicative model and constrained GA.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'ふつうの MMM は<span class="A">需要と広告の効果を足し合わせる</span>。この論文は<span class="B">両者を掛け合わせ</span>、需要の高い週ほど上積みを大きくする。', en: '' },
    { ja: 'アドストックと Hill 関数を入れると、<span class="A">最尤法と最小二乗法</span>は媒体のパラメータを大きく外した。', en: '' },
    { ja: '<span class="B">制約つき GA</span> は当てはまり R² と制約を満たす割合の加重和で候補を選び、上位 1,000 個を残して世代を重ねる。', en: '' },
    { ja: 'M2 を繰り返し推定した MAE は、最尤法 16.27、最小二乗法 21.09 に対し、GA は 1.23 だった。', en: '' },
    { ja: '事業上の寄与の上下限も目的関数に足せる。実データ（9媒体・160週）では R² 0.855 の解を選んだ。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: additive vs multiplicative (schematic) =====
    var g1 = S.g[0];
    var D = [70, 82, 64, 96, 130, 170, 124, 88, 78, 104, 150, 190];
    T(g1, 80, 92, '週ごとの KPI（模式図）', { 'font-size': 15, fill: C.muted });
    el('line', { x1: 70, x2: 600, y1: 450, y2: 450, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, 600, 476, '週（出稿量は毎週同じ）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.b1 = D.map(function (d, i) {
      var x = 84 + i * 42;
      el('rect', { x: x, y: 450 - d, width: 30, height: d, fill: C.gray }, g1);
      return { lift: el('rect', { x: x, y: 450 - d - 40, width: 30, height: 40, fill: C.a }, g1), d: d };
    });
    S.l1a = T(g1, 80, 130, '足し算：上積みは一定', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    S.l1b = T(g1, 80, 130, '掛け算：上積みは需要に比例', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    S.p1 = TZ.panel(g1, PX, 140, 'この論文のモデル', C.b, [['Y = (Uβ_U)(1 + Xβ_X)', 16], ['　　+ Zβ_Z + ε', 16], null, ['U：基礎需要', 15, C.muted], ['X：アドストックと', 15, C.muted], ['　 Hill 関数を通した媒体', 15, C.muted]]);
    TZ.note(g1, '模式図（値は架空）');

    // ===== scene 2: MLE misses the media parameters (Tables 1, 2) =====
    var g2 = S.g[1];
    T(g2, 80, 100, 'M2（変換あり）の1回の推定', { 'font-size': 16, fill: C.muted });
    T(g2, 300, 140, '真値', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g2, 470, 140, '最尤法', { 'font-size': 15, fill: C.a, 'text-anchor': 'middle' });
    var R2 = [['β_X,1', '−0.5', '−8.83'], ['β_X,2', '1', '9.15'], ['κ_1', '1', '0.0024'], ['γ_1', '3', '0.71']];
    S.r2 = R2.map(function (r, i) {
      var g = el('g', {}, g2), y = 190 + i * 52;
      T(g, 100, y, r[0], { 'font-size': 18, 'font-weight': 600, fill: C.ink });
      T(g, 300, y, r[1], { 'font-size': 18, fill: C.ink, 'text-anchor': 'middle' });
      T(g, 385, y, '→', { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
      T(g, 470, y, r[2], { 'font-size': 20, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
      return g;
    });
    S.m2 = el('g', {}, g2);
    el('rect', { x: 80, y: 410, width: 520, height: 56, rx: 10, fill: '#FCEBDF' }, S.m2);
    T(S.m2, 100, 446, '真値との平均絶対差 MAD：M1 0.065 → M2 1.59', { 'font-size': 18, 'font-weight': 650, fill: C.a });
    S.p2 = TZ.panel(g2, PX, 140, '識別の弱さ', C.a, [['α, γ, κ の違う組み合わせが', 15], ['ほぼ同じ曲線を作る', 15], null, ['T = 1,000、媒体 3 つ', 15, C.muted], ['（論文の Table 1、2）', 15, C.muted]]);

    // ===== scene 3: constrained GA (schematic) =====
    var g3 = S.g[2];
    var X0 = 90, X1 = 590, Y0 = 450, Y1 = 110;            // axes: gamma 0..6 (x), kappa 0..6 (y)
    function gx(v) { return X0 + v / 6 * (X1 - X0); }
    function ky(v) { return Y0 - v / 6 * (Y0 - Y1); }
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: X0, x2: X0, y1: Y0, y2: Y1, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, X1, Y0 + 26, '形 γ', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g3, X0 + 8, Y1 - 8, '半飽和点 κ', { 'font-size': 15, fill: C.muted });
    S.box3 = el('rect', { x: gx(1), y: ky(5), width: gx(5) - gx(1), height: ky(0.5) - ky(5), fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5, 'stroke-dasharray': '6 4' }, g3);
    S.boxl3 = T(g3, gx(5) - 6, ky(5) + 20, '制約 1≤γ≤5、0.5≤κ≤5', { 'font-size': 14, fill: C.b, 'text-anchor': 'end' });
    g3.insertBefore(S.box3, g3.firstChild);
    var rnd = H.rng(7), tgt = [3, 1];
    S.dots = [];
    for (var k = 0; k < 46; k++) {
      var sx = 0.2 + rnd() * 5.6, sy = 0.1 + rnd() * 5.7;
      var ex = tgt[0] + (rnd() - 0.5) * 1.2, ey = tgt[1] + (rnd() - 0.5) * 0.7 + 0.2;
      S.dots.push({ c: el('circle', { r: 6, fill: C.gray }, g3), sx: sx, sy: sy, ex: ex, ey: ey, rank: rnd() });
    }
    S.gen3 = el('text', { x: 590, y: 100, 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'end' }, g3);
    S.p3 = TZ.panel(g3, PX, 140, '制約つき GA', C.b, [['S = w₁R² + w₂C', 17, C.ink, 600], null, ['1. 初期値を乱して集団を作る', 15], ['2. 交叉と突然変異を5世代', 15], ['3. S の上位 1,000 個を残す', 15], ['4. 2〜3 を繰り返す', 15], null, ['C：制約を満たす割合', 15, C.muted]]);
    TZ.note(g3, '模式図（点の位置は架空）');
    S.ax3 = { gx: gx, ky: ky };

    // ===== scene 4: MAE in M2 (Table 4) =====
    var g4 = S.g[3];
    T(g4, 80, 100, 'M2 で繰り返した推定のパラメータの MAE（論文の Table 4）', { 'font-size': 16, fill: C.muted });
    var B4 = [['最尤法', 16.270440, C.a], ['最小二乗法', 21.086771, C.a], ['GA', 1.233041, C.b]];
    var bx0 = 200, bx1 = 560;
    function bsc(v) { return bx0 + v / 22 * (bx1 - bx0); }
    [0, 5, 10, 15, 20].forEach(function (v) {
      el('line', { x1: bsc(v), x2: bsc(v), y1: 140, y2: 360, stroke: C.hair, 'stroke-width': 1 }, g4);
      el('text', { x: bsc(v), y: 384, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g4).textContent = v;
    });
    el('line', { x1: bx0, x2: bx0, y1: 140, y2: 360, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.b4 = B4.map(function (r, i) {
      var y = 156 + i * 70;
      T(g4, bx0 - 12, y + 28, r[0], { 'font-size': 17, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: bx0, y: y, width: 0, height: 40, fill: r[2] }, g4);
      var lab = el('text', { x: bsc(r[1]) + 8, y: y + 28, 'font-size': 17, 'font-weight': 650, fill: r[2] }, g4);
      lab.textContent = r[1].toFixed(2);
      return { rect: rect, lab: lab, w: bsc(r[1]) - bx0, t0: 24.8 + i * 0.7 };
    });
    S.n4 = el('g', {}, g4);
    el('rect', { x: 80, y: 410, width: 520, height: 56, rx: 10, fill: C.panel }, S.n4);
    T(S.n4, 100, 445, '変換のない M1 の MAE は GA 0.090、最尤法 0.084', { 'font-size': 17, fill: C.ink });
    S.p4 = TZ.panel(g4, PX, 140, '結果', C.b, [['M2 の MAPE', 15], ['最尤法 6.58', 15, C.a], ['最小二乗法 7.80', 15, C.a], ['GA 0.80', 15, C.b, 650], null, ['媒体の係数は', 15, C.muted], ['GA でもまだずれる', 15, C.muted]]);

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['M2 の MAE', '16.27 → 1.23（GA）'], ['実データ', '9媒体・160週、R² 0.855']],
      venue: 'ARXIV 2026 · STAT.AP', title: ['Estimating Media Mix Models with Demand–Marketing', 'Interactions: A Constrained Genetic Algorithm Approach'], tsize: 24,
      sub: '需要と広告の交互作用を入れた MMM を制約つき GA で推定する',
      authors: ['J. S. T. Wong, G. Hughes, Y. Bao, H. Dai, V. Giagos,', 'F. D. Hinze Medina, H. Oz Bakan, K. Passmore'], url: 'arxiv.org/abs/2608.10229'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1: lift morphs from constant (orange) to proportional (blue)
    var m = seg(t, 3.6, 4.8);
    S.b1.forEach(function (b, i) {
      var h = (1 - m) * 40 + m * b.d * 0.42;
      b.lift.setAttribute('y', 450 - b.d - h); b.lift.setAttribute('height', h);
      b.lift.setAttribute('fill', H.mix(C.a, C.b, m));
      b.lift.setAttribute('opacity', seg(t, 0.6 + i * 0.12, 1.0 + i * 0.12));
    });
    S.l1a.setAttribute('opacity', seg(t, 1.2, 1.8) * (1 - m));
    S.l1b.setAttribute('opacity', m);
    S.p1.setAttribute('opacity', seg(t, 5.2, 6.0));
    // scene 2
    S.r2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.8 + i * 0.7, 9.4 + i * 0.7)); });
    S.m2.setAttribute('opacity', seg(t, 12.0, 12.8));
    S.p2.setAttribute('opacity', seg(t, 13.0, 13.8));
    // scene 3: three selection rounds pull the population into the box
    var ga = S.ax3, round = Math.min(3, Math.max(0, Math.floor((t - 17.5) / 1.6) + 1));
    var k3 = seg(t, 17.5, 22.3);
    S.dots.forEach(function (d) {
      var kk = H.clamp(k3 * (0.7 + 0.6 * d.rank));
      var x = d.sx + (d.ex - d.sx) * kk, y = d.sy + (d.ey - d.sy) * kk;
      d.c.setAttribute('cx', ga.gx(x)); d.c.setAttribute('cy', ga.ky(y));
      var inside = x >= 1 && x <= 5 && y >= 0.5 && y <= 5;
      d.c.setAttribute('fill', inside && kk > 0.35 ? C.b : C.gray);
      d.c.setAttribute('opacity', seg(t, 16.6, 17.2));
    });
    S.box3.setAttribute('opacity', seg(t, 16.8, 17.4)); S.boxl3.setAttribute('opacity', seg(t, 16.8, 17.4));
    S.gen3.textContent = t >= 17.5 && t < 24 ? '選抜 ' + round + ' 回目' : '';
    S.p3.setAttribute('opacity', seg(t, 18.0, 18.8));
    // scene 4
    S.b4.forEach(function (b) {
      b.rect.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.8))));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.6, b.t0 + 1.0));
    });
    S.n4.setAttribute('opacity', seg(t, 27.6, 28.4));
    S.p4.setAttribute('opacity', seg(t, 28.8, 29.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
