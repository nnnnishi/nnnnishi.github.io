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
// teaser-scenes.js — Shi et al., Adaptive Diversification of Recommendation Results via Latent Factor Portfolio
// (SIGIR 2012). Unofficial explainer. Scene 1 shows the PureSVD list of Table 2 (Broad user); scene 2 is a
// schematic of Eq. 6; scene 3 evaluates Eq. 11 for a toy pair of candidates; scene 4 plots Table 1 (UPL = 2).
// Colours: orange = ranking by predicted ratings alone (b = 0); blue = Latent Factor Portfolio.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">予測評価値の高い順</span>に並べると、関心の広い利用者にも似た映画が続くことがある。', en: '' },
    { ja: '評価した映画どうしが離れている利用者ほど、好みを表す<span class="B">因子の分散</span>を大きく見積もる。', en: '' },
    { ja: '同じ b でも、<span class="B">因子の分散が大きい利用者</span>には1件目と重ならない映画が選ばれる。', en: '' },
    { ja: '多様さは<span class="B">関心の広い利用者</span>で有意に増え、狭い利用者では増え方が小さかった。', en: '' },
    { ja: '関心の幅と好みの不確かさを分散で表し、多様化の強さを利用者ごとに決める。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  // scene 3 toy: A = 2, U = (0.8, 0.6), item 1 = (1, 0), B = (0.9, 0), C = (0, 0.9), b = 1, w = (1, 1/2)
  function vB(s) { return 0.72 - (0.5 * 0.81 + 2 * 0.9) * s; }
  function vC(s) { return 0.54 - 0.5 * 0.81 * s; }
  // scene 4: Table 1, UPL = 2
  var ROW = [['PureSVD', '関心が狭い', 3.148, 3.293, 'p = 0.096'], ['PureSVD', '関心が広い', 3.419, 3.641, 'p = 0.000*'],
             ['PMF', '関心が狭い', 3.353, 3.415, 'p = 0.335'], ['PMF', '関心が広い', 3.400, 3.494, 'p = 0.006*']];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 58, '評価した2本', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    [['American Pie', 'コメディ', 70], ['The Blair Witch Project', 'ホラー', 350]].forEach(function (r) {
      el('rect', { x: r[2], y: 72, width: 260, height: 62, rx: 8, fill: C.panel }, g1);
      T(g1, r[2] + 16, 98, r[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      T(g1, r[2] + 16, 122, r[1], { 'font-size': 15, fill: C.muted });
    });
    T(g1, 70, 178, 'おすすめの上位5本', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.l1 = [['Big Daddy', 'コメディ', 1], ['Bowfinger', 'コメディ', 1], ['Parasite', 'ホラー、SF', 0], ['Baby Geniuses', 'コメディ', 1], ['The Mask of Zorro', 'アクション、冒険、恋愛', 0]].map(function (r, i) {
      var g = el('g', {}, g1), y = 194 + i * 60;
      el('rect', { x: 70, y: y, width: 540, height: 48, rx: 6, fill: r[2] ? C.a : C.gray }, g);
      var col = r[2] ? '#fff' : C.ink;
      T(g, 90, y + 31, String(i + 1), { 'font-size': 17, 'font-weight': 650, fill: col });
      T(g, 126, y + 31, r[0], { 'font-size': 17, 'font-weight': 600, fill: col });
      T(g, 594, y + 31, r[1], { 'font-size': 16, fill: col, 'text-anchor': 'end' });
      return g;
    });
    S.p1 = TZ.panel(g1, PX, 220, '予測評価値の順（b = 0）', C.a, [['評価した2本は', 16], ['ジャンルが違うのに、', 16], ['5本のうち3本が', 16], ['コメディだけの映画', 16]]);
    TZ.note(g1, '論文の Table 2 の例（PureSVD）');

    // ===== scene 2 =====
    var g2 = S.g[1];
    S.u2 = [[70, '似た2本を評価', [[150, 170], [205, 235]], [178, 205], 22, 27, '分散は小さい'],
            [370, '離れた2本を評価', [[425, 130], [590, 330]], [508, 230], 82, 100, '分散は大きい']].map(function (r) {
      var g = el('g', {}, g2), x = r[0];
      T(g, x, 62, r[1], { 'font-size': 17, 'font-weight': 600, fill: C.ink });
      el('line', { x1: x, x2: x, y1: 88, y2: 370, stroke: C.gray, 'stroke-width': 2 }, g);
      el('line', { x1: x, x2: x + 250, y1: 370, y2: 370, stroke: C.gray, 'stroke-width': 2 }, g);
      T(g, x + 250, 394, '因子 1', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
      T(g, x + 8, 102, '因子 2', { 'font-size': 15, fill: C.muted });
      var h = el('g', {}, g);
      el('ellipse', { cx: r[3][0], cy: r[3][1], rx: r[4], ry: r[5], fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, h);
      r[2].forEach(function (q) { el('line', { x1: r[3][0], y1: r[3][1], x2: q[0], y2: q[1], stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, h); });
      r[2].forEach(function (q) { el('circle', { cx: q[0], cy: q[1], r: 10, fill: C.muted }, g); });
      el('rect', { x: r[3][0] - 10, y: r[3][1] - 10, width: 20, height: 20, rx: 3, fill: C.b }, g);
      T(h, x, 436, r[6], { 'font-size': 21, 'font-weight': 650, fill: C.b });
      return { g: g, h: h };
    });
    el('circle', { cx: 80, cy: 481, r: 8, fill: C.muted }, g2); T(g2, 96, 487, '評価した映画', { 'font-size': 15, fill: C.muted });
    el('rect', { x: 212, y: 473, width: 16, height: 16, rx: 3, fill: C.b }, g2); T(g2, 236, 487, '利用者', { 'font-size': 15, fill: C.muted });
    S.p2 = TZ.panel(g2, PX, 170, '分散の見積もり', C.b, [['利用者の因子と', 16], ['評価した映画の因子の', 16], ['差を2乗して平均する', 16], null, ['関心の幅と、好みの', 16], ['不確かさの指標になる', 16]]);
    TZ.note(g2, '模式図（位置は解説者が置いた）');

    // ===== scene 3 =====
    var g3 = S.g[2];
    T(g3, 70, 62, '2件目を選ぶときの値（b = 1）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.b3 = [['候補 B：予測は高いが、1件目と同じ因子を持つ', vB, 112], ['候補 C：予測は少し低いが、別の因子を持つ', vC, 222]].map(function (r) {
      T(g3, 70, r[2], r[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      el('rect', { x: 70, y: r[2] + 14, width: 480, height: 46, rx: 5, fill: C.panel }, g3);
      var b = el('rect', { x: 70, y: r[2] + 14, width: 0, height: 46, rx: 5, fill: C.gray }, g3);
      var n = el('text', { x: 566, y: r[2] + 44, 'font-size': 19, 'font-weight': 650, fill: C.ink }, g3);
      return { b: b, n: n, f: r[1] };
    });
    T(g3, 70, 344, '利用者の因子の分散', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('line', { x1: 80, x2: 540, y1: 384, y2: 384, stroke: C.gray, 'stroke-width': 6, 'stroke-linecap': 'round' }, g3);
    ['0', '0.1', '0.2'].forEach(function (v, i) { T(g3, 80 + i * 230, 418, v, { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' }); });
    S.k3 = el('circle', { cx: 80, cy: 384, r: 13, fill: C.b }, g3);
    S.t3a = T(g3, 70, 472, '選ばれるのは B（予測の高いほう）', { 'font-size': 20, 'font-weight': 650, fill: C.a });
    S.t3b = T(g3, 70, 472, '選ばれるのは C（重ならないほう）', { 'font-size': 20, 'font-weight': 650, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 150, '利用者ごとに変わる減点', C.b, [['予測評価値から', 16], ['・候補の不確かさ', 16], ['・上位との因子の重なり', 16], ['の分を引く', 16], null, ['b は全員に共通でも、', 16], ['分散が大きい利用者ほど', 16], ['減点が大きい', 16]]);
    TZ.note(g3, '模式図（値は解説者が置き、論文の式 (11) で計算）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 56, '上位5本の多様さ DNG@5（評価が 2 件の利用者）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var X = function (v) { return 230 + (v - 3.1) / 0.6 * 390; };
    [3.1, 3.3, 3.5, 3.7].forEach(function (v) {
      el('line', { x1: X(v), x2: X(v), y1: 84, y2: 446, stroke: C.hair, 'stroke-width': 1 }, g4);
      T(g4, X(v), 470, v.toFixed(1), { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    });
    S.r4 = ROW.map(function (r, i) {
      var y = 128 + i * 88, g = el('g', {}, g4), a = r[2], b = r[3];
      T(g4, 70, y - 4, r[0], { 'font-size': 15, fill: C.muted });
      T(g4, 70, y + 18, r[1], { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      var ln = el('line', { x1: X(a), x2: X(a), y1: y, y2: y, stroke: C.gray, 'stroke-width': 5 }, g);
      el('circle', { cx: X(a), cy: y, r: 10, fill: C.a }, g);
      T(g, X(a), y - 20, a.toFixed(3), { 'font-size': 15, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
      var q = el('g', {}, g);
      el('circle', { cx: X(b), cy: y, r: 10, fill: C.b }, q);
      T(q, X(b), y + 32, b.toFixed(3), { 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
      T(q, X(b) + 34, y + 32, r[4], { 'font-size': 14, fill: C.muted });
      return { g: g, ln: ln, q: q, xa: X(a), xb: X(b) };
    });
    S.p4 = TZ.panel(g4, PX + 30, 150, '', C.b, [['● 元のモデル（b = 0）', 16, C.a, 600], ['● 提案手法', 16, C.b, 600], null, ['関心が広い：評価した', 15], ['映画のジャンルが', 15], ['互いに重ならない', 15], null, ['横軸は 0 から', 15, C.muted], ['始まらない', 15, C.muted]]);
    TZ.note(g4, '論文の Table 1 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['全員に共通', 'パラメータ b'], ['利用者ごとに違う', '因子の分散']],
      venue: 'SIGIR 2012', title: ['Adaptive Diversification of Recommendation', 'Results via Latent Factor Portfolio'], tsize: 30,
      sub: '潜在因子ポートフォリオによる、利用者に合わせた推薦結果の多様化', authors: ['Yue Shi, Xiaoxue Zhao, Jun Wang, Martha Larson, Alan Hanjalic'], url: 'doi.org/10.1145/2348283.2348310'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.l1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 1.6 + i * 0.4, 2.1 + i * 0.4)); });
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    S.u2.forEach(function (r, i) {
      r.g.setAttribute('opacity', seg(t, 8.6 + i * 1.6, 9.2 + i * 1.6));
      r.h.setAttribute('opacity', seg(t, 9.4 + i * 1.6, 10.2 + i * 1.6));
    });
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));
    var s = 0.2 * seg(t, 18.0, 21.6), v = S.b3.map(function (r) { return r.f(s); }), win = v[0] >= v[1] ? 0 : 1;
    S.b3.forEach(function (r, i) {
      r.b.setAttribute('width', v[i] / 0.75 * 480 * seg(t, 16.5, 17.3));
      r.b.setAttribute('fill', i === win ? (win ? C.b : C.a) : C.gray);
      r.n.textContent = v[i].toFixed(2);
    });
    S.k3.setAttribute('cx', 80 + s / 0.2 * 460);
    S.t3a.setAttribute('opacity', win ? 0 : 1); S.t3b.setAttribute('opacity', win ? 1 : 0);
    S.p3.setAttribute('opacity', seg(t, 16.8, 17.6));
    S.r4.forEach(function (r, i) {
      r.g.setAttribute('opacity', seg(t, 24.8 + i * 0.6, 25.2 + i * 0.6));
      r.ln.setAttribute('x2', r.xa + (r.xb - r.xa) * seg(t, 25.2 + i * 0.6, 25.9 + i * 0.6));
      r.q.setAttribute('opacity', seg(t, 25.7 + i * 0.6, 26.1 + i * 0.6));
    });
    S.p4.setAttribute('opacity', seg(t, 25.0, 25.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
