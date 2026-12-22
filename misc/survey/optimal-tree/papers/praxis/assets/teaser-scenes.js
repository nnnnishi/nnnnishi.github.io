// ---- shared helpers for the optimal-tree explainer teasers (Japanese-only pages) ----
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
  return { T: T, panel: panel, pairs: pairs, renderBars: renderBars, title: title, note: note, fades: fades, tree: tree };
})();
// =====================================================================
// teaser-scenes.js — Heile, McTavish, Babbar, Seltzer & Rudin, From Rashomon Theory to PRAXIS: Efficient
// Decision Tree Rashomon Sets (ICML 2026). Unofficial explainer.
// Scenes 1 and 3 are schematics with explainer-chosen toy values (labelled 模式図). Scenes 2 and 4 use
// Table 1 of the paper (lambda = 0.02, epsilon = 0.03, depth 5); "--" in the table = did not finish in
// 90 h / 200 GB.
// Colours: orange = exact enumeration (TreeFARMS, SORTeD) and RESPLIT, and their cost; blue = PRAXIS.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;
  var ASOFT = '#E9967A';

  var CAPTIONS = [
    { ja: '厳密な方法は探索を深さごとに広げてラショモン集合を列挙するので、<span class="A">特徴量と深さが増えると時間とメモリが指数的に増える</span>。', en: '' },
    { ja: '二値特徴量が 472 個の Churn では、SORTeD に約 34 時間かかり、TreeFARMS は 90 時間・200 GB の制限内に終わらなかった。', en: '' },
    { ja: 'PRAXIS は分岐の候補ごとに左右を代理アルゴリズムで補完し、<span class="B">その値が予算を超える分岐をその場で捨てる</span>。', en: '' },
    { ja: '論文の Table 1 の 24 データのすべてで PRAXIS が最も速く、Churn では SORTeD の約 3,500 分の 1 の時間で終わった。', en: '' },
    { ja: '計算時間はラショモン集合の大きさに比例し、厳密な集合と比べた 22 データで再現率は平均 0.98 を下回らなかった。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: exact enumeration grows level by level =====
    var g1 = S.g[0];
    var counts = [1, 6, 18, 42, 84];
    S.lv1 = counts.map(function (c, d) {
      var g = el('g', {}, g1), y = 120 + d * 78, w = Math.min(500, c * 14);
      var x0 = 340 - w / 2;
      T(g, 80, y + 5, '深さ ' + d, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
      for (var i = 0; i < c; i++) {
        var x = c === 1 ? 340 : x0 + i * (w / (c - 1));
        el('circle', { cx: x, cy: y, r: c > 40 ? 3.6 : 6, fill: C.a }, g);
      }
      return g;
    });
    S.p1 = TZ.panel(g1, PX, 130, 'TreeFARMS・SORTeD', C.a, [
      '最適な木を求めてから', 'ラショモン集合を列挙する', null,
      ['深さ 4・特徴量 20 個でも', 15, C.muted], ['木は約 8.4 × 10¹⁸ 本', 15, C.muted]]);
    TZ.note(g1, '模式図（点は探索する部分問題）');

    // ===== scene 2: Churn numbers (Table 1) =====
    var g2 = S.g[1];
    T(g2, 70, 70, 'Churn（5,000 行・二値特徴量 472 個、深さ 5）', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    var rows2 = [
      ['SORTeD', '123,776 秒（約 34 時間）', '22,013 MB', C.a],
      ['TreeFARMS', '90 時間・200 GB で終わらず', '', C.a],
      ['RESPLIT（近似）', '2,564 秒', '2,792 MB', ASOFT]
    ];
    S.r2 = rows2.map(function (r, i) {
      var g = el('g', {}, g2), y = 150 + i * 95;
      el('rect', { x: 70, y: y - 40, width: 560, height: 76, rx: 12, fill: '#fff', stroke: r[3], 'stroke-width': 2 }, g);
      T(g, 92, y - 8, r[0], { 'font-size': 16, fill: C.muted });
      T(g, 92, y + 22, r[1], { 'font-size': 24, 'font-weight': 650, fill: r[3] === ASOFT ? C.a : r[3] });
      if (r[2]) T(g, 610, y + 22, r[2], { 'font-size': 18, fill: C.ink, 'text-anchor': 'end' });
      return g;
    });
    S.p2 = TZ.panel(g2, PX, 130, '探索が重すぎる', C.a, [
      ['特徴量が多いほど', 15], ['厳密な方法は', 15], ['時間もメモリも足りない', 15], null,
      ['同じデータで PRAXIS は', 15, C.muted], ['34.84 秒・279 MB', 15, C.b, 650]]);
    TZ.note(g2, '論文 Table 1 の値（λ = 0.02、ε = 0.03）');

    // ===== scene 3: proxy-based pruning of splits (toy) =====
    var g3 = S.g[2];
    T(g3, 70, 70, 'ある部分問題で、特徴量ごとに分けたときの代理の値 P_L + P_R', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var vals = [31, 47, 35, 55, 43, 26], BUD = 40;
    var Y0 = 440, SC = 5.2;
    el('line', { x1: 90, x2: 610, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    S.bud3 = el('g', {}, g3);
    el('line', { x1: 90, x2: 610, y1: Y0 - BUD * SC, y2: Y0 - BUD * SC, stroke: C.a, 'stroke-width': 2.2, 'stroke-dasharray': '8 5' }, S.bud3);
    T(S.bud3, 610, Y0 - BUD * SC - 10, '予算 ε_abs = 40', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'end' });
    S.bars3 = vals.map(function (v, i) {
      var x = 115 + i * 82;
      var r = el('rect', { x: x, y: Y0, width: 52, height: 0, fill: C.gray }, g3);
      var lab = T(g3, x + 26, Y0 - v * SC - 10, String(v), { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
      T(g3, x + 26, Y0 + 24, 'x' + (i + 1), { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      var tag = T(g3, x + 26, Y0 + 48, v > BUD ? '捨てる' : '探索', { 'font-size': 14, 'font-weight': 650, fill: v > BUD ? C.muted : C.b, 'text-anchor': 'middle' });
      return { r: r, lab: lab, tag: tag, v: v, t0: 17.0 + i * 0.5 };
    });
    S.p3 = TZ.panel(g3, PX, 120, 'PRAXIS', C.b, [
      ['左右を代理アルゴリズムで', 15], ['補完した値が予算を', 15], ['超える分岐は捨てる', 15], null,
      ['残った分岐だけ左右を', 15, C.muted], ['再帰的に解く', 15, C.muted], null,
      ['代理：改良した', 15, C.muted], ['LicketySPLIT', 15, C.muted]]);
    TZ.note(g3, '模式図（数値は解説者が置いた例）');

    // ===== scene 4: runtimes on a log scale (Table 1) =====
    var g4 = S.g[3];
    T(g4, 70, 60, '計算時間（秒、対数目盛）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var LX0 = 200, LX1 = 640, lo = -2, hi = 6;
    function lx(v) { return LX0 + (Math.log10(v) - lo) / (hi - lo) * (LX1 - LX0); }
    [0.01, 1, 100, 10000, 1000000].forEach(function (v) {
      el('line', { x1: lx(v), x2: lx(v), y1: 82, y2: 452, stroke: C.hair }, g4);
      el('text', { x: lx(v), y: 474, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g4).textContent = v >= 10000 ? '10' + (v === 10000 ? '⁴' : '⁶') : String(v);
    });
    el('line', { x1: LX0, x2: LX0, y1: 82, y2: 452, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    var data = [
      ['Churn-472', 34.84, 2564.30, 123776.11],
      ['Electricity-264', 306.94, 7619.63, 114325.61],
      ['News-196', 596.47, 13544.76, 114514.40],
      ['Adult-209', 272.53, 5494.42, 56440.23],
      ['Bank-97', 2.43, 164.34, 1808.61],
      ['Compas-44', 0.09, 11.90, 7.23]
    ];
    var cols = [C.b, ASOFT, C.a];
    S.bars4 = [];
    data.forEach(function (d, i) {
      var y = 92 + i * 60;
      T(g4, LX0 - 10, y + 27, d[0], { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      for (var m = 0; m < 3; m++) {
        var by = y + m * 16;
        var rect = el('rect', { x: LX0, y: by, width: 0, height: 13, fill: cols[m] }, g4);
        S.bars4.push({ rect: rect, w: lx(d[m + 1]) - LX0, t0: 24.6 + i * 0.45 + m * 0.12 });
      }
    });
    S.leg4 = el('g', {}, g4);
    [['PRAXIS', C.b], ['RESPLIT', ASOFT], ['SORTeD', C.a]].forEach(function (l, i) {
      el('rect', { x: 300 + i * 120, y: 492, width: 16, height: 13, fill: l[1] }, S.leg4);
      T(S.leg4, 322 + i * 120, 504, l[0], { 'font-size': 14, fill: C.ink });
    });
    S.p4 = TZ.panel(g4, PX, 110, 'すべてで最速', C.b, [
      ['Table 1 の 24 データの', 15], ['どれでも PRAXIS が', 15], ['最も速い', 15], null,
      ['Churn：34.84 秒', 15, C.b, 650], ['SORTeD：123,776 秒', 15, C.a, 650], null,
      ['Higgs（1,100 万行）は', 15, C.muted], ['PRAXIS だけが終わった', 15, C.muted]]);
    TZ.note(g4, '論文 Table 1 の値から作図');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['Churn の計算時間', 'PRAXIS 35 秒・SORTeD 34 時間'], ['22 データの再現率', '平均 0.98 以上']],
      venue: 'ICML 2026', title: ['From Rashomon Theory to PRAXIS:', 'Efficient Decision Tree Rashomon Sets'], tsize: 30,
      sub: 'ラショモン集合の理論から PRAXIS へ', authors: ['Zakk Heile, Hayden McTavish, Varun Babbar, Margo Seltzer, Cynthia Rudin'], url: 'arxiv.org/abs/2606.00202'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.lv1.forEach(function (g, d) { g.setAttribute('opacity', seg(t, 0.6 + d * 0.9, 1.3 + d * 0.9)); });
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    S.r2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 9.0 + i * 1.2, 9.7 + i * 1.2)); });
    S.p2.setAttribute('opacity', seg(t, 12.6, 13.4));
    S.bud3.setAttribute('opacity', seg(t, 16.6, 17.2));
    S.bars3.forEach(function (b) {
      var k = seg(t, b.t0, b.t0 + 0.6), dec = seg(t, 20.5, 21.2);
      b.r.setAttribute('height', b.v * 5.2 * k);
      b.r.setAttribute('y', 440 - b.v * 5.2 * k);
      b.r.setAttribute('fill', b.v > 40 ? C.gray : H.mix(C.gray, C.b, dec));
      b.r.setAttribute('opacity', b.v > 40 ? 1 - 0.5 * dec : 1);
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.4, b.t0 + 0.8));
      b.tag.setAttribute('opacity', dec);
    });
    S.p3.setAttribute('opacity', seg(t, 21.0, 21.8));
    S.bars4.forEach(function (b) { b.rect.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.8)))); });
    S.leg4.setAttribute('opacity', seg(t, 24.4, 25.0));
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
