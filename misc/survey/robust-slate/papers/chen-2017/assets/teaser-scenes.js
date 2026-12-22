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
// teaser-scenes.js — Chen, Lucier, Singer & Syrgkanis, Robust Optimization for Non-Convex Objectives (NeurIPS 2017).
// Unofficial explainer. Scenes 1-3 are schematics (scene 3 runs the reward version of Algorithm 1 on toy numbers).
// Scene 4 uses Table 2 of the arXiv version (best of the three baselines vs robust optimization, T = 200).
// Colours: orange = one fixed-size set / the average objective; blue = the distribution over sets.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '目的関数の候補が複数あり、どれで評価されるかわからない。<span class="A">平均でよい集合</span>も、最悪の候補では値が低いことがある。', en: '' },
    { ja: '<span class="A">k 件の1つの集合</span>で最悪の候補に備えることは、最適値の 1−1/e 倍でよいとしても NP 困難である。', en: '' },
    { ja: '敵が値の低い候補の重みを上げ、貪欲法がその重みで集合を選ぶ。繰り返して得た集合の<span class="B">一様分布</span>を答えにする。', en: '' },
    { ja: '影響最大化の実験では、<span class="B">提案法の確率分布</span>がどの設定でも比較法より高い最悪値を得た。', en: '' },
    { ja: '保証は集合の確率分布に対するもので、1つの集合にまとめると件数が増える。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  // toy instance for scene 3: 6 items, 3 candidate objectives f_i(S) = 1 - prod(1 - p), k = 2
  var ITEMS = ['a', 'b', 'c', 'd', 'e', 'f'];
  var P = [[0.8, 0.1, 0.0], [0.7, 0.2, 0.1], [0.1, 0.6, 0.0], [0.0, 0.5, 0.2], [0.0, 0.1, 0.5], [0.1, 0.0, 0.4]];
  var ETA = 1.2, ROUNDS = 8, K = 2;
  function f(S, i) { return 1 - S.reduce(function (q, j) { return q * (1 - P[j][i]); }, 1); }
  function run() {
    var cum = [0, 0, 0], out = [];
    for (var t = 0; t < ROUNDS; t++) {
      var w = cum.map(function (c) { return Math.exp(-ETA * c); }), z = w[0] + w[1] + w[2];
      w = w.map(function (v) { return v / z; });
      var S = [];
      for (var k = 0; k < K; k++) {
        var best = -1, bv = -1;
        for (var j = 0; j < 6; j++) if (S.indexOf(j) < 0) {
          var v = [0, 1, 2].reduce(function (a, i) { return a + w[i] * f(S.concat([j]), i); }, 0);
          if (v > bv + 1e-12) { bv = v; best = j; }
        }
        S.push(best);
      }
      S.sort();
      [0, 1, 2].forEach(function (i) { cum[i] += f(S, i); });
      out.push({ w: w, S: S });
    }
    return out;
  }

  function chip(g, x, y, w, h, txt, col, soft) {
    var c = el('g', {}, g);
    el('rect', { x: x, y: y, width: w, height: h, rx: 8, fill: soft, stroke: col, 'stroke-width': 1.6 }, c);
    T(c, x + w / 2, y + h / 2 + 6, txt, { 'font-size': 17, 'text-anchor': 'middle', fill: C.ink });
    return c;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: value of one set under each candidate objective =====
    var g1 = S.g[0];
    T(g1, 70, 80, '平均の値を最大にして選んだ1つの集合', { 'font-size': 17, 'font-weight': 600, fill: C.a });
    chip(g1, 70, 100, 150, 44, 'a　b　c', C.a, '#FCEBDF');
    S.v1 = [0.85, 0.7, 0.15];
    S.b1 = S.v1.map(function (v, i) {
      T(g1, 160, 226 + i * 80, '候補 ' + (i + 1), { 'font-size': 16, 'text-anchor': 'end', fill: C.ink });
      el('rect', { x: 180, y: 204 + i * 80, width: 420, height: 34, rx: 4, fill: C.panel }, g1);
      return el('rect', { x: 180, y: 204 + i * 80, width: 0, height: 34, rx: 4, fill: i === 2 ? C.a : C.gray }, g1);
    });
    S.w1 = T(g1, 260, 387, '最悪の候補では値が低い', { 'font-size': 16, 'font-weight': 600, fill: C.a });
    S.p1 = TZ.panel(g1, PX, 140, '最悪の値を上げたい', C.ink, [['候補は m 個ある', 16], ['どれで評価されるかは', 16], ['わからない', 16], null, ['目標は、最悪の候補での', 16, C.muted], ['値を大きくすること', 16, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: hardness =====
    var g2 = S.g[1];
    chip(g2, 250, 90, 180, 54, '？　？　？', C.a, '#FCEBDF');
    T(g2, 340, 175, 'k 件を守った1つの集合', { 'font-size': 16, 'text-anchor': 'middle', fill: C.muted });
    S.h2 = el('g', {}, g2);
    T(S.h2, 340, 290, 'NP 困難', { 'font-size': 58, 'font-weight': 700, 'text-anchor': 'middle', fill: C.a });
    T(S.h2, 340, 340, '最適値の 1−1/e 倍に近似することも難しい', { 'font-size': 18, 'text-anchor': 'middle', fill: C.ink });
    S.p2 = TZ.panel(g2, PX, 140, '難しさが残る条件', C.a, [['関数がすべて加法的でも', 16], ['難しい', 16], null, ['平均を厳密に解ける', 16], ['オラクルがあっても、', 16], ['一般には難しい', 16]]);
    TZ.note(g2, 'arXiv 版の付録C');

    // ===== scene 3: multiplicative weights + greedy =====
    var g3 = S.g[2];
    S.run = run();
    T(g3, 70, 80, '敵の重み', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.b3 = [0, 1, 2].map(function (i) {
      T(g3, 136, 124 + i * 46, '候補 ' + (i + 1), { 'font-size': 16, 'text-anchor': 'end', fill: C.ink });
      return el('rect', { x: 150, y: 104 + i * 46, width: 0, height: 28, rx: 4, fill: C.ink }, g3);
    });
    T(g3, 440, 80, '重みつきの和に貪欲法', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    el('path', { d: 'M 372 160 L 420 160 M 410 151 L 421 160 L 410 169', fill: 'none', stroke: C.muted, 'stroke-width': 2 }, g3);
    el('rect', { x: 440, y: 132, width: 150, height: 56, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, g3);
    S.cur = S.run.map(function (r) { return T(g3, 515, 167, r.S.map(function (j) { return ITEMS[j]; }).join('　'), { 'font-size': 20, 'font-weight': 650, 'text-anchor': 'middle', fill: C.b }); });
    T(g3, 70, 300, '集めた集合の一様分布（それぞれ確率 1/T）', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    S.c3 = S.run.map(function (r, t) {
      return chip(g3, 70 + (t % 4) * 140, 325 + Math.floor(t / 4) * 66, 120, 46, r.S.map(function (j) { return ITEMS[j]; }).join('　'), C.b, C.bsoft);
    });
    S.p3 = TZ.panel(g3, PX, 140, '手順（T 回）', C.b, [['1. 敵が、これまで値の', 16], ['　 低かった候補の重みを', 16], ['　 上げる', 16], ['2. その重みで k 件を', 16], ['　 選ぶ', 16], null, ['保証は、分布の期待値に', 16, C.muted], ['対するもの（系4）', 16, C.muted]]);
    TZ.note(g3, '小さな数値例による模式図（k = 2、T = 8）');

    // ===== scene 4: Table 2 =====
    var g4 = S.g[3];
    T(g4, 70, 64, '最悪のグラフで影響を受ける頂点の数の期待値', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.b4 = TZ.pairs(g4, { x0: 200, x1: 600, v0: 0, v1: 100, y0: 104, rowH: 86, t0: 25, dt: 0.6, ticks: [0, 25, 50, 75, 100],
      rows: [
        { label: 'Wikipedia A', a: 83.35, b: 94.33, la: '83.35', lb: '94.33' },
        { label: 'Wikipedia B', a: 48.92, b: 66.42, la: '48.92', lb: '66.42' },
        { label: '完全グラフ A', a: 21.99, b: 36.34, la: '21.99', lb: '36.34' },
        { label: '完全グラフ B', a: 11.27, b: 17.91, la: '11.27', lb: '17.91' }
      ] });
    S.p4 = TZ.panel(g4, PX, 140, '影響最大化', C.ink, [['青：提案法', 16, C.b, 600], ['橙：3つの比較法のうち', 16, C.a, 600], ['　　最もよい値', 16, C.a, 600], null, ['T = 200、10回の実行の', 16, C.muted], ['平均', 16, C.muted]]);
    TZ.note(g4, 'arXiv 版の Table 2 の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['集合の確率分布（k 件ずつ）', '約 1−1/e 倍（系4）'], ['1つの和集合（件数は増える）', '1−1/e−2ε 倍（系5）']],
      venue: 'NeurIPS 2017', title: ['Robust Optimization', 'for Non-Convex Objectives'], tsize: 34,
      sub: '非凸な目的関数のロバスト最適化', authors: ['Robert Chen, Brendan Lucier, Yaron Singer, Vasilis Syrgkanis'], url: 'arxiv.org/abs/1707.01047'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.b1.forEach(function (r, i) { r.setAttribute('width', 420 * S.v1[i] * seg(t, 1 + i * 0.7, 2 + i * 0.7)); });
    S.w1.setAttribute('opacity', seg(t, 3.6, 4.2));
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    S.h2.setAttribute('opacity', seg(t, 9.6, 10.4));
    S.p2.setAttribute('opacity', seg(t, 11.0, 11.8));
    // scene 3: one round every 0.6 s from t = 17
    var u = (t - 17) / 0.6, k = Math.max(0, Math.min(S.run.length - 1, Math.floor(u)));
    var fr = H.ease(H.clamp((u - k) * 2)), prev = S.run[Math.max(0, k - 1)].w, now = S.run[k].w;
    S.b3.forEach(function (r, i) { r.setAttribute('width', 210 * (prev[i] + (now[i] - prev[i]) * fr)); });
    S.cur.forEach(function (c, i) { c.setAttribute('opacity', i === k && u >= 0 ? 1 : 0); });
    S.c3.forEach(function (c, i) { c.setAttribute('opacity', seg(u, i + 0.5, i + 1)); });
    S.p3.setAttribute('opacity', seg(t, 17.0, 17.8));
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 25.0, 25.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
