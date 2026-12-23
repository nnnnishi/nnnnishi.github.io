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
// teaser-scenes.js — Torrico, Singh, Pokutta, Haghtalab, Naor & Anari, Structured Robust Submodular
// Maximization (INFORMS Journal on Computing 2021; read as arXiv 1710.04740v3). Unofficial explainer.
// Scenes 1 and 2 are schematics; scene 3 draws 1 - beta^l with beta = 1/2 (Theorem 3 with the greedy algorithm);
// scene 4 shows figures stated in the text of Section 2.3 of the paper.
// Colours: orange = relaxing the total size / baselines; blue = unions of feasible sets.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '種類ごとに上限があるなかで、どの目的関数でも値が低くならない選び方をしたい。', en: '' },
    { ja: '<span class="A">合計の件数だけを緩める</span>と偏りうる。論文は<span class="B">制約を満たす集合を合わせる</span>。', en: '' },
    { ja: '同じアルゴリズムを繰り返すたびに、最適値との差が<span class="B">半分以下になる</span>。', en: '' },
    { ja: '実データの1例では、制約を満たす集合の<span class="B">約3倍の大きさ</span>で最適に近い解が得られた。', en: '' },
    { ja: '保証は制約を満たす集合を合わせた和集合につく。その中の1つだけには保証がない。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  function cells(g, x, y, n, on, col) {   // n x 2 grid of item slots, `on` filled from the bottom
    var out = [];
    for (var i = 0; i < n * 2; i++) {
      var r = el('rect', { x: x + (i % 2) * 46, y: y - 34 - Math.floor(i / 2) * 38, width: 40, height: 30, rx: 5, fill: '#fff', stroke: C.hair, 'stroke-width': 1.6 }, g);
      out.push({ e: r, on: i < on, col: col });
    }
    return out;
  }
  function paint(cs, k) {
    cs.forEach(function (c, i) {
      var f = c.on ? H.clamp(k * cs.length - i) : 0;
      c.e.setAttribute('fill', f > 0.5 ? c.col : '#fff'); c.e.setAttribute('stroke', f > 0.5 ? c.col : C.hair);
    });
  }

  function build(svg) {
    var S = {};
    S.g = BOUNDS.slice(0, 5).map(function () { return el('g', {}, svg); });

    // ===== scene 1: partition constraint =====
    var g1 = S.g[0];
    S.c1 = [0, 1, 2].map(function (k) {
      var x = 90 + k * 190;
      el('rect', { x: x - 18, y: 88, width: 130, height: 268, rx: 12, fill: '#fff', stroke: C.gray, 'stroke-width': 1.6 }, g1);
      T(g1, x + 47, 390, '種類' + (k + 1), { 'font-size': 18, 'font-weight': 600, 'text-anchor': 'middle', fill: C.ink });
      T(g1, x + 47, 420, '2件まで', { 'font-size': 16, 'text-anchor': 'middle', fill: C.muted });
      return cells(g1, x + 4, 346, 6, 0, C.b);
    });
    [[1, 6], [4, 9], [0, 7]].forEach(function (p, k) { p.forEach(function (i) { S.c1[k][i].on = true; }); });
    S.p1 = TZ.panel(g1, PX, 140, '制約の例', C.b, [['センサーを、地域ごとの', 16], ['上限を守って置く', 16], null, ['測りたいものが複数あると', 16], ['目的関数も複数になる', 16], null, ['制約の中だけで選ぶと、', 16, C.muted], ['最悪値の近似は難しい', 16, C.muted], ['（NP 困難）', 16, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: two ways to relax =====
    var g2 = S.g[1];
    S.a2 = [[8, 3, 1], [4, 4, 4]].map(function (cnt, h) {
      var g = el('g', {}, g2), x0 = 70 + h * 310, col = h ? C.b : C.a;
      T(g, x0 + 136, 84, h ? '制約を満たす集合を2つ合わせる' : '合計だけを2倍に緩める', { 'font-size': 18, 'font-weight': 650, 'text-anchor': 'middle', fill: col });
      el('line', { x1: x0 - 4, x2: x0 + 278, y1: 330, y2: 330, stroke: C.ink, 'stroke-width': 1.5 }, g);
      var cs = cnt.map(function (n, k) {
        var x = x0 + k * 96, out = [];
        T(g, x + 40, 356, '種類' + (k + 1), { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
        T(g, x + 40, 384, n + '件', { 'font-size': 18, 'font-weight': 650, 'text-anchor': 'middle', fill: col });
        for (var i = 0; i < n; i++) {
          var second = h && i >= 2, y = 296 - Math.floor(i / 2) * 36 - (second ? 22 : 0);
          out.push(el('rect', { x: x + (i % 2) * 42, y: y, width: 37, height: 29, rx: 5, fill: h ? (second ? C.b : C.bsoft) : '#FCEBDF', stroke: col, 'stroke-width': 1.6 }, g));
        }
        return out;
      });
      return { g: g, r: cs };
    });
    T(S.a2[0].g, 206, 440, '1つの種類に偏りうる', { 'font-size': 16, 'text-anchor': 'middle', fill: C.a });
    T(S.a2[1].g, 516, 440, 'どの種類も4件まで', { 'font-size': 16, 'text-anchor': 'middle', fill: C.b });
    S.p2 = TZ.panel(g2, PX + 15, 140, '超え方の測り方', C.b, [['制約を満たす集合を', 16], ['いくつ合わせたかで測る', 16], null, ['どちらも合計は12件', 16], null, ['薄い青が1つ目の集合、', 16, C.muted], ['濃い青が2つ目の集合', 16, C.muted]]);
    TZ.note(g2, '模式図（上限が各2件の場合）');

    // ===== scene 3: gap halves each round =====
    var g3 = S.g[2], y0 = 400, HH = 288; S.y3 = y0; S.H3 = HH;
    el('line', { x1: 64, x2: 640, y1: y0, y2: y0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: 64, x2: 640, y1: y0 - HH, y2: y0 - HH, stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' }, g3);
    T(g3, 70, y0 - HH - 14, '制約を満たす1つの集合での最適値', { 'font-size': 16, fill: C.ink });
    S.b3 = [1, 2, 3, 4, 5, 6, 7].map(function (l) {
      var x = 76 + (l - 1) * 80, v = 1 - Math.pow(0.5, l), g = el('g', {}, g3);
      el('rect', { x: x, y: y0 - HH, width: 60, height: HH, fill: '#FCEBDF' }, g);
      el('rect', { x: x, y: y0 - HH * v, width: 60, height: HH * v, fill: C.b }, g);
      T(g, x + 30, y0 + 26, l + '回目', { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
      T(g, x + 30, y0 - HH * v + 24, v.toFixed(l < 5 ? 2 : 3), { 'font-size': 15, 'font-weight': 600, 'text-anchor': 'middle', fill: '#fff' });
      return g;
    });
    S.t3 = T(g3, 70, 474, 'まとめた関数 g の保証（最適値を1とした）', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 140, '貪欲法を使う場合', C.b, [['1回で差が半分以下になる', 16], null, ['g は、各関数を目標値で', 16], ['頭打ちにした平均', 16], null, ['g が最大に十分近づけば、', 16], ['どの関数も目標値に近い', 16], null, ['回数は、関数の数と 1/ε の', 16, C.muted], ['対数で増える', 16, C.muted]]);
    TZ.note(g3, '論文の定理3 の式から作図');

    // ===== scene 4: 3 vs 6 =====
    var g4 = S.g[3];
    T(g4, 70, 72, '最適に近い解を得たときの大きさ', { 'font-size': 18, 'font-weight': 600, fill: C.ink });
    T(g4, 70, 98, '（制約を満たす集合の何倍か）', { 'font-size': 15, fill: C.muted });
    S.r4 = [['打ち切りなどの工夫を入れた3つの方法', 3, C.b, '約3倍'], ['工夫のない方法と、基準の2つの方法', 6, C.a, '約6倍']].map(function (r, i) {
      var y = 150 + i * 140, bs = [];
      T(g4, 70, y, r[0], { 'font-size': 17, 'font-weight': 600, fill: r[2] });
      for (var k = 0; k < r[1]; k++) bs.push(el('rect', { x: 70 + k * 78, y: y + 18, width: 70, height: 56, rx: 6, fill: r[2] }, g4));
      return { b: bs, l: T(g4, 70 + r[1] * 78 + 8, y + 56, r[3], { 'font-size': 26, 'font-weight': 700, fill: r[2] }) };
    });
    S.n4 = el('g', {}, g4);
    T(S.n4, 70, 430, '工夫のない方法は、関数の計算回数でも劣った。', { 'font-size': 16, fill: C.ink });
    T(S.n4, 70, 458, '最良の方法の 2.5 倍未満に収まった例は 20% だけだった。', { 'font-size': 16, fill: C.ink });
    S.p4 = TZ.panel(g4, PX + 20, 140, '実験の設定', C.ink, [['パーキンソン病の音声の', 15], ['測定 5,875 件から選ぶ', 15], null, ['3種類、各5件まで', 15], ['候補の関数は 20 個', 15], null, ['大きさは1回の実行の結果。', 15, C.muted], ['計算回数は 20 回の実行で', 15, C.muted], ['比べた', 15, C.muted]]);
    TZ.note(g4, '論文の 2.3.1 節の本文から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['対数個の和集合', '最悪値が最適値の 1−ε 倍'], ['その中の1つの集合', '最悪値の保証はない']],
      venue: 'INFORMS JOURNAL ON COMPUTING 2021', title: ['Structured Robust Submodular Maximization:', 'Offline and Online Algorithms'], tsize: 31,
      sub: '構造のある制約のもとでの、ロバストな劣モジュラ最大化', authors: ['A. Torrico, M. Singh, S. Pokutta, N. Haghtalab, J. Naor, N. Anari'], url: 'doi.org/10.1287/ijoc.2020.0998'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.c1.forEach(function (c, k) { paint(c, seg(t, 1.2 + k * 1.1, 2.6 + k * 1.1)); });
    S.p1.setAttribute('opacity', seg(t, 4, 4.8));
    S.a2.forEach(function (a, h) {
      var t0 = 8.7 + h * 2.4;
      a.g.setAttribute('opacity', seg(t, t0, t0 + 0.6));
      a.r.forEach(function (r, k) { r.forEach(function (e, i) { var s = t0 + 0.3 + (h && i >= 2 ? 1 : 0) + i * 0.1 + k * 0.1; e.setAttribute('opacity', seg(t, s, s + 0.3)); }); });
    });
    S.p2.setAttribute('opacity', seg(t, 12.6, 13.3));
    S.b3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.8 + i * 0.6, 17.3 + i * 0.6)); });
    S.t3.setAttribute('opacity', seg(t, 16.8, 17.4));
    S.p3.setAttribute('opacity', seg(t, 18, 18.8));
    S.r4.forEach(function (r, i) {
      var t0 = 25 + i * 1.6;
      r.b.forEach(function (b, k) { b.setAttribute('opacity', seg(t, t0 + k * 0.2, t0 + 0.3 + k * 0.2)); });
      r.l.setAttribute('opacity', seg(t, t0 + 0.9, t0 + 1.4));
    });
    S.n4.setAttribute('opacity', seg(t, 28.6, 29.3));
    S.p4.setAttribute('opacity', seg(t, 27.8, 28.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
