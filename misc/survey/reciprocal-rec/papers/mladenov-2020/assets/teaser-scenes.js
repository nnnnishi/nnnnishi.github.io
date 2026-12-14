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
// teaser-scenes.js — Mladenov, Creager, Ben-Porat, Swersky, Zemel, Boutilier, Optimizing Long-term Social
// Welfare in Recommender Systems: A Constrained Matching Approach (ICML 2020). Unofficial explainer.
// Scenes 1-2 redraw the 1D example of Figure 1(a) (arXiv v2) as schematics; scene 3 restates problem (4);
// scene 4 uses Table 1 (synthetic data, 50 providers).
// Colours: orange = myopic policy and the providers it loses; blue = LP-RS / constrained matching.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '利用者ごとに<span class="A">目先で最も合う提供者</span>を薦めると、c3 には利用者が 1 人しか来ず、しきい値 2 に届かずに去る。', en: '' },
    { ja: 'u3 と u5 を少しだけ合わない提供者に回すと、<span class="B">3 つとも存続</span>し、長期の 1 期あたりの報酬は 8 + 2ε から 10 − 2ε に上がる。', en: '' },
    { ja: '推薦を「推薦する提供者は必ずしきい値以上の利用者を受け取る」制約つきのマッチングとして解く。', en: '' },
    { ja: '人気の偏った合成データで、存続した提供者は 50 のうち 34.4 から 42.0 に増えた。', en: '' },
    { ja: '提供者の離脱を制約に入れ、利用者の長期の厚生を最大化する推薦を示した研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 650;
  // 1D example of Fig. 1(a): providers c1, c2, c3; users u1..u6
  var CX = [120, 330, 540], UX = { u1: 100, u2: 140, u3: 225, u4: 330, u5: 435, u6: 540 };

  function line1d(g, links, color) {
    el('line', { x1: 70, x2: 590, y1: 300, y2: 300, stroke: C.hair, 'stroke-width': 2 }, g);
    var prov = CX.map(function (x, i) {
      var r = el('rect', { x: x - 30, y: 120, width: 60, height: 44, rx: 8, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g);
      var tx = T(g, x, 148, 'c' + (i + 1), { 'font-size': 16, 'text-anchor': 'middle', fill: C.ink });
      return { r: r, tx: tx };
    });
    Object.keys(UX).forEach(function (u) {
      el('circle', { cx: UX[u], cy: 300, r: 17, fill: '#fff', stroke: C.ink, 'stroke-width': 1.5 }, g);
      T(g, UX[u], 305, u, { 'font-size': 13, 'text-anchor': 'middle', fill: C.ink });
    });
    var ls = links.map(function (l, k) {
      return { el: el('line', { x1: UX[l[0]], y1: 282, x2: CX[l[1]], y2: 166, stroke: color, 'stroke-width': 2.6, 'stroke-linecap': 'round' }, g), k: k };
    });
    T(g, 70, 100, '提供者（しきい値：1 期に 2 人）', { 'font-size': 14, fill: C.muted });
    T(g, 70, 350, '利用者（横の位置が好み。報酬は 2 − 距離）', { 'font-size': 14, fill: C.muted });
    return { prov: prov, ls: ls };
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: myopic =====
    var g1 = S.g[0];
    S.m1 = line1d(g1, [['u1', 0], ['u2', 0], ['u3', 0], ['u4', 1], ['u5', 1], ['u6', 2]], C.a);
    S.gone1 = el('g', {}, g1);
    el('line', { x1: 505, y1: 112, x2: 575, y2: 172, stroke: C.a, 'stroke-width': 4 }, S.gone1);
    el('line', { x1: 575, y1: 112, x2: 505, y2: 172, stroke: C.a, 'stroke-width': 4 }, S.gone1);
    T(S.gone1, 540, 200, '1 人だけなので去る', { 'font-size': 14, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 130, '目先の最良（Myopic）', C.a, [['最初の期：10 + 2ε', 15], null, ['c3 が去った後、u6 は', 15], ['c2 に回され報酬 0', 15], null, ['長期の 1 期あたり：8 + 2ε', 16, C.a, 650]]);
    TZ.note(g1, '論文 Figure 1(a) の例を解説者が描き直した模式図');

    // ===== scene 2: subsidise =====
    var g2 = S.g[1];
    S.m2 = line1d(g2, [['u1', 0], ['u2', 0], ['u3', 1], ['u4', 1], ['u5', 2], ['u6', 2]], C.b);
    S.hl2 = el('g', {}, g2);
    T(S.hl2, 225, 400, 'u3 は c1 でなく c2 へ', { 'font-size': 14, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    T(S.hl2, 435, 400, 'u5 は c2 でなく c3 へ', { 'font-size': 14, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    T(S.hl2, 330, 430, '2 人は毎期 2ε ずつ損をするが、3 つとも存続する', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, PX, 130, '提供者を下支えする', C.b, [['c2・c3 とも 1 期に 2 人', 15], ['を受け取り存続する', 15], null, ['u6 は報酬 2 を得続ける', 15], null, ['長期の 1 期あたり：10 − 2ε', 16, C.b, 650]]);
    TZ.note(g2, '論文 Figure 1(a) の例を解説者が描き直した模式図');

    // ===== scene 3: the optimisation =====
    var g3 = S.g[2];
    var rows = [
      ['目的', '利用者の効用の和（割引 γ で限界効用の逓減も表せる）', C.ink],
      ['割り当て', '各問い合わせはどれかの提供者に回す', C.ink],
      ['存続の変数', '提供者 c を残すなら y_c = 1、残さないなら回さない', C.b],
      ['存続の制約', '残す提供者は、1 期にしきい値 ν_c 以上を受け取る', C.b],
      ['解き方', '線形計画に緩めて丸める（LP-RS）。貪欲法には定数倍の近似の保証', C.ink]
    ];
    S.rows3 = rows.map(function (r, i) {
      var g = el('g', {}, g3), y = 90 + i * 76;
      el('rect', { x: 70, y: y, width: 820, height: 60, rx: 10, fill: r[2] === C.b ? C.bsoft : C.panel }, g);
      T(g, 96, y + 37, r[0], { 'font-size': 16, 'font-weight': 650, fill: r[2] });
      T(g, 240, y + 37, r[1], { 'font-size': 15, fill: C.ink });
      return { g: g, t0: 16.6 + i * 0.9 };
    });
    TZ.note(g3, '論文の式 (4) と定理 1 をまとめた図');

    // ===== scene 4: Table 1 =====
    var g4 = S.g[3];
    T(g4, 70, 64, '存続した提供者の数（50 のうち。論文 Table 1、合成データ）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.bars4 = TZ.pairs(g4, {
      x0: 220, x1: 760, v0: 0, v1: 50, y0: 110, rowH: 140, t0: 24.6, dt: 1.0, ticks: [0, 10, 20, 30, 40, 50],
      rows: [
        { label: '一様', a: 43.8, b: 48.0, la: 'Myopic 43.8', lb: 'LP-RS 48.0' },
        { label: '偏りあり', a: 34.4, b: 42.0, la: 'Myopic 34.4', lb: 'LP-RS 42.0' }
      ]
    });
    S.w4 = T(g4, 70, 440, '平均の厚生（最大値 0）：一様 −2.41 → −1.23、偏りあり −5.68 → −3.40', { 'font-size': 15, fill: C.ink });
    TZ.note(g4, '論文 Table 1 の数値から作図（5 回の平均）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['存続した提供者（偏りあり）', '34.4 → 42.0'], ['目的', '利用者の長期の厚生']],
      venue: 'ICML 2020', title: ['Optimizing Long-term Social Welfare', 'in Recommender Systems:', 'A Constrained Matching Approach'], tsize: 28,
      sub: '推薦システムの長期の社会厚生の最適化', authors: ['Martin Mladenov, Elliot Creager, Omer Ben-Porat,', 'Kevin Swersky, Richard Zemel, Craig Boutilier'], url: 'arxiv.org/abs/2008.00104'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.m1.ls.forEach(function (l) { l.el.setAttribute('opacity', seg(t, 0.8 + l.k * 0.3, 1.2 + l.k * 0.3)); });
    var gone = seg(t, 3.6, 4.4);
    S.gone1.setAttribute('opacity', gone);
    S.m1.prov[2].r.setAttribute('opacity', 1 - 0.6 * gone);
    S.m1.ls[5].el.setAttribute('opacity', seg(t, 2.3, 2.7) * (1 - 0.7 * gone));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    S.m2.ls.forEach(function (l) { l.el.setAttribute('opacity', seg(t, 8.8 + l.k * 0.3, 9.2 + l.k * 0.3)); });
    S.hl2.setAttribute('opacity', seg(t, 11.0, 11.6));
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.8));
    S.rows3.forEach(function (r) { r.g.setAttribute('opacity', seg(t, r.t0, r.t0 + 0.6)); });
    TZ.renderBars(S.bars4, t);
    S.w4.setAttribute('opacity', seg(t, 27.6, 28.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
