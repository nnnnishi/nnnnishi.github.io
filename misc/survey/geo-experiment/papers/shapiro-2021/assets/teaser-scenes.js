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
    T(g, 480, 512, o.foot || '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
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
// teaser-scenes.js — Shapiro, Hitsch & Tuchman, TV Advertising Effectiveness and Profitability:
// Generalizable Results From 288 Brands (Econometrica 2021; read as the authors' Jan 2021 revision).
// Unofficial explainer. Scenes 1–3 are schematics (labelled 模式図): the market grid, the GRP series
// and the dots of the elasticity histogram are made up; only the marked values (median 0.0140,
// Lodish et al. ≈ 0.05, ROI shares 3% / 12% / 34%) are from the paper.
// Colours: orange = unprofitable margin / naive view; blue = estimated effects.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '288ブランドについて、<span class="B">放送区域×週の広告量</span>と店舗の販売量を結ぶ。', en: '' },
    { ja: '過去の出稿を持ち越し率 0.9 で減衰させた<span class="B">広告ストック</span>に、販売量を回帰する。', en: '' },
    { ja: '広告弾力性の中央値は <span class="B">0.014</span>。約3分の2はゼロと区別できない。', en: '' },
    { ja: '粗利率30%で、<span class="A">限界的な広告の ROI が正なのは 12% のブランドだけ</span>。', en: '' },
    { ja: '多数のブランドで同じ方法を使い、テレビ広告の効果の分布を示す。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    var rnd = H.rng(11);

    // ===== scene 1: markets x weeks =====
    var g1 = S.g[0], X0 = 150, Y0 = 90, CW = 26, CH = 40, NW = 16, NM = 7;
    S.c1 = [];
    for (var m = 0; m < NM; m++) {
      T(g1, X0 - 12, Y0 + m * CH + 25, '区域 ' + (m + 1), { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      for (var k = 0; k < NW; k++) {
        var v = Math.max(0, Math.min(1, 0.35 + 0.45 * Math.sin((k + m * 2.3) / 2.2) + (rnd() - 0.5) * 0.5));
        S.c1.push({ r: el('rect', { x: X0 + k * CW, y: Y0 + m * CH, width: CW - 3, height: CH - 6, rx: 3, fill: H.mix('#FFFFFF', C.b, v) }, g1), k: k });
      }
    }
    T(g1, X0, Y0 + NM * CH + 24, '週 →（濃いほど出稿量が多い）', { 'font-size': 14, fill: C.muted });
    S.p1 = TZ.panel(g1, PX + 20, 130, 'データ', C.b, [['2010〜2014年', 15], ['12,671 店舗の販売量', 15], ['テレビ広告の出稿記録', 15], null, ['上位500ブランドのうち', 15, C.muted], ['288 ブランドを分析', 15, C.ink, 600]]);
    TZ.note(g1, '模式図（数値は論文）');

    // ===== scene 2: ad stock =====
    var g2 = S.g[1], A0 = 90, A1 = 580, B0 = 400, NB = 30;
    el('line', { x1: A0, x2: A1, y1: B0, y2: B0, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    var flows = [], stock = [], st = 0;
    for (var k = 0; k < NB; k++) {
      var f = (k % 9 < 3) ? 0.5 + rnd() * 0.5 : (rnd() < 0.2 ? rnd() * 0.3 : 0);
      flows.push(f); st = 0.9 * st + f; stock.push(st);
    }
    var bw = (A1 - A0) / NB;
    S.f2 = flows.map(function (f, k) { return el('rect', { x: A0 + k * bw + 2, y: B0 - 120 * f, width: bw - 4, height: 120 * f, fill: C.gray }, g2); });
    var d = '';
    stock.forEach(function (s, k) { d += (k ? 'L' : 'M') + (A0 + (k + 0.5) * bw).toFixed(1) + ' ' + (B0 - 40 * s).toFixed(1); });
    S.s2 = el('path', { d: d, fill: 'none', stroke: C.b, 'stroke-width': 3.5, 'stroke-dasharray': 1600, 'stroke-dashoffset': 1600 }, g2);
    T(g2, A0, 120, '灰 = 週の出稿量、青 = 広告ストック', { 'font-size': 15, fill: C.muted });
    T(g2, A1, B0 + 28, '週 →', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.p2 = TZ.panel(g2, PX, 140, 'モデル（ブランドごと）', C.b, [['log 販売量 = β log(1 + 広告ストック)', 15], ['＋ 価格 ＋ 固定効果', 15], null, ['固定効果：店舗・季節・月', 15, C.muted], ['持ち越し率 δ = 0.9、52週', 15, C.muted], null, ['β = 広告弾力性', 16, C.b, 650]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: elasticity distribution =====
    var g3 = S.g[2], E0 = 90, E1 = 580, F0 = 420;
    function ex(v) { return E0 + (v + 0.05) / 0.15 * (E1 - E0); }
    el('line', { x1: E0, x2: E1, y1: F0, y2: F0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    [-0.05, 0, 0.05, 0.1].forEach(function (v) { T(g3, ex(v), F0 + 24, v.toFixed(2), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }); });
    T(g3, E1, F0 + 50, '広告弾力性', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    var counts = {};
    S.d3 = [];
    for (var i = 0; i < 96; i++) {
      var z = 0; for (var q = 0; q < 4; q++) z += rnd() - 0.5;
      var v = 0.014 + z * 0.045 + (rnd() < 0.08 ? rnd() * 0.06 : 0);
      var b = Math.round((v + 0.05) / 0.01);
      counts[b] = (counts[b] || 0) + 1;
      var cx = ex(b * 0.01 - 0.05), cy = F0 - 10 - (counts[b] - 1) * 14;
      S.d3.push(el('circle', { cx: cx, cy: cy, r: 6, fill: C.b, 'fill-opacity': 0.7 }, g3));
    }
    el('line', { x1: ex(0.014), x2: ex(0.014), y1: 120, y2: F0, stroke: C.b, 'stroke-width': 3 }, g3);
    T(g3, ex(0.014) + 6, 132, '中央値 0.014', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    S.l3 = el('g', {}, g3);
    el('line', { x1: ex(0.05), x2: ex(0.05), y1: 170, y2: F0, stroke: C.a, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }, S.l3);
    T(S.l3, ex(0.05) + 6, 182, 'Lodish ら（1995）≈ 0.05', { 'font-size': 14, fill: C.a });
    S.p3 = TZ.panel(g3, PX + 20, 260, '', C.ink, [['平均 0.0233', 15], ['約3分の2が有意でない', 15], ['境界戦略でも中央値 0.0136', 15, C.muted]]);
    TZ.note(g3, '模式図（点は架空、線の値は論文）');

    // ===== scene 4: ROI shares =====
    var g4 = S.g[3];
    var rows = [['限界 ROI が正で有意', 3, C.a], ['限界 ROI が正', 12, C.a], ['出稿全体の ROI が正', 34, C.b]];
    S.r4 = rows.map(function (r, i) {
      var y = 150 + i * 90;
      T(g4, 330, y + 30, r[0], { 'font-size': 17, fill: C.ink, 'text-anchor': 'end' });
      el('rect', { x: 345, y: y + 4, width: 500, height: 40, fill: C.panel }, g4);
      var rect = el('rect', { x: 345, y: y + 4, width: 0, height: 40, fill: r[2] }, g4);
      var lab = T(g4, 345, y + 32, r[1] + '%', { 'font-size': 20, 'font-weight': 650, fill: r[2] });
      return { rect: rect, lab: lab, w: 5 * r[1], i: i };
    });
    T(g4, 345, 450, '粗利率 30%、288 ブランドに占める割合（論文の値）', { 'font-size': 14, fill: C.muted });
    T(g4, 345, 120, '限界 ROI の中央値 −88.15%', { 'font-size': 18, 'font-weight': 650, fill: C.a });

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['広告弾力性の中央値', '0.014'], ['限界 ROI が正のブランド', '12%（粗利率30%）']],
      venue: 'ECONOMETRICA 2021', title: ['TV Advertising Effectiveness and Profitability:', 'Generalizable Results From 288 Brands'], tsize: 27,
      sub: 'テレビ広告の効果と収益性：288ブランドから得られる一般化できる結果',
      authors: ['Bradley T. Shapiro, Günter J. Hitsch, Anna E. Tuchman'], url: 'doi.org/10.3982/ECTA17674'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var u1 = seg(t, 0.6, 4.0);
    S.c1.forEach(function (c) { c.r.setAttribute('opacity', u1 * 16 > c.k ? 1 : 0); });
    S.p1.setAttribute('opacity', seg(t, 4.2, 5.0));
    var u2 = seg(t, 8.6, 11.0);
    S.f2.forEach(function (r, k) { r.setAttribute('opacity', u2 * 30 > k ? 1 : 0); });
    S.s2.setAttribute('stroke-dashoffset', 1600 * (1 - seg(t, 10.0, 13.0)));
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.8));
    S.d3.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 16.4 + i * 0.02, 16.8 + i * 0.02)); });
    S.l3.setAttribute('opacity', seg(t, 19.6, 20.4));
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.4));
    S.r4.forEach(function (r) {
      var u = seg(t, 25.0 + r.i * 1.0, 26.0 + r.i * 1.0);
      r.rect.setAttribute('width', r.w * u);
      r.lab.setAttribute('transform', 'translate(' + (r.w * u + 10) + ',0)');
      r.lab.setAttribute('opacity', u);
    });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
