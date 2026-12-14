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
    T(g, 480, 512, o.foot || '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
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
// teaser-scenes.js — Nishimura, Kobayashi & Nakata, Balancing Immediate Revenue and Future Off-Policy
// Evaluation in Coupon Allocation (PRICAI 2024; read as arXiv 2407.11039v3). Explainer by one of the authors.
// Scenes 1-2 are schematics built from the two-policy example in the paper (rho = 0.4 for drawing).
// Scene 4 places the alpha_1 labels of Fig. 2(a) at approximate revenue levels read from the figure.
// Colours: orange = deterministic model-based policy; blue = mixed policy with random exploration.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">スコアがしきい値以上の人にだけ配る方策</span>では、配らない層のログが残らず、新しい方策を評価できない。', en: '' },
    { ja: '<span class="B">ランダム方策を混ぜる</span>と、平均方策の配布確率がすべての層で正になり、BIPS で評価できる。', en: '' },
    { ja: '混合比 α を、<span class="A">収益</span>と <span class="B">OPE の誤差</span>の2目的最適化で決める。', en: '' },
    { ja: 'ランダムの割合 α₁ を下げるほど収益は上がり、OPE の誤差は悪化する。', en: '' },
    { ja: '探索のためにどれだけ収益を手放すかを、データを集める前に数字で選べる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var RHO = 0.4;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: deterministic policy, users on a score axis =====
    var g1 = S.g[0];
    var rnd = H.rng(7), X0 = 90, X1 = 560, Z = 0.55;
    function sx(v) { return X0 + v * (X1 - X0); }
    el('line', { x1: X0, x2: X1, y1: 400, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, X0, 432, '予測スコア 低', { 'font-size': 14, fill: C.muted });
    T(g1, X1, 432, '高', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    el('line', { x1: sx(Z), x2: sx(Z), y1: 120, y2: 410, stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' }, g1);
    T(g1, sx(Z), 110, 'しきい値 z', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    S.u1 = [];
    for (var k = 0; k < 60; k++) {
      var v = rnd(), y = 150 + rnd() * 220;
      S.u1.push({ c: el('circle', { cx: sx(v), cy: y, r: 7, fill: '#fff', stroke: C.hair, 'stroke-width': 1.5 }, g1), hi: v >= Z, k: k });
    }
    S.l1 = T(g1, sx(Z / 2), 140, '配布確率 0', { 'font-size': 17, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, 620, 190, '決定的な方策だけだと', C.a, [['左の層で配ったときの報酬が', 16], ['観測されない', 16], null, ['IPS の重み 1/π が発散し、', 16], ['新しい方策を OPE できない', 16, C.a, 600]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: mixture probabilities with moving alpha =====
    var g2 = S.g[1];
    var BY = 420, BH = 260;
    T(g2, 90, 110, 'クーポンを配る確率（平均方策）', { 'font-size': 16, fill: C.muted });
    el('line', { x1: 80, x2: 560, y1: BY, y2: BY, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    S.bar2 = [[130, 'スコア ≥ z'], [370, 'スコア < z']].map(function (b) {
      T(g2, b[0] + 60, BY + 28, b[1], { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      var rb = el('rect', { x: b[0], y: BY, width: 120, height: 0, fill: C.b }, g2);
      var ra = el('rect', { x: b[0], y: BY, width: 120, height: 0, fill: C.a }, g2);
      var tx = el('text', { x: b[0] + 60, y: BY - 10, 'font-size': 16, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g2);
      return { b: rb, a: ra, t: tx };
    });
    S.al2 = el('text', { x: 640, y: 200, 'font-size': 26, 'font-weight': 650, fill: C.b }, g2);
    S.p2 = TZ.panel(g2, 640, 250, '', C.b, [['青：ランダム方策 π₁ からの寄与', 15, C.b], ['橙：モデル方策 π₂ からの寄与', 15, C.a], null, ['α₁ = 0.5 なら', 15], ['0.5(ρ + 1) と 0.5ρ', 17, C.ink, 650]]);
    TZ.note(g2, '模式図（ρ = 0.4）');

    // ===== scene 3: formulation =====
    var g3 = S.g[2];
    S.f3 = [
      [150, 'min  F(α) = ( −f ʳ(α),  f ᵉ(α) )', 30, C.ink, 650],
      [205, 's.t.  Σᵢ αᵢ = 1,  α ∈ [0, 1]ᴷ', 22, C.muted, 400],
      [290, 'f ʳ(α)：混合方策の期待収益（最大化）', 20, C.a, 600],
      [340, 'f ᵉ(α)：BIPS による将来の OPE の誤差（最小化）', 20, C.b, 600],
      [420, '既存の方策の混合比だけを、データを集める前に決める', 18, C.ink, 400]
    ].map(function (r) { return T(g3, 480, r[0], r[1], { 'font-size': r[2], fill: r[3], 'font-weight': r[4], 'text-anchor': 'middle' }); });
    TZ.note(g3, '論文の定式化');

    // ===== scene 4: Pareto frontier (schematic, labels from Fig. 2a) =====
    var g4 = S.g[3];
    var PX0 = 120, PX1 = 600, PY0 = 430, PY1 = 120;
    el('line', { x1: PX0, x2: PX1, y1: PY0, y2: PY0, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: PX0, x2: PX0, y1: PY0, y2: PY1, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    T(g4, PX1, PY0 + 30, 'OPE の誤差（対数）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g4, PX0 - 10, PY1 - 16, '収益', { 'font-size': 15, fill: C.muted });
    function ry(r) { return PY0 - (r - 0.56) / 0.08 * (PY0 - PY1); }
    T(g4, PX0 - 8, ry(0.58) + 5, '0.58', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    T(g4, PX0 - 8, ry(0.62) + 5, '0.62', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    var pts = [[0.37, 0.58, 0.08], [0.16, 0.60, 0.28], [0.07, 0.62, 0.5], [0.01, 0.63, 0.8]];
    var d = '';
    pts.forEach(function (p, i) { d += (i ? 'L' : 'M') + (PX0 + p[2] * (PX1 - PX0)).toFixed(1) + ' ' + ry(p[1]).toFixed(1); });
    S.c4 = el('path', { d: d, fill: 'none', stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': 600, 'stroke-dashoffset': 600 }, g4);
    S.pt4 = pts.map(function (p) {
      var g = el('g', {}, g4), x = PX0 + p[2] * (PX1 - PX0), y = ry(p[1]);
      el('circle', { cx: x, cy: y, r: 9, fill: C.b }, g);
      T(g, x + 4, y - 16, 'α₁ = ' + p[0], { 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
      return g;
    });
    S.p4 = TZ.panel(g4, 660, 180, '', C.b, [['ランダムを減らす', 16], ['収益は上がる', 16, C.a, 600], ['OPE の誤差は増える', 16, C.b, 600], null, ['評価方策が収集方策と', 15, C.muted], ['逆向きだと誤差の悪化が大きい', 15, C.muted]]);
    TZ.note(g4, '模式図（α₁ のラベルと収益は論文の図 2(a) からの概数、横位置は定性的）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['決める変数', '方策の混合比 α'], ['目的', '収益と OPE 誤差の2目的']],
      venue: 'PRICAI 2024', title: ['Balancing Immediate Revenue and Future', 'Off-Policy Evaluation in Coupon Allocation'], tsize: 27,
      sub: 'クーポン配布における目先の収益と将来のオフ方策評価の両立',
      authors: ['Naoki Nishimura, Ken Kobayashi, Kazuhide Nakata'], url: 'doi.org/10.1007/978-981-96-0125-7_35',
      foot: '著者の一人による解説'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var u = seg(t, 1.0, 3.0);
    S.u1.forEach(function (p) {
      var on = p.hi && u * 60 > p.k;
      p.c.setAttribute('fill', on ? C.a : '#fff');
      p.c.setAttribute('stroke', on ? C.a : C.hair);
    });
    S.l1.setAttribute('opacity', seg(t, 3.2, 3.8));
    S.p1.setAttribute('opacity', seg(t, 4.2, 5.0));
    // alpha_1 goes 0 -> 0.5
    var a1 = 0.5 * seg(t, 10.0, 13.5);
    [[a1 * RHO, 1 - a1], [a1 * RHO, 0]].forEach(function (pr, i) {
      var b = S.bar2[i], hb = pr[0] * 260, ha = pr[1] * 260;
      b.b.setAttribute('y', 420 - hb); b.b.setAttribute('height', hb);
      b.a.setAttribute('y', 420 - hb - ha); b.a.setAttribute('height', ha);
      b.t.setAttribute('y', 420 - hb - ha - 10);
      b.t.textContent = (pr[0] + pr[1]).toFixed(2);
      b.t.setAttribute('fill', pr[0] + pr[1] < 0.005 ? C.a : C.ink);
    });
    S.al2.textContent = 'α₁ = ' + a1.toFixed(2);
    S.p2.setAttribute('opacity', seg(t, 13.6, 14.4));
    S.f3.forEach(function (x, i) { x.setAttribute('opacity', seg(t, 16.8 + i * 0.9, 17.4 + i * 0.9)); });
    S.c4.setAttribute('stroke-dashoffset', 600 * (1 - seg(t, 25.0, 27.5)));
    S.pt4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 25.0 + i * 0.7, 25.6 + i * 0.7)); });
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
