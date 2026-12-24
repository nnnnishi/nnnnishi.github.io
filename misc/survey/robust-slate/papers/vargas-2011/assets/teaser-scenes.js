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
// teaser-scenes.js — Vargas, Castells & Vallet, Intent-Oriented Diversity in Recommender Systems (SIGIR 2011).
// Unofficial explainer. Scenes 1-3 are schematics; the numbers in scene 3 are an example made for this page and
// follow the paper's IA-Select objective (each film has one genre, so p(f|i) = 1).
// Scene 4 plots alpha-nDCG@50 of Table 1.
// Colours: orange = similarity-based diversification (MMR); blue = user profile aspects and IA-Select.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '推薦の多様化はおもに、<span class="A">似たアイテムばかりが並ぶこと</span>を避けるために研究されてきた。', en: '' },
    { ja: '論文は検索語の意図の代わりに、<span class="B">利用者プロファイルの側面</span>を置いた。', en: '' },
    { ja: '選んだアイテムが応えた側面の重みを下げながら、<span class="B">1件ずつ選んで並べ替える</span>。', en: '' },
    { ja: '並べ替えたリストの α-nDCG@50 は、どの設定でも元の推薦より高かった。', en: '' },
    { ja: '検索の多様化の手法と指標を、利用者の側面を通して推薦でも使えるようにした。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 700;

  // scene 3 example
  var ASP = ['SF', 'ドラマ', 'アクション'], PU = [3 / 6, 2 / 6, 1 / 6];
  var DOC = [['映画 a', 0, 0.9], ['映画 b', 0, 0.8], ['映画 c', 1, 0.7], ['映画 d', 2, 0.6]], ORDER = [0, 2, 3];
  var WT = [PU.slice()], SC = [];
  for (var r = 0; r < 4; r++) {
    SC.push(DOC.map(function (d) { return WT[r][d[1]] * d[2]; }));
    if (r < 3) { var n = WT[r].slice(), p = DOC[ORDER[r]]; n[p[1]] *= 1 - p[2]; WT.push(n); }
  }
  var M = [['元の推薦', C.gray], ['IA-Select・ジャンル', C.b], ['IA-Select・潜在特徴', C.b], ['MMR・ジャンル', C.a], ['MMR・潜在特徴', C.a]];
  var R4 = [['kNN', [0.1213, 0.1589, 0.1596, 0.1334, 0.1320]], ['MF', [0.1451, 0.1838, 0.1597, 0.1652, 0.1742]]];

  function chip(g, x, y, w, h, s, col, soft, size) {
    var o = el('g', {}, g);
    el('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: soft, stroke: col, 'stroke-width': 1.8 }, o);
    T(o, x + w / 2, y + h / 2 + 7, s, { 'font-size': size || 18, 'font-weight': 600, fill: col, 'text-anchor': 'middle' });
    return o;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 66, '推薦リスト', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.s1 = [0, 1, 2, 3].map(function (i) { return chip(g1, 70, 86 + i * 86, 200, 62, 'SF 映画 ' + (i + 1), C.a, '#FCEBDF'); });
    S.ar = el('path', { d: 'M296 246 H374 M360 234 L374 246 L360 258', fill: 'none', stroke: C.muted, 'stroke-width': 3 }, g1);
    S.h1 = T(g1, 400, 66, '似たものを避けたリスト', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.t1 = ['SF 映画 1', 'ドラマ 1', 'アクション 1', '旅行番組 1'].map(function (s, i) { return chip(g1, 400, 86 + i * 86, 200, 62, s, i ? C.ink : C.a, i ? '#fff' : '#FCEBDF'); });
    S.p1 = TZ.panel(g1, PX, 150, 'それまでの理由づけ', C.a, [['似たものばかりでは、', 16], ['利用者にも売り手にも', 16], ['利益が少ない', 16], null, ['何を求めているかが', 16], ['分からないことは、', 16], ['ほぼ論じられなかった', 16]]);
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 70, 66, '検索', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    T(g2, 70, 292, '推薦', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    S.s2 = [[88, '検索語', ['意図 1', '意図 2', '意図 3'], C.ink, '#fff'], [314, 'プロファイル', ['側面：SF', '側面：ドラマ', '側面：アクション'], C.b, C.bsoft]].map(function (r) {
      var o = { a: chip(g2, 70, r[0] + 52, 190, 64, r[1], r[3], r[4], 20) };
      o.k = r[2].map(function (s, i) {
        var g = el('g', {}, g2), y = r[0] + i * 58;
        el('line', { x1: 262, y1: r[0] + 84, x2: 396, y2: y + 24, stroke: r[3], 'stroke-width': 2 }, g);
        chip(g, 398, y, 210, 48, s, r[3], r[4], 18);
        return g;
      });
      return o;
    });
    S.p2 = TZ.panel(g2, PX, 150, '側面', C.b, [['1人の関心にも', 16], ['いくつもの側面がある', 16], null, ['いまどの側面が', 16], ['関係するかは', 16], ['推薦の時点では', 16], ['分からない', 16]]);
    TZ.note(g2, '模式図');

    // ===== scene 3 =====
    var g3 = S.g[2];
    T(g3, 70, 52, '側面の重み', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.n3 = ASP.map(function (a, i) {
      var y = 68 + i * 40;
      T(g3, 70, y + 20, a, { 'font-size': 16, fill: C.ink });
      el('rect', { x: 230, y: y, width: 330, height: 28, rx: 5, fill: C.panel }, g3);
      return { b: el('rect', { x: 230, y: y, width: 0, height: 28, rx: 5, fill: '#9DB5F2' }, g3), n: el('text', { x: 574, y: y + 20, 'font-size': 16, 'font-weight': 600, fill: C.b }, g3) };
    });
    T(g3, 70, 230, '選ぶ基準の値', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.d3 = DOC.map(function (d, i) {
      var y = 248 + i * 60, o = {};
      T(g3, 70, y + 27, d[0] + '（' + ASP[d[1]] + '）', { 'font-size': 15, fill: C.ink });
      el('rect', { x: 230, y: y, width: 330, height: 40, rx: 6, fill: C.panel }, g3);
      o.b = el('rect', { x: 230, y: y, width: 0, height: 40, rx: 6, fill: C.gray }, g3);
      o.n = el('text', { x: 574, y: y + 27, 'font-size': 16, 'font-weight': 600, fill: C.ink }, g3);
      o.k = el('g', {}, g3);
      el('rect', { x: 466, y: y + 6, width: 86, height: 28, rx: 14, fill: '#fff', stroke: C.b, 'stroke-width': 1.6 }, o.k);
      T(o.k, 509, y + 26, (ORDER.indexOf(i) + 1) + ' 件目', { 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
      return o;
    });
    S.p3 = TZ.panel(g3, PX, 140, 'IA-Select の方式', C.b, [['側面の重みと、', 16], ['元の推薦のスコアを', 16], ['掛けて選ぶ', 16], null, ['映画 a を選ぶと', 16], ['SF の重みが下がり、', 16], ['b が後回しになる', 16, C.ink, 600]]);
    TZ.note(g3, '模式図（数値は解説者が置いた例）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 44, 'α-nDCG@50（MovieLens 100K）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.r4 = [];
    R4.forEach(function (m, j) {
      var y0 = 72 + j * 220;
      T(g4, 70, y0 + 94, m[0], { 'font-size': 20, 'font-weight': 650, fill: C.ink });
      m[1].forEach(function (v, i) {
        var y = y0 + i * 38, lat = i === 2 || i === 4, w = v * 1500;
        T(g4, 296, y + 21, M[i][0], { 'font-size': 15, fill: i ? M[i][1] : C.muted, 'text-anchor': 'end' });
        var b = el('rect', { x: 308, y: y, width: 0, height: 30, rx: 3, fill: M[i][1], opacity: lat ? 0.6 : 1 }, g4);
        var n = el('text', { x: 308 + w + 8, y: y + 21, 'font-size': 15, 'font-weight': 600, fill: i ? M[i][1] : C.ink }, g4);
        n.textContent = v.toFixed(4);
        S.r4.push({ b: b, n: n, w: w, i: i, j: j });
      });
    });
    S.p4 = TZ.panel(g4, PX, 150, '元の推薦は2種類', C.ink, [['kNN = 近傍法', 16], ['MF = 行列分解', 16], null, ['上位 500 件を並べ替え', 16], null, ['元の推薦との差は', 16], ['すべて統計的に有意', 16]]);
    TZ.note(g4, '論文の Table 1 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['検索語の意図の代わり', '利用者プロファイルの側面'], ['側面の作り方', 'ジャンル、または潜在特徴']],
      venue: 'SIGIR 2011', title: ['Intent-Oriented Diversity', 'in Recommender Systems'], tsize: 34,
      sub: '推薦システムにおける意図を考えた多様性', authors: ['Saúl Vargas, Pablo Castells, David Vallet'], url: 'doi.org/10.1145/2009916.2010124'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.6 + i * 0.35, 1.0 + i * 0.35)); });
    S.ar.setAttribute('opacity', seg(t, 2.4, 2.9)); S.h1.setAttribute('opacity', seg(t, 2.6, 3.1));
    S.t1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 2.9 + i * 0.35, 3.3 + i * 0.35)); });
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.5));
    S.s2.forEach(function (o, j) {
      var a = 8.6 + j * 2;
      o.a.setAttribute('opacity', seg(t, a, a + 0.5));
      o.k.forEach(function (g, i) { g.setAttribute('opacity', seg(t, a + 0.5 + i * 0.3, a + 0.9 + i * 0.3)); });
    });
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.5));
    var k = [0, 1, 2].map(function (i) { return seg(t, 18.0 + i * 1.4, 18.5 + i * 1.4); });
    S.n3.forEach(function (o, i) {
      var v = WT[0][i]; for (var r = 0; r < 3; r++) v += (WT[r + 1][i] - WT[r][i]) * k[r];
      o.b.setAttribute('width', 330 * v / 0.5 * seg(t, 16.3, 17.0)); o.n.textContent = v.toFixed(2);
    });
    S.d3.forEach(function (o, i) {
      var q = ORDER.indexOf(i), kk = q < 0 ? 0 : k[q], v = SC[0][i], stop = q < 0 ? 3 : q;
      for (var r = 0; r < stop; r++) v += (SC[r + 1][i] - SC[r][i]) * k[r];
      o.b.setAttribute('width', v / 0.65 * 330 * seg(t, 16.6, 17.4));
      o.b.setAttribute('fill', H.mix(C.gray, C.b, kk));
      o.n.textContent = v.toFixed(2);
      o.k.setAttribute('opacity', kk);
    });
    S.p3.setAttribute('opacity', seg(t, 17.0, 17.8));
    S.r4.forEach(function (o) {
      var a = 24.7 + o.j * 1.4 + o.i * 0.22;
      o.b.setAttribute('width', o.w * seg(t, a, a + 0.8));
      o.n.setAttribute('opacity', seg(t, a + 0.6, a + 0.9));
    });
    S.p4.setAttribute('opacity', seg(t, 25.2, 26.0));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
