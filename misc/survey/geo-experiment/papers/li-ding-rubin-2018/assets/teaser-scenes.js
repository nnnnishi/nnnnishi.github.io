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
// teaser-scenes.js — Li, Ding & Rubin, Asymptotic Theory of Rerandomization in Treatment-Control
// Experiments (PNAS 2018; read as arXiv v4). Unofficial explainer.
// Scene 1: schematic of ReM acceptance region for K = 2 standardized covariate differences.
// Scenes 2-3: densities computed here from Theorem 1 / Proposition 3 (L_{K,a} = chi_{K,a} * U_K,
//   U_3 ~ Unif(-1,1)), with K = 3 and R^2 = 0.6 as in the paper's Figure 2b; a from P(chi2_3 <= a) = p_a.
// Scene 4: effective sample size gains stated in the text of Section 6 (about 24% and 80%).
// Colours: orange = complete randomisation / Neyman analysis; blue = rerandomisation theory.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '再ランダム化は、共変量の差の <span class="B">Mahalanobis 距離が閾値以下</span>になるまで割当を引き直す。', en: '' },
    { ja: '推定量の誤差は<span class="A">正規の部分</span>と、共変量で説明され<span class="B">切断される部分</span>の和になる。', en: '' },
    { ja: '受理確率を小さくするほど分布は狭くなるが、狭まり方は次第に鈍る（K = 3、R² = 0.6）。', en: '' },
    { ja: '教育データを模した例では、完全ランダム化で同じ精度を得るには<span class="B">標本が約 24%〜80% 多く要る</span>。', en: '' },
    { ja: '再ランダム化した実験に、正しい分散と信頼区間を与える。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];

  // ---- numerics: density of Q = s1*eps + s2*L_{3,a} on a grid ----
  var GX = [], NG = 241, XL = -4, XR = 4, DX = (XR - XL) / (NG - 1);
  for (var i = 0; i < NG; i++) GX.push(XL + i * DX);
  function phi(x) { return Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI); }
  function densL(a) {            // density of L_{3,a} on GX (a = Infinity -> standard normal)
    if (!isFinite(a)) return GX.map(phi);
    var ra = Math.sqrt(a), NR = 400, dr = ra / NR, g = [], Z = 0;
    for (var k = 0; k < NR; k++) { var r = (k + 0.5) * dr, v = r * r * Math.exp(-r * r / 2); g.push(v); Z += v * dr; }
    return GX.map(function (l) {
      var s = 0, al = Math.abs(l);
      if (al >= ra) return 0;
      for (var k = 0; k < NR; k++) { var r = (k + 0.5) * dr; if (r > al) s += g[k] / Z / (2 * r) * dr; }
      return s;
    });
  }
  function scaleDens(f, s) {     // density of s*X given density f of X on GX
    return GX.map(function (x) {
      var u = x / s, j = (u - XL) / DX, j0 = Math.floor(j);
      if (j0 < 0 || j0 >= NG - 1) return 0;
      return (f[j0] * (1 - (j - j0)) + f[j0 + 1] * (j - j0)) / s;
    });
  }
  function conv(f, g) {
    var out = [];
    for (var i = 0; i < NG; i++) {
      var s = 0;
      for (var j = 0; j < NG; j++) { var k = i - j + (NG - 1) / 2; if (k >= 0 && k < NG) s += f[j] * g[k] * DX; }
      out.push(s);
    }
    return out;
  }
  var R2 = 0.6, S1 = Math.sqrt(1 - R2), S2 = Math.sqrt(R2);
  function densQ(a) {
    if (!isFinite(a)) return GX.map(phi);
    var e = scaleDens(GX.map(phi), S1);
    var l = densL(a);
    return conv(e, scaleDens(l, S2));
  }
  function plotDens(g, f, x0, x1, y0, h, ymax, col, w) {
    var d = '';
    GX.forEach(function (x, i) {
      var px = x0 + (x - XL) / (XR - XL) * (x1 - x0), py = y0 - Math.min(f[i] / ymax, 1.05) * h;
      d += (i ? 'L' : 'M') + px.toFixed(1) + ' ' + py.toFixed(1);
    });
    return el('path', { d: d, fill: 'none', stroke: col, 'stroke-width': w || 3, 'stroke-linejoin': 'round' }, g);
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: acceptance region =====
    var g1 = S.g[0];
    var CX = 300, CY = 290, SC = 70, RA = Math.sqrt(1.386);   // p_a = 0.5 for K = 2, schematic
    el('line', { x1: CX - 220, x2: CX + 220, y1: CY, y2: CY, stroke: C.hair, 'stroke-width': 1.5 }, g1);
    el('line', { x1: CX, x2: CX, y1: CY - 200, y2: CY + 200, stroke: C.hair, 'stroke-width': 1.5 }, g1);
    S.reg1 = el('circle', { cx: CX, cy: CY, r: RA * SC, fill: C.bsoft, stroke: C.b, 'stroke-width': 2.5 }, g1);
    var rnd = H.rng(5), pts = [];
    function nrm() { var u = rnd() || 1e-9, v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
    for (var k = 0; k < 40; k++) {
      var x = nrm(), y = nrm(), ok = x * x + y * y <= RA * RA;
      var c = el('circle', { cx: CX + x * SC, cy: CY - y * SC, r: 6, fill: ok ? C.b : C.gray, opacity: 0 }, g1);
      pts.push(c);
    }
    S.pts1 = pts;
    T(g1, CX + 210, CY + 24, '共変量1 の差', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g1, CX + 8, CY - 186, '共変量2 の差', { 'font-size': 14, fill: C.muted });
    S.p1 = TZ.panel(g1, 600, 170, '再ランダム化（ReM）', C.b, [
      ['① 割当を引く', 16], ['② M ≤ a なら採用', 16, C.b, 600], ['③ そうでなければ引き直す', 16], null,
      ['受理確率 pₐ = P(χ²_K ≤ a)', 15, C.muted], ['青 = 採用、灰 = 捨てる', 15, C.muted]
    ]);
    TZ.note(g1, '模式図（K = 2、標準化した差）');

    // ===== scene 2: decomposition =====
    var g2 = S.g[1];
    var fN = scaleDens(GX.map(phi), S1), fL = scaleDens(densL(0.5844), S2), fQ = densQ(0.5844);
    var boxes = [[60, '√(1−R²) · ε₀', C.a, fN, '正規（変わらない）'], [370, '√R² · L', C.b, fL, '切断（共変量の部分）'], [680, '合計', C.ink, fQ, '再ランダム化の分布']];
    S.b2 = boxes.map(function (b, i) {
      var g = el('g', {}, g2);
      el('rect', { x: b[0], y: 130, width: 240, height: 230, rx: 12, fill: '#fff', stroke: C.hair, 'stroke-width': 1.5 }, g);
      T(g, b[0] + 120, 168, b[1], { 'font-size': 19, 'font-weight': 650, fill: b[2], 'text-anchor': 'middle' });
      plotDens(g, b[3], b[0] + 10, b[0] + 230, 330, 130, i === 1 ? 1.4 : 0.75, b[2], 3);
      el('line', { x1: b[0] + 10, x2: b[0] + 230, y1: 330, y2: 330, stroke: C.hair }, g);
      T(g, b[0] + 120, 392, b[4], { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
      return g;
    });
    S.ops2 = [T(g2, 335, 255, '+', { 'font-size': 34, fill: C.ink, 'text-anchor': 'middle' }), T(g2, 645, 255, '=', { 'font-size': 34, fill: C.ink, 'text-anchor': 'middle' })];
    S.f2 = T(g2, 480, 460, '√n(τ̂ − τ) ≈ √Vττ ( √(1−R²) ε₀ + √R² L_K,a )', { 'font-size': 19, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    TZ.note(g2, '定理1 の分布を解説者が数値計算（K = 3、R² = 0.6、pₐ = 0.1、縦軸は箱ごと）');

    // ===== scene 3: densities by p_a =====
    var g3 = S.g[2];
    var X0 = 100, X1 = 620, Y0 = 440, HH = 300, YM = 0.85;
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    [-4, -2, 0, 2, 4].forEach(function (v) {
      T(g3, X0 + (v - XL) / (XR - XL) * (X1 - X0), Y0 + 22, String(v), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    T(g3, X1, Y0 + 48, '√n(τ̂ − τ) / √Vττ', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    S.c3 = [[Infinity, 'pₐ = 1（完全ランダム化）', C.a], [0.5844, 'pₐ = 0.1', '#5B7FE0'], [0.02430, 'pₐ = 0.001', C.b]].map(function (r, i) {
      var p = plotDens(g3, densQ(r[0]), X0, X1, Y0, HH, YM, r[2], 3.5);
      p.setAttribute('opacity', 0);
      var lab = T(g3, 660, 200 + i * 40, r[1], { 'font-size': 16, 'font-weight': 650, fill: r[2] });
      return { p: p, l: lab };
    });
    S.t3 = TZ.panel(g3, 660, 340, '', C.b, [['pₐ を 0.001 から 0.0001 に', 15, C.muted], ['下げても分散は 5.7% 減るだけ', 15, C.muted]]);
    TZ.note(g3, '定理1 の分布を解説者が数値計算（K = 3、R² = 0.6）');

    // ===== scene 4: effective sample size =====
    var g4 = S.g[3];
    T(g4, 120, 100, '同じ 95% 分位範囲を完全ランダム化で得るのに要る標本の増加', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.bars4 = TZ.pairs(g4, {
      x0: 300, x1: 840, v0: 0, v1: 100, y0: 170, rowH: 100, t0: 25.0, dt: 1.2,
      ticks: [0, 25, 50, 75, 100], fmt: function (v) { return '+' + v + '%'; },
      rows: [
        { label: 'R² ≈ 0.23（実データ相当）', b: 24, lb: '約 +24%' },
        { label: 'R² ≈ 0.5', b: 80, lb: '約 +80%' }
      ]
    });
    T(g4, 120, 440, '処置 118 人・対照 856 人、15 共変量を 3 階層に分けた ReMT', { 'font-size': 15, fill: C.muted });
    TZ.note(g4, '本文の文章による概数（シミュレーション）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['漸近分布', '正規 + 切断正規'], ['実効標本サイズ', '約 +24%（R² ≈ 0.23）']],
      venue: 'PNAS 2018', title: ['Asymptotic Theory of Rerandomization', 'in Treatment-Control Experiments'], tsize: 30,
      sub: '処置・対照の実験における再ランダム化の漸近理論',
      authors: ['Xinran Li, Peng Ding, Donald B. Rubin'], url: 'doi.org/10.1073/pnas.1808191115'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.pts1.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 0.8 + i * 0.08, 1.1 + i * 0.08)); });
    S.reg1.setAttribute('opacity', seg(t, 4.0, 4.8));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    S.b2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.8 + i * 1.2, 9.4 + i * 1.2)); });
    S.ops2[0].setAttribute('opacity', seg(t, 10.0, 10.4));
    S.ops2[1].setAttribute('opacity', seg(t, 11.2, 11.6));
    S.f2.setAttribute('opacity', seg(t, 12.4, 13.2));
    S.c3.forEach(function (c, i) {
      var o = seg(t, 16.8 + i * 1.4, 17.6 + i * 1.4);
      c.p.setAttribute('opacity', o); c.l.setAttribute('opacity', o);
    });
    S.t3.setAttribute('opacity', seg(t, 21.0, 21.8));
    TZ.renderBars(S.bars4, t);
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
