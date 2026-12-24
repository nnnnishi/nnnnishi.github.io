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
// teaser-scenes.js — Carterette & Chandar, Probabilistic Models of Ranking Novel Documents for Faceted Topic
// Retrieval (CIKM 2009). Unofficial explainer. Scenes 1-3 are schematics with the explainer's own documents,
// facets and probabilities. Scene 4 plots S-rec of Table 1.
// Colours: orange = ranking by independent relevance; blue = the two proposed models.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T, AS = '#FCEBDF', MID = '#A9B1BD';

  var CAPTIONS = [
    { ja: '<span class="A">関連度を独立に測る</span>と、同じ情報だけの5件が、5つの情報を含む1件より高く評価される。', en: '' },
    { ja: '論文は答えのファセットをすべて含む<span class="B">最も小さい文書の集合</span>を理想の検索結果とした。', en: '' },
    { ja: '<span class="B">提案した確率モデル</span>はどのファセットも集合の中の1件以上に含まれる確率を大きくする。', en: '' },
    { ja: '<span class="B">枝刈りと FM-RM</span> は MMR と並んで約 44% を覆い、関連度だけの検索を上回った。', en: '' },
    { ja: '1つの問いの答えを、少ない文書で残さず集める検索を定めた論文である。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  // scene 2: documents and the facets they contain (explainer's example)
  var FA = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
  var DC = [[0, 1, 2], [0, 1], [2, 3], [3, 4, 5], [1, 6]], PICK = [0, 3, 4];
  // scene 3: containment probabilities (same numbers as Figure 1 of the page)
  var P = [[0.70, 0.60, 0.25], [0.66, 0.55, 0.32], [0.30, 0.25, 0.72]];
  function cov(a, b) { return [0, 1, 2].map(function (j) { return 1 - (1 - P[a][j]) * (1 - P[b][j]); }); }
  var C0 = cov(0, 1), C1 = cov(0, 2), PR = function (c) { return c[0] * c[1] * c[2]; };
  // scene 4: Table 1, S-rec
  var R4 = [['関連度だけ（LM）', 0.405, C.a], ['LM＋フィードバック', 0.376, C.a], ['MMR', 0.440, MID], ['AvgMix', 0.398, MID],
    ['枝刈り', 0.444, C.b], ['FM-RM', 0.440, C.b], ['FM-LDA', 0.153, C.b], ['人の付けた名前', 0.677, '#9DB5F2']];

  function chip(g, x, y, s, col) {
    el('rect', { x: x, y: y, width: 40, height: 34, rx: 6, fill: col }, g);
    T(g, x + 20, y + 23, s, { 'font-size': 17, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 66, '検索結果 1', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    T(g1, 360, 66, '検索結果 2', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    S.a1 = [0, 1, 2, 3, 4].map(function (i) {
      var g = el('g', {}, g1), y = 84 + i * 66;
      el('rect', { x: 70, y: y, width: 210, height: 54, rx: 9, fill: AS, stroke: C.a, 'stroke-width': 1.6 }, g);
      T(g, 88, y + 33, '文書 ' + (i + 1), { 'font-size': 16, fill: C.ink });
      chip(g, 222, y + 10, 'A', C.a);
      return g;
    });
    S.b1 = el('g', {}, g1);
    el('rect', { x: 360, y: 84, width: 260, height: 100, rx: 9, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, S.b1);
    T(S.b1, 378, 114, '文書 1', { 'font-size': 16, fill: C.ink });
    ['A', 'B', 'C', 'D', 'E'].forEach(function (s, i) { chip(S.b1, 378 + i * 46, 132, s, C.b); });
    S.e1 = el('g', {}, g1);
    T(S.e1, 70, 446, '関連 5 件、情報 1 つ', { 'font-size': 18, 'font-weight': 650, fill: C.a });
    T(S.e1, 360, 220, '関連 1 件、情報 5 つ', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    S.p1 = TZ.panel(g1, PX, 150, '従来の評価', C.a, [['文書を1件ずつ独立に', 16], ['関連かどうかで数える', 16], null, ['同じ内容の文書が', 16], ['続いても点が下がらず、', 16], ['左の結果が高く', 16, C.ink, 600], ['評価される', 16, C.ink, 600]]);
    TZ.note(g1, '模式図（A〜E は文書に含まれる情報）');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 70, 74, '文書', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    T(g2, 480, 44, 'ファセット', { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    S.l2 = []; S.d2 = []; S.f2 = [];
    DC.forEach(function (fs, i) {
      var y = 118 + i * 76;
      fs.forEach(function (f) {
        S.l2.push({ e: el('line', { x1: 190, y1: y, x2: 456, y2: 80 + f * 62, 'stroke-width': 2.2, stroke: C.hair || '#D9DEE6' }, g2), i: i });
      });
    });
    DC.forEach(function (fs, i) {
      var y = 118 + i * 76;
      var r = el('rect', { x: 70, y: y - 25, width: 120, height: 50, rx: 10, fill: C.panel, stroke: MID, 'stroke-width': 1.8 }, g2);
      var x = el('text', { x: 130, y: y + 6, 'font-size': 17, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' }, g2); x.textContent = '文書 ' + (i + 1);
      S.d2.push({ r: r, x: x });
    });
    FA.forEach(function (f, j) {
      var y = 80 + j * 62;
      var c = el('circle', { cx: 480, cy: y, r: 22, fill: C.panel, stroke: MID, 'stroke-width': 1.8 }, g2);
      var x = el('text', { x: 480, y: y + 6, 'font-size': 17, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g2); x.textContent = f;
      S.f2.push({ c: c, x: x });
    });
    S.p2 = TZ.panel(g2, PX, 130, '3件で全部そろう', C.b, [['文書 1、4、5 を選べば', 16], ['7つのファセットを', 16], ['すべて覆える', 16], null, ['G は文書 5 にしかなく、', 16], ['B が2回出る重複は', 16], ['避けられない', 16, C.ink, 600]]);
    TZ.note(g2, '模式図（文書とファセットは解説者が置いた例）');

    // ===== scene 3 =====
    var g3 = S.g[2];
    T(g3, 70, 48, '文書がファセットを含む確率', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.r3 = P.map(function (r, i) {
      var y = 62 + i * 50, bg = el('rect', { x: 62, y: y, width: 540, height: 42, rx: 8, fill: C.panel }, g3);
      T(g3, 78, y + 27, 'D' + '₁₂₃'[i] + '（関連度 ' + (i + 1) + ' 位）', { 'font-size': 16, fill: C.ink });
      r.forEach(function (v, j) { el('text', { x: 300 + j * 120, y: y + 27, 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' }, g3).textContent = v.toFixed(2); });
      return bg;
    });
    S.h3 = [T(g3, 70, 244, 'D₁ か D₂ に含まれる確率', { 'font-size': 16, 'font-weight': 600, fill: C.a }), T(g3, 70, 244, 'D₁ か D₃ に含まれる確率', { 'font-size': 16, 'font-weight': 600, fill: C.b })];
    S.b3 = [0, 1, 2].map(function (j) {
      var y = 258 + j * 46;
      T(g3, 70, y + 23, 'ファセット F' + '₁₂₃'[j], { 'font-size': 15, fill: C.ink });
      el('rect', { x: 200, y: y, width: 330, height: 34, rx: 5, fill: C.panel }, g3);
      return { b: el('rect', { x: 200, y: y, width: 0, height: 34, rx: 5, fill: C.a }, g3), n: el('text', { x: 544, y: y + 23, 'font-size': 17, 'font-weight': 600, fill: C.ink }, g3) };
    });
    T(g3, 70, 438, 'すべてそろう確率', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    el('rect', { x: 220, y: 412, width: 310, height: 42, rx: 6, fill: C.panel }, g3);
    S.t3 = { b: el('rect', { x: 220, y: 412, width: 0, height: 42, rx: 6, fill: C.a }, g3), n: el('text', { x: 544, y: 440, 'font-size': 20, 'font-weight': 650, fill: C.a }, g3) };
    S.p3 = TZ.panel(g3, PX, 120, '集合で考える', C.b, [['関連度の上位2件は', 16], ['F₃ が抜けやすい', 16], null, ['D₂ を D₃ に替えると、', 16], ['3つの確率を掛けた', 16], ['値が大きくなる', 16, C.ink, 600]]);
    TZ.note(g3, '模式図（確率は解説者が置いた値）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 46, '覆えたファセットの割合（S-rec、60 の話題の平均）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.r4 = R4.map(function (r, i) {
      var y = 66 + i * 52 + (i > 6 ? 14 : 0), last = i === 7;
      T(g4, 226, y + 25, r[0], { 'font-size': 15, fill: last ? C.muted : r[2] === MID ? C.ink : r[2], 'font-weight': r[2] === C.b ? 650 : 400, 'text-anchor': 'end' });
      var b = el('rect', { x: 240, y: y, width: 0, height: 38, rx: 5, fill: r[2] }, g4);
      var n = el('text', { x: 240 + r[1] * 520 + 10, y: y + 25, 'font-size': 17, 'font-weight': 650, fill: r[2] === MID || last ? C.ink : r[2] }, g4);
      n.textContent = r[1].toFixed(3);
      return { b: b, n: n, w: r[1] * 520 };
    });
    S.p4 = TZ.panel(g4, PX, 130, '上位3つは横並び', C.b, [['枝刈り、MMR、FM-RM の', 16], ['間に有意な差はない', 16], null, ['一番下は、評価者の', 16], ['付けた名前を使う参考値。', 16], ['ファセットの推定が', 16], ['良くなれば伸びる余地が', 16], ['あることを示唆する', 16]]);
    TZ.note(g4, '論文の Table 1 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['理想の結果', '全部を覆う最小の集合'], ['覆えた割合（LM → 枝刈り）', '0.405 → 0.444']],
      venue: 'CIKM 2009', title: ['Probabilistic Models of Ranking Novel', 'Documents for Faceted Topic Retrieval'], tsize: 30,
      sub: 'ファセットをもつ話題の検索で、新しい情報を含む文書を並べる確率モデル', authors: ['Ben Carterette, Praveen Chandar'], url: 'doi.org/10.1145/1645953.1646116'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.a1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.6 + i * 0.35, 1.1 + i * 0.35)); });
    S.b1.setAttribute('opacity', seg(t, 2.6, 3.2));
    S.e1.setAttribute('opacity', seg(t, 3.4, 4.0));
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.7));
    // scene 2
    function k2(i) { var q = PICK.indexOf(i); return q < 0 ? 0 : seg(t, 10.0 + q * 0.9, 10.5 + q * 0.9); }
    var fk = FA.map(function (_, j) { return Math.max.apply(null, DC.map(function (fs, i) { return fs.indexOf(j) < 0 ? 0 : k2(i); })); });
    S.l2.forEach(function (o) { var k = k2(o.i); o.e.setAttribute('stroke', H.mix('#C9D0DA', C.b, k)); o.e.setAttribute('stroke-width', 1.8 + 1.4 * k); });
    S.d2.forEach(function (o, i) { var k = k2(i); o.r.setAttribute('fill', H.mix('#F2F4F7', C.b, k)); o.r.setAttribute('stroke', H.mix(MID, C.b, k)); o.x.setAttribute('fill', H.mix(C.ink, '#FFFFFF', k)); });
    S.f2.forEach(function (o, j) { o.c.setAttribute('fill', H.mix('#F2F4F7', C.b, fk[j])); o.c.setAttribute('stroke', H.mix(MID, C.b, fk[j])); o.x.setAttribute('fill', H.mix(C.ink, '#FFFFFF', fk[j])); });
    S.p2.setAttribute('opacity', seg(t, 12.4, 13.1));
    // scene 3: {D1, D2}, then {D1, D3}
    var s = seg(t, 17.2, 18.0), k = seg(t, 19.6, 20.6), col = H.mix(C.a, C.b, k);
    S.r3[0].setAttribute('fill', H.mix(AS, '#E7EEFC', k)); S.r3[1].setAttribute('fill', H.mix(AS, '#F2F4F7', k)); S.r3[2].setAttribute('fill', H.mix('#F2F4F7', '#E7EEFC', k));
    S.h3[0].setAttribute('opacity', k < 0.5 ? 1 : 0); S.h3[1].setAttribute('opacity', k < 0.5 ? 0 : 1);
    S.b3.forEach(function (o, j) {
      var v = C0[j] + (C1[j] - C0[j]) * k;
      o.b.setAttribute('width', 330 * v * s); o.b.setAttribute('fill', col); o.n.textContent = v.toFixed(2); o.n.setAttribute('opacity', s);
    });
    var pv = PR(C0) + (PR(C1) - PR(C0)) * k;
    S.t3.b.setAttribute('width', 310 * pv * s); S.t3.b.setAttribute('fill', col); S.t3.n.textContent = pv.toFixed(2); S.t3.n.setAttribute('fill', col); S.t3.n.setAttribute('opacity', s);
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.3));
    S.r4.forEach(function (o, i) {
      var a = 24.8 + i * 0.4;
      o.b.setAttribute('width', o.w * seg(t, a, a + 0.8)); o.n.setAttribute('opacity', seg(t, a + 0.6, a + 1.0));
    });
    S.p4.setAttribute('opacity', seg(t, 28.2, 29.0));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
