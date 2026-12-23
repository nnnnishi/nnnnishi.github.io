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
// teaser-scenes.js — Cen et al., Controllable Multi-Interest Framework for Recommendation (KDD 2020).
// Unofficial explainer. Scenes 1–3 use 20 toy candidates (4 interests x 5 items); scene 3 runs the greedy rule of
// Algorithm 2 on them for three values of lambda. Scene 4 plots Table 5 (Amazon Books, K = 4, metric@50).
// Colours: orange = merging by score only (lambda = 0); blue = ComiRec with lambda > 0.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '行動の系列から複数の関心を取り出し、関心ごとに近い商品を集める。', en: '' },
    { ja: '集めた候補を<span class="A">点数の高い順</span>にまとめるだけでは、似た商品が並びやすい。', en: '' },
    { ja: 'ComiRec は<span class="B">係数 λ</span> を使い、選んだ商品と種類が違うほど加点しながら1件ずつ選ぶ。', en: '' },
    { ja: '<span class="B">λ を上げる</span>と、再現率は少し下がり、多様性は2倍以上になった。', en: '' },
    { ja: '釣り合いは係数1つで調整できるが、意図の確率は使わず、近似の保証も示していない。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690, N = 5;

  var F = { A: [0.95, 0.92, 0.90, 0.86, 0.74], B: [0.84, 0.70, 0.61, 0.55, 0.48], C: [0.78, 0.66, 0.58, 0.50, 0.45], D: [0.60, 0.52, 0.47, 0.42, 0.38] };
  var M = []; 'ABCD'.split('').forEach(function (c, r) { F[c].forEach(function (f, k) { M.push({ c: c, r: r, k: k, f: f }); }); });
  function greedy(lam) {
    var S = [];
    while (S.length < N) {
      var best = null;
      M.forEach(function (m) {
        if (S.indexOf(m) >= 0) return;
        var v = m.f + lam * S.filter(function (s) { return s.c !== m.c; }).length;
        if (!best || v > best.v + 1e-9) best = { v: v, m: m };
      });
      S.push(best.m);
    }
    return S;
  }
  // grid of the 20 candidates; returns [{g, box, m}]
  function grid(g, y0) {
    return M.map(function (m) {
      var q = el('g', {}, g), x = 170 + m.k * 86, y = y0 + m.r * 58;
      var box = el('rect', { x: x, y: y, width: 76, height: 48, rx: 8, fill: '#fff', stroke: C.gray, 'stroke-width': 1.6 }, q);
      T(q, x + 20, y + 31, m.c, { 'font-size': 18, 'font-weight': 650, 'text-anchor': 'middle', fill: C.ink });
      T(q, x + 50, y + 30, m.f.toFixed(2), { 'font-size': 15, 'text-anchor': 'middle', fill: C.muted });
      return { g: q, box: box, m: m };
    });
  }
  function rows(g, y0) {
    'ABCD'.split('').forEach(function (c, r) { T(g, 70, y0 + r * 58 + 31, '関心 ' + (r + 1), { 'font-size': 17, 'font-weight': 600, fill: C.ink }); });
  }
  function lists(g, S, y, fill, stroke) {
    return S.map(function (m, i) {
      var q = el('g', {}, g), x = 170 + i * 86;
      el('rect', { x: x, y: y, width: 76, height: 54, rx: 8, fill: fill, stroke: stroke, 'stroke-width': 1.8 }, q);
      T(q, x + 38, y + 35, m.c, { 'font-size': 22, 'font-weight': 700, 'text-anchor': 'middle', fill: C.ink });
      return q;
    });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 170, 100, '関心ごとに近い順に集めた商品と点数', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    rows(g1, 124); S.c1 = grid(g1, 124);
    S.p1 = TZ.panel(g1, PX, 150, '候補を集める', C.ink, [['利用者を K 本のベクトルで', 16], ['表し、1本ごとに N 件の', 16], ['商品を探す', 16], null, ['候補は全部で K × N 件', 16, C.ink, 600], ['（この図では 4 × 5 件）', 16]]);
    TZ.note(g1, '模式図（文字は商品の種類）');

    // ===== scene 2 =====
    var g2 = S.g[1];
    rows(g2, 80); S.c2 = grid(g2, 80);
    T(g2, 70, 390, 'リスト', { 'font-size': 17, 'font-weight': 600, fill: C.a });
    S.s2 = greedy(0); S.l2 = lists(g2, S.s2, 356, '#FCEBDF', C.a);
    S.p2 = TZ.panel(g2, PX, 150, '点数の高い順（λ = 0）', C.a, [['5件のうち4件が', 16], ['同じ種類 A になる', 16], null, ['ほかの関心の商品は', 16], ['集めたのに使われない', 16]]);
    TZ.note(g2, '模式図（点数は説明用に決めた値）');

    // ===== scene 3 =====
    var g3 = S.g[2];
    T(g3, 170, 92, '選んだ順', { 'font-size': 16, fill: C.muted });
    S.r3 = [0, 0.05, 0.2].map(function (lam, i) {
      var y = 112 + i * 112, b = i > 0;
      T(g3, 70, y + 35, 'λ = ' + lam, { 'font-size': 19, 'font-weight': 650, fill: b ? C.b : C.a });
      var L = greedy(lam), cells = lists(g3, L, y, b ? C.bsoft : '#FCEBDF', b ? C.b : C.a);
      var kinds = L.map(function (m) { return m.c; }).filter(function (c, k, a) { return a.indexOf(c) === k; }).length;
      var tx = T(g3, 170, y + 80, kinds + ' 種類、点数の合計 ' + L.reduce(function (a, m) { return a + m.f; }, 0).toFixed(2), { 'font-size': 16, fill: b ? C.b : C.a });
      return { cells: cells, tx: tx };
    });
    S.p3 = TZ.panel(g3, PX, 150, '貪欲法でまとめる', C.b, [['次の値が最大の商品を', 16], ['1件ずつ加える', 16], null, ['点数 f', 18, C.ink, 650], ['＋ λ ×（選んだ中で', 18, C.b, 650], ['　 種類の違う件数）', 18, C.b, 650]]);
    TZ.note(g3, '同じ 20 件の候補で実際に計算した模式図');

    // ===== scene 4: Table 5 =====
    var g4 = S.g[3], X = function (v) { return 130 + v / 60 * 480; }, Y = function (v) { return 430 - (v - 7.6) / 1.0 * 330; };
    [0, 20, 40, 60].forEach(function (v) { el('line', { x1: X(v), x2: X(v), y1: 100, y2: 430, stroke: C.hair }, g4); T(g4, X(v), 454, String(v), { 'font-size': 14, 'text-anchor': 'middle', fill: C.muted }); });
    [7.6, 7.8, 8.0, 8.2, 8.4, 8.6].forEach(function (v) { el('line', { x1: 130, x2: 610, y1: Y(v), y2: Y(v), stroke: C.hair }, g4); T(g4, 118, Y(v) + 5, v.toFixed(1), { 'font-size': 14, 'text-anchor': 'end', fill: C.muted }); });
    T(g4, 370, 484, '多様性（%）', { 'font-size': 16, 'text-anchor': 'middle', fill: C.ink });
    T(g4, 70, 82, '再現率 recall@50（%）', { 'font-size': 16, fill: C.ink });
    var D = [
      { n: 'ComiRec-SA', p: [[23.237, 8.467], [38.808, 8.347], [46.731, 8.229], [51.135, 8.142], [53.671, 8.086], [55.100, 8.034]], lx: 34, ly: 8.49 },
      { n: 'ComiRec-DR', p: [[19.036, 8.106], [42.915, 7.931], [46.258, 7.850], [46.912, 7.820], [47.581, 7.783], [48.375, 7.764]], lx: 22, ly: 7.87 }
    ];
    S.pt = [];
    D.forEach(function (d, s) {
      for (var i = 1; i < 6; i++) S.pt.push({ e: el('line', { x1: X(d.p[i - 1][0]), y1: Y(d.p[i - 1][1]), x2: X(d.p[i][0]), y2: Y(d.p[i][1]), stroke: C.b, 'stroke-width': 2.5, 'stroke-dasharray': s ? '6 5' : 'none' }, g4), t: 24.9 + s * 1.6 + i * 0.3 });
      d.p.forEach(function (p, i) { S.pt.push({ e: el('circle', { cx: X(p[0]), cy: Y(p[1]), r: 8, fill: i ? C.b : C.a, stroke: '#fff', 'stroke-width': 2 }, g4), t: 24.8 + s * 1.6 + i * 0.3 }); });
      S.pt.push({ e: T(g4, X(d.lx), Y(d.ly), d.n, { 'font-size': 16, 'font-weight': 650, fill: C.b }), t: 25 + s * 1.6 });
    });
    S.p4 = TZ.panel(g4, PX, 130, 'λ を 0 から 0.25 へ', C.ink, [['オレンジ：λ = 0', 16, C.a, 600], ['青：0.05 から 0.25 まで', 16, C.b, 600], null, ['SA の多様性', 16], ['23.2% → 55.1%', 21, C.b, 700], ['SA の再現率', 16], ['8.47% → 8.03%', 21, C.b, 700]]);
    TZ.note(g4, '論文の Table 5（Amazon Books）から作図。縦軸は 7.6 から');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['調整できるもの', '精度と多様性の釣り合い'], ['論文が示していないもの', '最適値に対する近似の保証']],
      venue: 'KDD 2020', title: ['Controllable Multi-Interest Framework', 'for Recommendation'],
      sub: '精度と多様性の釣り合いを調整できる複数関心の推薦の枠組み',
      authors: ['Yukuo Cen, Jianwei Zhang, Xu Zou,', 'Chang Zhou, Hongxia Yang, Jie Tang'], url: 'arxiv.org/abs/2005.09347'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.c1.forEach(function (o) { var a = 1 + o.m.r * 0.5 + o.m.k * 0.18; o.g.setAttribute('opacity', seg(t, a, a + 0.4)); });
    S.p1.setAttribute('opacity', seg(t, 3.6, 4.4));
    S.c2.forEach(function (o) {
      var i = S.s2.indexOf(o.m), h = i < 0 ? 0 : seg(t, 9 + i * 0.5, 9.3 + i * 0.5);
      o.box.setAttribute('fill', H.mix('#FFFFFF', '#FCEBDF', h)); o.box.setAttribute('stroke', H.mix(C.gray, C.a, h));
    });
    S.l2.forEach(function (q, i) { q.setAttribute('opacity', seg(t, 9.2 + i * 0.5, 9.6 + i * 0.5)); });
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));
    S.r3.forEach(function (r, i) {
      r.cells.forEach(function (q, k) { var a = 17 + i * 1.5 + k * 0.22; q.setAttribute('opacity', seg(t, a, a + 0.3)); });
      r.tx.setAttribute('opacity', seg(t, 18.1 + i * 1.5, 18.4 + i * 1.5));
    });
    S.p3.setAttribute('opacity', seg(t, 16.8, 17.6));
    S.pt.forEach(function (o) { o.e.setAttribute('opacity', seg(t, o.t, o.t + 0.35)); });
    S.p4.setAttribute('opacity', seg(t, 28.2, 29));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
