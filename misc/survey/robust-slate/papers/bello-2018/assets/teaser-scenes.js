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
// teaser-scenes.js — Bello et al., Seq2Slate: Re-ranking and Slate Optimization with RNNs (arXiv 2018).
// Unofficial explainer. Scenes 1-3 are schematics with toy numbers (labelled 模式図). Scene 4 plots Table 5.
// Colours: orange = scoring once, scores do not react to what is already placed (pointwise, one-step decoder);
//          blue = seq2slate, re-scoring after every placement.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">1件ずつ採点して点数の順に並べる</span>と、似たアイテムが上位に続いても点数は変わらない。', en: '' },
    { ja: '実際の反応は一緒に並ぶものによって変わり、似たものが続くと下がることも上がることもある。', en: '' },
    { ja: '<span class="B">seq2slate</span> は1件置くたびに残りの候補の確率を計算し直し、次の1件を選ぶ。', en: '' },
    { ja: '実際の推薦データでは、<span class="B">seq2slate</span> が<span class="A">1回で全件を採点する方法</span>を3つの指標すべてで上回った。', en: '' },
    { ja: 'クリックのログだけから、アイテムどうしの影響を踏まえた並べ替えを学べる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  // toy candidates: A1, A2, A3 are similar items
  var NAMES = ['A₁', 'A₂', 'A₃', 'B', 'C'], ONCE = [0.9, 0.8, 0.7, 0.6, 0.5];
  // scene 3: probabilities at each step (toy); chosen index per step
  var STEP = [[0.32, 0.24, 0.18, 0.15, 0.11], [0, 0.18, 0.14, 0.42, 0.26], [0, 0.30, 0.22, 0, 0.48]], PICK = [0, 3, 4];
  // scene 4: Table 5
  var ROWS = [['MAP', 26.79, 31.32], ['NDCG@5', 10.69, 14.47], ['NDCG@10', 40.67, 45.77]];

  function card(g, x, y, w, h, s, fill, stroke, color) {
    el('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: fill, stroke: stroke, 'stroke-width': 1.8 }, g);
    return T(g, x + w / 2, y + h / 2 + 7, s, { 'font-size': 21, 'font-weight': 650, fill: color, 'text-anchor': 'middle' });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 60, '1件ずつの点数', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.s1 = NAMES.map(function (n, i) {
      var y = 80 + i * 48;
      T(g1, 104, y + 25, n, { 'font-size': 19, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      return { r: el('rect', { x: 140, y: y, width: 0, height: 34, rx: 5, fill: i < 3 ? C.a : C.gray }, g1), w: ONCE[i] * 460,
        n: T(g1, 140 + ONCE[i] * 460 + 12, y + 24, ONCE[i].toFixed(1), { 'font-size': 17, fill: C.ink }) };
    });
    T(g1, 70, 366, '並べた結果', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.c1 = [0, 1, 2].map(function (i) { var g = el('g', {}, g1); card(g, 70 + i * 126, 384, 112, 72, NAMES[i], '#FCEBDF', C.a, C.a); return g; });
    S.p1 = TZ.panel(g1, PX, 190, '上位は似たものだけ', C.a, [['A₁、A₂、A₃ は', 16], ['似たアイテム', 16], null, ['A₁ を置いたあとも', 16], ['A₂ の点数は 0.8 のまま', 16]]);
    TZ.note(g1, '模式図（点数は解説者が置いた例）');

    // ===== scene 2 =====
    var g2 = S.g[1];
    S.s2 = [['妨げ合う場合', 'A₂', 0.72, 0.30, '多様なものを並べたほうがよい'], ['引き立て合う場合', 'A₂', 0.42, 0.80, '似たものをまとめたほうがよい']].map(function (r, i) {
      var x = 70 + i * 300, g = el('g', {}, g2), Y0 = 420;
      T(g, x + 120, 66, r[0], { 'font-size': 19, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
      el('line', { x1: x, x2: x + 240, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g);
      el('rect', { x: x + 28, y: Y0 - r[2] * 360, width: 76, height: r[2] * 360, fill: C.gray }, g);
      var b = el('rect', { x: x + 136, y: Y0 - r[2] * 360, width: 76, height: r[2] * 360, fill: C.b }, g);
      T(g, x + 66, Y0 + 28, 'A₂ だけ', { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
      T(g, x + 174, Y0 + 28, 'A₁ の隣', { 'font-size': 16, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
      T(g, x + 120, Y0 + 64, r[4], { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
      return { g: g, b: b, a: r[2] * 360, z: r[3] * 360, y0: Y0 };
    });
    S.p2 = TZ.panel(g2, PX + 10, 190, 'A₂ への反応', C.b, [['どちらになるかは', 17], ['データによって違う', 17], null, ['形を先に決めずに', 17, C.ink, 600], ['クリックから学ぶ', 17, C.ink, 600]]);
    TZ.note(g2, '模式図');

    // ===== scene 3 =====
    var g3 = S.g[2];
    S.h3 = [0, 1, 2].map(function (k) { return T(g3, 70, 60, (k + 1) + '番目に置く確率', { 'font-size': 17, 'font-weight': 600, fill: C.ink }); });
    S.s3 = NAMES.map(function (n, i) {
      var y = 80 + i * 48;
      T(g3, 104, y + 25, n, { 'font-size': 19, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      return { r: el('rect', { x: 140, y: y, width: 0, height: 34, rx: 5, fill: C.b }, g3),
        n: el('text', { y: y + 24, 'font-size': 17, fill: C.ink }, g3) };
    });
    T(g3, 70, 366, '置いたアイテム', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    [0, 1, 2].forEach(function (i) { el('rect', { x: 70 + i * 126, y: 384, width: 112, height: 72, rx: 10, fill: '#fff', stroke: C.gray, 'stroke-width': 1.8, 'stroke-dasharray': '6 5' }, g3); });
    S.c3 = PICK.map(function (p, i) { var g = el('g', {}, g3); card(g, 70 + i * 126, 384, 112, 72, NAMES[p], C.bsoft, C.b, C.b); return g; });
    S.p3 = TZ.panel(g3, PX, 160, 'seq2slate', C.b, [['A₁ を置くと、似ている', 16], ['A₂ と A₃ の確率が', 16], ['下がる', 16], null, ['置いたものは RNN の', 16], ['状態に記録される', 16], null, ['計算量は候補の数の', 16, C.muted], ['2乗に比例', 16, C.muted]]);
    TZ.note(g3, '模式図（確率は解説者が置いた例）');

    // ===== scene 4 =====
    var g4 = S.g[3], X0 = 180, W = 400 / 50;
    T(g4, 70, 56, '本番の推薦の並びからの改善率', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('line', { x1: X0, x2: X0, y1: 80, y2: 450, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.s4 = ROWS.map(function (r, i) {
      var y = 92 + i * 122;
      T(g4, X0 - 16, y + 52, r[0], { 'font-size': 18, 'font-weight': 600, fill: C.ink, 'text-anchor': 'end' });
      return [[r[1], C.a, 0], [r[2], C.b, 46]].map(function (b) {
        return { r: el('rect', { x: X0, y: y + b[2], width: 0, height: 40, fill: b[1] }, g4), w: b[0] * W,
          n: T(g4, X0 + b[0] * W + 12, y + b[2] + 27, '+' + b[0].toFixed(2) + '%', { 'font-size': 18, 'font-weight': 650, fill: b[1] }) };
      });
    });
    S.p4 = TZ.panel(g4, PX + 20, 170, '', C.b, [['■ 1回で全件を採点', 16, C.a, 600], ['■ seq2slate', 16, C.b, 600], null, ['大規模な商用の', 16], ['推薦システムの', 16], ['クリックのログ', 16]]);
    TZ.note(g4, '論文の Table 5 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['次の1件を選ぶ条件', '置いたアイテムと順番'], ['教師に使うもの', 'クリックのログだけ']],
      venue: 'ARXIV 2018', title: ['Seq2Slate: Re-ranking and', 'Slate Optimization with RNNs'], tsize: 34,
      sub: 'RNN によるリランキングとスレート最適化', authors: ['Irwan Bello, Sayali Kulkarni, Sagar Jain, Craig Boutilier, Ed Chi,', 'Elad Eban, Xiyang Luo, Alan Mackey, Ofer Meshi'], url: 'arxiv.org/abs/1810.02019'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (r, i) {
      var k = seg(t, 0.7 + i * 0.25, 1.5 + i * 0.25);
      r.r.setAttribute('width', r.w * k); r.n.setAttribute('opacity', k);
    });
    S.c1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 3.0 + i * 0.4, 3.5 + i * 0.4)); });
    S.p1.setAttribute('opacity', seg(t, 4.2, 5.0));
    S.s2.forEach(function (r, i) {
      r.g.setAttribute('opacity', seg(t, 8.6 + i * 1.9, 9.3 + i * 1.9));
      var h = r.a + (r.z - r.a) * seg(t, 9.5 + i * 1.9, 10.5 + i * 1.9);
      r.b.setAttribute('height', h); r.b.setAttribute('y', r.y0 - h);
    });
    S.p2.setAttribute('opacity', seg(t, 12.2, 13.0));
    // scene 3: three steps; probabilities morph between steps
    var in0 = seg(t, 16.4, 17.2), m = [seg(t, 18.4, 19.1), seg(t, 20.4, 21.1)];
    S.s3.forEach(function (r, i) {
      var v = STEP[0][i] * in0;
      v += (STEP[1][i] - STEP[0][i]) * m[0]; v += (STEP[2][i] - STEP[1][i]) * m[1];
      r.r.setAttribute('width', v / 0.5 * 440); r.n.setAttribute('x', 140 + v / 0.5 * 440 + 12);
      var placed = (i === PICK[0] && m[0] > 0.5) || (i === PICK[1] && m[1] > 0.5);
      r.n.textContent = placed ? '配置済み' : v.toFixed(2);
      r.n.setAttribute('fill', placed ? C.muted : C.ink);
    });
    var st = t < 18.75 ? 0 : t < 20.75 ? 1 : 2;
    S.h3.forEach(function (g, k) { g.setAttribute('visibility', k === st ? 'visible' : 'hidden'); });
    S.c3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 17.5 + i * 2.0, 18.1 + i * 2.0)); });
    S.p3.setAttribute('opacity', seg(t, 17.2, 18.0));
    S.s4.forEach(function (p, i) {
      p.forEach(function (b, j) {
        var k = seg(t, 24.8 + i * 1.0 + j * 0.4, 25.8 + i * 1.0 + j * 0.4);
        b.r.setAttribute('width', b.w * k); b.n.setAttribute('opacity', k);
      });
    });
    S.p4.setAttribute('opacity', seg(t, 25.0, 25.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
