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
// teaser-scenes.js — Holtz, Lobel, Lobel, Liskovich & Aral, Reducing Interference Bias in Online
// Marketplace Experiments Using Cluster Randomization (Management Science 2025; read mainly as arXiv v1).
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 plots the fee meta-experiment estimates of arXiv v1
// (bookings per listing, scaled by a constant in the paper): -0.207 (Bernoulli arm), -0.142 (cluster arm),
// interference term -0.067, i.e. 32.60% of the Bernoulli estimate.
// Colours: orange = listing-level (Bernoulli) randomization and fee-up listings; blue = cluster randomization.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '出品単位で割り当てると、値上げした出品の客が<span class="A">近くの対照の出品へ流れ、効果が過大に見える</span>。', en: '' },
    { ja: '検索行動から似た出品をクラスタにまとめ、<span class="B">クラスタごとに同じ処置</span>を割り当てる。', en: '' },
    { ja: '似たクラスタ8個の層ごとに、2個を出品単位、6個をクラスタ単位の割当に回す（メタ実験）。', en: '' },
    { ja: '手数料の実験（arXiv 初版）では、出品単位の推定値の 32.60% が干渉バイアスだった。', en: '' },
    { ja: '干渉バイアスの大きさと、クラスタ化で減らせる量を実地で測る。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  // listings in four natural groups (clusters) on a map 40..600 x 60..490
  var CEN = [[170, 170], [440, 160], [180, 380], [450, 370]];
  var rnd = H.rng(9), LIST = [];
  CEN.forEach(function (c, ci) {
    for (var k = 0; k < 10; k++) {
      var a = rnd() * 2 * Math.PI, r = 20 + rnd() * 70;
      LIST.push({ x: c[0] + Math.cos(a) * r * 1.2, y: c[1] + Math.sin(a) * r * 0.8, c: ci, z: rnd() < 0.5 ? 1 : 0 });
    }
  });
  var CZ = [1, 0, 0, 1];   // cluster assignment in scene 2

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: listing-level randomization, guests flow to control =====
    var g1 = S.g[0];
    el('rect', { x: 40, y: 60, width: 560, height: 430, rx: 12, fill: '#F7F8FA', stroke: C.hair }, g1);
    LIST.forEach(function (l) { el('rect', { x: l.x - 8, y: l.y - 8, width: 16, height: 16, rx: 3, fill: l.z ? C.a : C.gray }, g1); });
    // guests: each starts at a fee-up listing and moves to the nearest control listing
    S.gu1 = [];
    LIST.forEach(function (l, i) {
      if (!l.z || S.gu1.length >= 12) return;
      var best = null, bd = 1e9;
      LIST.forEach(function (m) { if (m.z) return; var d = (m.x - l.x) * (m.x - l.x) + (m.y - l.y) * (m.y - l.y); if (d < bd) { bd = d; best = m; } });
      S.gu1.push({ e: el('circle', { cx: l.x, cy: l.y - 14, r: 5, fill: C.ink, opacity: 0 }, g1), a: l, b: best, k: S.gu1.length });
    });
    S.p1 = TZ.panel(g1, PX, 170, '出品単位の割当', C.a, [['処置 = 手数料を上げた出品（橙）', 15], ['対照 = 手数料を下げた出品（灰）', 15], null, ['客は似た対照の出品へ移る', 15, C.a, 600], ['処置の減少と対照の増加が重なり、', 15, C.a, 600], ['差が TATE より大きくなる', 15, C.a, 600]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: clusters =====
    var g2 = S.g[1];
    el('rect', { x: 40, y: 60, width: 560, height: 430, rx: 12, fill: '#F7F8FA', stroke: C.hair }, g2);
    S.cl2 = CEN.map(function (c, ci) {
      return el('ellipse', { cx: c[0], cy: c[1], rx: 115, ry: 80, fill: 'none', stroke: C.b, 'stroke-width': 2.5, 'stroke-dasharray': '7 5', opacity: 0 }, g2);
    });
    S.l2 = LIST.map(function (l) { return { e: el('rect', { x: l.x - 8, y: l.y - 8, width: 16, height: 16, rx: 3, fill: l.z ? C.a : C.gray }, g2), l: l }; });
    S.p2 = TZ.panel(g2, PX, 170, 'クラスタ単位の割当', C.b, [['同じ検索で見られた出品の列から', 15], ['16 次元の需要の埋め込みを学習', 15], ['再帰的に2分割してクラスタを作る', 15], null, ['競合する出品が同じ処置になり', 15, C.b, 600], ['客の移動の影響が小さくなる', 15, C.b, 600]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: meta-experiment within a stratum =====
    var g3 = S.g[2];
    T(g3, 60, 90, '1つの層（似たクラスタ 8 個）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    S.c3 = [];
    for (var c = 0; c < 8; c++) {
      var gg = el('g', {}, g3), mixed = c < 2;
      el('rect', { x: 0, y: 0, width: 56, height: 100, rx: 10, fill: '#F2F4F7', stroke: C.hair }, gg);
      var dts = [];
      for (var k = 0; k < 6; k++) {
        var f = mixed ? ((k + c) % 2 ? C.a : C.gray) : (c % 2 ? C.a : C.gray);
        dts.push(el('circle', { cx: 16 + (k % 2) * 24, cy: 20 + Math.floor(k / 2) * 30, r: 8, fill: C.hair }, gg));
        dts[k].dataset.f = f;
      }
      S.c3.push({ g: gg, d: dts, c: c, x0: 60 + c * 66, x1: c < 2 ? 60 + c * 70 : 250 + (c - 2) * 64 });
    }
    S.lab3 = el('g', { opacity: 0 }, g3);
    T(S.lab3, 60, 300, '出品単位（2 個）', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    T(S.lab3, 60, 324, '出品ごとに 50%', { 'font-size': 14, fill: C.muted });
    T(S.lab3, 250, 300, 'クラスタ単位（6 個）', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(S.lab3, 250, 324, '3 クラスタ処置・3 クラスタ対照', { 'font-size': 14, fill: C.muted });
    el('line', { x1: 220, x2: 220, y1: 150, y2: 320, stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, S.lab3);
    S.p3 = TZ.panel(g3, PX, 170, 'メタ実験', C.ink, [['層は処置前の予約などの', 15], ['マハラノビス距離で作る', 15], null, ['同じ処置を2つの設計で', 15], ['同時に評価し、差を検定する', 15], null, ['25% の出品単位、75% のクラスタ単位', 14, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: estimates (arXiv v1, fee meta-experiment) =====
    var g4 = S.g[3];
    var BX = 120, SC = 1500;   // px per booking
    T(g4, BX, 100, '予約数／出品の TATE（値は論文で定数倍）', { 'font-size': 15, fill: C.muted });
    S.b4 = [['出品単位の群', 0.207, C.a, '−0.207'], ['クラスタ単位の群', 0.142, C.b, '−0.142']].map(function (r, i) {
      var y = 150 + i * 110;
      T(g4, BX, y - 10, r[0], { 'font-size': 16, 'font-weight': 650, fill: r[2] });
      var rect = el('rect', { x: BX, y: y, width: 0, height: 46, fill: r[2] }, g4);
      var lab = el('text', { x: BX + r[1] * SC + 10, y: y + 30, 'font-size': 18, 'font-weight': 650, fill: r[2], opacity: 0 }, g4);
      lab.textContent = r[3];
      return { r: rect, l: lab, w: r[1] * SC, i: i };
    });
    S.gap4 = el('g', { opacity: 0 }, g4);
    var gx0 = BX + 0.142 * SC, gx1 = BX + 0.207 * SC;
    el('rect', { x: gx0, y: 380, width: gx1 - gx0, height: 30, fill: C.a, opacity: 0.35 }, S.gap4);
    el('line', { x1: gx0, x2: gx0, y1: 306, y2: 410, stroke: C.b, 'stroke-width': 1, 'stroke-dasharray': '3 3' }, S.gap4);
    el('line', { x1: gx1, x2: gx1, y1: 196, y2: 410, stroke: C.a, 'stroke-width': 1, 'stroke-dasharray': '3 3' }, S.gap4);
    T(S.gap4, gx0 - 10, 402, '干渉バイアス ν = −0.067', { 'font-size': 16, 'font-weight': 650, fill: C.a, 'text-anchor': 'end' });
    T(S.gap4, BX, 450, '出品単位の推定値の 32.60%（±12.93%）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.p4 = TZ.panel(g4, PX - 60 + 70, 170, '合同分析', C.ink, [['β（クラスタ単位）= −0.139', 15], ['ν（差）= −0.067', 15, C.a, 650], null, ['掲載版では対象を絞り、', 15, C.muted], ['少なくとも約 20% とする', 15, C.muted]]);
    TZ.note(g4, 'arXiv 初版の手数料の実験');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['設計', '個体単位 vs クラスタ単位'], ['干渉バイアス', '約 20%〜33%']],
      venue: 'MANAGEMENT SCIENCE 2025', title: ['Reducing Interference Bias in Online Marketplace', 'Experiments Using Cluster Randomization: Evidence', 'from a Pricing Meta-experiment on Airbnb'], tsize: 25,
      sub: 'クラスタ単位のランダム化でマーケットプレイス実験の干渉バイアスを減らす',
      authors: ['David Holtz, Felipe Lobel, Ruben Lobel, Inessa Liskovich, Sinan Aral'], url: 'doi.org/10.1287/mnsc.2020.01157'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1: guests appear over fee-up listings and walk to the nearest control listing
    S.gu1.forEach(function (g) {
      var a = seg(t, 1.0 + g.k * 0.15, 1.4 + g.k * 0.15), m = seg(t, 2.4 + g.k * 0.15, 4.4 + g.k * 0.15);
      g.e.setAttribute('opacity', a);
      g.e.setAttribute('cx', g.a.x + (g.b.x - g.a.x) * m);
      g.e.setAttribute('cy', g.a.y - 14 + (g.b.y - g.a.y) * m);
    });
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    // scene 2: ellipses appear, then colours switch to cluster assignment
    S.cl2.forEach(function (e, i) { e.setAttribute('opacity', seg(t, 9.0 + i * 0.3, 9.6 + i * 0.3)); });
    var u2 = seg(t, 11.0, 12.4);
    S.l2.forEach(function (o) {
      var from = o.l.z ? C.a : C.gray, to = CZ[o.l.c] ? C.a : C.gray;
      o.e.setAttribute('fill', u2 < 0.5 ? from : to);
      o.e.setAttribute('opacity', 1 - 0.7 * Math.sin(Math.PI * u2));
    });
    S.p2.setAttribute('opacity', seg(t, 12.6, 13.4));
    // scene 3: boxes appear in a row, then split and get coloured
    var mv = seg(t, 18.4, 19.8), col = t > 20.2;
    S.c3.forEach(function (c) {
      c.g.setAttribute('transform', 'translate(' + (c.x0 + (c.x1 - c.x0) * mv) + ',' + (120 + 40 * mv) + ')');
      c.g.setAttribute('opacity', seg(t, 16.6 + c.c * 0.15, 17.0 + c.c * 0.15));
      c.d.forEach(function (d) { d.setAttribute('fill', col ? d.dataset.f : C.hair); });
    });
    S.lab3.setAttribute('opacity', seg(t, 19.8, 20.4));
    S.p3.setAttribute('opacity', seg(t, 21.0, 21.8));
    // scene 4
    S.b4.forEach(function (b) {
      var u = seg(t, 25.0 + b.i * 1.2, 26.0 + b.i * 1.2);
      b.r.setAttribute('width', b.w * u);
      b.l.setAttribute('opacity', seg(t, 25.8 + b.i * 1.2, 26.4 + b.i * 1.2));
    });
    S.gap4.setAttribute('opacity', seg(t, 27.8, 28.6));
    S.p4.setAttribute('opacity', seg(t, 29.0, 29.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
