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
// teaser-scenes.js — D. Viviano, Experimental Design under Network Interference (arXiv 2003.08421, read as v6,
// June 2026). Unofficial explainer.
// Scenes 1-3 are schematics on one small random geometric network (pilot, its neighbours J, main experiment).
// Scene 4 plots variances from Table 1 of v6 (strong-tie village network, overall effect, (beta1, beta2) = (0.5, 1)).
// Colours: orange = pilot / competitor designs; blue = the two-wave design (ELI).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '1つのネットワークでは、処置が<span class="A">隣人にあふれ</span>、結果も隣人どうしで相関する。', en: '' },
    { ja: '<span class="A">パイロット</span>は外とのつながりが少ない集まりから選び、その隣人ごと本実験から外す。', en: '' },
    { ja: 'パイロットで推定した分散をもとに、<span class="B">本実験の参加者と割当を分散が最小になるように選ぶ</span>。', en: '' },
    { ja: '村の友人ネットワークのシミュレーションで、<span class="B">2段階の設計</span>は比べたどの設計より分散が小さい。', en: '' },
    { ja: 'パイロットで分散を学び、ネットワーク上の本実験の割当を最適化する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];

  // one deterministic geometric network shared by scenes 1-3
  var r = H.rng(5), NODES = [], EDGES = [];
  for (var i = 0; i < 44; i++) NODES.push([70 + r() * 520, 100 + r() * 360]);
  // force a tight pilot group in the lower-left corner
  [[90, 420], [130, 440], [110, 390], [150, 405], [80, 450]].forEach(function (p, k) { NODES[k] = p; });
  NODES.forEach(function (p, a) {
    var d = NODES.map(function (q, b) { return [Math.hypot(p[0] - q[0], p[1] - q[1]), b]; }).sort(function (x, y) { return x[0] - y[0]; });
    for (var k = 1; k <= 2; k++) {
      var b = d[k][1], key = Math.min(a, b) + '-' + Math.max(a, b);
      if (EDGES.every(function (e) { return e.key !== key; })) EDGES.push({ a: Math.min(a, b), b: Math.max(a, b), key: key });
    }
  });
  var PILOT = [0, 1, 2, 3, 4];
  var NB = {};
  EDGES.forEach(function (e) { (NB[e.a] = NB[e.a] || []).push(e.b); (NB[e.b] = NB[e.b] || []).push(e.a); });
  var J = PILOT.slice();
  PILOT.forEach(function (p) { (NB[p] || []).forEach(function (q) { if (J.indexOf(q) < 0) J.push(q); }); });

  function drawNet(g) {
    var o = { e: [], n: [] };
    EDGES.forEach(function (e) { o.e.push(el('line', { x1: NODES[e.a][0], y1: NODES[e.a][1], x2: NODES[e.b][0], y2: NODES[e.b][1], stroke: C.gray, 'stroke-width': 1.6 }, g)); });
    NODES.forEach(function (p) { o.n.push(el('circle', { cx: p[0], cy: p[1], r: 10, fill: '#fff', stroke: C.muted, 'stroke-width': 1.6 }, g)); });
    return o;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: spillovers on a network =====
    var g1 = S.g[0];
    S.n1 = drawNet(g1);
    S.src1 = 20;
    S.p1 = TZ.panel(g1, 650, 170, '局所的な干渉', C.a, [['処置の効果は隣人にも及ぶ', 15], ['（波及効果）', 15, C.muted], null, ['結果の誤差も隣人どうしで', 15], ['相関しうる', 15], null, ['独立なクラスタは無い', 15, C.ink, 600]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: pilot selection =====
    var g2 = S.g[1];
    S.n2 = drawNet(g2);
    var hull = el('ellipse', { cx: 115, cy: 422, rx: 62, ry: 48, fill: 'none', stroke: C.a, 'stroke-width': 2.2, 'stroke-dasharray': '6 5' }, g2);
    S.h2 = hull;
    S.p2 = TZ.panel(g2, 650, 150, 'パイロット（第1段階）', C.a, [['外への辺が少ない集まりを', 15], ['ネットワークの情報だけで選ぶ', 15], ['（最小カット型の最適化）', 15, C.muted], null, ['ランダムに処置して', 15], ['分散と共分散を推定する', 15], null, ['パイロットと隣人は', 15, C.ink, 600], ['本実験に入れない', 15, C.ink, 600]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: main experiment =====
    var g3 = S.g[2];
    S.n3 = drawNet(g3);
    var rr = H.rng(9);
    S.states = [];
    for (var s = 0; s < 8; s++) S.states.push(NODES.map(function () { var u = rr(); return u < 0.3 ? 0 : u < 0.65 ? 1 : 2; }));
    S.p3 = TZ.panel(g3, 650, 150, '本実験（第2段階）', C.b, [['参加者と処置の割当を選び、', 15], ['推定した分散を最小にする', 15, C.ink, 600], null, ['青：処置する参加者', 15, C.b], ['白：処置しない参加者', 15, C.muted], ['灰：参加しない', 15, C.muted]]);
    el('rect', { x: 650, y: 420, width: 260, height: 18, rx: 9, fill: C.panel }, g3);
    S.vb3 = el('rect', { x: 650, y: 420, width: 260, height: 18, rx: 9, fill: C.b }, g3);
    T(g3, 650, 408, '推定した分散', { 'font-size': 14, fill: C.muted });
    TZ.note(g3, '模式図');

    // ===== scene 4: Table 1 variances =====
    var g4 = S.g[3];
    T(g4, 60, 110, '全体効果の推定量の分散（村の友人ネットワーク、強い紐帯、不均一分散が大きい場合）', { 'font-size': 16, fill: C.ink, 'font-weight': 600 });
    S.bars4 = TZ.pairs(g4, {
      x0: 270, x1: 820, v0: 0, v1: 3.2, y0: 160, rowH: 64, t0: 25.0, dt: 0.6,
      ticks: [0, 1, 2, 3], fmt: function (v) { return String(v); },
      rows: [
        { label: '2段階の設計（ELI）', b: 1.404, lb: '1.404' },
        { label: 'グラフクラスタ +70', a: 2.038, la: '2.038' },
        { label: '飽和設計2 +70', a: 2.104, la: '2.104' },
        { label: '単純ランダム +70', a: 2.876, la: '2.876' }
      ]
    });
    T(g4, 60, 470, '「+70」はパイロットの70人を本実験に足して同じ総人数で比べたもの', { 'font-size': 14, fill: C.muted });
    TZ.note(g4, '論文の表1（v6）の値を解説者が図にしたもの');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['パイロットの大きさの目安', 'm̄ ≳ n̄^(2/3)'], ['競合の設計が同じ分散に要する人数との差', '最大で約4割']],
      venue: 'ARXIV 2020（v6: 2026）', title: ['Experimental Design under', 'Network Interference'], tsize: 32,
      sub: 'ネットワーク干渉のもとでの実験計画',
      authors: ['Davide Viviano'], url: 'arxiv.org/abs/2003.08421'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1: pulse from one node to its neighbours
    var src = S.src1, nb = NB[src] || [];
    S.n1.n.forEach(function (c, i) {
      var f = '#fff';
      if (i === src && t > 1.0) f = C.b;
      else if (nb.indexOf(i) >= 0) f = H.mix('#FFFFFF', '#F5B38A', seg(t, 2.2, 3.2));
      c.setAttribute('fill', f);
    });
    S.n1.e.forEach(function (l, k) {
      var e = EDGES[k], hit = e.a === src || e.b === src;
      l.setAttribute('stroke', hit && t > 2.0 ? C.a : C.gray);
      l.setAttribute('stroke-width', hit && t > 2.0 ? 3 : 1.6);
    });
    S.p1.setAttribute('opacity', seg(t, 3.6, 4.4));
    // scene 2
    var u2 = seg(t, 9.0, 10.0), v2 = seg(t, 11.0, 12.0);
    S.n2.n.forEach(function (c, i) {
      if (PILOT.indexOf(i) >= 0) c.setAttribute('fill', u2 > 0.5 ? C.a : '#fff');
      else if (J.indexOf(i) >= 0) { c.setAttribute('fill', v2 > 0.5 ? '#FCEBDF' : '#fff'); c.setAttribute('stroke', v2 > 0.5 ? C.a : C.muted); }
    });
    S.h2.setAttribute('opacity', u2);
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.8));
    // scene 3: cycle through candidate designs, variance bar shrinks
    var k3 = Math.min(S.states.length - 1, Math.floor(Math.max(0, t - 17.0) / 0.8));
    var st = S.states[k3];
    S.n3.n.forEach(function (c, i) {
      if (J.indexOf(i) >= 0) { c.setAttribute('fill', '#FCEBDF'); c.setAttribute('stroke', C.a); c.setAttribute('opacity', 0.5); return; }
      var s = t > 17.0 ? st[i] : 1;
      c.setAttribute('fill', s === 2 ? C.b : s === 1 ? '#fff' : C.gray);
      c.setAttribute('stroke', s === 0 ? C.gray : C.muted);
    });
    S.vb3.setAttribute('width', 260 * (1 - 0.55 * seg(t, 17.0, 23.0)));
    S.p3.setAttribute('opacity', seg(t, 16.8, 17.6));
    TZ.renderBars(S.bars4, t);
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
