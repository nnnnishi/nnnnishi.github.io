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
// teaser-scenes.js — Burke, Multisided Fairness for Recommendation (FAT/ML 2017). Unofficial explainer.
// All scenes are schematics drawn by the explainer (the paper has no experiments). The budget rule B/2p, B/2q
// is from Section 2.2 of the paper (arXiv v2).
// Colours: orange = consumer-only view and unfair outcomes; blue = multisided fairness classes and mechanisms.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '推薦は利用者と提供者の取引をつなぐ。公平性を問うべき相手が<span class="B">両側</span>にいる。', en: '' },
    { ja: '<span class="B">C-fairness</span>：推薦を受ける側の保護された集団に、同じような質の推薦が届くようにする。', en: '' },
    { ja: '<span class="B">P-fairness</span>：提供者に推薦の機会を公平に配る。案は、予算を配った入札。', en: '' },
    { ja: '<span class="B">CP-fairness</span>：求人や相互推薦のように、利用者と提供者の両方で公平性を問う。', en: '' },
    { ja: '推薦の公平性を、利害関係者のどの側について問うかで整理した枠組みを導入した論文。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 660;

  function node(g, x, y, label, sub, color) {
    var gg = el('g', {}, g);
    el('rect', { x: x - 95, y: y - 34, width: 190, height: 68, rx: 12, fill: '#fff', stroke: color, 'stroke-width': 2 }, gg);
    T(gg, x, y - 4, label, { 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle', fill: color });
    T(gg, x, y + 20, sub, { 'font-size': 13, 'text-anchor': 'middle', fill: C.muted });
    return gg;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: three stakeholders =====
    var g1 = S.g[0];
    S.n1 = [node(g1, 150, 280, '利用者 C', '例：求職者', C.ink), node(g1, 500, 280, '提供者 P', '例：雇用者', C.ink), node(g1, 325, 130, 'プラットフォーム S', '推薦を作る', C.ink)];
    S.e1 = [
      el('line', { x1: 247, y1: 280, x2: 403, y2: 280, stroke: C.b, 'stroke-width': 3 }, g1),
      el('line', { x1: 200, y1: 244, x2: 280, y2: 166, stroke: C.gray, 'stroke-width': 2 }, g1),
      el('line', { x1: 450, y1: 244, x2: 370, y2: 166, stroke: C.gray, 'stroke-width': 2 }, g1)
    ];
    S.t1 = T(g1, 325, 268, '推薦 → 取引', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    S.a1 = T(g1, 150, 380, '利用者の好みだけを見ると、', { 'font-size': 15, fill: C.a });
    S.a1b = T(g1, 150, 406, '提供者の側の不公平は見えない', { 'font-size': 15, fill: C.a });
    S.p1 = TZ.panel(g1, PX, 120, '多くの利害関係者', C.ink, [['プラットフォームの効用は', 15], ['両側の効用の関数', 15], null, ['オンラインデートでは', 15, C.muted], ['C と P が同じ人', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: C-fairness =====
    var g2 = S.g[1];
    T(g2, 70, 96, '推薦された求人の給与の平均（同じ資格の 2 つの集団）', { 'font-size': 15, fill: C.muted });
    S.h2 = [];
    [[[2.2, 4.4], C.a, 90, '偏りあり'], [[3.6, 3.6], C.b, 360, '集団でそろえる']].forEach(function (d, j) {
      T(g2, d[2], 140, d[3], { 'font-size': 15, 'font-weight': 600, fill: d[1] });
      d[0].forEach(function (v, k) {
        var r = el('rect', { x: d[2] + 20 + k * 100, y: 380, width: 70, height: 0, fill: k === 0 ? d[1] : C.gray }, g2);
        S.h2.push({ r: r, h: v * 46, t0: 8.6 + j * 1.6 + k * 0.3 });
        T(g2, d[2] + 55 + k * 100, 404, k === 0 ? '保護された集団' : 'それ以外', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
      });
      el('line', { x1: d[2], x2: d[2] + 220, y1: 380, y2: 380, stroke: C.ink, 'stroke-width': 1.4 }, g2);
    });
    S.p2 = TZ.panel(g2, PX, 120, 'C-fairness', C.b, [['推薦を受ける側の', 15], ['保護された集団への影響', 15], null, ['好みは人ごとに違うので、', 15, C.muted], ['給与のような結果を決めて', 15, C.muted], ['分布をそろえる', 15, C.muted]]);
    TZ.note(g2, '模式図（値は解説者が置いた例）');

    // ===== scene 3: P-fairness with budgets =====
    var g3 = S.g[2];
    T(g3, 70, 96, '提供者に予算を配り、推薦の機会を第二価格オークションで入札させる', { 'font-size': 15, fill: C.muted });
    S.b3 = [];
    var X0 = 120, W = 440;
    [['保護された集団（p 者）', 'B/2p ずつ', 3, C.b], ['残りの集団（q 者）', 'B/2q ずつ', 12, C.gray]].forEach(function (d, j) {
      var y = 150 + j * 120;
      T(g3, 70, y - 12, d[0], { 'font-size': 15, 'font-weight': 600, fill: j === 0 ? C.b : C.ink });
      var cells = [];
      for (var k = 0; k < d[2]; k++) {
        var w = W / d[2];
        cells.push(el('rect', { x: X0 - 50 + k * w, y: y, width: w - 4, height: 50, rx: 4, fill: d[3], 'fill-opacity': j === 0 ? 0.85 : 1 }, g3));
      }
      T(g3, X0 - 50 + W + 12, y + 32, d[1], { 'font-size': 15, fill: C.ink });
      S.b3.push({ cells: cells, t0: 17.0 + j * 1.4 });
    });
    S.s3 = T(g3, 70, 420, '総予算 B の半分ずつを 2 つの集団に配り、購買力をそろえる', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 120, 'P-fairness', C.b, [['リストの多様性だけでは', 15], ['個々の提供者は', 15], ['公平にならない', 15], null, ['例：Kiva、Etsy', 15, C.muted]]);
    TZ.note(g3, '模式図（予算の配り方は論文 2.2 節）');

    // ===== scene 4: CP-fairness =====
    var g4 = S.g[3];
    var cards = [['C-fairness', '利用者の側', 'クレジットの案内'], ['P-fairness', '提供者の側', 'Kiva、Etsy'], ['CP-fairness', '両側', '求人、賃貸、相互推薦']];
    S.c4 = cards.map(function (c, i) {
      var gg = el('g', {}, g4), y = 110 + i * 110, hl = i === 2;
      el('rect', { x: 70, y: y, width: 520, height: 86, rx: 12, fill: hl ? C.bsoft : '#fff', stroke: hl ? C.b : C.hair, 'stroke-width': hl ? 2 : 1.4 }, gg);
      T(gg, 96, y + 36, c[0], { 'font-size': 19, 'font-weight': 650, fill: C.b });
      T(gg, 96, y + 66, c[1], { 'font-size': 15, fill: C.ink });
      T(gg, 570, y + 52, c[2], { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
      return gg;
    });
    S.p4 = TZ.panel(g4, PX, 120, '組み合わせる案', C.b, [['C を満たす順位を', 15], ['P のための入札に渡す', 15], null, ['組み合わせた効果は', 15, C.muted], ['今後の課題', 15, C.muted]]);
    TZ.note(g4, '論文 2 節の分類と例');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['公平性の分類', 'C・P・CP の 3 つ'], ['利害関係者', '利用者・提供者・プラットフォーム']],
      venue: 'FAT/ML 2017', title: ['Multisided Fairness for Recommendation'], tsize: 32,
      sub: '推薦のための多面的な公平性', authors: ['Robin Burke'], url: 'arxiv.org/abs/1707.00093'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.n1.forEach(function (n, i) { n.setAttribute('opacity', seg(t, 0.8 + i * 0.6, 1.4 + i * 0.6)); });
    S.e1.forEach(function (e, i) { e.setAttribute('opacity', seg(t, 2.8 + i * 0.4, 3.3 + i * 0.4)); });
    S.t1.setAttribute('opacity', seg(t, 3.0, 3.6));
    S.a1.setAttribute('opacity', seg(t, 4.4, 5.0));
    S.a1b.setAttribute('opacity', seg(t, 4.6, 5.2));
    S.p1.setAttribute('opacity', seg(t, 5.4, 6.2));
    S.h2.forEach(function (b) {
      var h = b.h * H.ease(seg(t, b.t0, b.t0 + 0.6));
      b.r.setAttribute('y', 380 - h); b.r.setAttribute('height', h);
    });
    S.p2.setAttribute('opacity', seg(t, 11.6, 12.4));
    S.b3.forEach(function (b) { b.cells.forEach(function (c, k) { c.setAttribute('opacity', seg(t, b.t0 + k * 0.06, b.t0 + k * 0.06 + 0.3)); }); });
    S.s3.setAttribute('opacity', seg(t, 19.8, 20.4));
    S.p3.setAttribute('opacity', seg(t, 20.8, 21.6));
    S.c4.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 24.6 + i * 0.9, 25.2 + i * 0.9)); });
    S.p4.setAttribute('opacity', seg(t, 27.8, 28.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
