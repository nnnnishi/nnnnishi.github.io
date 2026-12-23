// ---- shared helpers for the survey explainer teasers (Japanese-only pages) ----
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
  return { T: T, panel: panel, title: title, note: note, fades: fades };
})();
// =====================================================================
// teaser-scenes.js — Capannini, Nardini, Perego & Silvestri, Efficient Diversification of Web Search Results
// (PVLDB 4(7), 2011). Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図; the probabilities are the
// explainer's). Scene 4 plots every k of Table 2 for |R_q| = 100,000.
// Colours: orange = greedy methods that rescore the candidates after each pick; blue = OptSelect.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">IA-Select や xQuAD</span> は文書を1件選ぶたびに残りの候補の点数を計算し直す。', en: '' },
    { ja: 'クエリログに残った絞り込みの頻度から、検索語があいまいかどうかと意図の確率を見積もる。', en: '' },
    { ja: '<span class="B">OptSelect</span> は点数を1回だけ計算し、上位の文書を小さいヒープに残して結果を作る。', en: '' },
    { ja: '候補 10 万件から 1,000 件を選んでも、<span class="B">OptSelect</span> は約 14 ミリ秒で済む。', en: '' },
    { ja: '文書ごとの点数の和を最大にする形に変えて、検索結果の多様化を速くした。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  var LP = [['leopard mac OS X', 0.5], ['leopard tank', 0.3], ['leopard pictures', 0.2]];

  // scene 1: 8 candidates x 5 rounds; the pick of each round (schematic)
  var PICK = [2, 5, 0, 6, 3], N = 8;
  // scene 4: Table 2, |R_q| = 100,000 (milliseconds)
  var K = [10, 50, 100, 500, 1000];
  var R4 = [
    { n: 'IA-Select', c: C.a, v: [48.04, 205.46, 408.61, 2039.22, 4071.81], dash: '', end: '4,071.81', dy: -8 },
    { n: 'xQuAD', c: C.a, v: [36.27, 143.67, 285.69, 1425.82, 2849.83], dash: '8 5', end: '2,849.83', dy: 20 },
    { n: 'OptSelect', c: C.b, v: [4.81, 8.32, 9.57, 12.94, 13.92], dash: '', end: '13.92', dy: -10 }
  ];
  function lx(k) { return 140 + (Math.log(k) / Math.LN10 - 1) / 2 * 400; }
  function ly(v) { return 450 - (Math.log(v) / Math.LN10) / 4 * 370; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 50, '候補の文書', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.c1 = []; S.h1 = [];
    for (var r = 0; r < 5; r++) {
      var x = 180 + r * 88;
      S.h1.push(T(g1, x + 36, 50, (r + 1) + ' 回目', { 'font-size': 15, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' }));
      for (var i = 0; i < N; i++) {
        var y = 68 + i * 50, before = PICK.indexOf(i);
        if (r === 0) T(g1, 70, y + 26, '文書 ' + (i + 1), { 'font-size': 15, fill: C.ink });
        el('rect', { x: x, y: y, width: 72, height: 38, rx: 6, fill: '#F7F8FA' }, g1);
        if (before >= 0 && before < r) continue;
        var pick = PICK[r] === i, g = el('g', {}, g1);
        el('rect', { x: x, y: y, width: 72, height: 38, rx: 6, fill: pick ? C.a : '#FCEBDF', stroke: C.a, 'stroke-width': 1.2 }, g);
        T(g, x + 36, y + 25, pick ? '選択' : '計算', { 'font-size': 14, 'font-weight': pick ? 650 : 400, fill: pick ? '#fff' : C.a, 'text-anchor': 'middle' });
        S.c1.push({ g: g, r: r, i: i });
      }
    }
    S.p1 = TZ.panel(g1, PX, 150, '1件ずつ選ぶ貪欲法', C.a, [['候補が n 件、', 16], ['選ぶ件数が k 件なら', 16], ['計算量は', 16], [' ', 1], ['O(nk)', 26, C.a, 650], null, ['候補も選ぶ件数も', 16], ['多いと時間がかかる', 16]]);
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    el('rect', { x: 70, y: 220, width: 150, height: 84, rx: 12, fill: C.panel, stroke: C.ink, 'stroke-width': 1.8 }, g2);
    T(g2, 145, 256, 'leopard', { 'font-size': 23, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g2, 145, 284, '元の検索語', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.s2 = LP.map(function (q, i) {
      var g = el('g', {}, g2), y = 86 + i * 130;
      el('line', { x1: 224, y1: 262, x2: 326, y2: y + 46, stroke: C.b, 'stroke-width': 2.2 }, g);
      el('rect', { x: 330, y: y, width: 300, height: 92, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, g);
      T(g, 350, y + 34, q[0], { 'font-size': 19, 'font-weight': 650, fill: C.b });
      el('rect', { x: 350, y: y + 52, width: 190, height: 18, rx: 4, fill: '#fff' }, g);
      var b = el('rect', { x: 350, y: y + 52, width: 0, height: 18, rx: 4, fill: C.b }, g);
      T(g, 556, y + 67, q[1].toFixed(1), { 'font-size': 17, 'font-weight': 650, fill: C.b });
      return { g: g, b: b, w: 190 * q[1] };
    });
    S.p2 = TZ.panel(g2, PX, 160, '絞り込み', C.b, [['利用者が続けて', 16], ['入力した、より具体的な', 16], ['検索語をログから集める', 16], null, ['頻度の高いものが', 16], ['2つ以上あれば', 16], ['結果を多様化する', 16]]);
    TZ.note(g2, '模式図（例は論文から、確率は解説者が置いた値）');

    // ===== scene 3 =====
    var g3 = S.g[2];
    el('rect', { x: 50, y: 200, width: 120, height: 110, rx: 10, fill: C.panel }, g3);
    T(g3, 110, 236, '候補', { 'font-size': 18, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g3, 110, 262, 'n 件', { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
    T(g3, 110, 288, '計算は1回', { 'font-size': 14, fill: C.b, 'font-weight': 600, 'text-anchor': 'middle' });
    // cells per heap: floor(k P) + 1 with k = 10; M has k cells
    S.h3 = [['leopard mac OS X', 6, 44], ['leopard tank', 4, 146], ['leopard pictures', 3, 248], ['M（効用が 0 の組）', 10, 350]].map(function (h, i) {
      var g = el('g', {}, g3), y = h[2], m = i === 3, col = m ? C.muted : C.b;
      el('path', { d: 'M174 ' + (232 + i * 15) + ' L226 ' + (y + 54), stroke: col, 'stroke-width': 2, fill: 'none', 'stroke-dasharray': m ? '6 4' : '' }, g);
      T(g, 232, y + 22, h[0], { 'font-size': 16, 'font-weight': 650, fill: m ? C.ink : C.b });
      var cells = [];
      for (var c = 0; c < h[1]; c++) {
        el('rect', { x: 232 + c * 25, y: y + 36, width: 21, height: 34, rx: 4, fill: '#fff', stroke: col, 'stroke-width': 1.3 }, g);
        cells.push(el('rect', { x: 232 + c * 25, y: y + 36, width: 21, height: 34, rx: 4, fill: m ? '#AEB7C4' : '#9DB5F2' }, g));
      }
      return { g: g, cells: cells, m: m };
    });
    T(g3, 594, 40, '結果 S', { 'font-size': 17, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    S.o3 = [];
    for (var j = 0; j < 10; j++) {
      el('rect', { x: 554, y: 54 + j * 40, width: 80, height: 32, rx: 5, fill: C.panel }, g3);
      var og = el('g', {}, g3);
      el('rect', { x: 554, y: 54 + j * 40, width: 80, height: 32, rx: 5, fill: j < 3 ? C.b : '#7E8A9A' }, og);
      T(og, 594, 76 + j * 40, (j + 1) + ' 件目', { 'font-size': 15, 'font-weight': 600, fill: '#fff', 'text-anchor': 'middle' });
      S.o3.push(og);
    }
    S.p3 = TZ.panel(g3, PX, 130, 'OptSelect', C.b, [['効用が正の文書を', 16], ['絞り込みのヒープへ', 16], null, ['先に各ヒープから', 16, C.b, 600], ['1件ずつ選ぶ', 16, C.b, 600], ['残りは M から', 16], ['点数の高い順に選ぶ', 16], null, ['計算量は', 16], [' ', 1], ['O(n log₂ k)', 24, C.b, 650]]);
    TZ.note(g3, '模式図（k = 10、確率は 0.5・0.3・0.2 とした）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 40, '平均の計算時間（ミリ秒、対数目盛）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    [1, 10, 100, 1000, 10000].forEach(function (v) {
      el('line', { x1: 130, y1: ly(v), x2: 560, y2: ly(v), stroke: C.hair, 'stroke-width': 1 }, g4);
      T(g4, 120, ly(v) + 5, v.toLocaleString('en-US'), { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    });
    K.forEach(function (k) { T(g4, lx(k), 474, k.toLocaleString('en-US'), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }); });
    T(g4, 340, 502, '選ぶ件数 k（対数目盛）', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    S.r4 = R4.map(function (m) {
      var d = m.v.map(function (v, i) { return (i ? 'L' : 'M') + lx(K[i]).toFixed(1) + ' ' + ly(v).toFixed(1); }).join(' ');
      var p = el('path', { d: d, fill: 'none', stroke: m.c, 'stroke-width': 2.6, 'stroke-dasharray': m.dash }, g4);
      var dots = m.v.map(function (v, i) { return el('circle', { cx: lx(K[i]), cy: ly(v), r: 5, fill: m.dash ? '#fff' : m.c, stroke: m.c, 'stroke-width': 2.2 }, g4); });
      var l = el('g', {}, g4), y = ly(m.v[4]) + m.dy;
      T(l, 556, y, m.n, { 'font-size': 15, 'font-weight': 650, fill: m.c });
      T(l, 646, y, m.end, { 'font-size': 15, 'font-weight': 650, fill: m.c });
      return { p: p, dots: dots, l: l };
    });
    S.p4 = TZ.panel(g4, 740, 200, '候補 10 万件', C.b, [['TREC 2009 の', 16], ['50 の検索語の平均', 16], null, ['1,000 件を選ぶと', 16], ['2.8 秒以上と', 16, C.a, 600], ['約 14 ミリ秒', 16, C.b, 600]]);
    TZ.note(g4, '論文の Table 2 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['計算量', 'O(nk) → O(n log₂ k)'], ['有効性', 'xQuAD と同程度']],
      venue: 'PVLDB 2011', title: ['Efficient Diversification of', 'Web Search Results'], tsize: 32,
      sub: 'ウェブ検索結果の効率的な多様化', authors: ['Gabriele Capannini, Franco Maria Nardini,', 'Raffaele Perego, Fabrizio Silvestri'], url: 'doi.org/10.14778/1988776.1988781'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.h1.forEach(function (g, r) { g.setAttribute('opacity', seg(t, 0.6 + r * 0.95, 1.0 + r * 0.95)); });
    S.c1.forEach(function (o) { var a = 0.7 + o.r * 0.95 + o.i * 0.06; o.g.setAttribute('opacity', seg(t, a, a + 0.3)); });
    S.p1.setAttribute('opacity', seg(t, 3.4, 4.1));
    S.s2.forEach(function (o, i) {
      o.g.setAttribute('opacity', seg(t, 9.0 + i * 0.7, 9.6 + i * 0.7));
      o.b.setAttribute('width', o.w * seg(t, 11.4, 12.4));
    });
    S.p2.setAttribute('opacity', seg(t, 11.2, 11.9));
    S.h3.forEach(function (h, i) {
      h.g.setAttribute('opacity', seg(t, 16.6 + i * 0.2, 17.0 + i * 0.2));
      h.cells.forEach(function (c, j) {
        var on = seg(t, 17.4 + j * 0.12, 17.7 + j * 0.12), out = 0;
        if (!h.m && j === 0) out = seg(t, 19.2 + i * 0.4, 19.5 + i * 0.4);
        if (h.m && j < 7) out = seg(t, 20.5 + j * 0.15, 20.8 + j * 0.15);
        c.setAttribute('opacity', on * (1 - out));
      });
    });
    S.o3.forEach(function (g, j) { var a = j < 3 ? 19.3 + j * 0.4 : 20.6 + (j - 3) * 0.15; g.setAttribute('opacity', seg(t, a, a + 0.3)); });
    S.p3.setAttribute('opacity', seg(t, 17.0, 17.8));
    S.r4.forEach(function (o, j) {
      var a = 24.6 + j * 1.2;
      o.p.setAttribute('opacity', seg(t, a + 0.6, a + 1.2));
      o.dots.forEach(function (d, i) { d.setAttribute('opacity', seg(t, a + i * 0.15, a + 0.3 + i * 0.15)); });
      o.l.setAttribute('opacity', seg(t, a + 0.9, a + 1.4));
    });
    S.p4.setAttribute('opacity', seg(t, 28.2, 29.0));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
