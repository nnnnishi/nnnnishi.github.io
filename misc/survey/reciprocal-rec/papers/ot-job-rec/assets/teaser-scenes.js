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
// teaser-scenes.js — Mashayekhi, Kang, Lijffijt, De Bie, Scalable Job Recommendation With Lower Congestion Using
// Optimal Transport (IEEE Access 2024). Unofficial explainer.
// The IEEE Access full text could not be read; method scenes follow the earlier RecSys 2023 version (arXiv 2308.09516v1).
// All scenes are schematics (labelled 模式図); no numbers from the paper's figures are drawn.
// Colours: orange = relevance-only ranking and post-processing baselines; blue = ReCon.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">関連度の順</span>に並べると、4 人全員の上位 2 件が同じ 2 つの求人になる（混雑）。', en: '' },
    { ja: '最適輸送は、求職者と求人の質量をそれぞれ均等に保ったまま、得点から作ったコストの小さい組に配る。', en: '' },
    { ja: '<span class="B">ReCon</span> は推薦モデルの目的に最適輸送のコストを加え、Sinkhorn を通して同時に学習する。', en: '' },
    { ja: '評価は混雑の指標と望ましさの指標の 2 軸で行い、一部の設定で ReCon がパレート最適になった（前の版）。', en: '' },
    { ja: '最適輸送による混雑対策を、後処理から推薦モデルの学習の中へ移した研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function bip(g, color, links, width) {
    var us = [], js = [], ls = [];
    for (var i = 0; i < 4; i++) {
      var y = 140 + i * 78;
      el('circle', { cx: 120, cy: y, r: 22, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g);
      T(g, 120, y + 6, '求' + (i + 1), { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
      us.push(y);
      el('rect', { x: 430, y: y - 22, width: 64, height: 44, rx: 8, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g);
      T(g, 462, y + 6, 'ABCD'[i], { 'font-size': 16, 'text-anchor': 'middle', fill: C.ink });
      js.push(y);
    }
    T(g, 120, 96, '求職者', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g, 462, 96, '求人', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    links.forEach(function (l, k) {
      ls.push({ el: el('line', { x1: 144, y1: us[l[0]], x2: 428, y2: js[l[1]], stroke: color, 'stroke-width': width || 2.6, 'stroke-linecap': 'round', opacity: 0 }, g), k: k });
    });
    return ls;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: everyone's top-2 is A and B =====
    var g1 = S.g[0];
    S.l1 = bip(g1, C.a, [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1]]);
    S.p1 = TZ.panel(g1, PX, 140, '関連度の順の上位 2 件', C.a, [['A と B に応募が 4 件ずつ', 16], ['C と D には 0 件', 16], null, ['求人は通常 1 人しか', 15, C.muted], ['採用しない', 15, C.muted]]);
    TZ.note(g1, '模式図（前の版の Figure 1 の例にならう）');

    // ===== scene 2: optimal transport spreads jobs =====
    var g2 = S.g[1];
    S.l2 = bip(g2, C.b, [[0, 1], [1, 0], [2, 3], [3, 2]], 4);
    S.p2 = TZ.panel(g2, PX, 140, '最適輸送', C.b, [['求職者の質量 1/|U|', 15], ['求人の質量 1/|I| を保つ', 15], null, ['組のコスト −ln p', 15, C.muted], ['輸送しない組には −ln(1 − p)', 15, C.muted], ['p は推薦の得点', 15, C.muted]]);
    TZ.note(g2, '模式図（求人が 1 人ずつに行き渡る例）');

    // ===== scene 3: joint objective =====
    var g3 = S.g[2];
    S.o3 = T(g3, 80, 150, 'O = O_M ＋ λ・O_OT', { 'font-size': 30, 'font-weight': 650, fill: C.b });
    S.r3 = [
      T(g3, 80, 210, 'O_M：推薦モデルの目的（前の版では CNE）', { 'font-size': 16, fill: C.ink }),
      T(g3, 80, 244, 'O_OT：得点から作った最適輸送のコスト', { 'font-size': 16, fill: C.ink }),
      T(g3, 80, 278, 'Sinkhorn の解は得点について微分できるので、勾配法で同時に学習', { 'font-size': 16, fill: C.ink })
    ];
    S.c3 = el('g', {}, g3);
    el('rect', { x: 80, y: 330, width: 470, height: 90, rx: 10, fill: '#fff', stroke: C.a, 'stroke-width': 1.5, 'stroke-dasharray': '6 4' }, S.c3);
    T(S.c3, 100, 364, '後処理（CAROT、FairRec）', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(S.c3, 100, 394, '学習済みの得点を受け取ってから配り直す', { 'font-size': 15, fill: C.ink });
    S.p3 = TZ.panel(g3, PX, 140, '学習の中で抑える', C.b, [['モデル自体が混雑を', 15], ['避ける得点を出す', 15], null, ['新しい応募でモデルを', 15, C.muted], ['更新し続ける場面に向く', 15, C.muted]]);
    TZ.note(g3, '模式図（前の版の式 5）');

    // ===== scene 4: schematic Pareto plot (no numbers) =====
    var g4 = S.g[3];
    var X0 = 120, Y0 = 430, W = 420, Hh = 320;
    el('line', { x1: X0, y1: Y0, x2: X0 + W, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: X0, y1: Y0, x2: X0, y2: Y0 - Hh, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    T(g4, X0 + W, Y0 + 32, '望ましさ（NDCG など）→', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g4, X0 - 10, Y0 - Hh - 14, '混雑の少なさ（Coverage など）↑', { 'font-size': 14, fill: C.muted });
    var pts = [[0.85, 0.25, C.gray, 'CNE'], [0.55, 0.55, C.a, ''], [0.45, 0.62, C.a, 'CAROT'], [0.62, 0.45, C.a, ''], [0.35, 0.72, C.a, 'FairRec'],
               [0.83, 0.55, C.b, ''], [0.78, 0.7, C.b, 'ReCon'], [0.7, 0.8, C.b, ''], [0.86, 0.38, C.b, ''], [0.5, 0.47, C.b, '']];
    S.pts4 = pts.map(function (p, k) {
      var g = el('g', { opacity: 0 }, g4);
      el('circle', { cx: X0 + p[0] * W, cy: Y0 - p[1] * Hh, r: 9, fill: p[2] }, g);
      if (p[3]) T(g, X0 + p[0] * W + 14, Y0 - p[1] * Hh + 5, p[3], { 'font-size': 14, 'font-weight': 600, fill: p[2] === C.gray ? C.muted : p[2] });
      return { g: g, t0: 24.8 + k * 0.3 };
    });
    S.p4 = TZ.panel(g4, PX, 140, '前の版の結果', C.b, [['VDAB と CareerBuilder', 15], ['（数千人規模）', 15], null, ['点はハイパーパラメータ', 15, C.muted], ['の設定ごとの結果', 15, C.muted], ['右上ほどよい', 15, C.muted]]);
    TZ.note(g4, '模式図（点の位置は論文の値ではない）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['前の版', 'ReCon（RecSys 2023）'], ['この版', '大規模なデータに拡張']],
      venue: 'IEEE ACCESS 2024', title: ['Scalable Job Recommendation With Lower', 'Congestion Using Optimal Transport'], tsize: 30,
      sub: '最適輸送で混雑を抑える、大規模なデータに使える求人推薦', authors: ['Yoosof Mashayekhi, Bo Kang, Jefrey Lijffijt, Tijl De Bie'], url: 'doi.org/10.1109/ACCESS.2024.3390229'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.l1.forEach(function (l) { l.el.setAttribute('opacity', seg(t, 1.0 + l.k * 0.35, 1.4 + l.k * 0.35)); });
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    S.l2.forEach(function (l) { l.el.setAttribute('opacity', seg(t, 9.0 + l.k * 0.5, 9.5 + l.k * 0.5)); });
    S.p2.setAttribute('opacity', seg(t, 11.4, 12.2));
    S.o3.setAttribute('opacity', seg(t, 16.6, 17.2));
    S.r3.forEach(function (r, k) { r.setAttribute('opacity', seg(t, 17.6 + k * 0.7, 18.1 + k * 0.7)); });
    S.c3.setAttribute('opacity', seg(t, 20.0, 20.6));
    S.p3.setAttribute('opacity', seg(t, 18.6, 19.4));
    S.pts4.forEach(function (p) { p.g.setAttribute('opacity', seg(t, p.t0, p.t0 + 0.4)); });
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
