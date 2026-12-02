// ---- shared helpers for the appointment-slot explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Fischer, Albers, Wagner, Frie, Dynamic Marketing Budget Allocation Across Countries,
// Products, and Marketing Activities (Marketing Science 2011). Unofficial explainer based on the authors'
// revised submission (Oct 2010). Scenes 1-3 are schematics. Scene 4 uses the simulation numbers in the text
// (gap to optimal discounted profit 19.2% -> 4.3% -> 0.95%). Scene 5 uses +55% / EUR 493 m (Section 5.5).
// Colours: orange = exact numerical optimum / naive start; blue = the proportional allocation rule.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;
  var CAPTIONS = [
    { ja: '国・製品・施策の組み合わせごとに、毎年の予算を決める必要がある。Bayer では 216 の決定になった。', en: '' },
    { ja: '持ち越しと製品の成長を入れた<span class="A">厳密な最適解は数値計算でしか求まらず</span>、経営者に説明しにくい。', en: '' },
    { ja: '<span class="B">利益率・前年の売上・成長の見込み・長期の効果の積に比例させて</span>予算を配る。', en: '' },
    { ja: 'ルールを繰り返し使うと、割引利益の最適値との差は 19.2% から 0.95% まで縮んだ（シミュレーション）。', en: '' },
    { ja: 'Bayer では総額を変えずに、5年間の割引利益が 55% 増えると推計された。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: grid of units =====
    var g1 = S.g[0], R = rng0();
    T(g1, 80, 100, '製品 × 施策（国ごとに）', { 'font-size': 15, fill: C.muted });
    S.c1 = [];
    for (var i = 0; i < 6; i++) for (var j = 0; j < 12; j++) {
      S.c1.push(el('rect', { x: 80 + j * 44, y: 120 + i * 44, width: 38, height: 38, rx: 4, fill: C.gray, 'fill-opacity': 0.4 + 0.6 * R() }, g1));
    }
    T(g1, 80, 418, '施策：MR の訪問、印刷広告など6種類', { 'font-size': 15, fill: C.ink });
    S.p1 = TZ.panel(g1, PX, 140, '配分の単位', C.ink, [['36 製品 × 欧州 5 か国', 15], ['× 6 種類の施策', 15], null, ['毎年、総額 R を', 15, C.muted], ['ユニットに分ける', 15, C.muted]]);
    TZ.note(g1, '模式図（マスの数と濃さは説明用）');

    // ===== scene 2: numerical optimum =====
    var g2 = S.g[1];
    var items = ['持ち越し（ストックの減衰）', '製品の成長の曲線', '5年間の割引利益', '予算の制約'];
    S.r2 = items.map(function (s, k) {
      var g = el('g', {}, g2), y = 130 + k * 62;
      el('rect', { x: 80, y: y - 30, width: 300, height: 46, rx: 10, fill: '#fff', stroke: C.ink, 'stroke-width': 1.4 }, g);
      T(g, 96, y, s, { 'font-size': 16, fill: C.ink });
      return g;
    });
    S.o2 = el('g', {}, g2);
    el('path', { d: 'M395 210 L455 260 L395 310', fill: 'none', stroke: C.a, 'stroke-width': 3 }, S.o2);
    el('rect', { x: 470, y: 225, width: 160, height: 70, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, S.o2);
    T(S.o2, 550, 255, '数値計算で', { 'font-size': 16, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(S.o2, 550, 280, '最適解', { 'font-size': 16, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, PX, 140, '説明しにくい', C.a, [['なぜその配分かを', 15], ['経営者に示せない', 15], null, ['Little（1970）：', 15, C.muted], ['単純さが大事', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: the rule =====
    var g3 = S.g[2];
    var F = [['利益率', 'd'], ['前年の売上', ''], ['成長の見込み', 'ρ'], ['長期の効果', 'ε/(r+1−γ)']];
    S.f3 = F.map(function (f, k) {
      var g = el('g', {}, g3), x = 80 + k * 140;
      el('rect', { x: x, y: 170, width: 120, height: 84, rx: 12, fill: C.bsoft }, g);
      T(g, x + 60, 205, f[0], { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
      if (f[1]) T(g, x + 60, 235, f[1], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      if (k < 3) T(g, x + 130, 220, '×', { 'font-size': 20, fill: C.ink, 'text-anchor': 'middle' });
      return g;
    });
    S.q3 = T(g3, 80, 320, '→ 重み w。予算 ＝ R × w ÷（全ユニットの w の和）', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 140, '比例配分のルール', C.b, [['Excel で計算できる', 15], null, ['配分し直して', 15, C.muted], ['重みを更新し、', 15, C.muted], ['繰り返し使う', 15, C.muted]]);
    TZ.note(g3, '模式図（式は論文の Eq. 9 の要素）');

    // ===== scene 4: closeness to optimum =====
    var g4 = S.g[3];
    T(g4, 70, 70, '割引利益の最適値からの差（4製品・16条件のシミュレーション）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.bars = TZ.pairs(g4, { x0: 290, x1: 610, v0: 0, v1: 20, y0: 130, rowH: 64, t0: 24.8, dt: 0.8, ticks: [0, 5, 10, 15, 20], fmt: function (v) { return v + '%'; },
      rows: [{ label: '初めの単純な配分', a: 19.2, la: '19.2%' }, { label: 'ルールを1回使う', b: 4.3, lb: '4.3%' }, { label: '繰り返し使う', b: 0.95, lb: '0.95%' }] });
    S.p4 = TZ.panel(g4, PX, 140, '最適に近い', C.b, [['最適な配分との一致', 15], ['47.1% → 90.7%', 15, C.ink, 600]]);
    TZ.note(g4, '投稿版の本文の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['Bayer：5年間の割引利益', '+55%（EUR 493 m）'], ['シミュレーション：最適との差', '0.95%']],
      venue: 'MARKETING SCIENCE 2011 · PRACTICE PRIZE', title: ['Dynamic Marketing Budget Allocation Across', 'Countries, Products, and Marketing Activities'], tsize: 26,
      sub: '国・製品・マーケティング施策にまたがる動的な予算配分', authors: ['M. Fischer, S. Albers, N. Wagner, M. Frie'], url: 'doi.org/10.1287/mksc.1100.0627'
    });
    return S;
  }
  function rng0() { return Teaser.helpers.rng(7); }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.c1.forEach(function (r, i) { r.setAttribute('opacity', seg(t, 0.5 + i * 0.04, 0.9 + i * 0.04)); });
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    S.r2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.6 + i * 0.5, 9.1 + i * 0.5)); });
    S.o2.setAttribute('opacity', seg(t, 10.8, 11.6));
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.8));
    S.f3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.8 + i * 0.7, 17.3 + i * 0.7)); });
    S.q3.setAttribute('opacity', seg(t, 19.8, 20.4));
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.4));
    TZ.renderBars(S.bars, t);
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
