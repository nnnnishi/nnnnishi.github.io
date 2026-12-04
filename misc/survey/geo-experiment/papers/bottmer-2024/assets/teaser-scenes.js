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
// teaser-scenes.js — Bottmer, Imbens, Spiess, Warnick, A Design-Based Perspective on Synthetic Control
// Methods (JBES 2024; read as the arXiv version dated 7 October 2021). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図; the weights in scenes 2-3 are made up).
// Scene 4 uses Table 3 of the paper (CPS log wage, N = 5, RMSE).
// Colours: orange = standard SC bias / difference in means; blue = MUSC.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '設計に基づく見方では、<span class="B">処置する単位と時点がランダムに選ばれる</span>ことを不確実性の源とみる。', en: '' },
    { ja: '<span class="A">通常の合成コントロール</span>では、ある単位が対照に使われる重みの合計が、処置される確率と釣り合わない。', en: '' },
    { ja: '<span class="B">MUSC</span> は、切片を許し、各単位の対照としての重みの合計を釣り合わせて不偏にする。', en: '' },
    { ja: 'CPS の5州のデータで、<span class="B">MUSC</span> の RMSE は<span class="A">差の平均</span>の半分以下になる。', en: '' },
    { ja: 'ランダム化したジオ実験で合成コントロールを使う根拠を与える論文である。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;
  var NODES = { AZ: [200, 380], CA: [330, 160], NY: [460, 380] };

  function arrow(g, a, b, w, color, label) {
    var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L;
    var off = 10, nx = -uy * off, ny = ux * off;              // offset so A->B and B->A do not overlap
    var x1 = a[0] + ux * 40 + nx, y1 = a[1] + uy * 40 + ny, x2 = b[0] - ux * 46 + nx, y2 = b[1] - uy * 46 + ny;
    var gg = el('g', {}, g);
    el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, 'stroke-width': 1.5 + w * 7, 'stroke-linecap': 'round' }, gg);
    var hx = x2 + ux * 10, hy = y2 + uy * 10;
    el('path', { d: 'M' + hx + ' ' + hy + 'L' + (x2 - uy * 9) + ' ' + (y2 + ux * 9) + 'L' + (x2 + uy * 9) + ' ' + (y2 - ux * 9) + 'Z', fill: color }, gg);
    T(gg, (x1 + x2) / 2 + nx * 2.6, (y1 + y2) / 2 + ny * 2.6 + 5, label, { 'font-size': 15, 'font-weight': 600, fill: color, 'text-anchor': 'middle' });
    return gg;
  }
  function nodes(g, hi) {
    Object.keys(NODES).forEach(function (k) {
      var p = NODES[k];
      el('circle', { cx: p[0], cy: p[1], r: 36, fill: k === hi ? '#FCEBDF' : '#fff', stroke: k === hi ? C.a : C.ink, 'stroke-width': 2 }, g);
      T(g, p[0], p[1] + 7, k, { 'font-size': 20, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: random unit x random period =====
    var g1 = S.g[0];
    var NR = 6, NC = 10, gx = 130, gy = 120, cw = 42, ch = 46;
    for (var i = 0; i < NR; i++) {
      T(g1, gx - 12, gy + i * ch + 30, '単位 ' + (i + 1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
      for (var t = 0; t < NC; t++) el('rect', { x: gx + t * cw, y: gy + i * ch, width: cw - 4, height: ch - 4, rx: 4, fill: '#fff', stroke: C.hair, 'stroke-width': 1.4 }, g1);
    }
    T(g1, gx, gy + NR * ch + 26, '期間 →', { 'font-size': 15, fill: C.muted });
    S.hl = el('rect', { x: gx, y: gy, width: cw - 4, height: ch - 4, rx: 4, fill: C.b }, g1);
    S.cellPos = [[2, 7], [5, 1], [0, 4], [3, 9], [1, 2], [4, 6], [3, 8]];
    S.cw = cw; S.ch = ch; S.gx = gx; S.gy = gy;
    S.p1 = TZ.panel(g1, PX, 170, 'ランダムなのは割当', C.b, [['処置するのは 1 単位 × 1 期', 15], ['どの単位も確率 1/N', 15], ['どの期間も確率 1/T', 15], null, ['潜在的な結果は固定と考える', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: SC flow imbalance =====
    var g2 = S.g[1];
    nodes(g2, 'CA');
    S.a2 = [
      arrow(g2, NODES.AZ, NODES.CA, 0.9, C.a, '0.9'),
      arrow(g2, NODES.AZ, NODES.NY, 0.1, C.muted, '0.1'),
      arrow(g2, NODES.NY, NODES.CA, 0.8, C.a, '0.8'),
      arrow(g2, NODES.NY, NODES.AZ, 0.2, C.muted, '0.2'),
      arrow(g2, NODES.CA, NODES.AZ, 0.5, C.muted, '0.5'),
      arrow(g2, NODES.CA, NODES.NY, 0.5, C.muted, '0.5')
    ];
    S.p2 = TZ.panel(g2, PX, 170, '矢印 = 処置単位 → 対照の重み', C.a, [['CA が対照に使われる重みの合計', 15], ['0.9 + 0.8 = 1.7', 16, C.a, 650], ['CA が処置されるときに出る重みは 1', 15], null, ['釣り合わないので推定が偏る', 15, C.muted]]);
    TZ.note(g2, '模式図（論文の3州の例、重みは架空）');

    // ===== scene 3: MUSC balanced =====
    var g3 = S.g[2];
    nodes(g3, null);
    S.a3 = [
      arrow(g3, NODES.AZ, NODES.CA, 0.5, C.b, '0.5'), arrow(g3, NODES.AZ, NODES.NY, 0.5, C.b, '0.5'),
      arrow(g3, NODES.NY, NODES.CA, 0.5, C.b, '0.5'), arrow(g3, NODES.NY, NODES.AZ, 0.5, C.b, '0.5'),
      arrow(g3, NODES.CA, NODES.AZ, 0.5, C.b, '0.5'), arrow(g3, NODES.CA, NODES.NY, 0.5, C.b, '0.5')
    ];
    S.p3 = TZ.panel(g3, PX, 170, '流れの釣り合い', C.b, [['どの単位も、入る重みの合計', 15], ['= 出る重みの合計（= 1）', 15, C.b, 650], null, ['3単位では差の平均と同じ', 15, C.muted], ['似た対照が多ければ SC に近い', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: Table 3, N = 5, log wage =====
    var g4 = S.g[3];
    T(g4, 300, 92, '対数賃金の RMSE（5州、効果は 0）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.bars = TZ.bars(g4, {
      x0: 300, x1: 780, vmax: 0.16, y0: 130, rowH: 60, t0: 24.8, dt: 0.6, ticks: [0, 0.05, 0.1, 0.15],
      fmt: function (v) { return v.toFixed(2); },
      rows: [
        { label: '差の平均', v: 0.144, color: C.a },
        { label: 'LASSO', v: 0.116, color: C.gray },
        { label: '合成コントロール', v: 0.079, color: C.gray },
        { label: 'MUSC', v: 0.057, color: C.b },
        { label: '差の差', v: 0.055, color: C.gray }
      ]
    });
    TZ.note(g4, '論文の表3（CPS 州別データ）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['提案', 'MUSC 推定量'], ['分散', '正確な式と不偏推定量']],
      venue: 'JOURNAL OF BUSINESS & ECONOMIC STATISTICS 2024', title: ['A Design-Based Perspective on', 'Synthetic Control Methods'], tsize: 32,
      sub: '合成コントロール法を割当のランダム性から見直す',
      authors: ['Lea Bottmer, Guido W. Imbens, Jann Spiess, Merrill J. Warnick'], url: 'arxiv.org/abs/2101.09398'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var k = Math.min(S.cellPos.length - 1, Math.max(0, Math.floor((t - 1) / 0.5)));
    var p = S.cellPos[k];
    S.hl.setAttribute('x', S.gx + p[1] * S.cw);
    S.hl.setAttribute('y', S.gy + p[0] * S.ch);
    S.hl.setAttribute('opacity', seg(t, 0.8, 1.2));
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    S.a2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.6 + i * 0.5, 9.1 + i * 0.5)); });
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.8));
    S.a3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.6 + i * 0.4, 17.0 + i * 0.4)); });
    S.p3.setAttribute('opacity', seg(t, 19.4, 20.2));
    TZ.renderBars(S.bars, t);
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
