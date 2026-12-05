// ---- shared helpers for the geo-experiment explainer teasers (Japanese-only pages) ----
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
  function title(g, o) {
    var n = o.cards.length, w = 310, gap = 50, x = 480 - (n * w + (n - 1) * gap) / 2;
    o.cards.forEach(function (c, i) {
      var cx = x + i * (w + gap);
      el('rect', { x: cx, y: 40, width: w, height: 70, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 68, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 96, c[1], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 168, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.2 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 218 + i * 40, 'font-size': o.tsize || 32, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 218 + o.title.length * 40;
    T(g, 480, y + 2, o.sub, { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 48 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 58 + o.authors.length * 26 + 18, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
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
// teaser-scenes.js - Athey, Bayati, Doudchenko, Imbens & Khosravi,
// Matrix Completion Methods for Causal Panel Data Models (JASA 2021; read as arXiv:1710.10251v5, Apr 2022).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図).
// Scene 4 summarizes the qualitative findings and rank 4-12 reported in Section 7 text (no numbers read off plots).
// Colours: orange = missing treated entries & single-direction methods; blue = MC-NNM.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'パネルデータで処置後の反実仮想を測る問題は、<span class="A">欠測した行列</span>を埋める問題として書ける。', en: '' },
    { ja: '<span class="A">縦の回帰（SC）</span>は縦長の行列で、<span class="A">横の回帰</span>は横長の行列で観測が足りず崩れる。', en: '' },
    { ja: '<span class="B">MC-NNM</span> は二方向固定効果を切り出し、残りを核ノルム罰則つきの低ランク行列で補完する。', en: '' },
    { ja: 'たばこデータと株式データの検証で、MC-NNM は段階的導入でも縦横比が変わっても安定した。', en: '' },
    { ja: '縦・横の回帰を同じ目的関数で統一し、行列の形と導入時期のずれに適応する推定法である。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 665;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: causal panel as matrix completion =====
    var g1 = S.g[0];
    T(g1, 80, 92, '対照潜在結果の行列 Y(0)（段階的導入の例）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    T(g1, 80, 120, '時点 t →', { 'font-size': 14, fill: C.muted });
    T(g1, 56, 275, '単位 i', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle', transform: 'rotate(-90 56 275)' });
    var rows = 6, cols = 8, cw = 62, ch = 46, gx = 80, gy = 136;
    // cutoffs: number of observed periods per unit (staggered adoption)
    var cut = [8, 8, 6, 5, 3, 2];
    S.m1 = [];
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var miss = c >= cut[r];
        var x = gx + c * cw, y = gy + r * ch;
        var rect = el('rect', { x: x, y: y, width: cw - 6, height: ch - 6, rx: 6, fill: miss ? '#FCEBDF' : C.panel, stroke: miss ? C.a : C.hair, 'stroke-width': miss ? 1.8 : 1.2 }, g1);
        var txt = el('text', { x: x + (cw - 6) / 2, y: y + (ch - 6) / 2 + 6, 'font-size': 16, 'font-weight': miss ? 700 : 500, fill: miss ? C.a : C.muted, 'text-anchor': 'middle' }, g1);
        txt.textContent = miss ? '?' : '✓';
        if (miss) S.m1.push({ rect: rect, txt: txt, d: (r + c) * 0.14 });
      }
    }
    el('rect', { x: 80, y: 432, width: 16, height: 16, rx: 3, fill: C.panel, stroke: C.hair }, g1);
    T(g1, 104, 446, '未処置セル（観測 O）', { 'font-size': 14, fill: C.ink });
    el('rect', { x: 280, y: 432, width: 16, height: 16, rx: 3, fill: '#FCEBDF', stroke: C.a }, g1);
    T(g1, 304, 446, '処置セルの Y(0)（欠測 M）', { 'font-size': 14, fill: C.a, 'font-weight': 600 });
    S.p1 = TZ.panel(g1, PX, 160, '処置 ＝ 欠測', C.a, [
      ['処置されたセルでは', 15],
      ['Y(1) だけが観測され', 15],
      ['Y(0) が欠測になる', 15, C.a, 600],
      null,
      ['社会科学では欠測が', 15, C.muted],
      ['時間方向に相関する', 15, C.muted]
    ]);
    TZ.note(g1, '模式図');

    // ===== scene 2: thin vs fat matrices break single-direction regressions =====
    var g2 = S.g[1];
    // Left: thin matrix (N >> T)
    T(g2, 180, 96, '縦長（N ≫ T）', { 'font-size': 17, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    el('rect', { x: 120, y: 116, width: 120, height: 240, rx: 8, fill: C.panel, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('rect', { x: 196, y: 246, width: 44, height: 110, rx: 4, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.5 }, g2);
    T(g2, 218, 306, '?', { 'font-size': 20, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    S.ar2a = el('line', { x1: 132, y1: 180, x2: 226, y2: 180, stroke: C.b, 'stroke-width': 3.5 }, g2);
    T(g2, 180, 386, '横の回帰（HR-EN）は動く', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    S.x2a = T(g2, 180, 412, '縦の回帰（VT-EN）は時点不足で崩れる', { 'font-size': 14, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });

    // Right: fat matrix (T >> N)
    T(g2, 470, 96, '横長（T ≫ N）', { 'font-size': 17, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    el('rect', { x: 350, y: 176, width: 240, height: 120, rx: 8, fill: C.panel, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('rect', { x: 470, y: 252, width: 120, height: 44, rx: 4, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.5 }, g2);
    T(g2, 530, 281, '?', { 'font-size': 20, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    S.ar2b = el('line', { x1: 410, y1: 188, x2: 410, y2: 282, stroke: C.b, 'stroke-width': 3.5 }, g2);
    T(g2, 470, 386, '縦の回帰（SC / VT-EN）は動く', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    S.x2b = T(g2, 470, 412, '横の回帰（HR-EN）は単位不足で崩れる', { 'font-size': 14, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });

    S.p2 = TZ.panel(g2, PX, 160, '片方向回帰の限界', C.a, [
      ['横の回帰', 15, C.ink, 600],
      ['時間パターンを単位間で共有', 14, C.muted],
      null,
      ['縦の回帰', 15, C.ink, 600],
      ['単位間の関係を時間で共有', 14, C.muted],
      null,
      ['行列の形が合わないと', 15, C.a, 600],
      ['推定が不安定になる', 15, C.a, 600]
    ]);
    TZ.note(g2, '模式図');

    // ===== scene 3: MC-NNM decomposition & singular value shrinkage =====
    var g3 = S.g[2];
    T(g3, 70, 96, 'MC-NNM の分解と特異値の縮小（soft-impute）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    // Matrix Y -> L + Gamma + Delta
    el('rect', { x: 70, y: 126, width: 120, height: 110, rx: 8, fill: C.panel, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('rect', { x: 132, y: 184, width: 52, height: 46, rx: 4, fill: '#FCEBDF', stroke: C.a }, g3);
    T(g3, 130, 168, 'Y', { 'font-size': 20, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    T(g3, 158, 213, '?', { 'font-size': 16, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    T(g3, 210, 186, '≈', { 'font-size': 22, fill: C.muted, 'text-anchor': 'middle' });

    // Low-rank L (blue)
    S.l3 = el('g', {}, g3);
    el('rect', { x: 232, y: 126, width: 110, height: 110, rx: 8, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.l3);
    T(S.l3, 287, 174, '低ランク L', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.l3, 287, 198, '核ノルム罰則', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });

    T(g3, 362, 186, '+', { 'font-size': 22, fill: C.muted, 'text-anchor': 'middle' });

    // Fixed effects Gamma + Delta
    S.fe3 = el('g', {}, g3);
    el('rect', { x: 384, y: 126, width: 34, height: 110, rx: 6, fill: C.panel, stroke: C.ink, 'stroke-width': 1.4 }, S.fe3);
    T(S.fe3, 401, 186, 'Γ', { 'font-size': 17, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(S.fe3, 434, 186, '+', { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    el('rect', { x: 450, y: 164, width: 110, height: 34, rx: 6, fill: C.panel, stroke: C.ink, 'stroke-width': 1.4 }, S.fe3);
    T(S.fe3, 505, 187, 'Δᵀ', { 'font-size': 17, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(S.fe3, 474, 256, '二方向固定効果（罰則なし）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    // Singular value shrinkage bars at bottom
    T(g3, 70, 304, '特異値を軟閾値で縮めてランクを自動調整', { 'font-size': 15, fill: C.muted });
    el('line', { x1: 70, x2: 560, y1: 430, y2: 430, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    var sv = [105, 76, 52, 34, 20, 14, 10], thr = 28;
    S.sv3 = [];
    sv.forEach(function (v, i) {
      var x = 92 + i * 64;
      el('rect', { x: x, y: 430 - v, width: 38, height: v, rx: 4, fill: C.gray, opacity: 0.55 }, g3);
      var kept = Math.max(0, v - thr);
      var bar = el('rect', { x: x, y: 430 - v, width: 38, height: v, rx: 4, fill: C.b }, g3);
      S.sv3.push({ bar: bar, v: v, kept: kept });
      T(g3, x + 19, 452, 'σ' + (i + 1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    S.th3 = el('line', { x1: 70, x2: 560, y1: 430 - thr, y2: 430 - thr, stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '6 5', opacity: 0 }, g3);
    S.tl3 = T(g3, 560, 430 - thr - 8, '閾値 λ|O|/2', { 'font-size': 14, 'font-weight': 600, fill: C.a, 'text-anchor': 'end' });

    S.p3 = TZ.panel(g3, PX, 160, 'MC-NNM の強み', C.b, [
      ['凸最適化で高速に解ける', 15, C.b, 600],
      null,
      ['固定効果は罰則せず', 15],
      ['推定の偏りを抑える', 15],
      null,
      ['λ は交差検証で選ぶ', 15, C.muted]
    ]);
    TZ.note(g3, '模式図');

    // ===== scene 4: empirical comparison matrix from Section 6 text =====
    var g4 = S.g[3];
    T(g4, 70, 92, '株式データ（N×T = 4900）の縦横比による比較', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var cols4 = ['縦長\n490×10', '正方形付近\n70×70', '横長\n10×490'];
    var rows4 = [
      { name: 'HR-EN（横）', col: C.a, vals: ['良好', '劣る', '崩れる'] },
      { name: 'VT-EN（縦）', col: C.a, vals: ['崩れる', '劣る', '良好'] },
      { name: 'MC-NNM', col: C.b, vals: ['最良並み', '最良', '最良並み'] }
    ];
    var cx0 = 215, cw4 = 138, cy0 = 165, rh4 = 78;
    cols4.forEach(function (label, j) {
      var parts = label.split('\n');
      T(g4, cx0 + j * cw4 + cw4 / 2, 130, parts[0], { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      T(g4, cx0 + j * cw4 + cw4 / 2, 150, parts[1], { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    S.cells4 = [];
    rows4.forEach(function (row, i) {
      var y = cy0 + i * rh4;
      T(g4, cx0 - 16, y + 38, row.name, { 'font-size': 15, 'font-weight': 650, fill: row.col, 'text-anchor': 'end' });
      row.vals.forEach(function (v, j) {
        var g = el('g', {}, g4);
        var isGood = row.col === C.b;
        var isBad = v === '崩れる';
        var bg = isGood ? C.bsoft : isBad ? '#FCEBDF' : C.panel;
        var st = isGood ? C.b : isBad ? C.a : C.hair;
        var fc = isGood ? C.b : isBad ? C.a : C.ink;
        el('rect', { x: cx0 + j * cw4 + 8, y: y + 6, width: cw4 - 16, height: rh4 - 16, rx: 8, fill: bg, stroke: st, 'stroke-width': isGood || isBad ? 1.8 : 1.2 }, g);
        T(g, cx0 + j * cw4 + cw4 / 2, y + 41, v, { 'font-size': 15, 'font-weight': isGood || isBad ? 650 : 500, fill: fc, 'text-anchor': 'middle' });
        S.cells4.push({ g: g, t0: 25.0 + i * 0.9 + j * 0.25 });
      });
    });
    S.p4 = TZ.panel(g4, PX, 155, '2つの実データ検証', C.b, [
      ['たばこ（N=38, T=31）', 15, C.ink, 600],
      ['段階的導入（Nt=35）で', 14, C.muted],
      ['VT-EN・DID は不調', 14, C.a],
      ['MC-NNM が最良', 15, C.b, 600],
      null,
      ['株式（2,453銘柄・50標本）', 15, C.ink, 600],
      ['推定ランク 4〜12 で', 14, C.muted],
      ['縦横比に自動適応', 15, C.b, 600]
    ]);
    TZ.note(g4, '論文 7 節の本文の記述（RMSE 数値は図のみのため非掲載）');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['目的関数の統一', '縦・横・DID を包摂'], ['株式データの推定ランク', '4〜12 で縦横比に適応']],
      venue: 'JOURNAL OF THE AMERICAN STATISTICAL ASSOCIATION 2021',
      title: ['Matrix Completion Methods', 'for Causal Panel Data Models'], tsize: 30,
      sub: '因果パネルデータモデルのための行列補完法',
      authors: ['Susan Athey, Mohsen Bayati, Nikolay Doudchenko,', 'Guido Imbens, Khashayar Khosravi'],
      url: 'arxiv.org/abs/1710.10251'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1
    S.m1.forEach(function (m) {
      var k = seg(t, 1.0 + m.d, 1.6 + m.d);
      m.rect.setAttribute('opacity', 0.25 + 0.75 * k);
      m.txt.setAttribute('opacity', k);
    });
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.6));
    // scene 2
    S.ar2a.setAttribute('opacity', seg(t, 9.0, 9.8));
    S.x2a.setAttribute('opacity', seg(t, 10.2, 10.9));
    S.ar2b.setAttribute('opacity', seg(t, 11.2, 12.0));
    S.x2b.setAttribute('opacity', seg(t, 12.4, 13.1));
    S.p2.setAttribute('opacity', seg(t, 13.0, 13.8));
    // scene 3
    S.l3.setAttribute('opacity', seg(t, 16.8, 17.5));
    S.fe3.setAttribute('opacity', seg(t, 17.6, 18.3));
    var ks = seg(t, 19.0, 20.6);
    S.th3.setAttribute('opacity', seg(t, 18.5, 19.1));
    S.tl3.setAttribute('opacity', seg(t, 18.5, 19.1));
    S.sv3.forEach(function (b) {
      var h = b.v + (b.kept - b.v) * ks;
      b.bar.setAttribute('height', h);
      b.bar.setAttribute('y', 430 - h);
    });
    S.p3.setAttribute('opacity', seg(t, 20.8, 21.6));
    // scene 4
    S.cells4.forEach(function (c) {
      c.g.setAttribute('opacity', seg(t, c.t0, c.t0 + 0.55));
    });
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
