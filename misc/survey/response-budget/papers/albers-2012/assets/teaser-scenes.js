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
// teaser-scenes.js — Albers, Optimizable and implementable aggregate response modeling for marketing
// decision support (IJRM 2012). Unofficial explainer written from the abstract. All scenes are schematics;
// the two curves in scene 2 are made up to illustrate the abstract's point on functional forms.
// Colours: orange = judging calibration by fit / bias; blue = optimizable and implementable models.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;
  var CAPTIONS = [
    { ja: '反応モデルを推定する目的は、意思決定を直接助けることと、一般的な知識を作ること。どちらも最適化できるモデルが要る。', en: '' },
    { ja: '同じデータに合う関数形でも、<span class="A">最適な支出は大きく違いうる</span>。なのに関数形の選び方はほとんど論じられない。', en: '' },
    { ja: '推定法は<span class="A">当てはまり</span>ではなく<span class="B">その上で最適化した結果</span>で比べるべきで、その比較はシミュレーションで行う。', en: '' },
    { ja: '実装には表計算とヒューリスティック。弾力性の公表と再現に足る報告で、知識が早く積み上がる。', en: '' },
    { ja: '推定したモデルを最適化に使うときの評価の仕方を問い直した論考。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: two purposes =====
    var g1 = S.g[0];
    el('rect', { x: 230, y: 120, width: 200, height: 60, rx: 12, fill: C.panel, stroke: C.ink, 'stroke-width': 1.6 }, g1);
    T(g1, 330, 157, '反応モデルの推定', { 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle', fill: C.ink });
    S.t1 = [['意思決定を直接助ける', 170], ['一般的な知識を作る', 490]].map(function (p) {
      var g = el('g', {}, g1);
      el('line', { x1: 330, y1: 182, x2: p[1], y2: 262, stroke: C.ink, 'stroke-width': 2 }, g);
      el('rect', { x: p[1] - 115, y: 264, width: 230, height: 56, rx: 12, fill: C.bsoft }, g);
      T(g, p[1], 298, p[0], { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'middle', fill: C.b });
      return g;
    });
    S.q1 = T(g1, 330, 390, 'どちらも「最適化できる」モデルが要る', { 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 140, '推定の目的', C.ink, [['直接の支援なら', 15], ['実装しやすさも要る', 15]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: two functional forms =====
    var g2 = S.g[1];
    el('line', { x1: 100, x2: 600, y1: 420, y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: 100, x2: 100, y1: 110, y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, 600, 448, '支出', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g2, 110, 110, '売上', { 'font-size': 15, fill: C.muted });
    var R = H.rng(3);
    for (var i = 0; i < 10; i++) { var xx = 0.3 + i * 0.12, yy = 0.5 * Math.log(1 + 3 * xx) + (R() - 0.5) * 0.08; el('circle', { cx: 100 + xx * 220, cy: 420 - yy * 260, r: 5, fill: C.ink }, g2); }
    function curve(fn, col, dash) {
      var d = ''; for (var k = 0; k <= 50; k++) { var x = k / 50 * 2.2, y = fn(x); d += (k ? 'L' : 'M') + (100 + x * 220).toFixed(1) + ' ' + (420 - y * 260).toFixed(1); }
      return el('path', { d: d, fill: 'none', stroke: col, 'stroke-width': 3, 'stroke-dasharray': dash || 'none' }, g2);
    }
    S.c2 = [curve(function (x) { return 0.5 * Math.log(1 + 3 * x); }, C.a), curve(function (x) { return 0.95 * x * x / (0.35 + x * x) ; }, C.b, '8 6')];
    S.m2 = el('g', {}, g2);
    T(S.m2, 330, 160, '観測の範囲ではどちらもよく合う', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(S.m2, 330, 186, '範囲の外では最適な支出が違う', { 'font-size': 15, fill: C.a, 'text-anchor': 'middle', 'font-weight': 650 });
    S.p2 = TZ.panel(g2, PX, 140, '関数形の選択', C.a, [['最適解を大きく変えうる', 15], ['のに、根拠が', 15], ['ほとんど論じられない', 15]]);
    TZ.note(g2, '模式図（曲線と点は説明用）');

    // ===== scene 3: compare estimators by downstream optimization =====
    var g3 = S.g[2];
    var steps = [['真の反応を決めて', 'データを作る', C.ink], ['推定法 A・B で', '推定する', C.ink], ['それぞれの推定で', '配分を最適化', C.b], ['真の反応のもとで', '結果を比べる', C.b]];
    S.s3 = steps.map(function (s, k) {
      var g = el('g', {}, g3), x = 80 + k * 140;
      el('rect', { x: x, y: 190, width: 125, height: 90, rx: 12, fill: k >= 2 ? C.bsoft : '#fff', stroke: k >= 2 ? 'none' : C.ink, 'stroke-width': 1.4 }, g);
      T(g, x + 62, 228, s[0], { 'font-size': 13, fill: s[2], 'text-anchor': 'middle' });
      T(g, x + 62, 252, s[1], { 'font-size': 13, fill: s[2], 'text-anchor': 'middle', 'font-weight': 650 });
      return g;
    });
    S.x3 = T(g3, 80, 350, '✕ 当てはまり（R² など）だけで推定法を選ぶ', { 'font-size': 16, fill: C.a, 'font-weight': 600 });
    S.p3 = TZ.panel(g3, PX, 140, 'シミュレーションで比較', C.b, [['後の最適化に最も合う', 15], ['推定法を見つける', 15]]);
    TZ.note(g3, '模式図（手順は解説者の例示）');

    // ===== scene 4: implementation and reporting =====
    var g4 = S.g[3];
    var items = [['表計算とヒューリスティック', 'モデルを使いやすくする'], ['弾力性の公表', '一般化できる知識を作る'], ['再現できる報告', '学習を速める']];
    S.i4 = items.map(function (s, k) {
      var g = el('g', {}, g4), y = 120 + k * 76;
      el('rect', { x: 80, y: y - 30, width: 540, height: 58, rx: 12, fill: C.bsoft }, g);
      T(g, 100, y + 6, s[0], { 'font-size': 17, 'font-weight': 650, fill: C.b });
      T(g, 360, y + 6, s[1], { 'font-size': 16, fill: C.ink });
      return g;
    });
    S.p4 = TZ.panel(g4, PX, 140, '実装と報告', C.b, [['要旨の提言をまとめた', 15]]);
    TZ.note(g4, '要旨の内容をまとめた図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['推定法の評価', '最適化の結果で'], ['実装', '表計算とヒューリスティック']],
      venue: 'IJRM 2012', title: ['Optimizable and Implementable Aggregate', 'Response Modeling for Marketing Decision Support'], tsize: 25,
      sub: '最適化でき実装できる集計の反応モデル', authors: ['S. Albers'], url: 'doi.org/10.1016/j.ijresmar.2012.03.001'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.t1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 1.0 + i * 1.0, 1.6 + i * 1.0)); });
    S.q1.setAttribute('opacity', seg(t, 3.6, 4.4));
    S.p1.setAttribute('opacity', seg(t, 4.8, 5.6));
    S.c2.forEach(function (p, i) { p.setAttribute('opacity', seg(t, 9.0 + i * 1.0, 9.6 + i * 1.0)); });
    S.m2.setAttribute('opacity', seg(t, 11.0, 11.8));
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.8));
    S.s3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.8 + i * 0.7, 17.3 + i * 0.7)); });
    S.x3.setAttribute('opacity', seg(t, 19.8, 20.4));
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.4));
    S.i4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.8 + i * 0.7, 25.3 + i * 0.7)); });
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
