// ---- shared helpers for the geo-experiment explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Zeng, Adjaho, Bucarey, Qin, Zhang, Hoban, Johari & Wager,
// Sequentially-Rerandomized Switchback Experiments (arXiv:2604.02489v1, 2026). Unofficial explainer.
// All scenes are schematics (labelled 模式図); no numbers are read off the paper's figures.
// Scene 1: multi-unit switchback grid; 2: imbalance in lagged outcomes under complete randomisation;
// 3: rerandomisation with a Mahalanobis threshold; 4: blocked SRSB with "stay" groups; 5: title card.
// Colours: orange = complete randomisation (imbalance); blue = SRSB.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '少数の地域を、期ごとに処置と対照に切り替え続ける（多単位の switchback 実験）。', en: '' },
    { ja: '各期を完全ランダム化すると、<span class="A">直前の結果が高い地域が片方の群に偏る</span>ことがある。', en: '' },
    { ja: '<span class="B">SRSB</span> は候補の割当を引き直し、過去の結果の差が閾値より小さいものだけを採用する。', en: '' },
    { ja: '持ち越しがあるときは、前期の処置で地域を2つに分け、その中で再ランダム化する。', en: '' },
    { ja: 'ランダム化を保ったまま、実験中に観測した結果で毎期の釣り合いをとる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 25, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: switchback grid =====
    var g1 = S.g[0], NU = 10, NT = 14, CW = 30, CH = 30, GX = 120, GY = 100;
    var rnd = H.rng(7);
    S.c1 = [];
    for (var t = 0; t < NT; t++) {
      var idx = []; for (var i = 0; i < NU; i++) idx.push(i);
      for (var k = NU - 1; k > 0; k--) { var j = Math.floor(rnd() * (k + 1)); var tmp = idx[k]; idx[k] = idx[j]; idx[j] = tmp; }
      var tr = {}; idx.slice(0, NU / 2).forEach(function (v) { tr[v] = 1; });
      for (var u = 0; u < NU; u++) {
        var r = el('rect', { x: GX + t * CW, y: GY + u * CH, width: CW - 3, height: CH - 3, rx: 3, fill: tr[u] ? C.b : C.gray, opacity: 0 }, g1);
        S.c1.push({ e: r, t: t });
      }
    }
    for (var u2 = 0; u2 < NU; u2++) T(g1, GX - 10, GY + u2 * CH + 20, '地域' + (u2 + 1), { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    T(g1, GX, GY + NU * CH + 26, '期 t →', { 'font-size': 14, fill: C.muted });
    S.p1 = TZ.panel(g1, PX, 140, '多単位の switchback 実験', C.ink, [['各期に N/2 の地域を処置する', 15], null, ['難しさ', 15, C.muted, 600], ['・地域の数が少ない', 15], ['・地域ごとの差が大きい', 15], ['・季節性やトレンドがある', 15], ['・効果が次の期に持ち越す', 15]]);
    T(g1, GX, GY - 20, '青 = 処置、灰 = 対照', { 'font-size': 14, fill: C.muted });
    TZ.note(g1, '模式図');

    // ===== scene 2: imbalance under complete randomisation =====
    var g2 = S.g[1], AY0 = 430, AY1 = 110;
    function yv(v) { return AY0 - (v + 2) / 4 * (AY0 - AY1); }
    el('line', { x1: 120, x2: 120, y1: AY1 - 10, y2: AY0, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, 110, AY1 - 24, '直前の期の結果 Y(t−1)', { 'font-size': 15, fill: C.muted });
    var vals = [1.6, 1.2, 0.9, 0.6, 0.3, 0.0, -0.4, -0.8, -1.1, -1.5];
    var trA = [1, 1, 0, 1, 0, 1, 0, 1, 0, 0];   // imbalanced draw: treated mean higher
    S.d2 = [];
    var mT = 0, mC = 0;
    vals.forEach(function (v, i) {
      var isT = trA[i] === 1, x = isT ? 220 : 400;
      if (isT) mT += v / 5; else mC += v / 5;
      var c = el('circle', { cx: x + (i % 2) * 22 - 11, cy: yv(v), r: 10, fill: isT ? C.a : '#fff', stroke: C.a, 'stroke-width': 2.2, opacity: 0 }, g2);
      S.d2.push({ e: c, i: i });
    });
    T(g2, 220, AY0 + 28, '処置群', { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
    T(g2, 400, AY0 + 28, '対照群', { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
    S.m2 = el('g', {}, g2);
    el('line', { x1: 180, x2: 260, y1: yv(mT), y2: yv(mT), stroke: C.a, 'stroke-width': 3 }, S.m2);
    el('line', { x1: 360, x2: 440, y1: yv(mC), y2: yv(mC), stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '6 4' }, S.m2);
    el('line', { x1: 300, x2: 300, y1: yv(mT), y2: yv(mC), stroke: C.a, 'stroke-width': 2 }, S.m2);
    T(S.m2, 310, (yv(mT) + yv(mC)) / 2 + 5, '差', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    S.p2 = TZ.panel(g2, PX, 160, '完全ランダム化', C.a, [['処置の前から群の平均が違う', 15], null, ['過去の結果は今期の結果を', 15], ['よく予測するので、', 15], ['差の平均がこの偏りの分だけ', 15], ['ずれやすい', 15]]);
    TZ.note(g2, '模式図（1つの期の割当の例）');

    // ===== scene 3: rerandomisation =====
    var g3 = S.g[2], BX0 = 200, BX1 = 560, DMAX = 8, CT = 2.2;
    function bx(d) { return BX0 + d / DMAX * (BX1 - BX0); }
    T(g3, BX0, 100, 'マハラノビス距離 d', { 'font-size': 15, fill: C.muted });
    var ds = [6.1, 3.4, 7.3, 4.6, 1.3];
    S.b3 = ds.map(function (d, i) {
      var y = 130 + i * 56;
      T(g3, BX0 - 14, y + 26, '候補 ' + (i + 1), { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      var ok = d < CT;
      var r = el('rect', { x: BX0, y: y + 8, width: 0, height: 28, rx: 4, fill: ok ? C.b : C.gray }, g3);
      var lab = T(g3, bx(d) + 10, y + 28, ok ? '採用' : '棄却', { 'font-size': 15, 'font-weight': 650, fill: ok ? C.b : C.muted });
      return { r: r, l: lab, w: bx(d) - BX0, i: i };
    });
    el('line', { x1: BX0, x2: BX0, y1: 120, y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    S.th3 = el('g', {}, g3);
    el('line', { x1: bx(CT), x2: bx(CT), y1: 112, y2: 420, stroke: C.b, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, S.th3);
    T(S.th3, bx(CT), 444, '閾値 c', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.p3 = TZ.panel(g3, PX, 150, 'SRSB（各期 t で）', C.b, [['① 過去の結果と共変量から', 15], ['　釣り合わせる変数 H を作る', 15], ['② N/2 を処置する候補を引く', 15], ['③ 群の平均の差の', 15], ['　マハラノビス距離 d &lt; c なら採用', 15], null, ['例：c = χ²(0.01) の分位点', 14, C.muted], ['（候補の約1%が通る）', 14, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: blocked SRSB =====
    var g4 = S.g[3], RX0 = 200, RX1 = 300, RY = 110, RH = 36;
    T(g4, RX0 + 15, RY - 18, 't−1', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g4, RX1 + 15, RY - 18, 't', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    var prev = [1, 1, 1, 1, 0, 0, 0, 0], cur = [1, 1, 0, 0, 1, 1, 0, 0];
    S.r4 = [];
    for (var q = 0; q < 8; q++) {
      var yy = RY + q * RH + (q >= 4 ? 24 : 0);
      el('rect', { x: RX0, y: yy, width: 30, height: RH - 6, rx: 4, fill: prev[q] ? C.b : C.gray }, g4);
      var rc = el('rect', { x: RX1, y: yy, width: 30, height: RH - 6, rx: 4, fill: cur[q] ? C.b : C.gray, opacity: 0 }, g4);
      var stay = prev[q] === cur[q];
      var hl = el('rect', { x: RX0 - 8, y: yy - 4, width: RX1 - RX0 + 46, height: RH + 2, rx: 8, fill: 'none', stroke: C.b, 'stroke-width': 2.5, opacity: 0 }, g4);
      S.r4.push({ c: rc, h: stay ? hl : null });
    }
    S.br4 = el('g', {}, g4);
    [[RY, 'G⁽¹⁾：前期に処置'], [RY + 4 * RH + 24, 'G⁽⁰⁾：前期に対照']].forEach(function (b) {
      el('path', { d: 'M' + (RX0 - 20) + ' ' + b[0] + ' l-10 0 l0 ' + (4 * RH - 6) + ' l10 0', fill: 'none', stroke: C.ink, 'stroke-width': 1.5 }, S.br4);
      T(S.br4, RX0 - 38, b[0] + 2 * RH, b[1], { 'font-size': 14, fill: C.ink, 'text-anchor': 'end' });
    });
    T(g4, RX1 + 50, RY + RH - 10, '(1,1)', { 'font-size': 14, fill: C.b, 'font-weight': 650 });
    T(g4, RX1 + 50, RY + 7 * RH + 14, '(0,0)', { 'font-size': 14, fill: C.b, 'font-weight': 650 });
    S.p4 = TZ.panel(g4, PX - 40, 150, 'ブロック化した SRSB', C.b, [['① 前期の処置で2つのブロックに分ける', 15], ['② 各ブロックの中で半分を処置し、', 15], ['　ブロックごとに再ランダム化', 15], null, ['続けて処置 (1,1) と続けて対照 (0,0)', 15, C.ink, 600], ['がどちらも N/4 になり、比べやすい', 15, C.ink, 600], null, ['推定対象は (1,1) と (0,0) の差', 14, C.muted]]);
    TZ.note(g4, '模式図（1次の持ち越し）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['設計', '毎期の再ランダム化'], ['推論', 'ランダム化推論と T→∞ の CLT']],
      venue: 'ARXIV 2026 · PREPRINT', title: ['Sequentially-Rerandomized', 'Switchback Experiments'], tsize: 30,
      sub: '逐次的に再ランダム化する switchback 実験',
      authors: ['Zhenghao Zeng, Christopher Adjaho, Alonso Bucarey, Chao Qin,', 'Ruixuan Zhang, Paul Hoban, Ramesh Johari, Stefan Wager'], url: 'arxiv.org/abs/2604.02489'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var u1 = seg(t, 0.6, 4.6) * 14;
    S.c1.forEach(function (c) { c.e.setAttribute('opacity', u1 > c.t ? 1 : 0); });
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    S.d2.forEach(function (d) { d.e.setAttribute('opacity', seg(t, 8.8 + d.i * 0.2, 9.2 + d.i * 0.2)); });
    S.m2.setAttribute('opacity', seg(t, 11.4, 12.2));
    S.p2.setAttribute('opacity', seg(t, 12.4, 13.2));
    S.th3.setAttribute('opacity', seg(t, 16.6, 17.2));
    S.b3.forEach(function (b) {
      var a = 17.4 + b.i * 1.1;
      b.r.setAttribute('width', b.w * seg(t, a, a + 0.7));
      b.l.setAttribute('opacity', seg(t, a + 0.6, a + 0.9));
    });
    S.p3.setAttribute('opacity', seg(t, 18.0, 18.8));
    S.br4.setAttribute('opacity', seg(t, 25.6, 26.4));
    S.r4.forEach(function (r, i) {
      r.c.setAttribute('opacity', seg(t, 27.0 + (i % 4) * 0.25, 27.4 + (i % 4) * 0.25));
      if (r.h) r.h.setAttribute('opacity', seg(t, 28.8, 29.4));
    });
    S.p4.setAttribute('opacity', seg(t, 27.2, 28.0));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
