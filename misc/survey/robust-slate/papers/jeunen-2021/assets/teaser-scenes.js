// ---- shared helpers for the survey explainer teasers (Japanese-only pages) ----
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
  return { T: T, panel: panel, title: title, note: note, fades: fades };
})();
// =====================================================================
// teaser-scenes.js — Jeunen & Goethals, Pessimistic Reward Models for Off-Policy Learning in Recommendation
// (RecSys 2021). Unofficial explainer.
// Scene 1 is a toy example. Scene 2 is computed by the explainer: expected maximum of K unbiased estimates, each the
// click fraction of 100 impressions with true rate 0.10. Scene 3 uses the paper's three-action Beta-Bernoulli example
// (Sec. 3.2); quantiles computed by the explainer. Scene 4 uses the two numbers stated in the caption of Figure 3.
// Colours: orange = acting on the maximal estimate (MLE / MAP); blue = pessimistic lower confidence bound (LCB).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;
  var CAPTIONS = [
    { ja: '<span class="A">推定値が最大の候補</span>を選ぶと、過大評価された候補をつかみやすい。', en: '' },
    { ja: '推定に偏りがなくても、候補が多いほど<span class="A">期待外れ</span>は大きくなる。', en: '' },
    { ja: '論文は<span class="B">事後分布の下側の値</span>で比べ、データの少ない候補を割り引く。', en: '' },
    { ja: 'シミュレーションでは、<span class="B">割り引いて選ぶ</span>とクリック率が平均 16% 上がった。', en: '' },
    { ja: '結果をすぐ確かめられないログからの学習では、低めに見積もって選ぶ。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  function line(g, x1, y1, x2, y2, c, w, d) { return el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: c, 'stroke-width': w || 2, 'stroke-dasharray': d || 'none' }, g); }
  var D1 = [0.08, 0.11, 0.17, 0.09, 0.12];
  function Y1(v) { return 420 - v / 0.2 * 320; }
  var E = [[1, 0.1], [10, 0.1481], [25, 0.1626], [50, 0.1725], [100, 0.1817], [250, 0.1929]];
  function X2(i) { return 130 + i * 94; }
  function Y2(v) { return 420 - (v - 0.08) / 0.12 * 310; }
  var D3 = [['a₁', 'クリック 1、なし 1', 0.5, 1 / 3, 0.1686, 0.4902], ['a₂', 'クリック 3、なし 4', 3 / 7, 4 / 11, 0.2394, 0.4837], ['a₃', 'クリック 33、なし 60', 33 / 93, 34 / 97, 0.3094, 0.391]];
  function X3(v) { return 90 + (v - 0.15) / 0.38 * 540; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 56, 'クリック率の推定値', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    line(g1, 70, 420, 560, 420, C.ink, 1.5);
    S.b1 = D1.map(function (v, i) {
      var q = el('g', {}, g1), x = 82 + i * 98;
      el('rect', { x: x, y: Y1(v), width: 72, height: 420 - Y1(v), rx: 4, fill: C.gray }, q);
      T(q, x + 36, 448, '候補 ' + (i + 1), { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
      return q;
    });
    S.t1 = el('g', {}, g1);
    line(S.t1, 70, Y1(0.1), 572, Y1(0.1), C.ink, 2.5, '8 6');
    T(S.t1, 584, Y1(0.1) + 6, '真の値', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.c1 = el('g', {}, g1);
    el('rect', { x: 278, y: Y1(0.17), width: 72, height: 420 - Y1(0.17), rx: 4, fill: C.a }, S.c1);
    T(S.c1, 314, Y1(0.17) - 14, '選ばれる', { 'font-size': 18, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.k1 = el('g', {}, g1);
    line(S.k1, 363, Y1(0.17), 363, Y1(0.1) - 3, C.a, 3);
    line(S.k1, 355, Y1(0.17), 371, Y1(0.17), C.a, 3);
    T(S.k1, 379, (Y1(0.17) + Y1(0.1)) / 2 + 6, '期待外れ', { 'font-size': 18, 'font-weight': 650, fill: C.a });
    S.p1 = TZ.panel(g1, PX, 170, '最大の推定値を選ぶ', C.a, [['どの候補も真の値は', 16], ['同じなのに、偶然', 16], ['高く出た推定値を拾う', 16], null, ['オプティマイザーの', 16, C.ink, 600], ['呪い', 16, C.ink, 600]]);
    TZ.note(g1, '模式図（値は解説者が決めた例）');
    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 70, 62, '選んだ候補のクリック率', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    [0.1, 0.15, 0.2].forEach(function (v) { line(g2, 130, Y2(v), 600, Y2(v), C.gray, 1); T(g2, 116, Y2(v) + 5, v.toFixed(2), { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' }); });
    line(g2, 130, 420, 600, 420, C.ink, 1.5);
    E.forEach(function (e, i) { T(g2, X2(i), 446, String(e[0]), { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }); });
    T(g2, 365, 476, '候補の数', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.r2 = el('g', {}, g2);
    line(S.r2, X2(0), Y2(0.1), X2(5), Y2(0.1), C.ink, 3.5);
    T(S.r2, 365, Y2(0.1) + 28, '真の値', { 'font-size': 17, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    S.e2 = E.map(function (e, i) {
      var q = el('g', {}, g2);
      if (i) line(q, X2(i - 1), Y2(E[i - 1][1]), X2(i), Y2(e[1]), C.a, 3.5);
      el('circle', { cx: X2(i), cy: Y2(e[1]), r: 7, fill: C.a }, q);
      return q;
    });
    S.d2 = el('g', {}, g2);
    line(S.d2, X2(5), Y2(0.1929) + 12, X2(5), Y2(0.1) - 6, C.a, 3, '7 5');
    T(S.d2, X2(5) - 14, 270, '期待外れ', { 'font-size': 18, 'font-weight': 650, fill: C.a, 'text-anchor': 'end' });
    S.p2 = TZ.panel(g2, PX, 170, '最大の推定値の平均', C.a, [['どの候補も真の値は 0.10', 16], ['100 回見せて推定する', 16], null, ['候補 10 件なら 0.148', 17, C.ink, 600], ['候補 250 件なら 0.193', 17, C.ink, 600]]);
    TZ.note(g2, '模式図（解説者の計算例）');
    // ===== scene 3 =====
    var g3 = S.g[2];
    S.i3 = D3.map(function (d, i) {
      var q = el('g', {}, g3), y = 116 + i * 104;
      T(q, 70, y - 34, d[0], { 'font-size': 20, 'font-weight': 650, fill: C.ink });
      T(q, 110, y - 34, d[1], { 'font-size': 16, fill: C.muted });
      line(q, X3(d[4]), y, X3(d[5]), y, C.gray, 14).setAttribute('stroke-linecap', 'round');
      return q;
    });
    S.m3 = D3.map(function (d, i) { return el('circle', { cx: X3(d[3]), cy: 116 + i * 104, r: 9, fill: C.a }, g3); });
    S.l3 = D3.map(function (d, i) { var y = 116 + i * 104; return line(g3, X3(d[4]), y - 17, X3(d[4]), y + 17, C.b, 6); });
    line(g3, 90, 386, 630, 386, C.ink, 1.5);
    [0.2, 0.3, 0.4, 0.5].forEach(function (v) { T(g3, X3(v), 410, v.toFixed(1), { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }); });
    T(g3, 360, 440, 'クリック率', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.p3 = [TZ.panel(g3, PX, 100, '事後平均で選ぶ', C.a, [['a₂（0.36）が最大', 17, C.ink, 600], ['7 回しか見せていない', 16]]),
      TZ.panel(g3, PX, 270, '下側の値で選ぶ', C.b, [['a₃（0.31）が最大', 17, C.ink, 600], ['93 回見せていて、', 16], ['推定値が当てになる', 16]])];
    TZ.note(g3, '論文の 3.2 節の例から作図（下側の値は下位 20% の点、解説者が計算）');
    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 62, '事後平均で選ぶ場合を 1 としたクリック率', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.b4 = [['事後平均', 1, '1', C.a], ['割り引き（平均）', 1.16, '1.16', C.b], ['割り引き（最大）', 1.95, '1.95', C.b]].map(function (d, i) {
      var q = el('g', {}, g4), y = 112 + i * 112;
      T(q, 70, y + 38, d[0], { 'font-size': 18, 'font-weight': 650, fill: d[3] });
      var r = el('rect', { x: 230, y: y, width: 0, height: 60, rx: 6, fill: d[3] }, q);
      var n = T(q, 0, y + 39, d[2], { 'font-size': 24, 'font-weight': 650, fill: d[3] });
      return { g: q, r: r, n: n, v: d[1] };
    });
    S.p4 = TZ.panel(g4, PX, 150, '差が大きい条件', C.b, [['ログの偏りが強い', 17], ['学習データが少ない', 17], ['候補が多い', 17], null, ['一様に選んだログでは', 16, C.muted], ['ほとんど変わらない', 16, C.muted]]);
    TZ.note(g4, '論文の Figure 3 の説明文の値（平均 16%、最大 95%）から作図');
    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['従来', '推定値が最大の候補'], ['提案', '下側の値が最大の候補']],
      venue: 'RecSys 2021', title: ['Pessimistic Reward Models for', 'Off-Policy Learning in Recommendation'], tsize: 32,
      sub: '推薦のオフ方策学習のための悲観的な報酬モデル', authors: ['Olivier Jeunen, Bart Goethals'], url: 'doi.org/10.1145/3460231.3474247'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.b1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.6 + i * 0.25, 1.0 + i * 0.25)); });
    S.c1.setAttribute('opacity', seg(t, 2.4, 3.0)); S.t1.setAttribute('opacity', seg(t, 3.4, 4.0));
    S.k1.setAttribute('opacity', seg(t, 4.2, 4.8)); S.p1.setAttribute('opacity', seg(t, 4.4, 5.0));
    S.r2.setAttribute('opacity', seg(t, 8.6, 9.2));
    S.e2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 9.4 + i * 0.45, 9.8 + i * 0.45)); });
    S.d2.setAttribute('opacity', seg(t, 12.4, 13.0)); S.p2.setAttribute('opacity', seg(t, 12.0, 12.6));
    S.i3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.5 + i * 0.4, 17.0 + i * 0.4)); });
    S.m3.forEach(function (g) { g.setAttribute('opacity', seg(t, 18.0, 18.5)); });
    S.p3[0].setAttribute('opacity', seg(t, 18.2, 18.8));
    S.l3.forEach(function (g) { g.setAttribute('opacity', seg(t, 20.0, 20.5)); });
    S.p3[1].setAttribute('opacity', seg(t, 20.2, 20.8));
    S.b4.forEach(function (b, i) {
      var u = seg(t, 24.8 + i * 1.1, 26.0 + i * 1.1), w = b.v * 185 * u;
      b.g.setAttribute('opacity', seg(t, 24.6 + i * 1.1, 25.0 + i * 1.1)); b.r.setAttribute('width', w); b.n.setAttribute('transform', 'translate(' + (230 + w + 12) + ' 0)');
    });
    S.p4.setAttribute('opacity', seg(t, 28.6, 29.3));
  }
  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
