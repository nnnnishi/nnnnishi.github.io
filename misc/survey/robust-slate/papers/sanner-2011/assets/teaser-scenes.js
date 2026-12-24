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
// teaser-scenes.js — Sanner et al., Diverse Retrieval via Greedy Optimization of Expected 1-call@k (CIKM 2011).
// Unofficial explainer. Scenes 1-3 are schematics; the numbers in scene 3 are an example made for this page.
// Scene 4 plots values printed in Table 1 of the paper (alpha-nDCG@10).
// Colours: orange = MMR; blue = greedy optimization of expected 1-call@k.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">MMR</span> は検索語との類似度と文書どうしの重複を、人が決める重みで釣り合わせる。', en: '' },
    { ja: '論文は検索語と文書の話題が一致したら関連とみなし、<span class="B">1件以上が関連する確率</span>を目的にした。', en: '' },
    { ja: '1件ずつ選んでいくと、類似度から<span class="B">重複の罰を引く式</span>が出てくる。', en: '' },
    { ja: '3つのデータで比べた <span class="A">MMR</span> との差は小さく、統計的に有意ではなかった。', en: '' },
    { ja: '1件以上当てるという目的から、重複を避ける項が導かれた。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];

  function node(g, x, y, s, color, fill) {
    el('circle', { cx: x, cy: y, r: 32, fill: fill || '#fff', stroke: color, 'stroke-width': 2.2 }, g);
    T(g, x, y + 7, s, { 'font-size': 19, 'font-weight': 650, 'text-anchor': 'middle', fill: color });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: MMR balance =====
    var g1 = S.g[0];
    S.beam = el('g', {}, g1);
    el('line', { x1: 130, x2: 550, y1: 210, y2: 210, stroke: C.ink, 'stroke-width': 5, 'stroke-linecap': 'round' }, S.beam);
    el('rect', { x: 80, y: 124, width: 200, height: 78, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, S.beam);
    T(S.beam, 180, 171, '検索語との類似度', { 'font-size': 18, 'font-weight': 600, 'text-anchor': 'middle', fill: C.a });
    el('rect', { x: 400, y: 124, width: 200, height: 78, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, S.beam);
    T(S.beam, 500, 171, '文書どうしの重複', { 'font-size': 18, 'font-weight': 600, 'text-anchor': 'middle', fill: C.a });
    el('path', { d: 'M340 214 L306 300 H374 Z', fill: C.gray }, g1);
    S.lam = T(g1, 340, 350, '重み λ は人が決める', { 'font-size': 20, 'font-weight': 650, 'text-anchor': 'middle', fill: C.ink });
    S.p1 = TZ.panel(g1, 700, 140, 'MMR', C.a, [['関連しそうで、', 16], ['選んだ文書に似ていない', 16], ['文書を次に選ぶ', 16], null, ['λ は 0 から 1 の値。', 16], ['大きいほど類似度を、', 16], ['小さいほど重複を重く見る', 16]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: the model =====
    var g2 = S.g[1];
    T(g2, 70, 62, '検索語の話題', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    node(g2, 130, 230, 'B', C.b, C.bsoft);
    S.d2 = [['A', 0], ['B', 1], ['C', 0]].map(function (r, i) {
      var g = el('g', {}, g2), y = 124 + i * 106;
      S['l' + i] = el('line', { x1: 164, y1: 230, x2: 306, y2: y, stroke: r[1] ? C.b : C.gray, 'stroke-width': r[1] ? 3.5 : 2, 'stroke-dasharray': r[1] ? 'none' : '6 6' }, g);
      node(g, 340, y, r[0], r[1] ? C.b : C.muted, r[1] ? C.bsoft : '#fff');
      T(g, 396, y + 6, '文書 ' + (i + 1) + '：' + (r[1] ? '関連する' : '関連しない'), { 'font-size': 18, 'font-weight': r[1] ? 650 : 400, fill: r[1] ? C.b : C.muted });
      return g;
    });
    T(g2, 306, 62, '文書の話題', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.ok = T(g2, 306, 428, '3件のうち1件が関連するので、目的は達成', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    S.p2 = TZ.panel(g2, 710, 140, '潜在的な話題', C.b, [['どの話題かは、', 16], ['実際には観測できない', 16], null, ['そこで、話題の確率分布', 16], ['を使って、1件以上が', 16], ['関連する確率を計算する', 16]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: second pick =====
    var g3 = S.g[2], sc = 560;
    T(g3, 70, 62, '2件目の候補の評価', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.c3 = [['文書 2', '1件目と同じ話題が中心', 0.56, 0.44, 0.12], ['文書 3', '1件目と違う話題が中心', 0.44, 0.14, 0.30]].map(function (r, i) {
      var y = 110 + i * 170, o = { r: r, y: y };
      T(g3, 70, y, r[0] + '：' + r[1], { 'font-size': 18, 'font-weight': 600, fill: C.ink });
      el('rect', { x: 70, y: y + 18, width: r[2] * sc, height: 44, rx: 4, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, g3);
      o.net = el('rect', { x: 70, y: y + 18, width: r[2] * sc, height: 44, rx: 4, fill: C.b }, g3);
      T(g3, 70 + r[2] * sc + 12, y + 47, '類似度 ' + r[2].toFixed(2), { 'font-size': 17, fill: C.muted });
      o.v = T(g3, 70, y + 92, '重複の罰 ' + r[3].toFixed(2) + ' を引くと、' + r[4].toFixed(2), { 'font-size': 18, 'font-weight': 600, fill: C.b });
      return o;
    });
    S.win = T(g3, 70, 440, '→ 2件目は文書 3', { 'font-size': 22, 'font-weight': 700, fill: C.b });
    S.p3 = TZ.panel(g3, 690, 130, '重複の罰', C.b, [['検索語に合う話題が', 16], ['すでに覆われているほど', 16], ['大きくなる', 16], null, ['釣り合いを決める重みは', 16], ['現れない', 16]]);
    TZ.note(g3, '解説者が置いた例の計算');

    // ===== scene 4: Table 1 =====
    var g4 = S.g[3];
    T(g4, 230, 60, 'MMR（λ = 0.5）', { 'font-size': 16, 'font-weight': 600, fill: C.a });
    T(g4, 400, 60, '導いた貪欲法', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    S.b4 = TZ.pairs(g4, { x0: 230, x1: 610, v0: 0, v1: 0.32, y0: 96, rowH: 112, t0: 25, dt: 0.9, ticks: [0, 0.1], fmt: function (v) { return v.toFixed(1); },
      rows: [{ label: 'TREC 6-8', a: 0.2590, b: 0.2602, la: '0.2590', lb: '0.2602' }, { label: 'ClueWeb 2009', a: 0.1696, b: 0.1698, la: '0.1696', lb: '0.1698' }, { label: 'ClueWeb 2010', a: 0.2066, b: 0.1984, la: '0.2066', lb: '0.1984' }] });
    S.p4 = TZ.panel(g4, 710, 130, 'α-nDCG@10', C.ink, [['上位 10 件の多様さを', 16], ['見る指標', 16], ['（大きいほどよい）', 16], null, ['差は 95% 信頼区間で見て', 16], ['有意ではない', 16]]);
    TZ.note(g4, '論文の Table 1 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['目的関数', '1件以上が関連する確率'], ['導かれた式', '類似度 − 重複の罰']],
      venue: 'CIKM 2011', title: ['Diverse Retrieval via Greedy Optimization of Expected', '1-call@k in a Latent Subtopic Relevance Model'], tsize: 28,
      sub: '潜在的な話題のモデルで 1-call@k の期待値を貪欲に最適化する', authors: ['Scott Sanner, Shengbo Guo, Thore Graepel,', 'Sadegh Kharazmi, Sarvnaz Karimi'], url: 'doi.org/10.1145/2063576.2063869'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var w = seg(t, 1.2, 2.6) * 7 - seg(t, 3.0, 4.8) * 13 + seg(t, 5.2, 6.6) * 6;
    S.beam.setAttribute('transform', 'rotate(' + w + ' 340 210)');
    S.lam.setAttribute('opacity', seg(t, 0.8, 1.4));
    S.p1.setAttribute('opacity', seg(t, 2.6, 3.3));
    S.d2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 9.0 + i * 0.8, 9.6 + i * 0.8)); });
    S.ok.setAttribute('opacity', seg(t, 11.8, 12.4));
    S.p2.setAttribute('opacity', seg(t, 11.0, 11.7));
    S.c3.forEach(function (o, i) {
      var k = seg(t, 17.6 + i * 1.5, 18.8 + i * 1.5);
      o.net.setAttribute('width', (o.r[2] - o.r[3] * k) * 560);
      o.v.setAttribute('opacity', seg(t, 18.6 + i * 1.5, 19.1 + i * 1.5));
    });
    S.win.setAttribute('opacity', seg(t, 20.8, 21.4));
    S.p3.setAttribute('opacity', seg(t, 16.9, 17.6));
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 27.4, 28.1));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
