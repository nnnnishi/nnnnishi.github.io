// ---- shared helpers for the appointment-slot explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Gupta, Huang, Rusmevichientong, Debiasing In-Sample Policy Performance for Small-Data,
// Large-Scale Optimization (Operations Research 2024). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses the estimates stated in Section 1.2 of the
// arXiv version (oracle 2.97, in-sample 18.36, LOO cross-validation -1.86, VGC 2.95).
// Colours: orange = in-sample performance and cross-validation; blue = VGC.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'パラメータは多く、1つあたりのデータは少ない。ノイズのある予測で、良さそうな成分を選ぶ。', en: '' },
    { ja: '選んだ成分の予測は良い方に振れているので、<span class="A">標本内の性能</span>は楽観的に偏る。', en: '' },
    { ja: '<span class="B">VGC</span> は予測を少し揺らして解き直し、最適値の差分から偏りを推定して引く。', en: '' },
    { ja: '論文の例では真値 2.97 に対して標本内 18.36、交差検証 −1.86、VGC 2.95 だった。', en: '' },
    { ja: 'データを分けずに、全データで決めた方策そのものの性能を偏りなく見積もる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690, N = 24, X0 = 90, DX = 22, YM = 280;
  var r = H.rng(7), MU = [], Z = [];
  for (var i = 0; i < N; i++) { var m = (r() < 0.5 ? -1 : 1) * (0.4 + 0.5 * r()); MU.push(m); Z.push(m + (r() + r() + r() - 1.5) * 1.6); }
  var SEL = Z.map(function (z) { return z > 0.6; });

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    function base(g) {
      el('line', { x1: X0 - 14, x2: X0 + N * DX, y1: YM, y2: YM, stroke: C.ink, 'stroke-width': 1.2 }, g);
    }
    function bars(g, vals, colf) {
      return vals.map(function (v, i) {
        var h = Math.max(-90, Math.min(150, v * 60));
        return el('rect', { x: X0 + i * DX, y: h > 0 ? YM - h : YM, width: DX - 5, height: Math.abs(h), rx: 2, fill: colf(i) }, g);
      });
    }

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, X0 - 14, 90, '成分ごとの予測 Z（n 個。1 つあたりのデータは少ない）', { 'font-size': 15, fill: C.muted });
    base(g1);
    S.b1 = bars(g1, Z, function () { return C.gray; });
    S.s1 = bars(g1, Z, function (i) { return SEL[i] ? C.a : 'none'; });
    S.p1 = TZ.panel(g1, PX, 140, 'プラグインの方策', C.a, [['予測が良い成分を選ぶ', 15], ['（x = 1 にする）', 15, C.muted], null, ['n が大きく、', 15], ['各予測のノイズは大きい', 15]]);
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, X0 - 14, 90, '選んだ成分：枠 = 予測 Z、黒線 = 真の値 μ', { 'font-size': 15, fill: C.muted });
    base(g2);
    Z.forEach(function (v, i) {
      if (!SEL[i]) return;
      el('rect', { x: X0 + i * DX, y: YM - v * 60, width: DX - 5, height: v * 60, rx: 2, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.3 }, g2);
    });
    S.m2 = el('g', {}, g2);
    MU.forEach(function (m, i) {
      if (!SEL[i]) return;
      el('line', { x1: X0 + i * DX - 3, x2: X0 + i * DX + DX - 2, y1: YM - m * 60, y2: YM - m * 60, stroke: C.ink, 'stroke-width': 3 }, S.m2);
    });
    S.p2 = TZ.panel(g2, PX, 140, '標本内の性能', C.a, [['予測で測ると良く見える', 15], null, ['交差検証は', 15], ['少ないデータで学んだ', 15], ['別の方策を測ってしまう', 15]]);
    TZ.note(g2, '模式図');

    // ===== scene 3 =====
    var g3 = S.g[2];
    T(g3, X0 - 14, 90, '成分 j の予測を ±δ だけ動かして解き直す', { 'font-size': 15, fill: C.muted });
    base(g3);
    var J = SEL.indexOf(true);
    S.b3 = bars(g3, Z, function (i) { return i === J ? C.b : C.gray; });
    S.arrow = el('g', {}, g3);
    var xj = X0 + J * DX + (DX - 5) / 2;
    el('line', { x1: xj, x2: xj, y1: YM - Z[J] * 60 - 40, y2: YM - Z[J] * 60 + 40, stroke: C.b, 'stroke-width': 2.5 }, S.arrow);
    el('path', { d: 'M' + (xj - 7) + ' ' + (YM - Z[J] * 60 - 32) + ' L' + xj + ' ' + (YM - Z[J] * 60 - 44) + ' L' + (xj + 7) + ' ' + (YM - Z[J] * 60 - 32) + ' Z', fill: C.b }, S.arrow);
    S.f3 = el('g', {}, g3);
    T(S.f3, X0 - 14, 400, '最適値 V の差分を成分ごとに足して、補正項 D を作る', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(S.f3, X0 - 14, 436, 'VGC = 標本内の性能 − D', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.p3 = TZ.panel(g3, PX, 140, 'VGC', C.b, [['揺らぎの分散は', 15], ['h² + 2h/√ν_j', 15, C.ink, 600], null, ['データは分けない', 15], ['偏り ≤ C·h·n·log(1/h)', 15, C.muted], ['（定理 3.2）', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 70, '標本外の性能の推定（論文 1.2 節の例、n = 100、S = 3）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var ZX = 380, SCL = 14;
    el('line', { x1: ZX, x2: ZX, y1: 110, y2: 450, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    T(g4, ZX, 475, '0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    var rows = [['真値（オラクル）', 2.97, C.gray, '2.97'], ['標本内の性能', 18.36, C.a, '18.36'], ['1つ抜きの交差検証', -1.86, C.a, '−1.86'], ['VGC', 2.95, C.b, '2.95']];
    S.b4 = rows.map(function (rw, i) {
      var y = 120 + i * 82, w = rw[1] * SCL;
      T(g4, 200, y + 30, rw[0], { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: ZX, y: y, width: 0, height: 44, rx: 4, fill: rw[2] }, g4);
      var lab = el('text', { x: w >= 0 ? ZX + w + 10 : ZX + 10, y: y + 29, 'font-size': 16, 'font-weight': 650, fill: rw[2] === C.gray ? C.ink : rw[2] }, g4);
      lab.textContent = rw[3];
      return { r: rect, lab: lab, w: w, t0: 24.6 + i * 0.8 };
    });
    TZ.note(g4, '論文の本文の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['論文の例（真値 2.97）', 'VGC 2.95'], ['標本内の性能', '18.36']],
      venue: 'OPERATIONS RESEARCH 2024', title: ['Debiasing In-Sample Policy Performance', 'for Small-Data, Large-Scale Optimization'], tsize: 27,
      sub: 'データが少なく規模の大きい最適化での、方策の標本内の性能の偏りの補正', authors: ['Vishal Gupta, Michael Huang, Paat Rusmevichientong'], url: 'doi.org/10.1287/opre.2022.2377'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.b1.forEach(function (b, i) { b.setAttribute('opacity', seg(t, 0.5 + i * 0.08, 0.9 + i * 0.08)); });
    S.s1.forEach(function (b) { b.setAttribute('opacity', seg(t, 3.6, 4.2)); });
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    S.m2.setAttribute('opacity', seg(t, 9.6, 10.4));
    S.p2.setAttribute('opacity', seg(t, 11.0, 11.8));
    var w = Math.sin(Math.max(0, t - 17) * 3) * seg(t, 17, 17.5);
    S.arrow.setAttribute('opacity', seg(t, 17.0, 17.5));
    S.arrow.setAttribute('transform', 'translate(0,' + (w * 10).toFixed(1) + ')');
    S.f3.setAttribute('opacity', seg(t, 19.4, 20.2));
    S.p3.setAttribute('opacity', seg(t, 18.0, 18.8));
    S.b4.forEach(function (b) {
      var k = H.ease(seg(t, b.t0, b.t0 + 0.8)), ww = b.w * k;
      b.r.setAttribute('width', Math.abs(ww)); b.r.setAttribute('x', ww < 0 ? 380 + ww : 380);
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.6, b.t0 + 1.0));
    });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
