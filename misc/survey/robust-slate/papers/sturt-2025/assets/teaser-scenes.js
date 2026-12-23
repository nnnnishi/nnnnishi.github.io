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
// teaser-scenes.js — Sturt, The Value of Robust Assortment Optimization Under Ranking-Based Choice Models
// (Management Science 2025; read as arXiv 2112.05010v4). Unofficial explainer.
// Scenes 1-3 use the four-product example of Section 3 of the paper. Worst-case values are printed in the paper;
// best-case values in scene 3 were computed for this page by linear programming over all 120 rankings.
// Scene 4 uses statements from Corollary 1 and Appendices A.2-A.3.
// Colours: orange = estimate-then-optimize with one model; blue = the robust assortment.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '過去に2つの品揃えを見せた。次は何を並べれば、期待収益が上がるか。', en: '' },
    { ja: 'データに合うモデルは1つではない。<span class="A">1つを信じて選ぶ</span>と、過去の最良を下回ることがある。', en: '' },
    { ja: '<span class="B">データに合うどのモデルでも</span>過去の最良を上回る品揃えが、この例には1つだけある。', en: '' },
    { ja: '過去の品揃えが2つの場合や入れ子の場合は、実験で平均 30 秒未満で解けた。', en: '' },
    { ja: 'ロバストな品揃えは、データに合うモデルのどれが正しくても、最悪値以上の収益になる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  var PRICE = [10, 20, 30, 100];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: two past assortments =====
    var g1 = S.g[0];
    for (var i = 0; i < 4; i++) {
      T(g1, 250 + i * 104, 78, '商品' + (i + 1), { 'font-size': 17, 'font-weight': 600, 'text-anchor': 'middle', fill: C.ink });
      T(g1, 250 + i * 104, 102, PRICE[i] + ' ドル', { 'font-size': 16, 'text-anchor': 'middle', fill: C.muted });
    }
    S.r1 = [['過去の品揃え A', [null, 0.3, 0.3, 0.1], '期待収益 25 ドル'], ['過去の品揃え B', [0.3, 0.1, null, 0.3], '期待収益 35 ドル']].map(function (r, k) {
      var g = el('g', {}, g1), y = 126 + k * 158;
      T(g, 70, y + 42, r[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      T(g, 70, y + 68, r[2], { 'font-size': 16, fill: k ? C.ink : C.muted });
      r[1].forEach(function (v, i) {
        var x = 204 + i * 104;
        el('rect', { x: x, y: y, width: 92, height: 92, rx: 10, fill: v == null ? '#fff' : C.panel, stroke: v == null ? C.hair : C.gray, 'stroke-width': 1.6, 'stroke-dasharray': v == null ? '5 5' : 'none' }, g);
        T(g, x + 46, y + 53, v == null ? 'なし' : (v * 100) + '%', { 'font-size': v == null ? 16 : 22, 'font-weight': v == null ? 400 : 650, 'text-anchor': 'middle', fill: v == null ? C.muted : C.ink });
      });
      return g;
    });
    S.p1 = TZ.panel(g1, PX, 150, '販売データ', C.ink, [['数字は、見せたときに', 16], ['その商品を買った客の割合', 16], null, ['どちらでも 30% は', 16, C.muted], ['何も買わない', 16, C.muted], null, ['過去の最良は 35 ドル', 16, C.ink, 600]]);
    TZ.note(g1, '論文の第3節の例から作図');

    // ===== scene 2: two consistent models, the same assortment {4} =====
    var g2 = S.g[1], Y0 = 400, SY = 4.2;
    T(g2, 70, 74, '商品4だけを並べたときの期待収益', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    el('line', { x1: 110, x2: 620, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    S.b2 = [['推定したモデル', 70, C.a], ['同じデータに合う', 30, C.a]].map(function (b, i) {
      var x = 170 + i * 240;
      T(g2, x + 60, Y0 + 28, b[0], { 'font-size': 16, 'text-anchor': 'middle', fill: C.ink });
      if (i) T(g2, x + 60, Y0 + 52, '別のモデル', { 'font-size': 16, 'text-anchor': 'middle', fill: C.ink });
      var r = el('rect', { x: x, width: 120, rx: 5, fill: i ? C.a : '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, g2);
      var t = T(g2, x + 60, Y0 - b[1] * SY + 38, b[1] + ' ドル', { 'font-size': 23, 'font-weight': 700, 'text-anchor': 'middle', fill: i ? '#fff' : C.a });
      return { r: r, t: t, h: b[1] * SY };
    });
    S.l2 = el('g', {}, g2);
    el('line', { x1: 110, x2: 620, y1: Y0 - 35 * SY, y2: Y0 - 35 * SY, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '7 6' }, S.l2);
    T(S.l2, 620, Y0 - 35 * SY - 10, '過去の最良 35', { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'end', fill: C.ink });
    S.p2 = TZ.panel(g2, PX, 150, '推定してから最適化', C.a, [['1つ目のモデルでは', 16], ['商品4だけが最適になる', 16], null, ['どちらのモデルも、', 16], ['過去の販売データに', 16], ['ぴったり合う', 16]]);
    TZ.note(g2, '論文の第3節の例から作図');

    // ===== scene 3: ranges =====
    var g3 = S.g[2], D = [['4', 30, 70], ['1・4', 33, 43], ['2・4', 36, 46], ['3・4', 19, 49], ['1・2・4', 35, 35], ['1・3・4', 12, 32], ['2・3・4', 25, 25], ['1・2・3・4', 14, 24]];
    var X = function (v) { return 180 + v * 6; };
    [0, 20, 40, 60].forEach(function (v) {
      el('line', { x1: X(v), x2: X(v), y1: 92, y2: 432, stroke: C.hair, 'stroke-width': 1 }, g3);
      T(g3, X(v), 456, String(v), { 'font-size': 15, 'text-anchor': 'middle', fill: C.muted });
    });
    T(g3, 166, 76, '並べる商品', { 'font-size': 15, 'text-anchor': 'end', fill: C.muted });
    T(g3, 620, 456, 'ドル', { 'font-size': 15, 'text-anchor': 'end', fill: C.muted });
    S.r3 = D.map(function (d, i) {
      var y = 112 + i * 42, g = el('g', {}, g3), c = i === 0 ? C.a : i === 2 ? C.b : '#8A94A3', s = i === 0 || i === 2;
      T(g, 166, y + 6, d[0], { 'font-size': 17, 'font-weight': s ? 650 : 400, 'text-anchor': 'end', fill: s ? c : C.ink });
      if (d[1] === d[2]) el('circle', { cx: X(d[1]), cy: y, r: 8, fill: c }, g);
      else el('rect', { x: X(d[1]), y: y - 9, width: X(d[2]) - X(d[1]), height: 18, rx: 9, fill: c }, g);
      if (s) T(g, X(d[2]) + 10, y + 6, '最悪 ' + d[1], { 'font-size': 16, 'font-weight': 600, fill: c });
      return g;
    });
    S.l3 = el('g', {}, g3);
    el('line', { x1: X(35), x2: X(35), y1: 88, y2: 432, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '7 6' }, S.l3);
    T(S.l3, X(35), 76, '過去の最良 35', { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'middle', fill: C.ink });
    S.p3 = TZ.panel(g3, PX, 150, '商品2と4を並べる', C.b, [['データに合うどの', 16], ['モデルでも 36 ドル以上', 16], null, ['棒はモデルによって', 16, C.muted], ['変わりうる範囲', 16, C.muted], ['丸は過去の品揃え', 16, C.muted]]);
    TZ.note(g3, '論文の第3節の例。右端は解説者の計算');

    // ===== scene 4 =====
    var g4 = S.g[3];
    S.r4 = [
      ['過去の品揃えが2つ', '商品 100 個まで', '30 秒未満', '候補を1つずつ調べる', C.b],
      ['過去の品揃えが入れ子', '商品 20 個、過去 20 組まで', '30 秒未満', '混合整数計画で解く', C.b],
      ['収益順の品揃えを', 'すべて見せてきた', '改善なし', '過去を必ず上回る品揃えはない', C.a]
    ].map(function (r, i) {
      var g = el('g', {}, g4), y = 130 + i * 118;
      T(g, 70, y - 6, r[0], { 'font-size': 18, 'font-weight': 600, fill: C.ink });
      T(g, 70, y + 22, r[1], { 'font-size': i === 2 ? 18 : 16, 'font-weight': i === 2 ? 600 : 400, fill: i === 2 ? C.ink : C.muted });
      T(g, 372, y + 4, r[2], { 'font-size': 32, 'font-weight': 700, fill: r[4] });
      T(g, 372, y + 34, r[3], { 'font-size': 16, fill: r[4] });
      el('line', { x1: 70, x2: 650, y1: y + 62, y2: y + 62, stroke: C.hair, 'stroke-width': 1.5 }, g);
      return g;
    });
    S.p4 = TZ.panel(g4, PX, 140, '候補を絞る条件', C.ink, [['安い商品を並べるなら、', 16], ['それを見せたときに', 16], ['必ず一緒に見せてきた', 16], ['高い商品も並べる', 16], null, ['この条件を満たす中に', 16, C.muted], ['最適な品揃えがある', 16, C.muted]]);
    TZ.note(g4, '定理1、系1、付録 A の合成データでの平均時間による');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['備えるもの', 'データに合う全モデル'], ['保証の対象', '1つの品揃えの最悪値']],
      venue: 'MANAGEMENT SCIENCE 2025', title: ['The Value of Robust Assortment Optimization', 'Under Ranking-Based Choice Models'], tsize: 30,
      sub: '順位型の選択モデルのもとでの、ロバスト品揃え最適化の価値', authors: ['Bradley Sturt'], url: 'doi.org/10.1287/mnsc.2021.04059'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.r1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.8 + i * 1.2, 1.5 + i * 1.2)); });
    S.p1.setAttribute('opacity', seg(t, 3.4, 4.2));
    S.b2.forEach(function (b, i) {
      var h = b.h * H.ease(seg(t, 8.8 + i * 1.9, 9.8 + i * 1.9));
      b.r.setAttribute('height', h); b.r.setAttribute('y', 400 - h); b.r.setAttribute('opacity', h > 0.5 ? 1 : 0);
      b.t.setAttribute('opacity', seg(t, 9.6 + i * 1.9, 10 + i * 1.9));
    });
    S.l2.setAttribute('opacity', seg(t, 11.8, 12.4)); S.p2.setAttribute('opacity', seg(t, 12.4, 13.2));
    S.r3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.7 + i * 0.3, 17.2 + i * 0.3)); });
    S.l3.setAttribute('opacity', seg(t, 19.2, 19.8)); S.p3.setAttribute('opacity', seg(t, 20, 20.8));
    S.r4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.7 + i * 1, 25.4 + i * 1)); });
    S.p4.setAttribute('opacity', seg(t, 27.8, 28.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 22 });
})();
