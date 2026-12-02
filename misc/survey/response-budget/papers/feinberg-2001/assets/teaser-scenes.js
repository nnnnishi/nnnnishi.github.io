// ---- shared helpers for the appointment-slot explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Feinberg, On Continuous-Time Optimal Advertising Under S-Shaped Response
// (Management Science 2001). Unofficial explainer. All scenes are schematics (labelled 模式図);
// the paper's numerical example is not redrawn (its function and parameters were not legible).
// Colours: orange = pulsing / periodic schedules; blue = monotone paths to a steady state.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;
  var CAPTIONS = [
    { ja: '実務では、広告を出す期間と止める期間を繰り返す<span class="A">パルシング</span>がよく見られる。', en: '' },
    { ja: '少ない支出で凸になる S 字の反応が、その理由だと考えられてきた（離散時間のモデルの分析）。', en: '' },
    { ja: '1階の連続時間モデルでは、売上と広告は<span class="B">定常状態へ単調に近づき</span>、周期的な最適解は存在しない。', en: '' },
    { ja: '反応の型によっては定常点が2つでき、初めの売上が低すぎると良い定常状態に届かない。', en: '' },
    { ja: 'S 字の反応だけではパルシングは説明できず、別の反応の構造が要ると示した論文。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: pulsing schedule =====
    var g1 = S.g[0];
    T(g1, 80, 110, '広告費（時間の経過）', { 'font-size': 15, fill: C.muted });
    el('line', { x1: 80, x2: 620, y1: 380, y2: 380, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    S.b1 = [];
    for (var k = 0; k < 12; k++) {
      var on = (Math.floor(k / 2) % 2 === 0);
      S.b1.push(el('rect', { x: 90 + k * 44, y: on ? 200 : 376, width: 38, height: on ? 180 : 4, fill: on ? C.a : C.gray }, g1));
    }
    T(g1, 600, 410, '時間 →', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    S.p1 = TZ.panel(g1, PX, 140, 'パルシング', C.a, [['出す期間と止める期間を', 15], ['周期的に繰り返す', 15]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: S-shaped response =====
    var g2 = S.g[1];
    el('line', { x1: 100, x2: 600, y1: 400, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: 100, x2: 100, y1: 120, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, 600, 428, '広告 u', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g2, 110, 120, '反応 f(u)', { 'font-size': 15, fill: C.muted });
    var d = '', N = 60;
    for (var i = 0; i <= N; i++) { var u = i / N * 4, f = Math.pow(u, 3) / (1 + Math.pow(u, 3)); d += (i ? 'L' : 'M') + (100 + u * 120).toFixed(1) + ' ' + (400 - f * 250).toFixed(1); }
    S.c2 = el('path', { d: d, fill: 'none', stroke: C.ink, 'stroke-width': 3 }, g2);
    var ui = Math.pow(0.5, 1 / 3), fi = ui * ui * ui / (1 + ui * ui * ui);
    S.i2 = el('g', {}, g2);
    el('rect', { x: 100, y: 120, width: ui * 120, height: 280, fill: C.a, 'fill-opacity': 0.08 }, S.i2);
    el('circle', { cx: 100 + ui * 120, cy: 400 - fi * 250, r: 7, fill: C.a }, S.i2);
    T(S.i2, 108, 380, '凸', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    T(S.i2, 100 + ui * 120 + 14, 400 - fi * 250 + 24, '変曲点', { 'font-size': 15, fill: C.a });
    S.p2 = TZ.panel(g2, PX, 140, 'S 字の反応', C.a, [['少ない支出では凸、', 15], ['変曲点を過ぎると凹', 15], null, ['凸の部分を避けて', 15, C.muted], ['出す・止めるを繰り返す', 15, C.muted], ['と得になりそうに見える', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: phase plane, monotone convergence =====
    var g3 = S.g[2];
    el('line', { x1: 100, x2: 600, y1: 420, y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: 100, x2: 100, y1: 100, y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, 600, 448, '売上 x', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g3, 110, 100, '広告 u', { 'font-size': 15, fill: C.muted });
    var SS = [420, 250];
    el('circle', { cx: SS[0], cy: SS[1], r: 9, fill: C.b }, g3);
    T(g3, SS[0], SS[1] - 26, '定常状態', { 'font-size': 15, fill: C.b, 'font-weight': 650, 'text-anchor': 'middle' });
    S.tr3 = [[150, 150], [170, 380], [560, 140], [560, 390]].map(function (p) {
      var dd = 'M' + p[0] + ' ' + p[1] + ' Q ' + ((p[0] + SS[0]) / 2) + ' ' + (p[1] * 0.4 + SS[1] * 0.6) + ' ' + SS[0] + ' ' + SS[1];
      return el('path', { d: dd, fill: 'none', stroke: C.b, 'stroke-width': 2.5, 'stroke-dasharray': '600', 'stroke-dashoffset': '600' }, g3);
    });
    S.p3 = TZ.panel(g3, PX, 140, '1階の連続時間モデル', C.b, [['ẋ = f(u) a(x) − b(x)', 15], null, ['どこから始めても', 15, C.muted], ['単調に近づく', 15, C.muted], ['（周期解はない）', 15, C.muted]]);
    TZ.note(g3, '模式図（位相平面のイメージ）');

    // ===== scene 4: two cases =====
    var g4 = S.g[3];
    var cases = [
      ['零点が1つ（Vidale–Wolfe 型）', ['最適な軌道は単調', '初めの売上に閾値はない'], C.b],
      ['零点が2つ（Contagion 型）', ['定常点が2つ（最大と、利益の低い罠）', '初めの売上が低すぎると届かない'], C.a]
    ];
    S.c4 = cases.map(function (c, i) {
      var g = el('g', {}, g4), y = 120 + i * 150;
      el('rect', { x: 70, y: y - 34, width: 570, height: 120, rx: 12, fill: i ? '#FCEBDF' : C.bsoft }, g);
      T(g, 92, y, c[0], { 'font-size': 18, 'font-weight': 650, fill: c[2] });
      T(g, 92, y + 34, '・' + c[1][0], { 'font-size': 16, fill: C.ink });
      T(g, 92, y + 62, '・' + c[1][1], { 'font-size': 16, fill: C.ink });
      return g;
    });
    S.p4 = TZ.panel(g4, PX, 140, 'a(x) の零点', C.ink, [['売上が 0 や 1 のとき', 15], ['反応がない場合を', 15], ['分けて調べる', 15], null, ['どちらも周期的な', 15, C.muted], ['最適解はない', 15, C.muted]]);
    TZ.note(g4, '論文の 3.1・3.2 節の結果をまとめた図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['1階の連続時間モデル', '周期的な最適解なし'], ['広げた条件', 'Sasieni（1971）を含む']],
      venue: 'MANAGEMENT SCIENCE 2001', title: ['On Continuous-Time Optimal Advertising', 'Under S-Shaped Response'], tsize: 28,
      sub: 'S 字の反応のもとでの連続時間の最適な広告', authors: ['F. M. Feinberg'], url: 'doi.org/10.1287/mnsc.47.11.1476.10246'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.b1.forEach(function (r, i) { r.setAttribute('opacity', seg(t, 0.6 + i * 0.25, 1.0 + i * 0.25)); });
    S.p1.setAttribute('opacity', seg(t, 4.2, 5.0));
    S.c2.setAttribute('opacity', seg(t, 8.6, 9.4));
    S.i2.setAttribute('opacity', seg(t, 10.2, 11.0));
    S.p2.setAttribute('opacity', seg(t, 11.6, 12.4));
    S.tr3.forEach(function (p, i) { p.setAttribute('stroke-dashoffset', 600 * (1 - seg(t, 17.0 + i * 0.6, 19.0 + i * 0.6))); });
    S.p3.setAttribute('opacity', seg(t, 20.4, 21.2));
    S.c4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.8 + i * 1.6, 25.4 + i * 1.6)); });
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
