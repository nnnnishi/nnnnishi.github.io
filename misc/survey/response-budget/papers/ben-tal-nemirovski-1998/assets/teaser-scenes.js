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
// teaser-scenes.js — Ben-Tal & Nemirovski, Robust Convex Optimization (Math. Oper. Res. 1998). Unofficial explainer.
// Scenes 1 and 3 are schematics (labelled 模式図). Scene 2 uses the truss example in Section 1 of the paper
// (compliance 1 vs >= 3360 for the single-load design, 1.0024 vs 1.003 for the robust design).
// Scene 4 summarises the tractability results of Section 3.
// Colours: orange = nominal solution / NP-hard cases; blue = robust counterpart / tractable cases.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'ふつうはデータを名目値に固定して解き、<span class="A">名目の最適解</span>を得る。', en: '' },
    { ja: 'トラスの設計の例では、荷重が 10 分の 1 の大きさでずれるとコンプライアンスが 3360 倍以上になった。', en: '' },
    { ja: '<span class="B">ロバスト対応問題</span>は、係数が楕円体のどこにあっても制約を守る解を選ぶ。', en: '' },
    { ja: '楕円体なら LP は SOCP、二次制約つき計画は SDP で解けるが、楕円体の共通部分では NP 困難になる。', en: '' },
    { ja: '不確実な凸計画を、すべてのデータで制約を守る問題として計算できる形にした研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  // ---- schematic LP in the plane: max c'x s.t. (a0 + P u)'x <= b for all ||u|| <= 1, 0 <= x <= 3.6 ----
  var A0 = [1, 0.8], B = 4, RHO = 0.28, CV = [1, 1.25];
  var X0 = 110, Y0 = 470, SC = 100;           // plot origin and pixels per unit
  function px(p) { return [X0 + p[0] * SC, Y0 - p[1] * SC]; }
  function clip(poly, a, b) {                  // keep a'x <= b
    var out = [];
    for (var i = 0; i < poly.length; i++) {
      var p = poly[i], q = poly[(i + 1) % poly.length];
      var fp = a[0] * p[0] + a[1] * p[1] - b, fq = a[0] * q[0] + a[1] * q[1] - b;
      if (fp <= 0) out.push(p);
      if (fp * fq < 0) { var s = fp / (fp - fq); out.push([p[0] + s * (q[0] - p[0]), p[1] + s * (q[1] - p[1])]); }
    }
    return out;
  }
  function best(poly) { var m = poly[0]; poly.forEach(function (p) { if (CV[0] * p[0] + CV[1] * p[1] > CV[0] * m[0] + CV[1] * m[1]) m = p; }); return m; }
  function path(poly) { return poly.map(function (p, i) { var q = px(p); return (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' ') + ' Z'; }
  var BOX = [[0, 0], [3.6, 0], [3.6, 2.6], [0, 2.6]];
  var NOM = clip(BOX, A0, B);
  var ROB = BOX.slice();
  for (var k = 0; k < 90; k++) { var th = 2 * Math.PI * k / 90; ROB = clip(ROB, [A0[0] + RHO * Math.cos(th), A0[1] + RHO * Math.sin(th)], B); }
  function lineFor(a, g, attrs) {               // the line a'x = b, drawn across the box
    var pts = [];
    [[0, null], [3.9, null], [null, 0], [null, 3.9]].forEach(function (f) {
      var p = f[0] != null ? [f[0], (B - a[0] * f[0]) / a[1]] : [(B - a[1] * f[1]) / a[0], f[1]];
      if (p[0] >= -0.01 && p[0] <= 3.91 && p[1] >= -0.01 && p[1] <= 3.91) pts.push(p);
    });
    var p = px(pts[0]), q = px(pts[1]);
    return el('line', Object.assign({ x1: p[0], y1: p[1], x2: q[0], y2: q[1] }, attrs), g);
  }
  function axes(g) {
    el('line', { x1: X0, y1: Y0, x2: X0 + 400, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g);
    el('line', { x1: X0, y1: Y0, x2: X0, y2: Y0 - 380, stroke: C.ink, 'stroke-width': 1.5 }, g);
    T(g, X0 + 405, Y0 + 6, '<tspan class="mi">x</tspan>₁', { 'font-size': 17, fill: C.ink });
    T(g, X0 - 8, Y0 - 384, '<tspan class="mi">x</tspan>₂', { 'font-size': 17, fill: C.ink, 'text-anchor': 'end' });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: nominal LP =====
    var g1 = S.g[0];
    axes(g1);
    S.n1 = el('path', { d: path(NOM), fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, g1);
    var nb = px(best(NOM));
    S.o1 = el('g', {}, g1);
    el('circle', { cx: nb[0], cy: nb[1], r: 9, fill: C.a }, S.o1);
    T(S.o1, nb[0] + 14, nb[1] - 12, '名目の最適解', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    T(g1, X0 + 20, 62, '制約 <tspan class="mi">a</tspan>⁰ᵀ<tspan class="mi">x</tspan> ≤ <tspan class="mi">b</tspan>（係数は名目値）', { 'font-size': 15, fill: C.muted });
    S.p1 = TZ.panel(g1, PX, 140, '名目のデータで解く', C.a, [['係数を推定値に固定し、', 15], ['ふつうの LP として解く', 15], null, ['最適解は実行可能領域の', 15, C.muted], ['角に張りつく', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: truss example =====
    var g2 = S.g[1];
    T(g2, 80, 80, '片持ちトラスのコンプライアンス（小さいほど硬い。論文 1 節の例）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    T(g2, 80, 150, '1つの荷重に最適な設計', { 'font-size': 18, 'font-weight': 650, fill: C.a });
    T(g2, 80, 190, '設計に使った荷重 <tspan class="mi">f</tspan>*', { 'font-size': 16, fill: C.ink });
    T(g2, 560, 190, '1', { 'font-size': 22, 'font-weight': 650, fill: C.ink, 'text-anchor': 'end' });
    T(g2, 80, 230, '大きさ 0.1 の別の荷重（最大）', { 'font-size': 16, fill: C.ink });
    S.big = T(g2, 560, 236, '3360 以上', { 'font-size': 36, 'font-weight': 700, fill: C.a, 'text-anchor': 'end' });
    S.rob2 = el('g', {}, g2);
    T(S.rob2, 80, 320, 'ロバストな設計', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    T(S.rob2, 80, 360, '設計に使った荷重 <tspan class="mi">f</tspan>*', { 'font-size': 16, fill: C.ink });
    T(S.rob2, 560, 360, '1.0024', { 'font-size': 22, 'font-weight': 650, fill: C.ink, 'text-anchor': 'end' });
    T(S.rob2, 80, 400, '大きさ 0.1 の別の荷重（最大）', { 'font-size': 16, fill: C.ink });
    T(S.rob2, 560, 404, '1.003', { 'font-size': 30, 'font-weight': 700, fill: C.b, 'text-anchor': 'end' });
    S.p2 = TZ.panel(g2, PX, 140, '名目の解は脆い', C.a, [['荷重が少しずれると', 15], ['3,000 倍以上悪くなる', 15, C.a, 650], null, ['ロバストな設計は', 15, C.muted], ['名目の性能をほぼ保つ', 15, C.muted]]);
    TZ.note(g2, '論文の本文の値');

    // ===== scene 3: robust counterpart =====
    var g3 = S.g[2];
    axes(g3);
    el('path', { d: path(NOM), fill: 'none', stroke: C.a, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, g3);
    S.l3 = [];
    for (var j = 0; j < 12; j++) {
      var th = 2 * Math.PI * j / 12;
      S.l3.push(lineFor([A0[0] + RHO * Math.cos(th), A0[1] + RHO * Math.sin(th)], g3, { stroke: C.gray, 'stroke-width': 1.3 }));
    }
    S.r3 = el('path', { d: path(ROB), fill: C.bsoft, stroke: C.b, 'stroke-width': 2.2 }, g3);
    var rb = px(best(ROB));
    S.o3 = el('g', {}, g3);
    el('circle', { cx: rb[0], cy: rb[1], r: 9, fill: C.b }, S.o3);
    T(S.o3, rb[0] + 14, rb[1] - 14, 'ロバストな解', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(g3, X0 + 20, 62, '係数 <tspan class="mi">a</tspan> = <tspan class="mi">a</tspan>⁰ + <tspan class="mi">Pu</tspan>,  ‖<tspan class="mi">u</tspan>‖ ≤ 1 のすべてで守る', { 'font-size': 15, fill: C.muted });
    S.p3 = TZ.panel(g3, PX, 140, 'ロバスト対応問題', C.b, [['無限個の制約が', 15], ['1本の円錐二次制約になる', 15], null, ['<tspan class="mi">a</tspan>⁰ᵀ<tspan class="mi">x</tspan> + ‖<tspan class="mi">P</tspan>ᵀ<tspan class="mi">x</tspan>‖ ≤ <tspan class="mi">b</tspan>', 17, C.b, 650]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: tractability table =====
    var g4 = S.g[3];
    var cols = [300, 470], cw = 160;
    T(g4, cols[0] + cw / 2, 92, '楕円体', { 'font-size': 16, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g4, cols[1] + cw / 2, 92, '楕円体の共通部分', { 'font-size': 16, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    var rows = [['LP', ['SOCP', 1], ['SOCP', 1]], ['凸二次制約つき計画', ['SDP', 1], ['NP 困難', 0]], ['円錐二次計画', ['SDP', 1], ['NP 困難', 0]], ['SDP', ['NP 困難', 0], null]];
    S.r4 = rows.map(function (r, i) {
      var g = el('g', {}, g4), y = 120 + i * 80;
      T(g, 280, y + 40, r[0], { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
      [r[1], r[2]].forEach(function (c, k) {
        if (!c) return;
        el('rect', { x: cols[k], y: y + 8, width: cw - 10, height: 54, rx: 8, fill: c[1] ? C.bsoft : '#FCEBDF' }, g);
        T(g, cols[k] + (cw - 10) / 2, y + 41, c[0], { 'font-size': 17, 'font-weight': 650, fill: c[1] ? C.b : C.a, 'text-anchor': 'middle' });
      });
      return g;
    });
    S.p4 = TZ.panel(g4, PX, 140, '扱いやすさの境目', C.ink, [['青：内点法で解ける形', 15, C.b], ['橙：NP 困難', 15, C.a], null, ['SDP は特殊な構造か', 15, C.muted], ['近似の SDP で扱う', 15, C.muted]]);
    TZ.note(g4, '論文 3 節の結果をまとめたもの');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['楕円体の不確実性', 'LP → SOCP、二次 → SDP'], ['楕円体の共通部分', 'NP 困難']],
      venue: 'MATHEMATICS OF OPERATIONS RESEARCH 1998', title: ['Robust Convex Optimization'],
      sub: 'ロバスト凸最適化', authors: ['A. Ben-Tal, A. Nemirovski'], url: 'doi.org/10.1287/moor.23.4.769'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.n1.setAttribute('opacity', seg(t, 0.6, 1.6));
    S.o1.setAttribute('opacity', seg(t, 2.4, 3.2));
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    S.big.setAttribute('opacity', seg(t, 10.0, 10.8));
    S.rob2.setAttribute('opacity', seg(t, 12.0, 12.8));
    S.p2.setAttribute('opacity', seg(t, 11.0, 11.8));
    S.l3.forEach(function (l, i) { l.setAttribute('opacity', seg(t, 16.8 + i * 0.15, 17.2 + i * 0.15)); });
    S.r3.setAttribute('opacity', seg(t, 19.2, 20.2));
    S.o3.setAttribute('opacity', seg(t, 20.6, 21.4));
    S.p3.setAttribute('opacity', seg(t, 18.0, 18.8));
    S.r4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.6 + i * 0.9, 25.2 + i * 0.9)); });
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
