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
// teaser-scenes.js — Campi & Garatti, The Exact Feasibility of Randomized Solutions of Uncertain Convex Programs
// (SIAM J. Optim. 2008). Unofficial explainer.
// Scenes 1–3 are schematics (labelled 模式図). Scene 4 uses Table 2.1 of the paper (eps = 0.05, d = 10):
// beta = 0.78, 0.06, 8.8e-4, 4.8e-6, 1.5e-8 and beta_old = 8.8e11, 4.8e11, 1.3e10, 1.1e8, 4.8e5 for N = 150..750.
// Colours: orange = unknown violation / earlier bound; blue = scenario solution / exact bound of this paper.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '不確実なパラメータの<span class="A">すべての値</span>で制約を守ろうとすると、集合が複雑で解けないことがある。', en: '' },
    { ja: 'シナリオ法はパラメータの標本 <i>N</i> 個の制約だけを課して凸計画を解く。', en: '' },
    { ja: '解を決めるのは高々 <i>d</i> 個の支持制約で、ほかの標本の制約を1つ取り除いても解は変わらない。', en: '' },
    { ja: '<i>d</i> = 10、ε = 0.05 で、違反確率が ε を超える確率の<span class="B">新しい上界</span>は<span class="A">以前の上界</span>よりはるかに小さい。', en: '' },
    { ja: '標本の数と次元だけで、分布によらず違反確率を厳密に評価した研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  // schematic: x in the plane, constraints are half-planes  n(delta)'x <= 1 with random directions
  var CX = 330, CY = 300, SC = 120;
  var rnd = H.rng(11), SAMP = [];
  for (var k = 0; k < 18; k++) { var a = (200 + 140 * rnd()) * Math.PI / 180, r = 0.75 + 0.35 * rnd(); SAMP.push([Math.cos(a) / r, Math.sin(a) / r]); }
  // objective: minimise -x2 ... we maximise x2 within the feasible set => lowest boundary point in direction (0,-1)
  function lineSeg(n, g, attrs) {               // n'x = 1 drawn as a segment of length ~4 units
    var p0 = [n[0] / (n[0] * n[0] + n[1] * n[1]), n[1] / (n[0] * n[0] + n[1] * n[1])], t = [-n[1], n[0]], L = Math.hypot(t[0], t[1]);
    t = [t[0] / L * 1.7, t[1] / L * 1.7];
    return el('line', Object.assign({ x1: CX + (p0[0] - t[0]) * SC, y1: CY - (p0[1] - t[1]) * SC, x2: CX + (p0[0] + t[0]) * SC, y2: CY - (p0[1] + t[1]) * SC }, attrs), g);
  }
  function clipPoly(poly, n) {
    var out = [];
    for (var i = 0; i < poly.length; i++) {
      var p = poly[i], q = poly[(i + 1) % poly.length], fp = n[0] * p[0] + n[1] * p[1] - 1, fq = n[0] * q[0] + n[1] * q[1] - 1;
      if (fp <= 0) out.push(p);
      if (fp * fq < 0) { var s = fp / (fp - fq); out.push([p[0] + s * (q[0] - p[0]), p[1] + s * (q[1] - p[1])]); }
    }
    return out;
  }
  function pth(poly) { return poly.map(function (p, i) { return (i ? 'L' : 'M') + (CX + p[0] * SC).toFixed(1) + ' ' + (CY - p[1] * SC).toFixed(1); }).join(' ') + ' Z'; }
  var BOX = [[-1.9, -1.9], [1.9, -1.9], [1.9, 1.6], [-1.9, 1.6]];
  var FEAS = BOX; SAMP.forEach(function (n) { FEAS = clipPoly(FEAS, n); });
  var OPT = FEAS[0]; FEAS.forEach(function (p) { if (p[1] < OPT[1] || (p[1] === OPT[1] && p[0] < OPT[0])) OPT = p; });
  // support constraints: the sample lines that pass through the optimum
  var SUP = SAMP.filter(function (n) { return Math.abs(n[0] * OPT[0] + n[1] * OPT[1] - 1) < 1e-6; });

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: all values of delta =====
    var g1 = S.g[0];
    S.c1 = [];
    for (var j = 0; j < 70; j++) {
      var a = (200 + 140 * j / 69) * Math.PI / 180, r = 0.75 + 0.35 * ((j * 37) % 70) / 69;
      S.c1.push(lineSeg([Math.cos(a) / r, Math.sin(a) / r], g1, { stroke: C.a, 'stroke-width': 1, 'stroke-opacity': 0.35 }));
    }
    T(g1, 70, 70, 'Δ のすべての δ について制約 <tspan class="mi">x</tspan> ∈ 𝒳<tspan font-size="13">δ</tspan>', { 'font-size': 17, fill: C.ink });
    S.p1 = TZ.panel(g1, PX, 140, 'ロバスト最適化', C.a, [['無限個の制約を', 15], ['すべて課す', 15], null, ['Δ が複雑だと', 15, C.muted], ['計算が難しい', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: scenario program =====
    var g2 = S.g[1];
    S.s2 = SAMP.map(function (n) { return lineSeg(n, g2, { stroke: C.gray, 'stroke-width': 1.4 }); });
    S.f2 = el('path', { d: pth(FEAS), fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, g2);
    S.o2 = el('circle', { cx: CX + OPT[0] * SC, cy: CY - OPT[1] * SC, r: 8, fill: C.b }, g2);
    T(g2, 70, 70, '標本 δ⁽¹⁾, …, δ⁽ᴺ⁾ の制約だけを課す（<tspan class="mi">N</tspan> = 18）', { 'font-size': 17, fill: C.ink });
    S.p2 = TZ.panel(g2, PX, 140, 'シナリオ計画', C.b, [['ふつうの凸計画として', 15], ['解ける', 15], null, ['解 <tspan class="mi">x</tspan>*<tspan font-size="12">N</tspan> は標本で変わる', 15, C.muted], ['確率変数', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: support constraints =====
    var g3 = S.g[2];
    S.s3 = SAMP.map(function (n) {
      var sup = SUP.indexOf(n) >= 0;
      return { l: lineSeg(n, g3, { stroke: sup ? C.b : C.gray, 'stroke-width': sup ? 3 : 1.4 }), sup: sup };
    });
    el('path', { d: pth(FEAS), fill: 'none', stroke: C.b, 'stroke-width': 1.2, 'stroke-dasharray': '4 4' }, g3);
    el('circle', { cx: CX + OPT[0] * SC, cy: CY - OPT[1] * SC, r: 8, fill: C.b }, g3);
    S.q3 = T(g3, 70, 520, '青い線が支持制約（ここでは ' + SUP.length + ' 本、<tspan class="mi">d</tspan> = 2）', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 140, '支持制約', C.b, [['取り除くと解が変わる制約', 15], ['高々 <tspan class="mi">d</tspan> 個（命題 2.2）', 15], null, ['これが分布によらない', 15, C.muted], ['保証の鍵になる', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: beta vs beta_old (Table 2.1), log10 axis =====
    var g4 = S.g[3];
    var Ns = ['150', '300', '450', '600', '750'];
    var bn = [0.78, 0.06, 8.8e-4, 4.8e-6, 1.5e-8], bo = [8.8e11, 4.8e11, 1.3e10, 1.1e8, 4.8e5];
    var y0 = 110, y1 = 470, lmin = -9, lmax = 12;
    function Y(v) { return y1 - (Math.log10(v) - lmin) / (lmax - lmin) * (y1 - y0); }
    [-8, -4, 0, 4, 8, 12].forEach(function (e) {
      el('line', { x1: 110, x2: 640, y1: Y(Math.pow(10, e)), y2: Y(Math.pow(10, e)), stroke: e === 0 ? C.ink : C.hair, 'stroke-width': e === 0 ? 1.5 : 1 }, g4);
      T(g4, 100, Y(Math.pow(10, e)) + 5, '10' + (e < 0 ? '⁻' : '') + String(Math.abs(e)).split('').map(function (c) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]; }).join(''), { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    });
    T(g4, 645, Y(1) + 18, '確率 1', { 'font-size': 14, fill: C.ink });
    T(g4, 110, 80, '<tspan class="mi">P</tspan>{ <tspan class="mi">V</tspan> > ε } の上界（ε = 0.05, <tspan class="mi">d</tspan> = 10。論文の表 2.1）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.b4 = [];
    Ns.forEach(function (n, i) {
      var x = 140 + i * 100;
      T(g4, x + 30, y1 + 24, n, { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      [[bo[i], C.a, 0], [bn[i], C.b, 32]].forEach(function (d) {
        var yv = Y(d[0]), top = Math.min(yv, Y(1)), h = Math.abs(yv - Y(1));
        var r = el('rect', { x: x + d[2], y: top, width: 26, height: h, fill: d[1] }, g4);
        S.b4.push({ r: r, t0: 24.6 + i * 0.6 + d[2] / 100 });
      });
    });
    T(g4, 375, y1 + 50, '標本の数 <tspan class="mi">N</tspan>', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.p4 = TZ.panel(g4, PX + 20, 140, '上界の比較', C.ink, [['橙：以前の上界', 15, C.a], ['（1 を超え意味がない）', 15, C.a], ['青：本論文の上界', 15, C.b], null, ['<tspan class="mi">N</tspan> = 600 で 4.8·10⁻⁶', 15, C.b, 650], ['完全に支持された問題', 15, C.muted], ['では等号', 15, C.muted]]);
    TZ.note(g4, '論文の表 2.1 の値から作図（縦軸は対数）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['違反確率が ε を超える確率', '二項分布の和（厳密）'], ['必要な標本（ε = 0.05）', '581（以前は 1344）']],
      venue: 'SIAM JOURNAL ON OPTIMIZATION 2008', title: ['The Exact Feasibility of Randomized', 'Solutions of Uncertain Convex Programs'], tsize: 28,
      sub: '不確実な凸計画のランダム化した解の厳密な実行可能性', authors: ['M. C. Campi, S. Garatti'], url: 'hdl.handle.net/11311/512601'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.c1.forEach(function (l, i) { l.setAttribute('opacity', seg(t, 0.5 + i * 0.03, 0.9 + i * 0.03)); });
    S.p1.setAttribute('opacity', seg(t, 3.6, 4.4));
    S.s2.forEach(function (l, i) { l.setAttribute('opacity', seg(t, 8.6 + i * 0.12, 9.0 + i * 0.12)); });
    S.f2.setAttribute('opacity', seg(t, 11.0, 11.8));
    S.o2.setAttribute('opacity', seg(t, 11.8, 12.4));
    S.p2.setAttribute('opacity', seg(t, 12.4, 13.2));
    S.s3.forEach(function (s) { if (!s.sup) s.l.setAttribute('opacity', 1 - 0.75 * seg(t, 18.0, 19.0)); });
    S.q3.setAttribute('opacity', seg(t, 19.0, 19.8));
    S.p3.setAttribute('opacity', seg(t, 19.8, 20.6));
    S.b4.forEach(function (b) { b.r.setAttribute('opacity', seg(t, b.t0, b.t0 + 0.6)); });
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
