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
// teaser-scenes.js — M. Udell, S. Boyd, Bounding duality gap for separable problems with linear constraints
// (Comput. Optim. Appl. 2016; arXiv:1410.4158). Unofficial explainer.
// All scenes are schematics (labelled 模式図) of the paper's construction and its main bound.
// Shown as maximisation of S-shaped terms (concave envelopes), equivalent to the paper's minimisation form.
// Colours: orange = nonconvex terms and their gap to the envelope; blue = convexified problem / exact coordinates.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '目的が変数ごとに分かれていれば、各項を<span class="B">凹包絡</span>に置き換えた凸問題で緩和できる。', en: '' },
    { ja: '緩和の解が線分の部分に落ちた変数では、凹包絡と元の関数が<span class="A">ずれる</span>。', en: '' },
    { ja: 'ランダムな方向で緩和の最適解を一つ選ぶと、ずれる変数は制約の本数以下になる。', en: '' },
    { ja: '誤差は非凸性の大きい順に制約の本数ぶん足した値で抑えられる。', en: '' },
    { ja: '変数が多く制約が少ない問題では、凸に緩和して解いてもほとんど損をしない。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 690, N = 8;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // shared: a grid of N small S curves with envelopes
    var fs = [], ws = [];
    for (var i = 0; i < N; i++) { var f = TZ.sig(9 + (i % 3) * 2, 0.35 + 0.05 * (i % 4)); fs.push(f); ws.push(TZ.tangent(f)); }
    function boxOf(i) { return { x: 70 + (i % 4) * 150, y: 120 + Math.floor(i / 4) * 170, w: 110, h: 110 }; }
    function grid(g, opts) {
      var out = [];
      for (var i = 0; i < N; i++) {
        var b = boxOf(i), gi = el('g', {}, g);
        TZ.axes(gi, b, '', '');
        TZ.curve(gi, b, fs[i], { stroke: C.a, 'stroke-width': 2 });
        var e = TZ.curve(gi, b, (function (f, w) { return function (u) { return f(0) + (f(w) - f(0)) * u / w; }; })(fs[i], ws[i]), { stroke: C.b, 'stroke-width': 2.5 }, 0, ws[i]);
        out.push({ g: gi, e: e, b: b });
      }
      return out;
    }

    // ===== scene 1 =====
    var g1 = S.g[0];
    S.k1 = grid(g1);
    S.p1 = TZ.panel(g1, PX, 140, '凸に緩和', C.b, [['各項 → 凹包絡', 15], ['制約 Σ xᵢ ≤ B はそのまま', 15], null, ['緩和の最適値は', 15, C.muted], ['元の最適値以上', 15, C.muted]]);
    TZ.note(g1, '模式図（最大化の形で描いている）');

    // ===== scene 2: relaxed solution, several coordinates inside chord regions =====
    var g2 = S.g[1];
    S.k2 = grid(g2);
    var relaxed = [0.25, 0.8, 0.3, 0.9, 0.2, 0.85, 0.28, 0.75];   // positions (schematic)
    S.m2 = relaxed.map(function (u, i) {
      var b = boxOf(i), f = fs[i], w = ws[i], g = el('g', {}, g2), inside = u < w;
      var ye = f(0) + (f(w) - f(0)) * Math.min(u, w) / w;
      if (inside) el('line', { x1: TZ.X(b, u), x2: TZ.X(b, u), y1: TZ.Y(b, ye), y2: TZ.Y(b, f(u)), stroke: C.a, 'stroke-width': 4 }, g);
      el('circle', { cx: TZ.X(b, u), cy: TZ.Y(b, inside ? ye : f(u)), r: 5.5, fill: inside ? C.a : C.b }, g);
      return g;
    });
    S.p2 = TZ.panel(g2, PX, 140, 'ずれ', C.a, [['線分の部分では', 15], ['凹包絡 > 元の関数', 15], null, ['ずれの最大値が', 15, C.muted], ['非凸性 ρ(fᵢ)', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: randomized selection: only one coordinate remains inside =====
    var g3 = S.g[2];
    S.k3 = grid(g3);
    var chosen = [0, 0.8, 0.0, 0.9, 0.0, 0.85, 0.22, 0.75];
    S.m3 = chosen.map(function (u, i) {
      var b = boxOf(i), f = fs[i], w = ws[i], g = el('g', {}, g3), inside = u > 0 && u < w;
      var ye = f(0) + (f(w) - f(0)) * Math.min(u, w) / w;
      if (inside) el('line', { x1: TZ.X(b, u), x2: TZ.X(b, u), y1: TZ.Y(b, ye), y2: TZ.Y(b, f(u)), stroke: C.a, 'stroke-width': 4 }, g);
      el('circle', { cx: TZ.X(b, u), cy: TZ.Y(b, inside ? ye : f(u)), r: 5.5, fill: inside ? C.a : C.b }, g);
      return g;
    });
    S.p3 = TZ.panel(g3, PX, 140, '端の解を選ぶ', C.b, [['min wᵀx（w はランダム）', 15], ['緩和の最適解の中で', 15], null, ['ずれる変数は', 15, C.muted], ['効く制約の本数 m̃ 個まで', 15, C.muted], ['（この図では m̃ = 1）', 15, C.muted]]);
    TZ.note(g3, '模式図（手順は論文 3 節による）');

    // ===== scene 4: the bound as sorted nonconvexities =====
    var g4 = S.g[3];
    T(g4, 70, 80, '非凸性 ρ(fᵢ) を大きい順に並べる', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var rho = [1.0, 0.85, 0.7, 0.62, 0.5, 0.42, 0.35, 0.3, 0.25, 0.2];
    S.b4 = rho.map(function (r, i) {
      var x = 90 + i * 54, h = r * 220, top = i < 3;
      var rect = el('rect', { x: x, y: 380 - h, width: 38, height: h, rx: 3, fill: top ? C.a : C.gray }, g4);
      T(g4, x + 19, 404, String(i + 1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      return rect;
    });
    el('line', { x1: 80, x2: 640, y1: 380, y2: 380, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.br4 = el('g', {}, g4);
    el('path', { d: 'M90 135 L90 125 L250 125 L250 135', fill: 'none', stroke: C.a, 'stroke-width': 2 }, S.br4);
    T(S.br4, 170, 114, '上位 m̃ 個（ここでは 3）', { 'font-size': 15, fill: C.a, 'text-anchor': 'middle' });
    T(g4, 360, 450, 'p* − g* ≤ ρ(f₁) + ⋯ + ρ(fₖ)、k = min(m̃, n)', { 'font-size': 19, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    S.p4 = TZ.panel(g4, PX, 140, '上界', C.a, [['変数の数 n が増えても', 15], ['足す個数は増えない', 15], null, ['Aubin–Ekeland の', 15, C.muted], ['min(m+1, n)·ρ(f₁)', 15, C.muted], ['より小さい', 15, C.muted]]);
    TZ.note(g4, '模式図（式は論文の主定理）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['ずれる変数', '制約の本数 m̃ 個まで'], ['証明', '構成的・上界はタイト']],
      venue: 'COMPUTATIONAL OPTIMIZATION AND APPLICATIONS 2016', title: ['Bounding Duality Gap for Separable', 'Problems with Linear Constraints'], tsize: 30,
      sub: '線形制約をもつ分離可能な問題の双対ギャップの上界', authors: ['Madeleine Udell, Stephen Boyd'], url: 'doi.org/10.1007/s10589-015-9819-4'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.k1.forEach(function (k, i) { k.g.setAttribute('opacity', seg(t, 0.4 + i * 0.25, 0.9 + i * 0.25)); TZ.drawPath(k.e, seg(t, 3.0 + i * 0.2, 4.2 + i * 0.2)); });
    S.p1.setAttribute('opacity', seg(t, 4.8, 5.6));
    S.m2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 9.0 + i * 0.3, 9.5 + i * 0.3)); });
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));
    S.m3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 17.0 + i * 0.3, 17.5 + i * 0.3)); });
    S.p3.setAttribute('opacity', seg(t, 19.6, 20.4));
    S.b4.forEach(function (r, i) { r.setAttribute('opacity', seg(t, 24.6 + i * 0.2, 25.0 + i * 0.2)); });
    S.br4.setAttribute('opacity', seg(t, 27.0, 27.6));
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
