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
// teaser-scenes.js — Little, Models and Managers: The Concept of a Decision Calculus (Management Science 1970;
// read as MIT Sloan WP 403-69, 1969). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 draws the ADBUDG curve from the paper's Eq. (1) with the
// Groovy example (min 1.77, max 2.25, current 1.86 at adv = 1, +50% -> 1.95; gamma 2.357, delta 4.333).
// Colours: orange = models managers do not use; blue = decision calculus / ADBUDG.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '経営科学のモデルは<span class="A">管理者に理解されず</span>、ほとんど使われていない。', en: '' },
    { ja: 'Little は、管理者が使うモデルが満たすべき6つの条件を decision calculus としてまとめた。', en: '' },
    { ja: '<span class="B">ADBUDG</span> は、管理者が答えられる4つの判断から広告費とシェアの曲線を決める。', en: '' },
    { ja: '論文の Groovy の例では、判断から決まった指数が 2.357 で、曲線は S 字になる。', en: '' },
    { ja: '判断で較正し S 字にも凹にもなる飽和関数は、いまの Hill 関数と同じ形である。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 680;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: a complex model and a manager =====
    var g1 = S.g[0];
    el('rect', { x: 300, y: 170, width: 200, height: 150, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, g1);
    T(g1, 400, 240, 'モデル', { 'font-size': 20, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(g1, 400, 268, '（中身が見えない）', { 'font-size': 15, fill: C.a, 'text-anchor': 'middle' });
    S.in1 = el('g', {}, g1);
    for (var i = 0; i < 9; i++) {
      el('line', { x1: 200, y1: 150 + i * 24, x2: 296, y2: 190 + i * 13, stroke: C.gray, 'stroke-width': 2 }, S.in1);
    }
    T(S.in1, 190, 148, '入力が増え続ける', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    el('circle', { cx: 120, cy: 400, r: 26, fill: C.gray }, g1);
    T(g1, 120, 452, '管理者', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    S.q1 = el('g', {}, g1);
    el('rect', { x: 160, y: 360, width: 230, height: 44, rx: 22, fill: '#fff', stroke: C.a, 'stroke-width': 1.6 }, S.q1);
    T(S.q1, 275, 388, 'もう一度計算して…', { 'font-size': 16, fill: C.a, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 170, '使われない理由', C.a, [['理解できないモデルは', 15], ['信用されない', 15], null, ['反論のたびに', 15, C.muted], ['複雑さが増す', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: six requirements =====
    var g2 = S.g[1];
    var req = [['単純', '重要な現象だけを入れる'], ['頑健', 'ばかげた答えが出にくい'], ['操作しやすい', 'どの入力を変えればよいか分かる'], ['更新できる', '新しい情報で直せる'], ['重要な点で漏れがない', '測りにくいことは判断で入れる'], ['対話しやすい', '管理者の言葉で入力し、すぐ返る']];
    S.r2 = req.map(function (r, i) {
      var g = el('g', {}, g2), y = 110 + i * 62;
      el('circle', { cx: 120, cy: y, r: 18, fill: C.b }, g);
      T(g, 120, y + 6, String(i + 1), { 'font-size': 16, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' });
      T(g, 152, y + 6, r[0], { 'font-size': 18, 'font-weight': 650, fill: C.b });
      T(g, 380, y + 6, r[1], { 'font-size': 16, fill: C.ink });
      return g;
    });
    TZ.note(g2, '論文 4 節の6つの条件');

    // ===== scene 3: four judgments =====
    var g3 = S.g[2];
    var qs = [['今のシェアは？', '現状'], ['広告費を 0 にしたら？', '下限 min に近づく'], ['広告費を飽和させたら？', '上限 max'], ['広告費を 50% 増やしたら？', '曲がり方が決まる']];
    S.q3 = qs.map(function (q, i) {
      var g = el('g', {}, g3), y = 120 + i * 80;
      el('rect', { x: 80, y: y - 30, width: 330, height: 50, rx: 25, fill: '#fff', stroke: C.b, 'stroke-width': 1.6 }, g);
      T(g, 100, y + 2, q[0], { 'font-size': 17, fill: C.ink });
      T(g, 430, y + 2, '→ ' + q[1], { 'font-size': 16, fill: C.b });
      return g;
    });
    S.p3 = TZ.panel(g3, PX, 150, '4つの判断', C.b, [['答えから δ と γ が', 15], ['1通りに決まる', 15], null, ['γ > 1 なら S 字', 15, C.ink, 600], ['0 < γ ≤ 1 なら凹', 15, C.ink, 600]]);
    TZ.note(g3, '模式図（判断の項目は論文 5.1 節）');

    // ===== scene 4: Groovy curve =====
    var g4 = S.g[3];
    var mn = 1.77, mx = 2.25, gam = 2.357, del = 4.333;
    function sh(a) { var p = Math.pow(a, gam); return mn + (mx - mn) * p / (del + p); }
    var X0 = 110, X1 = 590, Y0 = 430, Y1 = 120, AM = 4, S0 = 1.7, S1 = 2.3;
    function px(a) { return X0 + a / AM * (X1 - X0); }
    function py(s) { return Y0 - (s - S0) / (S1 - S0) * (Y0 - Y1); }
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: X0, x2: X0, y1: Y0, y2: Y1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    [1.8, 2.0, 2.2].forEach(function (s) {
      el('line', { x1: X0, x2: X1, y1: py(s), y2: py(s), stroke: C.hair }, g4);
      T(g4, X0 - 8, py(s) + 5, s.toFixed(1) + '%', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    });
    [0, 1, 2, 3, 4].forEach(function (a) { T(g4, px(a), Y0 + 22, a + '×', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }); });
    T(g4, X1, Y0 + 46, '広告費（今の水準 = 1×）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g4, X0 - 10, Y1 - 24, '1期後のシェア', { 'font-size': 15, fill: C.muted });
    el('line', { x1: X0, x2: X1, y1: py(mx), y2: py(mx), stroke: C.b, 'stroke-dasharray': '5 5' }, g4);
    T(g4, X1, py(mx) - 8, '飽和 2.25%', { 'font-size': 14, fill: C.b, 'text-anchor': 'end' });
    var d = '';
    for (var k = 0; k <= 100; k++) { var a = AM * k / 100; d += (k ? 'L' : 'M') + px(a).toFixed(1) + ' ' + py(sh(a)).toFixed(1); }
    S.c4 = el('path', { d: d, fill: 'none', stroke: C.b, 'stroke-width': 4, 'stroke-dasharray': 1200, 'stroke-dashoffset': 1200 }, g4);
    S.pt4 = [[0, 1.77, '0 なら 1.77%'], [1, 1.86, '今 1.86%'], [1.5, 1.95, '50% 増で 1.95%']].map(function (p, i) {
      var g = el('g', {}, g4);
      el('circle', { cx: px(p[0]), cy: py(p[1]), r: 7, fill: C.b }, g);
      T(g, px(p[0]) + 12, py(p[1]) + (i === 0 ? 28 : 22), p[2], { 'font-size': 15, 'font-weight': 600, fill: C.b });
      return g;
    });
    S.p4 = TZ.panel(g4, PX + 20, 150, 'Groovy の例', C.b, [['γ = 2.357、δ = 4.333', 15, C.ink, 600], ['（論文の出力の表）', 15], null, ['少ない広告費では', 15, C.muted], ['シェアがほとんど動かない', 15, C.muted]]);
    TZ.note(g4, '論文の式 (1) と例の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['条件', '6つ'], ['反応曲線を決める判断', '4つ']],
      venue: 'MANAGEMENT SCIENCE 1970', title: ['Models and Managers:', 'The Concept of a Decision Calculus'], tsize: 30,
      sub: 'モデルと管理者：decision calculus という考え方', authors: ['John D. C. Little'], url: 'doi.org/10.1287/mnsc.16.8.B466'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.in1.setAttribute('opacity', seg(t, 1.0, 2.0));
    S.q1.setAttribute('opacity', seg(t, 2.8, 3.4) * (0.6 + 0.4 * Math.abs(Math.sin(t * 2))));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    S.r2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.6 + i * 0.9, 9.2 + i * 0.9)); });
    S.q3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.6 + i * 0.9, 17.2 + i * 0.9)); });
    S.p3.setAttribute('opacity', seg(t, 20.4, 21.2));
    S.c4.setAttribute('stroke-dashoffset', 1200 * (1 - seg(t, 24.6, 26.8)));
    S.pt4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 25.4 + i * 0.6, 25.9 + i * 0.6)); });
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
