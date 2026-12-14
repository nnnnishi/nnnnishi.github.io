// ---- shared helpers for the geo-experiment explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Imai, King & Nall, The Essential Role of Pair Matching in Cluster-Randomized Experiments,
// with Application to the Mexican Universal Health Insurance Evaluation (Statistical Science 24(1), 2009). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses the relative-efficiency ranges stated in Section 5.2.
// Colours: orange = unmatched cluster randomisation / the harmonic-mean estimator; blue = matched-pair design / proposed estimator.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '個人ではなく、地域や診療所などの<span class="B">クラスタ</span>を単位にしか処置を割り当てられない実験は多い。', en: '' },
    { ja: '似たクラスタ同士をペアにし、ペアの中でどちらを処置するかを無作為に決める。', en: '' },
    { ja: 'ペア内の差を<span class="B">クラスタの大きさの和</span>で重みづけて平均する。従来の<span class="A">調和平均の重み</span>による推定量は一般に偏る。', en: '' },
    { ja: 'メキシコの評価では、ペア化しない設計に比べて効率が最大で 38 倍になる。', en: '' },
    { ja: 'クラスタ単位の実験では、実行できるときは常にペア化すべきだと論文は結論する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 660;

  function cluster(g, cx, cy, r, n, seed) {
    var c = el('g', {}, g), R = H.rng(seed);
    var ring = el('circle', { cx: cx, cy: cy, r: r, fill: '#fff', stroke: C.hair, 'stroke-width': 2 }, c);
    for (var i = 0; i < n; i++) {
      var a = R() * 6.283, d = Math.sqrt(R()) * (r - 9);
      el('circle', { cx: (cx + d * Math.cos(a)).toFixed(1), cy: (cy + d * Math.sin(a)).toFixed(1), r: 3.6, fill: C.muted }, c);
    }
    return { g: c, ring: ring };
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // layout shared by scenes 1-2: 4 pairs (rows) x 2 clusters
    var sizes = [[34, 30], [22, 24], [40, 36], [16, 18]];
    function grid(g, seed0) {
      var out = [];
      sizes.forEach(function (p, k) {
        p.forEach(function (n, j) {
          var cl = cluster(g, 180 + j * 200 + (k % 2) * 20, 130 + k * 100, 18 + n * 0.55, n, seed0 + k * 2 + j);
          out.push(cl);
        });
      });
      return out;
    }

    // ===== scene 1 =====
    var g1 = S.g[0];
    S.c1 = grid(g1, 3);
    S.p1 = TZ.panel(g1, PX, 170, 'クラスタ単位の割当', C.b, [['関心は個人の結果', 15], ['割当はクラスタごと', 15, C.b, 600], null, ['例：保健医療の圏域', 15, C.muted], ['（診療所の利用圏）', 15, C.muted]]);
    TZ.note(g1, '模式図（点は個人、円はクラスタ）');

    // ===== scene 2 =====
    var g2 = S.g[1];
    S.c2 = grid(g2, 3);
    S.pr2 = [];
    sizes.forEach(function (p, k) {
      var y = 130 + k * 100, x = 180 + (k % 2) * 20;
      var r = el('rect', { x: x - 60, y: y - 44, width: 320, height: 88, rx: 44, fill: 'none', stroke: C.ink, 'stroke-width': 1.6, 'stroke-dasharray': '6 5' }, g2);
      S.pr2.push({ r: r, t: el('circle', { cx: x + (k % 3 === 0 ? 0 : 200), cy: y, r: 18 + p[k % 3 === 0 ? 0 : 1] * 0.55, fill: C.b, 'fill-opacity': 0.25, stroke: C.b, 'stroke-width': 3 }, g2), t0: 9.0 + k * 0.5 });
    });
    S.p2 = TZ.panel(g2, PX, 160, '対応のあるペアの設計', C.b, [['共変量とクラスタの大きさが', 15], ['似たもの同士をペアにする', 15], null, ['ペアの中で 1/2 の確率で', 15], ['一方を処置', 15, C.b, 600]]);
    TZ.note(g2, '模式図（青がペアの中で選ばれた処置クラスタ）');

    // ===== scene 3: weights =====
    var g3 = S.g[2];
    T(g3, 70, 96, 'ペア k の重み（2つのクラスタの大きさ n₁, n₂）', { 'font-size': 19, 'font-weight': 650, fill: C.ink });
    var rows = [[30, 30], [20, 40], [10, 50]];
    T(g3, 120, 150, 'n₁, n₂', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, 330, 150, '提案：n₁ + n₂', { 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    T(g3, 520, 150, '従来：n₁n₂/(n₁ + n₂)', { 'font-size': 15, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    S.r3 = rows.map(function (r, i) {
      var y = 190 + i * 80, g = el('g', {}, g3), s = r[0] + r[1], h = r[0] * r[1] / s;
      T(g, 120, y + 22, r[0] + ', ' + r[1], { 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' });
      el('rect', { x: 260, y: y, width: s * 2.2, height: 30, rx: 4, fill: C.b }, g);
      T(g, 268 + s * 2.2, y + 22, String(s), { 'font-size': 15, 'font-weight': 650, fill: C.b });
      el('rect', { x: 460, y: y, width: h * 8.8, height: 30, rx: 4, fill: C.a }, g);
      T(g, 468 + h * 8.8, y + 22, h.toFixed(1), { 'font-size': 15, 'font-weight': 650, fill: C.a });
      return { g: g, t0: 17.0 + i * 0.6 };
    });
    S.p3 = TZ.panel(g3, 70, 460, '', C.ink, [['大きさが不揃いなペアほど、従来の重みは小さくなる', 15, C.muted]]);
    TZ.note(g3, '模式図（数値は解説者の例）');

    // ===== scene 4: relative efficiency (log scale) =====
    var g4 = S.g[3];
    var x0 = 200, x1 = 590;
    function lx(v) { return x0 + Math.log(v) / Math.log(40) * (x1 - x0); }
    T(g4, 70, 96, 'ペア化しない設計に対する相対効率（対数目盛）', { 'font-size': 19, 'font-weight': 650, fill: C.ink });
    [1, 2, 5, 10, 20, 40].forEach(function (v) {
      el('line', { x1: lx(v), x2: lx(v), y1: 150, y2: 400, stroke: C.hair }, g4);
      T(g4, lx(v), 424, String(v), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: lx(1), x2: lx(1), y1: 150, y2: 400, stroke: C.a, 'stroke-width': 2 }, g4);
    T(g4, lx(1) - 6, 446, '同じ効率', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle' });
    S.e4 = [['UATE', 1.13, 2.92, 200], ['PATE', 1.8, 38.3, 320]].map(function (r, i) {
      var g = el('g', {}, g4);
      T(g, x0 - 14, r[3] + 6, r[0], { 'font-size': 17, 'font-weight': 600, fill: C.ink, 'text-anchor': 'end' });
      var bar = el('rect', { x: lx(r[1]), y: r[3] - 16, width: 0, height: 32, rx: 6, fill: C.b }, g);
      var lb = T(g, lx(r[1]), r[3] + 46, r[1] + '〜' + r[2] + ' 倍', { 'font-size': 15, 'font-weight': 650, fill: C.b });
      return { bar: bar, lb: lb, w: lx(r[2]) - lx(r[1]), t0: 25.0 + i * 1.0 };
    });
    S.p4 = TZ.panel(g4, PX, 160, 'ペソ建ての 14 の結果', C.b, [['UATE の標準誤差は', 15], ['ペア化しないと最大 1.7 倍', 15, C.b, 600], null, ['PATE では', 15], ['最大で約 6 倍', 15, C.b, 600]]);
    TZ.note(g4, '論文 5.2 節の値（Seguro Popular の評価）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['設計', 'クラスタをペアにして割当'], ['推定', 'ペア内の差の加重平均']],
      venue: 'STATISTICAL SCIENCE 2009', title: ['The Essential Role of Pair Matching', 'in Cluster-Randomized Experiments'], tsize: 28,
      sub: 'クラスタ単位のランダム化実験におけるペアマッチングの本質的な役割', authors: ['Kosuke Imai, Gary King, Clayton Nall'], url: 'doi.org/10.1214/08-STS274'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.c1.forEach(function (c, i) { c.g.setAttribute('opacity', seg(t, 0.6 + i * 0.2, 1.2 + i * 0.2)); });
    S.p1.setAttribute('opacity', seg(t, 3.4, 4.2));
    S.pr2.forEach(function (p) {
      p.r.setAttribute('opacity', seg(t, p.t0, p.t0 + 0.5));
      p.t.setAttribute('opacity', seg(t, p.t0 + 2.2, p.t0 + 2.8));
    });
    S.p2.setAttribute('opacity', seg(t, 12.6, 13.4));
    S.r3.forEach(function (r) { r.g.setAttribute('opacity', seg(t, r.t0, r.t0 + 0.6)); });
    S.p3.setAttribute('opacity', seg(t, 19.6, 20.4));
    S.e4.forEach(function (b) {
      b.bar.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.9))));
      b.lb.setAttribute('opacity', seg(t, b.t0 + 0.7, b.t0 + 1.1));
    });
    S.p4.setAttribute('opacity', seg(t, 27.4, 28.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
