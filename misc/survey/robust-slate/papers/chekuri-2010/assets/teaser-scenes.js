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
// teaser-scenes.js — Chekuri, Vondrák & Zenklusen, Dependent Randomized Rounding via Exchange Properties (FOCS 2010).
// Unofficial explainer. All scenes are toy examples: scene 1 draws independent samples, scene 3 runs MergeBases on two
// 4-element sets, scenes 2 and 4 use 40 elements with x = 1/2 (scene 4 plots the exact Binomial(20, 1/2) law).
// Colours: orange = independent rounding / drawing one whole set; blue = swap rounding.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">要素ごとに独立に丸める</span>と、選ばれる件数が毎回変わり、「ちょうど 4 件」を守れない。', en: '' },
    { ja: '<span class="A">集合をまるごと1つ引けば</span>件数は守れるが、値が極端にばらつくことがある。', en: '' },
    { ja: '<span class="B">swap rounding</span> は2つの集合の食い違う要素を1組ずつ、重みに比例した確率でそろえる。', en: '' },
    { ja: '件数も各要素の確率も同じまま、<span class="B">値は平均の近くに集まる</span>。', en: '' },
    { ja: '定数個の目的関数なら、1つの集合ですべての目標をほぼ 1−1/e 倍まで満たせる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 25, 33, 40];
  var PX = 690;

  // scene 1: 8 elements, sum x = 4, independent draws
  var X1 = [0.9, 0.8, 0.6, 0.5, 0.4, 0.4, 0.2, 0.2], DR = (function () {
    var r = H.rng(11), out = [];
    for (var n = 0; n < 5; n++) out.push(X1.map(function (p) { return r() < p ? 1 : 0; }));
    return out;
  })();
  // scene 3: MergeBases on B1 (0.6) and B2 (0.4)
  var B1 = ['a', 'b', 'c', 'd'], B2 = ['a', 'e', 'f', 'g'], COIN = [1, 0, 1];   // 1: B2 takes i from B1, 0: B1 takes j from B2
  var ST = (function () {
    var u = B1.slice(), v = B2.slice(), out = [[u.slice(), v.slice()]];
    COIN.forEach(function (c, k) { if (c) v[k + 1] = u[k + 1]; else u[k + 1] = v[k + 1]; out.push([u.slice(), v.slice()]); });
    return out;
  })();
  // scene 4: Binomial(20, 1/2)
  var PMF = (function () { var p = [Math.pow(0.5, 20)]; for (var k = 1; k <= 20; k++) p.push(p[k - 1] * (21 - k) / k); return p; })();

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 66, '小数の解 x（合計はちょうど 4）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    X1.forEach(function (p, i) {
      el('rect', { x: 74 + i * 56, y: 84, width: 40, height: 100, rx: 4, fill: C.panel }, g1);
      el('rect', { x: 74 + i * 56, y: 184 - 100 * p, width: 40, height: 100 * p, rx: 4, fill: C.muted }, g1);
      T(g1, 94 + i * 56, 206, p.toFixed(1), { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
    });
    T(g1, 70, 246, '独立に丸めた 5 回の結果', { 'font-size': 17, 'font-weight': 600, fill: C.a });
    S.d1 = DR.map(function (d, n) {
      var g = el('g', {}, g1), y = 264 + n * 44, c = d.reduce(function (a, b) { return a + b; }, 0);
      d.forEach(function (v, i) { el('rect', { x: 78 + i * 56, y: y, width: 32, height: 32, rx: 5, fill: v ? C.a : '#fff', stroke: v ? C.a : C.hair, 'stroke-width': 1.6 }, g); });
      T(g, 540, y + 23, c + ' 件' + (c === 4 ? '' : '（違反）'), { 'font-size': 18, 'font-weight': 650, fill: c === 4 ? C.ink : C.a });
      return g;
    });
    S.p1 = TZ.panel(g1, PX, 140, '独立な丸め', C.a, [['要素 i を確率 xᵢ で選ぶ', 16], null, ['線形関数の値は平均の', 16], ['近くに集まるが、件数を', 16], ['守れない', 16], null, ['画面の枠のように', 16, C.muted], ['破れない制約には', 16, C.muted], ['使えない', 16, C.muted]]);
    TZ.note(g1, '小さな数値例による模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 70, 66, '40 個の要素がどれも x = 1/2 で、20 件を選ぶ例', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.s2 = [['前半の 20 個', 0], ['後半の 20 個', 1]].map(function (r, k) {
      var g = el('g', {}, g2), y0 = 96 + k * 104;
      for (var i = 0; i < 40; i++) {
        var on = (i < 20) === (k === 0);
        el('rect', { x: 74 + (i % 20) * 25, y: y0 + Math.floor(i / 20) * 25, width: 20, height: 20, rx: 3, fill: on ? C.a : '#fff', stroke: on ? C.a : C.hair, 'stroke-width': 1.4 }, g);
      }
      T(g, 74, y0 + 72, '確率 1/2 で' + r[0] + 'をすべて選ぶ', { 'font-size': 16, fill: C.ink });
      return g;
    });
    var bx = function (v) { return 90 + v / 20 * 460; };
    el('line', { x1: 74, x2: 580, y1: 450, y2: 450, stroke: C.ink, 'stroke-width': 1.6 }, g2);
    [0, 10, 20].forEach(function (v) { T(g2, bx(v), 472, String(v), { 'font-size': 15, 'text-anchor': 'middle', fill: C.muted }); });
    T(g2, 74, 326, '前半から選ばれた件数の分布', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.b2 = [0, 20].map(function (v) { return { b: el('rect', { x: bx(v) - 9, y: 450, width: 18, height: 0, fill: C.a }, g2), l: T(g2, bx(v) + (v ? -16 : 16), 364, '1/2', { 'font-size': 17, 'font-weight': 650, 'text-anchor': v ? 'end' : 'start', fill: C.a }) }; });
    S.p2 = TZ.panel(g2, PX, 140, 'まるごと1つ引く', C.a, [['x を集合の加重平均で', 16], ['表し、重みの確率で', 16], ['1つを選ぶ', 16], null, ['件数は守れるが、値は', 16], ['0 か 20 で、平均の 10', 16], ['には決してならない', 16]]);
    TZ.note(g2, '小さな数値例による模式図');

    // ===== scene 3 =====
    var g3 = S.g[2], cx = function (i) { return 250 + i * 92; };
    S.hl = el('rect', { y: 100, width: 76, height: 230, rx: 14, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, g3);
    T(g3, 70, 160, 'B₁（重み 0.6）', { 'font-size': 18, 'font-weight': 600, fill: C.ink });
    T(g3, 70, 280, 'B₂（重み 0.4）', { 'font-size': 18, 'font-weight': 600, fill: C.ink });
    S.c3 = ST.map(function (s) {
      return s.map(function (row, r) {
        return row.map(function (ch, i) {
          var g = el('g', {}, g3), same = s[0][i] === s[1][i];
          el('circle', { cx: cx(i), cy: r ? 274 : 154, r: 28, fill: same ? C.b : '#fff', stroke: same ? C.b : C.muted, 'stroke-width': 2.4 }, g);
          T(g, cx(i), (r ? 274 : 154) + 8, ch, { 'font-size': 23, 'font-weight': 650, 'text-anchor': 'middle', fill: same ? '#fff' : C.ink });
          return g;
        });
      });
    });
    S.a3 = COIN.map(function (c, k) {
      var u = ST[k][0][k + 1], v = ST[k][1][k + 1];
      return T(g3, 70, 390, c ? '確率 0.6 の側：B₂ の ' + v + ' を ' + u + ' に替える' : '確率 0.4 の側：B₁ の ' + u + ' を ' + v + ' に替える', { 'font-size': 20, 'font-weight': 650, fill: C.b });
    });
    S.e3 = T(g3, 70, 390, '2つがそろい、集合は { ' + ST[3][0].join(', ') + ' } になった', { 'font-size': 20, 'font-weight': 650, fill: C.b });
    T(g3, 70, 430, 'B₁ の要素は確率 0.6、B₂ の要素は確率 0.4 で残る（a は必ず残る）', { 'font-size': 16, fill: C.muted });
    S.p3 = TZ.panel(g3, PX, 130, '2つの集合の併合', C.b, [['・どちらの集合も途中で', 16], ['　 制約を破らない', 16], ['・各要素が残る確率は', 16], ['　 小数の解と同じ', 16], null, ['入れ替えの相手が必ず', 16, C.muted], ['見つかるのは、マトロイド', 16, C.muted], ['の交換性による', 16, C.muted]]);
    TZ.note(g3, '4 件の集合どうしの例による模式図');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 66, '前半の 20 個から選ばれた件数の分布（場面2と同じ例）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    el('line', { x1: 74, x2: 580, y1: 420, y2: 420, stroke: C.ink, 'stroke-width': 1.6 }, g4);
    [0, 5, 10, 15, 20].forEach(function (v) { T(g4, bx(v), 444, String(v), { 'font-size': 15, 'text-anchor': 'middle', fill: C.muted }); });
    var Y4 = 600;
    S.o4 = [0, 20].map(function (v) { return el('rect', { x: bx(v) - 9, y: 420 - 0.5 * Y4, width: 18, height: 0.5 * Y4, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, g4); });
    T(g4, bx(0) + 18, 146, 'まるごと1つ引く', { 'font-size': 16, 'font-weight': 600, fill: C.a });
    S.b4 = PMF.map(function (p, v) { return { b: el('rect', { x: bx(v) - 9, y: 420, width: 18, height: 0, fill: C.b }, g4), h: p * Y4 }; });
    S.l4 = T(g4, bx(10), 300, 'swap rounding', { 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle', fill: C.b });
    T(g4, bx(10), 474, 'どちらも 20 件ちょうどを選び、各要素の確率は 1/2', { 'font-size': 16, 'text-anchor': 'middle', fill: C.muted });
    S.p4 = TZ.panel(g4, PX, 140, '論文の保証', C.b, [['線形関数', 16, C.ink, 600], ['上下とも、外れる確率が', 16], ['指数的に小さい', 16], null, ['単調な劣モジュラ関数', 16, C.ink, 600], ['出発点の値 μ₀ の (1−δ) 倍', 16], ['以下になる確率は', 16], ['e^(−μ₀δ²/8) 以下', 18, C.b, 650]]);
    TZ.note(g4, '分布は解説者が計算した（二項分布）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['丸めた集合', '制約も選ぶ確率も守る'], ['目的関数が定数個', '1つの集合で 1−1/e−ε 倍']],
      venue: 'FOCS 2010', title: ['Dependent Randomized Rounding via', 'Exchange Properties of Combinatorial Structures'], tsize: 30,
      sub: '組合せ構造の交換性を使う、従属な確率的丸め', authors: ['Chandra Chekuri, Jan Vondrák, Rico Zenklusen'], url: 'doi.org/10.1109/FOCS.2010.60'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.d1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 1.4 + i * 0.7, 1.8 + i * 0.7)); });
    S.p1.setAttribute('opacity', seg(t, 1, 1.8));
    S.s2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.8 + i * 0.9, 9.4 + i * 0.9)); });
    S.b2.forEach(function (r, i) {
      var h = 90 * seg(t, 11 + i * 0.4, 11.8 + i * 0.4);
      r.b.setAttribute('height', h); r.b.setAttribute('y', 450 - h); r.l.setAttribute('opacity', seg(t, 11.5 + i * 0.4, 12 + i * 0.4));
    });
    S.p2.setAttribute('opacity', seg(t, 9.4, 10.2));
    // scene 3: three exchanges, 2 s each
    var u = H.clamp((t - 17.2) / 6) * 3, k = Math.min(2, Math.floor(u)), f = u - k, done = u >= 3 ? 1 : 0, sw = done ? 1 : seg(f, 0.45, 0.65);
    ST.forEach(function (_, n) {
      var o = n === k ? 1 - sw : n === k + 1 ? sw : 0;
      S.c3[n].forEach(function (row, r) { row.forEach(function (g, i) { g.setAttribute('opacity', o); }); });
    });
    S.hl.setAttribute('x', cx3(done ? 2 : k)); S.hl.setAttribute('opacity', done ? 1 - seg(t, 23.2, 23.6) : seg(t, 16.8, 17.2));
    S.a3.forEach(function (g, n) { g.setAttribute('opacity', n === k && !done ? seg(f, 0.3, 0.45) : 0); });
    S.e3.setAttribute('opacity', done ? seg(t, 23.2, 23.6) : 0);
    S.p3.setAttribute('opacity', seg(t, 16.6, 17.4));
    // scene 4
    S.b4.forEach(function (r) { var h = r.h * seg(t, 26.4, 28); r.b.setAttribute('height', h); r.b.setAttribute('y', 420 - h); });
    S.l4.setAttribute('opacity', seg(t, 27.6, 28.2));
    S.p4.setAttribute('opacity', seg(t, 27.4, 28.2));
  }
  function cx3(k) { return 250 + (k + 1) * 92 - 38; }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
