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
// teaser-scenes.js — Heusch, Structural Estimation of Marketing Mix Model Parameters from
// Geo-Experiments (arXiv 2608.21128, 2026). Unofficial explainer written from the abstract only.
// All scenes are schematics (labelled 模式図); no numbers from the paper are drawn.
// Colours: orange = observational estimation with endogenous spend; blue = treatment-minus-control.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '支出は需要を見て決められるので、<span class="A">観測データの MMM</span> では因果効果を回復できない。', en: '' },
    { ja: '地域実験では、処置群と対照群が同じ需要の波を受け、処置群だけ支出が変わる。', en: '' },
    { ja: '<span class="B">差の時系列</span>では交絡が除かれ、持ち越しと飽和を決める時間の変化は残る。', en: '' },
    { ja: '回復できるのは、実験が試した支出の範囲の反応曲線である。', en: '' },
    { ja: '地域実験の時系列から、MMM の反応曲線のパラメータを直接推定する方法。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 680, N = 44, X0 = 80, X1 = 600, ON = 18, OFF = 28;
  function xs(i) { return X0 + i / (N - 1) * (X1 - X0); }

  function node(g, x, y, label, col, w) {
    el('rect', { x: x - w / 2, y: y - 24, width: w, height: 48, rx: 10, fill: '#fff', stroke: col, 'stroke-width': 2 }, g);
    T(g, x, y + 6, label, { 'font-size': 16, 'font-weight': 600, fill: col, 'text-anchor': 'middle' });
  }
  function arrow(g, x1, y1, x2, y2, col, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), L = 11, gg = el('g', {}, g);
    el('line', { x1: x1, y1: y1, x2: x2 - Math.cos(a) * 4, y2: y2 - Math.sin(a) * 4, stroke: col, 'stroke-width': w || 2.2 }, gg);
    el('path', { d: 'M' + x2 + ',' + y2 + ' L' + (x2 - L * Math.cos(a - 0.4)) + ',' + (y2 - L * Math.sin(a - 0.4)) + ' L' + (x2 - L * Math.cos(a + 0.4)) + ',' + (y2 - L * Math.sin(a + 0.4)) + 'Z', fill: col }, gg);
    return gg;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: confounding =====
    var g1 = S.g[0];
    node(g1, 330, 130, '需要・季節', C.ink, 160);
    node(g1, 160, 380, '支出', C.ink, 120);
    node(g1, 500, 380, '売上', C.ink, 120);
    S.c1 = el('g', {}, g1);
    arrow(S.c1, 290, 154, 180, 356, C.a, 4);
    arrow(S.c1, 370, 154, 480, 356, C.a, 4);
    arrow(g1, 220, 380, 440, 380, C.ink);
    T(g1, 330, 410, '知りたい効果', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 140, '支出は内生的', C.a, [['需要を見て支出を決める', 15], null, ['支出と売上の相関に', 15, C.muted], ['需要の効果が混ざる', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // series
    var r = H.rng(5), dem = [], ad = [], trt = [], ctl = [];
    var lam = 0.7, stock = 0;
    for (var i = 0; i < N; i++) {
      dem.push(28 * Math.sin(i / 6) + 12 * Math.sin(i / 2.7));
      var x = (i >= ON && i < OFF) ? 1 : 0;
      stock = lam * stock + x;
      ad.push(60 * (1 - Math.exp(-0.9 * stock)));
    }
    for (i = 0; i < N; i++) { ctl.push(dem[i] + (r() - 0.5) * 6); trt.push(dem[i] + ad[i] + (r() - 0.5) * 6); }
    function path(arr, y0, sc) {
      var d = '';
      for (var i = 0; i < N; i++) d += (i ? 'L' : 'M') + xs(i).toFixed(1) + ',' + (y0 - arr[i] * (sc || 1)).toFixed(1);
      return d;
    }
    function band(g) {
      el('rect', { x: xs(ON), y: 100, width: xs(OFF) - xs(ON), height: 360, fill: C.bsoft }, g);
      T(g, (xs(ON) + xs(OFF)) / 2, 485, '処置群の支出を変える期間', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    }

    // ===== scene 2: geo experiment series =====
    var g2 = S.g[1];
    band(g2);
    T(g2, X0, 150, '処置群', { 'font-size': 15, fill: C.b });
    el('path', { d: path(trt, 260), fill: 'none', stroke: C.b, 'stroke-width': 3 }, g2);
    T(g2, X0, 330, '対照群', { 'font-size': 15, fill: C.muted });
    el('path', { d: path(ctl, 400), fill: 'none', stroke: C.gray, 'stroke-width': 3 }, g2);
    S.p2 = TZ.panel(g2, PX, 140, '地域実験', C.b, [['無作為に分けた地域は', 15], ['同じ需要の波を受ける', 15], null, ['違いは処置群の', 15, C.muted], ['支出だけ', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: difference series and fit =====
    var g3 = S.g[2];
    band(g3);
    el('line', { x1: X0, x2: X1, y1: 380, y2: 380, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, X0, 140, '処置群 − 対照群', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    var diff = trt.map(function (v, i) { return v - ctl[i]; });
    S.d3 = el('path', { d: path(diff, 380, 3), fill: 'none', stroke: C.b, 'stroke-width': 2, 'stroke-opacity': 0.5 }, g3);
    S.f3 = el('path', { d: path(ad, 380, 3), fill: 'none', stroke: C.b, 'stroke-width': 4 }, g3);
    S.l3 = el('g', {}, g3);
    T(S.l3, xs(OFF) + 30, 215, '← 減衰（アドストック）', { 'font-size': 15, fill: C.b });
    T(S.l3, xs(ON + 3), 182, '飽和で頭打ち', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
    S.p3 = TZ.panel(g3, PX, 140, '構造推定', C.b, [['差を取ると交絡が消える', 15], null, ['推定するもの', 15, C.muted], ['・アドストックの減衰', 15, C.muted], ['・飽和', 15, C.muted], ['・効き目', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: response curve over tested range =====
    var g4 = S.g[3];
    var ax = 100, ay = 430, W = 480, Hh = 300;
    function cx(s) { return ax + s / 10 * W; }
    function cy(s) { return ay - Hh * Math.pow(s, 2.2) / (Math.pow(s, 2.2) + Math.pow(4.5, 2.2)); }
    el('rect', { x: cx(3.5), y: ay - Hh - 20, width: cx(6.5) - cx(3.5), height: Hh + 20, fill: C.bsoft }, g4);
    T(g4, (cx(3.5) + cx(6.5)) / 2, ay - Hh - 30, '実験が試した支出の範囲', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
    el('line', { x1: ax, x2: ax + W, y1: ay, y2: ay, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: ax, x2: ax, y1: ay, y2: ay - Hh - 20, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    T(g4, ax + W, ay + 28, '支出', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g4, ax + 8, ay - Hh - 30, '売上の増分', { 'font-size': 15, fill: C.muted });
    var dIn = '', dL = '', dR = '';
    for (var k = 0; k <= 100; k++) {
      var s = k / 10, p = cx(s).toFixed(1) + ',' + cy(s).toFixed(1);
      if (s <= 3.5) dL += (dL ? 'L' : 'M') + p;
      if (s >= 3.5 && s <= 6.5) dIn += (dIn ? 'L' : 'M') + p;
      if (s >= 6.5) dR += (dR ? 'L' : 'M') + p;
    }
    S.cin = el('path', { d: dIn, fill: 'none', stroke: C.b, 'stroke-width': 4 }, g4);
    S.cout = el('g', {}, g4);
    el('path', { d: dL, fill: 'none', stroke: C.gray, 'stroke-width': 3, 'stroke-dasharray': '6 5' }, S.cout);
    el('path', { d: dR, fill: 'none', stroke: C.gray, 'stroke-width': 3, 'stroke-dasharray': '6 5' }, S.cout);
    T(S.cout, cx(1.2), ay - 40, '外挿', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(S.cout, cx(8.6), cy(8.6) - 16, '外挿', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.p4 = TZ.panel(g4, PX, 140, '分かる範囲', C.b, [['合成データでは、試した', 15], ['範囲の反応曲線と', 15], ['真の ROAS を回復', 15], null, ['範囲の外は外挿', 15, C.muted], ['（解説者の補足）', 15, C.muted]]);
    TZ.note(g4, '模式図（論文のデータではない）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['識別', '処置群 − 対照群の差'], ['推定するもの', '持ち越し・飽和・効き目']],
      venue: 'ARXIV 2026', title: ['Structural Estimation of Marketing Mix', 'Model Parameters from Geo-Experiments'], tsize: 28,
      sub: '地域実験からのマーケティング・ミックス・モデルのパラメータの構造推定', authors: ['Niklas Heusch'], url: 'arxiv.org/abs/2608.21128'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.c1.setAttribute('opacity', seg(t, 1.6, 2.6));
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.6));
    S.p2.setAttribute('opacity', seg(t, 11.0, 11.8));
    S.d3.setAttribute('opacity', seg(t, 16.8, 17.6));
    S.f3.setAttribute('opacity', seg(t, 18.4, 19.2));
    S.l3.setAttribute('opacity', seg(t, 19.4, 20.2));
    S.p3.setAttribute('opacity', seg(t, 17.6, 18.4));
    S.cin.setAttribute('opacity', seg(t, 25.0, 25.8));
    S.cout.setAttribute('opacity', seg(t, 26.4, 27.2));
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
