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
// teaser-scenes.js — Bertsimas, Gupta, Kallus, Data-Driven Robust Optimization (Math. Program. 2018).
// Unofficial explainer. All scenes are schematics or lists taken from the paper's text (labelled).
// Colours: orange = traditional sets chosen without data; blue = sets from hypothesis tests.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">従来の不確実性集合</span>は分布の仮定から形と大きさを決め、データを使わない。', en: '' },
    { ja: '保証に要るのは、集合の支持関数がどの方向でも VaR を上から抑えることだった。', en: '' },
    { ja: '<span class="B">提案法</span>は仮説検定の信頼領域に入るすべての分布で VaR を抑える集合を作る。', en: '' },
    { ja: '検定を替えれば、χ² から線形凸順序まで、扱いやすい集合の族が得られる。', en: '' },
    { ja: 'データと検定から、有限標本で確率保証のある集合を作る。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690, CX = 320, CY = 270;
  var R = H.rng(17), PTS = [];
  for (var i = 0; i < 50; i++) {
    var a = R() + R() + R() - 1.5, b = R() + R() + R() - 1.5;
    PTS.push([CX + (a * 1.2 + 0.5 * b) * 100, CY - (b * 0.9 + 0.2 * a) * 100]);
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 90, 62, '不確実なパラメータ u（2 成分）', { 'font-size': 15, fill: C.muted });
    S.b1 = el('path', { d: 'M' + (CX - 190) + ' ' + CY + ' L' + CX + ' ' + (CY - 150) + ' L' + (CX + 190) + ' ' + CY + ' L' + CX + ' ' + (CY + 150) + 'Z', fill: C.a, 'fill-opacity': 0.06, stroke: C.a, 'stroke-width': 2.4 }, g1);
    S.d1 = PTS.map(function (p) { return el('circle', { cx: p[0], cy: p[1], r: 4.5, fill: C.gray }, g1); });
    T(g1, CX, CY + 185, '予算つきの集合（例）', { 'font-size': 15, fill: C.a, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 160, '仮定で決める', C.a, [['データ（灰色）が', 15], ['あっても使わない', 15]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: support function vs VaR in one direction =====
    var g2 = S.g[1];
    T(g2, 90, 62, 'ある方向 v で見たとき', { 'font-size': 15, fill: C.muted });
    PTS.forEach(function (p) { el('circle', { cx: p[0], cy: p[1], r: 4.5, fill: C.gray }, g2); });
    el('line', { x1: CX - 220, y1: CY + 110, x2: CX + 240, y2: CY - 130, stroke: C.ink, 'stroke-width': 1.4 }, g2);
    T(g2, CX + 248, CY - 132, 'v', { 'font-size': 17, 'font-weight': 650 });
    S.var2 = el('g', {}, g2);
    el('line', { x1: CX + 40, y1: CY - 210, x2: CX + 200, y2: CY + 90, stroke: C.a, 'stroke-width': 2.4, 'stroke-dasharray': '7 5' }, S.var2);
    T(S.var2, CX + 205, CY + 108, 'VaRε(vᵀu)', { 'font-size': 15, fill: C.a });
    S.sup2 = el('g', {}, g2);
    el('line', { x1: CX + 90, y1: CY - 230, x2: CX + 250, y2: CY + 70, stroke: C.b, 'stroke-width': 2.6 }, S.sup2);
    T(S.sup2, CX + 140, CY - 236, '支持関数 δ*(v | U)', { 'font-size': 15, fill: C.b });
    S.p2 = TZ.panel(g2, PX, 160, '定理 1', C.ink, [['すべての v で', 15], ['δ*(v | U) ≥ VaR なら', 15, C.b, 600], ['確率保証が成り立つ', 15], null, ['P(u ∈ U) ≥ 1 − ε は', 15, C.muted], ['正しい基準ではない', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: three steps =====
    var g3 = S.g[2];
    var steps = [
      ['1', '仮説検定の信頼領域 P(S, α, ε) をとる', 'データ S で棄却されない分布の集まり'],
      ['2', 'P の中の最悪の VaR を抑える関数 g を作る', '凸で正の斉次'],
      ['3', 'g を支持関数にもつ集合 U を使う', '頑健な対応問題として解く']
    ];
    S.s3 = steps.map(function (s, k) {
      var g = el('g', {}, g3), y = 120 + k * 110;
      el('circle', { cx: 110, cy: y, r: 22, fill: C.b }, g);
      T(g, 110, y + 7, s[0], { 'font-size': 20, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' });
      T(g, 150, y - 2, s[1], { 'font-size': 18, 'font-weight': 650 });
      T(g, 150, y + 26, s[2], { 'font-size': 15, fill: C.muted });
      return g;
    });
    S.p3 = TZ.panel(g3, PX, 160, '定理 2', C.b, [['標本の確率 1 − α 以上で', 15], ['制約を確率 1 − ε 以上', 15], ['満たす', 15], null, ['どんな標本の大きさ', 15, C.muted], ['でも成り立つ', 15, C.muted]]);
    TZ.note(g3, '論文の第 3 節の手順');

    // ===== scene 4: family of sets =====
    var g4 = S.g[3];
    T(g4, 80, 70, '検定と集合（論文の表 1 と本文から）', { 'font-size': 16, 'font-weight': 600 });
    var rows = [['χ² 検定', '離散の台', 'SOC'], ['G 検定', '離散の台', '指数錐'], ['KS 検定', '独立な周辺', '指数錐'],
      ['前方後方偏差', '独立な周辺', 'SOC'], ['周辺の標本', '仮定なし', '箱・線形'], ['線形凸順序', '仮定なし', '凸']];
    T(g4, 80, 110, '検定', { 'font-size': 14, fill: C.muted }); T(g4, 300, 110, '事前の仮定', { 'font-size': 14, fill: C.muted }); T(g4, 480, 110, '対応問題', { 'font-size': 14, fill: C.muted });
    S.r4 = rows.map(function (r, k) {
      var g = el('g', {}, g4), y = 150 + k * 50;
      T(g, 80, y, r[0], { 'font-size': 17, 'font-weight': 650, fill: C.b });
      T(g, 300, y, r[1], { 'font-size': 16 });
      T(g, 480, y, r[2], { 'font-size': 16 });
      return g;
    });
    S.p4 = TZ.panel(g4, PX + 20, 150, '選び方', C.b, [['機械学習のモデル選択', 15], ['の手法で集合を選ぶ', 15]]);
    TZ.note(g4, '論文の表と本文から作成');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['集合の作り方', '仮説検定の信頼領域'], ['保証', '有限標本・確率 1 − ε']],
      venue: 'MATHEMATICAL PROGRAMMING 2018', title: ['Data-Driven Robust Optimization'], tsize: 34,
      sub: 'データにもとづく頑健最適化', authors: ['Dimitris Bertsimas, Vishal Gupta, Nathan Kallus'], url: 'doi.org/10.1007/s10107-017-1125-8'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.b1.setAttribute('opacity', seg(t, 0.8, 1.6));
    S.d1.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 2.4 + i * 0.03, 2.8 + i * 0.03)); });
    S.p1.setAttribute('opacity', seg(t, 4.2, 5.0));
    S.var2.setAttribute('opacity', seg(t, 9.0, 9.8));
    S.sup2.setAttribute('opacity', seg(t, 10.4, 11.2));
    S.p2.setAttribute('opacity', seg(t, 11.6, 12.4));
    S.s3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.8 + i * 1.3, 17.4 + i * 1.3)); });
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.4));
    S.r4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.6 + i * 0.6, 25.1 + i * 0.6)); });
    S.p4.setAttribute('opacity', seg(t, 28.6, 29.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
