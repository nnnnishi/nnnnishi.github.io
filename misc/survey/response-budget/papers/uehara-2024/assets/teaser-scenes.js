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
// teaser-scenes.js — Uehara, Nishimura, Li, Yang, Jobson, Ohashi, Matsumoto, Sukegawa, Takano,
// Robust portfolio optimization model for electronic coupon allocation (AAAI 2024; arXiv 2405.12865).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図; effects are made up). Scene 4 shows
// data sizes and AUUC values stated in the text; the uplift curves are only in the paper's figures.
// Colours: orange = allocations trusting the estimates (MCK, MVO); blue = robust optimization (RO).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'クラスタとクーポンの組ごとに効果を推定し、<span class="A">推定値の大きい組</span>に予算を配る。', en: '' },
    { ja: '推定値には誤差がある。標準誤差の大きい組ほど、真の効果が推定値より低い余地も大きい。', en: '' },
    { ja: '<span class="B">頑健な最適化</span>は、Γ 個までの組の効果が区間の下端まで外れる場合に備えて配る。', en: '' },
    { ja: 'メルカリの約62万人のデータでは、特に予算が少ないときに、ほかの配分より売上の増加が大きかった。', en: '' },
    { ja: '推定した効果の標準誤差から不確実性集合を作り、クーポンの予算を頑健に配った。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  // schematic: 6 (cluster, coupon) pairs, estimated mean and standard error
  var PAIRS = ['A × 10%', 'A × 5%', 'B × 10%', 'B × 5%', 'C × 15%', 'C × 300円'];
  var MEAN = [4.2, 3.0, 3.8, 2.6, 4.4, 1.6], SE = [0.4, 0.3, 1.6, 0.4, 2.0, 0.5];
  var X0 = 250, SCL = 70;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    function labels(g, title) {
      T(g, 70, 80, title, { 'font-size': 15, fill: C.muted });
      PAIRS.forEach(function (p, i) { T(g, X0 - 14, 136 + i * 56, p, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' }); });
      el('line', { x1: X0, x2: X0, y1: 104, y2: 104 + 6 * 56, stroke: C.ink, 'stroke-width': 1.5 }, g);
    }

    // ===== scene 1 =====
    var g1 = S.g[0];
    labels(g1, '組ごとの推定した効果（S-learner）');
    S.b1 = MEAN.map(function (m, i) {
      var top = [0, 2, 4].indexOf(i) >= 0;
      return el('rect', { x: X0, y: 118 + i * 56, width: m * SCL, height: 28, rx: 3, fill: top ? C.a : C.gray }, g1);
    });
    S.p1 = TZ.panel(g1, PX, 140, '推定値を信じる配分', C.a, [['MCK：推定した効果で', 15], ['ナップサックを解く', 15], ['MVO：平均 − λ × 分散', 15], null, ['制約：予算、', 15, C.muted], ['クラスタの人数', 15, C.muted]]);
    TZ.note(g1, '模式図（数値は架空）');

    // ===== scene 2 =====
    var g2 = S.g[1];
    labels(g2, '推定値 π（黒丸）と、標準誤差 δ の α 倍だけ下に伸ばした区間');
    S.iv2 = MEAN.map(function (m, i) {
      var g = el('g', {}, g2), y = 132 + i * 56;
      el('line', { x1: X0 + (m - SE[i]) * SCL, x2: X0 + m * SCL, y1: y, y2: y, stroke: SE[i] > 1 ? C.a : C.gray, 'stroke-width': 10, 'stroke-linecap': 'round' }, g);
      el('circle', { cx: X0 + m * SCL, cy: y, r: 7, fill: C.ink }, g);
      return g;
    });
    S.p2 = TZ.panel(g2, PX, 140, '片側の区間', C.a, [['[π − αδ, π]', 16, C.ink, 600], null, ['δ が大きい組は', 15], ['下に外れる余地が大きい', 15]]);
    TZ.note(g2, '模式図（数値は架空）');

    // ===== scene 3 =====
    var g3 = S.g[2];
    labels(g3, '頑健な配分：区間の下端を見込んで選び直す');
    S.lo3 = MEAN.map(function (m, i) {
      return el('rect', { x: X0, y: 118 + i * 56, width: (m - SE[i]) * SCL, height: 28, rx: 3, fill: [0, 1, 3].indexOf(i) >= 0 ? C.b : C.gray }, g3);
    });
    S.ghost3 = MEAN.map(function (m, i) {
      return el('rect', { x: X0, y: 118 + i * 56, width: m * SCL, height: 28, rx: 3, fill: 'none', stroke: C.gray, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, g3);
    });
    S.p3 = TZ.panel(g3, PX, 140, 'Bertsimas–Sim の Γ', C.b, [['下端まで外れる組は', 15], ['Γ = β |K × J| 個まで', 15, C.ink, 600], null, ['双対をとると', 15, C.muted], ['線形計画になる', 15, C.muted]]);
    TZ.note(g3, '模式図（数値は架空）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 70, 'メルカリのランダム化データ（論文の本文の値）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var cards = [['顧客', '約 61.6 万人'], ['クーポン', '6 種類 × 各 8.8 万人'], ['成果', '2 週間の流通額']];
    S.c4 = cards.map(function (c, i) {
      var g = el('g', {}, g4), x = 70 + i * 200;
      el('rect', { x: x, y: 100, width: 185, height: 86, rx: 12, fill: C.panel }, g);
      T(g, x + 92, 133, c[0], { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
      T(g, x + 92, 166, c[1], { 'font-size': 17, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
      return g;
    });
    S.r4 = el('g', {}, g4);
    el('rect', { x: 70, y: 220, width: 585, height: 150, rx: 14, fill: C.bsoft }, S.r4);
    T(S.r4, 92, 258, '頑健な最適化（|K| = 100）は、使った費用 6 万〜14 万で', { 'font-size': 16, fill: C.b });
    T(S.r4, 92, 288, 'MCK と MVO を大きく上回った（上下限の制約なし）', { 'font-size': 16, fill: C.b });
    T(S.r4, 92, 330, 'ランダムな配分には全体で勝ち、費用が少ないほど差が大きい', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(g4, 70, 420, 'AUUC：10% キャッシュバック 499.6（最大）、300 円引き 137.8（最小）', { 'font-size': 15, fill: C.muted });
    T(g4, 70, 450, '売上の増加の値は論文の図にだけあるため、傾向だけを示す', { 'font-size': 15, fill: C.muted });
    TZ.note(g4, '論文の本文の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['データ', 'メルカリ 約 62 万人'], ['不確実性', '標準誤差の区間 + Γ']],
      venue: 'AAAI 2024', title: ['Robust Portfolio Optimization Model', 'for Electronic Coupon Allocation'], tsize: 30,
      sub: '電子クーポンの配分のための頑健なポートフォリオ最適化モデル', authors: ['Y. Uehara, N. Nishimura, Y. Li, J. Yang, D. Jobson,', 'K. Ohashi, T. Matsumoto, N. Sukegawa, Y. Takano'], url: 'arxiv.org/abs/2405.12865'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.b1.forEach(function (r, i) { r.setAttribute('opacity', seg(t, 0.6 + i * 0.4, 1.1 + i * 0.4)); });
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.6));
    S.iv2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.6 + i * 0.4, 9.1 + i * 0.4)); });
    S.p2.setAttribute('opacity', seg(t, 11.0, 11.8));
    var k = seg(t, 17.0, 19.0);
    S.lo3.forEach(function (r, i) { r.setAttribute('width', (MEAN[i] - SE[i] * k) * 70); });
    S.ghost3.forEach(function (r) { r.setAttribute('opacity', seg(t, 17.0, 17.6)); });
    S.p3.setAttribute('opacity', seg(t, 18.6, 19.4));
    S.c4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.6 + i * 0.6, 25.2 + i * 0.6)); });
    S.r4.setAttribute('opacity', seg(t, 27.0, 27.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
