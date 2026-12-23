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
// teaser-scenes.js — Chen & Karger, Less is More (SIGIR 2006).
// Unofficial explainer. Scenes 1-3 use a two-intent example made for this page (A 0.6, B 0.4; each document
// is relevant with probability 0.5 when the intent matches), not data from the paper.
// Scene 4 plots values printed in Table 1 of the paper (TREC 2004 robust track).
// Colours: orange = ranking by the probability of relevance (PRP); blue = 1-greedy.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">関連度の確率順</span>に並べると、最もありそうな解釈の文書が続く。', en: '' },
    { ja: '関連文書の<span class="A">期待件数</span>が多いリストと、<span class="B">1件以上当たる確率</span>が高いリストは違う。', en: '' },
    { ja: '上の文書が<span class="B">すべて外れたと仮定</span>して、次に当たる確率が最も高い文書を選ぶ。', en: '' },
    { ja: 'TREC の実験では適合率は下がったが、<span class="B">1件以上当たるトピック</span>が増えた。', en: '' },
    { ja: '評価指標の期待値を目的関数にすると、多様さはその結果として生じる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  // greedy run of the example
  function run() {
    var u = [0.6, 0.4], out = [{ w: [0.6, 0.4], p: 0 }], pick = [];
    for (var i = 0; i < 4; i++) {
      var k = u[0] > u[1] ? 0 : 1; pick.push(k); u[k] *= 0.5;
      var s = u[0] + u[1]; out.push({ w: [u[0] / s, u[1] / s], p: 1 - s });
    }
    return { st: out, pick: pick };
  }
  var COL = [C.a, C.b], SOFT = ['#FCEBDF', C.bsoft], NAME = ['A の文書', 'B の文書'];

  function doc(g, x, y, w, n, k, h) {
    h = h || 58;
    el('rect', { x: x, y: y, width: w, height: h, rx: 9, fill: SOFT[k], stroke: COL[k], 'stroke-width': 1.8 }, g);
    T(g, x + 14, y + h / 2 + 5, String(n), { 'font-size': 15, fill: C.muted });
    T(g, x + 42, y + h / 2 + 6, NAME[k], { 'font-size': 18, 'font-weight': 600, fill: COL[k] });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 64, '関連する確率の高い順', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.s1 = [0, 1, 2, 3].map(function (i) { var g = el('g', {}, g1); doc(g, 70, 84 + i * 76, 210, i + 1, 0, 62); return g; });
    S.u1 = [['意図 A の利用者', '0.6', '当たりそうな文書が4件', C.a], ['意図 B の利用者', '0.4', '当たる文書は1件もない', C.b]].map(function (r, i) {
      var g = el('g', {}, g1), y = 110 + i * 150;
      el('circle', { cx: 372, cy: y + 18, r: 14, fill: r[3] }, g);
      el('path', { d: 'M348 ' + (y + 66) + ' q0 -28 24 -28 q24 0 24 28 z', fill: r[3] }, g);
      T(g, 420, y + 24, r[0] + '（' + r[1] + '）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
      T(g, 420, y + 54, r[2], { 'font-size': 16, fill: C.muted });
      return g;
    });
    S.p1 = TZ.panel(g1, PX + 20, 150, '確率順位原理', C.a, [['関連文書の期待件数は', 16], ['最大になる', 16], null, ['解釈を外すと、', 16], ['リスト全体が外れる', 16]]);
    TZ.note(g1, '模式図（確率は解説者が置いた例）');

    // ===== scene 2 =====
    var g2 = S.g[1];
    S.s2 = [['確率順', [0, 0, 0, 0], '1.20', '0.56', C.a], ['1件以上を狙う', [0, 1, 0, 1], '1.00', '0.75', C.b]].map(function (r, j) {
      var g = el('g', {}, g2), x = 70 + j * 310, o = { g: g };
      T(g, x, 60, r[0], { 'font-size': 18, 'font-weight': 650, fill: r[4] });
      r[1].forEach(function (k, i) { doc(g, x, 78 + i * 56, 250, i + 1, k, 48); });
      o.v = el('g', {}, g);
      T(o.v, x, 344, '期待件数', { 'font-size': 16, fill: C.muted });
      T(o.v, x, 388, r[2], { 'font-size': 36, 'font-weight': 700, fill: C.ink });
      T(o.v, x + 116, 344, '1件以上当たる確率', { 'font-size': 16, fill: C.muted });
      T(o.v, x + 116, 388, r[3], { 'font-size': 36, 'font-weight': 700, fill: r[4] });
      return o;
    });
    S.p2 = TZ.panel(g2, PX + 20, 130, 'この例の前提', C.ink, [['意図は確率 0.6 で A、', 16], ['0.4 で B', 16], null, ['意図に合う文書は', 16], ['それぞれ確率 0.5 で', 16], ['関連する', 16]]);
    TZ.note(g2, '解説者が置いた例の計算');

    // ===== scene 3 =====
    var g3 = S.g[2]; S.r3 = run();
    T(g3, 70, 64, '全部外れた場合の意図の確率', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.b3 = [0, 1].map(function (k) {
      var x = 104 + k * 130;
      T(g3, x + 40, 412, '意図 ' + 'AB'[k], { 'font-size': 17, 'font-weight': 600, 'text-anchor': 'middle', fill: COL[k] });
      var r = el('rect', { x: x, y: 384, width: 80, height: 0, rx: 5, fill: COL[k] }, g3);
      var n = el('text', { x: x + 40, y: 370, 'font-size': 18, 'font-weight': 650, 'text-anchor': 'middle', fill: COL[k] }, g3);
      return { r: r, n: n };
    });
    el('line', { x1: 80, x2: 338, y1: 384, y2: 384, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, 410, 64, '選んだ文書', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.d3 = S.r3.pick.map(function (k, i) {
      el('rect', { x: 410, y: 84 + i * 68, width: 220, height: 56, rx: 9, fill: '#fff', stroke: C.hair, 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, g3);
      var g = el('g', {}, g3); doc(g, 410, 84 + i * 68, 220, i + 1, k, 56); return g;
    });
    T(g3, 410, 392, '1件以上当たる確率', { 'font-size': 16, fill: C.muted });
    S.v3 = el('text', { x: 410, y: 436, 'font-size': 38, 'font-weight': 700, fill: C.b }, g3);
    S.p3 = TZ.panel(g3, PX + 20, 130, '貪欲法', C.b, [['1. 残った確率が高い', 16], ['　 意図の文書を選ぶ', 16], ['2. 外れたと仮定して', 16], ['　 確率を更新する', 16], null, ['論文の実装は、意図の', 16, C.muted], ['代わりに単語の分布を', 16, C.muted], ['更新する', 16, C.muted]]);
    TZ.note(g3, '解説者が置いた例の計算');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 250, 60, '確率順（PRP）', { 'font-size': 16, 'font-weight': 600, fill: C.a });
    T(g4, 400, 60, '1-greedy', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    S.b4 = TZ.pairs(g4, { x0: 250, x1: 640, v0: 0, v1: 1, y0: 96, rowH: 112, t0: 25, dt: 0.9, ticks: [0, 0.5, 1], fmt: function (v) { return v.toFixed(1); },
      rows: [{ label: '1-call（全体）', a: 0.791, b: 0.835, la: '0.791', lb: '0.835' }, { label: '1-call（難しい50）', a: 0.580, b: 0.620, la: '0.580', lb: '0.620' }, { label: '適合率（全体）', a: 0.333, b: 0.269, la: '0.333', lb: '0.269' }] });
    S.p4 = TZ.panel(g4, PX + 30, 130, '1-call', C.ink, [['上位 10 件に関連文書が', 16], ['1件以上ある割合', 16], null, ['全体は 249 トピック。', 16], ['1-call の差は有意', 16], ['（片側検定、p = 0.026）', 16]]);
    TZ.note(g4, '論文の Table 1 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['目的関数', '評価指標の期待値'], ['選び方', '外れたと仮定して次を選ぶ']],
      venue: 'SIGIR 2006', title: ['Less is More: Probabilistic Models', 'for Retrieving Fewer Relevant Documents'], tsize: 30,
      sub: '少ないほうがよい：関連文書を少しだけ検索する確率モデル', authors: ['Harr Chen, David R. Karger'], url: 'doi.org/10.1145/1148170.1148245'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.8 + i * 0.45, 1.3 + i * 0.45)); });
    S.u1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 3.0 + i * 0.9, 3.6 + i * 0.9)); });
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.3));
    S.s2.forEach(function (o, i) { o.g.setAttribute('opacity', seg(t, 8.7 + i * 1.4, 9.3 + i * 1.4)); o.v.setAttribute('opacity', seg(t, 9.5 + i * 1.4, 10.1 + i * 1.4)); });
    S.p2.setAttribute('opacity', seg(t, 9.0, 9.7));
    // scene 3: one pick every 1.1 s from 17.2
    var u = (t - 17.2) / 1.1, w = [0, 0], p = 0;
    [0, 1].forEach(function (k) {
      var v = S.r3.st[0].w[k];
      for (var i = 0; i < 4; i++) v += (S.r3.st[i + 1].w[k] - S.r3.st[i].w[k]) * seg(u, i + 0.45, i + 0.85);
      S.b3[k].r.setAttribute('height', v * 420); S.b3[k].r.setAttribute('y', 384 - v * 420);
      S.b3[k].n.setAttribute('y', 384 - v * 420 - 10); S.b3[k].n.textContent = v.toFixed(2);
    });
    S.d3.forEach(function (g, i) { var a = seg(u, i, i + 0.35); g.setAttribute('opacity', a); p += (S.r3.st[i + 1].p - S.r3.st[i].p) * a; });
    S.v3.textContent = p.toFixed(2);
    S.p3.setAttribute('opacity', seg(t, 16.8, 17.5));
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 27.4, 28.1));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
