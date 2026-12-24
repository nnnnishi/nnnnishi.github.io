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
// teaser-scenes.js — Jiang et al., Beyond Greedy Ranking: Slate Optimization via List-CVAE (ICLR 2019).
// Unofficial explainer. Scenes 1-3 are schematics with toy scores (labelled 模式図). Scene 4 restates the
// generalization test from the text of Section 4.2 (the paper reports click counts only in plots, so none are drawn).
// Colours: orange = greedy ranking; blue = List-CVAE.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '推薦では、文書を<span class="A">1件ずつ採点して点数の高い順に並べる</span>ことが多い。', en: '' },
    { ja: 'しかし反応は表示する位置や一緒に並ぶ文書によっても変わる。', en: '' },
    { ja: '<span class="B">List-CVAE</span> は反応とリストの関係を学び、望ましい反応を指定してリストを丸ごと生成する。', en: '' },
    { ja: '購入の多いリストを学習データから除いても、<span class="B">最適に近いリスト</span>を生成できた。', en: '' },
    { ja: '望ましい反応からリストを作る。評価には反応を予測するモデルを使った。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 700;
  var DOC = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'], SC = [0.42, 0.88, 0.30, 0.71, 0.55, 0.80, 0.24, 0.63], TOP = [1, 5, 3, 7, 4];
  // scene 3: condition value -> toy slate and which positions respond
  var GEN = [{ c: 1, s: ['C', 'G', 'A', 'E', 'C'], r: [0, 0, 1, 0, 0] }, { c: 3, s: ['D', 'A', 'H', 'E', 'B'], r: [1, 0, 1, 0, 1] }, { c: 5, s: ['F', 'D', 'A', 'H', 'B'], r: [1, 1, 1, 1, 1] }];
  var RES = [[4, '最適に近いリストを生成', 1], [3, '最適に近いリストを生成', 1], [2, '貪欲に並べる方法をすべて上回る', 1], [1, '文書どうしの影響をあまり学べない', 0]];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: greedy =====
    var g1 = S.g[0];
    T(g1, 70, 60, '文書ごとの点数', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.s1 = DOC.map(function (d, i) {
      var x = 70 + i * 68, h = SC[i] * 210;
      T(g1, x + 26, 318, d, { 'font-size': 19, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
      return { r: el('rect', { x: x, y: 290, width: 52, height: 0, rx: 5, fill: C.gray }, g1), h: h, k: TOP.indexOf(i) };
    });
    el('line', { x1: 62, x2: 610, y1: 291, y2: 291, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, 70, 368, '点数の高い順に5件', { 'font-size': 17, 'font-weight': 600, fill: C.a });
    S.c1 = TOP.map(function (d, i) {
      var g = el('g', {}, g1);
      el('rect', { x: 70 + i * 108, y: 384, width: 96, height: 66, rx: 9, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, g);
      T(g, 118 + i * 108, 425, DOC[d], { 'font-size': 23, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
      return g;
    });
    S.p1 = TZ.panel(g1, PX, 170, '貪欲なランキング', C.a, [['文書を1件ずつ見て', 17], ['反応の確率を予測する', 17], null, ['隣に何が並ぶかは', 17], ['点数に入らない', 17]]);
    TZ.note(g1, '模式図（点数は例）');

    // ===== scene 2: biases =====
    var g2 = S.g[1];
    T(g2, 70, 66, '位置の影響', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    S.pos = [150, 118, 86, 60, 42].map(function (h, i) {
      var x = 70 + i * 112;
      T(g2, x + 48, 264, (i + 1) + '番目', { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' });
      return { r: el('rect', { x: x, y: 238, width: 96, height: 0, rx: 5, fill: '#8793A5' }, g2), h: h };
    });
    S.ctx = el('g', {}, g2);
    T(S.ctx, 70, 322, '一緒に並ぶ文書の影響', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    [['A', 'B', '競い合う'], ['C', 'D', '補い合う']].forEach(function (p, k) {
      var x = 70 + k * 290;
      [p[0], p[1]].forEach(function (n, j) {
        el('rect', { x: x + j * 160, y: 344, width: 80, height: 64, rx: 9, fill: '#F2F4F7', stroke: C.gray, 'stroke-width': 1.8 }, S.ctx);
        T(S.ctx, x + j * 160 + 40, 384, n, { 'font-size': 21, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
      });
      el('path', { d: 'M' + (x + 86) + ' 376H' + (x + 154), stroke: C.muted, 'stroke-width': 2, 'stroke-dasharray': k ? 'none' : '5 4', fill: 'none' }, S.ctx);
      T(S.ctx, x + 120, 440, p[2], { 'font-size': 17, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    });
    S.p2 = TZ.panel(g2, PX, 150, '反応を変えるもの', C.ink, [['目立つ位置ほど', 17], ['注目されやすい', 17], null, ['同じリストの文書は', 17], ['互いに影響し合う', 17]]);
    TZ.note(g2, '模式図（棒の高さは例）');

    // ===== scene 3: conditional generation =====
    var g3 = S.g[2];
    T(g3, 70, 66, '指定する反応の合計 c', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    el('line', { x1: 80, x2: 330, y1: 112, y2: 112, stroke: C.gray, 'stroke-width': 7, 'stroke-linecap': 'round' }, g3);
    [0, 1, 2, 3, 4, 5].forEach(function (v) { T(g3, 80 + v * 50, 148, String(v), { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' }); });
    S.kn = el('circle', { cy: 112, r: 13, fill: C.b, stroke: '#fff', 'stroke-width': 3 }, g3);
    el('path', { d: 'M205 164V206M196 198L205 208L214 198', stroke: C.muted, 'stroke-width': 2.2, fill: 'none' }, g3);
    el('rect', { x: 115, y: 218, width: 180, height: 74, rx: 11, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, g3);
    T(g3, 205, 263, '復号器', { 'font-size': 21, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    el('circle', { cx: 430, cy: 255, r: 32, fill: C.b }, g3);
    T(g3, 430, 263, 'z', { 'font-size': 24, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' });
    T(g3, 480, 250, '事前分布から引いた', { 'font-size': 16, fill: C.muted });
    T(g3, 480, 274, '潜在変数', { 'font-size': 16, fill: C.muted });
    el('path', { d: 'M392 255H306M315 246L305 255L315 264', stroke: C.muted, 'stroke-width': 2.2, fill: 'none' }, g3);
    el('path', { d: 'M205 300V338M196 330L205 340L214 330', stroke: C.muted, 'stroke-width': 2.2, fill: 'none' }, g3);
    S.sl = [0, 1, 2, 3, 4].map(function (i) {
      return { r: el('rect', { x: 70 + i * 108, y: 352, width: 96, height: 66, rx: 9, 'stroke-width': 2 }, g3),
        t: el('text', { x: 118 + i * 108, y: 393, 'font-size': 23, 'font-weight': 650, 'text-anchor': 'middle' }, g3) };
    });
    T(g3, 70, 450, '青：クリックされると見込まれる文書', { 'font-size': 16, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 130, 'List-CVAE', C.b, [['学習では、反応つきの', 16], ['リストをまねる', 16], null, ['生成では、全件が', 16, C.b, 600], ['クリックされたことを', 16, C.b, 600], ['条件に入れる', 16, C.b, 600], null, ['5件をまとめて決め、', 16], ['1件ずつは並べない', 16]]);
    TZ.note(g3, '模式図（リストの中身は例）');

    // ===== scene 4: generalization =====
    var g4 = S.g[3];
    T(g4, 70, 58, '学習に使ったリストの購入数（5件中）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    T(g4, 470, 58, 'List-CVAE の結果', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.s4 = RES.map(function (r, i) {
      var y = 84 + i * 96, g = el('g', {}, g4), cells = [];
      for (var v = 0; v <= 5; v++) {
        var on = v <= r[0], q = el('g', {}, g);
        el('rect', { x: 70 + v * 58, y: y, width: 48, height: 56, rx: 8, fill: on ? '#E3E8EF' : '#fff', stroke: C.gray, 'stroke-width': 1.6, 'stroke-dasharray': on ? 'none' : '5 4' }, q);
        T(q, 94 + v * 58, y + 36, String(v), { 'font-size': 20, 'font-weight': 600, fill: on ? C.ink : '#A3ADBB', 'text-anchor': 'middle' });
        if (!on) el('line', { x1: 78 + v * 58, x2: 110 + v * 58, y1: y + 48, y2: y + 8, stroke: '#A3ADBB', 'stroke-width': 2 }, q);
        cells.push(q);
      }
      var res = el('g', {}, g);
      el('rect', { x: 470, y: y, width: 420, height: 56, rx: 9, fill: r[2] ? C.bsoft : '#EEF0F3' }, res);
      T(res, 490, y + 36, r[1], { 'font-size': 20, 'font-weight': 650, fill: r[2] ? C.b : C.muted });
      return { g: g, res: res };
    });
    T(g4, 70, 484, '斜線の購入数のリストは学習データから除いた', { 'font-size': 16, fill: C.muted });
    TZ.note(g4, '論文の 4.2 節の文章から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['生成の条件', '望ましい利用者の反応'], ['文書の集合', '200万件まで試した']],
      venue: 'ICLR 2019', title: ['Beyond Greedy Ranking:', 'Slate Optimization via List-CVAE'], tsize: 34,
      sub: '貪欲なランキングを超えて：List-CVAE による推薦リストの最適化',
      authors: ['Ray Jiang, Sven Gowal, Yuqiu Qian,', 'Timothy A. Mann, Danilo J. Rezende'], url: 'arxiv.org/abs/1803.01682'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (r, i) {
      var h = r.h * seg(t, 0.6 + i * 0.15, 1.4 + i * 0.15);
      r.r.setAttribute('height', h); r.r.setAttribute('y', 290 - h);
      r.r.setAttribute('fill', r.k < 0 ? C.gray : H.mix(C.gray, C.a, seg(t, 3.0 + r.k * 0.3, 3.4 + r.k * 0.3)));
    });
    S.c1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 3.2 + i * 0.3, 3.6 + i * 0.3)); });
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    S.pos.forEach(function (r, i) {
      var h = r.h * seg(t, 8.6 + i * 0.2, 9.4 + i * 0.2);
      r.r.setAttribute('height', h); r.r.setAttribute('y', 238 - h);
    });
    S.ctx.setAttribute('opacity', seg(t, 10.8, 11.6));
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));
    var k = t < 18.4 ? 0 : t < 20.4 ? 1 : 2, G = GEN[k];
    var c = 1 + 2 * seg(t, 17.6, 18.4) + 2 * seg(t, 19.6, 20.4);
    S.kn.setAttribute('cx', 80 + c * 50);
    S.sl.forEach(function (s, i) {
      s.r.setAttribute('fill', G.r[i] ? C.b : '#fff'); s.r.setAttribute('stroke', G.r[i] ? C.b : C.gray);
      s.t.setAttribute('fill', G.r[i] ? '#fff' : C.muted); s.t.textContent = G.s[i];
    });
    S.p3.setAttribute('opacity', seg(t, 16.8, 17.6));
    S.s4.forEach(function (r, i) {
      r.g.setAttribute('opacity', seg(t, 24.7 + i * 1.0, 25.3 + i * 1.0));
      r.res.setAttribute('opacity', seg(t, 25.4 + i * 1.0, 26.0 + i * 1.0));
    });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
