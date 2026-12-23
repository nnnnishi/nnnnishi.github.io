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
// teaser-scenes.js — Orlin, Schulz & Udwani, Robust monotone submodular function maximization (Math. Prog. 2018).
// Unofficial explainer. Scenes 1 and 3 are toy examples computed below (scene 3 runs Algorithm 5 with m = 2);
// scene 2 is the paper's example with k = 5; scene 4 shows ratios printed in the paper.
// Colours: orange = standard greedy and what is lost; blue = robust sets and the paper's algorithms.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '選んだ k 件のうち τ 件があとから失われることがある。最悪の τ 件が消えても値を保ちたい。', en: '' },
    { ja: '<span class="A">貪欲法</span>では最初の要素に価値が集まり、それを失うと何も残らない場合がある。', en: '' },
    { ja: '論文は<span class="B">最初の2件 a と b のどちらが失われても値が残る</span>ように組で足し、残りを貪欲法で埋める。', en: '' },
    { ja: '1件の削除なら、<span class="B">件数を増やさずに</span>限界の 1−1/e に近づける。', en: '' },
    { ja: '保証は件数を増やさない1つの集合に対して成り立つ。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 25, 33, 40];
  var PX = 690;

  // scene 1: sensors (x, y, r) over a dot grid; the big one is lost
  var SEN = [[250, 215, 118], [165, 330, 62], [430, 150, 74], [345, 330, 70], [120, 130, 60]], LOST = 0, DOT = [];
  for (var y = 80; y <= 400; y += 32) for (var x = 70; x <= 550; x += 32) DOT.push([x, y]);
  function cover(d, skip) { return SEN.some(function (s, i) { return i !== skip && Math.hypot(d[0] - s[0], d[1] - s[1]) <= s[2]; }); }
  var FULL = DOT.filter(function (d) { return cover(d, -1); }).length, LEFT = DOT.filter(function (d) { return cover(d, LOST); }).length;

  // scene 3: Algorithm 5 (tau = 1, m = 2, k = 8) on f(S) = sum_z w_z (1 - prod(1 - p))
  var P = [[.90, 0, 0], [0, .85, 0], [.70, 0, 0], [0, .65, .05], [0, 0, .70], [.50, 0, .10], [0, .40, 0], [0, 0, .20], [.10, .10, .15], [0, 0, .25]];
  var WT = [.40, .35, .25], NM = 'abcdefghij', K = 8, M = 2;
  function f(S) { return WT.reduce(function (q, w, z) { return q + w * (1 - S.reduce(function (r, j) { return r * (1 - P[j][z]); }, 1)); }, 0); }
  function minus(S, a) { return S.filter(function (j) { return j !== a; }); }
  function worst(S) {
    var v = S.map(function (j) { return f(minus(S, j)); }), m = Math.min.apply(null, v);
    return { g: m, z: S.filter(function (_, i) { return v[i] < m + 1e-9; }) };
  }
  function argmax(S, F) { var b = -1, bv = -1; P.forEach(function (_, j) { if (S.indexOf(j) < 0) { var v = F(S.concat(j)); if (v > bv + 1e-12) { bv = v; b = j; } } }); return b; }
  var STEPS = (function () {
    var A = [argmax([], f)]; A.push(argmax(A, f));
    var out = [{ A: A, ph: 0 }], a1 = A[0], a2 = A[1];
    while (A.length < K) {
      var inPair = worst(A).z.every(function (z) { return z === a1 || z === a2; }), add = null, bv = -1;
      if (inPair) {
        for (var i = 0; i < P.length; i++) for (var j = i + 1; j < P.length; j++) {
          if (A.indexOf(i) >= 0 || A.indexOf(j) >= 0) continue;
          var S = A.concat([i, j]), v = Math.min(f(minus(S, a1)), f(minus(S, a2)));
          if (v > bv) { bv = v; add = [i, j]; }
        }
      } else add = [argmax(A, f)];
      A = A.concat(add); out.push({ A: A, ph: inPair ? 1 : 2 });
    }
    return out;
  })();

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    S.c1 = SEN.map(function (s) { return el('circle', { cx: s[0], cy: s[1], r: s[2], fill: C.bsoft, stroke: C.b, 'stroke-width': 2, 'fill-opacity': 0.7 }, g1); });
    S.d1 = DOT.map(function (d) { return { e: el('circle', { cx: d[0], cy: d[1], r: 5, fill: C.gray }, g1), on: cover(d, -1), keep: cover(d, LOST) }; });
    S.s1 = SEN.map(function (s) { return el('rect', { x: s[0] - 11, y: s[1] - 11, width: 22, height: 22, rx: 5, fill: C.ink, stroke: '#fff', 'stroke-width': 2 }, g1); });
    S.x1 = el('path', { d: 'M' + (SEN[LOST][0] - 22) + ' ' + (SEN[LOST][1] - 22) + ' l44 44 m0 -44 l-44 44', stroke: C.a, 'stroke-width': 6, 'stroke-linecap': 'round' }, g1);
    T(g1, 70, 460, '覆えている点', { 'font-size': 18, fill: C.muted });
    S.n1a = T(g1, 200, 462, FULL + ' 個', { 'font-size': 26, 'font-weight': 700, fill: C.b });
    S.n1b = T(g1, 300, 462, '→ ' + LEFT + ' 個', { 'font-size': 26, 'font-weight': 700, fill: C.a });
    S.p1 = TZ.panel(g1, PX, 140, 'センサーの故障', C.ink, [['黒い四角：選んだ 5 台', 16], ['円：1台が覆う範囲', 16], null, ['1台が受け持つ範囲が', 16, C.a, 600], ['広いと、その1台を', 16, C.a, 600], ['失ったときの落ち込みが', 16, C.a, 600], ['大きい', 16, C.a, 600]]);
    TZ.note(g1, '模式図（k = 5、τ = 1）');

    // ===== scene 2 =====
    var g2 = S.g[1], U = 380;
    S.r2 = [];
    [['貪欲法が選びうる集合', C.a, [1, 0, 0, 0, 0], 0, '0'], ['1/5 ずつの要素を 5 件選んだ集合', C.b, [.2, .2, .2, .2, .2], 4, '4/5']].forEach(function (r, k) {
      var y0 = 110 + k * 200, x0 = 90, xx = x0;
      T(g2, x0, y0 - 24, r[0], { 'font-size': 18, 'font-weight': 650, fill: r[1] });
      el('line', { x1: x0, x2: x0, y1: y0 - 6, y2: y0 + 66, stroke: C.ink, 'stroke-width': 1.6 }, g2);
      var cut = null;
      r[2].forEach(function (v, i) {
        if (!v) return;
        el('rect', { x: xx + 1, y: y0, width: v * U - 2, height: 58, rx: 4, fill: '#fff', stroke: r[1], 'stroke-width': 1.8, 'stroke-dasharray': '6 5' }, g2);
        var b = el('rect', { x: xx, y: y0, width: v * U - 1, height: 58, rx: 4, fill: r[1] }, g2);
        if (i === r[3]) cut = b;
        xx += v * U;
      });
      var l1 = T(g2, x0 + U + 16, y0 + 39, '1', { 'font-size': 28, 'font-weight': 700, fill: r[1] });
      var l2 = T(g2, x0 + U + 44, y0 + 39, '→ ' + r[4], { 'font-size': 28, 'font-weight': 700, fill: r[1] });
      T(g2, x0, y0 + 90, k ? '1件失っても、残りの 4 件が値を保つ' : 'a₁ の価値と重なる要素は、足しても値が増えない', { 'font-size': 16, fill: C.muted });
      S.r2.push({ cut: cut, l2: l2, l1: l1 });
    });
    S.p2 = TZ.panel(g2, PX, 120, '論文の例（k = 5）', C.ink, [['棒：集合の値 f', 16], ['破線：最悪の1件を', 16], ['失った分', 16], null, ['通常の貪欲法は、', 16, C.a, 600], ['失われることを', 16, C.a, 600], ['考えずに選ぶ', 16, C.a, 600]]);
    TZ.note(g2, '論文の例を k = 5 で描いた');

    // ===== scene 3 =====
    var g3 = S.g[2];
    S.X3 = function (v) { return 90 + v * 420; };
    S.q3 = STEPS[STEPS.length - 1].A.map(function (j, i) {
      var g = el('g', {}, g3), cx = 110 + i * 62;
      var c = el('circle', { cx: cx, cy: 104, r: 24, fill: i < 2 ? '#fff' : C.bsoft, stroke: i < 2 ? C.ink : C.b, 'stroke-width': i < 2 ? 3 : 2 }, g);
      T(g, cx, 111, NM[j], { 'font-size': 20, 'font-weight': i < 2 ? 700 : 400, 'text-anchor': 'middle', fill: C.ink });
      return g;
    });
    S.b3 = [['a を失ったときの値', C.b], ['b を失ったときの値', C.b], ['最悪の1件を失ったときの値', C.ink]].map(function (r, i) {
      var y0 = 210 + i * 86;
      T(g3, 90, y0 - 10, r[0], { 'font-size': 16, 'font-weight': 600, fill: r[1] });
      el('rect', { x: 90, y: y0, width: 420, height: 34, rx: 4, fill: C.panel }, g3);
      return { b: el('rect', { x: 90, y: y0, width: 0, height: 34, rx: 4, fill: r[1] }, g3), l: el('text', { x: 524, y: y0 + 25, 'font-size': 20, 'font-weight': 650, fill: r[1] }, g3) };
    });
    S.h3 = [
      T(g3, 90, 480, '第1段階：2件の組を足し、上の2本の低いほうを上げる', { 'font-size': 17, 'font-weight': 650, fill: C.b }),
      T(g3, 90, 480, '第2段階：a と b 以外を失う損失が最大になり、普通の貪欲法に切り替える', { 'font-size': 17, 'font-weight': 650, fill: C.ink })
    ];
    S.p3 = TZ.panel(g3, PX, 140, 'アルゴリズム5（m = 2）', C.b, [['太枠の a と b は、', 16], ['貪欲法が最初に選ぶ2件', 16], null, ['価値が集まりやすいのは', 16], ['この2件なので、ここを', 16], ['守れば漸近的に足りる', 16], null, ['3件目以降の損失は', 16, C.muted], ['貪欲法の値の伸びで', 16, C.muted], ['埋め合わせられる', 16, C.muted]]);
    TZ.note(g3, '小さな数値例による模式図（k = 8）');

    // ===== scene 4 =====
    var g4 = S.g[3], X = function (v) { return 330 + v / 0.7 * 420; }, LIM = 1 - Math.exp(-1);
    T(g4, 90, 72, '1件の削除に対する、最適値との比の下限（k が大きいとき）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    el('line', { x1: X(0), x2: X(0), y1: 100, y2: 420, stroke: C.ink, 'stroke-width': 1.6 }, g4);
    S.b4 = [['a₁ を無視して貪欲法', 'アルゴリズム3', 0.387, '0.387'], ['a₁、a₂ を順に無視', 'アルゴリズム4', 0.5547, '0.5547'], ['m 件の組で両方に備える', 'アルゴリズム5', LIM, '(1−1/e) − 1/Θ(m)']].map(function (r, i) {
      var y0 = 118 + i * 100;
      T(g4, 316, y0 + 24, r[0], { 'font-size': 17, 'font-weight': 600, 'text-anchor': 'end', fill: C.ink });
      T(g4, 316, y0 + 48, r[1], { 'font-size': 15, 'text-anchor': 'end', fill: C.muted });
      var b = el('rect', { x: X(0), y: y0, width: 0, height: 56, rx: 4, fill: C.b }, g4);
      var l = T(g4, X(r[2]) - 14, y0 + 36, r[3], { 'font-size': 21, 'font-weight': 700, 'text-anchor': 'end', fill: '#fff' });
      return { b: b, l: l, w: X(r[2]) - X(0) };
    });
    S.v4 = el('line', { x1: X(LIM), x2: X(LIM), y1: 96, y2: 430, stroke: C.a, 'stroke-width': 2.4, 'stroke-dasharray': '7 5' }, g4);
    S.t4 = T(g4, X(LIM), 456, '多項式時間の限界 1−1/e ≈ 0.63（P ≠ NP のとき）', { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'middle', fill: C.a });
    TZ.note(g4, '論文に書かれた値から作図。アルゴリズム5 の棒は m を大きくした極限');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['1件の削除（τ = 1）', '(1−1/e) − 1/Θ(m) 倍'], ['τ が √k より十分小さい', '0.387 倍（速い方法）']],
      venue: 'MATHEMATICAL PROGRAMMING 2018', title: ['Robust monotone submodular', 'function maximization'], tsize: 32,
      sub: '要素が失われても値が落ちにくい、単調劣モジュラ関数の最大化', authors: ['James B. Orlin, Andreas S. Schulz, Rajan Udwani'], url: 'arxiv.org/abs/1507.06616'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1: sensors appear, then the big one is lost
    var gone = seg(t, 4.2, 5);
    S.c1.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 0.8 + i * 0.35, 1.3 + i * 0.35) * (i === LOST ? 1 - 0.92 * gone : 1)); });
    S.s1.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 0.8 + i * 0.35, 1.3 + i * 0.35) * (i === LOST ? 1 - 0.7 * gone : 1)); });
    var on = seg(t, 2.6, 3.2);
    S.d1.forEach(function (d) { d.e.setAttribute('fill', H.mix(C.gray, C.b, d.on ? (d.keep ? on : on * (1 - gone)) : 0)); });
    S.x1.setAttribute('opacity', seg(t, 4, 4.4));
    S.n1a.setAttribute('opacity', seg(t, 2.8, 3.3));
    S.n1b.setAttribute('opacity', seg(t, 4.6, 5.1));
    S.p1.setAttribute('opacity', seg(t, 1.6, 2.4));
    // scene 2
    S.r2.forEach(function (r, k) {
      var q = seg(t, 10.6 + k * 1.4, 11.4 + k * 1.4);
      r.cut.setAttribute('opacity', 1 - q); r.l2.setAttribute('opacity', q);
    });
    S.p2.setAttribute('opacity', seg(t, 9, 9.8));
    // scene 3: one slot per step
    var D = 1.55, u = Math.max(0, (t - 16.8) / D), n = Math.min(STEPS.length - 1, Math.floor(u));
    var cur = STEPS[n], prev = STEPS[Math.max(0, n - 1)], e = H.ease(H.clamp((u - n) / 0.45));
    if (u >= STEPS.length) e = 1;
    S.q3.forEach(function (g, i) { g.setAttribute('opacity', i < prev.A.length && n > 0 ? 1 : i < cur.A.length ? e : 0); });
    var a1 = STEPS[0].A[0], a2 = STEPS[0].A[1];
    var val = function (A) { return [f(minus(A, a1)), f(minus(A, a2)), worst(A).g]; };
    var v0 = n > 0 ? val(prev.A) : [0, 0, 0], v1 = val(cur.A);
    S.b3.forEach(function (b, i) {
      var v = v0[i] + (v1[i] - v0[i]) * e;
      b.b.setAttribute('width', S.X3(v) - 90); b.l.textContent = v.toFixed(2);
    });
    S.h3[0].setAttribute('opacity', cur.ph === 1 ? 1 : 0);
    S.h3[1].setAttribute('opacity', cur.ph === 2 ? 1 : 0);
    S.p3.setAttribute('opacity', seg(t, 16.6, 17.4));
    // scene 4
    S.b4.forEach(function (r, i) {
      r.b.setAttribute('width', r.w * seg(t, 26 + i * 0.9, 26.8 + i * 0.9));
      r.l.setAttribute('opacity', seg(t, 26.6 + i * 0.9, 27.1 + i * 0.9));
    });
    S.v4.setAttribute('opacity', seg(t, 25.6, 26.2)); S.t4.setAttribute('opacity', seg(t, 25.6, 26.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
