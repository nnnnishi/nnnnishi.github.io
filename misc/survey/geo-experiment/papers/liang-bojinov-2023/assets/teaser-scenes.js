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
// teaser-scenes.js — Liang & Bojinov, An Experimental Design for Anytime-Valid Causal Inference on
// Multi-Armed Bandits (arXiv:2311.05794, read as v4). Unofficial explainer.
// All scenes are schematics (labelled 模式図) except the qualitative summary in scene 4, which follows
// the text of Section 7 (no numbers are read off the figures).
// Colours: orange = plain bandit (collapsing probability, invalid inference); blue = MAD.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'バンディットは劣る腕の確率を 0 に近づけるので、<span class="A">IPW の分散が爆発し、途中で止めた推論も保証されない</span>。', en: '' },
    { ja: '<span class="B">MAD</span> は確率 δ<sub>t</sub> で半々の Bernoulli 設計に従い、残りはどのバンディットに従ってもよい。', en: '' },
    { ja: 'δ<sub>t</sub> が 1/t<sup>1/4</sup> より遅く減れば、<span class="B">ATE の信頼系列は妥当で、幅が縮み、有限時間で 0 を外れる</span>。', en: '' },
    { ja: 'シミュレーションでは、被覆を保ちつつ、報酬は普通のバンディットに近かった。', en: '' },
    { ja: '任意のバンディットに、いつ止めても妥当な ATE の推論を付け加える設計である。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  // time axis shared by scenes 1-3: t in [0, 1] (schematic)
  var X0 = 100, X1 = 560, Y0 = 430, Y1 = 130;
  function px(u) { return X0 + u * (X1 - X0); }
  function py(p) { return Y0 - p / 0.5 * (Y0 - Y1); }
  function axes(g, ylab) {
    el('line', { x1: X0, x2: X1 + 10, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g);
    el('line', { x1: X0, x2: X0, y1: Y0, y2: Y1 - 20, stroke: C.ink, 'stroke-width': 1.5 }, g);
    T(g, X1 + 10, Y0 + 30, '時間 t', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g, X0 - 10, Y1 - 34, ylab, { 'font-size': 15, fill: C.muted });
  }
  function banditP(u) { return 0.5 * Math.exp(-u * 9); }
  function delta(u) { return Math.pow(1 + u * 60, -0.24); }
  function curve(f, n) {
    var d = '';
    for (var k = 0; k <= n; k++) { var u = k / n; d += (k ? 'L' : 'M') + px(u).toFixed(1) + ' ' + py(f(u)).toFixed(1); }
    return d;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: bandit probability collapses =====
    var g1 = S.g[0];
    axes(g1, '劣る腕に割り当てる確率');
    T(g1, X0 - 8, py(0.5) + 5, '1/2', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g1, X0 - 8, py(0) + 5, '0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.c1 = el('path', { d: curve(banditP, 80), fill: 'none', stroke: C.a, 'stroke-width': 4, 'stroke-dasharray': 1400, 'stroke-dashoffset': 1400 }, g1);
    S.l1 = T(g1, px(0.55), py(0.05), '普通のバンディット', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    S.p1 = TZ.panel(g1, PX, 170, '何が困るか', C.a, [['IPW の重み 1/p が', 16], ['急に大きくなる', 16, C.a, 600], null, ['期間を決めた推論は', 16], ['途中で止めると使えない', 16, C.a, 600]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: the mixture =====
    var g2 = S.g[1];
    T(g2, 80, 120, '各時点の割当', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    S.barB = el('rect', { x: 80, y: 150, width: 0, height: 56, fill: C.b }, g2);
    S.barA = el('rect', { x: 80, y: 150, width: 0, height: 56, fill: C.gray }, g2);
    S.tB = T(g2, 80, 236, '確率 δt：表と裏を半々（Bernoulli 設計）', { 'font-size': 15, fill: C.b, 'font-weight': 600 });
    S.tA = T(g2, 80, 262, '確率 1 − δt：任意のバンディット（Thompson sampling、UCB など）', { 'font-size': 15, fill: C.muted });
    S.tt2 = el('text', { x: 80, y: 320, 'font-size': 20, 'font-weight': 650, fill: C.ink }, g2);
    S.dl2 = el('text', { x: 80, y: 352, 'font-size': 17, fill: C.b }, g2);
    S.f2 = TZ.panel(g2, 80, 410, '', C.ink, [['劣る腕の確率は必ず δt / 2 以上', 17, C.b, 650], ['例：δt = 1/t^0.24（後悔を優先）、δt = 1（Bernoulli 設計そのもの）', 15, C.muted]]);
    TZ.note(g2, '模式図（δt = 1/t^0.24 のときの値）');

    // ===== scene 3: confidence sequence =====
    var g3 = S.g[2];
    var ATE = 0.2;
    function cy(v) { return 340 - v * 480; }
    el('line', { x1: X0, x2: X1 + 10, y1: cy(0), y2: cy(0), stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: X0, x2: X0, y1: 450, y2: 100, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, X0 - 8, cy(0) + 5, '0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g3, X1 + 10, cy(0) + 30, '時間 t', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g3, X0 - 10, 84, 'ATE の信頼系列', { 'font-size': 15, fill: C.muted });
    el('line', { x1: X0, x2: X1, y1: cy(ATE), y2: cy(ATE), stroke: C.ink, 'stroke-width': 1.2, 'stroke-dasharray': '5 5' }, g3);
    T(g3, X1 + 14, cy(ATE) + 5, '真の ATE', { 'font-size': 14, fill: C.muted });
    var N3 = 60, up = [], lo = [], rnd = H.rng(7), wob = 0;
    for (var k = 0; k <= N3; k++) {
      var u = k / N3, w = 0.29 / Math.sqrt(1 + u * 10);
      wob = 0.6 * wob + (rnd() - 0.5) * 0.03;
      up.push([px(u), cy(ATE + wob + w)]); lo.push([px(u), cy(ATE + wob - w)]);
    }
    S.stopK = 0;
    for (k = 0; k <= N3; k++) { if (lo[k][1] < cy(0)) { S.stopK = k; break; } }
    var pts = up.concat(lo.slice().reverse()).map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
    S.band = el('polygon', { points: pts, fill: C.bsoft, 'fill-opacity': 0.7, stroke: C.b, 'stroke-width': 2 }, g3);
    S.clip3 = el('clipPath', { id: 'lb-clip3' }, g3);
    S.clipR = el('rect', { x: X0, y: 80, width: 0, height: 400 }, S.clip3);
    S.band.setAttribute('clip-path', 'url(#lb-clip3)');
    var sx = up[S.stopK][0];
    S.stop = el('g', {}, g3);
    el('line', { x1: sx, x2: sx, y1: 100, y2: 450, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '4 4' }, S.stop);
    T(S.stop, sx + 8, 430, '0 を外れたので止める', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    S.p3 = TZ.panel(g3, PX + 20, 200, '条件', C.b, [['1/δt = o(t^(1/4))', 17, C.ink, 650], null, ['有界な結果と', 15], ['分散の累積が t 以上の速さ', 15], ['で増えることだけを仮定', 15]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: qualitative summary of Section 7 =====
    var g4 = S.g[3];
    var cols = [300, 500, 720], rows = [190, 270, 350];
    [['被覆（1 − α）', 0], ['0 を外れる速さ', 1], ['報酬', 2]].forEach(function (c) {
      T(g4, cols[c[1]], 140, c[0], { 'font-size': 16, 'font-weight': 650, fill: C.muted, 'text-anchor': 'middle' });
    });
    var data = [
      ['Bernoulli 設計', C.ink, [['保つ', C.ink], ['速い', C.ink], ['低い', C.a]]],
      ['MAD', C.b, [['保つ', C.b], ['Bernoulli に近い', C.b], ['バンディットに近い', C.b]]],
      ['普通のバンディット', C.a, [['ATE ≠ 0 で不足', C.a], ['遅い', C.a], ['高い', C.ink]]]
    ];
    S.cells = [];
    data.forEach(function (r, i) {
      var g = el('g', {}, g4);
      T(g, 200, rows[i] + 6, r[0], { 'font-size': 17, 'font-weight': 650, fill: r[1], 'text-anchor': 'end' });
      el('line', { x1: 60, x2: 900, y1: rows[i] + 34, y2: rows[i] + 34, stroke: C.hair, 'stroke-width': 1 }, g);
      r[2].forEach(function (c, j) { T(g, cols[j], rows[i] + 6, c[0], { 'font-size': 17, fill: c[1], 'text-anchor': 'middle', 'font-weight': 600 }); });
      S.cells.push(g);
    });
    T(g4, 480, 440, '2腕・Bernoulli の結果、Thompson sampling、T = 10,000、100回の反復', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    TZ.note(g4, '本文の記述を解説者がまとめたもの（数値は図からは読んでいない）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['MAD の割当確率', 'δt/2 + (1 − δt)・pᴬ'], ['妥当性の条件', 'δt = ω(t^(−1/4))']],
      venue: 'ARXIV 2023', title: ['An Experimental Design for Anytime-Valid', 'Causal Inference on Multi-Armed Bandits'], tsize: 28,
      sub: '多腕バンディットで、いつ止めても妥当な因果推論をするための実験計画',
      authors: ['Biyonka Liang, Iavor Bojinov'], url: 'arxiv.org/abs/2311.05794'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.c1.setAttribute('stroke-dashoffset', 1400 * (1 - seg(t, 0.8, 4.0)));
    S.l1.setAttribute('opacity', seg(t, 3.4, 4.0));
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    // scene 2: t grows from 1 to 10,000 on a log scale
    var a = seg(t, 9.5, 14.5), tt = Math.round(Math.pow(10, 4 * a)), d = Math.pow(tt, -0.24), W = 800;
    S.barB.setAttribute('width', W * d);
    S.barA.setAttribute('x', 80 + W * d);
    S.barA.setAttribute('width', W * (1 - d));
    S.tt2.textContent = 't = ' + tt.toLocaleString('en-US');
    S.dl2.textContent = 'δt = 1/t^0.24 = ' + d.toFixed(2) + '　劣る腕の確率の下限 δt/2 = ' + (d / 2).toFixed(2);
    S.f2.setAttribute('opacity', seg(t, 11.0, 11.8));
    // scene 3
    S.clipR.setAttribute('width', (X1 - X0) * seg(t, 17.0, 21.5));
    S.stop.setAttribute('opacity', seg(t, 21.6, 22.2));
    S.p3.setAttribute('opacity', seg(t, 18.0, 18.8));
    // scene 4
    S.cells.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 25.0 + i * 1.4, 25.8 + i * 1.4)); });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
