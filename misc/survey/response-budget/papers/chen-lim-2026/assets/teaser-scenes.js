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
// teaser-scenes.js — Chen & Lim, When Predictive Fit Misleads: Selecting Marketing Mix Models Using
// Experimental RoAS Benchmarks (arXiv 2611.06111, 2026). Unofficial explainer from the abstract only.
// All scenes are schematics (labelled 模式図); the candidate models and their values are invented.
// Colours: orange = selection by predictive fit; blue = selection against experimental RoAS benchmarks.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'MMM の候補はふつう、<span class="A">予測の当てはまり</span>（R²、MAPE、RMSE）で比べて選ばれる。', en: '' },
    { ja: 'ところが最も当てはまる候補の ROAS が、真の値から最も遠いことが多かった。', en: '' },
    { ja: '<span class="B">実験の ROAS</span> を基準に選ぶと、基準が不正確でも、当てはまりで選ぶより ROAS の回復が良くなった。', en: '' },
    { ja: 'ずれは多重共線性・ノイズ・持ち越しの形の取り違えのもとでも残り、実データでも同じ傾向だった。', en: '' },
    { ja: '実験があれば実験に合わせ、なければ仕様の間での ROAS のばらつきを報告する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 680;
  // invented candidates: [name, fit error (lower = better), estimated ROAS]
  var M = [['A', 0.6, 3.9], ['B', 0.9, 3.2], ['C', 1.3, 2.2], ['D', 1.7, 1.4], ['E', 2.2, 2.6]];
  var TRUE = 2.0, EXP = 2.3, LO = 1.3, HI = 3.3;
  var AX0 = 200, AX1 = 600;
  function rx(v) { return AX0 + v / 5 * (AX1 - AX0); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: ranked by fit =====
    var g1 = S.g[0];
    T(g1, 80, 100, 'MMM の候補（予測誤差の小さい順）', { 'font-size': 15, fill: C.muted });
    S.r1 = M.map(function (m, i) {
      var y = 140 + i * 62, g = el('g', {}, g1);
      T(g, 80, y + 24, '候補 ' + m[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      el('rect', { x: 170, y: y + 6, width: m[1] * 150, height: 26, rx: 4, fill: i === 0 ? C.a : C.gray }, g);
      T(g, 180 + m[1] * 150, y + 26, '誤差 ' + m[1].toFixed(1), { 'font-size': 14, fill: C.muted });
      return g;
    });
    S.s1 = T(g1, 80, 470, '当てはまりで選ぶと → 候補 A', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    S.p1 = TZ.panel(g1, PX, 140, 'ふつうの選び方', C.a, [['標本外の R²', 15], ['MAPE、RMSE', 15], null, ['売上の予測が', 15, C.muted], ['よく当たる候補を選ぶ', 15, C.muted]]);
    TZ.note(g1, '模式図（候補と値は架空）');

    // ROAS axis helper
    function roasAxis(g) {
      el('line', { x1: AX0, x2: AX1, y1: 460, y2: 460, stroke: C.ink, 'stroke-width': 1.5 }, g);
      [0, 1, 2, 3, 4, 5].forEach(function (v) { el('text', { x: rx(v), y: 484, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = v; });
      T(g, AX1, 510, '推定した ROAS', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
      el('line', { x1: rx(TRUE), x2: rx(TRUE), y1: 120, y2: 460, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, g);
      T(g, rx(TRUE), 112, '真の ROAS', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
      return M.map(function (m, i) {
        var y = 150 + i * 62;
        T(g, 80, y + 6, '候補 ' + m[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink });
        return el('circle', { cx: rx(m[2]), cy: y, r: 10, fill: C.gray }, g);
      });
    }

    // ===== scene 2: best fit has far ROAS =====
    var g2 = S.g[1];
    S.d2 = roasAxis(g2);
    S.e2 = el('g', {}, g2);
    el('line', { x1: rx(TRUE), x2: rx(M[0][2]) - 12, y1: 150, y2: 150, stroke: C.a, 'stroke-width': 3 }, S.e2);
    T(S.e2, rx(M[0][2]), 184, '最も当てはまるのに最も遠い', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, PX + 40, 140, 'ずれ', C.a, [['真の ROAS が分かる', 15], ['シミュレーションで', 15], ['よく起きた', 15], null, ['（要旨より）', 15, C.muted]]);
    TZ.note(g2, '模式図（候補と値は架空）');

    // ===== scene 3: select against experiment =====
    var g3 = S.g[2];
    S.band3 = el('rect', { x: rx(LO), y: 120, width: rx(HI) - rx(LO), height: 340, fill: C.bsoft }, g3);
    S.d3 = roasAxis(g3);
    S.x3 = el('g', {}, g3);
    el('line', { x1: rx(EXP), x2: rx(EXP), y1: 120, y2: 460, stroke: C.b, 'stroke-width': 3 }, S.x3);
    T(S.x3, rx(EXP) + 8, 445, '実験の ROAS（区間は広い）', { 'font-size': 14, fill: C.b });
    S.sel3 = el('circle', { cx: rx(M[2][2]), cy: 150 + 2 * 62, r: 16, fill: 'none', stroke: C.b, 'stroke-width': 3 }, g3);
    S.p3 = TZ.panel(g3, PX + 40, 140, '実験を基準に', C.b, [['実験の ROAS に', 15], ['近い候補を選ぶ', 15], null, ['基準が不正確でも', 15, C.muted], ['当てはまりで選ぶより', 15, C.muted], ['回復が良い', 15, C.muted]]);
    TZ.note(g3, '模式図（候補と値は架空）');

    // ===== scene 4: conditions =====
    var g4 = S.g[3];
    T(g4, 80, 110, 'ずれが残った条件（要旨より）', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    S.c4 = ['メディアの支出の多重共線性', 'ノイズ', '持ち越しの形の取り違え'].map(function (s, i) {
      var g = el('g', {}, g4);
      el('rect', { x: 80, y: 140 + i * 64, width: 440, height: 46, rx: 10, fill: '#FCEBDF' }, g);
      T(g, 100, 170 + i * 64, s, { 'font-size': 17, fill: C.a });
      return g;
    });
    S.r4 = el('g', {}, g4);
    el('rect', { x: 80, y: 360, width: 440, height: 46, rx: 10, fill: C.bsoft }, S.r4);
    T(S.r4, 100, 390, '実データの事例でも同じ傾向', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    S.p4 = TZ.panel(g4, PX, 140, '数値は未確認', C.ink, [['設定と数値は', 15], ['本文で確認していない', 15]]);
    TZ.note(g4, '模式図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['実験があるとき', '実験の ROAS で選ぶ'], ['ないとき', '仕様間のばらつきを報告']],
      venue: 'ARXIV 2026', title: ['When Predictive Fit Misleads: Selecting Marketing', 'Mix Models Using Experimental RoAS Benchmarks'], tsize: 24,
      sub: '予測の当てはまりが誤らせるとき：実験の RoAS を基準にした MMM の選択', authors: ['Hao Chen, Alvin Lim'], url: 'arxiv.org/abs/2611.06111'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.r1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.8 + i * 0.5, 1.3 + i * 0.5)); });
    S.s1.setAttribute('opacity', seg(t, 4.0, 4.8));
    S.p1.setAttribute('opacity', seg(t, 5.0, 5.8));
    S.d2.forEach(function (c, i) { c.setAttribute('fill', i === 0 ? H.mix(C.gray, C.a, seg(t, 9.6, 10.4)) : C.gray); });
    S.e2.setAttribute('opacity', seg(t, 10.6, 11.4));
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.8));
    S.band3.setAttribute('opacity', seg(t, 17.0, 17.8));
    S.x3.setAttribute('opacity', seg(t, 17.0, 17.8));
    S.d3.forEach(function (c, i) { c.setAttribute('fill', i === 2 ? H.mix(C.gray, C.b, seg(t, 18.8, 19.6)) : C.gray); });
    S.sel3.setAttribute('opacity', seg(t, 18.8, 19.6));
    S.p3.setAttribute('opacity', seg(t, 20.0, 20.8));
    S.c4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.8 + i * 0.7, 25.4 + i * 0.7)); });
    S.r4.setAttribute('opacity', seg(t, 27.2, 28.0));
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
