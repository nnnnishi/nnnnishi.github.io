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
// teaser-scenes.js — Zhao, Experimental Design for Causal Inference Through an Optimization Lens
// (INFORMS TutORials in Operations Research 2024; read as arXiv v2). Unofficial explainer.
// All scenes are schematics (labelled 模式図); no numbers from the paper are plotted.
// Colours: blue = designs chosen by optimisation; orange = randomised / worst-case side.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '設計とは、割当ベクトルの上の<span class="B">確率分布 η</span> を選ぶことである。', en: '' },
    { ja: '結果の不確実性の表し方で、<span class="B">決定論的・確率的・頑健</span>の3つの最適化問題に分かれる。', en: '' },
    { ja: '確率的最適化の例：ベースラインで並べて<span class="B">隣どうしを組にし</span>、組の中で無作為に割り当てる。', en: '' },
    { ja: '決定論的最適化の例：処置前の推移が<span class="B">平均に合うように</span>処置と対照の重みを選ぶ合成コントロール設計。', en: '' },
    { ja: '実験計画を、不確実性の仮定ごとの最適化問題として整理する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 650;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: a design is a distribution over assignment vectors =====
    var g1 = S.g[0];
    var VEC = [[1, 1, 0, 0], [1, 0, 1, 0], [1, 0, 0, 1], [0, 1, 1, 0], [0, 1, 0, 1], [0, 0, 1, 1]];
    T(g1, 80, 80, '4 単位、2 単位を処置にする割当ベクトル w', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.v1 = VEC.map(function (v, i) {
      var y = 115 + i * 56, g = el('g', {}, g1);
      v.forEach(function (b, j) {
        el('rect', { x: 80 + j * 44, y: y, width: 36, height: 36, rx: 6, fill: b ? C.b : '#fff', stroke: b ? 'none' : C.hair, 'stroke-width': 1.4 }, g);
      });
      var bar = el('rect', { x: 290, y: y + 8, width: 0, height: 20, fill: C.a }, g1);
      var lab = el('text', { x: 296, y: y + 24, 'font-size': 14, fill: C.a, 'font-weight': 600 }, g1);
      return { g: g, bar: bar, lab: lab };
    });
    T(g1, 290, 105, 'η(w)', { 'font-size': 15, fill: C.muted });
    S.p1 = TZ.panel(g1, PX, 170, '設計 η', C.b, [['η(w) ≥ 0、Σ η(w) = 1', 15], null, ['リスク r(η) = Σ η(w) L(w)', 15, C.ink, 600], ['（L は推定の2乗損失など）', 14, C.muted], null, ['完全ランダム化 = 一様な η', 15], ['決定的な設計 = 1 点に集中', 15]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: three frameworks =====
    var g2 = S.g[1];
    var COLS = [
      ['決定論的', 'min r(η, y)', 'y をモデルで説明', '最適な η は決定的', C.b],
      ['確率的', 'min E_F[ r(η, Y) ]', 'F（分布）が既知', '最適な η は決定的', C.b],
      ['頑健', 'min max_y r(η, y)', 'y の範囲だけ既知', '最適な η はランダム', C.a]
    ];
    S.c2 = COLS.map(function (c, i) {
      var x = 60 + i * 290, g = el('g', {}, g2);
      el('rect', { x: x, y: 110, width: 260, height: 300, rx: 14, fill: c[4] === C.a ? '#FCEBDF' : C.bsoft }, g);
      T(g, x + 130, 160, c[0], { 'font-size': 22, 'font-weight': 650, fill: c[4], 'text-anchor': 'middle' });
      T(g, x + 130, 220, c[1], { 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' });
      T(g, x + 130, 280, c[2], { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
      T(g, x + 130, 360, c[3], { 'font-size': 16, 'font-weight': 600, fill: c[4], 'text-anchor': 'middle' });
      return g;
    });
    TZ.note(g2, '模式図（2〜5節の整理）');

    // ===== scene 3: matched pairs by baseline =====
    var g3 = S.g[2];
    var rnd = H.rng(11), BASE = [];
    for (var k = 0; k < 8; k++) BASE.push(0.15 + 0.8 * rnd());
    var order = BASE.map(function (v, i) { return i; }).sort(function (a, b) { return BASE[b] - BASE[a]; });
    var treat = [];
    for (var p = 0; p < 4; p++) treat.push(rnd() < 0.5 ? 0 : 1);
    S.u3 = BASE.map(function (v, i) {
      var r = order.indexOf(i);
      var bar = el('rect', { x: 0, y: 0, width: 44, height: v * 220, rx: 4, fill: C.gray }, g3);
      return { bar: bar, v: v, i: i, r: r, t: treat[Math.floor(r / 2)] === r % 2 };
    });
    S.pr3 = [0, 1, 2, 3].map(function (p) {
      var x = 70 + p * 2 * 66 - 8;
      return el('rect', { x: x, y: 150, width: 66 * 2 - 2, height: 290, rx: 10, fill: 'none', stroke: C.b, 'stroke-width': 2.5, 'stroke-dasharray': '6 5' }, g3);
    });
    T(g3, 70, 470, 'ベースライン g(x) = E[Y(1) + Y(0) | x] の高い順', { 'font-size': 14, fill: C.muted });
    S.p3 = TZ.panel(g3, PX + 20, 170, 'マッチドペア（定理3）', C.b, [['g の順に並べ、', 15], ['{1,2}, {3,4}, … を組にする', 15, C.ink, 600], null, ['組の中で 1 つを処置', 15], ['（青）に無作為に割り当てる', 15], null, ['Bai（2022）による', 14, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: synthetic control design =====
    var g4 = S.g[3];
    var X0 = 90, X1 = 560, Y0 = 430, Y1 = 120, NT = 30, T0 = 20;
    function px(t) { return X0 + t / (NT - 1) * (X1 - X0); }
    function py(v) { return Y0 - v * (Y0 - Y1); }
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: X0, x2: X0, y1: Y0, y2: Y1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('rect', { x: px(T0), y: Y1 - 10, width: X1 - px(T0), height: Y0 - Y1 + 10, fill: C.panel }, g4).parentNode.insertBefore(g4.lastChild, g4.firstChild);
    T(g4, px(T0 / 2), Y0 + 24, '処置前（T₀ 期）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g4, px((T0 + NT) / 2), Y0 + 24, '実験期間', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    var r4 = H.rng(5), target = [];
    for (var t = 0; t < NT; t++) target.push(0.45 + 0.18 * Math.sin(t / 4) + 0.04 * (r4() - 0.5));
    function pathOf(arr, upto) {
      var d = '';
      for (var t = 0; t < upto; t++) d += (t ? 'L' : 'M') + px(t).toFixed(1) + ' ' + py(arr[t]).toFixed(1);
      return d;
    }
    S.raw4 = [0.22, -0.15, 0.1, -0.08, 0.28, -0.21].map(function (off, i) {
      var arr = target.map(function (v, t) { return Math.max(0.03, v + off + 0.05 * Math.sin(t / 3 + i)); });
      return el('path', { d: pathOf(arr, NT), fill: 'none', stroke: C.gray, 'stroke-width': 1.6 }, g4);
    });
    el('path', { d: pathOf(target, NT), fill: 'none', stroke: C.ink, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, g4);
    var tr = target.map(function (v, t) { return v + (t >= T0 ? 0.12 * (t - T0 + 1) / (NT - T0) : 0) + 0.015 * Math.sin(t * 1.7); });
    var co = target.map(function (v, t) { return v - 0.015 * Math.sin(t * 1.3); });
    S.tr4 = el('path', { d: pathOf(tr, NT), fill: 'none', stroke: C.b, 'stroke-width': 3.5, 'stroke-dasharray': 1400, 'stroke-dashoffset': 1400 }, g4);
    S.co4 = el('path', { d: pathOf(co, NT), fill: 'none', stroke: C.a, 'stroke-width': 3.5, 'stroke-dasharray': 1400, 'stroke-dashoffset': 1400 }, g4);
    S.p4 = TZ.panel(g4, PX, 150, '合成コントロール設計', C.b, [['処置側 Σ u_j Y_j（青）と', 15], ['対照側 Σ v_j Y_j（橙）を', 15], ['どちらも平均（破線）に合わせる', 15, C.ink, 600], null, ['u_j v_j = 0、処置は k 単位以下', 15], ['効果 = 青 − 橙', 15, C.b, 600], null, ['Abadie と Zhao（2021）', 14, C.muted]]);
    TZ.note(g4, '模式図（灰 = 個々の単位）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['3 つの枠組み', '頑健・確率的・決定論的'], ['3 つの研究方向', '干渉・不均一性・適応的実験']],
      venue: 'INFORMS TUTORIALS IN OPERATIONS RESEARCH 2024', title: ['Experimental Design for Causal Inference', 'Through an Optimization Lens'], tsize: 30,
      sub: '最適化の視点から見た因果推論のための実験計画',
      authors: ['Jinglong Zhao'], url: 'doi.org/10.1287/educ.2024.0277'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1: uniform eta, then collapse onto one vector
    var u = seg(t, 1.0, 2.5), c = seg(t, 4.5, 6.0);
    S.v1.forEach(function (v, i) {
      var p = (1 - c) / 6 + c * (i === 1 ? 1 : 0);
      v.bar.setAttribute('width', 200 * p * u);
      v.lab.setAttribute('x', 296 + 200 * p * u);
      v.lab.textContent = u > 0.05 ? (p > 0.99 ? '1' : p < 0.01 ? '0' : p.toFixed(2)) : '';
    });
    S.p1.setAttribute('opacity', seg(t, 2.5, 3.3));
    S.c2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 9.0 + i * 1.6, 9.8 + i * 1.6)); });
    // scene 3: bars move from original order to sorted order, then pairs and colours appear
    var m = seg(t, 18.0, 19.6), q = seg(t, 20.0, 20.8), col = seg(t, 21.0, 21.8);
    S.u3.forEach(function (u3) {
      var x = 70 + ((1 - m) * u3.i + m * u3.r) * 66;
      u3.bar.setAttribute('x', x);
      u3.bar.setAttribute('y', 430 - u3.v * 220);
      u3.bar.setAttribute('fill', col > 0.5 ? (u3.t ? C.b : C.gray) : C.gray);
    });
    S.pr3.forEach(function (r) { r.setAttribute('opacity', q); });
    S.p3.setAttribute('opacity', seg(t, 17.0, 17.8));
    // scene 4
    S.tr4.setAttribute('stroke-dashoffset', 1400 * (1 - seg(t, 26.0, 29.0)));
    S.co4.setAttribute('stroke-dashoffset', 1400 * (1 - seg(t, 26.6, 29.6)));
    S.p4.setAttribute('opacity', seg(t, 25.0, 25.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
