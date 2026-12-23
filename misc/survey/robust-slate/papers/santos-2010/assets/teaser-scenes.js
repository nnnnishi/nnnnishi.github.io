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
// teaser-scenes.js — Santos, Macdonald & Ounis, Exploiting Query Reformulations for Web Search Result
// Diversification (WWW 2010). Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図); scene 3 uses
// probabilities chosen by the explainer and the score of Equation (5). Scene 4 plots alpha-NDCG@10 of Table 2.
// Colours: orange = implicit diversification (document-document comparison); blue = xQuAD.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">文書どうしを比べる多様化</span>は、似た文書なら同じ側面を扱うと仮定して順位を下げる。', en: '' },
    { ja: '<span class="B">xQuAD</span> は検索語の側面を、言い換えから得た副検索語の集合で表す。', en: '' },
    { ja: '選んだ文書で満たされた副検索語の重みを下げながら、<span class="B">点数が最大の文書を1件ずつ選ぶ</span>。', en: '' },
    { ja: '評価用の小話題を側面にすると、3つの検索モデルのどれでも <span class="B">xQuAD</span> の α-NDCG@10 が最も高かった。', en: '' },
    { ja: '関連度と、まだ満たされていない側面への応え方を混ぜて、結果のリストを作る。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  // scene 3 (explainer's numbers): lambda = 0.6, importance 1/3 each
  var ASP = ['言語', 'コーヒー', '島'];
  var DOC = [['d₁', 0, 0.9, 0.8], ['d₂', 0, 0.7, 0.7], ['d₃', 1, 0.6, 0.7], ['d₄', 2, 0.5, 0.6]];
  var ORDER = [0, 2, 3], LAM = 0.6;
  var NOV = [[1, 1, 1]], SC = [];
  for (var r = 0; r < 4; r++) {
    SC.push(DOC.map(function (d) { return (1 - LAM) * d[2] + LAM / 3 * d[3] * NOV[r][d[1]]; }));
    if (r < 3) { var n = NOV[r].slice(), p = DOC[ORDER[r]]; n[p[1]] *= 1 - p[3]; NOV.push(n); }
  }
  // scene 4: Table 2, alpha-NDCG@10
  var M = ['元の並び', 'MMR', 'Q-Filter', 'IA-Select', 'xQuAD'];
  var R4 = [['BM25', [0.186, 0.150, 0.186, 0.119, 0.227]], ['DPH', [0.212, 0.211, 0.212, 0.157, 0.243]], ['LM', [0.096, 0.096, 0.095, 0.086, 0.104]]];

  function doc(g, x, y, w, h, l1, l2, col, soft) {
    el('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: soft, stroke: col, 'stroke-width': 1.8 }, g);
    T(g, x + w / 2, y + h / 2 - 6, l1, { 'font-size': 20, 'font-weight': 650, fill: col, 'text-anchor': 'middle' });
    T(g, x + w / 2, y + h / 2 + 20, l2, { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 70, '選んだ文書', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    T(g1, 440, 70, '次の候補', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    [0, 1, 2].forEach(function (i) { doc(g1, 70, 90 + i * 130, 170, 100, '文書 ' + (i + 1), '選択済み', C.muted, C.panel); });
    doc(g1, 440, 220, 170, 100, '候補', '順位を決めたい', C.a, '#FCEBDF');
    S.s1 = [0, 1, 2].map(function (i) {
      var g = el('g', {}, g1), y = 140 + i * 130;
      el('line', { x1: 246, y1: y, x2: 434, y2: 270, stroke: C.a, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, g);
      return g;
    });
    S.l1 = T(g1, 340, 120, '1件ずつ比べる', { 'font-size': 16, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 170, '暗黙的な多様化', C.a, [['文書の中身を直接', 16], ['比べるので、計算の', 16], ['負担が大きい', 16], null, ['検索語の側面は', 16], ['モデルに入っていない', 16]]);
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    el('rect', { x: 70, y: 220, width: 150, height: 84, rx: 12, fill: C.panel, stroke: C.ink, 'stroke-width': 1.8 }, g2);
    T(g2, 145, 256, 'java', { 'font-size': 24, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g2, 145, 284, '元の検索語', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.s2 = [['java プログラミング', '言語'], ['java コーヒー', 'コーヒー'], ['java 島 観光', '島']].map(function (q, i) {
      var g = el('g', {}, g2), y = 100 + i * 125;
      el('line', { x1: 224, y1: 262, x2: 346, y2: y + 38, stroke: C.b, 'stroke-width': 2.2 }, g);
      el('rect', { x: 350, y: y, width: 270, height: 76, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, g);
      T(g, 485, y + 33, q[0], { 'font-size': 19, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
      T(g, 485, y + 59, '側面：' + q[1], { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      return g;
    });
    S.p2 = TZ.panel(g2, PX, 160, '副検索語', C.b, [['検索エンジンの', 16], ['関連検索や入力候補を', 16], ['側面の代わりに使う', 16], null, ['副検索語ごとに', 16], ['重要度と、文書の', 16], ['関連度を推定する', 16]]);
    TZ.note(g2, '模式図（副検索語は解説者が作った例）');

    // ===== scene 3 =====
    var g3 = S.g[2];
    T(g3, 70, 52, 'まだ満たされていない確率（新しさ）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.n3 = ASP.map(function (a, i) {
      var y = 68 + i * 40;
      T(g3, 70, y + 21, a, { 'font-size': 15, fill: C.ink });
      el('rect', { x: 160, y: y, width: 400, height: 28, rx: 5, fill: C.panel }, g3);
      return { b: el('rect', { x: 160, y: y, width: 400, height: 28, rx: 5, fill: '#9DB5F2' }, g3), n: el('text', { x: 574, y: y + 20, 'font-size': 16, 'font-weight': 600, fill: C.b }, g3) };
    });
    T(g3, 70, 228, '文書の点数', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.d3 = DOC.map(function (d, i) {
      var y = 246 + i * 60, o = {};
      T(g3, 70, y + 27, d[0] + ' ' + ASP[d[1]], { 'font-size': 15, fill: C.ink });
      el('rect', { x: 160, y: y, width: 400, height: 40, rx: 6, fill: C.panel }, g3);
      o.b = el('rect', { x: 160, y: y, width: 0, height: 40, rx: 6, fill: C.gray }, g3);
      o.n = el('text', { x: 574, y: y + 27, 'font-size': 16, 'font-weight': 600, fill: C.ink }, g3);
      o.k = T(g3, 176, y + 26, (ORDER.indexOf(i) + 1) + ' 件目に選択', { 'font-size': 15, 'font-weight': 600, fill: '#fff' });
      return o;
    });
    S.p3 = TZ.panel(g3, PX, 140, 'xQuAD の点数', C.b, [['関連度と、副検索語への', 16], ['応え方 × 新しさを', 16], ['λ で混ぜる', 16], null, ['d₁ を選ぶと「言語」の', 16], ['新しさが下がり、', 16], ['d₂ が後回しになる', 16, C.ink, 600]]);
    TZ.note(g3, '模式図（確率は解説者が置いた値、λ = 0.6）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 40, 'α-NDCG@10（論文の Table 2）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.r4 = [];
    R4.forEach(function (m, j) {
      var y0 = 62 + j * 152;
      T(g4, 70, y0 + 74, m[0], { 'font-size': 18, 'font-weight': 650, fill: C.ink });
      m[1].forEach(function (v, i) {
        var y = y0 + i * 27, last = i === 4, col = last ? C.b : i === 1 ? C.a : C.gray;
        T(g4, 236, y + 16, M[i], { 'font-size': 14, fill: last ? C.b : i === 1 ? C.a : C.muted, 'font-weight': last ? 650 : 400, 'text-anchor': 'end' });
        var b = el('rect', { x: 246, y: y, width: 0, height: 21, rx: 3, fill: col }, g4);
        var n = el('text', { x: 246 + v * 1450 + 8, y: y + 16, 'font-size': 14, 'font-weight': last ? 650 : 400, fill: last ? C.b : C.ink }, g4);
        n.textContent = v.toFixed(3);
        S.r4.push({ b: b, n: n, w: v * 1450, i: i, j: j });
      });
    });
    S.p4 = TZ.panel(g4, PX, 160, 'TREC 2009', C.b, [['50 の検索語', 16], ['上位 1,000 件を', 16], ['並べ替え', 16], null, ['側面には、評価者が', 16], ['決めた小話題を使用', 16]]);
    TZ.note(g4, '論文の Table 2 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['混ぜるもの', '関連度と、側面の新しさ'], ['BM25 の α-NDCG@5', '0.159 → 0.208']],
      venue: 'WWW 2010', title: ['Exploiting Query Reformulations for', 'Web Search Result Diversification'], tsize: 30,
      sub: '検索語の言い換えを利用したウェブ検索結果の多様化', authors: ['Rodrygo L. T. Santos, Craig Macdonald, Iadh Ounis'], url: 'doi.org/10.1145/1772690.1772780'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 1.4 + i * 0.8, 2.0 + i * 0.8)); });
    S.l1.setAttribute('opacity', seg(t, 1.4, 2.0));
    S.p1.setAttribute('opacity', seg(t, 3.6, 4.3));
    S.s2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 9.0 + i * 0.8, 9.6 + i * 0.8)); });
    S.p2.setAttribute('opacity', seg(t, 11.2, 11.9));
    // scene 3: three picks, one every 1.7 s
    var k = [0, 1, 2].map(function (i) { return seg(t, 18.0 + i * 1.6, 18.5 + i * 1.6); });
    function at(A, i) { var v = A[0][i]; for (var r = 0; r < 3; r++) v += (A[r + 1][i] - A[r][i]) * k[r]; return v; }
    S.n3.forEach(function (o, i) { var v = at(NOV, i); o.b.setAttribute('width', 400 * v); o.n.textContent = v.toFixed(2); });
    S.d3.forEach(function (o, i) {
      var q = ORDER.indexOf(i), kk = q < 0 ? 0 : k[q];
      // a selected document keeps the score it was selected with
      var v = SC[0][i], stop = q < 0 ? 3 : q;
      for (var r = 0; r < stop; r++) v += (SC[r + 1][i] - SC[r][i]) * k[r];
      o.b.setAttribute('width', v / 0.55 * 400 * seg(t, 16.5, 17.3));
      o.b.setAttribute('fill', H.mix(C.gray, C.b, kk));
      o.n.textContent = v.toFixed(2);
      o.k.setAttribute('opacity', kk);
    });
    S.p3.setAttribute('opacity', seg(t, 17.0, 17.8));
    S.r4.forEach(function (o) {
      var a = 24.7 + o.j * 0.9 + o.i * 0.15;
      o.b.setAttribute('width', o.w * seg(t, a, a + 0.8));
      o.n.setAttribute('opacity', seg(t, a + 0.6, a + 0.9));
    });
    S.p4.setAttribute('opacity', seg(t, 25.0, 25.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
