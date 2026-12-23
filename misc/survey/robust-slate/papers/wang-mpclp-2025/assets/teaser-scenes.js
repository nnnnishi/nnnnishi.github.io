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
// teaser-scenes.js — Wang, Chen & Ljubić (2025), branch-and-cut for the MPCLP (arXiv:2511.17128v1).
// Unofficial explainer. Scenes 1 and 3 are schematics computed from the paper's formulas (labelled 模式図).
// Scene 2 uses the average variable counts of Table 1 (|I| = 400, K = 133); scene 4 sums Table 1 by size.
// Colours: orange = earlier formulation / tangent; blue = the paper's formulation and inequalities.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg, T = TZ.T;
  var CAPTIONS = [
    { ja: '複数の施設が1人の客をそれぞれの確率で覆う。<strong>客が覆われる確率</strong>に需要をかけた合計を最大にしたい。', en: '' },
    { ja: '<span class="A">従来の定式化</span>は施設の数だけ変数を複製する。<span class="B">置く数を1つの整数で表せば</span>、その必要はない。', en: '' },
    { ja: '施設の数が整数であることを使うと、<span class="A">接線</span>より<span class="B">締まった不等式</span>を作れる。', en: '' },
    { ja: '1時間以内に最適に解けた数は、240 問のうち <span class="A">153 問</span>から <span class="B">205 問</span>に増えた。', en: '' },
    { ja: '少なくとも1つが役に立つ確率を最大にする組を、近似ではなく厳密に求める。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40], PX = 690;
  var RES = [['候補 100〜300（90 問）', 86, 90, 90], ['候補 400〜600（90 問）', 52, 75, 90], ['候補 700〜900（60 問）', 15, 40, 60]];

  function build(svg) {
    var S = {}, k, i;
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: joint coverage =====
    var g = S.g[0], P = [0.5, 0.4, 0.2];
    S.ln = [];
    P.forEach(function (p, k) {
      var y = 120 + k * 120;
      S.ln.push(el('line', { x1: 170, y1: y, x2: 326, y2: 240, stroke: C.b, 'stroke-width': 1 + p * 8, 'stroke-opacity': 0.55 }, g));
      el('rect', { x: 70, y: y - 25, width: 100, height: 50, rx: 9, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, g);
      T(g, 120, y + 6, '施設 ' + (k + 1), { 'font-size': 16, fill: C.b, 'text-anchor': 'middle' });
      T(g, 224, 120 + k * 120 + [22, -12, -66][k], p.toFixed(1), { 'font-size': 17, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    });
    el('circle', { cx: 356, cy: 240, r: 32, fill: '#fff', stroke: C.ink, 'stroke-width': 2 }, g);
    T(g, 356, 246, '客', { 'font-size': 17, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    S.jr = [['完全に連動', 0.5, 0.45], ['中間（θ = 0.5）', 0.63, 0.7], ['独立', 0.76, 1]].map(function (r, k) {
      var x = 440 + k * 76, q = {};
      el('line', { x1: x, x2: x + 54, y1: 360, y2: 360, stroke: C.ink, 'stroke-width': 1.5 }, g);
      q.h = r[1] * 230;
      q.e = el('rect', { x: x, y: 360, width: 54, height: 0, fill: C.b, 'fill-opacity': r[2] }, g);
      q.l = T(g, x + 27, 350 - q.h, r[1].toFixed(2), { 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
      T(g, x + 27, 384, ['連動', '中間', '独立'][k], { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      return q;
    });
    T(g, 543, 416, '覆われる確率', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g, PX, 150, '確率の合わせ方', C.b, [['連動：いちばん高い確率', 15], ['独立：少なくとも1つが', 15], ['　　　覆う確率', 15], ['中間：2つの重みつき平均', 15], null, ['需要をかけて客で足す', 15, C.muted]]);
    TZ.note(g, '模式図（論文の式で計算した例）');

    // ===== scene 2: variables =====
    g = S.g[1];
    T(g, 80, 76, '1つの場所に使う変数', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    T(g, 80, 116, '従来：K 個の 0-1 変数', { 'font-size': 16, fill: C.a, 'font-weight': 600 });
    S.sq = [];
    for (i = 0; i < 40; i++) S.sq.push(el('rect', { x: 80 + (i % 20) * 27, y: 130 + Math.floor(i / 20) * 27, width: 21, height: 21, rx: 4, fill: C.a }, g));
    T(g, 80, 224, '論文：置く数 y と、置くかどうか z の2つ', { 'font-size': 16, fill: C.b, 'font-weight': 600 });
    S.two = ['y', 'z'].map(function (s, k) {
      var q = el('g', {}, g);
      el('rect', { x: 80 + k * 64, y: 238, width: 52, height: 44, rx: 8, fill: C.b }, q);
      el('text', { x: 106 + k * 64, y: 267, 'font-size': 21, 'text-anchor': 'middle', fill: '#fff', 'class': 'mi' }, q).textContent = s;
      return q;
    });
    T(g, 80, 340, '問題全体の変数の数（場所 400、施設 133 の平均）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.vb = [[40440, '40,440', C.a], [1548, '1,548', C.b]].map(function (b, k) {
      var w = b[0] / 40440 * 430, y = 358 + k * 50;
      return { w: w, e: el('rect', { x: 80, y: y, width: 0, height: 36, rx: 3, fill: b[2] }, g), l: T(g, 80 + w + 12, y + 26, b[1], { 'font-size': 20, 'font-weight': 650, fill: b[2] }) };
    });
    S.p2 = TZ.panel(g, PX, 150, '区別しなくてよい', C.b, [['同じ場所の施設は、', 15], ['どの客も同じ確率で覆う', 15], null, ['変数の数が、置く施設の数', 15], ['K に比例しなくなる', 15]]);
    TZ.note(g, '上は模式図。下は論文の Table 1（前処理後）');

    // ===== scene 3: tangent vs chord =====
    g = S.g[2];
    var X = function (y) { return 100 + y * 150; }, Y = function (v) { return 430 - v * 320; }, pts = [];
    for (k = 0; k <= 35; k++) pts.push(X(k / 10).toFixed(1) + ',' + Y(1 - Math.pow(0.5, k / 10)).toFixed(1));
    el('path', { d: 'M100 430 H640 M100 430 V80', stroke: C.ink, 'stroke-width': 1.5, fill: 'none' }, g);
    el('polyline', { points: pts.join(' '), fill: 'none', stroke: C.gray, 'stroke-width': 3 }, g);
    var sl = 0.5 * Math.log(2);
    S.tan = el('g', {}, g);
    el('line', { x1: X(0), y1: Y(0.5 - sl), x2: X(2.4), y2: Y(0.5 + 1.4 * sl), stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '8 6' }, S.tan);
    T(S.tan, X(1.0), Y(0.93), '1 での接線', { 'font-size': 16, 'font-weight': 600, fill: C.a });
    S.ch = el('g', {}, g);
    el('line', { x1: X(1), y1: Y(0.5), x2: X(3), y2: Y(1), stroke: C.b, 'stroke-width': 3 }, S.ch);
    T(S.ch, X(2.05), Y(0.6), '1 と 2 の点を結ぶ直線', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    [0, 1, 2, 3].forEach(function (y) {
      el('circle', { cx: X(y), cy: Y(1 - Math.pow(0.5, y)), r: 7, fill: C.ink }, g);
      T(g, X(y), 456, String(y), { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
    });
    T(g, 350, 488, 'その場所に置く数', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g, 100, 64, '覆う確率', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.p3 = TZ.panel(g, PX, 150, '整数の点だけを見る', C.b, [['小数の y を考えなければ、', 15], ['直線をもっと下げられる', 15], null, ['線形緩和の差（平均）', 15], ['1.10% → 0.60%', 20, C.b, 650], ['2種類の不等式を足した場合', 14, C.muted]]);
    TZ.note(g, '図は模式図。差は論文の Table 2');

    // ===== scene 4 =====
    g = S.g[3];
    T(g, 80, 66, '1時間以内に最適に解けた数', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.r = [];
    RES.forEach(function (r, k) {
      var y = 106 + k * 130;
      T(g, 80, y, r[0], { 'font-size': 16, fill: C.ink });
      [[r[1], C.a], [r[2], C.b]].forEach(function (b, j) {
        var yy = y + 14 + j * 42, w = b[0] * 5;
        el('rect', { x: 80, y: yy, width: r[3] * 5, height: 34, rx: 3, fill: C.panel }, g);
        S.r.push({ k: k, j: j, w: w, e: el('rect', { x: 80, y: yy, width: 0, height: 34, rx: 3, fill: b[1] }, g), l: T(g, 80 + r[3] * 5 + 14, yy + 24, b[0] + ' 問', { 'font-size': 18, 'font-weight': 650, fill: b[1] }) });
      });
    });
    S.p4 = TZ.panel(g, PX, 150, '同じ 240 問での比較', C.ink, [['橙：従来の分枝カット法', 15, C.a, 600], ['青：論文の方法', 15, C.b, 600], null, ['候補の場所と客は同じ数で、', 15, C.muted], ['大きい問題ほど差が開く', 15, C.muted]]);
    TZ.note(g, '論文の Table 1 の数を解説者が集計');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['得られる解', 'K 個以内の最適な配置'], ['最適に解けた問題', '153 問 → 205 問（240 問中）']],
      venue: 'ARXIV 2025', title: ['An efficient branch-and-cut algorithm for the', 'multiple probabilistic covering location problem'], tsize: 30,
      sub: '複数の施設が確率的に覆う配置問題に対する効率的な分枝カット法', authors: ['Yan-Ru Wang, Wei-Kun Chen, Ivana Ljubić'], url: 'arxiv.org/abs/2511.17128'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.ln.forEach(function (l, k) { l.setAttribute('opacity', seg(t, 0.8 + k * 0.4, 1.3 + k * 0.4)); });
    S.jr.forEach(function (q, k) {
      var u = seg(t, 2.4 + k * 0.7, 3.2 + k * 0.7);
      q.e.setAttribute('y', 360 - q.h * u); q.e.setAttribute('height', q.h * u); q.l.setAttribute('opacity', seg(t, 3.0 + k * 0.7, 3.4 + k * 0.7));
    });
    S.p1.setAttribute('opacity', seg(t, 2.6, 3.4));
    S.sq.forEach(function (r, i) { r.setAttribute('opacity', seg(t, 8.7 + i * 0.03, 8.9 + i * 0.03)); });
    S.two.forEach(function (q, k) { q.setAttribute('opacity', seg(t, 10.4 + k * 0.3, 10.8 + k * 0.3)); });
    S.vb.forEach(function (b, k) { b.e.setAttribute('width', b.w * seg(t, 11.4 + k * 0.8, 12.2 + k * 0.8)); b.l.setAttribute('opacity', seg(t, 12 + k * 0.8, 12.4 + k * 0.8)); });
    S.p2.setAttribute('opacity', seg(t, 10.8, 11.6));
    S.tan.setAttribute('opacity', seg(t, 17, 17.8)); S.ch.setAttribute('opacity', seg(t, 18.6, 19.4)); S.p3.setAttribute('opacity', seg(t, 19.6, 20.4));
    S.r.forEach(function (b) { var a = 24.9 + b.k * 1.4 + b.j * 0.5; b.e.setAttribute('width', b.w * seg(t, a, a + 0.6)); b.l.setAttribute('opacity', seg(t, a + 0.4, a + 0.8)); });
    S.p4.setAttribute('opacity', seg(t, 28.6, 29.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
