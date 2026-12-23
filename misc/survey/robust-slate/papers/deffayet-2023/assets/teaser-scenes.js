// ---- shared helpers for the explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Deffayet et al., Generative Slate Recommendation with Reinforcement Learning (WSDM 2023).
// Unofficial explainer. Scenes 1–3 are schematics (the latent map and the decoded lists are toy pictures);
// scene 4 draws the test returns of Table 2 (methods without privileged information only).
// Colours: orange = decompositions used by earlier work / second-best method; blue = GeMS.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '1,000 件から10件を選んで並べるだけで、リストは約 9.6 × 10<sup>29</sup> 通りになる。', en: '' },
    { ja: '先行手法は<span class="A">リストを分解</span>して数を減らしたが、そのために強い仮定を置いた。', en: '' },
    { ja: 'GeMS は過去の記録から低次元の空間を学び、<span class="B">強化学習はその空間の点を1つ選ぶ</span>。', en: '' },
    { ja: '環境の内部情報を使わない方法の中では、<span class="B">GeMS</span> の平均クリック数が6環境すべてで最も多かった。', en: '' },
    { ja: '必要なのは過去のリストとクリックの記録だけだが、効果の確認はシミュレーションまでである。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  // scene 3 toy: anchor points of the latent map and the list each region decodes to (letters = topics)
  var ANCH = [
    { p: [130, 170], s: ['A', 'A', 'B', 'A', 'C'] },
    { p: [250, 150], s: ['A', 'B', 'C', 'B', 'D'] },
    { p: [345, 210], s: ['B', 'D', 'C', 'E', 'D'] },
    { p: [320, 345], s: ['E', 'C', 'E', 'D', 'B'] },
    { p: [200, 370], s: ['C', 'E', 'A', 'E', 'E'] },
    { p: [120, 290], s: ['C', 'A', 'C', 'B', 'A'] }
  ];
  var PATH = [[130, 175], [240, 160], [335, 215], [315, 335], [215, 265]];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: pick 10 of many =====
    var g1 = S.g[0], rnd = H.rng(3);
    T(g1, 70, 84, '候補のアイテム', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.pick = [];
    for (var r = 0; r < 9; r++) for (var c = 0; c < 18; c++) {
      var q = el('rect', { x: 70 + c * 29, y: 104 + r * 25, width: 22, height: 18, rx: 4, fill: C.gray }, g1);
      if (rnd() < 0.075 && S.pick.length < 10) S.pick.push(q);
    }
    T(g1, 70, 376, '1回に出すリスト（10件）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.slot = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) {
      el('rect', { x: 70 + i * 52, y: 394, width: 44, height: 44, rx: 7, fill: '#fff', stroke: C.gray, 'stroke-width': 1.6 }, g1);
      return el('rect', { x: 70 + i * 52, y: 394, width: 44, height: 44, rx: 7, fill: C.a }, g1);
    });
    S.p1 = TZ.panel(g1, PX, 170, '並べ方の数', C.ink, [['約 9.6 × 10<tspan font-size="20" dy="-13">29</tspan>', 32, C.a, 700], null, ['すべてを試して評価する', 16], ['ことはできない', 16]]);
    TZ.note(g1, '模式図（候補 1,000 件のうち一部を描いた）');

    // ===== scene 2: assumptions =====
    var g2 = S.g[1];
    T(g2, 70, 84, '分解するために置いた仮定（論文の Table 1 から）', { 'font-size': 17, 'font-weight': 600, fill: C.a });
    S.r2 = [
      ['SoftMax', 'クリックは高々1件、アイテムどうしは独立 など'],
      ['SlateQ', 'クリックの起こり方が分かっている など'],
      ['WkNN', '短期に外す危険の高い推薦は得にならない など'],
      ['TopK', '上から順に見られ、下ほどクリックされにくい など']
    ].map(function (r, i) {
      var g = el('g', {}, g2), y = 116 + i * 88;
      el('rect', { x: 70, y: y, width: 570, height: 70, rx: 10, fill: '#FCEBDF' }, g);
      T(g, 90, y + 42, r[0], { 'font-size': 19, 'font-weight': 700, fill: C.a });
      T(g, 192, y + 42, r[1], { 'font-size': 17, fill: C.ink });
      return g;
    });
    S.p2 = TZ.panel(g2, PX, 150, '仮定が外れると', C.ink, [['仮定を外した環境で', 16], ['比べると、先行手法の', 16], ['成績は低くなった', 16], null, ['GeMS の仮定は', 16, C.b, 600], ['記録があることだけ', 16, C.b, 600]]);

    // ===== scene 3: latent map -> list =====
    var g3 = S.g[2], rn = H.rng(11);
    T(g3, 70, 84, '低次元の潜在空間', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    el('rect', { x: 70, y: 100, width: 330, height: 330, rx: 12, fill: C.bsoft }, g3);
    ANCH.forEach(function (a) {
      for (var k = 0; k < 16; k++) {
        var th = rn() * 6.283, d = 12 + rn() * 34;
        el('circle', { cx: a.p[0] + d * Math.cos(th), cy: a.p[1] + d * Math.sin(th), r: 4, fill: '#A9BDF0' }, g3);
      }
    });
    T(g3, 70, 458, '薄い点：過去に出したリスト', { 'font-size': 15, fill: C.muted });
    S.z = el('circle', { r: 13, fill: C.b, stroke: '#fff', 'stroke-width': 3 }, g3);
    el('path', { d: 'M412 265 H466 M456 256 L468 265 L456 274', stroke: C.muted, 'stroke-width': 2.2, fill: 'none' }, g3);
    T(g3, 440, 246, '復号器', { 'font-size': 15, 'text-anchor': 'middle', fill: C.muted });
    T(g3, 535, 84, 'リスト', { 'font-size': 17, 'font-weight': 600, 'text-anchor': 'middle', fill: C.b });
    S.l3 = [0, 1, 2, 3, 4].map(function (i) {
      el('rect', { x: 485, y: 100 + i * 67, width: 100, height: 56, rx: 9, fill: '#fff', stroke: C.b, 'stroke-width': 1.8 }, g3);
      return el('text', { x: 535, y: 135 + i * 67, 'font-size': 20, 'font-weight': 650, 'text-anchor': 'middle', fill: C.ink }, g3);
    });
    S.p3 = TZ.panel(g3, PX, 150, 'GeMS', C.b, [['1. 記録で VAE を学習', 16], ['2. 強化学習は点を選ぶ', 16], ['3. 復号器がリストに直す', 16], null, ['アイテムを1件ずつは', 16, C.muted], ['選ばず、リスト全体を', 16, C.muted], ['1つの行動として扱う', 16, C.muted]]);
    TZ.note(g3, '模式図（文字はアイテムの話題）');

    // ===== scene 4: Table 2 =====
    var g4 = S.g[3];
    S.bars = TZ.pairs(g4, {
      x0: 235, x1: 600, v0: 0, v1: 320, y0: 82, rowH: 60, t0: 24.8, dt: 0.4, ticks: [0, 100, 200, 300],
      rows: [
        { label: 'Focused TopDown', a: 254.4, b: 305.3, la: '254.4', lb: '305.3 †' },
        { label: 'Focused Mixed', a: 233.5, b: 242.6, la: '233.5', lb: '242.6' },
        { label: 'Focused DivPen', a: 249.1, b: 254.1, la: '249.1', lb: '254.1' },
        { label: 'Diffuse TopDown', a: 249.7, b: 300.0, la: '249.7', lb: '300.0 †' },
        { label: 'Diffuse Mixed', a: 214.7, b: 260.6, la: '214.7', lb: '260.6 †' },
        { label: 'Diffuse DivPen', a: 231.4, b: 249.6, la: '231.4', lb: '249.6' }
      ]
    });
    S.p4 = TZ.panel(g4, PX, 130, '平均クリック数', C.ink, [['オレンジ：2番目の方法', 16, C.a, 600], ['（SoftMax か TopK）', 16, C.a], ['青：GeMS', 16, C.b, 600], null, ['† は、ほかの方法より', 16, C.muted], ['統計的に有意に多い', 16, C.muted], null, ['真の埋め込みを使う TopK', 16, C.muted], ['は GeMS より多いが、', 16, C.muted], ['公平な比較ではない', 16, C.muted]]);
    TZ.note(g4, '論文の Table 2 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['必要な仮定', 'リストとクリックの記録'], ['確かめた範囲', '6つのシミュレーション環境']],
      venue: 'WSDM 2023', title: ['Generative Slate Recommendation', 'with Reinforcement Learning'],
      sub: '強化学習による生成的なリスト推薦',
      authors: ['Romain Deffayet, Thibaut Thonet,', 'Jean-Michel Renders, Maarten de Rijke'], url: 'arxiv.org/abs/2301.08632'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.pick.forEach(function (q, i) { q.setAttribute('fill', H.mix(C.gray, C.a, seg(t, 1 + i * 0.25, 1.4 + i * 0.25))); });
    S.slot.forEach(function (q, i) { q.setAttribute('opacity', seg(t, 1.3 + i * 0.25, 1.7 + i * 0.25)); });
    S.p1.setAttribute('opacity', seg(t, 4, 4.8));
    S.r2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.8 + i * 0.7, 9.4 + i * 0.7)); });
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));
    // latent point moves along PATH, resting at each stop
    var u = H.clamp((t - 17.6) / 5) * (PATH.length - 1), i = Math.min(PATH.length - 2, Math.floor(u)), f = seg(u - i, 0.35, 1);
    var x = PATH[i][0] + (PATH[i + 1][0] - PATH[i][0]) * f, y = PATH[i][1] + (PATH[i + 1][1] - PATH[i][1]) * f;
    S.z.setAttribute('cx', x); S.z.setAttribute('cy', y);
    var best = ANCH.reduce(function (b, a) { var d = Math.hypot(a.p[0] - x, a.p[1] - y); return d < b.d ? { d: d, s: a.s } : b; }, { d: 1e9 }).s;
    S.l3.forEach(function (e, k) { e.textContent = best[k]; });
    S.p3.setAttribute('opacity', seg(t, 16.8, 17.6));
    TZ.renderBars(S.bars, t);
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
