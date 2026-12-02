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
// teaser-scenes.js — Bemmaor, Testing Alternative Econometric Models on the Existence of Advertising
// Threshold Effect (JMR 1984). Unofficial explainer written from the abstract.
// All scenes are schematics (labelled 模式図); the abstract gives no numbers.
// Colours: orange = below the cutoff (little effect); blue = above the cutoff (higher elasticity).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '閾値の効果：広告がある水準に届くまでは、<span class="A">ほとんど効かない</span>。', en: '' },
    { ja: 'よく語られてきたのに、数式で表して確かめられることはまれだった。', en: '' },
    { ja: '切り替え回帰はカットオフを推定し、<span class="B">それを超えたときの弾力性の変化</span>を測る。', en: '' },
    { ja: '比べたモデルのうち切り替え回帰が最もよく当てはまり、カットオフを超えると弾力性が上がった。', en: '' },
    { ja: '閾値の効果を検定した研究で、確率的な閾値のモデルの出発点になった。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 680, X0 = 100, X1 = 580, Y0 = 410, Y1 = 140, CUT = 0.42;
  function px(u) { return X0 + u * (X1 - X0); }
  function py(v) { return Y0 - v * (Y0 - Y1); }
  function f(u) { return u < CUT ? 0.12 + 0.08 * Math.sqrt(u / CUT) : 0.2 + 0.7 * Math.pow((u - CUT) / (1 - CUT), 0.7); }
  function path(fn, a, b) { var d = ''; for (var i = 0; i <= 80; i++) { var u = a + (b - a) * i / 80; d += (i ? 'L' : 'M') + px(u).toFixed(1) + ' ' + py(fn(u)).toFixed(1); } return d; }
  function axes(g) {
    el('line', { x1: X0, x2: X1 + 10, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g);
    el('line', { x1: X0, x2: X0, y1: Y0, y2: Y1 - 20, stroke: C.ink, 'stroke-width': 1.5 }, g);
    T(g, X1 + 10, Y0 + 30, '広告 →', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g, X0 - 10, Y1 - 30, '売上', { 'font-size': 15, fill: C.muted });
  }
  var R = H.rng(5), PTS = [];
  for (var k = 0; k < 22; k++) { var u = 0.05 + 0.9 * R(); PTS.push([u, f(u) + (R() - 0.5) * 0.08]); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    var g1 = S.g[0];
    axes(g1);
    S.lo1 = el('path', { d: path(f, 0, CUT), fill: 'none', stroke: C.a, 'stroke-width': 4 }, g1);
    S.hi1 = el('path', { d: path(f, CUT, 1), fill: 'none', stroke: C.gray, 'stroke-width': 4 }, g1);
    S.t1 = T(g1, px(CUT / 2), py(0.3), 'ほとんど効かない', { 'font-size': 16, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 170, '閾値の効果', C.a, [['ある水準に届くまで', 15], ['売上がほとんど', 15], ['反応しない', 15]]);
    TZ.note(g1, '模式図');

    var g2 = S.g[1];
    axes(g2);
    PTS.forEach(function (p) { el('circle', { cx: px(p[0]), cy: py(p[1]), r: 5, fill: C.ink }, g2); });
    S.c2 = el('path', { d: path(function (u) { return 0.08 + 0.85 * Math.pow(u, 0.9); }, 0, 1), fill: 'none', stroke: C.gray, 'stroke-width': 3, 'stroke-dasharray': '7 6' }, g2);
    S.p2 = TZ.panel(g2, PX, 170, 'まれな定式化', C.ink, [['閾値は広く論じられたが', 15], ['数式で表して確かめた', 15], ['研究は少なかった', 15]]);
    TZ.note(g2, '模式図');

    var g3 = S.g[2];
    axes(g3);
    PTS.forEach(function (p) { el('circle', { cx: px(p[0]), cy: py(p[1]), r: 5, fill: C.gray }, g3); });
    S.cut3 = el('g', {}, g3);
    el('line', { x1: px(CUT), x2: px(CUT), y1: Y0, y2: Y1 - 10, stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, S.cut3);
    T(S.cut3, px(CUT), Y0 + 30, 'カットオフ（推定）', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    S.lo3 = el('path', { d: path(f, 0, CUT), fill: 'none', stroke: C.a, 'stroke-width': 4 }, g3);
    S.hi3 = el('path', { d: path(f, CUT, 1), fill: 'none', stroke: C.b, 'stroke-width': 4 }, g3);
    S.tb3 = T(g3, px(0.78), py(0.5) + 30, '弾力性が高い', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.p3 = TZ.panel(g3, PX, 170, '切り替え回帰', C.b, [['点を境に式が切り替わる', 15], ['点の位置も推定する', 15]]);
    TZ.note(g3, '模式図');

    var g4 = S.g[3];
    var f4 = [['当てはまり', '比べたモデルで切り替え回帰が最良'], ['広告の弾力性', 'カットオフを超えると上がる'], ['価格の弾力性', '広告の多い高価格ブランドで高い'], ['広告のシェア', '最低限の閾値は理論と整合的']];
    S.f4 = f4.map(function (r, i) {
      var g = el('g', {}, g4), y = 110 + i * 88;
      el('rect', { x: 80, y: y, width: 540, height: 66, rx: 12, fill: i === 1 ? C.bsoft : '#fff', stroke: C.b, 'stroke-width': 1.6 }, g);
      T(g, 104, y + 41, r[0], { 'font-size': 18, 'font-weight': 650, fill: C.b });
      T(g, 250, y + 41, r[1], { 'font-size': 16, fill: C.ink });
      return g;
    });
    S.p4 = TZ.panel(g4, PX + 20, 170, '要旨の結論', C.b, [['月次の消費財の', 15], ['時系列・横断面のデータ', 15], null, ['推定値は要旨にない', 15, C.muted]]);
    TZ.note(g4, '要旨の記述を並べた図');

    TZ.title(S.g[4], {
      cards: [['モデル', '切り替え回帰'], ['弾力性', 'カットオフの上で上がる']],
      venue: 'JOURNAL OF MARKETING RESEARCH 1984', title: ['Testing Alternative Econometric Models', 'on the Existence of', 'Advertising Threshold Effect'], tsize: 28,
      sub: '広告の閾値の効果があるかを、いくつかの計量経済モデルで確かめる', authors: ['Albert C. Bemmaor'], url: 'faculty.essec.edu'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.lo1.setAttribute('opacity', seg(t, 0.8, 1.6)); S.hi1.setAttribute('opacity', seg(t, 2.0, 2.8));
    S.t1.setAttribute('opacity', seg(t, 3.0, 3.6)); S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    S.c2.setAttribute('opacity', seg(t, 10.0, 10.8)); S.p2.setAttribute('opacity', seg(t, 11.2, 12.0));
    S.cut3.setAttribute('opacity', seg(t, 16.8, 17.6));
    S.lo3.setAttribute('opacity', seg(t, 17.8, 18.6)); S.hi3.setAttribute('opacity', seg(t, 18.8, 19.6));
    S.tb3.setAttribute('opacity', seg(t, 19.6, 20.2)); S.p3.setAttribute('opacity', seg(t, 20.4, 21.2));
    S.f4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.6 + i * 0.9, 25.2 + i * 0.9)); });
    S.p4.setAttribute('opacity', seg(t, 28.6, 29.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
