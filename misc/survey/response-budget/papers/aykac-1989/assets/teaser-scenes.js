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
// teaser-scenes.js — Aykac, Corstjens, Gautschi & Horowitz, Estimation Uncertainty and Optimal Advertising
// Decisions (Management Science 1989). Unofficial explainer written from the abstract.
// All scenes are schematics (labelled 模式図); no numbers or directions of bias are taken from the paper.
// Colours: orange = plug-in decisions that treat the estimates as true; blue = decisions that account for estimation uncertainty.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '広告と売上の関係を、過去のデータから推定する。', en: '' },
    { ja: '<span class="A">推定した関係を真の関係とみなして</span>、利益が最大になる支出を決める。', en: '' },
    { ja: '標本が変われば推定も変わり、その推定で決めた支出もばらつく。', en: '' },
    { ja: '<span class="B">推定の不確実性を考えに入れて</span>期待利益で決める支出は、差し込んだ推定値で決めた支出と一般に一致しない。', en: '' },
    { ja: '推定の不確実性を無視した広告の決定は、一般に最適でない。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 670;
  var X0 = 110, X1 = 580, Y0 = 440, Y1 = 130;
  function sx(a) { return X0 + a * (X1 - X0); }
  function sy(v) { return Y0 - v * (Y0 - Y1); }

  function axes(g, xl, yl) {
    el('line', { x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g);
    el('line', { x1: X0, y1: Y0, x2: X0, y2: Y1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g);
    T(g, X1, Y0 + 28, xl, { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g, X0 + 8, Y1 - 16, yl, { 'font-size': 15, fill: C.muted });
  }
  // profit curve for response parameter b: pi(a) = b * sqrt(a) - a, scaled into [0,1]
  function prof(a, b) { return 0.15 + 1.6 * (b * Math.sqrt(a) - 0.9 * a); }
  function argmax(b) { var x = b * b / (4 * 0.81); return Math.min(0.98, x); }
  function path(f) { var d = ''; for (var k = 0; k <= 60; k++) { var a = k / 60; d += (k ? 'L' : 'M') + sx(a).toFixed(1) + ',' + sy(f(a)).toFixed(1); } return d; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: data + fitted response =====
    var g1 = S.g[0];
    axes(g1, '広告の支出', '売上');
    var rnd = H.rng(5);
    S.pts = [];
    for (var k = 0; k < 14; k++) {
      var a = 0.08 + rnd() * 0.6, v = 0.1 + 0.95 * Math.sqrt(a) + (rnd() - 0.5) * 0.18;
      S.pts.push(el('circle', { cx: sx(a), cy: sy(Math.min(1, v)), r: 6, fill: C.ink }, g1));
    }
    S.fit = el('path', { d: path(function (a) { return 0.1 + 0.88 * Math.sqrt(a); }), fill: 'none', stroke: C.a, 'stroke-width': 2.6 }, g1);
    S.p1 = TZ.panel(g1, PX, 140, '推定した関係', C.a, [['点 = 過去のデータ', 15, C.muted], ['線 = 回帰などで推定', 15, C.a], null, ['推定値は', 15], ['標本から計算した値', 15]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: plug-in decision =====
    var g2 = S.g[1];
    axes(g2, '広告の支出 a', '利益');
    var bh = 1.0;
    el('path', { d: path(function (a) { return prof(a, bh); }), fill: 'none', stroke: C.a, 'stroke-width': 2.6 }, g2);
    var ah = argmax(bh);
    S.v2 = el('line', { x1: sx(ah), x2: sx(ah), y1: sy(prof(ah, bh)), y2: Y0, stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, g2);
    S.d2 = el('circle', { cx: sx(ah), cy: sy(prof(ah, bh)), r: 8, fill: C.a }, g2);
    S.l2 = T(g2, sx(ah), Y0 + 28, 'â（推定値で決めた支出）', { 'font-size': 15, fill: C.a, 'text-anchor': 'middle', 'font-weight': 600 });
    S.p2 = TZ.panel(g2, PX, 140, '推定値を差し込む', C.a, [['推定値で見た利益を', 15], ['最大にする', 15], null, ['推定値を真の値と', 15], ['みなしている', 15]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: sample-to-sample variation =====
    var g3 = S.g[2];
    axes(g3, '広告の支出 a', '利益');
    var BS = [0.82, 0.9, 0.96, 1.04, 1.1, 1.17, 0.87, 1.0];
    S.c3 = BS.map(function (b, i) {
      var g = el('g', {}, g3), m = argmax(b);
      el('path', { d: path(function (a) { return prof(a, b); }), fill: 'none', stroke: C.a, 'stroke-width': 1.6, 'stroke-opacity': 0.55 }, g);
      el('line', { x1: sx(m), x2: sx(m), y1: Y0 - 12, y2: Y0 + 12, stroke: C.a, 'stroke-width': 3 }, g);
      return g;
    });
    S.p3 = TZ.panel(g3, PX, 140, '標本ごとに違う推定', C.a, [['線 = 標本ごとの推定で見た利益', 15, C.a], ['目盛り = 決めた支出 â', 15, C.a], null, ['決定にも推定の', 15], ['ばらつきが入る', 15]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: account for uncertainty =====
    var g4 = S.g[3];
    axes(g4, '広告の支出 a', '利益');
    el('path', { d: path(function (a) { return prof(a, bh); }), fill: 'none', stroke: C.a, 'stroke-width': 2, 'stroke-opacity': 0.6 }, g4);
    // averaged expected profit over a spread of b with an extra concave penalty (schematic only)
    function ep(a) { var s = 0; BS.forEach(function (b) { s += prof(a, b); }); return s / BS.length - 0.25 * a * a; }
    var best = 0, bv = -9; for (var j = 0; j <= 200; j++) { var aa = j / 200; if (ep(aa) > bv) { bv = ep(aa); best = aa; } }
    S.e4 = el('path', { d: path(ep), fill: 'none', stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': 900, 'stroke-dashoffset': 900 }, g4);
    S.d4 = el('circle', { cx: sx(best), cy: sy(ep(best)), r: 8, fill: C.b }, g4);
    S.l4 = T(g4, sx(best) - 10, Y0 + 28, 'a†', { 'font-size': 16, fill: C.b, 'text-anchor': 'end', 'font-weight': 650 });
    el('line', { x1: sx(ah), x2: sx(ah), y1: Y0 - 12, y2: Y0 + 12, stroke: C.a, 'stroke-width': 3 }, g4);
    T(g4, sx(ah) + 8, Y0 + 28, 'â', { 'font-size': 16, fill: C.a, 'font-weight': 650 });
    S.p4 = TZ.panel(g4, PX, 140, '不確実性を入れる', C.b, [['不確かさを平均した', 15, C.b], ['期待利益を最大にする', 15, C.b], null, ['a† と â は一般に違う', 15], null, ['ずれの向きと大きさは', 15, C.muted], ['モデルによる（模式図）', 15, C.muted]]);
    TZ.note(g4, '模式図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['不確実性の源', '標本からの推定'], ['無視すると', '一般に最適でない']],
      venue: 'MANAGEMENT SCIENCE 1989', title: ['Estimation Uncertainty and', 'Optimal Advertising Decisions'], tsize: 32,
      sub: '推定の不確実性と最適な広告の決定', authors: ['A. Aykac, M. Corstjens, D. Gautschi, I. Horowitz'], url: 'doi.org/10.1287/mnsc.35.1.42'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.pts.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 0.6 + i * 0.12, 1.0 + i * 0.12)); });
    S.fit.setAttribute('opacity', seg(t, 3.2, 4.0));
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.6));
    S.d2.setAttribute('opacity', seg(t, 10.0, 10.5));
    S.v2.setAttribute('opacity', seg(t, 10.4, 10.9));
    S.l2.setAttribute('opacity', seg(t, 10.8, 11.4));
    S.p2.setAttribute('opacity', seg(t, 9.0, 9.8));
    S.c3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.6 + i * 0.5, 17.0 + i * 0.5)); });
    S.p3.setAttribute('opacity', seg(t, 18.0, 18.8));
    S.e4.setAttribute('stroke-dashoffset', 900 * (1 - seg(t, 25.0, 27.0)));
    S.d4.setAttribute('opacity', seg(t, 27.0, 27.5));
    S.l4.setAttribute('opacity', seg(t, 27.2, 27.8));
    S.p4.setAttribute('opacity', seg(t, 26.0, 26.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
