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
// teaser-scenes.js — Ljubic & Moreno (EJOR 2018), outer approximation and submodular cuts for the maximum
// capture problem with random utilities. Unofficial explainer.
// Scenes 1 and 3 are schematics (market shares follow a/(1+a) with every attraction equal to 1).
// Scene 2: |S| = 82,341 and |L| = 59 are from the paper; the product and the sum are computed here.
// Scene 4: solved instances summed from Tables 1 and 3 of the paper.
// Colours: orange = the previous linearization; blue = the paper's formulations (OA, SC, OA+SC).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg, T = TZ.T;
  var CAPTIONS = [
    { ja: '客は競合と新しい店の中から、確率的に1つを選ぶ。店を増やすほど、取れる割合は伸びにくくなる。', en: '' },
    { ja: '<span class="A">従来の線形化</span>は客と候補地の組ごとに変数を足すので、大きな問題には使えない。', en: '' },
    { ja: '論文は変数をほとんど増やさず、<span class="B">2種類の1次の不等式</span>を破られたときだけ足す。', en: '' },
    { ja: '片方だけでは解けない問題が残るデータがある。<span class="B">両方を足す</span>と、どのデータでも安定した。', en: '' },
    { ja: '解き終われば、件数を守った1つの組が最適だと確かめられる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40], PX = 690;
  var RES = [
    ['ORlib 小（648 問）', [648, 554, 648], 648],
    ['ORlib 中（243 問）', [242, 1, 227], 243],
    ['HM14（972 問）', [891, 972, 972], 972],
    ['P&amp;R-NYC（81 問）', [81, 81, 81], 81]
  ];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: share a/(1+a) =====
    var g = S.g[0];
    T(g, 80, 92, '1人の客の選び方', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.c1 = [0, 1, 2, 3].map(function (k) { return el('rect', { x: 80, y: 112, width: 10, height: 84, fill: k ? C.b : C.gray, stroke: '#fff', 'stroke-width': 3 }, g); });
    S.l1 = ['競合', '店 1', '店 2', '店 3'].map(function (s, k) { return T(g, 0, 160, s, { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'middle', fill: k ? '#fff' : C.ink }); });
    T(g, 80, 250, '新しい店が客を取る割合', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    el('path', { d: 'M110 470 H590 M110 470 V270', stroke: C.ink, 'stroke-width': 1.5, fill: 'none' }, g);
    S.b1 = [1 / 2, 2 / 3, 3 / 4].map(function (v, k) {
      var q = el('g', {}, g), h = v * 200, x = 160 + k * 145;
      el('rect', { x: x, y: 470 - h, width: 84, height: h, fill: C.b }, q);
      T(q, x + 42, 470 - h - 10, ['1/2', '2/3', '3/4'][k], { 'font-size': 18, 'font-weight': 650, 'text-anchor': 'middle', fill: C.b });
      T(q, x + 42, 496, (k + 1) + ' か所', { 'font-size': 16, 'text-anchor': 'middle', fill: C.muted });
      return q;
    });
    S.p1 = TZ.panel(g, PX, 150, '多項ロジットモデル', C.b, [['魅力の割合で', 16], ['選ばれる確率が決まる', 16], null, ['競合に近い魅力の店を', 16, C.muted], ['増やしても、客の一部は', 16, C.muted], ['競合を選び続ける', 16, C.muted]]);
    TZ.note(g, '模式図（どの店も競合と同じ魅力とした）');

    // ===== scene 2: number of variables =====
    g = S.g[1];
    T(g, 80, 86, '客 × 候補地の組', { 'font-size': 17, 'font-weight': 600, fill: C.a });
    S.t2 = [];
    for (var i = 0; i < 24; i++) for (var j = 0; j < 12; j++) S.t2.push({ r: el('rect', { x: 80 + i * 15.5, y: 104 + j * 15.5, width: 12, height: 12, rx: 2, fill: C.a, opacity: 0 }, g), k: (i + j) / 34 });
    S.n2a = el('g', {}, g);
    T(S.n2a, 480, 190, '4,858,119', { 'font-size': 36, 'font-weight': 700, fill: C.a });
    T(S.n2a, 480, 222, '82,341 × 59', { 'font-size': 17, fill: C.a });
    T(g, 80, 352, '客の数 ＋ 候補地の数', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    S.u2 = [];
    for (i = 0; i < 24; i++) S.u2.push(el('rect', { x: 80 + i * 15.5, y: 372, width: 12, height: 12, rx: 2, fill: C.b }, g));
    for (j = 0; j < 12; j++) S.u2.push(el('rect', { x: 80 + j * 15.5, y: 398, width: 12, height: 12, rx: 2, fill: C.b }, g));
    S.n2b = el('g', {}, g);
    T(S.n2b, 480, 396, '82,400', { 'font-size': 36, 'font-weight': 700, fill: C.b });
    T(S.n2b, 480, 428, '82,341 ＋ 59', { 'font-size': 17, fill: C.b });
    S.p2 = TZ.panel(g, PX + 40, 130, '変数の数', C.ink, [['ニューヨーク市の', 16], ['駐車場の問題', 16], null, ['上は従来の線形化で', 16, C.muted], ['加わる変数、下は', 16, C.muted], ['論文の定式化の変数', 16, C.muted]]);
    TZ.note(g, '論文の問題の大きさから計算。マス目は模式図');

    // ===== scene 3: the two cuts =====
    g = S.g[2];
    T(g, 60, 84, '凹性 → 接線（OA）', { 'font-size': 18, 'font-weight': 600, fill: C.b });
    T(g, 370, 84, '劣モジュラ性 → 増分（SC）', { 'font-size': 18, 'font-weight': 600, fill: C.b });
    el('path', { d: 'M60 390 H320 M60 390 V120 M370 390 H640 M370 390 V120', stroke: C.ink, 'stroke-width': 1.5, fill: 'none' }, g);
    var F = function (z) { return [60 + z * 50, 390 - 290 * z / (1 + z)]; }, pts = [];
    for (i = 0; i <= 50; i++) pts.push(F(i / 10).join(','));
    el('polyline', { points: pts.join(' '), fill: 'none', stroke: C.ink, 'stroke-width': 2.5 }, g);
    S.t3 = [0.5, 1.5, 3.5].map(function (p) {
      var q = el('g', {}, g), v = p / (1 + p), d = 1 / (1 + p) / (1 + p), z0 = Math.max(0, p - 1.4), z1 = Math.min(5, p + 1.4), Y = function (z) { return 390 - 290 * (v + d * (z - p)); };
      z1 = Math.min(z1, p + (0.92 - v) / d);
      el('line', { x1: 60 + z0 * 50, y1: Y(z0), x2: 60 + z1 * 50, y2: Y(z1), stroke: C.b, 'stroke-width': 2.4 }, q);
      el('circle', { cx: 60 + p * 50, cy: Y(p), r: 5.5, fill: C.b }, q);
      return q;
    });
    T(g, 190, 420, '魅力の合計', { 'font-size': 16, 'text-anchor': 'middle', fill: C.muted });
    // K = one shop (1/2). adding shop 2, shop 3: each at most 1/6
    var B3 = [[400, 0, 0.5, C.gray], [480, 0.5, 2 / 3, C.b], [560, 2 / 3, 5 / 6, C.b]];
    S.b3 = B3.map(function (b) {
      var q = el('g', {}, g);
      el('rect', { x: b[0], y: 390 - 290 * b[2], width: 60, height: 290 * (b[2] - b[1]), fill: b[3] }, q);
      return q;
    });
    S.d3 = el('g', {}, g);
    el('line', { x1: 560, x2: 640, y1: 390 - 290 * 0.75, y2: 390 - 290 * 0.75, stroke: C.ink, 'stroke-width': 2.5 }, S.d3);
    T(S.d3, 590, 390 - 290 * 0.75 + 66, '実際の割合', { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
    T(g, 430, 420, '店 1', { 'font-size': 16, 'text-anchor': 'middle', fill: C.muted });
    T(g, 510, 420, '＋店 2', { 'font-size': 16, 'text-anchor': 'middle', fill: C.muted });
    T(g, 590, 420, '＋店 3', { 'font-size': 16, 'text-anchor': 'middle', fill: C.muted });
    S.p3 = TZ.panel(g, PX, 140, '上からの不等式', C.b, [['整数の解が出るたびに', 16], ['破られた不等式を', 16], ['探して足す', 16], null, ['どちらが締まるかは', 16, C.muted], ['見る組によって違う', 16, C.muted]]);
    TZ.note(g, '模式図');

    // ===== scene 4: share of solved instances =====
    g = S.g[3];
    var X0 = 240, W = 340, FILL = ['#fff', '#A9C0F5', C.b];
    [['OA', 0], ['SC', 1], ['OA+SC', 2]].forEach(function (a) {
      el('rect', { x: X0 + a[1] * 100, y: 50, width: 16, height: 16, fill: FILL[a[1]], stroke: C.b, 'stroke-width': 1.5 }, g);
      T(g, X0 + a[1] * 100 + 24, 64, a[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    });
    S.r4 = [];
    RES.forEach(function (r, i) {
      var y = 88 + i * 104;
      T(g, X0 - 14, y + 46, r[0], { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'end', fill: C.ink });
      r[1].forEach(function (v, k) {
        var yy = y + k * 28, bar = el('rect', { x: X0, y: yy, width: 0, height: 22, fill: FILL[k], stroke: C.b, 'stroke-width': 1.5 }, g);
        var l = T(g, X0 + W * v / r[2] + 10, yy + 17, String(v), { 'font-size': 16, 'font-weight': k === 2 ? 700 : 500, fill: C.b });
        S.r4.push({ bar: bar, w: W * v / r[2], l: l, t0: 24.8 + i * 1.1 + k * 0.25 });
      });
    });
    S.p4 = TZ.panel(g, PX + 25, 150, '最適と確かめた数', C.ink, [['制限時間は1時間、', 15], ['P&amp;R-NYC は8時間', 15], null, ['SC は ORlib で遅く、', 15, C.muted], ['OA は HM14 で', 15, C.muted], ['解けない問題が残る', 15, C.muted]]);
    TZ.note(g, '論文の Table 1 と 3 の値を合計して作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['方法', '接線と増分の不等式'], ['得られるもの', '最適と確かめた組']],
      venue: 'EUROPEAN JOURNAL OF OPERATIONAL RESEARCH 2018', title: ['Outer approximation and submodular cuts', 'for maximum capture facility location problems', 'with random utilities'], tsize: 27,
      sub: 'ランダム効用のもとで需要の獲得を最大にする施設配置', authors: ['Ivana Ljubić, Eduardo Moreno'], url: 'doi.org/10.1016/j.ejor.2017.09.023'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1: weights of shops 1..3 enter one by one
    var w = [1, seg(t, 1, 1.8), seg(t, 2.6, 3.4), seg(t, 4.2, 5)], sum = w[0] + w[1] + w[2] + w[3], x = 80;
    S.c1.forEach(function (r, k) {
      var d = 510 * w[k] / sum;
      r.setAttribute('x', x); r.setAttribute('width', d);
      S.l1[k].setAttribute('transform', 'translate(' + (x + d / 2) + ' 0)');
      S.l1[k].setAttribute('opacity', d > 60 ? 1 : 0);
      x += d;
    });
    S.b1.forEach(function (q, k) { q.setAttribute('opacity', seg(t, 1.5 + k * 1.6, 2 + k * 1.6)); });
    S.p1.setAttribute('opacity', seg(t, 1.2, 2));
    // scene 2
    S.t2.forEach(function (r) { r.r.setAttribute('opacity', seg(t, 8.8 + r.k * 1.8, 9.2 + r.k * 1.8)); });
    S.n2a.setAttribute('opacity', seg(t, 10.6, 11.2));
    S.u2.forEach(function (r) { r.setAttribute('opacity', seg(t, 11.8, 12.4)); });
    S.n2b.setAttribute('opacity', seg(t, 12.3, 12.9));
    S.p2.setAttribute('opacity', seg(t, 9, 9.8));
    // scene 3
    S.t3.forEach(function (q, k) { q.setAttribute('opacity', seg(t, 16.8 + k * 0.6, 17.3 + k * 0.6)); });
    S.b3.forEach(function (q, k) { q.setAttribute('opacity', seg(t, 18.8 + k * 0.6, 19.3 + k * 0.6)); });
    S.d3.setAttribute('opacity', seg(t, 20.6, 21.2));
    S.p3.setAttribute('opacity', seg(t, 19, 19.8));
    // scene 4
    S.r4.forEach(function (r) { r.bar.setAttribute('width', r.w * H.ease(seg(t, r.t0, r.t0 + 0.8))); r.l.setAttribute('opacity', seg(t, r.t0 + 0.6, r.t0 + 1)); });
    S.p4.setAttribute('opacity', seg(t, 27, 27.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
