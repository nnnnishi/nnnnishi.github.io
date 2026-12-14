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
// teaser-scenes.js — Sävje, Aronow & Hudgens, Average Treatment Effects in the Presence of Unknown
// Interference (Annals of Statistics 2021). Unofficial explainer. All scenes are schematics (模式図);
// scene 3 draws the order sqrt(d_avg / n) of Proposition 2 on log-log axes for three growth rates of d_avg.
// Colours: orange = failure cases (no consistency / pair-induced bias); blue = consistent for EATE.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '干渉があると、単位 i の効果は<span class="A">他の単位の割当によって変わる</span>。', en: '' },
    { ja: '他の割当を設計の分布で平均した<span class="B">期待平均処置効果（EATE）</span>を推定対象にする。', en: '' },
    { ja: '干渉で結びつく単位の数の平均 d_avg が n より遅く増えれば、通常の推定量が <span class="B">EATE に一致</span>する。', en: '' },
    { ja: 'ペア化の設計では、<span class="A">ペアの相手が自分に干渉すると</span>効果を分けられない。', en: '' },
    { ja: '干渉が疎なら、通常の実験の推定値は EATE として解釈できる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: interference =====
    var g1 = S.g[0];
    var nodes = [[250, 260, 'i'], [150, 170, 'a'], [150, 350, 'b'], [380, 160, 'c'], [400, 360, 'd'], [520, 260, 'e']];
    var edges = [[1, 0], [3, 0], [4, 5], [2, 4]];
    S.e1 = edges.map(function (e) {
      var A = nodes[e[0]], B = nodes[e[1]];
      var dx = B[0] - A[0], dy = B[1] - A[1], L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L;
      var g = el('g', {}, g1);
      el('line', { x1: A[0] + ux * 26, y1: A[1] + uy * 26, x2: B[0] - ux * 34, y2: B[1] - uy * 34, stroke: C.a, 'stroke-width': 3 }, g);
      var tx = B[0] - ux * 28, ty = B[1] - uy * 28;
      el('polygon', { points: [tx, ty, tx - ux * 14 - uy * 7, ty - uy * 14 + ux * 7, tx - ux * 14 + uy * 7, ty - uy * 14 - ux * 7].join(' '), fill: C.a }, g);
      return g;
    });
    S.n1 = nodes.map(function (n, k) {
      var c = el('circle', { cx: n[0], cy: n[1], r: 24, fill: '#fff', stroke: C.ink, 'stroke-width': 2 }, g1);
      T(g1, n[0], n[1] + 6, n[2], { 'font-size': 18, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
      return c;
    });
    S.p1 = TZ.panel(g1, 620, 180, '', C.ink, [['τᵢ(z₋ᵢ) = yᵢ(1; z₋ᵢ) − yᵢ(0; z₋ᵢ)', 17, C.ink, 600], null, ['a と c の割当が変わると', 15], ['i の効果も変わる', 15, C.a, 650], null, ['矢印（誰が誰に干渉するか）は', 15, C.muted], ['実験者にはわからない', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: EATE =====
    var g2 = S.g[1];
    var X0 = 120, X1 = 620, YA = 300;
    el('line', { x1: X0, x2: X1, y1: YA, y2: YA, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    [0, 0.5, 1, 1.5, 2].forEach(function (v) {
      var x = X0 + v / 2 * (X1 - X0);
      el('line', { x1: x, x2: x, y1: YA, y2: YA + 6, stroke: C.ink }, g2);
      T(g2, x, YA + 26, String(v), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    T(g2, X1, YA + 56, '割当 z ごとの平均効果 τ_ate(z)', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    var rnd = H.rng(5);
    S.d2 = [];
    for (var k = 0; k < 40; k++) {
      var v = 1 + (rnd() + rnd() + rnd() - 1.5) * 0.7;
      var col = Math.floor(rnd() * 4);
      S.d2.push(el('circle', { cx: X0 + v / 2 * (X1 - X0), cy: YA - 20 - col * 22 - (k % 3) * 6, r: 7, fill: C.gray, opacity: 0 }, g2));
    }
    S.m2 = el('line', { x1: X0 + 0.5 * (X1 - X0), x2: X0 + 0.5 * (X1 - X0), y1: YA - 140, y2: YA, stroke: C.b, 'stroke-width': 4, opacity: 0 }, g2);
    S.m2l = T(g2, X0 + 0.5 * (X1 - X0), YA - 152, 'EATE = E[τ_ate(Z)]', { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, 670, 170, '', C.ink, [['点 = 設計から引いた割当 1 回分', 15, C.muted], null, ['干渉がなければ全点が重なり', 15], ['通常の ATE と一致する', 15, C.b, 650], null, ['全員処置と全員対照の差とは', 15], ['別の量である', 15, C.a, 650]]);
    TZ.note(g2, '模式図（分布は例示）');

    // ===== scene 3: rates =====
    var g3 = S.g[2];
    var LX0 = 120, LX1 = 600, LY0 = 450, LY1 = 120;
    function lx(u) { return LX0 + u * (LX1 - LX0); }        // u = log10(n)/5 in [0.4,1]
    function ly(w) { return LY0 - (w + 2.5) / 2.5 * (LY0 - LY1); } // w = log10(error) in [-2.5,0]
    el('line', { x1: LX0, x2: LX1, y1: LY0, y2: LY0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: LX0, x2: LX0, y1: LY0, y2: LY1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    [2, 3, 4, 5].forEach(function (e) { T(g3, lx((e - 2) / 3), LY0 + 24, '10^' + e, { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }); });
    T(g3, LX1, LY0 + 50, '標本の大きさ n（対数）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g3, LX0 - 10, LY1 - 24, '誤差のオーダー √(d_avg / n)（対数）', { 'font-size': 15, fill: C.muted });
    var specs = [[function (n) { return 1; }, C.b, 'd_avg = 1（干渉なし）'], [function (n) { return Math.sqrt(n); }, '#5B7FE0', 'd_avg = √n'], [function (n) { return n / 4; }, C.a, 'd_avg = n/4（仮定2に反する）']];
    S.c3 = specs.map(function (s, i) {
      var d = '';
      for (var k = 0; k <= 60; k++) {
        var e = 2 + 3 * k / 60, n = Math.pow(10, e);
        var err = Math.sqrt(s[0](n) / n);
        d += (k ? 'L' : 'M') + lx((e - 2) / 3).toFixed(1) + ' ' + ly(Math.log10(err)).toFixed(1);
      }
      var p = el('path', { d: d, fill: 'none', stroke: s[1], 'stroke-width': 3.5, 'stroke-dasharray': 900, 'stroke-dashoffset': 900 }, g3);
      var lastErr = Math.sqrt(s[0](1e5) / 1e5);
      var l = T(g3, LX1 + 10, ly(Math.log10(lastErr)) + 5, s[2], { 'font-size': 15, 'font-weight': 650, fill: s[1] });
      return { p: p, l: l };
    });
    TZ.note(g3, '模式図（ベルヌーイ設計、命題2のオーダー）');

    // ===== scene 4: pairs =====
    var g4 = S.g[3];
    function pair(x, y, linked, label) {
      var g = el('g', {}, g4);
      el('rect', { x: x - 70, y: y - 40, width: 140, height: 80, rx: 40, fill: 'none', stroke: C.hair, 'stroke-width': 2 }, g);
      el('circle', { cx: x - 34, cy: y, r: 20, fill: C.b }, g);
      el('circle', { cx: x + 34, cy: y, r: 20, fill: C.gray }, g);
      if (linked) {
        el('path', { d: 'M' + (x + 30) + ' ' + (y - 22) + ' Q ' + x + ' ' + (y - 70) + ' ' + (x - 30) + ' ' + (y - 22), fill: 'none', stroke: C.a, 'stroke-width': 3 }, g);
        el('polygon', { points: (x - 30) + ',' + (y - 20) + ' ' + (x - 22) + ',' + (y - 34) + ' ' + (x - 40) + ',' + (y - 32), fill: C.a }, g);
      }
      T(g, x, y + 70, label, { 'font-size': 15, fill: linked ? C.a : C.b, 'font-weight': 600, 'text-anchor': 'middle' });
      return g;
    }
    S.q4 = [pair(220, 220, false, '共変量の似た単位のペア'), pair(500, 220, true, '近所どうしのペア')];
    S.t4 = TZ.panel(g4, 640, 170, '', C.ink, [['一方が処置なら他方は対照', 15], ['相手から干渉を受けると、', 15], ['自分の割当の効果と区別できない', 15, C.a, 650], null, ['ペアの中の干渉の数 R_sum が', 15], ['o(n) であることが必要', 15, C.b, 650]]);
    S.t4b = T(g4, 120, 400, '地理の情報でペアを作ると、この条件が崩れやすいと論文は注意する。', { 'font-size': 16, fill: C.ink });
    TZ.note(g4, '模式図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['推定対象', 'EATE = E[τ_ate(Z)]'], ['一致の条件', 'd_avg = o(n)']],
      venue: 'THE ANNALS OF STATISTICS 2021', title: ['Average Treatment Effects in the', 'Presence of Unknown Interference'], tsize: 30,
      sub: '構造が未知の干渉があるときの平均処置効果',
      authors: ['Fredrik Sävje, Peter M. Aronow, Michael G. Hudgens'], url: 'doi.org/10.1214/20-AOS1973'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var on = seg(t, 1.0, 1.6);
    [1, 3].forEach(function (k) { S.n1[k].setAttribute('fill', on > 0.5 ? C.b : '#fff'); });
    S.n1[0].setAttribute('stroke', seg(t, 2.4, 2.8) > 0.5 ? C.a : C.ink);
    S.n1[0].setAttribute('stroke-width', seg(t, 2.4, 2.8) > 0.5 ? 4 : 2);
    S.e1.forEach(function (g, k) { g.setAttribute('opacity', seg(t, 1.6 + k * 0.3, 2.0 + k * 0.3)); });
    S.p1.setAttribute('opacity', seg(t, 3.4, 4.0));
    S.d2.forEach(function (c, k) { c.setAttribute('opacity', seg(t, 8.6 + k * 0.07, 8.9 + k * 0.07)); });
    S.m2.setAttribute('opacity', seg(t, 11.6, 12.2));
    S.m2l.setAttribute('opacity', seg(t, 11.8, 12.4));
    S.p2.setAttribute('opacity', seg(t, 12.6, 13.2));
    S.c3.forEach(function (c, i) {
      c.p.setAttribute('stroke-dashoffset', 900 * (1 - seg(t, 17.0 + i * 1.5, 18.4 + i * 1.5)));
      c.l.setAttribute('opacity', seg(t, 18.2 + i * 1.5, 18.8 + i * 1.5));
    });
    S.q4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.6 + i * 1.2, 25.2 + i * 1.2)); });
    S.t4.setAttribute('opacity', seg(t, 27.0, 27.6));
    S.t4b.setAttribute('opacity', seg(t, 28.6, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
