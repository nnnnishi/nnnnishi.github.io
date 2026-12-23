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
// teaser-scenes.js — Udwani, Multiobjective Maximization of Monotone Submodular Functions
// with Cardinality Constraint (INFORMS Journal on Optimization 2021; read as arXiv 1711.06428v4).
// Unofficial explainer. Scenes 1 and 3 use toy numbers made for this page (scene 3 runs the MWU stage of the
// paper with a greedy inner solver); scene 2 restates the known results; scene 4 shows the maximum gains
// stated in the captions of Figures 1-3 of the paper.
// Colours: orange = earlier limits / baselines; blue = the paper's algorithms.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '複数の目的関数のうち、<span class="A">最も低い値</span>を高くする k 件を1組だけ選びたい。', en: '' },
    { ja: '目的関数の数 m が定数の場合と、<span class="A">k に並ぶほど多い場合</span>のことは知られていた。論文は<span class="B">その間</span>を調べた。', en: '' },
    { ja: '<span class="B">重みを更新しながら</span>集合を何度も選び、その平均を k 件の1つの集合に丸める。', en: '' },
    { ja: '実験では、重みの更新を使う方法が同じ件数の SATURATE を<span class="B">すべての設定で上回った</span>。', en: '' },
    { ja: '保証は k 件以下の1つの集合につく。ただし、k が m よりずっと大きいことが条件になる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  // toy: 6 items x 3 functions, f_i(S) = 1 - prod(1 - p); k = 3
  var P = [[0.7, 0, 0.05], [0.6, 0.15, 0], [0, 0.65, 0.05], [0, 0.55, 0.2], [0.05, 0, 0.6], [0.15, 0.05, 0.5]];
  var N = ['a', 'b', 'c', 'd', 'e', 'f'], I3 = [0, 1, 2], I6 = [0, 1, 2, 3, 4, 5], K = 3, TT = 20;
  function F(S, i) { return 1 - S.reduce(function (q, j) { return q * (1 - P[j][i]); }, 1); }
  function greedy(w) {
    var S = [];
    for (var r = 0; r < K; r++) {
      var b = -1, bv = -1;
      I6.forEach(function (j) {
        if (S.indexOf(j) >= 0) return;
        var v = I3.reduce(function (s, i) { return s + w[i] * F(S.concat(j), i); }, 0);
        if (v > bv + 1e-12) { bv = v; b = j; }
      });
      S.push(b);
    }
    return S;
  }
  function solve() {
    var w = [1 / 3, 1 / 3, 1 / 3], out = { w: [], S: [], x: [] }, cnt = [0, 0, 0, 0, 0, 0], d = 0.5, a = 1 - 1 / Math.E, V = 0.65;
    for (var t = 0; t < TT; t++) {
      var z = w[0] + w[1] + w[2], n = w.map(function (v) { return v / z; }), S = greedy(n);
      S.forEach(function (j) { cnt[j]++; });
      out.w.push(n); out.S.push(S); out.x.push(cnt.map(function (c) { return c / (t + 1); }));
      w = w.map(function (v, i) { return v * (1 - d * (Math.min(1, F(S, i) / V) - a)); });
    }
    return out;
  }

  function build(svg) {
    var S = {};
    S.g = BOUNDS.slice(0, 5).map(function () { return el('g', {}, svg); });

    // ===== scene 1: two lists, bars of three functions =====
    var g1 = S.g[0], sets = [[0, 1, 2], [0, 2, 4]];
    S.s1 = sets.map(function (s, r) {
      var g = el('g', {}, g1), y = 76 + r * 226, col = r ? C.b : C.a, mn = Math.min(F(s, 0), F(s, 1), F(s, 2));
      T(g, 70, y + 10, r ? '選び方2' : '選び方1', { 'font-size': 17, 'font-weight': 650, fill: col });
      s.forEach(function (j, q) {
        el('rect', { x: 70 + q * 58, y: y + 30, width: 48, height: 48, rx: 8, fill: r ? C.bsoft : '#FCEBDF', stroke: col, 'stroke-width': 1.8 }, g);
        T(g, 94 + q * 58, y + 61, N[j], { 'font-size': 19, 'text-anchor': 'middle', fill: C.ink });
      });
      T(g, 70, y + 116, '最も低い値', { 'font-size': 16, fill: C.muted });
      T(g, 70, y + 152, mn.toFixed(2), { 'font-size': 34, 'font-weight': 700, fill: col });
      el('line', { x1: 290, x2: 640, y1: y + 150, y2: y + 150, stroke: C.ink, 'stroke-width': 1.5 }, g);
      var bars = I3.map(function (i) {
        var v = F(s, i), low = Math.abs(v - mn) < 1e-9;
        T(g, 350 + i * 110, y + 176, '関数' + (i + 1), { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
        return { e: el('rect', { x: 318 + i * 110, y: y + 150, width: 64, height: 0, rx: 4, fill: low ? col : C.gray }, g), v: v * 140, y: y + 150 };
      });
      return { g: g, bars: bars };
    });
    S.p1 = TZ.panel(g1, PX, 140, 'k = 3 の例', C.ink, [['選び方1は関数3の値が', 16], ['ほとんど上がらない', 16], null, ['選び方2なら、3つとも', 16], ['ある程度まで上がる', 16], null, ['推定のどれが正しいか', 16, C.muted], ['わからないときも、同じ', 16, C.muted], ['形の問題になる', 16, C.muted]]);
    TZ.note(g1, '小さな数値例による模式図');

    // ===== scene 2: axis of m =====
    var g2 = S.g[1], ax = 330;
    el('path', { d: 'M70 ' + ax + ' H646 M636 ' + (ax - 8) + ' L647 ' + ax + ' L636 ' + (ax + 8), stroke: C.ink, 'stroke-width': 2, fill: 'none' }, g2);
    T(g2, 70, ax + 88, '目的関数の数 m（右ほど多い）', { 'font-size': 16, fill: C.muted });
    S.z2 = [
      [70, 130, C.gray, C.ink, 'm が定数', ['1−1/e−ε', '（2010 年の結果）'], '定数'],
      [212, 230, C.b, C.b, '論文の範囲', ['1−1/e に近づく', '（k を大きくしたとき）'], 'k / log³k より少ない'],
      [510, 126, C.a, C.a, '近似できない', ['P = NP で', 'ない限り'], 'k に比例']
    ].map(function (z) {
      var g = el('g', {}, g2), cx = z[0] + z[1] / 2;
      el('rect', { x: z[0], y: ax - 34, width: z[1], height: 34, fill: z[2] }, g);
      T(g, cx, ax + 30, z[6], { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
      T(g, cx, 170, z[4], { 'font-size': 19, 'font-weight': 650, 'text-anchor': 'middle', fill: z[3] });
      T(g, cx, 210, z[5][0], { 'font-size': 17, 'text-anchor': 'middle', fill: C.ink });
      T(g, cx, 238, z[5][1], { 'font-size': 15, 'text-anchor': 'middle', fill: C.muted });
      return g;
    });
    S.p2 = TZ.panel(g2, PX, 140, '計算量も違う', C.b, [['定数の場合の方法は', 16], ['計算量が n の m/ε³ 乗で', 16], ['m とともに急に増える', 16], null, ['論文の方法では、m が', 16], ['指数に入らない', 16], null, ['帯の幅は模式的なもの', 16, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: MWU =====
    var g3 = S.g[2]; S.sol = solve();
    T(g3, 70, 74, '関数の重み', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    S.w3 = I3.map(function (i) {
      T(g3, 99 + i * 76, 242, String(i + 1), { 'font-size': 16, 'text-anchor': 'middle', fill: C.ink });
      return el('rect', { x: 74 + i * 76, y: 220, width: 50, height: 0, rx: 4, fill: C.b }, g3);
    });
    el('line', { x1: 66, x2: 292, y1: 220, y2: 220, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, 360, 74, '今回選ぶ3件', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    S.c3 = I6.map(function (i) {
      var x = 360 + (i % 3) * 74, y = 98 + Math.floor(i / 3) * 74;
      var r = el('rect', { x: x, y: y, width: 60, height: 60, rx: 8, fill: '#fff', stroke: C.hair, 'stroke-width': 1.8 }, g3);
      T(g3, x + 30, y + 37, N[i], { 'font-size': 19, 'text-anchor': 'middle', fill: C.ink });
      return r;
    });
    T(g3, 70, 296, '選ばれた割合（平均した小数の解）', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    S.x3 = I6.map(function (i) {
      T(g3, 98 + i * 86, 446, N[i], { 'font-size': 18, 'text-anchor': 'middle', fill: C.ink });
      return el('rect', { x: 70 + i * 86, y: 420, width: 56, height: 0, rx: 4, fill: C.gray }, g3);
    });
    el('line', { x1: 62, x2: 574, y1: 420, y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    S.r3 = T(g3, 70, 484, '丸めて、k 件以下の1つの集合にする（青）', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 140, '乗法的重み更新', C.b, [['1. 重みつきの和が大きい', 16], ['　 k 件を貪欲法で選ぶ', 16], ['2. 値が足りない関数の', 16], ['　 重みを上げる', 16], ['3. 選んだ集合を平均する', 16], ['4. k 件以下に丸める', 16], null, ['増分の大きい要素は', 16, C.muted], ['先に固定しておく', 16, C.muted], ['（この例では省略）', 16, C.muted]]);
    TZ.note(g3, '小さな数値例による模式図');

    // ===== scene 4: maximum gain over SATURATE =====
    var g4 = S.g[3], G = [[9.80, 12.14, 16.12], [7.95, 10.08, 10.01], [6.89, 5.02, 7.4]], L = [['9.80%', '12.14%', '16.12%'], ['7.95%', '10.08%', '10.01%'], ['6.89%', '5.02%', '7.4%']], op = [0.45, 0.7, 1];
    T(g4, 70, 66, 'SATURATE に対する改善率の最大値', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    el('line', { x1: 60, x2: 660, y1: 400, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.b4 = [];
    G.forEach(function (r, a) {
      var x0 = 74 + a * 200;
      T(g4, x0 + 88, 458, '頂点の数 ' + [64, 512, 1024][a], { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'middle', fill: C.ink });
      r.forEach(function (v, b) {
        var x = x0 + b * 60;
        T(g4, x + 26, 426, 'm=' + [10, 50, 100][b], { 'font-size': 14, 'text-anchor': 'middle', fill: C.muted });
        S.b4.push({ v: v * 18, e: el('rect', { x: x, y: 400, width: 52, height: 0, rx: 3, fill: C.b, 'fill-opacity': op[b] }, g4), l: T(g4, x + 26, 392 - v * 18, L[a][b], { 'font-size': 14, 'font-weight': 600, 'text-anchor': 'middle', fill: C.b }), t0: 25 + a * 1.1 + b * 0.25 });
      });
    });
    S.p4 = TZ.panel(g4, PX + 15, 140, '実験の条件', C.ink, [['人工のグラフを m 個作り、', 15], ['覆う頂点の数を比べる', 15], null, ['どちらも同じ k 件を選ぶ', 15], null, ['k を変えた中で最も差が', 15, C.muted], ['大きいところの値', 15, C.muted], null, ['段階1を省くなど、保証の', 15, C.muted], ['ある方法とは少し違う', 15, C.muted]]);
    TZ.note(g4, '論文の Figure 1〜3 の説明文の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['連続貪欲法と丸め', '1−1/e に近づく'], ['乗法的重み更新と丸め', '(1−1/e)² に近づく']],
      venue: 'INFORMS JOURNAL ON OPTIMIZATION 2021', title: ['Multiobjective Maximization of Monotone', 'Submodular Functions with Cardinality Constraint'], tsize: 29,
      sub: '件数制約のもとでの、複数の単調な劣モジュラ関数の同時最大化', authors: ['Rajan Udwani'], url: 'doi.org/10.1287/ijoo.2019.0041'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (s, r) {
      var a = 0.8 + r * 2.2;
      s.g.setAttribute('opacity', seg(t, a, a + 0.6));
      s.bars.forEach(function (b, i) { var h = b.v * seg(t, a + 0.4 + i * 0.25, a + 1.1 + i * 0.25); b.e.setAttribute('height', h); b.e.setAttribute('y', b.y - h); });
    });
    S.p1.setAttribute('opacity', seg(t, 4.2, 5));
    S.z2.forEach(function (g, i) { var a = [8.7, 11, 9.8][i]; g.setAttribute('opacity', seg(t, a, a + 0.7)); });
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));
    var r = Math.min(TT - 1, Math.floor(H.clamp((t - 17) / 4) * TT)), on = t > 17;
    S.w3.forEach(function (b, i) { var h = S.sol.w[r][i] * 260; b.setAttribute('height', h); b.setAttribute('y', 220 - h); });
    S.c3.forEach(function (c, i) {
      var o = on && S.sol.S[r].indexOf(i) >= 0;
      c.setAttribute('fill', o ? C.bsoft : '#fff'); c.setAttribute('stroke', o ? C.b : C.hair);
    });
    var top = I6.slice().sort(function (a, b) { return S.sol.x[TT - 1][b] - S.sol.x[TT - 1][a]; }).slice(0, K), f = seg(t, 21.2, 21.8);
    S.x3.forEach(function (b, i) {
      var h = on ? S.sol.x[r][i] * 96 : 0; b.setAttribute('height', h); b.setAttribute('y', 420 - h);
      b.setAttribute('fill', top.indexOf(i) >= 0 ? H.mix(C.gray, C.b, f) : C.gray);
    });
    S.r3.setAttribute('opacity', f);
    S.p3.setAttribute('opacity', seg(t, 16.8, 17.6));
    S.b4.forEach(function (b) {
      var h = b.v * seg(t, b.t0, b.t0 + 0.7); b.e.setAttribute('height', h); b.e.setAttribute('y', 400 - h);
      b.l.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.p4.setAttribute('opacity', seg(t, 28, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
