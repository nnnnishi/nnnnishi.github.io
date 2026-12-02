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
// teaser-scenes.js — Goldfarb & Iyengar, Robust Portfolio Selection Problems (Math. Oper. Res. 2003). Unofficial explainer.
// The full text was not available; every scene is a schematic (labelled 模式図) of the ideas stated in the abstract.
// Colours: orange = classical portfolio using point estimates; blue = robust portfolio against the confidence region.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '推定値を真の値とみなすと、<span class="A">最適なポートフォリオ</span>は推定の誤差に敏感になる。', en: '' },
    { ja: '推定値には、推定の手法から決まる信頼領域がある。', en: '' },
    { ja: '<span class="B">頑健なポートフォリオ</span>は信頼領域の中の最悪の場合を考え、SOCP として解ける。', en: '' },
    { ja: '生の市場データから、選んだ信頼度で頑健なポートフォリオを計算する手順を示した。', en: '' },
    { ja: '推定誤差に強いポートフォリオ選択を、信頼領域と SOCP で計算できる形にした研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: allocations jump with small estimation changes =====
    var g1 = S.g[0];
    var assets = ['資産 1', '資産 2', '資産 3', '資産 4'];
    var wA = [[0.62, 0.05, 0.28, 0.05], [0.08, 0.55, 0.07, 0.30]];
    S.b1 = wA.map(function (w, k) {
      var g = el('g', {}, g1), x0 = 110 + k * 260;
      T(g, x0, 120, k ? '推定値が少し違うと' : '推定値 A のとき', { 'font-size': 16, 'font-weight': 650, fill: C.a });
      w.forEach(function (v, i) {
        el('rect', { x: x0 + i * 52, y: 400 - v * 400, width: 38, height: v * 400, fill: C.a, 'fill-opacity': 0.85 }, g);
        T(g, x0 + i * 52 + 19, 428, String(i + 1), { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      });
      return g;
    });
    el('line', { x1: 100, x2: 620, y1: 400, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, 360, 460, '資産ごとの配分の割合', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 140, '平均・分散の最適化', C.a, [['推定した平均と共分散を', 15], ['真の値とみなす', 15], null, ['配分が推定の誤差に', 15, C.muted], ['大きく反応する', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: confidence region =====
    var g2 = S.g[1];
    var cx = 340, cy = 290;
    var rnd = H.rng(5);
    for (var i = 0; i < 40; i++) {
      var a = 2 * Math.PI * rnd(), r = Math.sqrt(rnd());
      el('circle', { cx: cx + 150 * r * Math.cos(a) * 0.95 + 40 * r * Math.sin(a), cy: cy + 80 * r * Math.sin(a), r: 3.5, fill: C.gray }, g2);
    }
    S.e2 = el('ellipse', { cx: cx, cy: cy, rx: 175, ry: 95, fill: C.bsoft, 'fill-opacity': 0.6, stroke: C.b, 'stroke-width': 2.2, transform: 'rotate(-14 ' + cx + ' ' + cy + ')' }, g2);
    el('circle', { cx: cx, cy: cy, r: 7, fill: C.a }, g2);
    T(g2, cx + 12, cy - 10, '推定値', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    S.l2 = T(g2, cx, cy + 135, '選んだ信頼度の信頼領域', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(g2, 90, 80, 'パラメータ（収益の平均など）の空間', { 'font-size': 16, fill: C.ink });
    S.p2 = TZ.panel(g2, PX, 140, '不確実性の構造', C.b, [['推定の統計的な手法の', 15], ['信頼領域と結びつける', 15], null, ['大きさは信頼度で決まる', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: worst case -> SOCP =====
    var g3 = S.g[2];
    T(g3, 90, 110, 'max<tspan font-size="14" dy="6">w</tspan><tspan dy="-6"> min</tspan><tspan font-size="14" dy="6">μ ∈ 信頼領域</tspan><tspan dy="-6">  </tspan><tspan class="mi">μ</tspan>ᵀ<tspan class="mi">w</tspan> − (リスクの項)', { 'font-size': 20, fill: C.ink });
    S.s3 = el('g', {}, g3);
    T(S.s3, 90, 230, '楕円体 { <tspan class="mi">μ</tspan>₀ + <tspan class="mi">Pu</tspan> : ‖<tspan class="mi">u</tspan>‖ ≤ 1 } の最悪の収益（<tspan class="mi">μ</tspan>₀ は推定値）', { 'font-size': 17, fill: C.ink });
    T(S.s3, 90, 280, '= <tspan class="mi">μ</tspan>₀ᵀ<tspan class="mi">w</tspan> − ‖<tspan class="mi">P</tspan>ᵀ<tspan class="mi">w</tspan>‖₂', { 'font-size': 24, 'font-weight': 650, fill: C.b });
    T(S.s3, 90, 320, '（楕円体の場合の例。論文の具体的な形は本文で確かめていない）', { 'font-size': 14, fill: C.muted });
    S.q3 = el('g', {}, g3);
    el('rect', { x: 90, y: 370, width: 470, height: 60, rx: 10, fill: C.bsoft }, S.q3);
    T(S.q3, 325, 408, 'SOCP：凸な二次計画と同程度の手間', { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.p3 = TZ.panel(g3, PX, 140, '頑健なポートフォリオ', C.b, [['集合の中の最悪の場合で', 15], ['配分を選ぶ', 15], null, ['内点法で効率よく解ける', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: pipeline =====
    var g4 = S.g[3];
    var st = ['生の市場データ', '統計的な推定', '信頼度を選んで信頼領域', 'SOCP を解く', '頑健なポートフォリオ'];
    S.f4 = st.map(function (s, i) {
      var g = el('g', {}, g4), y = 90 + i * 84;
      el('rect', { x: 150, y: y, width: 380, height: 54, rx: 10, fill: i === 4 ? C.b : C.bsoft, stroke: C.b, 'stroke-width': 1.4 }, g);
      T(g, 340, y + 34, s, { 'font-size': 17, 'font-weight': 650, fill: i === 4 ? '#fff' : C.b, 'text-anchor': 'middle' });
      if (i < 4) el('path', { d: 'M 340 ' + (y + 58) + ' L 340 ' + (y + 80) + ' M 333 ' + (y + 72) + ' L 340 ' + (y + 81) + ' L 347 ' + (y + 72), stroke: C.muted, 'stroke-width': 2, fill: 'none' }, g);
      return g;
    });
    S.p4 = TZ.panel(g4, PX, 140, 'データから計算する', C.b, [['集合の大きさを', 15], ['信頼度で決められる', 15], null, ['予算配分でも、MMM の', 15, C.muted], ['係数の信頼領域で同じ', 15, C.muted], ['手順がとれる', 15, C.muted]]);
    TZ.note(g4, '模式図（要旨にもとづく）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['頑健なポートフォリオ選択', 'SOCP で解く'], ['不確実性の構造', '推定の信頼領域']],
      venue: 'MATHEMATICS OF OPERATIONS RESEARCH 2003', title: ['Robust Portfolio Selection Problems'],
      sub: '頑健なポートフォリオ選択問題', authors: ['D. Goldfarb, G. Iyengar'], url: 'dblp.org/rec/journals/mor/GoldfarbI03'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.b1[0].setAttribute('opacity', seg(t, 0.6, 1.4));
    S.b1[1].setAttribute('opacity', seg(t, 2.4, 3.2));
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    S.e2.setAttribute('opacity', seg(t, 9.6, 10.6));
    S.l2.setAttribute('opacity', seg(t, 10.6, 11.4));
    S.p2.setAttribute('opacity', seg(t, 11.6, 12.4));
    S.s3.setAttribute('opacity', seg(t, 17.4, 18.2));
    S.q3.setAttribute('opacity', seg(t, 19.6, 20.4));
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.4));
    S.f4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.6 + i * 0.8, 25.2 + i * 0.8)); });
    S.p4.setAttribute('opacity', seg(t, 28.8, 29.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
