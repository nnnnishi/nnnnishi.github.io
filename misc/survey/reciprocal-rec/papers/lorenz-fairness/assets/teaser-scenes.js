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
// teaser-scenes.js — V. Do, S. Corbett-Davies, J. Atif, N. Usunier, Two-sided fairness in rankings via
// Lorenz dominance (NeurIPS 2021). Unofficial explainer.
// Scene 1: a generalized Lorenz curve built from sorted utilities (模式図, toy utilities by the explainer).
// Scene 2: a dominated (unfair) curve vs a non-dominated one (模式図 in the spirit of Figure 1).
// Scene 3: psi(x, alpha) for alpha = 1, 0.5, 0 (log) (shapes of the welfare function; curves drawn by the explainer).
// Scene 4: Twitter reciprocal task, alpha = 1 vs alpha = -5: 10% worse-off cumulative utility 120 vs 280,
//          total utility 17k vs 6.4k (Section 5.2 of the paper, arXiv v1).
// Scene 5: title card.
// Colours: orange = utility/inequality trade-off baselines and dominated curves; blue = welfare approach (welf).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '効用を小さい順に並べて累積すると、一般化ローレンツ曲線になる。下位の人がどれだけ得ているかが見える。', en: '' },
    { ja: '<span class="A">どこでも下回る曲線</span>は、誰の得にもならずに下位の人の効用を下げている。それを不公平とみなす。', en: '' },
    { ja: '<span class="B">凹な厚生関数</span>を最大にすると、必ず支配されないランキングになる。α を下げるほど下位を重視する。', en: '' },
    { ja: 'Twitter の相互推薦の課題で α = −5 にすると、下位 10% の累積効用は 2 倍超、全体の効用は 6 割超の減少。', en: '' },
    { ja: '公平性を、不平等の指標との交換ではなく「支配されないこと」として定めた研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function axes(g, x0, y0, x1, y1, xl, yl) {
    el('line', { x1: x0, y1: y0, x2: x1, y2: y0, stroke: C.ink, 'stroke-width': 1.5 }, g);
    el('line', { x1: x0, y1: y0, x2: x0, y2: y1, stroke: C.ink, 'stroke-width': 1.5 }, g);
    T(g, x1, y0 + 30, xl, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g, x0 - 10, y1 - 16, yl, { 'font-size': 14, fill: C.muted });
  }
  function curve(vals, x0, y0, w, h, vmax) {
    var d = 'M' + x0 + ' ' + y0, cum = 0;
    vals.forEach(function (v, i) { cum += v; d += 'L' + (x0 + (i + 1) / vals.length * w).toFixed(1) + ' ' + (y0 - cum / vmax * h).toFixed(1); });
    return d;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: sorted utilities and cumulative curve =====
    var g1 = S.g[0];
    var u = [1, 2, 2, 3, 4, 5, 7, 9];
    T(g1, 60, 80, '利用者 8 人の効用（小さい順）', { 'font-size': 15, fill: C.muted });
    S.b1 = u.map(function (v, i) {
      var r = el('rect', { x: 70 + i * 34, y: 300, width: 26, height: 0, fill: '#8A94A3' }, g1);
      return { r: r, h: v * 20, t0: 0.6 + i * 0.15 };
    });
    el('line', { x1: 64, y1: 300, x2: 70 + 8 * 34, y2: 300, stroke: C.ink, 'stroke-width': 1.2 }, g1);
    var G = el('g', {}, g1);
    axes(G, 380, 450, 600, 110, '下位からの人数の割合', '累積の効用');
    S.c1 = el('path', { d: curve(u, 380, 450, 210, 330, 33), fill: 'none', stroke: C.b, 'stroke-width': 3 }, G);
    S.c1.setAttribute('stroke-dasharray', 700);
    S.G1 = G;
    S.p1 = TZ.panel(g1, PX + 40, 140, '一般化ローレンツ曲線', C.b, [['U_i = u(1) + … + u(i)', 15], null, ['全体の効用で割らないので、', 15, C.muted], ['全員を 0 に下げて平等にしても', 15, C.muted], ['曲線は良くならない', 15, C.muted]]);
    TZ.note(g1, '模式図（効用は解説者が置いた例）');

    // ===== scene 2: dominated curve =====
    var g2 = S.g[1];
    axes(g2, 120, 450, 560, 110, '下位からの人数の割合', '累積の効用');
    var good = [2, 3, 3, 4, 4, 5, 6, 7], bad = [1, 2, 2, 3, 3, 4, 5, 6], other = [1, 1, 2, 3, 4, 6, 8, 10];
    S.c2 = [[good, C.b, ''], [other, C.b, '6 4'], [bad, C.a, '']].map(function (s, k) {
      var p = el('path', { d: curve(s[0], 120, 450, 430, 320, 35), fill: 'none', stroke: s[1], 'stroke-width': 3, 'stroke-dasharray': s[2] || 900 }, g2);
      return { p: p, dashed: !!s[2], t0: 8.6 + k * 1.2 };
    });
    S.lab2 = el('g', {}, g2);
    T(S.lab2, 560, 125, 'どちらも支配されない（公平）', { 'font-size': 14, fill: C.b, 'text-anchor': 'end' });
    T(S.lab2, 558, 230, '不公平', { 'font-size': 14, fill: C.a, 'font-weight': 600 });
    S.p2 = TZ.panel(g2, PX, 150, 'ローレンツ効率性', C.ink, [['利用者の曲線と提供者の曲線を', 15], ['同時に上回るランキングが', 15], ['なければ公平', 15], null, ['交差する曲線どうしは', 15, C.muted], ['どちらも公平になりうる', 15, C.muted]]);
    TZ.note(g2, '模式図（論文 Figure 1 の考え方を解説者が描いたもの）');

    // ===== scene 3: welfare function shapes =====
    var g3 = S.g[2];
    var X0 = 120, Y0 = 450, XW = 400, YH = 300;
    axes(g3, X0, Y0, X0 + XW + 20, Y0 - YH - 20, '効用 x', 'ψ(x, α)（形をそろえて表示）');
    function psi(x, a) { return a === 0 ? Math.log(1 + 40 * x) / Math.log(41) : Math.pow(x, a); }
    S.c3 = [[1, '#8A94A3', 'α = 1（平均の効用）'], [0.5, H.mix('#1D4ED8', '#FFFFFF', 0.4), 'α = 0.5'], [0, C.b, 'α = 0（対数）']].map(function (s, k) {
      var d = '';
      for (var i = 0; i <= 60; i++) { var x = i / 60; d += (i ? 'L' : 'M') + (X0 + x * XW).toFixed(1) + ' ' + (Y0 - psi(x, s[0]) * YH).toFixed(1); }
      var g = el('g', {}, g3);
      el('path', { d: d, fill: 'none', stroke: s[1], 'stroke-width': 3 }, g);
      T(g, X0 + XW + 10, Y0 - psi(1, s[0]) * YH + 22 + k * 22, s[2], { 'font-size': 14, fill: s[1] === '#8A94A3' ? C.muted : C.b });
      return { g: g, t0: 16.6 + k * 0.9 };
    });
    S.p3 = TZ.panel(g3, PX + 40, 150, '収穫逓減', C.b, [['低い人の効用を 1 上げると', 15], ['高い人を 1 上げるより', 15], ['厚生が大きく増える', 15], null, ['Frank-Wolfe 法で、', 15, C.muted], ['利用者ごとの並べ替えを', 15, C.muted], ['くり返して最大化する', 15, C.muted]]);
    TZ.note(g3, '模式図（関数の形は解説者が描いた例。α < 0 も使える）');

    // ===== scene 4: Twitter numbers =====
    var g4 = S.g[3];
    T(g4, 60, 80, 'Twitter（13k 人）の相互推薦の課題', { 'font-size': 15, fill: C.muted });
    function pair(y, title, a, b, la, lb, max) {
      var g = el('g', {}, g4), W = 380;
      T(g, 60, y, title, { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      var r1 = el('rect', { x: 200, y: y + 20, width: 0, height: 34, fill: '#8A94A3' }, g);
      var r2 = el('rect', { x: 200, y: y + 64, width: 0, height: 34, fill: C.b }, g);
      T(g, 190, y + 43, 'α = 1', { 'font-size': 15, 'text-anchor': 'end', fill: C.ink });
      T(g, 190, y + 87, 'α = −5', { 'font-size': 15, 'text-anchor': 'end', fill: C.b });
      var t1 = el('text', { x: 200 + a / max * W + 8, y: y + 43, 'font-size': 15, 'font-weight': 600, fill: C.ink }, g); t1.textContent = la;
      var t2 = el('text', { x: 200 + b / max * W + 8, y: y + 87, 'font-size': 15, 'font-weight': 600, fill: C.b }, g); t2.textContent = lb;
      return { r1: r1, r2: r2, w1: a / max * W, w2: b / max * W, t1: t1, t2: t2 };
    }
    S.q1 = pair(130, '下位 10% の累積効用', 120, 280, '120', '280', 300);
    S.q2 = pair(300, '全体の効用', 17000, 6400, '17k', '6.4k', 18000);
    S.p4 = TZ.panel(g4, PX + 40, 150, '', C.ink, [['下位を重視するほど', 15], ['全体の代償は大きい', 15], null, ['同じ全体の効用なら、', 15, C.b, 600], ['welf は効用の均等より', 15, C.b, 600], ['下位の効用が高い', 15, C.b, 600]]);
    TZ.note(g4, '論文 5.2 節の本文の値（横の長さは項目ごとの尺度）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['公平性の定義', 'ローレンツ効率性'], ['推論', 'Frank-Wolfe 法']],
      venue: 'NEURIPS 2021', title: ['Two-sided fairness in rankings', 'via Lorenz dominance'], tsize: 32,
      sub: 'ローレンツ優越によるランキングの両側の公平性',
      authors: ['V. Do, S. Corbett-Davies, J. Atif, N. Usunier'], url: 'arxiv.org/abs/2110.15781'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.b1.forEach(function (b) { var h = b.h * seg(t, b.t0, b.t0 + 0.5); b.r.setAttribute('y', 300 - h); b.r.setAttribute('height', h); });
    S.G1.setAttribute('opacity', seg(t, 2.4, 3.0));
    S.c1.setAttribute('stroke-dashoffset', 700 * (1 - seg(t, 3.0, 5.0)));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    S.c2.forEach(function (c) {
      if (c.dashed) c.p.setAttribute('opacity', seg(t, c.t0, c.t0 + 0.8));
      else c.p.setAttribute('stroke-dashoffset', 900 * (1 - seg(t, c.t0, c.t0 + 1.4)));
    });
    S.lab2.setAttribute('opacity', seg(t, 12.0, 12.6));
    S.p2.setAttribute('opacity', seg(t, 12.6, 13.4));
    S.c3.forEach(function (c) { c.g.setAttribute('opacity', seg(t, c.t0, c.t0 + 0.7)); });
    S.p3.setAttribute('opacity', seg(t, 19.6, 20.4));
    [[S.q1, 24.6], [S.q2, 26.4]].forEach(function (q) {
      var o = q[0], t0 = q[1];
      o.r1.setAttribute('width', o.w1 * seg(t, t0, t0 + 0.7));
      o.r2.setAttribute('width', o.w2 * seg(t, t0 + 0.4, t0 + 1.1));
      o.t1.setAttribute('opacity', seg(t, t0 + 0.6, t0 + 1.0));
      o.t2.setAttribute('opacity', seg(t, t0 + 1.0, t0 + 1.4));
    });
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
