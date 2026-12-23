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
// teaser-scenes.js — Chaudhari et al., Distributional Off-Policy Evaluation for Slate Recommendations (AAAI 2024).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図); the weights follow Equation 2 of the paper
// with 3 slots, 3 candidates each, uniform logging and a deterministic target. Scene 4 plots Table 1.
// Colours: orange = UnO (product of slot ratios); blue = SUnO (sum of slot ratios).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '報酬の平均が同じでも、悪い結果の起こりやすさは方策によって違う。', en: '' },
    { ja: '分布を推定する <span class="A">UnO</span> の重みは枠ごとの比の積なので、使えるログがごくわずかになる。', en: '' },
    { ja: '<span class="B">SUnO</span> は枠ごとの比を足して重みにし、一部の枠だけが一致したログも使う。', en: '' },
    { ja: '同じ件数のログなら、<span class="B">SUnO</span> の推定した分布のほうが正しい分布に近かった。', en: '' },
    { ja: '累積分布が枠ごとの和で書けるなら、リストの方策の報酬の分布を偏りなく推定できる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  var MATCH = [['8 / 27', '0', '−2'], ['12 / 27', '0', '1'], ['6 / 27', '0', '4'], ['1 / 27', '27', '7']];

  function matchTable(g, label, col, color) {
    T(g, 150, 70, '一致した枠', { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' });
    T(g, 350, 70, 'ログに占める割合', { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' });
    T(g, 550, 70, label, { 'font-size': 16, 'font-weight': 600, fill: color, 'text-anchor': 'middle' });
    el('line', { x1: 60, x2: 640, y1: 90, y2: 90, stroke: C.hair, 'stroke-width': 1.5 }, g);
    return MATCH.map(function (r, i) {
      var y = 112 + i * 88, q = el('g', {}, g);
      [0, 1, 2].forEach(function (k) { var on = k < i; el('rect', { x: 81 + k * 48, y: y, width: 42, height: 42, rx: 8, fill: on ? C.bsoft : '#fff', stroke: on ? C.b : C.gray, 'stroke-width': 1.8 }, q); });
      T(q, 350, y + 28, r[0], { 'font-size': 19, fill: C.ink, 'text-anchor': 'middle' });
      T(q, 550, y + 30, r[col], { 'font-size': 24, 'font-weight': 650, fill: color === C.a && r[col] === '0' ? C.muted : color, 'text-anchor': 'middle' });
      return q;
    });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    function hist(y0, name, data) {
      var g = el('g', {}, g1);
      T(g, 80, y0 - 128, name, { 'font-size': 18, 'font-weight': 600, fill: C.ink });
      el('line', { x1: 80, x2: 620, y1: y0, y2: y0, stroke: C.ink, 'stroke-width': 1.5 }, g);
      data.forEach(function (d) { el('rect', { x: 110 + d[0] * 76 - 27, y: y0 - d[1] * 200, width: 54, height: d[1] * 200, fill: d[0] === 0 ? C.a : C.gray }, g); });
      [0, 1, 2, 3, 4, 5, 6].forEach(function (v) { T(g, 110 + v * 76, y0 + 24, String(v), { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }); });
      return g;
    }
    S.h1 = hist(192, '方策 A', [[2, 0.25], [3, 0.5], [4, 0.25]]);
    S.h2 = hist(420, '方策 B', [[0, 0.25], [3, 0.5], [6, 0.25]]);
    T(g1, 350, 476, '報酬（縦は起こる確率）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.m1 = el('g', {}, g1);
    el('line', { x1: 338, x2: 338, y1: 80, y2: 192, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, S.m1);
    el('line', { x1: 338, x2: 338, y1: 308, y2: 420, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, S.m1);
    S.p1 = TZ.panel(g1, PX, 160, 'どちらも平均は 3', C.ink, [['B では 4 回に 1 回、', 16], ['報酬が 0 になる', 16, C.a, 650], null, ['平均だけを推定しても', 16], ['この違いはわからない', 16]]);
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    S.s2 = matchTable(g2, 'UnO の重み', 1, C.a);
    S.p2 = TZ.panel(g2, PX, 160, '比の積', C.a, [['1 枠でも外れると 0', 18, C.a, 650], null, ['使えるログは', 16], ['27 件に 1 件ほど', 16], null, ['枠が増えるほど', 16], ['さらに少なくなる', 16]]);
    TZ.note(g2, '模式図（3 枠、各 3 択、均等なログ）');

    // ===== scene 3 =====
    var g3 = S.g[2];
    S.s3 = matchTable(g3, 'SUnO の重み', 2, C.b);
    S.p3 = TZ.panel(g3, PX, 150, '比の和', C.b, [['3 × 一致の数 − 3 + 1', 18, C.b, 650], null, ['報酬がしきい値以下の', 16], ['ログの重みを足すと、', 16], ['累積分布の推定値になる', 16], null, ['仮定：累積分布が', 16], ['枠ごとの関数の和', 16]]);
    TZ.note(g3, '模式図（3 枠、各 3 択、均等なログ）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 48, '正しい分布とのずれ（KS 統計量。小さいほど良い）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    function lines(x0, title, xs, ua, ub, xl) {
      var g = el('g', {}, g4), X = function (i) { return x0 + 20 + i * 66; }, Y = function (v) { return 420 - v * 660; };
      T(g, x0, 88, title, { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      [0, 0.1, 0.2, 0.3, 0.4].forEach(function (v) {
        el('line', { x1: x0, x2: x0 + 238, y1: Y(v), y2: Y(v), stroke: v ? C.hair : C.ink, 'stroke-width': v ? 1 : 1.5 }, g);
        T(g, x0 - 8, Y(v) + 5, v ? v.toFixed(1) : '0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
      });
      xs.forEach(function (s, i) { T(g, X(i), 444, s, { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }); });
      T(g, x0 + 119, 470, xl, { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      var pts = [];
      [[ua, C.a], [ub, C.b]].forEach(function (p) {
        p[0].forEach(function (v, i) {
          var q = el('g', {}, g); if (i) el('line', { x1: X(i - 1), y1: Y(p[0][i - 1]), x2: X(i), y2: Y(v), stroke: p[1], 'stroke-width': 2.5 }, q);
          el('circle', { cx: X(i), cy: Y(v), r: 5.5, fill: p[1] }, q); pts.push([q, i]);
        });
      });
      return pts;
    }
    S.l4 = lines(100, '合成データ', ['500', '1千', '5千', '1万'], [0.256, 0.191, 0.098, 0.077], [0.131, 0.102, 0.059, 0.049], 'ログの件数')
      .concat(lines(410, 'MovieLens', ['50万', '100万', '500万', '1千万'], [0.441, 0.410, 0.319, 0.252], [0.169, 0.173, 0.181, 0.184], 'ログの件数'));
    S.p4 = TZ.panel(g4, PX + 10, 150, null, null, [['UnO', 20, C.a, 650], ['仮定なし', 16], null, ['SUnO', 20, C.b, 650], ['枠ごとの和を仮定', 16], null, ['MovieLens では仮定が', 16], ['成り立たず、ログを', 16], ['増やしてもずれが残る', 16]]);
    TZ.note(g4, '論文の Table 1 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['推定するもの', '報酬の累積分布'], ['分散の規模', '枠の数に比例']],
      venue: 'AAAI 2024', title: ['Distributional Off-Policy Evaluation', 'for Slate Recommendations'], tsize: 34,
      sub: 'スレート推薦のための分布のオフ方策評価', authors: ['Shreyas Chaudhari, David Arbour,', 'Georgios Theocharous, Nikos Vlassis'], url: 'arxiv.org/abs/2308.14165'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.h1.setAttribute('opacity', seg(t, 0.8, 1.6)); S.h2.setAttribute('opacity', seg(t, 2.0, 2.8));
    S.m1.setAttribute('opacity', seg(t, 3.2, 3.8)); S.p1.setAttribute('opacity', seg(t, 3.8, 4.6));
    S.s2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.8 + i * 0.6, 9.5 + i * 0.6)); });
    S.p2.setAttribute('opacity', seg(t, 11.6, 12.4));
    S.s3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.8 + i * 0.6, 17.5 + i * 0.6)); });
    S.p3.setAttribute('opacity', seg(t, 19.6, 20.4));
    S.l4.forEach(function (p) { p[0].setAttribute('opacity', seg(t, 24.8 + p[1] * 0.6, 25.4 + p[1] * 0.6)); });
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
