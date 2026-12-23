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
// teaser-scenes.js — Wang & Zhu, Portfolio Theory of Information Retrieval (SIGIR 2009).
// Unofficial explainer. Scene 1 is a schematic; scene 2 evaluates Eq. 7 for two equally weighted, equally
// uncertain documents; scene 3 evaluates Eq. 9 for a toy pair of candidates; scene 4 plots 1-call of Table 2(a).
// Colours: orange = ranking by expected relevance alone (PRP); blue = mean-variance ranking.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">適合度の期待値だけで並べる</span>と、推定がどれだけ不確かかも、文書どうしの連動も順位に入らない。', en: '' },
    { ja: '<span class="A">同じ向きに外れる文書</span>を並べても、リスト全体のばらつきは減らない。', en: '' },
    { ja: '<span class="B">リスクを避ける度合い b</span> を上げると、1件目と相関の小さい文書が2件目に選ばれる。', en: '' },
    { ja: '上位 10 件に適合文書が1件以上ある割合は、5つのデータのうち4つで<span class="B">提案手法</span>が高かった。', en: '' },
    { ja: '不確かさと相関があるときは、リスト全体の平均と分散の釣り合いで並びを決める。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  // scene 3 toy: sigma = 0.3, w = (0.6, 0.4); B: mean 0.60, rho 0.9; C: mean 0.55, rho 0
  function score(mean, rho, b) { return mean - b * 0.4 * 0.09 - 2 * b * 0.6 * 0.09 * rho; }
  // scene 4: Table 2(a), 1-call
  var COL = ['CSIRO', 'WT10g', 'Robust', 'Robust hard', 'TREC8'];
  var PRP = [0.98, 0.88, 0.819, 0.74, 0.88], OUR = [0.98, 0.902, 0.877, 0.8, 0.94];
  var LP = ['0.98', '0.88', '0.819', '0.74', '0.88'], LO = ['0.98', '0.902', '0.877*', '0.8*', '0.94*'];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 62, '適合度の期待値（棒）と、推定の不確かさ（線）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var M = [0.80, 0.74, 0.69, 0.58, 0.50], SD = [0.18, 0.17, 0.18, 0.05, 0.08];
    S.s1 = M.map(function (m, i) {
      var g = el('g', {}, g1), y = 92 + i * 76, w = m * 470, d = SD[i] * 470;
      T(g, 70, y + 30, (i + 1) + ' 位', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
      el('rect', { x: 125, y: y, width: w, height: 46, rx: 5, fill: C.a }, g);
      return g;
    });
    S.w1 = el('g', {}, g1);
    M.forEach(function (m, i) {
      var y = 115 + i * 76, x = 125 + m * 470, d = SD[i] * 470;
      el('line', { x1: x - d, x2: x + d, y1: y, y2: y, stroke: C.ink, 'stroke-width': 3 }, S.w1);
      [x - d, x + d].forEach(function (v) { el('line', { x1: v, x2: v, y1: y - 9, y2: y + 9, stroke: C.ink, 'stroke-width': 3 }, S.w1); });
    });
    S.p1 = TZ.panel(g1, PX, 190, '適合確率の順（PRP）', C.a, [['使うのは棒の長さだけ', 16], null, ['線の長さも、', 16], ['上位の3件が一緒に', 16], ['外れやすいかどうかも', 16], ['順位に関係しない', 16]]);
    TZ.note(g1, '模式図（値は解説者が置いた）');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 70, 62, '2件のリストの分散（1件だけのときを 1 とする）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('line', { x1: 70, x2: 620, y1: 400, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: 70, x2: 620, y1: 120, y2: 120, stroke: C.gray, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' }, g2);
    T(g2, 70, 110, '1件だけのとき', { 'font-size': 15, fill: C.muted });
    S.b2 = [[1, 'ρ = 1', C.a], [0.5, 'ρ = 0', C.muted], [0, 'ρ = −1', C.b]].map(function (r, i) {
      var g = el('g', {}, g2), x = 110 + i * 180;
      var b = el('rect', { x: x, width: 110, y: 400, height: 0, fill: r[2] }, g);
      T(g, x + 55, 428, r[1], { 'font-size': 18, 'font-weight': 600, fill: r[2], 'text-anchor': 'middle' });
      var n = T(g, x + 55, r[0] ? 400 - r[0] * 280 + 34 : 386, r[0] === 1 ? '1' : r[0] === 0 ? '0' : '0.5', { 'font-size': 22, 'font-weight': 650, fill: r[0] ? '#fff' : r[2], 'text-anchor': 'middle' });
      return { g: g, b: b, v: r[0], n: n };
    });
    T(g2, 70, 466, '相関係数 ρ', { 'font-size': 15, fill: C.muted });
    S.p2 = TZ.panel(g2, PX, 170, '多様化の働き', C.b, [['相関が小さいほど', 16], ['リスト全体の分散は', 16], ['小さくなる', 16], null, ['ρ = −1 なら', 16], ['変動が打ち消し合う', 16]]);
    TZ.note(g2, '重みと標準偏差が等しい2件を、論文の式 (7) で計算');

    // ===== scene 3 =====
    var g3 = S.g[2];
    T(g3, 70, 62, '2件目を選ぶときの値', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.b3 = [['候補 B：期待値 0.60、1件目との相関 0.9', 0.60, 0.9, 112], ['候補 C：期待値 0.55、1件目との相関 0', 0.55, 0, 222]].map(function (r) {
      T(g3, 70, r[3], r[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      el('rect', { x: 70, y: r[3] + 14, width: 480, height: 46, rx: 5, fill: C.panel }, g3);
      var b = el('rect', { x: 70, y: r[3] + 14, width: 0, height: 46, rx: 5, fill: C.gray }, g3);
      var n = el('text', { x: 566, y: r[3] + 44, 'font-size': 19, 'font-weight': 650, fill: C.ink }, g3);
      return { b: b, n: n, m: r[1], r: r[2] };
    });
    T(g3, 70, 344, 'リスクを避ける度合い b', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('line', { x1: 80, x2: 540, y1: 384, y2: 384, stroke: C.gray, 'stroke-width': 6, 'stroke-linecap': 'round' }, g3);
    [0, 1, 2].forEach(function (v) { T(g3, 80 + v * 230, 418, String(v), { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' }); });
    S.k3 = el('circle', { cx: 80, cy: 384, r: 13, fill: C.b }, g3);
    S.t3a = T(g3, 70, 472, '選ばれるのは B（期待値の高いほう）', { 'font-size': 20, 'font-weight': 650, fill: C.a });
    S.t3b = T(g3, 70, 472, '選ばれるのは C（相関の小さいほう）', { 'font-size': 20, 'font-weight': 650, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 150, '上から1件ずつ選ぶ', C.b, [['適合度の期待値から', 16], ['・文書そのものの分散', 16], ['・上位の文書との相関', 16], ['の分を b 倍して引く', 16], null, ['b = 0 なら', 16], ['適合確率の順と同じ', 16]]);
    TZ.note(g3, '模式図（値は解説者が置き、論文の式 (9) で計算）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 56, '上位 10 件に適合文書が1件以上ある割合（1-call）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var X = function (v) { return 190 + (v - 0.70) / 0.32 * 440; };
    [0.7, 0.8, 0.9, 1.0].forEach(function (v) {
      el('line', { x1: X(v), x2: X(v), y1: 84, y2: 446, stroke: C.hair, 'stroke-width': 1 }, g4);
      T(g4, X(v), 470, v.toFixed(1), { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    });
    S.r4 = COL.map(function (c, i) {
      var y = 118 + i * 72, g = el('g', {}, g4), a = PRP[i], b = OUR[i], same = a === b;
      T(g4, 70, y + 6, c, { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      var ln = el('line', { x1: X(a), x2: X(a), y1: y, y2: y, stroke: C.gray, 'stroke-width': 4 }, g);
      el('circle', { cx: X(a), cy: y, r: same ? 12 : 9, fill: C.a }, g);
      T(g, X(a) - 18, y + 6, LP[i], { 'font-size': 15, 'font-weight': 600, fill: C.a, 'text-anchor': 'end' });
      var q = el('g', {}, g);
      el('circle', { cx: X(b), cy: y, r: same ? 7 : 9, fill: C.b }, q);
      T(q, X(b) + 18, y + 6, LO[i], { 'font-size': 15, 'font-weight': 600, fill: C.b });
      return { g: g, ln: ln, q: q, xa: X(a), xb: X(b) };
    });
    S.p4 = TZ.panel(g4, PX + 20, 150, '', C.b, [['● 適合確率の順（PRP）', 16, C.a, 600], ['● 提案手法', 16, C.b, 600], null, ['Dirichlet 平滑化の', 16], ['言語モデル', 16], null, ['* は統計的に有意', 15, C.muted], ['横軸は 0 から', 15, C.muted], ['始まらない', 15, C.muted]]);
    TZ.note(g4, '論文の Table 2(a) から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['目的関数', '平均 − b × 分散'], ['b = 0 のとき', '適合確率の順（PRP）']],
      venue: 'SIGIR 2009', title: ['Portfolio Theory of', 'Information Retrieval'], tsize: 34,
      sub: '情報検索のポートフォリオ理論', authors: ['Jun Wang, Jianhan Zhu'], url: 'doi.org/10.1145/1571941.1571963'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.9 + i * 0.35, 1.4 + i * 0.35)); });
    S.w1.setAttribute('opacity', seg(t, 3.4, 4.2));
    S.p1.setAttribute('opacity', seg(t, 4.2, 5.0));
    S.b2.forEach(function (r, i) {
      var a = 9.0 + i * 1.1, k = seg(t, a, a + 0.9), h = Math.max(3 * k, r.v * 280 * k);
      r.g.setAttribute('opacity', seg(t, a - 0.2, a + 0.2));
      r.b.setAttribute('y', 400 - h); r.b.setAttribute('height', h);
      r.n.setAttribute('opacity', seg(t, a + 0.6, a + 1.0));
    });
    S.p2.setAttribute('opacity', seg(t, 11.6, 12.4));
    var b = 2 * seg(t, 18.2, 21.6), v = S.b3.map(function (r) { return score(r.m, r.r, b); }), win = v[0] >= v[1] ? 0 : 1;
    S.b3.forEach(function (r, i) {
      r.b.setAttribute('width', v[i] / 0.65 * 480 * seg(t, 16.5, 17.3));
      r.b.setAttribute('fill', i === win ? (win ? C.b : C.a) : C.gray);
      r.n.textContent = v[i].toFixed(2);
    });
    S.k3.setAttribute('cx', 80 + b * 230);
    S.t3a.setAttribute('opacity', win ? 0 : 1); S.t3b.setAttribute('opacity', win ? 1 : 0);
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
