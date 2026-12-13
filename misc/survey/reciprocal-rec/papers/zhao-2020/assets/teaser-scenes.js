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
// teaser-scenes.js — Zhao, Zhou, Ou, Xu, Li, Maximizing Cumulative User Engagement in Sequential
// Recommendation: An Online Optimization Perspective (KDD 2020). Unofficial explainer.
// Scenes 1-3 are schematics; scene 3 uses an explainer-chosen two-item example (labelled 模式図).
// Scene 4 uses Table 6 (offline, T=50) and Table 8 (online, relative) of the paper (arXiv v1).
// Colours: orange = Greedy (immediate engagement only); blue = MDP-SSP.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '逐次推薦では、利用者は 1 件見るごとに、続けるか離れるかを決める。累積クリックは、クリック率と閲覧の長さの両方で決まる。', en: '' },
    { ja: '<span class="A">クリック率だけで選ぶ</span>と、離れやすいアイテムを出して閲覧が早く終わることがある。', en: '' },
    { ja: '<span class="B">MDP-SSP</span> は、最後の段から後ろ向きに「この段で出すべきアイテム」を決める。2 つのアイテムの例では、離れにくい Y を先に出すほうが得になる。', en: '' },
    { ja: 'オフラインの評価でも、EC アプリでの 1 週間の実験でも、SSP の累積クリックが最も多かった。', en: '' },
    { ja: '離脱の確率を明示的に推定し、累積クリックの最大化を簡単な動的計画法に落とした研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: state chain with absorbing state =====
    var g1 = S.g[0];
    S.n1 = [];
    for (var k = 0; k < 5; k++) {
      var x = 110 + k * 160, g = el('g', {}, g1);
      el('circle', { cx: x, cy: 170, r: 34, fill: '#fff', stroke: C.ink, 'stroke-width': 1.8 }, g);
      T(g, x, 176, k < 4 ? (k + 1) + ' 件目' : 'T 件目', { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
      if (k < 4) {
        el('line', { x1: x + 36, y1: 170, x2: x + 122, y2: 170, stroke: C.b, 'stroke-width': 2.2 }, g);
        T(g, x + 80, 158, k === 3 ? '…' : '続ける', { 'font-size': 13, fill: C.b, 'text-anchor': 'middle' });
      }
      el('line', { x1: x, y1: 206, x2: 430 + (x - 430) * 0.25, y2: 330, stroke: C.a, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, g);
      S.n1.push({ g: g, t0: 0.6 + k * 0.5 });
    }
    S.abs1 = el('g', {}, g1);
    el('rect', { x: 340, y: 330, width: 180, height: 56, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, S.abs1);
    T(S.abs1, 430, 365, '離脱（吸収状態）', { 'font-size': 16, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    S.f1 = T(g1, 110, 450, '期待の累積クリック ＝ Σ（t 件目のクリック率）×（それまで離脱しなかった確率）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    TZ.note(g1, '模式図（状態は「何件目か」と離脱）');

    // ===== scene 2: two items =====
    var g2 = S.g[1];
    var items = [['X', 0.5, 0.5, C.a, 'クリックされやすいが、離れやすい'], ['Y', 0.32, 0.1, C.b, 'クリックは少し低いが、離れにくい']];
    S.it2 = items.map(function (it, k) {
      var y = 110 + k * 150, g = el('g', {}, g2);
      el('rect', { x: 80, y: y, width: 70, height: 70, rx: 10, fill: '#fff', stroke: it[3], 'stroke-width': 2.2 }, g);
      T(g, 115, y + 44, it[0], { 'font-size': 22, 'font-weight': 650, fill: it[3], 'text-anchor': 'middle' });
      T(g, 180, y + 24, 'クリック率 ' + it[1].toFixed(2), { 'font-size': 16, fill: C.ink });
      el('rect', { x: 330, y: y + 10, width: 200 * it[1], height: 18, fill: C.ink, 'fill-opacity': 0.7 }, g);
      T(g, 180, y + 58, '離脱の確率 ' + it[2].toFixed(2), { 'font-size': 16, fill: C.ink });
      el('rect', { x: 330, y: y + 44, width: 200 * it[2], height: 18, fill: C.a, 'fill-opacity': 0.8 }, g);
      T(g, 180, y + 92, it[4], { 'font-size': 15, fill: C.muted });
      return { g: g, t0: 8.6 + k * 0.9 };
    });
    S.p2 = TZ.panel(g2, PX, 140, 'Greedy', C.a, [['各段でクリック率が', 16], ['最大の X を出し続ける', 16], null, ['X, X, X の期待値', 15, C.muted], ['0.5 + 0.25 + 0.125 = 0.875', 16, C.a, 600]]);
    TZ.note(g2, '模式図（数値は解説者が置いた例、T = 3）');

    // ===== scene 3: backward induction =====
    var g3 = S.g[2];
    T(g3, 80, 92, '最後の段から順に決める（V は「その段から先の期待クリック」）', { 'font-size': 16, fill: C.muted });
    var steps = [
      ['3 段目', 'X：0.50　Y：0.32', '→ X、V = 0.50'],
      ['2 段目', 'X：0.5 + 0.5 × 0.50 = 0.75　Y：0.32 + 0.9 × 0.50 = 0.77', '→ Y、V = 0.77'],
      ['1 段目', 'X：0.5 + 0.5 × 0.77 = 0.885　Y：0.32 + 0.9 × 0.77 ≈ 1.013', '→ Y、V ≈ 1.013']
    ];
    S.st3 = steps.map(function (s, k) {
      var y = 120 + k * 96, g = el('g', {}, g3);
      el('rect', { x: 80, y: y, width: 800, height: 80, rx: 10, fill: k === 2 ? C.bsoft : '#fff', stroke: C.hair, 'stroke-width': 1.4 }, g);
      T(g, 100, y + 32, s[0], { 'font-size': 16, 'font-weight': 650, fill: C.ink });
      T(g, 190, y + 32, s[1], { 'font-size': 15, fill: C.ink });
      T(g, 190, y + 62, s[2], { 'font-size': 16, 'font-weight': 650, fill: C.b });
      return { g: g, t0: 16.6 + k * 1.3 };
    });
    S.r3 = T(g3, 80, 440, '計画は Y, Y, X（≈ 1.013）。クリック率の順の X, X, X（0.875）より多い', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    TZ.note(g3, '模式図（解説者の計算。論文の式 9〜12 の手順）');

    // ===== scene 4: results =====
    var g4 = S.g[3];
    T(g4, 70, 64, 'オフライン：累積クリック IPV（T = 50、論文 Table 6）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    T(g4, 70, 300, 'オンライン 1 週間：累積クリック（SSP = 1、論文 Table 8）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var X0 = 250, X1 = 780;
    var off = [['Greedy', 280.63, C.a, '280.63'], ['Beam Search', 660.90, C.gray, '660.90'], ['SSP', 1066.08, C.b, '1066.08']];
    var on = [['Greedy', 0.9296, C.a, '0.9296'], ['SSP（MIL なし）', 0.9638, C.gray, '0.9638'], ['SSP', 1, C.b, '1']];
    S.bars4 = [];
    [[off, 84, 1200, 0], [on, 320, 1.1, 0.8]].forEach(function (grp, gi) {
      var data = grp[0], y0 = grp[1], vmax = grp[2], vmin = grp[3];
      el('line', { x1: X0, x2: X0, y1: y0, y2: y0 + 150, stroke: C.ink, 'stroke-width': 1.5 }, g4);
      data.forEach(function (d, k) {
        var y = y0 + 8 + k * 48, col = d[2], tc = col === C.gray ? C.muted : col;
        T(g4, X0 - 12, y + 24, d[0], { 'font-size': 15, fill: tc, 'text-anchor': 'end' });
        var w = (d[1] - vmin) / (vmax - vmin) * (X1 - X0);
        var rect = el('rect', { x: X0, y: y + 6, width: 0, height: 28, fill: col }, g4);
        var lab = el('text', { x: X0 + w + 8, y: y + 26, 'font-size': 15, 'font-weight': 600, fill: tc }, g4);
        lab.textContent = d[3];
        S.bars4.push({ rect: rect, lab: lab, w: w, t0: 24.6 + gi * 2.0 + k * 0.4 });
      });
    });
    TZ.note(g4, '論文の数値から作図（オンラインの横軸は 0.8 から）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['オンラインの累積クリック', 'Greedy 0.9296 → SSP 1'], ['オフライン IPV（T = 50）', '280.63 → 1066.08']],
      venue: 'KDD 2020', title: ['Maximizing Cumulative User Engagement in', 'Sequential Recommendation:', 'An Online Optimization Perspective'], tsize: 27,
      sub: '逐次推薦で累積のエンゲージメントを最大化する',
      authors: ['Yifei Zhao, Yu-Hang Zhou, Mingdong Ou, Huan Xu, Nan Li'], url: 'arxiv.org/abs/2006.04520'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.n1.forEach(function (n) { n.g.setAttribute('opacity', seg(t, n.t0, n.t0 + 0.4)); });
    S.abs1.setAttribute('opacity', seg(t, 3.4, 4.0));
    S.f1.setAttribute('opacity', seg(t, 4.6, 5.2));
    S.it2.forEach(function (n) { n.g.setAttribute('opacity', seg(t, n.t0, n.t0 + 0.5)); });
    S.p2.setAttribute('opacity', seg(t, 11.2, 12.0));
    S.st3.forEach(function (n) { n.g.setAttribute('opacity', seg(t, n.t0, n.t0 + 0.5)); });
    S.r3.setAttribute('opacity', seg(t, 21.0, 21.6));
    TZ.renderBars(S.bars4, t);
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
