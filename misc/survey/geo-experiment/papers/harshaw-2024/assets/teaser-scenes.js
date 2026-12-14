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
// teaser-scenes.js — Harshaw, Sävje, Spielman & Zhang, Balancing Covariates in Randomized Experiments
// with the Gram–Schmidt Walk Design (JASA 2024; read as arXiv v8). Unofficial explainer.
// Scenes 1–3 are schematics (labelled 模式図). Scene 2 draws the guarantee (1/phi, 1/(1-phi)) of Theorem 6.4;
// scene 4 uses Table S2 of the supplement (n = 296, MSE relative to the Bernoulli design).
// Colours: orange = what goes wrong (imbalance / worst-case error); blue = Gram–Schmidt Walk design.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '独立な割当は<span class="A">共変量が偏りうる</span>。釣り合わせすぎると<span class="A">観測しない要因に弱くなる</span>。', en: '' },
    { ja: 'パラメータ φ で、<span class="B">頑健性 1/φ とバランス ξ²/(1−φ)</span> の保証の間を選ぶ。', en: '' },
    { ja: '割当を 0 から少しずつ ±1 に近づけ、<span class="B">拡大共変量の不均衡</span>を小さく保つ。', en: '' },
    { ja: 'φ を下げると、共変量で説明できる結果の誤差は大きく減るが、<span class="A">最悪に近い結果の誤差</span>は増える。', en: '' },
    { ja: 'バランスと頑健性のトレードオフを、1つのつまみで調整する設計。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 25, 33, 40];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: independent vs balanced assignment =====
    var g1 = S.g[0];
    var xs = [0.05, 0.12, 0.2, 0.27, 0.33, 0.41, 0.48, 0.55, 0.61, 0.69, 0.77, 0.86, 0.93];
    var bern = [1, 1, 0, 1, 1, 0, 1, 0, 0, 0, 1, 0, 0];   // treated flags (schematic draw)
    var bal  = [1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1];
    var AX0 = 90, AX1 = 560;
    function ax(v) { return AX0 + v * (AX1 - AX0); }
    S.r1 = [];
    [['独立に割り当てる（Bernoulli）', 150, bern], ['共変量で釣り合わせる', 350, bal]].forEach(function (row, ri) {
      var g = el('g', {}, g1);
      T(g, AX0, row[1] - 60, row[0], { 'font-size': 17, 'font-weight': 650, fill: C.ink });
      el('line', { x1: AX0, x2: AX1, y1: row[1], y2: row[1], stroke: C.hair, 'stroke-width': 2 }, g);
      var m1 = 0, n1 = 0, m0 = 0, n0 = 0;
      xs.forEach(function (v, i) {
        var tr = row[2][i];
        el('circle', { cx: ax(v), cy: row[1] + (tr ? -16 : 16), r: 10, fill: tr ? C.b : C.gray }, g);
        if (tr) { m1 += v; n1++; } else { m0 += v; n0++; }
      });
      m1 /= n1; m0 /= n0;
      var mk = el('g', {}, g);
      el('line', { x1: ax(m1), x2: ax(m1), y1: row[1] - 40, y2: row[1] - 4, stroke: C.b, 'stroke-width': 3 }, mk);
      el('line', { x1: ax(m0), x2: ax(m0), y1: row[1] + 4, y2: row[1] + 40, stroke: C.muted, 'stroke-width': 3 }, mk);
      S.r1.push(mk);
      T(g, AX1, row[1] + 62, '→ 共変量（例：過去の売上）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    });
    S.l1 = [[150, '観測しない要因にも強い', '共変量の平均が群でずれうる'], [350, '共変量の平均は揃う', '割当の相関が強く最悪の誤差が大']].map(function (r) {
      var g = el('g', {}, g1);
      T(g, 620, r[0] - 4, r[1], { 'font-size': 16, fill: C.ink });
      T(g, 620, r[0] + 26, r[2], { 'font-size': 16, 'font-weight': 600, fill: C.a });
      return g;
    });
    T(g1, 620, 470, '青 = 処置、灰 = 対照、縦線 = 群の平均', { 'font-size': 14, fill: C.muted });
    TZ.note(g1, '模式図');

    // ===== scene 2: guarantee curve (1/phi, 1/(1-phi)) =====
    var g2 = S.g[1];
    var GX0 = 110, GX1 = 560, GY0 = 440, GY1 = 110;
    function gx(v) { return GX0 + (v - 1) / 9 * (GX1 - GX0); }      // gamma_z in [1, 10]
    function gy(v) { return GY0 - (v - 1) / 9 * (GY0 - GY1); }      // gamma_x / xi^2 in [1, 10]
    el('line', { x1: GX0, x2: GX1 + 20, y1: GY0, y2: GY0, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: GX0, x2: GX0, y1: GY0, y2: GY1 - 20, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    [1, 2, 5, 10].forEach(function (v) {
      T(g2, gx(v), GY0 + 22, String(v), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      T(g2, GX0 - 8, gy(v) + 5, String(v), { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    });
    T(g2, GX1 + 20, GY0 + 48, '頑健性の保証 γz（小さいほど頑健）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g2, GX0 - 10, GY1 - 34, 'バランスの保証 γx / ξ²（小さいほど釣り合う）', { 'font-size': 15, fill: C.muted });
    var d = '';
    for (var k = 0; k <= 80; k++) {
      var ph = 0.1 + 0.8 * k / 80;
      d += (k ? 'L' : 'M') + gx(1 / ph).toFixed(1) + ' ' + gy(1 / (1 - ph)).toFixed(1);
    }
    S.cv2 = el('path', { d: d, fill: 'none', stroke: C.b, 'stroke-width': 4, 'stroke-dasharray': 900, 'stroke-dashoffset': 900 }, g2);
    S.dot2 = el('circle', { cx: gx(2), cy: gy(2), r: 10, fill: C.b }, g2);
    S.ph2 = el('text', { x: 660, y: 220, 'font-size': 30, 'font-weight': 650, fill: C.b }, g2);
    S.gz2 = el('text', { x: 660, y: 270, 'font-size': 17, fill: C.ink }, g2);
    S.gx2 = el('text', { x: 660, y: 302, 'font-size': 17, fill: C.ink }, g2);
    T(g2, 660, 350, 'φ = 1 は Bernoulli 設計', { 'font-size': 15, fill: C.muted });
    T(g2, 660, 376, 'φ = 1/2 で γz = 2、γx = 2ξ²', { 'font-size': 15, fill: C.muted });
    TZ.note(g2, '定理6.4の保証（φ = 0.1〜0.9）');

    // ===== scene 3: fractional assignments walking to ±1 =====
    var g3 = S.g[2];
    var NU = 10, BX0 = 90, BW = 40, BG = 12, MID = 290, AMP = 150;
    el('line', { x1: BX0 - 10, x2: BX0 + NU * (BW + BG), y1: MID, y2: MID, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: BX0 - 10, x2: BX0 + NU * (BW + BG), y1: MID - AMP, y2: MID - AMP, stroke: C.hair, 'stroke-width': 1, 'stroke-dasharray': '5 5' }, g3);
    el('line', { x1: BX0 - 10, x2: BX0 + NU * (BW + BG), y1: MID + AMP, y2: MID + AMP, stroke: C.hair, 'stroke-width': 1, 'stroke-dasharray': '5 5' }, g3);
    T(g3, BX0 - 16, MID - AMP + 5, '+1', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g3, BX0 - 16, MID + 5, '0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g3, BX0 - 16, MID + AMP + 5, '−1', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g3, BX0, MID + AMP + 40, '各単位の小数の割当 z(i)（+1 = 処置、−1 = 対照）', { 'font-size': 14, fill: C.muted });
    var rnd = H.rng(7);
    var signs = [1, -1, -1, 1, 1, -1, 1, -1, 1, -1];
    var fixAt = [0.3, 0.75, 0.5, 0.9, 0.62, 0.4, 1.0, 0.85, 0.2, 0.68];
    S.u3 = signs.map(function (s, i) {
      var ph = rnd() * 6.28, amp = 0.25 + rnd() * 0.2;
      var r = el('rect', { x: BX0 + i * (BW + BG), y: MID, width: BW, height: 0, fill: C.b }, g3);
      return { r: r, s: s, f: fixAt[i], ph: ph, amp: amp };
    });
    S.p3 = TZ.panel(g3, 640, 150, 'Gram–Schmidt Walk', C.b, [['① 全員 0 から出発', 15], ['② 不均衡 ‖Bu‖ を増やさない', 15], ['　方向 u に一歩進む', 15], ['③ ±1 に達した単位は固定', 15], null, ['一歩の向きは平均 0 の確率で選ぶ', 15, C.muted], ['→ 処置の確率はちょうど 1/2', 15, C.muted]]);
    TZ.note(g3, '模式図（実際の動きは全単位が連動する）');

    // ===== scene 4: Table S2, n = 296 =====
    var g4 = S.g[3];
    T(g4, 300, 70, '平均2乗誤差（Bernoulli = 1、n = 296）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.bars4 = TZ.pairs(g4, {
      x0: 300, x1: 760, v0: 0, v1: 1.6, y0: 110, rowH: 62, t0: 26.2, dt: 0.6,
      ticks: [0, 0.5, 1, 1.5], fmt: function (v) { return v.toFixed(1); },
      rows: [
        { label: 'Bernoulli', a: 1.00, b: 1.00, la: '1.00', lb: '1.00' },
        { label: 'ペアマッチング', a: 1.19, b: 0.24, la: '1.19', lb: '0.24' },
        { label: '再ランダム化', a: 1.44, b: 0.17, la: '1.44', lb: '0.17' },
        { label: 'GSW φ = 0.5', a: 1.29, b: 0.28, la: '1.29', lb: '0.28' },
        { label: 'GSW φ = 0.01', a: 1.56, b: 0.02, la: '1.56', lb: '0.02' }
      ]
    });
    T(g4, 300, 470, '■ 最悪に近い人工の結果', { 'font-size': 15, fill: C.a });
    T(g4, 540, 470, '■ 共変量で説明できる結果', { 'font-size': 15, fill: C.b });
    TZ.note(g4, '補足資料の表 S2 より');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['GSW の保証', 'γz = 1/φ, γx = ξ²/(1−φ)'], ['平均2乗誤差の上界', 'リッジ回帰の最小損失']],
      venue: 'JASA 2024', title: ['Balancing Covariates in Randomized Experiments', 'with the Gram–Schmidt Walk Design'], tsize: 27,
      sub: 'Gram–Schmidt Walk 設計によるランダム化実験の共変量バランス',
      authors: ['Christopher Harshaw, Fredrik Sävje, Daniel A. Spielman, Peng Zhang'], url: 'doi.org/10.1080/01621459.2023.2285474'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.r1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 1.2 + i * 1.2, 2.0 + i * 1.2)); });
    S.l1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 3.6 + i * 1.0, 4.4 + i * 1.0)); });
    S.cv2.setAttribute('stroke-dashoffset', 900 * (1 - seg(t, 8.8, 10.4)));
    var u = seg(t, 10.8, 14.8), ph = 0.9 - 0.8 * u;
    S.dot2.setAttribute('cx', 110 + (1 / ph - 1) / 9 * 450);
    S.dot2.setAttribute('cy', 440 - (1 / (1 - ph) - 1) / 9 * 330);
    S.dot2.setAttribute('opacity', seg(t, 10.2, 10.8));
    S.ph2.textContent = 'φ = ' + ph.toFixed(2);
    S.gz2.textContent = 'γz = 1/φ = ' + (1 / ph).toFixed(2);
    S.gx2.textContent = 'γx = ' + (1 / (1 - ph)).toFixed(2) + ' ξ²';
    var w = H.clamp((t - 17.0) / 6.0);
    S.u3.forEach(function (b) {
      var k = H.clamp(w / b.f), z;
      if (k >= 1) z = b.s;
      else z = b.s * k * 0.85 + Math.sin(b.ph + w * 9) * b.amp * k * (1 - k) * 2;
      z = Math.max(-1, Math.min(1, z));
      var h = Math.abs(z) * 150;
      b.r.setAttribute('y', z >= 0 ? 290 - h : 290);
      b.r.setAttribute('height', h);
      b.r.setAttribute('fill', k >= 1 ? (b.s > 0 ? C.b : C.muted) : C.gray);
    });
    S.p3.setAttribute('opacity', seg(t, 17.5, 18.3));
    TZ.renderBars(S.bars4, t);
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
