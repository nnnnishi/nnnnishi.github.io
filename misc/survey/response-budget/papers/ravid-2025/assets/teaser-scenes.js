// ---- shared helpers for the response-budget explainer teasers (Japanese-only pages; copied from the appointment-slot pages) ----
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
// teaser-scenes.js — R. Ravid, Marketing Mix Modeling in Lemonade (arXiv 2501.01276, 2025). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses the values printed in the paper's Figure 8 table
// (true beta 3 / 2; two-stage estimate 2.72 / 4.6; PyMC-Marketing alone 0.32 / 0.23).
// Colours: blue = the two-stage estimation; orange = what the allocation step keeps simple (cap on change).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '支出をキャリーオーバーと飽和の関数で変換し、時間で変わる係数を掛けて成果を説明する。', en: '' },
    { ja: '<span class="B">1段目で形（α, μ）を、2段目で時間で変わる係数 β<sub>t</sub> を</span>推定する。', en: '' },
    { ja: '配分は SLSQP で解き、<span class="A">元の予算からの変化を例えば 20% までに抑える</span>。', en: '' },
    { ja: '2チャネルの合成データで、β の推定は真値 3 と 2 に対して 2.72 と 4.6 だった。', en: '' },
    { ja: '推定はベイズ、配分は点の予測と変化の上限で決める、実務の組み方の一例。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  function box(g, x, y, w, h, label, col, sub) {
    var b = el('g', {}, g);
    el('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: '#fff', stroke: col, 'stroke-width': 2 }, b);
    T(b, x + w / 2, y + (sub ? h / 2 - 2 : h / 2 + 6), label, { 'font-size': 16, 'font-weight': 650, fill: col, 'text-anchor': 'middle' });
    if (sub) T(b, x + w / 2, y + h / 2 + 20, sub, { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    return b;
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var a = el('g', {}, g);
    el('line', { x1: x1, y1: y1, x2: x2 - 8, y2: y2, stroke: col || C.ink, 'stroke-width': 2 }, a);
    el('path', { d: 'M' + x2 + ',' + y2 + ' l-10,-6 l0,12 z', fill: col || C.ink }, a);
    return a;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: spend -> carryover -> reach -> x beta_t =====
    var g1 = S.g[0];
    var spend = [0, 0, 6, 0, 0, 0, 4, 0, 0, 0, 0, 5, 0, 0];
    T(g1, 70, 90, '週ごとの支出（1 チャネル）', { 'font-size': 15, fill: C.muted });
    S.s1 = spend.map(function (v, i) {
      return el('rect', { x: 70 + i * 34, y: 200 - v * 14, width: 24, height: v * 14, fill: C.gray }, g1);
    });
    // carryover: geometric decay of the bars
    var stock = [], acc = 0;
    spend.forEach(function (v) { acc = acc * 0.6 + v; stock.push(acc); });
    T(g1, 70, 250, 'キャリーオーバー（幾何減衰、α）', { 'font-size': 15, fill: C.muted });
    S.c1 = stock.map(function (v, i) {
      return el('rect', { x: 70 + i * 34, y: 360 - v * 12, width: 24, height: v * 12, fill: C.b, 'fill-opacity': 0.55 }, g1);
    });
    // reach curve on the right of the diagram
    S.r1 = el('g', {}, g1);
    var rx0 = 70, ry0 = 500, pts = [];
    for (var k = 0; k <= 40; k++) { var x = k / 40 * 8, y = (1 - Math.exp(-x / 2)) / (1 + Math.exp(-x / 2)); pts.push((rx0 + k * 11) + ',' + (ry0 - y * 90)); }
    T(S.r1, 70, 395, '到達（飽和、μ）：凹の曲線', { 'font-size': 15, fill: C.muted });
    el('line', { x1: rx0, x2: rx0 + 450, y1: ry0, y2: ry0, stroke: C.ink, 'stroke-width': 1.2 }, S.r1);
    el('polyline', { points: pts.join(' '), fill: 'none', stroke: C.b, 'stroke-width': 3 }, S.r1);
    S.p1 = TZ.panel(g1, PX, 140, 'モデルの形', C.b, [['成果 =', 16], ['Σ β(t) × 到達(キャリーオーバー(支出))', 15], ['＋ トレンド ＋ 季節性', 15], null, ['支出と成果は最大絶対値で', 15, C.muted], ['割って尺度をそろえる', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: two-stage estimation =====
    var g2 = S.g[1];
    S.b2a = box(g2, 70, 130, 230, 90, '1段目 PyMC-Marketing', C.b, 'MCMC で α と μ を推定');
    S.ar2 = arrow(g2, 305, 175, 360, 175, C.b);
    S.b2b = box(g2, 365, 130, 260, 90, '2段目 KTR 型の層', C.b, '変分推論で β(t) を推定');
    S.l2 = el('g', {}, g2);
    T(S.l2, 70, 280, 'β(t) の事前分布：正の値をとるランダムウォーク', { 'font-size': 15, fill: C.muted });
    el('line', { x1: 70, x2: 620, y1: 450, y2: 450, stroke: C.ink, 'stroke-width': 1.2 }, S.l2);
    var r = H.rng(7), v = 2.4, bp = [];
    for (var i = 0; i <= 55; i++) { v = Math.max(0.6, v + (r() - 0.5) * 0.5); bp.push((70 + i * 10) + ',' + (450 - v * 50)); }
    S.path2 = el('polyline', { points: bp.join(' '), fill: 'none', stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': 1200, 'stroke-dashoffset': 1200 }, S.l2);
    T(S.l2, 620, 475, '時間 →', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.p2 = TZ.panel(g2, PX, 140, '弱点を補う', C.b, [['PyMC-Marketing は', 15], ['係数が時間で変わらない', 15], null, ['KTR はキャリーオーバー', 15], ['を持たない', 15]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: allocation with a cap on change =====
    var g3 = S.g[2];
    T(g3, 70, 100, '総予算は同じまま、チャネル間で配り直す', { 'font-size': 15, fill: C.muted });
    S.ch3 = [['チャネル 1', 260, 312], ['チャネル 2', 200, 160]].map(function (c, i) {
      var y = 170 + i * 130, g = el('g', {}, g3);
      T(g, 70, y - 14, c[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      el('rect', { x: 70 + c[1] * 0.8, y: y, width: c[1] * 0.4, height: 50, fill: C.a, 'fill-opacity': 0.12, stroke: C.a, 'stroke-dasharray': '5 4', 'stroke-width': 1.6 }, g);
      el('rect', { x: 70, y: y + 12, width: c[1], height: 26, fill: C.gray }, g);
      var nb = el('rect', { x: 70, y: y + 12, width: c[1], height: 26, fill: C.b, 'fill-opacity': 0.85 }, g);
      T(g, 70 + c[1] * 1.2 + 10, y + 32, '±20%', { 'font-size': 15, 'font-weight': 650, fill: C.a });
      return { nb: nb, w0: c[1], w1: c[2] };
    });
    T(g3, 70, 470, '灰色 = 元の予算、青 = 新しい配分、破線の枠 = 動かせる範囲', { 'font-size': 14, fill: C.muted });
    S.p3 = TZ.panel(g3, PX, 140, 'SLSQP', C.a, [['目的はモデルの予測値', 15], ['（点の予測）', 15], null, ['ナップサックへの離散化は', 15, C.muted], ['実行できない配分を', 15, C.muted], ['出しうるので採らない', 15, C.muted]]);
    TZ.note(g3, '模式図（20% は論文の例）');

    // ===== scene 4: beta estimates vs truth (paper, Figure 8) =====
    var g4 = S.g[3];
    T(g4, 70, 80, '合成データでの係数 β の推定（論文の Figure 8 の表）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var rows = [['β₁', 3, 2.72, 0.32], ['β₂', 2, 4.6, 0.23]];
    var sc = function (v) { return 150 + v * 95; };
    [0, 1, 2, 3, 4, 5].forEach(function (v) {
      el('line', { x1: sc(v), x2: sc(v), y1: 120, y2: 430, stroke: C.hair, 'stroke-width': 1 }, g4);
      el('text', { x: sc(v), y: 452, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g4).textContent = v;
    });
    S.b4 = [];
    rows.forEach(function (r, i) {
      var y = 140 + i * 150;
      T(g4, 130, y + 52, r[0], { 'font-size': 20, 'font-weight': 650, fill: C.ink, 'text-anchor': 'end' });
      [['真値', r[1], C.gray, C.ink], ['2段階', r[2], C.b, C.b], ['PyMC のみ', r[3], C.muted, C.muted]].forEach(function (k, j) {
        var yy = y + j * 36;
        var rect = el('rect', { x: 150, y: yy, width: 0, height: 26, fill: k[2] }, g4);
        var lab = T(g4, 150, yy + 19, k[0] + ' ' + k[1], { 'font-size': 15, 'font-weight': 600, fill: k[3] });
        S.b4.push({ rect: rect, lab: lab, w: k[1] * 95, t0: 24.6 + i * 1.2 + j * 0.35 });
      });
    });
    S.p4 = TZ.panel(g4, PX, 140, '真値から離れる係数', C.ink, [['β₂ は真値の 2 倍を超える', 15], null, ['本文 4.4.2 節の値', 15, C.muted], ['（3.22, 3.81）とも', 15, C.muted], ['一致しない', 15, C.muted]]);
    TZ.note(g4, '論文の表の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['推定', 'ベイズの2段階'], ['配分', '点の予測 + 変化の上限']],
      venue: 'ARXIV 2025', title: ['Marketing Mix Modeling in Lemonade'], tsize: 32,
      sub: 'Lemonade におけるマーケティング・ミックス・モデリング', authors: ['R. Ravid'], url: 'arxiv.org/abs/2501.01276'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (r, i) { r.setAttribute('opacity', seg(t, 0.6 + i * 0.1, 1.0 + i * 0.1)); });
    S.c1.forEach(function (r, i) { r.setAttribute('opacity', seg(t, 2.4 + i * 0.12, 2.8 + i * 0.12)); });
    S.r1.setAttribute('opacity', seg(t, 4.4, 5.0));
    S.p1.setAttribute('opacity', seg(t, 5.2, 5.8));
    S.ar2.setAttribute('opacity', seg(t, 9.6, 10.0));
    S.b2b.setAttribute('opacity', seg(t, 10.0, 10.6));
    S.l2.setAttribute('opacity', seg(t, 11.0, 11.4));
    S.path2.setAttribute('stroke-dashoffset', 1200 * (1 - seg(t, 11.2, 13.4)));
    S.p2.setAttribute('opacity', seg(t, 12.6, 13.2));
    S.ch3.forEach(function (c, i) {
      var k = seg(t, 18.0 + i * 0.4, 19.6 + i * 0.4);
      c.nb.setAttribute('width', c.w0 + (c.w1 - c.w0) * k);
    });
    S.p3.setAttribute('opacity', seg(t, 19.8, 20.4));
    S.b4.forEach(function (b) {
      b.rect.setAttribute('width', b.w * seg(t, b.t0, b.t0 + 0.6));
      b.lab.setAttribute('transform', 'translate(' + (b.w * seg(t, b.t0, b.t0 + 0.6) + 8) + ',0)');
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.4, b.t0 + 0.8));
    });
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
