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
// teaser-scenes.js — K. Sekiya, S. Otani, Y. Komatsu, S. Ohkawa, S. Noda,
// Integrating Predictive Models into Two-Sided Recommendations: A Matching-Theoretic Approach (arXiv 2602.19689v1).
// Unofficial explainer.
// Scene 1: one-sided ranking by dating rates concentrates dates on a few receivers (模式図).
// Scene 2: the congestion discount (1 - e^-mu) / mu of effective dates (computed from the formula in Section 2.2).
// Scene 3: DA caps headcount, ECDA caps expected dates (模式図, toy numbers by the explainer).
// Scene 4: empirical market simulation, Table 3 of the paper: One-sided (date-sort) vs ECDA (date exposure, cap 1.5).
// Scene 5: title card.
// Colours: orange = one-sided ranking and congestion; blue = ECDA and effective dates.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">デート確率の高い順の推薦</span>は、反応のよい一部の受け手にデートを集める。', en: '' },
    { ja: '混雑した受け手とのデートは割り引いて数える。これが「有効デート」である。', en: '' },
    { ja: '<span class="B">ECDA</span> は受け手の容量を、推薦される人数ではなく期待デート数で決める。', en: '' },
    { ja: '実データの市場で、ECDA はデート数を減らすが、有効デートと受け手のデート確率を増やした。', en: '' },
    { ja: '関東での地域単位のフィールド実験でも、推薦時点の予測はシミュレーションどおりに動いた。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: concentration =====
    var g1 = S.g[0];
    T(g1, 60, 70, '受け手ごとの期待デート数（片側の方法）', { 'font-size': 15, fill: C.muted });
    var ds = [3.2, 2.4, 0.6, 0.3, 0, 0];
    S.rows1 = ds.map(function (m, k) {
      var y = 100 + k * 58, row = el('g', {}, g1);
      el('circle', { cx: 80, cy: y + 18, r: 16, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, row);
      T(row, 80, y + 23, String.fromCharCode(65 + k), { 'font-size': 14, 'text-anchor': 'middle', fill: C.ink });
      el('rect', { x: 110, y: y + 6, width: 400, height: 24, rx: 4, fill: C.panel }, row);
      var bar = el('rect', { x: 110, y: y + 6, width: 0, height: 24, rx: 4, fill: C.a }, row);
      var tag = T(row, 530, y + 24, k < 2 ? '混雑' : (m === 0 ? '推薦されない' : ''), { 'font-size': 15, 'font-weight': 650, fill: k < 2 ? C.a : C.muted });
      return { bar: bar, w: m * 110, tag: tag, t0: 0.8 + k * 0.4 };
    });
    S.p1 = TZ.panel(g1, PX + 20, 140, '片側の方法', C.a, [['ログイン・好意・返礼の', 16], ['確率の積の順に並べる', 16], null, ['よく返礼する受け手に', 15, C.muted], ['推薦が繰り返し集まる', 15, C.muted]]);
    TZ.note(g1, '模式図（値は解説者が置いた例）');

    // ===== scene 2: discount curve =====
    var g2 = S.g[1];
    var X0 = 110, X1 = 520, Y0 = 440, Y1 = 120;
    function cx(m) { return X0 + m / 5 * (X1 - X0); }
    function fy(m) { var v = m < 1e-6 ? 1 : (1 - Math.exp(-m)) / m; return Y0 - v * (Y0 - Y1); }
    el('line', { x1: X0, y1: Y0, x2: X1 + 10, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: X0, y1: Y0, x2: X0, y2: Y1 - 20, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, X1 + 10, Y0 + 30, '受け手の期待デート数 μ', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g2, X0 - 10, Y1 - 30, '割引 (1 − e<tspan baseline-shift="super" font-size="11">−μ</tspan>) / μ', { 'font-size': 15, fill: C.muted });
    T(g2, X0 - 8, Y1 + 5, '1', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g2, X0 - 8, Y0 + 5, '0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var d = '';
    for (var i = 0; i <= 100; i++) { var m = i / 20; d += (i ? 'L' : 'M') + cx(m).toFixed(1) + ' ' + fy(m).toFixed(1); }
    S.curve = el('path', { d: d, fill: 'none', stroke: C.b, 'stroke-width': 3, 'stroke-linecap': 'round' }, g2);
    S.curveLen = 560;
    S.curve.setAttribute('stroke-dasharray', S.curveLen);
    function mark(m, lab) {
      var g = el('g', {}, g2);
      el('line', { x1: cx(m), y1: Y0, x2: cx(m), y2: fy(m), stroke: C.a, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }, g);
      el('circle', { cx: cx(m), cy: fy(m), r: 6, fill: C.a }, g);
      T(g, cx(m) + 10, fy(m) - 12, lab, { 'font-size': 15, fill: C.a, 'font-weight': 650 });
      return g;
    }
    S.m2a = mark(1, 'μ = 1 で 0.63');
    S.m2b = mark(3, 'μ = 3 で 0.32');
    S.p2 = TZ.panel(g2, PX + 20, 140, '有効デート', C.b, [['受け手は 1 日のデートから', 15], ['1 人を一様に選ぶと仮定', 15], null, ['デートの多い受け手との', 15, C.muted], ['デートほど価値を割り引く', 15, C.muted]]);
    TZ.note(g2, '論文 2.2 節の式から解説者が計算した値');

    // ===== scene 3: DA vs ECDA =====
    var g3 = S.g[2];
    function cols(x0, title, col, vals, capY, capLab) {
      var g = el('g', {}, g3), rs = [];
      T(g, x0, 100, title, { 'font-size': 17, 'font-weight': 650, fill: col });
      el('line', { x1: x0, y1: 400, x2: x0 + 240, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g);
      vals.forEach(function (v, k) {
        var r = el('rect', { x: x0 + 20 + k * 76, y: 400, width: 52, height: 0, fill: col }, g);
        T(g, x0 + 46 + k * 76, 424, '受け手 ' + 'PQR'[k], { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
        rs.push({ r: r, h: v * 120 });
      });
      var cap = el('g', {}, g);
      if (capY != null) {
        el('line', { x1: x0, y1: 400 - capY * 120, x2: x0 + 240, y2: 400 - capY * 120, stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '6 4' }, cap);
        T(cap, x0 + 240, 392 - capY * 120, capLab, { 'font-size': 14, fill: C.ink, 'text-anchor': 'end' });
      }
      return { rs: rs, cap: cap };
    }
    T(g3, 60, 64, '受け手ごとの期待デート数', { 'font-size': 15, fill: C.muted });
    S.c3a = cols(60, 'DA：推薦される人数で上限', C.a, [1.8, 0.9, 0.3], null, '');
    S.c3b = cols(350, 'ECDA：期待デート数で上限', C.b, [1.0, 1.0, 0.6], 1.0, '上限');
    S.p3 = TZ.panel(g3, PX + 20, 150, '', C.b, [['同じ人数でも、反応の', 15], ['よい受け手には多くの', 15], ['デートが集まる', 15], null, ['ECDA は期待デート数が', 15, C.b, 600], ['上限に達した受け手を', 15, C.b, 600], ['ほかの提案者に譲る', 15, C.b, 600]]);
    TZ.note(g3, '模式図（値は解説者が置いた例）');

    // ===== scene 4: Table 3 =====
    var g4 = S.g[3];
    T(g4, 60, 60, '実データにもとづく市場（関東、提案者約 8,000 人・受け手約 5,000 人）', { 'font-size': 15, fill: C.muted });
    var f3 = function (v) { return v.toFixed(2); };
    S.bars4 = TZ.pairs(g4, { x0: 220, x1: 560, v0: 0, v1: 0.14, y0: 100, rowH: 64, t0: 25.0, dt: 0.6, ticks: [0, 0.07, 0.14], fmt: f3,
      rows: [{ label: '平均デート', a: 0.1231, b: 0.0928, la: '0.1231', lb: '0.0928' }] });
    S.bars4 = S.bars4.concat(TZ.pairs(g4, { x0: 220, x1: 560, v0: 0, v1: 0.1, y0: 250, rowH: 64, t0: 26.4, dt: 0.6, ticks: [0, 0.05, 0.1], fmt: f3,
      rows: [{ label: '平均有効デート', a: 0.0579, b: 0.0623, la: '0.0579', lb: '0.0623' }, { label: 'デート確率（受け手）', a: 0.0857, b: 0.0932, la: '0.0857', lb: '0.0932' }] }));
    S.leg4 = el('g', {}, g4);
    el('rect', { x: PX + 20, y: 120, width: 18, height: 18, fill: C.a }, S.leg4);
    T(S.leg4, PX + 46, 134, '片側（デート確率順）', { 'font-size': 15, fill: C.ink });
    el('rect', { x: PX + 20, y: 150, width: 18, height: 18, fill: C.b }, S.leg4);
    T(S.leg4, PX + 46, 164, 'ECDA（デートの露出）', { 'font-size': 15, fill: C.ink });
    S.p4 = TZ.panel(g4, PX + 20, 240, '', C.b, [['上限は緩く、ごく一部の', 15], ['受け手にだけかかる', 15], null, ['総デート数を減らして', 14, C.muted], ['混雑を和らげる', 14, C.muted]]);
    TZ.note(g4, '論文 Table 3 の値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['シミュレーションの有効デート', '0.0579 から 0.0623'], ['関東のフィールド実験', '受け手のデート確率が増加']],
      venue: 'arXiv 2026', title: ['Integrating Predictive Models into', 'Two-Sided Recommendations'], tsize: 29,
      sub: '予測モデルを双方向の推薦に組み込む：マッチング理論によるアプローチ',
      authors: ['K. Sekiya, S. Otani, Y. Komatsu, S. Ohkawa, S. Noda'], url: 'arxiv.org/abs/2602.19689'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.rows1.forEach(function (r) {
      r.bar.setAttribute('width', r.w * seg(t, r.t0, r.t0 + 0.8));
      r.tag.setAttribute('opacity', seg(t, 4.6, 5.2));
    });
    S.p1.setAttribute('opacity', seg(t, 3.4, 4.2));
    S.curve.setAttribute('stroke-dashoffset', S.curveLen * (1 - seg(t, 8.5, 10.5)));
    S.m2a.setAttribute('opacity', seg(t, 11.0, 11.6));
    S.m2b.setAttribute('opacity', seg(t, 12.0, 12.6));
    S.p2.setAttribute('opacity', seg(t, 13.0, 13.8));
    [S.c3a, S.c3b].forEach(function (c, j) {
      c.rs.forEach(function (o, i) {
        var hh = o.h * H.ease(seg(t, 16.8 + j * 2.0 + i * 0.2, 17.6 + j * 2.0 + i * 0.2));
        o.r.setAttribute('y', 400 - hh); o.r.setAttribute('height', hh);
      });
      c.cap.setAttribute('opacity', seg(t, 18.6, 19.2));
    });
    S.p3.setAttribute('opacity', seg(t, 20.8, 21.6));
    TZ.renderBars(S.bars4, t);
    S.leg4.setAttribute('opacity', seg(t, 24.8, 25.4));
    S.p4.setAttribute('opacity', seg(t, 28.6, 29.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
