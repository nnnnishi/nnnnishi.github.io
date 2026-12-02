// ---- shared helpers for the response-budget explainer teasers (Japanese-only pages; copied from the appointment-slot pages) ----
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
// teaser-scenes.js — F. M. Bass, N. Bruce, S. Majumdar, B. P. S. Murthi, Wearout Effects of Different Advertising
// Themes (Marketing Science 26(2), 2007). Unofficial explainer written from the abstract.
// All scenes are schematics (labelled 模式図); no numbers from the paper are drawn.
// Colours: orange = one message / one effect for the whole budget; blue = theme-by-theme wearout and reallocation.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '従来の反応モデルは<span class="A">予算全体を1つのメッセージに使う</span>とみなす。', en: '' },
    { ja: '実際には、価格や製品を訴える複数のテーマを並行して流す（この論文では5つ）。', en: '' },
    { ja: '<span class="B">テーマごとに飽き（ウェアアウト）の速さが違う</span>ことを、ベイズの動的線形モデルで推定する。', en: '' },
    { ja: '推定にもとづいてテーマ間で予算を配り直すと、需要が大きく増えた。', en: '' },
    { ja: '施策ごとに効き目の時間変化を持たせ、それを配分に使う例。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  var NAMES = ['テーマ A', 'テーマ B', 'テーマ C', 'テーマ D', 'テーマ E'];
  var DECAY = [0.04, 0.09, 0.065, 0.15, 0.02];   // schematic wearout speeds
  var SHADE = [1, 0.8, 0.62, 0.46, 0.32];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: one message =====
    var g1 = S.g[0];
    S.m1 = el('g', {}, g1);
    el('rect', { x: 90, y: 180, width: 200, height: 80, rx: 12, fill: C.a }, S.m1);
    T(S.m1, 190, 228, '広告予算 全体', { 'font-size': 17, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' });
    el('line', { x1: 295, x2: 360, y1: 220, y2: 220, stroke: C.ink, 'stroke-width': 2 }, S.m1);
    el('path', { d: 'M370,220 l-10,-6 l0,12 z', fill: C.ink }, S.m1);
    el('rect', { x: 380, y: 180, width: 200, height: 80, rx: 12, fill: '#fff', stroke: C.a, 'stroke-width': 2 }, S.m1);
    T(S.m1, 480, 214, '1 つのメッセージ', { 'font-size': 16, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(S.m1, 480, 240, '効き目も 1 つ', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 140, '暗黙の仮定', C.a, [['どのテーマにいくら', 15], ['使うかを決められない', 15]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: five themes in parallel =====
    var g2 = S.g[1];
    T(g2, 90, 110, '週ごとの出稿（テーマ別）', { 'font-size': 15, fill: C.muted });
    var rr = H.rng(3);
    S.t2 = NAMES.map(function (nm, i) {
      var g = el('g', {}, g2), y = 150 + i * 60;
      T(g, 170, y + 22, nm, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      for (var k = 0; k < 14; k++) {
        var on = rr() < 0.55;
        if (on) el('rect', { x: 190 + k * 30, y: y + 4, width: 24, height: 26, rx: 3, fill: C.b, 'fill-opacity': SHADE[i] }, g);
        else el('rect', { x: 190 + k * 30, y: y + 4, width: 24, height: 26, rx: 3, fill: '#fff', stroke: C.hair }, g);
      }
      return g;
    });
    S.p2 = TZ.panel(g2, PX, 140, '広告のポートフォリオ', C.b, [['価格を訴える広告', 15], ['製品を訴える広告 …', 15], null, ['各テーマに複数の表現', 15, C.muted]]);
    TZ.note(g2, '模式図（出稿のパターンは架空）');

    // ===== scene 3: different wearout curves =====
    var g3 = S.g[2];
    el('line', { x1: 90, x2: 600, y1: 440, y2: 440, stroke: C.ink, 'stroke-width': 1.2 }, g3);
    el('line', { x1: 90, x2: 90, y1: 130, y2: 440, stroke: C.ink, 'stroke-width': 1.2 }, g3);
    T(g3, 600, 466, '出稿を続けた期間 →', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g3, 98, 142, '効き目', { 'font-size': 14, fill: C.muted });
    S.c3 = DECAY.map(function (d, i) {
      var pts = [];
      for (var k = 0; k <= 50; k++) pts.push((90 + k * 9.6) + ',' + (440 - 260 * Math.exp(-d * k * 0.5)));
      var g = el('g', {}, g3);
      el('polyline', { points: pts.join(' '), fill: 'none', stroke: C.b, 'stroke-opacity': SHADE[i], 'stroke-width': 3 }, g);
      T(g, 90 + 50 * 9.6 + 8, 440 - 260 * Math.exp(-d * 25) + 5, NAMES[i].replace('テーマ ', ''), { 'font-size': 15, 'font-weight': 650, fill: C.b, 'fill-opacity': Math.max(0.5, SHADE[i]) });
      return g;
    });
    S.p3 = TZ.panel(g3, PX, 140, 'ウェアアウトと忘却', C.b, [['同じ広告を見続けると', 15], ['効き目が落ちる（飽き）', 15], ['記憶は薄れる（忘却）', 15], null, ['落ちる速さはテーマで違う', 15, C.muted]]);
    TZ.note(g3, '模式図（曲線の形は架空）');

    // ===== scene 4: reallocation =====
    var g4 = S.g[3];
    T(g4, 90, 110, 'テーマ間の予算の割合', { 'font-size': 15, fill: C.muted });
    var before = [0.2, 0.2, 0.2, 0.2, 0.2], after = [0.3, 0.12, 0.2, 0.06, 0.32];
    S.b4 = NAMES.map(function (nm, i) {
      var y = 150 + i * 58;
      T(g4, 170, y + 24, nm, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      el('rect', { x: 190, y: y + 4, width: before[i] * 1000, height: 14, fill: C.gray }, g4);
      var r = el('rect', { x: 190, y: y + 20, width: before[i] * 1000, height: 14, fill: C.b }, g4);
      return { r: r, w0: before[i] * 1000, w1: after[i] * 1000 };
    });
    T(g4, 190, 460, '灰色 = 元の割合、青 = 配り直した割合', { 'font-size': 14, fill: C.muted });
    S.p4 = TZ.panel(g4, PX, 140, '配り直す', C.b, [['推定したパラメータで', 15], ['テーマ間の割合を決める', 15], null, ['論文：配り直しで', 15, C.ink, 600], ['需要が大きく増えた', 15, C.ink, 600], ['（要旨に数値はない）', 14, C.muted]]);
    TZ.note(g4, '模式図（割合は架空）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['推定するもの', 'テーマごとのウェアアウト'], ['使い道', 'テーマ間の予算配分']],
      venue: 'MARKETING SCIENCE 2007', title: ['Wearout Effects of Different Advertising Themes:', 'A Dynamic Bayesian Model of the', 'Advertising-Sales Relationship'], tsize: 26,
      sub: '広告のテーマごとに異なるウェアアウト効果', authors: ['F. M. Bass, N. Bruce, S. Majumdar, B. P. S. Murthi'], url: 'doi.org/10.1287/mksc.1060.0208'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.m1.setAttribute('opacity', seg(t, 0.6, 1.4));
    S.p1.setAttribute('opacity', seg(t, 3.0, 3.6));
    S.t2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.6 + i * 0.5, 9.1 + i * 0.5)); });
    S.p2.setAttribute('opacity', seg(t, 11.4, 12.0));
    S.c3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.8 + i * 0.6, 17.3 + i * 0.6)); });
    S.p3.setAttribute('opacity', seg(t, 19.8, 20.4));
    S.b4.forEach(function (b, i) { var k = seg(t, 25.4 + i * 0.3, 26.8 + i * 0.3); b.r.setAttribute('width', b.w0 + (b.w1 - b.w0) * k); });
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
