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
// teaser-scenes.js — E. Ng, Z. Wang, A. Dai, Bayesian Time Varying Coefficient Model with Applications to
// Marketing Mix Modeling (arXiv 2106.03322, 2021). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses the average coefficient MSE of the paper's Table 1.
// Colours: orange = a coefficient fixed over time / no experiment information; blue = BTVC and calibration.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">期間を通じて一定の係数</span>では、日々変わる施策の効き目を捉えられない。', en: '' },
    { ja: '<span class="B">BTVC は時間方向に置いた節点の値をカーネルで重み付けして足し、係数の曲線を作る。</span>', en: '' },
    { ja: 'リフトテストの結果を事前分布に入れると、<span class="B">実験の期間の近くで信用区間が狭まる</span>。', en: '' },
    { ja: 'シミュレーションでは、係数の推定誤差（MSE）が BSTS と tvReg の半分以下になった。', en: '' },
    { ja: '係数の変わり方を滑らかさとして推定し、実験の結果と一つの枠組みで扱う。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690, X0 = 70, X1 = 620, Y0 = 400;

  // a smooth "true" coefficient path (schematic)
  function truth(u) { return 1.6 + 0.9 * Math.sin(u * 5.2) + 0.4 * Math.sin(u * 11 + 1); }
  function px(u) { return X0 + u * (X1 - X0); }
  function py(v) { return Y0 - v * 80; }
  function axes(g) {
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.2 }, g);
    el('line', { x1: X0, x2: X0, y1: 120, y2: Y0, stroke: C.ink, 'stroke-width': 1.2 }, g);
    T(g, X1, Y0 + 26, '時間 →', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g, X0 + 8, 132, '係数 β(t)', { 'font-size': 14, fill: C.muted });
  }
  function line(g, f, attrs) {
    var pts = [];
    for (var k = 0; k <= 100; k++) pts.push(px(k / 100) + ',' + py(f(k / 100)));
    var a = { points: pts.join(' '), fill: 'none' }; for (var key in attrs) a[key] = attrs[key];
    return el('polyline', a, g);
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: fixed coefficient misses the change =====
    var g1 = S.g[0];
    axes(g1);
    S.t1 = line(g1, truth, { stroke: C.gray, 'stroke-width': 4 });
    S.f1 = line(g1, function () { return 1.6; }, { stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '8 6' });
    S.p1 = TZ.panel(g1, PX, 140, '一定の係数', C.a, [['灰色 = 実際の効き目', 15, C.muted], ['破線 = 期間を通じた', 15, C.a], ['1つの係数', 15, C.a], null, ['期間の区切り方で', 15], ['値が変わる', 15]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: knots + gaussian kernel weights =====
    var g2 = S.g[1];
    axes(g2);
    var knots = [];
    for (var j = 0; j < 9; j++) { var u = j / 8; knots.push({ u: u, v: truth(u) + (j % 2 ? 0.15 : -0.1) }); }
    S.k2 = knots.map(function (k, j) {
      var g = el('g', {}, g2);
      // kernel bump drawn under the axis
      var pts = [];
      for (var q = -30; q <= 30; q++) { var uu = k.u + q / 200; if (uu < 0 || uu > 1) continue; pts.push(px(uu) + ',' + (Y0 + 70 - 36 * Math.exp(-(q / 200) * (q / 200) / (2 * 0.06 * 0.06)))); }
      el('polyline', { points: pts.join(' '), fill: 'none', stroke: C.b, 'stroke-opacity': 0.45, 'stroke-width': 1.6 }, g);
      el('circle', { cx: px(k.u), cy: py(k.v), r: 7, fill: '#fff', stroke: C.b, 'stroke-width': 2.5 }, g);
      return g;
    });
    function smooth(u) {
      var s = 0, w = 0;
      knots.forEach(function (k) { var d = u - k.u, kk = Math.exp(-d * d / (2 * 0.06 * 0.06)); s += kk * k.v; w += kk; });
      return s / w;
    }
    S.c2 = line(g2, smooth, { stroke: C.b, 'stroke-width': 3.5, 'stroke-dasharray': 1400, 'stroke-dashoffset': 1400 });
    T(g2, X0, Y0 + 92, 'ガウスカーネルの重み（幅 ρ）', { 'font-size': 14, fill: C.b });
    S.p2 = TZ.panel(g2, PX, 140, 'β(t) = Σ w_j(t) b_j', C.b, [['○ = 節点の潜在変数 b_j', 15], ['重み w_j(t) は節点までの', 15], ['距離で決まる', 15], null, ['節点は階層の事前分布で', 15, C.muted], ['チャネルの平均へ縮む', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: lift test calibration narrows the band =====
    var g3 = S.g[2];
    axes(g3);
    var tests = [0.3, 0.75];
    function tr3(u) { return 0.55 + 0.75 * truth(u); }
    function width(u, cal) {
      var w = 0.5;
      if (cal) tests.forEach(function (c) { var d = (u - c) / 0.07; w -= 0.38 * Math.exp(-d * d / 2); });
      return w;
    }
    function band(cal) {
      var up = [], lo = [];
      for (var k = 0; k <= 100; k++) { var u = k / 100; up.push(px(u) + ',' + py(tr3(u) + width(u, cal))); lo.unshift(px(u) + ',' + py(tr3(u) - width(u, cal))); }
      return up.concat(lo).join(' ');
    }
    S.bandA = el('polygon', { points: band(false), fill: C.a, 'fill-opacity': 0.14 }, g3);
    S.bandB = el('polygon', { points: band(true), fill: C.b, 'fill-opacity': 0.22 }, g3);
    line(g3, tr3, { stroke: C.ink, 'stroke-width': 2.5 });
    S.tw3 = tests.map(function (c) {
      var g = el('g', {}, g3);
      el('rect', { x: px(c - 0.05), y: 140, width: px(0.1) - X0, height: Y0 - 140, fill: C.b, 'fill-opacity': 0.07 }, g);
      T(g, px(c), 160, 'リフトテスト', { 'font-size': 14, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
      return g;
    });
    S.p3 = TZ.panel(g3, PX, 140, '実験で較正する', C.b, [['薄い橙 = 実験なしの区間', 15, C.a], ['青 = 実験を入れた区間', 15, C.b], null, ['実験の期間の係数を', 15, C.muted], ['事前分布として入れる', 15, C.muted]]);
    TZ.note(g3, '模式図（論文の Figure 3 の考え方）');

    // ===== scene 4: Table 1 average MSE =====
    var g4 = S.g[3];
    T(g4, 70, 80, '係数の平均 MSE（シミュレーション、論文の Table 1）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var data = [['BSTS', [0.0067, 0.0078, 0.0080], C.gray, C.ink], ['tvReg', [0.0103, 0.0103, 0.0096], C.muted, C.muted], ['BTVC', [0.0030, 0.0026, 0.0029], C.b, C.b]];
    var base = 430, sc = 26000;
    el('line', { x1: 90, x2: 640, y1: base, y2: base, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.b4 = [];
    ['β₁', 'β₂', 'β₃'].forEach(function (nm, i) {
      var gx = 110 + i * 180;
      T(g4, gx + 75, base + 28, nm, { 'font-size': 18, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
      data.forEach(function (d, j) {
        var v = d[1][i], h = v * sc, x = gx + j * 52;
        var r = el('rect', { x: x, y: base, width: 44, height: 0, fill: d[2] }, g4);
        var lab = el('text', { x: x + 22, y: base - h - 8, 'font-size': 14, 'font-weight': 600, fill: d[3], 'text-anchor': 'middle' }, g4);
        lab.textContent = v.toFixed(4).replace(/^0/, '');
        S.b4.push({ r: r, lab: lab, h: h, t0: 24.6 + i * 0.9 + j * 0.25 });
      });
    });
    [['BSTS', C.gray], ['tvReg', C.muted], ['BTVC', C.b]].forEach(function (l, i) {
      el('rect', { x: 110 + i * 120, y: 490, width: 16, height: 16, fill: l[1] }, g4);
      T(g4, 132 + i * 120, 504, l[0], { 'font-size': 15, fill: C.ink });
    });
    S.p4 = TZ.panel(g4, PX, 140, '半分以下', C.b, [['T = 300、100 回の平均', 15], null, ['係数 3 つがランダム', 15, C.muted], ['ウォークする合成データ', 15, C.muted]]);
    TZ.note(g4, '論文の表の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['係数の MSE（BTVC）', '0.0026〜0.0030'], ['実験', '事前分布として取り込む']],
      venue: 'ARXIV 2021', title: ['Bayesian Time Varying Coefficient Model with', 'Applications to Marketing Mix Modeling'], tsize: 28,
      sub: 'ベイズの時変係数モデルとマーケティング・ミックス・モデリングへの応用', authors: ['E. Ng, Z. Wang, A. Dai'], url: 'arxiv.org/abs/2106.03322'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.t1.setAttribute('opacity', seg(t, 0.6, 1.4));
    S.f1.setAttribute('opacity', seg(t, 2.6, 3.4));
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.6));
    S.k2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.8 + i * 0.25, 9.2 + i * 0.25)); });
    S.c2.setAttribute('stroke-dashoffset', 1400 * (1 - seg(t, 11.4, 13.6)));
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.6));
    S.bandB.setAttribute('opacity', seg(t, 19.4, 20.4));
    S.bandA.setAttribute('opacity', 1);
    S.tw3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 17.8 + i * 0.5, 18.4 + i * 0.5)); });
    S.p3.setAttribute('opacity', seg(t, 20.4, 21.0));
    S.b4.forEach(function (b) { var k = seg(t, b.t0, b.t0 + 0.6); b.r.setAttribute('height', b.h * k); b.r.setAttribute('y', 430 - b.h * k); b.lab.setAttribute('opacity', seg(t, b.t0 + 0.4, b.t0 + 0.8)); });
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.0));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
