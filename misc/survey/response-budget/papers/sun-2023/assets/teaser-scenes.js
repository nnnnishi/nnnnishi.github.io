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
// teaser-scenes.js — Sun, Liu, Li, Predict-then-Calibrate: A New Perspective of Robust Contextual LP
// (NeurIPS 2023). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses the mean VaR values of the paper's Table 1
// (shortest path, alpha = 0.8): Ellipsoid 2535, kNN 2010, DCC 2312, IDCC 2205, PTC-B 1708, PTC-E 1774.
// Colours: orange = plug-in / existing contextual sets; blue = predict-then-calibrate.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '特徴量から係数を予測し、<span class="A">予測を真値とみなして</span> LP を解くのがふつうの決め方。', en: '' },
    { ja: '実際の係数は予測のまわりにばらつくので、決定の実際のコストも外れる。', en: '' },
    { ja: '<span class="B">提案法</span>は別のデータで集合を広げ、割合 α の標本を含む最小の大きさで止める。', en: '' },
    { ja: '最短経路問題（α = 0.8）では、提案の集合が既存の文脈つきの集合より低い VaR になった。', en: '' },
    { ja: '予測は自由に、不確実性はあとから較正する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 680;
  var R = H.rng(7), PTS = [];
  for (var i = 0; i < 40; i++) {
    var u = R() + R() + R() - 1.5, v = R() + R() + R() - 1.5;
    PTS.push([u * 1.25, v * 0.9]);
  }
  var CX = 340, CY = 270, SC = 120;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: predict, then plug in =====
    var g1 = S.g[0];
    el('rect', { x: 80, y: 220, width: 110, height: 60, rx: 10, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g1);
    T(g1, 135, 257, '特徴量 z', { 'font-size': 17, 'text-anchor': 'middle' });
    S.s1a = el('g', {}, g1);
    el('line', { x1: 192, y1: 250, x2: 262, y2: 250, stroke: C.ink, 'stroke-width': 1.6 }, S.s1a);
    el('rect', { x: 265, y: 220, width: 140, height: 60, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6 }, S.s1a);
    T(S.s1a, 335, 257, '予測 ĉ = f(z)', { 'font-size': 17, 'text-anchor': 'middle', fill: C.a });
    S.s1b = el('g', {}, g1);
    el('line', { x1: 407, y1: 250, x2: 470, y2: 250, stroke: C.ink, 'stroke-width': 1.6 }, S.s1b);
    el('rect', { x: 473, y: 220, width: 160, height: 60, rx: 10, fill: C.a }, S.s1b);
    T(S.s1b, 553, 257, 'min ĉᵀx を解く', { 'font-size': 17, 'text-anchor': 'middle', fill: '#fff', 'font-weight': 600 });
    S.p1 = TZ.panel(g1, PX + 20, 160, '危険中立の決定', C.a, [['予測が当たる', 15], ['ことを前提にする', 15]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: the true c scatters around the prediction =====
    var g2 = S.g[1];
    T(g2, 120, 90, '同じ z のもとでの係数 c のばらつき（2 成分）', { 'font-size': 15, fill: C.muted });
    el('line', { x1: CX - 230, x2: CX + 230, y1: CY, y2: CY, stroke: C.hair }, g2);
    el('line', { x1: CX, x2: CX, y1: CY - 160, y2: CY + 160, stroke: C.hair }, g2);
    S.d2 = PTS.map(function (p) { return el('circle', { cx: CX + p[0] * SC, cy: CY - p[1] * SC, r: 5, fill: C.gray }, g2); });
    el('circle', { cx: CX, cy: CY, r: 8, fill: C.a }, g2);
    T(g2, CX + 14, CY - 12, 'ĉ', { 'font-size': 18, fill: C.a, 'font-weight': 650 });
    S.p2 = TZ.panel(g2, PX + 20, 160, '予測の誤差', C.a, [['実際の c は ĉ から外れる', 15], null, ['危険を嫌うなら', 15, C.muted], ['コストの α 分位点', 15, C.muted], ['（VaR）を抑えたい', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: calibrate the size of the box =====
    var g3 = S.g[2];
    T(g3, 120, 90, '別のデータ D₂ の残差。箱を広げ、割合 α を含んだら止める', { 'font-size': 15, fill: C.muted });
    el('line', { x1: CX - 230, x2: CX + 230, y1: CY, y2: CY, stroke: C.hair }, g3);
    el('line', { x1: CX, x2: CX, y1: CY - 160, y2: CY + 160, stroke: C.hair }, g3);
    S.d3 = PTS.map(function (p) { return el('circle', { cx: CX + p[0] * SC, cy: CY - p[1] * SC, r: 5, fill: C.gray }, g3); });
    S.box = el('rect', { x: CX, y: CY, width: 0, height: 0, fill: C.b, 'fill-opacity': 0.08, stroke: C.b, 'stroke-width': 2.2 }, g3);
    el('circle', { cx: CX, cy: CY, r: 6, fill: C.b }, g3);
    S.cnt = el('text', { x: PX + 20, y: 300, 'font-size': 30, 'font-weight': 650, fill: C.b }, g3);
    S.eta = el('text', { x: PX + 20, y: 340, 'font-size': 16, fill: C.ink }, g3);
    S.p3 = TZ.panel(g3, PX + 20, 160, '較正（η を選ぶ）', C.b, [['幅の形 h(z) は D₁ で学ぶ', 15], ['大きさ η は D₂ で決める', 15]]);
    T(g3, PX + 20, 380, '目標 α = 0.8（40 点中 32 点）', { 'font-size': 15, fill: C.muted });
    TZ.note(g3, '模式図（箱型 PTC-B の手順）');

    // ===== scene 4: Table 1 =====
    var g4 = S.g[3];
    T(g4, 70, 70, '最短経路問題の平均 VaR（α = 0.8、500 回。小さいほどよい。論文の表 1）', { 'font-size': 16, 'font-weight': 600 });
    S.b4 = TZ.pairs(g4, {
      x0: 210, x1: 640, v0: 0, v1: 2800, y0: 110, rowH: 60, t0: 24.6, dt: 0.45, ticks: [0, 1000, 2000],
      rows: [
        { label: '楕円（z なし）', a: 2535 }, { label: 'kNN', a: 2010 }, { label: 'DCC', a: 2312 },
        { label: 'IDCC', a: 2205 }, { label: 'PTC-B', b: 1708 }, { label: 'PTC-E', b: 1774 }
      ]
    });
    S.p4 = TZ.panel(g4, PX + 40, 150, '予測と較正を分ける', C.b, [['PTC-B 1708', 15, C.b, 600], ['DCC 2312', 15, C.a, 600], null, ['被覆率は PTC-B 0.76、', 15, C.muted], ['PTC-E 0.80', 15, C.muted]]);
    TZ.note(g4, '論文の表の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['被覆の保証', 'α ≤ P(c ∈ U) ≤ α + 1/(|D₂|+1)'], ['予測モデル', '何でもよい']],
      venue: 'NEURIPS 2023', title: ['Predict-then-Calibrate: A New', 'Perspective of Robust Contextual LP'], tsize: 30,
      sub: '予測してから較正する：文脈つき LP の頑健化の新しい見方', authors: ['Chunlin Sun, Linyu Liu, Xiaocheng Li'], url: 'arxiv.org/abs/2305.15686'
    });
    return S;
  }

  // half-widths so that 32 of the 40 points are inside at the end (box in units of the scatter)
  function inside(k) {
    var wx = 1.25 * k, wy = 0.9 * k, n = 0;
    PTS.forEach(function (p) { if (Math.abs(p[0]) <= wx && Math.abs(p[1]) <= wy) n++; });
    return n;
  }
  var KSTOP = (function () { for (var k = 0; k < 3; k += 0.005) if (inside(k) >= 32) return k; return 1; })();

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1a.setAttribute('opacity', seg(t, 1.0, 1.8));
    S.s1b.setAttribute('opacity', seg(t, 2.6, 3.4));
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    S.d2.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 8.8 + i * 0.06, 9.3 + i * 0.06)); });
    S.p2.setAttribute('opacity', seg(t, 11.5, 12.3));
    var k = KSTOP * seg(t, 17.0, 21.5);
    var wx = 1.25 * k * SC, wy = 0.9 * k * SC;
    S.box.setAttribute('x', CX - wx); S.box.setAttribute('y', CY - wy);
    S.box.setAttribute('width', 2 * wx); S.box.setAttribute('height', 2 * wy);
    var n = inside(k);
    S.d3.forEach(function (c, i) {
      var p = PTS[i], inn = Math.abs(p[0]) <= 1.25 * k && Math.abs(p[1]) <= 0.9 * k;
      c.setAttribute('fill', inn ? C.b : C.gray);
    });
    S.cnt.textContent = n + ' / 40';
    S.eta.textContent = n >= 32 ? 'ここで止める（η を決定）' : '';
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
