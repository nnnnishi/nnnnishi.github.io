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
// teaser-scenes.js — Chen, Doudchenko, Jiang, Stein & Ying, Supergeo Design: Generalized Matching for
// Geographic Experiments (arXiv:2301.12044v1). Unofficial explainer.
// Scenes 1-3 are schematics with made-up geo sizes (labelled 模式図); scene 4 uses the RMSE values of
// Tables 1 and 2 of the paper.
// Colours: orange = standard matched pairs; blue = supergeo design.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '大きさの違う地域をペアにすると、<span class="A">釣り合う相手のいない地域</span>が残る。', en: '' },
    { ja: '<span class="B">小さい地域を足し合わせた supergeo</span> なら、大きい地域とも釣り合わせられる。', en: '' },
    { ja: '組の中の差の2乗和を最小にする分割は NP 困難なので、<span class="B">混合整数計画</span>で解く。', en: '' },
    { ja: '実データに効果を注入した評価で、<span class="B">単純な推定量の RMSE が半分以下</span>になった。', en: '' },
    { ja: '地域を除かずに釣り合いを良くし、不均一な効果でも偏らない設計である。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];

  // schematic geo sizes (pretest response), sorted
  var SIZES = [0.06, 0.09, 0.12, 0.16, 0.2, 0.25, 0.31, 0.38, 0.47, 1.0];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: standard pairs on a line =====
    var g1 = S.g[0];
    var LX0 = 90, LX1 = 870;
    function lx(v) { return LX0 + v * (LX1 - LX0); }
    el('line', { x1: LX0, x2: LX1, y1: 330, y2: 330, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, LX1, 362, '事前期間の反応の合計（小さい地域から大きい地域へ）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    S.d1 = SIZES.map(function (v, i) {
      return el('circle', { cx: lx(v), cy: 330, r: 9 + v * 14, fill: i === 9 ? C.a : C.gray, stroke: '#fff', 'stroke-width': 2 }, g1);
    });
    S.arcs1 = [];
    for (var k = 0; k < 10; k += 2) {
      var x1 = lx(SIZES[k]), x2 = lx(SIZES[k + 1]), h = Math.min(70, 16 + (x2 - x1) * 0.15);
      var bad = k === 8;
      S.arcs1.push(el('path', { d: 'M' + x1 + ' 312 Q ' + ((x1 + x2) / 2) + ' ' + (312 - h * 2) + ' ' + x2 + ' 312', fill: 'none', stroke: bad ? C.a : C.b, 'stroke-width': bad ? 3.5 : 2.5 }, g1));
    }
    S.lab1 = T(g1, 680, 230, '差の大きいペア', { 'font-size': 18, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.lab1b = T(g1, 480, 440, '除けば（刈り込み）分散は減るが、効果が地域で違うと偏る', { 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' });
    TZ.note(g1, '模式図（地域の大きさは架空）');

    // ===== scene 2: stacking into a supergeo =====
    var g2 = S.g[1];
    var base = 440, sc = 300;
    function bar(g, x, v, col, lab) {
      var r = el('rect', { x: x, y: base - v * sc, width: 90, height: v * sc, fill: col }, g);
      if (lab) T(g, x + 45, base + 26, lab, { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      return r;
    }
    el('line', { x1: 60, x2: 900, y1: base, y2: base, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, 200, 70, 'ペア', { 'font-size': 18, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    bar(g2, 100, 1.0, C.a, '大きい地域');
    bar(g2, 210, 0.47, '#E8956B', '相手');
    el('line', { x1: 200, x2: 310, y1: base - sc, y2: base - sc, stroke: C.a, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, g2);
    T(g2, 255, base - sc - 10, '差が大きい', { 'font-size': 15, fill: C.a, 'text-anchor': 'middle' });
    T(g2, 640, 70, 'supergeo のペア', { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    bar(g2, 540, 1.0, C.b, '大きい地域');
    bar(g2, 650, 0.47, '#6B8FE8', '');
    T(g2, 695, base + 26, '2地域の和', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    S.st2 = el('rect', { x: 650, y: base - 0.47 * sc - 0.5 * sc, width: 90, height: 0.5 * sc, fill: '#A9BFF2' }, g2);
    S.st2t = T(g2, 760, base - 0.72 * sc, '＋ もう1つの地域', { 'font-size': 15, fill: C.b });
    S.ok2 = T(g2, 640, base - sc - 22, 'ほぼ釣り合う', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    TZ.note(g2, '模式図（棒の高さは架空）');

    // ===== scene 3: loss, NP-hardness, MIP =====
    var g3 = S.g[2];
    var cx = [110, 190, 270, 350, 430, 510, 590, 670, 750, 830];
    var groups = [[0, 1], [2, 3, 4], [5, 6], [7, 8, 9]];
    S.hull3 = groups.map(function (gr) {
      var x0 = cx[gr[0]] - 34, x1 = cx[gr[gr.length - 1]] + 34;
      return el('rect', { x: x0, y: 130, width: x1 - x0, height: 76, rx: 38, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, g3);
    });
    var rad = [12, 22, 14, 10, 18, 16, 16, 24, 10, 12];
    cx.forEach(function (x, i) { el('circle', { cx: x, cy: 168, r: rad[i], fill: C.gray }, g3); });
    T(g3, 480, 240, '各地域はちょうど1つの組に入る（組の大きさは2〜4）', { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' });
    S.p3 = TZ.panel(g3, 110, 300, '', C.ink, [['最小化：Σ_k (Z(G_k+) − Z(G_k−))²', 19, C.b, 650], ['＝ 効果が一様なときの推定量の分散（× B²）', 15, C.muted], null, ['組の大きさを3にしただけで NP 困難（定理5）', 16], ['正確な被覆の混合整数計画を SCIP で解く（約50地域なら1時間以内）', 16]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: RMSE, Tables 1-2 =====
    var g4 = S.g[3];
    S.b4 = TZ.pairs(g4, {
      x0: 250, x1: 760, v0: 0, v1: 2.5, y0: 110, rowH: 82, t0: 25.0, dt: 0.6,
      ticks: [0, 0.5, 1, 1.5, 2, 2.5], fmt: function (v) { return v.toFixed(1); },
      rows: [
        { label: '効果が一様・データ A', a: 0.97, b: 0.42, la: 'ペア 0.97', lb: 'supergeo 0.42' },
        { label: '効果が一様・データ B', a: 2.03, b: 0.30, la: 'ペア 2.03', lb: 'supergeo 0.30' },
        { label: '不均一・データ A', a: 1.01, b: 0.38, la: 'ペア 1.01', lb: 'supergeo 0.38' },
        { label: '不均一・データ B', a: 2.17, b: 0.47, la: 'ペア 2.17', lb: 'supergeo 0.47' }
      ]
    });
    T(g4, 250, 92, '単純な推定量の RMSE', { 'font-size': 15, fill: C.muted });
    S.n4 = T(g4, 480, 488, '不均一なとき、ペア＋刈り込み（Trimmed Match）は偏り 0.43・0.51 が残った', { 'font-size': 15, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    TZ.note(g4, '論文の表1・表2（210 DMA、10,000回）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['組の作り方', '地域を束ねて supergeo のペアに'], ['解き方', 'NP 困難、混合整数計画で解く']],
      venue: 'ARXIV 2023', title: ['Supergeo Design: Generalized Matching', 'for Geographic Experiments'], tsize: 30,
      sub: 'Supergeo 設計：ジオ実験のためのマッチングの一般化',
      authors: ['Aiyou Chen, Nick Doudchenko, Shunhua Jiang, Cliff Stein, Bicheng Ying'], url: 'arxiv.org/abs/2301.12044'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.d1.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 0.5 + i * 0.12, 0.9 + i * 0.12)); });
    S.arcs1.forEach(function (a, i) { a.setAttribute('opacity', seg(t, 2.2 + i * 0.4, 2.6 + i * 0.4)); });
    S.lab1.setAttribute('opacity', seg(t, 4.4, 5.0));
    S.lab1b.setAttribute('opacity', seg(t, 5.2, 5.8));
    var a2 = seg(t, 10.0, 12.0);
    S.st2.setAttribute('transform', 'translate(0,' + (-120 * (1 - a2)) + ')');
    S.st2.setAttribute('opacity', seg(t, 9.6, 10.2));
    S.st2t.setAttribute('opacity', seg(t, 9.6, 10.2));
    S.ok2.setAttribute('opacity', seg(t, 12.2, 12.8));
    S.hull3.forEach(function (h, i) { h.setAttribute('opacity', seg(t, 17.0 + i * 0.6, 17.5 + i * 0.6)); });
    S.p3.setAttribute('opacity', seg(t, 19.6, 20.4));
    TZ.renderBars(S.b4, t);
    S.n4.setAttribute('opacity', seg(t, 29.0, 29.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
