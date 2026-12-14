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
// teaser-scenes.js — Hagemann, Inference with a single treated cluster
// (Review of Economic Studies 2025; read as arXiv:2010.04076v1). Unofficial explainer.
// All scenes are schematics (labelled 模式図). Point positions are made up for illustration;
// the weights w in scenes 3-4 are the values in Table 1 of the paper (alpha = 5%, q = 15).
// Colours: orange = treated cluster / naive comparison; blue = rearrangement test.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'クラスタは少数で固定、そのうち<span class="A">処置されたのは1つだけ</span>。標準的な推論はここで使えない。', en: '' },
    { ja: '処置クラスタが対照より<span class="A">ばらつきやすい</span>と、効果がなくても大きな差が出る。', en: '' },
    { ja: '差を重み w で<span class="B">縮めても対照のどの偏差より大きければ</span>棄却する。', en: '' },
    { ja: '許すばらつきの上限 ρ を上げると w が大きくなり、やがて棄却できなくなる。', en: '' },
    { ja: '再標本化なしで、ばらつきの違いを許してサイズを保つ検定である。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640, Y = 300;
  function sx(v) { return 90 + (v + 0.6) / 2.4 * 480; }
  function axis(g, zero) {
    el('line', { x1: 70, x2: 580, y1: Y, y2: Y, stroke: C.ink, 'stroke-width': 1.5 }, g);
    if (zero) {
      el('line', { x1: sx(0), x2: sx(0), y1: Y - 8, y2: Y + 8, stroke: C.ink, 'stroke-width': 1.5 }, g);
      T(g, sx(0), Y + 30, '0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    }
  }
  var DEV = [-0.45, -0.38, -0.3, -0.24, -0.2, -0.15, -0.1, -0.05, 0, 0.04, 0.08, 0.12, 0.17, 0.21, 0.25];
  // Table 1 of the paper, alpha = .05, q = 15, rho = 2..9
  var WTAB = [[2, 0.5752], [3, 0.7287], [4, 0.8024], [5, 0.8450], [6, 0.8727], [7, 0.8921], [8, 0.9064], [9, 0.9173]];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: one treated cluster among q controls =====
    var g1 = S.g[0];
    axis(g1, false);
    T(g1, 70, Y - 120, 'クラスタごとの推定値', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.d1 = DEV.map(function (v, i) {
      return el('circle', { cx: sx(v * 1.4 + 0.1), cy: Y - 14 - (i % 3) * 16, r: 7, fill: C.gray }, g1);
    });
    S.t1 = el('g', {}, g1);
    el('circle', { cx: sx(1.0), cy: Y - 30, r: 10, fill: C.a }, S.t1);
    T(S.t1, sx(1.0), Y - 56, '処置クラスタ（1つ）', { 'font-size': 15, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    T(g1, sx(-0.05), Y + 40, '対照クラスタ（q 個）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 170, 'よく使われる方法の前提', C.ink, [
      ['クラスタ頑健な標準誤差：', 15], ['　クラスタ数 → ∞', 15, C.a, 600], null,
      ['Conley–Taber：', 15], ['　対照が多数、誤差が同じ分布', 15, C.a, 600], null,
      ['ここでは：処置1、対照 q は固定', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: heterogeneity =====
    var g2 = S.g[1];
    axis(g2, true);
    function bell(sd, h) {
      var d = '';
      for (var k = 0; k <= 120; k++) {
        var v = -0.6 + k / 120 * 2.4, p = Math.exp(-0.5 * (v / sd) * (v / sd));
        d += (k ? 'L' : 'M') + sx(v).toFixed(1) + ' ' + (Y - h * p).toFixed(1);
      }
      return d;
    }
    S.bell = bell;
    el('path', { d: bell(0.2, 170), fill: 'none', stroke: C.muted, 'stroke-width': 3 }, g2);
    T(g2, sx(0) - 60, Y - 180, '対照', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    S.c2 = el('path', { d: bell(0.2, 170), fill: 'none', stroke: C.a, 'stroke-width': 3.5 }, g2);
    S.l2 = T(g2, sx(0.75), Y - 90, '処置クラスタ', { 'font-size': 15, 'font-weight': 600, fill: C.a });
    S.r2 = el('text', { x: 90, y: 90, 'font-size': 18, 'font-weight': 650, fill: C.a }, g2);
    S.p2 = TZ.panel(g2, PX, 170, '上限 ρ を決める', C.b, [
      ['ρ = 標準偏差の比の上限', 17, C.ink, 650], null,
      ['処置クラスタの標準偏差が', 15], ['対照の何倍までかの上限', 15], null,
      ['ρ = 5 なら分散 25 倍まで許す', 15, C.muted]]);
    TZ.note(g2, '模式図（帰無仮説のもとでの分布）');

    // ===== scene 3: the rearrangement rule =====
    var g3 = S.g[2];
    axis(g3, true);
    DEV.forEach(function (v, i) { el('circle', { cx: sx(v), cy: Y, r: 7, fill: C.gray }, g3); });
    var mx = sx(0.25);
    el('line', { x1: mx, x2: mx, y1: Y - 110, y2: Y + 50, stroke: C.muted, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, g3);
    T(g3, mx, Y + 72, '対照の偏差の最大', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.dD3 = el('circle', { cx: sx(1), cy: Y, r: 8, fill: C.b, opacity: 0.45 }, g3);
    T(g3, sx(1), Y - 22, 'D', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
    S.lo3 = el('circle', { cx: sx(1), cy: Y - 60, r: 10, fill: C.b }, g3);
    S.hi3 = el('circle', { cx: sx(1), cy: Y - 60, r: 8, fill: C.b, opacity: 0.45 }, g3);
    S.lol3 = el('text', { x: sx(1), y: Y - 82, 'font-size': 14, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' }, g3); S.lol3.textContent = '(1−w)D';
    S.hil3 = el('text', { x: sx(1), y: Y - 82, 'font-size': 14, fill: C.b, 'text-anchor': 'middle' }, g3); S.hil3.textContent = '(1+w)D';
    S.ok3 = T(g3, 90, 140, '縮めても最大より右なので棄却', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    S.w3 = el('text', { x: 90, y: 110, 'font-size': 17, fill: C.ink }, g3);
    S.p3 = TZ.panel(g3, PX, 170, '並べ替え検定', C.b, [
      ['D = 処置の推定値 − 対照の平均', 15], null,
      ['(1−w)D > 対照の偏差の最大', 15, C.ink, 600], ['なら棄却（右側の検定）', 15], null,
      ['w は表1から選ぶ', 15, C.muted], ['（α = 5%、q = 15、ρ = 2）', 15, C.muted]]);
    TZ.note(g3, '模式図（w は論文の表1の値）');

    // ===== scene 4: robustness check over rho =====
    var g4 = S.g[3];
    axis(g4, true);
    DEV.forEach(function (v) { el('circle', { cx: sx(v), cy: Y, r: 7, fill: C.gray }, g4); });
    el('line', { x1: mx, x2: mx, y1: Y - 110, y2: Y + 50, stroke: C.muted, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, g4);
    el('circle', { cx: sx(1), cy: Y, r: 8, fill: C.b, opacity: 0.45 }, g4);
    T(g4, sx(1), Y - 22, 'D', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
    S.lo4 = el('circle', { cx: sx(1), cy: Y - 60, r: 10, fill: C.b }, g4);
    S.lol4 = el('text', { x: sx(1), y: Y - 82, 'font-size': 14, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' }, g4); S.lol4.textContent = '(1−w)D';
    S.rho4 = el('text', { x: 90, y: 110, 'font-size': 22, 'font-weight': 650, fill: C.ink }, g4);
    S.st4 = el('text', { x: 90, y: 145, 'font-size': 17, 'font-weight': 650 }, g4);
    S.p4 = TZ.panel(g4, PX, 170, '頑健性の確認', C.b, [
      ['ρ を少しずつ上げ、', 15], ['棄却が続く最大の ρ² を報告', 15, C.ink, 600], null,
      ['TennCare の再分析：', 15, C.muted], ['公的保険の効果は 10% 水準で', 15, C.muted], ['ρ² = 5.434 まで残る', 15, C.muted]]);
    TZ.note(g4, '模式図（w は表1の α = 5%、q = 15 の値）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['棄却の条件', '(1−w)D > 対照の偏差の最大'], ['5% 水準に必要な対照', 'q ≥ 15 クラスタ']],
      venue: 'THE REVIEW OF ECONOMIC STUDIES 2025', title: ['Inference with a single', 'treated cluster'],
      sub: '処置されたクラスタが1つだけのときの推論',
      authors: ['Andreas Hagemann'], url: 'doi.org/10.1093/restud/rdaf002'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.d1.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 0.6 + i * 0.12, 0.9 + i * 0.12)); });
    S.t1.setAttribute('opacity', seg(t, 2.8, 3.4));
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.6));

    var sd = 0.2 + 0.3 * seg(t, 9.5, 12.5);
    S.c2.setAttribute('d', S.bell(sd, 170 * 0.2 / sd));
    S.l2.setAttribute('opacity', seg(t, 9.0, 9.6));
    S.r2.textContent = '標準偏差の比 ≈ ' + (sd / 0.2).toFixed(1);
    S.r2.setAttribute('opacity', seg(t, 9.0, 9.6));
    S.p2.setAttribute('opacity', seg(t, 12.8, 13.6));

    var w3 = 0.5752 * seg(t, 17.0, 20.0);
    S.lo3.setAttribute('cx', sx(1 - w3)); S.lol3.setAttribute('x', sx(1 - w3));
    S.hi3.setAttribute('cx', sx(1 + w3)); S.hil3.setAttribute('x', sx(1 + w3));
    S.hil3.setAttribute('opacity', seg(t, 17.6, 18.2));
    S.hi3.setAttribute('opacity', 0.45 * seg(t, 17.0, 17.4));
    S.w3.textContent = 'w = ' + w3.toFixed(4);
    S.ok3.setAttribute('opacity', seg(t, 20.4, 21.0));
    S.p3.setAttribute('opacity', seg(t, 16.6, 17.4));

    var k = Math.min(WTAB.length - 1, Math.floor(seg(t, 25.0, 31.0) * WTAB.length));
    if (t < 25.0) k = 0;
    var w4 = WTAB[k][1], x4 = sx(1 - w4);
    var rej = (1 - w4) > 0.25;
    S.lo4.setAttribute('cx', x4); S.lol4.setAttribute('x', x4); S.lol4.setAttribute('fill', rej ? C.b : C.a);
    S.rho4.textContent = 'ρ = ' + WTAB[k][0] + '、w = ' + w4.toFixed(4);
    S.st4.textContent = rej ? 'まだ棄却できる' : '棄却できなくなった';
    S.st4.setAttribute('fill', rej ? C.b : C.a);
    S.lo4.setAttribute('fill', rej ? C.b : C.a);
    S.p4.setAttribute('opacity', seg(t, 25.0, 25.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
