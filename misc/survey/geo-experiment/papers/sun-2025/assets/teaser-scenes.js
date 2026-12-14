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
// teaser-scenes.js — Sun, Ben-Michael & Feller, Using Multiple Outcomes to Improve the Synthetic
// Control Method (Review of Economics and Statistics 2025; read as arXiv v3). Unofficial explainer.
// All scenes are schematics (labelled 模式図). Scene 1: separate weights differ by outcome;
// scene 2: concatenated series share one set of weights; scene 3: averaging K noisy series;
// scene 4: leading terms of the bias bounds (Table 1) evaluated at T0 = 8, K = 4 (orders only).
// Colours: orange = separate weights per outcome; blue = common weights (concatenated / averaged).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '結果ごとに別々に重みを推定すると、<span class="A">系列ごとにドナーが変わり、短い処置前期間ではノイズに過適合する</span>。', en: '' },
    { ja: '系列を連結して当てはめると、<span class="B">1組の共通の重み</span>が得られ、追加の結果が追加の期間のように働く。', en: '' },
    { ja: '系列を標準化して平均すると、ノイズが約 1/√K に減る。', en: '' },
    { ja: '平均の重みは、過適合と当てはまりの悪さの両方のバイアスの上界を小さくする。', en: '' },
    { ja: '共通の因子を持つ複数の結果で、合成コントロールの重みを安定させる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;
  var NAMES = ['算数', '読解', '出席', '特別支援'];
  var ND = 8;   // donors drawn

  // weight bars for one row: w = array of ND weights in [0,1]
  function wbars(g, x, y, w, col, h) {
    var out = [];
    w.forEach(function (v, j) {
      el('rect', { x: x + j * 26, y: y - h, width: 20, height: h, fill: '#F2F4F7' }, g);
      out.push({ e: el('rect', { x: x + j * 26, y: y, width: 20, height: 0, fill: col }, g), v: v, y: y, h: h });
    });
    return out;
  }
  function growBars(bs, u) {
    bs.forEach(function (b) { var hh = b.h * b.v * u; b.e.setAttribute('y', b.y - hh); b.e.setAttribute('height', hh); });
  }
  // a noisy series path over width w
  function series(seed, noise) {
    var r = H.rng(seed), pts = [];
    for (var k = 0; k < 13; k++) pts.push(Math.sin(k / 2.2) * 0.5 + k * 0.04 + (r() - 0.5) * noise);
    return pts;
  }
  function path(pts, x, y, w, s) {
    return pts.map(function (v, k) { return (k ? 'L' : 'M') + (x + k * w / (pts.length - 1)).toFixed(1) + ' ' + (y - v * s).toFixed(1); }).join('');
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: separate weights =====
    var g1 = S.g[0];
    var W1 = [[0.9, 0.1, 0, 0, 0.3, 0, 0, 0.2], [0, 0.4, 0.6, 0, 0, 0.2, 0, 0], [0, 0, 0.1, 0.8, 0, 0, 0.5, 0], [0.2, 0, 0, 0, 0, 0.7, 0.1, 0.6]];
    S.b1 = [];
    T(g1, 190, 70, 'ドナー単位の重み（系列ごと）', { 'font-size': 15, fill: C.muted });
    W1.forEach(function (w, i) {
      var y = 150 + i * 95;
      T(g1, 170, y - 12, NAMES[i], { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
      S.b1.push(wbars(g1, 190, y, w, C.a, 60));
    });
    S.p1 = TZ.panel(g1, PX, 170, '別々の重み', C.a, [['系列ごとに合成対照が違い、', 15], ['どの単位が対照か説明しにくい', 15], null, ['処置前にほぼ完全に合うが、', 15, C.a, 600], ['誤差に合わせているだけかもしれない', 15, C.a, 600]]);
    TZ.note(g1, '模式図（重みは架空）');

    // ===== scene 2: concatenation =====
    var g2 = S.g[1];
    var SW = 120;
    S.s2 = [0, 1, 2, 3].map(function (i) {
      var gg = el('g', {}, g2);
      el('path', { d: path(series(20 + i, 0.5), 0, 0, SW, 40), fill: 'none', stroke: C.ink, 'stroke-width': 2 }, gg);
      T(gg, SW / 2, 44, NAMES[i], { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      return { g: gg, i: i };
    });
    T(g2, 60, 335, '連結した系列（長さ T₀ × K）', { 'font-size': 15, fill: C.muted });
    S.b2 = wbars(g2, 190, 450, [0.5, 0.15, 0.3, 0.35, 0.05, 0.4, 0.2, 0.25], C.b, 80);
    T(g2, 170, 440, '共通の重み', { 'font-size': 15, fill: C.b, 'text-anchor': 'end', 'font-weight': 650 });
    S.p2 = TZ.panel(g2, PX, 170, '連結の重み', C.b, [['全系列・全期間の当てはまりを', 15], ['まとめて最小化', 15], null, ['過適合のバイアス：', 15, C.muted], ['1/√T₀ から 1/√(T₀K) へ', 15, C.ink, 600]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: averaging =====
    var g3 = S.g[2];
    var base = [];
    for (var k = 0; k < 13; k++) base.push(Math.sin(k / 2.2) * 0.5 + k * 0.04);
    S.l3 = [0, 1, 2, 3].map(function (i) {
      var r = H.rng(40 + i), p = base.map(function (v) { return v + (r() - 0.5) * 0.9; });
      return el('path', { d: path(p, 90, 290, 460, 110), fill: 'none', stroke: [C.gray, '#AEB7C4', '#C3CAD5', '#9AA4B2'][i], 'stroke-width': 2 }, g3);
    });
    var rr = H.rng(77), avg = base.map(function (v) { return v + (rr() - 0.5) * 0.45; });
    S.a3 = el('path', { d: path(avg, 90, 290, 460, 110), fill: 'none', stroke: C.b, 'stroke-width': 4.5, 'stroke-dasharray': 900, 'stroke-dashoffset': 900 }, g3);
    T(g3, 90, 470, '灰 = 標準化した4つの系列、青 = その平均', { 'font-size': 14, fill: C.muted });
    S.p3 = TZ.panel(g3, PX, 170, '平均の重み', C.b, [['系列の平均に当てはめる', 15], null, ['誤差が独立ならノイズは', 15], ['約 1/√K に減る', 15, C.ink, 600], null, ['当てはまりも良くなり、', 15, C.muted], ['潜在因子に合う重みに近づく', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: bias bound leading terms at T0 = 8, K = 4 =====
    var g4 = S.g[3];
    var BX = 200, BS = 260, rows = [['別々', 1, 1 / Math.sqrt(8), C.a], ['連結', 1, 1 / Math.sqrt(32), C.ink], ['平均', 0.5, 1 / Math.sqrt(32), C.b]];
    T(g4, BX, 110, 'バイアスの上界の主要項（T₀ = 8、K = 4 のオーダー）', { 'font-size': 15, fill: C.muted });
    S.b4 = rows.map(function (r, i) {
      var y = 160 + i * 95;
      T(g4, BX - 16, y + 30, r[0], { 'font-size': 18, 'font-weight': 650, fill: r[3], 'text-anchor': 'end' });
      var a = el('rect', { x: BX, y: y, width: 0, height: 44, fill: '#5B6676' }, g4);
      var b = el('rect', { x: BX, y: y, width: 0, height: 44, fill: C.gray }, g4);
      return { a: a, b: b, wa: r[1] * BS, wb: r[2] * BS, i: i };
    });
    el('rect', { x: BX, y: 455, width: 16, height: 16, fill: '#5B6676' }, g4);
    T(g4, BX + 24, 469, '当てはまりの悪さ', { 'font-size': 14, fill: C.muted });
    el('rect', { x: BX + 170, y: 455, width: 16, height: 16, fill: C.gray }, g4);
    T(g4, BX + 194, 469, '過適合', { 'font-size': 14, fill: C.muted });
    S.p4 = TZ.panel(g4, PX, 170, '定理1', C.b, [['別々：O(1) ＋ O(1/√T₀)', 15], ['連結：O(1) ＋ O(1/√(T₀K))', 15], ['平均：O(1/√K) ＋ O(1/√(T₀K))', 15, C.b, 650], null, ['前提：系列が共通の因子を持つ', 15, C.muted]]);
    TZ.note(g4, '模式図（定数を除いたオーダーのみ）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['重みの選び方', '連結 または 平均'], ['バイアスの上界', '最大 1/√K 倍']],
      venue: 'REVIEW OF ECONOMICS AND STATISTICS 2025', title: ['Using Multiple Outcomes to Improve', 'the Synthetic Control Method'], tsize: 30,
      sub: '複数の結果変数を使って合成コントロール法を改善する',
      authors: ['Liyang Sun, Eli Ben-Michael, Avi Feller'], url: 'doi.org/10.1162/rest_a_01592'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.b1.forEach(function (bs, i) { growBars(bs, seg(t, 0.8 + i * 0.6, 1.6 + i * 0.6)); });
    S.p1.setAttribute('opacity', seg(t, 3.6, 4.4));
    // scene 2: four series start in a 2x2 grid, slide into one row
    var u = seg(t, 9.5, 12.0);
    S.s2.forEach(function (s) {
      var x0 = 90 + (s.i % 2) * 220, y0 = 120 + Math.floor(s.i / 2) * 100;
      var x1 = 60 + s.i * 125, y1 = 250;
      s.g.setAttribute('transform', 'translate(' + (x0 + (x1 - x0) * u) + ',' + (y0 + (y1 - y0) * u) + ')');
    });
    growBars(S.b2, seg(t, 12.6, 13.6));
    S.p2.setAttribute('opacity', seg(t, 13.4, 14.2));
    // scene 3
    S.l3.forEach(function (l, i) { l.setAttribute('opacity', (0.4 + 0.6 * seg(t, 16.6 + i * 0.4, 17.0 + i * 0.4)) * (1 - 0.6 * seg(t, 20.0, 21.0))); });
    S.a3.setAttribute('stroke-dashoffset', 900 * (1 - seg(t, 18.6, 20.6)));
    S.p3.setAttribute('opacity', seg(t, 20.4, 21.2));
    // scene 4
    S.b4.forEach(function (b) {
      var ua = seg(t, 25.0 + b.i * 0.7, 25.8 + b.i * 0.7), ub = seg(t, 27.4 + b.i * 0.7, 28.2 + b.i * 0.7);
      b.a.setAttribute('width', b.wa * ua);
      b.b.setAttribute('x', 200 + b.wa); b.b.setAttribute('width', b.wb * ub);
    });
    S.p4.setAttribute('opacity', seg(t, 29.4, 30.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
