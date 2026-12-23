// ---- shared helpers for the explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Krause & Oosterhuis, Unified Slate and Top-k User Modeling Under the Mixed Multinomial Logit Model (SIGIR-AP 2026).
// Unofficial explainer. Scenes 1-3 follow the paper's restaurant example (Sections 3 and 4.6); positions are schematic.
// The percentages in scene 2 are printed in the table of Figure 1; scene 4 plots Choice% from Table 2.
// Colours: orange = MNL, one preference point; blue = MXL, a distribution of preferences.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">MNL</span> は利用者の好みを1点で表し、点数の高い順に似たアイテムを並べる。', en: '' },
    { ja: 'そのため、<span class="A">何も選ばれない確率</span>を大きく見誤る。', en: '' },
    { ja: '<span class="B">MXL</span> は好みを分布で表し、別の好みに応えるアイテムを加える。', en: '' },
    { ja: '好みが分布に従う半合成データでは、<span class="B">MXL の貪欲法</span>のリストがより多く選ばれた。', en: '' },
    { ja: '損失を替えるだけで、上位 k 件の推薦とリスト推薦を1つのモデルで扱える。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  function shops(g, y) {   // 2 Italian + 5 Chinese
    var out = [];
    T(g, 70, y - 18, 'イタリア料理店', { 'font-size': 16, fill: C.muted }); T(g, 280, y - 18, '中華料理店', { 'font-size': 16, fill: C.muted });
    for (var i = 0; i < 7; i++) {
      var it = i < 2, x = it ? 70 + i * 74 : 280 + (i - 2) * 74, q = el('g', {}, g);
      var r = el('rect', { x: x, y: y, width: 62, height: 62, rx: 10, fill: C.panel, stroke: C.gray, 'stroke-width': 1.8 }, q);
      var t = T(q, x + 31, y + 40, it ? '伊' + (i + 1) : '中' + (i - 1), { 'font-size': 20, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
      out.push({ r: r, t: t });
    }
    return out;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 56, '利用者は半々の確率で、どちらかの料理を食べたくなる', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.s1 = shops(g1, 116);
    S.b1 = el('g', {}, g1);
    el('rect', { x: 70, y: 270, width: 572, height: 170, rx: 14, fill: '#FCEBDF' }, S.b1);
    T(S.b1, 100, 310, '2軒のリスト（MNL の点数順）', { 'font-size': 17, 'font-weight': 600, fill: C.a });
    ['伊1', '伊2'].forEach(function (s, i) { el('rect', { x: 100 + i * 110, y: 334, width: 92, height: 76, rx: 12, fill: '#fff', stroke: C.a, 'stroke-width': 2.2 }, S.b1); T(S.b1, 146 + i * 110, 381, s, { 'font-size': 26, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' }); });
    T(S.b1, 340, 366, '中華を食べたい日には', { 'font-size': 17, fill: C.ink }); T(S.b1, 340, 394, '選べる店がない', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.p1 = TZ.panel(g1, PX, 170, '好みは1点', C.a, [['店の少ないイタリア料理は', 16], ['1軒あたりで選ばれやすく、', 16], ['点数が高くなる', 16], null, ['似た店どうしの奪い合いは', 16], ['表せない', 16]]);
    TZ.note(g1, '論文の例による模式図');

    // ===== scene 2 =====
    var g2 = S.g[1], bx = 230, W = 5.6;
    T(g2, 70, 56, '何も選ばれない確率', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.s2 = [['中華 2 軒', 7, 50], ['1 軒ずつ', 4, 0], ['イタリア 2 軒', 3, 50]].map(function (r, i) {
      var y = 92 + i * 122, g = el('g', {}, g2);
      T(g, bx - 18, y + 46, r[0], { 'font-size': 18, 'font-weight': 600, fill: C.ink, 'text-anchor': 'end' });
      var a = el('rect', { x: bx, y: y, width: 0, height: 34, fill: C.a }, g), b = el('rect', { x: bx, y: y + 42, width: 0, height: 34, fill: C.gray }, g);
      var ta = T(g, bx + r[1] * W + 10, y + 24, r[1] + '%', { 'font-size': 18, 'font-weight': 650, fill: C.a }), tb = T(g, bx + r[2] * W + 10, y + 66, r[2] + '%', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
      return { a: a, b: b, aw: r[1] * W, bw: r[2] * W, ta: ta, tb: tb };
    });
    el('line', { x1: bx, x2: bx, y1: 80, y2: 424, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    S.p2 = TZ.panel(g2, PX, 150, null, null, [['MNL の推定', 18, C.a, 650], ['正しい値', 18, C.muted, 650], null, ['MNL の最良は', 16], ['イタリア 2 軒（3%）', 16, C.a, 600], null, ['本当の最良は', 16], ['1 軒ずつ（0%）', 16, C.ink, 600]]);
    TZ.note(g2, '論文の Figure 1 の表から作図');

    // ===== scene 3 =====
    var g3 = S.g[2];
    T(g3, 70, 56, '好みを分布から何度も引く', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.c3 = el('path', { d: 'M80 262C200 258 250 104 350 104C450 104 500 258 620 262Z', fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, g3);
    el('line', { x1: 70, x2: 630, y1: 262, y2: 262, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, 70, 288, '← イタリア料理', { 'font-size': 15, fill: C.muted }); T(g3, 630, 288, '中華料理 →', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    var R = H.rng(5);
    S.d3 = []; for (var i = 0; i < 26; i++) { var u = (R() + R() + R()) / 3, x = 90 + u * 520; S.d3.push(el('circle', { cx: x, cy: 262 - 12 - R() * 26, r: 5, fill: C.b }, g3)); }
    S.b3 = el('g', {}, g3);
    el('rect', { x: 70, y: 312, width: 572, height: 140, rx: 14, fill: C.bsoft }, S.b3);
    T(S.b3, 100, 390, '2軒のリスト', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    ['伊1', '中1'].forEach(function (s, i) { el('rect', { x: 230 + i * 110, y: 344, width: 92, height: 76, rx: 12, fill: '#fff', stroke: C.b, 'stroke-width': 2.2 }, S.b3); T(S.b3, 276 + i * 110, 391, s, { 'font-size': 26, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' }); });
    T(S.b3, 462, 390, 'どちらの日も選べる', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.p3 = TZ.panel(g3, PX, 150, '貪欲法', C.b, [['何も選ばれない確率が', 16], ['最も下がるアイテムを', 16], ['1件ずつ足す', 16], null, ['学習には、見せたリストと', 16], ['選ばれなかったアイテムの', 16], ['記録が要る', 16]]);
    TZ.note(g3, '論文の例による模式図');

    // ===== scene 4 =====
    var g4 = S.g[3], X0 = 250, V = 440;
    T(g4, 70, 56, '4件のリストから何かが選ばれる割合', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.s4 = [['MNL', '点数順', 0.504, C.a, C.a], ['Diag. MXL', '点数順', 0.610, '#9DB7F2', C.b], ['Diag. MXL', '貪欲法', 0.727, C.b, C.b], ['正解のモデル', '貪欲法', 0.827, C.gray, C.ink]].map(function (r, i) {
      var y = 90 + i * 90;
      T(g4, X0 - 16, y + 24, r[0], { 'font-size': 18, 'font-weight': 600, fill: r[4], 'text-anchor': 'end' });
      T(g4, X0 - 16, y + 48, r[1], { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
      return { r: el('rect', { x: X0, y: y, width: 0, height: 58, fill: r[3] }, g4), w: r[2] * V, n: T(g4, X0 + r[2] * V + 12, y + 37, r[2].toFixed(3), { 'font-size': 20, 'font-weight': 650, fill: r[4] }) };
    });
    el('line', { x1: X0, x2: X0, y1: 78, y2: 430, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.p4 = TZ.panel(g4, PX + 10, 150, '設定', C.ink, [['SASRec を使うモデル', 16], ['どうしの比較', 16], null, ['利用者の代わりに MXL が', 16], ['選択を発生させた', 16], null, ['nDCG の差は小さい', 16], ['（0.598 と 0.601）', 16]]);
    TZ.note(g4, '論文の Table 2 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['利用者の好み', '1点から分布へ'], ['リストの目的', '何かが選ばれる確率']],
      venue: 'SIGIR-AP 2026', title: ['Unified Slate and Top-k User Modeling', 'Under the Mixed Multinomial Logit Model'], tsize: 32,
      sub: '混合多項ロジットモデルによるリスト推薦と上位 k 件推薦の統一的な利用者モデル', authors: ['Thorsten Krause, Harrie Oosterhuis'], url: 'arxiv.org/abs/2611.39930'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var k1 = seg(t, 2.0, 2.8);
    S.s1.forEach(function (q, i) { q.r.setAttribute('stroke', i < 2 ? H.mix(C.gray, C.a, k1) : C.gray); q.r.setAttribute('fill', i < 2 ? H.mix(C.panel, '#FCEBDF', k1) : C.panel); });
    S.b1.setAttribute('opacity', seg(t, 3.0, 3.8)); S.p1.setAttribute('opacity', seg(t, 4.2, 5.0));
    S.s2.forEach(function (r, i) {
      var k = seg(t, 8.8 + i * 0.4, 9.6 + i * 0.4), q = seg(t, 10.6 + i * 0.4, 11.5 + i * 0.4);
      r.a.setAttribute('width', r.aw * k); r.ta.setAttribute('opacity', k); r.b.setAttribute('width', r.bw * q); r.tb.setAttribute('opacity', q);
    });
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));
    S.c3.setAttribute('opacity', seg(t, 16.6, 17.4));
    S.d3.forEach(function (d, i) { d.setAttribute('opacity', 0.75 * seg(t, 17.2 + i * 0.05, 17.6 + i * 0.05)); });
    S.b3.setAttribute('opacity', seg(t, 19.2, 20)); S.p3.setAttribute('opacity', seg(t, 19.8, 20.6));
    S.s4.forEach(function (r, i) { var k = seg(t, 24.8 + i * 0.7, 25.9 + i * 0.7); r.r.setAttribute('width', r.w * k); r.n.setAttribute('opacity', k); });
    S.p4.setAttribute('opacity', seg(t, 27.2, 28));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
