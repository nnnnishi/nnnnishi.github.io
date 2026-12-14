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
// teaser-scenes.js — Kalyanam, McAteer, Marek, Hodges & Lin, Cross Channel Effects of Search Engine
// Advertising on Brick & Mortar Retail Sales (QME 2018). Unofficial explainer written from the abstract only.
// All scenes are schematics; the only numbers (13 retailers, 15 experiments, 76 categories, > $4M) are
// from the abstract. Scene 4 shows ROAS qualitatively (positive, below break-even on average).
// Colours: orange = falls short (ROAS below break-even); blue = search ads / test markets / positive effect.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'オンラインの検索広告は、<span class="B">実店舗の売上</span>も増やすのか。', en: '' },
    { ja: '試験の市場ではカテゴリの検索広告を<span class="B">1〜3 位に表示</span>し、対照の市場では出さない。', en: '' },
    { ja: '小売 13 社・15 本の実験を、<span class="B">階層ベイズのメタ分析</span>でまとめる。', en: '' },
    { ja: '店舗の売上には正の効果があるが、<span class="A">ROAS は平均で損益分岐に届かない</span>。', en: '' },
    { ja: '地域単位の実験を多数の小売に展開し、まとめて読む実務の例。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];

  function store(g, x, y, col) {
    el('path', { d: 'M' + x + ' ' + (y + 30) + ' L' + (x + 60) + ' ' + y + ' L' + (x + 120) + ' ' + (y + 30) + ' Z', fill: col }, g);
    el('rect', { x: x + 10, y: y + 30, width: 100, height: 70, fill: '#fff', stroke: col, 'stroke-width': 3 }, g);
    el('rect', { x: x + 45, y: y + 60, width: 30, height: 40, fill: col }, g);
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: search ad -> store =====
    var g1 = S.g[0];
    el('rect', { x: 80, y: 120, width: 360, height: 280, rx: 14, fill: '#fff', stroke: C.hair, 'stroke-width': 2 }, g1);
    el('rect', { x: 105, y: 145, width: 310, height: 34, rx: 17, fill: C.panel }, g1);
    T(g1, 125, 168, 'カテゴリのキーワード', { 'font-size': 15, fill: C.muted });
    S.ads1 = [0, 1, 2].map(function (k) {
      var g = el('g', {}, g1);
      el('rect', { x: 105, y: 200 + k * 50, width: 310, height: 40, rx: 6, fill: C.bsoft }, g);
      T(g, 120, 226 + k * 50, (k + 1) + ' 位：広告', { 'font-size': 15, 'font-weight': 600, fill: C.b });
      return g;
    });
    T(g1, 260, 430, '検索結果（オンライン）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.arr1 = el('g', {}, g1);
    el('line', { x1: 470, x2: 590, y1: 260, y2: 260, stroke: C.b, 'stroke-width': 4, 'stroke-dasharray': '10 6' }, S.arr1);
    el('path', { d: 'M590 250 L608 260 L590 270 Z', fill: C.b }, S.arr1);
    T(S.arr1, 540, 240, '？', { 'font-size': 26, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.st1 = el('g', {}, g1);
    store(S.st1, 640, 200, C.b);
    T(S.st1, 700, 340, '実店舗の売上', { 'font-size': 16, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    TZ.note(g1, '模式図');

    // ===== scene 2: test vs control markets =====
    var g2 = S.g[1];
    var rnd = H.rng(8), cells = [];
    for (var r = 0; r < 5; r++) for (var c = 0; c < 8; c++) {
      var test = rnd() < 0.5;
      cells.push({ e: el('rect', { x: 90 + c * 62, y: 110 + r * 62, width: 54, height: 54, rx: 8, fill: test ? C.b : C.gray, opacity: 0 }, g2), k: r * 8 + c });
    }
    S.cells2 = cells;
    S.p2 = TZ.panel(g2, 640, 170, '市場単位の実験', C.ink, [['■ 試験の市場', 16, C.b, 650], ['検索広告を 1〜3 位に表示', 15], null, ['■ 対照の市場', 16, C.muted, 650], ['この広告を出さない', 15], null, ['店舗の売上を比べる', 15, C.ink, 600]]);
    TZ.note(g2, '模式図（市場の配置は架空）');

    // ===== scene 3: 15 experiments -> HB =====
    var g3 = S.g[2];
    S.cards3 = [['13', '小売'], ['15', '実験'], ['76', '商品カテゴリ'], ['400万ドル超', '追加の広告費']].map(function (cd, i) {
      var g = el('g', {}, g3), x = 90 + i * 200;
      el('rect', { x: x, y: 90, width: 180, height: 90, rx: 12, fill: C.bsoft }, g);
      T(g, x + 90, 132, cd[0], { 'font-size': 26, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
      T(g, x + 90, 162, cd[1], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      return g;
    });
    S.ex3 = [];
    for (var k = 0; k < 15; k++) {
      S.ex3.push(el('rect', { x: 90 + (k % 5) * 52, y: 240 + Math.floor(k / 5) * 52, width: 42, height: 42, rx: 6, fill: C.panel, stroke: C.b, 'stroke-width': 1.5, opacity: 0 }, g3));
    }
    S.hb3 = el('g', {}, g3);
    el('line', { x1: 370, x2: 480, y1: 318, y2: 318, stroke: C.b, 'stroke-width': 4 }, S.hb3);
    el('path', { d: 'M480 308 L498 318 L480 328 Z', fill: C.b }, S.hb3);
    el('rect', { x: 515, y: 268, width: 350, height: 100, rx: 12, fill: C.b }, S.hb3);
    T(S.hb3, 690, 310, '階層ベイズのメタ分析', { 'font-size': 19, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' });
    T(S.hb3, 690, 342, '実験ごとの効果をまとめて推定', { 'font-size': 15, fill: '#fff', 'text-anchor': 'middle' });
    TZ.note(g3, '数値は抄録による');

    // ===== scene 4: results =====
    var g4 = S.g[3];
    S.res4 = [['広告したカテゴリの店舗売上', '正の効果', C.b], ['店舗全体の売上', '正の効果', C.b]].map(function (r, i) {
      var g = el('g', {}, g4), y = 110 + i * 70;
      el('rect', { x: 90, y: y, width: 780, height: 52, rx: 10, fill: C.bsoft }, g);
      T(g, 115, y + 33, r[0], { 'font-size': 17, fill: C.ink });
      T(g, 845, y + 33, r[1], { 'font-size': 18, 'font-weight': 650, fill: r[2], 'text-anchor': 'end' });
      return g;
    });
    // ROAS scale (qualitative)
    var RX0 = 160, RX1 = 800, RY = 390;
    S.roas4 = el('g', {}, g4);
    T(S.roas4, 90, 310, 'ROAS（広告費あたりの売上）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    el('line', { x1: RX0, x2: RX1, y1: RY, y2: RY, stroke: C.ink, 'stroke-width': 2 }, S.roas4);
    [[RX0 + 60, '0'], [RX0 + 440, '損益分岐']].forEach(function (m) {
      el('line', { x1: m[0], x2: m[0], y1: RY - 16, y2: RY + 16, stroke: C.ink, 'stroke-width': 2.5 }, S.roas4);
      T(S.roas4, m[0], RY + 40, m[1], { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    });
    S.dot4 = el('circle', { cx: RX0 + 60, cy: RY, r: 11, fill: C.a }, g4);
    S.dl4 = T(g4, RX0 + 270, RY - 26, '平均：正だが届かない', { 'font-size': 16, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.sm4 = T(g4, RX0 + 500, RY - 26, '超えた小売もある', { 'font-size': 15, fill: C.b });
    TZ.note(g4, '模式図（位置は定性的）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['小売 13 社・実験 15 本', '店舗の売上に正の効果'], ['広告費あたりの売上', '平均で損益分岐未満']],
      venue: 'QUANTITATIVE MARKETING AND ECONOMICS 2018', title: ['Cross Channel Effects of Search Engine', 'Advertising on Brick & Mortar Retail Sales'], tsize: 27,
      sub: '検索広告が実店舗の売上に及ぼす効果：Google.com での大規模フィールド実験のメタ分析',
      authors: ['Kirthi Kalyanam, John McAteer, Jonathan Marek, James Hodges, Lifeng Lin'], url: 'doi.org/10.1007/s11129-017-9188-7'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.ads1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 1.0 + i * 0.5, 1.5 + i * 0.5)); });
    S.arr1.setAttribute('opacity', seg(t, 3.0, 3.8));
    S.st1.setAttribute('opacity', seg(t, 3.6, 4.4));
    S.cells2.forEach(function (c) { c.e.setAttribute('opacity', seg(t, 8.8 + c.k * 0.05, 9.3 + c.k * 0.05)); });
    S.p2.setAttribute('opacity', seg(t, 11.4, 12.2));
    S.cards3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.6 + i * 0.5, 17.1 + i * 0.5)); });
    S.ex3.forEach(function (r, i) { r.setAttribute('opacity', seg(t, 18.8 + i * 0.06, 19.2 + i * 0.06)); });
    S.hb3.setAttribute('opacity', seg(t, 20.4, 21.2));
    S.res4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.8 + i * 0.8, 25.4 + i * 0.8)); });
    S.roas4.setAttribute('opacity', seg(t, 26.6, 27.2));
    var u = seg(t, 27.4, 29.4);
    S.dot4.setAttribute('cx', 160 + 60 + u * 300);
    S.dot4.setAttribute('opacity', seg(t, 27.0, 27.4));
    S.dl4.setAttribute('opacity', seg(t, 29.4, 30.0));
    S.sm4.setAttribute('opacity', seg(t, 30.0, 30.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
