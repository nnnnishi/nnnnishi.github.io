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
// teaser-scenes.js — MacAvaney et al., IntenT5: Search Result Diversification using Causal Language Models
// (arXiv 2021). Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図) built from the paper's "penguins"
// example (Figure 1, Figure 4, Table 6). Scene 4 plots alpha-nDCG@20 of Table 4 (ColBERT + PM2).
// Colours: orange = Google suggestions (interaction data); blue = IntenT5; grey = no diversification.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '「penguins」の検索結果は動物の話ばかりになり、ホッケーのチームを探す人には役立たない。', en: '' },
    { ja: '<span class="B">IntenT5</span> は検索語の続きを予測して、意図の候補を作る。クリックなどの記録は学習に使わない。', en: '' },
    { ja: '候補の幅を広げるため、<span class="B">次に続く語をまとめて学ぶ</span>方法も試した。', en: '' },
    { ja: 'ColBERT と PM2 では、多面的な検索語で多様性が上がり、意味が複数ある検索語では上がらなかった。', en: '' },
    { ja: '意図の候補は言語モデルで作り、リストの選び方は既存の方法に任せる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  function box(g, x, y, w, h, s, col, soft, size, weight) {
    var q = el('g', {}, g);
    el('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: soft, stroke: col, 'stroke-width': 1.8 }, q);
    T(q, x + w / 2, y + h / 2 + 6, s, { 'font-size': size || 18, 'font-weight': weight || 600, fill: C.ink, 'text-anchor': 'middle' });
    return q;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    box(g1, 70, 220, 150, 70, 'penguins', C.ink, C.panel, 21, 650);
    el('path', { d: 'M230 255H280M269 246L281 255L269 264', stroke: C.muted, 'stroke-width': 2.4, fill: 'none' }, g1);
    S.r1 = [0, 1, 2, 3, 4].map(function (i) {
      var y = 60 + i * 62, q = el('g', {}, g1);
      T(q, 336, y + 32, (i + 1) + ' 位', { 'font-size': 16, fill: C.muted, 'text-anchor': 'end' });
      box(q, 350, y, 270, 48, '動物のペンギン', C.gray, C.panel, 17);
      return q;
    });
    S.h1 = el('g', {}, g1);
    T(S.h1, 485, 396, '⋮', { 'font-size': 26, fill: C.muted, 'text-anchor': 'middle' });
    T(S.h1, 336, 446, '158 位', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'end' });
    box(S.h1, 350, 414, 270, 48, 'ホッケーのチーム', C.b, C.bsoft, 17);
    S.p1 = TZ.panel(g1, PX, 150, '優勢な意味に偏る', C.ink, [['言語モデルの monoT5 で', 16], ['並べた例。', 16], null, ['ホッケーのチームの', 16], ['文書が最初に出るのは', 16], ['158 位だった', 16]]);
    TZ.note(g1, '模式図（論文の Figure 1 の例をもとに作図）');

    // ===== scene 2 =====
    var g2 = S.g[1];
    box(g2, 70, 220, 140, 70, 'penguins', C.ink, C.panel, 20, 650);
    el('path', { d: 'M218 255H252M242 247L253 255L242 263', stroke: C.muted, 'stroke-width': 2.4, fill: 'none' }, g2);
    var m = el('g', {}, g2);
    el('rect', { x: 260, y: 200, width: 140, height: 110, rx: 14, fill: C.b }, m);
    T(m, 330, 250, 'IntenT5', { 'font-size': 21, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' });
    T(m, 330, 278, '続きを予測', { 'font-size': 15, fill: '#fff', 'text-anchor': 'middle' });
    S.i2 = ['wikipedia', 'tickets', 'population', 'schedule', 'website'].map(function (s, i) {
      var q = el('g', {}, g2), y = 72 + i * 76;
      el('line', { x1: 402, y1: 255, x2: 468, y2: y + 27, stroke: C.b, 'stroke-width': 2 }, q);
      box(q, 470, y, 160, 54, s, C.b, C.bsoft, 18);
      return q;
    });
    S.p2 = TZ.panel(g2, PX, 140, '学習に使うもの', C.b, [['検索語の文字列だけ', 16, C.ink, 600], ['（ORCAS の 1,040 万件）', 16], null, ['候補は、動物とチームの', 16], ['両方の意味にまたがる', 16]]);
    TZ.note(g2, '模式図（候補は論文の Table 6、DCLM と RS を加えた場合）');

    // ===== scene 3 =====
    var g3 = S.g[2], W = ['adaptation', 'animal', 'wikipedia'];
    T(g3, 70, 74, 'ふつうの学習', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    T(g3, 390, 74, 'DCLM', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    el('line', { x1: 350, y1: 60, x2: 350, y2: 460, stroke: C.hair, 'stroke-width': 1.6 }, g3);
    function tree(x0, x1, w1, col, soft) {
      return { root: box(g3, x0, 236, 100, 50, 'penguins', C.ink, C.panel, 16), leaf: W.map(function (s, i) {
        var y = 110 + i * 126, q = el('g', {}, g3);
        el('line', { x1: x0 + 100, y1: 261, x2: x1, y2: y + 25, stroke: col, 'stroke-width': 2.6 }, q);
        box(q, x1, y, w1, 50, s, col, soft, 16);
        return q;
      }) };
    }
    S.l3 = tree(70, 212, 116, C.muted, C.panel).leaf;
    S.r3 = tree(390, 532, 116, C.b, C.bsoft).leaf;
    S.p3 = TZ.panel(g3, PX, 140, '続く語の学び方', C.b, [['左：検索語を1つずつ', 16], ['見て、次の1語を当てる', 16], null, ['右：続く語をすべて、', 16, C.b], ['等しい確率で出すよう', 16, C.b], ['に学習する', 16, C.b]]);
    TZ.note(g3, '模式図（語の例は論文の Figure 4 から）');

    // ===== scene 4 =====
    var g4 = S.g[3], vx = function (v) { return 170 + (v - 0.3) / 0.4 * 420; };
    T(g4, 70, 56, 'α-nDCG@20（ColBERT + PM2）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    [0.3, 0.4, 0.5, 0.6, 0.7].forEach(function (v) {
      el('line', { x1: vx(v), y1: 80, x2: vx(v), y2: 446, stroke: C.hair, 'stroke-width': 1.4 }, g4);
      T(g4, vx(v), 470, v.toFixed(1), { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    });
    S.r4 = [];
    [['多面的', 0.4237, 0.4558, 0.4629], ['あいまい', 0.3267, 0.3198, 0.3246], ['意図が明確', 0.5655, 0.6268, 0.6848]].forEach(function (r, j) {
      var y0 = 108 + j * 122;
      T(g4, 156, y0 + 38, r[0], { 'font-size': 17, 'font-weight': 650, fill: C.ink, 'text-anchor': 'end' });
      [C.muted, C.a, C.b].forEach(function (c, i) {
        var q = el('g', {}, g4), y = y0 + i * 32;
        el('circle', { cx: vx(r[i + 1]), cy: y, r: 9, fill: c }, q);
        var n = el('text', { x: vx(r[i + 1]) + 16, y: y + 6, 'font-size': 16, 'font-weight': i === 2 ? 650 : 400, fill: c, stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke' }, q); n.textContent = r[i + 1].toFixed(4);
        S.r4.push({ q: q, t0: 24.8 + j * 1.2 + i * 0.35 });
      });
    });
    S.p4 = TZ.panel(g4, PX, 140, '検索語の種類で違う', C.ink, [['灰色：多様化なし', 16, C.muted, 600], ['オレンジ：Google の候補', 16, C.a, 600], ['青：IntenT5', 16, C.b, 600], null, ['あいまいな検索語は', 16], ['62 個と少ない', 16]]);
    TZ.note(g4, '論文の Table 4 から作図（横軸は 0.3 から）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['意図の候補', '検索語だけで学んだ T5 が作る'], ['ColBERT + PM2 の α-nDCG@20', '0.4271 → 0.4711']],
      venue: 'arXiv 2021', title: ['IntenT5: Search Result Diversification', 'using Causal Language Models'], tsize: 30,
      sub: '言語モデルを使った検索結果の多様化',
      authors: ['Sean MacAvaney, Craig Macdonald,', 'Roderick Murray-Smith, Iadh Ounis'], url: 'arxiv.org/abs/2108.04026'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.r1.forEach(function (q, i) { q.setAttribute('opacity', seg(t, 1.0 + i * 0.4, 1.5 + i * 0.4)); });
    S.h1.setAttribute('opacity', seg(t, 3.6, 4.4)); S.p1.setAttribute('opacity', seg(t, 4, 4.8));
    S.i2.forEach(function (q, i) { q.setAttribute('opacity', seg(t, 9.6 + i * 0.45, 10.1 + i * 0.45)); });
    S.p2.setAttribute('opacity', seg(t, 11.4, 12.2));
    // scene 3: left lights one continuation at a time, right lights all of them together
    var k = Math.floor((t - 17) / 0.9);
    S.l3.forEach(function (q, i) { q.setAttribute('opacity', t < 17 ? 0.25 : (k % 3 === i ? 1 : 0.25)); });
    S.r3.forEach(function (q) { q.setAttribute('opacity', 0.25 + 0.75 * seg(t, 19, 19.8)); });
    S.p3.setAttribute('opacity', seg(t, 17.4, 18.2));
    S.r4.forEach(function (o) { o.q.setAttribute('opacity', seg(t, o.t0, o.t0 + 0.5)); });
    S.p4.setAttribute('opacity', seg(t, 25, 25.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
