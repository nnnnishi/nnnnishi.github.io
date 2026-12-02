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
// teaser-scenes.js — Nuara, Trovò, Gatti, Restelli, A Combinatorial-Bandit Algorithm for the Online Joint
// Bid/Budget Optimization of Pay-per-Click Advertising Campaigns (AAAI 2018). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses the cost per acquisition stated in the text
// (experts ~83 EUR; AdComB-TS ~62 EUR and ~50 EUR in its first and second month).
// Colours: orange = unknown curves / the experts' cost; blue = AdComB.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '毎日、サブキャンペーンごとに入札額と日予算を決める。<span class="A">クリック数の反応は分からない</span>。', en: '' },
    { ja: 'クリック数は予算が費用の上限に届くまで予算に比例し、届くとクリック数の上限で止まる。', en: '' },
    { ja: '<span class="B">AdComB</span> は2つの上限を入札額のガウス過程で学び、引いた値で予算を動的計画法で配る。', en: '' },
    { ja: '実際のローン商品の広告では、獲得単価が専門家の運用の約83ユーロから約50ユーロまで下がった。', en: '' },
    { ja: '反応曲線を学びながら入札額と予算を同時に決める組合せバンディットの出発点。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 680;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    S.c1 = [0, 1, 2, 3].map(function (i) {
      var g = el('g', {}, g1), y = 110 + i * 85;
      el('rect', { x: 80, y: y, width: 510, height: 64, rx: 10, fill: '#fff', stroke: C.hair, 'stroke-width': 1.5 }, g);
      T(g, 100, y + 39, 'サブキャンペーン ' + (i + 1), { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      T(g, 320, y + 39, '入札額 ?', { 'font-size': 16, fill: C.a });
      T(g, 450, y + 39, '日予算 ?', { 'font-size': 16, fill: C.a });
      return g;
    });
    S.s1 = T(g1, 80, 470, '日予算の合計 ≤ その日の予算', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.p1 = TZ.panel(g1, PX, 150, '目的', C.ink, [['クリック1回の価値 ×', 15], ['クリック数 の和を最大に', 15], null, ['反応は運用しながら', 15, C.muted], ['学ぶしかない', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: n_sat(x) * min{1, y / c_sat(x)} =====
    var g2 = S.g[1], ox = 120, oy = 430, w = 440, h = 290;
    el('line', { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: ox, y1: oy, x2: ox, y2: oy - h, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, ox + w, oy + 30, '日予算 y', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g2, ox - 10, oy - h - 14, 'クリック数', { 'font-size': 15, fill: C.muted });
    var cs = 0.5 * w, ns = 0.8 * h;
    S.cv2 = el('path', { d: 'M' + ox + ' ' + oy + ' L' + (ox + cs) + ' ' + (oy - ns) + ' L' + (ox + w - 10) + ' ' + (oy - ns), fill: 'none', stroke: C.ink, 'stroke-width': 2.8 }, g2);
    S.a2 = el('g', {}, g2);
    el('line', { x1: ox + cs, x2: ox + cs, y1: oy, y2: oy - ns, stroke: C.muted, 'stroke-dasharray': '4 4' }, S.a2);
    T(S.a2, ox + cs, oy + 30, 'c_sat(x)', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    T(S.a2, ox + cs + 20, oy - ns - 14, 'n_sat(x)（入札額 x での上限）', { 'font-size': 15, fill: C.ink });
    S.p2 = TZ.panel(g2, PX, 150, 'クリック数のモデル', C.ink, [['n(x, y) =', 16], ['n_sat(x)·min{1, y / c_sat(x)}', 15], null, ['c_sat：入札額 x での', 15, C.muted], ['最大の費用', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: GP samples + DP =====
    var g3 = S.g[2];
    var gx = 90, gy = 300, gw = 360, gh = 190;
    el('line', { x1: gx, y1: gy, x2: gx + gw, y2: gy, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: gx, y1: gy, x2: gx, y2: gy - gh, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, gx + gw, gy + 26, '入札額 x', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g3, gx, 86, 'n_sat(x) のガウス過程と、事後分布から引いた標本', { 'font-size': 15, fill: C.b });
    function f(u) { return 0.85 * (1 - Math.exp(-2.5 * u)); }
    var R = H.rng(3);
    S.smp3 = [0, 1, 2].map(function (k) {
      var ph = R() * 6, amp = 0.06 + 0.04 * k, p = [];
      for (var i = 0; i <= 40; i++) { var u = i / 40; p.push((gx + u * gw) + ' ' + (gy - Math.min(1, Math.max(0, f(u) + amp * Math.sin(5 * u + ph) * u)) * gh)); }
      return el('path', { d: 'M' + p.join(' L'), fill: 'none', stroke: C.b, 'stroke-width': 1.8, 'stroke-opacity': 0.55 }, g3);
    });
    var mu = []; for (var i = 0; i <= 40; i++) { var u = i / 40; mu.push((gx + u * gw) + ' ' + (gy - f(u) * gh)); }
    S.mu3 = el('path', { d: 'M' + mu.join(' L'), fill: 'none', stroke: C.b, 'stroke-width': 3 }, g3);
    S.k3 = el('g', {}, g3);
    T(S.k3, gx, 360, '動的計画法で予算を分ける（計算量 O(NH²)）', { 'font-size': 15, fill: C.b });
    var alloc = [0.22, 0.34, 0.14, 0.30], ax = gx;
    alloc.forEach(function (a, j) {
      el('rect', { x: ax, y: 375, width: a * 480 - 3, height: 32, rx: 6, fill: C.b, 'fill-opacity': 0.25 + 0.18 * j }, S.k3);
      T(S.k3, ax + a * 240, 397, 'S' + (j + 1), { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
      ax += a * 480;
    });
    T(S.k3, gx, 436, '予算の各値では、最良の入札額を数え上げる', { 'font-size': 14, fill: C.muted });
    S.p3 = TZ.panel(g3, PX, 150, 'AdComB', C.b, [['TS：事後分布の標本', 15], ['BUCB：楽観的な分位点', 15], null, ['c_sat も別の', 15, C.muted], ['1次元のガウス過程で学ぶ', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: cost per acquisition =====
    var g4 = S.g[3];
    T(g4, 70, 70, '1件の獲得あたりの費用（ユーロ。ローン商品の広告、論文の本文の値）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.b4 = TZ.pairs(g4, { x0: 250, x1: 590, v0: 0, v1: 100, y0: 140, rowH: 90, t0: 25, dt: 0.8, ticks: [0, 20, 40, 60, 80, 100],
      rows: [{ label: '専門家（1〜2か月目）', a: 83, la: '約83' }, { label: 'AdComB-TS（3か月目）', b: 62, lb: '約62' }, { label: 'AdComB-TS（4か月目）', b: 50, lb: '約50' }] });
    S.p4 = TZ.panel(g4, PX, 150, '約25% と約40% 減', C.b, [['13 のサブキャンペーン', 15], ['2017年の120日', 15], null, ['1日の計算は1分未満', 15, C.muted]]);
    TZ.note(g4, '論文の本文の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['獲得単価（専門家 → AdComB）', '約83 → 約50 ユーロ'], ['regret（合成データ）', '2次元 GP の半分未満']],
      venue: 'AAAI 2018', title: ['A Combinatorial-Bandit Algorithm for the Online', 'Joint Bid/Budget Optimization of', 'Pay-per-Click Advertising Campaigns'], tsize: 26,
      sub: 'クリック課金の広告の入札額と予算をオンラインで同時に最適化する', authors: ['A. Nuara, F. Trovò, N. Gatti, M. Restelli'], url: 'ojs.aaai.org/index.php/AAAI/article/view/11888'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.c1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.8 + i * 0.5, 1.3 + i * 0.5)); });
    S.s1.setAttribute('opacity', seg(t, 3.6, 4.2));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    S.cv2.setAttribute('opacity', seg(t, 9, 9.8));
    S.a2.setAttribute('opacity', seg(t, 10.6, 11.4));
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.8));
    S.mu3.setAttribute('opacity', seg(t, 16.6, 17.4));
    S.smp3.forEach(function (p, i) { p.setAttribute('opacity', seg(t, 17.6 + i * 0.4, 18.0 + i * 0.4)); });
    S.k3.setAttribute('opacity', seg(t, 19.6, 20.4));
    S.p3.setAttribute('opacity', seg(t, 19.0, 19.8));
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
