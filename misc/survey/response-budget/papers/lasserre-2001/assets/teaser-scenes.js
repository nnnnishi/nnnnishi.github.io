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
// teaser-scenes.js — Lasserre, Global Optimization with Polynomials and the Problem of Moments
// (SIAM J. Optim. 11(3), 2001). Unofficial explainer.
// Scenes 1–3 are schematics (labelled 模式図). Scene 4 uses values printed in Section 4:
// Floudas–Pardalos problem 3.4 (order 3: -4.0685, order 4: -4) and Example 3 (relaxation Q: -33.157352; with the unit ball, order 3 gives p* = -1/27).
// Colours: orange = the nonconvex polynomial problem; blue = moment/SDP relaxations and their lower bounds.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '多項式の最小化は<span class="A">非凸</span>で、局所的な解法は大域的な最小値を保証しない。', en: '' },
    { ja: '点の代わりに確率測度を選べば、目的関数はモーメントについて線形になる。', en: '' },
    { ja: 'モーメント行列が半正定値という条件だけを課した <span class="B">SDP</span> は、最小値の下界を与える。', en: '' },
    { ja: '緩和の次数を上げると下界は大きくなり、試験問題 3.4 では 4 次で最小値 −4 に達した。', en: '' },
    { ja: '多項式の大域的な最小化を、モーメントの SDP の列で近似する方法を与えた研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  function q(u) { return 0.18 * Math.pow(u, 4) - 0.1 * Math.pow(u, 3) - 1.1 * u * u + 0.35 * u + 1.6; }
  var X0 = 90, X1 = 600, YB = 400, U0 = -2.6, U1 = 2.9;
  function px(u) { return X0 + (u - U0) / (U1 - U0) * (X1 - X0); }
  function py(v) { return YB - v * 70; }
  function curve(g, col) {
    var d = '';
    for (var i = 0; i <= 220; i++) { var u = U0 + (U1 - U0) * i / 220, v = q(u); if (v > 4.3) continue; d += (d ? 'L' : 'M') + px(u).toFixed(1) + ' ' + py(v).toFixed(1); }
    return el('path', { d: d, fill: 'none', stroke: col, 'stroke-width': 3 }, g);
  }
  // global and local minimiser of q (numerical)
  function argmin(a, b) { var best = a; for (var i = 0; i <= 4000; i++) { var u = a + (b - a) * i / 4000; if (q(u) < q(best)) best = u; } return best; }
  var UG = argmin(-2.6, 0), UL = argmin(0.5, 2.9);

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    curve(g1, C.a);
    S.d1 = el('circle', { cx: px(2.6), cy: py(q(2.6)), r: 8, fill: C.a }, g1);
    S.l1 = T(g1, px(UL), py(q(UL)) + 34, '局所解で止まる', { 'font-size': 16, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.gm = T(g1, px(UG), py(q(UG)) + 34, '大域的な最小値', { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' });
    T(g1, 90, 70, 'min <tspan class="mi">p</tspan>(<tspan class="mi">x</tspan>)  s.t.  <tspan class="mi">g</tspan>ᵢ(<tspan class="mi">x</tspan>) ≥ 0', { 'font-size': 20, fill: C.ink });
    S.p1 = TZ.panel(g1, PX, 140, '非凸な多項式', C.a, [['4 次でも NP 困難', 15], ['（制約なしの場合も）', 15, C.muted], null, ['下り坂をたどる解法は', 15, C.muted], ['局所解で止まりうる', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: point -> measure =====
    var g2 = S.g[1];
    curve(g2, C.gray);
    S.m2 = el('g', {}, g2);
    [-1.8, -1.2, -0.5, 0.4, 1.3, 2.1].forEach(function (u, i) {
      var h = [30, 55, 40, 25, 50, 35][i];
      el('rect', { x: px(u) - 9, y: YB + 40 - h, width: 18, height: h, rx: 3, fill: C.b, 'fill-opacity': 0.55 }, S.m2);
    });
    el('line', { x1: X0, x2: X1, y1: YB + 40, y2: YB + 40, stroke: C.ink, 'stroke-width': 1.2 }, S.m2);
    T(S.m2, X0, YB + 70, '確率測度 μ（点の代わりに分布を選ぶ）', { 'font-size': 15, fill: C.b });
    T(g2, 90, 70, '∫ <tspan class="mi">p</tspan> dμ = Σ <tspan class="mi">p</tspan><tspan font-size="13">α</tspan> <tspan class="mi">y</tspan><tspan font-size="13">α</tspan> ,   <tspan class="mi">y</tspan><tspan font-size="13">α</tspan> = ∫ <tspan class="mi">x</tspan><tspan font-size="13">α</tspan> dμ', { 'font-size': 20, fill: C.ink });
    S.p2 = TZ.panel(g2, PX, 140, '測度の上の問題', C.b, [['最小値は元の問題と同じ', 15], ['（命題 2.1）', 15, C.muted], null, ['目的関数はモーメント', 15], ['<tspan class="mi">y</tspan> について線形', 15]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: moment matrix grows with N =====
    var g3 = S.g[2];
    S.r3 = [2, 3, 4].map(function (n, i) {
      var g = el('g', {}, g3), x = 90 + i * 175, sz = 26;
      for (var r = 0; r < n + 1; r++) for (var c = 0; c < n + 1; c++)
        el('rect', { x: x + c * sz, y: 140 + r * sz, width: sz - 3, height: sz - 3, rx: 3, fill: C.bsoft, stroke: C.b, 'stroke-width': 1 }, g);
      T(g, x, 140 + (n + 1) * sz + 30, '<tspan class="mi">M</tspan>' + '<tspan font-size="13">' + (n - 1) + '</tspan>(<tspan class="mi">y</tspan>) ⪰ 0', { 'font-size': 18, 'font-weight': 650, fill: C.b });
      return g;
    });
    S.q3 = T(g3, 90, 450, '次数 <tspan class="mi">N</tspan> を上げるほど行列は大きく、条件は強くなる', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(g3, 90, 90, '測度のモーメントである ⇒ モーメント行列・局所化行列が半正定値', { 'font-size': 17, fill: C.ink });
    S.p3 = TZ.panel(g3, PX, 140, 'SDP 緩和', C.b, [['必要条件だけを課すので', 15], ['最適値は最小値の下界', 15], null, ['双対は <tspan class="mi">p</tspan> − γ を', 15, C.muted], ['SOS で表す問題', 15, C.muted]]);
    TZ.note(g3, '模式図（行列の大きさは単項式の数で決まる）');

    // ===== scene 4: bounds rising with the order =====
    var g4 = S.g[3];
    function ladder(y, label, lo, hi, opt, steps, t0) {
      var x0 = 120, x1 = 590, sc = function (v) { return x0 + (v - lo) / (hi - lo) * (x1 - x0); };
      T(g4, x0, y - 40, label, { 'font-size': 16, 'font-weight': 650, fill: C.ink });
      el('line', { x1: x0, x2: x1, y1: y, y2: y, stroke: C.ink, 'stroke-width': 1.5 }, g4);
      el('line', { x1: sc(opt), x2: sc(opt), y1: y - 18, y2: y + 18, stroke: C.a, 'stroke-width': 3 }, g4);
      T(g4, sc(opt), y + 40, '最小値 ' + (opt === -4 ? '−4' : '−1/27'), { 'font-size': 15, fill: C.a, 'text-anchor': 'middle' });
      return steps.map(function (s, i) {
        var g = el('g', {}, g4);
        el('circle', { cx: sc(s[1]), cy: y, r: 8, fill: C.b }, g);
        T(g, sc(s[1]) + (s[3] || 0), y - 26, s[0] + '：' + s[2], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
        return { g: g, t0: t0 + i * 1.2 };
      });
    }
    S.b4 = ladder(170, 'Floudas・Pardalos の問題 3.4', -4.12, -3.96, -4, [['3 次', -4.0685, '−4.0685', 0], ['4 次', -4, '−4', 0]], 24.8)
      .concat(ladder(370, '例 3（p* = −1/27）', -36, 3, -1 / 27, [['緩和 Q', -33.157352, '−33.157352', 0], ['球を加えた 3 次', -1 / 27, '−1/27', -50]], 26.6));
    S.p4 = TZ.panel(g4, PX, 140, '次数を上げると', C.b, [['下界が大きくなり', 15], ['最小値に達する', 15], null, ['2.2・2.6・2.9・3.3 は', 15, C.muted], ['2 次の緩和で最適値', 15, C.muted]]);
    TZ.note(g4, '論文 4 節の本文の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['緩和の値', '最小値に単調に収束'], ['試験問題の多く', '2 次の緩和で最適値']],
      venue: 'SIAM JOURNAL ON OPTIMIZATION 2001', title: ['Global Optimization with Polynomials', 'and the Problem of Moments'], tsize: 28,
      sub: '多項式による大域的最適化とモーメント問題', authors: ['J. B. Lasserre'], url: 'doi.org/10.1137/S1052623400366802'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var k = H.ease(seg(t, 1.0, 3.4)), u = 2.6 + (UL - 2.6) * k;
    S.d1.setAttribute('cx', px(u)); S.d1.setAttribute('cy', py(q(u)));
    S.l1.setAttribute('opacity', seg(t, 3.4, 4.0));
    S.gm.setAttribute('opacity', seg(t, 4.2, 4.8));
    S.p1.setAttribute('opacity', seg(t, 4.8, 5.6));
    S.m2.setAttribute('opacity', seg(t, 9.0, 9.8));
    S.p2.setAttribute('opacity', seg(t, 11.0, 11.8));
    S.r3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.8 + i * 0.9, 17.4 + i * 0.9)); });
    S.q3.setAttribute('opacity', seg(t, 19.8, 20.6));
    S.p3.setAttribute('opacity', seg(t, 19.0, 19.8));
    S.b4.forEach(function (b) { b.g.setAttribute('opacity', seg(t, b.t0, b.t0 + 0.6)); });
    S.p4.setAttribute('opacity', seg(t, 29.0, 29.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
