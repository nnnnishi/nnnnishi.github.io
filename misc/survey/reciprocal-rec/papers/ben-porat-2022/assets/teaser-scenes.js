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
// teaser-scenes.js — Ben-Porat, Cohen, Leqi, Lipton, Mansour, Modeling Attrition in Recommender Systems
// with Departing Bandits (AAAI 2022). Unofficial explainer.
// Scene 1, 2 and 4 are schematics with explainer-chosen numbers (labelled 模式図). Scene 3 uses the example
// instance of Section 2.1 / Table 1 of the paper (arXiv v2); the belief values are the explainer's calculation.
// Colours: orange = fixed-arm policies and lost users; blue = belief-based threshold policies and the UCB learner.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '推薦がクリックされないと、利用者は去って二度と戻らない。方策は報酬だけでなく、やりとりの長さも変える。', en: '' },
    { ja: '利用者の型が 1 つなら、<span class="A">クリック率が最大の腕</span>ではなく、P / Λ(1−P) が最大の腕を出し続けるのが最適。', en: '' },
    { ja: '型が 2 つなら、クリックが続くたびに型の推定が変わる。<span class="B">最適な方策は途中で一度だけカテゴリーを切り替える</span>。', en: '' },
    { ja: '候補を 2H+2 個の閾値方策に絞り、<span class="B">各方策を 1 本の腕とみなして UCB で選ぶ</span>。後悔は O(√T ln T)。', en: '' },
    { ja: '離脱で滞在の長さが方策しだいで変わる推薦を、後悔の保証つきで扱った理論の研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: a user's session ends at the first no-click =====
    var g1 = S.g[0];
    T(g1, 60, 80, '1 人の利用者とのやりとり（左から順に推薦）', { 'font-size': 15, fill: C.muted });
    var seq = [1, 1, 1, 0];
    S.s1 = seq.map(function (c, k) {
      var x = 90 + k * 120, g = el('g', {}, g1);
      el('rect', { x: x - 40, y: 130, width: 80, height: 56, rx: 8, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g);
      T(g, x, 164, '推薦 ' + (k + 1), { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
      T(g, x, 226, c ? 'クリック' : 'クリックなし', { 'font-size': 15, 'text-anchor': 'middle', fill: c ? C.b : C.a, 'font-weight': 600 });
      T(g, x, 252, c ? '報酬 1' : '報酬 0', { 'font-size': 14, 'text-anchor': 'middle', fill: C.muted });
      if (k < seq.length - 1) el('line', { x1: x + 44, y1: 158, x2: x + 74, y2: 158, stroke: C.muted, 'stroke-width': 1.6 }, g);
      return { g: g, t0: 1.0 + k * 0.9 };
    });
    S.leave1 = el('g', {}, g1);
    el('path', { d: 'M 450 270 L 450 330 L 520 330', fill: 'none', stroke: C.a, 'stroke-width': 2.6 }, S.leave1);
    el('path', { d: 'M 512 322 L 524 330 L 512 338', fill: 'none', stroke: C.a, 'stroke-width': 2.6 }, S.leave1);
    T(S.leave1, 470, 365, '確率 Λ で去り、戻らない', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    T(S.leave1, 60, 430, 'その利用者から得られる報酬は、去るまでのクリックの数で終わる', { 'font-size': 15, fill: C.ink });
    S.p1 = TZ.panel(g1, PX + 40, 130, 'departing bandits', C.ink, [['利用者 T 人が順に来る', 15], ['型は見えない', 15], null, ['クリック確率 P', 15, C.muted], ['クリックなしで去る確率 Λ', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: single type, index P / (Λ(1-P)) =====
    var g2 = S.g[1];
    T(g2, 60, 80, '同じ腕を出し続けたときの期待収益 P / Λ(1−P)', { 'font-size': 15, fill: C.muted });
    var arms = [['腕 A', 0.7, 1.0], ['腕 B', 0.6, 0.5], ['腕 C', 0.4, 0.3]];
    S.b2 = arms.map(function (a, k) {
      var y = 120 + k * 100, v = a[1] / (a[2] * (1 - a[1])), best = k === 1;
      T(g2, 60, y + 30, a[0], { 'font-size': 16, 'font-weight': 650, fill: C.ink });
      T(g2, 60, y + 54, 'P = ' + a[1] + '、Λ = ' + a[2], { 'font-size': 14, fill: C.muted });
      var r = el('rect', { x: 230, y: y + 14, width: 0, height: 30, rx: 4, fill: best ? C.b : C.a, 'fill-opacity': best ? 1 : 0.6 }, g2);
      var lb = el('text', { x: 230 + v * 90 + 8, y: y + 36, 'font-size': 15, 'font-weight': 600, fill: best ? C.b : C.a }, g2);
      lb.textContent = v.toFixed(2);
      return { r: r, lb: lb, w: v * 90, t0: 8.8 + k * 0.6 };
    });
    S.p2 = TZ.panel(g2, PX, 130, '型が 1 つの場合', C.b, [['クリック率が最大の A より、', 15], ['去りにくい B が良い', 15], null, ['最適な方策は固定の腕。', 15, C.muted], ['UCB で後悔 Õ(√T)', 15, C.muted]]);
    TZ.note(g2, '模式図（腕の数値は解説者が置いた例）');

    // ===== scene 3: belief walk and the switch (paper's example) =====
    var g3 = S.g[2];
    T(g3, 60, 80, '型 x である信念 b と推薦するカテゴリー（クリックが続いた場合）', { 'font-size': 15, fill: C.muted });
    var bel = [0.4, 0.4061, 0.4122, 0.4184, 0.4245, 0.4307, 0.4369, 0.4432, 0.587, 0.7174];
    var X0 = 90, DX = 50, Y0 = 330, YH = 300;
    function by(v) { return Y0 - (v - 0.3) / 0.5 * (Y0 - 130); }
    [0.4, 0.6, 0.8].forEach(function (v) {
      el('line', { x1: X0 - 20, x2: X0 + 9 * DX + 20, y1: by(v), y2: by(v), stroke: C.hair, 'stroke-width': 1 }, g3);
      el('text', { x: X0 - 26, y: by(v) + 5, 'font-size': 13, fill: C.muted, 'text-anchor': 'end' }, g3).textContent = v.toFixed(1);
    });
    S.pts3 = bel.map(function (v, k) {
      var x = X0 + k * DX, cat = k < 7 ? 2 : 1, col = cat === 2 ? C.a : C.b, g = el('g', {}, g3);
      el('circle', { cx: x, cy: by(v), r: 6, fill: col }, g);
      el('rect', { x: x - 20, y: 360, width: 40, height: 34, rx: 5, fill: col, 'fill-opacity': cat === 2 ? 0.18 : 1 }, g);
      el('text', { x: x, y: 383, 'font-size': 15, 'text-anchor': 'middle', fill: cat === 2 ? C.a : '#fff', 'font-weight': 600 }, g).textContent = cat;
      el('text', { x: x, y: 414, 'font-size': 12, 'text-anchor': 'middle', fill: C.muted }, g).textContent = k + 1;
      return { g: g, t0: 16.6 + k * 0.45 };
    });
    T(g3, X0 - 20, 446, '四角の数字は推薦するカテゴリー、その下は何回目か', { 'font-size': 13, fill: C.muted });
    S.p3 = TZ.panel(g3, PX, 130, '一度だけ切り替える', C.b, [['カテゴリー 2 のクリックが', 15], ['続くと型 x らしくなる', 15], ['→ 型 x が好む 1 へ', 15], null, ['論文 2.1 節の例：', 14, C.muted], ['7 回目まで 2、その後 1', 14, C.muted]]);
    TZ.note(g3, '論文 2.1 節の例。信念の値は解説者の計算');

    // ===== scene 4: threshold policies as arms, UCB =====
    var g4 = S.g[3];
    T(g4, 60, 80, '候補の閾値方策（h 回目まで一方、その後もう一方）', { 'font-size': 15, fill: C.muted });
    var ucb = [0.42, 0.55, 0.78, 0.66, 0.5, 0.38];
    S.r4 = ucb.map(function (u, k) {
      var y = 110 + k * 52, g = el('g', {}, g4), pick = k === 2;
      for (var i = 0; i < 8; i++) {
        var c = i < k ? 2 : 1;
        el('rect', { x: 70 + i * 26, y: y, width: 22, height: 28, rx: 3, fill: c === 2 ? C.a : C.b, 'fill-opacity': c === 2 ? 0.35 : 0.85 }, g);
      }
      T(g, 290, y + 20, 'h = ' + k, { 'font-size': 14, fill: C.muted });
      var r = el('rect', { x: 350, y: y + 4, width: 0, height: 20, rx: 3, fill: pick ? C.b : C.gray }, g);
      return { g: g, r: r, w: u * 220, pick: pick, t0: 24.6 + k * 0.3 };
    });
    T(g4, 350, 100, '信頼上限', { 'font-size': 14, fill: C.muted });
    S.sel4 = T(g4, 60, 450, '信頼上限が最大の方策を次の利用者に使い、その収益で更新する', { 'font-size': 15, 'font-weight': 600, fill: C.b });
    S.p4 = TZ.panel(g4, PX, 130, '方策を腕とみなす', C.b, [['候補は 2H+2 個', 15], ['H = Θ(ln T)', 15], null, ['収益は劣指数分布なので', 14, C.muted], ['UCB-Hybrid が使える', 14, C.muted], ['後悔 O(√T ln T)', 15, C.b, 650]]);
    TZ.note(g4, '模式図（信頼上限の長さは解説者が置いた例）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['型が 1 つ', '後悔 Õ(√T)'], ['型 2 つ・カテゴリー 2 つ', '後悔 O(√T ln T)']],
      venue: 'AAAI 2022', title: ['Modeling Attrition in Recommender', 'Systems with Departing Bandits'], tsize: 30,
      sub: '利用者が去っていくバンディットで離脱をモデル化する',
      authors: ['Omer Ben-Porat, Lee Cohen, Liu Leqi,', 'Zachary C. Lipton, Yishay Mansour'], url: 'arxiv.org/abs/2203.13423'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (s) { s.g.setAttribute('opacity', seg(t, s.t0, s.t0 + 0.4)); });
    S.leave1.setAttribute('opacity', seg(t, 4.8, 5.4));
    S.p1.setAttribute('opacity', seg(t, 5.6, 6.2));
    S.b2.forEach(function (b) {
      b.r.setAttribute('width', b.w * seg(t, b.t0, b.t0 + 0.8));
      b.lb.setAttribute('opacity', seg(t, b.t0 + 0.6, b.t0 + 1.0));
    });
    S.p2.setAttribute('opacity', seg(t, 11.4, 12.2));
    S.pts3.forEach(function (p) { p.g.setAttribute('opacity', seg(t, p.t0, p.t0 + 0.3)); });
    S.p3.setAttribute('opacity', seg(t, 21.0, 21.8));
    S.r4.forEach(function (r) {
      r.g.setAttribute('opacity', seg(t, r.t0, r.t0 + 0.3));
      r.r.setAttribute('width', r.w * seg(t, r.t0 + 2.0, r.t0 + 2.8));
    });
    S.sel4.setAttribute('opacity', seg(t, 28.6, 29.2));
    S.p4.setAttribute('opacity', seg(t, 29.4, 30.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
