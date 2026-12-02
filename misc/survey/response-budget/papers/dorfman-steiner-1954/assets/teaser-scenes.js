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
// teaser-scenes.js — Dorfman & Steiner, Optimal Advertising and Optimal Quality (AER 1954). Unofficial explainer.
// All scenes are schematics or a worked example with made-up elasticities (labelled 模式図 / 計算例).
// Colours: orange = price side (price elasticity); blue = advertising side (advertising elasticity, budget).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;
  var CAPTIONS = [
    { ja: '需要を増やす手段は2つ。<span class="A">値下げ</span>と<span class="B">広告</span>を、企業は同時に決める。', en: '' },
    { ja: '値下げは1個あたりの利益を削り、広告は費用がかかる。どちらで需要を増やすかの釣り合いが問題になる。', en: '' },
    { ja: '利益が最大の点では、<span class="B">広告費 ÷ 売上</span>が<span class="B">広告弾力性</span> ÷ <span class="A">価格弾力性</span>に等しい。', en: '' },
    { ja: '計算例：広告弾力性 0.1、価格弾力性 2 なら、広告費は売上の 5%。価格に敏感な市場ほど比は小さい。', en: '' },
    { ja: '弾力性で広告費を決める考え方は、多製品・多メディアの予算配分のルールに受け継がれた。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: two levers =====
    var g1 = S.g[0];
    el('rect', { x: 260, y: 200, width: 140, height: 70, rx: 12, fill: C.panel, stroke: C.ink, 'stroke-width': 1.6 }, g1);
    T(g1, 330, 242, '需要 q', { 'font-size': 18, 'font-weight': 650, 'text-anchor': 'middle', fill: C.ink });
    S.l1 = el('g', {}, g1);
    el('rect', { x: 70, y: 110, width: 130, height: 56, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, S.l1);
    T(S.l1, 135, 145, '価格 p ↓', { 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle', fill: C.a });
    el('line', { x1: 200, y1: 150, x2: 258, y2: 210, stroke: C.a, 'stroke-width': 2.5 }, S.l1);
    S.r1 = el('g', {}, g1);
    el('rect', { x: 460, y: 110, width: 130, height: 56, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.r1);
    T(S.r1, 525, 145, '広告費 s ↑', { 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle', fill: C.b });
    el('line', { x1: 460, y1: 150, x2: 402, y2: 210, stroke: C.b, 'stroke-width': 2.5 }, S.r1);
    S.q1 = T(g1, 330, 330, '（品質 x も需要を動かす）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 140, '独占企業の選択', C.ink, [['価格・広告費・品質を', 15], ['同時に決めて', 15], ['利益を最大にする', 15]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: trade-off =====
    var g2 = S.g[1];
    var rows = [['値下げで1個多く売る', '1個あたりの利益が減る', C.a], ['広告で1個多く売る', '広告費がかかる', C.b]];
    S.r2 = rows.map(function (r, i) {
      var g = el('g', {}, g2), y = 150 + i * 120;
      el('rect', { x: 70, y: y - 36, width: 540, height: 80, rx: 12, fill: i ? C.bsoft : '#FCEBDF' }, g);
      T(g, 92, y - 2, r[0], { 'font-size': 18, 'font-weight': 650, fill: r[2] });
      T(g, 92, y + 28, '代わりに：' + r[1], { 'font-size': 16, fill: C.ink });
      return g;
    });
    S.p2 = TZ.panel(g2, PX, 140, '釣り合いの点', C.ink, [['どちらの手段でも', 15], ['最後の1個を売る費用が', 15], ['同じになるところ', 15]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: the condition =====
    var g3 = S.g[2];
    S.f3 = el('g', {}, g3);
    T(S.f3, 120, 210, '広告費 s', { 'font-size': 24, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    el('line', { x1: 50, x2: 190, y1: 228, y2: 228, stroke: C.ink, 'stroke-width': 2 }, S.f3);
    T(S.f3, 120, 264, '売上 pq', { 'font-size': 24, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(S.f3, 235, 238, '＝', { 'font-size': 30, 'text-anchor': 'middle', fill: C.ink });
    T(S.f3, 400, 210, '広告弾力性 ε', { 'font-size': 24, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    el('line', { x1: 290, x2: 510, y1: 228, y2: 228, stroke: C.ink, 'stroke-width': 2 }, S.f3);
    T(S.f3, 400, 264, '価格弾力性 η', { 'font-size': 24, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.n3 = T(g3, 60, 360, '同じこと：広告の限界収入 p·∂q/∂s ＝ η', { 'font-size': 17, fill: C.muted });
    S.p3 = TZ.panel(g3, PX, 140, 'ドーフマン＝スタイナー', C.b, [['弾力性だけで', 15], ['広告費の水準が決まる', 15], null, ['1階の条件なので、', 15, C.muted], ['反応が凹でないと', 15, C.muted], ['最大とは限らない', 15, C.muted]]);
    TZ.note(g3, '一般的な紹介の形');

    // ===== scene 4: worked example =====
    var g4 = S.g[3];
    T(g4, 70, 70, '広告費の売上に対する比（広告弾力性 0.1 のとき）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.bars = TZ.pairs(g4, { x0: 290, x1: 620, v0: 0, v1: 10, y0: 130, rowH: 64, t0: 24.8, dt: 0.7, ticks: [0, 2.5, 5, 7.5, 10], fmt: function (v) { return v + '%'; },
      rows: [{ label: '価格弾力性 η = 1', b: 10, lb: '10%' }, { label: 'η = 2', b: 5, lb: '5%' }, { label: 'η = 4', b: 2.5, lb: '2.5%' }] });
    T(g4, 455, 375, 's / pq ＝ 0.1 / η', { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' });
    S.p4 = TZ.panel(g4, PX, 140, '価格に敏感なほど', C.a, [['値下げのほうが効くので', 15], ['広告費の比は小さい', 15]]);
    TZ.note(g4, '計算例（数値は説明用）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['最適条件', 's / pq ＝ ε / η'], ['後の研究', '弾力性による配分']],
      venue: 'AMERICAN ECONOMIC REVIEW 1954', title: ['Optimal Advertising', 'and Optimal Quality'],
      sub: '最適な広告と最適な品質', authors: ['R. Dorfman, P. O. Steiner'], url: 'jstor.org/stable/1807704'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.l1.setAttribute('opacity', seg(t, 1.0, 1.8));
    S.r1.setAttribute('opacity', seg(t, 2.2, 3.0));
    S.q1.setAttribute('opacity', seg(t, 3.6, 4.2));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    S.r2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.8 + i * 1.4, 9.4 + i * 1.4)); });
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));
    S.f3.setAttribute('opacity', seg(t, 16.8, 17.8));
    S.n3.setAttribute('opacity', seg(t, 19.0, 19.8));
    S.p3.setAttribute('opacity', seg(t, 20.2, 21.0));
    TZ.renderBars(S.bars, t);
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
