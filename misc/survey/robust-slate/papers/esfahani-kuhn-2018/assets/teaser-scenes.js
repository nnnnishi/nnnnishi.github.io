// ---- shared helpers for the explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Mohajerin Esfahani & Kuhn, Data-driven distributionally robust optimization using the
// Wasserstein metric (Mathematical Programming 2018). Unofficial explainer.
// Scene 1: 8 options with the same true loss 5, sample means of 10 normal draws (sd 2) made for this page.
// Scene 2: schematic. Scene 3: loss |x|, for which the worst case over the ball is mean + eps (Theorem 6.3).
// Scene 4: the two decay rates named in Section 7.2.D, N^(-1/2) and N^(-1/m) with m = 10, relative to N = 10.
// Colours: orange = empirical distribution / SAA; blue = Wasserstein ball.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">標本の平均が最小の案</span>を選ぶと、見込みは実際より甘くなりやすい。', en: '' },
    { ja: 'KL の球は標本の重みを変えるだけだが、<span class="B">Wasserstein 球</span>は標本になかった値にも確率を置ける。', en: '' },
    { ja: '球の中の<span class="B">最悪の期待損失</span>は、多くの損失で凸計画として計算できる。凸な損失なら標本平均に「傾き × 半径」を足すだけでよい場合もある。', en: '' },
    { ja: '10 銘柄の実験で選ばれた半径は、<span class="A">理論の半径</span>より<span class="B">速く縮んだ</span>。', en: '' },
    { ja: '半径を適切に決めれば、最適値は新しいデータでの期待損失の信頼上限になる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0], r = H.rng(8), n = function () { return Math.sqrt(-2 * Math.log(r())) * Math.cos(6.2832 * r()); }, mean = [];
    for (var a = 0; a < 8; a++) { var m = 0; for (var k = 0; k < 10; k++) m += (5 + 2 * n()) / 10; mean.push(m); }
    var best = mean.indexOf(Math.min.apply(null, mean)), Y = function (v) { return 420 - v * 54; };
    S.b1 = mean.map(function (v, i) {
      var x = 80 + i * 66;
      T(g1, x + 22, 446, '案' + (i + 1), { 'font-size': 15, 'text-anchor': 'middle', fill: i === best ? C.a : C.muted, 'font-weight': i === best ? 650 : 400 });
      var rect = el('rect', { x: x, y: 420, width: 44, height: 0, fill: i === best ? C.a : C.gray }, g1);
      var lab = T(g1, x + 22, 408, v.toFixed(1), { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'middle', fill: i === best ? '#fff' : C.ink });
      return { r: rect, v: v, l: lab, y: Y(v) };
    });
    el('line', { x1: 66, x2: 610, y1: 420, y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    S.t1 = el('g', {}, g1);
    el('line', { x1: 66, x2: 610, y1: Y(5), y2: Y(5), stroke: C.ink, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, S.t1);
    T(S.t1, 616, Y(5) + 6, '真の値 5', { 'font-size': 15, 'font-weight': 600, fill: C.ink });
    T(g1, 66, 70, '10 個の標本で見た平均損失', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.p1 = TZ.panel(g1, PX + 15, 190, '標本で選ぶと', C.a, [['どの案も真の値は同じ。', 16], ['いちばんよく見えた', 16], ['案' + (best + 1) + ' の見込みは ' + mean[best].toFixed(1) + ' だが', 16, C.a, 600], ['新しいデータでは 5', 16, C.a, 600]]);
    TZ.note(g1, '乱数で作った数値例');

    // ===== scene 2 =====
    var g2 = S.g[1], xs = S.xs = [130, 230, 330, 470], base = 90;
    function axis(y, lab, col) { el('line', { x1: 80, x2: 600, y1: y, y2: y, stroke: C.ink, 'stroke-width': 1.5 }, g2); T(g2, 80, y - 132, lab, { 'font-size': 17, 'font-weight': 600, fill: col }); }
    axis(230, 'KL の球：重みを変える', C.muted); axis(440, 'Wasserstein 球：位置を動かす', C.b);
    [230, 440].forEach(function (y) { xs.forEach(function (x) { el('line', { x1: x, x2: x, y1: y, y2: y - base, stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '4 4' }, g2); }); });
    S.k2 = xs.map(function (x) { return el('line', { x1: x, x2: x, y1: 230, y2: 230 - base, stroke: C.muted, 'stroke-width': 12 }, g2); });
    S.w2 = [0, 1, 2, 3, 4].map(function () { return el('line', { y1: 440, stroke: C.b, 'stroke-width': 12 }, g2); });
    S.p2 = TZ.panel(g2, PX, 150, '点線は経験分布', C.a, [['KL の球の分布は、', 16], ['標本の位置に確率を', 16], ['残し続ける', 16], null, ['Wasserstein 球には', 16, C.b, 600], ['連続な分布も入るので', 16, C.b, 600], ['真の分布を含みうる', 16, C.b, 600]]);
    TZ.note(g2, '模式図（高さは実データではない）');

    // ===== scene 3: loss |xi| =====
    var g3 = S.g[2], X3 = S.X3 = function (v) { return 330 + v * 60; }, Y3 = S.Y3 = function (v) { return 400 - v * 60; };
    S.d3 = [-3, -1.5, -0.5, 1, 2, 2.5];
    el('line', { x1: 70, x2: 600, y1: 400, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('path', { d: 'M' + X3(-4.3) + ' ' + Y3(4.3) + ' L' + X3(0) + ' ' + Y3(0) + ' L' + X3(4.3) + ' ' + Y3(4.3), fill: 'none', stroke: C.gray, 'stroke-width': 4 }, g3);
    T(g3, X3(-4.2), 116, '損失（傾き 1）', { 'font-size': 16, fill: C.muted });
    S.d3.forEach(function (v) { el('circle', { cx: X3(v), cy: Y3(Math.abs(v)), r: 7, fill: '#fff', stroke: C.a, 'stroke-width': 2.5 }, g3); });
    S.l3 = S.d3.map(function () { return el('line', { stroke: C.b, 'stroke-width': 2.5 }, g3); });
    S.c3 = S.d3.map(function () { return el('circle', { r: 8, fill: C.b }, g3); });
    T(g3, 330, 430, '不確実な量 ξ', { 'font-size': 15, 'text-anchor': 'middle', fill: C.muted });
    S.mean3 = S.d3.reduce(function (s, v) { return s + Math.abs(v) / 6; }, 0);
    T(g3, PX, 130, '標本平均（橙）', { 'font-size': 16, fill: C.a });
    T(g3, PX, 164, S.mean3.toFixed(2), { 'font-size': 30, 'font-weight': 700, fill: C.a });
    T(g3, PX, 210, '半径 ε', { 'font-size': 16, fill: C.ink });
    S.e3 = T(g3, PX, 244, '0', { 'font-size': 30, 'font-weight': 700, fill: C.ink });
    T(g3, PX, 290, '最悪の期待損失（青）', { 'font-size': 16, fill: C.b });
    S.v3 = T(g3, PX, 324, '0', { 'font-size': 30, 'font-weight': 700, fill: C.b });
    T(g3, PX, 372, '範囲に制限がない凸な損失', { 'font-size': 15, fill: C.muted });
    T(g3, PX, 396, 'の場合（定理6.3）', { 'font-size': 15, fill: C.muted });
    TZ.note(g3, '小さな数値例による模式図');

    // ===== scene 4 =====
    var g4 = S.g[3], X4 = S.X4 = function (u) { return 130 + u * 210; },
      Y4 = S.Y4 = function (v) { return 110 - Math.log(v) / Math.LN10 * 290; };
    el('line', { x1: 130, x2: 560, y1: 400, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: 130, x2: 130, y1: 100, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    [[1, '1'], [0.5, '0.5'], [0.1, '0.1']].forEach(function (p) {
      el('line', { x1: 130, x2: 560, y1: Y4(p[0]), y2: Y4(p[0]), stroke: C.hair, 'stroke-width': 1 }, g4);
      T(g4, 118, Y4(p[0]) + 5, p[1], { 'font-size': 15, 'text-anchor': 'end', fill: C.muted });
    });
    [[0, '10'], [1, '100'], [2, '1,000']].forEach(function (p) { T(g4, X4(p[0]), 426, p[1], { 'font-size': 15, 'text-anchor': 'middle', fill: C.muted }); });
    T(g4, 340, 456, '標本数 N', { 'font-size': 15, 'text-anchor': 'middle', fill: C.muted });
    T(g4, 70, 76, 'N = 10 のときを 1 とした半径', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.la = el('line', { x1: X4(0), y1: Y4(1), stroke: C.a, 'stroke-width': 4 }, g4);
    S.lb = el('line', { x1: X4(0), y1: Y4(1), stroke: C.b, 'stroke-width': 4 }, g4);
    S.t4 = el('g', {}, g4);
    T(S.t4, 566, Y4(Math.pow(100, -0.1)) + 6, Math.pow(100, -0.1).toFixed(2), { 'font-size': 22, 'font-weight': 700, fill: C.a });
    T(S.t4, 566, Y4(0.1) - 4, '0.1', { 'font-size': 22, 'font-weight': 700, fill: C.b });
    S.p4 = TZ.panel(g4, PX, 140, '半径が縮む速さ', C.ink, [['理論：N の −1/10 乗', 16, C.a, 600], ['（次元 m = 10 のとき）', 15, C.a], null, ['実験：約 N の −1/2 乗', 16, C.b, 600], null, ['著者は理論の半径が', 16, C.muted], ['悲観的すぎるとみて', 16, C.muted], ['交差検証などを勧める', 16, C.muted]]);
    TZ.note(g4, '本文にある速さの式から解説者が計算（実測値ではない）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['計算', '有限次元の凸計画に直せる'], ['有限標本の保証', '確率 1−β の信頼上限']],
      venue: 'MATHEMATICAL PROGRAMMING 2018', title: ['Data-driven distributionally robust optimization', 'using the Wasserstein metric'], tsize: 30,
      sub: 'Wasserstein 距離を使うデータ駆動の分布ロバスト最適化', authors: ['Peyman Mohajerin Esfahani, Daniel Kuhn'], url: 'arxiv.org/abs/1505.05116'
    });
    return S;
  }

  function setT(node, s) { node.firstChild.textContent = s; }
  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.b1.forEach(function (b, i) {
      var h = b.v * 54 * seg(t, 0.8 + i * 0.2, 1.5 + i * 0.2);
      b.r.setAttribute('height', h); b.r.setAttribute('y', 420 - h); b.l.setAttribute('opacity', seg(t, 1.4 + i * 0.2, 1.8 + i * 0.2));
    });
    S.t1.setAttribute('opacity', seg(t, 3.8, 4.4)); S.p1.setAttribute('opacity', seg(t, 3.2, 4));
    // scene 2
    var u = 0.5 - 0.5 * Math.cos(H.clamp((t - 9.5) / 5) * 3 * Math.PI), kl = [0.45, 0.8, 1.05, 1.7];
    S.k2.forEach(function (l, i) { l.setAttribute('y2', 230 - 90 * (1 + (kl[i] - 1) * u)); });
    [[0, -34, 1], [1, -20, 0.5], [1, 34, 0.5], [2, 26, 1], [3, 48, 1]].forEach(function (p, i) {
      var x = S.xs[p[0]] + p[1] * u; S.w2[i].setAttribute('x1', x); S.w2[i].setAttribute('x2', x);
      S.w2[i].setAttribute('y2', 440 - 90 * (p[2] + (1 - p[2]) * (1 - Math.min(1, u * 5))));
    });
    S.p2.setAttribute('opacity', seg(t, 9.4, 10.2));
    // scene 3
    var e = seg(t, 17.5, 21.5);
    S.d3.forEach(function (v, i) {
      var w = v + (v > 0 ? e : -e);
      S.c3[i].setAttribute('cx', S.X3(w)); S.c3[i].setAttribute('cy', S.Y3(Math.abs(w)));
      S.l3[i].setAttribute('x1', S.X3(v)); S.l3[i].setAttribute('y1', S.Y3(Math.abs(v))); S.l3[i].setAttribute('x2', S.X3(w)); S.l3[i].setAttribute('y2', S.Y3(Math.abs(w)));
      S.c3[i].setAttribute('opacity', seg(t, 17, 17.5));
    });
    setT(S.e3, e.toFixed(2)); setT(S.v3, (S.mean3 + e).toFixed(2));
    // scene 4
    [[S.la, 0.1, 25], [S.lb, 0.5, 26.4]].forEach(function (p) {
      var q = 2 * seg(t, p[2], p[2] + 1.6);
      p[0].setAttribute('x2', S.X4(q)); p[0].setAttribute('y2', S.Y4(Math.pow(10, -p[1] * q)));
    });
    S.t4.setAttribute('opacity', seg(t, 27.9, 28.4)); S.p4.setAttribute('opacity', seg(t, 26.6, 27.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
