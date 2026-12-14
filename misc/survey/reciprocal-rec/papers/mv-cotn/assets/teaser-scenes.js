// ---- shared helpers for the reciprocal-rec explainer teasers (Japanese-only pages) ----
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
  return { T: T, panel: panel, pairs: pairs, renderBars: renderBars, title: title, note: note, fades: fades, tree: tree };
})();
// =====================================================================
// teaser-scenes.js — Bian et al., Learning to Match Jobs with Resumes from Sparse Interaction Data using
// Multi-View Co-Teaching Network (CIKM 2020). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses the AUC values in Table 2 of the paper (arXiv v1).
// Colours: orange = best baseline (UBD) and noisy sampled negatives; blue = MV-CoN.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '採否の分かる求人と履歴書の組はごく少ない。閲覧やチャットから作った負例には、<span class="A">実は採用された組が混じる</span>。', en: '' },
    { ja: '<span class="B">文章の見方</span>（BERT と Transformer）と<span class="B">関係グラフの見方</span>（職種ラベルとキーワードで結ぶ R-GCN）の 2 つのモデルを作る。', en: '' },
    { ja: '片方のモデルが、もう片方の学習に使う負例の信頼度を判定し、<span class="B">疑わしい負例の重みを下げる</span>。', en: '' },
    { ja: '3 職種のデータの AUC で、最も良い比較手法を上回った。技術職では 0.706 から 0.737。', en: '' },
    { ja: '疎らで雑音の多い採否のデータから、2 つの見方の教え合いで求人と履歴書の適合を学ぶ研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    var rnd = H.rng(7);

    // ===== scene 1: sparse matrix with noisy negatives =====
    var g1 = S.g[0];
    T(g1, 80, 80, '求人（行）× 履歴書（列）', { 'font-size': 15, fill: C.muted });
    S.cells1 = [];
    var marks = { '1,3': 'y', '4,8': 'y', '6,1': 'n', '2,10': 'y', '7,6': 'y', '3,5': 's', '5,2': 's', '0,7': 's', '7,9': 'f', '1,11': 's' };
    for (var r = 0; r < 8; r++) for (var c = 0; c < 12; c++) {
      var k = r + ',' + c, m = marks[k], x = 80 + c * 38, y = 100 + r * 38;
      var fill = m === 'y' ? C.b : m === 'n' ? C.ink : (m === 's' || m === 'f') ? C.a : C.panel;
      var rect = el('rect', { x: x, y: y, width: 32, height: 32, rx: 4, fill: fill, 'fill-opacity': m === 's' || m === 'f' ? 0.45 : 1 }, g1);
      S.cells1.push({ el: rect, t0: m ? 1.0 + rnd() * 2 : 0.4 });
      if (m === 'f') { S.f1 = el('circle', { cx: x + 16, cy: y + 16, r: 24, fill: 'none', stroke: C.a, 'stroke-width': 3 }, g1); S.f1lab = T(g1, x + 16, 432, '実は採用（オフラインで成立）', { 'font-size': 14, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' }); }
    }
    S.p1 = TZ.panel(g1, PX, 130, '疎らで雑音のあるデータ', C.a, [['■ 採用', 15, C.b, 600], ['■ 不採用（とても少ない）', 15, C.ink, 600], ['■ 閲覧・チャットから作った負例', 15, C.a, 600], null, ['密度は 0.0144〜0.0427%', 15], ['（論文 Table 1）', 15, C.muted]]);
    TZ.note(g1, '模式図（マス目の配置は解説者が置いた例）');

    // ===== scene 2: two views =====
    var g2 = S.g[1];
    function box(g, x, y, w, h, lab, col) {
      el('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: '#fff', stroke: col, 'stroke-width': 1.8 }, g);
      T(g, x + w / 2, y + h / 2 + 6, lab, { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
    }
    S.v2a = el('g', {}, g2);
    T(S.v2a, 70, 90, '文章の見方', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    box(S.v2a, 70, 110, 150, 48, '各文を BERT で', C.b);
    box(S.v2a, 250, 110, 170, 48, 'Transformer で文書', C.b);
    box(S.v2a, 450, 110, 120, 48, '適合度', C.b);
    el('line', { x1: 222, y1: 134, x2: 248, y2: 134, stroke: C.b, 'stroke-width': 2 }, S.v2a);
    el('line', { x1: 422, y1: 134, x2: 448, y2: 134, stroke: C.b, 'stroke-width': 2 }, S.v2a);
    S.v2b = el('g', {}, g2);
    T(S.v2b, 70, 230, '関係グラフの見方', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    var nodes = [[120, 320, '求'], [220, 280, '求'], [220, 380, '求'], [380, 290, '履'], [380, 390, '履'], [480, 340, '履']];
    var edges = [[0, 1, '職種'], [0, 2, 'Java'], [1, 3, 'Java'], [2, 4, 'SQL'], [3, 5, '職種'], [4, 5, 'Web']];
    edges.forEach(function (e) {
      var a = nodes[e[0]], b = nodes[e[1]];
      el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: C.gray, 'stroke-width': 2 }, S.v2b);
      T(S.v2b, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 6, e[2], { 'font-size': 12, fill: C.muted, 'text-anchor': 'middle' });
    });
    nodes.forEach(function (n) {
      el('circle', { cx: n[0], cy: n[1], r: 20, fill: '#fff', stroke: C.b, 'stroke-width': 1.8 }, S.v2b);
      T(S.v2b, n[0], n[1] + 5, n[2], { 'font-size': 14, 'text-anchor': 'middle', fill: C.ink });
    });
    T(S.v2b, 70, 450, '同じ職種ラベル・同じキーワードで結び、辺の種類ごとの R-GCN で表現を学ぶ', { 'font-size': 14, fill: C.muted });
    S.p2 = TZ.panel(g2, PX, 130, '表現を共有する', C.b, [['文章のモデルは、関係グラフ', 15], ['の表現もつないで使う', 15], null, ['関係グラフのモデルは、', 15], ['文章の表現を初期値にする', 15]]);
    TZ.note(g2, '模式図（グラフの形とキーワードは解説者が置いた例）');

    // ===== scene 3: co-teaching =====
    var g3 = S.g[2];
    T(g3, 70, 80, '文章のモデル A が、関係グラフのモデル B の負例に重みを付ける', { 'font-size': 15, fill: C.muted });
    var neg = [['負例 1（閲覧のみ）', 0.15], ['負例 2（チャット）', 0.85], ['負例 3（閲覧のみ）', 0.25], ['負例 4（チャット）', 0.10]];
    S.rows3 = neg.map(function (n, k) {
      var y = 110 + k * 70, g = el('g', {}, g3), w = 1 - n[1];
      T(g, 70, y + 26, n[0], { 'font-size': 15, fill: C.ink });
      T(g, 250, y + 26, 'A の予測 ' + n[1].toFixed(2), { 'font-size': 14, fill: C.muted });
      el('rect', { x: 390, y: y + 8, width: 140, height: 24, rx: 4, fill: C.panel }, g);
      var bar = el('rect', { x: 390, y: y + 8, width: 0, height: 24, rx: 4, fill: w < 0.5 ? C.a : C.b }, g);
      var lab = el('text', { x: 538, y: y + 26, 'font-size': 14, 'font-weight': 600, fill: w < 0.5 ? C.a : C.b }, g);
      lab.textContent = 'w = ' + w.toFixed(2);
      return { g: g, bar: bar, lab: lab, w: 140 * w, t0: 16.8 + k * 0.6 };
    });
    T(g3, 70, 410, 'w = 1 − A の予測（式 12）。A が「合う」と見る負例ほど重みが下がる', { 'font-size': 14, fill: C.muted });
    T(g3, 70, 434, '（式の s_A を、A の予測した適合度と解説者は読んだ）', { 'font-size': 14, fill: C.muted });
    S.p3 = TZ.panel(g3, PX + 20, 130, '教え合い', C.b, [['正しい組は、見方の違う', 15], ['モデルでも似た予測になる', 15], null, ['A が合うと見る負例は', 15], ['重みを下げて B を学習', 15], ['逆向き（B が A を判定）も同じ', 15, C.muted], null, ['重みを付けるのは作った負例だけ', 14, C.muted]]);
    TZ.note(g3, '模式図（予測の値は解説者が置いた例）');

    // ===== scene 4: Table 2 AUC =====
    var g4 = S.g[3];
    T(g4, 70, 64, 'AUC（論文 Table 2）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.bars4 = TZ.pairs(g4, {
      x0: 260, x1: 800, v0: 0.65, v1: 0.76, y0: 110, rowH: 110, t0: 24.6, dt: 0.9, ticks: [0.65, 0.70, 0.75], fmt: function (v) { return v.toFixed(2); },
      rows: [
        { label: '技術職', a: 0.706, b: 0.737, la: 'UBD 0.706', lb: 'MV-CoN 0.737' },
        { label: '営業職', a: 0.698, b: 0.727, la: 'UBD 0.698', lb: 'MV-CoN 0.727' },
        { label: 'デザイン職', a: 0.708, b: 0.743, la: 'UBD 0.708', lb: 'MV-CoN 0.743' }
      ]
    });
    TZ.note(g4, '論文 Table 2 の数値から作図（軸は 0.65 から。MV-CoN は再重みづけの版）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['技術職の AUC', '0.706 → 0.737'], ['2 つの見方', '文章と関係グラフ']],
      venue: 'CIKM 2020', title: ['Learning to Match Jobs with Resumes', 'from Sparse Interaction Data', 'using Multi-View Co-Teaching Network'], tsize: 28,
      sub: '疎らなやりとりのデータから求人と履歴書の適合を学ぶ', authors: ['Shuqing Bian, Xu Chen, Wayne Xin Zhao, Kun Zhou,', 'Yupeng Hou, Yang Song, Tao Zhang, Ji-Rong Wen'], url: 'arxiv.org/abs/2009.13299'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.cells1.forEach(function (c) { c.el.setAttribute('opacity', seg(t, c.t0, c.t0 + 0.4)); });
    S.f1.setAttribute('opacity', seg(t, 4.2, 4.8)); S.f1lab.setAttribute('opacity', seg(t, 4.2, 4.8));
    S.p1.setAttribute('opacity', seg(t, 3.0, 3.8));
    S.v2a.setAttribute('opacity', seg(t, 8.6, 9.4));
    S.v2b.setAttribute('opacity', seg(t, 10.2, 11.0));
    S.p2.setAttribute('opacity', seg(t, 12.2, 13.0));
    S.rows3.forEach(function (r) {
      r.g.setAttribute('opacity', seg(t, r.t0, r.t0 + 0.4));
      r.bar.setAttribute('width', r.w * seg(t, r.t0 + 2.6, r.t0 + 3.4));
      r.lab.setAttribute('opacity', seg(t, r.t0 + 3.0, r.t0 + 3.4));
    });
    S.p3.setAttribute('opacity', seg(t, 21.0, 21.8));
    TZ.renderBars(S.bars4, t);
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
