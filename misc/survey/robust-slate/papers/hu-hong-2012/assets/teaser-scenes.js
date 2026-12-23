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
// teaser-scenes.js — Hu & Hong, KL divergence constrained DRO (Optimization Online 2012). Unofficial explainer.
// Scenes 1-3 use a toy loss with five outcomes; the worst-case distribution is computed here with formula (18).
// Scene 4 shows values printed in Table 2. Orange = nominal distribution; blue = worst case over the KL ball.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg, T = TZ.T;
  var CAPTIONS = [
    { ja: '<span class="A">推定した分布（名目の分布）</span>が正しいとみなして、損失の期待値を小さくする。', en: '' },
    { ja: '本当の分布は<span class="A">名目の分布</span>の近くのどこにあるか分からない。候補は無数にある。', en: '' },
    { ja: '<span class="B">最悪の分布</span>は損失の大きい側に確率を移したもので、その期待値は1変数の最小化で求まる。', en: '' },
    { ja: '確率制約なら、<span class="B">許す確率を小さくする</span>だけで、近くの分布すべてに備えられる。', en: '' },
    { ja: '分布のずれに備える問題が、多くの場合、元の問題と同じくらいの難しさで解ける。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40], PX = 690;
  var P0 = [.35, .30, .20, .10, .05];
  function tilt(s) { var w = P0.map(function (p, h) { return p * Math.exp(h * s); }), t = w.reduce(function (a, b) { return a + b; }, 0); return w.map(function (x) { return x / t; }); }
  function kl(q) { return q.reduce(function (a, x, h) { return a + x * Math.log(x / P0[h]); }, 0); }
  function mean(q) { return q.reduce(function (a, x, h) { return a + x * h; }, 0); }
  function worst(eta) { var lo = 0, hi = 30; for (var i = 0; i < 60; i++) { var m = (lo + hi) / 2; if (kl(tilt(m)) < eta) lo = m; else hi = m; } return tilt(lo); }
  var BX = function (h) { return 90 + h * 108; }, BY = 430, SC = 760;

  function axes(g) {
    el('line', { x1: 70, x2: 620, y1: BY, y2: BY, stroke: C.ink, 'stroke-width': 1.5 }, g);
    for (var h = 0; h < 5; h++) T(g, BX(h) + 34, BY + 26, '損失 ' + h, { 'font-size': 16, 'text-anchor': 'middle' });
  }
  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // scene 1
    var g1 = S.g[0];
    T(g1, 70, 80, '名目の分布 P₀ での確率', { 'font-size': 17, 'font-weight': 600 });
    axes(g1);
    S.b1 = P0.map(function (p, h) {
      var b = el('rect', { x: BX(h), y: BY - p * SC, width: 68, height: p * SC, rx: 4, fill: C.a }, g1);
      var t = T(g1, BX(h) + 34, BY - p * SC - 10, p.toFixed(2), { 'font-size': 16, 'text-anchor': 'middle', fill: C.a, 'font-weight': 600 });
      return { b: b, t: t, h: p * SC };
    });
    S.p1 = TZ.panel(g1, PX, 170, '期待値で評価する', C.a, [['損失の期待値', 16], ['', 12], ['1.20', 36, C.a, 700], null, ['P₀ は、データへの', 16, C.muted], ['当てはめで得た推定', 16, C.muted]]);
    TZ.note(g1, '小さな数値例による模式図');

    // scene 2: ball of distributions
    var g2 = S.g[1];
    el('circle', { cx: 330, cy: 280, r: 190, fill: C.bsoft, stroke: C.b, 'stroke-width': 2.5 }, g2);
    var rnd = H.rng(12); S.d2 = [];
    for (var i = 0; i < 60; i++) {
      var a = rnd() * 6.2832, r = Math.sqrt(rnd()) * 176, x = 330 + r * Math.cos(a), y = 280 + r * Math.sin(a);
      if (Math.abs(y - 268) < 26 && Math.abs(x - 330) < 60) continue;
      S.d2.push(el('circle', { cx: x, cy: y, r: 5, fill: C.b, 'fill-opacity': 0.55 }, g2));
    }
    el('circle', { cx: 330, cy: 280, r: 11, fill: C.a }, g2);
    T(g2, 330, 262, '名目の分布 P₀', { 'font-size': 17, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, PX, 160, '曖昧性集合', C.b, [['KL ダイバージェンスが', 16], ['η 以下の分布すべて', 16], ['', 6], ['D(P‖P₀) ≤ η', 20, C.b, 650], null, ['この中で最悪の分布に', 16], ['備えて決定を選ぶ', 16], null, ['点の1つ1つが、', 16, C.muted], ['1つの確率分布を表す', 16, C.muted]]);
    TZ.note(g2, '模式図');

    // scene 3
    var g3 = S.g[2];
    T(g3, 70, 80, '最悪の分布での確率', { 'font-size': 17, 'font-weight': 600 });
    axes(g3);
    S.b3 = P0.map(function (p, h) {
      var b = el('rect', { x: BX(h), y: BY, width: 68, height: 0, rx: 4, fill: C.b }, g3);
      el('line', { x1: BX(h) - 6, x2: BX(h) + 74, y1: BY - p * SC, y2: BY - p * SC, stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '6 4' }, g3);
      return b;
    });
    T(g3, 250, 120, '点線：名目の分布', { 'font-size': 15, fill: C.a, 'font-weight': 600 });
    T(g3, PX, 130, '集合の大きさ η', { 'font-size': 16 });
    S.e3 = el('text', { x: PX, y: 168, 'font-size': 30, 'font-weight': 700, fill: C.b }, g3);
    T(g3, PX, 212, '最悪の期待値', { 'font-size': 16 });
    S.m3 = el('text', { x: PX, y: 250, 'font-size': 30, 'font-weight': 700, fill: C.b }, g3);
    S.p3 = TZ.panel(g3, PX, 306, '', C.b, [['名目の確率に、', 16], ['exp(損失 / α) の', 16], ['重みを掛けて直した形', 16], null, ['最悪値を求めるのに', 16, C.muted], ['増える変数は α だけ', 16, C.muted]]);
    TZ.note(g3, '小さな数値例に論文の式を当てはめた計算');

    // scene 4
    var g4 = S.g[3], x0 = 170, sc = 4000;
    T(g4, 70, 80, '「違反の確率を 0.1 以下にする」制約の付け替え', { 'font-size': 17, 'font-weight': 600 });
    T(g4, x0 - 14, 145, '元の制約', { 'font-size': 16, 'text-anchor': 'end' });
    el('rect', { x: x0, y: 120, width: 0.1 * sc, height: 40, rx: 4, fill: C.a }, g4);
    T(g4, x0 + 0.1 * sc + 10, 147, '0.1', { 'font-size': 20, 'font-weight': 700, fill: C.a });
    S.r4 = [['η = 0.01', .0629, '0.0629'], ['η = 0.05', .0313, '0.0313'], ['η = 0.1', .0166, '0.0166'], ['η = 1', .0000018, '0.0000018']].map(function (r, i) {
      var g = el('g', {}, g4), y = 190 + i * 66;
      T(g, x0 - 14, y + 26, r[0], { 'font-size': 16, 'text-anchor': 'end' });
      var b = el('rect', { x: x0, y: y, width: 0, height: 40, rx: 4, fill: C.b }, g);
      T(g, x0 + Math.max(2, r[1] * sc) + 10, y + 27, r[2], { 'font-size': 20, 'font-weight': 700, fill: C.b });
      return { g: g, b: b, w: Math.max(2, r[1] * sc) };
    });
    S.p4 = TZ.panel(g4, PX, 170, '許す確率を下げる', C.b, [['名目の分布で、より', 16], ['厳しい制約を守れば、', 16], ['近くの分布すべてで', 16], ['元の制約が守られる', 16], null, ['η が 0.1 よりずっと', 16, C.muted], ['大きいと、守りに', 16, C.muted], ['入りすぎる', 16, C.muted]]);
    TZ.note(g4, '論文の Table 2（β = 0.1）の値から作図');

    TZ.title(S.g[4], {
      cards: [['損失の右の裾が軽ければ', '1段の問題に書き換えられる'], ['確率の最小化なら', '名目での最適解のままでよい']],
      venue: 'OPTIMIZATION ONLINE 2012', title: ['Kullback-Leibler Divergence Constrained', 'Distributionally Robust Optimization'], tsize: 30,
      sub: 'KL ダイバージェンスで制約した分布ロバスト最適化', authors: ['Zhaolin Hu, L. Jeff Hong'], url: 'optimization-online.org'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.b1.forEach(function (r, h) { var k = seg(t, 0.8 + h * 0.4, 1.6 + h * 0.4); r.b.setAttribute('height', r.h * k); r.b.setAttribute('y', BY - r.h * k); r.t.setAttribute('opacity', seg(t, 1.4 + h * 0.4, 1.8 + h * 0.4)); });
    S.p1.setAttribute('opacity', seg(t, 3.6, 4.4));
    S.d2.forEach(function (d, i) { d.setAttribute('opacity', seg(t, 9 + i * 0.05, 9.4 + i * 0.05)); });
    S.p2.setAttribute('opacity', seg(t, 9, 9.8));
    var eta = 0.5 * H.clamp((t - 17) / 4), q = eta > 0.0005 ? worst(eta) : P0;
    S.b3.forEach(function (b, h) { b.setAttribute('height', q[h] * SC); b.setAttribute('y', BY - q[h] * SC); });
    S.e3.textContent = eta.toFixed(2); S.m3.textContent = mean(q).toFixed(2);
    S.p3.setAttribute('opacity', seg(t, 18, 18.8));
    S.r4.forEach(function (r, i) { r.g.setAttribute('opacity', seg(t, 25 + i * 0.8, 25.5 + i * 0.8)); r.b.setAttribute('width', r.w * seg(t, 25.2 + i * 0.8, 26 + i * 0.8)); });
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.2));
  }
  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
