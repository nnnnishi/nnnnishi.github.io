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
// teaser-scenes.js — Wang, Peura & Wiesemann, Randomized Assortment Optimization
// (Operations Research 2024; read as the accepted manuscript in Aaltodoc). Unofficial explainer.
// Scenes 1-3 use Example 1 / Table 1 of the paper; intermediate mixtures in scene 3 are computed from the MNL revenue formula.
// Scene 4 uses Table 5 (real data, n = 300).
// Colours: orange = one assortment fixed in advance; blue = randomized assortment.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg, T = TZ.T;
  var CAPTIONS = [
    { ja: '推定値を信じて品揃えを選ぶと、好みがずれていたときに収益が落ちうる。', en: '' },
    { ja: '<span class="A">品揃えを1つに決める</span>と、どれを選んでも弱いずれ方が残る。', en: '' },
    { ja: '弱点の違う品揃えを<span class="B">確率的に混ぜる</span>と、最悪の場合の期待収益が上がる。', en: '' },
    { ja: '実データでも、備える範囲が広いほど<span class="B">混ぜる効果</span>が大きかった。', en: '' },
    { ja: '並べる数に上限があるときや選択モデルが複雑なとき、混ぜる効果が出やすい。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40], PX = 690;
  var A = [19 / 3, 5.48, 23 / 3], B = [17 / 3, 27.7 / 4.3, 10.9 / 2.3], QM = 0.524;
  var NAMES = ['推定値どおり', 'ずれ方1', 'ずれ方2'];
  function rev(i, q) { return A[i] * (1 - q) + B[i] * q; }
  function worst(q) { return Math.min(rev(0, q), rev(1, q), rev(2, q)); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // scene 1: nominal assortment {1,2} under three valuations
    var g1 = S.g[0], Y1 = 440, SY = 42;
    T(g1, 70, 74, '商品1・2を並べたときの期待収益', { 'font-size': 17, 'font-weight': 600 });
    [0, 2, 4, 6, 8].forEach(function (v) {
      el('line', { x1: 110, x2: 620, y1: Y1 - v * SY, y2: Y1 - v * SY, stroke: v ? C.hair : C.ink, 'stroke-width': v ? 1 : 1.5 }, g1);
      T(g1, 98, Y1 - v * SY + 5, String(v), { 'font-size': 15, 'text-anchor': 'end', fill: C.muted });
    });
    S.b1 = [6.33, 5.48, 7.67].map(function (v, i) {
      var x = 150 + i * 160, r = el('rect', { x: x, width: 110, rx: 4, fill: i === 1 ? C.a : C.gray }, g1);
      var t = T(g1, x + 55, Y1 - v * SY + 34, v.toFixed(2), { 'font-size': 23, 'font-weight': 700, 'text-anchor': 'middle', fill: i === 1 ? '#fff' : C.ink });
      T(g1, x + 55, Y1 + 30, NAMES[i], { 'font-size': 17, 'font-weight': 600, 'text-anchor': 'middle' });
      return { r: r, t: t, h: v * SY, t0: 0.8 + i * 1.2 };
    });
    S.p1 = TZ.panel(g1, PX, 150, '客の好みは推定値', C.ink, [['3商品から2つまで選ぶ', 16], ['推定値どおりなら', 16], ['商品1・2が最も良い', 16], null, ['ところが、好みが', 16, C.a], ['「ずれ方1」のとおりなら', 16, C.a], ['5.48 まで下がる', 16, C.a, 600]]);
    TZ.note(g1, '論文の Table 1 の値から作図');

    // scene 2: table of three assortments, worst cell marked
    var g2 = S.g[1], cx = [250, 365, 480, 595], M = [['商品1・2', 6.33, 5.48, 7.67, 1], ['商品1・3', 6.00, 5.63, 7.58, 1], ['商品2・3', 5.67, 6.44, 4.74, 2]];
    T(g2, 70, 74, '品揃えごとの期待収益', { 'font-size': 17, 'font-weight': 600 });
    NAMES.forEach(function (n, i) { T(g2, cx[i], 130, n, { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' }); });
    T(g2, cx[3], 130, '最悪', { 'font-size': 16, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    el('line', { x1: 70, x2: 645, y1: 146, y2: 146, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    S.r2 = M.map(function (m, i) {
      var g = el('g', {}, g2), y = 205 + i * 90;
      T(g, 76, y + 7, m[0], { 'font-size': 19, 'font-weight': 600 });
      [0, 1, 2].forEach(function (k) {
        var w = m[4] === k;
        if (w) el('rect', { x: cx[k] - 44, y: y - 27, width: 88, height: 54, rx: 8, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, g);
        T(g, cx[k], y + 8, m[k + 1].toFixed(2), { 'font-size': 22, 'font-weight': w ? 700 : 400, fill: w ? C.a : C.ink, 'text-anchor': 'middle' });
      });
      T(g, cx[3], y + 8, m[m[4] + 1].toFixed(2), { 'font-size': 24, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
      if (i < 2) el('line', { x1: 70, x2: 645, y1: y + 45, y2: y + 45, stroke: C.hair, 'stroke-width': 1 }, g);
      return g;
    });
    S.p2 = TZ.panel(g2, PX, 150, '1つに決める場合', C.a, [['最悪の場合が最も良いのは', 16], ['商品1・3の 5.63', 16, C.a, 600], null, ['商品1・2の弱点はずれ方1', 16], ['商品2・3の弱点はずれ方2', 16], null, ['弱点が違うことを使う', 16, C.b, 600]]);
    TZ.note(g2, '論文の Table 1 の値。2商品を並べる品揃えだけを示した');

    // scene 3: worst case as a function of the mixing probability
    var g3 = S.g[2], X = function (q) { return 120 + q * 400; }, Y = function (v) { return 430 - (v - 4.5) * 98; };
    S.X = X; S.Y = Y;
    T(g3, 70, 74, '期待収益', { 'font-size': 17, 'font-weight': 600 });
    [5, 6, 7].forEach(function (v) {
      el('line', { x1: 120, x2: 520, y1: Y(v), y2: Y(v), stroke: C.hair, 'stroke-width': 1 }, g3);
      T(g3, 108, Y(v) + 5, String(v), { 'font-size': 15, 'text-anchor': 'end', fill: C.muted });
    });
    el('line', { x1: 120, x2: 520, y1: 430, y2: 430, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    [0, 0.5, 1].forEach(function (q) { T(g3, X(q), 453, String(q), { 'font-size': 15, 'text-anchor': 'middle', fill: C.muted }); });
    T(g3, 320, 484, '商品2・3を見せる確率（残りは商品1・2）', { 'font-size': 16, 'text-anchor': 'middle', fill: C.muted });
    [0, 1, 2].forEach(function (i) {
      el('line', { x1: X(0), x2: X(1), y1: Y(A[i]), y2: Y(B[i]), stroke: C.muted, 'stroke-width': 1.6, 'stroke-dasharray': '6 5' }, g3);
      T(g3, 530, Y(B[i]) + 5, NAMES[i], { 'font-size': 15, fill: C.muted });
    });
    el('line', { x1: X(0), x2: X(1), y1: Y(5.625), y2: Y(5.625), stroke: C.a, 'stroke-width': 2.5 }, g3);
    T(g3, 530, Y(5.625) + 24, '1つなら 5.63', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    S.env = el('polyline', { fill: 'none', stroke: C.b, 'stroke-width': 4.5, 'stroke-linejoin': 'round' }, g3);
    S.dot = el('circle', { r: 9, fill: C.b }, g3);
    S.stem = el('line', { stroke: C.b, 'stroke-width': 1.4 }, g3);
    S.val = el('text', { 'font-size': 26, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle', stroke: '#fff', 'stroke-width': 6, 'paint-order': 'stroke' }, g3);
    S.p3 = TZ.panel(g3, PX, 150, '2つの品揃えを混ぜる', C.b, [['商品1・2 を 0.476', 16], ['商品2・3 を 0.524', 16], null, ['最悪の場合の期待収益', 16], ['5.63 → 5.98', 24, C.b, 700], null, ['見せる確率は先に決まり、', 16, C.muted], ['どちらが出るかは', 16, C.muted], ['見せるときに決まる', 16, C.muted]]);
    TZ.note(g3, '論文の例1から解説者が計算');

    // scene 4: Table 5
    var g4 = S.g[3];
    T(g4, 70, 74, '最悪の場合の期待収益の改善', { 'font-size': 17, 'font-weight': 600 });
    S.b4 = TZ.pairs(g4, { x0: 190, x1: 590, v0: 0, v1: 12, y0: 112, rowH: 82, t0: 24.8, dt: 0.8, ticks: [0, 4, 8, 12], fmt: function (v) { return v + '%'; },
      rows: [[0.3, 0.56, 0.78], [0.4, 0.76, 2.74], [0.5, 0.88, 6.62], [0.6, 1.02, 11.73]].map(function (r) { return { label: 'ずれの幅 ' + r[0], a: r[1], b: r[2], la: r[1].toFixed(2) + '%', lb: r[2].toFixed(2) + '%' }; }) });
    S.p4 = TZ.panel(g4, PX, 150, 'バッグの好みの調査', C.ink, [['330 人、300 商品', 16], null, ['品揃えを1つに決める', 16, C.a, 600], ['品揃えを混ぜる', 16, C.b, 600], null, ['好みの割合を信じて選んだ', 16, C.muted], ['品揃えと比べた増加率', 16, C.muted]]);
    TZ.note(g4, '論文の Table 5 の値から作図');

    TZ.title(S.g[4], {
      cards: [['備えるもの', '選択モデルの推定誤差'], ['選ぶもの', '品揃えの確率分布']],
      venue: 'OPERATIONS RESEARCH 2024', title: ['Randomized Assortment Optimization'], tsize: 34,
      sub: '確率的に選ぶ品揃えの最適化', authors: ['Zhengchao Wang, Heikki Peura, Wolfram Wiesemann'], url: 'doi.org/10.1287/opre.2022.0129'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.b1.forEach(function (b) {
      var h = b.h * seg(t, b.t0, b.t0 + 0.9);
      b.r.setAttribute('height', h); b.r.setAttribute('y', 440 - h); b.t.setAttribute('opacity', seg(t, b.t0 + 0.7, b.t0 + 1.1));
    });
    S.p1.setAttribute('opacity', seg(t, 4, 4.8));
    S.r2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.8 + i * 1.2, 9.5 + i * 1.2)); });
    S.p2.setAttribute('opacity', seg(t, 12.2, 13));
    // sweep the probability 0 -> 1 -> best
    var q = t < 20 ? H.clamp((t - 16.8) / 2.8) : 1 - (1 - QM) * seg(t, 20.1, 21.1), end = t < 20 ? q : 1, pts = [], k;
    for (k = 0; k <= 60; k++) { var u = end * k / 60; pts.push(S.X(u).toFixed(1) + ',' + S.Y(worst(u)).toFixed(1)); }
    S.env.setAttribute('points', pts.join(' '));
    var x = S.X(q), y = S.Y(worst(q));
    S.dot.setAttribute('cx', x); S.dot.setAttribute('cy', y);
    S.stem.setAttribute('x1', x); S.stem.setAttribute('x2', x); S.stem.setAttribute('y1', y + 10); S.stem.setAttribute('y2', 430);
    S.val.setAttribute('x', x); S.val.setAttribute('y', y - 18); S.val.textContent = worst(q).toFixed(2);
    S.p3.setAttribute('opacity', seg(t, 20.8, 21.6));
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 28.6, 29.4));
  }
  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 22 });
})();
