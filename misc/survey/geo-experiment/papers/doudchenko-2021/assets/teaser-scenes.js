// ---- shared helpers for the geo-experiment explainer teasers (Japanese-only pages) ----
window.TZ = (function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, attrs) { return H.t2(g, x, y, s, '', attrs || {}); }
  // explanation column: title + lines [[text, size?, fill?, weight?], ...]; null = spacer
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
  // single horizontal bars on a linear axis
  // o: {x0, x1, vmax, y0, rowH, rows:[{label, v, color, lab}], t0, dt, ticks:[..], fmt}
  function bars(g, o) {
    var sc = function (v) { return o.x0 + v / o.vmax * (o.x1 - o.x0); };
    var yEnd = o.y0 + o.rows.length * o.rowH;
    (o.ticks || []).forEach(function (v) {
      el('line', { x1: sc(v), x2: sc(v), y1: o.y0 - 8, y2: yEnd, stroke: C.hair, 'stroke-width': 1 }, g);
      el('text', { x: sc(v), y: yEnd + 22, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.fmt ? o.fmt(v) : String(v);
    });
    el('line', { x1: o.x0, x2: o.x0, y1: o.y0 - 8, y2: yEnd, stroke: C.ink, 'stroke-width': 1.5 }, g);
    var items = [];
    o.rows.forEach(function (r, i) {
      var y = o.y0 + i * o.rowH, bh = o.rowH - 16;
      T(g, o.x0 - 12, y + bh / 2 + 6, r.label, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: o.x0, y: y, width: 0, height: bh, rx: 3, fill: r.color }, g);
      var lab = el('text', { x: sc(r.v) + 8, y: y + bh / 2 + 6, 'font-size': 15, 'font-weight': 600, fill: r.color === C.gray ? C.muted : r.color }, g);
      lab.textContent = r.lab || String(r.v);
      items.push({ rect: rect, lab: lab, w: sc(r.v) - o.x0, t0: o.t0 + i * (o.dt || 0.5) });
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
    var n = o.cards.length, w = 280, gap = 40, x = 480 - (n * w + (n - 1) * gap) / 2;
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
  // polyline path string from points [[x,y],...]
  function path(pts) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(''); }
  return { T: T, panel: panel, bars: bars, renderBars: renderBars, title: title, note: note, fades: fades, path: path };
})();
// =====================================================================
// teaser-scenes.js — Doudchenko, Khosravi, Pouget-Abadie, Lahaie, Lubin, Mirrokni, Spiess, Imbens,
// Synthetic Design: An Optimization Approach to Experimental Design with Synthetic Controls (NeurIPS 2021).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図; series are made up).
// Scene 4 uses Table 1 of the paper (ATET RMSE x 10^3, homogeneous effects, K = 3).
// Colours: orange = random choice of treated units; blue = synthetic design (optimised choice).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '単位が少ないと、<span class="A">ランダムに選んだ処置群</span>と対照群の処置前の推移がずれやすい。', en: '' },
    { ja: '<span class="B">Synthetic Design</span> は、処置する単位と各単位の重みを処置前のデータから同時に選ぶ。', en: '' },
    { ja: '選び方の組合せは膨大で、問題は NP 困難である。論文は混合整数計画として解く。', en: '' },
    { ja: '州別失業率のシミュレーションで、<span class="B">最適化した設計</span>は<span class="A">ランダムに選ぶ方法</span>より RMSE が小さい。', en: '' },
    { ja: '処置地域の選び方を、最適化の問題として定式化した論文である。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  // made-up pre-period series for 10 units over 7 periods
  var rnd = H.rng(7);
  var N = 10, TP = 7;
  var Y = [];
  for (var i = 0; i < N; i++) {
    var lv = 3 + 0.5 * i + rnd() * 0.4, tr = (rnd() - 0.5) * 0.25, row = [];
    for (var t = 0; t < TP; t++) row.push(lv + tr * t + 0.35 * Math.sin(t * 1.3 + i) + (rnd() - 0.5) * 0.3);
    Y.push(row);
  }
  function mean(ids, w) {
    var out = [];
    for (var t = 0; t < TP; t++) {
      var s = 0, ws = 0;
      ids.forEach(function (j, k) { var ww = w ? w[k] : 1; s += ww * Y[j][t]; ws += ww; });
      out.push(s / ws);
    }
    return out;
  }
  var X0 = 90, X1 = 560, YB = 430, YT = 130, VMIN = 2.5, VMAX = 8.5;
  function px(t) { return X0 + t / (TP - 1) * (X1 - X0); }
  function py(v) { return YB - (v - VMIN) / (VMAX - VMIN) * (YB - YT); }
  function axes(g) {
    el('line', { x1: X0, x2: X1, y1: YB, y2: YB, stroke: C.ink, 'stroke-width': 1.5 }, g);
    el('line', { x1: X0, x2: X0, y1: YB, y2: YT - 20, stroke: C.ink, 'stroke-width': 1.5 }, g);
    T(g, X1, YB + 28, '処置前の期間 →', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g, X0, YT - 32, '結果（例：失業率）', { 'font-size': 15, fill: C.muted });
  }
  function line(g, vals, attrs) {
    var d = TZ.path(vals.map(function (v, t) { return [px(t), py(v)]; }));
    var a = { d: d, fill: 'none' }; for (var k in attrs) a[k] = attrs[k];
    return el('path', a, g);
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: random choice =====
    var g1 = S.g[0];
    axes(g1);
    S.thin1 = el('g', {}, g1);
    Y.forEach(function (r) { line(S.thin1, r, { stroke: C.gray, 'stroke-width': 1.5 }); });
    var tr1 = [7, 8, 2], co1 = [0, 1, 3, 4, 5, 6, 9];
    S.tr1 = el('g', {}, g1);
    tr1.forEach(function (j) { line(S.tr1, Y[j], { stroke: C.a, 'stroke-width': 2, opacity: 0.7 }); });
    S.mean1 = el('g', {}, g1);
    line(S.mean1, mean(tr1), { stroke: C.a, 'stroke-width': 4.5 });
    line(S.mean1, mean(co1), { stroke: C.ink, 'stroke-width': 4.5, 'stroke-dasharray': '9 6' });
    T(S.mean1, X1 + 10, py(mean(tr1)[TP - 1]) + 5, '処置群の平均', { 'font-size': 15, fill: C.a, 'font-weight': 600 });
    T(S.mean1, X1 + 10, py(mean(co1)[TP - 1]) + 5, '対照群の平均', { 'font-size': 15, fill: C.ink, 'font-weight': 600 });
    S.p1 = TZ.panel(g1, PX + 60, 180, 'ランダムに3単位を処置', C.a, [['10 単位から 3 単位', 15], null, ['処置前から差があると、', 15, C.muted], ['その差が効果の推定に混ざる', 15, C.muted]]);
    TZ.note(g1, '模式図（系列は架空）');

    // ===== scene 2: choose D and w jointly =====
    var g2 = S.g[1];
    axes(g2);
    var tr2 = [3, 5, 6], wt = [0.4, 0.35, 0.25], co2 = [0, 1, 2, 4, 7, 8, 9], wc = [0.05, 0.1, 0.2, 0.2, 0.25, 0.1, 0.1];
    var mT = mean(tr2, wt), mC = mean(co2, wc);
    // nudge control mean towards the treated mean (schematic: the optimiser makes them close)
    mC = mC.map(function (v, t) { return mT[t] + (v - mT[t]) * 0.25; });
    S.thin2 = el('g', {}, g2);
    Y.forEach(function (r) { line(S.thin2, r, { stroke: C.gray, 'stroke-width': 1.5 }); });
    S.m2a = line(g2, mT, { stroke: C.b, 'stroke-width': 4.5 });
    S.m2b = line(g2, mC, { stroke: C.ink, 'stroke-width': 3, 'stroke-dasharray': '9 6' });
    S.l2 = el('g', {}, g2);
    T(S.l2, X1 + 10, py(mT[TP - 1]) - 18, '処置群の加重平均', { 'font-size': 15, fill: C.b, 'font-weight': 600 });
    T(S.l2, X1 + 10, py(mC[TP - 1]) + 28, '対照群の加重平均', { 'font-size': 15, fill: C.ink, 'font-weight': 600 });
    // chips: D_i and weights
    S.chips = [];
    for (var k = 0; k < N; k++) {
      var cg = el('g', {}, g2), cx = 735 + (k % 5) * 46, cy = 300 + Math.floor(k / 5) * 100;
      var isT = tr2.indexOf(k) >= 0, w = isT ? wt[tr2.indexOf(k)] : wc[co2.indexOf(k)];
      el('rect', { x: cx - 18, y: cy - 18, width: 36, height: 36, rx: 8, fill: isT ? C.b : '#fff', stroke: isT ? C.b : C.ink, 'stroke-width': 1.6 }, cg);
      T(cg, cx, cy + 6, String(k + 1), { 'font-size': 14, 'font-weight': 600, fill: isT ? '#fff' : C.ink, 'text-anchor': 'middle' });
      var bar = el('rect', { x: cx - 14, y: cy + 26, width: 28 * w / 0.4, height: 7, rx: 2, fill: isT ? C.b : C.ink }, cg);
      S.chips.push(cg);
    }
    T(g2, 717, 240, '処置（青）か対照（白）か', { 'font-size': 15, fill: C.ink, 'font-weight': 600 });
    T(g2, 717, 262, '下の棒 = 重み', { 'font-size': 14, fill: C.muted });
    TZ.note(g2, '模式図（系列と重みは架空）');

    // ===== scene 3: NP-hard -> MIP =====
    var g3 = S.g[2];
    var boxes = [
      ['50 州から 7 州を処置にする選び方', '99,884,400 通り', C.ink],
      ['NP 困難', '分割問題からの帰着（論文の定理）', C.a],
      ['混合整数計画', '二次の目的＋線形の制約、SCIP で解く', C.b]
    ];
    S.b3 = boxes.map(function (b, i) {
      var g = el('g', {}, g3), y = 100 + i * 130;
      el('rect', { x: 200, y: y, width: 560, height: 92, rx: 14, fill: '#fff', stroke: b[2], 'stroke-width': 2 }, g);
      T(g, 480, y + 38, b[0], { 'font-size': 20, 'font-weight': 650, fill: b[2], 'text-anchor': 'middle' });
      T(g, 480, y + 70, b[1], { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
      if (i < 2) el('path', { d: 'M480 ' + (y + 96) + 'L480 ' + (y + 124) + 'M472 ' + (y + 114) + 'L480 ' + (y + 124) + 'L488 ' + (y + 114), stroke: C.muted, 'stroke-width': 2, fill: 'none' }, g);
      return g;
    });
    TZ.note(g3, '模式図（組合せの数は 50C7）');

    // ===== scene 4: Table 1 =====
    var g4 = S.g[3];
    T(g4, 300, 92, '全体の効果（ATET）の RMSE ×10³、一様な効果、K = 3', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.bars = TZ.bars(g4, {
      x0: 300, x1: 760, vmax: 14, y0: 130, rowH: 60, t0: 24.8, dt: 0.6, ticks: [0, 4, 8, 12],
      rows: [
        { label: 'two-way（最適化）', v: 8.4, color: C.b },
        { label: 'one-way（最適化）', v: 8.5, color: C.b },
        { label: 'per-unit（最適化）', v: 8.5, color: C.b },
        { label: '合成コントロール（ランダム）', v: 9.7, color: C.a },
        { label: '差の平均（ランダム）', v: 12.1, color: C.a }
      ]
    });
    TZ.note(g4, '論文の表1（BLS 州別失業率、500 回）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['問題', 'NP 困難 → 混合整数計画'], ['RMSE の改善（全体の効果）', '12〜31%']],
      venue: 'NEURIPS 2021', title: ['Synthetic Design: An Optimization Approach', 'to Experimental Design with Synthetic Controls'], tsize: 27,
      sub: '合成コントロールを使う実験の設計を最適化問題として解く',
      authors: ['N. Doudchenko, K. Khosravi, J. Pouget-Abadie, S. Lahaie,', 'M. Lubin, V. Mirrokni, J. Spiess, G. Imbens'], url: 'arxiv.org/abs/2112.00278'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.thin1.setAttribute('opacity', 0.4 + 0.6 * (1 - seg(t, 1.5, 2.5)));
    S.tr1.setAttribute('opacity', seg(t, 1.5, 2.5));
    S.mean1.setAttribute('opacity', seg(t, 3.0, 4.0));
    S.p1.setAttribute('opacity', seg(t, 4.5, 5.3));
    S.chips.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 8.6 + i * 0.25, 9.0 + i * 0.25)); });
    S.thin2.setAttribute('opacity', 0.5);
    S.m2a.setAttribute('opacity', seg(t, 11.5, 12.3));
    S.m2b.setAttribute('opacity', seg(t, 12.3, 13.1));
    S.l2.setAttribute('opacity', seg(t, 13.1, 13.8));
    S.b3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.6 + i * 1.8, 17.3 + i * 1.8)); });
    TZ.renderBars(S.bars, t);
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
