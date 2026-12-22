// ---- shared helpers for the appointment-slot explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Yilin Cheng, Achieving 1-1/e in Online Matching with Unit-Capacity Reusable Resources
// (arXiv 2611.40846v1, 2026). Unofficial explainer.
// Scenes 1 and 3 are schematics (labelled 模式図): three resources, d = 3 and the rank cutoff are explainer-chosen.
// Scene 4 uses the guarantees in the paper's Table 1 (all against the window LP):
// greedy 1/2, Periodic Reranking 0.589 (Delong et al.), delayed restoration 1-1/e.
// Colours: orange = earlier policies and their guarantees; blue = delayed restoration.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '要求が1件ずつ来る。割り当てた資源は共通の d 枠のあいだ使えない。各資源は1単位しかない。', en: '' },
    { ja: '既存の最良の保証は<span class="A">Delong らの 58.9%</span>で、1−1/e に届くかは未解決だった。', en: '' },
    { ja: '<span class="B">遅延復元</span>は負けた資源の「勝てたはずの順位」を外し、ちょうど d 枠後に戻す。', en: '' },
    { ja: 'どの d でも窓 LP の 1−1/e 倍の期待報酬を保証する。d について一様にはこれが最良である。', en: '' },
    { ja: 'Delong らの問いに答え、1単位の再利用資源のオンラインマッチングで 1−1/e を達成した研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 660;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: three unit resources, each use blocks d = 3 slots =====
    var g1 = S.g[0];
    T(g1, 70, 64, '3 つの資源と 10 枠の時間（d = 3）', { 'font-size': 15, fill: C.muted });
    var X0 = 150, CW = 44, Y0 = 130, RH = 70;
    var names = ['資源 A', '資源 B', '資源 C'];
    for (var r = 0; r < 3; r++) {
      T(g1, X0 - 14, Y0 + r * RH + 30, names[r], { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      for (var c = 0; c < 10; c++)
        el('rect', { x: X0 + c * CW + 2, y: Y0 + r * RH + 6, width: CW - 4, height: 40, rx: 4, fill: C.panel }, g1);
    }
    for (var c2 = 0; c2 < 10; c2++)
      T(g1, X0 + c2 * CW + CW / 2, Y0 + 3 * RH + 22, String(c2 + 1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g1, X0 + 10 * CW + 10, Y0 + 3 * RH + 22, '枠', { 'font-size': 14, fill: C.muted });
    // [resource row, start slot (0-based)] ; each use covers 3 slots
    var uses = [[0, 0], [1, 1], [2, 2], [0, 3], [1, 5], [0, 7]];
    S.u1 = uses.map(function (u, i) {
      var x = X0 + u[1] * CW + 2, y = Y0 + u[0] * RH + 6;
      var rect = el('rect', { x: x, y: y, width: 0, height: 40, rx: 4, fill: C.gray }, g1);
      var dot = el('circle', { cx: x + CW / 2 - 2, cy: Y0 - 22, r: 7, fill: C.ink }, g1);
      return { r: rect, dot: dot, w: 3 * CW - 4, t0: 1.0 + i * 0.6 };
    });
    T(g1, 70, Y0 - 16, '要求', { 'font-size': 14, fill: C.muted });
    T(g1, 70, 410, '灰色：割り当てた資源が使えない d 枠', { 'font-size': 14, fill: C.muted });
    S.p1 = TZ.panel(g1, PX, 120, '1単位の再利用資源', C.ink, [['割り当てると重み w を得て', 16], ['その資源は d 枠ふさがる', 16], null, ['将来の要求も、入力が', 15, C.muted], ['いつ終わるかも分からない', 15, C.muted]]);
    TZ.note(g1, '模式図（資源 3 つ、d = 3 は解説者が置いた例）');

    // ===== scene 2: 58.9 % and the open question =====
    var g2 = S.g[1];
    T(g2, 70, 100, '既存の最良の保証（窓 LP に対する比）', { 'font-size': 16, fill: C.ink });
    S.big2 = el('text', { x: 310, y: 300, 'font-size': 120, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' }, g2);
    S.big2.textContent = '58.9%';
    T(g2, 310, 350, 'Periodic Reranking（Delong ら 2024）', { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, PX, 140, '残された問い', C.a, [['1 − 1/e（約 63.2%）に', 16], ['届くか', 16], null, ['在庫 1 単位では', 15, C.muted], ['未解決だった', 15, C.muted]]);

    // ===== scene 3: suspend the ranks above the cutoff, restore after d slots =====
    var g3 = S.g[2];
    T(g3, 70, 70, '負けた資源の順位の有効範囲（0 から 1）', { 'font-size': 15, fill: C.muted });
    var AX0 = 110, AX1 = 590, CUT = 0.55;
    function ax(v) { return AX0 + v * (AX1 - AX0); }
    var rows3 = [['枠 s の前', 110], ['枠 s で価格 b に負けた後', 230], ['枠 s + d', 350]];
    S.rows3 = rows3.map(function (rw) {
      var y = rw[1];
      T(g3, AX0, y - 12, rw[0], { 'font-size': 15, fill: C.ink, 'font-weight': 600 });
      var lo = el('rect', { x: ax(0), y: y, width: ax(CUT) - ax(0), height: 34, fill: C.b }, g3);
      var hi = el('rect', { x: ax(CUT), y: y, width: ax(1) - ax(CUT), height: 34, fill: C.b }, g3);
      T(g3, ax(0), y + 54, '0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      T(g3, ax(1), y + 54, '1', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      return { lo: lo, hi: hi, y: y };
    });
    S.cut3 = el('line', { x1: ax(CUT), x2: ax(CUT), y1: 214, y2: 276, stroke: C.a, 'stroke-width': 2.5 }, g3);
    S.cutl3 = T(g3, ax(CUT) + 8, 296, '価格 b に勝てる順位', { 'font-size': 14, fill: C.a });
    S.hil3 = T(g3, ax(CUT) + 10, 253, '外す（s + d に戻す）', { 'font-size': 14, fill: C.ink, 'font-weight': 600 });
    S.back3 = T(g3, ax(CUT) + 10, 373, '戻した', { 'font-size': 14, fill: '#fff', 'font-weight': 600 });
    S.p3 = TZ.panel(g3, PX, 130, '遅延復元', C.b, [['負けた資源は、勝てたはずの', 15], ['順位の範囲をいったん外す', 15], ['ちょうど d 枠後に戻す', 15], null, ['負けから分かった情報を', 15, C.muted], ['捨てずに持ち続ける', 15, C.muted]]);
    TZ.note(g3, '模式図（切れ目の位置は解説者が置いた例）');

    // ===== scene 4: guarantees against the window LP =====
    var g4 = S.g[3];
    T(g4, 70, 70, '競争比の保証（比べる相手はどれも窓 LP）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var BX0 = 330, BX1 = 860;
    function sx(v) { return BX0 + v * (BX1 - BX0); }
    [0, 0.25, 0.5, 0.75, 1].forEach(function (v) {
      el('line', { x1: sx(v), x2: sx(v), y1: 100, y2: 400, stroke: C.hair }, g4);
      el('text', { x: sx(v), y: 424, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g4).textContent = String(v);
    });
    el('line', { x1: BX0, x2: BX0, y1: 100, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    var rows = [['貪欲法', 0.5, '1/2', C.a], ['Periodic Reranking', 0.589, '0.589', C.a], ['遅延復元（この論文）', 1 - 1 / Math.E, '1 − 1/e ≈ 0.632', C.b]];
    S.bars4 = rows.map(function (r, i) {
      var y = 130 + i * 90;
      T(g4, BX0 - 12, y + 30, r[0], { 'font-size': 15, fill: r[3], 'text-anchor': 'end' });
      var rect = el('rect', { x: BX0, y: y + 8, width: 0, height: 34, fill: r[3] }, g4);
      var lab = el('text', { x: sx(r[1]) + 8, y: y + 31, 'font-size': 15, 'font-weight': 650, fill: r[3] }, g4);
      lab.textContent = r[2];
      return { rect: rect, lab: lab, w: sx(r[1]) - BX0, t0: 24.6 + i * 1.0 };
    });
    S.lim4 = el('g', {}, g4);
    el('line', { x1: sx(1 - 1 / Math.E), x2: sx(1 - 1 / Math.E), y1: 96, y2: 400, stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, S.lim4);
    T(S.lim4, sx(1 - 1 / Math.E) + 8, 112, 'd について一様な上限', { 'font-size': 14, fill: C.ink });
    TZ.note(g4, '論文の Table 1 の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['競争比', '58.9% → 1 − 1/e'], ['対象', '1単位の再利用資源']],
      venue: 'ARXIV 2026', title: ['Achieving 1 − 1/e in Online Matching with', 'Unit-Capacity Reusable Resources'], tsize: 28,
      sub: '1単位の再利用資源のオンラインマッチングで 1−1/e を達成する',
      authors: ['Yilin Cheng'], url: 'arxiv.org/abs/2611.40846'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.u1.forEach(function (u) {
      u.dot.setAttribute('opacity', seg(t, u.t0 - 0.3, u.t0));
      u.r.setAttribute('width', u.w * seg(t, u.t0, u.t0 + 0.6));
    });
    S.p1.setAttribute('opacity', seg(t, 4.8, 5.6));
    S.big2.setAttribute('opacity', seg(t, 9.0, 9.8));
    S.p2.setAttribute('opacity', seg(t, 10.6, 11.4));
    // scene 3: row 1 at 16.6, row 2 at 18.2 (upper part greys out), row 3 at 20.4 (restored)
    var a1 = seg(t, 16.4, 17.0), a2 = seg(t, 18.0, 18.6), k2 = seg(t, 18.8, 19.6), a3 = seg(t, 20.2, 20.8), k3 = seg(t, 21.0, 21.8);
    S.rows3[0].lo.setAttribute('opacity', a1); S.rows3[0].hi.setAttribute('opacity', a1);
    S.rows3[1].lo.setAttribute('opacity', a2);
    S.rows3[1].hi.setAttribute('opacity', a2);
    S.rows3[1].hi.setAttribute('fill', H.mix(C.b, C.gray, k2));
    S.cut3.setAttribute('opacity', a2); S.cutl3.setAttribute('opacity', a2);
    S.hil3.setAttribute('opacity', k2);
    S.rows3[2].lo.setAttribute('opacity', a3);
    S.rows3[2].hi.setAttribute('opacity', a3);
    S.rows3[2].hi.setAttribute('fill', H.mix(C.gray, C.b, k3));
    S.back3.setAttribute('opacity', k3);
    S.p3.setAttribute('opacity', seg(t, 18.6, 19.4));
    S.bars4.forEach(function (b) {
      b.rect.setAttribute('width', b.w * H.ease(seg(t, b.t0, b.t0 + 0.7)));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.lim4.setAttribute('opacity', seg(t, 28.4, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
