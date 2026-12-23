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
// teaser-scenes.js — Jannach & Zanker, A Survey on Intent-aware Recommender Systems (ACM TORS 2025).
// Unofficial explainer. Scenes 1-3 are schematics made for this page. Scene 4 draws counts that the paper
// states in its text (85 papers, 75 with offline experiments, 21 with a code link, 1 user study).
// Colours: orange = whole-history recommendation / what the evaluation lacks; blue = intent-aware approaches.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg, T = TZ.T;

  var CAPTIONS = [
    { ja: '同じ人でも訪れるたびに目的が違う。<span class="A">過去の好みをまとめたリスト</span>は、いまの目的に合うとは限らない。', en: '' },
    { ja: '<span class="B">意図</span>の表し方は3通りに分かれる。どの場合も、本当の意図は行動から推測するしかない。', en: '' },
    { ja: '技術は<span class="B">4種類</span>に分かれ、同じ履歴でも使い方が違う。', en: '' },
    { ja: '評価は<span class="A">オフライン実験</span>に偏り、コードへのリンクがある論文も少ない。', en: '' },
    { ja: '本当に意図をとらえているかを利用者の反応で確かめる研究が、まだ足りない。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40], PX = 690;

  function tile(g, x, y, s, fill, stroke, tc, w) {
    el('rect', { x: x, y: y, width: 44, height: 44, rx: 7, fill: fill, stroke: stroke, 'stroke-width': w || 1.8 }, g);
    T(g, x + 22, y + 29, s, { 'font-size': 18, 'font-weight': 600, 'text-anchor': 'middle', fill: tc });
  }
  function kind(g, x, y, s, hl) {
    tile(g, x, y, s, { A: C.muted, B: '#fff', C: C.gray }[s], hl ? C.b : C.muted, s === 'A' ? '#fff' : C.ink, hl ? 4 : 1.6);
  }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== scene 1: three visits, one list =====
    var g1 = S.g[0], LIST = ['A', 'A', 'B', 'A', 'C'];
    S.v1 = [['1回目の訪問', 'いつもの曲をすぐ聴く', 'A'], ['2回目の訪問', '作業中に流す曲を選ぶ', 'B'], ['3回目の訪問', '新しい曲を探す', 'C']].map(function (v, i) {
      var g = el('g', {}, g1), y = 60 + i * 146;
      T(g, 70, y + 24, v[0], { 'font-size': 16, fill: C.muted });
      T(g, 70, y + 56, v[1], { 'font-size': 19, 'font-weight': 650, fill: C.ink });
      T(g, 70, y + 88, '合うのは ' + v[2], { 'font-size': 16, fill: C.ink });
      LIST.forEach(function (s, k) { var on = s === v[2]; tile(g, 340 + k * 54, y + 26, s, on ? C.a : '#fff', on ? C.a : C.gray, on ? '#fff' : C.muted); });
      return g;
    });
    S.p1 = TZ.panel(g1, PX, 130, 'どの訪問にも同じリスト', C.a, [['過去の好みは A が多いので', 16], ['リストも A が多くなる', 16], null, ['塗ったところが、', 16], ['そのときの目的に合う候補', 16]]);
    TZ.note(g1, '例え話の模式図');

    // ===== scene 2: three notions =====
    var g2 = S.g[1];
    S.r2 = ['明示的', '潜在的', '暗黙的'].map(function (s, i) {
      var g = el('g', {}, g2), y = 70 + i * 142;
      T(g, 70, y + 46, s, { 'font-size': 22, 'font-weight': 700, fill: C.b });
      if (i === 0) ['探す', '比べる', '続ける'].forEach(function (w, k) {
        el('rect', { x: 190 + k * 140, y: y + 12, width: 124, height: 50, rx: 9, fill: k === 0 ? C.b : '#fff', stroke: C.b, 'stroke-width': 1.8 }, g);
        T(g, 252 + k * 140, y + 44, w, { 'font-size': 18, 'font-weight': 600, 'text-anchor': 'middle', fill: k === 0 ? '#fff' : C.b });
      });
      if (i === 1) [0.25, 1, 0.1, 0.5, 0.05].forEach(function (o, k) {
        el('circle', { cx: 215 + k * 82, cy: y + 37, r: 26, fill: C.b, 'fill-opacity': o, stroke: C.b, 'stroke-width': 1.8 }, g);
      });
      if (i === 2) 'AABACC'.split('').forEach(function (c, k) { kind(g, 190 + k * 68, y + 15, c, false); });
      T(g, 190, y + 94, ['用途ごとに先に決めた目的の一覧', 'モデルの中の、名前のない変数', 'カテゴリやアイテムへの過去の関心'][i], { 'font-size': 16, fill: C.muted });
      return g;
    });
    S.p2 = TZ.panel(g2, PX, 130, '一長一短がある', C.b, [['明示的：用途の知識が要る', 16], null, ['潜在的：実際の目的と', 16], ['対応するか分からない', 16], null, ['暗黙的：目的そのもの', 16], ['ではない', 16]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: four families =====
    var g3 = S.g[2], HIST = 'AABAACBACC'.split('');
    T(g3, 70, 58, '過去の行動（右ほど新しい）', { 'font-size': 16, fill: C.muted });
    HIST.forEach(function (c, k) { kind(g3, 70 + k * 54, 72, c, false); });
    S.f3 = [['関心を覆う多様化', 'AABCC', 'どの関心も残す'], ['系列・時間を使う', 'CCCAC', '直近を重く見る'], ['潜在的な意図', 'CABCA', '変数を学習する'], ['明示的な意図', 'BCBCC', '目的の一覧から選ぶ']].map(function (f, i) {
      var g = el('g', {}, g3), y = 150 + i * 88;
      T(g, 70, y + 26, f[0], { 'font-size': 18, 'font-weight': 650, fill: C.b });
      T(g, 70, y + 52, f[2], { 'font-size': 16, fill: C.ink });
      f[1].split('').forEach(function (c, k) { kind(g, 340 + k * 54, y + 10, c, false); });
      return g;
    });
    S.last3 = el('rect', { x: 442, y: 66, width: 164, height: 56, rx: 9, fill: 'none', stroke: C.b, 'stroke-width': 3.5 }, g3);
    S.p3 = TZ.panel(g3, PX, 180, '何を手がかりにするか', C.b, [['多様化は、いまの意図を', 16], ['当てずに幅広く備える', 16], null, ['ほかの3つは、いまの', 16], ['意図を見立てて合わせる', 16]]);
    TZ.note(g3, '模式図（履歴とリストは作った例）');

    // ===== scene 4: counts stated in the text =====
    var g4 = S.g[3];
    S.b4 = [['調べた論文', 85, C.muted], ['オフライン実験を報告', 75, C.a], ['そのうちコードへのリンクあり', 21, C.a], ['利用者を集めた比較実験', 1, C.b]].map(function (b, i) {
      var y = 66 + i * 106;
      T(g4, 70, y + 18, b[0], { 'font-size': 18, fill: C.ink });
      return { w: b[1] / 85 * 460, r: el('rect', { x: 70, y: y + 32, width: 0, height: 40, rx: 4, fill: b[2] }, g4),
        t: T(g4, 82 + b[1] / 85 * 460, y + 61, b[1] + ' 本', { 'font-size': 24, 'font-weight': 700, fill: b[2] }) };
    });
    S.p4 = TZ.panel(g4, PX, 130, '著者の懸念', C.a, [['比較した手法の調整を', 16], ['書いていない論文も多い', 16], null, ['本当に進歩しているのか', 16], ['を確かめるために、詳しい', 16], ['再現の研究が必要', 16]]);
    TZ.note(g4, '数は論文の第2.2・4.2・4.4節の本文による');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['意図の表し方', '3通り'], ['技術', '4種類']],
      venue: 'ACM TRANSACTIONS ON RECOMMENDER SYSTEMS 2025', title: ['A Survey on Intent-aware', 'Recommender Systems'], tsize: 36,
      sub: '意図を考慮した推薦システムのサーベイ', authors: ['Dietmar Jannach, Markus Zanker'], url: 'doi.org/10.1145/3700890'
    });
    return S;
  }

  function op(e, v) { e.setAttribute('opacity', v); }
  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.v1.forEach(function (g, i) { op(g, seg(t, 0.6 + i * 1.3, 1.3 + i * 1.3)); });
    op(S.p1, seg(t, 4.2, 5));
    S.r2.forEach(function (g, i) { op(g, seg(t, 8.5 + i * 1.3, 9.2 + i * 1.3)); });
    op(S.p2, seg(t, 12, 12.8));
    S.f3.forEach(function (g, i) { op(g, seg(t, 16.8 + i * 1.1, 17.5 + i * 1.1)); });
    op(S.last3, seg(t, 17.9, 18.4) * (1 - seg(t, 19.2, 19.8)));
    op(S.p3, seg(t, 20.6, 21.4));
    S.b4.forEach(function (b, i) { b.r.setAttribute('width', b.w * seg(t, 24.7 + i * 0.9, 25.6 + i * 0.9)); op(b.t, seg(t, 25.4 + i * 0.9, 25.8 + i * 0.9)); });
    op(S.p4, seg(t, 28.4, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
