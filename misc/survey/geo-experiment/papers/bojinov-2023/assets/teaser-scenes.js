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
// teaser-scenes.js — Bojinov, Simchi-Levi & Zhao, Design and Analysis of Switchback Experiments
// (Management Science 2023; read as arXiv v4). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 3 marks the periods whose last m+1 = 3 assignments
// agree (the only periods the Horvitz-Thompson estimator uses). Scene 4 shows the worst-case risks of
// Table 2 (T = 120, m = 2): optimal 26.78, every period 33.67, every 3 periods 27.85.
// Colours: orange = naive designs / interference; blue = minimax-optimal design.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '一部の運転手だけ処置すると<span class="A">干渉</span>するので、都市全体を時間で切り替える。', en: '' },
    { ja: '処置の影響は m 期残る。直近 m+1 期の割当がそろった期だけが推定に使える。', en: '' },
    { ja: '<span class="A">毎期切り替える</span>と使える期が減り、切替が少なすぎると独立な観測が減る。', en: '' },
    { ja: '<span class="B">公平なコインを m 期ごと（端だけ 2m 期）</span>に投げる設計が、最悪の場合のリスクを最小にする。', en: '' },
    { ja: '持ち越しの次数だけを仮定して、switchback 実験の設計と推論を与える。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];

  // a timeline row: o = {x, y, w, h, path:[0/1...], m, label}; returns {cells, use}
  function timeline(g, o) {
    var cells = [], use = [];
    if (o.label) T(g, o.x - 14, o.y + o.h / 2 + 6, o.label, { 'font-size': 15, 'font-weight': 600, fill: o.lc || C.ink, 'text-anchor': 'end' });
    o.path.forEach(function (w, k) {
      cells.push(el('rect', { x: o.x + k * o.w, y: o.y, width: o.w - 3, height: o.h, rx: 3, fill: w ? C.b : C.gray }, g));
      if (o.m != null && k >= o.m) {
        var ok = true;
        for (var j = k - o.m; j < k; j++) if (o.path[j] !== w) ok = false;
        if (ok) use.push(el('rect', { x: o.x + k * o.w + 3, y: o.y + o.h + 5, width: o.w - 9, height: 6, rx: 3, fill: C.ink }, g));
      }
    });
    return { cells: cells, use: use };
  }
  // coin-flip path for given switch points (1-based), deterministic
  function pathFor(n, pts, seed) {
    var r = H.rng(seed), out = [], cur = 0;
    for (var t = 1; t <= n; t++) { if (pts.indexOf(t) >= 0) cur = r() < 0.5 ? 1 : 0; out.push(cur); }
    return out;
  }
  function marks(g, x, y, w, pts, col) {
    return pts.map(function (t) {
      var cx = x + (t - 1) * w + (w - 3) / 2;
      return el('polygon', { points: [cx, y, cx - 6, y - 12, cx + 6, y - 12].join(' '), fill: col }, g);
    });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: split drivers vs switch whole city =====
    var g1 = S.g[0];
    S.l1 = el('g', {}, g1);
    T(S.l1, 70, 70, '運転手を半分ずつに分ける', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var r1 = H.rng(7);
    for (var i = 0; i < 24; i++) {
      var cx = 90 + (i % 6) * 40, cy = 110 + Math.floor(i / 6) * 40, tr = i % 2 === 0;
      el('circle', { cx: cx + (r1() - 0.5) * 10, cy: cy + (r1() - 0.5) * 10, r: 11, fill: tr ? C.b : C.gray }, S.l1);
    }
    S.x1 = el('g', {}, g1);
    el('path', { d: 'M90 140 C 160 110, 220 220, 290 160', fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '6 5' }, S.x1);
    T(S.x1, 70, 300, '処置群の乗客の取り合いが', { 'font-size': 16, fill: C.a, 'font-weight': 600 });
    T(S.x1, 70, 326, '対照群の結果も変える（干渉）', { 'font-size': 16, fill: C.a, 'font-weight': 600 });
    S.r1 = el('g', {}, g1);
    T(S.r1, 470, 70, '都市全体を時間で切り替える', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('rect', { x: 470, y: 95, width: 120, height: 120, rx: 18, fill: C.bsoft }, S.r1);
    T(S.r1, 530, 162, '都市', { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.tl1 = timeline(S.r1, { x: 470, y: 270, w: 19, h: 40, path: pathFor(24, [1, 5, 7, 9, 11, 13, 15, 17, 19, 21], 11) });
    T(S.r1, 470, 340, '→ 時間（1期 = 1時間など）', { 'font-size': 14, fill: C.muted });
    T(S.r1, 470, 380, '青 = 処置（新しい料金）、灰 = 対照', { 'font-size': 14, fill: C.muted });
    TZ.note(g1, '模式図');

    // ===== scene 2: carryover and usable periods =====
    var g2 = S.g[1];
    var P2 = [1, 1, 1, 1, 0, 0, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1];
    T(g2, 80, 90, 'm = 2 のとき（直近 3 期を見る）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.tl2 = timeline(g2, { x: 80, y: 150, w: 50, h: 50, path: P2, m: 2 });
    for (var k = 0; k < 16; k++) T(g2, 80 + k * 50 + 23, 140, String(k + 1), { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    // carryover arrow from period 7
    S.ar2 = el('g', {}, g2);
    el('path', { d: 'M' + (80 + 6 * 50 + 23) + ' 240 C ' + (80 + 7 * 50) + ' 275, ' + (80 + 8 * 50) + ' 275, ' + (80 + 8 * 50 + 23) + ' 240', fill: 'none', stroke: C.a, 'stroke-width': 2.5 }, S.ar2);
    T(S.ar2, 80 + 7 * 50 + 23, 300, '7期目の処置は 8・9 期目の結果にも残る', { 'font-size': 15, fill: C.a, 'text-anchor': 'middle', 'font-weight': 600 });
    S.lg2 = el('g', {}, g2);
    el('rect', { x: 80, y: 360, width: 34, height: 6, rx: 3, fill: C.ink }, S.lg2);
    T(S.lg2, 126, 368, '= 直近 3 期が全部処置か全部対照で、推定に使える期', { 'font-size': 15, fill: C.ink });
    T(S.lg2, 80, 410, 'Horvitz-Thompson 推定は、その期の結果を確率の逆数で重みづけて平均する', { 'font-size': 15, fill: C.muted });
    TZ.note(g2, '模式図');

    // ===== scene 3: too many vs too few switches =====
    var g3 = S.g[2], W3 = 28, X3 = 230, N3 = 24;
    var rows3 = [
      ['毎期', 'A', (function () { var a = []; for (var t = 1; t <= N3; t++) a.push(t); return a; })(), 21, '切替が多く、使える期が少ない'],
      ['12期ごと', 'A', [1, 13], 8, '使える期は多いが、コインは2回だけ'],
      ['最適（m = 2）', 'B', [1, 5, 7, 9, 11, 13, 15, 17, 19, 21], 31, 'その間でつり合う']
    ];
    S.rows3 = rows3.map(function (r, i) {
      var g = el('g', {}, g3), y = 90 + i * 140;
      var col = r[1] === 'A' ? C.a : C.b;
      var tl = timeline(g, { x: X3, y: y, w: W3, h: 36, path: pathFor(N3, r[2], r[3]), m: 2, label: r[0], lc: col });
      marks(g, X3, y - 4, W3, r[2], col);
      T(g, X3, y + 72, r[4], { 'font-size': 15, fill: col, 'font-weight': 600 });
      return g;
    });
    TZ.note(g3, '模式図（▼ = コインを投げる時点、黒線 = 推定に使える期）');

    // ===== scene 4: worst-case risk bars (Table 2) =====
    var g4 = S.g[3];
    T(g4, 80, 80, '最悪の場合のリスク（T = 120、m = 2、シミュレーション）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var X0 = 300, X1 = 840, V1 = 36;
    function sx(v) { return X0 + v / V1 * (X1 - X0); }
    [0, 10, 20, 30].forEach(function (v) {
      el('line', { x1: sx(v), x2: sx(v), y1: 120, y2: 420, stroke: C.hair, 'stroke-width': 1 }, g4);
      T(g4, sx(v), 444, String(v), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: X0, x2: X0, y1: 120, y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.bars4 = [['毎期切り替える（H1）', 33.67, C.a], ['3期ごと（H2）', 27.85, C.gray], ['最適設計', 26.78, C.b]].map(function (r, i) {
      var y = 150 + i * 90;
      T(g4, X0 - 14, y + 32, r[0], { 'font-size': 16, fill: C.ink, 'text-anchor': 'end', 'font-weight': i === 2 ? 650 : 400 });
      var rect = el('rect', { x: X0, y: y, width: 0, height: 50, fill: r[2] }, g4);
      var lab = el('text', { x: sx(r[1]) + 8, y: y + 32, 'font-size': 16, 'font-weight': 650, fill: r[2] === C.gray ? C.muted : r[2] }, g4);
      lab.textContent = r[1].toFixed(2);
      return { rect: rect, lab: lab, w: sx(r[1]) - X0, t0: 25.2 + i * 0.8 };
    });
    S.n4 = T(g4, 80, 490, '割当確率はどの設計も 1/2（公平なコインが最適：定理1）', { 'font-size': 15, fill: C.muted });
    TZ.note(g4, '論文の表2の数値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['最適な割当確率', 'q = 1/2'], ['最適な切替の間隔', 'm 期（端だけ 2m 期）']],
      venue: 'MANAGEMENT SCIENCE 2023', title: ['Design and Analysis of', 'Switchback Experiments'],
      sub: 'switchback 実験の設計と分析',
      authors: ['Iavor Bojinov, David Simchi-Levi, Jinglong Zhao'], url: 'doi.org/10.1287/mnsc.2022.4583'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.l1.setAttribute('opacity', seg(t, 0.4, 1.2));
    S.x1.setAttribute('opacity', seg(t, 1.6, 2.4));
    S.r1.setAttribute('opacity', seg(t, 3.0, 3.8));
    var u1 = seg(t, 3.8, 6.4);
    S.tl1.cells.forEach(function (c, k) { c.setAttribute('opacity', u1 * 24 > k ? 1 : 0); });
    var u2 = seg(t, 8.6, 11.0);
    S.tl2.cells.forEach(function (c, k) { c.setAttribute('opacity', u2 * 16 > k ? 1 : 0); });
    S.ar2.setAttribute('opacity', seg(t, 11.2, 11.9));
    S.tl2.use.forEach(function (u, k) { u.setAttribute('opacity', seg(t, 12.4 + k * 0.12, 12.8 + k * 0.12)); });
    S.lg2.setAttribute('opacity', seg(t, 12.6, 13.4));
    S.rows3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.6 + i * 1.8, 17.4 + i * 1.8)); });
    S.bars4.forEach(function (b) {
      b.rect.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.8))));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.6, b.t0 + 1.0));
    });
    S.n4.setAttribute('opacity', seg(t, 28.4, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
