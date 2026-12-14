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
// teaser-scenes.js — Johari, Li, Liskovich, Weintraub, Experimental Design in Two-Sided Platforms:
// An Analysis of Bias (Management Science 2022). Unofficial explainer.
// All scenes are schematics of the paper's qualitative results (Theorems 3-4, Corollary 1, Section 6.3);
// no bias values are plotted because the paper reports them only in figures.
// Colours: orange = naive CR / LR and the interference that biases them; blue = TSR.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '二面市場の A/B テストは、<span class="A">顧客の側（CR）か出品の側（LR）</span>で処置を割り当てることが多い。', en: '' },
    { ja: '需要が少ない市場では、処置の出品が対照の出品から予約を奪い、<span class="A">LR が偏る</span>。CR は偏らない。', en: '' },
    { ja: '供給が足りない市場では、処置の顧客が対照の顧客から在庫を奪い、<span class="A">CR が偏る</span>。LR は偏らない。', en: '' },
    { ja: '<span class="B">TSR</span> は両側を無作為化し、需給に応じて CR と LR の間を動かして干渉を補正する。', en: '' },
    { ja: 'どの実験が偏らないかは需給のバランスで決まることを示した研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var TR = C.b, CT = '#AEB7C4';

  function cust(g, x, y, treated) {
    el('circle', { cx: x, cy: y, r: 15, fill: treated ? C.ink : '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g);
  }
  function listing(g, x, y, treated, booked) {
    var r = el('rect', { x: x - 18, y: y - 14, width: 36, height: 28, rx: 5, fill: booked ? C.panel : '#fff', stroke: treated ? C.a : C.ink, 'stroke-width': treated ? 3 : 1.6 }, g);
    if (treated) T(g, x, y + 5, '★', { 'font-size': 13, fill: C.a, 'text-anchor': 'middle' });
    return r;
  }
  function legend(g, y) {
    cust(g, 70, y, true); T(g, 92, y + 5, '処置の顧客', { 'font-size': 13, fill: C.muted });
    cust(g, 200, y, false); T(g, 222, y + 5, '対照の顧客', { 'font-size': 13, fill: C.muted });
    listing(g, 340, y, true); T(g, 366, y + 5, '処置の出品', { 'font-size': 13, fill: C.muted });
    listing(g, 470, y, false); T(g, 496, y + 5, '対照の出品', { 'font-size': 13, fill: C.muted });
    el('rect', { x: 580, y: y - 14, width: 36, height: 28, rx: 5, fill: C.panel, stroke: C.ink, 'stroke-width': 1.6 }, g);
    T(g, 626, y + 5, '予約で埋まった出品', { 'font-size': 13, fill: C.muted });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: CR and LR =====
    var g1 = S.g[0];
    S.cr = el('g', {}, g1); S.lr = el('g', {}, g1);
    T(S.cr, 60, 100, 'CR：顧客を半分ずつ割り当てる', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    [0, 1, 2, 3].forEach(function (k) { cust(S.cr, 90 + k * 44, 150, k % 2 === 0); });
    [0, 1, 2, 3].forEach(function (k) { listing(S.cr, 90 + k * 50, 220, true); });
    T(S.cr, 60, 280, '処置の顧客にだけ、どの出品にも施策が見える', { 'font-size': 14, fill: C.ink });
    T(S.lr, 500, 100, 'LR：出品を半分ずつ割り当てる', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    [0, 1, 2, 3].forEach(function (k) { cust(S.lr, 530 + k * 44, 150, true); });
    [0, 1, 2, 3].forEach(function (k) { listing(S.lr, 530 + k * 50, 220, k % 2 === 0); });
    T(S.lr, 500, 280, 'どの顧客にも、処置の出品にだけ施策が見える', { 'font-size': 14, fill: C.ink });
    S.t1 = TZ.panel(g1, 60, 340, '', null, [['知りたいのは、市場全体に施策を入れたときと入れないときの予約率の差（GTE）', 15], ['素朴な推定：処置群と対照群の予約率の差', 15, C.muted]]);
    legend(g1, 470);
    TZ.note(g1, '模式図');

    // ===== scene 2: demand-constrained =====
    var g2 = S.g[1];
    T(g2, 60, 90, '需要が制約された市場（λ/τ が小さい）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    T(g2, 60, 118, '顧客は少なく、出品はほとんど空いている', { 'font-size': 14, fill: C.muted });
    S.c2 = el('g', {}, g2);
    cust(S.c2, 120, 240, true);
    var xs2 = [260, 330, 400, 470];
    xs2.forEach(function (x, k) { listing(S.c2, x, 240, k % 2 === 0); });
    S.a2 = el('g', {}, g2);
    el('path', { d: 'M 138 232 Q 200 170 258 224', fill: 'none', stroke: C.a, 'stroke-width': 2.6 }, S.a2);
    el('path', { d: 'M 138 248 Q 260 330 326 256', fill: 'none', stroke: CT, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, S.a2);
    T(S.a2, 200, 330, '同じ顧客が処置と対照を比べて', { 'font-size': 14, fill: C.a });
    T(S.a2, 200, 352, '処置の出品を選ぶ（共食い）', { 'font-size': 14, fill: C.a });
    S.p2 = TZ.panel(g2, 620, 170, '', null, [['LR：偏る', 20, C.a, 650], ['対照の出品の予約が', 15], ['処置のせいで減る', 15], null, ['CR：偏らない', 20, C.b, 650], ['顧客どうしは在庫を', 15], ['奪い合わない', 15]]);
    TZ.note(g2, '模式図（定理 3）');

    // ===== scene 3: supply-constrained =====
    var g3 = S.g[2];
    T(g3, 60, 90, '供給が制約された市場（λ/τ が大きい）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    T(g3, 60, 118, '顧客が多く、空いた出品はすぐ埋まる', { 'font-size': 14, fill: C.muted });
    S.c3 = el('g', {}, g3);
    [0, 1, 2, 3, 4, 5].forEach(function (k) { cust(S.c3, 100 + k * 40, 200, k % 2 === 0); });
    [0, 1, 2, 3].forEach(function (k) { listing(S.c3, 140 + k * 60, 310, true, k !== 2); });
    S.a3 = el('g', {}, g3);
    el('line', { x1: 100, y1: 216, x2: 252, y2: 294, stroke: C.a, 'stroke-width': 2.6 }, S.a3);
    el('line', { x1: 140, y1: 216, x2: 258, y2: 294, stroke: CT, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, S.a3);
    T(S.a3, 60, 370, '空いた 1 件を、処置の顧客が先に取る', { 'font-size': 14, fill: C.a });
    T(S.a3, 60, 392, '（出品が顧客を選んでいるような競争）', { 'font-size': 14, fill: C.a });
    S.p3 = TZ.panel(g3, 620, 170, '', null, [['CR：偏る', 20, C.a, 650], ['対照の顧客の予約が', 15], ['処置のせいで減る', 15], null, ['LR：偏らない', 20, C.b, 650], ['顧客は 1 件と外部の', 15], ['選択肢を比べるだけ', 15]]);
    TZ.note(g3, '模式図（定理 4）');

    // ===== scene 4: TSR =====
    var g4 = S.g[3];
    T(g4, 60, 80, 'TSR：顧客と出品の両方を割り当てる', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    var GX = 200, GY = 130, CW = 150, CH = 80;
    T(g4, GX + CW / 2, GY - 12, '処置の出品', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g4, GX + CW * 1.5, GY - 12, '対照の出品', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g4, GX - 12, GY + CH / 2 + 5, '処置の顧客', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g4, GX - 12, GY + CH * 1.5 + 5, '対照の顧客', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.cells4 = [['Q₁₁ 施策が効く', 1], ['Q₁₀', 0], ['Q₀₁', 0], ['Q₀₀', 0]].map(function (c, k) {
      var x = GX + (k % 2) * CW, y = GY + Math.floor(k / 2) * CH, gg = el('g', {}, g4);
      el('rect', { x: x, y: y, width: CW - 6, height: CH - 6, rx: 8, fill: c[1] ? C.b : C.panel }, gg);
      T(gg, x + (CW - 6) / 2, y + (CH - 6) / 2 + 6, c[0], { 'font-size': 15, 'font-weight': 600, fill: c[1] ? '#fff' : C.ink, 'text-anchor': 'middle' });
      return gg;
    });
    S.p4 = TZ.panel(g4, 560, 140, '', null, [['需要が制約されるほど a_L を 1 に（CR に近い）', 15], ['供給が制約されるほど a_C を 1 に（LR に近い）', 15], ['両極限で偏りなし（系 1）', 15, C.b, 650], null, ['中間：Q₀₀ と Q₁₀、Q₀₁ の差で', 15], ['共食いを測って差し引く（TSRI）', 15], ['偏りは減るが分散は増える', 15, C.muted]]);
    TZ.note(g4, '模式図（5.1 節、6.3 節）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['需要が制約された市場', 'CR は偏りなし'], ['供給が制約された市場', 'LR は偏りなし']],
      venue: 'MANAGEMENT SCIENCE 2022', title: ['Experimental Design in Two-Sided Platforms:', 'An Analysis of Bias'], tsize: 28,
      sub: '二面プラットフォームの実験計画：偏りの分析', authors: ['Ramesh Johari, Hannah Li, Inessa Liskovich, Gabriel Y. Weintraub'], url: 'doi.org/10.1287/mnsc.2021.4247'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.cr.setAttribute('opacity', seg(t, 0.8, 1.4));
    S.lr.setAttribute('opacity', seg(t, 2.2, 2.8));
    S.t1.setAttribute('opacity', seg(t, 4.0, 4.6));
    S.c2.setAttribute('opacity', seg(t, 8.6, 9.2));
    S.a2.setAttribute('opacity', seg(t, 9.8, 10.4));
    S.p2.setAttribute('opacity', seg(t, 11.4, 12.0));
    S.c3.setAttribute('opacity', seg(t, 16.6, 17.2));
    S.a3.setAttribute('opacity', seg(t, 17.8, 18.4));
    S.p3.setAttribute('opacity', seg(t, 19.4, 20.0));
    S.cells4.forEach(function (c, k) { c.setAttribute('opacity', seg(t, 24.6 + k * 0.4, 25.0 + k * 0.4)); });
    S.p4.setAttribute('opacity', seg(t, 26.6, 27.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
