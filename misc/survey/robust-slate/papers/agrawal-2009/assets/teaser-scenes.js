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
// teaser-scenes.js — Agrawal, Gollapudi, Halverson & Ieong, Diversifying Search Results (WSDM 2009).
// Unofficial explainer. Scenes 1-2 are schematics (labelled 模式図). Scene 3 replays the worked example of
// Section 3.7 (Table 2); scene 4 plots Table 4.
// Colours: orange = proportional allocation / search-engine order; blue = IA-Select.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '「Flash」の意図が 0.6 の確率で技術なら、<span class="A">割合どおりに配る方法</span>は 10 件のうち 6 件を技術に使う。', en: '' },
    { ja: '1件目が良い文書なら、同じ意図の文書を足しても<span class="A">満足する確率はあまり増えない</span>。', en: '' },
    { ja: '<span class="B">IA-Select</span> はすでに満たした意図の重みを下げながら、効用が最大の文書を1件ずつ選ぶ。', en: '' },
    { ja: '人が意図を選んで判定した実験では、上位 1〜5 件のすべてで <span class="B">IA-Select</span> の NDCG-IA が高かった。', en: '' },
    { ja: '意図の分布が既知なら、貪欲法の k 件のどれかが役立つ確率は、最適値の 1 − 1/e 倍以上になる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  // scene 2: a toy intent whose documents each satisfy with probability 0.7
  var CUM = [0.7, 0.91, 0.973, 0.9919];
  // scene 3: Section 3.7 of the paper (U after each pick)
  var PICK = [['d₁', 1], ['d₈', 2], ['d₂', 1], ['d₉', 2], ['d₁₀', 2]];
  var U1 = [0.7, 0.35, 0.35, 0.28, 0.28, 0.28], U2 = [0.3, 0.3, 0.201, 0.201, 0.13467, 0.09023];
  // scene 4: Table 4
  var SE = [0.8629, 0.8501, 0.8577, 0.8614, 0.8603], IA = [0.8798, 0.8720, 0.8676, 0.8663, 0.8690];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 70, '意図の割合', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('rect', { x: 70, y: 86, width: 330, height: 40, fill: C.a }, g1);
    el('rect', { x: 400, y: 86, width: 220, height: 40, fill: C.gray }, g1);
    T(g1, 235, 112, '技術 0.6', { 'font-size': 16, 'font-weight': 600, fill: '#fff', 'text-anchor': 'middle' });
    T(g1, 510, 112, 'ほかの意図 0.4', { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
    T(g1, 70, 186, '割合どおりに配った 10 件', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.s1 = [];
    for (var i = 0; i < 10; i++) {
      var g = el('g', {}, g1), x = 70 + (i % 5) * 112, y = 206 + Math.floor(i / 5) * 130, tech = i < 6;
      el('rect', { x: x, y: y, width: 100, height: 112, rx: 10, fill: tech ? '#FCEBDF' : C.panel, stroke: tech ? C.a : C.gray, 'stroke-width': 1.8 }, g);
      T(g, x + 50, y + 48, (i + 1) + ' 件目', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
      T(g, x + 50, y + 78, tech ? '技術' : 'ほか', { 'font-size': 17, 'font-weight': 600, fill: tech ? C.a : C.muted, 'text-anchor': 'middle' });
      S.s1.push(g);
    }
    S.p1 = TZ.panel(g1, PX, 220, '割合どおりの配分', C.a, [['1件目で公式サイトを', 16], ['見せたあとに、', 16], ['同じ話題のサイトが', 16], ['あと5件続く', 16]]);
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 70, 60, '同じ意図の文書を足したとき、少なくとも1件が役立つ確率', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var Y0 = 440, HH = 330;
    [0, 0.5, 1].forEach(function (v) {
      el('line', { x1: 120, x2: 620, y1: Y0 - v * HH, y2: Y0 - v * HH, stroke: v ? C.hair : C.ink, 'stroke-width': v ? 1 : 1.5 }, g2);
      T(g2, 108, Y0 - v * HH + 5, v.toFixed(1), { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    });
    S.s2 = CUM.map(function (c, i) {
      var g = el('g', {}, g2), x = 150 + i * 118, prev = i ? CUM[i - 1] : 0;
      if (i) el('rect', { x: x, y: Y0 - prev * HH, width: 76, height: prev * HH, fill: C.gray }, g);
      el('rect', { x: x, y: Y0 - c * HH, width: 76, height: Math.max(2, (c - prev) * HH), fill: C.a }, g);
      T(g, x + 38, Y0 - c * HH - 10, '+' + (c - prev).toFixed(i < 2 ? 2 : 3), { 'font-size': 16, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
      T(g, x + 38, Y0 + 26, (i + 1) + ' 件', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
      return g;
    });
    S.p2 = TZ.panel(g2, PX, 180, '増分は小さくなる', C.a, [['1件が役立つ確率を', 16], ['どれも 0.7 とした例', 16], null, ['1 − (1 − 0.7)<tspan dy="-6" font-size="14">k</tspan>', 17, C.ink, 600], null, ['灰色 = すでに得た確率', 15, C.muted], ['橙 = 足した分', 15, C.a]]);
    TZ.note(g2, '模式図（0.7 は解説者が置いた値）');

    // ===== scene 3 =====
    var g3 = S.g[2];
    T(g3, 70, 60, 'まだ満たされていない意図の重み U', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.bars3 = [['c₁', 100, U1], ['c₂', 170, U2]].map(function (r) {
      T(g3, 70, r[1] + 29, r[0], { 'font-size': 18, 'font-weight': 600, fill: C.ink });
      el('rect', { x: 110, y: r[1], width: 480, height: 42, rx: 6, fill: C.panel }, g3);
      var b = el('rect', { x: 110, y: r[1], width: 0, height: 42, rx: 6, fill: C.b }, g3);
      var n = el('text', { x: 604, y: r[1] + 28, 'font-size': 17, 'font-weight': 600, fill: C.b }, g3);
      return { b: b, n: n, u: r[2] };
    });
    T(g3, 70, 276, '選んだ文書（上の順位から）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.s3 = PICK.map(function (p, i) {
      var x = 70 + i * 116, g = el('g', {}, g3);
      el('rect', { x: x, y: 296, width: 104, height: 120, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, g);
      T(g, x + 52, 350, p[0], { 'font-size': 22, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
      T(g, x + 52, 386, p[1] === 1 ? 'c₁ の文書' : 'c₂ の文書', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      return g;
    });
    S.p3 = TZ.panel(g3, PX, 130, 'IA-Select', C.b, [['U × V の和が最大の', 16], ['文書を選ぶ', 16], null, ['選んだら、その意図の U に', 16], ['(1 − V) を掛ける', 16], null, ['確率の低い c₂ からも', 16, C.ink, 600], ['3件が入る', 16, C.ink, 600]]);
    TZ.note(g3, '論文 3.7 節の例（P = 0.7、0.3）から作図');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 56, '実験 2 の NDCG-IA（論文の Table 4）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var X = function (v) { return 130 + (v - 0.845) / 0.04 * 490; };
    [0.85, 0.86, 0.87, 0.88].forEach(function (v) {
      el('line', { x1: X(v), x2: X(v), y1: 90, y2: 440, stroke: C.hair, 'stroke-width': 1 }, g4);
      T(g4, X(v), 464, v.toFixed(2), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    S.r4 = SE.map(function (a, i) {
      var y = 125 + i * 70, b = IA[i], g = el('g', {}, g4);
      T(g4, 70, y + 6, '@' + (i + 1), { 'font-size': 17, 'font-weight': 600, fill: C.ink });
      var ln = el('line', { x1: X(a), x2: X(a), y1: y, y2: y, stroke: C.gray, 'stroke-width': 4 }, g);
      el('circle', { cx: X(a), cy: y, r: 8, fill: C.a }, g);
      T(g, X(a) - 14, y + 5, a.toFixed(4), { 'font-size': 14, 'font-weight': 600, fill: C.a, 'text-anchor': 'end' });
      var q = el('g', {}, g);
      el('circle', { cx: X(b), cy: y, r: 8, fill: C.b }, q);
      T(q, X(b) + 14, y + 5, b.toFixed(4), { 'font-size': 14, 'font-weight': 600, fill: C.b });
      return { g: g, ln: ln, q: q, xa: X(a), xb: X(b) };
    });
    S.p4 = TZ.panel(g4, PX + 20, 150, '', C.b, [['● 検索エンジンの並び', 16, C.a, 600], ['● IA-Select の並び', 16, C.b, 600], null, ['200 の検索語', 16], ['作業者 7 人ずつが', 16], ['意図を選んで判定', 16], null, ['横軸は 0 から', 15, C.muted], ['始まらない', 15, C.muted]]);
    TZ.note(g4, '論文の Table 4 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['IA-Select の保証', '最適値の 1 − 1/e 倍以上'], ['実験 2 の NDCG-IA@5', '0.8603 → 0.8690']],
      venue: 'WSDM 2009', title: ['Diversifying Search Results'], tsize: 34,
      sub: '検索結果の多様化', authors: ['Rakesh Agrawal, Sreenivas Gollapudi,', 'Alan Halverson, Samuel Ieong'], url: 'doi.org/10.1145/1498759.1498766'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 1.2 + i * 0.28, 1.6 + i * 0.28)); });
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.1));
    S.s2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 9.0 + i * 0.9, 9.6 + i * 0.9)); });
    S.p2.setAttribute('opacity', seg(t, 9.4, 10.2));
    // scene 3: five picks, one every 1.0 s from 17.2 s
    var k = [0, 1, 2, 3, 4].map(function (i) { return seg(t, 17.2 + i * 0.95, 17.8 + i * 0.95); });
    S.s3.forEach(function (g, i) { g.setAttribute('opacity', k[i]); });
    S.bars3.forEach(function (r) {
      var u = r.u[0];
      for (var i = 0; i < 5; i++) u += (r.u[i + 1] - r.u[i]) * k[i];
      r.b.setAttribute('width', u / 0.7 * 480 * seg(t, 16.2, 16.9));
      r.n.textContent = u.toFixed(2);
    });
    S.p3.setAttribute('opacity', seg(t, 16.8, 17.6));
    S.r4.forEach(function (r, i) {
      r.g.setAttribute('opacity', seg(t, 24.8 + i * 0.5, 25.2 + i * 0.5));
      r.ln.setAttribute('x2', r.xa + (r.xb - r.xa) * seg(t, 25.2 + i * 0.5, 25.9 + i * 0.5));
      r.q.setAttribute('opacity', seg(t, 25.7 + i * 0.5, 26.1 + i * 0.5));
    });
    S.p4.setAttribute('opacity', seg(t, 25.0, 25.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
