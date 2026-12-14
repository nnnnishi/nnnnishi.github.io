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
// teaser-scenes.js — Y. Tomita, T. Yokoyama, Balancing Fairness and High Match Rates in Reciprocal
// Recommender Systems: A Nash Social Welfare Approach (arXiv 2601.13609v1). Unofficial explainer.
// Scene 1: match maximisation concentrates recommendation opportunities (模式図).
// Scene 2: envy over opportunities, Example 3.2 of the paper with epsilon = 0.2 chosen by the explainer.
// Scene 3: sum (SW) vs product (NSW) of utilities (toy numbers by the explainer).
// Scene 4: Japanese online dating data, e = log (Table 3 of the paper): SW_LP vs NSW_LP.
// Scene 5: title card.
// Colours: orange = SW method and envy; blue = NSW method.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">マッチ数を最大にする推薦</span>は、推薦される機会を一部の利用者に集める。', en: '' },
    { ja: '他人の機会を自分がもらうとマッチが増えるなら、その人は嫉妬する。両側で嫉妬がない推薦を公平とする。', en: '' },
    { ja: '和の最大化は偏った配分も選ぶ。<span class="B">積（ナッシュ社会厚生）</span>の最大化は配分をならす。', en: '' },
    { ja: '実データで、<span class="B">NSW 法</span>は期待マッチ数を約 8 割に保ち、嫉妬のある組を 1 割未満に減らした。', en: '' },
    { ja: '公平性とマッチ数を 1 つのパラメータで調整でき、Sinkhorn 法で大きな市場にも広げた。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: opportunities concentrate under SW =====
    var g1 = S.g[0];
    T(g1, 60, 70, '相手側のリストの上位に載る機会（SW 法）', { 'font-size': 15, fill: C.muted });
    var ops = [9, 8, 2, 1, 0, 0];
    S.rows1 = ops.map(function (m, k) {
      var y = 100 + k * 58, row = el('g', {}, g1);
      el('circle', { cx: 80, cy: y + 18, r: 16, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, row);
      T(row, 80, y + 23, String.fromCharCode(65 + k), { 'font-size': 14, 'text-anchor': 'middle', fill: C.ink });
      el('rect', { x: 110, y: y + 6, width: 400, height: 24, rx: 4, fill: C.panel }, row);
      var bar = el('rect', { x: 110, y: y + 6, width: 0, height: 24, rx: 4, fill: C.a }, row);
      var env = T(row, 530, y + 24, m <= 2 ? '嫉妬する' : '', { 'font-size': 15, 'font-weight': 650, fill: C.a });
      return { bar: bar, w: m * 40, env: env, t0: 0.8 + k * 0.4 };
    });
    S.p1 = TZ.panel(g1, PX + 20, 140, 'マッチ数の最大化', C.a, [['期待マッチ数の和を', 16], ['最大にすると、人気の', 16], ['利用者に機会が集まる', 16], null, ['似た利用者でも扱いが', 15, C.muted], ['大きく違ってしまう', 15, C.muted]]);
    TZ.note(g1, '模式図（機会の大きさは解説者が置いた例）');

    // ===== scene 2: envy definition (Example 3.2, eps = 0.2) =====
    var g2 = S.g[1];
    T(g2, 60, 70, '右側の 1 人 b の推薦リストに載る 2 人（論文の例 3.2）', { 'font-size': 15, fill: C.muted });
    function card(y, title, sub, val, col) {
      var g = el('g', {}, g2);
      el('rect', { x: 60, y: y, width: 520, height: 96, rx: 12, fill: '#fff', stroke: col, 'stroke-width': 1.8 }, g);
      T(g, 84, y + 36, title, { 'font-size': 17, 'font-weight': 650, fill: C.ink });
      T(g, 84, y + 68, sub, { 'font-size': 15, fill: C.muted });
      T(g, 560, y + 60, val, { 'font-size': 26, 'font-weight': 650, fill: col, 'text-anchor': 'end' });
      return g;
    }
    S.c2a = card(110, 'a₂ 自身の機会：b のリストの 2 位', 'a₂ の期待マッチ数', '0.4', C.ink);
    S.c2b = card(230, 'a₁ の機会（1 位）を a₂ に当てはめる', 'a₂ の期待マッチ数', '0.8', C.a);
    S.c2c = T(g2, 60, 400, '0.4 &lt; 0.8 なので a₂ は a₁ を嫉妬する', { 'font-size': 19, 'font-weight': 650, fill: C.a });
    S.p2 = TZ.panel(g2, PX + 20, 140, '機会への嫉妬', C.ink, [['機会＝相手側の全員の', 15], ['リストに載る位置の確率', 15], null, ['社会的に最適な推薦でも', 15, C.muted], ['嫉妬は残りうる', 15, C.muted], null, ['見る確率 1/k、ε = 0.2', 14, C.muted]]);
    TZ.note(g2, '論文の例 3.2 に ε = 0.2 を入れた値');

    // ===== scene 3: sum vs product =====
    var g3 = S.g[2];
    T(g3, 60, 70, '2 人の期待マッチ数の配分を 2 つ比べる', { 'font-size': 15, fill: C.muted });
    var allocs = [['配分 X', 2.6, 0.2, '和 2.8　積 0.52', C.a, 'SW が選ぶ'], ['配分 Y', 1.4, 1.3, '和 2.7　積 1.82', C.b, 'NSW が選ぶ']];
    var BX = 170, SC = 110;
    S.bars3 = [];
    allocs.forEach(function (a, k) {
      var y = 120 + k * 150;
      T(g3, 60, y + 46, a[0], { 'font-size': 17, 'font-weight': 650, fill: C.ink });
      [a[1], a[2]].forEach(function (v, i) {
        T(g3, BX - 8, y + 22 + i * 44, i ? '人 2' : '人 1', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
        var r = el('rect', { x: BX, y: y + 4 + i * 44, width: 0, height: 30, fill: a[4], 'fill-opacity': 0.8 }, g3);
        S.bars3.push({ r: r, w: v * SC, t0: 16.8 + k * 1.4 + i * 0.3 });
      });
      var lab = T(g3, BX, y + 120, a[3] + '　' + a[5], { 'font-size': 16, 'font-weight': 650, fill: a[4] });
      S.bars3.push({ lab: lab, t0: 19.6 + k * 0.8 });
    });
    S.p3 = TZ.panel(g3, PX + 20, 140, '和と積', C.b, [['積は、効用の小さい', 15], ['人を強く重んじる', 15], null, ['両側の積を片側ずつ', 15, C.muted], ['交互に最大化する', 15, C.muted], ['（Frank-Wolfe 法）', 15, C.muted]]);
    TZ.note(g3, '模式図（数値は解説者が置いた例）');

    // ===== scene 4: real data, Table 3 (log) =====
    var g4 = S.g[3];
    T(g4, 60, 60, '日本のオンラインデートのデータ（男女 200 人ずつ、log）', { 'font-size': 15, fill: C.muted });
    S.bars4 = TZ.pairs(g4, { x0: 200, x1: 560, v0: 0, v1: 120, y0: 100, rowH: 64, t0: 25.0, dt: 0.6, ticks: [0, 60, 120],
      rows: [{ label: '期待マッチ数', a: 111.4, b: 90.4 }] });
    S.bars4 = S.bars4.concat(TZ.pairs(g4, { x0: 200, x1: 560, v0: 0, v1: 500, y0: 250, rowH: 64, t0: 26.4, dt: 0.6, ticks: [0, 250, 500],
      rows: [{ label: '嫉妬の組（男性）', a: 434, b: 31 }, { label: '嫉妬の組（女性）', a: 331, b: 14 }] }));
    S.leg4 = el('g', {}, g4);
    el('rect', { x: PX + 20, y: 120, width: 18, height: 18, fill: C.a }, S.leg4);
    T(S.leg4, PX + 46, 134, 'SW 法（線形計画）', { 'font-size': 15, fill: C.ink });
    el('rect', { x: PX + 20, y: 150, width: 18, height: 18, fill: C.b }, S.leg4);
    T(S.leg4, PX + 46, 164, 'NSW 法（線形計画）', { 'font-size': 15, fill: C.ink });
    S.p4 = TZ.panel(g4, PX + 20, 230, '', C.b, [['マッチ数は約 8 割', 15, C.b, 600], ['嫉妬の組は 1 割未満', 15, C.b, 600], null, ['推定した確率を使う', 14, C.muted], ['シミュレーション', 14, C.muted]]);
    TZ.note(g4, '論文 Table 3 の値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['実データの期待マッチ数', 'SW 法の約 8 割'], ['嫉妬のある組（男性側）', '434 から 31 へ']],
      venue: 'arXiv 2026', title: ['Balancing Fairness and High Match Rates', 'in Reciprocal Recommender Systems'], tsize: 29,
      sub: 'ナッシュ社会厚生による公平な相互推薦（RecSys 2024 の拡張版）',
      authors: ['Y. Tomita, T. Yokoyama'], url: 'arxiv.org/abs/2601.13609'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.rows1.forEach(function (r) {
      r.bar.setAttribute('width', r.w * seg(t, r.t0, r.t0 + 0.8));
      r.env.setAttribute('opacity', seg(t, 4.6, 5.2));
    });
    S.p1.setAttribute('opacity', seg(t, 3.4, 4.2));
    S.c2a.setAttribute('opacity', seg(t, 8.6, 9.2));
    S.c2b.setAttribute('opacity', seg(t, 10.0, 10.6));
    S.c2c.setAttribute('opacity', seg(t, 11.6, 12.2));
    S.p2.setAttribute('opacity', seg(t, 12.8, 13.6));
    S.bars3.forEach(function (b) {
      if (b.r) b.r.setAttribute('width', b.w * H.ease(seg(t, b.t0, b.t0 + 0.7)));
      else b.lab.setAttribute('opacity', seg(t, b.t0, b.t0 + 0.5));
    });
    S.p3.setAttribute('opacity', seg(t, 21.2, 22.0));
    TZ.renderBars(S.bars4, t);
    S.leg4.setAttribute('opacity', seg(t, 24.8, 25.4));
    S.p4.setAttribute('opacity', seg(t, 28.6, 29.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
