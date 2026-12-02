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
// teaser-scenes.js — S. Ağralı, J. Geunes, Solving knapsack problems with S-curve return functions (EJOR 2009).
// Unofficial explainer written from the abstract only. All scenes are schematics (labelled 模式図);
// no numbers from the paper are shown.
// Colours: orange = S-curve returns and hardness; blue = solution methods.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '投資が少ないうちは収穫が増える <span class="A">S 字の収益</span>の活動に、限られた予算を配る。', en: '' },
    { ja: 'この配分はナップサック問題の一種で、<span class="A">NP 困難</span>である。', en: '' },
    { ja: '投資額を整数に限ると、<span class="B">擬多項式時間のアルゴリズム</span>で解ける。', en: '' },
    { ja: '整数版については、精度と計算時間を選べる<span class="B">近似スキーム（FPTAS）</span>も論じている。', en: '' },
    { ja: 'S 字の反応をもつ予算配分を、計算の難しさと解き方の面から扱った研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 690;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: activities with S-curve returns, budget bar =====
    var g1 = S.g[0];
    var fs = [TZ.sig(10, 0.4), TZ.sig(12, 0.55), TZ.sig(9, 0.3)];
    S.c1 = fs.map(function (f, i) {
      var b = { x: 90 + i * 180, y: 130, w: 130, h: 130 }, g = el('g', {}, g1);
      TZ.axes(g, b, '', '');
      var p = TZ.curve(g, b, f, { stroke: C.a });
      T(g, b.x + b.w / 2, b.y + b.h + 28, '活動 ' + (i + 1), { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      return { g: g, p: p };
    });
    S.b1 = el('g', {}, g1);
    T(S.b1, 90, 360, '予算 B', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    el('rect', { x: 160, y: 342, width: 420, height: 26, rx: 6, fill: C.panel, stroke: C.hair }, S.b1);
    [[0, 0.45, C.a], [0.45, 0.2, '#E58A5E'], [0.65, 0.35, '#F2B48F']].forEach(function (s, i) {
      el('rect', { x: 160 + s[0] * 420, y: 342, width: s[1] * 420 - 2, height: 26, rx: 6, fill: s[2] }, S.b1);
    });
    T(S.b1, 90, 420, '収益の合計を最大にしたい', { 'font-size': 16, fill: C.ink });
    S.p1 = TZ.panel(g1, PX, 140, 'S 字の収益', C.a, [['投資が少ない範囲で', 15], ['規模に対する収穫が増える', 15], null, ['キーワードに', 15, C.muted], ['「マーケティング」', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: NP-hard; choose which to fund (combinatorial) =====
    var g2 = S.g[1];
    var opts = [[1, 1, 0], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
    S.o2 = opts.map(function (o, i) {
      var g = el('g', {}, g2), y = 140 + i * 62;
      T(g, 90, y + 24, '案 ' + 'ABCD'[i], { 'font-size': 15, fill: C.ink });
      o.forEach(function (on, k) {
        el('rect', { x: 160 + k * 120, y: y, width: 100, height: 36, rx: 6, fill: on ? C.a : '#fff', 'fill-opacity': on ? 0.85 : 1, stroke: on ? 'none' : C.hair, 'stroke-width': 1.4 }, g);
        T(g, 210 + k * 120, y + 24, on ? '配る' : '0', { 'font-size': 14, fill: on ? '#fff' : C.muted, 'text-anchor': 'middle' });
      });
      return g;
    });
    [0, 1, 2].forEach(function (k) { T(g2, 210 + k * 120, 128, '活動 ' + (k + 1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }); });
    S.t2 = T(g2, 90, 430, 'どの活動にまとめて配るかの組合せが効く → NP 困難', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    S.p2 = TZ.panel(g2, PX, 140, 'ナップサック問題', C.a, [['S 字の収益をもつ', 15], ['ナップサック問題は', 15], ['NP 困難（論文が証明）', 15], null, ['組合せの図は', 15, C.muted], ['解説者による説明', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: DP table over integer budget =====
    var g3 = S.g[2];
    T(g3, 90, 110, '整数の投資額：活動 × 使った予算の表を順に埋める', { 'font-size': 15, fill: C.muted });
    S.cells3 = [];
    for (var r = 0; r < 3; r++) {
      T(g3, 140, 168 + r * 56, '活動 ' + (r + 1), { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      for (var c = 0; c < 9; c++) {
        S.cells3.push({ e: el('rect', { x: 160 + c * 50, y: 144 + r * 56, width: 44, height: 40, rx: 4, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.2 }, g3), k: r * 9 + c });
      }
    }
    for (var c2 = 0; c2 < 9; c2++) T(g3, 182 + c2 * 50, 330, String(c2), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, 160, 360, '使った予算（整数）→ B', { 'font-size': 14, fill: C.muted });
    S.t3 = T(g3, 90, 430, '計算量は予算の大きさについて多項式（擬多項式時間）', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 140, '整数版', C.b, [['擬多項式時間の', 15], ['アルゴリズム', 15], null, ['表の形は一般的な', 15, C.muted], ['動的計画法の例', 15, C.muted]]);
    TZ.note(g3, '模式図（アルゴリズムの細部は要旨にない）');

    // ===== scene 4: FPTAS trade-off =====
    var g4 = S.g[3];
    var box = { x: 120, y: 130, w: 420, h: 250 };
    TZ.axes(g4, box, '求める精度 1/ε', '計算時間');
    S.c4 = TZ.curve(g4, box, function (u) { return 0.05 + 0.9 * u * u; }, { stroke: C.b, 'stroke-width': 3 });
    S.d4 = el('g', {}, g4);
    [[0.3, '粗い近似・速い'], [0.85, '精密・遅い']].forEach(function (d) {
      var x = TZ.X(box, d[0]), y = TZ.Y(box, 0.05 + 0.9 * d[0] * d[0]);
      el('circle', { cx: x, cy: y, r: 6, fill: C.b }, S.d4);
      T(S.d4, x + (d[0] > 0.5 ? -12 : 12), y + (d[0] > 0.5 ? -14 : 30), d[1], { 'font-size': 15, fill: C.b, 'text-anchor': d[0] > 0.5 ? 'end' : 'start' });
    });
    S.p4 = TZ.panel(g4, PX, 140, 'FPTAS', C.b, [['最適値の (1 − ε) 倍以上', 15], ['の解を、n と 1/ε の', 15], ['多項式時間で求める', 15], null, ['整数版について論じる', 15, C.muted]]);
    TZ.note(g4, '模式図（曲線の形は説明用）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['難しさ', 'NP 困難'], ['整数版の解き方', '擬多項式時間・FPTAS']],
      venue: 'EUROPEAN JOURNAL OF OPERATIONAL RESEARCH 2009', title: ['Solving Knapsack Problems with', 'S-Curve Return Functions'], tsize: 32,
      sub: 'S 字の収益関数をもつナップサック問題の解法', authors: ['Semra Ağralı, Joseph Geunes'], url: 'ideas.repec.org/a/eee/ejores/v193y2009i2p605-615.html'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.c1.forEach(function (c, i) { c.g.setAttribute('opacity', seg(t, 0.5 + i * 0.6, 1.1 + i * 0.6)); TZ.drawPath(c.p, seg(t, 0.7 + i * 0.6, 2.1 + i * 0.6)); });
    S.b1.setAttribute('opacity', seg(t, 3.2, 4.0));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    S.o2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.6 + i * 0.6, 9.2 + i * 0.6)); });
    S.t2.setAttribute('opacity', seg(t, 11.4, 12.0));
    S.p2.setAttribute('opacity', seg(t, 12.4, 13.2));
    S.cells3.forEach(function (c) { c.e.setAttribute('opacity', seg(t, 16.6 + c.k * 0.1, 16.9 + c.k * 0.1)); });
    S.t3.setAttribute('opacity', seg(t, 19.8, 20.4));
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.4));
    TZ.drawPath(S.c4, seg(t, 24.6, 26.4));
    S.d4.setAttribute('opacity', seg(t, 26.4, 27.2));
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
