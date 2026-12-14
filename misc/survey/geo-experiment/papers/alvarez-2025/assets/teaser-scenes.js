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
// teaser-scenes.js — Alvarez, Ferman & Wüthrich, Inference with few treated units
// (arXiv:2504.19841, read as v3). Unofficial explainer.
// Scene 1 plots the rejection rates of Table 1 of the paper. Scene 4 plots the smallest attainable
// two-sided p-value of a sign-change test, 2 / 2^N1, computed by the explainer (consistent with the
// paper's statement that 5 (6) treated units are needed for non-trivial power at 10% (5%)).
// Scenes 2-3 are schematics (labelled 模式図).
// Colours: orange = standard methods that fail / trivial power; blue = methods for few treated units.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '処置単位が少ないと、頑健な標準誤差の t 検定は<span class="A">名目5%なのに大きく過剰に棄却する</span>。', en: '' },
    { ja: '不確実性を<span class="B">結果のばらつき</span>とみるか、<span class="B">処置の割当</span>とみるかで、方法が二手に分かれる。', en: '' },
    { ja: 'モデルに基づく方法は、処置単位と期間の数で使えるものが変わる。', en: '' },
    { ja: '符号反転の検定は、処置単位が<span class="A">4つ以下だと10%水準でも棄却できない</span>（5%水準では5つ以下）。', en: '' },
    { ja: '仮定のもっともらしさで方法を選び、置いた仮定を明示する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 650;

  // vertical bar chart helper: values in [0, vmax]
  function vbars(g, o) {
    var x0 = o.x0, y0 = o.y0, h = o.h, bw = o.bw, gap = o.gap;
    function sy(v) { return y0 - v / o.vmax * h; }
    el('line', { x1: x0 - 10, x2: x0 + o.vals.length * (bw + gap), y1: y0, y2: y0, stroke: C.ink, 'stroke-width': 1.5 }, g);
    (o.lines || []).forEach(function (l) {
      el('line', { x1: x0 - 10, x2: x0 + o.vals.length * (bw + gap), y1: sy(l[0]), y2: sy(l[0]), stroke: l[2] || C.muted, 'stroke-width': 1.5, 'stroke-dasharray': '6 4' }, g);
      T(g, x0 + o.vals.length * (bw + gap) + 6, sy(l[0]) + 5, l[1], { 'font-size': 14, fill: l[2] || C.muted });
    });
    return o.vals.map(function (v, i) {
      var x = x0 + i * (bw + gap);
      var r = el('rect', { x: x, y: y0, width: bw, height: 0, fill: o.color(v, i) }, g);
      var lab = el('text', { x: x + bw / 2, y: sy(v) - 8, 'font-size': 15, 'font-weight': 600, fill: o.color(v, i), 'text-anchor': 'middle' }, g);
      lab.textContent = o.fmt(v);
      T(g, x + bw / 2, y0 + 24, o.xl(i), { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      return { r: r, lab: lab, y: sy(v), y0: y0 };
    });
  }
  function grow(items, t, t0, dt) {
    items.forEach(function (b, i) {
      var k = seg(t, t0 + i * dt, t0 + i * dt + 0.6);
      b.r.setAttribute('y', b.y0 - (b.y0 - b.y) * k);
      b.r.setAttribute('height', (b.y0 - b.y) * k);
      b.lab.setAttribute('opacity', seg(t, t0 + i * dt + 0.4, t0 + i * dt + 0.8));
    });
  }
  function box(g, x, y, w, h, fill, title, color, lines) {
    var b = el('g', {}, g);
    el('rect', { x: x, y: y, width: w, height: h, rx: 12, fill: fill }, b);
    T(b, x + 18, y + 32, title, { 'font-size': 17, 'font-weight': 650, fill: color });
    lines.forEach(function (l, i) { T(b, x + 18, y + 64 + i * 26, l, { 'font-size': 15, fill: C.ink }); });
    return b;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: Table 1 rejection rates =====
    var g1 = S.g[0];
    T(g1, 90, 110, '5% 検定の棄却率（対照 100、Yj ~ N(0,1)）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    S.b1 = vbars(g1, { x0: 110, y0: 440, h: 280, bw: 56, gap: 30, vmax: 1, vals: [0.84, 0.35, 0.22, 0.16, 0.15],
      lines: [[0.05, '名目 5%', C.b]], color: function () { return C.a; },
      fmt: function (v) { return Math.round(v * 100) + '%'; }, xl: function (i) { return 'N₁ = ' + (i + 1); } });
    S.p1 = TZ.panel(g1, PX, 170, 'なぜ失敗するか', C.a, [
      ['処置が1つだと残差が0になり、', 15], ['処置群の分散を推定できない', 15], null,
      ['問題は処置の割合ではなく', 15, C.muted], ['処置単位の数', 15, C.ink, 600]]);
    TZ.note(g1, '論文の表1の値');

    // ===== scene 2: model-based vs design-based =====
    var g2 = S.g[1];
    S.bx2 = [
      box(g2, 70, 140, 380, 240, C.bsoft, 'モデルに基づく', C.b, ['不確実性 = 潜在的な結果のばらつき', '（超母集団からの実現）', '割当は固定、または条件づける', '目標：処置群の平均効果（ATT）', '計量経済学で主流、本論の中心']),
      box(g2, 510, 140, 380, 240, '#FCEBDF', '設計に基づく', C.a, ['不確実性 = 処置の割当', '潜在的な結果は固定', '割当の仕組みが分かれば正確な検定', '目標：標本の平均効果など', 'ランダム化した実験で自然'])
    ];
    TZ.note(g2, '模式図');

    // ===== scene 3: map of model-based methods =====
    var g3 = S.g[2];
    var cols = [
      ['N₁ = 1 でも使える', C.b, ['横断面から外挿', '　Conley–Taber', '　Ferman–Pinto', '　Hagemann', '時系列から外挿', '　構造変化の検定', '　コンフォーマル推論']],
      ['N₁ > 1 が必要', C.b, ['符号反転', 'wild bootstrap', 'Behrens–Fisher 型', 'スチューデント化した検定']],
      ['処置後の期間が長い', C.b, ['時間方向の CLT', '合成コントロールの t 検定']]
    ];
    S.c3 = cols.map(function (c, i) {
      var g = el('g', {}, g3), x = 70 + i * 290;
      el('rect', { x: x, y: 110, width: 260, height: 50, rx: 10, fill: C.bsoft }, g);
      T(g, x + 130, 142, c[0], { 'font-size': 17, 'font-weight': 650, fill: c[1], 'text-anchor': 'middle' });
      c[2].forEach(function (l, k) {
        T(g, x + 16, 200 + k * 30, l, { 'font-size': 15, fill: l.charAt(0) === '　' ? C.muted : C.ink, 'font-weight': l.charAt(0) === '　' ? 400 : 600 });
      });
      return g;
    });
    T(g3, 70, 470, '横断面：対照が多数で誤差が同じ分布　時系列：定常で処置前の期間が長い', { 'font-size': 14, fill: C.muted });
    TZ.note(g3, '模式図（論文の4節の構成）');

    // ===== scene 4: smallest p-value of sign changes =====
    var g4 = S.g[3];
    T(g4, 90, 110, '符号反転の両側検定で到達できる最小の p 値', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    var pv = [1, 0.5, 0.25, 0.125, 0.0625, 0.03125];
    S.b4 = vbars(g4, { x0: 100, y0: 440, h: 280, bw: 48, gap: 26, vmax: 1, vals: pv,
      lines: [[0.10, '10%', C.muted], [0.05, '5%', C.ink]],
      color: function (v) { return v > 0.1 ? C.a : C.b; },
      fmt: function (v) { return v < 0.05 ? v.toFixed(3) : String(v); }, xl: function (i) { return 'N₁=' + (i + 1); } });
    S.p4 = TZ.panel(g4, PX, 170, '検出力の限界', C.a, [
      ['10% 水準なら処置 5 つ以上、', 15], ['5% 水準なら 6 つ以上が必要', 15, C.ink, 600], null,
      ['ごく少数なら N₁ = 1 向けの', 15, C.muted], ['方法の方が検出力が高い', 15, C.muted]]);
    TZ.note(g4, '最小の p 値 = 2 / 2^N₁（解説者の計算）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['N₁ = 1 の頑健な t 検定', '棄却率 84%（名目 5%）'], ['符号反転の 5% 検定に必要な処置', '6 単位以上']],
      venue: 'ARXIV 2025', title: ['Inference with few treated units'], tsize: 32,
      sub: '処置された単位が少ないときの推論',
      authors: ['Luis Alvarez, Bruno Ferman, Kaspar Wüthrich'], url: 'arxiv.org/abs/2504.19841'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    grow(S.b1, t, 0.8, 0.6);
    S.p1.setAttribute('opacity', seg(t, 4.2, 5.0));
    S.bx2.forEach(function (b, i) { b.setAttribute('opacity', seg(t, 9.0 + i * 1.6, 9.8 + i * 1.6)); });
    S.c3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.8 + i * 1.6, 17.6 + i * 1.6)); });
    grow(S.b4, t, 24.8, 0.6);
    S.p4.setAttribute('opacity', seg(t, 28.8, 29.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
