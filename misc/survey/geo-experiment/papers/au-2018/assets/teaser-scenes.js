// ---- shared helpers for the geo-experiment explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Au, A Time-Based Regression Matched Markets Approach for Designing Geo Experiments
// (Google, 2018). Unofficial explainer.
// Scene 1 and 3 are schematics (labelled 模式図). Scene 2 draws Example 1 (m1, m2 = m1^2/4, m3 = 6 - m1)
// with the Euclidean distances of Table 1. Scene 4 uses the Type I error rates of Examples 2 and 3.
// Colours: orange = randomisation / misleading distance; blue = matched-markets design.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '動きの違う地域が混ざると、<span class="A">無作為化しても対照群が処置群に似ない</span>ことがある。', en: '' },
    { ja: '時系列の距離で近い地域を選ぶと、TBR の線形の前提が崩れて誤った効果が出ることがある。', en: '' },
    { ja: '<span class="B">matched markets</span> は、TBR の前提の検定と R² の最小値を上げるように地域を1つずつ入れ替える。', en: '' },
    { ja: 'A/A テストで、対照群を選び直すと第1種の誤りが名目の 5% に近づいた。', en: '' },
    { ja: '無作為化の代わりに、分析モデルの前提で因果推定を支える設計である。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 660;

  function spark(g, x, y, w, h, f, n, color, sw) {
    var d = '';
    for (var k = 0; k <= n; k++) d += (k ? 'L' : 'M') + (x + k / n * w).toFixed(1) + ' ' + (y + h / 2 - f(k) * h / 2).toFixed(1);
    return el('path', { d: d, fill: 'none', stroke: color, 'stroke-width': sw || 2.5 }, g);
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: randomisation mixes two kinds of geos =====
    var g1 = S.g[0];
    var role = ['T', 'C', 'T', 'C', 'C', 'C'];
    S.tiles1 = [];
    for (var i = 0; i < 6; i++) {
      var x = 70 + (i % 3) * 180, y = 100 + Math.floor(i / 3) * 120;
      var g = el('g', {}, g1), ph = i % 2 ? Math.PI / 3 : 0;
      var box = el('rect', { x: x, y: y, width: 160, height: 90, rx: 10, fill: '#fff', stroke: C.hair, 'stroke-width': 2 }, g);
      spark(g, x + 12, y + 22, 136, 56, (function (p) { return function (k) { return Math.sin(k / 6 + p); }; })(ph), 40, C.gray);
      T(g, x + 12, y + 18, '地域 ' + (i + 1) + (i % 2 ? '（型 B）' : '（型 A）'), { 'font-size': 13, fill: C.muted });
      S.tiles1.push({ box: box, role: role[i] });
    }
    S.sum1 = el('g', {}, g1);
    T(S.sum1, 70, 380, '処置群の合計', { 'font-size': 14, fill: C.b, 'font-weight': 600 });
    spark(S.sum1, 180, 352, 200, 50, function (k) { return Math.sin(k / 6); }, 40, C.b, 3);
    T(S.sum1, 70, 450, '対照群の合計', { 'font-size': 14, fill: C.a, 'font-weight': 600 });
    spark(S.sum1, 180, 422, 200, 50, function (k) { return 0.25 * Math.sin(k / 6) + 0.75 * Math.sin(k / 6 + Math.PI / 3); }, 40, C.a, 3);
    S.p1 = TZ.panel(g1, PX, 160, '無作為化の弱点', C.a, [['地域が少ない', 15], ['ほかと違う地域がある', 15], ['予算・必須の地域がある', 15], null, ['→ 群が釣り合わない', 15, C.a, 600]]);
    TZ.note(g1, '模式図（論文の例2に近い設定）');

    // ===== scene 2: example 1 =====
    var g2 = S.g[1];
    function m1(t) { return 1.5 + Math.sin(Math.PI * t / 27 - Math.PI / 4); }
    var X0 = 70, X1 = 380, Y0 = 400, Y1 = 110;
    function px(t) { return X0 + t / 35 * (X1 - X0); }
    function py(v) { return Y0 - v / 6 * (Y0 - Y1); }
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.4 }, g2);
    el('line', { x1: X0, x2: X0, y1: Y0, y2: Y1 - 10, stroke: C.ink, 'stroke-width': 1.4 }, g2);
    T(g2, X1, Y0 + 24, '時点 t', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var fs = [[m1, C.ink, 'm₁（処置）'], [function (t) { return m1(t) * m1(t) / 4; }, C.a, 'm₂ = m₁²/4'], [function (t) { return 6 - m1(t); }, C.b, 'm₃ = 6 − m₁']];
    S.ln2 = fs.map(function (f, j) {
      var d = '';
      for (var t = 1; t <= 35; t++) d += (t > 1 ? 'L' : 'M') + px(t).toFixed(1) + ' ' + py(f[0](t)).toFixed(1);
      var gg = el('g', {}, g2);
      el('path', { d: d, fill: 'none', stroke: f[1], 'stroke-width': 3 }, gg);
      T(gg, px(35) + 8, py(f[0](35)) + 5, f[2], { 'font-size': 14, fill: f[1], 'font-weight': 600 });
      return gg;
    });
    // relation plots
    function rel(g, x0, y0, f, color, lab, ok) {
      el('rect', { x: x0, y: y0, width: 150, height: 120, rx: 8, fill: '#fff', stroke: C.hair }, g);
      var d = '';
      for (var t = 1; t <= 28; t++) {
        var a = m1(t), b = f(t);
        d += (t > 1 ? 'L' : 'M') + (x0 + 15 + (a - 0.5) / 2 * 120).toFixed(1) + ' ' + (y0 + 105 - (b - f.lo) / (f.hi - f.lo) * 90).toFixed(1);
      }
      el('path', { d: d, fill: 'none', stroke: color, 'stroke-width': 3 }, g);
      T(g, x0 + 75, y0 + 142, lab, { 'font-size': 14, fill: color, 'text-anchor': 'middle', 'font-weight': 600 });
      T(g, x0 + 75, y0 + 164, ok, { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    }
    S.rel2 = el('g', {}, g2);
    var f2 = function (t) { return m1(t) * m1(t) / 4; }; f2.lo = 0; f2.hi = 1.6;
    var f3 = function (t) { return 6 - m1(t); }; f3.lo = 3.4; f3.hi = 5.6;
    rel(S.rel2, 505, 110, f2, C.a, 'm₁ と m₂：曲がる', 'TBR は誤った効果');
    rel(S.rel2, 505, 300, f3, C.b, 'm₁ と m₃：直線', 'TBR は正しく 0');
    S.p2 = TZ.panel(g2, PX + 75, 160, 'ユークリッド距離', C.ink, [['d(m₁, m₂) = 0.59', 15, C.a, 600], ['d(m₁, m₃) = 10.39', 15, C.b, 600], null, ['距離は m₂ を選ぶ', 15], ['6つの距離すべてで', 15, C.muted], ['同じ判定', 15, C.muted]]);
    TZ.note(g2, '論文の例1の式と表1の値から作図');

    // ===== scene 3: hill climbing =====
    var g3 = S.g[2];
    // states per step: 0 unassigned, 1 control, 2 treatment
    S.steps3 = [
      [2, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      [2, 1, 0, 1, 1, 1, 1, 1, 1, 1],
      [2, 1, 0, 1, 0, 1, 1, 1, 1, 1],
      [2, 1, 0, 1, 0, 1, 1, 0, 1, 1],
      [2, 1, 0, 1, 0, 2, 1, 0, 1, 1],
      [2, 1, 0, 1, 0, 2, 1, 0, 1, 0]
    ];
    S.fv3 = [[0.30, 0.22, 0.55], [0.38, 0.34, 0.60], [0.47, 0.41, 0.66], [0.58, 0.52, 0.70], [0.50, 0.45, 0.68], [0.61, 0.57, 0.72]];
    S.cells3 = [];
    for (var c = 0; c < 10; c++) {
      var cx = 70 + c * 54;
      S.cells3.push(el('rect', { x: cx, y: 120, width: 44, height: 44, rx: 8, fill: '#fff', stroke: C.hair, 'stroke-width': 2 }, g3));
      T(g3, cx + 22, 188, String(c + 1), { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    }
    T(g3, 70, 106, '地域', { 'font-size': 14, fill: C.muted });
    [[C.b, '処置'], [C.gray, '対照'], ['#fff', '割り当てない']].forEach(function (l, i) {
      el('rect', { x: 260 + i * 100, y: 92, width: 14, height: 14, fill: l[0], stroke: C.hair }, g3);
      T(g3, 280 + i * 100, 104, l[1], { 'font-size': 13, fill: C.ink });
    });
    S.stepLab = el('text', { x: 70, y: 230, 'font-size': 15, 'font-weight': 600, fill: C.b }, g3);
    var names = ['CUSUM 検定の p 値', 'Breusch-Godfrey の p 値', 'TBR の R²'];
    S.fb3 = names.map(function (n, i) {
      var y = 280 + i * 54;
      T(g3, 260, y + 20, n, { 'font-size': 14, fill: C.ink, 'text-anchor': 'end' });
      el('rect', { x: 270, y: y, width: 300, height: 26, rx: 4, fill: C.panel }, g3);
      return el('rect', { x: 270, y: y, width: 0, height: 26, rx: 4, fill: C.gray }, g3);
    });
    T(g3, 270, 460, 'f = 3つの最小値（いちばん短い棒）を最大にする', { 'font-size': 14, fill: C.muted });
    S.p3 = TZ.panel(g3, PX + 20, 150, '山登り法', C.b, [['マッチング：', 15, C.ink, 600], ['対照群を1地域ずつ', 15], ['入れたり外したり', 15], null, ['拡大：', 15, C.ink, 600], ['処置群に1地域を足す', 15], null, ['処置群の大きさごとに', 15, C.muted], ['設計を1つ返す', 15, C.muted]]);
    TZ.note(g3, '模式図（棒の値は説明用）');

    // ===== scene 4: Type I error =====
    var g4 = S.g[3];
    var sc = function (v) { return 260 + v / 50 * 330; };
    el('line', { x1: sc(5), x2: sc(5), y1: 130, y2: 360, stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, g4);
    T(g4, sc(5) + 6, 124, '名目 5%', { 'font-size': 13, fill: C.ink });
    S.b4 = TZ.pairs(g4, {
      x0: 260, x1: 590, v0: 0, v1: 50, y0: 150, rowH: 100, t0: 25.0, dt: 1.0, ticks: [0, 10, 20, 30, 40, 50],
      fmt: function (v) { return v + '%'; },
      rows: [{ label: '例2（シミュレーション）', a: 42.3, la: '無作為化 42.3%', b: 8.7, lb: 'matched 8.7%' },
             { label: '例3（実データ 50地域）', a: 25.3, la: '無作為化 25.3%', b: 6.7, lb: 'matched 6.7%' }]
    });
    S.p4 = TZ.panel(g4, PX + 40, 160, '第1種の誤り', C.ink, [['真の効果 0 で', 15], ['1,000 回ずつ', 15], null, ['RMSE も下がった', 15, C.b, 600], ['例3：0.563 → 0.312', 15, C.b]]);
    TZ.note(g4, '論文の表2・表3の値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['設計の候補', '処置群の大きさごと'], ['第1種の誤り（実データ）', '25.3% → 6.7%']],
      venue: 'GOOGLE TECHNICAL REPORT 2018', title: ['A Time-Based Regression Matched Markets', 'Approach for Designing Geo Experiments'], tsize: 28,
      sub: 'TBR に合わせた matched markets 設計', authors: ['Timothy C. Au'], url: 'research.google/pubs/pub48983'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var k1 = seg(t, 1.6, 2.4);
    S.tiles1.forEach(function (o) {
      o.box.setAttribute('stroke', o.role === 'T' ? H.mix(C.hair, C.b, k1) : H.mix(C.hair, C.a, k1));
    });
    S.sum1.setAttribute('opacity', seg(t, 3.4, 4.2));
    S.p1.setAttribute('opacity', seg(t, 5.0, 5.8));
    S.ln2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.6 + i * 0.6, 9.2 + i * 0.6)); });
    S.rel2.setAttribute('opacity', seg(t, 11.0, 11.8));
    S.p2.setAttribute('opacity', seg(t, 12.6, 13.4));
    var st = Math.max(0, Math.min(5, Math.floor((t - 17.0) / 1.1)));
    if (t < 17.0) st = 0;
    S.steps3[st].forEach(function (v, i) { S.cells3[i].setAttribute('fill', v === 2 ? C.b : v === 1 ? C.gray : '#fff'); });
    S.stepLab.textContent = st === 0 ? '開始：地域1は必ず処置' : st === 4 ? '拡大：地域6を処置群へ' : st === 5 ? 'マッチング（処置 2 地域）' : 'マッチング：f が上がる地域を外す';
    var fv = S.fv3[st], mn = Math.min.apply(null, fv);
    S.fb3.forEach(function (r, i) {
      r.setAttribute('width', 300 * fv[i] * seg(t, 16.4, 17.0));
      r.setAttribute('fill', fv[i] === mn ? C.b : C.gray);
    });
    S.p3.setAttribute('opacity', seg(t, 18.0, 18.8));
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
