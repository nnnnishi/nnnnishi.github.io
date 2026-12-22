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
// teaser-scenes.js — Krause, McMahan, Guestrin & Gupta, Robust Submodular Observation Selection (JMLR 2008).
// Unofficial explainer. Scene 1 is a schematic. Scenes 2-3 use the counterexample of Table 1 (drawn with n = 10).
// Scene 4 shows the two efficiencies stated in the text of Section 8.2.
// Colours: orange = greedy on the minimum / compared method; blue = SATURATE.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '目的関数の候補が複数あり、どれで評価されるか分からない。最も低い値を大きくする k 件を選びたい。', en: '' },
    { ja: '最小値に<span class="A">貪欲法</span>を使うと、2件選んでも値は 2。最適な選び方なら n に届く。', en: '' },
    { ja: '<span class="B">SATURATE</span> は値を c で頭打ちにした平均を増やし、c をどこまで上げられるかを二分探索で調べる。', en: '' },
    { ja: '初期値の不確かさが大きい実験計画では、効率は SATURATE が 69%、頑健な半正定値計画が 52% だった。', en: '' },
    { ja: '件数を α 倍まで許せば、k 件での最適値以上を1つの集合で保証できる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690, BASE = 445, U = 28;            // U = height of one unit of F in scenes 2-3

  // two bars (F1, F2) on a common base line
  function duo(g, x, col) {
    el('line', { x1: x - 20, x2: x + 220, y1: BASE, y2: BASE, stroke: C.ink, 'stroke-width': 1.5 }, g);
    return [0, 1].map(function (i) {
      T(g, x + 50 + i * 100, BASE + 28, i ? 'F₂' : 'F₁', { 'font-size': 17, 'text-anchor': 'middle' });
      return el('rect', { x: x + 20 + i * 100, y: BASE, width: 60, height: 0, fill: col }, g);
    });
  }
  function setH(r, v) { r.setAttribute('height', v * U); r.setAttribute('y', BASE - v * U); }
  function chips(g, x, y, names, col) {
    return names.map(function (n, i) {
      var c = el('g', {}, g);
      el('rect', { x: x + i * 74, y: y, width: 62, height: 38, rx: 19, fill: col }, c);
      T(c, x + 31 + i * 74, y + 25, n, { 'font-size': 17, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' });
      return c;
    });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: five candidate objectives, the lowest one counts =====
    var g1 = S.g[0], V = [0.78, 0.55, 0.9, 0.22, 0.66];
    el('line', { x1: 90, x2: 620, y1: 420, y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    S.v1 = V;
    S.b1 = V.map(function (v, i) {
      T(g1, 145 + i * 105, 450, 'F' + '₁₂₃₄₅'[i], { 'font-size': 17, 'text-anchor': 'middle' });
      return el('rect', { x: 110 + i * 105, width: 70, y: 420, height: 0, fill: C.gray }, g1);
    });
    S.m1 = el('g', {}, g1);
    el('line', { x1: 90, x2: 620, y1: 420 - 0.22 * 320, y2: 420 - 0.22 * 320, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '7 5' }, S.m1);
    T(S.m1, 460, 332, '最も低い値', { 'font-size': 16, 'font-weight': 650, 'text-anchor': 'middle' });
    T(g1, 90, 70, '同じ k 件の集合 A を、5つの目的関数で測った値', { 'font-size': 17, fill: C.muted });
    S.p1 = TZ.panel(g1, PX, 150, '問題', C.ink, [['集合 A を先に決める', 16], ['敵が最も悪い F を選ぶ', 16], null, ['最小の値を最大にする', 16, C.ink, 650], ['件数は k 件まで', 16, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: Table 1, greedy vs optimum =====
    var g2 = S.g[1];
    T(g2, 200, 60, '貪欲法が選ぶ2件', { 'font-size': 18, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(g2, 520, 60, '最適な2件', { 'font-size': 18, 'font-weight': 650, 'text-anchor': 'middle' });
    S.c2a = chips(g2, 132, 80, ['t₁', 't₂'], C.a);
    S.c2b = chips(g2, 452, 80, ['s₁', 's₂'], C.ink);
    S.d2a = duo(g2, 100, C.a);
    S.d2b = duo(g2, 420, C.ink);
    S.l2a = T(g2, 200, BASE - 2 * U - 14, '最小値 2', { 'font-size': 18, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.l2b = T(g2, 520, BASE - 10 * U - 12, '最小値 n', { 'font-size': 18, 'font-weight': 650, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, PX, 150, '1件ずつ見ると', C.a, [['s₁ だけ：最小値 0', 16], ['s₂ だけ：最小値 0', 16], ['t₁ だけ：最小値 1', 16], null, ['貪欲法は t₁ を選び、', 16, C.muted], ['s₁ と s₂ の組を逃す', 16, C.muted]]);
    TZ.note(g2, '論文の Table 1 の例（n = 10 として作図）');

    // ===== scene 3: SATURATE on the same example =====
    var g3 = S.g[2];
    T(g3, 90, 60, 'c で頭打ちにした F₁ と F₂', { 'font-size': 17, fill: C.muted });
    S.c3 = chips(g3, 400, 270, ['s₁', 's₂'], C.b);
    S.t3 = T(g3, 400, 255, '選んだ要素', { 'font-size': 16, fill: C.muted });
    S.d3 = duo(g3, 110, C.b);
    S.line3 = el('line', { x1: 90, x2: 340, y1: 0, y2: 0, stroke: C.ink, 'stroke-width': 2.5 }, g3);
    S.lab3 = el('text', { x: 350, y: 0, 'font-size': 17, 'font-weight': 650, fill: C.ink }, g3);
    S.p3 = TZ.panel(g3, PX, 150, 'c を決めるたびに', C.b, [['平均が c に届くまで', 16], ['貪欲法で足す', 16], null, ['件数が収まる', 16], ['→ c を上げる', 16, C.b, 650], ['件数が超える', 16], ['→ c を下げる', 16, C.b, 650]]);
    TZ.note(g3, '論文の Table 1 の例（n = 10 として作図）');

    // ===== scene 4: efficiency stated in the text =====
    var g4 = S.g[3];
    T(g4, 70, 90, '初期値を 0〜16 の範囲で動かして備えたときの効率', { 'font-size': 18, 'font-weight': 600 });
    el('line', { x1: 240, x2: 240, y1: 140, y2: 370, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    var rows = [['SATURATE', 69, C.b, 160], ['頑健な', 52, C.a, 270]];
    S.r4 = rows.map(function (r, i) {
      if (i) { T(g4, 225, r[3] + 34, r[0], { 'font-size': 17, 'text-anchor': 'end' }); T(g4, 225, r[3] + 58, '半正定値計画', { 'font-size': 17, 'text-anchor': 'end' }); }
      else T(g4, 225, r[3] + 46, r[0], { 'font-size': 17, 'text-anchor': 'end' });
      var w = r[1] * 4.6;
      var b = el('rect', { x: 241, y: r[3], width: 0, height: 80, fill: r[2] }, g4);
      var l = T(g4, 241 + w + 14, r[3] + 52, r[1] + '%', { 'font-size': 32, 'font-weight': 650, fill: r[2] });
      return { b: b, l: l, w: w };
    });
    T(g4, 70, 430, '効率 = 真の値を知って作った計画の誤差 ÷ 比べる計画の誤差', { 'font-size': 16, fill: C.muted });
    S.p4 = TZ.panel(g4, PX + 40, 170, '実験の設定', C.ink, [['酵素反応のモデル', 16], ['20 回の実験を選ぶ', 16], null, ['α = 1 で実行', 16, C.muted], ['（保証の範囲外）', 16, C.muted]]);
    TZ.note(g4, '論文の本文の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['k 件を守ると', '近似保証は得られない'], ['αk 件まで許すと', 'k 件での最適値以上']],
      venue: 'JMLR 2008', title: ['Robust Submodular', 'Observation Selection'], tsize: 32,
      sub: '最悪の目的関数に備える、劣モジュラな観測点の選択', authors: ['Andreas Krause, H. Brendan McMahan,', 'Carlos Guestrin, Anupam Gupta'], url: 'jmlr.org/papers/v9/krause08b.html'
    });
    return S;
  }

  function op(e, v) { e.setAttribute('opacity', v); }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // 1
    S.b1.forEach(function (r, i) {
      var h = S.v1[i] * 320 * seg(t, 0.8 + i * 0.35, 1.6 + i * 0.35);
      r.setAttribute('height', h); r.setAttribute('y', 420 - h);
      r.setAttribute('fill', i === 3 ? H.mix('#CBD2DC', '#16202E', seg(t, 3.6, 4.2)) : C.gray);
    });
    op(S.m1, seg(t, 3.8, 4.4)); op(S.p1, seg(t, 4.4, 5.2));
    // 2
    var a1 = seg(t, 9.0, 9.7), a2 = seg(t, 10.0, 10.7), b1 = seg(t, 11.8, 12.5), b2 = seg(t, 12.7, 13.4);
    op(S.c2a[0], a1); op(S.c2a[1], a2); S.d2a.forEach(function (r) { setH(r, a1 + a2); }); op(S.l2a, seg(t, 10.7, 11.1));
    op(S.c2b[0], b1); op(S.c2b[1], b2); setH(S.d2b[0], 10 * b1); setH(S.d2b[1], 10 * b2); op(S.l2b, seg(t, 13.4, 13.8));
    op(S.p2, seg(t, 11.0, 11.7));
    // 3: c = n/2, fill s1 then s2, then c rises toward n and the same two elements still suffice
    var c = 5 + 2.5 * seg(t, 20.2, 20.9) + 2.5 * seg(t, 21.4, 22.1);
    var f1 = seg(t, 17.6, 18.3), f2 = seg(t, 18.7, 19.4);
    setH(S.d3[0], c * f1); setH(S.d3[1], c * f2);
    var yc = BASE - c * U;
    S.line3.setAttribute('y1', yc); S.line3.setAttribute('y2', yc);
    S.lab3.setAttribute('y', yc + 6); S.lab3.textContent = t < 20.2 ? 'c = n/2' : t < 21.4 ? 'c = 3n/4' : 'c は n に近づく';
    op(S.c3[0], f1); op(S.c3[1], f2); op(S.t3, f1); op(S.p3, seg(t, 16.8, 17.5));
    // 4
    S.r4.forEach(function (r, i) {
      r.b.setAttribute('width', r.w * seg(t, 25 + i * 1.0, 26.2 + i * 1.0)); op(r.l, seg(t, 26.0 + i, 26.5 + i));
    });
    op(S.p4, seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
