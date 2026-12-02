// ---- shared helpers for the response-budget explainer teasers (Japanese-only pages; copied from the appointment-slot pages) ----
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
// teaser-scenes.js — R. Dew, N. Padilla, A. Shchetkina, Your MMM is Broken: Identification of Nonlinear and
// Time-varying Effects in Marketing Mix Models (arXiv 2408.07678, 2024). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図); the optimal-spend numbers in scene 2 are from the paper's
// Section 5.2 simulation. Scene 4 uses the coffee allocations of the paper's Table 5.
// Colours: orange = static nonlinear model; blue = time-varying linear model.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '支出と売上の散布図には、<span class="A">S 字の曲線</span>がよく当てはまる。', en: '' },
    { ja: '同じデータを<span class="B">効き目が時間で変わる直線</span>でも説明でき、勧める支出は違う。', en: '' },
    { ja: '二つのモデルの予測が最も離れる支出を試すと、数期で見分けられる。', en: '' },
    { ja: 'コーヒーのブランドでは、<span class="A">非線形</span>と<span class="B">時間で変わる</span>モデルが勧める配分が違った。', en: '' },
    { ja: '配分の前に、反応の形がデータで識別できているかを問う論文。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  // schematic data: autocorrelated spend rising over time, sales = S-shape of spend
  var r = H.rng(11), N = 40, xs = [], ys = [], x = 0.15;
  for (var i = 0; i < N; i++) {
    x = Math.min(0.95, Math.max(0.05, x + 0.02 + (r() - 0.5) * 0.06));
    xs.push(x);
  }
  function sshape(v) { return 1 / (1 + Math.exp(-(v - 0.5) * 10)); }
  xs.forEach(function (v) { ys.push(sshape(v) + (r() - 0.5) * 0.08); });

  var SX0 = 90, SX1 = 560, SY0 = 440, SY1 = 140;
  function sx(v) { return SX0 + v * (SX1 - SX0); }
  function sy(v) { return SY0 - v * (SY0 - SY1); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: scatter + S-curve =====
    var g1 = S.g[0];
    el('line', { x1: SX0, x2: SX1, y1: SY0, y2: SY0, stroke: C.ink, 'stroke-width': 1.2 }, g1);
    el('line', { x1: SX0, x2: SX0, y1: SY1 - 10, y2: SY0, stroke: C.ink, 'stroke-width': 1.2 }, g1);
    T(g1, SX1, SY0 + 28, '支出 →', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g1, SX0 + 8, SY1 - 14, '売上', { 'font-size': 14, fill: C.muted });
    S.d1 = xs.map(function (v, i) { return el('circle', { cx: sx(v), cy: sy(ys[i]), r: 5, fill: C.gray }, g1); });
    var pts = [];
    for (var k = 0; k <= 60; k++) pts.push(sx(k / 60) + ',' + sy(sshape(k / 60)));
    S.c1 = el('polyline', { points: pts.join(' '), fill: 'none', stroke: C.a, 'stroke-width': 3.5 }, g1);
    S.p1 = TZ.panel(g1, PX, 140, '非線形のモデル', C.a, [['売上 = f(支出)', 15], ['f は S 字（閾値と飽和）', 15], null, ['最適な支出は', 15, C.muted], ['時期によらず一定', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: same data over time, beta_t rising =====
    var g2 = S.g[1];
    var TX0 = 90, TX1 = 560;
    function tx(i) { return TX0 + i / (N - 1) * (TX1 - TX0); }
    T(g2, TX0, 110, '支出（灰）と効き目 β(t)（青）の時間の推移', { 'font-size': 15, fill: C.muted });
    el('line', { x1: TX0, x2: TX1, y1: 330, y2: 330, stroke: C.ink, 'stroke-width': 1.2 }, g2);
    T(g2, TX1, 354, '時間 →', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.s2 = xs.map(function (v, i) { return el('rect', { x: tx(i) - 4, y: 330 - v * 160, width: 8, height: v * 160, fill: C.gray }, g2); });
    var bp = xs.map(function (v, i) { return tx(i) + ',' + (330 - (sshape(v) / v) * 110); });
    S.b2 = el('polyline', { points: bp.join(' '), fill: 'none', stroke: C.b, 'stroke-width': 3.5, 'stroke-dasharray': 900, 'stroke-dashoffset': 900 }, g2);
    S.o2 = el('g', {}, g2);
    T(S.o2, TX0, 400, '自己相関の強い支出と S 字の売上のシミュレーションでの最適な支出', { 'font-size': 14, fill: C.muted });
    [['非線形', 12072.6, C.a, '12,072.60 ドル'], ['時間で変わる', 7451.5, C.b, '7,451.50 ドル']].forEach(function (d, j) {
      var y = 420 + j * 38;
      T(S.o2, TX0 + 100, y + 20, d[0], { 'font-size': 15, fill: d[2], 'text-anchor': 'end', 'font-weight': 600 });
      el('rect', { x: TX0 + 112, y: y + 4, width: d[1] / 12072.6 * 300, height: 22, fill: d[2] }, S.o2);
      T(S.o2, TX0 + 120 + d[1] / 12072.6 * 300, y + 21, d[3], { 'font-size': 15, 'font-weight': 650, fill: d[2] });
    });
    S.p2 = TZ.panel(g2, PX, 140, '時間で変わるモデル', C.b, [['売上 = β(t) × 支出', 15], ['支出が滑らかに増えると', 15], ['同じくらい当てはまる', 15], null, ['どちらも当てはまるのに', 15, C.muted], ['最適な支出が違う', 15, C.muted]]);
    TZ.note(g2, '模式図（金額は論文 5.2 節のシミュレーション）');

    // ===== scene 3: seesaw / maximal separation =====
    var g3 = S.g[2];
    T(g3, 90, 110, '支出を最大と最小で交互に振る（シーソー試験）', { 'font-size': 15, fill: C.muted });
    el('line', { x1: 90, x2: 560, y1: 300, y2: 300, stroke: C.ink, 'stroke-width': 1.2 }, g3);
    S.w3 = [];
    for (var q = 0; q < 10; q++) {
      var hi = q % 2 === 0, h = hi ? 150 : 25;
      S.w3.push(el('rect', { x: 100 + q * 46, y: 300 - h, width: 32, height: h, fill: C.ink, 'fill-opacity': 0.75 }, g3));
    }
    // two prediction-error curves diverging
    T(g3, 90, 350, '予測の誤差（RMSE）', { 'font-size': 15, fill: C.muted });
    el('line', { x1: 90, x2: 560, y1: 480, y2: 480, stroke: C.ink, 'stroke-width': 1.2 }, g3);
    T(g3, 560, 504, '試験の期 →', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var pa = [], pb = [];
    for (var k3 = 0; k3 <= 40; k3++) { var u = k3 / 40; pa.push((90 + u * 470) + ',' + (440 - 70 * (1 - Math.exp(-u * 4)))); pb.push((90 + u * 470) + ',' + (440 + 25 * (1 - Math.exp(-u * 4)))); }
    S.ea = el('polyline', { points: pa.join(' '), fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': 600, 'stroke-dashoffset': 600 }, g3);
    S.eb = el('polyline', { points: pb.join(' '), fill: 'none', stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': 600, 'stroke-dashoffset': 600 }, g3);
    S.lab3 = el('g', {}, g3);
    T(S.lab3, 566, 375, '間違ったモデル', { 'font-size': 14, fill: C.a });
    T(S.lab3, 566, 470, '真のモデル', { 'font-size': 14, fill: C.b });
    S.p3 = TZ.panel(g3, PX + 30, 140, '支出を振る実験', C.ink, [['最大の分離：予測の差が', 15], ['最大の支出を選ぶ', 15], ['（約 2 期で区間が分かれる）', 15, C.muted], null, ['シーソー：最大と最小を', 15], ['交互に試す', 15]]);
    TZ.note(g3, '模式図（真のモデルを時間で変わるほうとした例）');

    // ===== scene 4: coffee allocations (Table 5) =====
    var g4 = S.g[3];
    T(g4, 70, 80, 'コーヒーのブランドの最適な配分（論文の Table 5）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var rows = [['Digital', 15, 15], ['Network TV', 50, 85], ['Spot TV', 35, 0]];
    var bx = 210, bs = 4.4;
    [0, 25, 50, 75, 100].forEach(function (v) {
      el('line', { x1: bx + v * bs, x2: bx + v * bs, y1: 120, y2: 440, stroke: C.hair, 'stroke-width': 1 }, g4);
      el('text', { x: bx + v * bs, y: 462, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g4).textContent = v + '%';
    });
    S.b4 = [];
    rows.forEach(function (rw, i) {
      var y = 135 + i * 104;
      T(g4, bx - 14, y + 40, rw[0], { 'font-size': 17, 'font-weight': 600, fill: C.ink, 'text-anchor': 'end' });
      [[rw[1], C.a, '非線形'], [rw[2], C.b, '時間で変わる']].forEach(function (d, j) {
        var yy = y + j * 40;
        var rect = el('rect', { x: bx, y: yy, width: 0, height: 30, fill: d[1] }, g4);
        var lab = T(g4, bx, yy + 21, d[0] + '%', { 'font-size': 15, 'font-weight': 650, fill: d[1] });
        S.b4.push({ rect: rect, lab: lab, w: d[0] * bs, t0: 24.6 + i * 0.9 + j * 0.3 });
      });
    });
    el('rect', { x: 210, y: 490, width: 16, height: 16, fill: C.a }, g4); T(g4, 232, 504, '非線形のモデル', { 'font-size': 15, fill: C.ink });
    el('rect', { x: 400, y: 490, width: 16, height: 16, fill: C.b }, g4); T(g4, 422, 504, '時間で変わるモデル', { 'font-size': 15, fill: C.ink });
    S.p4 = TZ.panel(g4, PX + 20, 140, '取り違えの損失', C.ink, [['非線形が正しいとき', 15, C.a], ['22.7 万ドル', 17, C.a, 650], null, ['時間で変わるのが正しいとき', 15, C.b], ['6.1 万ドル', 17, C.b, 650]]);
    TZ.note(g4, '論文の表の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['取り違えが起きた設定', '81〜99%'], ['見分ける方法', '支出を振る実験']],
      venue: 'ARXIV 2024', title: ['Your MMM is Broken: Identification of Nonlinear', 'and Time-varying Effects in Marketing Mix Models'], tsize: 26,
      sub: 'MMM における非線形の効果と時間で変わる効果の識別', authors: ['R. Dew, N. Padilla, A. Shchetkina'], url: 'arxiv.org/abs/2408.07678'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.d1.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 0.5 + i * 0.05, 0.9 + i * 0.05)); });
    S.c1.setAttribute('opacity', seg(t, 3.2, 4.0));
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.0));
    S.s2.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 8.5 + i * 0.04, 8.9 + i * 0.04)); });
    S.b2.setAttribute('stroke-dashoffset', 900 * (1 - seg(t, 10.2, 12.0)));
    S.p2.setAttribute('opacity', seg(t, 11.4, 12.0));
    S.o2.setAttribute('opacity', seg(t, 12.6, 13.2));
    S.w3.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 16.8 + i * 0.25, 17.1 + i * 0.25)); });
    S.ea.setAttribute('stroke-dashoffset', 600 * (1 - seg(t, 18.4, 21.0)));
    S.eb.setAttribute('stroke-dashoffset', 600 * (1 - seg(t, 18.4, 21.0)));
    S.lab3.setAttribute('opacity', seg(t, 20.6, 21.2));
    S.p3.setAttribute('opacity', seg(t, 19.0, 19.6));
    S.b4.forEach(function (b) {
      var k = seg(t, b.t0, b.t0 + 0.6);
      b.rect.setAttribute('width', b.w * k);
      b.lab.setAttribute('transform', 'translate(' + (b.w * k + 8) + ',0)');
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.4, b.t0 + 0.8));
    });
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.0));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
