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
// teaser-scenes.js — Chen, Lin, Tan, Zhao & Zhou, Robust Influence Maximization (KDD 2016).
// Unofficial explainer. Scene 1 is a schematic; scene 2 evaluates the paper's Example 1 with k = 1, t = 12;
// scene 3 runs LUGreedy on a toy two-layer graph computed below; scene 4 shows numbers printed in the paper.
// Colours: orange = damage from uncertainty and uniform sampling; blue = LUGreedy and cascade sampling.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T, PX = 690;

  var CAPTIONS = [
    { ja: '影響の伝わる確率は推定値で、<span class="A">真の値は区間のどこかにある</span>としかわからない。', en: '' },
    { ja: '区間が広いほど、最悪の場合に得られる影響は<span class="A">最善の選び方から離れていく</span>。', en: '' },
    { ja: '<span class="B">LUGreedy</span> は区間の下端と上端で種を選び、下端で影響が大きいほうを返す。', en: '' },
    { ja: '<span class="B">影響の伝わり方に沿って</span>辺を調べると、少ない標本で保証が上がる。', en: '' },
    { ja: '件数を増やさない1つの集合に、解から計算できる保証がつく。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 25, 33, 40];

  // scene 1: nodes and directed edges with intervals
  var N1 = [[110, 250], [260, 130], [270, 350], [430, 90], [440, 240], [430, 420], [610, 170], [610, 340]];
  var E1 = [[0, 1, .1, .4], [0, 2, .3, .6], [1, 3, .2, .3], [1, 4, .1, .5], [2, 4, .2, .6], [2, 5, .4, .5], [4, 6, .1, .3], [4, 7, .3, .7]];

  // scene 2: Example 1, k = 1, t = 12, p = 0.5 +- W/2
  var TL = 12, P2 = 0.5;

  // scene 3: toy two-layer graph. sigma(S) = |S| + sum_u (1 - prod(1 - p))
  var CAND = [
    { n: 'a', u: [0, 1, 2, 3, 4, 5], l: .4, r: .5 },
    { n: 'b', u: [6, 7, 8, 9, 10, 11, 12, 13, 14, 15], l: .1, r: .9 },
    { n: 'c', u: [16, 17, 18, 19, 20], l: .5, r: .6 },
    { n: 'd', u: [6, 7, 8, 9, 10, 11, 12, 13], l: .2, r: .7 }
  ];
  function sigma(S, e) {
    var q = {}; S.forEach(function (i) { CAND[i].u.forEach(function (u) { q[u] = (q[u] == null ? 1 : q[u]) * (1 - CAND[i][e]); }); });
    return S.length + Object.keys(q).reduce(function (s, u) { return s + 1 - q[u]; }, 0);
  }
  function greedy(e) {
    var S = [];
    while (S.length < 2) {
      var b = -1, bv = -1;
      CAND.forEach(function (_, i) { if (S.indexOf(i) < 0) { var v = sigma(S.concat(i), e); if (v > bv + 1e-12) { bv = v; b = i; } } });
      S.push(b);
    }
    return S;
  }
  var GL = greedy('l'), GU = greedy('r'), VL = sigma(GL, 'l'), VU = sigma(GU, 'l'), TOP = sigma(GU, 'r'), ALPHA = Math.max(VL, VU) / TOP;
  function nm(S) { return '{' + S.slice().sort().map(function (i) { return CAND[i].n; }).join(', ') + '}'; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    S.e1 = E1.map(function (e) {
      var a = N1[e[0]], b = N1[e[1]];
      return { w: el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: C.a, 'stroke-width': 3, 'stroke-opacity': 0.55, 'stroke-linecap': 'round' }, g1), l: e[2], r: e[3] };
    });
    S.l1 = E1.map(function (e) {
      var a = N1[e[0]], b = N1[e[1]], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, g = el('g', {}, g1);
      el('rect', { x: x - 38, y: y - 14, width: 76, height: 27, rx: 6, fill: '#fff', stroke: C.hair }, g);
      T(g, x, y + 5, e[2].toFixed(1) + '〜' + e[3].toFixed(1), { 'font-size': 15, 'font-weight': 600, 'text-anchor': 'middle', fill: C.a });
      return g;
    });
    N1.forEach(function (p, i) { el('circle', { cx: p[0], cy: p[1], r: i ? 17 : 22, fill: i ? '#fff' : C.b, stroke: i ? C.ink : C.b, 'stroke-width': 2 }, g1); });
    T(g1, 110, 300, '種', { 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle', fill: C.b });
    S.p1 = TZ.panel(g1, PX, 140, '影響最大化', C.ink, [['最初に働きかける k 人', 16], ['（種）を選び、影響が', 16], ['届く人数を増やす', 16], null, ['辺の確率は過去の記録', 16, C.a, 600], ['から推定するので、', 16, C.a, 600], ['区間でしかわからない', 16, C.a, 600]]);
    TZ.note(g1, '模式図（数値は架空）');

    // ===== scene 2 =====
    var g2 = S.g[1];
    S.s2 = [[190, C.b, '選んだ種'], [480, C.a, '選ばなかった種']].map(function (s, k) {
      var leaves = [], cx = s[0], cy = 190;
      T(g2, cx, 62, s[2], { 'font-size': 18, 'font-weight': 650, 'text-anchor': 'middle', fill: s[1] });
      for (var i = 0; i < TL; i++) {
        var th = 2 * Math.PI * i / TL - Math.PI / 2, x = cx + 92 * Math.cos(th), y = cy + 92 * Math.sin(th);
        var ln = el('line', { x1: cx, y1: cy, x2: x, y2: y, stroke: s[1], 'stroke-width': 2 }, g2);
        el('circle', { cx: x, cy: y, r: 13, fill: '#fff', stroke: s[1], 'stroke-width': 1.6 }, g2);
        leaves.push({ ln: ln, c: el('circle', { cx: x, cy: y, r: 13, fill: s[1] }, g2) });
      }
      el('circle', { cx: cx, cy: cy, r: 20, fill: k ? '#fff' : s[1], stroke: s[1], 'stroke-width': 3 }, g2);
      var a = T(g2, cx, 330, '', { 'font-size': 16, 'text-anchor': 'middle', fill: C.muted });
      var b = T(g2, cx, 362, '', { 'font-size': 20, 'font-weight': 650, 'text-anchor': 'middle', fill: s[1] });
      return { leaves: leaves, a: a.firstChild, b: b.firstChild };
    });
    T(g2, 90, 432, '最悪の比', { 'font-size': 18, 'font-weight': 600, fill: C.ink });
    el('rect', { x: 190, y: 410, width: 340, height: 32, rx: 4, fill: C.panel }, g2);
    S.b2 = el('rect', { x: 190, y: 410, width: 340, height: 32, rx: 4, fill: C.ink }, g2);
    S.n2 = el('text', { x: 546, y: 436, 'font-size': 26, 'font-weight': 700, fill: C.ink }, g2);
    S.p2 = TZ.panel(g2, PX, 130, '論文の例（星が2つ）', C.ink, [['どちらの星も同じ形で、', 16], ['選ぶ前は区別できない', 16], null, ['選んだ側が下端、', 16, C.a, 600], ['もう一方が上端のとき', 16, C.a, 600], ['比が最も小さくなる', 16, C.a, 600]]);
    S.w2 = el('text', { x: PX, y: 380, 'font-size': 20, 'font-weight': 650, fill: C.a }, g2);
    TZ.note(g2, '論文の例1 の式を k = 1、t = 12 で計算');

    // ===== scene 3 =====
    var g3 = S.g[2], X = function (v) { return 130 + v * 50; };
    T(g3, 90, 62, '候補ごとの影響の範囲（下端の確率 〜 上端の確率）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.r3 = CAND.map(function (c, i) {
      var y = 98 + i * 46, lo = X(sigma([i], 'l')), hi = X(sigma([i], 'r'));
      T(g3, 100, y + 6, c.n, { 'font-size': 20, 'font-weight': 650, 'text-anchor': 'middle', fill: C.ink });
      el('line', { x1: lo, x2: hi, y1: y, y2: y, stroke: C.gray, 'stroke-width': 10, 'stroke-linecap': 'round' }, g3);
      var a = el('circle', { cx: lo, cy: y, r: 11, fill: '#fff', stroke: C.b, 'stroke-width': 2.5 }, g3);
      var b = el('circle', { cx: hi, cy: y, r: 11, fill: '#fff', stroke: C.a, 'stroke-width': 2.5 }, g3);
      return { a: a, b: b, ia: GL.indexOf(i) >= 0, ib: GU.indexOf(i) >= 0 };
    });
    var X3 = function (v) { return 270 + v * 24; };
    S.b3 = [['下端で選んだ ' + nm(GL), VL, C.b, '下端での影響 '], ['上端で選んだ ' + nm(GU), VU, C.b, '下端での影響 '], ['上端で選んだ ' + nm(GU), TOP, C.a, '上端での影響 ']].map(function (r, i) {
      var y = 306 + i * 54;
      T(g3, 258, y + 24, r[0], { 'font-size': 16, 'text-anchor': 'end', fill: C.ink });
      var b = el('rect', { x: X3(0), y: y, width: 0, height: 36, rx: 4, fill: r[2], opacity: i === 1 ? 0.45 : 1 }, g3);
      var l = i < 2 ? T(g3, X3(r[1]) + 10, y + 25, r[3] + r[1].toFixed(1), { 'font-size': 16, 'font-weight': 650, fill: r[2] })
        : T(g3, X3(r[1]) - 12, y + 25, r[3] + r[1].toFixed(1), { 'font-size': 16, 'font-weight': 650, fill: '#fff', 'text-anchor': 'end' });
      return { b: b, l: l, w: X3(r[1]) - X3(0) };
    });
    S.k3 = el('rect', { x: 80, y: 299, width: 580, height: 50, rx: 8, fill: 'none', stroke: C.b, 'stroke-width': 2.5 }, g3);
    S.t3 = T(g3, 90, 500, 'α ＝ ' + Math.max(VL, VU).toFixed(1) + ' ÷ ' + TOP.toFixed(1) + ' ≈ ' + ALPHA.toFixed(2), { 'font-size': 22, 'font-weight': 700, fill: C.ink });
    S.p3 = TZ.panel(g3, PX, 130, 'LUGreedy（k = 2）', C.b, [['1. 下端の確率で貪欲法', 16], ['2. 上端の確率で貪欲法', 16], ['3. 下端で比べて', 16], ['　 大きいほうを返す', 16], null, ['返した集合の最悪の比は', 16, C.b, 600], ['α(1−1/e) 以上になる', 16, C.b, 600]]);
    TZ.note(g3, '小さな数値例による模式図');

    // ===== scene 4 =====
    var g4 = S.g[3], X4 = function (v) { return 90 + v / 80000 * 540; };
    T(g4, 90, 80, 'α が 0.8 に届くまでの、1辺あたりの平均の標本数', { 'font-size': 18, 'font-weight': 600, fill: C.ink });
    S.b4 = [['一様に調べる（US-RIM）', 77318, '77,318', C.a], ['伝わり方に沿って調べる（ICS-RIM）', 33033, '33,033', C.b]].map(function (r, i) {
      var y = 150 + i * 120;
      T(g4, 90, y - 12, r[0], { 'font-size': 17, 'font-weight': 600, fill: r[3] });
      var b = el('rect', { x: 90, y: y, width: 0, height: 56, rx: 4, fill: r[3] }, g4);
      var l = T(g4, X4(r[1]) - 14, y + 37, r[2], { 'font-size': 25, 'font-weight': 700, 'text-anchor': 'end', fill: '#fff' });
      return { b: b, l: l, w: X4(r[1]) - 90 };
    });
    S.o4 = el('g', {}, g4);
    T(S.o4, 90, 378, '種から直接出る辺だけを調べる（OES-RIM）', { 'font-size': 17, 'font-weight': 600, fill: C.muted });
    T(S.o4, 90, 412, 'α は 0.118 のままで、0.8 に届かない', { 'font-size': 19, 'font-weight': 650, fill: C.ink });
    S.p4 = TZ.panel(g4, PX, 140, '追加の標本', C.ink, [['データ：Flixster', 16], ['（Topic 8）、k = 50', 16], null, ['1辺あたり平均 318 回', 16], ['の観測では、区間の幅は', 16], ['平均 0.293、α は', 16], ['約 0.04 だった', 16, C.a, 600]]);
    TZ.note(g4, '論文の本文の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['k 個の1つの集合への保証', '最悪の比 ≥ α(1−1/e)'], ['α の決まり方', '解と区間の両端から計算']],
      venue: 'KDD 2016', title: ['Robust Influence Maximization'], tsize: 36,
      sub: '確率の不確実さに備える影響最大化', authors: ['Wei Chen, Tian Lin, Zihan Tan, Mingfei Zhao, Xuren Zhou'], url: 'doi.org/10.1145/2939672.2939745'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1: edge widths swing inside their intervals
    S.e1.forEach(function (e, i) {
      var q = 0.5 + 0.5 * Math.sin(t * 1.5 + i * 1.9), v = e.l + (e.r - e.l) * q;
      e.w.setAttribute('stroke-width', 2 + v * 22);
    });
    S.l1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 1.4 + i * 0.2, 1.9 + i * 0.2)); });
    S.p1.setAttribute('opacity', seg(t, 1, 1.8));
    // scene 2: the interval widens
    var W = 0.8 * seg(t, 9.6, 14.2), lo = P2 - W / 2, hi = P2 + W / 2, va = 1 + TL * lo, vb = 1 + TL * hi;
    [[lo, va, '下端'], [hi, vb, '上端']].forEach(function (q, k) {
      S.s2[k].leaves.forEach(function (o) { o.c.setAttribute('opacity', q[0]); o.ln.setAttribute('stroke-width', 1 + 6 * q[0]); });
      S.s2[k].a.textContent = '辺の確率：' + q[2] + ' ' + q[0].toFixed(2);
      S.s2[k].b.textContent = '影響 ' + q[1].toFixed(1);
    });
    S.b2.setAttribute('width', 340 * va / vb); S.n2.textContent = (va / vb).toFixed(2);
    S.w2.textContent = '区間の幅 ' + W.toFixed(2);
    S.p2.setAttribute('opacity', seg(t, 8.8, 9.6));
    // scene 3
    S.r3.forEach(function (r) {
      r.a.setAttribute('fill', H.mix('#FFFFFF', C.b, r.ia ? seg(t, 17.6, 18.2) : 0));
      r.b.setAttribute('fill', H.mix('#FFFFFF', C.a, r.ib ? seg(t, 18.8, 19.4) : 0));
    });
    S.b3.forEach(function (r, i) {
      var a = [20, 20.5, 22.2][i];
      r.b.setAttribute('width', r.w * seg(t, a, a + 0.7)); r.l.setAttribute('opacity', seg(t, a + 0.4, a + 0.8));
    });
    S.k3.setAttribute('opacity', seg(t, 21.3, 21.8));
    S.t3.setAttribute('opacity', seg(t, 22.9, 23.4));
    S.p3.setAttribute('opacity', seg(t, 16.8, 17.6));
    // scene 4
    S.b4.forEach(function (r, i) {
      r.b.setAttribute('width', r.w * seg(t, 26 + i * 1.1, 26.9 + i * 1.1));
      r.l.setAttribute('opacity', seg(t, 26.7 + i * 1.1, 27.2 + i * 1.1));
    });
    S.o4.setAttribute('opacity', seg(t, 28.4, 29));
    S.p4.setAttribute('opacity', seg(t, 25.8, 26.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
