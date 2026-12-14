// ---- shared helpers for the reciprocal-rec explainer teasers (Japanese-only pages) ----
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
  return { T: T, panel: panel, pairs: pairs, renderBars: renderBars, title: title, note: note, fades: fades, tree: tree };
})();
// =====================================================================
// teaser-scenes.js — Lei Li, Tao Li, MEET: a generalized framework for reciprocal recommender systems
// (CIKM 2012). Unofficial explainer.
// Neither the full text nor the abstract was available. Every scene is a schematic (模式図) of the short
// description of MEET in Palomares et al. (2021); the values are placeholders chosen by the explainer.
// Colours: orange = one-directional predicted relevance; blue = mutual relevance (product) and utilities.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '相互推薦では、x が y を好むかと、y が x を好むかの両方が問題になる。', en: '' },
    { ja: 'MEET は、2 つの側の利用者とその関係を<span class="B">二部ネットワーク</span>で表す（サーベイの紹介による）。', en: '' },
    { ja: '<span class="A">2 つの向きの関連度</span>の積を、<span class="B">相互の関連度</span>として推薦を絞り込む。', en: '' },
    { ja: '利用者どうしの相互の好み（<span class="B">局所的な効用</span>）と、ネットワーク全体の質（<span class="B">大域的な効用</span>）を考える。', en: '' },
    { ja: '相互推薦を一般的な枠組みとして定式化した初期の研究。本文は未読で、サーベイの紹介による解説。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;
  var LX = 140, RX = 460, YS = [130, 210, 290, 370];

  function side(g) {
    YS.forEach(function (y, k) {
      el('circle', { cx: LX, cy: y, r: 22, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g);
      T(g, LX, y + 5, 'x' + (k + 1), { 'font-size': 14, 'text-anchor': 'middle', fill: C.ink });
      el('circle', { cx: RX, cy: y, r: 22, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g);
      T(g, RX, y + 5, 'y' + (k + 1), { 'font-size': 14, 'text-anchor': 'middle', fill: C.ink });
    });
    T(g, LX, 92, '側 A', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g, RX, 92, '側 B', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
  }
  function edge(g, i, j, col, w, dash) {
    return el('line', { x1: LX + 24, y1: YS[i], x2: RX - 24, y2: YS[j], stroke: col, 'stroke-width': w || 2.4, 'stroke-dasharray': dash || 'none', 'stroke-linecap': 'round' }, g);
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: two directions =====
    var g1 = S.g[0];
    function node(x, lab) {
      el('circle', { cx: x, cy: 240, r: 34, fill: '#fff', stroke: C.ink, 'stroke-width': 1.8 }, g1);
      T(g1, x, 246, lab, { 'font-size': 18, 'text-anchor': 'middle', fill: C.ink });
    }
    node(140, 'x'); node(460, 'y');
    S.a1 = el('path', { d: 'M 176 226 Q 300 170 424 226', fill: 'none', stroke: C.a, 'stroke-width': 3 }, g1);
    S.a1l = T(g1, 300, 178, 'x は y を好むか', { 'font-size': 15, fill: C.a, 'text-anchor': 'middle' });
    S.b1 = el('path', { d: 'M 424 254 Q 300 310 176 254', fill: 'none', stroke: C.a, 'stroke-width': 3 }, g1);
    S.b1l = T(g1, 300 , 318, 'y は x を好むか', { 'font-size': 15, fill: C.a, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 140, '相互推薦', C.ink, [['両方が好むときに', 16], ['はじめて成果になる', 16], null, ['オンラインデート、求人など', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: bipartite network =====
    var g2 = S.g[1];
    side(g2);
    S.e2 = [[0, 0], [0, 2], [1, 1], [2, 1], [2, 3], [3, 2]].map(function (p) { return edge(g2, p[0], p[1], C.gray, 2.4); });
    S.p2 = TZ.panel(g2, PX, 140, '二部ネットワーク', C.b, [['2 つの側の利用者と', 15], ['その間の関係', 15], null, ['二部の社会的ネットワーク', 15, C.muted], ['上の協調フィルタリングの', 15, C.muted], ['一つとしてサーベイが紹介', 15, C.muted]]);
    TZ.note(g2, '模式図（線は解説者が置いた例）');

    // ===== scene 3: product of two directions =====
    var g3 = S.g[2];
    T(g3, 70, 92, '候補ごとの 2 つの向きの関連度と、その積', { 'font-size': 15, fill: C.muted });
    var cands = [['y1', 0.9, 0.2], ['y2', 0.7, 0.7], ['y3', 0.5, 0.9]];
    var X0 = 140, W = 300;
    S.r3 = cands.map(function (c, k) {
      var y = 116 + k * 92, pr = c[1] * c[2];
      T(g3, X0 - 14, y + 38, c[0], { 'font-size': 15, 'text-anchor': 'end', fill: C.ink });
      var a = el('rect', { x: X0, y: y, width: 0, height: 20, fill: C.a }, g3);
      var b = el('rect', { x: X0, y: y + 24, width: 0, height: 20, fill: C.a, 'fill-opacity': 0.45 }, g3);
      var m = el('rect', { x: X0, y: y + 48, width: 0, height: 20, fill: C.b }, g3);
      var la = T(g3, X0 + W * c[1] + 6, y + 16, 'x→' + c[0] + ' ' + c[1].toFixed(1), { 'font-size': 13, fill: C.a });
      var lb = T(g3, X0 + W * c[2] + 6, y + 40, c[0] + '→x ' + c[2].toFixed(1), { 'font-size': 13, fill: C.a });
      var lm = T(g3, X0 + W * pr + 6, y + 64, '積 ' + pr.toFixed(2), { 'font-size': 13, fill: C.b, 'font-weight': 650 });
      return { a: a, b: b, m: m, la: la, lb: lb, lm: lm, wa: W * c[1], wb: W * c[2], wm: W * pr, t0: 16.6 + k * 0.5 };
    });
    S.n3 = T(g3, 70, 410, '積が大きい相手から x に推薦する', { 'font-size': 15, fill: C.ink, 'font-weight': 600 });
    S.p3 = TZ.panel(g3, PX, 140, '相互の関連度', C.b, [['2 つの片方向の関連度', 15], ['（予測した評価）の積', 15], null, ['RECON の調和平均と並ぶ', 15, C.muted], ['集約のしかた', 15, C.muted]]);
    TZ.note(g3, '模式図（数値は解説者が置いた例）');

    // ===== scene 4: local and global utility =====
    var g4 = S.g[3];
    side(g4);
    S.e4 = [[0, 1], [1, 0], [2, 3], [3, 2]].map(function (p) { return edge(g4, p[0], p[1], C.b, 3); });
    S.loc4 = el('g', {}, g4);
    el('ellipse', { cx: 300, cy: 170, rx: 200, ry: 52, fill: 'none', stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, S.loc4);
    T(S.loc4, 300, 252, '局所：組ごとの相互の好み', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle', 'font-weight': 600 });
    S.glo4 = el('g', {}, g4);
    el('rect', { x: 92, y: 96, width: 416, height: 312, rx: 18, fill: 'none', stroke: C.b, 'stroke-width': 2 }, S.glo4);
    T(S.glo4, 300, 436, '大域：推薦が作るネットワーク全体の質', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle', 'font-weight': 600 });
    S.p4 = TZ.panel(g4, PX, 140, '2 つの相互効用', C.b, [['局所的な効用：', 15], ['　利用者どうしの相互の好み', 15], null, ['大域的な効用：', 15], ['　相互のネットワーク全体の質', 15], null, ['定義の細部は本文で未確認', 15, C.muted]]);
    TZ.note(g4, '模式図（サーベイの記述を図にしたもの）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['相互の関連度', '2 つの向きの積'], ['相互効用', '局所と大域']],
      venue: 'CIKM 2012', title: ['MEET: a generalized framework', 'for reciprocal recommender systems'], tsize: 30,
      sub: 'MEET：相互推薦のための一般的な枠組み', authors: ['Lei Li, Tao Li'], url: 'doi.org/10.1145/2396761.2396770'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.a1.setAttribute('opacity', seg(t, 1.0, 1.6)); S.a1l.setAttribute('opacity', seg(t, 1.0, 1.6));
    S.b1.setAttribute('opacity', seg(t, 2.4, 3.0)); S.b1l.setAttribute('opacity', seg(t, 2.4, 3.0));
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    S.e2.forEach(function (e, k) { e.setAttribute('opacity', seg(t, 9.0 + k * 0.3, 9.4 + k * 0.3)); });
    S.p2.setAttribute('opacity', seg(t, 11.4, 12.2));
    S.r3.forEach(function (r) {
      r.a.setAttribute('width', r.wa * H.ease(seg(t, r.t0, r.t0 + 0.6)));
      r.b.setAttribute('width', r.wb * H.ease(seg(t, r.t0 + 0.3, r.t0 + 0.9)));
      r.m.setAttribute('width', r.wm * H.ease(seg(t, r.t0 + 2.0, r.t0 + 2.6)));
      r.la.setAttribute('opacity', seg(t, r.t0 + 0.5, r.t0 + 0.9));
      r.lb.setAttribute('opacity', seg(t, r.t0 + 0.8, r.t0 + 1.2));
      r.lm.setAttribute('opacity', seg(t, r.t0 + 2.4, r.t0 + 2.8));
    });
    S.n3.setAttribute('opacity', seg(t, 20.4, 21.0));
    S.p3.setAttribute('opacity', seg(t, 17.2, 18.0));
    S.e4.forEach(function (e, k) { e.setAttribute('opacity', seg(t, 24.6 + k * 0.3, 25.0 + k * 0.3)); });
    S.loc4.setAttribute('opacity', seg(t, 26.2, 26.8));
    S.glo4.setAttribute('opacity', seg(t, 28.0, 28.6));
    S.p4.setAttribute('opacity', seg(t, 26.6, 27.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
