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
// teaser-scenes.js — Chen et al., Intent Contrastive Learning for Sequential Recommendation (WWW 2022).
// Unofficial explainer. Scenes 1–3 are schematics; scene 3 alternates k-means (E-step) with a toy update that pulls
// each point towards its own centroid (M-step). Scene 4 draws NDCG@20 of Table 1 (best baseline vs ICLRec).
// Colours: orange = models without intents / sequence-level contrast; blue = ICL.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '過去に買った商品が違っても、2人の意図は同じことがある。意図は記録には書かれていない。', en: '' },
    { ja: '<span class="A">系列を1本ずつ見分ける学習</span>では、同じ意図の利用者どうしも遠ざけてしまう。', en: '' },
    { ja: 'ICL はクラスタに分けて意図を決める段階と、<span class="B">系列を自分の意図に近づける</span>段階を繰り返す。', en: '' },
    { ja: '4つのデータのすべてで、<span class="B">意図を使う ICLRec</span> の精度が比較手法より高かった。', en: '' },
    { ja: '意図は学習にだけ使う。推薦のときに意図の確率は残らず、リストの組合せも最適化しない。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  // scene 3 toy: 27 points, 3 clusters, box 70..590 x 90..450
  var K = 3, R = 4;
  function simulate() {
    var r = H.rng(5), g = function () { return (r() + r() + r() - 1.5) * 1.15; };
    var mu = [[200, 190], [450, 200], [325, 350]], P = [];
    mu.forEach(function (m) { for (var i = 0; i < 9; i++) P.push([m[0] + g() * 95, m[1] + g() * 78]); });
    var cen = [P[2].slice(), P[12].slice(), P[22].slice()], st = [];
    for (var s = 0; s < R; s++) {
      var as;
      for (var it = 0; it < (s ? 3 : 8); it++) {
        as = P.map(function (p) { var d = cen.map(function (c) { return Math.hypot(p[0] - c[0], p[1] - c[1]); }); return d.indexOf(Math.min.apply(null, d)); });
        cen = cen.map(function (c, k) { var q = P.filter(function (p, i) { return as[i] === k; }); return [q.reduce(function (a, p) { return a + p[0]; }, 0) / q.length, q.reduce(function (a, p) { return a + p[1]; }, 0) / q.length]; });
      }
      st.push({ P: P.map(function (p) { return p.slice(); }), as: as, cen: cen.map(function (c) { return c.slice(); }) });
      P = P.map(function (p, i) { var c = cen[as[i]]; return [p[0] + (c[0] - p[0]) * 0.3, p[1] + (c[1] - p[1]) * 0.3]; });
    }
    return st;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    S.u1 = [['利用者 1', ['釣り竿', '長靴', '帽子'], 120], ['利用者 2', ['クーラー箱', '手袋', 'ルアー'], 310]].map(function (u) {
      T(g1, 70, u[2] + 40, u[0], { 'font-size': 18, 'font-weight': 650, fill: C.ink });
      return u[1].map(function (s, i) {
        var q = el('g', {}, g1), x = 160 + i * 112;
        el('rect', { x: x, y: u[2], width: 100, height: 66, rx: 10, fill: C.panel, stroke: C.gray, 'stroke-width': 1.5 }, q);
        T(q, x + 50, u[2] + 40, s, { 'font-size': 17, 'text-anchor': 'middle', fill: C.ink });
        return q;
      });
    });
    S.n1 = el('g', {}, g1);
    el('path', { d: 'M500 153C530 153 520 235 545 240M500 343C530 343 520 262 545 257', stroke: C.b, 'stroke-width': 2.4, fill: 'none' }, S.n1);
    el('rect', { x: 548, y: 215, width: 100, height: 66, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.n1);
    T(S.n1, 598, 254, 'サルカン', { 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle', fill: C.b });
    T(S.n1, 598, 304, '2人が次に買う', { 'font-size': 15, 'text-anchor': 'middle', fill: C.b });
    S.i1 = T(g1, 325, 254, '共通の意図：釣りの準備', { 'font-size': 18, 'font-weight': 650, 'text-anchor': 'middle', fill: C.b });
    S.p1 = TZ.panel(g1, PX + 10, 170, '意図は見えない', C.ink, [['記録にあるのは', 16], ['買った商品だけ', 16], null, ['意図が分かれば、同じ', 16, C.b], ['意図の人が買う商品を', 16, C.b], ['薦められる', 16, C.b]]);
    TZ.note(g1, '模式図（サルカン以外の商品は説明用の例）');

    // ===== scene 2 =====
    var g2 = S.g[1];
    el('rect', { x: 70, y: 90, width: 520, height: 340, rx: 14, fill: '#fff', stroke: C.hair, 'stroke-width': 1.6 }, g2);
    S.h2 = el('ellipse', { cx: 330, cy: 264, rx: 244, ry: 112, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6, 'stroke-dasharray': '6 5' }, g2);
    S.t2 = T(g2, 330, 408, '同じ意図の2人', { 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle', fill: C.b });
    S.a2 = el('path', { stroke: C.a, 'stroke-width': 3, fill: 'none' }, g2);
    S.d2 = [0, 1, 2, 3].map(function () { return el('circle', { r: 13, fill: C.ink }, g2); });
    S.k2 = [0, 1].map(function () { return el('line', { stroke: C.muted, 'stroke-width': 2.4 }, g2); });
    S.l2 = ['利用者 1', '利用者 2'].map(function (s) { var x = el('text', { 'font-size': 16, 'text-anchor': 'middle', fill: C.ink }, g2); x.textContent = s; return x; });
    S.r2 = T(g2, 330, 130, '遠ざける', { 'font-size': 18, 'font-weight': 650, 'text-anchor': 'middle', fill: C.a });
    S.p2 = TZ.panel(g2, PX, 150, '系列どうしの対照学習', C.a, [['1つの系列を加工した', 16], ['2つの系列を近づけ、', 16], ['ほかの系列は遠ざける', 16], null, ['同じ意図の利用者かは', 16], ['区別しない', 16]]);
    TZ.note(g2, '模式図（線で結んだ2点は、同じ系列を加工したもの）');

    // ===== scene 3 =====
    var g3 = S.g[2]; S.sim = simulate();
    el('rect', { x: 70, y: 90, width: 520, height: 360, rx: 14, fill: '#fff', stroke: C.hair, 'stroke-width': 1.6 }, g3);
    S.ln3 = S.sim[0].P.map(function () { return el('line', { stroke: C.b, 'stroke-width': 1.8 }, g3); });
    S.pt3 = S.sim[0].P.map(function () { return el('circle', { r: 8, fill: C.muted }, g3); });
    S.ce3 = [0, 1, 2].map(function () { return el('rect', { width: 26, height: 26, rx: 5, fill: C.b, stroke: '#fff', 'stroke-width': 3 }, g3); });
    S.e3 = T(g3, 70, 74, 'E ステップ：クラスタの中心を意図とする', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    S.m3 = T(g3, 70, 74, 'M ステップ：系列を自分の意図に近づける', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 150, 'ICL', C.b, [['丸：利用者の系列', 16], ['青い四角：意図', 16, C.b], null, ['どの系列も、意図を', 16], ['1つだけ割り当てる', 16], null, ['同じ意図の利用者は', 16], ['遠ざける相手から外す', 16]]);
    TZ.note(g3, '模式図（2次元の小さな例。点の動きは説明用）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    S.bars = TZ.pairs(g4, {
      x0: 170, x1: 590, v0: 0, v1: 0.06, y0: 90, rowH: 84, t0: 24.8, dt: 0.6, ticks: [0, 0.02, 0.04, 0.06],
      rows: [
        { label: 'Sports', a: 0.0251, b: 0.0284, la: '0.0251（BERT4Rec）', lb: '0.0284' },
        { label: 'Beauty', a: 0.0441, b: 0.0489, la: '0.0441（CL4SRec）', lb: '0.0489' },
        { label: 'Toys', a: 0.0506, b: 0.0560, la: '0.0506（CL4SRec）', lb: '0.0560' },
        { label: 'Yelp', a: 0.0256, b: 0.0279, la: '0.0256（CL4SRec）', lb: '0.0279' }
      ]
    });
    S.p4 = TZ.panel(g4, PX + 10, 140, 'NDCG@20', C.ink, [['オレンジ：比較した', 16, C.a, 600], ['8つの手法の最高値', 16, C.a, 600], ['青：ICLRec', 16, C.b, 600], null, ['雑音を混ぜたときの', 16, C.muted], ['精度の下がり方も', 16, C.muted], ['CL4SRec より小さい', 16, C.muted]]);
    TZ.note(g4, '論文の Table 1 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['学習のとき', '系列ごとに意図を1つ使う'], ['推薦のとき', '意図は使わない']],
      venue: 'WWW 2022', title: ['Intent Contrastive Learning', 'for Sequential Recommendation'],
      sub: '系列推薦のための意図の対照学習',
      authors: ['Yongjun Chen, Zhiwei Liu, Jia Li,', 'Julian McAuley, Caiming Xiong'], url: 'arxiv.org/abs/2202.02519'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.u1.forEach(function (row, u) { row.forEach(function (q, i) { q.setAttribute('opacity', seg(t, 0.8 + u * 1.2 + i * 0.3, 1.2 + u * 1.2 + i * 0.3)); }); });
    S.n1.setAttribute('opacity', seg(t, 3.4, 4)); S.i1.setAttribute('opacity', seg(t, 4.2, 4.8)); S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    // scene 2: the two users drift apart
    var d = seg(t, 11.2, 13.4), x1 = 275 - 115 * d, x2 = 385 + 115 * d;
    [[x1 - 16, 246], [x1 + 16, 274], [x2 - 16, 246], [x2 + 16, 274]].forEach(function (p, i) { S.d2[i].setAttribute('cx', p[0]); S.d2[i].setAttribute('cy', p[1]); });
    [x1, x2].forEach(function (x, i) {
      S.k2[i].setAttribute('x1', x - 16); S.k2[i].setAttribute('y1', 246); S.k2[i].setAttribute('x2', x + 16); S.k2[i].setAttribute('y2', 274);
      S.l2[i].setAttribute('x', x); S.l2[i].setAttribute('y', 312);
    });
    var ax = x1 + 40, bx = x2 - 40;
    S.a2.setAttribute('d', 'M' + ax + ' 260H' + bx + 'M' + (ax + 11) + ' 251L' + ax + ' 260L' + (ax + 11) + ' 269M' + (bx - 11) + ' 251L' + bx + ' 260L' + (bx - 11) + ' 269');
    S.a2.setAttribute('opacity', seg(t, 10.6, 11.2)); S.r2.setAttribute('opacity', seg(t, 10.6, 11.2));
    S.h2.setAttribute('opacity', seg(t, 9, 9.8)); S.t2.setAttribute('opacity', seg(t, 9.2, 10));
    S.p2.setAttribute('opacity', seg(t, 9.8, 10.6));
    // scene 3: rounds of E (hold) and M (move)
    var u = H.clamp((t - 17) / 6) * (R - 1), k = Math.min(R - 2, Math.floor(u)), f = u - k, m = seg(f, 0.45, 1), a = S.sim[k], b = S.sim[k + 1];
    var draw = k > 0 ? 1 : seg(f, 0.05, 0.3), isM = f > 0.42 && t < 23;
    S.pt3.forEach(function (e, i) {
      var x = a.P[i][0] + (b.P[i][0] - a.P[i][0]) * m, y = a.P[i][1] + (b.P[i][1] - a.P[i][1]) * m, c = a.as[i];
      var cx = a.cen[c][0] + (b.cen[c][0] - a.cen[c][0]) * m, cy = a.cen[c][1] + (b.cen[c][1] - a.cen[c][1]) * m;
      e.setAttribute('cx', x); e.setAttribute('cy', y);
      S.ln3[i].setAttribute('x1', x); S.ln3[i].setAttribute('y1', y); S.ln3[i].setAttribute('x2', cx); S.ln3[i].setAttribute('y2', cy); S.ln3[i].setAttribute('opacity', 0.35 * draw);
    });
    S.ce3.forEach(function (e, j) {
      e.setAttribute('x', a.cen[j][0] + (b.cen[j][0] - a.cen[j][0]) * m - 13); e.setAttribute('y', a.cen[j][1] + (b.cen[j][1] - a.cen[j][1]) * m - 13); e.setAttribute('opacity', draw);
    });
    S.e3.setAttribute('opacity', isM ? 0 : 1); S.m3.setAttribute('opacity', isM ? 1 : 0);
    S.p3.setAttribute('opacity', seg(t, 16.8, 17.6));
    TZ.renderBars(S.bars, t);
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
