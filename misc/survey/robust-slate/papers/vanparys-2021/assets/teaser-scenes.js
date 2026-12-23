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
// teaser-scenes.js — Van Parys, Mohajerin Esfahani & Kuhn, From Data to Decisions (Management Science 2021). Unofficial explainer.
// Scenes 1-3 are schematics with toy numbers. Scene 4: disappointment probabilities computed by the explainer
// (cost 1 with probability 0.3, else 0; exact binomial sums, r = 0.05). The paper has no numerical experiment.
// Orange = sample average / disappointment; blue = relative-entropy DRO predictor.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg, T = TZ.T;
  var CAPTIONS = [
    { ja: '<span class="A">標本平均</span>で費用を予測すると、標本をいくら増やしても、約半分の確率で実際の費用が予測を上回る例がある。', en: '' },
    { ja: '予測を高くすれば外れにくいが、費用を高く見積もりすぎる。<span class="B">条件を守る中でいちばん低い予測</span>を探す。', en: '' },
    { ja: '答えは<span class="B">相対エントロピー球の中の最悪の期待値</span>で、データに現れなかった結果にも確率を置く。', en: '' },
    { ja: '標本を増やすと、<span class="B">期待外れの確率は指数的に減る</span>。', en: '' },
    { ja: '予測の形を何も決めずに最適なものを探した答えが、分布ロバスト最適化になった。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40], PX = 690;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // scene 1: predictions scattered around the true expected cost
    var g1 = S.g[0], rnd = H.rng(5);
    T(g1, 70, 90, 'データを取り直すたびに予測を計算する', { 'font-size': 17, 'font-weight': 600 });
    el('rect', { x: 70, y: 280, width: 540, height: 150, fill: '#FCEBDF' }, g1);
    el('line', { x1: 70, x2: 610, y1: 280, y2: 280, stroke: C.ink, 'stroke-width': 3 }, g1);
    T(g1, 70, 266, '実際の期待費用', { 'font-size': 16, 'font-weight': 600 });
    S.d1 = [];
    for (var i = 0; i < 24; i++) {
      var off = (rnd() + rnd() + rnd() - 1.5) * 90; if (Math.abs(off) < 10) off = off < 0 ? -12 : 12; if (i % 2) off = -Math.abs(off); else off = Math.abs(off);
      S.d1.push(el('circle', { cx: 220 + i * 16.4, cy: 280 + off, r: 7, fill: off > 0 ? C.a : C.gray }, g1));
    }
    T(g1, 70, 456, '線より下が「期待外れ」：実際の費用が予測を上回る', { 'font-size': 16, fill: C.a });
    S.p1 = TZ.panel(g1, PX, 180, '標本平均の予測', C.a, [['点の1つ1つが、', 16], ['1回のデータでの予測', 16], null, ['期待外れの確率が', 16], ['1/2 に近づく例がある', 16]]);
    TZ.note(g1, '模式図');

    // scene 2: trade-off
    var g2 = S.g[1];
    T(g2, 70, 100, '予測した費用', { 'font-size': 17, 'font-weight': 600 });
    el('path', { d: 'M90 440 V120', stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('rect', { x: 92, y: 122, width: 510, height: 148, fill: C.bsoft }, g2);
    el('rect', { x: 92, y: 270, width: 510, height: 168, fill: '#FCEBDF' }, g2);
    T(g2, 112, 152, '期待外れの確率が、速さ r 以上で減る', { 'font-size': 16, fill: C.b });
    T(g2, 112, 424, '期待外れの確率の減り方が足りない', { 'font-size': 16, fill: C.a });
    S.l2 = el('g', {}, g2);
    el('line', { x1: 92, x2: 602, y1: 270, y2: 270, stroke: C.b, 'stroke-width': 5 }, S.l2);
    T(S.l2, 112, 256, 'いちばん低い予測', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    S.m2 = el('circle', { cx: 520, cy: 180, r: 13, fill: C.b }, g2);
    T(g2, 112, 372, '標本平均', { 'font-size': 16, fill: C.a, 'font-weight': 600 });
    el('line', { x1: 200, x2: 602, y1: 366, y2: 366, stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '8 6' }, g2);
    S.p2 = TZ.panel(g2, PX, 170, 'メタ最適化', C.b, [['予測の作り方を', 16], ['変数にする', 16], null, ['条件：どの分布でも、', 16], ['期待外れの確率が', 16], ['速さ r 以上で減る', 16], null, ['目標：予測をできる', 16], ['だけ低くする', 16]]);
    TZ.note(g2, '模式図');

    // scene 3: empirical distribution vs worst distribution in the ball (toy: cost 0,1,3; P' = .6,.4,0; r = 0.3)
    var g3 = S.g[2], bx = [130, 310, 490], emp = [.6, .4, 0], W = worst(0.3);
    T(g3, 70, 80, '費用ごとの確率', { 'font-size': 17, 'font-weight': 600 });
    el('line', { x1: 70, x2: 620, y1: 430, y2: 430, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    S.b3 = [];
    bx.forEach(function (x, j) {
      T(g3, x + 40, 458, '費用 ' + [0, 1, 3][j], { 'font-size': 16, 'text-anchor': 'middle' });
      if (emp[j]) el('rect', { x: x - 14, y: 430 - emp[j] * 480, width: 50, height: emp[j] * 480, rx: 4, fill: C.a }, g3);
      else T(g3, x + 10, 420, '0', { 'font-size': 18, 'font-weight': 700, 'text-anchor': 'middle', fill: C.a });
      if (emp[j]) T(g3, x + 11, 430 - emp[j] * 480 - 10, emp[j].toFixed(2), { 'font-size': 16, 'text-anchor': 'middle', 'font-weight': 600, fill: C.a });
      var r = el('rect', { x: x + 42, y: 430, width: 50, height: 0, rx: 4, fill: C.b }, g3);
      var t = T(g3, x + 67, 430 - W[j] * 480 - 10, W[j].toFixed(2), { 'font-size': 16, 'text-anchor': 'middle', 'font-weight': 600, fill: C.b });
      S.b3.push({ r: r, t: t, h: W[j] * 480 });
    });
    var cW = W[1] + 3 * W[2];
    S.p3 = TZ.panel(g3, PX, 120, 'データでの割合', C.a, [['期待費用 0.40', 18, C.a, 650]]);
    S.q3 = TZ.panel(g3, PX, 220, '球の中の最悪の分布', C.b, [['期待費用 ' + cW.toFixed(2), 18, C.b, 650], null, ['費用 3 はデータに', 16], ['一度も現れていない', 16], ['が、確率を置く', 16], null, ['半径 r = 0.3', 16, C.muted]]);
    TZ.note(g3, '小さな数値例に論文の式を当てはめた計算');

    // scene 4: log-scale chart
    var g4 = S.g[3], Ts = [10, 20, 50, 100, 200], a = [.3828, .4164, .4468, .4623, .4733], b = [.149, .107, .0183, .000969, .00000365];
    var X = function (t) { return 150 + t / 200 * 420; }, Y = function (p) { return 110 + (-Math.log(p) / Math.LN10) / 6 * 320; };
    T(g4, 70, 80, '期待外れの確率（目盛りは対数）', { 'font-size': 17, 'font-weight': 600 });
    [[1, '100%'], [.01, '1%'], [.0001, '0.01%'], [.000001, '0.0001%']].forEach(function (r) {
      el('line', { x1: 150, x2: 590, y1: Y(r[0]), y2: Y(r[0]), stroke: C.hair, 'stroke-width': 1.5 }, g4);
      T(g4, 138, Y(r[0]) + 5, r[1], { 'font-size': 15, 'text-anchor': 'end', fill: C.muted });
    });
    [50, 100, 150, 200].forEach(function (t) { T(g4, X(t), 456, String(t), { 'font-size': 15, 'text-anchor': 'middle', fill: C.muted }); });
    T(g4, 370, 484, '標本の数 T', { 'font-size': 16, 'text-anchor': 'middle' });
    S.s4 = [[a, C.a], [b, C.b]].map(function (s) {
      return Ts.map(function (t, j) {
        var g = el('g', {}, g4);
        if (j) el('line', { x1: X(Ts[j - 1]), y1: Y(s[0][j - 1]), x2: X(t), y2: Y(s[0][j]), stroke: s[1], 'stroke-width': 3 }, g);
        el('circle', { cx: X(t), cy: Y(s[0][j]), r: 7, fill: s[1] }, g);
        return g;
      });
    });
    S.p4 = TZ.panel(g4, PX, 130, '標本平均', C.a, [['50% 近くのまま', 18, C.a, 650]]);
    S.q4 = TZ.panel(g4, PX, 230, '論文の予測（r = 0.05）', C.b, [['T = 200 で 0.0004%', 18, C.b, 650], null, ['費用が確率 0.3 で 1、', 16, C.muted], ['それ以外で 0 の例', 16, C.muted]]);
    TZ.note(g4, '解説者の計算（論文に数値実験はない）');

    TZ.title(S.g[4], {
      cards: [['最適な予測', '相対エントロピー球の最悪値'], ['球の半径 r', '期待外れの確率が減る速さ']],
      venue: 'MANAGEMENT SCIENCE 2021', title: ['From Data to Decisions: Distributionally', 'Robust Optimization Is Optimal'], tsize: 30,
      sub: 'データから決定へ：分布ロバスト最適化は最適である', authors: ['Bart P. G. Van Parys, Peyman Mohajerin Esfahani, Daniel Kuhn'], url: 'doi.org/10.1287/mnsc.2020.3678'
    });
    return S;
  }
  // worst distribution for the toy: minimise the dual over alpha, then read off P (formula of Proposition 2 and its KKT conditions)
  function worst(r) {
    var g = [0, 1, 3], p = [.6, .4, 0], f = function (a) { return a - Math.exp(-r) * Math.pow(a, .6) * Math.pow(a - 1, .4); };
    var lo = 3, hi = 60; for (var i = 0; i < 200; i++) { var m = lo + (hi - lo) / 3, n = hi - (hi - lo) / 3; if (f(m) < f(n)) hi = n; else lo = m; }
    var nu = Math.exp(-r) * Math.pow(lo, .6) * Math.pow(lo - 1, .4), q = [p[0] * nu / lo, p[1] * nu / (lo - 1)];
    return [q[0], q[1], 1 - q[0] - q[1]];
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.d1.forEach(function (d, i) { d.setAttribute('opacity', seg(t, 0.8 + i * 0.12, 1.1 + i * 0.12)); });
    S.p1.setAttribute('opacity', seg(t, 3, 3.8));
    var y = 170 + 87 * H.ease(H.clamp((t - 10) / 2.5));
    S.m2.setAttribute('cy', y); S.l2.setAttribute('opacity', seg(t, 12.2, 12.9));
    S.p2.setAttribute('opacity', seg(t, 9, 9.8));
    S.b3.forEach(function (b, i) { var k = seg(t, 17.6 + i * 0.5, 18.4 + i * 0.5); b.r.setAttribute('height', b.h * k); b.r.setAttribute('y', 430 - b.h * k); b.t.setAttribute('opacity', seg(t, 18.2 + i * 0.5, 18.6 + i * 0.5)); });
    S.p3.setAttribute('opacity', seg(t, 16.6, 17.4)); S.q3.setAttribute('opacity', seg(t, 19.2, 20));
    S.s4.forEach(function (s, m) { s.forEach(function (g, j) { g.setAttribute('opacity', seg(t, 25 + m * 2 + j * 0.35, 25.4 + m * 2 + j * 0.35)); }); });
    S.p4.setAttribute('opacity', seg(t, 26.4, 27.2)); S.q4.setAttribute('opacity', seg(t, 28.6, 29.4));
  }
  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
