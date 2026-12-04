// ---- shared helpers for the geo-experiment explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Abadie, Diamond & Hainmueller, Synthetic Control Methods for Comparative Case Studies
// (JASA 2010; read as NBER WP 12831, 2007). Unofficial explainer.
// Scenes 1, 3, 4 are schematics (labelled 模式図): the curves are drawn through a few values quoted in the paper
// (1975 / 1980 / 1988 sales, the ~26-pack gap in 2000), not from the data. Scene 2 uses the paper's state weights.
// Colours: orange = average of the 38 donor states; blue = synthetic California.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'カリフォルニアの介入前の推移は、<span class="A">他の38州の平均</span>とは合わない。', en: '' },
    { ja: '対照の州に非負で和が1の重みをつけ、介入前に合うように<span class="B">合成カリフォルニア</span>を作る。', en: '' },
    { ja: '介入前はよく重なり、1989 年以降に差が開く。2000 年には1人あたり約 26 箱の差になる。', en: '' },
    { ja: '38州それぞれに偽の介入を当てると、カリフォルニアの差がいちばん大きい（確率 1/39）。', en: '' },
    { ja: '合成コントロール法は、少数の地域を処置する比較の標準的な枠組みになった。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 660;

  // piecewise-linear interpolation through knots [[year, value], ...]
  function interp(k, x) {
    for (var i = 1; i < k.length; i++) if (x <= k[i][0]) {
      var a = k[i - 1], b = k[i], u = (x - a[0]) / (b[0] - a[0]);
      return a[1] + (b[1] - a[1]) * u;
    }
    return k[k.length - 1][1];
  }
  var CA = [[1970, 123], [1975, 127.1], [1980, 120.2], [1984, 104], [1988, 90.1], [1992, 68], [1996, 52], [2000, 41]];
  var SY = [[1970, 121], [1975, 127.0], [1980, 120.4], [1984, 105], [1988, 91.6], [1992, 84], [1996, 74], [2000, 67]];
  var AV = [[1970, 120], [1975, 132.8], [1980, 136.6], [1984, 126], [1988, 114.2], [1992, 106], [1996, 100], [2000, 92]];

  function axes(g, o) {
    el('line', { x1: o.X0, x2: o.X1, y1: o.Y0, y2: o.Y0, stroke: C.ink, 'stroke-width': 1.5 }, g);
    el('line', { x1: o.X0, x2: o.X0, y1: o.Y0, y2: o.Y1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g);
    [1970, 1980, 1990, 2000].forEach(function (y) { T(g, o.px(y), o.Y0 + 22, String(y), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }); });
    el('line', { x1: o.px(1988.5), x2: o.px(1988.5), y1: o.Y0, y2: o.Y1, stroke: C.muted, 'stroke-dasharray': '4 4' }, g);
    T(g, o.px(1988.5) + 6, o.Y1 + 4, 'Proposition 99', { 'font-size': 14, fill: C.muted });
  }
  function path(k, px, py) {
    var d = '';
    for (var y = 1970; y <= 2000; y += 0.5) d += (y === 1970 ? 'M' : 'L') + px(y).toFixed(1) + ' ' + py(interp(k, y)).toFixed(1);
    return d;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    var o = { X0: 90, X1: 600, Y0: 440, Y1: 110 };
    o.px = function (y) { return o.X0 + (y - 1970) / 30 * (o.X1 - o.X0); };
    o.py = function (v) { return o.Y0 - (v - 30) / (145 - 30) * (o.Y0 - o.Y1); };

    // ===== scene 1: California vs average =====
    var g1 = S.g[0];
    axes(g1, o);
    T(g1, o.X0 - 10, o.Y1 - 24, '1人あたりのたばこ販売（箱）', { 'font-size': 15, fill: C.muted });
    el('path', { d: path(CA, o.px, o.py), fill: 'none', stroke: C.ink, 'stroke-width': 3.5 }, g1);
    T(g1, o.px(2000) + 6, o.py(41) + 5, 'カリフォルニア', { 'font-size': 14, 'font-weight': 600, fill: C.ink });
    S.av1 = el('path', { d: path(AV, o.px, o.py), fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': 1400, 'stroke-dashoffset': 1400 }, g1);
    S.la1 = T(g1, o.px(2000) + 6, o.py(92) + 5, '38州の平均', { 'font-size': 14, 'font-weight': 600, fill: C.a });
    S.p1 = TZ.panel(g1, PX, 170, '38州の平均では合わない', C.a, [['1988 年の販売', 15], ['カリフォルニア 90.1', 15, C.ink, 600], ['38州の平均 114.2', 15, C.a, 600], null, ['介入前から水準も傾きも違う', 15, C.muted]]);
    TZ.note(g1, '模式図（1988 年の値は論文の表 1）');

    // ===== scene 2: weights =====
    var g2 = S.g[1];
    var W = [['ユタ', 0.334], ['ネバダ', 0.234], ['モンタナ', 0.199], ['コロラド', 0.164], ['コネチカット', 0.069], ['その他 33 州', 0]];
    T(g2, 110, 92, '合成カリフォルニア = 対照の州の重みつき平均', { 'font-size': 19, 'font-weight': 650, fill: C.b });
    S.w2 = W.map(function (w, i) {
      var y = 140 + i * 54, g = el('g', {}, g2);
      T(g, 250, y + 22, w[0], { 'font-size': 17, fill: C.ink, 'text-anchor': 'end' });
      var r = el('rect', { x: 266, y: y, width: 0, height: 32, rx: 4, fill: C.b }, g);
      var lb = T(g, 274 + w[1] * 900, y + 23, (w[1] ? w[1].toFixed(3) : '0'), { 'font-size': 16, 'font-weight': 650, fill: C.b });
      return { r: r, lb: lb, w: w[1] * 900, t0: 9.0 + i * 0.5 };
    });
    S.p2 = TZ.panel(g2, PX, 190, '重みの条件', C.b, [['w ≥ 0、合計 = 1', 16, C.ink, 600], null, ['介入前の販売と', 15], ['所得・価格などに合わせて選ぶ', 15], null, ['外挿をしない', 15, C.muted]]);
    TZ.note(g2, '論文の州の重み（ワーキングペーパー版）');

    // ===== scene 3: synthetic California =====
    var g3 = S.g[2];
    axes(g3, o);
    T(g3, o.X0 - 10, o.Y1 - 24, '1人あたりのたばこ販売（箱）', { 'font-size': 15, fill: C.muted });
    el('path', { d: path(CA, o.px, o.py), fill: 'none', stroke: C.ink, 'stroke-width': 3.5 }, g3);
    T(g3, o.px(2000) + 6, o.py(41) + 5, 'カリフォルニア', { 'font-size': 14, 'font-weight': 600, fill: C.ink });
    S.sy3 = el('path', { d: path(SY, o.px, o.py), fill: 'none', stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': '1400', 'stroke-dashoffset': 1400 }, g3);
    S.l3 = T(g3, o.px(2000) + 6, o.py(67) + 5, '合成', { 'font-size': 14, 'font-weight': 600, fill: C.b });
    S.gap3 = el('g', {}, g3);
    el('line', { x1: o.px(2000) - 4, x2: o.px(2000) - 4, y1: o.py(67), y2: o.py(41), stroke: C.b, 'stroke-width': 2 }, S.gap3);
    T(S.gap3, o.px(2000) - 12, o.py(54) + 5, '約 26 箱', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'end' });
    S.p3 = TZ.panel(g3, PX, 170, '介入後に差が開く', C.b, [['1989〜2000 年の平均で', 15], ['約 20 箱（約 25%）の減少', 15, C.b, 600], null, ['1975・1980・1988 年の販売', 15, C.muted], ['は合成とほぼ一致', 15, C.muted]]);
    TZ.note(g3, '模式図（数値は論文の本文と表 1）');

    // ===== scene 4: placebo =====
    var g4 = S.g[3];
    var q = { X0: 90, X1: 600, Y0: 280, s: 4.2 };
    function qx(y) { return q.X0 + (y - 1970) / 30 * (q.X1 - q.X0); }
    function qy(v) { return q.Y0 - v * q.s; }
    el('line', { x1: q.X0, x2: q.X1, y1: q.Y0, y2: q.Y0, stroke: C.ink, 'stroke-width': 1.2 }, g4);
    el('line', { x1: qx(1988.5), x2: qx(1988.5), y1: 100, y2: 470, stroke: C.muted, 'stroke-dasharray': '4 4' }, g4);
    T(g4, q.X0 - 8, q.Y0 + 5, '0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g4, q.X0, 92, '処置単位 − 合成（箱）', { 'font-size': 15, fill: C.muted });
    [1970, 1980, 1990, 2000].forEach(function (y) { T(g4, qx(y), 494, String(y), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }); });
    var R = H.rng(7);
    S.pl4 = el('g', {}, g4);
    for (var j = 0; j < 38; j++) {
      var d = '', v = 0, sc = 1 + R() * 1.5;
      for (var y = 1970; y <= 2000; y++) {
        v = (y <= 1988 ? 0.5 * v : 0.85 * v) + (R() - 0.5) * (y <= 1988 ? 3 : 6) * sc;
        d += (y === 1970 ? 'M' : 'L') + qx(y).toFixed(1) + ' ' + qy(v).toFixed(1);
      }
      el('path', { d: d, fill: 'none', stroke: C.gray, 'stroke-width': 1.4 }, S.pl4);
    }
    var dc = '';
    for (var y2 = 1970; y2 <= 2000; y2 += 0.5) dc += (y2 === 1970 ? 'M' : 'L') + qx(y2).toFixed(1) + ' ' + qy(interp(CA, y2) - interp(SY, y2)).toFixed(1);
    S.ca4 = el('path', { d: dc, fill: 'none', stroke: C.b, 'stroke-width': 3.5, 'stroke-dasharray': 1400, 'stroke-dashoffset': 1400 }, g4);
    S.p4 = TZ.panel(g4, PX, 150, 'プラセボとの比較', C.b, [['介入後 MSPE ÷ 介入前 MSPE', 15], ['カリフォルニアは約 130', 15, C.b, 600], ['38州のどれよりも大きい', 15], null, ['p = 1/39 ≈ 0.026', 17, C.ink, 650]]);
    TZ.note(g4, '模式図（灰色の線は乱数で描いた38州のプラセボ）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['合成カリフォルニア', '5州の重みつき平均'], ['1989〜2000 年の平均', '約 25% 減']],
      venue: 'JOURNAL OF THE AMERICAN STATISTICAL ASSOCIATION 2010', title: ['Synthetic Control Methods', 'for Comparative Case Studies'], tsize: 30,
      sub: '比較事例研究のための合成コントロール法', authors: ['Alberto Abadie, Alexis Diamond, Jens Hainmueller'], url: 'doi.org/10.1198/jasa.2009.ap08746'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.av1.setAttribute('stroke-dashoffset', 1400 * (1 - seg(t, 1.0, 3.6)));
    S.la1.setAttribute('opacity', seg(t, 3.4, 3.9));
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.6));
    S.w2.forEach(function (b) {
      b.r.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.7))));
      b.lb.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.p2.setAttribute('opacity', seg(t, 12.4, 13.2));
    S.sy3.setAttribute('stroke-dashoffset', 1400 * (1 - seg(t, 17.0, 20.0)));
    S.l3.setAttribute('opacity', seg(t, 19.6, 20.2));
    S.gap3.setAttribute('opacity', seg(t, 20.2, 20.9));
    S.p3.setAttribute('opacity', seg(t, 21.0, 21.8));
    S.pl4.setAttribute('opacity', seg(t, 24.8, 26.2));
    S.ca4.setAttribute('stroke-dashoffset', 1400 * (1 - seg(t, 26.4, 28.8)));
    S.p4.setAttribute('opacity', seg(t, 29.0, 29.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
