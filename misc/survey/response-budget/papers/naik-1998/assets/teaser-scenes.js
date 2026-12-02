// ---- shared helpers for the response-budget explainer teasers (Japanese-only pages; copied from the appointment-slot pages) ----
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
// teaser-scenes.js — P. A. Naik, M. K. Mantrala, A. G. Sawyer, Planning Media Schedules in the Presence of
// Dynamic Advertising Quality (Marketing Science 17(3), 1998). Unofficial explainer written from the abstract.
// All scenes are schematics (labelled 模式図); no numbers from the paper are drawn.
// Colours: orange = continuous advertising and the quality it wears out; blue = pulsing and recovery.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '同じ予算を<span class="A">均等に出す（連続出稿）</span>か、<span class="B">まとめて出して休む（パルシング）</span>か。', en: '' },
    { ja: '<span class="A">連続して出稿すると広告の質が落ち</span>、<span class="B">休むと質が戻る</span>。', en: '' },
    { ja: '2つのブランドの認知の調査データから、カルマンフィルタで質と認知の動きを推定した。', en: '' },
    { ja: '遺伝的アルゴリズムで出稿計画を探すと、どちらの事例でも最良の計画はパルシングだった。', en: '' },
    { ja: '効き目が時間で変わるなら、出稿の時間配分が結果を左右する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690, X0 = 130, NW = 16, W = 30;
  var CONT = [], PULSE = [];
  for (var i = 0; i < NW; i++) { CONT.push(1); PULSE.push(Math.floor(i / 2) % 2 === 0 ? 2 : 0); }

  // schematic quality dynamics: decays while on air, recovers while off
  function quality(sched) {
    var q = 1, out = [];
    sched.forEach(function (u) { out.push(q); q = u > 0 ? q * (1 - 0.09 * u) : q + 0.35 * (1 - q); });
    return out;
  }
  function schedule(g, y, sched, col, label) {
    T(g, X0 - 12, y + 6, label, { 'font-size': 15, 'font-weight': 600, fill: col, 'text-anchor': 'end' });
    el('line', { x1: X0, x2: X0 + NW * W, y1: y + 30, y2: y + 30, stroke: C.ink, 'stroke-width': 1.2 }, g);
    return sched.map(function (u, k) {
      return el('rect', { x: X0 + k * W + 3, y: y + 30 - u * 30, width: W - 6, height: u * 30, fill: col }, g);
    });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: two schedules, same budget =====
    var g1 = S.g[0];
    T(g1, X0 + 70, 110, '週ごとの出稿量（どちらも合計は同じ）', { 'font-size': 15, fill: C.muted });
    S.r1a = schedule(g1, 170, CONT, C.a, '連続');
    S.r1b = schedule(g1, 300, PULSE, C.b, 'パルシング');
    S.p1 = TZ.panel(g1, PX, 140, '出稿の時間配分', C.ink, [['従来の理論は連続出稿を', 15], ['勧めた', 15], null, ['実務ではパルシングが多い', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: quality dynamics =====
    var g2 = S.g[1];
    var qa = quality(CONT), qb = quality(PULSE);
    T(g2, X0 + 70, 90, '広告の質（効き目）の動き', { 'font-size': 15, fill: C.muted });
    function qline(q, y0, col) {
      var pts = q.map(function (v, k) { return (X0 + k * W + W / 2) + ',' + (y0 - v * 90); });
      return el('polyline', { points: pts.join(' '), fill: 'none', stroke: col, 'stroke-width': 3.5, 'stroke-dasharray': 800, 'stroke-dashoffset': 800 }, g2);
    }
    schedule(g2, 200, CONT, C.a, '連続');
    S.q2a = qline(qa, 195, C.a);
    schedule(g2, 380, PULSE, C.b, 'パルシング');
    S.q2b = qline(qb, 375, C.b);
    S.p2 = TZ.panel(g2, PX, 140, '時間で変わる質', C.ink, [['出稿が続くと飽きで落ちる', 15, C.a], ['（ウェアアウト）', 15, C.a], null, ['休むと戻る', 15, C.b], null, ['質が低いときは休む価値がある', 14, C.muted]]);
    TZ.note(g2, '模式図（線 = 質、棒 = 出稿量）');

    // ===== scene 3: Kalman filter on tracking data =====
    var g3 = S.g[2];
    var bx = [[80, '認知の調査データ', 'シリアル、ミルクチョコ'], [330, 'カルマンフィルタ', '質と認知の状態を推定']];
    S.k3 = bx.map(function (b, i) {
      var g = el('g', {}, g3);
      el('rect', { x: b[0], y: 160, width: 210, height: 90, rx: 10, fill: '#fff', stroke: i ? C.b : C.ink, 'stroke-width': 2 }, g);
      T(g, b[0] + 105, 198, b[1], { 'font-size': 16, 'font-weight': 650, fill: i ? C.b : C.ink, 'text-anchor': 'middle' });
      T(g, b[0] + 105, 224, b[2], { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      if (i) { el('line', { x1: 295, x2: 320, y1: 205, y2: 205, stroke: C.ink, 'stroke-width': 2 }, g); el('path', { d: 'M328,205 l-10,-6 l0,12 z', fill: C.ink }, g); }
      return g;
    });
    S.c3 = el('g', {}, g3);
    T(S.c3, 80, 310, 'Nerlove-Arrow のモデルとの違い', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    T(S.c3, 80, 345, '当てはまりは同程度でも、同じ予算の', { 'font-size': 15, fill: C.ink });
    T(S.c3, 80, 372, '異なる出稿計画を見分けられる', { 'font-size': 15, fill: C.b, 'font-weight': 600 });
    S.p3 = TZ.panel(g3, PX, 140, '推定', C.b, [['当てはまりは良く、', 15], ['確立したいくつかの', 15], ['モデルより良かった', 15]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: GA search, pulsing wins in both cases =====
    var g4 = S.g[3];
    T(g4, 80, 100, '遺伝的アルゴリズム × カルマンフィルタで出稿計画を探す', { 'font-size': 15, fill: C.muted });
    S.c4 = ['シリアルのブランド', 'ミルクチョコのブランド'].map(function (nm, i) {
      var g = el('g', {}, g4), y = 150 + i * 150;
      el('rect', { x: 80, y: y, width: 540, height: 120, rx: 12, fill: C.bsoft }, g);
      T(g, 100, y + 32, nm, { 'font-size': 16, 'font-weight': 650, fill: C.ink });
      T(g, 100, y + 60, '見つかった最良の計画：', { 'font-size': 15, fill: C.ink });
      T(g, 260, y + 60, 'パルシング', { 'font-size': 16, 'font-weight': 650, fill: C.b });
      for (var k = 0; k < 12; k++) {
        var on = Math.floor(k / 2) % 2 === 0;
        el('rect', { x: 100 + k * 24, y: y + 100 - (on ? 22 : 0), width: 18, height: on ? 22 : 0, fill: C.b }, g);
      }
      el('line', { x1: 100, x2: 390, y1: y + 100, y2: y + 100, stroke: C.ink, 'stroke-width': 1 }, g);
      return g;
    });
    S.p4 = TZ.panel(g4, PX, 140, '最良の計画', C.b, [['2 つの事例のどちらでも', 15], ['パルシング', 15, C.b, 650], null, ['出稿と休止の形は', 15, C.muted], ['模式図（論文の値ではない）', 15, C.muted]]);
    TZ.note(g4, '模式図（要旨の記述から）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['広告の質', '出稿で落ち、休止で戻る'], ['最良の出稿計画', 'パルシング（2 事例）']],
      venue: 'MARKETING SCIENCE 1998', title: ['Planning Media Schedules in the Presence', 'of Dynamic Advertising Quality'], tsize: 30,
      sub: '広告の質が時間で変わるもとでの媒体の出稿計画', authors: ['P. A. Naik, M. K. Mantrala, A. G. Sawyer'], url: 'doi.org/10.1287/mksc.17.3.214'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.r1a.forEach(function (r, i) { r.setAttribute('opacity', seg(t, 0.6 + i * 0.12, 0.9 + i * 0.12)); });
    S.r1b.forEach(function (r, i) { r.setAttribute('opacity', seg(t, 2.6 + i * 0.12, 2.9 + i * 0.12)); });
    S.p1.setAttribute('opacity', seg(t, 4.8, 5.4));
    S.q2a.setAttribute('stroke-dashoffset', 800 * (1 - seg(t, 9.0, 11.0)));
    S.q2b.setAttribute('stroke-dashoffset', 800 * (1 - seg(t, 10.6, 12.6)));
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.6));
    S.k3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.8 + i * 1.0, 17.4 + i * 1.0)); });
    S.c3.setAttribute('opacity', seg(t, 19.4, 20.0));
    S.p3.setAttribute('opacity', seg(t, 18.6, 19.2));
    S.c4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 25.0 + i * 1.2, 25.6 + i * 1.2)); });
    S.p4.setAttribute('opacity', seg(t, 27.8, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
