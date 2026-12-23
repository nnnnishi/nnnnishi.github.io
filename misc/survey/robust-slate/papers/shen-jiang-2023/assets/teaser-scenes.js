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
// teaser-scenes.js — Shen, Jiang, Chance-constrained set covering with Wasserstein ambiguity.
// Unofficial explainer. Scenes 1-3 are schematics with made-up samples (labelled 模式図).
// Scene 4: instances not solved within 3,600 s, summed by the explainer from the counts in parentheses in
// Tables 2-4 (arXiv v2). Colours: orange = plug-in sample model / fragile samples; blue = the paper.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg, T = TZ.T;
  var CAPTIONS = [
    { ja: '施設が地域を覆えるかどうかは、災害のたびに変わる。全部の地域を高い確率で覆う、安い組を選びたい。', en: '' },
    { ja: '<span class="A">標本の分布をそのまま信じる</span>と、余裕のない組でも合格になる。', en: '' },
    { ja: '<span class="B">あと何本失うと覆えなくなるか</span>を標本ごとに数え、余裕の小さい標本で条件を課す。', en: '' },
    { ja: '2種類の不等式を足すと、1時間で解けない問題は 480 問中 144 問から 85 問に減った。', en: '' },
    { ja: '近くの分布のどれが真でも高い確率で全部を覆う、費用が最小の組を厳密に求める。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40], PX = 690;
  var FX = [110, 270, 430, 590], RX = [150, 350, 550];
  var LK = [[0, 0], [0, 1], [1, 0], [2, 1], [2, 2], [3, 1], [3, 2]], SEL = [0, 2];
  // links that are cut in each made-up sample (indices into LK)
  var CUT = [[2, 5], [1, 6], [0, 5]];
  var GA = [0, 0, 1, 1, 1, 2, 2, 3, 3, 3], GB = [1, 1, 1, 2, 2, 2, 2, 3, 3, 3];
  var RES = [['書き直しだけ', 144, C.muted], ['＋標本の中の不等式', 119, C.b], ['＋標本の間の不等式', 85, C.b]];

  function bars(g, G) {
    var o = [];
    el('line', { x1: 60, x2: 640, y1: 400, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g);
    G.forEach(function (v, i) {
      var h = v ? v * 78 : 4, x = 72 + i * 57;
      o.push(el('rect', { x: x, y: 400 - h, width: 42, height: h, rx: 3, fill: C.gray }, g));
      T(g, x + 21, 400 - h - 10, String(v), { 'font-size': 18, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    });
    T(g, 350, 432, '10個の標本（余裕の小さい順）', { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' });
    T(g, 60, 80, 'あと何本失うと覆えなくなるか', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    return o;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g = S.g[0];
    S.lab = [0, 1, 2].map(function (i) { return T(g, 350, 60, '標本 ' + (i + 1), { 'font-size': 20, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }); });
    S.lk = LK.map(function (k) { return el('line', { x1: FX[k[0]], y1: 168, x2: RX[k[1]], y2: 336, stroke: C.gray, 'stroke-width': 3 }, g); });
    FX.forEach(function (x, i) {
      var on = SEL.indexOf(i) >= 0;
      el('rect', { x: x - 48, y: 122, width: 96, height: 46, rx: 8, fill: on ? C.b : '#fff', stroke: on ? C.b : C.gray, 'stroke-width': 2 }, g);
      T(g, x, 151, '施設 ' + (i + 1), { 'font-size': 17, 'font-weight': 600, fill: on ? '#fff' : C.muted, 'text-anchor': 'middle' });
    });
    S.rg = RX.map(function (x, i) {
      var c = el('rect', { x: x - 52, y: 336, width: 104, height: 48, rx: 24, fill: '#fff', stroke: C.b, 'stroke-width': 2.5 }, g);
      T(g, x, 366, '地域 ' + 'ABC'.charAt(i), { 'font-size': 17, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      return c;
    });
    S.ok = CUT.map(function (c) {
      var cov = [0, 0, 0]; LK.forEach(function (k, i) { if (SEL.indexOf(k[0]) >= 0 && c.indexOf(i) < 0) cov[k[1]]++; });
      var all = cov.every(function (n) { return n > 0; });
      return { cov: cov, t: T(g, 350, 440, all ? '全部の地域を覆えた' : '覆えない地域がある', { 'font-size': 20, 'font-weight': 650, fill: all ? C.b : C.a, 'text-anchor': 'middle' }) };
    });
    S.p1 = TZ.panel(g, PX, 160, '確率制約つき集合被覆', C.ink, [['青い施設を選んだ場合', 16], ['点線：切れたつながり', 16], null, ['全部の地域が同時に覆われる', 15, C.muted], ['確率を 1 − ε 以上にする', 15, C.muted]]);
    TZ.note(g, '模式図');

    // ===== scene 2 =====
    g = S.g[1];
    S.b2 = bars(g, GA);
    S.br = T(g, 60, 480, '左の2つは覆えていない', { 'font-size': 17, 'font-weight': 600, fill: C.a });
    S.br2 = T(g, 60, 480, '次の3つも、1本切れれば覆えなくなる', { 'font-size': 17, 'font-weight': 600, fill: C.a });
    S.p2 = TZ.panel(g, PX, 140, '標本どおりなら合格', C.a, [['目標 80% に対して', 16], ['8割の標本で覆えている', 16], null, ['論文の実験（目標 90%）では、', 15, C.muted], ['標本を 500 個に増やしても', 15, C.muted], ['真の分布で目標に届かない', 15, C.muted]]);
    TZ.note(g, '模式図（標本は解説者が作った）');

    // ===== scene 3 =====
    g = S.g[2];
    S.b3 = bars(g, GB);
    S.av = el('g', {}, g);
    el('line', { x1: 62, x2: 182, y1: 361, y2: 361, stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '7 5' }, S.av);
    T(S.av, 60, 480, '左の2つの平均 1 は、必要な余裕 0.5（点線）以上', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    S.p3 = TZ.panel(g, PX, 140, '分布ロバストな条件', C.b, [['余裕の小さいほうから', 16], ['割合 ε の標本で平均し、', 16], ['δ ÷ ε 以上を求める', 16], null, ['半径 δ の球の中の', 15, C.muted], ['最悪の分布と同じ条件になる', 15, C.muted], ['ε = 0.2、δ = 0.1 の例', 15, C.muted]]);
    TZ.note(g, '模式図（標本は解説者が作った）');

    // ===== scene 4 =====
    g = S.g[3];
    T(g, 70, 84, '1時間で解き終わらなかった問題（480 問中）', { 'font-size': 18, 'font-weight': 600, fill: C.ink });
    S.r4 = RES.map(function (r, i) {
      var y = 128 + i * 112, w = r[1] * 3.4;
      T(g, 70, y, r[0], { 'font-size': 17, 'font-weight': 600, fill: r[2] });
      return { w: w, e: el('rect', { x: 70, y: y + 14, width: 0, height: 48, rx: 4, fill: r[2], 'fill-opacity': i === 1 ? 0.6 : 1 }, g),
        l: T(g, 82 + w, y + 47, r[1] + ' 問', { 'font-size': 24, 'font-weight': 650, fill: r[2] }) };
    });
    S.p4 = TZ.panel(g, PX, 150, '合成データ', C.ink, [['要素 60 か 80、', 16], ['対象 70 か 90、', 16], ['標本 50〜200 個', 16], null, ['すぐに解ける問題では、', 15, C.muted], ['足さないほうが速いことが多い', 15, C.muted]]);
    TZ.note(g, '論文の Table 2〜4 の数を解説者が集計');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['求めるもの', '費用が最小の1つの組'], ['守る確率', '球の中のどの分布でも 1 − ε']],
      venue: 'MATHEMATICAL PROGRAMMING 2023', title: ['Chance-constrained set covering', 'with Wasserstein ambiguity'],
      sub: '分布があいまいなときの確率制約つき集合被覆', authors: ['Haoming Shen, Ruiwei Jiang'], url: 'doi.org/10.1007/s10107-022-01788-6'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1: three samples, 2.4 s each
    var s = Math.min(2, Math.max(0, Math.floor((t - 0.4) / 2.4))), u = t - 0.4 - s * 2.4, k = seg(u, 0.3, 0.7), r = seg(u, 0.9, 1.3);
    S.lab.forEach(function (l, i) { l.setAttribute('opacity', i === s ? 1 : 0); });
    S.lk.forEach(function (l, i) {
      var sel = SEL.indexOf(LK[i][0]) >= 0, cut = CUT[s].indexOf(i) >= 0;
      l.setAttribute('stroke', sel ? (cut ? H.mix('#1D4ED8', '#C2410C', k) : '#1D4ED8') : '#CBD2DC');
      l.setAttribute('stroke-dasharray', cut && k > 0.5 ? '4 8' : ''); l.setAttribute('stroke-width', sel ? 3.5 : 2);
    });
    S.rg.forEach(function (c, i) {
      var bad = S.ok[s].cov[i] === 0;
      c.setAttribute('fill', H.mix('#FFFFFF', bad ? '#FCEBDF' : '#E7EEFC', r)); c.setAttribute('stroke', H.mix('#CBD2DC', bad ? '#C2410C' : '#1D4ED8', r));
    });
    S.ok.forEach(function (o, i) { o.t.setAttribute('opacity', i === s ? r : 0); });
    S.p1.setAttribute('opacity', seg(t, 1.2, 2));
    // scene 2
    var a = seg(t, 9.2, 9.8), b = seg(t, 11.6, 12.2);
    S.b2.forEach(function (e, i) { e.setAttribute('fill', H.mix('#CBD2DC', i < 2 ? '#C2410C' : '#E9A27C', i < 2 ? a : i < 5 ? b : 0)); });
    S.br.setAttribute('opacity', a * (1 - b)); S.br2.setAttribute('opacity', b);
    S.p2.setAttribute('opacity', seg(t, 10, 10.8));
    // scene 3
    var c3 = seg(t, 17.4, 18);
    S.b3.forEach(function (e, i) { e.setAttribute('fill', H.mix('#CBD2DC', '#1D4ED8', i < 2 ? c3 : 0)); });
    S.av.setAttribute('opacity', seg(t, 18.8, 19.4)); S.p3.setAttribute('opacity', seg(t, 18, 18.8));
    // scene 4
    S.r4.forEach(function (q, i) {
      var h = 25 + i * 1.2;
      q.e.setAttribute('width', q.w * seg(t, h, h + 0.7)); q.l.setAttribute('opacity', seg(t, h + 0.5, h + 0.9));
    });
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
