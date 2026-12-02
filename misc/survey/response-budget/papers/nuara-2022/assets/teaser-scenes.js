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
// teaser-scenes.js — Nuara, Trovò, Gatti, Restelli, Online Joint Bid/Daily Budget Optimization of Internet
// Advertising Campaigns (Artificial Intelligence 2022; arXiv 2003.01452). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses the regrets stated in the text for Experiment 3,
// setting 1, t = 100 (F-TS 170, F-UCB 279, U-UCB 444, U-TS 485). Scene 5 uses the cost per lead in the text.
// Colours: orange = unknown click curves / regret; blue = the AdComb algorithms.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '毎日、総予算の上限のもとで、各キャンペーンの入札額と日予算を決める。<span class="A">クリック数の反応は分からない</span>。', en: '' },
    { ja: 'クリック数は日予算に比例して増え、入札額で決まる上限で頭打ちになるとモデル化する。', en: '' },
    { ja: '<span class="B">ガウス過程で曲線を推定し</span>、楽観的な値や標本でナップサックを解いて予算を配る。', en: '' },
    { ja: '合成データでは、分解したモデルとトンプソン抽出の組み合わせ（F-TS）の regret が最も小さかった。', en: '' },
    { ja: '実際のローン商品のキャンペーンでは、リード1件あたりの費用が約120ユーロから約65ユーロに下がった。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 680;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: campaigns, each needs (bid, budget) =====
    var g1 = S.g[0];
    T(g1, 80, 80, '1日の総予算', { 'font-size': 16, fill: C.muted });
    el('rect', { x: 80, y: 95, width: 500, height: 26, rx: 6, fill: C.panel }, g1);
    var cols = [0.32, 0.18, 0.28, 0.22], xx = 80;
    S.bud1 = cols.map(function (w, i) {
      var r = el('rect', { x: xx, y: 95, width: w * 500 - 3, height: 26, rx: 6, fill: C.gray }, g1); xx += w * 500; return r;
    });
    S.c1 = [0, 1, 2, 3].map(function (i) {
      var g = el('g', {}, g1), y = 160 + i * 80;
      el('rect', { x: 80, y: y, width: 500, height: 62, rx: 10, fill: '#fff', stroke: C.hair, 'stroke-width': 1.5 }, g);
      T(g, 100, y + 38, 'キャンペーン ' + (i + 1), { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      T(g, 290, y + 38, '入札額 ?', { 'font-size': 16, fill: C.a });
      T(g, 420, y + 38, '日予算 ?', { 'font-size': 16, fill: C.a });
      return g;
    });
    S.p1 = TZ.panel(g1, PX, 170, '毎日の決定', C.a, [['キャンペーンごとに', 15], ['入札額と日予算の組', 15], null, ['クリック数の反応は', 15, C.muted], ['使いながら学ぶしかない', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: click model min{n_sat(x), y e(x)} =====
    var g2 = S.g[1];
    var ox = 120, oy = 430, w = 440, h = 300;
    el('line', { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: ox, y1: oy, x2: ox, y2: oy - h, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, ox + w, oy + 30, '日予算 y', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g2, ox - 10, oy - h - 14, 'クリック数', { 'font-size': 15, fill: C.muted });
    S.curves2 = [[0.55, 0.95, '入札額 高'], [0.75, 0.6, '入札額 低']].map(function (c) {
      var kx = c[0] * w * (c[1]), ky = c[1] * h; // knee
      var p = el('path', { d: 'M' + ox + ' ' + oy + ' L' + (ox + kx) + ' ' + (oy - ky) + ' L' + (ox + w - 10) + ' ' + (oy - ky), fill: 'none', stroke: C.ink, 'stroke-width': 2.5 }, g2);
      var lab = T(g2, ox + w - 10, oy - ky - 10, c[2], { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
      return { p: p, lab: lab };
    });
    S.ann2 = el('g', {}, g2);
    T(S.ann2, ox + 160, oy - 40, '傾き e(x)', { 'font-size': 15, fill: C.ink });
    T(S.ann2, ox + 250, oy - h + 4, '上限 n_sat(x)', { 'font-size': 15, fill: C.ink });
    S.p2 = TZ.panel(g2, PX, 150, 'クリック数のモデル', C.ink, [['n(x, y) =', 16], ['min{ n_sat(x), y·e(x) }', 16], null, ['1変数の関数 2 つに分け', 15, C.muted], ['学ぶものを減らす', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: GP band + knapsack =====
    var g3 = S.g[2];
    var gx = 90, gy = 330, gw = 380, gh = 220;
    el('line', { x1: gx, y1: gy, x2: gx + gw, y2: gy, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: gx, y1: gy, x2: gx, y2: gy - gh, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, gx + gw, gy + 26, '入札額 x', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    function f(u) { return 0.85 * (1 - Math.exp(-3 * u)); }
    var up = [], lo = [], mu = [];
    for (var i = 0; i <= 40; i++) {
      var u = i / 40, s = 0.05 + 0.25 * Math.pow(Math.abs(u - 0.3), 1.2);
      var X = gx + u * gw;
      mu.push(X + ' ' + (gy - f(u) * gh));
      up.push(X + ' ' + (gy - Math.min(1, f(u) + s) * gh));
      lo.unshift(X + ' ' + (gy - Math.max(0, f(u) - s) * gh));
    }
    S.band3 = el('path', { d: 'M' + up.join(' L') + ' L' + lo.join(' L') + 'Z', fill: C.bsoft }, g3);
    S.mu3 = el('path', { d: 'M' + mu.join(' L'), fill: 'none', stroke: C.b, 'stroke-width': 2.5 }, g3);
    S.obs3 = [0.1, 0.25, 0.3, 0.38, 0.55].map(function (u, k) {
      return el('circle', { cx: gx + u * gw, cy: gy - (f(u) + (k % 2 ? 0.03 : -0.03)) * gh, r: 5, fill: C.ink }, g3);
    });
    T(g3, gx, 92, 'ガウス過程：観測から曲線と信用区間を推定', { 'font-size': 15, fill: C.b });
    S.k3 = el('g', {}, g3);
    T(S.k3, gx, 390, '多肢選択ナップサック（動的計画法）', { 'font-size': 15, fill: C.b });
    var alloc = [0.30, 0.12, 0.36, 0.22], ax = gx;
    alloc.forEach(function (a, j) {
      el('rect', { x: ax, y: 405, width: a * 480 - 3, height: 30, rx: 6, fill: C.b, 'fill-opacity': 0.25 + 0.18 * j }, S.k3);
      T(S.k3, ax + a * 240, 426, 'C' + (j + 1), { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
      ax += a * 480;
    });
    T(S.k3, gx, 462, '各キャンペーンから（入札額, 日予算）を1組ずつ選ぶ', { 'font-size': 14, fill: C.muted });
    S.p3 = TZ.panel(g3, PX, 150, 'AdComb', C.b, [['UCB：平均＋区間の幅', 15], ['TS：事後分布の標本', 15], null, ['F：1次元の GP 2 つ', 15, C.muted], ['U：2次元の GP 1 つ', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: regret bars (Experiment 3, setting 1, t = 100) =====
    var g4 = S.g[3];
    T(g4, 70, 70, 'regret（小さいほどよい。合成データ、実験3の設定1、t = 100）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.b4 = TZ.pairs(g4, { x0: 230, x1: 600, v0: 0, v1: 500, y0: 120, rowH: 70, t0: 25, dt: 0.6, ticks: [0, 100, 200, 300, 400, 500],
      rows: [{ label: 'AdComb-F-TS', b: 170 }, { label: 'AdComb-F-UCB', a: 279 }, { label: 'AdComb-U-UCB', a: 444 }, { label: 'AdComb-U-TS', a: 485 }] });
    S.p4 = TZ.panel(g4, PX, 150, 'F-TS が最良', C.b, [['ほぼすべての設定で', 15], ['最も regret が小さい', 15], null, ['どの設定でも 70% を', 15, C.muted], ['超える試行で勝った', 15, C.muted]]);
    TZ.note(g4, '論文の本文の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['リード単価（6週目の前後）', '約120 → 約65 ユーロ'], ['regret の上界', 'T について劣線形']],
      venue: 'ARTIFICIAL INTELLIGENCE 2022', title: ['Online Joint Bid/Daily Budget Optimization', 'of Internet Advertising Campaigns'], tsize: 28,
      sub: 'インターネット広告キャンペーンの入札額と日予算のオンラインでの同時最適化', authors: ['A. Nuara, F. Trovò, N. Gatti, M. Restelli'], url: 'arxiv.org/abs/2003.01452'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.c1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.8 + i * 0.5, 1.3 + i * 0.5)); });
    S.bud1.forEach(function (r, i) { r.setAttribute('opacity', seg(t, 3.5 + i * 0.4, 4.0 + i * 0.4)); });
    S.p1.setAttribute('opacity', seg(t, 5.0, 5.8));
    S.curves2.forEach(function (c, i) { var o = seg(t, 9 + i * 1.2, 9.8 + i * 1.2); c.p.setAttribute('opacity', o); c.lab.setAttribute('opacity', o); });
    S.ann2.setAttribute('opacity', seg(t, 11.6, 12.3));
    S.p2.setAttribute('opacity', seg(t, 12.5, 13.3));
    S.obs3.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 16.6 + i * 0.3, 17.0 + i * 0.3)); });
    S.band3.setAttribute('opacity', seg(t, 18.2, 19.0));
    S.mu3.setAttribute('opacity', seg(t, 18.2, 19.0));
    S.k3.setAttribute('opacity', seg(t, 20.0, 20.8));
    S.p3.setAttribute('opacity', seg(t, 19.0, 19.8));
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
