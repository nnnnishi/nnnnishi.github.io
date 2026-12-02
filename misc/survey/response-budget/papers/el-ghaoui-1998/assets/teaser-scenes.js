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
// teaser-scenes.js — El Ghaoui, Oustry, Lebret, Robust Solutions to Uncertain Semidefinite Programs
// (SIAM J. Optim. 1998). Unofficial explainer.
// Scenes 1–3 are schematics (labelled 模式図): a small robust LP, a_i'x - rho*sqrt(|x|^2+1) >= b_i, which is the
// paper's Section 5.3 form, drawn for several rho. Scene 4 summarises Theorems 3.1, 3.2, 4.2 and 4.3.
// Colours: orange = the nominal problem and its perturbations; blue = the robust solution obtained by an SDP.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '名目のデータで解くと、最適解が辺の上に無数にあり、データの小さな変化で大きく動くことがある。', en: '' },
    { ja: '実際のデータは大きさ ρ 以下の<span class="A">摂動</span>のどれかだけずれている。', en: '' },
    { ja: '<span class="B">頑健な解</span>はすべての摂動で制約を守る。ρ が大きいほど集合は縮み、平らな辺がなくなる。', en: '' },
    { ja: '構造のない摂動なら頑健な問題はちょうど SDP になり、構造があれば SDP で上界を与える。', en: '' },
    { ja: '不確実な SDP の頑健な解を、S 手続きで SDP として求める枠組みを与えた研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  // ---- schematic: constraints a_i'x >= b_i, robust version a_i'x - rho*sqrt(|x|^2+1) >= b_i ----
  var ANG = [90, 25, 155, 215, 270, 325], BV = [-1, -1.2, -1.1, -1.3, -1.2, -1.25];
  var AV = ANG.map(function (d) { var r = d * Math.PI / 180; return [Math.cos(r), Math.sin(r)]; });
  var CX = 320, CY = 270, SC = 125;
  function ok(x, rho) {
    var n = Math.sqrt(x[0] * x[0] + x[1] * x[1] + 1);
    for (var i = 0; i < AV.length; i++) if (AV[i][0] * x[0] + AV[i][1] * x[1] - rho * n < BV[i]) return false;
    return true;
  }
  function shape(rho, c) {                      // ray casting from c
    var pts = [];
    for (var k = 0; k < 240; k++) {
      var f = 2 * Math.PI * k / 240, d = [Math.cos(f), Math.sin(f)], lo = 0, hi = 3;
      for (var it = 0; it < 30; it++) { var m = (lo + hi) / 2; if (ok([c[0] + m * d[0], c[1] + m * d[1]], rho)) lo = m; else hi = m; }
      pts.push([c[0] + lo * d[0], c[1] + lo * d[1]]);
    }
    return pts;
  }
  function P(p) { return [CX + p[0] * SC, CY - p[1] * SC]; }
  function path(pts) { return pts.map(function (p, i) { var q = P(p); return (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' ') + ' Z'; }
  function lowest(pts) { var m = pts[0]; pts.forEach(function (p) { if (p[1] < m[1]) m = p; }); return m; }
  var RHOS = [0, 0.1, 0.2, 0.3, 0.4];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: nominal problem, flat optimal face =====
    var g1 = S.g[0];
    var nom = shape(0, [0, 0]);
    el('path', { d: path(nom), fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, g1);
    var yb = CY + 1 * SC, xl = CX + (-1 - AV[3][1] * -1) * 0, e1 = [], e2 = [];
    // the bottom edge x2 = -1 between the neighbouring constraints
    var bot = nom.filter(function (p) { return Math.abs(p[1] + 1) < 1e-3; });
    var bx0 = Math.min.apply(null, bot.map(function (p) { return p[0]; })), bx1 = Math.max.apply(null, bot.map(function (p) { return p[0]; }));
    S.e1 = el('line', { x1: P([bx0, -1])[0], y1: yb, x2: P([bx1, -1])[0], y2: yb, stroke: C.a, 'stroke-width': 7, 'stroke-linecap': 'round' }, g1);
    S.l1 = T(g1, CX, yb + 36, '<tspan class="mi">x</tspan>₂ を最小にする解：この辺の上のどれでもよい', { 'font-size': 16, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    el('path', { d: 'M 120 80 L 120 128 M 112 118 L 120 130 L 128 118', stroke: C.muted, 'stroke-width': 2, fill: 'none' }, g1);
    T(g1, 134, 112, '目的：<tspan class="mi">x</tspan>₂ を小さく', { 'font-size': 15, fill: C.muted });
    S.p1 = TZ.panel(g1, PX, 140, '名目の問題', C.a, [['最適解が一意でなく、', 15], ['データの小さな変化で', 15], ['解が大きく動きうる', 15], null, ['（論文 Fig. 1 の', 15, C.muted], [' ρ = 0 の状況）', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: perturbations =====
    var g2 = S.g[1];
    el('path', { d: path(nom), fill: 'none', stroke: C.a, 'stroke-width': 2 }, g2);
    var rnd = H.rng(7);
    S.w2 = [];
    for (var j = 0; j < 7; j++) {
      var dv = BV.map(function (b) { return b + (rnd() - 0.5) * 0.36; });
      var save = BV; BV = dv; var sh = shape(0, [0, 0]); BV = save;
      S.w2.push(el('path', { d: path(sh), fill: 'none', stroke: C.a, 'stroke-width': 1.2, 'stroke-opacity': 0.55, 'stroke-dasharray': '4 4' }, g2));
    }
    T(g2, 70, 70, '<tspan class="mi">F</tspan>(<tspan class="mi">x</tspan>, Δ) ⪰ 0 ,  Δ ∈ 𝒟 ,  ‖Δ‖ ≤ <tspan class="mi">ρ</tspan>', { 'font-size': 18, fill: C.ink });
    S.p2 = TZ.panel(g2, PX, 140, '有界な摂動', C.a, [['分布は仮定しない', 15], ['大きさの上限 ρ だけを使う', 15], null, ['データは Δ について', 15, C.muted], ['線形分数の形で動く', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: robust sets shrink with rho =====
    var g3 = S.g[2];
    S.r3 = RHOS.map(function (r, i) {
      var g = el('g', {}, g3), sh = shape(r, [0, 0.05]);
      el('path', { d: path(sh), fill: i === 0 ? 'none' : (i === RHOS.length - 1 ? C.bsoft : 'none'), stroke: i === 0 ? C.a : C.b, 'stroke-width': i === RHOS.length - 1 ? 2.4 : 1.4, 'stroke-dasharray': i === 0 ? '5 4' : 'none' }, g);
      var lo = P(lowest(sh));
      if (i > 0) el('circle', { cx: lo[0], cy: lo[1], r: 4.5, fill: C.b }, g);
      return g;
    });
    var lo4 = P(lowest(shape(0.4, [0, 0.05])));
    S.q3 = T(g3, lo4[0], 522, '● 頑健な解（ρ ごとに一つに決まる）', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(g3, 70, 70, '<tspan class="mi">ρ</tspan> = 0, 0.1, 0.2, 0.3, 0.4 の頑健な実行可能集合', { 'font-size': 16, fill: C.ink });
    S.p3 = TZ.panel(g3, PX, 140, '頑健な解', C.b, [['集合は ρ とともに縮み、', 15], ['平らな辺がなくなる', 15], null, ['解は一つに決まり、', 15, C.muted], ['データに対して安定', 15, C.muted]]);
    TZ.note(g3, '模式図（頑健な LP。論文 Fig. 1 にならう）');

    // ===== scene 4: results =====
    var g4 = S.g[3];
    var items = [
      ['構造のない摂動', '頑健な問題 = SDP（ちょうど同値）', 1, '定理 3.1（S 手続き）'],
      ['構造のある摂動', 'SDP で十分条件（上界）', 1, '定理 3.2'],
      ['構造のある一般の場合', '厳密に解くのは NP 困難', 0, '3.2 節'],
      ['仮定 H1〜H3 のもと', '解は一意で、ヘルダー連続', 1, '定理 4.2・4.3']
    ];
    S.r4 = items.map(function (it, i) {
      var g = el('g', {}, g4), y = 100 + i * 92;
      T(g, 70, y + 36, it[0], { 'font-size': 16, fill: C.ink });
      el('rect', { x: 270, y: y + 6, width: 360, height: 52, rx: 8, fill: it[2] ? C.bsoft : '#FCEBDF' }, g);
      T(g, 290, y + 38, it[1], { 'font-size': 17, 'font-weight': 650, fill: it[2] ? C.b : C.a });
      T(g, 630, y + 78, it[3], { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
      return g;
    });
    S.p4 = TZ.panel(g4, PX + 10, 140, '頑健さと正則化', C.ink, [['悪条件の SDP も', 15], ['頑健にすると', 15], ['良条件になる', 15], null, ['固有値の最小化では', 15, C.muted], ['ティホノフ正則化と同じ形', 15, C.muted]]);
    TZ.note(g4, '論文 3〜5 節の結果をまとめたもの');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['構造のない摂動', '頑健な SDP = SDP'], ['構造のある摂動', 'SDP で上界']],
      venue: 'SIAM JOURNAL ON OPTIMIZATION 1998', title: ['Robust Solutions to Uncertain', 'Semidefinite Programs'],
      sub: '不確実な半正定値計画の頑健な解', authors: ['L. El Ghaoui, F. Oustry, H. Lebret'], url: 'doi.org/10.1137/S1052623496305717'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.e1.setAttribute('opacity', seg(t, 1.8, 2.6));
    S.l1.setAttribute('opacity', seg(t, 2.4, 3.2));
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    S.w2.forEach(function (w, i) { w.setAttribute('opacity', seg(t, 9.0 + i * 0.5, 9.5 + i * 0.5)); });
    S.p2.setAttribute('opacity', seg(t, 11.0, 11.8));
    S.r3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.6 + i * 0.8, 17.2 + i * 0.8)); });
    S.q3.setAttribute('opacity', seg(t, 20.6, 21.4));
    S.p3.setAttribute('opacity', seg(t, 19.0, 19.8));
    S.r4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.6 + i * 0.9, 25.2 + i * 0.9)); });
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
