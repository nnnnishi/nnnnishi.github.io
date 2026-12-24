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
// teaser-scenes.js — Pei et al., Personalized Re-ranking for Recommendation (RecSys 2019).
// Unofficial explainer. Scenes 1-3 are schematics with toy scores (labelled 模式図). Scene 4 plots Table 6.
// Colours: orange = scoring items one by one / RNN re-ranking (DLCM); blue = PRM (self-attention + personalized vectors).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T, BM = '#8FA8EC';

  var CAPTIONS = [
    { ja: 'アイテムを<span class="A">1件ずつ採点して並べる</span>と、一緒に並ぶものの影響は点数に入らない。', en: '' },
    { ja: '望ましい並びは利用者によっても違うのに、全員に同じ関数を使うとその違いを表せない。', en: '' },
    { ja: '<span class="B">PRM</span> は自己注意でどの2件の関係も直接計算し、利用者の好みのベクトルも使って採点し直す。', en: '' },
    { ja: 'EC サイトのオンライン実験では、<span class="B">個人化を加えた PRM</span> の流通総額の伸びが最も大きかった。', en: '' },
    { ja: '既存のランキングの後ろに置くだけで、リスト全体と利用者を見た並べ替えができる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  var ITEMS = ['A', 'B', 'C', 'D', 'E'], ONCE = [0.82, 0.70, 0.62, 0.50, 0.40];
  var NEWS = [0.62, 0.34, 0.80, 0.52, 0.26], ORD = [2, 0, 3, 1, 4];
  var ROWS = [['表示数', 0.77, 1.27, 3.01], ['クリック数', 1.75, 2.44, 5.69], ['クリック率', 0.97, 1.16, 2.6], ['流通総額', 0.13, 0.36, 6.65]];

  function card(g, x, y, w, h, s, fill, stroke, color, fs) {
    el('rect', { x: x, y: y, width: w, height: h, rx: 9, fill: fill, stroke: stroke, 'stroke-width': 1.8 }, g);
    return T(g, x + w / 2, y + h / 2 + 7, s, { 'font-size': fs || 20, 'font-weight': 650, fill: color, 'text-anchor': 'middle' });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: one by one =====
    var g1 = S.g[0];
    T(g1, 70, 66, 'アイテム', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    T(g1, 210, 66, '採点の関数', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    T(g1, 380, 66, '点数', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.s1 = ITEMS.map(function (n, i) {
      var y = 86 + i * 76, g = el('g', {}, g1);
      card(g, 70, y, 70, 56, n, '#F2F4F7', C.gray, C.ink);
      el('path', { d: 'M150 ' + (y + 28) + 'H194M185 ' + (y + 20) + 'L195 ' + (y + 28) + 'L185 ' + (y + 36), stroke: C.a, 'stroke-width': 2, fill: 'none' }, g);
      card(g, 206, y, 86, 56, 'f', '#FCEBDF', C.a, C.a);
      el('path', { d: 'M302 ' + (y + 28) + 'H360M351 ' + (y + 20) + 'L361 ' + (y + 28) + 'L351 ' + (y + 36), stroke: C.a, 'stroke-width': 2, fill: 'none' }, g);
      return { g: g, r: el('rect', { x: 380, y: y + 10, width: 0, height: 36, rx: 5, fill: C.a }, g), w: ONCE[i] * 260 };
    });
    S.p1 = TZ.panel(g1, PX, 180, '1件ずつの採点', C.a, [['A の点数は A の', 17], ['特徴量だけで決まる', 17], null, ['隣に何が並んでも', 17], ['点数は同じ', 17]]);
    TZ.note(g1, '模式図（点数は例）');

    // ===== scene 2: two users =====
    var g2 = S.g[1];
    S.s2 = [['価格を比べている利用者', '似た商品が、違う価格で並ぶ', [['靴', '安い'], ['靴', '中くらい'], ['靴', '高い'], ['靴', '中くらい']]],
      ['まだ買う気がはっきりしない利用者', '種類の違う商品が並ぶ', [['靴', ''], ['家電', ''], ['服', ''], ['かばん', '']]]].map(function (u, k) {
      var g = el('g', {}, g2), y = 70 + k * 210;
      T(g, 70, y, u[0], { 'font-size': 19, 'font-weight': 650, fill: C.b });
      u[2].forEach(function (c, i) {
        var x = 70 + i * 140;
        el('rect', { x: x, y: y + 20, width: 124, height: 78, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, g);
        T(g, x + 62, y + (c[1] ? 54 : 66), c[0], { 'font-size': 19, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
        if (c[1]) T(g, x + 62, y + 82, c[1], { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' });
      });
      T(g, 70, y + 130, u[1], { 'font-size': 16, fill: C.muted });
      return g;
    });
    S.p2 = TZ.panel(g2, PX, 180, '論文が挙げる例', C.ink, [['アイテムどうしの', 17], ['影響の受け方は', 17], ['利用者によって違う', 17], null, ['利用者の情報を', 17, C.b, 600], ['並べ替えに入れる', 17, C.b, 600]]);
    TZ.note(g2, '模式図（論文の文章の例をもとに作図）');

    // ===== scene 3: self-attention =====
    var g3 = S.g[2];
    T(g3, 70, 66, '元のリスト', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    T(g3, 330, 66, '自己注意', { 'font-size': 16, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    T(g3, 440, 66, '新しい点数', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.pv = []; S.arc = []; S.s3 = [];
    ITEMS.forEach(function (n, i) {
      var y = 86 + i * 76;
      card(g3, 70, y, 62, 56, n, '#F2F4F7', C.gray, C.ink);
      var gp = el('g', {}, g3); card(gp, 134, y, 78, 56, '好み', C.b, C.b, '#fff', 17); S.pv.push(gp);
      ITEMS.forEach(function (m, j) {
        S.arc.push({ e: el('line', { x1: 240, y1: y + 28, x2: 418, y2: 86 + j * 76 + 28, stroke: C.b, 'stroke-width': i === j ? 1.2 : 1.8 }, g3), i: i, j: j });
      });
      S.s3.push({ r: el('rect', { x: 440, y: y + 10, width: 0, height: 36, rx: 5, fill: C.b }, g3), w: NEWS[i] * 150 });
    });
    S.dots = ITEMS.map(function (n, i) { el('circle', { cx: 240, cy: 114 + i * 76, r: 7, fill: C.b }, g3); return el('circle', { cx: 418, cy: 114 + i * 76, r: 7, fill: C.b }, g3); });
    S.o3 = ITEMS.map(function (n, i) {
      var g = el('g', {}, g3), rank = ORD.indexOf(i);
      T(g, 622, 86 + i * 76 + 34, (rank + 1) + '位', { 'font-size': 19, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
      return g;
    });
    S.p3 = TZ.panel(g3, PX, 150, 'PRM', C.b, [['離れたアイテムとの', 16], ['関係も直接計算する', 16], null, ['好みのベクトルは', 16], ['別のモデルで先に学ぶ', 16], null, ['全件の点数を1回の', 16, C.b, 600], ['計算で出す', 16, C.b, 600]]);
    TZ.note(g3, '模式図（点数は例）');

    // ===== scene 4: Table 6 =====
    var g4 = S.g[3], X0 = 180, W = 390 / 7;
    T(g4, 70, 52, 'リランキングをしない場合からの改善率', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('line', { x1: X0, x2: X0, y1: 72, y2: 478, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.s4 = ROWS.map(function (r, i) {
      var y = 80 + i * 102;
      T(g4, X0 - 14, y + 48, r[0], { 'font-size': 17, 'font-weight': 600, fill: C.ink, 'text-anchor': 'end' });
      return [C.a, BM, C.b].map(function (c, k) {
        return { r: el('rect', { x: X0, y: y + k * 28, width: 0, height: 25, fill: c }, g4), w: r[k + 1] * W,
          n: T(g4, X0 + r[k + 1] * W + 10, y + k * 28 + 19, '+' + (r[k + 1] === 2.6 ? '2.6' : r[k + 1].toFixed(2)) + '%', { 'font-size': 16, 'font-weight': k === 2 ? 700 : 500, fill: k === 0 ? C.a : k === 2 ? C.b : C.ink }) };
      });
    });
    S.p4 = TZ.panel(g4, PX + 20, 170, '', C.b, [['■ DLCM（RNN）', 16, C.a, 600], ['■ PRM（個人化なし）', 16, '#5F7FDB', 600], ['■ PRM（個人化あり）', 16, C.b, 600], null, ['利用者は方法ごとに', 16], ['数十万人', 16]]);
    TZ.note(g4, '論文の Table 6 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['採点に使うもの', 'リスト全体と利用者の好み'], ['採点の回数', '全件を1回の計算で']],
      venue: 'RECSYS 2019', title: ['Personalized Re-ranking', 'for Recommendation'], tsize: 34,
      sub: '推薦のための個人化されたリランキング',
      authors: ['Changhua Pei, Yi Zhang, Yongfeng Zhang, Fei Sun, Xiao Lin,', 'Hanxiao Sun, Jian Wu, Peng Jiang, Junfeng Ge, Wenwu Ou'], url: 'arxiv.org/abs/1904.06813'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (r, i) {
      r.g.setAttribute('opacity', seg(t, 0.5 + i * 0.55, 1.0 + i * 0.55));
      r.r.setAttribute('width', r.w * seg(t, 0.9 + i * 0.55, 1.7 + i * 0.55));
    });
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.6));
    S.s2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.6 + i * 1.8, 9.3 + i * 1.8)); });
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));
    S.pv.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.8 + i * 0.15, 17.3 + i * 0.15)); });
    S.arc.forEach(function (a) { a.e.setAttribute('opacity', 0.5 * seg(t, 18.0 + a.j * 0.4, 18.5 + a.j * 0.4)); });
    S.dots.forEach(function (d, j) { d.setAttribute('opacity', seg(t, 18.0 + j * 0.4, 18.5 + j * 0.4)); });
    S.s3.forEach(function (r) { r.r.setAttribute('width', r.w * seg(t, 20.2, 21.0)); });
    S.o3.forEach(function (g) { g.setAttribute('opacity', seg(t, 21.0, 21.6)); });
    S.p3.setAttribute('opacity', seg(t, 17.6, 18.4));
    S.s4.forEach(function (p, i) {
      p.forEach(function (b, k) {
        var q = seg(t, 24.8 + i * 0.7 + k * 0.3, 25.6 + i * 0.7 + k * 0.3);
        b.r.setAttribute('width', b.w * q); b.n.setAttribute('opacity', q);
      });
    });
    S.p4.setAttribute('opacity', seg(t, 25.0, 25.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
