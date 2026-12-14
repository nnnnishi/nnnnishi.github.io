// =====================================================================
// teaser-scenes.js — S. Ikeda, N. Nishimura, S. Umetani,
// Operating Range Estimation for Price Optimization (ICDMW 2023, pp. 31-36), explainer by one of the authors.
// Source: abstract only + descriptions in later papers by the same authors (full text not read).
// Player: ../../../assets/teaser-engine.js.
// Scene 1: the price range a price optimiser searches is usually a given constant (模式図).
// Scene 2: estimate the range per product from past prices with association rules (abstract; 模式図, toy).
// Scene 3: adjust the estimates by an optimisation with shape constraints (abstract; 模式図, toy).
// Scene 4: what came next: the 2025 journal paper and Inokuma et al. (2025) (their texts).
// Scene 5: takeaway badges + title card.
// Colours: orange = fixed ranges / raw estimates; blue = data-driven, shape-constrained ranges.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '価格最適化は決められた範囲の中で価格を探すが、<span class="A">その範囲は定数で与えられることが多い</span>。', en: '' },
    { ja: '過去に設定した価格の記録から、<span class="B">相関ルールで商品ごとの価格の範囲を推定する</span>（抄録）。', en: '' },
    { ja: '推定した範囲を、<span class="B">形状制約を入れた最適化問題</span>を解いて調整する（抄録）。', en: '' },
    { ja: '同じ著者らの 2025 年の論文が推定の方法を3つに広げ、さらに利益の出る範囲の推定へ進んだ。', en: '' },
    { ja: '価格最適化の前提である価格の範囲を、過去の記録から決める問題を立てた。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 670;
  function op(node, v) { node.setAttribute('opacity', v.toFixed(3)); }

  var P = { x0: 90, x1: 590, yBot: 440, yTop: 140 };
  function X(u) { return P.x0 + u * (P.x1 - P.x0); }
  function Y(v) { return P.yBot - v * (P.yBot - P.yTop); }

  // toy past price changes per current-price bin (8 bins)
  var NB = 8, rnd = H.rng(21), COLS = [];
  for (var b = 0; b < NB; b++) {
    var u = 0.08 + b * 0.12, pts = [];
    var n = 3 + Math.floor(rnd() * 6);
    for (var k = 0; k < n; k++) pts.push(Math.min(0.96, Math.max(0.04, u + (rnd() * 2 - 1) * (0.06 + 0.1 * Math.sin(Math.PI * u)))));
    pts.sort(function (a, c) { return a - c; });
    COLS.push({ u: u, pts: pts });
  }
  // raw range = (2nd smallest, 2nd largest) as a stand-in for a rule-based interval; adjusted = smooth monotone
  var RAW_L = COLS.map(function (c) { return c.pts.length < 5 ? c.pts[0] : c.pts[1]; });
  var RAW_U = COLS.map(function (c) { return c.pts.length < 5 ? c.pts[c.pts.length - 1] : c.pts[c.pts.length - 2]; });
  function smoothMono(A) {           // 3-point moving average, then running maximum (toy "adjustment")
    var o = A.map(function (v, i) { var a = A[Math.max(0, i - 1)], c = A[Math.min(A.length - 1, i + 1)]; return (a + 2 * v + c) / 4; });
    for (var i = 1; i < o.length; i++) o[i] = Math.max(o[i], o[i - 1] + 0.01);
    return o;
  }
  var ADJ_L = smoothMono(RAW_L), ADJ_U = smoothMono(RAW_U);
  function path(A, Bv, k) {
    var d = '';
    for (var i = 0; i < NB; i++) {
      var v = A[i] + (Bv[i] - A[i]) * k;
      d += (i ? 'L' : 'M') + X(COLS[i].u).toFixed(1) + ' ' + Y(v).toFixed(1);
    }
    return d;
  }
  function axes(g, xl) {
    el('line', { x1: P.x0, y1: P.yBot, x2: P.x1 + 10, y2: P.yBot, stroke: C.ink, 'stroke-width': 1.4 }, g);
    el('line', { x1: P.x0, y1: P.yBot, x2: P.x0, y2: P.yTop - 12, stroke: C.ink, 'stroke-width': 1.4 }, g);
    t2(g, P.x1, P.yBot + 30, xl, '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    t2(g, P.x0 + 8, P.yTop - 20, '次に設定した価格', '', { 'font-size': 14.5, fill: C.muted });
  }
  function dots(g, a) {
    var gg = el('g', { opacity: a }, g);
    COLS.forEach(function (c) { c.pts.forEach(function (v) { el('circle', { cx: X(c.u).toFixed(1), cy: Y(v).toFixed(1), r: 4.2, fill: C.ink }, gg); }); });
    return gg;
  }
  function box(g, x, y, w, h, fill, stroke) { return el('rect', { x: x, y: y, width: w, height: h, rx: 12, fill: fill, stroke: stroke, 'stroke-width': 1.5 }, g); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1 =====
    var g1 = S.g[0];
    t2(g1, 60, 82, '価格最適化が探索する価格の範囲（模式図）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.s1band = el('rect', { x: P.x0, y: Y(0.7), width: P.x1 - P.x0, height: Y(0.3) - Y(0.7), fill: '#FCEBDF' }, g1);
    el('line', { x1: P.x0, y1: Y(0.7), x2: P.x1, y2: Y(0.7), stroke: C.a, 'stroke-width': 2.6 }, g1);
    el('line', { x1: P.x0, y1: Y(0.3), x2: P.x1, y2: Y(0.3), stroke: C.a, 'stroke-width': 2.6 }, g1);
    axes(g1, '今の価格');
    S.s1d = dots(g1, 1);
    S.s1lab = t2(g1, X(0.5), Y(0.7) - 12, '定数の範囲', '', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 150, '範囲の決め方が問題', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 190, '範囲は最適化の結果を', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 216, '左右するが、所与の', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 242, '定数とされがちである。', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 292, '点は架空の価格変更。', '', { 'font-size': 15, fill: C.muted });
    t2(g1, 940, 518, '模式図（抄録と後続の論文の説明から）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2 =====
    var g2 = S.g[1];
    t2(g2, 60, 82, '過去の価格の記録から範囲を推定する（模式図、架空の値）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    axes(g2, '今の価格の区間');
    dots(g2, 0.85);
    S.s2bars = COLS.map(function (c, i) {
      return el('rect', { x: X(c.u) - 13, y: Y(RAW_U[i]), width: 26, height: Y(RAW_L[i]) - Y(RAW_U[i]), rx: 5, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6, opacity: 0 }, g2);
    });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 150, '相関ルールで推定', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p2, PX, 190, 'これまでに設定した価格', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 216, 'から、商品ごとの価格の', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 242, '範囲を推定する。', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 292, 'ルールの具体的な形は', '', { 'font-size': 15, fill: C.muted });
    t2(p2, PX, 316, '本文未確認。区間ごとに', '', { 'font-size': 15, fill: C.muted });
    t2(p2, PX, 340, '推定値がばらつく様子は', '', { 'font-size': 15, fill: C.muted });
    t2(p2, PX, 364, '解説者の模式図。', '', { 'font-size': 15, fill: C.muted });
    t2(g2, 940, 518, '模式図（抄録による）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3 =====
    var g3 = S.g[2];
    t2(g3, 60, 82, '形状制約つきの最適化で調整する（模式図、架空の値）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    axes(g3, '今の価格の区間');
    dots(g3, 0.3);
    el('path', { d: path(RAW_U, ADJ_U, 0), fill: 'none', stroke: C.a, 'stroke-width': 1.6, 'stroke-dasharray': '4 4', opacity: 0.7 }, g3);
    el('path', { d: path(RAW_L, ADJ_L, 0), fill: 'none', stroke: C.a, 'stroke-width': 1.6, 'stroke-dasharray': '4 4', opacity: 0.7 }, g3);
    S.s3u = el('path', { d: path(RAW_U, ADJ_U, 0), fill: 'none', stroke: C.b, 'stroke-width': 3.4 }, g3);
    S.s3l = el('path', { d: path(RAW_L, ADJ_L, 0), fill: 'none', stroke: C.b, 'stroke-width': 3.4 }, g3);
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 150, '形状制約で調整', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 190, '推定した範囲を、形状', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX, 216, '制約を入れた最適化問題', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX, 242, 'を解いて調整する。', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX, 292, '制約の種類は本文未確認。', '', { 'font-size': 15, fill: C.muted });
    t2(p3, PX, 316, '図の単調で滑らかな形は', '', { 'font-size': 15, fill: C.muted });
    t2(p3, PX, 340, '解説者の模式図。', '', { 'font-size': 15, fill: C.muted });
    t2(g3, 940, 518, '模式図（抄録による。制約の種類は本文未確認）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: what came next =====
    var g4 = S.g[3];
    t2(g4, 60, 82, 'その後の研究（それぞれの論文の記述による）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var items = [
      { y: 116, c: C.ink, f: '#F2F4F7', t: 'ICDMW 2023（本論文）', d: '相関ルールで範囲を推定し、形状制約つきの最適化で調整する' },
      { y: 232, c: C.b, f: C.bsoft, t: 'Ikeda et al. (2025)  The Review of Socionetwork Strategies', d: '推定を分位点・相関ルール・1クラス SVM に広げる。相関ルールの平均 RMSE 0.199 → 0.180' },
      { y: 348, c: C.b, f: C.bsoft, t: 'Inokuma et al. (2025)', d: '解釈しやすさではなく、利益の出る価格の範囲を推定する' }
    ];
    S.s4 = items.map(function (it) {
      var g = el('g', {}, g4);
      box(g, 60, it.y, 840, 86, it.f, it.c);
      t2(g, 84, it.y + 34, it.t, '', { 'font-size': 17, 'font-weight': 700, fill: it.c });
      t2(g, 84, it.y + 64, it.d, '', { 'font-size': 15, fill: C.ink });
      return g;
    });
    S.s4arr = [202, 318].map(function (y) {
      var g = el('g', {}, g4);
      el('line', { x1: 480, y1: y, x2: 480, y2: y + 22, stroke: C.muted, 'stroke-width': 2 }, g);
      el('polygon', { points: '474,' + (y + 20) + ' 486,' + (y + 20) + ' 480,' + (y + 29), fill: C.muted }, g);
      return g;
    });
    t2(g4, 940, 518, 'arXiv 2405.14909v2・arXiv 2508.15248v1 の本文による', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5 =====
    var g5 = S.g[4];
    var badges = [
      { y: 60, title: '価格の範囲を推定の対象にした', desc: '価格最適化で探索する範囲を、過去の価格の記録から商品ごとに決める（抄録）。' },
      { y: 144, title: '相関ルールと形状制約の2段階', desc: '相関ルールで推定し、形状制約つきの最適化問題で調整する（抄録）。' },
      { y: 228, title: '本文は未読', desc: '方法の細部と実験の数値は、このページでは扱えていない。' }
    ];
    S.s5b = badges.map(function (b) {
      var bg = el('g', {}, g5);
      el('rect', { x: 60, y: b.y, width: 840, height: 70, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, bg);
      t2(bg, 82, b.y + 29, b.title, '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
      t2(bg, 82, b.y + 55, b.desc, '', { 'font-size': 14.5, fill: C.ink });
      return bg;
    });
    S.s5card = el('g', {}, g5);
    el('rect', { x: 60, y: 326, width: 840, height: 166, rx: 14, fill: '#16202E' }, S.s5card);
    t2(S.s5card, 88, 360, 'ICDM Workshops (ICDMW) · 2023 · pp. 31–36', '', { 'font-size': 14, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 404, 'Operating Range Estimation for Price Optimization', '', { 'font-size': 20, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 446, 'Shunnosuke Ikeda, Naoki Nishimura, Shunji Umetani', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 474, 'doi.org/10.1109/ICDMW60847.2023.00012', '', { 'font-size': 14, fill: '#94A3B8' });

    return S;
  }

  function render(S, t) {
    var a1 = seg(t, 0.0, 0.5) * (1 - seg(t, 7.6, 8.0));
    var a2 = seg(t, 8.0, 8.5) * (1 - seg(t, 15.6, 16.0));
    var a3 = seg(t, 16.0, 16.5) * (1 - seg(t, 23.6, 24.0));
    var a4 = seg(t, 24.0, 24.5) * (1 - seg(t, 32.6, 33.0));
    var a5 = seg(t, 33.0, 33.5) * (1 - seg(t, 39.6, 40.0));
    [a1, a2, a3, a4, a5].forEach(function (v, i) {
      S.g[i].setAttribute('opacity', v.toFixed(3));
      S.g[i].style.display = v > 0.002 ? '' : 'none';
    });

    if (a1 > 0.002) {
      op(S.s1d, seg(t, 0.3, 1.2));
      op(S.s1lab, seg(t, 1.4, 2.0));
      op(S.p1, seg(t, 2.4, 3.2));
    }
    if (a2 > 0.002) {
      S.s2bars.forEach(function (r, i) { op(r, seg(t, 9.0 + i * 0.35, 9.4 + i * 0.35)); });
      op(S.p2, seg(t, 8.6, 9.4));
    }
    if (a3 > 0.002) {
      var m = seg(t, 17.0, 19.4);
      S.s3u.setAttribute('d', path(RAW_U, ADJ_U, m));
      S.s3l.setAttribute('d', path(RAW_L, ADJ_L, m));
      op(S.p3, seg(t, 16.6, 17.4));
    }
    if (a4 > 0.002) {
      S.s4.forEach(function (g, i) { op(g, seg(t, 24.5 + i * 1.6, 25.1 + i * 1.6)); });
      S.s4arr.forEach(function (g, i) { op(g, seg(t, 25.4 + i * 1.6, 25.9 + i * 1.6)); });
    }
    if (a5 > 0.002) {
      S.s5b.forEach(function (bg, i) { op(bg, seg(t, 33.4 + i * 0.6, 34.0 + i * 0.6)); });
      op(S.s5card, seg(t, 35.4, 36.2));
    }
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 31.5
  });
})();
