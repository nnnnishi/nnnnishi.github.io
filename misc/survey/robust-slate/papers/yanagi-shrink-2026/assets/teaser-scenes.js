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
// teaser-scenes.js — Yanagi, Yasumoto & Takano, Mean-Variance Portfolio Optimization with Shrinkage (ICORES 2026).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図) with values chosen by the explainer.
// Scene 4 marks the settings that Sections 4.2 and 4.3 say beat the top-N recommendation (no values: figures only).
// Colours: orange = sample covariance as it is; blue = shrinkage estimate.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '評価値のデータは空きが多く、<span class="A">同じ2件を評価した利用者</span>はわずかしかいない。', en: '' },
    { ja: 'そのため、<span class="A">標本から計算した共分散行列</span>には当てにならない値や 0 が多くなる。', en: '' },
    { ja: '<span class="B">縮小推定</span>は標本の共分散行列に目標の行列を割合 δ で混ぜる。', en: '' },
    { ja: '縮小を強くした一部の設定で、予測評価値の高い順に選ぶより F1 や分散が良くなった。', en: '' },
    { ja: '共分散の推定を改めてから、期待値と分散の釣り合う N 件を選ぶ。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  // toy ratings: 8 users x 6 items, 0 = missing
  var RT = [[4, 0, 0, 5, 0, 2], [0, 3, 0, 0, 4, 0], [5, 0, 2, 0, 0, 0], [0, 4, 0, 0, 0, 3], [2, 0, 0, 3, 0, 0], [0, 0, 5, 0, 1, 0], [0, 2, 0, 4, 0, 0], [3, 0, 0, 0, 5, 0]];
  // toy covariance, 5 items
  var S5 = [[1.0, 0.8, 0, -0.6, 0.4], [0.8, 1.2, 0.9, 0, 0], [0, 0.9, 0.9, -0.7, 0], [-0.6, 0, -0.7, 1.1, 0.8], [0.4, 0, 0, 0.8, 1.0]];

  function fmt(v) { return Math.abs(v) < 0.005 ? '0' : (v < 0 ? '−' : '') + Math.abs(v).toFixed(1); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0], CW = 78, CH = 46;
    T(g1, 70, 50, '評価値の行列（空欄は評価なし）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    for (var j = 0; j < 6; j++) T(g1, 150 + j * CW + 36, 84, 'アイテム ' + (j + 1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    RT.forEach(function (r, i) {
      T(g1, 70, 122 + i * CH, '利用者 ' + (i + 1), { 'font-size': 14, fill: C.muted });
      r.forEach(function (v, k) {
        el('rect', { x: 150 + k * CW, y: 96 + i * CH, width: CW - 6, height: CH - 6, rx: 5, fill: v ? '#DDE2EA' : '#fff', stroke: C.hair, 'stroke-width': 1.2 }, g1);
        if (v) T(g1, 150 + k * CW + 36, 122 + i * CH, String(v), { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      });
    });
    S.hi1 = el('g', {}, g1);
    [0, 4].forEach(function (i) { [0, 3].forEach(function (k) {
      el('rect', { x: 150 + k * CW, y: 96 + i * CH, width: CW - 6, height: CH - 6, rx: 5, fill: 'none', stroke: C.a, 'stroke-width': 3.5 }, S.hi1);
    }); });
    S.p1 = TZ.panel(g1, PX, 180, 'アイテム 1 と 4', C.a, [['両方を評価したのは', 16], ['8 人のうち 2 人だけ', 16, C.ink, 600], null, ['共分散はこの 2 人から', 16], ['計算することになる', 16]]);
    TZ.note(g1, '模式図（値は解説者が置いた）');

    // matrix drawing shared by scenes 2 and 3
    function matrix(g, y0, fill, stroke) {
      return S5.map(function (r, i) {
        return r.map(function (v, k) {
          var x = 110 + k * 96, y = y0 + i * 72;
          var b = el('rect', { x: x, y: y, width: 90, height: 66, rx: 7, fill: i === k ? '#DDE2EA' : fill, stroke: i === k ? C.muted : stroke, 'stroke-width': 1.2 }, g);
          var t = el('text', { x: x + 45, y: y + 40, 'font-size': 19, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' }, g);
          t.textContent = fmt(v);
          return { b: b, t: t };
        });
      });
    }
    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 110, 60, '標本の共分散行列 S（5件のアイテム）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.m2 = matrix(g2, 84, '#FCEBDF', '#F0B89A');
    S.z2 = el('g', {}, g2);
    S5.forEach(function (r, i) { r.forEach(function (v, k) { if (!v) el('rect', { x: 110 + k * 96, y: 84 + i * 72, width: 90, height: 66, rx: 7, fill: 'none', stroke: C.a, 'stroke-width': 3.5 }, S.z2); }); });
    S.p2 = TZ.panel(g2, PX, 150, '標本だけの推定', C.a, [['太枠の 0 は、両方を', 16], ['評価した利用者が', 16], ['いない組', 16], null, ['ほかの成分も、少ない', 16], ['人数から計算した値', 16], null, ['灰色は同じアイテムの', 15, C.muted], ['分散（対角成分）', 15, C.muted]]);
    TZ.note(g2, '模式図（値は解説者が置いた）');

    // ===== scene 3 =====
    var g3 = S.g[2];
    T(g3, 110, 60, '推定し直した共分散行列 Σ（対角成分だけの行列を混ぜる場合）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.m3 = matrix(g3, 84, '#E7EEFC', '#A9BFF3');
    S.p3 = TZ.panel(g3, PX, 130, 'Σ = (1 − δ) S + δ F', C.b, []);
    S.d3 = el('text', { x: PX, y: 190, 'font-size': 30, 'font-weight': 650, fill: C.b }, g3);
    el('rect', { x: PX, y: 214, width: 220, height: 6, rx: 3, fill: C.gray }, g3);
    S.k3 = el('circle', { cx: PX, cy: 217, r: 10, fill: C.b }, g3);
    S.q3 = TZ.panel(g3, PX, 280, '', C.b, [['分散はそのまま残り、', 16], ['ほかの成分が 0 へ縮む', 16], null, ['もう1つの目標の行列は、', 16], ['欠けた評価値を予測で', 16], ['埋めて計算した共分散', 16]]);
    TZ.note(g3, '模式図（値は解説者が置いた）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 50, '上位 5 件の推薦（α = 0）より良かったと本文が挙げる設定', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var XS = function (a) { return 330 + (a - 0.2) / 0.2 * 72; };
    [0.2, 0.4, 0.6, 0.8, 1.0].forEach(function (a) {
      T(g4, XS(a), 92, a.toFixed(1), { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
      el('line', { x1: XS(a), x2: XS(a), y1: 104, y2: 460, stroke: C.hair, 'stroke-width': 1 }, g4);
    });
    T(g4, 290, 92, 'α =', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    S.r4 = [['MovieLens', 'Diag、δ = 1.0', 'F1', [0.2, 0.4, 0.6]], ['MovieLens', 'Comp、δ = 1.0', '分散', [0.2, 0.4, 0.6, 0.8]],
      ['BookCrossing', 'Diag、δ = 1.00', 'F1 と分散', [0.2]], ['BookCrossing', 'Comp、δ = 0.75', 'F1 と分散', [0.2]]].map(function (r, i) {
      var y = 142 + i * 92, g = el('g', {}, g4);
      if (i) el('line', { x1: 70, x2: 640, y1: y - 46, y2: y - 46, stroke: C.hair, 'stroke-width': 1 }, g4);
      T(g, 70, y - 6, r[0] + '：' + r[2], { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      T(g, 70, y + 18, r[1], { 'font-size': 15, fill: C.muted });
      r[3].forEach(function (a) { el('circle', { cx: XS(a), cy: y, r: 13, fill: C.b }, g); });
      return g;
    });
    S.p4 = TZ.panel(g4, PX + 10, 130, '良かった設定', C.b, [['F1 は高いほど、', 16], ['分散は低いほど良い', 16], null, ['α：分散を嫌う度合い', 15, C.muted], ['δ：縮小の強さ', 15, C.muted], null, ['BookCrossing の差は', 15, C.muted], ['わずか', 15, C.muted], null, ['印のない所は、本文に', 15, C.muted], ['記述がない', 15, C.muted]]);
    TZ.note(g4, '論文の 4.2 節と 4.3 節の記述から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['改めるもの', '共分散行列の推定値'], ['混ぜる目標の行列', '対角成分／補完']],
      venue: 'ICORES 2026', title: ['Mean–Variance Portfolio Optimization with', 'Shrinkage Estimation for Recommender Systems'], tsize: 29,
      sub: '推薦システムのための、縮小推定を使った平均・分散ポートフォリオ最適化', authors: ['Tomoya Yanagi, Yuta Yasumoto, Yuichi Takano'], url: 'doi.org/10.5220/0014285500004055'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.hi1.setAttribute('opacity', seg(t, 2.6, 3.3));
    S.p1.setAttribute('opacity', seg(t, 3.0, 3.8));
    S.z2.setAttribute('opacity', seg(t, 10.0, 10.7));
    S.p2.setAttribute('opacity', seg(t, 10.2, 11.0));
    var d = 0.75 * seg(t, 17.6, 21.4);
    S.m3.forEach(function (r, i) { r.forEach(function (c, k) {
      if (i === k) return;
      c.t.textContent = fmt((1 - d) * S5[i][k]);
      c.b.setAttribute('fill', H.mix('#FCEBDF', '#E7EEFC', d / 0.75));
      c.b.setAttribute('stroke', H.mix('#F0B89A', '#A9BFF3', d / 0.75));
    }); });
    S.d3.textContent = 'δ = ' + d.toFixed(2);
    S.k3.setAttribute('cx', 690 + 220 * d);
    S.q3.setAttribute('opacity', seg(t, 18.6, 19.4));
    S.r4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.8 + i * 0.9, 25.5 + i * 0.9)); });
    S.p4.setAttribute('opacity', seg(t, 25.2, 26.0));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
