// ---- shared helpers for the explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Zhang & Hurley, Avoiding Monotony: Improving the Diversity of
// Recommendation Lists (RecSys 2008). Unofficial explainer.
// Scenes 1-3 use six toy films made for this page. GRID holds the solution of the relaxed problem (11)
// (D = -similarity, as in the experiments) for theta = 1.00, 0.98, ..., 0.30, computed beforehand.
// Scene 4 summarises Section 7.5 of the paper in words.
// Colours: orange = matching only (closeness to the profile); blue = diversity within the list.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">好みに近い順</span>に選ぶと、互いに似た映画ばかりになりやすい。', en: '' },
    { ja: 'リスト全体で見ると、好みとの近さと<span class="B">多様性</span>は両立しにくい。', en: '' },
    { ja: '0 か 1 の条件を外して解き、<span class="B">値の大きい3本</span>を選ぶ。', en: '' },
    { ja: '見つけにくい映画では、<span class="B">両方を使う方法</span>が標準の方法を上回った。', en: '' },
    { ja: '1件ずつ足すのではなく、リスト全体を1つの最適化問題として選ぶ。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 25, 33, 40];
  var PX = 690;
  var N = ['SF 1', 'SF 2', 'SF 3', '恋愛 1', '恋愛 2', '記録映画'], MU = [0.9, 0.85, 0.8, 0.6, 0.55, 0.45], G = [0, 0, 0, 1, 1, 2];
  var GRID = [[0.894, 0.845, 0.795, 0.596, 0.547, 0.447], [0.895, 0.843, 0.79, 0.599, 0.546, 0.454], [0.897, 0.841, 0.785, 0.601, 0.546, 0.462], [0.898, 0.839, 0.779, 0.604, 0.545, 0.471], [0.9, 0.836, 0.772, 0.607, 0.543, 0.481], [0.903, 0.833, 0.763, 0.61, 0.542, 0.493], [0.906, 0.83, 0.753, 0.614, 0.539, 0.506], [0.911, 0.825, 0.74, 0.619, 0.535, 0.522], [0.918, 0.82, 0.723, 0.624, 0.53, 0.54], [0.928, 0.814, 0.701, 0.63, 0.522, 0.562], [0.943, 0.806, 0.669, 0.638, 0.51, 0.588], [0.968, 0.795, 0.622, 0.648, 0.491, 0.619], [1.01, 0.779, 0.548, 0.661, 0.459, 0.652], [1.081, 0.753, 0.425, 0.675, 0.409, 0.679], [1.173, 0.713, 0.254, 0.683, 0.344, 0.683], [1.258, 0.665, 0.072, 0.674, 0.281, 0.662], [1.32, 0.614, -0.091, 0.653, 0.229, 0.626], [1.362, 0.567, -0.229, 0.625, 0.188, 0.587], [1.39, 0.522, -0.346, 0.594, 0.155, 0.547], [1.407, 0.482, -0.444, 0.562, 0.128, 0.509], [1.417, 0.444, -0.528, 0.53, 0.106, 0.473], [1.422, 0.41, -0.601, 0.499, 0.088, 0.439], [1.423, 0.379, -0.665, 0.469, 0.073, 0.407], [1.421, 0.35, -0.72, 0.44, 0.061, 0.378], [1.417, 0.324, -0.769, 0.412, 0.05, 0.351], [1.412, 0.299, -0.813, 0.386, 0.041, 0.325], [1.405, 0.277, -0.852, 0.361, 0.034, 0.301], [1.398, 0.256, -0.887, 0.338, 0.027, 0.279], [1.391, 0.236, -0.919, 0.315, 0.022, 0.258], [1.383, 0.218, -0.947, 0.294, 0.017, 0.239], [1.375, 0.201, -0.973, 0.273, 0.013, 0.22], [1.366, 0.185, -0.997, 0.253, 0.01, 0.203], [1.358, 0.17, -1.019, 0.235, 0.007, 0.187], [1.349, 0.155, -1.039, 0.217, 0.005, 0.171], [1.341, 0.142, -1.057, 0.2, 0.003, 0.157], [1.333, 0.129, -1.074, 0.183, 0.001, 0.143]];
  function sim(i, j) { return G[i] === G[j] ? [0.8, 0.7][G[i]] : G[i] + G[j] === 2 ? 0.1 : 0.2; }
  function score(P) {
    var d = 0, m = 0;
    for (var i = 0; i < 3; i++) { m += MU[P[i]] / 3; for (var j = i + 1; j < 3; j++) d += (1 - sim(P[i], P[j])) / 3; }
    return { d: d, m: m };
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 80, 62, '候補の映画', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    T(g1, 300, 62, '好みとの近さ', { 'font-size': 18, 'font-weight': 650, fill: C.a });
    S.r1 = N.map(function (n, i) {
      var y = 84 + i * 64, g = el('g', {}, g1), s = el('g', {}, g1);
      el('rect', { x: 66, y: y, width: 540, height: 54, rx: 10, fill: '#FCEBDF', opacity: i < 3 ? 1 : 0 }, s);
      T(g, 84, y + 35, n, { 'font-size': 20, 'font-weight': 600, fill: C.ink });
      var b = el('rect', { x: 300, y: y + 13, width: 0, height: 28, fill: C.a }, g);
      var l = T(g, 310 + MU[i] * 220, y + 34, MU[i].toFixed(2), { 'font-size': 18, 'font-weight': 650, fill: C.a });
      g1.insertBefore(s, g);
      return { g: g, b: b, l: l, w: MU[i] * 220, s: s };
    });
    S.p1 = TZ.panel(g1, PX, 150, '上から3本を選ぶと', C.a, [['3本とも SF になる', 17], null, ['利用者がほかの方法でも', 16], ['見つけられる映画に偏りやすい', 16]]);
    TZ.note(g1, '模式図（映画と近さは解説者が置いた）');

    // ===== scene 2 =====
    var g2 = S.g[1];
    S.l2 = [{ x: 70, P: [0, 1, 2], t: '近い順の3本', c: C.a, s: '#FCEBDF' }, { x: 510, P: [0, 3, 5], t: '違うものを混ぜた3本', c: C.b, s: C.bsoft }].map(function (o) {
      var g = el('g', {}, g2), v = score(o.P);
      T(g, o.x, 62, o.t, { 'font-size': 19, 'font-weight': 650, fill: o.c });
      o.P.forEach(function (i, k) {
        el('rect', { x: o.x, y: 84 + k * 66, width: 370, height: 54, rx: 10, fill: o.s, stroke: o.c, 'stroke-width': 1.6 }, g);
        T(g, o.x + 20, 118 + k * 66, N[i], { 'font-size': 20, 'font-weight': 600, fill: C.ink });
      });
      var bs = [['近さの平均', v.m, C.a], ['多様性', v.d, C.b]].map(function (r, k) {
        var y = 318 + k * 62;
        T(g, o.x, y + 24, r[0], { 'font-size': 17, 'font-weight': 600, fill: r[2] });
        var b = el('rect', { x: o.x + 104, y: y, width: 0, height: 34, fill: r[2] }, g);
        var l = T(g, o.x + 114 + r[1] * 220, y + 24, r[1].toFixed(2), { 'font-size': 19, 'font-weight': 700, fill: r[2] });
        return { b: b, l: l, w: r[1] * 220 };
      });
      return { g: g, bs: bs };
    });
    T(g2, 70, 470, '多様性は、リストの中の組ごとの違い（1 − 類似度）の平均', { 'font-size': 16, fill: C.muted });
    TZ.note(g2, '模式図（近さと類似度は解説者が置いた）');

    // ===== scene 3 =====
    var g3 = S.g[2];
    T(g3, 70, 62, '緩めた問題の解', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    S.z = 370; S.K = 150;
    el('line', { x1: S.z, x2: S.z, y1: 76, y2: 458, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    S.b3 = N.map(function (n, i) {
      var y = 86 + i * 62;
      T(g3, 70, y + 29, n, { 'font-size': 18, 'font-weight': 600, fill: C.ink });
      return { b: el('rect', { x: S.z, y: y, width: 0, height: 42 }, g3), l: el('text', { x: 660, y: y + 28, 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'end' }, g3) };
    });
    S.b3.forEach(function (o) { o.l.textContent = '選ぶ'; });
    S.th = el('text', { x: PX + 20, y: 110, 'font-size': 26, 'font-weight': 700, fill: C.ink }, g3);
    T(g3, PX + 20, 146, '近さと多様性の釣り合い', { 'font-size': 16, fill: C.muted });
    el('line', { x1: PX + 20, x2: PX + 230, y1: 180, y2: 180, stroke: C.gray, 'stroke-width': 5, 'stroke-linecap': 'round' }, g3);
    S.k3 = el('circle', { cx: PX + 20, cy: 180, r: 11, fill: C.ink }, g3);
    T(g3, PX + 20, 216, '近さ重視', { 'font-size': 15, fill: C.a });
    T(g3, PX + 230, 216, '多様性重視', { 'font-size': 15, fill: C.b, 'text-anchor': 'end' });
    T(g3, PX + 20, 290, '選んだ3本', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    T(g3, PX + 20, 330, '近さの平均', { 'font-size': 17, fill: C.a });
    T(g3, PX + 20, 366, '多様性', { 'font-size': 17, fill: C.b });
    S.vm = el('text', { x: PX + 140, y: 331, 'font-size': 22, 'font-weight': 700, fill: C.a }, g3);
    S.vd = el('text', { x: PX + 140, y: 367, 'font-size': 22, 'font-weight': 700, fill: C.b }, g3);
    TZ.note(g3, '模式図（映画と類似度は解説者が置いた）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    [['テストの映画', 60, C.muted], ['近い順（SUGGEST）', 330, C.a], ['近さと多様性（θ = 0.7）', 610, C.b]].forEach(function (h) { T(g4, h[1], 84, h[0], { 'font-size': 18, 'font-weight': 650, fill: h[2] }); });
    S.r4 = [['新しさの上位 30%', '1本も当たらない', '精度が残る'], ['新しさの上位 50%', 'ほとんど当たらない', 'はっきり上回る']].map(function (r, i) {
      var g = el('g', {}, g4), y = 168 + i * 100;
      el('rect', { x: 44, y: y - 52, width: 872, height: 84, rx: 10, fill: i ? '#fff' : C.bsoft, stroke: i ? C.hair : 'none', 'stroke-width': 1.5 }, g);
      T(g, 60, y, r[0], { 'font-size': 19, 'font-weight': 600, fill: C.ink });
      T(g, 330, y, r[1], { 'font-size': 23, 'font-weight': 700, fill: C.a });
      T(g, 610, y, r[2], { 'font-size': 23, 'font-weight': 700, fill: C.b });
      return g;
    });
    S.n4 = TZ.panel(g4, 60, 372, '', C.ink, [['「新しい」は、利用者が見たほかの映画と似ていないという意味。', 17], ['多様性だけ（θ = 0）で選ぶと、無作為に選んだ結果に近い。', 17]]);
    TZ.note(g4, '論文の 7.5 節の文章から作成');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['目的', '近さと多様性の釣り合い'], ['解き方', '緩めて解き、丸める']],
      venue: 'RecSys 2008', title: ['Avoiding Monotony: Improving the', 'Diversity of Recommendation Lists'],
      sub: '単調さを避ける：推薦リストの多様性の改善', authors: ['Mi Zhang, Neil Hurley'], url: 'doi.org/10.1145/1454008.1454030'
    });
    return S;
  }

  function bars(items, t, t0, dt) {
    items.forEach(function (b, i) {
      b.b.setAttribute('width', b.w * seg(t, t0 + i * dt, t0 + i * dt + 0.7));
      b.l.setAttribute('opacity', seg(t, t0 + i * dt + 0.5, t0 + i * dt + 0.9));
    });
  }
  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.r1.forEach(function (r, i) { r.g.setAttribute('opacity', seg(t, 0.5 + i * 0.25, 0.9 + i * 0.25)); r.s.setAttribute('opacity', seg(t, 4, 4.5)); });
    bars(S.r1, t, 1.6, 0.25); S.p1.setAttribute('opacity', seg(t, 4.2, 4.8));
    S.l2.forEach(function (o, i) { o.g.setAttribute('opacity', seg(t, 8.5 + i * 2.2, 9 + i * 2.2)); bars(o.bs, t, 9.6 + i * 2.2, 0.4); });
    // scene 3: theta goes from 1 to 0.3
    var s = seg(t, 18, 23.4), u = s * (GRID.length - 1), k = Math.min(GRID.length - 2, Math.floor(u)), f = u - k, grow = seg(t, 16.6, 17.4);
    var x = GRID[k].map(function (v, i) { return v + (GRID[k + 1][i] - v) * f; });
    var top = x.map(function (v, i) { return i; }).sort(function (a, b) { return x[b] - x[a]; }).slice(0, 3), v = score(top);
    S.b3.forEach(function (o, i) {
      var w = x[i] * S.K * grow, on = top.indexOf(i) >= 0;
      o.b.setAttribute('x', S.z + Math.min(w, 0)); o.b.setAttribute('width', Math.abs(w)); o.b.setAttribute('fill', on ? C.b : C.gray);
      o.l.setAttribute('opacity', on ? grow : 0);
    });
    S.th.textContent = 'θ = ' + (1 - 0.7 * s).toFixed(2); S.k3.setAttribute('cx', PX + 20 + 210 * s);
    S.vm.textContent = v.m.toFixed(2); S.vd.textContent = v.d.toFixed(2);
    S.r4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 25.8 + i * 1, 26.4 + i * 1)); });
    S.n4.setAttribute('opacity', seg(t, 28.2, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
