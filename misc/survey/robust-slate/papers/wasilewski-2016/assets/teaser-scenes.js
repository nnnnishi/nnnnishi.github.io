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
// teaser-scenes.js — Wasilewski & Hurley, Intent-Aware Diversification Using a Constrained PLSA (RecSys 2016).
// Unofficial explainer. Scene 1 uses the three-genre movie example in Section 3; scene 2 uses the user example in
// Section 3; scene 3 is a schematic of the constraint; scene 4 shows differences computed from Table 1 (MF rows).
// Colours: orange = co-occurrence counting (ExAs-CoO); blue = constrained PLSA (c-pLSA).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">ジャンルを数える方法</span>では、どのジャンルが好きで見た映画なのかを区別できない。', en: '' },
    { ja: '<span class="B">履歴に合うように学ぶ</span>と、同じ利用者の関心がコメディに集まった。', en: '' },
    { ja: '<span class="B">属さないジャンルの確率は 0 に固定</span>するので、側面はジャンルのまま読める。', en: '' },
    { ja: '行列分解の推薦を<span class="B">学んだ確率で並べ替える</span>と、精度も多様性も上がった。', en: '' },
    { ja: '並べ替えの方法は変えず、意図の確率の求め方だけを変えた。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: one movie, three genres, equal counts =====
    var g1 = S.g[0];
    el('rect', { x: 70, y: 180, width: 170, height: 150, rx: 14, fill: '#fff', stroke: C.ink, 'stroke-width': 2 }, g1);
    T(g1, 155, 248, '見た映画', { 'font-size': 19, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g1, 155, 278, '1本', { 'font-size': 17, fill: C.muted, 'text-anchor': 'middle' });
    S.r1 = ['冒険', 'コメディ', 'アニメーション'].map(function (s, i) {
      var g = el('g', {}, g1), y = 90 + i * 130;
      el('line', { x1: 244, y1: 255, x2: 356, y2: y + 35, stroke: C.a, 'stroke-width': 3 }, g);
      el('rect', { x: 360, y: y, width: 180, height: 70, rx: 35, fill: '#fff', stroke: C.a, 'stroke-width': 2.4 }, g);
      T(g, 450, y + 42, s, { 'font-size': 18, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      T(g, 566, y + 45, '+1', { 'font-size': 28, 'font-weight': 700, fill: C.a });
      return g;
    });
    S.p1 = TZ.panel(g1, PX, 170, 'どれも同じ1回', C.a, [['アニメーションだから', 16], ['見たのだとしても、', 16], ['3つに等しく数える', 16, C.ink, 600]]);
    TZ.note(g1, '論文の3節の例による模式図');

    // ===== scene 2: the example user =====
    var g2 = S.g[1];
    T(g2, 210, 56, '数え上げ', { 'font-size': 17, 'font-weight': 600, fill: C.a });
    T(g2, 440, 56, '制約つき PLSA', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    S.b2 = [];
    [['コメディ', 0.46, 0.86], ['冒険', 0.07, 0.10], ['アクション', 0.07, null], ['SF', 0.07, null], ['恋愛', 0.06, null], ['ドラマ', 0.05, null], ['ファンタジー', null, 0.02], ['フィルム・ノワール', null, 0.02]].forEach(function (r, i) {
      var y = 74 + i * 50;
      T(g2, 196, y + 25, r[0], { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
      [[210, r[1], C.a, 8.8], [440, r[2], C.b, 10.8]].forEach(function (c) {
        if (c[1] == null) return;
        var w = c[1] * 180;
        S.b2.push({ rect: el('rect', { x: c[0], y: y, width: 0, height: 34, fill: c[2] }, g2),
          lab: T(g2, c[0] + w + 8, y + 24, c[1].toFixed(2), { 'font-size': 17, 'font-weight': 650, fill: c[2] }), w: w, t0: c[3] + i * 0.15 });
      });
    });
    S.p2 = TZ.panel(g2, PX, 170, '同じ利用者の関心', C.b, [['数え上げでは', 16], ['17 のジャンルに散らばる', 16], null, ['左は上位6つだけを', 15, C.muted], ['示した', 15, C.muted]]);
    TZ.note(g2, '論文の本文の値から作図');

    // ===== scene 3: the constraint =====
    var g3 = S.g[2], gen = ['コメディ', '冒険', 'SF', '恋愛'], M = [[1, 0, 0, 1], [0, 1, 1, 0], [1, 1, 0, 0], [0, 0, 1, 0]];
    gen.forEach(function (s, k) { T(g3, 240 + k * 110, 78, s, { 'font-size': 17, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' }); });
    S.z3 = []; S.f3 = [];
    M.forEach(function (r, i) {
      T(g3, 166, 134 + i * 84, '映画 ' + 'ABCD'[i], { 'font-size': 17, 'font-weight': 600, fill: C.ink, 'text-anchor': 'end' });
      r.forEach(function (v, k) {
        var x = 188 + k * 110, y = 94 + i * 84;
        el('rect', { x: x, y: y, width: 104, height: 66, rx: 8, fill: v ? '#fff' : C.panel, stroke: v ? C.b : C.hair, 'stroke-width': 2 }, g3);
        if (v) S.f3.push(T(g3, x + 52, y + 41, '学ぶ', { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' }));
        else S.z3.push(T(g3, x + 52, y + 42, '0', { 'font-size': 20, 'font-weight': 650, fill: C.muted, 'text-anchor': 'middle' }));
      });
    });
    S.n3 = T(g3, 188, 462, '初期値を 0 にすれば、更新しても 0 のまま', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.p3 = TZ.panel(g3, PX, 170, 'c-pLSA の制約', C.b, [['映画に付いたジャンルの', 16], ['確率だけを、履歴に合う', 16], ['ように学ぶ', 16], null, ['EM アルゴリズムは', 16], ['ほとんど変えない', 16]]);
    TZ.note(g3, '模式図（映画とジャンルは解説者が置いた）');

    // ===== scene 4: change from the MF baseline (Table 1) =====
    var g4 = S.g[3];
    S.b4 = [];
    [['Precision@10（精度）', 0.168, [0.161, 0.173, 0.174], 60], ['α-nDCG@10（多様性）', 0.278, [0.294, 0.289, 0.288], 290]].forEach(function (p, q) {
      var y0 = p[3], zx = 330, U = 14000;
      T(g4, 60, y0, p[0], { 'font-size': 17, 'font-weight': 600, fill: C.ink });
      T(g4, zx, y0 + 28, '元の推薦 ' + p[1].toFixed(3), { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
      el('line', { x1: zx, x2: zx, y1: y0 + 38, y2: y0 + 184, stroke: C.ink, 'stroke-width': 1.5 }, g4);
      p[2].forEach(function (v, i) {
        var col = [C.a, C.b, C.muted][i], y = y0 + 46 + i * 46, w = (v - p[1]) * U;
        T(g4, 180, y + 23, ['数え上げ', 'c-pLSA', 'pLSA'][i], { 'font-size': 16, 'font-weight': 600, fill: col, 'text-anchor': 'end' });
        var rect = el('rect', { x: zx, y: y, width: 0, height: 34, fill: col }, g4);
        var lab = T(g4, w > 0 ? zx + w + 8 : zx + 10, y + 24, v.toFixed(3), { 'font-size': 17, 'font-weight': 650, fill: col });
        S.b4.push({ r: rect, l: lab, w: w, zx: zx, t0: 24.8 + q * 2 + i * 0.4 });
      });
    });
    S.p4 = TZ.panel(g4, PX, 170, '元の推薦からの差', C.ink, [['行列分解（MF）の推薦を', 16], ['xQuAD で並べ替えた', 16], null, ['数え上げは多様性が', 16], ['最も高いが、精度は', 16], ['元の推薦より低い', 16]]);
    TZ.note(g4, '論文の Table 1 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['並べ替え', 'xQuAD のまま'], ['意図の確率', '数え上げから学習へ']],
      venue: 'RECSYS 2016', title: ['Intent-Aware Diversification', 'Using a Constrained PLSA'], tsize: 34,
      sub: '制約つき PLSA を使った、意図を考慮した多様化', authors: ['Jacek Wasilewski, Neil Hurley'], url: 'doi.org/10.1145/2959100.2959177'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.r1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 1.4 + i * 0.8, 2 + i * 0.8)); });
    S.p1.setAttribute('opacity', seg(t, 4, 4.8));
    TZ.renderBars(S.b2, t);
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));
    S.z3.forEach(function (e) { e.setAttribute('opacity', seg(t, 17, 17.6)); });
    S.n3.setAttribute('opacity', seg(t, 18, 18.6));
    S.f3.forEach(function (e, i) { e.setAttribute('opacity', seg(t, 19 + i * 0.2, 19.4 + i * 0.2)); });
    S.p3.setAttribute('opacity', seg(t, 18.6, 19.4));
    S.b4.forEach(function (b) {
      var k = H.ease(seg(t, b.t0, b.t0 + 0.7)), w = b.w * k;
      b.r.setAttribute('width', Math.abs(w)); b.r.setAttribute('x', w < 0 ? b.zx + w : b.zx);
      b.l.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.p4.setAttribute('opacity', seg(t, 28, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
