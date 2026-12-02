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
// teaser-scenes.js — Bertsimas & Kallus, From Predictive to Prescriptive Analytics (Management Science 2020).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses the out-of-sample
// coefficient of prescriptiveness P = 0.88 reported in the text for the media distributor.
// Colours: orange = SAA / point-prediction plug-in; blue = predictive prescriptions (weighted SAA).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">SAA</span> は特徴量を無視し、過去の需要をすべて同じ重みで平均して決める。', en: '' },
    { ja: '点予測を真値として代入すると、観測後に残る不確実性を考えない。', en: '' },
    { ja: '<span class="B">予測的な処方</span>は、特徴量が近い過去の観測ほど大きな重みをつけて期待コストを最小にする。', en: '' },
    { ja: 'メディア流通企業の在庫では、処方の良さの指標 P が標本外で 0.88 になった。', en: '' },
    { ja: '機械学習の重みで、予測から決定へ。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690, X0 = 110, X1 = 590, Y0 = 430;
  var R = H.rng(3), OBS = [];
  for (var i = 0; i < 36; i++) {
    var x = R(), y = 0.25 + 0.5 * x + (R() + R() - 1) * 0.18;
    OBS.push([x, Math.max(0.03, Math.min(0.97, y))]);
  }
  var XQ = 0.78;
  function px(v) { return X0 + v * (X1 - X0); }
  function py(v) { return Y0 - v * 300; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    function axes(g) {
      el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g);
      el('line', { x1: X0, x2: X0, y1: Y0, y2: 110, stroke: C.ink, 'stroke-width': 1.5 }, g);
      T(g, X1, Y0 + 28, '特徴量 x（例：検索の量）', { 'font-size': 15, 'text-anchor': 'end', fill: C.muted });
      T(g, X0 - 10, 100, '需要 y', { 'font-size': 15, fill: C.muted });
    }

    // ===== scene 1: SAA =====
    var g1 = S.g[0];
    axes(g1);
    S.d1 = OBS.map(function (o) { return el('circle', { cx: px(o[0]), cy: py(o[1]), r: 6, fill: C.a, 'fill-opacity': 0.75 }, g1); });
    var mean = OBS.reduce(function (s, o) { return s + o[1]; }, 0) / OBS.length;
    S.m1 = el('g', {}, g1);
    el('line', { x1: X0, x2: X1, y1: py(mean), y2: py(mean), stroke: C.a, 'stroke-width': 2.4, 'stroke-dasharray': '7 5' }, S.m1);
    T(S.m1, X1 + 8, py(mean) + 5, '全データ同じ重み', { 'font-size': 15, fill: C.a });
    S.p1 = TZ.panel(g1, PX + 20, 160, 'SAA', C.a, [['どの x でも', 15], ['同じ決定になる', 15]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: point prediction =====
    var g2 = S.g[1];
    axes(g2);
    OBS.forEach(function (o) { el('circle', { cx: px(o[0]), cy: py(o[1]), r: 6, fill: C.gray }, g2); });
    el('line', { x1: px(0), x2: px(1), y1: py(0.25), y2: py(0.75), stroke: C.a, 'stroke-width': 2.4 }, g2);
    el('line', { x1: px(XQ), x2: px(XQ), y1: Y0, y2: 110, stroke: C.muted, 'stroke-dasharray': '4 4' }, g2);
    S.q2 = el('g', {}, g2);
    el('circle', { cx: px(XQ), cy: py(0.25 + 0.5 * XQ), r: 9, fill: C.a }, S.q2);
    T(S.q2, px(XQ) + 8, 128, '予測 m̂(x) の 1 点だけを使う', { 'font-size': 15, fill: C.a, 'font-weight': 650 });
    S.p2 = TZ.panel(g2, PX + 20, 160, '点予測の代入', C.a, [['予測のまわりの', 15], ['ばらつきを捨てる', 15]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: weights =====
    var g3 = S.g[2];
    axes(g3);
    el('line', { x1: px(XQ), x2: px(XQ), y1: Y0, y2: 110, stroke: C.b, 'stroke-width': 1.6, 'stroke-dasharray': '4 4' }, g3);
    T(g3, px(XQ), 102, '今日の x', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
    S.d3 = OBS.map(function (o) {
      var w = Math.exp(-Math.pow((o[0] - XQ) / 0.12, 2));
      return { c: el('circle', { cx: px(o[0]), cy: py(o[1]), r: 6, fill: C.gray }, g3), w: w };
    });
    S.p3 = TZ.panel(g3, PX + 20, 160, '重みつきの SAA', C.b, [['重み w(x) は kNN・', 15], ['カーネル・木・森から', 15], null, ['重みつきの分布で', 15, C.muted], ['期待コストを最小化', 15, C.muted]]);
    TZ.note(g3, '模式図（カーネルの重み）');

    // ===== scene 4: P =====
    var g4 = S.g[3];
    T(g4, 80, 80, '処方の良さの指標 P（SAA = 0、完全予見 = 1）', { 'font-size': 16, 'font-weight': 600 });
    var BX0 = 100, BX1 = 620, BY = 230;
    el('rect', { x: BX0, y: BY, width: BX1 - BX0, height: 46, rx: 8, fill: C.panel }, g4);
    S.bar4 = el('rect', { x: BX0, y: BY, width: 0, height: 46, rx: 8, fill: C.b }, g4);
    T(g4, BX0, BY + 76, '0　SAA', { 'font-size': 15, fill: C.a });
    T(g4, BX1, BY + 76, '完全予見　1', { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
    S.v4 = el('text', { x: BX0 + 0.88 * (BX1 - BX0), y: BY - 16, 'font-size': 26, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' }, g4);
    S.v4.textContent = 'P = 0.88';
    T(g4, 80, 390, 'メディア流通企業の在庫（標本外、ランダムフォレストの重み）', { 'font-size': 15, fill: C.muted });
    T(g4, 80, 416, '社内の販売・在庫 4 年分 ＋ IMDb・Rotten Tomatoes・Google Trends', { 'font-size': 15, fill: C.muted });
    S.p4 = TZ.panel(g4, PX + 30, 150, '88% 近づいた', C.b, [['SAA から完全予見への', 15], ['差の 88%', 15]]);
    TZ.note(g4, '論文の本文の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['処方', '重みつきの SAA'], ['実データ', 'P = 0.88']],
      venue: 'MANAGEMENT SCIENCE 2020', title: ['From Predictive to', 'Prescriptive Analytics'], tsize: 34,
      sub: '予測的な分析から処方的な分析へ', authors: ['Dimitris Bertsimas, Nathan Kallus'], url: 'doi.org/10.1287/mnsc.2018.3253'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.d1.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 0.6 + i * 0.05, 1.0 + i * 0.05)); });
    S.m1.setAttribute('opacity', seg(t, 3.2, 4.0));
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    S.q2.setAttribute('opacity', seg(t, 10.0, 10.8));
    S.p2.setAttribute('opacity', seg(t, 11.4, 12.2));
    var k = seg(t, 17.2, 19.4);
    S.d3.forEach(function (d) {
      d.c.setAttribute('r', 4 + 9 * d.w * k);
      d.c.setAttribute('fill', H.mix('#CBD2DC', '#1D4ED8', Math.min(1, d.w * 1.4) * k));
    });
    S.p3.setAttribute('opacity', seg(t, 19.6, 20.4));
    S.bar4.setAttribute('width', 520 * 0.88 * seg(t, 25.0, 27.0));
    S.v4.setAttribute('opacity', seg(t, 26.6, 27.2));
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
