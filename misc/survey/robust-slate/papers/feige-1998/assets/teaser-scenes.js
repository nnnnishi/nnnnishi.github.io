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
// teaser-scenes.js — Feige, A Threshold of ln n for Approximating Set Cover (J. ACM 45(4), 1998).
// Unofficial explainer. Scene 1 is a toy max 2-cover instance (14 points). Scene 3 is the partition system of
// Theorem 5.3 with k = 3 and L = 3 (27 points = vectors in {0,1,2}^3). Scene 4 plots 1 - (1 - 1/k)^k.
// Colours: blue = what is achievable / the good cover; orange = the limit / the bad cover.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;
  var B1 = '#1D4ED8', B2 = '#6D8FE8', B3 = '#B4C6F4', A1 = '#C2410C', A2 = '#E08A5F', A3 = '#F3C4A8';

  var CAPTIONS = [
    { ja: '<span class="B">貪欲法</span>は新しく覆える点が最も多い集合を1つずつ選ぶ。最適値の 1−1/e 倍（約 0.632 倍）以上を必ず達成する。', en: '' },
    { ja: 'もっと良い保証は得られないのか。この論文より前の結果には<span class="A">隙間</span>が残っていた。', en: '' },
    { ja: '<span class="B">同じ分割の集合</span>を選べばすべての点を覆える。<span class="A">別々の分割から取る</span>と重なりが出る。', en: '' },
    { ja: '分ける数 k を大きくすると、<span class="A">悪い覆い方</span>で覆える割合は 1−1/e に近づく。<span class="B">良い覆い方</span>があるかどうかを見分けるのは NP 困難である。', en: '' },
    { ja: '貪欲法より実質的に良い保証は多項式時間では得られない。前提とする仮定は2つの問題で異なる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 25, 33, 40];
  var PX = 690;

  // a 7 x 2 grid of dots for scene 1
  function dots(g, x, y) {
    var out = [];
    for (var r = 0; r < 2; r++) for (var c = 0; c < 7; c++) out.push(el('circle', { cx: x + c * 58, cy: y + r * 50, r: 8, fill: C.muted }, g));
    return out;
  }
  function loop(g, x, y, w, h, col) { return el('rect', { x: x, y: y, width: w, height: h, rx: 20, fill: col, 'fill-opacity': 0.12, stroke: col, 'stroke-width': 3 }, g); }

  // 27 points: block = 1st coordinate, column = 2nd, row = 3rd
  function cells(g, x, y, s) {
    var out = [];
    for (var b = 0; b < 3; b++) for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++)
      out.push({ v: [b, c, r], e: el('rect', { x: x + b * (3 * s + 30) + c * s, y: y + r * s, width: s - 5, height: s - 5, rx: 5, fill: '#fff', stroke: C.gray, 'stroke-width': 1.6 }, g) });
    return out;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 66, '14 個の点を 2 個の集合で覆う（k = 2）', { 'font-size': 18, 'font-weight': 600, fill: C.ink });
    T(g1, 70, 120, '最適な選び方', { 'font-size': 17, 'font-weight': 600, fill: C.muted });
    S.o1 = [loop(g1, 74, 142, 392, 44, C.muted), loop(g1, 74, 192, 392, 44, C.muted)];
    dots(g1, 96, 164);
    S.n1 = T(g1, 496, 196, '14 個', { 'font-size': 24, 'font-weight': 650, fill: C.ink });
    T(g1, 70, 306, '貪欲法', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    S.r1 = [loop(g1, 74, 330, 218, 92, C.b), loop(g1, 74, 336, 392, 40, B2)];
    dots(g1, 96, 356);
    S.m1 = [T(g1, 496, 388, '8 個', { 'font-size': 24, 'font-weight': 650, fill: C.b }), T(g1, 496, 388, '8+3 = 11 個', { 'font-size': 24, 'font-weight': 650, fill: C.b })];
    S.p1 = TZ.panel(g1, PX, 150, '貪欲法の保証', C.b, [['この例では 11/14 倍', 16], null, ['どんな入力でも', 16], ['1−1/e 倍 ≈ 0.632 倍', 20, C.b, 650], ['を下回らない', 16], null, ['先に大きい集合を取ると、', 16, C.muted], ['あとで重なりが出る', 16, C.muted]]);
    TZ.note(g1, '小さな例による模式図');

    // ===== scene 2 =====
    var g2 = S.g[1], x0 = 90, x1 = 590;
    function line(y, title) {
      T(g2, 70, y - 62, title, { 'font-size': 18, 'font-weight': 600, fill: C.ink });
      el('rect', { x: x0, y: y - 14, width: x1 - x0, height: 28, fill: C.panel }, g2);
    }
    line(170, '最大 k 被覆：最適値の何倍を保証できるか');
    var a = x0 + 0.632 * (x1 - x0);
    S.b2 = [el('rect', { x: x0, y: 156, width: a - x0, height: 28, fill: C.b }, g2), el('rect', { x: 560, y: 156, width: 30, height: 28, fill: C.a }, g2)];
    T(g2, (x0 + a) / 2, 176, '貪欲法で保証できる', { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'middle', fill: '#fff' });
    [[x0, '0'], [a, '1−1/e'], [x1, '1']].forEach(function (p) { T(g2, p[0], 210, p[1], { 'font-size': 16, 'text-anchor': 'middle', fill: C.ink }); });
    line(370, '集合被覆：最少の個数の何倍に収められるか');
    var sx = function (v) { return x0 + v / 1.4 * (x1 - x0); };
    S.c2 = [el('rect', { x: x0, y: 356, width: sx(0.72) - x0, height: 28, fill: C.a }, g2), el('rect', { x: sx(1), y: 356, width: x1 - sx(1), height: 28, fill: C.b }, g2)];
    T(g2, (x0 + sx(0.72)) / 2, 376, '近似は難しい', { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'middle', fill: '#fff' });
    T(g2, (sx(1) + x1) / 2, 376, '貪欲法で保証', { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'middle', fill: '#fff' });
    [[sx(0.72), '0.72 ln n'], [sx(1), 'ln n']].forEach(function (p) { T(g2, p[0], 410, p[1], { 'font-size': 16, 'text-anchor': 'middle', fill: C.ink }); });
    S.q2 = [el('rect', { x: a, y: 156, width: 560 - a, height: 28, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, g2), el('rect', { x: sx(0.72), y: 356, width: sx(1) - sx(0.72), height: 28, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, g2),
      T(g2, (a + 560) / 2, 177, '？', { 'font-size': 20, 'font-weight': 650, 'text-anchor': 'middle', fill: C.a }), T(g2, (sx(0.72) + sx(1)) / 2, 377, '？', { 'font-size': 20, 'font-weight': 650, 'text-anchor': 'middle', fill: C.a })];
    S.p2 = TZ.panel(g2, PX, 130, '残っていた隙間', C.a, [['最大 k 被覆', 16, C.ink, 600], ['1 より小さいある定数を', 16], ['超える近似は NP 困難、と', 16], ['だけわかっていた', 16], null, ['集合被覆', 16, C.ink, 600], ['(log₂ n)/2 ≈ 0.72 ln n 倍', 16], ['以内の近似は、計算量の', 16], ['仮定のもとで難しいと', 16], ['わかっていた', 16]]);
    TZ.note(g2, '模式図。上の橙の位置は仮のもの');

    // ===== scene 3 =====
    var g3 = S.g[2];
    T(g3, 70, 66, '27 個の点を 9 個ずつに分ける方法が3通りある（k = 3）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    T(g3, 70, 108, '同じ分割の 3 つの集合', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    S.u3 = cells(g3, 72, 124, 38);
    S.nu = [9, 18, 27].map(function (n) { return T(g3, 506, 188, n + ' / 27', { 'font-size': 26, 'font-weight': 650, fill: C.b }); });
    T(g3, 70, 306, '3つの分割から 1 つずつ', { 'font-size': 17, 'font-weight': 600, fill: C.a });
    S.v3 = cells(g3, 72, 322, 38);
    S.nv = [9, 15, 19].map(function (n) { return T(g3, 506, 386, n + ' / 27', { 'font-size': 26, 'font-weight': 650, fill: C.a }); });
    T(g3, 70, 474, '分割1は3つのかたまり、分割2は縦の列、分割3は横の行で分ける', { 'font-size': 16, fill: C.muted });
    S.p3 = TZ.panel(g3, PX, 130, '論文の変換', C.ink, [['論理式が充足可能', 16, C.b, 600], ['→ 同じ分割の集合が', 16], ['　 そろい、すべて覆える', 16], null, ['満たせる節が最大 1−ε', 16, C.a, 600], ['→ 同じ分割の集合は', 16], ['　 めったにそろわず、', 16], ['　 重なりが多くなる', 16]]);
    TZ.note(g3, 'k = 3 の小さな例による模式図');

    // ===== scene 4 =====
    var g4 = S.g[3], X = function (k) { return 100 + (k - 1) / 19 * 480; }, Y = function (v) { return 420 - (v - 0.5) / 0.5 * 310; };
    T(g4, 70, 66, 'k 個の集合で覆える点の割合', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    [0.5, 0.6, 0.7, 0.8, 0.9, 1].forEach(function (v) {
      el('line', { x1: 90, x2: 600, y1: Y(v), y2: Y(v), stroke: v === 0.5 ? C.ink : C.hair, 'stroke-width': v === 0.5 ? 1.5 : 1 }, g4);
      T(g4, 80, Y(v) + 5, v.toFixed(1), { 'font-size': 15, 'text-anchor': 'end', fill: C.muted });
    });
    [1, 5, 10, 15, 20].forEach(function (k) { T(g4, X(k), 444, String(k), { 'font-size': 15, 'text-anchor': 'middle', fill: C.muted }); });
    T(g4, 340, 474, '1つの分割に含まれる集合の数 k', { 'font-size': 16, 'text-anchor': 'middle', fill: C.ink });
    S.d4 = [];
    for (var k = 1; k <= 20; k++) S.d4.push([el('circle', { cx: X(k), cy: Y(1), r: 6, fill: C.b }, g4), k === 1 ? null : el('circle', { cx: X(k), cy: Y(1 - Math.pow(1 - 1 / k, k)), r: 6, fill: C.a }, g4)]);
    S.l4 = el('line', { x1: 90, x2: 600, y1: Y(1 - Math.exp(-1)), y2: Y(1 - Math.exp(-1)), stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '7 6' }, g4);
    S.t4 = [T(g4, 590, Y(1) + 32, '良い覆い方：すべて', { 'font-size': 17, 'font-weight': 650, 'text-anchor': 'end', fill: C.b }),
      T(g4, 590, Y(0.70), '悪い覆い方：1−(1−1/k)ᵏ', { 'font-size': 17, 'font-weight': 650, 'text-anchor': 'end', fill: C.a }),
      T(g4, 590, Y(0.632) + 28, '1−1/e ≈ 0.632', { 'font-size': 17, 'font-weight': 650, 'text-anchor': 'end', fill: C.a })];
    S.p4 = TZ.panel(g4, PX, 140, '近似できると矛盾する', C.ink, [['1−1/e を少しでも超える', 16], ['倍率を多項式時間で保証', 16], ['できれば、2つの場合を', 16], ['見分けられてしまう', 16], null, ['P ≠ NP なら', 18, C.a, 650], ['そのようなアルゴリズムは', 16], ['存在しない（定理5.3）', 16]]);
    TZ.note(g4, '点は論文の式から計算した');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['P ≠ NP なら', '最大 k 被覆は 1−1/e が限界'], ['より強い仮定を置けば', '集合被覆は ln n が限界']],
      venue: 'JOURNAL OF THE ACM 1998', title: ['A Threshold of ln n', 'for Approximating Set Cover'], tsize: 32,
      sub: '集合被覆の近似には ln n という境目がある', authors: ['Uriel Feige'], url: 'doi.org/10.1145/285055.285059'
    });
    return S;
  }

  function op(e, v) { e.setAttribute('opacity', v); }
  // show item i of a list of mutually exclusive labels
  function pick(list, i) { list.forEach(function (e, n) { op(e, n === i ? 1 : 0); }); }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1
    S.o1.forEach(function (e, i) { op(e, seg(t, 0.8 + i * 0.4, 1.2 + i * 0.4)); });
    op(S.n1, seg(t, 1.4, 1.8));
    op(S.r1[0], seg(t, 2.4, 2.9)); op(S.r1[1], seg(t, 3.8, 4.3));
    pick(S.m1, t < 2.7 ? -1 : t < 4.1 ? 0 : 1);
    op(S.p1, seg(t, 4.2, 5));
    // scene 2
    S.q2.forEach(function (e) { op(e, seg(t, 10, 10.8)); });
    op(S.p2, seg(t, 9.4, 10.2));
    // scene 3: one more set every 1.1 s, first the good row, then the bad row
    var nu = Math.min(2, Math.floor((t - 17) / 0.9)), nv = Math.min(2, Math.floor((t - 20) / 1.0));
    S.u3.forEach(function (c) { var i = c.v[0], on = t >= 17 && i <= nu; c.e.setAttribute('fill', on ? [B1, B2, B3][i] : '#fff'); c.e.setAttribute('stroke', on ? B1 : C.gray); });
    S.v3.forEach(function (c) {
      var i = c.v[0] === 0 ? 0 : c.v[1] === 0 ? 1 : c.v[2] === 0 ? 2 : 9, on = t >= 20 && i <= nv;
      c.e.setAttribute('fill', on ? [A1, A2, A3][i] : '#fff'); c.e.setAttribute('stroke', on ? A1 : C.gray);
    });
    pick(S.nu, t >= 17 ? nu : -1); pick(S.nv, t >= 20 ? nv : -1);
    op(S.p3, seg(t, 16.8, 17.6));
    // scene 4
    S.d4.forEach(function (d, i) { var o = seg(t, 26 + i * 0.11, 26.3 + i * 0.11); op(d[0], o); if (d[1]) op(d[1], o); });
    op(S.l4, seg(t, 28.2, 28.8)); S.t4.forEach(function (e, i) { op(e, seg(t, [26.4, 27, 28.4][i], [27, 27.6, 29][i])); });
    op(S.p4, seg(t, 28.4, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
