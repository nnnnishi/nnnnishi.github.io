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
    T(g, 480, 512, o.foot || '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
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
// teaser-scenes.js — Azevedo, Deng, Montiel Olea, Rao & Weyl, A/B Testing with Fat Tails
// (Journal of Political Economy 2020; read as the Aug 2019 working paper). Unofficial explainer.
// Scenes 1–3 are schematics (labelled 模式図): the allocation grid, the two densities (normal vs a
// Student t with 1.3 d.f., both rescaled) and the two production-function shapes. Scene 4 and the
// title card show values reported in the working paper (alpha = 1.31, 74.8%, t = 0.472, 17.05%).
// Colours: orange = "big data" few-large-tests / thin tails; blue = lean many-small-tests / fat tails.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '限られたユーザーを、<span class="A">少数の大きな実験</span>に使うか、<span class="B">多数の小さな実験</span>に使うか。', en: '' },
    { ja: 'アイデアの効果の分布の<span class="B">裾が厚い</span>と、まれな大当たりが改善の大半を生む。', en: '' },
    { ja: '裾の指数 α &lt; 3 なら実験の価値は少人数で急に立ち上がり、<span class="B">全部試すのが最適</span>になる。', en: '' },
    { ja: 'Bing の約1,450件の実験では <span class="B">α = 1.31</span>。より多くのアイデアを小さく試す方がよい。', en: '' },
    { ja: '実験資源の配分を、効果の分布の裾の厚さから決める。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: allocation =====
    var g1 = S.g[0];
    T(g1, 80, 110, '少数の大きな実験', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    T(g1, 80, 300, '多数の小さな実験', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    S.a1 = [];
    for (var i = 0; i < 12; i++) {
      var big = i < 2;
      S.a1.push({ r: el('rect', { x: 80 + i * 44, y: 130, width: 38, height: 110, rx: 5, fill: big ? C.a : '#fff', stroke: big ? 'none' : C.hair, 'stroke-width': 1.4 }, g1), i: i, row: 0 });
      S.a1.push({ r: el('rect', { x: 80 + i * 44, y: 320, width: 38, height: 110, rx: 5, fill: C.b, 'fill-opacity': 0.55 }, g1), i: i, row: 1 });
    }
    S.a1.forEach(function (a) { if (a.row === 0 && a.i < 2) { a.r.setAttribute('width', 38); } });
    T(g1, 80, 262, '2案に多くのユーザー、残りは試さない', { 'font-size': 14, fill: C.muted });
    T(g1, 80, 452, '12案すべてに少しずつ', { 'font-size': 14, fill: C.muted });
    S.p1 = TZ.panel(g1, PX + 20, 200, 'ユーザーの総数 N は一定', C.ink, [['採用は事後平均 > 0 で決める', 15], ['（有意性の検定ではない）', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: thin vs fat tails =====
    var g2 = S.g[1], X0 = 90, X1 = 600, Y0 = 420;
    function xs(v) { return X0 + (v + 6) / 12 * (X1 - X0); }
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    function curve(fn, k) {
      var d = '';
      for (var j = 0; j <= 240; j++) { var v = -6 + j * 12 / 240; d += (j ? 'L' : 'M') + xs(v).toFixed(1) + ' ' + (Y0 - k * fn(v)).toFixed(1); }
      return d;
    }
    function nrm(v) { return Math.exp(-v * v / 2) / Math.sqrt(2 * Math.PI); }
    function stud(v) { var a = 1.3; return Math.pow(1 + v * v / a, -(a + 1) / 2) * 0.33; }
    S.c2a = el('path', { d: curve(nrm, 600), fill: 'none', stroke: C.a, 'stroke-width': 3.5 }, g2);
    S.c2b = el('path', { d: curve(stud, 600), fill: 'none', stroke: C.b, 'stroke-width': 3.5 }, g2);
    var tail = 'M' + xs(3).toFixed(1) + ' ' + Y0;
    for (var j = 0; j <= 60; j++) { var v = 3 + j * 3 / 60; tail += 'L' + xs(v).toFixed(1) + ' ' + (Y0 - 600 * stud(v)).toFixed(1); }
    tail += 'L' + xs(6).toFixed(1) + ' ' + Y0 + 'Z';
    S.t2 = el('path', { d: tail, fill: C.b, 'fill-opacity': 0.3 }, g2);
    g2.insertBefore(S.t2, g2.firstChild);
    T(g2, xs(0), 150, '裾が薄い（正規）', { 'font-size': 15, fill: C.a, 'text-anchor': 'middle' });
    T(g2, xs(-4.6), Y0 - 30, '裾が厚い', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.l2 = T(g2, xs(4.5), Y0 - 60, 'まれな大当たり', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(g2, X1, Y0 + 28, 'アイデアの効果 →', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.p2 = TZ.panel(g2, PX + 20, 170, '裾の指数 α', C.b, [['P(効果 > δ) ≈ δ^(−α)', 16], null, ['α が小さいほど裾が厚い', 15], ['正規分布は α = ∞ に相当', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: production function =====
    var g3 = S.g[2], P0 = 90, P1 = 580, Q0 = 420, Q1 = 140;
    el('line', { x1: P0, x2: P1, y1: Q0, y2: Q0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: P0, x2: P0, y1: Q0, y2: Q1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, P1, Q0 + 28, 'ユーザー数 n', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g3, P0, Q1 - 24, '1つの実験の価値 f(n)', { 'font-size': 15, fill: C.muted });
    function fpath(fn) {
      var d = '';
      for (var j = 0; j <= 120; j++) { var u = j / 120; d += (j ? 'L' : 'M') + (P0 + u * (P1 - P0)).toFixed(1) + ' ' + (Q0 - (Q0 - Q1) * fn(u)).toFixed(1); }
      return d;
    }
    S.f3b = el('path', { d: fpath(function (u) { return 0.95 * Math.pow(u, 0.3); }), fill: 'none', stroke: C.b, 'stroke-width': 4, 'stroke-dasharray': 900, 'stroke-dashoffset': 900 }, g3);
    S.f3a = el('path', { d: fpath(function (u) { return 0.85 * Math.pow(u, 2.2) / (Math.pow(u, 2.2) + Math.pow(0.45, 2.2)) * 1.15; }), fill: 'none', stroke: C.a, 'stroke-width': 4, 'stroke-dasharray': 900, 'stroke-dashoffset': 900 }, g3);
    S.p3 = TZ.panel(g3, PX, 150, '小さな n での限界生産性', C.ink, [['≈ n^((α−3)/2)', 18, C.ink, 650], null, ['α < 3：凹、全部試す', 16, C.b, 600], ['α > 3：凸から始まる', 16, C.a, 600], ['　→ 少数に集中', 16, C.a, 600], null, ['大きな n では 1/n² で減る', 15, C.muted]]);
    TZ.note(g3, '模式図（定理2の形のみ）');

    // ===== scene 4: Bing results =====
    var g4 = S.g[3];
    T(g4, 80, 110, 'Bing の実験基盤（2013〜2016年、約1,450件）', { 'font-size': 16, fill: C.muted });
    S.big4 = T(g4, 80, 190, 'α = 1.31', { 'font-size': 52, 'font-weight': 650, fill: C.b });
    T(g4, 80, 225, 'セッション成功率、標準誤差 0.149', { 'font-size': 15, fill: C.muted });
    var rows = [['上位2%のアイデアが生んだ改善の割合', 74.8, '74.8%'], ['20%多く試したときの生産性の増加', 17.05, '+17.05%']];
    S.r4 = rows.map(function (r, i) {
      var y = 290 + i * 80;
      T(g4, 80, y, r[0], { 'font-size': 16, fill: C.ink });
      el('rect', { x: 80, y: y + 12, width: 400, height: 30, fill: C.panel }, g4);
      var rect = el('rect', { x: 80, y: y + 12, width: 0, height: 30, fill: C.b }, g4);
      var lab = T(g4, 490, y + 34, r[2], { 'font-size': 18, 'font-weight': 650, fill: C.b });
      return { rect: rect, lab: lab, w: 4 * r[1], i: i };
    });
    S.p4 = TZ.panel(g4, PX, 170, '最適な採用の閾値', C.b, [['t 統計量 0.472', 22, C.b, 650], null, ['5% 有意で採用する', 15, C.a], ['方針よりずっと低い', 15, C.a]]);
    TZ.note(g4, '作業論文版の値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['Bing の効果の分布の裾の指数', 'α = 1.31'], ['上位2%のアイデアの寄与', '過去の改善の74.8%']],
      venue: 'JOURNAL OF POLITICAL ECONOMY 2020', title: ['A/B Testing with Fat Tails'], tsize: 34,
      sub: '裾の厚い分布のもとでの A/B テスト',
      authors: ['Eduardo M. Azevedo, Alex Deng, José Luis Montiel Olea,', 'Justin Rao, E. Glen Weyl'], url: 'doi.org/10.1086/710607'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.a1.forEach(function (a) { a.r.setAttribute('opacity', seg(t, 0.6 + a.row * 1.8 + a.i * 0.08, 1.0 + a.row * 1.8 + a.i * 0.08)); });
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    S.c2a.setAttribute('opacity', seg(t, 8.6, 9.4));
    S.c2b.setAttribute('opacity', seg(t, 9.8, 10.6));
    S.t2.setAttribute('opacity', seg(t, 11.0, 11.8));
    S.l2.setAttribute('opacity', seg(t, 11.0, 11.8));
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.8));
    S.f3b.setAttribute('stroke-dashoffset', 900 * (1 - seg(t, 16.6, 18.6)));
    S.f3a.setAttribute('stroke-dashoffset', 900 * (1 - seg(t, 18.0, 20.0)));
    S.p3.setAttribute('opacity', seg(t, 19.6, 20.4));
    S.big4.setAttribute('opacity', seg(t, 24.6, 25.4));
    S.r4.forEach(function (r) {
      var u = seg(t, 26.0 + r.i * 1.2, 27.0 + r.i * 1.2);
      r.rect.setAttribute('width', r.w * u); r.lab.setAttribute('opacity', u);
    });
    S.p4.setAttribute('opacity', seg(t, 28.8, 29.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
