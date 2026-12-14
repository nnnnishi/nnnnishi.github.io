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
// teaser-scenes.js — MacKinnon & Webb, The Wild Bootstrap for Few (Treated) Clusters
// (Econometrics Journal 2018; read as QED working paper 1364, Sections 1-4). Unofficial explainer.
// Scene 1: schematic of G = 14 clusters with G1 = 1 treated (the paper's Figure 1 design).
// Scene 2: schematic of the bimodal WCR bootstrap distribution when G1 = 1 (Section 2.2).
// Scene 3: subcluster weights, from S = 1 (wild cluster) to one observation each (ordinary wild).
// Scene 4: worst-case rejection rates for G1 = 2 quoted in the text (Figure 7 experiments).
// Colours: orange = wild cluster bootstrap that fails; blue = subcluster / ordinary wild bootstrap.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '処置されたクラスタが1つだけだと、<span class="A">クラスタ頑健な t 検定は過大に棄却</span>する。', en: '' },
    { ja: '制約つきの wild cluster bootstrap では<span class="A">統計量が ±t の近くに二峰に集まり</span>、P 値が小さくならない。', en: '' },
    { ja: '重みを掛ける単位をクラスタより細かくする。<span class="B">1観測ずつなら通常の wild bootstrap</span>になる。', en: '' },
    { ja: '大きさの等しいクラスタでは、処置クラスタ2つでも<span class="B">棄却率が 5% に近い</span>。', en: '' },
    { ja: '処置クラスタが少ないときの bootstrap の失敗の仕組みと、その直し方を示す。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: 14 clusters, 1 treated =====
    var g1 = S.g[0];
    S.cl1 = [];
    for (var c = 0; c < 14; c++) {
      var col = c % 7, row = Math.floor(c / 7), x = 90 + col * 112, y = 120 + row * 140;
      var g = el('g', { opacity: 0 }, g1);
      el('rect', { x: x, y: y, width: 92, height: 100, rx: 10, fill: c === 3 ? C.bsoft : C.panel, stroke: c === 3 ? C.b : C.hair, 'stroke-width': c === 3 ? 2.5 : 1.2 }, g);
      var rr = H.rng(20 + c);
      for (var k = 0; k < 12; k++) el('circle', { cx: x + 14 + (k % 4) * 21, cy: y + 22 + Math.floor(k / 4) * 28, r: 6, fill: c === 3 ? C.b : C.gray }, g);
      S.cl1.push(g);
    }
    S.lab1 = el('g', {}, g1);
    T(S.lab1, 136 + 3 * 112, 104, '処置（G₁ = 1）', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, 90, 440, '', C.ink, [['G = 14 のクラスタ（たとえば地域）。誤差はクラスタ内で相関する', 16], ['処置クラスタの残差は和が 0 に縛られ、標準誤差が小さく出る', 16, C.a, 600]]);
    TZ.note(g1, '模式図（図1 の設定）');

    // ===== scene 2: bimodal bootstrap distribution =====
    var g2 = S.g[1];
    var X0 = 100, X1 = 600, Y0 = 400, TT = 2.6;
    function px(v) { return X0 + (v + 5) / 10 * (X1 - X0); }
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, X1, Y0 + 30, 'bootstrap の t*', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    S.h2 = [];
    for (var b = -5; b < 5; b += 0.25) {
      var m = b + 0.125, h = 150 * (Math.exp(-Math.pow(m - TT, 2) / 0.18) + Math.exp(-Math.pow(m + TT, 2) / 0.18));
      if (h < 1) continue;
      S.h2.push(el('rect', { x: px(b) + 1, y: Y0 - h, width: (X1 - X0) / 40 - 2, height: h, fill: C.a, opacity: 0 }, g2));
    }
    S.tl2 = el('g', {}, g2);
    [TT, -TT].forEach(function (v, i) {
      el('line', { x1: px(v), x2: px(v), y1: 150, y2: Y0 + 6, stroke: C.ink, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }, S.tl2);
      T(S.tl2, px(v), 140, i ? '−|t|' : '|t|（元の統計量）', { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    });
    S.p2 = TZ.panel(g2, 650, 170, 'G₁ = 1 のとき', C.a, [
      ['WCR：処置クラスタの誤差は', 15], ['元の残差の符号反転だけ', 15], ['|t*| ≈ |t| で P 値が小さくならず', 15, C.a, 600], ['ほとんど棄却しない', 15, C.a, 600], null,
      ['WCU：残差の和が 0 で', 15], ['ばらつきが小さすぎ、過大に棄却', 15, C.a, 600]
    ]);
    TZ.note(g2, '模式図（2.2節の説明による）');

    // ===== scene 3: subclusters =====
    var g3 = S.g[2];
    var BX = 300, BW = 520, rows3 = [[1, 'S = 1（wild cluster）', C.a], [4, 'S = 4', C.b], [16, 'S = 16', C.b], [48, '1観測ずつ（通常の wild）', C.b]];
    S.r3 = rows3.map(function (r, i) {
      var g = el('g', {}, g3), y = 110 + i * 90, w = BW / r[0], rnd = H.rng(40 + i);
      T(g, BX - 16, y + 26, r[1], { 'font-size': 16, 'font-weight': 650, fill: r[2], 'text-anchor': 'end' });
      for (var k = 0; k < r[0]; k++) {
        var plus = r[0] === 1 ? true : r[0] === 4 ? k % 2 === 0 : rnd() < 0.5;
        el('rect', { x: BX + k * w + 1, y: y, width: Math.max(1, w - 2), height: 38, rx: 3, fill: r[2] === C.a ? C.a : (plus ? C.b : '#8FA9EC') }, g);
      }
      return g;
    });
    T(g3, BX, 476, '同じ色の塊ごとに重み ±1 を1つ掛ける。標準誤差はクラスタ単位のまま', { 'font-size': 15, fill: C.muted });
    TZ.note(g3, '模式図（1つのクラスタの観測）');

    // ===== scene 4: rejection rates =====
    var g4 = S.g[3];
    T(g4, 120, 96, 'G₁ = 2、G = 4〜17 での最悪の棄却率（名目 5%）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var o4 = {
      x0: 320, x1: 860, v0: 0, v1: 8, y0: 160, rowH: 120, t0: 25.0, dt: 1.2,
      ticks: [0, 2, 4, 6, 8], fmt: function (v) { return v + '%'; },
      rows: [
        { label: '1クラスタ 20 観測', a: 4.59, b: 6.08, la: 'WR 0.0459', lb: 'WU 0.0608' },
        { label: '1クラスタ 500 観測', a: 4.72, b: 5.38, la: 'WR 0.0472', lb: 'WU 0.0538' }
      ]
    };
    S.bars4 = TZ.pairs(g4, o4);
    S.bars4.forEach(function (b, i) { if (i % 2 === 0) { b.rect.setAttribute('fill', '#5B7FE0'); b.lab.setAttribute('fill', '#5B7FE0'); } });
    var x5 = o4.x0 + 5 / 8 * (o4.x1 - o4.x0);
    var l5 = el('line', { x1: x5, x2: x5, y1: 140, y2: 410, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, g4);
    g4.insertBefore(l5, g4.firstChild);
    T(g4, x5, 132, '5%', { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    T(g4, 120, 470, '通常の wild bootstrap（WR = 制約つき、WU = 制約なし）、ρ = 0.10、大きさの等しいクラスタ', { 'font-size': 15, fill: C.muted });
    TZ.note(g4, '本文の文章に書かれた値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['G₁ = 1 の wild cluster', 'WCR は棄却せず WCU は過大'], ['通常の wild（G₁ = 2）', '棄却率 4.6〜6.1%']],
      venue: 'THE ECONOMETRICS JOURNAL 2018', title: ['The Wild Bootstrap for', 'Few (Treated) Clusters'], tsize: 32,
      sub: '処置されたクラスタが少ないときの wild bootstrap',
      authors: ['James G. MacKinnon, Matthew D. Webb'], url: 'doi.org/10.1111/ectj.12107'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.cl1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.8 + i * 0.12, 1.3 + i * 0.12)); });
    S.lab1.setAttribute('opacity', seg(t, 3.0, 3.6));
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    S.h2.forEach(function (r, i) { r.setAttribute('opacity', seg(t, 8.8 + i * 0.08, 9.2 + i * 0.08)); });
    S.tl2.setAttribute('opacity', seg(t, 10.6, 11.3));
    S.p2.setAttribute('opacity', seg(t, 11.6, 12.4));
    S.r3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.8 + i * 1.1, 17.4 + i * 1.1)); });
    TZ.renderBars(S.bars4, t);
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
