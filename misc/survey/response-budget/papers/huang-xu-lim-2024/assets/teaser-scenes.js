// ---- shared helpers for the appointment-slot explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Huang, Xu, Lim, Marketing mix optimisation with practical constraints
// (Int. J. Operational Research 2024; arXiv 2101.03663). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses numbers from the paper's Table 2, Table 3 and text.
// Colours: orange = direct MIQP formulation; blue = perspective reformulation (MISOCP).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '販促の支出を組み直すとき、「変えるなら一定幅以上」「変えるのは m 個まで」という条件が付く。', en: '' },
    { ja: 'そのまま書くと<span class="A">混合整数二次計画</span>になり、探索の木が大きくなって時間内に解き終わらない。', en: '' },
    { ja: '<span class="B">パースペクティブ再定式化</span>で連続緩和をきつくし、二次錐計画として解く。', en: '' },
    { ja: '2,835 問の合成データで、100 秒以内に最適解が求まった問題は 37 問から 1,995 問に増えた。', en: '' },
    { ja: '実務の組合せの制約を入れた販促の配分を、ソルバーで速く解けるようにした研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 670;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: spend changes per activity, with dead zone =====
    var g1 = S.g[0];
    var ZX = 330, SC = 9;   // zero line, px per %
    T(g1, 70, 80, '施策ごとの支出の変化（基準の支出に対する %）', { 'font-size': 15, fill: C.muted });
    el('rect', { x: ZX - 10 * SC, y: 100, width: 20 * SC, height: 300, fill: C.panel }, g1);
    el('line', { x1: ZX, y1: 100, x2: ZX, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, ZX, 425, '0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g1, ZX - 10 * SC, 425, '−10%', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g1, ZX + 10 * SC, 425, '+10%', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g1, ZX, 455, '灰色の帯（0 以外）には入れない', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    var CH = [['テレビ', 18], ['チラシ', 0], ['クーポン', -14], ['DM', 0], ['デジタル', 12], ['試供品', 0]];
    S.r1 = CH.map(function (c, i) {
      var y = 115 + i * 47;
      T(g1, 70, y + 22, c[0], { 'font-size': 15, fill: C.ink });
      var w = Math.abs(c[1]) * SC;
      var r = el('rect', { x: c[1] >= 0 ? ZX : ZX - w, y: y + 6, width: w, height: 24, rx: 3, fill: c[1] ? C.b : C.gray }, g1);
      if (!c[1]) el('circle', { cx: ZX, cy: y + 18, r: 5, fill: C.muted }, g1);
      return r;
    });
    S.p1 = TZ.panel(g1, PX, 140, '実務の条件', C.ink, [['変えるなら |xᵢ| ≥ δᵢ', 15], ['変える施策は m 個まで', 15], null, ['収益は凹の二次関数', 15, C.muted], ['fᵢ(xᵢ) = θᵢxᵢ² + φᵢxᵢ + ψᵢ', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: branch-and-bound tree grows =====
    var g2 = S.g[1];
    S.tree = [];
    (function rec(x, y, dx, d) {
      if (d > 5) return;
      [-1, 1].forEach(function (s) {
        var l = el('line', { x1: x, y1: y, x2: x + s * dx, y2: y + 62, stroke: C.a, 'stroke-width': 1.4, 'stroke-opacity': 0.7 }, g2);
        var c = el('circle', { cx: x + s * dx, cy: y + 62, r: 5, fill: C.a }, g2);
        S.tree.push({ l: l, c: c, d: d });
        rec(x + s * dx, y + 62, dx / 2, d + 1);
      });
    })(330, 110, 150, 0);
    el('circle', { cx: 330, cy: 110, r: 7, fill: C.a }, g2);
    T(g2, 330, 90, '二値変数 zᵢᴸ, zᵢᴿ で分ける', { 'font-size': 15, fill: C.a, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, PX, 140, 'MIQP のまま解くと', C.a, [['連続緩和がゆるい', 15], ['→ 木が大きくなる', 15], null, ['100 秒でのギャップの', 15, C.muted], ['中央値 4.08%', 15, C.a, 600]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: perspective function =====
    var g3 = S.g[2];
    var X0 = 90, Y0 = 120, W = 460, HH = 300;
    el('line', { x1: X0, y1: Y0 + HH, x2: X0 + W, y2: Y0 + HH, stroke: C.ink, 'stroke-width': 1.3 }, g3);
    el('line', { x1: X0, y1: Y0, x2: X0, y2: Y0 + HH, stroke: C.ink, 'stroke-width': 1.3 }, g3);
    T(g3, X0 + W, Y0 + HH + 26, '変化 x', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g3, X0 + 8, Y0 - 12, '二次の項 θx²/z の大きさ（z を固定した断面）', { 'font-size': 14, fill: C.muted });
    function para(zv) {
      var d = '';
      for (var k = 0; k <= 50; k++) { var u = k / 50, v = u * u / zv; if (v > 1.05) break; d += (k ? 'L' : 'M') + (X0 + u * W).toFixed(1) + ',' + (Y0 + HH - v * HH * 0.9).toFixed(1); }
      return d;
    }
    S.pz = [1, 0.5, 0.25].map(function (zv, i) {
      var g = el('g', {}, g3);
      el('path', { d: para(zv), fill: 'none', stroke: i ? C.b : C.ink, 'stroke-width': 2.4, 'stroke-opacity': i ? 0.9 - 0.25 * i : 1 }, g);
      return g;
    });
    S.lz = el('g', {}, g3);
    T(S.lz, X0 + W - 4, Y0 + HH - 40, '黒：z = 1（元の式と同じ）', { 'font-size': 14, fill: C.ink, 'text-anchor': 'end' });
    T(S.lz, X0 + W * 0.36, Y0 + 20, 'z が小さいほど急', { 'font-size': 14, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 140, 'パースペクティブ', C.b, [['θᵢxᵢ² → θᵢxᵢ² / zᵢᴸᴿ', 15], ['整数の解では値は同じ', 15], ['連続緩和がきつくなる', 15], null, ['eᵢ と二次錐の制約で書く', 15, C.muted], ['→ MISOCP', 15, C.b, 600]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: results =====
    var g4 = S.g[3];
    T(g4, 70, 80, '100 秒以内に最適解が求まった問題（全 2,835 問）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    var BX = 200, BW = 400;
    S.b4 = [['MIQP', 37, C.a], ['MISOCP', 1995, C.b]].map(function (r, i) {
      var y = 115 + i * 70;
      T(g4, BX - 14, y + 30, r[0], { 'font-size': 16, fill: r[2], 'text-anchor': 'end', 'font-weight': 600 });
      el('rect', { x: BX, y: y + 8, width: BW, height: 34, rx: 4, fill: 'none', stroke: C.hair }, g4);
      var rect = el('rect', { x: BX, y: y + 8, width: 0, height: 34, rx: 4, fill: r[2] }, g4);
      var lab = el('text', { x: BX + 8, y: y + 31, 'font-size': 16, 'font-weight': 650, fill: r[2] }, g4);
      lab.textContent = r[1].toLocaleString('en-US') + ' 問';
      return { r: rect, lab: lab, w: BW * r[1] / 2835, t0: 24.6 + i * 0.8 };
    });
    S.c4 = el('g', {}, g4);
    T(S.c4, 70, 320, '食品小売の事例（決定変数 約 3,000）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    T(S.c4, 90, 370, 'MIQP', { 'font-size': 16, fill: C.a, 'font-weight': 600 });
    T(S.c4, 220, 370, '600 秒（上限）でギャップ 0.0120%', { 'font-size': 16, fill: C.a });
    T(S.c4, 90, 412, 'MISOCP', { 'font-size': 16, fill: C.b, 'font-weight': 600 });
    T(S.c4, 220, 412, '1.38 秒で最適解', { 'font-size': 16, fill: C.b, 'font-weight': 600 });
    S.p4 = TZ.panel(g4, PX, 140, 'ギャップの中央値', C.ink, [['MIQP 4.08%', 16, C.a, 600], ['MISOCP 0.00%', 16, C.b, 600], null, ['計算時間 −91%', 15, C.muted], ['節点の数 −99%', 15, C.muted]]);
    TZ.note(g4, '論文の Table 2、Table 3 と本文の値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['100 秒で最適解（2,835 問中）', '37 → 1,995 問'], ['食品小売の事例', '600 秒 → 1.38 秒']],
      venue: 'INT. J. OPERATIONAL RESEARCH 2024', title: ['Marketing Mix Optimisation', 'with Practical Constraints'], tsize: 32,
      sub: '実務の制約つきのマーケティング・ミックスの最適化', authors: ['H.-C. Huang, J. Xu, A. Lim'], url: 'doi.org/10.1504/IJOR.2024.141330'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.r1.forEach(function (r, i) { r.setAttribute('opacity', seg(t, 1.0 + i * 0.4, 1.5 + i * 0.4)); });
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.6));
    S.tree.forEach(function (n) { var o = seg(t, 8.6 + n.d * 0.6, 9.1 + n.d * 0.6); n.l.setAttribute('opacity', o); n.c.setAttribute('opacity', o); });
    S.p2.setAttribute('opacity', seg(t, 11.6, 12.4));
    S.pz.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.8 + i * 1.0, 17.4 + i * 1.0)); });
    S.lz.setAttribute('opacity', seg(t, 19.0, 19.6));
    S.p3.setAttribute('opacity', seg(t, 19.6, 20.4));
    S.b4.forEach(function (b) { b.r.setAttribute('width', b.w * seg(t, b.t0, b.t0 + 0.8)); b.lab.setAttribute('x', 200 + Math.max(b.w * seg(t, b.t0, b.t0 + 0.8), 0) + 8); b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9)); });
    S.c4.setAttribute('opacity', seg(t, 27.0, 27.6));
    S.p4.setAttribute('opacity', seg(t, 28.2, 29.0));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
