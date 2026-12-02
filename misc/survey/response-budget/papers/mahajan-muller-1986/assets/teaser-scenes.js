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
// ---- extra helpers for S-shaped response curves (response-budget explainers) ----
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el;
  // logistic-type S curve on [0,1] -> [0,1] (schematic shape only)
  function sig(k, z) { var lo = 1 / (1 + Math.exp(k * z)), hi = 1 / (1 + Math.exp(-k * (1 - z))); return function (x) { return (1 / (1 + Math.exp(-k * (x - z))) - lo) / (hi - lo); }; }
  // tangent point w of the concave envelope from (0, f(0)) for an S curve f on [0,1]
  function tangent(f) {
    var best = 1, bs = -1;
    for (var i = 1; i <= 400; i++) { var x = i / 400, s = (f(x) - f(0)) / x; if (s > bs) { bs = s; best = x; } }
    return best;
  }
  function env(f) { var w = tangent(f); return function (x) { return x < w ? f(0) + (f(w) - f(0)) * x / w : f(x); }; }
  // box: {x, y, w, h}; returns path d of f sampled on [a,b] (default [0,1])
  function pathOf(box, f, a, b) {
    a = a == null ? 0 : a; b = b == null ? 1 : b;
    var d = '';
    for (var i = 0; i <= 80; i++) {
      var u = a + (b - a) * i / 80, X = box.x + u * box.w, Y = box.y + box.h - f(u) * box.h;
      d += (i ? 'L' : 'M') + X.toFixed(1) + ' ' + Y.toFixed(1);
    }
    return d;
  }
  function axes(g, box, xl, yl) {
    el('line', { x1: box.x, y1: box.y + box.h, x2: box.x + box.w + 8, y2: box.y + box.h, stroke: C.ink, 'stroke-width': 1.5 }, g);
    el('line', { x1: box.x, y1: box.y + box.h, x2: box.x, y2: box.y - 8, stroke: C.ink, 'stroke-width': 1.5 }, g);
    if (xl) TZ.T(g, box.x + box.w, box.y + box.h + 24, xl, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    if (yl) TZ.T(g, box.x - 8, box.y - 14, yl, { 'font-size': 14, fill: C.muted });
  }
  function curve(g, box, f, attrs, a, b) {
    var p = { d: pathOf(box, f, a, b), fill: 'none', stroke: C.ink, 'stroke-width': 2.5 };
    for (var k in attrs) p[k] = attrs[k];
    return el('path', p, g);
  }
  // reveal a path progressively: k in [0,1]
  function draw(path, k) {
    var L = path.__len || (path.__len = path.getTotalLength ? path.getTotalLength() : 1000);
    path.setAttribute('stroke-dasharray', L + ' ' + L);
    path.setAttribute('stroke-dashoffset', L * (1 - k));
  }
  function X(box, u) { return box.x + u * box.w; }
  function Y(box, v) { return box.y + box.h - v * box.h; }
  TZ.sig = sig; TZ.tangent = tangent; TZ.env = env; TZ.pathOf = pathOf; TZ.axes = axes; TZ.curve = curve; TZ.drawPath = draw; TZ.X = X; TZ.Y = Y;
})();
// =====================================================================
// teaser-scenes.js — V. Mahajan, E. Muller, Advertising Pulsing Policies for Generating Awareness for New Products
// (Marketing Science 1986). Unofficial explainer written from the abstract and Feinberg (1992)'s account.
// All scenes are schematics (labelled 模式図); no data from the paper are drawn.
// Colours: orange = even (constant) advertising; blue = pulsing.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '同じ予算を<span class="A">均等に使う</span>か、<span class="B">出す時期と休む時期を繰り返す</span>か。', en: '' },
    { ja: '認知の反応が凹でなければ、少額をならして出しても効きにくいことがある。', en: '' },
    { ja: 'パルシングと均等な出稿が認知に与える影響を、解析的なモデルで比べる。', en: '' },
    { ja: '提案したモデルを Zielske の実際のデータに当てはめた。', en: '' },
    { ja: 'S 字の反応のもとで、予算を時間の方向にまとめて使う方策を分析した研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 690;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: even vs pulsing spend =====
    var g1 = S.g[0];
    function bars(g, y, vals, col, label) {
      T(g, 90, y - 16, label, { 'font-size': 16, 'font-weight': 650, fill: col });
      el('line', { x1: 90, x2: 600, y1: y + 100, y2: y + 100, stroke: C.ink, 'stroke-width': 1.5 }, g);
      return vals.map(function (v, i) { return el('rect', { x: 96 + i * 42, y: y + 100 - v * 90, width: 34, height: v * 90, rx: 3, fill: col }, g); });
    }
    S.a1 = el('g', {}, g1); bars(S.a1, 130, [0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4], C.a, '均等な出稿');
    S.b1 = el('g', {}, g1); bars(S.b1, 320, [1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0.8, 0.8], C.b, 'パルシング');
    T(g1, 600, 470, '時間 →', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.p1 = TZ.panel(g1, PX, 140, '同じ予算', C.ink, [['合計の支出は同じ', 15], ['配り方だけが違う', 15], null, ['対象は新製品の認知', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: S-shaped awareness response =====
    var g2 = S.g[1];
    var f = TZ.sig(10, 0.45), b2 = { x: 110, y: 120, w: 440, h: 280 };
    TZ.axes(g2, b2, 'ある時点の広告費', '認知の伸び');
    S.c2 = TZ.curve(g2, b2, f, { stroke: C.ink, 'stroke-width': 3 });
    S.m2 = el('g', {}, g2);
    el('circle', { cx: TZ.X(b2, 0.28), cy: TZ.Y(b2, f(0.28)), r: 7, fill: C.a }, S.m2);
    T(S.m2, TZ.X(b2, 0.03), TZ.Y(b2, 0.36), '均等：毎回少しずつ', { 'font-size': 15, fill: C.a });
    el('circle', { cx: TZ.X(b2, 0.7), cy: TZ.Y(b2, f(0.7)), r: 7, fill: C.b }, S.m2);
    T(S.m2, TZ.X(b2, 0.7) + 14, TZ.Y(b2, f(0.7)) + 26, 'パルス：まとめて', { 'font-size': 15, fill: C.b });
    S.p2 = TZ.panel(g2, PX, 140, '凹でない反応', C.ink, [['Feinberg（1992）は、', 15], ['このモデルが凹性を', 15], ['退けることに依ると書く', 15], null, ['曲線の形は説明用', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: analytical comparison =====
    var g3 = S.g[2];
    var b3 = { x: 110, y: 130, w: 460, h: 250 };
    TZ.axes(g3, b3, '時間', '認知（知っている人の割合）');
    var da = '', db = '', xa = 0, xb = 0;
    for (var i = 0; i <= 240; i++) {
      var tt = i / 240, on = (Math.floor(tt * 6) % 2 === 0);
      if (i) { xa += (0.55 * f(0.3) * (1 - xa) - 0.25 * xa) * 0.05; xb += ((on ? 1.1 * f(0.6) : 0) * (1 - xb) - 0.25 * xb) * 0.05; }
      da += (i ? 'L' : 'M') + TZ.X(b3, tt).toFixed(1) + ' ' + TZ.Y(b3, xa * 1.2).toFixed(1);
      db += (i ? 'L' : 'M') + TZ.X(b3, tt).toFixed(1) + ' ' + TZ.Y(b3, xb * 1.2).toFixed(1);
    }
    S.ca3 = el('path', { d: da, stroke: C.a, 'stroke-width': 3, fill: 'none' }, g3);
    S.cb3 = el('path', { d: db, stroke: C.b, 'stroke-width': 3, fill: 'none' }, g3);
    S.l3 = el('g', {}, g3);
    T(S.l3, 120, 430, '均等な出稿', { 'font-size': 15, fill: C.a, 'font-weight': 650 });
    T(S.l3, 250, 430, 'パルシング', { 'font-size': 15, fill: C.b, 'font-weight': 650 });
    T(S.l3, 120, 462, 'どちらが上になるかの条件を解析的に導く（条件の形は要旨にない）', { 'font-size': 15, fill: C.muted });
    S.p3 = TZ.panel(g3, PX, 140, '解析的なモデル', C.b, [['さまざまなパルシングと', 15], ['均等な方策の', 15], ['関係を確かめる', 15], null, ['線の形は説明用で、', 15, C.muted], ['論文の結果ではない', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: Zielske data =====
    var g4 = S.g[3];
    S.k4 = el('g', {}, g4);
    el('rect', { x: 90, y: 170, width: 220, height: 130, rx: 14, fill: C.panel, stroke: C.hair, 'stroke-width': 1.5 }, S.k4);
    T(S.k4, 200, 228, 'Zielske の', { 'font-size': 18, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(S.k4, 200, 258, '実際のデータ', { 'font-size': 18, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    el('path', { d: 'M322 235 L372 235', stroke: C.b, 'stroke-width': 3 }, S.k4);
    el('path', { d: 'M364 227 L378 235 L364 243 Z', fill: C.b }, S.k4);
    el('rect', { x: 390, y: 170, width: 220, height: 130, rx: 14, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.k4);
    T(S.k4, 500, 228, '提案した', { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.k4, 500, 258, 'モデルを当てはめる', { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.k4, 90, 360, '当てはめの結果は要旨からはわからない', { 'font-size': 16, fill: C.muted });
    S.p4 = TZ.panel(g4, PX, 140, '実データ', C.b, [['要旨：実際の Zielske の', 15], ['データへの適用を含む', 15]]);
    TZ.note(g4, '模式図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['問い', 'パルシング vs 均等'], ['方法', '解析的なモデル + 実データ']],
      venue: 'MARKETING SCIENCE 1986', title: ['Advertising Pulsing Policies for', 'Generating Awareness for New Products'], tsize: 30,
      sub: '新製品の認知を作るための広告のパルシングの方策', authors: ['Vijay Mahajan, Eitan Muller'], url: 'doi.org/10.1287/mksc.5.2.89'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.a1.setAttribute('opacity', seg(t, 0.6, 1.4));
    S.b1.setAttribute('opacity', seg(t, 2.2, 3.0));
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    TZ.drawPath(S.c2, seg(t, 8.6, 10.2));
    S.m2.setAttribute('opacity', seg(t, 10.4, 11.2));
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.8));
    TZ.drawPath(S.ca3, seg(t, 16.6, 19.0));
    TZ.drawPath(S.cb3, seg(t, 16.6, 19.0));
    S.l3.setAttribute('opacity', seg(t, 19.0, 19.8));
    S.p3.setAttribute('opacity', seg(t, 20.2, 21.0));
    S.k4.setAttribute('opacity', seg(t, 24.6, 25.6));
    S.p4.setAttribute('opacity', seg(t, 26.4, 27.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
