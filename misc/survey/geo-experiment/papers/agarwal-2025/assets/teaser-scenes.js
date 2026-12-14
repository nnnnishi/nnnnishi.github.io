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
// teaser-scenes.js — Agarwal, Shah & Shen, Synthetic Interventions: Extending Synthetic Controls
// to Multiple Treatments (Operations Research 2025; read as arXiv:2006.07691v7). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図); the curves in scene 3 are made up.
// Scene 4 plots the leave-one-out errors of Table 1 of the paper (Proposition 99 data).
// Treatment colours in the grids: gray = status quo (control), blue = programme, orange = tax.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '合成コントロールが答えるのは「対照だったら」だけ。<span class="B">別の処置を受けていたら</span>は答えられない。', en: '' },
    { ja: '潜在的な結果を<span class="B">時点 × 単位 × 処置のテンソル</span>とみなし、欠けた要素を埋める。', en: '' },
    { ja: '処置前に対照で学んだ重みを、<span class="B">処置後の別の処置の結果</span>に当てはめる。', en: '' },
    { ja: 'たばこ規制のデータで、別の処置の結果を合成コントロールと同程度の誤差で再現した。', en: '' },
    { ja: '単位の因子が処置をまたいで共通という仮定で、合成コントロールを複数の処置へ広げる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 650;
  var NU = 12, NT = 10, T0 = 6;
  var ASSIGN = [0, 0, 0, 0, 0, 0, 1, 1, 1, 2, 2, 2];
  var TC = ['#9AA4B2', C.b, C.a];

  function grid(g, x, y, cw, ch, fill) {
    var cells = [];
    for (var i = 0; i < NU; i++) for (var t = 0; t < NT; t++) {
      var f = fill(i, t);
      cells.push(el('rect', { x: x + t * cw, y: y + i * ch, width: cw - 2, height: ch - 2, rx: 2,
        fill: f || '#fff', stroke: f ? 'none' : C.hair, 'stroke-width': 1 }, g));
    }
    return cells;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: what SC can and cannot answer =====
    var g1 = S.g[0];
    var GX = 120, GY = 110, CW = 36, CH = 26;
    grid(g1, GX, GY, CW, CH, function (i, t) { return t < T0 ? TC[0] : TC[ASSIGN[i]]; });
    el('line', { x1: GX + T0 * CW - 1, x2: GX + T0 * CW - 1, y1: GY - 14, y2: GY + NU * CH + 6, stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, g1);
    T(g1, GX + T0 * CW / 2, GY - 20, '処置前（全員が対照）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g1, GX + T0 * CW + 2 * CW, GY - 20, '処置後', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g1, GX - 12, GY + 3 * CH, '単位', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.q1 = el('g', {}, g1);
    el('rect', { x: GX - 4, y: GY + 2 * CH - 3, width: NT * CW + 6, height: CH + 4, rx: 4, fill: 'none', stroke: C.ink, 'stroke-width': 2.5 }, S.q1);
    T(S.q1, GX + NT * CW + 12, GY + 2 * CH + 18, 'この単位が', { 'font-size': 15, fill: C.ink });
    T(S.q1, GX + NT * CW + 12, GY + 2 * CH + 40, '増税していたら?', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    [['現状維持', TC[0]], ['規制プログラム', TC[1]], ['増税', TC[2]]].forEach(function (l, k) {
      el('rect', { x: GX + k * 130, y: GY + NU * CH + 24, width: 16, height: 16, rx: 3, fill: l[1] }, g1);
      T(g1, GX + k * 130 + 24, GY + NU * CH + 38, l[0], { 'font-size': 14, fill: C.ink });
    });
    S.p1 = TZ.panel(g1, PX, 170, '問いの違い', C.ink, [
      ['合成コントロール：', 15], ['　処置単位が対照だったら', 15, C.muted], null,
      ['合成介入（SI）：', 15, C.b, 600], ['　どの単位がどの処置でも', 15, C.muted], null,
      ['学習と当てはめで処置が違う', 15, C.ink, 600]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: tensor slices =====
    var g2 = S.g[1];
    S.sl2 = [2, 1, 0].map(function (d) {
      var g = el('g', {}, g2);
      el('rect', { x: 96, y: 126, width: NT * 22 + 8, height: NU * 18 + 8, rx: 6, fill: '#fff', stroke: TC[d], 'stroke-width': 2 }, g);
      grid(g, 100, 130, 22, 18, function (i, t) {
        if (t < T0) return d === 0 ? TC[0] : null;
        return ASSIGN[i] === d ? TC[d] : null;
      });
      T(g, 100, 122, ['処置 d = 0（現状維持）', 'd = 1（規制）', 'd = 2（増税）'][d], { 'font-size': 14, 'font-weight': 600, fill: d === 0 ? C.muted : TC[d] });
      return { g: g, d: d };
    });
    S.p2 = TZ.panel(g2, PX, 170, 'テンソル因子モデル', C.b, [
      ['Y(t, i, d) = ⟨u(t, d), v(i)⟩ + ε', 15, C.ink, 600], null,
      ['単位の因子 v(i) は', 15], ['時点にも処置にも共通', 15, C.b, 600], null,
      ['白い要素を埋める', 15, C.muted], ['テンソル補完の問題', 15, C.muted]]);
    TZ.note(g2, '模式図（空白は観測されない要素）');

    // ===== scene 3: learn weights pre, apply post =====
    var g3 = S.g[2];
    var X0 = 90, X1 = 590, YB = 430, YT = 130, NP = 31, TP = 19;
    function px(k) { return X0 + k / (NP - 1) * (X1 - X0); }
    function py(v) { return YB - v * (YB - YT); }
    function donor(j, k, treated) {
      var base = [0.78, 0.62, 0.48][j] - 0.006 * k + 0.03 * Math.sin(k / 3 + j);
      if (treated && k >= TP) base -= (0.10 + 0.012 * (k - TP)) * [1, 0.8, 1.1][j];
      return base;
    }
    var W = [0.3, 0.45, 0.25];
    function target(k, treated) { var s = 0; for (var j = 0; j < 3; j++) s += W[j] * donor(j, k, treated); return s; }
    function path(f, k0, k1) { var d = ''; for (var k = k0; k <= k1; k++) d += (k === k0 ? 'M' : 'L') + px(k).toFixed(1) + ' ' + py(f(k)).toFixed(1); return d; }
    el('line', { x1: X0, x2: X1, y1: YB, y2: YB, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: px(TP) - 4, x2: px(TP) - 4, y1: YT - 20, y2: YB, stroke: C.muted, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, g3);
    T(g3, (X0 + px(TP)) / 2, YB + 26, '処置前（対照）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, (px(TP) + X1) / 2, YB + 26, '処置後', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.dn3 = [0, 1, 2].map(function (j) {
      return el('path', { d: path(function (k) { return donor(j, k, true); }, 0, NP - 1), fill: 'none', stroke: C.a, 'stroke-width': 2, opacity: 0.55 }, g3);
    });
    T(g3, X1 + 6, py(donor(0, NP - 1, true)) + 5, '増税した州', { 'font-size': 13, fill: C.a });
    el('path', { d: path(function (k) { return target(k, false); }, 0, TP - 1), fill: 'none', stroke: C.ink, 'stroke-width': 3.5 }, g3);
    T(g3, X0, py(target(0, false)) - 14, '対象の単位（処置前）', { 'font-size': 14, fill: C.ink });
    S.fit3 = el('path', { d: path(function (k) { return target(k, false) + 0.008 * Math.sin(k); }, 0, TP - 1), fill: 'none', stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': '7 5', opacity: 0 }, g3);
    S.pr3 = el('path', { d: path(function (k) { return target(k, true); }, TP - 1, NP - 1), fill: 'none', stroke: C.b, 'stroke-width': 3.5, 'stroke-dasharray': '7 5', opacity: 0 }, g3);
    S.prl3 = T(g3, px(NP - 1) - 4, py(target(NP - 1, true)) + 26, '増税していたらの推定', { 'font-size': 14, 'font-weight': 600, fill: C.b, 'text-anchor': 'end' });
    S.p3 = TZ.panel(g3, PX + 40, 170, '2段階の推定', C.b, [
      ['① 処置前の対照の結果で', 15], ['　増税した州への重み w を学ぶ', 15], null,
      ['② 同じ w を処置後の', 15], ['　増税した州の結果に当てはめる', 15, C.ink, 600], null,
      ['SI-PCR：主成分で雑音を除く', 15, C.muted]]);
    TZ.note(g3, '模式図（曲線は仮の値）');

    // ===== scene 4: leave-one-out errors =====
    var g4 = S.g[3];
    T(g4, 90, 120, 'たばこ規制のデータ：1州ずつ除いた相対予測誤差', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    var rows = [['現状維持（38州）', 0.105, 0.064, TC[0]], ['規制プログラム（5州）', 0.105, 0.116, C.b], ['増税（7州）', 0.070, 0.052, C.a]];
    var BX = 280, BW = 1800;
    S.b4 = rows.map(function (r, i) {
      var y = 190 + i * 80;
      T(g4, BX - 14, y + 26, r[0], { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: BX, y: y, width: 0, height: 36, fill: r[3] }, g4);
      var lab = el('text', { x: BX + r[1] * BW + 10, y: y + 25, 'font-size': 15, 'font-weight': 600, fill: C.ink }, g4);
      lab.textContent = r[1].toFixed(3) + ' ± ' + r[2].toFixed(3);
      return { rect: rect, lab: lab, w: r[1] * BW, i: i };
    });
    el('line', { x1: BX, x2: BX, y1: 175, y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.p4 = TZ.panel(g4, PX + 20, 200, '読み方', C.b, [
      ['現状維持（合成コントロールと', 15], ['同じ使い方）が比較の基準', 15], null,
      ['別の処置でも同程度の誤差', 15, C.b, 600], ['規制群は州が少なくばらつく', 15, C.muted]]);
    TZ.note(g4, '論文の表1の値（平均 ± 標準偏差）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['モデル', '低ランクのテンソル因子'], ['たばこ規制での相対誤差', '0.070〜0.105']],
      venue: 'OPERATIONS RESEARCH 2025', title: ['Synthetic Interventions: Extending', 'Synthetic Controls to Multiple Treatments'], tsize: 27,
      sub: '合成介入：合成コントロールを複数の処置へ広げる',
      authors: ['Anish Agarwal, Devavrat Shah, Dennis Shen'], url: 'doi.org/10.1287/opre.2025.1590'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.q1.setAttribute('opacity', seg(t, 2.0, 2.8));
    S.p1.setAttribute('opacity', seg(t, 3.4, 4.2));
    var sp = seg(t, 9.0, 12.0);
    S.sl2.forEach(function (s) { s.g.setAttribute('transform', 'translate(' + (s.d * 110 * sp) + ',' + (s.d * 34 * sp) + ')'); });
    S.p2.setAttribute('opacity', seg(t, 12.4, 13.2));
    S.fit3.setAttribute('opacity', seg(t, 17.4, 18.2));
    S.pr3.setAttribute('opacity', seg(t, 19.6, 20.4));
    S.prl3.setAttribute('opacity', seg(t, 20.2, 20.8));
    S.p3.setAttribute('opacity', seg(t, 16.8, 17.6));
    S.b4.forEach(function (b) {
      var k = seg(t, 25.0 + b.i * 0.8, 25.8 + b.i * 0.8);
      b.rect.setAttribute('width', b.w * k);
      b.lab.setAttribute('opacity', seg(t, 25.5 + b.i * 0.8, 26.0 + b.i * 0.8));
    });
    S.p4.setAttribute('opacity', seg(t, 27.8, 28.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
