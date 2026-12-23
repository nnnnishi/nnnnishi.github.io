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
// teaser-scenes.js — Gollapudi & Sharma, An Axiomatic Approach for Result Diversification (WWW 2009).
// Unofficial explainer.
// Scene 1 is a toy list; scene 3 uses five toy points placed for this page (equal relevance, max-sum).
// Scene 4 counts the brands in Table 1 of the paper (query "cd player").
// Colours: orange = relevance / popularity only, and the axiom given up; blue = diversification.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '意図がわからない検索語で<span class="A">関連度だけを見る</span>と、1つの意味に偏ることがある。', en: '' },
    { ja: '論文は多様化の関数に望む性質を<span class="B">8つの公理</span>にまとめた。', en: '' },
    { ja: '距離の和を最大にすると、件数を1つ増やしただけで<span class="A">選ばれる文書が入れ替わる</span>ことがある。', en: '' },
    { ja: '商品検索の例では、<span class="B">多様化</span>で上位 10 件のブランドが4つから7つに増えた。', en: '' },
    { ja: 'どの公理を手放せるかを決めると、目的関数を選びやすくなる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 25, 33, 40];
  var PX = 690;
  var P = { A: [4.5, 4], B: [0, 2], C: [4.5, 0], D: [0.5, 4], E: [5.5, 1] }, N = ['A', 'B', 'C', 'D', 'E'];
  var X = function (n) { return 110 + P[n][0] * 88; }, Y = function (n) { return 440 - P[n][1] * 88; };

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    el('rect', { x: 90, y: 44, width: 460, height: 46, rx: 23, fill: '#fff', stroke: C.ink, 'stroke-width': 1.8 }, g1);
    T(g1, 116, 74, '検索語：jaguar', { 'font-size': 19, 'font-weight': 600, fill: C.ink });
    S.c1 = ['自動車', '自動車', '自動車', '自動車', '自動車'].map(function (s, i) {
      var g = el('g', {}, g1), y = 112 + i * 72;
      el('rect', { x: 90, y: y, width: 460, height: 56, rx: 9, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, g);
      T(g, 112, y + 35, (i + 1) + ' 位', { 'font-size': 16, fill: C.muted });
      T(g, 190, y + 35, s, { 'font-size': 19, 'font-weight': 650, fill: C.a });
      return g;
    });
    S.p1 = TZ.panel(g1, PX, 170, '動物の意味で探す人', C.a, [['関連する文書が', 16], ['1件も見つからない', 16], null, ['どの意味かは、検索語の', 16], ['文字だけではわからない', 16]]);
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    S.c2 = [['1', '尺度の不変性', '同じ倍率なら変わらない'], ['2', '整合性', '良くした集合は最適のまま'], ['3', '豊かさ', 'どの集合も選ばれうる'], ['4', '安定性', '件数を増やしても残る'],
            ['5', '無関係な属性からの独立', '外の文書の関連度によらない'], ['6', '単調性', '足しても点数は下がらない'], ['7', '関連度の強さ', '関連度を無視しない'], ['8', '類似度の強さ', '距離を無視しない']].map(function (r, i) {
      var g = el('g', {}, g2), x = 60 + (i >> 2) * 430, y = 52 + (i % 4) * 88;
      el('rect', { x: x, y: y, width: 410, height: 74, rx: 10, fill: C.bsoft }, g);
      T(g, x + 20, y + 46, r[0], { 'font-size': 26, 'font-weight': 700, fill: C.b });
      T(g, x + 58, y + 32, r[1], { 'font-size': 18, 'font-weight': 650, fill: C.ink });
      T(g, x + 58, y + 58, r[2], { 'font-size': 15, fill: C.muted });
      return g;
    });
    S.q2 = T(g2, 475, 452, '論文は、すべてを満たす関数は存在しないとする（定理1）', { 'font-size': 21, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });

    // ===== scene 3 =====
    var g3 = S.g[2];
    el('rect', { x: 60, y: 40, width: 590, height: 440, rx: 12, fill: '#fff', stroke: C.hair, 'stroke-width': 1.5 }, g3);
    function ln(a, b) { return el('line', { x1: X(a), y1: Y(a), x2: X(b), y2: Y(b), stroke: C.b, 'stroke-width': 3.5, opacity: 0 }, g3); }
    S.l2 = [ln('D', 'E')]; S.l3 = [ln('A', 'B'), ln('A', 'C'), ln('B', 'C')];
    S.n3 = N.map(function (n) {
      var c = el('circle', { cx: X(n), cy: Y(n), r: 22, fill: C.panel, stroke: C.gray, 'stroke-width': 2 }, g3);
      return { n: n, c: c, t: T(g3, X(n), Y(n) + 7, n, { 'font-size': 19, 'font-weight': 700, 'text-anchor': 'middle', fill: C.ink }).querySelector('text') };
    });
    S.p3 = TZ.panel(g3, PX, 110, 'max-sum（関連度は同じ）', C.b, [['選んだ文書どうしの', 16], ['距離の和を最大にする', 16]]);
    S.a3 = TZ.panel(g3, PX, 240, '2件なら D と E', C.b, [['距離 5.83', 17]]);
    S.b3 = TZ.panel(g3, PX, 326, '3件なら A、B、C', C.b, [['距離の和 13.85', 17], ['（D と E を残すと', 15, C.muted], ['　最大で 13.48）', 15, C.muted]]);
    S.d3 = T(g3, PX, 466, '安定性を満たさない', { 'font-size': 18, 'font-weight': 650, fill: C.a });
    TZ.note(g3, '模式図（位置は解説者が置いた）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    var L = ['Sony', 'Sony', 'Sony', 'Teac', 'Bose', 'Sony', 'Sony', 'Sony', 'Sony', 'COBY'], R = ['Sony', 'Sony', 'Teac', 'Bose', 'Sony', 'COBY', 'JVC', 'Pioneer', 'Sony', 'Yamaha'];
    T(g4, 80, 48, '商品検索エンジン', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    T(g4, 370, 48, 'max-sum で多様化', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    function col(list, x, news, color, soft) {
      return list.map(function (s, i) {
        var g = el('g', {}, g4), y = 62 + i * 42, hot = news.indexOf(s) >= 0;
        el('rect', { x: x, y: y, width: 240, height: 35, rx: 7, fill: hot ? soft : C.panel }, g);
        T(g, x + 14, y + 24, String(i + 1), { 'font-size': 15, fill: C.muted });
        T(g, x + 52, y + 24, s, { 'font-size': 17, 'font-weight': 600, fill: hot ? color : C.ink });
        return g;
      });
    }
    S.l4 = col(L, 80, ['Sony'], C.a, '#FCEBDF'); S.r4 = col(R, 370, ['JVC', 'Pioneer', 'Yamaha'], C.b, C.bsoft);
    S.p4 = TZ.panel(g4, PX, 150, '「cd player」の上位 10 件', C.ink, [['Sony は 7 件から 4 件に', 17, C.a, 600], null, ['JVC、Pioneer、Yamaha が', 17, C.b, 600], ['新しく入った', 17, C.b, 600]]);
    TZ.note(g4, '論文の Table 1 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['公理', '8つの望ましい性質'], ['目的関数', 'max-sum など3つ']],
      venue: 'WWW 2009', title: ['An Axiomatic Approach', 'for Result Diversification'],
      sub: '検索結果の多様化への公理的なアプローチ', authors: ['Sreenivas Gollapudi, Aneesh Sharma'], url: 'doi.org/10.1145/1526709.1526761'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.c1.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 0.8 + i * 0.5, 1.3 + i * 0.5)); });
    S.p1.setAttribute('opacity', seg(t, 3.6, 4.3));
    S.c2.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 8.6 + i * 0.4, 9.1 + i * 0.4)); });
    S.q2.setAttribute('opacity', seg(t, 12.6, 13.3));
    var two = seg(t, 17.6, 18.2) * (1 - seg(t, 20.2, 20.6)), three = seg(t, 20.6, 21.2);
    S.l2.forEach(function (l) { l.setAttribute('opacity', two); }); S.l3.forEach(function (l) { l.setAttribute('opacity', three); });
    S.n3.forEach(function (o) {
      var on = (o.n === 'D' || o.n === 'E') ? two : three;
      o.c.setAttribute('fill', H.mix(C.panel, C.b, on)); o.c.setAttribute('stroke', H.mix(C.gray, C.b, on)); o.t.setAttribute('fill', on > 0.5 ? '#fff' : C.ink);
    });
    S.p3.setAttribute('opacity', seg(t, 16.8, 17.4)); S.a3.setAttribute('opacity', seg(t, 17.8, 18.4));
    S.b3.setAttribute('opacity', seg(t, 20.8, 21.4)); S.d3.setAttribute('opacity', seg(t, 21.6, 22));
    S.l4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 25.5 + i * 0.1, 25.9 + i * 0.1)); });
    S.r4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 27.4 + i * 0.15, 27.9 + i * 0.15)); });
    S.p4.setAttribute('opacity', seg(t, 29.2, 29.9));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
