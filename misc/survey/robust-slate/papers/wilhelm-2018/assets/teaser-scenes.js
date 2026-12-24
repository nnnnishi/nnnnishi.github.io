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
// teaser-scenes.js — Wilhelm et al., Practical Diversified Recommendations on YouTube with DPPs (CIKM 2018).
// Unofficial explainer. Scenes 1 and 3 are schematics; scene 2 evaluates Eqs. 9-10 for a toy pair of candidates;
// scene 4 plots Table 1. Colours: orange = pointwise ranking and hand-made rules; blue = DPP.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">1本ごとの点数の順</span>に並べると、点数の近い似た動画が続きやすい。', en: '' },
    { ja: '<span class="B">DPP</span> は似た動画の値を下げるので、点数が少し低くても違う動画が2本目に選ばれる。', en: '' },
    { ja: 'フィードを<span class="B">窓</span>に区切り、窓ごとに似た動画が重ならないように選ぶ。', en: '' },
    { ja: '<span class="A">規則による3つの方法</span>は指標を下げ、<span class="B">DPP</span> だけが上げた。', en: '' },
    { ja: '点数と距離から動画の集合をまとめて評価し、多様化の強さは利用者の反応から学習する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  // scene 2 toy: q_A = 0.8; B: q = 0.7, D = 0.2; C: q = 0.6, D = 1; sigma = 0.5. Value = det(L_{A,x}) / L_AA.
  function val(q, D, a) { var s = a * Math.exp(-D / 0.5); return q * q * (1 - s * s); }
  // scene 4: Table 1
  var ROW = [['近すぎる動画を出さない', -0.05, '−0.05%'], ['続く数本の中で数を制限', -0.26, '−0.26%'], ['似た動画の点数を下げる', -0.41, '−0.41%'], ['DPP', 0.63, '+0.63%'], ['深層 DPP', 1.72, '+1.72%']];

  function tile(g, x, y, w, h, s) {
    var hot = s === 'バスケ', q = el('g', {}, g);
    el('rect', { x: x, y: y, width: w, height: h, rx: 7, fill: hot ? C.a : C.panel, stroke: hot ? C.a : C.gray, 'stroke-width': 1.5 }, q);
    T(q, x + w / 2, y + h / 2 + 6, s, { 'font-size': 16, 'font-weight': 600, fill: hot ? '#fff' : C.ink, 'text-anchor': 'middle' });
    return q;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 62, '1本ごとの点数', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.l1 = [['バスケ', 0.80], ['バスケ', 0.78], ['バスケ', 0.76], ['料理', 0.70], ['音楽', 0.66]].map(function (r, i) {
      var g = el('g', {}, g1), y = 84 + i * 80, hot = i < 3;
      T(g, 70, y + 36, (i + 1) + ' 番目', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      el('rect', { x: 145, y: y, width: r[1] * 520, height: 56, rx: 6, fill: hot ? C.a : C.gray }, g);
      T(g, 165, y + 35, r[0], { 'font-size': 17, 'font-weight': 600, fill: hot ? '#fff' : C.ink });
      T(g, 145 + r[1] * 520 + 12, y + 35, r[1].toFixed(2), { 'font-size': 17, 'font-weight': 600, fill: hot ? C.a : C.muted });
      return g;
    });
    S.p1 = TZ.panel(g1, PX, 190, '点数の順', C.a, [['点数は1本ずつつけるので、', 16], ['ほかに何を並べたかを', 16], ['見ていない', 16], null, ['似た動画は点数も近く、', 16], ['続けて並びやすい', 16]]);
    TZ.note(g1, '模式図（点数は解説者が置いた）');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 70, 62, '動画 A の次に選ぶときの値', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.b2 = [['候補 B：点数 0.7、A に似ている', 0.7, 0.2, 112], ['候補 C：点数 0.6、A に似ていない', 0.6, 1, 222]].map(function (r) {
      T(g2, 70, r[3], r[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      el('rect', { x: 70, y: r[3] + 14, width: 480, height: 46, rx: 5, fill: C.panel }, g2);
      var b = el('rect', { x: 70, y: r[3] + 14, width: 0, height: 46, rx: 5, fill: C.gray }, g2);
      var n = el('text', { x: 566, y: r[3] + 44, 'font-size': 19, 'font-weight': 650, fill: C.ink }, g2);
      return { b: b, n: n, q: r[1], D: r[2] };
    });
    T(g2, 70, 344, '似た動画を避ける強さ α', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('line', { x1: 80, x2: 540, y1: 384, y2: 384, stroke: C.gray, 'stroke-width': 6, 'stroke-linecap': 'round' }, g2);
    ['0', '0.5', '1'].forEach(function (v, i) { T(g2, 80 + i * 230, 418, v, { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' }); });
    S.k2 = el('circle', { cx: 80, cy: 384, r: 13, fill: C.b }, g2);
    S.t2a = T(g2, 70, 472, '選ばれるのは B（点数の高いほう）', { 'font-size': 20, 'font-weight': 650, fill: C.a });
    S.t2b = T(g2, 70, 472, '選ばれるのは C（似ていないほう）', { 'font-size': 20, 'font-weight': 650, fill: C.b });
    S.p2 = TZ.panel(g2, PX, 150, '2本の行列式', C.b, [['点数の積から', 16], ['似ている分を引いた値', 16], null, ['集合の確率は', 16], ['この値に比例する', 16], null, ['α = 0 なら', 16], ['点数の順と同じ', 16]]);
    TZ.note(g2, '模式図（値は解説者が置き、論文の式 (9)、(10) で計算）');

    // ===== scene 3 =====
    var g3 = S.g[2];
    T(g3, 70, 62, '点数の順', { 'font-size': 16, 'font-weight': 600, fill: C.a });
    T(g3, 250, 62, 'DPP で並べ替えたフィード', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    ['バスケ', 'バスケ', 'バスケ', '料理', 'バスケ', '音楽', '音楽', '料理', '旅行', '音楽', '旅行', '料理'].forEach(function (s, i) { tile(g3, 70, 78 + i * 35, 96, 30, s); });
    S.w3 = [['バスケ', '料理', '音楽', '旅行'], ['バスケ', '音楽', '料理', '旅行'], ['バスケ', '音楽', '料理', 'バスケ']].map(function (r, j) {
      var y = 84 + j * 138, f = el('g', {}, g3);
      el('rect', { x: 250, y: y, width: 392, height: 112, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, f);
      T(f, 266, y + 28, '窓 ' + (j + 1), { 'font-size': 16, 'font-weight': 650, fill: C.b });
      return { f: f, q: r.map(function (s, i) { return tile(g3, 266 + i * 92, y + 44, 84, 52, s); }) };
    });
    S.p3 = TZ.panel(g3, PX, 150, '窓ごとに k 本ずつ選ぶ', C.b, [['行列式が最も大きくなる', 16], ['動画を1本ずつ加える', 16], null, ['窓が別なら、', 16], ['似た動画がまた出てもよい', 16], null, ['論文では、数百本に対して', 16], ['k は十数本', 16]]);
    TZ.note(g3, '模式図（k = 4 の例）');

    // ===== scene 4 =====
    var g4 = S.g[3], X = function (v) { return 380 + v * 140; };
    T(g4, 70, 56, 'ホームから始まった長いセッションの指標の変化', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.r4 = ROW.map(function (r, i) {
      var y = 88 + i * 78, neg = r[1] < 0, col = neg ? C.a : C.b;
      T(g4, 70, y + 32, r[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      var b = el('rect', { x: X(0), y: y, width: 0, height: 50, fill: col }, g4);
      var n = T(g4, neg ? X(0) + 12 : X(r[1]) + 12, y + 33, r[2], { 'font-size': 18, 'font-weight': 650, fill: col });
      return { b: b, n: n, v: r[1] };
    });
    el('line', { x1: X(0), x2: X(0), y1: 78, y2: 462, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    T(g4, X(0), 486, '0', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.p4 = TZ.panel(g4, PX + 40, 130, '', C.b, [['約1週間の', 16], ['オンライン実験', 16], null, ['導入されたのは DPP。', 16], ['深層 DPP は追加の', 16], ['調整が必要で未導入', 16]]);
    TZ.note(g4, '論文の Table 1 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['1本ごとの点数', '前の段の予測をそのまま使う'], ['2本ずつの距離', '動画の内容から計算する']],
      venue: 'CIKM 2018', title: ['Practical Diversified Recommendations on YouTube', 'with Determinantal Point Processes'], tsize: 29,
      sub: '行列式点過程による YouTube での実用的な推薦の多様化', authors: ['Mark Wilhelm, Ajith Ramanathan, Alexander Bonomo,', 'Sagar Jain, Ed H. Chi, Jennifer Gillenwater'], url: 'doi.org/10.1145/3269206.3272018'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.l1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.8 + i * 0.4, 1.3 + i * 0.4)); });
    S.p1.setAttribute('opacity', seg(t, 3.4, 4.2));
    var a = seg(t, 10.4, 13.2), v = S.b2.map(function (r) { return val(r.q, r.D, a); }), win = v[0] >= v[1] ? 0 : 1;
    S.b2.forEach(function (r, i) {
      r.b.setAttribute('width', v[i] / 0.52 * 480 * seg(t, 8.6, 9.4));
      r.b.setAttribute('fill', i === win ? (win ? C.b : C.a) : C.gray);
      r.n.textContent = v[i].toFixed(2);
    });
    S.k2.setAttribute('cx', 80 + a * 460);
    S.t2a.setAttribute('opacity', win ? 0 : 1); S.t2b.setAttribute('opacity', win ? 1 : 0);
    S.p2.setAttribute('opacity', seg(t, 9.0, 9.8));
    S.w3.forEach(function (w, j) {
      var s = 17.0 + j * 1.5;
      w.f.setAttribute('opacity', seg(t, s, s + 0.4));
      w.q.forEach(function (q, i) { q.setAttribute('opacity', seg(t, s + 0.3 + i * 0.25, s + 0.6 + i * 0.25)); });
    });
    S.p3.setAttribute('opacity', seg(t, 17.4, 18.2));
    S.r4.forEach(function (r, i) {
      var k = seg(t, 24.8 + i * 0.7, 25.6 + i * 0.7), w = Math.abs(r.v) * 140 * k;
      r.b.setAttribute('width', w); r.b.setAttribute('x', r.v < 0 ? 380 - w : 380);
      r.n.setAttribute('opacity', seg(t, 25.4 + i * 0.7, 25.8 + i * 0.7));
    });
    S.p4.setAttribute('opacity', seg(t, 28.6, 29.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
