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
// teaser-scenes.js — MacKinnon & Webb, Wild Bootstrap Inference for Wildly Different Cluster Sizes
// (Journal of Applied Econometrics 2017; read as Queen's QED Working Paper 1314). Unofficial explainer.
// Scene 1 is a schematic: the 50 bar heights are illustrative (only the minimum 4 and maximum 242 of the
// paper's state-sized design with 2,000 observations are paper numbers). Scene 2 uses rejection rates
// stated in the paper (0.06582 equal clusters, 0.08209 state-sized clusters, 77.75% with G1 = 1).
// Scene 3 is a schematic of the G1 ranges stated in the paper. Scene 4 uses the Angrist-Kugler table.
// Colours: orange = CRVE t test with t(G-1); blue = restricted wild cluster bootstrap.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '州や地域のクラスタは、大きさが何十倍も違う。50 州の大きさなら最小 4、最大 242 観測。', en: '' },
    { ja: '<span class="A">大きさが違うと、クラスタ頑健な t 検定は 50 クラスタでも過大に棄却する</span>。', en: '' },
    { ja: '処置クラスタが少ないと t 検定は崩れ、<span class="B">wild cluster bootstrap</span> も G₁ が 4 未満では大きく誤る。', en: '' },
    { ja: '実データでは、t 検定で有意な3つの係数のうち、ブートストラップで有意なのは1つだけになる。', en: '' },
    { ja: '処置地域が少なく大きさがばらつくときは、標準の t 検定を信用しない。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  // illustrative skewed sizes: 50 values summing to 2,000, min 4, max 242
  var SZ = (function () {
    var v = [], s = 0;
    for (var k = 0; k < 50; k++) { var x = Math.exp(-k / 9); v.push(x); s += x; }
    var lo = v[49], hi = v[0];
    v = v.map(function (x) { return 4 + (x - lo) / (hi - lo) * 238; });
    return v;
  })();

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: equal vs state-sized clusters =====
    var g1 = S.g[0];
    var BX = 70, BW = 10, BASE1 = 180, BASE2 = 470;
    T(g1, BX, 100, '50 の均等なクラスタ（各 40 観測）', { 'font-size': 15, fill: C.muted });
    T(g1, BX, 212, '50 の州の大きさのクラスタ（合計 2,000 観測）', { 'font-size': 15, fill: C.muted });
    S.eq1 = []; S.st1 = [];
    for (var k = 0; k < 50; k++) {
      S.eq1.push(el('rect', { x: BX + k * BW, y: BASE1, width: BW - 2, height: 0, fill: '#9AA4B2' }, g1));
      S.st1.push(el('rect', { x: BX + k * BW, y: BASE2, width: BW - 2, height: 0, fill: C.ink }, g1));
    }
    el('line', { x1: BX - 4, x2: BX + 500, y1: BASE1, y2: BASE1, stroke: C.ink, 'stroke-width': 1.2 }, g1);
    el('line', { x1: BX - 4, x2: BX + 500, y1: BASE2, y2: BASE2, stroke: C.ink, 'stroke-width': 1.2 }, g1);
    S.lab1 = el('g', {}, g1);
    T(S.lab1, BX + 16, BASE2 - 242 + 16, '← 最大 242', { 'font-size': 14, 'font-weight': 650, fill: C.ink });
    T(S.lab1, BX + 49 * BW, BASE2 - 14, '最小 4', { 'font-size': 14, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 190, '大きさが極端に違う', C.ink, [['州の人口に比例させると', 15], ['最小 4、最大 242 観測', 15, C.ink, 600], null, ['先行研究のシミュレーションは', 15, C.muted], ['均等なクラスタを使っていた', 15, C.muted]]);
    TZ.note(g1, '模式図（棒の高さは例示。最小・最大は論文の値）');

    // ===== scene 2: rejection rates =====
    var g2 = S.g[1];
    T(g2, 80, 96, '5% 水準の t(G−1) 検定の棄却率（論文のシミュレーション）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var rows = [['50 の均等なクラスタ', 6.582, '#9AA4B2'], ['50 の州の大きさのクラスタ', 8.209, C.a]];
    var X0 = 330, SC2 = 40;
    S.bars2 = rows.map(function (r, i) {
      var y = 140 + i * 70;
      T(g2, X0 - 14, y + 28, r[0], { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: X0, y: y + 8, width: 0, height: 32, fill: r[2] }, g2);
      var lab = T(g2, X0 + r[1] * SC2 + 8, y + 30, r[1].toFixed(2) + '%', { 'font-size': 16, 'font-weight': 650, fill: r[2] === C.a ? C.a : C.muted });
      return { rect: rect, lab: lab, w: r[1] * SC2, t0: 9.0 + i * 0.8 };
    });
    el('line', { x1: X0 + 5 * SC2, x2: X0 + 5 * SC2, y1: 130, y2: 290, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, g2);
    T(g2, X0 + 5 * SC2, 310, '名目の 5%', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    el('line', { x1: X0, x2: X0, y1: 130, y2: 290, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    S.p2 = TZ.panel(g2, 80, 370, '', C.ink, [['回帰変数のクラスタ内相関 1、誤差の相関 0 の設定。ブートストラップは均等なクラスタで 4.94〜5.08%。', 15], ['50 の均等なクラスタで処置が1つだけなら、t 検定の棄却率は 77.75%。', 16, C.a, 650]]);
    TZ.note(g2, '論文のシミュレーションの値');

    // ===== scene 3: G1 ranges =====
    var g3 = S.g[2];
    var LX = 80, LW = 800, LY = 250;
    function gx(v) { return LX + (v - 1) / 48 * LW; }
    el('rect', { x: LX, y: LY, width: LW, height: 40, rx: 8, fill: C.panel }, g3);
    S.zones = [[1, 3.5, C.a, '大きく誤る'], [46.5, 49, C.a, '大きく誤る'], [7, 43, C.b, 'おそらく安全']].map(function (z) {
      var g = el('g', {}, g3);
      el('rect', { x: gx(z[0]), y: LY, width: gx(z[1]) - gx(z[0]), height: 40, rx: 6, fill: z[2] }, g);
      T(g, (gx(z[0]) + gx(z[1])) / 2, z[2] === C.b ? LY + 26 : LY - 14, z[3], { 'font-size': 15, 'font-weight': 650, fill: z[2] === C.b ? '#fff' : z[2], 'text-anchor': 'middle' });
      return g;
    });
    [1, 4, 7, 25, 43, 46, 49].forEach(function (v) { T(g3, gx(v), LY + 64, String(v), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }); });
    T(g3, LX + LW / 2, LY + 96, '処置クラスタ数 G₁（G = 50 の均等なクラスタ、制約つき wild cluster bootstrap）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.p3 = TZ.panel(g3, LX, 140, '', C.ink, [['G₁ = 1 では、ブートストラップの分布が二峰形になり大きく過小に棄却する', 15], ['処置クラスタが小さいほど、t 検定の過大な棄却はひどくなる', 15]]);
    TZ.note(g3, '模式図（区切りの値は論文本文の記述）');

    // ===== scene 4: Angrist-Kugler p-values =====
    var g4 = S.g[3];
    T(g4, 80, 96, 'コロンビアの 32 県、成人男性の労働時間（p 値）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var rows4 = [['rural 95-97', 0.045, 0.186], ['rural 98-00', 0.002, 0.028], ['urban 95-97', 0.044, 0.092], ['urban 98-00', 0.071, 0.090]];
    S.bars4 = TZ.pairs(g4, { x0: 260, x1: 860, v0: 0, v1: 0.2, y0: 140, rowH: 62, t0: 25, dt: 0.6, ticks: [0, 0.05, 0.1, 0.15, 0.2], fmt: function (v) { return v.toFixed(2); },
      rows: rows4.map(function (r) { return { label: r[0], a: r[1], b: r[2], la: r[1].toFixed(3), lb: r[2].toFixed(3) }; }) });
    el('line', { x1: 260 + 0.05 / 0.2 * 600, x2: 260 + 0.05 / 0.2 * 600, y1: 132, y2: 388, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, g4);
    S.p4 = T(g4, 80, 450, '橙 = t(G−1)、青 = ブートストラップ。破線は 5%。', { 'font-size': 15, fill: C.muted });
    TZ.note(g4, '論文の実データの表（作業論文版）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['50 州の大きさのクラスタ', 't 検定は 8.2% で棄却'], ['処置クラスタが1つ', 't 検定は 77.75% で棄却']],
      venue: 'JOURNAL OF APPLIED ECONOMETRICS 2017', title: ['Wild Bootstrap Inference for', 'Wildly Different Cluster Sizes'], tsize: 32,
      sub: '大きさが極端に違うクラスタでの wild bootstrap による推論',
      authors: ['James G. MacKinnon, Matthew D. Webb'], url: 'doi.org/10.1002/jae.2508'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var u1 = seg(t, 0.8, 2.0), u2 = seg(t, 2.4, 4.0);
    S.eq1.forEach(function (r) { var h = 40 * u1; r.setAttribute('height', h); r.setAttribute('y', 180 - h); });
    S.st1.forEach(function (r, k) { var h = SZ[k] * u2; r.setAttribute('height', h); r.setAttribute('y', 470 - h); });
    S.lab1.setAttribute('opacity', seg(t, 4.0, 4.6));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    TZ.renderBars(S.bars2, t);
    S.p2.setAttribute('opacity', seg(t, 11.2, 12.0));
    S.zones.forEach(function (z, i) { z.setAttribute('opacity', seg(t, 17.0 + i * 0.8, 17.6 + i * 0.8)); });
    S.p3.setAttribute('opacity', seg(t, 19.8, 20.6));
    TZ.renderBars(S.bars4, t);
    S.p4.setAttribute('opacity', seg(t, 28.5, 29.3));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
