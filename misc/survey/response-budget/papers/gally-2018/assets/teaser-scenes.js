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
// teaser-scenes.js — Gally, Pfetsch, Ulbrich, A Framework for Solving Mixed-Integer Semidefinite Programs
// (Optim. Methods Softw. 2018; numbers from the 2016 optimization-online preprint). Unofficial explainer.
// Scenes 1–3 are schematics (labelled 模式図). Scene 4 uses Table 7 of the preprint (instances solved out of 194).
// Colours: orange = integrality and fragile relaxations; blue = SDP-based branch-and-bound and its components.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'SDP に<span class="A">整数の条件</span>が加わると、ふつうの SDP のソルバーだけでは解けない。', en: '' },
    { ja: '<span class="B">分枝限定法</span>で、各節点の SDP 緩和を解き、整数でない変数で問題を分ける。', en: '' },
    { ja: '分枝で制約を足しても強双対性が保たれる条件を示し、緩和が解けないときは罰金つきの形に切り替える。', en: '' },
    { ja: '194 問のうち解けた問題は、双対による固定とランダムな丸めで 136 問から 156 問に増えた。', en: '' },
    { ja: '整数変数をもつ SDP を汎用に解く枠組みと、その実装 SCIP-SDP を示した研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: MISDP =====
    var g1 = S.g[0];
    T(g1, 90, 110, 'sup  <tspan class="mi">b</tspan>ᵀ<tspan class="mi">y</tspan>', { 'font-size': 22, fill: C.ink });
    T(g1, 90, 160, 's.t.  <tspan class="mi">C</tspan> − Σ <tspan class="mi">A</tspan>ᵢ <tspan class="mi">y</tspan>ᵢ ⪰ 0', { 'font-size': 22, fill: C.ink });
    T(g1, 90, 210, '        ℓ ≤ <tspan class="mi">y</tspan> ≤ <tspan class="mi">u</tspan>', { 'font-size': 22, fill: C.ink });
    S.i1 = T(g1, 90, 260, '        <tspan class="mi">y</tspan>ᵢ ∈ ℤ  (<tspan class="mi">i</tspan> ∈ <tspan class="mi">I</tspan>)', { 'font-size': 22, 'font-weight': 700, fill: C.a });
    S.a1 = el('g', {}, g1);
    [['頑健な最適化', 0], ['トラスの設計', 1], ['組合せ最適化の緩和', 2]].forEach(function (a) {
      el('rect', { x: 90 + a[1] * 170, y: 330, width: 160, height: 46, rx: 23, fill: '#FCEBDF' }, S.a1);
      T(S.a1, 170 + a[1] * 170, 359, a[0], { 'font-size': 15, fill: C.a, 'text-anchor': 'middle' });
    });
    T(S.a1, 90, 420, '論文が挙げる応用の例', { 'font-size': 14, fill: C.muted });
    S.p1 = TZ.panel(g1, PX, 140, '混合整数 SDP', C.a, [['LMI の制約に', 15], ['整数の条件が加わる', 15], null, ['汎用のソルバーは', 15, C.muted], ['少なかった', 15, C.muted]]);
    TZ.note(g1, '模式図（式はプレプリントの双対の形）');

    // ===== scene 2: branch-and-bound tree =====
    var g2 = S.g[1];
    var nodes = [[340, 110, 'SDP'], [210, 230, 'SDP'], [470, 230, 'SDP'], [140, 350, 'SDP'], [280, 350, '刈る'], [540, 350, '整数解']];
    var edges = [[0, 1, '<tspan class="mi">y</tspan>₁ ≤ 0'], [0, 2, '<tspan class="mi">y</tspan>₁ ≥ 1'], [1, 3, '<tspan class="mi">y</tspan>₂ ≤ 2'], [1, 4, '<tspan class="mi">y</tspan>₂ ≥ 3'], [2, 5, '']];
    S.e2 = edges.map(function (e, i) {
      var g = el('g', {}, g2), a = nodes[e[0]], b = nodes[e[1]];
      el('line', { x1: a[0], y1: a[1] + 22, x2: b[0], y2: b[1] - 22, stroke: C.b, 'stroke-width': 1.8 }, g);
      if (e[2]) T(g, (a[0] + b[0]) / 2 + (b[0] < a[0] ? -14 : 14), (a[1] + b[1]) / 2 + 4, e[2], { 'font-size': 15, fill: C.muted, 'text-anchor': b[0] < a[0] ? 'end' : 'start' });
      return g;
    });
    S.n2 = nodes.map(function (n, i) {
      var g = el('g', {}, g2), w = n[2].length > 3 ? 74 : 62;
      el('rect', { x: n[0] - w / 2, y: n[1] - 22, width: w, height: 44, rx: 10, fill: n[2] === '刈る' ? '#fff' : C.bsoft, stroke: n[2] === '刈る' ? C.gray : C.b, 'stroke-width': 1.6 }, g);
      T(g, n[0], n[1] + 6, n[2], { 'font-size': 15, 'font-weight': 650, fill: n[2] === '刈る' ? C.muted : C.b, 'text-anchor': 'middle' });
      return g;
    });
    S.p2 = TZ.panel(g2, PX, 140, 'SDP 緩和の分枝限定法', C.b, [['整数の条件を外した', 15], ['SDP を内点法で解く', 15], null, ['上界で枝を刈り、', 15, C.muted], ['整数でない変数で分ける', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: strong duality after branching / penalty fallback =====
    var g3 = S.g[2];
    var rows = [
      ['元の緩和：強双対性 ＋ 最適解の集合がコンパクト', 1],
      ['↓ 分枝で線形の制約を1本足す', 2],
      ['強双対性とコンパクト性は保たれる（定理 1・2）', 1],
      ['双対のスレーターの条件が崩れると KKT 点がないことも', 0],
      ['→ 罰金つきの定式化に切り替える（収束しない例もある）', 0]
    ];
    S.r3 = rows.map(function (r, i) {
      var g = el('g', {}, g3), y = 100 + i * 78;
      if (r[1] !== 2) el('rect', { x: 80, y: y, width: 560, height: 50, rx: 8, fill: r[1] ? C.bsoft : '#FCEBDF' }, g);
      T(g, 100, y + 32, r[0], { 'font-size': 16, 'font-weight': r[1] === 2 ? 400 : 650, fill: r[1] === 2 ? C.muted : (r[1] ? C.b : C.a) });
      return g;
    });
    S.p3 = TZ.panel(g3, PX, 140, '緩和を安定に解く', C.ink, [['内点法には強双対性と', 15], ['スレーターの条件が要る', 15], null, ['双対による固定で', 15, C.muted], ['整数変数を減らす', 15, C.muted]]);
    TZ.note(g3, 'プレプリント 5〜7 節をまとめた模式図');

    // ===== scene 4: Table 7 =====
    var g4 = S.g[3];
    T(g4, 70, 76, '1時間以内に解けた問題の数（194 問中。SDPA・infobj。プレプリントの表 7）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.b4 = TZ.pairs(g4, {
      x0: 330, x1: 620, v0: 120, v1: 160, y0: 120, rowH: 64, t0: 24.6, dt: 0.7, ticks: [120, 130, 140, 150, 160],
      rows: [
        { label: '根で潜り', a: 136 },
        { label: '＋双対による固定', a: 144 },
        { label: '潜りなし＋固定', a: 148 },
        { label: '根でランダムな丸め＋固定', a: 149 },
        { label: '10 節点ごとの丸め＋固定', a: 156 }
      ]
    });
    S.b4.forEach(function (b, i) { if (i > 0) { b.rect.setAttribute('fill', C.b); b.lab.setAttribute('fill', C.b); } });
    S.p4 = TZ.panel(g4, PX, 140, '部品の効果', C.b, [['136 → 156 問', 16, C.b, 650], null, ['双対による固定で', 15, C.muted], ['時間は 7〜28% 減', 15, C.muted], ['（横軸は 120 から）', 14, C.muted]]);
    TZ.note(g4, 'プレプリントの表 7 の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['解けた問題（194 問中）', '136 → 156'], ['実装', 'SCIP-SDP（ソース公開）']],
      venue: 'OPTIMIZATION METHODS AND SOFTWARE 2018', title: ['A Framework for Solving', 'Mixed-Integer Semidefinite Programs'], tsize: 30,
      sub: '混合整数半正定値計画を解くための枠組み', authors: ['T. Gally, M. E. Pfetsch, S. Ulbrich'], url: 'doi.org/10.1080/10556788.2017.1322081'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.i1.setAttribute('opacity', seg(t, 1.6, 2.4));
    S.a1.setAttribute('opacity', seg(t, 3.4, 4.2));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    S.n2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.6 + i * 0.6, 9.1 + i * 0.6)); });
    S.e2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 9.0 + i * 0.6, 9.5 + i * 0.6)); });
    S.p2.setAttribute('opacity', seg(t, 12.4, 13.2));
    S.r3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.6 + i * 0.8, 17.2 + i * 0.8)); });
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.4));
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 28.6, 29.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
