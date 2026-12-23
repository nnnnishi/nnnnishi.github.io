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
// teaser-scenes.js — Chen et al., Improving End-to-End Sequential Recommendations with Intent-aware Diversification
// (CIKM 2020). Unofficial explainer. Scenes 1–3 are schematics; scene 3 runs the paper's score S(v) (Eq. 3) on toy
// weights, with W = softmax(-number of items already chosen per intent). Scene 4 draws Recall@20 and ILD@20 of Table 2.
// Colours: orange = accuracy-only models and post-processing by MMR; blue = IDSR.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">精度だけを追う推薦</span>は、利用者がいちばんよく見てきた種類の作品で埋まりやすい。', en: '' },
    { ja: '<span class="A">あとから並べ替えて多様にする方法</span>は、候補がどれも似ていると効果が限られる。', en: '' },
    { ja: 'IDSR は履歴から意図を取り出し、<span class="B">まだ応えていない意図の重みを上げながら</span>1件ずつ選ぶ。', en: '' },
    { ja: '2つの映画データで、<span class="B">IDSR</span> の精度と多様性はどちらも比較手法の最高値を上回った。', en: '' },
    { ja: '少なくとも1件が意図に応える確率を損失に使い、意図の推定からリストの作成まで一体で学習する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 700, N = ['アニメ', '家族', 'アクション'];

  // toy run of Eq. (3): lambda = 0.2, W = softmax(-count)
  function greedy() {
    var P = [0.45, 0.3, 0.25], L = 0.2, p = [[0.9, 0.85, 0.8, 0.75, 0.7], [0.9, 0.8, 0.7], [0.9, 0.8, 0.7]];
    var it = [], cnt = [0, 0, 0], out = [];
    P.forEach(function (q, a) { p[a].forEach(function (v) { it.push({ a: a, p: v, rel: q * v }); }); });
    for (var t = 0; t < 6; t++) {
      var e = cnt.map(function (x) { return Math.exp(-x); }), s = e[0] + e[1] + e[2], W = e.map(function (x) { return x / s; });
      var best = null, bs = -1;
      it.forEach(function (i) { var v = L * i.rel + (1 - L) * P[i.a] * i.p * W[i.a]; if (!i.used && v > bs) { bs = v; best = i; } });
      best.used = true; cnt[best.a]++; out.push({ W: W, a: best.a });
    }
    return out;
  }

  function chip(g, x, y, s, o) {
    var q = el('g', {}, g);
    el('rect', { x: x, y: y, width: 92, height: 54, rx: 10, fill: o.f || C.panel, stroke: o.s || C.gray, 'stroke-width': 1.6 }, q);
    T(q, x + 46, y + 33, s, { 'font-size': 16, 'text-anchor': 'middle', fill: o.c || C.ink, 'font-weight': o.c ? 650 : 400 });
    return q;
  }
  var OR = { f: '#FCEBDF', s: C.a, c: C.a }, BL = { f: C.bsoft, s: C.b, c: C.b };
  function arrow(g, x, y0, y1, c) { return el('path', { d: 'M' + x + ' ' + y0 + 'V' + y1 + 'M' + (x - 9) + ' ' + (y1 - 11) + 'L' + x + ' ' + y1 + 'L' + (x + 9) + ' ' + (y1 - 11), stroke: c, 'stroke-width': 2.4, fill: 'none' }, g); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 110, '利用者が見た作品', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    S.c1 = [0, 1, 0, 2, 0, 0].map(function (a, i) { return chip(g1, 70 + i * 100, 128, N[a], {}); });
    S.a1 = arrow(g1, 316, 204, 268, C.a);
    S.t1 = T(g1, 70, 310, '推薦', { 'font-size': 18, 'font-weight': 650, fill: C.a });
    S.r1 = [0, 1, 2, 3, 4].map(function (i) { return chip(g1, 70 + i * 100, 328, N[0], OR); });
    S.p1 = TZ.panel(g1, PX, 150, '主な好みに偏る', C.a, [['ときどき見ている', 16], ['家族向けの作品や', 16], ['アクションには', 16], ['応えられない', 16]]);
    TZ.note(g1, '模式図（論文の Figure 1 の例をもとに作成）');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 70, 100, '1. 推薦モデルが点数をつけて候補を選ぶ', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    S.c2 = [0, 1, 2, 3, 4, 5].map(function (i) { return chip(g2, 70 + i * 100, 118, N[0], {}); });
    S.a2 = arrow(g2, 316, 194, 258, C.a);
    S.t2 = T(g2, 70, 300, '2. 多様になるように並べ替える', { 'font-size': 18, 'font-weight': 650, fill: C.a });
    S.r2 = [0, 1, 2, 3, 4].map(function (i) { return chip(g2, 70 + i * 100, 318, N[0], OR); });
    S.k2 = T(g2, 70, 412, '候補にない種類の作品は選べない', { 'font-size': 18, 'font-weight': 650, fill: C.a });
    S.p2 = TZ.panel(g2, PX, 150, '2段階の処理', C.a, [['モデルは多様性を', 16], ['知らないまま学習する', 16], null, ['論文の実験では、', 16], ['並べ替えると精度が', 16], ['少し下がった', 16]]);
    TZ.note(g2, '模式図（候補がすべて同じ種類になった極端な例）');

    // ===== scene 3 =====
    var g3 = S.g[2]; S.run = greedy();
    T(g3, 70, 92, 'W：まだ応えていない度合い', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    S.b3 = N.map(function (n, r) {
      var y = 116 + r * 66;
      T(g3, 160, y + 30, n, { 'font-size': 17, 'text-anchor': 'end', fill: C.ink });
      el('rect', { x: 176, y: y, width: 400, height: 44, rx: 6, fill: C.panel }, g3);
      return { r: el('rect', { x: 176, y: y, width: 0, height: 44, rx: 6, fill: C.b }, g3) };
    });
    S.t3 = T(g3, 70, 362, '作っているリスト', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    S.s3 = [0, 1, 2, 3, 4].map(function (i) { el('rect', { x: 70 + i * 104, y: 380, width: 92, height: 54, rx: 10, fill: '#fff', stroke: C.hair, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, g3); return chip(g3, 70 + i * 104, 380, N[S.run[i].a], BL); });
    S.p3 = TZ.panel(g3, PX, 130, '次の1件の点数', C.b, [['全体の好みに合うか', 16], ['＋', 16], ['重要な意図で、', 16], ['まだ応えていない', 16], ['ものに合うか', 16], null, ['2つの釣り合いは', 16, C.muted], ['係数 λ で決める', 16, C.muted]]);
    TZ.note(g3, '模式図（重みや点数は説明用に決めた値）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 140, 88, '精度：Recall@20', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    T(g4, 600, 88, '多様性：ILD@20', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    S.bars = TZ.pairs(g4, {
      x0: 140, x1: 350, v0: 0, v1: 0.25, y0: 126, rowH: 120, t0: 24.8, dt: 0.6, ticks: [0, 0.1, 0.2],
      rows: [{ label: 'ML100K', a: 0.1897, b: 0.2018, la: '0.1897（HRNN）', lb: '0.2018' }, { label: 'ML1M', a: 0.2143, b: 0.2212, la: '0.2143（HRNN）', lb: '0.2212' }]
    }).concat(TZ.pairs(g4, {
      x0: 600, x1: 780, v0: 0, v1: 4, y0: 126, rowH: 120, t0: 27, dt: 0.6, ticks: [0, 2, 4],
      rows: [{ label: 'ML100K', a: 3.525, b: 3.806, la: '3.525（HRNN+MMR）', lb: '3.806' }, { label: 'ML1M', a: 3.000, b: 3.354, la: '3.000（HRNN+MMR）', lb: '3.354' }]
    }));
    S.p4 = el('g', {}, g4);
    T(S.p4, 140, 440, 'オレンジ：比較手法の最高値', { 'font-size': 16, 'font-weight': 600, fill: C.a });
    T(S.p4, 400, 440, '青：IDSR', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    TZ.note(g4, '論文の Table 2 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['意図の確率', '履歴から学習する'], ['リストの多様性', '学習の損失に入れる']],
      venue: 'CIKM 2020', title: ['Improving End-to-End Sequential Recommendations', 'with Intent-aware Diversification'], tsize: 29,
      sub: '意図に基づく多様化を一体で学習する系列推薦',
      authors: ['Wanyu Chen, Pengjie Ren, Fei Cai,', 'Fei Sun, Maarten de Rijke'], url: 'arxiv.org/abs/1908.10171'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var op = function (e, a) { e.setAttribute('opacity', seg(t, a, a + 0.5)); };
    S.c1.forEach(function (q, i) { op(q, 0.7 + i * 0.3); });
    op(S.a1, 3); op(S.t1, 3.2); S.r1.forEach(function (q, i) { op(q, 3.4 + i * 0.25); }); op(S.p1, 4.8);
    S.c2.forEach(function (q, i) { op(q, 8.6 + i * 0.15); });
    op(S.a2, 10.2); op(S.t2, 10.4); S.r2.forEach(function (q, i) { op(q, 10.8 + i * 0.2); }); op(S.k2, 12); op(S.p2, 11.6);
    // scene 3: one pick every 1.15 s; W moves after each pick
    var u = H.clamp((t - 17) / 5.75) * 5, k = Math.min(4, Math.floor(u)), f = u - k;
    var a = S.run[k].W, b = S.run[k + 1].W, m = H.ease(seg(f, 0.55, 1));
    S.b3.forEach(function (o, r) { o.r.setAttribute('width', 400 * (a[r] + (b[r] - a[r]) * m) / 0.7 * seg(t, 16.3, 16.9)); });
    S.s3.forEach(function (q, i) { q.setAttribute('opacity', seg(u, i + 0.2, i + 0.5)); });
    op(S.p3, 16.8);
    TZ.renderBars(S.bars, t);
    op(S.p4, 24.8);
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
