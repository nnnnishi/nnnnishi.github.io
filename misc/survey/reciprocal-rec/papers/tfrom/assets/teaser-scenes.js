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
// teaser-scenes.js — Y. Wu, J. Cao, G. Xu, Y. Tan, TFROM: A Two-sided Fairness-Aware Recommendation Model
// for Both Customers and Providers (SIGIR 2021). Unofficial explainer.
// Scene 1: exposure of providers under Top-k (模式図, toy numbers by the explainer).
// Scene 2: position weights 1/log2(r+1) (exact values of Eq. 1) and fair exposure baselines (toy providers).
// Scene 3: TFROM-offline fills rank by rank, customers sorted by quality; skipped cells filled later (模式図).
// Scene 4: qualitative trends of Figures 1-3 (模式図, positions are not measured values).
// Scene 5: title card. "less than 10% in most cases" is stated in Section 5.3.1 of the paper (arXiv v1).
// Colours: orange = Top-k / original lists and concentrated exposure; blue = TFROM.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">元の推薦リスト</span>のまま出すと、露出が一部の提供者に集まる。', en: '' },
    { ja: '露出は順位の対数で割り引く。提供者ごとに、商品数か質に比例した公平な露出の基準を先に決める。', en: '' },
    { ja: '<span class="B">TFROM</span> は順位を 1 つずつ埋め、質の高い利用者から順に、基準を超えない商品を選ばせる。', en: '' },
    { ja: '提供者の露出のばらつきを抑えつつ、推薦の質の損失は多くの場合 10% 未満にとどまった。', en: '' },
    { ja: '利用者と提供者の両側の公平性を、後処理の並べ替えで扱った研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;
  var W5 = [1, 0.631, 0.5, 0.431, 0.387];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: exposure concentrates on a few providers =====
    var g1 = S.g[0];
    T(g1, 60, 70, '提供者ごとの露出（Top-k）', { 'font-size': 15, fill: C.muted });
    var ex = [9.5, 6.5, 1.5, 0.8, 0.4], items = [3, 3, 3, 3, 3];
    S.rows1 = ex.map(function (v, k) {
      var y = 100 + k * 64, row = el('g', {}, g1);
      el('rect', { x: 60, y: y + 2, width: 92, height: 34, rx: 6, fill: '#fff', stroke: C.ink, 'stroke-width': 1.5 }, row);
      T(row, 106, y + 25, '提供者 ' + String.fromCharCode(65 + k), { 'font-size': 14, 'text-anchor': 'middle', fill: C.ink });
      el('rect', { x: 170, y: y + 6, width: 400, height: 26, rx: 4, fill: C.panel }, row);
      var bar = el('rect', { x: 170, y: y + 6, width: 0, height: 26, rx: 4, fill: C.a }, row);
      return { bar: bar, w: v * 40, t0: 0.8 + k * 0.4 };
    });
    S.fair1 = el('g', {}, g1);
    el('line', { x1: 170 + 3.74 * 40, y1: 92, x2: 170 + 3.74 * 40, y2: 430, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, S.fair1);
    T(S.fair1, 170 + 3.74 * 40, 452, '商品数に比例した公平な露出', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX + 20, 130, '好みどおりの推薦', C.a, [['どの提供者も商品は 3 つ', 16], ['でも上位に出る提供者に', 16], ['露出が集まる', 16], null, ['提供者に公平にすると', 15, C.muted], ['利用者の推薦の質が下がる', 15, C.muted]]);
    TZ.note(g1, '模式図（露出の値は解説者が置いた例）');

    // ===== scene 2: position weights and fair baselines =====
    var g2 = S.g[1];
    T(g2, 60, 70, '順位 r の露出の重み 1 / log₂(r + 1)', { 'font-size': 15, fill: C.muted });
    var BX = 110, BY = 400, BH = 260;
    el('line', { x1: BX - 20, y1: BY, x2: BX + 5 * 80, y2: BY, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    S.bars2 = W5.map(function (w, k) {
      var r = el('rect', { x: BX + k * 80, y: BY, width: 52, height: 0, fill: C.b }, g2);
      T(g2, BX + k * 80 + 26, BY + 26, (k + 1) + ' 位', { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
      var lab = el('text', { x: BX + k * 80 + 26, y: BY - w * BH - 10, 'font-size': 15, 'font-weight': 600, 'text-anchor': 'middle', fill: C.b }, g2);
      lab.textContent = w.toFixed(2);
      return { r: r, h: w * BH, lab: lab, t0: 8.6 + k * 0.35 };
    });
    S.p2 = TZ.panel(g2, PX - 20, 120, '公平な露出の基準', C.b, [['長さ k のリストを m 人に出すと', 15], ['露出の総量は m × Σ 1/log₂(r+1)', 15], null, ['それを提供者に配る', 15], ['・一様：商品の数に比例', 15], ['・質で重みづけ：評価値の', 15], ['　合計に比例', 15]]);
    TZ.note(g2, '重みは論文の式 1 の値');

    // ===== scene 3: rank-by-rank filling =====
    var g3 = S.g[2];
    T(g3, 60, 70, '順位ごとに埋める（列 = 順位、行 = 利用者）', { 'font-size': 15, fill: C.muted });
    var GX = 200, GY = 110, CW = 70, CH = 58;
    var users = ['利用者 1', '利用者 2', '利用者 3', '利用者 4', '利用者 5'];
    var grid = [
      ['A', 'C', 'B'],
      ['A', 'D', null],
      ['B', 'E', 'C'],
      ['C', null, 'D'],
      ['D', 'B', 'E']
    ];
    for (var c = 0; c < 3; c++) T(g3, GX + c * CW + CW / 2, GY - 12, (c + 1) + ' 位', { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
    S.cells = [];
    users.forEach(function (u, r) {
      T(g3, GX - 16, GY + r * CH + 36, u, { 'font-size': 15, 'text-anchor': 'end', fill: C.ink });
      for (var c = 0; c < 3; c++) {
        el('rect', { x: GX + c * CW + 4, y: GY + r * CH + 6, width: CW - 8, height: CH - 12, rx: 6, fill: C.panel }, g3);
        var v = grid[r][c], cg = el('g', {}, g3);
        el('rect', { x: GX + c * CW + 4, y: GY + r * CH + 6, width: CW - 8, height: CH - 12, rx: 6, fill: v ? C.b : '#fff', 'fill-opacity': v ? 0.85 : 1, stroke: v ? 'none' : C.a, 'stroke-width': 2, 'stroke-dasharray': v ? '' : '5 4' }, cg);
        T(cg, GX + c * CW + CW / 2, GY + r * CH + 36, v ? v : '空き', { 'font-size': 15, 'font-weight': 600, 'text-anchor': 'middle', fill: v ? '#fff' : C.a });
        S.cells.push({ g: cg, t0: 16.6 + c * 1.1 + r * 0.16 });
        if (!v) {
          var fg = el('g', {}, g3);
          el('rect', { x: GX + c * CW + 4, y: GY + r * CH + 6, width: CW - 8, height: CH - 12, rx: 6, fill: H.mix('#1D4ED8', '#FFFFFF', 0.45) }, fg);
          T(fg, GX + c * CW + CW / 2, GY + r * CH + 36, 'E', { 'font-size': 15, 'font-weight': 600, 'text-anchor': 'middle', fill: '#fff' });
          S.cells.push({ g: fg, t0: 20.6 + r * 0.2 });
        }
      }
    });
    S.p3 = TZ.panel(g3, PX - 40, 120, '1 つの順位の中では', C.b, [['そこまでの質が高い利用者から', 15], ['元のリストの上から見て、', 15], ['基準を超えない提供者の', 15], ['商品を選ぶ', 15], null, ['見つからなければ空けておき、', 15, C.a], ['最後に露出の少ない提供者で埋める', 15, C.a]]);
    TZ.note(g3, '模式図（文字は提供者。割り当ては解説者が置いた例）');

    // ===== scene 4: qualitative trends =====
    var g4 = S.g[3];
    var X0 = 120, X1 = 560, Y0 = 430, Y1 = 110;
    el('line', { x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: X0, y1: Y0, x2: X0, y2: Y1, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    T(g4, X1, Y0 + 30, '提供者の露出の公平さ（右ほど公平）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g4, X0 - 10, Y1 - 20, '推薦の質（NDCG の合計、上ほど高い）', { 'font-size': 15, fill: C.muted });
    var pts = [['Top-k', 170, 140, C.a], ['FairRec', 290, 170, C.gray], ['All random', 380, 330, C.gray], ['Minimum exposure', 520, 410, C.gray], ['TFROM', 490, 175, C.b]];
    S.pts4 = pts.map(function (p, k) {
      var g = el('g', {}, g4);
      el('circle', { cx: p[1], cy: p[2], r: 11, fill: p[3] === C.gray ? '#8A94A3' : p[3] }, g);
      T(g, p[1] + (k === 3 ? -16 : 16), p[2] + 5, p[0], { 'font-size': 15, 'font-weight': 600, fill: p[3] === C.gray ? C.ink : p[3], 'text-anchor': k === 3 ? 'end' : 'start' });
      return { g: g, t0: 24.6 + k * 0.6 };
    });
    S.p4 = TZ.panel(g4, PX, 140, '本文が述べる傾向', C.ink, [['Top-k は質が最高だが、', 15], ['k が増えるほど露出が偏る', 15], ['FairRec は提供者の単位では', 15], ['公平にならない', 15], null, ['TFROM の質の損失は', 15, C.b, 600], ['多くの場合 10% 未満', 15, C.b, 600]]);
    TZ.note(g4, '模式図（論文 Figure 1〜3 の傾向を解説者が描いたもの。位置は実測値ではない）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['実験', '航空券・店舗・通販の実データ'], ['推薦の質の損失', '多くの場合 10% 未満']],
      venue: 'SIGIR 2021', title: ['TFROM: A Two-sided Fairness-Aware', 'Recommendation Model for Both Customers and Providers'], tsize: 27,
      sub: 'TFROM：利用者と提供者の両方の公平性を考えた推薦モデル',
      authors: ['Y. Wu, J. Cao, G. Xu, Y. Tan'], url: 'doi.org/10.1145/3404835.3462882'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.rows1.forEach(function (r) { r.bar.setAttribute('width', r.w * seg(t, r.t0, r.t0 + 0.8)); });
    S.fair1.setAttribute('opacity', seg(t, 3.6, 4.2));
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    S.bars2.forEach(function (b) {
      var h = b.h * seg(t, b.t0, b.t0 + 0.7);
      b.r.setAttribute('y', 400 - h); b.r.setAttribute('height', h);
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.p2.setAttribute('opacity', seg(t, 11.2, 12.0));
    S.cells.forEach(function (c) { c.g.setAttribute('opacity', seg(t, c.t0, c.t0 + 0.4)); });
    S.p3.setAttribute('opacity', seg(t, 17.2, 18.0));
    S.pts4.forEach(function (p) { p.g.setAttribute('opacity', seg(t, p.t0, p.t0 + 0.5)); });
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
