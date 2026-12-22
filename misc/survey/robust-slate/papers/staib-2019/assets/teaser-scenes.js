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
  return { T: T, panel: panel, pairs: pairs, renderBars: renderBars, title: title, note: note, fades: fades };
})();
// =====================================================================
// teaser-scenes.js — Staib, Wilder & Jegelka, Distributionally Robust Submodular Maximization (AISTATS 2019).
// Unofficial explainer. Scenes 1-2 are schematics. Scene 3 is a worked example computed with Theorem 2.1
// (values 1..5, rho = 0.5). Scene 4 shows numbers stated in Sections 4.1 and 4.3 of the paper.
// Colours: orange = maximising the plain sample average (ERM); blue = distributionally robust (DRO).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '全利用者に薦める k 件を、少ない利用者の標本から決める。<span class="A">標本平均を最大にする</span>のが普通の方法である。', en: '' },
    { ja: '標本平均が同じでも、ばらつきが大きい集合ほど、母集団での成績を見誤りやすい。', en: '' },
    { ja: '<span class="B">敵が標本の重みを少しずらす</span>とし、最悪の重みでの期待値が高い集合を選ぶ。', en: '' },
    { ja: '音楽の視聴データでは、1つの集合に丸めたあとの成績が平均 9.3% 良かった。', en: '' },
    { ja: '分布のずれに備えた選択を、k 件の集合の確率分布に対する保証つきで解いた。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  // scene 3: p_i = (1 - (z_i - mean) / sqrt(n s^2 / (2 rho))) / n with z = 1..5, n = 5, rho = 0.5
  var ZV = [1, 2, 3, 4, 5], WORST = ZV.map(function (z) { return (1 - (z - 3) / Math.sqrt(5 * 2 / 1)) / 5; });
  // scene 2: two sets with the same sample mean (3.0) and different spread, schematic values
  var WIDE = [0.4, 1.2, 2.6, 5.0, 5.8], NARROW = [2.3, 2.7, 3.0, 3.3, 3.7];

  function sx(v) { return 90 + v / 6 * 500; }
  function op(e, v) { e.setAttribute('opacity', v); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: population of dots, a few are observed =====
    var g1 = S.g[0], R = H.rng(11);
    S.dots = [];
    for (var r = 0; r < 14; r++) for (var c = 0; c < 22; c++) {
      var pick = R() < 0.035;
      var d = el('circle', { cx: 90 + c * 25, cy: 100 + r * 25, r: 7, fill: C.gray }, g1);
      if (pick) S.dots.push(d);
    }
    T(g1, 82, 70, '利用者全体（母集団）', { 'font-size': 17, fill: C.muted });
    S.l1 = T(g1, 82, 475, 'オレンジ = 記録が手元にある利用者', { 'font-size': 17, fill: C.a });
    S.p1 = TZ.panel(g1, PX, 150, '標本平均の最大化', C.a, [['標本 f₁, …, fₙ の平均を', 16], ['最も大きくする k 件', 16], null, ['n が大きければ良い', 16, C.muted], ['n が小さいと外れうる', 16, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: same mean, different spread =====
    var g2 = S.g[1];
    function strip(y, vals, col, name) {
      var g = el('g', {}, g2);
      T(g, 90, y - 62, name, { 'font-size': 18, 'font-weight': 650, fill: col });
      el('line', { x1: 90, x2: 590, y1: y, y2: y, stroke: C.hair, 'stroke-width': 2 }, g);
      vals.forEach(function (v) { el('circle', { cx: sx(v), cy: y, r: 10, fill: col }, g); });
      var m = el('g', {}, g);
      el('line', { x1: sx(3), x2: sx(3), y1: y - 32, y2: y + 32, stroke: C.ink, 'stroke-width': 2.5 }, m);
      T(m, sx(3), y - 40, '平均', { 'font-size': 16, 'text-anchor': 'middle' });
      return { g: g, m: m };
    }
    S.w = strip(190, WIDE, C.a, '集合 A');
    S.n = strip(370, NARROW, C.b, '集合 B');
    T(g2, 90, 460, '点 = 標本の利用者ごとの、集合の良さ', { 'font-size': 16, fill: C.muted });
    S.p2 = TZ.panel(g2, PX, 150, '平均が同じなら？', C.ink, [['真の期待値の下限は', 16], ['平均 − C × (分散/n) の平方根', 15, C.b, 650], ['くらいになる', 16], null, ['A は下限が低い', 16, C.a], ['B は下限が高い', 16, C.b]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: the adversary re-weights the samples =====
    var g3 = S.g[2];
    T(g3, 90, 70, '5つの標本にかかる重み', { 'font-size': 17, fill: C.muted });
    el('line', { x1: 80, x2: 620, y1: 420, y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    S.b3 = ZV.map(function (z, i) {
      T(g3, 135 + i * 108, 448, '値 ' + z, { 'font-size': 17, 'text-anchor': 'middle' });
      var x = 100 + i * 108;
      el('rect', { x: x, width: 70, y: 420 - 0.2 * 900, height: 0.2 * 900, fill: 'none', stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, g3);
      return { r: el('rect', { x: x, width: 70, y: 0, height: 0, fill: C.b, opacity: 0.88 }, g3),
               l: el('text', { x: x + 35, y: 0, 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' }, g3) };
    });
    T(g3, 90, 490, '破線 = 一様な重み（0.20）', { 'font-size': 16, fill: C.a });
    S.p3 = TZ.panel(g3, PX, 140, '最悪の重みでの平均', C.b, [['低い値ほど重くなる', 16], null, null]);
    S.v3 = el('text', { x: PX, y: 270, 'font-size': 44, 'font-weight': 650, fill: C.b }, g3);
    S.q3 = TZ.panel(g3, PX, 320, '', C.b, [['一様なら 3.00', 16, C.a], null, ['分散が大きければ', 16], ['分散の罰則と一致', 16, C.ink, 650]]);
    TZ.note(g3, '論文の式による計算例（ρ = 0.5）');

    // ===== scene 4: numbers stated in the text =====
    var g4 = S.g[3];
    T(g4, 70, 60, 'last.fm：4組を選び、1つの集合に丸めた 64 回の試行', { 'font-size': 18, 'font-weight': 600 });
    var cards = [['未知の利用者での成績', '平均 +9.3%'], ['成績の分散が小さい', '88% の試行'], ['成績の平均が上回る', '64 回すべて']];
    S.c4 = cards.map(function (c, i) {
      var g = el('g', {}, g4), x = 70 + i * 280;
      el('rect', { x: x, y: 88, width: 256, height: 104, rx: 12, fill: C.bsoft }, g);
      T(g, x + 128, 124, c[0], { 'font-size': 17, fill: C.b, 'text-anchor': 'middle' });
      T(g, x + 128, 166, c[1], { 'font-size': 28, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
      return g;
    });
    S.t4 = el('g', {}, g4);
    T(S.t4, 70, 260, '頑健な問題を解く時間の平均（3組を選ぶ場合）', { 'font-size': 18, 'font-weight': 600 });
    el('line', { x1: 260, x2: 260, y1: 285, y2: 445, stroke: C.ink, 'stroke-width': 1.5 }, S.t4);
    S.r4 = [['論文の MFW', 4.81, C.b, 300], ['Chen ら（2017）', 53.23, C.gray, 375]].map(function (r) {
      var w = r[1] * 9;
      T(S.t4, 246, r[3] + 34, r[0], { 'font-size': 17, 'text-anchor': 'end' });
      var b = el('rect', { x: 261, y: r[3], width: 0, height: 54, fill: r[2] }, S.t4);
      var l = T(S.t4, 261 + w + 12, r[3] + 36, r[1] + ' 分', { 'font-size': 22, 'font-weight': 650, fill: r[2] === C.b ? C.b : C.ink });
      return { b: b, l: l, w: w };
    });
    TZ.note(g4, '論文の本文の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['1つに丸めた成績の差', '平均 +9.3%'], ['保証の相手', '集合の確率分布']],
      venue: 'AISTATS 2019', title: ['Distributionally Robust', 'Submodular Maximization'], tsize: 32,
      sub: '分布のずれに頑健な劣モジュラ関数の最大化', authors: ['Matthew Staib, Bryan Wilder, Stefanie Jegelka'], url: 'proceedings.mlr.press/v89/staib19a.html'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // 1
    S.dots.forEach(function (d, i) {
      var k = seg(t, 1.6 + i * 0.12, 2.2 + i * 0.12);
      d.setAttribute('fill', H.mix('#CBD2DC', '#C2410C', k)); d.setAttribute('r', 7 + 3 * k);
    });
    op(S.l1, seg(t, 2.6, 3.2)); op(S.p1, seg(t, 3.8, 4.6));
    // 2
    op(S.w.g, seg(t, 8.6, 9.3)); op(S.n.g, seg(t, 9.6, 10.3));
    op(S.w.m, seg(t, 10.6, 11.2)); op(S.n.m, seg(t, 10.6, 11.2)); op(S.p2, seg(t, 11.6, 12.4));
    // 3
    var k = seg(t, 18.2, 20.6), mean = 0;
    S.b3.forEach(function (b, i) {
      var p = 0.2 + (WORST[i] - 0.2) * k; mean += p * ZV[i];
      b.r.setAttribute('height', p * 900); b.r.setAttribute('y', 420 - p * 900);
      b.l.setAttribute('y', 420 - Math.max(p, 0.2) * 900 - 12); b.l.textContent = p.toFixed(2);
    });
    S.v3.textContent = mean.toFixed(2);
    op(S.p3, seg(t, 17.0, 17.8)); op(S.v3, seg(t, 17.0, 17.8)); op(S.q3, seg(t, 20.6, 21.3));
    // 4
    S.c4.forEach(function (g, i) { op(g, seg(t, 24.8 + i * 0.6, 25.4 + i * 0.6)); });
    op(S.t4, seg(t, 27.0, 27.6));
    S.r4.forEach(function (r, i) { r.b.setAttribute('width', r.w * seg(t, 27.6 + i * 0.6, 28.8 + i * 0.6)); op(r.l, seg(t, 28.6 + i * 0.6, 29.1 + i * 0.6)); });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
