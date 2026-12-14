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
// teaser-scenes.js — Kaul, Klößner, Pfeifer & Schieler, Standard Synthetic Control Methods: The Case of Using
// All Preintervention Outcomes Together With Covariates (JBES 2022; read as the 2017 MPRA working paper).
// Unofficial explainer. All scenes are schematics (labelled 模式図).
// Colours: orange = covariates silently dropped when all outcome lags are predictors; blue = restricted lags.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '標準的な合成コントロールは、予測変数の重み <span class="B">V</span> と対照の重み W を二重の最適化で選ぶ。', en: '' },
    { ja: '処置前の全期の結果を予測変数に入れると、<span class="A">共変量の重みは0になる</span>。', en: '' },
    { ja: '外側の目的は結果の当てはまりなので、共変量を消して結果だけに合わせる V が最適になる。', en: '' },
    { ja: '結果を<span class="B">平均などに絞る</span>と共変量が効き、推定の結論が変わることがある。', en: '' },
    { ja: '全期の結果と共変量を一緒に使うと、共変量は入れても効かない。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;
  var COV = ['学校', '人口', '投資', '民主'];
  var NL = 12;   // number of outcome lags drawn (schematic)

  // bar chart of predictor weights; returns {cov:[rects], lag:[rects]}
  var BX = 90, BY = 400, BH = 230;
  function weightBars(g, covH, lagH, covCol, lagCol) {
    el('line', { x1: BX - 10, x2: BX + 520, y1: BY, y2: BY, stroke: C.ink, 'stroke-width': 1.5 }, g);
    var out = { cov: [], lag: [] };
    COV.forEach(function (c, i) {
      var x = BX + i * 50;
      out.cov.push(el('rect', { x: x, y: BY - covH[i] * BH, width: 36, height: covH[i] * BH, fill: covCol }, g));
      T(g, x + 18, BY + 22, c, { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    for (var k = 0; k < NL; k++) {
      var x = BX + 230 + k * 24;
      out.lag.push(el('rect', { x: x, y: BY - lagH * BH, width: 18, height: lagH * BH, fill: lagCol }, g));
    }
    T(g, BX + 92, BY + 48, '共変量', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    T(g, BX + 230 + NL * 12, BY + 48, '処置前の結果（各期）', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    T(g, BX - 10, BY - BH - 20, '予測変数の重み v', { 'font-size': 15, fill: C.muted });
    return out;
  }
  function setBar(r, h) { r.setAttribute('y', BY - h * BH); r.setAttribute('height', Math.max(0, h * BH)); }

  // simple time-series lines
  function path(xs, ys) { return xs.map(function (x, i) { return (i ? 'L' : 'M') + x.toFixed(1) + ' ' + ys[i].toFixed(1); }).join(''); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: nested optimisation =====
    var g1 = S.g[0];
    S.box1 = [[60, 120, '内側', ['V を固定して', '予測変数が合うように', '対照の重み W を選ぶ'], C.ink], [500, 120, '外側', ['W(V) を使って', '処置前の結果が最も合う', 'V を選ぶ'], C.b]].map(function (b) {
      var g = el('g', {}, g1);
      el('rect', { x: b[0], y: b[1], width: 380, height: 210, rx: 14, fill: '#fff', stroke: b[4], 'stroke-width': 2.5 }, g);
      T(g, b[0] + 24, b[1] + 44, b[2], { 'font-size': 20, 'font-weight': 650, fill: b[4] });
      b[3].forEach(function (s, i) { T(g, b[0] + 24, b[1] + 90 + i * 32, s, { 'font-size': 18, fill: C.ink }); });
      return g;
    });
    S.arr1 = el('path', { d: 'M440 225 L500 225 M488 215 L500 225 L488 235', stroke: C.muted, 'stroke-width': 2.5, fill: 'none' }, g1);
    S.t1 = T(g1, 60, 400, '予測変数 = 共変量（人口、投資比率など）＋ 処置前の結果', { 'font-size': 18, fill: C.ink });
    S.t1b = T(g1, 60, 436, 'V は予測変数ごとの重み（対角行列）', { 'font-size': 16, fill: C.muted });
    TZ.note(g1, '模式図');

    // ===== scene 2: all lags -> covariate weights to zero =====
    var g2 = S.g[1];
    S.w2 = weightBars(g2, [0.35, 0.2, 0.5, 0.25], 0.12, C.a, C.gray);
    S.p2 = TZ.panel(g2, PX + 20, 150, '全期の結果を入れると', C.a, [['共変量の重み → 0', 17, C.a, 650], ['結果の各期 → 1/T ずつ', 16], null, ['共変量はどれほど', 15, C.muted], ['重要でも無視される', 15, C.muted]]);
    TZ.note(g2, '模式図（棒の高さは例示）');

    // ===== scene 3: why =====
    var g3 = S.g[2];
    var xs = [], y1 = [], y2 = [];
    for (var k = 0; k < 14; k++) {
      xs.push(90 + k * 34);
      var base = 330 - k * 9 - 22 * Math.sin(k / 2.2);
      y1.push(base); y2.push(base + 6 * Math.sin(k * 1.7));
    }
    el('line', { x1: 80, x2: 560, y1: 400, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, 80, 425, '処置前の期間', { 'font-size': 14, fill: C.muted });
    el('path', { d: path(xs, y1), fill: 'none', stroke: C.ink, 'stroke-width': 3 }, g3);
    S.syn3 = el('path', { d: path(xs, y2), fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '8 6', 'stroke-dashoffset': 0 }, g3);
    T(g3, 560, y1[13] - 14, '処置単位', { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
    S.l3 = T(g3, 90, y2[0] + 40, '結果だけに合わせた合成（W**）', { 'font-size': 15, fill: C.a });
    S.p3 = TZ.panel(g3, PX, 130, 'なぜ0になるか', C.ink, [['外側の目的 = 結果の当てはまり', 15], ['その最小は W** で達成', 15], null, ['V_C = 0、V_Z = I とすると', 15, C.b, 600], ['内側も結果だけの当てはまり', 15], ['になり、W(V) = W**', 15], null, ['だからこの V が最適', 15, C.a, 650]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: restricted lags =====
    var g4 = S.g[3];
    var X0 = 90, X1 = 560, YM = 260;
    el('line', { x1: X0, x2: X1, y1: YM, y2: YM, stroke: C.hair, 'stroke-width': 1.5 }, g4);
    el('line', { x1: 330, x2: 330, y1: 110, y2: 420, stroke: C.muted, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, g4);
    T(g4, 334, 128, '処置', { 'font-size': 14, fill: C.muted });
    T(g4, X0, 100, '処置単位 − 合成（差）', { 'font-size': 15, fill: C.muted });
    function gapPath(after) {
      var d = '';
      for (var k = 0; k <= 20; k++) {
        var x = X0 + k * (X1 - X0) / 20, v = k < 10 ? 6 * Math.sin(k * 1.3) : after(k - 10);
        d += (k ? 'L' : 'M') + x.toFixed(1) + ' ' + (YM - v).toFixed(1);
      }
      return d;
    }
    S.ga4 = el('path', { d: gapPath(function (j) { return -12 * j; }), fill: 'none', stroke: C.a, 'stroke-width': 3.5, 'stroke-dasharray': 900, 'stroke-dashoffset': 900 }, g4);
    S.gb4 = el('path', { d: gapPath(function (j) { return 6 * Math.sin(j * 1.1); }), fill: 'none', stroke: C.b, 'stroke-width': 3.5, 'stroke-dasharray': 900, 'stroke-dashoffset': 900 }, g4);
    S.la4 = T(g4, X1 + 8, YM + 120, 'All', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    S.lb4 = T(g4, X1 + 8, YM + 4, 'Av.', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    S.p4 = TZ.panel(g4, PX + 20, 140, '再分析の例', C.b, [['結果を平均に絞る（Av.）と', 15], ['投資比率などが重みを持つ', 15], null, ['ギニアビサウ：負の効果', 15], ['　→ ほぼ0', 15, C.b, 600], ['バルバドス：有意な効果', 15], ['　→ 有意でない', 15, C.b, 600]]);
    TZ.note(g4, '模式図（線の形は例示）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['全期の結果を予測変数に', '共変量の重みは 0'], ['確かめ方', '結果の期を絞って比べる']],
      venue: 'JOURNAL OF BUSINESS & ECONOMIC STATISTICS 2022', title: ['Standard Synthetic Control Methods:', 'The Case of Using All Preintervention', 'Outcomes Together With Covariates'], tsize: 26,
      sub: '標準的な合成コントロール法で、全期の結果を共変量と一緒に使うとどうなるか',
      authors: ['Ashok Kaul, Stefan Klößner, Gregor Pfeifer, Manuel Schieler'], url: 'doi.org/10.1080/07350015.2021.1930012'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.box1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.8 + i * 1.6, 1.6 + i * 1.6)); });
    S.arr1.setAttribute('opacity', seg(t, 2.0, 2.6));
    S.t1.setAttribute('opacity', seg(t, 4.0, 4.8));
    S.t1b.setAttribute('opacity', seg(t, 4.8, 5.6));
    var u2 = seg(t, 10.5, 13.0), h0 = [0.35, 0.2, 0.5, 0.25];
    S.w2.cov.forEach(function (r, i) { setBar(r, h0[i] * (1 - u2)); });
    S.w2.lag.forEach(function (r) { setBar(r, 0.12 + (0.3 - 0.12) * u2); r.setAttribute('fill', u2 > 0.5 ? C.muted : C.gray); });
    S.p2.setAttribute('opacity', seg(t, 13.2, 14.0));
    S.syn3.setAttribute('opacity', seg(t, 17.2, 18.0));
    S.l3.setAttribute('opacity', seg(t, 17.6, 18.4));
    S.p3.setAttribute('opacity', seg(t, 18.8, 19.8));
    S.ga4.setAttribute('stroke-dashoffset', 900 * (1 - seg(t, 24.8, 27.0)));
    S.la4.setAttribute('opacity', seg(t, 26.6, 27.2));
    S.gb4.setAttribute('stroke-dashoffset', 900 * (1 - seg(t, 27.6, 29.8)));
    S.lb4.setAttribute('opacity', seg(t, 29.4, 30.0));
    S.p4.setAttribute('opacity', seg(t, 30.0, 30.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
