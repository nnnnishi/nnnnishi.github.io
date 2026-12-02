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
// teaser-scenes.js — Chen, Chan, Perry, Jin, Sun, Wang, Koehler, Bias Correction For Paid Search In
// Media Mix Modeling (arXiv 1807.03292, 2018). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses the relative ROAS values of Section 6
// (experiment point estimate = 1): case 1 NE 14.7 / SBC 3.0, case 2 8.4 / 1.9, case 3 2.9 / 0.8.
// Colours: orange = naive estimate inflated by demand; blue = bias correction with query volume.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '需要が高まると検索が増え、<span class="A">検索広告費</span>も売上も一緒に増える。', en: '' },
    { ja: '広告費と売上だけで回帰すると、需要の効果まで広告の効果に数えてしまう。', en: '' },
    { ja: '<span class="B">関連する検索クエリの量</span>で条件づけると、交絡の経路がすべてふさがる。', en: '' },
    { ja: '地域実験と比べた3つの事例で、補正後の ROAS は素朴な推定より実験に近かった。', en: '' },
    { ja: 'MMM の検索広告の係数を因果効果と読むための条件を、因果グラフで示した研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 680;

  function node(g, x, y, label, col, w) {
    w = w || 150;
    var r = el('rect', { x: x - w / 2, y: y - 24, width: w, height: 48, rx: 10, fill: '#fff', stroke: col, 'stroke-width': 2 }, g);
    T(g, x, y + 6, label, { 'font-size': 16, 'font-weight': 600, fill: col, 'text-anchor': 'middle' });
    return r;
  }
  function arrow(g, x1, y1, x2, y2, col, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), L = 11;
    var gg = el('g', {}, g);
    el('line', { x1: x1, y1: y1, x2: x2 - Math.cos(a) * 4, y2: y2 - Math.sin(a) * 4, stroke: col, 'stroke-width': w || 2.2 }, gg);
    el('path', { d: 'M' + x2 + ',' + y2 + ' L' + (x2 - L * Math.cos(a - 0.4)) + ',' + (y2 - L * Math.sin(a - 0.4)) + ' L' + (x2 - L * Math.cos(a + 0.4)) + ',' + (y2 - L * Math.sin(a + 0.4)) + 'Z', fill: col }, gg);
    return gg;
  }
  // common graph: demand (top) -> V (left-mid) -> X ; demand -> Y ; X -> Y
  function graph(g) {
    var o = {};
    node(g, 330, 110, '消費者の需要', C.ink, 170);
    node(g, 160, 250, '検索クエリの量 V', C.ink, 190);
    node(g, 160, 400, '検索広告費 X', C.ink, 170);
    node(g, 500, 400, '売上 Y', C.ink, 130);
    o.dv = arrow(g, 290, 134, 190, 226, C.ink);
    o.vx = arrow(g, 160, 274, 160, 376, C.ink);
    o.dy = arrow(g, 370, 134, 490, 376, C.ink);
    o.xy = arrow(g, 245, 400, 435, 400, C.ink);
    return o;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: demand drives both =====
    var g1 = S.g[0];
    S.o1 = graph(g1);
    S.hl1 = el('g', {}, g1);
    arrow(S.hl1, 290, 134, 190, 226, C.a, 4);
    arrow(S.hl1, 160, 274, 160, 376, C.a, 4);
    arrow(S.hl1, 370, 134, 490, 376, C.a, 4);
    S.p1 = TZ.panel(g1, PX, 140, '検索広告の性質', C.a, [['関連する語が検索された', 15], ['ときだけ表示される', 15], null, ['需要 → 検索 → 広告費', 15, C.muted], ['需要 → 売上', 15, C.muted]]);
    TZ.note(g1, '模式図（論文の図4.1を簡略化）');

    // ===== scene 2: naive regression =====
    var g2 = S.g[1];
    T(g2, 70, 100, '素朴な回帰', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    T(g2, 70, 140, 'Y = β₀ + β₁X + ε', { 'font-size': 22, fill: C.ink });
    T(g2, 70, 190, 'X と誤差 ε に正の相関があると、推定量の期待値は', { 'font-size': 16, fill: C.ink });
    S.e2 = T(g2, 70, 250, 'β₁ + γ（γ = cov(X, ε) / var(X) > 0）', { 'font-size': 22, 'font-weight': 650, fill: C.a });
    S.big2 = el('g', {}, g2);
    T(S.big2, 70, 350, '事例1：素朴な推定は実験の', { 'font-size': 18, fill: C.ink });
    el('text', { x: 70, y: 430, 'font-size': 64, 'font-weight': 700, fill: C.a }, S.big2).textContent = '14.7 倍';
    S.p2 = TZ.panel(g2, PX, 140, '過大な ROAS', C.a, [['需要の効果が', 15], ['広告の効果に混ざる', 15], null, ['実験の点推定 = 1 とした', 15, C.muted], ['相対値（論文 6.1 節）', 15, C.muted]]);

    // ===== scene 3: adjust for V =====
    var g3 = S.g[2];
    S.o3 = graph(g3);
    S.box3 = el('rect', { x: 55, y: 216, width: 210, height: 68, rx: 14, fill: C.bsoft, stroke: C.b, 'stroke-width': 3 }, g3);
    g3.insertBefore(S.box3, g3.firstChild);
    S.x3 = el('g', {}, g3);
    T(S.x3, 285, 246, '← V で条件づける', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(S.x3, 285, 272, 'X ← V ← 需要 → Y はここでふさがる', { 'font-size': 15, fill: C.b });
    S.k3 = arrow(g3, 245, 400, 435, 400, C.b, 4);
    S.f3 = T(g3, 70, 480, 'Y = β₀ + β₁X + f(V) + η', { 'font-size': 20, 'font-weight': 650, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 140, 'バックドア基準', C.b, [['X に入る矢印は', 15], ['すべて V を通る', 15], null, ['前提：予算に上限がなく、', 15, C.muted], ['出稿額はオークションで', 15, C.muted], ['決まる', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: case studies =====
    var g4 = S.g[3];
    T(g4, 70, 70, '検索広告の ROAS（実験の点推定 = 1。論文 6 節）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.b4 = TZ.pairs(g4, {
      x0: 200, x1: 600, v0: 0, v1: 15, y0: 120, rowH: 92, t0: 24.6, dt: 0.9, ticks: [0, 1, 5, 10, 15],
      rows: [
        { label: '事例1（65日）', a: 14.7, b: 3.0, la: '素朴 14.7', lb: '補正 3.0' },
        { label: '事例2（135日）', a: 8.4, b: 1.9, la: '素朴 8.4', lb: '補正 1.9' },
        { label: '事例3（88日）', a: 2.9, b: 0.8, la: '素朴 2.9', lb: '補正 0.8' }
      ]
    });
    var x1 = 200 + 400 / 15;
    el('line', { x1: x1, x2: x1, y1: 104, y2: 400, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, g4);
    T(g4, x1 + 6, 100, '実験 = 1', { 'font-size': 14, fill: C.ink });
    S.p4 = TZ.panel(g4, PX + 20, 140, '実験に近づく', C.b, [['事例2・3では', 15], ['実験の近く', 15], null, ['事例1は補正後も', 15, C.muted], ['実験の約3倍', 15, C.muted]]);
    TZ.note(g4, '論文の表の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['事例1の ROAS（実験 = 1）', '14.7 → 3.0'], ['調整変数', '検索クエリの量']],
      venue: 'ARXIV 2018', title: ['Bias Correction For Paid Search', 'In Media Mix Modeling'], tsize: 30,
      sub: 'メディア・ミックス・モデルにおける検索広告の偏りの補正', authors: ['A. Chen, D. Chan, M. Perry, Y. Jin,', 'Y. Sun, Y. Wang, J. Koehler'], url: 'arxiv.org/abs/1807.03292'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.hl1.setAttribute('opacity', seg(t, 2.0, 3.0));
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    S.e2.setAttribute('opacity', seg(t, 10.0, 10.8));
    S.big2.setAttribute('opacity', seg(t, 11.6, 12.4));
    S.p2.setAttribute('opacity', seg(t, 12.6, 13.4));
    S.box3.setAttribute('opacity', seg(t, 17.0, 17.8));
    S.x3.setAttribute('opacity', seg(t, 18.4, 19.2));
    S.k3.setAttribute('opacity', seg(t, 19.6, 20.4));
    S.f3.setAttribute('opacity', seg(t, 20.4, 21.2));
    S.p3.setAttribute('opacity', seg(t, 18.0, 18.8));
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
