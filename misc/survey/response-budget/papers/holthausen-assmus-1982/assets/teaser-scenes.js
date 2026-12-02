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
// teaser-scenes.js — Holthausen & Assmus, Advertising Budget Allocation under Uncertainty
// (Management Science 1982). Unofficial explainer written from the abstract.
// All scenes are schematics (labelled 模式図); no numbers are taken from the paper.
// Colours: orange = allocation by expected response only / its risk; blue = efficient frontier and the chosen allocation.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '広告予算を地域に配る。各地域の売上の反応は確率的にしか分からない。', en: '' },
    { ja: '<span class="A">期待される反応だけで配ると</span>、利益のばらつきが大きくなりうる。', en: '' },
    { ja: '配分ごとに期待利益と分散を計算し、<span class="B">効率的フロンティア</span>を描く。', en: '' },
    { ja: 'フロンティアの上から、<span class="B">経営者がリスクの好みに合う配分を選ぶ</span>。', en: '' },
    { ja: '反応のばらつきを配分の評価に入れた、早い時期の研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 670;

  function bell(g, x, y, w, h, sd, color, fill) {
    var d = '';
    for (var k = -30; k <= 30; k++) { var v = k / 10; d += (k === -30 ? 'M' : 'L') + (x + v * w / 6).toFixed(1) + ',' + (y - h * Math.exp(-v * v / (2 * sd * sd))).toFixed(1); }
    return el('path', { d: d, fill: fill || 'none', 'fill-opacity': 0.18, stroke: color, 'stroke-width': 2 }, g);
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: territories with uncertain response =====
    var g1 = S.g[0];
    T(g1, 70, 90, '地域ごとの売上の反応（広告 1 単位あたり）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    var TER = [['地域 A', 0.6, 0.5], ['地域 B', 0.75, 1.4], ['地域 C', 0.45, 0.35]];
    S.t1 = TER.map(function (t, i) {
      var g = el('g', {}, g1), y = 200 + i * 110;
      T(g, 150, y - 10, t[0], { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
      el('line', { x1: 170, y1: y, x2: 590, y2: y, stroke: C.hair, 'stroke-width': 1.2 }, g);
      bell(g, 170 + t[1] * 400, y, 220, 70 / Math.max(0.8, t[2]), t[2], C.ink);
      el('line', { x1: 170 + t[1] * 400, y1: y, x2: 170 + t[1] * 400, y2: y - 80, stroke: C.ink, 'stroke-width': 1.2, 'stroke-dasharray': '3 3' }, g);
      return g;
    });
    T(g1, 590, 450, '反応の大きさ →', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    S.p1 = TZ.panel(g1, PX, 140, '反応は確率分布', C.ink, [['破線 = 期待される反応', 15], null, ['地域 B は期待値が高いが', 15], ['ばらつきも大きい', 15]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: expected-value allocation -> profit distribution wide =====
    var g2 = S.g[1];
    T(g2, 70, 90, '配分（予算の割合）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    var AL = [['期待値だけ', [0.2, 0.65, 0.15], C.a], ['リスクも考える', [0.4, 0.3, 0.3], C.b]];
    S.al2 = AL.map(function (a, r) {
      var g = el('g', {}, g2), y = 120 + r * 60, x = 200;
      T(g, x - 12, y + 26, a[0], { 'font-size': 15, fill: a[2], 'text-anchor': 'end', 'font-weight': 600 });
      a[1].forEach(function (v, i) {
        el('rect', { x: x, y: y + 6, width: v * 380 - 2, height: 32, fill: a[2], 'fill-opacity': [1, 0.6, 0.3][i] }, g);
        T(g, x + v * 190, y + 28, 'ABC'[i], { 'font-size': 15, fill: i ? C.ink : '#fff', 'text-anchor': 'middle' });
        x += v * 380;
      });
      return g;
    });
    T(g2, 70, 290, '利益の分布', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    el('line', { x1: 100, y1: 460, x2: 590, y2: 460, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    S.d2a = bell(g2, 370, 460, 420, 80, 1.5, C.a, C.a);
    S.d2b = bell(g2, 345, 460, 420, 140, 0.8, C.b, C.b);
    T(g2, 590, 488, '利益 →', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    S.p2 = TZ.panel(g2, PX, 140, '期待利益だけを見ると', C.a, [['平均は少し高いが', 15], ['裾が広い', 15], null, ['リスクを避けたい', 15, C.muted], ['経営者には望ましくない', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3 & 4: efficient frontier =====
    function frontierAxes(g) {
      el('line', { x1: 110, y1: 450, x2: 590, y2: 450, stroke: C.ink, 'stroke-width': 1.5 }, g);
      el('line', { x1: 110, y1: 450, x2: 110, y2: 110, stroke: C.ink, 'stroke-width': 1.5 }, g);
      T(g, 590, 478, '利益の分散（リスク）→', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
      T(g, 120, 104, '期待利益 ↑', { 'font-size': 15, fill: C.muted });
    }
    function fy(v) { return 430 - 280 * Math.sqrt(Math.max(0, v)); }
    function fx(v) { return 130 + 440 * v; }
    var g3 = S.g[2];
    frontierAxes(g3);
    var rnd = H.rng(11);
    S.cloud = [];
    for (var k = 0; k < 46; k++) {
      var v = 0.05 + rnd() * 0.9, top = fy(v), y = top + 14 + rnd() * (440 - top - 14);
      S.cloud.push(el('circle', { cx: fx(v), cy: Math.min(440, y), r: 5, fill: C.gray }, g3));
    }
    var fd = '';
    for (var j = 0; j <= 40; j++) { var vv = 0.02 + j / 40 * 0.96; fd += (j ? 'L' : 'M') + fx(vv).toFixed(1) + ',' + fy(vv).toFixed(1); }
    S.f3 = el('path', { d: fd, fill: 'none', stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': 900, 'stroke-dashoffset': 900 }, g3);
    S.p3 = TZ.panel(g3, PX, 140, '効率的フロンティア', C.b, [['灰色の点 = 配分の候補', 15, C.muted], null, ['同じ分散なら', 15], ['期待利益が最大の配分', 15], ['を結んだ線', 15]]);
    TZ.note(g3, '模式図');

    var g4 = S.g[3];
    frontierAxes(g4);
    el('path', { d: fd, fill: 'none', stroke: C.b, 'stroke-width': 3 }, g4);
    S.ev = el('circle', { cx: fx(0.95), cy: fy(0.95), r: 9, fill: C.a }, g4);
    S.evl = T(g4, fx(0.95) - 14, fy(0.95) - 18, '期待利益が最大', { 'font-size': 15, fill: C.a, 'text-anchor': 'end', 'font-weight': 600 });
    S.pick = el('circle', { cx: fx(0.95), cy: fy(0.95), r: 10, fill: C.b }, g4);
    S.pl = T(g4, fx(0.35) + 16, fy(0.35) + 30, '経営者が選ぶ点', { 'font-size': 15, fill: C.b, 'font-weight': 650 });
    S.p4 = TZ.panel(g4, PX, 140, '選ぶのは経営者', C.b, [['リスクを避けたいほど', 15], ['左の点を選ぶ', 15], null, ['モデルが示すのは', 15, C.muted], ['選択肢のトレードオフ', 15, C.muted]]);
    S.fx = fx; S.fy = fy;
    TZ.note(g4, '模式図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['リスク', '利益の分散'], ['決め方', '効率的フロンティア']],
      venue: 'MANAGEMENT SCIENCE 1982', title: ['Advertising Budget Allocation', 'under Uncertainty'], tsize: 32,
      sub: '不確実性のもとでの広告予算の配分', authors: ['D. M. Holthausen Jr., G. Assmus'], url: 'doi.org/10.1287/mnsc.28.5.487'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.t1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.8 + i * 0.7, 1.4 + i * 0.7)); });
    S.p1.setAttribute('opacity', seg(t, 3.4, 4.2));
    S.al2[0].setAttribute('opacity', seg(t, 8.6, 9.2));
    S.d2a.setAttribute('opacity', seg(t, 9.6, 10.4));
    S.al2[1].setAttribute('opacity', seg(t, 12.2, 12.8));
    S.d2b.setAttribute('opacity', seg(t, 12.8, 13.6));
    S.p2.setAttribute('opacity', seg(t, 10.4, 11.2));
    S.cloud.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 16.6 + i * 0.03, 17.0 + i * 0.03)); });
    S.f3.setAttribute('stroke-dashoffset', 900 * (1 - seg(t, 18.6, 20.6)));
    S.p3.setAttribute('opacity', seg(t, 19.4, 20.2));
    S.evl.setAttribute('opacity', seg(t, 25.0, 25.6));
    var k = seg(t, 26.4, 28.4), v = 0.95 + (0.35 - 0.95) * k;
    S.pick.setAttribute('cx', S.fx(v)); S.pick.setAttribute('cy', S.fy(v));
    S.pick.setAttribute('opacity', seg(t, 26.0, 26.4));
    S.pl.setAttribute('opacity', seg(t, 28.2, 28.8));
    S.p4.setAttribute('opacity', seg(t, 27.0, 27.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
