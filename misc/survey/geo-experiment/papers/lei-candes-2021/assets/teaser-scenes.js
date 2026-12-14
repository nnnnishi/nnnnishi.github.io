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
// teaser-scenes.js — Lei & Candès, Conformal Inference of Counterfactuals and Individual Treatment
// Effects (JRSS B 2021). Unofficial explainer. All scenes are schematics (labelled 模式図);
// the data points are generated with a fixed seed and are not from the paper.
// Colours: orange = observed treated group / naive intervals; blue = weighted conformal intervals.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '個人の効果 Y(1) − Y(0) の一方は、<span class="A">必ず観測されない</span>。', en: '' },
    { ja: '処置群の X は全体の X とずれている。反事実の予測は<span class="B">共変量シフトのもとの予測</span>である。', en: '' },
    { ja: '分位点回帰の帯を、<span class="B">1/e(x) で重みをつけた較正</span>で η だけ広げる。', en: '' },
    { ja: '欠けた方の区間を観測値から引くと、個別処置効果の区間になる。', en: '' },
    { ja: 'ランダム化実験では有限標本で、観察研究では二重頑健に被覆を保つ。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: table of potential outcomes =====
    var g1 = S.g[0];
    var rows = [['1', '処置', '5.2', '?'], ['2', '対照', '?', '3.1'], ['3', '処置', '4.4', '?'], ['4', '対照', '?', '2.7'], ['5', '処置', '6.0', '?']];
    var cx = [230, 360, 500, 640, 790];
    ['単位', '割当 T', 'Y(1)', 'Y(0)', 'Y(1) − Y(0)'].forEach(function (h, j) {
      T(g1, cx[j], 120, h, { 'font-size': 17, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    });
    el('line', { x1: 170, x2: 870, y1: 135, y2: 135, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    S.r1 = rows.map(function (r, i) {
      var g = el('g', {}, g1), y = 180 + i * 56;
      r.forEach(function (v, j) {
        T(g, cx[j], y, v, { 'font-size': 18, fill: v === '?' ? C.a : C.ink, 'font-weight': v === '?' ? 700 : 400, 'text-anchor': 'middle' });
      });
      T(g, cx[4], y, '?', { 'font-size': 18, fill: C.a, 'font-weight': 700, 'text-anchor': 'middle' });
      return g;
    });
    TZ.note(g1, '模式図（数値は例示）');

    // ===== scene 2: covariate shift =====
    var g2 = S.g[1];
    var X0 = 120, X1 = 820, Y0 = 400;
    function dens(m, s) { var d = ''; for (var k = 0; k <= 100; k++) { var x = k / 100, y = Math.exp(-0.5 * Math.pow((x - m) / s, 2)); d += (k ? 'L' : 'M') + (X0 + x * (X1 - X0)).toFixed(1) + ' ' + (Y0 - 200 * y).toFixed(1); } return d; }
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    S.d2a = el('path', { d: dens(0.35, 0.16), fill: 'none', stroke: C.a, 'stroke-width': 3.5, 'stroke-dasharray': 1400, 'stroke-dashoffset': 1400 }, g2);
    S.d2b = el('path', { d: dens(0.55, 0.2), fill: 'none', stroke: C.b, 'stroke-width': 3.5, 'stroke-dasharray': 1400, 'stroke-dashoffset': 1400 }, g2);
    S.l2a = T(g2, X0 + 0.2 * (X1 - X0), 170, '処置群の X（Y(1) が観測される）', { 'font-size': 16, fill: C.a, 'font-weight': 600, 'text-anchor': 'middle' });
    S.l2b = T(g2, X0 + 0.72 * (X1 - X0), 170, '全体の X（目標）', { 'font-size': 16, fill: C.b, 'font-weight': 600, 'text-anchor': 'middle' });
    S.w2 = [];
    for (var k = 0; k < 14; k++) {
      var x = (k + 0.5) / 14, e = 0.25 + 0.5 * (1 - x);
      var hgt = 14 / e;
      S.w2.push(el('rect', { x: X0 + x * (X1 - X0) - 12, y: Y0 + 50 + (56 - hgt), width: 24, height: hgt, fill: C.b, opacity: 0 }, g2));
    }
    S.lw2 = T(g2, X0, Y0 + 40, '重み w₁(x) ∝ 1/e(x)：処置されにくい x ほど重い', { 'font-size': 15, fill: C.muted });
    T(g2, X1, Y0 + 22, '共変量 x', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    TZ.note(g2, '模式図');

    // ===== scene 3: weighted split-CQR =====
    var g3 = S.g[2];
    var PX0 = 100, PX1 = 620, PY0 = 460, PY1 = 110;
    function px(x) { return PX0 + x * (PX1 - PX0); }
    function py(y) { return PY0 - (y + 1) / 6 * (PY0 - PY1); }
    function mu(x) { return 1 + 2.5 * x * x; }
    function sd(x) { return 0.3 + 0.6 * x; }
    el('line', { x1: PX0, x2: PX1, y1: PY0, y2: PY0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: PX0, x2: PX0, y1: PY0, y2: PY1, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, PX1, PY0 + 28, 'x', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g3, PX0 - 10, PY1 - 10, 'Y(1)', { 'font-size': 15, fill: C.muted });
    var rnd = H.rng(11), pts = [];
    for (var i = 0; i < 60; i++) {
      var xx = Math.pow(rnd(), 1.4), z = (rnd() + rnd() + rnd() - 1.5) * 2;
      pts.push(el('circle', { cx: px(xx), cy: py(mu(xx) + 0.8 * sd(xx) * z * 1.2), r: 4, fill: C.a, opacity: 0 }, g3));
    }
    S.pts3 = pts;
    function band(eta) {
      var up = '', lo = '';
      for (var k = 0; k <= 50; k++) { var x = k / 50; up += (k ? 'L' : 'M') + px(x).toFixed(1) + ' ' + py(mu(x) + 1.3 * sd(x) * 0.75 + eta).toFixed(1); }
      for (var k2 = 50; k2 >= 0; k2--) { var x2 = k2 / 50; lo += 'L' + px(x2).toFixed(1) + ' ' + py(mu(x2) - 1.3 * sd(x2) * 0.75 - eta).toFixed(1); }
      return up + lo + 'Z';
    }
    S.band3 = band; 
    S.bq3 = el('path', { d: band(0), fill: 'none', stroke: C.a, 'stroke-width': 2.5, 'stroke-dasharray': '7 5', opacity: 0 }, g3);
    S.be3 = el('path', { d: band(0), fill: C.b, 'fill-opacity': 0.14, stroke: C.b, 'stroke-width': 2.5, opacity: 0 }, g3);
    S.p3 = TZ.panel(g3, 670, 170, '重みつき split-CQR', C.b, [['① 学習用で分位点を推定', 15], ['② 較正用でスコア V を計算', 15], ['③ 重みつきの 1 − α 分位点 η', 15], ['④ 帯を η だけ広げる', 15, C.b, 650], null, ['重みが正しければ', 15, C.muted], ['被覆 ≥ 1 − α（命題1）', 15, C.muted]]);
    TZ.note(g3, '模式図（点は例示）');

    // ===== scene 4: nested approach =====
    var g4 = S.g[3];
    var AY = 230, sc = function (v) { return 180 + v * 70; };
    el('line', { x1: 140, x2: 860, y1: AY, y2: AY, stroke: C.hair, 'stroke-width': 1.5 }, g4);
    [0, 2, 4, 6, 8, 10].forEach(function (v) { T(g4, sc(v), AY + 26, String(v), { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' }); });
    T(g4, 140, 120, '処置群の単位 i：Y_i(1) = 7.0 を観測', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.y4 = el('circle', { cx: sc(7), cy: AY, r: 9, fill: C.ink, opacity: 0 }, g4);
    S.c04 = el('rect', { x: sc(2), y: AY - 14, width: sc(4.5) - sc(2), height: 28, rx: 6, fill: C.a, 'fill-opacity': 0.25, stroke: C.a, 'stroke-width': 2, opacity: 0 }, g4);
    S.c04l = T(g4, sc(3.25), AY - 26, 'Y_i(0) の区間 [2.0, 4.5]', { 'font-size': 15, fill: C.a, 'text-anchor': 'middle', 'font-weight': 600 });
    var BY = 360;
    el('line', { x1: 140, x2: 860, y1: BY, y2: BY, stroke: C.hair, 'stroke-width': 1.5 }, g4);
    [0, 2, 4, 6, 8, 10].forEach(function (v) { T(g4, sc(v), BY + 26, String(v), { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' }); });
    S.ite4 = el('rect', { x: sc(2.5), y: BY - 14, width: sc(5) - sc(2.5), height: 28, rx: 6, fill: C.b, 'fill-opacity': 0.25, stroke: C.b, 'stroke-width': 2, opacity: 0 }, g4);
    S.ite4l = T(g4, sc(3.75), BY - 26, 'ITE の代理の区間 7.0 − [2.0, 4.5] = [2.5, 5.0]', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle', 'font-weight': 600 });
    S.t4 = T(g4, 140, 450, '代理の区間の両端を X で回帰し、両方とも未観測の新しい単位に広げる（入れ子の方法）', { 'font-size': 15, fill: C.muted });
    TZ.note(g4, '模式図（数値は例示）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['ランダム化実験', '有限標本で被覆 ≥ 1 − α'], ['観察研究', '二重頑健な被覆']],
      venue: 'JRSS SERIES B 2021', title: ['Conformal Inference of Counterfactuals', 'and Individual Treatment Effects'], tsize: 29,
      sub: '反事実と個別処置効果のコンフォーマル推論',
      authors: ['Lihua Lei, Emmanuel J. Candès'], url: 'doi.org/10.1111/rssb.12445'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.r1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.8 + i * 0.6, 1.3 + i * 0.6)); });
    S.d2a.setAttribute('stroke-dashoffset', 1400 * (1 - seg(t, 8.6, 10.2)));
    S.l2a.setAttribute('opacity', seg(t, 9.6, 10.2));
    S.d2b.setAttribute('stroke-dashoffset', 1400 * (1 - seg(t, 10.6, 12.2)));
    S.l2b.setAttribute('opacity', seg(t, 11.6, 12.2));
    S.w2.forEach(function (r, k) { r.setAttribute('opacity', seg(t, 12.6 + k * 0.08, 13.0 + k * 0.08)); });
    S.lw2.setAttribute('opacity', seg(t, 12.6, 13.2));
    S.pts3.forEach(function (c, i) { c.setAttribute('opacity', 0.75 * seg(t, 16.4 + i * 0.02, 16.8 + i * 0.02)); });
    S.bq3.setAttribute('opacity', seg(t, 18.0, 18.6));
    var eta = 0.45 * seg(t, 19.6, 21.2);
    S.be3.setAttribute('d', S.band3(eta));
    S.be3.setAttribute('opacity', seg(t, 19.4, 19.8));
    S.p3.setAttribute('opacity', seg(t, 18.4, 19.0));
    S.y4.setAttribute('opacity', seg(t, 24.6, 25.2));
    S.c04.setAttribute('opacity', seg(t, 25.6, 26.2));
    S.c04l.setAttribute('opacity', seg(t, 25.8, 26.4));
    S.ite4.setAttribute('opacity', seg(t, 27.2, 27.8));
    S.ite4l.setAttribute('opacity', seg(t, 27.4, 28.0));
    S.t4.setAttribute('opacity', seg(t, 29.0, 29.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
