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
    el('text', { x: 480, y: 170, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 1.5 }, g).textContent = o.venue;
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
// teaser-scenes.js — Ahmed & Atamtürk (2011), Maximizing a class of submodular utility functions.
// Unofficial explainer. Scenes 1-2 are schematics. Scene 3 uses the average coefficients of Table 2 and
// scene 4 the averages and counts stated in Section 5.2.
// Colours: orange = standard submodular inequalities; blue = lifted inequalities.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg, T = TZ.T;
  var CAPTIONS = [
    { ja: '選んだ項目の価値を足し、<strong>凹な効用</strong>をかける。足すほど、追加の効用は小さくなる。', en: '' },
    { ja: '<span class="A">標準の不等式</span>は項目を外しても上界をわずかしか下げず、緩い上界になる。', en: '' },
    { ja: '論文は関数の形を使って、<span class="B">不等式の係数を下限の近くまで下げた</span>。', en: '' },
    { ja: '資本予算の 135 問で、最適に解けた数は <span class="A">6 問</span>から <span class="B">96 問</span>に増えた。', en: '' },
    { ja: '和に凹関数をかけた目的関数なら、強い不等式で厳密に解ける範囲が広がる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40], PX = 690;
  var V = [0.9, 0.7, 0.55, 0.4], CUM = [0, 0.9, 1.6, 2.15, 2.55];
  var X = function (z) { return 100 + z * 190; }, Y = function (z) { return 420 - 330 * (1 - Math.exp(-z)); };

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: concave utility of a sum =====
    var g = S.g[0], pts = [], i;
    for (i = 0; i <= 60; i++) pts.push(X(i * 2.75 / 60).toFixed(1) + ',' + Y(i * 2.75 / 60).toFixed(1));
    el('path', { d: 'M100 420 H640 M100 420 V70', stroke: C.ink, 'stroke-width': 1.5, fill: 'none' }, g);
    el('polyline', { points: pts.join(' '), fill: 'none', stroke: C.gray, 'stroke-width': 3 }, g);
    S.v = V.map(function (v, k) {
      var q = el('g', {}, g), x0 = X(CUM[k]), x1 = X(CUM[k + 1]), y0 = Y(CUM[k]), y1 = Y(CUM[k + 1]);
      el('rect', { x: x0 + 1, y: 430, width: x1 - x0 - 2, height: 34, rx: 5, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.4 }, q);
      T(q, (x0 + x1) / 2, 453, '項目 ' + (k + 1), { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
      el('path', { d: 'M' + x0 + ' ' + y0 + ' H' + x1, stroke: C.gray, 'stroke-width': 1.5, 'stroke-dasharray': '5 4', fill: 'none' }, q);
      el('line', { x1: x1, x2: x1, y1: y0, y2: y1, stroke: C.b, 'stroke-width': 7 }, q);
      return q;
    });
    T(g, 370, 496, '選んだ項目の価値の合計', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g, 100, 52, '効用', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g, PX, 150, '劣モジュラ関数になる', C.b, [['青い縦の線が、', 15], ['項目を足した増分', 15], null, ['選ぶ項目を決めて、', 15], ['シナリオで平均した効用を', 15], ['最大にする', 15]]);
    TZ.note(g, '模式図');

    // ===== scene 2: weak decrease =====
    g = S.g[1];
    T(g, 80, 92, '組 S の項目を1つ外したとき、上界が下がる幅', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    el('line', { x1: 80, x2: 620, y1: 140, y2: 140, stroke: C.ink, 'stroke-width': 1.5 }, g);
    T(g, 80, 130, '外す前の上界', { 'font-size': 15, fill: C.muted });
    S.b1 = el('rect', { x: 150, y: 140, width: 130, height: 0, fill: C.a }, g);
    S.b2 = el('rect', { x: 420, y: 140, width: 130, height: 0, fill: C.gray }, g);
    S.t1 = el('g', {}, g);
    T(S.t1, 215, 240, '標準の不等式', { 'font-size': 17, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    T(S.t1, 215, 266, 'わずかしか下がらない', { 'font-size': 15, fill: C.a, 'text-anchor': 'middle' });
    S.t2 = el('g', {}, g);
    T(S.t2, 485, 420, '実際に下げてよい幅', { 'font-size': 17, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g, PX, 170, 'なぜ緩いのか', C.a, [['ほかの項目がすべて', 15], ['選ばれている場合の', 15], ['減り方を使うから', 15], null, ['どの劣モジュラ関数でも', 15, C.muted], ['成り立つ代わりに弱い', 15, C.muted]]);
    TZ.note(g, '模式図');

    // ===== scene 3: coefficients of Table 2 =====
    g = S.g[2];
    T(g, 80, 84, '係数の平均（小さいほど強い不等式）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    var row = function (y, name, from, to, lim, sc, x0, neg) {
      var q = {}, L = 480;
      T(g, 80, y, name, { 'font-size': 16, fill: C.ink });
      el('line', { x1: 80, x2: 80 + L, y1: y + 50, y2: y + 50, stroke: C.hair, 'stroke-width': 10, 'stroke-linecap': 'round' }, g);
      var px = function (v) { return x0 + v * sc; };
      el('line', { x1: px(lim), x2: px(lim), y1: y + 24, y2: y + 76, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, g);
      T(g, px(lim), y + 98, '下限 ' + String(lim).replace('-', '−'), { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      el('circle', { cx: px(from), cy: y + 50, r: 9, fill: C.a }, g);
      T(g, px(from), y + 98, String(from).replace('-', '−'), { 'font-size': 16, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
      q.dot = el('circle', { cx: px(from), cy: y + 50, r: 10, fill: C.b }, g);
      q.lab = T(g, px(to) + 40, y + 28, String(to).replace('-', '−'), { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
      q.a = px(from); q.b = px(to);
      return q;
    };
    S.r1 = row(140, '1つ目の不等式：項目を外したときの係数', -0.112, -0.288, -0.292, 1900, 730);
    S.r2 = row(310, '2つ目の不等式：項目を足したときの係数', 1.478, 0.398, 0.396, 310, 60);
    S.p3 = TZ.panel(g, PX, 150, '持ち上げ（lifting）', C.b, [['一部の項目を固定した', 15], ['不等式から始め、', 15], ['成り立つ範囲で係数を', 15], ['できるだけ小さくする', 15], null, ['縮められる幅の 98.88%', 15, C.b, 600], ['と 99.78% を縮めた', 15, C.b, 600]]);
    TZ.note(g, '論文の Table 2（投資先 25、シナリオ 100、λ = 1）');

    // ===== scene 4: results =====
    g = S.g[3];
    S.q = [];
    [['最適に解けた数（135 問中）', 6, 96, 135, ' 問'], ['分枝を始める前の差の平均', 13.0, 1.0, 14, '%'], ['終了したときの差の平均', 10.9, 0.4, 14, '%']].forEach(function (r, k) {
      var y = 92 + k * 142;
      T(g, 80, y, r[0], { 'font-size': 17, 'font-weight': 600, fill: C.ink });
      [[r[1], C.a], [r[2], C.b]].forEach(function (b, j) {
        var w = b[0] / r[3] * 440, yy = y + 16 + j * 42;
        S.q.push({ k: k, j: j, w: w, e: el('rect', { x: 80, y: yy, width: 0, height: 34, rx: 3, fill: b[1] }, g),
          l: T(g, 80 + w + 12, yy + 24, (r[4] === '%' ? b[0].toFixed(1) : b[0]) + r[4], { 'font-size': 18, 'font-weight': 650, fill: b[1] }) });
      });
    });
    S.p4 = TZ.panel(g, PX, 150, '資本予算の問題', C.ink, [['橙：標準の不等式', 15, C.a, 600], ['青：強めた不等式', 15, C.b, 600], null, ['リスクを強く嫌う設定ほど', 15, C.muted], ['差が大きく、解きにくい', 15, C.muted]]);
    TZ.note(g, '論文の 5.2 節の値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['得られる解', '制約を守った1つの最適な組'], ['最適に解けた問題', '6 問 → 96 問（135 問中）']],
      venue: 'MATHEMATICAL PROGRAMMING 2011', title: ['Maximizing a class of', 'submodular utility functions'], tsize: 32,
      sub: 'ある種の劣モジュラな効用関数の最大化', authors: ['Shabbir Ahmed, Alper Atamtürk'], url: 'doi.org/10.1007/s10107-009-0298-1'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.v.forEach(function (q, k) { q.setAttribute('opacity', seg(t, 1 + k * 1.0, 1.6 + k * 1.0)); });
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    S.b1.setAttribute('height', 62 * seg(t, 9, 9.8)); S.t1.setAttribute('opacity', seg(t, 9.6, 10.2));
    S.b2.setAttribute('height', 240 * seg(t, 10.8, 12)); S.t2.setAttribute('opacity', seg(t, 11.8, 12.4));
    S.p2.setAttribute('opacity', seg(t, 12.4, 13.2));
    [S.r1, S.r2].forEach(function (q, k) {
      var u = seg(t, 17.6 + k * 1.2, 19.6 + k * 1.2);
      q.dot.setAttribute('cx', q.a + (q.b - q.a) * u); q.lab.setAttribute('opacity', seg(t, 19.4 + k * 1.2, 19.9 + k * 1.2));
    });
    S.p3.setAttribute('opacity', seg(t, 17, 17.8));
    S.q.forEach(function (b) {
      var a = 24.9 + b.k * 1.5 + b.j * 0.6;
      b.e.setAttribute('width', b.w * seg(t, a, a + 0.6)); b.l.setAttribute('opacity', seg(t, a + 0.4, a + 0.8));
    });
    S.p4.setAttribute('opacity', seg(t, 28.8, 29.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
