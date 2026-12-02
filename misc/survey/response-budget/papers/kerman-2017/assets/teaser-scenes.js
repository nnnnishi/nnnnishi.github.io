// ---- shared helpers for the response-budget explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Kerman, Wang, Vaver, Estimating Ad Effectiveness using Geo Experiments in a
// Time-Based Regression Framework (Google, 2017). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses values stated in the text: design example
// (cost per unit CI half-width predicted $11,000, actual $11,329), simulation squared-bias share 0.04%.
// Colours: orange = counterfactual predicted from the control group; blue = observed treatment / effect.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '地域ベースの回帰は地域1つが1点なので、地域が少ないと点が足りない。', en: '' },
    { ja: 'TBR は処置群と対照群を2本の時系列にまとめ、時間を観測の単位にする。', en: '' },
    { ja: '実験前の関係から<span class="A">反実仮想</span>を予測し、観測との差を積み上げて<span class="B">累積の効果</span>を出す。', en: '' },
    { ja: '設計の例では、区間の半幅1単位あたりの広告費の予測と実際の差は約3%だった。', en: '' },
    { ja: 'どの期間の効果を推定するのかを明示し、地域が少なくても使える地域実験の分析法。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 680;
  var N = 40, PRE = 24, X0 = 80, X1 = 600;
  function xs(i) { return X0 + i / (N - 1) * (X1 - X0); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    var r = H.rng(11), ctrl = [], trt = [], cf = [];
    for (var i = 0; i < N; i++) {
      var season = 30 * Math.sin(i / 5) + 10 * Math.sin(i / 2.3);
      ctrl.push(season + (r() - 0.5) * 8);
    }
    for (i = 0; i < N; i++) {
      var base = 0.9 * ctrl[i] + (r() - 0.5) * 7;
      cf.push(0.9 * ctrl[i]);
      trt.push(base + (i >= PRE && i < PRE + 10 ? 32 : 0));
    }
    function path(arr, y0, from, to) {
      var d = '';
      for (var i = from; i < to; i++) d += (i === from ? 'M' : 'L') + xs(i).toFixed(1) + ',' + (y0 - arr[i]).toFixed(1);
      return d;
    }

    // ===== scene 1: few geos -> few points =====
    var g1 = S.g[0];
    var ax = 110, ay = 420;
    el('line', { x1: ax, x2: ax + 420, y1: ay, y2: ay, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: ax, x2: ax, y1: ay, y2: ay - 290, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, ax + 420, ay + 28, '実験前の反応', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g1, ax, ay - 300, '実験期間の反応', { 'font-size': 15, fill: C.muted });
    S.many1 = el('g', {}, g1);
    var rr = H.rng(3);
    for (i = 0; i < 40; i++) { var u = rr(); el('circle', { cx: ax + 20 + u * 380, cy: ay - 20 - u * 240 + (rr() - 0.5) * 30, r: 4, fill: C.gray }, S.many1); }
    S.few1 = el('g', {}, g1);
    [[0.3, 1], [0.7, 0]].forEach(function (p) { el('circle', { cx: ax + 20 + p[0] * 380, cy: ay - 20 - p[0] * 240 - p[1] * 30, r: 9, fill: p[1] ? C.b : C.gray }, S.few1); });
    T(S.few1, ax + 200, ay + 70, '地域が2つなら点も2つ', { 'font-size': 17, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 140, '地域ベースの回帰', C.a, [['地域 1 つ = 観測 1 点', 15], ['検出力は地域の数から', 15], null, ['小さな国、対の市場の', 15, C.muted], ['実験では使いにくい', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2 & 3: two time series =====
    function series(g, withCF) {
      var o = {};
      el('rect', { x: xs(PRE) - 6, y: 90, width: xs(PRE + 14) - xs(PRE) + 6, height: 380, fill: C.bsoft }, g);
      T(g, (X0 + xs(PRE)) / 2, 490, '実験前', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      T(g, xs(PRE + 5), 490, '介入', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, xs(PRE + 12), 490, 'クールダウン', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      el('line', { x1: xs(PRE + 10), x2: xs(PRE + 10), y1: 90, y2: 470, stroke: C.muted, 'stroke-dasharray': '4 4' }, g);
      T(g, X0, 335, '対照群 x', { 'font-size': 15, fill: C.muted });
      el('path', { d: path(ctrl, 400, 0, N), fill: 'none', stroke: C.gray, 'stroke-width': 3 }, g);
      T(g, X0, 185, '処置群 y', { 'font-size': 15, fill: C.b });
      o.trt = el('path', { d: path(trt, 250, 0, N), fill: 'none', stroke: C.b, 'stroke-width': 3 }, g);
      return o;
    }
    var g2 = S.g[1];
    S.s2 = series(g2);
    S.p2 = TZ.panel(g2, PX, 140, '時間ベースの回帰', C.b, [['各群の地域を合計して', 15], ['2 本の時系列にする', 15], null, ['検出力は実験前の長さと', 15, C.muted], ['2 本の相関から得る', 15, C.muted]]);
    TZ.note(g2, '模式図');

    var g3 = S.g[2];
    S.s3 = series(g3);
    S.cf3 = el('path', { d: path(cf, 250, PRE, N), fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '7 5' }, g3);
    S.fill3 = el('g', {}, g3);
    for (i = PRE; i < N; i++) {
      el('line', { x1: xs(i), x2: xs(i), y1: 250 - cf[i], y2: 250 - trt[i], stroke: C.b, 'stroke-width': 4, 'stroke-opacity': 0.35 }, S.fill3);
    }
    S.f3 = T(g3, PX, 140, 'y = α + βx + ε', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    S.p3 = TZ.panel(g3, PX, 190, '', C.ink, [['実験前で α, β を推定', 15], ['→ 反実仮想 y*（橙）', 15, C.a, 600], null, ['累積の効果', 15, C.b, 600], ['Δ(T) = Σ (y − y*)', 15, C.b, 600], null, ['iROAS = Δ(T) ÷', 15, C.muted], ['広告費の累積の増分', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: design example and simulation =====
    var g4 = S.g[3];
    T(g4, 70, 70, '設計の例：区間の半幅 1 単位あたりの広告費（論文 4.3 節）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.b4 = TZ.pairs(g4, {
      x0: 200, x1: 600, v0: 0, v1: 12000, y0: 130, rowH: 100, t0: 24.8, dt: 1.0, ticks: [0, 4000, 8000, 12000],
      fmt: function (v) { return '$' + (v / 1000) + 'k'; },
      rows: [
        { label: '事前の予測', a: 11000, la: '$11,000' },
        { label: '実際', b: 11329, lb: '$11,329' }
      ]
    });
    S.n4 = el('g', {}, g4);
    T(S.n4, 70, 400, 'シミュレーション（20 地域、各条件 2000 データセット）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    T(S.n4, 70, 432, '・90% と 50% の事後区間の被覆率はほぼ名目どおり', { 'font-size': 15, fill: C.ink });
    T(S.n4, 70, 460, '・平均二乗誤差に占める偏りの二乗は 0.04%', { 'font-size': 15, fill: C.ink });
    S.p4 = TZ.panel(g4, PX + 20, 140, '差は約 3%', C.b, [['実験前のデータで', 15], ['疑似的な実験をして', 15], ['必要な広告費を見積もる', 15]]);
    TZ.note(g4, '論文の本文の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['使える地域の数', '2 つから'], ['推定の対象', '累積の効果と iROAS']],
      venue: 'GOOGLE TECHNICAL REPORT 2017', title: ['Estimating Ad Effectiveness using Geo Experiments', 'in a Time-Based Regression Framework'], tsize: 26,
      sub: '時間ベースの回帰の枠組みによる、地域実験での広告効果の推定', authors: ['Jouni Kerman, Peng Wang, Jon Vaver'], url: 'research.google/pubs/pub45950'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.many1.setAttribute('opacity', 1 - seg(t, 2.4, 3.4));
    S.few1.setAttribute('opacity', seg(t, 3.0, 3.8));
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    S.p2.setAttribute('opacity', seg(t, 11.0, 11.8));
    S.cf3.setAttribute('opacity', seg(t, 17.6, 18.4));
    S.fill3.setAttribute('opacity', seg(t, 19.2, 20.2));
    S.f3.setAttribute('opacity', seg(t, 17.0, 17.6));
    S.p3.setAttribute('opacity', seg(t, 18.0, 18.8));
    TZ.renderBars(S.b4, t);
    S.n4.setAttribute('opacity', seg(t, 27.2, 28.0));
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
