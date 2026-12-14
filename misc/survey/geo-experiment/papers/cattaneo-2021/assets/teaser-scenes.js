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
// teaser-scenes.js — Cattaneo, Feng & Titiunik, Prediction Intervals for Synthetic Control Methods
// (JASA 2021; read as arXiv:1912.07120v4). Unofficial explainer.
// Scenes 1-3 are schematics with made-up series (labelled 模式図). Scene 4 uses the unconditional
// coverage of Table 1 (no misspecification, rho = 0 and rho = 1).
// Colours: orange = point prediction only / conformal intervals that under-cover; blue = proposed intervals.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '合成コントロールの効果は、観測値と予測の差。<span class="A">点の予測だけでは、ずれが偶然かどうか分からない</span>。', en: '' },
    { ja: '予測誤差を<span class="B">重みの推定による部分</span>と<span class="B">処置後の誤差</span>の2つに分ける。', en: '' },
    { ja: '重みの誤差は、<span class="B">正規乱数で制約つきの二次計画を解き直す</span>シミュレーションで見積もる。', en: '' },
    { ja: 'シミュレーションで提案した区間は名目の 90% を保ち、<span class="A">コンフォーマル区間</span>は下回った。', en: '' },
    { ja: '効果を期ごとの予測区間で示し、処置後の誤差は感度分析として扱う。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];

  var X0 = 90, DX = 20, NPRE = 18, NPOST = 8;
  function px(t) { return X0 + t * DX; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    var r = H.rng(5), obs = [], sc = [];
    for (var t = 0; t < NPRE + NPOST; t++) {
      var base = 260 - 40 * Math.sin(t / 4) - t * 2;
      sc.push(base + (r() - 0.5) * 10);
      obs.push(base + (r() - 0.5) * 16 + (t >= NPRE ? 30 + (t - NPRE) * 6 : 0));
    }
    function line(g, v, n0, n1, col, dash, w) {
      var d = '';
      for (var t = n0; t < n1; t++) d += (t === n0 ? 'M' : 'L') + px(t) + ' ' + v[t].toFixed(1);
      return el('path', { d: d, fill: 'none', stroke: col, 'stroke-width': w || 2.5, 'stroke-dasharray': dash || 'none' }, g);
    }
    function axes(g) {
      el('line', { x1: X0, x2: px(NPRE + NPOST), y1: 440, y2: 440, stroke: C.ink, 'stroke-width': 1.5 }, g);
      el('line', { x1: px(NPRE - 0.5), x2: px(NPRE - 0.5), y1: 110, y2: 440, stroke: C.muted, 'stroke-width': 1.2, 'stroke-dasharray': '5 4' }, g);
      T(g, px(NPRE - 0.5) + 6, 124, '処置', { 'font-size': 14, fill: C.muted });
    }

    // ===== scene 1: point prediction =====
    var g1 = S.g[0];
    axes(g1);
    line(g1, obs, 0, NPRE + NPOST, C.ink, null, 3);
    S.sc1 = line(g1, sc, 0, NPRE + NPOST, C.a, '7 5', 2.5);
    S.gap1 = el('g', {}, g1);
    for (var t1 = NPRE; t1 < NPRE + NPOST; t1++) el('line', { x1: px(t1), x2: px(t1), y1: sc[t1], y2: obs[t1], stroke: C.a, 'stroke-width': 2 }, S.gap1);
    T(g1, 660, 200, '黒 = 処置単位', { 'font-size': 15, fill: C.muted });
    T(g1, 660, 226, '破線 = 合成コントロール', { 'font-size': 15, fill: C.muted });
    S.q1 = T(g1, 660, 290, 'このずれは偶然か？', { 'font-size': 20, 'font-weight': 650, fill: C.a });
    TZ.note(g1, '模式図（系列は架空）');

    // ===== scene 2: decomposition =====
    var g2 = S.g[1];
    T(g2, 480, 140, 'τ̂ − τ  =  p′(β₀ − β̂)  +  e', { 'font-size': 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    S.b2a = el('g', {}, g2);
    el('rect', { x: 140, y: 200, width: 320, height: 170, rx: 14, fill: C.bsoft }, S.b2a);
    T(S.b2a, 300, 240, '処置前：重みの推定', { 'font-size': 19, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.b2a, 300, 280, '制約つき最小二乗の誤差', { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
    T(S.b2a, 300, 310, 'シミュレーションで', { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
    T(S.b2a, 300, 336, '有限標本の確率保証つき', { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
    S.b2b = el('g', {}, g2);
    el('rect', { x: 500, y: 200, width: 320, height: 170, rx: 14, fill: '#fff', stroke: C.b, 'stroke-width': 2 }, S.b2b);
    T(S.b2b, 660, 240, '処置後：その期の誤差', { 'font-size': 19, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.b2b, 660, 280, '強い仮定なしには決まらない', { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
    T(S.b2b, 660, 310, '集中不等式・位置尺度・分位点回帰', { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
    T(S.b2b, 660, 336, 'で見積もり、感度分析に', { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
    S.n2 = T(g2, 480, 430, '2つの上界を足して、被覆率 1 − α₁ − α₂ 以上の区間（補題1）', { 'font-size': 17, fill: C.muted, 'text-anchor': 'middle' });
    TZ.note(g2, '模式図');

    // ===== scene 3: simulation on the simplex =====
    var g3 = S.g[2];
    var A = [160, 420], Bv = [480, 420], Cv = [320, 143];
    el('polygon', { points: [A, Bv, Cv].map(function (p) { return p.join(','); }).join(' '), fill: C.panel, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, 320, 460, '重みの制約集合（非負で和が1）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    var hat = [400, 400];
    el('circle', { cx: hat[0], cy: hat[1], r: 7, fill: C.ink }, g3);
    T(g3, hat[0] + 10, hat[1] - 10, 'ŵ', { 'font-size': 18, fill: C.ink });
    var rs = H.rng(9);
    S.d3 = [];
    for (var k = 0; k < 60; k++) {
      var gx = (rs() + rs() + rs() - 1.5) * 70, gy = (rs() + rs() + rs() - 1.5) * 50;
      var x = hat[0] + gx, y = Math.min(420, hat[1] + gy);
      // project roughly back into the triangle (schematic: clamp to the bottom edge and the right edge)
      var maxX = Bv[0] - (420 - y) * (Bv[0] - Cv[0]) / (420 - Cv[1]);
      if (x > maxX) x = maxX;
      S.d3.push(el('circle', { cx: x, cy: y, r: 4, fill: C.b, opacity: 0 }, g3));
    }
    S.p3 = TZ.panel(g3, 560, 180, '', C.ink, [['G* ~ N(0, Σ̂) を発生させ', 16], ['制約つきの二次計画を解き直す', 16], null, ['境界の近くでは制約の形を保つ', 16, C.muted], ['（小さい重みを 0 とみなす）', 16, C.muted], null, ['p′(β̂ − β₀) の上下の分位点', 16, C.b, 650], ['→ 重みの推定による区間', 16, C.b, 650]]);
    TZ.note(g3, '模式図（点は架空）');

    // ===== scene 4: coverage, Table 1 =====
    var g4 = S.g[3];
    S.b4 = TZ.pairs(g4, {
      x0: 300, x1: 760, v0: 0.5, v1: 1.0, y0: 120, rowH: 80, t0: 25.0, dt: 0.6,
      ticks: [0.5, 0.6, 0.7, 0.8, 0.9, 1.0], fmt: function (v) { return v.toFixed(1); },
      rows: [
        { label: 'ρ = 0：CONF と M1', a: 0.888, b: 0.960, la: 'CONF 0.888', lb: 'M1 0.960' },
        { label: 'ρ = 0：M2', a: null, b: 0.981, lb: 'M2 0.981' },
        { label: 'ρ = 1：CONF と M1', a: 0.868, b: 0.982, la: 'CONF 0.868', lb: 'M1 0.982' },
        { label: 'ρ = 1：M2', a: null, b: 0.993, lb: 'M2 0.993' }
      ]
    });
    var x90 = 300 + (0.9 - 0.5) / 0.5 * 460;
    S.l4 = el('line', { x1: x90, x2: x90, y1: 104, y2: 440, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, g4);
    S.l4t = T(g4, x90, 96, '名目 90%', { 'font-size': 14, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g4, 300, 70, '無条件の被覆率（誤設定なし、5000回）', { 'font-size': 15, fill: C.muted });
    TZ.note(g4, '論文の表1');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['不確実性の分け方', '重みの推定 ＋ 処置後の誤差'], ['保証', '有限標本の確率保証つき']],
      venue: 'JOURNAL OF THE AMERICAN STATISTICAL ASSOCIATION 2021', title: ['Prediction Intervals for', 'Synthetic Control Methods'], tsize: 32,
      sub: '合成コントロール法のための予測区間',
      authors: ['Matias D. Cattaneo, Yingjie Feng, Rocio Titiunik'], url: 'doi.org/10.1080/01621459.2021.1979561'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.sc1.setAttribute('opacity', seg(t, 0.8, 1.6));
    S.gap1.setAttribute('opacity', seg(t, 2.6, 3.4));
    S.q1.setAttribute('opacity', seg(t, 4.0, 4.6));
    S.b2a.setAttribute('opacity', seg(t, 9.6, 10.4));
    S.b2b.setAttribute('opacity', seg(t, 11.0, 11.8));
    S.n2.setAttribute('opacity', seg(t, 12.6, 13.2));
    S.d3.forEach(function (d, i) { d.setAttribute('opacity', 0.55 * seg(t, 17.0 + i * 0.05, 17.3 + i * 0.05)); });
    S.p3.setAttribute('opacity', seg(t, 19.6, 20.4));
    S.l4.setAttribute('opacity', seg(t, 24.6, 25.0));
    S.l4t.setAttribute('opacity', seg(t, 24.6, 25.0));
    TZ.renderBars(S.b4, t);
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
