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
// teaser-scenes.js — Brennan, Mirrokni & Pouget-Abadie, Cluster Randomized Designs for One-Sided
// Bipartite Experiments (NeurIPS 2022; read as arXiv 2210.16415v1). Unofficial explainer.
// Scenes 1-3 are schematics on a small hand-made bipartite graph. Scene 4 bars are the relative
// biases in the paper's Table 1 (bipartite stochastic block model, p = 0.005).
// Colours: orange = unit-level randomisation / naive clustering; blue = the H(C) design.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '実験単位どうしは直接つながらず、<span class="A">反対側の干渉単位を介して影響し合う</span>。', en: '' },
    { ja: '単位ごとに割り当てると曝露が混ざり、<span class="B">クラスタごとに割り当てると曝露が割当に近づく</span>。', en: '' },
    { ja: '2段の結合で重みをつけたグラフを<span class="B">均等に切り分け、切る辺の重み H(C) を最小にする</span>。', en: '' },
    { ja: '確率的ブロックモデルでは、<span class="B">H(C) の偏りは真のクラスタとほぼ同じ</span>。', en: '' },
    { ja: '干渉が有界な線形モデルの族で、この設計はミニマックス最適になる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];

  // small bipartite graph: 8 experimental units (left), 6 interference units (right); two latent groups
  var EY = [90, 140, 190, 240, 300, 350, 400, 450], SY = [110, 180, 250, 320, 390, 440];
  var EDGES = [[0, 0], [1, 0], [1, 1], [2, 1], [3, 2], [2, 2], [0, 1], [3, 1],
               [4, 3], [5, 3], [5, 4], [6, 4], [7, 5], [6, 5], [4, 4], [7, 4], [3, 3]];
  var EX = 200, SX = 430;

  function graph(g, assign) {
    var eg = el('g', {}, g);
    EDGES.forEach(function (e) { el('line', { x1: EX + 12, y1: EY[e[0]], x2: SX - 12, y2: SY[e[1]], stroke: C.gray, 'stroke-width': 1.6 }, eg); });
    var dots = EY.map(function (y, i) {
      return el('circle', { cx: EX, cy: y, r: 12, fill: assign && assign[i] > 0 ? C.b : '#fff', stroke: C.b, 'stroke-width': 2 }, g);
    });
    var sq = SY.map(function (y) { return el('rect', { x: SX - 12, y: y - 12, width: 24, height: 24, rx: 4, fill: C.gray }, g); });
    T(g, EX, 50, '実験単位', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g, SX, 50, '干渉単位', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    return { dots: dots, sq: sq };
  }
  function doses(assign) {
    var num = SY.map(function () { return 0; }), den = SY.map(function () { return 0; });
    EDGES.forEach(function (e) { num[e[1]] += assign[e[0]]; den[e[1]] += 1; });
    var d = num.map(function (v, s) { return v / den[s]; });
    var en = EY.map(function () { return 0; }), ed = EY.map(function () { return 0; });
    EDGES.forEach(function (e) { en[e[0]] += d[e[1]]; ed[e[0]] += 1; });
    return { d: d, e: en.map(function (v, i) { return v / ed[i]; }) };
  }
  function shade(v) { return v >= 0 ? H.mix('#FFFFFF', C.b, Math.min(1, v)) : H.mix('#FFFFFF', C.a, Math.min(1, -v)); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: one-sided bipartite =====
    var g1 = S.g[0];
    var A1 = [1, 1, -1, 1, -1, 1, -1, -1];
    S.G1 = graph(g1, A1);
    S.p1 = TZ.panel(g1, 560, 130, null, null, [['処置と測定は実験単位だけ', 16, C.ink, 600], null,
      ['投与量 d_s = 周りの実験単位の', 15], ['　割当の重みつき平均', 15], null,
      ['曝露 e_i = 周りの干渉単位の', 15], ['　投与量の重みつき平均', 15], null,
      ['例：買い手と売り手、客と物件', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: unit vs cluster randomisation =====
    var g2 = S.g[1];
    var U = [1, -1, 1, -1, 1, -1, -1, 1], Cl = [1, 1, 1, 1, -1, -1, -1, -1];
    S.cols2 = [[U, 60, '単位ごとに割り当て', C.a], [Cl, 520, 'クラスタごとに割り当て', C.b]].map(function (c) {
      var g = el('g', {}, g2), r = doses(c[0]);
      T(g, c[1], 60, c[2], { 'font-size': 17, 'font-weight': 650, fill: c[3] });
      T(g, c[1], 92, '割当 Z', { 'font-size': 14, fill: C.muted });
      T(g, c[1] + 180, 92, '曝露 e', { 'font-size': 14, fill: C.muted });
      var ex = [];
      EY.forEach(function (y, i) {
        var yy = y + 30;
        el('circle', { cx: c[1] + 20, cy: yy, r: 11, fill: c[0][i] > 0 ? C.b : '#fff', stroke: C.b, 'stroke-width': 2 }, g);
        var w = 120 * Math.abs(r.e[i]);
        el('line', { x1: c[1] + 180, x2: c[1] + 180, y1: yy - 12, y2: yy + 12, stroke: C.hair, 'stroke-width': 1 }, g);
        var bar = el('rect', { x: r.e[i] >= 0 ? c[1] + 180 : c[1] + 180 - w, y: yy - 9, width: w, height: 18, fill: r.e[i] >= 0 ? C.b : C.gray }, g);
        ex.push(bar);
      });
      return { g: g, ex: ex };
    });
    T(g2, 60, 520, '曝露の棒：右（青）= 処置側、左（灰）= 対照側。左の列では処置単位の曝露も0近くに混ざる', { 'font-size': 14, fill: C.muted });
    TZ.note(g2, '模式図');

    // ===== scene 3: folded graph and balanced cut =====
    var g3 = S.g[2];
    var FX = [150, 260, 370, 480, 590, 700, 810, 760], FY = [150, 110, 170, 230, 330, 390, 330, 450];
    var pos = [[130, 140], [230, 100], [250, 220], [140, 260], [560, 160], [680, 120], [700, 260], [580, 300]];
    var fold = {};
    var den = SY.map(function () { return 0; }), deg = EY.map(function () { return 0; });
    EDGES.forEach(function (e) { den[e[1]] += 1; deg[e[0]] += 1; });
    EDGES.forEach(function (a) { EDGES.forEach(function (b) {
      if (a[1] !== b[1] || a[0] >= b[0]) return;
      var k = a[0] + '-' + b[0];
      fold[k] = (fold[k] || 0) + 1 / deg[a[0]] / den[a[1]];
    }); });
    S.fe3 = [];
    Object.keys(fold).forEach(function (k) {
      var ij = k.split('-').map(Number), cut = (ij[0] < 4) !== (ij[1] < 4);
      var l = el('line', { x1: pos[ij[0]][0], y1: pos[ij[0]][1], x2: pos[ij[1]][0], y2: pos[ij[1]][1], stroke: cut ? C.a : C.b,
        'stroke-width': 2 + 14 * fold[k], 'stroke-dasharray': cut ? '7 5' : 'none' }, g3);
      S.fe3.push(l);
    });
    pos.forEach(function (p, i) { el('circle', { cx: p[0], cy: p[1], r: 14, fill: C.ink }, g3); });
    S.cut3 = el('path', { d: 'M 400 60 C 380 200, 420 260, 400 380', fill: 'none', stroke: C.a, 'stroke-width': 3 }, g3);
    S.cl3 = [el('ellipse', { cx: 190, cy: 180, rx: 120, ry: 120, fill: 'none', stroke: C.b, 'stroke-width': 2.5 }, g3),
             el('ellipse', { cx: 630, cy: 210, rx: 130, ry: 130, fill: 'none', stroke: C.b, 'stroke-width': 2.5 }, g3)];
    T(g3, 190, 330, 'クラスタ 1（4単位）', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle', 'font-weight': 600 });
    T(g3, 630, 370, 'クラスタ 2（4単位）', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle', 'font-weight': 600 });
    S.p3 = TZ.panel(g3, 100, 420, null, null, [['辺の重み = 共通の干渉単位を介した2段の結合（Z_j を反転したときの e_i の変化）', 15], ['破線（橙）= 切られる辺。その重みの和が H(C)', 15, C.a, 600]]);
    TZ.note(g3, '模式図（場面1の二部グラフを折りたたんだもの）');

    // ===== scene 4: Table 1, p = 0.005 =====
    var g4 = S.g[3];
    T(g4, 80, 60, '平均の差の相対的な偏り（確率的ブロックモデル、p = 0.005、表1）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    S.b4 = TZ.pairs(g4, { x0: 300, x1: 820, v0: 0, v1: 14, y0: 100, rowH: 62, t0: 25.0, dt: 0.6, ticks: [0, 5, 10],
      rows: [{ label: '単位ごとのランダム化', a: 12.55, la: '12.55' },
             { label: '直接の均等分割', a: 9.10, la: '9.10' },
             { label: 'EXPOSURE-DESIGN', a: 4.06, la: '4.06' },
             { label: 'H(C)', b: 3.90, lb: '3.90' },
             { label: '真のクラスタ', b: 3.88, lb: '3.88' }] });
    T(g4, 300, 470, '実験単位 1,000、干渉単位 2,000、20 クラスタのうち 10 を処置', { 'font-size': 14, fill: C.muted });
    TZ.note(g4, '論文の表1の値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['クラスタリングの目的', 'min H(C)（均等分割）'], ['偏り（p = 0.005）', '12.55 → 3.90']],
      venue: 'NEURIPS 2022', title: ['Cluster Randomized Designs for', 'One-Sided Bipartite Experiments'], tsize: 30,
      sub: '片側二部グラフ実験のためのクラスタ化ランダム化設計',
      authors: ['Jennifer Brennan, Vahab Mirrokni, Jean Pouget-Abadie'], url: 'arxiv.org/abs/2210.16415'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var A1 = [1, 1, -1, 1, -1, 1, -1, -1], r = doses(A1);
    var u = seg(t, 2.0, 3.5);
    S.G1.sq.forEach(function (q, s) { q.setAttribute('fill', H.mix('#CBD2DC', r.d[s] >= 0 ? C.b : C.a, u * Math.min(1, Math.abs(r.d[s]) + 0.3))); });
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.6));
    S.cols2.forEach(function (c, k) {
      c.ex.forEach(function (b, i) { b.setAttribute('opacity', seg(t, 9.4 + k * 2.0 + i * 0.1, 10.0 + k * 2.0 + i * 0.1)); });
    });
    S.fe3.forEach(function (l, i) { l.setAttribute('opacity', seg(t, 16.8 + i * 0.05, 17.6 + i * 0.05)); });
    S.cl3.forEach(function (c) { c.setAttribute('opacity', seg(t, 19.0, 19.8)); });
    S.cut3.setAttribute('opacity', seg(t, 19.4, 20.2));
    S.p3.setAttribute('opacity', seg(t, 20.4, 21.2));
    TZ.renderBars(S.b4, t);
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
