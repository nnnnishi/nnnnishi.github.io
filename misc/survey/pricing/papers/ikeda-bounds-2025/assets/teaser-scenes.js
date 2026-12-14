// =====================================================================
// teaser-scenes.js — S. Ikeda, N. Nishimura, S. Umetani,
// Interpretable Price Bounds Estimation with Shape Constraints in Price Optimization
// (The Review of Socionetwork Strategies 2025; arXiv:2405.14909), explainer by one of the authors.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: fixed constant bounds, narrow then wide (模式図, toy points; idea of Fig. 2).
// Scene 2: bounds estimated per current-margin bin are jagged where data are scarce (模式図, toy values).
// Scene 3: shape-constrained convex QP makes them monotone, convex lower / concave upper (模式図).
// Scene 4: average RMSE before / after adjustment (Tables 1-3, "Average" rows).
// Scene 5: takeaway badges + title card.
// Colours: orange = fixed bounds / raw estimates (NA); blue = shape-constrained adjustment.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '価格の上下限を<span class="A">定数で与える</span>と、狭ければ価格の機会を逃し、広ければ現実的でない価格が出る。', en: '' },
    { ja: '今の利益率ごとに過去の記録から上下限を推定すると、データの少ない所で<span class="A">凸凹になり傾向が逆転する</span>。', en: '' },
    { ja: '<span class="B">単調性と凸・凹の形状制約を入れた凸二次計画</span>で、推定した上下限を読み取りやすい形に直す。', en: '' },
    { ja: '実際のサービスの3商品で、分位点と相関ルールの推定は調整により<span class="B">平均 RMSE が約 10% 下がった</span>。', en: '' },
    { ja: '過去の記録から、運用者が受け入れられる解釈しやすい価格の上下限を決める枠組みである。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 670;
  function op(node, v) { node.setAttribute('opacity', v.toFixed(3)); }

  // ---------- plot frame shared by scenes 1-3 ----------
  var P = { x0: 90, x1: 590, yBot: 440, yTop: 130 };
  function X(u) { return P.x0 + u * (P.x1 - P.x0); }      // u in [0, 1] = current margin
  function Y(v) { return P.yBot - v * (P.yBot - P.yTop); } // v in [0, 1] = next margin

  // toy operation points scattered around the diagonal, wider in the middle
  var rnd = H.rng(11), PTS = [];
  for (var i = 0; i < 46; i++) {
    var u = 0.06 + 0.88 * rnd(), spread = 0.05 + 0.13 * Math.sin(Math.PI * u);
    PTS.push({ u: u, v: Math.min(0.97, Math.max(0.03, u + (rnd() * 2 - 1) * spread)) });
  }

  // toy bounds on 12 bins: raw (jagged) and adjusted (monotone, convex lower, concave upper)
  var NB = 12, BU = [], RAW_L = [], RAW_U = [], ADJ_L = [], ADJ_U = [];
  var jag = [0.00, 0.03, -0.05, 0.04, -0.03, 0.06, -0.04, 0.05, -0.02, 0.04, -0.03, 0.02];
  for (var b = 0; b < NB; b++) {
    var ub = 0.06 + b * 0.08;
    BU.push(ub);
    var l = 0.02 + 0.55 * ub * ub + 0.2 * ub, h = Math.min(0.96, 0.18 + 1.25 * ub - 0.45 * ub * ub);
    ADJ_L.push(l); ADJ_U.push(h);
    RAW_L.push(Math.max(0.01, l + jag[b] - (b === 2 ? 0.07 : 0)));
    RAW_U.push(Math.min(0.98, h - jag[(b + 5) % NB] * 1.4));
  }
  function line(arrL, arrU, k, which) {
    var d = '';
    for (var j = 0; j < NB; j++) {
      var a = which === 'l' ? arrL : arrU, bb = which === 'l' ? ADJ_L : ADJ_U;
      var v = a[j] + (bb[j] - a[j]) * k;
      d += (j ? 'L' : 'M') + X(BU[j]).toFixed(1) + ' ' + Y(v).toFixed(1);
    }
    return d;
  }

  // ---------- Scene 4 data (Tables 1-3, Average rows) ----------
  var R4 = [
    { name: 'NR（分位点）', na: 0.199, adj: 0.179, lab: 'MN-CC', imp: '10.0%' },
    { name: 'DM（相関ルール）', na: 0.199, adj: 0.180, lab: 'MN-CC', imp: '9.6%' },
    { name: 'ML（1クラス SVM）', na: 0.131, adj: 0.130, lab: 'CC', imp: '0.1%' }
  ];
  var S4 = { x0: 200, x1: 460, max: 0.22 };
  function bw(v) { return v / S4.max * (S4.x1 - S4.x0); }

  function axes(g, xl, yl) {
    el('line', { x1: P.x0, y1: P.yBot, x2: P.x1 + 10, y2: P.yBot, stroke: C.ink, 'stroke-width': 1.4 }, g);
    el('line', { x1: P.x0, y1: P.yBot, x2: P.x0, y2: P.yTop - 12, stroke: C.ink, 'stroke-width': 1.4 }, g);
    el('line', { x1: P.x0, y1: P.yBot, x2: P.x1, y2: P.yTop, stroke: C.gray, 'stroke-width': 1.4, 'stroke-dasharray': '5 5' }, g);
    t2(g, P.x1, P.yBot + 30, xl, '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    t2(g, P.x0 + 8, P.yTop - 20, yl, '', { 'font-size': 14.5, fill: C.muted });
  }
  function dots(g, alpha) {
    var gg = el('g', { opacity: alpha }, g);
    PTS.forEach(function (q) { el('circle', { cx: X(q.u).toFixed(1), cy: Y(q.v).toFixed(1), r: 4, fill: C.ink }, gg); });
    return gg;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: fixed constant bounds =====
    var g1 = S.g[0];
    t2(g1, 60, 82, '定数の上下限（点は過去の価格変更、架空の値）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.s1band = el('rect', { x: P.x0, y: Y(0.62), width: P.x1 - P.x0, height: Y(0.38) - Y(0.62), fill: '#FCEBDF' }, g1);
    S.s1top = el('line', { x1: P.x0, x2: P.x1, stroke: C.a, 'stroke-width': 2.6 }, g1);
    S.s1bot = el('line', { x1: P.x0, x2: P.x1, stroke: C.a, 'stroke-width': 2.6 }, g1);
    axes(g1, '今の利益率', '次の利益率');
    S.s1dots = dots(g1, 1);
    S.s1lab = [t2(g1, 340, 120, '狭い：多くの操作が外に出る', '', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' }),
               t2(g1, 340, 120, '広い：記録のない所まで許す', '', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' })];
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 150, '定数の上下限の弱点', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 192, '狭すぎると、', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 220, '価格の機会を逃す。', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 264, '広すぎると、', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 292, '現実的でない価格が出る。', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 344, '適切な範囲は今の利益率と', '', { 'font-size': 15.5, fill: C.muted });
    t2(p1, PX, 372, '商品によって変わる。', '', { 'font-size': 15.5, fill: C.muted });
    t2(g1, 940, 518, '模式図（論文 2 節・Fig. 2 の考え方）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: raw estimates are jagged =====
    var g2 = S.g[1];
    t2(g2, 60, 82, '今の利益率の区間ごとに推定した上下限（推定のみ = NA）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    axes(g2, '今の利益率の区間', '次の利益率');
    dots(g2, 0.35);
    S.s2u = el('path', { d: line(RAW_L, RAW_U, 0, 'u'), fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '1200', 'stroke-dashoffset': '1200' }, g2);
    S.s2l = el('path', { d: line(RAW_L, RAW_U, 0, 'l'), fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '1200', 'stroke-dashoffset': '1200' }, g2);
    S.s2mark = el('g', {}, g2);
    el('circle', { cx: X(BU[2]), cy: Y(RAW_L[2]), r: 16, fill: 'none', stroke: C.a, 'stroke-width': 2 }, S.s2mark);
    t2(S.s2mark, X(BU[2]) + 22, Y(RAW_L[2]) + 28, '下限が逆に下がる', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.a });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 140, '3つの推定方法', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.ink });
    S.s2m = [
      t2(p2, PX, 182, 'NR：分位点', '', { 'font-size': 16, fill: C.ink }),
      t2(p2, PX, 212, 'DM：相関ルール', '', { 'font-size': 16, fill: C.ink }),
      t2(p2, PX, 242, 'ML：1クラス SVM', '', { 'font-size': 16, fill: C.ink })
    ];
    S.s2w = el('g', {}, p2);
    t2(S.s2w, PX, 296, '区間ごとのデータの数が', '', { 'font-size': 16, fill: C.a });
    t2(S.s2w, PX, 324, 'ばらつくので過学習し、', '', { 'font-size': 16, fill: C.a });
    t2(S.s2w, PX, 352, '運用者が傾向を読めない。', '', { 'font-size': 16, fill: C.a });
    t2(g2, 940, 518, '模式図（論文 3.1 節・Fig. 5 の現象、値は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: shape-constrained QP =====
    var g3 = S.g[2];
    t2(g3, 60, 82, '形状制約つきの凸二次計画で調整した上下限', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    axes(g3, '今の利益率の区間', '次の利益率');
    dots(g3, 0.35);
    S.s3ghostU = el('path', { d: line(RAW_L, RAW_U, 0, 'u'), fill: 'none', stroke: C.a, 'stroke-width': 1.6, 'stroke-dasharray': '4 4', opacity: 0.6 }, g3);
    S.s3ghostL = el('path', { d: line(RAW_L, RAW_U, 0, 'l'), fill: 'none', stroke: C.a, 'stroke-width': 1.6, 'stroke-dasharray': '4 4', opacity: 0.6 }, g3);
    S.s3u = el('path', { d: line(RAW_L, RAW_U, 0, 'u'), fill: 'none', stroke: C.b, 'stroke-width': 3.4 }, g3);
    S.s3l = el('path', { d: line(RAW_L, RAW_U, 0, 'l'), fill: 'none', stroke: C.b, 'stroke-width': 3.4 }, g3);
    S.s3labU = t2(g3, X(BU[1]) - 30, Y(ADJ_U[1]) - 26, '上限：単調・凹', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    S.s3labL = t2(g3, X(BU[6]), Y(ADJ_L[6]) + 30, '下限：単調・凸', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 140, '凸二次計画（式 (20)〜(25)）', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 180, '目的：推定値からの', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX, 206, '重みつき二乗誤差を最小に', '', { 'font-size': 16, fill: C.ink });
    S.s3c = [
      t2(p3, PX, 252, '・上下限は単調に増える', '', { 'font-size': 16, fill: C.ink }),
      t2(p3, PX, 282, '・下限は凸（上がり方が速まる）', '', { 'font-size': 16, fill: C.ink }),
      t2(p3, PX, 312, '・上限は凹（上がり方が鈍る）', '', { 'font-size': 16, fill: C.ink }),
      t2(p3, PX, 342, '・下限 ≤ 上限', '', { 'font-size': 16, fill: C.ink })
    ];
    t2(p3, PX, 392, '重みは区間のデータの数。', '', { 'font-size': 15, fill: C.muted });
    t2(g3, 940, 518, '模式図（論文 3.2 節、値は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: RMSE averages =====
    var g4 = S.g[3];
    t2(g4, 60, 82, '平均 RMSE（3商品 × 区間の幅2通り × ハイパーパラメータ3通りの平均）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.s4 = R4.map(function (r, k) {
      var y = 150 + k * 112, g = el('g', {}, g4);
      t2(g, 60, y - 6, r.name, '', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink });
      t2(g, S4.x0 - 10, y + 22, '調整なし', '', { 'font-size': 13.5, fill: C.a, 'text-anchor': 'end' });
      t2(g, S4.x0 - 10, y + 58, r.lab, '', { 'font-size': 13.5, fill: C.b, 'text-anchor': 'end' });
      var b1 = el('rect', { x: S4.x0, y: y + 6, width: 0, height: 24, rx: 4, fill: C.a }, g);
      var b2 = el('rect', { x: S4.x0, y: y + 42, width: 0, height: 24, rx: 4, fill: C.b }, g);
      var l1 = t2(g, S4.x0 + bw(r.na) + 8, y + 24, r.na.toFixed(3), '', { 'font-size': 14.5, 'font-weight': 700, fill: C.a });
      var l2 = t2(g, S4.x0 + bw(r.adj) + 8, y + 60, r.adj.toFixed(3) + '（改善率の平均 ' + r.imp + '）', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.b });
      return { g: g, b1: b1, b2: b2, l1: l1, l2: l2, r: r };
    });
    var p4 = S.p4 = el('g', {}, g4);
    t2(p4, PX + 40, 150, '読み取り', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.ink });
    t2(p4, PX + 40, 190, 'NR と DM は、両方の', '', { 'font-size': 15.5, fill: C.ink });
    t2(p4, PX + 40, 216, '形状制約で RMSE が', '', { 'font-size': 15.5, fill: C.ink });
    t2(p4, PX + 40, 242, '平均で約 10% 下がる。', '', { 'font-size': 15.5, fill: C.b });
    t2(p4, PX + 40, 290, 'ML はもとの境界が', '', { 'font-size': 15.5, fill: C.muted });
    t2(p4, PX + 40, 316, '凸包に近く、効果は', '', { 'font-size': 15.5, fill: C.muted });
    t2(p4, PX + 40, 342, 'ほとんどない。', '', { 'font-size': 15.5, fill: C.muted });
    t2(g4, 940, 518, '論文 Table 1〜3 の Average の行', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: takeaways =====
    var g5 = S.g[4];
    var badges = [
      { y: 60, title: '推定と調整の2段階', desc: '分位点・相関ルール・1クラス SVM で推定し、形状制約つきの凸二次計画で調整する（3 節）。' },
      { y: 144, title: 'RMSE が平均で約 10% 減少', desc: '実際のサービスの3商品・1年分の記録で、NR は 10.0%、DM は 9.6% の改善（Table 1・2）。' },
      { y: 228, title: '運用者が読み取れる上下限', desc: '単調で滑らかな上下限から商品ごとの性質が読める。運用には相関ルールの方法が使われた。' }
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
    t2(S.s5card, 88, 360, 'The Review of Socionetwork Strategies · 2025 · arXiv 2405.14909', '', { 'font-size': 14, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 396, 'Interpretable Price Bounds Estimation with', '', { 'font-size': 20, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 422, 'Shape Constraints in Price Optimization', '', { 'font-size': 20, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 452, 'Shunnosuke Ikeda, Naoki Nishimura, Shunji Umetani', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 478, 'doi.org/10.1007/s12626-024-00176-0  ·  arxiv.org/abs/2405.14909', '', { 'font-size': 14, fill: '#94A3B8' });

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

    // Scene 1: narrow band, then widen
    if (a1 > 0.002) {
      var k = seg(t, 4.0, 5.4), hi = 0.62 + 0.33 * k, lo = 0.38 - 0.33 * k;
      S.s1band.setAttribute('y', Y(hi).toFixed(1));
      S.s1band.setAttribute('height', (Y(lo) - Y(hi)).toFixed(1));
      S.s1top.setAttribute('y1', Y(hi).toFixed(1)); S.s1top.setAttribute('y2', Y(hi).toFixed(1));
      S.s1bot.setAttribute('y1', Y(lo).toFixed(1)); S.s1bot.setAttribute('y2', Y(lo).toFixed(1));
      op(S.s1lab[0], seg(t, 1.4, 2.0) * (1 - seg(t, 3.6, 4.0)));
      op(S.s1lab[1], seg(t, 5.4, 6.0));
      op(S.s1dots, seg(t, 0.3, 1.2));
      op(S.p1, seg(t, 1.0, 1.8));
    }

    // Scene 2: draw jagged bounds
    if (a2 > 0.002) {
      var d = 1200 * (1 - seg(t, 8.6, 11.0));
      S.s2u.setAttribute('stroke-dashoffset', d.toFixed(1));
      S.s2l.setAttribute('stroke-dashoffset', d.toFixed(1));
      op(S.s2mark, seg(t, 11.4, 12.0));
      S.s2m.forEach(function (m, i) { op(m, seg(t, 9.0 + i * 0.6, 9.5 + i * 0.6)); });
      op(S.s2w, seg(t, 12.4, 13.2));
      op(S.p2, seg(t, 8.6, 9.2));
    }

    // Scene 3: morph raw -> adjusted
    if (a3 > 0.002) {
      var m = seg(t, 17.2, 19.6);
      S.s3u.setAttribute('d', line(RAW_L, RAW_U, m, 'u'));
      S.s3l.setAttribute('d', line(RAW_L, RAW_U, m, 'l'));
      op(S.s3labU, seg(t, 19.6, 20.2)); op(S.s3labL, seg(t, 19.8, 20.4));
      S.s3c.forEach(function (c, i) { op(c, seg(t, 18.0 + i * 0.5, 18.5 + i * 0.5)); });
      op(S.p3, seg(t, 16.6, 17.2));
    }

    // Scene 4: bars
    if (a4 > 0.002) {
      S.s4.forEach(function (it, i) {
        var k1 = seg(t, 24.6 + i * 0.8, 25.6 + i * 0.8), k2 = seg(t, 25.2 + i * 0.8, 26.2 + i * 0.8);
        it.b1.setAttribute('width', (bw(it.r.na) * k1).toFixed(1));
        it.b2.setAttribute('width', (bw(it.r.adj) * k2).toFixed(1));
        op(it.l1, seg(t, 25.4 + i * 0.8, 25.9 + i * 0.8));
        op(it.l2, seg(t, 26.0 + i * 0.8, 26.5 + i * 0.8));
      });
      op(S.p4, seg(t, 28.0, 28.8));
    }

    // Scene 5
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
