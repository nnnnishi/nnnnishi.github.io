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
// teaser-scenes.js — Kaya & Hashemi, Localized Distributional Robustness in Submodular Multi-Task Subset Selection.
// Unofficial explainer. Scenes 1-3 are toy examples (labelled 模式図); P* and G in scene 3 follow the paper's
// formulas (24) and (30) for the toy values F and Q. Scene 4 restates the comparisons written in the text of Sec. 6.1
// (the paper gives the results only as plots, so no numbers are shown).
// Colours: orange = reference weights Q taken as they are; blue = local robustness (worst weights near Q).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg, T = TZ.T;
  var CAPTIONS = [
    { ja: 'いくつものタスクに役立つ K 件を選ぶ。ふつうは<span class="A">基準の重み Q</span> で値を足し合わせる。', en: '' },
    { ja: '重みを信じ切ると、外れたときに弱い。最悪のタスクだけを見ると、今度は悲観的になりすぎる。', en: '' },
    { ja: '重みが<span class="B">基準の近くで最悪に動く</span>と考える。離れやすさは λ で決める。', en: '' },
    { ja: '衛星の選択では、基準の重みでの値をほぼ保ち、近くの最悪の重みに強くなった。', en: '' },
    { ja: '最悪の重みに備える問題が1つの劣モジュラ関数の最大化に変わり、貪欲法で解ける。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40], PX = 690;
  var Q = [0.5, 0.3, 0.2], F = [0.8, 0.5, 0.2];
  function worst(lam) {
    var w = Q.map(function (q, i) { return q * Math.exp(-F[i] / lam); }), s = w[0] + w[1] + w[2];
    return { P: w.map(function (v) { return v / s; }), G: -lam * Math.log(s) };
  }
  var ROWS = [
    ['基準の重みでの値', '高い', '同程度', '低い'],
    ['近くの最悪の重みでの値', '大きく劣る', '最も高い', 'わずかに劣る'],
    ['最悪のタスクの値', '劣る', '劣る', '最も高い'],
    ['計算時間', '短い', '同じ', '何倍も長い']
  ];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    function txt(g, x, y, s, a) { var e = el('text', a, g); e.setAttribute('x', x); e.setAttribute('y', y); e.textContent = s; return e; }

    // ===== scene 1 =====
    var g = S.g[0];
    T(g, 70, 90, 'タスク', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    T(g, 180, 90, '選んだ集合の値', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    T(g, 480, 90, '重み Q', { 'font-size': 16, 'font-weight': 600, fill: C.a });
    S.f1 = []; S.q1 = [];
    F.forEach(function (f, i) {
      var y = 125 + i * 100;
      T(g, 70, y + 32, 'タスク ' + (i + 1), { 'font-size': 16, fill: C.ink });
      S.f1.push(el('rect', { x: 180, y: y, width: 0, height: 48, rx: 4, fill: C.gray }, g));
      T(g, 192, y + 31, f.toFixed(1), { 'font-size': 16, fill: C.ink });
      S.q1.push(el('rect', { x: 480, y: y, width: 0, height: 48, rx: 4, fill: C.a }, g));
      T(g, 492, y + 31, Q[i].toFixed(1), { 'font-size': 16, 'font-weight': 600, fill: '#fff' });
    });
    S.s1 = T(g, 180, 460, '加重和 = 0.5×0.8 + 0.3×0.5 + 0.2×0.2 = 0.59', { 'font-size': 18, 'font-weight': 600, fill: C.a });
    S.p1 = TZ.panel(g, PX, 150, '基準の重み', C.a, [['タスクの重要度や頻度を', 15], ['表す分布', 15], null, ['これをそのまま使って', 15, C.muted], ['加重和を最大にする', 15, C.muted]]);
    TZ.note(g, '模式図（値は例）');

    // ===== scene 2 =====
    g = S.g[1];
    S.b2 = [['重みを信じ切る', '基準の重み Q の加重和', C.a, ['重みが値の低いタスクへ', 'ずれると、加重和は下がる'], '外れたときの備えがない'],
      ['最悪だけを見る', '最も低いタスクの値', C.muted, ['値の上がらないタスクが', '1つあると、それに縛られる'], 'ほかのタスクを犠牲にする']].map(function (b, i) {
      var q = el('g', {}, g), x = 70 + i * 440;
      el('rect', { x: x, y: 110, width: 380, height: 300, rx: 14, fill: '#fff', stroke: b[2], 'stroke-width': 2 }, q);
      T(q, x + 28, 158, b[0], { 'font-size': 22, 'font-weight': 650, fill: b[2] });
      T(q, x + 28, 196, '最大にするもの：' + b[1], { 'font-size': 15, fill: C.muted });
      T(q, x + 28, 262, b[3][0], { 'font-size': 18, fill: C.ink });
      T(q, x + 28, 292, b[3][1], { 'font-size': 18, fill: C.ink });
      T(q, x + 28, 366, '→ ' + b[4], { 'font-size': 18, 'font-weight': 650, fill: b[2] });
      return q;
    });
    TZ.note(g, '論文の背景をもとにした模式図');

    // ===== scene 3 =====
    g = S.g[2];
    T(g, 70, 84, 'タスクの重み（橙の枠 = 基準 Q、青 = 最悪の重み P*）', { 'font-size': 16, fill: C.muted });
    el('line', { x1: 90, x2: 600, y1: 400, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g);
    S.w3 = []; S.t3 = [];
    F.forEach(function (f, i) {
      var x = 130 + i * 165;
      S.w3.push(el('rect', { x: x, y: 400, width: 100, height: 0, rx: 3, fill: C.b }, g));
      el('rect', { x: x - 5, y: 400 - Q[i] * 270, width: 110, height: Q[i] * 270, fill: 'none', stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, g);
      S.t3.push(txt(g, x + 50, 390, '', { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' }));
      T(g, x + 50, 428, 'タスク ' + (i + 1), { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
      T(g, x + 50, 452, '値 ' + f.toFixed(1), { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    });
    T(g, PX, 130, '正則化の強さ', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    S.l3 = txt(g, PX, 178, '', { 'font-size': 28, 'font-weight': 650, fill: C.ink });
    S.G3 = txt(g, PX, 222, '', { 'font-size': 18, 'font-weight': 600, fill: C.b });
    TZ.panel(g, PX, 280, '', C.ink, [['λ が大きい：', 15, C.muted], ['基準の加重和 0.59 に近づく', 15], null, ['λ が小さい：', 15, C.muted], ['最悪のタスクの値 0.2 に', 15], ['近づく', 15]]);
    TZ.note(g, '模式図（例の値を論文の式に入れて計算）');

    // ===== scene 4 =====
    g = S.g[3];
    T(g, 70, 76, '衛星 240 機から 10 機を選ぶ（6つのタスク、λ = 0.1）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    el('rect', { x: 508, y: 100, width: 190, height: 350, rx: 12, fill: C.bsoft }, g);
    [['基準の重み', C.a, 405], ['論文の方法', C.b, 603], ['SATURATE', C.ink, 800]].forEach(function (h) {
      T(g, h[2], 134, h[0], { 'font-size': 17, 'font-weight': 650, fill: h[1], 'text-anchor': 'middle' });
    });
    S.r4 = ROWS.map(function (r, i) {
      var q = el('g', {}, g), y = 190 + i * 72;
      el('line', { x1: 70, x2: 890, y1: y - 38, y2: y - 38, stroke: C.gray, 'stroke-width': 1 }, q);
      T(q, 70, y + 4, r[0], { 'font-size': 16, fill: C.ink });
      [405, 603, 800].forEach(function (x, k) {
        T(q, x, y + 4, r[k + 1], { 'font-size': 17, 'font-weight': k === 1 ? 650 : 400, fill: k === 1 ? C.b : C.ink, 'text-anchor': 'middle' });
      });
      return q;
    });
    TZ.note(g, '論文 6.1 節の本文の記述から作成（図の数値は読み取っていない）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['解き方', '通常の貪欲法'], ['保証の対象', 'K 件の1つの集合の G']],
      venue: 'IEEE TRANSACTIONS ON SIGNAL PROCESSING 2024', title: ['Localized Distributional Robustness in', 'Submodular Multi-Task Subset Selection'], tsize: 30,
      sub: '劣モジュラなマルチタスク部分集合選択での局所的な分布頑健性', authors: ['Ege C. Kaya, Abolfazl Hashemi'], url: 'doi.org/10.1109/TSP.2024.3492165'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.f1.forEach(function (r, i) { r.setAttribute('width', F[i] * 270 * seg(t, 0.6 + i * 0.3, 1.4 + i * 0.3)); });
    S.q1.forEach(function (r, i) { r.setAttribute('width', Q[i] * 260 * seg(t, 2.2 + i * 0.3, 3 + i * 0.3)); });
    S.s1.setAttribute('opacity', seg(t, 4, 4.7)); S.p1.setAttribute('opacity', seg(t, 3.4, 4.2));
    S.b2.forEach(function (q, i) { q.setAttribute('opacity', seg(t, 8.7 + i * 2.4, 9.5 + i * 2.4)); });
    // λ sweeps from 10 down to 0.1 on a log scale
    var lam = Math.pow(10, 1 - 2 * H.clamp((t - 17.2) / 4.6)), r = worst(lam);
    S.w3.forEach(function (e, i) { var h = r.P[i] * 270; e.setAttribute('height', h); e.setAttribute('y', 400 - h); });
    S.t3.forEach(function (e, i) { e.textContent = r.P[i].toFixed(2); e.setAttribute('y', 400 - Math.max(r.P[i], Q[i]) * 270 - 12); });
    S.l3.textContent = 'λ = ' + (lam >= 1 ? lam.toFixed(1) : lam.toFixed(2));
    S.G3.textContent = 'G = ' + r.G.toFixed(2);
    S.r4.forEach(function (q, i) { q.setAttribute('opacity', seg(t, 24.8 + i * 1.1, 25.4 + i * 1.1)); });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
