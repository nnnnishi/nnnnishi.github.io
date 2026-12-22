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
// teaser-scenes.js — Wang et al., Beyond Item Dissimilarities: Diversifying by Intent in Recommender Systems (KDD 2025).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図) with toy values; scene 4 plots the changes
// stated in Section 4.2 and Appendix A.1 of arXiv:2405.12327v3.
// Colours: orange = diversifying by item similarity only; blue = intent diversification.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '推薦の多様化の多くは、<span class="A">アイテムどうしの類似度</span>だけを見て、似たものを避ける。', en: '' },
    { ja: '利用者の行動は意図に左右され、意図は同じ人でも時間帯によって変わる。', en: '' },
    { ja: '上のアイテムに興味がなかったと仮定し、<span class="B">その意図の信念を下げてから</span>次を選ぶ。', en: '' },
    { ja: 'YouTube の A/B テストでは、<span class="B">意図による多様化</span>を加えると DAU と楽しさの指標が増えた。', en: '' },
    { ja: '意図の信念を位置ごとに更新して並べると、さまざまな意図に応えるページになる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  var NAMES = ['探索', '学び', 'ゲーム', '娯楽'];

  // scene 1: toy item map; PICKS are mutually distant points
  var PTS = (function () {
    var r = H.rng(7), out = [], cs = [[190, 170], [470, 150], [230, 370], [500, 360]];
    cs.forEach(function (c) { for (var i = 0; i < 9; i++) { var a = i * 0.7 + r(), d = 18 + r() * 52; out.push([c[0] + Math.cos(a * 1.9) * d, c[1] + Math.sin(a * 1.9) * d]); } });
    return out;
  })();
  var PICKS = [2, 12, 21, 31];

  // scene 2: toy beliefs of one user at two times of day
  var MORN = [0.12, 0.20, 0.08, 0.60], EVE = [0.45, 0.15, 0.30, 0.10];

  // scene 3: posterior ∝ prior × (1 − Q) for the served intent, Q = 0.5, equal quality scores
  var ST = [[0.42, 0.28, 0.20, 0.10]], ORD = [];
  (function () {
    for (var s = 0; s < 5; s++) {
      var p = ST[s].slice(), k = p.indexOf(Math.max.apply(null, p)); ORD.push(k);
      p[k] *= 0.5; var z = p.reduce(function (a, b) { return a + b; }, 0);
      ST.push(p.map(function (v) { return v / z; }));
    }
  })();

  // scene 4: stated in the text
  var RES = [['探索となじみの意図', [['楽しさの総合指標', 0.09], ['DAU', 0.05]]],
             ['クリエイターの意図', [['DAU', 0.05], ['サイト全体の視聴数', 0.04]]],
             ['動画の長さの意図', [['楽しさの総合指標', 0.06]]]];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 50, 'アイテムの地図（近いほど似ている）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('rect', { x: 70, y: 70, width: 560, height: 390, rx: 12, fill: '#fff', stroke: C.hair, 'stroke-width': 1.5 }, g1);
    PTS.forEach(function (p) { el('circle', { cx: p[0], cy: p[1], r: 8, fill: C.gray }, g1); });
    S.s1 = PICKS.map(function (k, i) {
      var g = el('g', {}, g1), p = PTS[k];
      el('circle', { cx: p[0], cy: p[1], r: 19, fill: C.a }, g);
      T(g, p[0], p[1] + 6, String(i + 1), { 'font-size': 17, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' });
      return g;
    });
    S.p1 = TZ.panel(g1, PX, 190, '類似度による多様化', C.a, [['互いに離れたアイテムを', 16], ['選んで並べる', 16], null, ['利用者がいま何を', 16, C.ink, 600], ['したいのかは見ない', 16, C.ink, 600]]);
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    S.s2 = [['朝の移動中', 70, MORN], ['夜の家族の時間', 370, EVE]].map(function (r) {
      var g = el('g', {}, g2);
      el('rect', { x: r[1], y: 90, width: 280, height: 330, rx: 14, fill: C.panel }, g);
      T(g, r[1] + 140, 128, r[0], { 'font-size': 18, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      var bars = r[2].map(function (v, i) {
        var y = 160 + i * 62;
        T(g, r[1] + 20, y + 23, NAMES[i], { 'font-size': 16, fill: C.ink });
        return { r: el('rect', { x: r[1] + 84, y: y, width: 0, height: 34, rx: 5, fill: C.b }, g), w: v / 0.6 * 170 };
      });
      return { g: g, bars: bars };
    });
    S.p2 = TZ.panel(g2, PX, 180, '意図の確率を予測', C.b, [['過去の視聴、セッション', 16], ['の長さ、時間帯などから', 16], ['ページごとに予測する', 16], null, ['棒が長いほど', 15, C.muted], ['その意図の確率が高い', 15, C.muted]]);
    TZ.note(g2, '模式図（値は解説者が置いた例）');

    // ===== scene 3 =====
    var g3 = S.g[2];
    T(g3, 70, 50, '意図の信念', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.b3 = NAMES.map(function (n, i) {
      var y = 70 + i * 48;
      T(g3, 70, y + 24, n, { 'font-size': 16, fill: C.ink });
      el('rect', { x: 140, y: y, width: 440, height: 34, rx: 5, fill: C.panel }, g3);
      return { r: el('rect', { x: 140, y: y, width: 0, height: 34, rx: 5, fill: C.b }, g3), n: el('text', { x: 592, y: y + 24, 'font-size': 16, 'font-weight': 600, fill: C.b }, g3) };
    });
    T(g3, 70, 304, '上の位置から並べたアイテム', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.s3 = ORD.map(function (k, i) {
      var x = 70 + i * 116, g = el('g', {}, g3);
      el('rect', { x: x, y: 322, width: 104, height: 110, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, g);
      T(g, x + 52, 362, (i + 1) + ' 番目', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
      T(g, x + 52, 398, NAMES[k], { 'font-size': 19, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
      return g;
    });
    S.p3 = TZ.panel(g3, PX, 130, '位置ごとの更新', C.b, [['選んだアイテムに', 16], ['興味がなかったと', 16], ['仮定する', 16], null, ['応える意図の信念は下がり', 16], ['ほかの意図の比重が上がる', 16]]);
    TZ.note(g3, '模式図（Q = 0.5、品質スコアは同じとした例）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 46, '多様化を加えたときの変化（論文の本文の値）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var X0 = 240, XS = 3700, y = 84; S.r4 = [];
    el('line', { x1: X0, x2: X0, y1: 70, y2: 470, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    RES.forEach(function (gr) {
      T(g4, X0 + 12, y + 8, gr[0], { 'font-size': 16, 'font-weight': 600, fill: C.muted });
      y += 22;
      gr[1].forEach(function (r) {
        T(g4, X0 - 14, y + 25, r[0], { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
        var b = el('rect', { x: X0, y: y, width: 0, height: 36, fill: C.b }, g4);
        var n = T(g4, X0 + r[1] * XS + 10, y + 25, '+' + r[1].toFixed(2) + '%', { 'font-size': 17, 'font-weight': 600, fill: C.b });
        S.r4.push({ b: b, n: n, w: r[1] * XS }); y += 46;
      });
      y += 24;
    });
    S.p4 = TZ.panel(g4, PX + 20, 170, 'オンライン実験', C.b, [['YouTube のトップページ', 16], ['本番の推薦と比べた', 16], null, ['DAU = 1日の利用者数', 15, C.muted], null, ['期間と絶対値は', 15, C.muted], ['公開されていない', 15, C.muted]]);
    TZ.note(g4, '論文の 4.2 節と付録 A.1 の本文の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['DAU（探索となじみの意図）', '+0.05%'], ['楽しさの総合指標', '+0.09%']],
      venue: 'KDD 2025', title: ['Beyond Item Dissimilarities: Diversifying', 'by Intent in Recommender Systems'], tsize: 30,
      sub: '推薦システムにおける意図による多様化', authors: ['Yuyan Wang, Cheenar Banerjee, Samer Chucri, Fabio Soldo,', 'Sriraj Badam, Ed H. Chi, Minmin Chen'], url: 'arxiv.org/abs/2405.12327'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 1.2 + i * 0.7, 1.7 + i * 0.7)); });
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.6));
    S.s2.forEach(function (p, i) {
      p.g.setAttribute('opacity', seg(t, 8.4 + i * 1.6, 9.0 + i * 1.6));
      p.bars.forEach(function (b, j) { b.r.setAttribute('width', b.w * seg(t, 9.0 + i * 1.6 + j * 0.12, 9.7 + i * 1.6 + j * 0.12)); });
    });
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));
    var k = [0, 1, 2, 3, 4].map(function (i) { return seg(t, 17.2 + i * 0.95, 17.8 + i * 0.95); });
    S.s3.forEach(function (g, i) { g.setAttribute('opacity', k[i]); });
    S.b3.forEach(function (b, j) {
      var v = ST[0][j];
      for (var i = 0; i < 5; i++) v += (ST[i + 1][j] - ST[i][j]) * k[i];
      b.r.setAttribute('width', v / 0.45 * 440 * seg(t, 16.2, 16.9));
      b.n.textContent = v.toFixed(2);
    });
    S.p3.setAttribute('opacity', seg(t, 16.8, 17.6));
    S.r4.forEach(function (r, i) {
      r.b.setAttribute('width', r.w * seg(t, 24.8 + i * 0.5, 25.5 + i * 0.5));
      r.n.setAttribute('opacity', seg(t, 25.3 + i * 0.5, 25.7 + i * 0.5));
    });
    S.p4.setAttribute('opacity', seg(t, 25.0, 25.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
