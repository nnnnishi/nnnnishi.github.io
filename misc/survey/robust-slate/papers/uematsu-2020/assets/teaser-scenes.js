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
// teaser-scenes.js — Uematsu, Umetani & Kawahara (2020), branch-and-cut for submodular maximization.
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図). Scene 4 shows the number of instances
// solved within two hours as stated in the text of Section 4 (150 instances).
// Colours: orange = existing exact algorithms (one constraint per solve, A*); blue = the paper's algorithms.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg, T = TZ.T;
  var CAPTIONS = [
    { ja: '項目を k 個まで選び、<strong>劣モジュラ関数の値</strong>を最大にする最適解を求める。', en: '' },
    { ja: '<span class="A">従来の制約生成法</span>は整数計画を1回解くごとに制約を1本しか足さない。', en: '' },
    { ja: '論文は1回ごとに<span class="B">有望な制約をまとめて足し</span>、整数計画を解く回数を減らす。', en: '' },
    { ja: '合成データの 150 問のうち、<span class="B">148 問</span>を2時間以内に最適に解いた。', en: '' },
    { ja: '単調な劣モジュラ関数なら、形を問わず厳密に最大にできる。ただし規模には限りがある。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40], PX = 690;
  var E = [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3], [2, 2], [3, 3], [3, 4], [3, 5], [4, 4]], SEL = [1, 3];
  var RES = [['A*-MOD', 124, 'a'], ['A*-DOM', 114, 'a'], ['CG（従来の制約生成法）', 108, 'a'], ['ICG（制約をまとめて足す）', 138, 'b'], ['BC-ICG（分枝カット法）', 148, 'b'], ['BC-ICG+（局所探索も使う）', 148, 'b']];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: bipartite influence =====
    var g = S.g[0], IY = function (j) { return 110 + j * 84; }, MY = function (i) { return 92 + i * 72; };
    T(g, 150, 66, '項目', { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    T(g, 500, 66, '対象', { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    S.e = E.map(function (e) { return { on: SEL.indexOf(e[0]) >= 0, l: el('line', { x1: 200, y1: IY(e[0]) + 22, x2: 474, y2: MY(e[1]) + 22, stroke: C.gray, 'stroke-width': 1.6 }, g) }; });
    S.it = [0, 1, 2, 3, 4].map(function (j) {
      var r = el('rect', { x: 100, y: IY(j), width: 100, height: 44, rx: 9, fill: '#fff', stroke: C.gray, 'stroke-width': 1.8 }, g);
      T(g, 150, IY(j) + 28, '項目 ' + (j + 1), { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      return { r: r, on: SEL.indexOf(j) >= 0 };
    });
    S.tg = [0, 1, 2, 3, 4, 5].map(function (i) {
      return { on: E.some(function (e) { return e[1] === i && SEL.indexOf(e[0]) >= 0; }), c: el('circle', { cx: 500, cy: MY(i) + 22, r: 22, fill: '#fff', stroke: C.gray, 'stroke-width': 1.8 }, g) };
    });
    S.p1 = TZ.panel(g, PX, 140, '影響最大化の例', C.b, [['選んだ項目のうち', 15], ['少なくとも1つが効く', 15], ['確率を、対象ごとに足す', 15], null, ['同じ対象に重なるほど、', 15, C.muted], ['追加の効果は小さい', 15, C.muted]]);
    TZ.note(g, '模式図');

    // ===== scenes 2, 3: constraints per solve =====
    function panel(g, n, m, ub, col, soft) {
      var q = { col: [], ub: [] }, x0 = 90, step = 520 / n, Y = function (v) { return 330 - v * 230; };
      T(g, x0, 72, '上界', { 'font-size': 15, fill: C.muted });
      el('line', { x1: x0, x2: x0 + 530, y1: Y(0.12), y2: Y(0.12), stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' }, g);
      T(g, x0 + 530, Y(0.12) + 22, '最適値', { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      for (var k = 0; k < n; k++) {
        q.ub.push(el('path', { d: 'M' + (x0 + k * step) + ' ' + Y(ub[k]) + ' H' + (x0 + (k + 1) * step) + (k < n - 1 ? ' V' + Y(ub[k + 1]) : ''), stroke: col, 'stroke-width': 3.5, fill: 'none' }, g));
        var c = el('g', {}, g);
        for (var i = 0; i < m; i++) el('rect', { x: x0 + k * step + 4, y: 376 + i * 11, width: Math.min(step - 10, 90), height: 7, rx: 2, fill: col }, c);
        q.col.push(c);
      }
      T(g, x0, 362, '足した制約', { 'font-size': 15, fill: C.muted });
      return q;
    }
    g = S.g[1];
    S.s2 = panel(g, 12, 1, [1, .95, .91, .87, .84, .80, .77, .74, .71, .69, .67, .65], C.a);
    T(g, 350, 430, '整数計画を解いた回数 →', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g, PX, 150, '1回に1本', C.a, [['整数計画を解く', 15], ['→ 得た組の制約を足す', 15], ['→ また解く', 15], null, ['上界が最適値に届くまで、', 15, C.muted], ['何度も解くことになる', 15, C.muted]]);
    TZ.note(g, '模式図（上界の動きはデータではない）');
    g = S.g[2];
    S.s3 = panel(g, 5, 8, [1, .62, .36, .2, .12], C.b);
    T(g, 350, 494, '整数計画を解いた回数 →', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.p3 = TZ.panel(g, PX, 150, '1回にまとめて足す', C.b, [['いまの上界を決めている組と', 15], ['整数計画の解を混ぜて、', 15], ['新しい組をいくつも作る', 15], null, ['1つの組から1本ずつ、', 15], ['最大 10k 本の制約を足す', 15, C.b, 600]]);
    TZ.note(g, '模式図（上界の動きはデータではない）');

    // ===== scene 4 =====
    g = S.g[3];
    T(g, 70, 62, '2時間以内に最適に解けた数（150 問中）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.r = RES.map(function (r, k) {
      var y = 96 + k * 68, w = r[1] / 150 * 470;
      T(g, 70, y, r[0], { 'font-size': 15, fill: C[r[2]], 'font-weight': 600 });
      el('rect', { x: 70, y: y + 8, width: 470, height: 28, rx: 3, fill: C.panel }, g);
      return { w: w, e: el('rect', { x: 70, y: y + 8, width: 0, height: 28, rx: 3, fill: C[r[2]] }, g), l: T(g, 554, y + 29, r[1] + ' 問', { 'font-size': 18, 'font-weight': 650, fill: C[r[2]] }) };
    });
    S.p4 = TZ.panel(g, PX, 140, '合成データの3種類', C.ink, [['施設配置、重みつき被覆、', 15], ['影響最大化', 15], null, ['はじめの2種類は、簡単な', 15, C.muted], ['整数計画に直して解くほうが', 15, C.muted], ['ずっと速い', 15, C.muted]]);
    TZ.note(g, '論文の4章の値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['得られる解', 'k 個以内の最適な組'], ['2時間以内に解けた問題', '150 問中 148 問']],
      venue: 'J. OPER. RES. SOC. JAPAN 2020', title: ['An Efficient Branch-and-Cut Algorithm', 'for Submodular Function Maximization'], tsize: 30,
      sub: '劣モジュラ関数の最大化に対する効率的な分枝カット法', authors: ['Naoya Uematsu, Shunji Umetani, Yoshinobu Kawahara'], url: 'doi.org/10.15807/jorsj.63.41'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var u = seg(t, 1.4, 2.2), v = seg(t, 2.4, 3.4), w = seg(t, 3.4, 4.2);
    S.it.forEach(function (o) { if (o.on) { o.r.setAttribute('fill', H.mix('#FFFFFF', '#E7EEFC', u)); o.r.setAttribute('stroke', H.mix('#CBD2DC', '#1D4ED8', u)); } });
    S.e.forEach(function (o) { if (o.on) { o.l.setAttribute('stroke', H.mix('#CBD2DC', '#1D4ED8', v)); o.l.setAttribute('stroke-width', 1.6 + v); } });
    S.tg.forEach(function (o) { if (o.on) { o.c.setAttribute('fill', H.mix('#FFFFFF', '#1D4ED8', w)); o.c.setAttribute('stroke', H.mix('#CBD2DC', '#1D4ED8', w)); } });
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.8));
    S.s2.ub.forEach(function (p, k) { var a = 8.8 + k * 0.38; p.setAttribute('opacity', seg(t, a, a + 0.25)); S.s2.col[k].setAttribute('opacity', seg(t, a + 0.15, a + 0.38)); });
    S.p2.setAttribute('opacity', seg(t, 9.4, 10.2));
    S.s3.ub.forEach(function (p, k) { var a = 16.8 + k * 0.8; p.setAttribute('opacity', seg(t, a, a + 0.3)); S.s3.col[k].setAttribute('opacity', seg(t, a + 0.3, a + 0.7)); });
    S.p3.setAttribute('opacity', seg(t, 17.4, 18.2));
    S.r.forEach(function (b, k) { var a = 24.8 + k * 0.65; b.e.setAttribute('width', b.w * seg(t, a, a + 0.6)); b.l.setAttribute('opacity', seg(t, a + 0.4, a + 0.8)); });
    S.p4.setAttribute('opacity', seg(t, 28.8, 29.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
