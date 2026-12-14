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
// teaser-scenes.js — B. Ferman & C. Pinto, Inference in Differences-in-Differences with Few Treated Groups and
// Heteroskedasticity (REStat 2019; read as the 2016 MPRA working-paper draft). Unofficial explainer.
// Scenes 1-3 are schematics. Scene 4 plots approximate rejection rates of the ACS PUMA-level placebo
// exercise reported in the 2016 draft (about 9% / 1% without correction, about 5% with correction).
// Colours: orange = Conley-Taber-type inference without correction; blue = heteroskedasticity-corrected bootstrap.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '処置群が少ない差の差では、<span class="A">対照群の残差の分布で処置群の誤差の分布を近似する</span>（Conley と Taber の方法）。', en: '' },
    { ja: '群の大きさ M が違うと誤差の分散は A + B/M で変わり、<span class="A">小さい群ほどばらつく</span>。', en: '' },
    { ja: '<span class="B">残差の2乗を 1/M に回帰して分散を推定し、処置群の大きさに合わせて残差を伸縮</span>してから使う。', en: '' },
    { ja: 'プラセボの実験で、補正しないと処置群の大きさで棄却率が偏り、<span class="B">補正すると約 5% にそろう</span>。', en: '' },
    { ja: '処置群が1つでも、不均一分散のもとで妥当な差の差の推論を行う。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: one treated group, many controls =====
    var g1 = S.g[0];
    var r = H.rng(4);
    S.c1 = [];
    for (var i = 0; i < 30; i++) {
      var x = 90 + (i % 10) * 50, y = 150 + Math.floor(i / 10) * 60;
      S.c1.push(el('rect', { x: x, y: y, width: 38, height: 38, rx: 6, fill: '#fff', stroke: C.muted, 'stroke-width': 1.4 }, g1));
    }
    S.tr1 = el('rect', { x: 90, y: 340, width: 38, height: 38, rx: 6, fill: C.ink }, g1);
    T(g1, 140, 365, '処置群（1つ）', { 'font-size': 15, fill: C.ink, 'font-weight': 600 });
    T(g1, 90, 130, '対照群（多数）', { 'font-size': 15, fill: C.muted });
    // histogram of control residuals
    S.h1 = [];
    var hs = [2, 4, 7, 11, 14, 11, 7, 4, 2];
    for (i = 0; i < hs.length; i++) S.h1.push({ r: el('rect', { x: 660 + i * 26, y: 440, width: 22, height: 0, fill: C.a }, g1), h: hs[i] * 12 });
    el('line', { x1: 650, x2: 900, y1: 440, y2: 440, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    S.l1 = TZ.panel(g1, 640, 160, '', C.ink, [['対照群の残差の分布', 16, C.a, 650], ['を処置群の誤差の分布とみなす', 15], null, ['群の誤差の分布が同じなら妥当', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: funnel =====
    var g2 = S.g[1];
    var X0 = 100, X1 = 600, Y0 = 290, SPAN = 170;
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.hair, 'stroke-width': 1.5 }, g2);
    el('line', { x1: X0, x2: X0, y1: Y0 - SPAN - 10, y2: Y0 + SPAN + 10, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, X1, Y0 + SPAN + 36, '群の大きさ M（観測の数）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g2, X0 - 8, Y0 - SPAN - 18, '群の誤差 W', { 'font-size': 15, fill: C.muted });
    S.d2 = [];
    var rr = H.rng(21);
    for (i = 0; i < 70; i++) {
      var m = 50 + rr() * 450, sd = Math.sqrt(0.05 + 30 / m);
      var z = (rr() + rr() + rr() - 1.5) * 1.6 * sd;
      S.d2.push(el('circle', { cx: X0 + (m - 50) / 450 * (X1 - X0 - 20) + 10, cy: Y0 - z * 90, r: 5, fill: C.muted, opacity: 0 }, g2));
    }
    var up = '', lo = '';
    for (var mm = 50; mm <= 500; mm += 10) {
      var s2 = Math.sqrt(0.05 + 30 / mm) * 1.6 * 90 * 0.9, xx = X0 + (mm - 50) / 450 * (X1 - X0 - 20) + 10;
      up += (mm === 50 ? 'M' : 'L') + xx.toFixed(1) + ' ' + (Y0 - s2).toFixed(1);
      lo += (mm === 50 ? 'M' : 'L') + xx.toFixed(1) + ' ' + (Y0 + s2).toFixed(1);
    }
    S.f2 = el('g', {}, g2);
    el('path', { d: up, fill: 'none', stroke: C.a, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, S.f2);
    el('path', { d: lo, fill: 'none', stroke: C.a, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, S.f2);
    S.p2 = TZ.panel(g2, 650, 160, '分散が群の大きさで変わる', C.a, [['var(W | M) = A + B/M', 17, C.ink, 650], null, ['小さい処置群：棄却しすぎる', 15], ['大きい処置群：棄却が少なすぎる', 15]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: correction =====
    var g3 = S.g[2];
    var QX0 = 100, QX1 = 520, QY0 = 430, QY1 = 140;
    el('line', { x1: QX0, x2: QX1, y1: QY0, y2: QY0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: QX0, x2: QX0, y1: QY0, y2: QY1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, QX1, QY0 + 30, '1/M', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g3, QX0 - 8, QY1 - 22, '残差の2乗', { 'font-size': 15, fill: C.muted });
    S.d3 = [];
    var r3 = H.rng(33);
    for (i = 0; i < 40; i++) {
      var u = r3(), v = (0.15 + 0.75 * u) * (0.3 + 1.4 * r3());
      S.d3.push(el('circle', { cx: QX0 + 10 + u * (QX1 - QX0 - 30), cy: QY0 - Math.min(1.25, v) * 220, r: 5, fill: C.muted }, g3));
    }
    S.ln3 = el('line', { x1: QX0 + 10, y1: QY0 - 0.15 * 220, x2: QX0 + 10, y2: QY0 - 0.15 * 220, stroke: C.b, 'stroke-width': 4 }, g3);
    S.ln3end = [QX1 - 20, QY0 - 0.9 * 220];
    S.p3 = TZ.panel(g3, 600, 150, '補正の手順', C.b, [['① 帰無仮説のもとで残差を作る', 15], ['② 残差の2乗を定数と 1/M に回帰', 15], ['　推定値 Â + B̂/M', 15, C.b, 600], ['③ 残差を推定した標準偏差で割り、', 15], ['　処置群の標準偏差を掛ける', 15], ['④ その残差でブートストラップ', 15], null, ['対照群が多ければ（N₀ → ∞）', 15, C.muted], ['処置群が1つでも妥当', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: placebo rejection rates =====
    var g4 = S.g[3];
    T(g4, 60, 110, '5% 水準の棄却率（ACS の PUMA 単位のプラセボ、2016年の草稿の値、概数）', { 'font-size': 16, fill: C.ink, 'font-weight': 600 });
    S.bars4 = TZ.pairs(g4, {
      x0: 330, x1: 800, v0: 0, v1: 10, y0: 170, rowH: 110, t0: 25.0, dt: 0.8,
      ticks: [0, 5, 10], fmt: function (v) { return v + '%'; },
      rows: [
        { label: '処置群が小さい（中央値未満）', a: 9, la: '約 9%（補正なし）', b: 5, lb: '約 5%（補正あり）' },
        { label: '処置群が大きい（中央値以上）', a: 1, la: '約 1%（補正なし）', b: 5, lb: '約 5%（補正あり）' }
      ]
    });
    el('line', { x1: 330 + 0.5 * 470, x2: 330 + 0.5 * 470, y1: 150, y2: 400, stroke: C.ink, 'stroke-width': 1.2, 'stroke-dasharray': '4 4' }, g4);
    TZ.note(g4, '草稿の本文の値を解説者が図にしたもの');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['不均一分散の形', 'var(W | M) = A + B/M'], ['妥当になる条件', '処置群は少数、対照群は多数']],
      venue: 'THE REVIEW OF ECONOMICS AND STATISTICS 2019', title: ['Inference in Differences-in-Differences with', 'Few Treated Groups and Heteroskedasticity'], tsize: 26,
      sub: '処置群が少なく不均一分散がある差の差の推論',
      authors: ['Bruno Ferman, Cristine Pinto'], url: 'doi.org/10.1162/rest_a_00759'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.c1.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 0.4 + i * 0.03, 1.0 + i * 0.03)); });
    S.tr1.setAttribute('opacity', seg(t, 1.6, 2.2));
    S.h1.forEach(function (b, i) { var k = seg(t, 2.6 + i * 0.1, 3.4 + i * 0.1); b.r.setAttribute('height', b.h * k); b.r.setAttribute('y', 440 - b.h * k); });
    S.l1.setAttribute('opacity', seg(t, 3.8, 4.6));
    S.d2.forEach(function (d, i) { d.setAttribute('opacity', seg(t, 8.6 + i * 0.03, 9.2 + i * 0.03)); });
    S.f2.setAttribute('opacity', seg(t, 11.2, 12.0));
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.8));
    var u = seg(t, 17.0, 18.4);
    S.ln3.setAttribute('x2', 110 + (S.ln3end[0] - 110) * u);
    S.ln3.setAttribute('y2', (430 - 0.15 * 220) + (S.ln3end[1] - (430 - 0.15 * 220)) * u);
    S.p3.setAttribute('opacity', seg(t, 18.6, 19.4));
    TZ.renderBars(S.bars4, t);
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
