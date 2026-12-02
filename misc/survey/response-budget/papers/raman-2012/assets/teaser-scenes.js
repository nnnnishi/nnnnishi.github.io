// ---- shared helpers for the appointment-slot explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Raman, Mantrala, Sridhar & Tang, Optimal Resource Allocation with Time-varying Marketing
// Effectiveness, Margins and Costs (Journal of Interactive Marketing 2012). Unofficial explainer from the abstract.
// All scenes are schematics (labelled 模式図); no numbers are taken from the paper.
// Colours: orange = instrument A; blue = instrument B.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">施策 A</span> と <span class="B">施策 B</span> の効き目は計画期間の中で時間とともに変わる。', en: '' },
    { ja: '媒体の費用と製品のマージンも、時期によって変わる。', en: '' },
    { ja: '有限期間の最適制御で解くと、予算の重点を施策間で移すべき時期が分かる。', en: '' },
    { ja: '解の構造は古典的な Nerlove–Arrow モデルに似ている。三つ以上の施策にも広げられる。', en: '' },
    { ja: '時変の効き目を推定したあと、それを使って時期ごとの配分を決める研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 670;
  var X0 = 110, X1 = 580;
  function sx(t) { return X0 + t * (X1 - X0); }
  function bA(t) { return 0.8 - 0.5 * t; }
  function bB(t) { return 0.25 + 0.55 * t * t; }
  function cur(f, y0, h) { var d = ''; for (var k = 0; k <= 50; k++) { var t = k / 50; d += (k ? 'L' : 'M') + sx(t).toFixed(1) + ',' + (y0 - h * f(t)).toFixed(1); } return d; }
  function axes(g, y0, h, yl) {
    el('line', { x1: X0, y1: y0, x2: X1, y2: y0, stroke: C.ink, 'stroke-width': 1.5 }, g);
    el('line', { x1: X0, y1: y0, x2: X0, y2: y0 - h - 10, stroke: C.ink, 'stroke-width': 1.5 }, g);
    T(g, X0 + 8, y0 - h - 16, yl, { 'font-size': 15, fill: C.muted });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: effectiveness over time =====
    var g1 = S.g[0];
    axes(g1, 430, 290, '効き目 β(t)');
    T(g1, X1, 458, '時間 →（計画期間の終わりまで）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    S.cA = el('path', { d: cur(bA, 430, 300), fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': 700, 'stroke-dashoffset': 700 }, g1);
    S.cB = el('path', { d: cur(bB, 430, 300), fill: 'none', stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': 700, 'stroke-dashoffset': 700 }, g1);
    S.lA = T(g1, sx(0.04), 430 - 300 * bA(0) - 14, '施策 A', { 'font-size': 15, fill: C.a, 'font-weight': 650 });
    S.lB = T(g1, sx(0.97), 430 - 300 * bB(1) - 14, '施策 B', { 'font-size': 15, fill: C.b, 'font-weight': 650, 'text-anchor': 'end' });
    S.p1 = TZ.panel(g1, PX, 140, '時変の効き目', C.ink, [['これまでの多くのモデルでは', 15, C.muted], ['効き目は一定', 15, C.muted], null, ['この論文では', 15], ['効き目が時間で変わる', 15]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: margin and costs =====
    var g2 = S.g[1];
    axes(g2, 250, 120, 'マージン m(t)');
    el('path', { d: cur(function (t) { return 0.7 - 0.3 * t; }, 250, 120), fill: 'none', stroke: C.ink, 'stroke-width': 2.6 }, g2);
    axes(g2, 450, 120, '媒体の費用 c(t)');
    el('path', { d: cur(function (t) { return 0.3 + 0.4 * t; }, 450, 120), fill: 'none', stroke: C.a, 'stroke-width': 2.6 }, g2);
    el('path', { d: cur(function (t) { return 0.6 - 0.25 * t; }, 450, 120), fill: 'none', stroke: C.b, 'stroke-width': 2.6 }, g2);
    T(g2, X1, 478, '時間 →', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    S.p2 = TZ.panel(g2, PX, 140, '三つの時変の要素', C.ink, [['施策ごとの効き目', 15], ['施策ごとの媒体の費用', 15], ['製品のマージン', 15], null, ['独占企業、有限の計画期間', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: budget share shifting =====
    var g3 = S.g[2];
    T(g3, 70, 100, '時期ごとの予算の取り分', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    var N = 10;
    S.bars3 = [];
    for (var k = 0; k < N; k++) {
      var t = (k + 0.5) / N, sh = bA(t) / (bA(t) + bB(t)), sh2 = 1 / (1 + Math.exp(-12 * (sh - 0.5)));
      var x = X0 + k * (X1 - X0) / N, w = (X1 - X0) / N - 6, H0 = 280, y = 130;
      var g = el('g', {}, g3);
      el('rect', { x: x, y: y, width: w, height: H0 * sh2, fill: C.a }, g);
      el('rect', { x: x, y: y + H0 * sh2, width: w, height: H0 * (1 - sh2), fill: C.b }, g);
      S.bars3.push(g);
    }
    T(g3, X1, 440, '時間 →', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    S.sw = el('line', { x1: sx(0.5), x2: sx(0.5), y1: 118, y2: 422, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, g3);
    S.swl = T(g3, sx(0.5), 470, '重点を移す時期', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle', 'font-weight': 650 });
    S.p3 = TZ.panel(g3, PX, 140, '有限期間の最適制御', C.ink, [['移すべきか', 15], ['移すならいつか', 15], null, ['橙 = 施策 A', 15, C.a], ['青 = 施策 B', 15, C.b]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: Nerlove–Arrow structure, >2 instruments =====
    var g4 = S.g[3];
    var bx = 110, by = 200;
    el('rect', { x: bx + 150, y: by, width: 170, height: 90, rx: 12, fill: C.panel, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    T(g4, bx + 235, by + 40, 'のれんのストック', { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle', 'font-weight': 650 });
    T(g4, bx + 235, by + 66, 'S(t)', { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
    var INS = [['施策 A', C.a, by - 50], ['施策 B', C.b, by + 45], ['施策 C …', C.gray, by + 140]];
    S.ins = INS.map(function (a, i) {
      var g = el('g', {}, g4);
      el('rect', { x: bx - 40, y: a[2], width: 100, height: 40, rx: 8, fill: a[1], 'fill-opacity': i === 2 ? 1 : 0.9 }, g);
      T(g, bx + 10, a[2] + 26, a[0], { 'font-size': 15, fill: i === 2 ? C.ink : '#fff', 'text-anchor': 'middle', 'font-weight': 600 });
      el('line', { x1: bx + 62, y1: a[2] + 20, x2: bx + 146, y2: by + 45, stroke: a[1] === C.gray ? C.muted : a[1], 'stroke-width': 2.4 }, g);
      T(g, bx + 100, a[2] + 20 + (by + 45 - a[2] - 20) / 2 - 8, 'β(t)', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      return g;
    });
    el('line', { x1: bx + 235, y1: by + 92, x2: bx + 235, y2: by + 160, stroke: C.muted, 'stroke-width': 2, 'stroke-dasharray': '4 4' }, g4);
    T(g4, bx + 250, by + 140, '減衰 δ', { 'font-size': 15, fill: C.muted });
    el('line', { x1: bx + 322, y1: by + 45, x2: bx + 420, y2: by + 45, stroke: C.ink, 'stroke-width': 2.4 }, g4);
    T(g4, bx + 430, by + 50, '売上・利益', { 'font-size': 15, fill: C.ink });
    S.p4 = TZ.panel(g4, PX, 140, 'Nerlove–Arrow に似た構造', C.ink, [['効き目の時間変化が', 15], ['一般の形でも成り立つ', 15], null, ['施策が三つ以上でも', 15], ['解を広げられる', 15]]);
    T(g4, 70, 470, '図は Nerlove–Arrow 型のモデルの一般的な模式図（論文の定式化は未確認）', { 'font-size': 14, fill: C.muted });
    TZ.note(g4, '模式図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['時変の要素', '効き目・マージン・費用'], ['分かること', '重点を移す時期']],
      venue: 'JOURNAL OF INTERACTIVE MARKETING 2012', title: ['Optimal Resource Allocation with Time-varying', 'Marketing Effectiveness, Margins and Costs'], tsize: 26,
      sub: '効き目・マージン・費用が時間で変わるもとでの最適な資源配分', authors: ['K. Raman, M. K. Mantrala, S. Sridhar, Y. E. Tang'], url: 'doi.org/10.1016/j.intmar.2011.05.001'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.cA.setAttribute('stroke-dashoffset', 700 * (1 - seg(t, 0.8, 3.0)));
    S.cB.setAttribute('stroke-dashoffset', 700 * (1 - seg(t, 1.6, 3.8)));
    S.lA.setAttribute('opacity', seg(t, 1.2, 1.8));
    S.lB.setAttribute('opacity', seg(t, 3.4, 4.0));
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    S.p2.setAttribute('opacity', seg(t, 10.0, 10.8));
    S.bars3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.6 + i * 0.25, 17.0 + i * 0.25)); });
    S.sw.setAttribute('opacity', seg(t, 19.8, 20.4));
    S.swl.setAttribute('opacity', seg(t, 20.2, 20.8));
    S.p3.setAttribute('opacity', seg(t, 18.0, 18.8));
    S.ins.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.6 + i * 1.2, 25.2 + i * 1.2)); });
    S.p4.setAttribute('opacity', seg(t, 27.0, 27.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
