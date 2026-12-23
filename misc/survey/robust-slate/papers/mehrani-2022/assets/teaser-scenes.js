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
// teaser-scenes.js — Mehrani & Sefair, Robust assortment optimization under sequential product unavailability
// (European Journal of Operational Research 2022; read as arXiv 2008.13018v1). Unofficial explainer.
// Scene 1 is a schematic. Scenes 2-3 use the parameters of Example 2 (Figure 1) of the paper with one searched product;
// the values were computed for this page from the objective (6). Scene 4 uses Table 5 (n = 20, at most 10 products).
// Colours: orange = plain MNL that ignores failed searches; blue = worst-case search order.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg, T = TZ.T;
  var CAPTIONS = [
    { ja: '欲しい商品が続けて見つからないと、客は何も買わずに店を出やすくなる。', en: '' },
    { ja: '<span class="B">最悪の客</span>は並んでいない商品の中で、ないと最も離れやすいものを探す。', en: '' },
    { ja: '<span class="A">ふつうのモデル</span>では同点の品揃えも、<span class="B">最悪の場合</span>には差がつく。', en: '' },
    { ja: '見つからない影響を<span class="A">無視して選ぶ</span>と、敏感な客が相手のとき収益を大きく失う。', en: '' },
    { ja: '客が探す順序を推定しなくても、最悪の順序に備えた品揃えを求められる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40], PX = 690;
  var P = ['0.1', '0.2', '0.4'];

  function shelf(g, y, on) {   // three product cells
    [0, 1, 2].forEach(function (i) {
      var x = 90 + i * 130, k = on[i];
      el('rect', { x: x, y: y, width: 110, height: 64, rx: 8, fill: k ? C.bsoft : '#fff', stroke: k ? C.b : C.gray, 'stroke-width': 2, 'stroke-dasharray': k ? 'none' : '6 5' }, g);
      T(g, x + 55, y + 29, '商品' + (i + 1), { 'font-size': 17, 'font-weight': 600, 'text-anchor': 'middle', fill: k ? C.b : C.muted });
      T(g, x + 55, y + 51, k ? '並べる' : 'なし', { 'font-size': 15, 'text-anchor': 'middle', fill: k ? C.b : C.muted });
    });
  }
  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // scene 1: schematic of the search
    var g1 = S.g[0];
    T(g1, 70, 74, '客が商品を探す流れ', { 'font-size': 17, 'font-weight': 600 });
    S.s1 = ['1番目に欲しい商品', '2番目に欲しい商品', '3番目に欲しい商品', '並んでいる商品から選ぶ'].map(function (s, i) {
      var g = el('g', {}, g1), y = 104 + i * 96, last = i === 3;
      el('rect', { x: 70, y: y, width: 250, height: 54, rx: 9, fill: last ? C.bsoft : '#fff', stroke: last ? C.b : C.gray, 'stroke-width': 2, 'stroke-dasharray': last ? 'none' : '6 5' }, g);
      T(g, 195, y + 33, s, { 'font-size': 17, 'font-weight': 600, 'text-anchor': 'middle', fill: last ? C.b : C.ink });
      if (!last) {
        el('path', { d: 'M195 ' + (y + 58) + ' v28 m-6 -8 l6 8 l6 -8', fill: 'none', stroke: C.muted, 'stroke-width': 2 }, g);
        T(g, 212, y + 80, 'ない → 残る', { 'font-size': 15, fill: C.muted });
        el('path', { d: 'M326 ' + (y + 27) + ' h84 m-9 -7 l9 7 l-9 7', fill: 'none', stroke: C.a, 'stroke-width': 2 + i * 2 }, g);
        T(g, 424, y + 33, ['店を出る', '店を出る（増える）', '店を出る（さらに増える）'][i], { 'font-size': 16, 'font-weight': 600, fill: C.a });
      }
      return g;
    });
    S.p1 = TZ.panel(g1, PX, 150, '見つからない回数', C.ink, [['ふつうのモデルでは、', 16], ['並べた商品の魅力だけで', 16], ['購入確率が決まる', 16], null, ['論文は、見つからない', 16, C.b], ['たびに店を出やすくなる', 16, C.b], ['効果を加えた', 16, C.b]]);
    TZ.note(g1, '模式図。最初に探す数は設定で変わる');

    // scene 2: worst customer for {3} and {2,3}
    var g2 = S.g[1];
    T(g2, 70, 74, '最初に探す商品が1個の場合', { 'font-size': 17, 'font-weight': 600 });
    S.s2 = [[[0, 0, 1], 1, '0.2'], [[0, 1, 1], 0, '0.1']].map(function (q, k) {
      var g = el('g', {}, g2), y = 112 + k * 190;
      shelf(g, y, q[0]);
      [0, 1, 2].forEach(function (i) { if (!q[0][i]) T(g, 145 + i * 130, y + 90, '出る確率 ' + P[i], { 'font-size': 15, 'text-anchor': 'middle', fill: i === q[1] ? C.b : C.muted, 'font-weight': i === q[1] ? 650 : 400 }); });
      T(g, 145 + q[1] * 130, y + 114, '↑ 最悪の客が探す', { 'font-size': 15, 'font-weight': 600, 'text-anchor': 'middle', fill: C.b });
      T(g, 500, y + 28, '店を出る', { 'font-size': 15, fill: C.muted });
      T(g, 500, y + 60, q[2], { 'font-size': 30, 'font-weight': 700, fill: C.b });
      return g;
    });
    S.p2 = TZ.panel(g2, PX, 150, '商品2を加えると', C.b, [['最悪の客が探せるのは', 16], ['商品1だけになり、', 16], ['店を出る確率が', 16], ['0.2 から 0.1 に下がる', 16, C.b, 600], null, ['並べた商品は、', 16, C.muted], ['見つからない商品には', 16, C.muted], ['ならない', 16, C.muted]]);
    TZ.note(g2, '論文の例2の値から作図');

    // scene 3: 5 vs 5 -> 4.0 vs 4.5
    var g3 = S.g[2], Y0 = 420, SY = 60;
    T(g3, 70, 74, '期待収益', { 'font-size': 17, 'font-weight': 600 });
    [0, 1, 2, 3, 4, 5].forEach(function (v) {
      el('line', { x1: 110, x2: 620, y1: Y0 - v * SY, y2: Y0 - v * SY, stroke: v ? C.hair : C.ink, 'stroke-width': v ? 1 : 1.5 }, g3);
      T(g3, 98, Y0 - v * SY + 5, String(v), { 'font-size': 15, 'text-anchor': 'end', fill: C.muted });
    });
    S.b3 = [];
    [['商品3だけ', 5, 4, '4.0'], ['商品2と3', 5, 4.5, '4.5']].forEach(function (q, i) {
      var x = 160 + i * 240;
      T(g3, x + 90, Y0 + 30, q[0], { 'font-size': 18, 'font-weight': 600, 'text-anchor': 'middle' });
      [[q[1], C.a, '5.0'], [q[2], C.b, q[3]]].forEach(function (b, j) {
        var r = el('rect', { x: x + j * 94, width: 86, rx: 4, fill: b[1] }, g3);
        var t = T(g3, x + j * 94 + 43, Y0 - b[0] * SY + 34, b[2], { 'font-size': 23, 'font-weight': 700, 'text-anchor': 'middle', fill: '#fff' });
        S.b3.push({ r: r, t: t, h: b[0] * SY, t0: 16.8 + j * 2 + i * 0.4 });
      });
    });
    S.p3 = TZ.panel(g3, PX, 150, '同点が解消する', C.b, [['ふつうのモデル（MNL）', 16, C.a, 600], ['最悪の場合', 16, C.b, 600], null, ['7通りの品揃えの中で', 16], ['商品2と3が最適になる', 16], null, ['5 × (1 − 0.2) = 4.0', 16, C.muted], ['5 × (1 − 0.1) = 4.5', 16, C.muted]]);
    TZ.note(g3, '論文の例2の値から解説者が計算');

    // scene 4: Table 5
    var g4 = S.g[3], x0 = 210, sc = 5.4;
    T(g4, 70, 74, '無視して選んだときの収益の損失', { 'font-size': 17, 'font-weight': 600 });
    [0, 20, 40, 60].forEach(function (v) {
      el('line', { x1: x0 + v * sc, x2: x0 + v * sc, y1: 104, y2: 440, stroke: C.hair, 'stroke-width': 1 }, g4);
      T(g4, x0 + v * sc, 464, v + '%', { 'font-size': 15, 'text-anchor': 'middle', fill: C.muted });
    });
    S.b4 = [];
    [['敏感な客', 17.3, 69.3], ['中くらい', 1.5, 11.1], ['敏感でない客', 0.2, 6.1]].forEach(function (q, i) {
      var y = 118 + i * 110;
      T(g4, x0 - 14, y + 44, q[0], { 'font-size': 17, 'font-weight': 600, 'text-anchor': 'end' });
      [[q[1], '2個探す', 0.45], [q[2], '4個探す', 1]].forEach(function (b, j) {
        var r = el('rect', { x: x0, y: y + j * 38, height: 32, width: 0, rx: 3, fill: C.a, 'fill-opacity': b[2] }, g4), big = b[0] > 60;
        var t = T(g4, x0 + b[0] * sc + (big ? -10 : 8), y + j * 38 + 22, b[1] + '：' + b[0] + '%', { 'font-size': 16, 'font-weight': 600, fill: big ? '#fff' : C.a, 'text-anchor': big ? 'end' : 'start' });
        S.b4.push({ r: r, t: t, w: b[0] * sc, t0: 24.8 + i * 0.8 + j * 0.3 });
      });
    });
    S.p4 = TZ.panel(g4, PX, 150, '損失が大きい条件', C.a, [['見つからないと離れやすい', 16], ['客ほど、また探す商品が', 16], ['多いほど、損失が大きい', 16], null, ['商品 20 個から', 16, C.muted], ['10 個以下を選ぶ', 16, C.muted], ['合成データ 5 問の平均', 16, C.muted]]);
    TZ.note(g4, '論文の Table 5 の値から作図。最悪の場合の値で評価');

    TZ.title(S.g[4], {
      cards: [['備えるもの', '客が探す順序'], ['選ぶもの', '件数の上限を守る品揃え']],
      venue: 'EUROPEAN JOURNAL OF OPERATIONAL RESEARCH 2022', title: ['Robust assortment optimization under', 'sequential product unavailability'], tsize: 30,
      sub: '欲しい商品が続けて見つからない場合に備える、ロバスト品揃え最適化', authors: ['Saharnaz Mehrani, Jorge A. Sefair'], url: 'doi.org/10.1016/j.ejor.2022.03.033'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.6 + i * 1, 1.2 + i * 1)); });
    S.p1.setAttribute('opacity', seg(t, 4.2, 5));
    S.s2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.7 + i * 2, 9.4 + i * 2)); });
    S.p2.setAttribute('opacity', seg(t, 12.2, 13));
    S.b3.forEach(function (b) {
      var h = b.h * seg(t, b.t0, b.t0 + 0.9);
      b.r.setAttribute('height', h); b.r.setAttribute('y', 420 - h); b.t.setAttribute('opacity', seg(t, b.t0 + 0.7, b.t0 + 1.1));
    });
    S.p3.setAttribute('opacity', seg(t, 20.4, 21.2));
    S.b4.forEach(function (b) { b.r.setAttribute('width', b.w * seg(t, b.t0, b.t0 + 0.8)); b.t.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9)); });
    S.p4.setAttribute('opacity', seg(t, 28, 28.8));
  }
  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 22 });
})();
