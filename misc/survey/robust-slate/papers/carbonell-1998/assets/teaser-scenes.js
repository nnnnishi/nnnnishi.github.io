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
// teaser-scenes.js — Carbonell & Goldstein, The Use of MMR (SIGIR 1998). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図) with similarities chosen by the explainer; scene 3 runs the MMR rule on
// them. Scene 4 plots Table 1 (sentence precision). Colours: orange = relevance only / duplicate; blue = MMR.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">関連度だけで並べる</span>と、内容の重なる文書が上位に続くことがある。', en: '' },
    { ja: '<span class="B">MMR</span> は関連度から、すでに選んだ文書との最大の類似度を引く。', en: '' },
    { ja: '<span class="B">λ を下げる</span>と、重複した文書 A′ の順位が下がる。', en: '' },
    { ja: '1つの文書の要約では、λ を下げても文の適合率に統計的に有意な差はなかった。', en: '' },
    { ja: '関連度と新しさを混ぜる割合 λ は、利用者の目的に合わせて決める。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  // explainer's toy similarities: A, A', B, C
  var NAME = ['A', 'A′', 'B', 'C'], S1 = [0.9, 0.85, 0.6, 0.4];
  var S2 = [[1, 0.95, 0.2, 0.1], [0.95, 1, 0.2, 0.1], [0.2, 0.2, 1, 0.3], [0.1, 0.1, 0.3, 1]];
  function mmr(l) {
    var s = [], r = [0, 1, 2, 3];
    while (r.length) {
      var best = r.map(function (i) { return [l * S1[i] - (1 - l) * (s.length ? Math.max.apply(null, s.map(function (j) { return S2[i][j]; })) : 0), i]; })
        .sort(function (a, b) { return b[0] - a[0]; })[0][1];
      s.push(best); r.splice(r.indexOf(best), 1);
    }
    return s;
  }
  var STEPS = [1, 0.7, 0.3], ORD = STEPS.map(mmr);
  // scene 4: Table 1, column "TREC and CMU Relevant"
  var R4 = [['要約の長さ 10%', [0.78, 0.76, 0.74, 0.74]], ['要約の長さ 25%', [0.74, 0.73, 0.74, 0.60]]];
  var L4 = ['λ = 1', 'λ = 0.7', 'λ = 0.3', '冒頭の文'];

  function card(g, x, y, w, name, dup) {
    el('rect', { x: x, y: y, width: w, height: 74, rx: 10, fill: dup ? '#FCEBDF' : C.panel, stroke: dup ? C.a : C.gray, 'stroke-width': 1.8 }, g);
    T(g, x + 34, y + 46, name, { 'font-size': 23, 'font-weight': 650, fill: dup ? C.a : C.ink, 'text-anchor': 'middle' });
    [0, 1].forEach(function (k) { el('rect', { x: x + 74, y: y + 24 + k * 18, width: (w - 110) * (k ? 0.6 : 1), height: 8, rx: 4, fill: dup ? '#F0B895' : C.gray }, g); });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 64, '関連度の高い順', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.s1 = NAME.map(function (n, i) {
      var g = el('g', {}, g1), y = 84 + i * 96;
      T(g, 70, y + 44, (i + 1) + ' 件目', { 'font-size': 15, fill: C.muted });
      card(g, 140, y, 330, n, i === 1);
      T(g, 490, y + 44, '関連度 ' + S1[i].toFixed(2), { 'font-size': 16, fill: C.ink });
      return g;
    });
    S.p1 = TZ.panel(g1, PX, 170, '重複', C.a, [['A′ は A と', 16], ['ほぼ同じ内容だが、', 16], ['関連度が高いので', 16], ['2件目に来る', 16]]);
    TZ.note(g1, '模式図（関連度は解説者が置いた値）');

    // ===== scene 2: score of A' and B after A is selected, lambda = 0.7 =====
    var g2 = S.g[1];
    T(g2, 70, 64, 'A を選んだあとの点数（λ = 0.7）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.s2 = [1, 2].map(function (i, k) {
      var y = 100 + k * 190, plus = 0.7 * S1[i], minus = 0.3 * S2[i][0], u = 620, x0 = 140, o = {};
      T(g2, 84, y + 62, NAME[i], { 'font-size': 26, 'font-weight': 650, fill: i === 1 ? C.a : C.ink, 'text-anchor': 'middle' });
      o.p = el('rect', { x: x0, y: y, width: 0, height: 40, rx: 5, fill: C.gray }, g2); o.pw = plus * u;
      o.m = el('rect', { x: x0 + plus * u, y: y + 48, width: 0, height: 40, rx: 5, fill: '#9DB5F2' }, g2); o.x1 = x0 + plus * u; o.mw = minus * u;
      o.r = el('rect', { x: x0, y: y + 96, width: (plus - minus) * u, height: 40, rx: 5, fill: C.b }, g2);
      o.l1 = T(g2, x0 + 12, y + 26, 'λ × 関連度 = ' + plus.toFixed(3), { 'font-size': 15, fill: C.ink });
      o.l2 = i === 1 ? T(g2, x0 + (plus - minus) * u - 12, y + 74, '(1 − λ) × 類似度 = ' + minus.toFixed(3), { 'font-size': 15, fill: C.b, 'text-anchor': 'end' })
                     : T(g2, x0 + (plus - minus) * u - 12, y + 74, '(1 − λ) × 類似度 = ' + minus.toFixed(3), { 'font-size': 15, fill: C.b, 'text-anchor': 'end' });
      o.l3 = T(g2, x0 + 12, y + 122, '点数 ' + (plus - minus).toFixed(3), { 'font-size': 16, 'font-weight': 650, fill: '#fff' });
      return o;
    });
    S.p2 = TZ.panel(g2, PX, 170, 'MMR の点数', C.b, [['関連度は A′ のほうが', 16], ['高い', 16], null, ['A との類似度を引くと', 16], ['B が上回る', 16, C.ink, 600]]);
    TZ.note(g2, '模式図（類似度は解説者が置いた値）');

    // ===== scene 3 =====
    var g3 = S.g[2];
    S.lam = el('text', { x: 250, y: 60, 'font-size': 24, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' }, g3);
    [0, 1, 2, 3].forEach(function (i) { T(g3, 70, 84 + i * 96 + 44, (i + 1) + ' 件目', { 'font-size': 15, fill: C.muted }); });
    S.s3 = NAME.map(function (n, i) { var g = el('g', {}, g3); card(g, 0, 0, 330, n, i === 1); return g; });
    S.p3 = TZ.panel(g3, PX, 140, 'λ の役目', C.b, [['1 なら関連度だけの', 16], ['ふつうの順位', 16], null, ['0 に近いほど', 16], ['多様性を優先する', 16], null, ['最初は小さい λ で', 16], ['見渡し、次に大きい', 16], ['λ で絞る', 16]]);
    TZ.note(g3, '模式図（類似度は解説者が置いた値）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 56, '要約に選んだ文の適合率', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.r4 = [];
    R4.forEach(function (m, j) {
      var y0 = 84 + j * 205;
      T(g4, 70, y0 + 18, m[0], { 'font-size': 16, 'font-weight': 650, fill: C.ink });
      m[1].forEach(function (v, i) {
        var y = y0 + 32 + i * 36, w = v * 500, col = i === 0 ? C.a : i < 3 ? C.b : C.gray;
        T(g4, 146, y + 20, L4[i], { 'font-size': 15, fill: i === 0 ? C.a : i < 3 ? C.b : C.muted, 'text-anchor': 'end' });
        var b = el('rect', { x: 158, y: y, width: 0, height: 28, rx: 4, fill: col }, g4);
        var n = el('text', { x: 158 + w + 10, y: y + 20, 'font-size': 16, 'font-weight': 600, fill: C.ink }, g4); n.textContent = v.toFixed(2);
        S.r4.push({ b: b, n: n, w: w, a: 24.8 + j * 1.4 + i * 0.25 });
      });
    });
    S.p4 = TZ.panel(g4, PX, 160, '関連度の損失', C.b, [['50 記事の文を', 16], ['3人が判定', 16], null, ['論文は λ = 1、0.7、0.3', 16], ['の間に統計的に有意な', 16], ['差はないと述べる', 16]]);
    TZ.note(g4, '論文の Table 1（TREC と CMU の列）から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['MMR の点数', '関連度 − 重複'], ['λ の範囲', '1 = 関連度、0 = 多様性']],
      venue: 'SIGIR 1998', title: ['The Use of MMR, Diversity-Based Reranking', 'for Reordering Documents and', 'Producing Summaries'], tsize: 28,
      sub: '多様性にもとづく並べ替え基準 MMR の利用', authors: ['Jaime Carbonell, Jade Goldstein'], url: 'doi.org/10.1145/290941.291025'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 1.0 + i * 0.6, 1.5 + i * 0.6)); });
    S.p1.setAttribute('opacity', seg(t, 3.6, 4.3));
    S.s2.forEach(function (o, i) {
      var a = 8.8 + i * 1.8;
      o.p.setAttribute('width', o.pw * seg(t, a, a + 0.7)); o.l1.setAttribute('opacity', seg(t, a + 0.4, a + 0.8));
      var m = seg(t, a + 0.8, a + 1.4); o.m.setAttribute('width', o.mw * m); o.m.setAttribute('x', o.x1 - o.mw * m); o.l2.setAttribute('opacity', m);
      o.r.setAttribute('opacity', seg(t, a + 1.4, a + 1.9)); o.l3.setAttribute('opacity', seg(t, a + 1.4, a + 1.9));
    });
    S.p2.setAttribute('opacity', seg(t, 12.4, 13.1));
    var k1 = seg(t, 18.2, 19.0), k2 = seg(t, 20.2, 21.0);
    S.s3.forEach(function (g, i) {
      var p = ORD.map(function (o) { return o.indexOf(i); }), r = p[0] + (p[1] - p[0]) * k1 + (p[2] - p[1]) * k2;
      g.setAttribute('transform', 'translate(140,' + (84 + r * 96) + ')');
    });
    S.lam.textContent = 'λ = ' + (t < 18.6 ? '1' : t < 20.6 ? '0.7' : '0.3');
    S.p3.setAttribute('opacity', seg(t, 16.8, 17.6));
    S.r4.forEach(function (o) { o.b.setAttribute('width', o.w * seg(t, o.a, o.a + 0.7)); o.n.setAttribute('opacity', seg(t, o.a + 0.5, o.a + 0.8)); });
    S.p4.setAttribute('opacity', seg(t, 26.6, 27.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
