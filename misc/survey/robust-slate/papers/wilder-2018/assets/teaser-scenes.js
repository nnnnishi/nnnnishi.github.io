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
// teaser-scenes.js — Wilder, Equilibrium Computation and Robust Optimization in Zero Sum Games With
// Submodular Structure (AAAI 2018). Unofficial explainer. Scene 1 is a schematic; scene 2 counts the paths of a
// toy layered graph (2^L); scene 3 runs Frank–Wolfe (without smoothing noise) and swap rounding on toy numbers.
// Scene 4 shows figures stated in the text of the paper.
// Colours: orange = one weight per objective / compared methods; blue = EQUATOR.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '守る側が k 本の辺を選び、敵が経路を選ぶ。経路ごとに、守る側の目的関数が1つ決まる。', en: '' },
    { ja: '経路は指数個になりうる。そのとき、<span class="A">候補の関数ごとに重みを持つ解法</span>は計算できない。', en: '' },
    { ja: 'EQUATOR は<span class="B">要素ごとの選択確率</span>だけを変数にし、最悪の関数の勾配に沿って上げてから、件数を守る集合に丸める。', en: '' },
    { ja: '比較法が10時間で終わらない規模でも、<span class="B">EQUATOR</span> は解を求めた。', en: '' },
    { ja: '件数を守る保証は集合の確率分布に対するもので、1つの集合への保証では件数が増える。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  // scene 1 graph
  var N = { s: [100, 270], a: [230, 150], b: [230, 390], c: [380, 130], d: [380, 270], e: [380, 410], t1: [540, 190], t2: [540, 350] };
  var E = [['s', 'a'], ['s', 'b'], ['a', 'c'], ['a', 'd'], ['b', 'd'], ['b', 'e'], ['c', 't1'], ['d', 't1'], ['d', 't2'], ['e', 't2']];
  var PATHS = [[0, 2, 6], [0, 3, 7], [1, 5, 9], [1, 4, 8], [0, 3, 8]];
  var GUARD = [3, 9];

  // scene 3 toy: 6 items, 3 candidate objectives f_i(S) = 1 - prod(1 - p), k = 2
  var ITEMS = ['a', 'b', 'c', 'd', 'e', 'f'];
  var P = [[0.8, 0.1, 0.0], [0.7, 0.2, 0.1], [0.1, 0.6, 0.0], [0.0, 0.5, 0.2], [0.0, 0.1, 0.5], [0.1, 0.0, 0.4]];
  var KS = 20, KK = 2;
  function F(x, i) { return 1 - x.reduce(function (q, v, j) { return q * (1 - v * P[j][i]); }, 1); }
  function solve() {
    var x = [0, 0, 0, 0, 0, 0], xs = [x.slice()], worst = [], V = [];
    for (var l = 0; l < KS; l++) {
      var vals = [0, 1, 2].map(function (i) { return F(x, i); }), w = vals.indexOf(Math.min.apply(null, vals));
      var gr = x.map(function (v, j) { return P[j][w] * x.reduce(function (q, u, m) { return m === j ? q : q * (1 - u * P[m][w]); }, 1); });
      var top = gr.map(function (g, j) { return [g, j]; }).sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; }).slice(0, KK).map(function (r) { return r[1]; });
      top.forEach(function (j) { x[j] += 1 / KS; });
      xs.push(x.slice()); worst.push(w); V.push(top);
    }
    return { xs: xs, worst: worst, V: V };
  }
  function swapRound(V, rnd) {
    var c = V[0].slice(), b = 1;
    for (var l = 1; l < V.length; l++) {
      var v = V[l].slice();
      for (;;) {
        var ci = c.filter(function (j) { return v.indexOf(j) < 0; }), vi = v.filter(function (j) { return c.indexOf(j) < 0; });
        if (!ci.length) break;
        if (rnd() < b / (b + 1)) v[v.indexOf(vi[0])] = ci[0]; else c[c.indexOf(ci[0])] = vi[0];
      }
      b += 1;
    }
    return c.sort();
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    S.e1 = E.map(function (e) { return el('line', { x1: N[e[0]][0], y1: N[e[0]][1], x2: N[e[1]][0], y2: N[e[1]][1], stroke: C.gray, 'stroke-width': 3 }, g1); });
    S.k1 = GUARD.map(function (i) {
      var a = N[E[i][0]], b = N[E[i][1]];
      return el('rect', { x: (a[0] + b[0]) / 2 - 13, y: (a[1] + b[1]) / 2 - 13, width: 26, height: 26, rx: 5, fill: C.b }, g1);
    });
    Object.keys(N).forEach(function (k) {
      var isT = k[0] === 't', lab = k === 's' ? '出発点' : isT ? '標的' : '';
      el('circle', { cx: N[k][0], cy: N[k][1], r: k === 's' || isT ? 17 : 11, fill: isT ? C.ink : '#fff', stroke: C.ink, 'stroke-width': 2 }, g1);
      if (lab) T(g1, N[k][0], N[k][1] + 40, lab, { 'font-size': 15, 'text-anchor': 'middle', fill: C.muted });
    });
    S.p1 = TZ.panel(g1, PX, 140, 'ネットワークの警備', C.ink, [['青い四角：守る辺', 16, C.b, 600], ['（この図では k = 2）', 16, C.b], ['黒い線：敵の経路', 16, C.ink, 600], null, ['守る辺が経路の上に', 16, C.muted], ['あれば、敵を止められる', 16, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 70, 80, '2択の分岐が L 段あるグラフの、経路の数', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.r2 = [['L = 10', '1,024'], ['L = 20', '1,048,576'], ['L = 30', '1,073,741,824']].map(function (r, i) {
      var g = el('g', {}, g2), y = 170 + i * 110;
      T(g, 70, y, r[0], { 'font-size': 22, fill: C.muted });
      T(g, 600, y, r[1], { 'font-size': 34 + i * 10, 'font-weight': 700, 'text-anchor': 'end', fill: C.a });
      el('line', { x1: 70, x2: 600, y1: y + 26, y2: y + 26, stroke: C.hair, 'stroke-width': 1.5 }, g);
      return g;
    });
    S.p2 = TZ.panel(g2, PX, 140, '重みの数が多すぎる', C.a, [['Chen ら（2017）などは', 16], ['敵の重みを候補ごとに', 16], ['1つずつ更新する', 16], null, ['論文は、選択確率に対して', 16, C.b, 600], ['最悪の関数を返す手続き', 16, C.b, 600], ['（BRI）だけを使う', 16, C.b, 600]]);
    TZ.note(g2, '経路の数は解説者の計算（2 の L 乗）');

    // ===== scene 3 =====
    var g3 = S.g[2], sol = S.sol = solve(), rnd = H.rng(7);
    T(g3, 70, 74, '要素の選択確率 x（合計は k = 2 まで）', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    S.b3 = ITEMS.map(function (s, j) {
      el('rect', { x: 74 + j * 58, y: 100, width: 38, height: 170, rx: 4, fill: C.panel }, g3);
      T(g3, 93 + j * 58, 294, s, { 'font-size': 17, 'text-anchor': 'middle', fill: C.ink });
      return el('rect', { x: 74 + j * 58, y: 270, width: 38, height: 0, rx: 4, fill: C.b }, g3);
    });
    T(g3, 460, 124, '最悪の関数', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.w3 = [0, 1, 2].map(function (i) {
      var r = el('rect', { x: 460, y: 140 + i * 46, width: 130, height: 36, rx: 8, fill: '#fff', stroke: C.hair, 'stroke-width': 1.6 }, g3);
      T(g3, 525, 164 + i * 46, '候補 ' + (i + 1), { 'font-size': 16, 'text-anchor': 'middle', fill: C.ink });
      return r;
    });
    S.h3 = T(g3, 70, 350, '丸めて引いた集合（どれも 2 件）', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    S.c3 = [0, 1, 2, 3, 4, 5, 6, 7].map(function (n) {
      var g = el('g', {}, g3), x = 70 + (n % 4) * 134, y = 370 + Math.floor(n / 4) * 58;
      el('rect', { x: x, y: y, width: 118, height: 44, rx: 8, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, g);
      T(g, x + 59, y + 28, swapRound(sol.V, rnd).map(function (j) { return ITEMS[j]; }).join('　'), { 'font-size': 17, 'text-anchor': 'middle', fill: C.ink });
      return g;
    });
    S.p3 = TZ.panel(g3, PX, 140, 'EQUATOR', C.b, [['1. 今の x で最悪の関数を', 16], ['　 求める（BRI）', 16], ['2. その勾配が大きい k 個の', 16], ['　 確率を少し上げる', 16], ['3. 最後に集合へ丸める', 16], null, ['保証は (1−1/e)² 倍で、', 16, C.muted], ['集合の確率分布に対する', 16, C.muted], ['もの（定理2）', 16, C.muted]]);
    TZ.note(g3, '小さな数値例による模式図（平滑化の乱数は省略）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 300, 74, '比較法を打ち切った規模', { 'font-size': 16, 'font-weight': 600, fill: C.a });
    T(g4, 510, 74, 'EQUATOR が解いた規模', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    S.r4 = [
      ['警備（頂点の数）', '250', '1,000', ''],
      ['警備（出発点と標的）', '各 5', '各 20', '25秒未満'],
      ['予算配分（人工）', '500', '1,000', '30秒未満'],
      ['予算配分（Yahoo!）', '500', '1,000', '40秒未満']
    ].map(function (r, i) {
      var g = el('g', {}, g4), y = 140 + i * 88;
      T(g, 70, y, r[0], { 'font-size': 17, fill: C.ink });
      T(g, 300, y + 4, r[1], { 'font-size': 28, 'font-weight': 700, fill: C.a });
      T(g, 510, y + 4, r[2], { 'font-size': 28, 'font-weight': 700, fill: C.b });
      if (r[3]) T(g, 510, y + 30, r[3], { 'font-size': 15, fill: C.b });
      el('line', { x1: 70, x2: 670, y1: y + 44, y2: y + 44, stroke: C.hair, 'stroke-width': 1.5 }, g);
      return g;
    });
    S.p4 = TZ.panel(g4, PX + 25, 140, '比較法との値の差', C.ink, [['比較法が解けた規模では', 16], ['', 8], ['4〜8% 以内', 24, C.b, 700], null, ['比較法は SNARES と', 16, C.muted], ['ダブルオラクル法で、', 16, C.muted], ['10時間で打ち切った', 16, C.muted]]);
    TZ.note(g4, '論文の本文の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['集合の確率分布（件数を守る）', '(1−1/e)² 倍（定理2）'], ['1つの和集合（件数は増える）', '(1−1/e)² 倍（定理4）']],
      venue: 'AAAI 2018', title: ['Equilibrium Computation and Robust Optimization', 'in Zero Sum Games With Submodular Structure'], tsize: 28,
      sub: '劣モジュラ構造をもつゼロサムゲームの均衡計算とロバスト最適化', authors: ['Bryan Wilder'], url: 'arxiv.org/abs/1710.00996'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var on = t > 2.6 ? PATHS[Math.min(PATHS.length - 1, Math.floor((t - 2.6) / 1.0))] : [];
    S.e1.forEach(function (e, i) { var h = on.indexOf(i) >= 0; e.setAttribute('stroke', h ? C.ink : C.gray); e.setAttribute('stroke-width', h ? 5 : 3); });
    S.k1.forEach(function (r, i) { r.setAttribute('opacity', seg(t, 1 + i * 0.6, 1.6 + i * 0.6)); });
    S.p1.setAttribute('opacity', seg(t, 1.6, 2.4));
    S.r2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 9 + i * 0.9, 9.7 + i * 0.9)); });
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));
    var u = H.clamp((t - 17) / 3.2) * KS, l = Math.min(KS - 1, Math.floor(u)), fr = u - l;
    S.b3.forEach(function (r, j) {
      var v = S.sol.xs[l][j] + (S.sol.xs[l + 1][j] - S.sol.xs[l][j]) * fr;
      r.setAttribute('height', 170 * v); r.setAttribute('y', 270 - 170 * v);
    });
    S.w3.forEach(function (r, i) {
      var h = u > 0 && u < KS && S.sol.worst[l] === i;
      r.setAttribute('fill', h ? '#FCEBDF' : '#fff'); r.setAttribute('stroke', h ? C.a : C.hair);
    });
    S.h3.setAttribute('opacity', seg(t, 20.2, 20.6));
    S.c3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 20.4 + i * 0.15, 20.7 + i * 0.15)); });
    S.p3.setAttribute('opacity', seg(t, 16.8, 17.6));
    S.r4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.8 + i * 0.7, 25.4 + i * 0.7)); });
    S.p4.setAttribute('opacity', seg(t, 27.8, 28.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
