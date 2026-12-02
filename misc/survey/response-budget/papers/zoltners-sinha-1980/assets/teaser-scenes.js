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
// teaser-scenes.js — Zoltners, Sinha, Integer Programming Models for Sales Resource Allocation
// (Management Science 1980). Unofficial explainer written from the abstract.
// All scenes are schematics (labelled 模式図); the abstract gives no numbers.
// Colours: orange = the many separate allocation decisions / existing models; blue = the common framework
// and the general integer programming model.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '営業の組織は限られた営業資源の<span class="A">さまざまな配分</span>を決めなければならない。', en: '' },
    { ja: '論文は配分をモデル化する実用的な枠組みを示し、既存のモデルをその中で整理する。', en: '' },
    { ja: '<span class="B">整数計画の一般モデル</span>は複数の資源・期間と持ち越し・分離できない反応・リスクを含む。', en: '' },
    { ja: '実装例では、営業の管理者と担当者が配分の案をすばやく作って比べられた。', en: '' },
    { ja: '配分の問題を整数計画として書く流れの早い例。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 680;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // scene 1: resource -> many targets
    var g1 = S.g[0];
    el('rect', { x: 80, y: 230, width: 150, height: 70, rx: 12, fill: C.panel }, g1);
    T(g1, 155, 260, '営業資源', { 'font-size': 17, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g1, 155, 284, '（訪問の時間など）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    var tg = ['顧客', '見込み客', '製品', '地域', '期間'];
    S.t1 = tg.map(function (s, i) {
      var g = el('g', {}, g1), y = 110 + i * 78;
      el('path', { d: 'M232 265 C 320 265, 330 ' + (y + 20) + ', 420 ' + (y + 20), fill: 'none', stroke: C.a, 'stroke-width': 2 }, g);
      el('rect', { x: 420, y: y, width: 160, height: 40, rx: 20, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.4 }, g);
      T(g, 500, y + 26, s, { 'font-size': 16, fill: C.a, 'text-anchor': 'middle' });
      return g;
    });
    S.p1 = TZ.panel(g1, PX, 170, '配分の決定', C.a, [['どこに、どれだけ', 15], ['割り振るか', 15]]);
    TZ.note(g1, '模式図');

    // scene 2: framework organises existing models
    var g2 = S.g[1];
    S.m2 = [0, 1, 2, 3, 4, 5].map(function (i) {
      var x = 90 + (i % 3) * 170, y = 120 + Math.floor(i / 3) * 80;
      var g = el('g', {}, g2);
      el('rect', { x: x, y: y, width: 140, height: 50, rx: 10, fill: '#fff', stroke: C.a, 'stroke-width': 1.4 }, g);
      T(g, x + 70, y + 31, '既存のモデル ' + (i + 1), { 'font-size': 15, fill: C.a, 'text-anchor': 'middle' });
      return g;
    });
    S.f2 = el('g', {}, g2);
    el('rect', { x: 80, y: 330, width: 500, height: 80, rx: 14, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.f2);
    T(S.f2, 330, 378, '営業資源の配分をモデル化する枠組み', { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    for (var j = 0; j < 3; j++) el('path', { d: 'M' + (160 + j * 170) + ' 280 l0 44 m-7 -9 l7 9 l7 -9', fill: 'none', stroke: C.b, 'stroke-width': 2 }, S.f2);
    S.p2 = TZ.panel(g2, PX, 170, '整理する', C.b, [['ばらばらのモデルを', 15], ['1つの枠組みで並べる', 15]]);
    TZ.note(g2, '模式図');

    // scene 3: general model features
    var g3 = S.g[2];
    el('rect', { x: 200, y: 210, width: 260, height: 90, rx: 14, fill: C.b }, g3);
    T(g3, 330, 250, '整数計画の', { 'font-size': 18, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' });
    T(g3, 330, 278, '一般モデル', { 'font-size': 18, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' });
    var ft = [['複数の資源', 90, 120], ['複数の期間と持ち越し', 380, 120], ['分離できない反応', 90, 400], ['リスク', 420, 400]];
    S.c3 = ft.map(function (f) {
      var g = el('g', {}, g3);
      el('rect', { x: f[1], y: f[2] - 30, width: 210, height: 46, rx: 23, fill: '#fff', stroke: C.b, 'stroke-width': 1.6 }, g);
      T(g, f[1] + 105, f[2] - 1, f[0], { 'font-size': 16, fill: C.b, 'text-anchor': 'middle' });
      el('line', { x1: f[1] + 105, y1: f[2] + (f[2] < 200 ? 16 : -30), x2: 330, y2: f[2] < 200 ? 210 : 300, stroke: C.b, 'stroke-width': 1.5 }, g);
      return g;
    });
    TZ.note(g3, '模式図（要素は要旨による）');

    // scene 4: implementation loop
    var g4 = S.g[3];
    var st = [['案を作る', 160, 160], ['解く（整数計画）', 440, 160], ['比べる', 300, 380]];
    S.s4 = st.map(function (s) {
      var g = el('g', {}, g4);
      el('rect', { x: s[1] - 100, y: s[2] - 32, width: 200, height: 60, rx: 30, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, g);
      T(g, s[1], s[2] + 6, s[0], { 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
      return g;
    });
    S.ar4 = el('g', {}, g4);
    [['M262 160 L338 160'], ['M430 196 L350 340'], ['M250 340 L170 196']].forEach(function (d) {
      el('path', { d: d[0], fill: 'none', stroke: C.b, 'stroke-width': 2, 'marker-end': '' }, S.ar4);
    });
    S.p4 = TZ.panel(g4, PX, 170, '現場で使う', C.b, [['営業の管理者と担当者が', 15], ['別の案をすばやく', 15], ['作って比べる', 15], null, ['実装の数値は要旨にない', 15, C.muted]]);
    TZ.note(g4, '模式図');

    TZ.title(S.g[4], {
      cards: [['枠組み', '既存のモデルを整理'], ['一般モデル', '整数計画']],
      venue: 'MANAGEMENT SCIENCE 1980', title: ['Integer Programming Models for', 'Sales Resource Allocation'], tsize: 30,
      sub: '営業資源の配分のための整数計画のモデル', authors: ['Andris A. Zoltners, Prabhakant Sinha'], url: 'doi.org/10.1287/mnsc.26.3.242'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.t1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.8 + i * 0.5, 1.3 + i * 0.5)); });
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    S.m2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.4 + i * 0.3, 8.8 + i * 0.3)); });
    S.f2.setAttribute('opacity', seg(t, 10.8, 11.6)); S.p2.setAttribute('opacity', seg(t, 12.0, 12.8));
    S.c3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 17.0 + i * 0.8, 17.6 + i * 0.8)); });
    S.s4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.6 + i * 0.8, 25.2 + i * 0.8)); });
    S.ar4.setAttribute('opacity', seg(t, 27.0, 27.6)); S.p4.setAttribute('opacity', seg(t, 27.8, 28.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
