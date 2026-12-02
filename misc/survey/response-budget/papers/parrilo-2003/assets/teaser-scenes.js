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
// teaser-scenes.js — Parrilo, Semidefinite Programming Relaxations for Semialgebraic Problems
// (Math. Program. Ser. B 96, 2003). Unofficial explainer.
// Scene 1 is a schematic. Scene 2 uses Example 3.5, scene 3 summarises Theorem 5.1 and Table 6.1,
// scene 4 uses Example 7.1 (gamma* ~ -1.03162845) — the curve drawn is F(x, y*) along y = -0.7126564, computed from the
// polynomial printed in the paper.
// Colours: orange = the hard question (nonnegativity / emptiness); blue = SDP certificate (SOS / Positivstellensatz).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '多項式がすべての点で非負かの判定は、次数 4 以上で <span class="A">NP 困難</span>である。', en: '' },
    { ja: '<span class="B">二乗和（SOS）</span>で書けるかは、グラム行列が半正定値かという SDP で判定できる。', en: '' },
    { ja: '制約があるときは「解がない」ことの証明を、次数を決めて SDP で探し、次数を上げて強める。', en: '' },
    { ja: '例 7.1 の 6 次の多項式では、SOS の下界 −1.03162845 が大域的な最小値に一致した。', en: '' },
    { ja: '非負性の判定を、二乗和の証明を SDP で探す問題に置き換えた研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  function F71(x, y) { return 4 * x * x - 2.1 * Math.pow(x, 4) + Math.pow(x, 6) / 3 + x * y - 4 * y * y + 4 * Math.pow(y, 4); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: is F >= 0 everywhere? (schematic curve) =====
    var g1 = S.g[0];
    var x0 = 90, x1 = 600, yz = 380;
    el('line', { x1: x0, x2: x1, y1: yz, y2: yz, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, x1 + 6, yz + 5, '0', { 'font-size': 15, fill: C.muted });
    var d = '';
    for (var i = 0; i <= 200; i++) {
      var u = -2.0 + 4.0 * i / 200, v = 0.35 * Math.pow(u, 4) - 1.2 * u * u + 0.25 * u + 1.18;
      d += (i ? 'L' : 'M') + (x0 + (u + 2.0) / 4.0 * (x1 - x0)).toFixed(1) + ' ' + (yz - v * 90).toFixed(1);
    }
    S.c1 = el('path', { d: d, fill: 'none', stroke: C.a, 'stroke-width': 3 }, g1);
    S.q1 = T(g1, 345, 450, 'ここで 0 を下回らないか？（すべての点で確かめるのは難しい）', { 'font-size': 16, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(g1, 90, 70, '<tspan class="mi">F</tspan>(<tspan class="mi">x</tspan>) ≥ 0  for all <tspan class="mi">x</tspan> ?', { 'font-size': 20, fill: C.ink });
    S.p1 = TZ.panel(g1, PX, 140, '非負性の判定', C.a, [['次数 4 以上で NP 困難', 15], ['（論文 2.1 節）', 15, C.muted], null, ['効率よく確かめられる', 15, C.muted], ['十分条件がほしい', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: Gram matrix and Example 3.5 =====
    var g2 = S.g[1];
    T(g2, 70, 100, '<tspan class="mi">F</tspan> = 2<tspan class="mi">x</tspan>⁴ + 2<tspan class="mi">x</tspan>³<tspan class="mi">y</tspan> − <tspan class="mi">x</tspan>²<tspan class="mi">y</tspan>² + 5<tspan class="mi">y</tspan>⁴', { 'font-size': 22, fill: C.ink });
    S.m2 = el('g', {}, g2);
    T(S.m2, 70, 170, '= <tspan class="mi">z</tspan>ᵀ <tspan class="mi">Q z</tspan>,   <tspan class="mi">z</tspan> = (<tspan class="mi">x</tspan>², <tspan class="mi">y</tspan>², <tspan class="mi">xy</tspan>)ᵀ', { 'font-size': 20, fill: C.ink });
    // 3x3 grid schematic for Q
    for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++)
      el('rect', { x: 110 + c * 52, y: 205 + r * 52, width: 46, height: 46, rx: 6, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.2 }, S.m2);
    T(S.m2, 290, 290, '<tspan class="mi">Q</tspan> ⪰ 0 を SDP で探す', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    S.r2 = T(g2, 70, 410, '= ½ (2<tspan class="mi">x</tspan>² − 3<tspan class="mi">y</tspan>² + <tspan class="mi">xy</tspan>)² + ½ (<tspan class="mi">y</tspan>² + 3<tspan class="mi">xy</tspan>)²', { 'font-size': 22, 'font-weight': 650, fill: C.b });
    S.p2 = TZ.panel(g2, PX, 140, 'SOS 分解', C.b, [['<tspan class="mi">Q</tspan> を分解すると', 15], ['二乗の和が出てくる', 15], null, ['→ <tspan class="mi">F</tspan> ≥ 0 の証明', 15, C.b, 650], ['（論文の例 3.5）', 15, C.muted]]);
    TZ.note(g2, '論文の例 3.5（行列の升目は模式図）');

    // ===== scene 3: Positivstellensatz hierarchy =====
    var g3 = S.g[2];
    T(g3, 70, 90, '集合 { <tspan class="mi">x</tspan> : <tspan class="mi">f</tspan>ᵢ ≥ 0, <tspan class="mi">h</tspan>ⱼ = 0 } が空 ⇔  <tspan class="mi">f</tspan> + <tspan class="mi">g</tspan>² + <tspan class="mi">h</tspan> = 0', { 'font-size': 18, fill: C.ink });
    var steps = [['次数の上限 2', 300], ['次数の上限 4', 380], ['次数の上限 6', 460]];
    S.s3 = steps.map(function (st, i) {
      var g = el('g', {}, g3), y = 150 + i * 95;
      el('rect', { x: 90, y: y, width: st[1], height: 56, rx: 8, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.4 }, g);
      T(g, 108, y + 35, st[0] + '：証明を SDP で探す', { 'font-size': 16, 'font-weight': 650, fill: C.b });
      return g;
    });
    S.q3 = T(g3, 90, 470, '次数を十分に上げれば SDP は実行可能になる（定理 5.1）', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 140, '緩和の階層', C.b, [['次数を上げるほど', 15], ['強い証明が探せる', 15], null, ['グラム行列の大きさ（表 6.1）', 14, C.muted], ['3 変数 10 次：56×56', 14, C.muted], ['15 変数 4 次：136×136', 14, C.muted]]);
    TZ.note(g3, '模式図（帯の長さは次数の上限を表すだけ）');

    // ===== scene 4: Example 7.1 =====
    var g4 = S.g[3];
    var ys = -0.7126564, gx0 = 100, gx1 = 600, gy = function (v) { return 300 - v * 60; };
    el('line', { x1: gx0, x2: gx1, y1: gy(0), y2: gy(0), stroke: C.hair, 'stroke-width': 1 }, g4);
    T(g4, gx1 + 6, gy(0) + 5, '0', { 'font-size': 14, fill: C.muted });
    var dd = '';
    for (var k = 0; k <= 240; k++) {
      var xx = -2 + 4 * k / 240, vv = F71(xx, ys);
      if (vv > 2.6) continue;
      dd += (dd ? 'L' : 'M') + (gx0 + (xx + 2) / 4 * (gx1 - gx0)).toFixed(1) + ' ' + gy(vv).toFixed(1);
    }
    S.c4 = el('path', { d: dd, fill: 'none', stroke: C.ink, 'stroke-width': 2.2 }, g4);
    S.l4 = el('line', { x1: gx0, x2: gx1, y1: gy(-1.03162845), y2: gy(-1.03162845), stroke: C.b, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, g4);
    S.t4 = T(g4, gx0, gy(-1.03162845) + 28, 'SOS の下界 γ* ≈ −1.03162845', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(g4, 90, 66, '<tspan class="mi">F</tspan> = 4<tspan class="mi">x</tspan>² − 2.1<tspan class="mi">x</tspan>⁴ + <tspan class="mi">x</tspan>⁶/3 + <tspan class="mi">xy</tspan> − 4<tspan class="mi">y</tspan>² + 4<tspan class="mi">y</tspan>⁴', { 'font-size': 18, fill: C.ink });
    T(g4, 90, 94, '（曲線は <tspan class="mi">y</tspan> = −0.7126564 での断面）', { 'font-size': 14, fill: C.muted });
    S.p4 = TZ.panel(g4, PX, 140, '下界が鋭い', C.b, [['下界が大域的な', 15], ['最小値に一致した', 15], null, ['ただしモツキンの例', 15, C.muted], ['（例 7.2）では差が残る', 15, C.muted]]);
    TZ.note(g4, '論文の例 7.1 の多項式から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['SOS の判定', 'SDP の実行可能性'], ['Positivstellensatz', '次数ごとの SDP の階層']],
      venue: 'MATHEMATICAL PROGRAMMING, SER. B 2003', title: ['Semidefinite Programming Relaxations', 'for Semialgebraic Problems'], tsize: 28,
      sub: '半代数的な問題に対する半正定値計画緩和', authors: ['P. A. Parrilo'], url: 'doi.org/10.1007/s10107-003-0387-5'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.c1.setAttribute('opacity', seg(t, 0.6, 1.6));
    S.q1.setAttribute('opacity', seg(t, 2.4, 3.2));
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    S.m2.setAttribute('opacity', seg(t, 9.0, 9.8));
    S.r2.setAttribute('opacity', seg(t, 11.0, 11.8));
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.8));
    S.s3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 17.0 + i * 0.9, 17.6 + i * 0.9)); });
    S.q3.setAttribute('opacity', seg(t, 20.0, 20.8));
    S.p3.setAttribute('opacity', seg(t, 19.0, 19.8));
    S.c4.setAttribute('opacity', seg(t, 24.6, 25.4));
    S.l4.setAttribute('opacity', seg(t, 26.2, 27.0));
    S.t4.setAttribute('opacity', seg(t, 26.6, 27.4));
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
