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
// teaser-scenes.js — Yang, Hou, Song, Zhang, Wen, Zhao, Modeling Two-Way Selection Preference for
// Person-Job Fit (RecSys 2022). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図; the scores in scene 3 are explainer-chosen).
// Scene 4 uses NDCG@5 from Table 3 of the paper (arXiv v2).
// Colours: orange = one-node baselines (LGCN-BERT); blue = DPGNN.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '求人サービスには、片方だけが望んだやりとりと、双方が合意したマッチがある。', en: '' },
    { ja: '<span class="B">DPGNN</span> は求職者と求人のそれぞれに「選ぶ側」と「選ばれる側」の 2 つのノードを置く。', en: '' },
    { ja: '2 方向の選好を半分ずつ足して予測し、4 つ組の損失と対照学習で学ぶ。', en: '' },
    { ja: '3 職種のデータで、比較手法の <span class="A">LGCN-BERT</span> をほとんどの場合に上回った。', en: '' },
    { ja: 'やりとりの向きを分けて、求人推薦の双方向の選択をグラフで表した研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function arrow(g, x1, y1, x2, y2, color, w) {
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L;
    var bx = x2 - ux * 12, by = y2 - uy * 12;
    var gg = el('g', {}, g);
    el('line', { x1: x1, y1: y1, x2: bx, y2: by, stroke: color, 'stroke-width': w || 2.6, 'stroke-linecap': 'round' }, gg);
    el('polygon', { points: [x2, y2, bx - uy * 7, by + ux * 7, bx + uy * 7, by - ux * 7].join(','), fill: color }, gg);
    return gg;
  }
  function person(g, x, y, s) {
    el('circle', { cx: x, cy: y, r: 24, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g);
    T(g, x, y + 6, s, { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
  }
  function job(g, x, y, s) {
    el('rect', { x: x - 34, y: y - 24, width: 68, height: 48, rx: 8, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g);
    T(g, x, y + 6, s, { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
  }
  function node(g, x, y, s, fill) {
    var gg = el('g', {}, g);
    el('circle', { cx: x, cy: y, r: 22, fill: fill, stroke: C.b, 'stroke-width': 1.8 }, gg);
    T(gg, x, y + 6, s, { 'font-size': 15, 'font-weight': 650, 'text-anchor': 'middle', fill: fill === '#fff' ? C.b : '#fff' });
    return gg;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: three kinds of interactions =====
    var g1 = S.g[0];
    T(g1, 120, 90, '求職者', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g1, 470, 90, '求人', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    [150, 270, 390].forEach(function (y, i) { person(g1, 120, y, '求' + (i + 1)); job(g1, 470, y, '社' + (i + 1)); });
    S.a1 = [
      { g: arrow(g1, 146, 150, 434, 150, C.ink), lab: T(g1, 290, 138, '応募', { 'font-size': 14, 'text-anchor': 'middle', fill: C.ink }), x: T(g1, 290, 178, '採用側が断る', { 'font-size': 14, 'text-anchor': 'middle', fill: C.a, 'font-weight': 600 }) },
      { g: arrow(g1, 434, 270, 146, 270, C.ink), lab: T(g1, 290, 258, '声をかける', { 'font-size': 14, 'text-anchor': 'middle', fill: C.ink }), x: T(g1, 290, 298, '求職者が断る', { 'font-size': 14, 'text-anchor': 'middle', fill: C.a, 'font-weight': 600 }) },
      { g: (function () { var gg = el('g', {}, g1); arrow(gg, 146, 384, 434, 384, C.b); arrow(gg, 434, 398, 146, 398, C.b); return gg; })(), lab: T(g1, 290, 372, '双方が合意', { 'font-size': 14, 'text-anchor': 'middle', fill: C.b, 'font-weight': 600 }), x: T(g1, 290, 422, '面接へ（マッチ）', { 'font-size': 14, 'text-anchor': 'middle', fill: C.b, 'font-weight': 600 }) }
    ];
    S.p1 = TZ.panel(g1, PX, 140, '向きのあるやりとり', C.ink, [['片方だけが望んだ', 16], ['やりとりも多い', 16], null, ['1 人 1 つの表現では', 15, C.a], ['向きが失われる', 15, C.a]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: dual-perspective graph =====
    var g2 = S.g[1];
    T(g2, 110, 80, '求職者', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g2, 480, 80, '求人', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    var CA1 = [110, 130], CP1 = [110, 210], CA2 = [110, 320], CP2 = [110, 400];
    var JA1 = [480, 130], JP1 = [480, 210], JA2 = [480, 320], JP2 = [480, 400];
    function edge(p, q, dash) { return el('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: dash ? C.gray : C.b, 'stroke-width': dash ? 2 : 2.6, 'stroke-dasharray': dash ? '5 5' : 'none' }, g2); }
    S.self2 = [edge(CA1, CP1, 1), edge(CA2, CP2, 1), edge(JA1, JP1, 1), edge(JA2, JP2, 1)];
    S.e2 = [
      { l: [edge(CA1, JP1)], t: T(g2, 300, 150, '求1 の応募（断られた）', { 'font-size': 13, fill: C.ink, 'text-anchor': 'middle' }), t0: 10.0 },
      { l: [edge(JA1, CP2)], t: T(g2, 300, 236, '社1 の声かけ（断られた）', { 'font-size': 13, fill: C.ink, 'text-anchor': 'middle' }), t0: 11.0 },
      { l: [edge(CA2, JP2), edge(JA2, CP2)], t: T(g2, 300, 440, '求2 と社2 のマッチ：2 本', { 'font-size': 13, fill: C.b, 'font-weight': 600, 'text-anchor': 'middle' }), t0: 12.0 }
    ];
    [[CA1, '求1ᵃ', C.b], [CP1, '求1ᵖ', '#fff'], [CA2, '求2ᵃ', C.b], [CP2, '求2ᵖ', '#fff'],
     [JA1, '社1ᵃ', C.b], [JP1, '社1ᵖ', '#fff'], [JA2, '社2ᵃ', C.b], [JP2, '社2ᵖ', '#fff']].forEach(function (n) { node(g2, n[0][0], n[0][1], n[1], n[2]); });
    S.p2 = TZ.panel(g2, PX, 140, '2 つのノード', C.b, [['ᵃ：自分から選ぶ（能動）', 15], ['ᵖ：相手に選ばれる（受動）', 15], null, ['辺は能動から受動へ', 15], ['点線は同じ人の 2 つ', 15, C.muted]]);
    TZ.note(g2, '模式図（論文 Figure 1 の考え方を解説者が描き直した）');

    // ===== scene 3: two scores and the losses =====
    var g3 = S.g[2];
    T(g3, 80, 90, 'ある求職者と求人の組', { 'font-size': 15, fill: C.muted });
    var rows3 = [['r：求職者 → 求人', 0.8, C.b], ['s：求人 → 求職者', 0.2, C.b], ['予測 ŷ = (r + s) / 2', 0.5, C.ink]];
    S.bars3 = rows3.map(function (r, k) {
      var y = 120 + k * 62;
      var lab = T(g3, 80, y + 22, r[0], { 'font-size': 15, fill: C.ink });
      el('rect', { x: 290, y: y + 6, width: 260, height: 24, rx: 4, fill: C.panel }, g3);
      var bar = el('rect', { x: 290, y: y + 6, width: 0, height: 24, rx: 4, fill: r[2] }, g3);
      return { lab: lab, bar: bar, w: 260 * r[1], t0: 16.6 + k * 0.8 };
    });
    S.l3a = T(g3, 80, 350, '4 つ組の損失：マッチした組の ŷ を、', { 'font-size': 15, fill: C.ink });
    S.l3b = T(g3, 80, 376, '　片側ずつ相手を替えた 2 組の ŷ の平均より上に', { 'font-size': 15, fill: C.ink });
    S.l3c = T(g3, 80, 420, '対照学習：同じ人の能動と受動の表現を近づける', { 'font-size': 15, fill: C.ink });
    S.p3 = TZ.panel(g3, PX, 140, '両方向を半分ずつ', C.b, [['求職者が乗り気でも', 15], ['採用側の選好が低ければ', 15], ['予測は下がる', 15], null, ['数値は解説者が置いた例', 14, C.muted]]);
    TZ.note(g3, '模式図（式 4、5、7、8）');

    // ===== scene 4: NDCG@5 from Table 3 =====
    var g4 = S.g[3];
    T(g4, 60, 52, 'NDCG@5（論文 Table 3）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    T(g4, 520, 52, 'LGCN-BERT', { 'font-size': 14, 'font-weight': 600, fill: C.a });
    T(g4, 640, 52, 'DPGNN', { 'font-size': 14, 'font-weight': 600, fill: C.b });
    S.bars4 = TZ.pairs(g4, {
      x0: 240, x1: 820, v0: 0, v1: 0.5, y0: 84, rowH: 58, t0: 24.6, dt: 0.6,
      ticks: [0, 0.1, 0.2, 0.3, 0.4, 0.5], fmt: function (v) { return v.toFixed(1); },
      rows: [
        { label: 'Tech・求職者に', a: 0.2951, b: 0.3119, la: '0.295', lb: '0.312' },
        { label: 'Tech・求人に', a: 0.4085, b: 0.4410, la: '0.409', lb: '0.441' },
        { label: 'Sales・求職者に', a: 0.2184, b: 0.2232, la: '0.218', lb: '0.223' },
        { label: 'Sales・求人に', a: 0.2404, b: 0.2591, la: '0.240', lb: '0.259' },
        { label: 'Design・求職者に', a: 0.2498, b: 0.2478, la: '0.250', lb: '0.248' },
        { label: 'Design・求人に', a: 0.2998, b: 0.3524, la: '0.300', lb: '0.352' }
      ]
    });
    TZ.note(g4, '論文 Table 3 の数値から作図（Design の求職者の側だけは LGCN-BERT が上）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['最良の比較手法からの改善（平均）', '4.8〜7.7%'], ['Tech・求人の側の NDCG@5', '0.409 → 0.441']],
      venue: 'RECSYS 2022', title: ['Modeling Two-Way Selection', 'Preference for Person-Job Fit'], tsize: 30,
      sub: '求人と求職者のマッチングのための、双方向の選び方のモデル化',
      authors: ['Chen Yang, Yupeng Hou, Yang Song,', 'Tao Zhang, Ji-Rong Wen, Wayne Xin Zhao'], url: 'doi.org/10.1145/3523227.3546752'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.a1.forEach(function (a, k) {
      var t0 = 1.0 + k * 1.3;
      a.g.setAttribute('opacity', seg(t, t0, t0 + 0.5));
      a.lab.setAttribute('opacity', seg(t, t0, t0 + 0.5));
      a.x.setAttribute('opacity', seg(t, t0 + 0.7, t0 + 1.1));
    });
    S.p1.setAttribute('opacity', seg(t, 5.0, 5.8));
    S.self2.forEach(function (l) { l.setAttribute('opacity', seg(t, 9.0, 9.6)); });
    S.e2.forEach(function (e) {
      var v = seg(t, e.t0, e.t0 + 0.6);
      e.l.forEach(function (l) { l.setAttribute('opacity', v); });
      e.t.setAttribute('opacity', v);
    });
    S.p2.setAttribute('opacity', seg(t, 13.0, 13.8));
    S.bars3.forEach(function (b) {
      b.lab.setAttribute('opacity', seg(t, b.t0, b.t0 + 0.3));
      b.bar.setAttribute('width', b.w * H.ease(seg(t, b.t0, b.t0 + 0.8)));
    });
    S.p3.setAttribute('opacity', seg(t, 19.0, 19.8));
    S.l3a.setAttribute('opacity', seg(t, 20.2, 20.8));
    S.l3b.setAttribute('opacity', seg(t, 20.2, 20.8));
    S.l3c.setAttribute('opacity', seg(t, 21.4, 22.0));
    TZ.renderBars(S.bars4, t);
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
