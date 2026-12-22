// =====================================================================
// teaser-scenes.js — A. N. Elmachtoub, K. Goutam, R. Lederman, Choice Modeling and Pricing for
// Scheduled Services (KDD 2026, arXiv:2512.22271), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: legacy system: one decision tree per discretized price, erratic conversion curve, each
//          lead time priced separately (Sec 1.2; 模式図 with a made-up curve).
// Scene 2: MST + local reference-price MNL; the paper's 7-day toy example (Sec 3.2, exact numbers).
// Scene 3: two-parameter policy p_i = max{m1, c_i + 1/(β_i+γ_i) + m2} (Sec 4; 模式図 with made-up costs).
// Scene 4: results: Table 1 deltas vs the naive baseline, and the A/B business metrics (Sec 5.2–5.3).
// Scene 5: takeaway badges + title card.
// Colours: orange = legacy system; blue = new framework.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '従来は<span class="A">価格ごとに別の決定木で予約率を予測し、日ごとに別々に価格を選んでいた</span>。', en: '' },
    { ja: '<span class="B">MST で市場を分け、各セグメントでは近くの日の最低価格を参照価格にした MNL を当てる</span>。', en: '' },
    { ja: '価格は<span class="B">「最低価格」と「費用＋マークアップ」の大きいほう</span>で、探すのは2つのパラメータだけ。', en: '' },
    { ja: '6週間の A/B テストで目的の指標が 19% 改善し、予測の当てはまりも従来より良かった。', en: '' },
    { ja: '木で分けた市場ごとに参照価格つき MNL を当て、2つのパラメータで価格を決める仕組みを本番で運用した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 660;
  function op(node, v) { node.setAttribute('opacity', v.toFixed(3)); }

  // ---- scene 1: made-up erratic conversion curve over discretized prices ----
  var PR = [0.7, 0.8, 0.9, 1.0, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 2.0, 2.1, 2.2];
  var CV = [0.80, 0.82, 0.90, 0.74, 0.88, 0.70, 0.76, 0.84, 0.45, 0.62, 0.18, 0.12, 0.13, 0.50, 0.10, 0.36];
  var S1 = { x0: 80, x1: 580, y0: 440, y1: 225 };
  function x1(k) { return S1.x0 + 18 + k / (PR.length - 1) * (S1.x1 - S1.x0 - 36); }
  function y1(v) { return S1.y0 - v * (S1.y0 - S1.y1); }

  // ---- scene 2: the paper's toy example (Sec 3.2) ----
  var DAYS = ['日', '月', '火', '水', '木', '金', '土'];
  var P = [10, 11, 9, 12, 12, 10, 8], R = [8, 9, 9, 9, 10, 10, 8];
  var PROB = [0.295, 0.098, 0.089, 0.120, 0.076, 0.080, 0.109, 0.133];
  var S2 = { x0: 80, w: 62, py0: 300, py1: 190, by0: 470, by1: 340 };
  function x2(k) { return S2.x0 + k * S2.w + S2.w / 2; }
  function py(v) { return S2.py0 - (v - 6) / 8 * (S2.py0 - S2.py1); }
  function by(v) { return S2.by0 - v / 0.3 * (S2.by0 - S2.by1); }

  // ---- scene 3: made-up costs for 7 days, policy p = max(m1, c + 1/(β+γ) + m2) ----
  var COST = [0.62, 0.35, 0.48, 0.52, 0.55, 0.30, 0.58], K = 0.12, M1 = 0.62;
  var S3 = { x0: 80, w: 70, y0: 450, y1: 140 };
  function x3(k) { return S3.x0 + k * S3.w + S3.w / 2; }
  function y3(v) { return S3.y0 - v * (S3.y0 - S3.y1); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1 =====
    var g1 = S.g[0];
    t2(g1, 60, 82, '従来の仕組み：価格ごとに別の決定木', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.s1trees = PR.map(function (pr, k) {
      var g = el('g', {}, g1), cx = x1(k), cy = 130;
      el('line', { x1: cx, y1: cy - 12, x2: cx - 7, y2: cy + 4, stroke: C.a, 'stroke-width': 1.6 }, g);
      el('line', { x1: cx, y1: cy - 12, x2: cx + 7, y2: cy + 4, stroke: C.a, 'stroke-width': 1.6 }, g);
      el('circle', { cx: cx, cy: cy - 13, r: 3.4, fill: C.a }, g);
      el('circle', { cx: cx - 7, cy: cy + 5, r: 3, fill: C.a }, g);
      el('circle', { cx: cx + 7, cy: cy + 5, r: 3, fill: C.a }, g);
      return g;
    });
    t2(g1, S1.x0, 168, '価格ごとに別のデータと決定木', '', { 'font-size': 14, fill: C.a });
    el('line', { x1: S1.x0, y1: S1.y0, x2: S1.x1, y2: S1.y0, stroke: C.ink, 'stroke-width': 1.3 }, g1);
    el('line', { x1: S1.x0, y1: S1.y0, x2: S1.x0, y2: S1.y1 - 10, stroke: C.ink, 'stroke-width': 1.3 }, g1);
    [0.8, 1.2, 1.6, 2.0].forEach(function (v) { t2(g1, x1(PR.indexOf(v)), S1.y0 + 22, v.toFixed(1), '', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' }); });
    t2(g1, S1.x1, S1.y0 + 44, '価格（正規化）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    t2(g1, S1.x0 + 8, S1.y1 - 14, '予測した予約確率', '', { 'font-size': 14, fill: C.muted });
    S.s1curve = el('polyline', { points: '', fill: 'none', stroke: C.a, 'stroke-width': 3 }, g1);
    S.s1dots = PR.map(function (pr, k) { return el('circle', { cx: x1(k), cy: y1(CV[k]), r: 4.5, fill: C.a }, g1); });
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 140, '限界 1：データが分かれる', '', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 168, 'データの少ない価格で曲線が', '', { 'font-size': 15, fill: C.ink });
    t2(p1, PX, 192, '不規則になり、単調でない', '', { 'font-size': 15, fill: C.ink });
    t2(p1, PX, 240, '限界 2：代替がない', '', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 268, '日ごとに別々に最適化し、', '', { 'font-size': 15, fill: C.ink });
    t2(p1, PX, 292, '別の日への乗り換えを表さない', '', { 'font-size': 15, fill: C.ink });
    t2(p1, PX, 340, '限界 3：拡張しにくい', '', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 368, '時間帯のような2段目の', '', { 'font-size': 15, fill: C.ink });
    t2(p1, PX, 392, '選択肢を足しにくい', '', { 'font-size': 15, fill: C.ink });
    t2(g1, 940, 518, '模式図（論文 1.2 節。曲線は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2 =====
    var g2 = S.g[1];
    t2(g2, 60, 82, 'MST の葉ごとに参照価格つき MNL', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var tr = S.s2tree = el('g', {}, g2);
    [[300, 112, 190, 150], [300, 112, 410, 150]].forEach(function (l) { el('line', { x1: l[0], y1: l[1], x2: l[2], y2: l[3], stroke: C.b, 'stroke-width': 1.8 }, tr); });
    el('rect', { x: 250, y: 96, width: 100, height: 26, rx: 6, fill: '#fff', stroke: C.b, 'stroke-width': 1.6 }, tr);
    t2(tr, 300, 114, '特徴量で分割', '', { 'font-size': 13.5, fill: C.ink, 'text-anchor': 'middle' });
    [190, 410].forEach(function (x, k) {
      el('rect', { x: x - 60, y: 150, width: 120, height: 26, rx: 6, fill: k ? '#fff' : C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, tr);
      t2(tr, x, 168, k ? 'セグメント 2' : 'セグメント 1', '', { 'font-size': 13.5, 'font-weight': k ? 400 : 700, fill: C.ink, 'text-anchor': 'middle' });
    });
    S.s2top = el('g', {}, g2);
    t2(S.s2top, S2.x0 - 8, py(14) + 4, '$14', '', { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'end' });
    t2(S.s2top, S2.x0 - 8, py(6) + 4, '$6', '', { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'end' });
    S.s2ref = []; S.s2p = [];
    for (var k = 0; k < 7; k++) {
      S.s2ref.push(el('line', { x1: x2(k + 1) - 20, x2: x2(k + 1) + 20, y1: py(R[k]), y2: py(R[k]), stroke: '#8A94A6', 'stroke-width': 3 }, S.s2top));
      S.s2p.push(el('circle', { cx: x2(k + 1), cy: py(P[k]), r: 6, fill: C.b }, S.s2top));
      t2(S.s2top, x2(k + 1), py(P[k]) - 12, '$' + P[k], '', { 'font-size': 12.5, fill: C.ink, 'text-anchor': 'middle' });
    }
    el('line', { x1: S2.x0, y1: S2.by0, x2: S2.x0 + 8 * S2.w, y2: S2.by0, stroke: C.ink, 'stroke-width': 1.3 }, g2);
    S.s2bars = PROB.map(function (v, k) {
      var g = el('g', {}, g2), h = S2.by0 - by(v);
      el('rect', { x: x2(k) - 20, y: S2.by0 - h, width: 40, height: h, fill: k ? C.b : C.gray }, g);
      t2(g, x2(k), S2.by0 - h - 6, v.toFixed(3), '', { 'font-size': 12.5, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      return g;
    });
    ['なし'].concat(DAYS).forEach(function (d, k) { t2(g2, x2(k), S2.by0 + 20, d, '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' }); });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 140, '局所参照価格 r_i', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p2, PX, 168, '平日は前後の平日、週末は', '', { 'font-size': 15, fill: C.ink });
    t2(p2, PX, 192, '週末の日の中の最低価格', '', { 'font-size': 15, fill: C.ink });
    t2(p2, PX, 232, '効用 −β_i p_i − γ_i (p_i − r_i)', '', { 'font-size': 15, fill: C.ink });
    t2(p2, PX, 280, '論文の数値例（β = 0.10, γ = 0.05）', '', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    t2(p2, PX, 308, '水と木はどちらも $12。', '', { 'font-size': 15, fill: C.ink });
    t2(p2, PX, 332, '木は参照価格が高いので', '', { 'font-size': 15, fill: C.ink });
    t2(p2, PX, 356, '0.080 > 0.076', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p2, PX, 400, '点：価格　灰の線：参照価格', '', { 'font-size': 14, fill: C.muted });
    t2(g2, 940, 518, '論文 3.2 節の数値例（木の図は模式図）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3 =====
    var g3 = S.g[2];
    t2(g3, 60, 82, '2つのパラメータの方策：p_i = max{m₁, c_i + 1/(β_i + γ_i) + m₂}', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: S3.x0, y1: S3.y0, x2: S3.x0 + 7 * S3.w, y2: S3.y0, stroke: C.ink, 'stroke-width': 1.3 }, g3);
    S.s3cost = COST.map(function (c, k) { return el('rect', { x: x3(k) - 20, y: y3(c), width: 40, height: S3.y0 - y3(c), fill: C.gray }, g3); });
    S.s3floor = el('g', {}, g3);
    el('line', { x1: S3.x0, y1: y3(M1), x2: S3.x0 + 7 * S3.w, y2: y3(M1), stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '7 5' }, S.s3floor);
    t2(S.s3floor, S3.x0 + 7 * S3.w + 6, y3(M1) + 5, 'm₁', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    S.s3p = COST.map(function (c, k) { return el('line', { x1: x3(k) - 24, x2: x3(k) + 24, y1: 0, y2: 0, stroke: C.b, 'stroke-width': 5 }, g3); });
    DAYS.forEach(function (d, k) { t2(g3, x3(k), S3.y0 + 22, d, '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' }); });
    S.s3m2 = t2(g3, S3.x0, 130, '', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 150, '灰の棒：期待費用 c_i', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 176, '青の線：価格 p_i', '', { 'font-size': 15, fill: C.b });
    t2(p3, PX, 222, '感応度が等しく参照価格が', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 246, '全体の最低価格なら最適な形', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 270, '（Wang, 2018）。本論文では', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 294, 'ヒューリスティックとして使う', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 342, '探すのは m₁ と m₂ だけ', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 370, '最適化が速く、価格が費用に連動する', '', { 'font-size': 15, fill: C.ink });
    t2(g3, 940, 518, '模式図（論文 4 節。費用は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4 =====
    var g4 = S.g[3];
    t2(g4, 60, 82, '予測の当てはまり（素朴な基準からの変化、Table 1）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var ROWS = [['従来の仕組み', -2.8, -4.2, C.a], ['Vanilla MNL', -3.9, -2.8, C.muted], ['新しい仕組み', -5.9, -5.3, C.b]];
    var BX = 220, BW = 50; // px per 1%
    t2(g4, BX, 128, 'NLL', '', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    t2(g4, BX, 288, 'Brier スコア', '', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    S.s4bars = [];
    [0, 1].forEach(function (col) {
      ROWS.forEach(function (r, i) {
        var y = (col ? 300 : 140) + i * 40, g = el('g', {}, g4);
        t2(g, BX - 12, y + 21, r[0], '', { 'font-size': 14.5, fill: r[3], 'font-weight': i === 1 ? 400 : 700, 'text-anchor': 'end' });
        var w = -r[col + 1] * BW;
        g.bar = el('rect', { x: BX, y: y + 6, width: 0, height: 22, fill: r[3] }, g);
        g.w = w;
        g.lab = t2(g, BX + w + 8, y + 22, r[col + 1].toFixed(1) + '%', '', { 'font-size': 14.5, 'font-weight': 700, fill: r[3] });
        S.s4bars.push(g);
      });
    });
    var p4 = S.p4 = el('g', {}, g4);
    t2(p4, PX, 140, '6週間の A/B テスト', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    t2(p4, PX, 166, '新 25%・従来 75%（2023 年）', '', { 'font-size': 14.5, fill: C.ink });
    t2(p4, PX, 226, '+19%', '', { 'font-size': 46, 'font-weight': 750, fill: C.b });
    t2(p4, PX, 254, '最適化の目的にした指標', '', { 'font-size': 14.5, fill: C.ink });
    t2(p4, PX, 300, '価格のばらつき −30%', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(p4, PX, 328, '見積もりの応答 40% 速く', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(p4, PX, 356, '平均の予約費用 −5%', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(p4, PX, 400, '売上・利益・予約の予測の', '', { 'font-size': 14.5, fill: C.ink });
    t2(p4, PX, 424, '改善はすべて p ≤ 0.01', '', { 'font-size': 14.5, fill: C.ink });
    t2(g4, 940, 518, '論文の Table 1（NLL と Brier は小さいほど良い）と 5.3 節の数値', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5 =====
    var g5 = S.g[4];
    var badges = [
      { y: 60, title: '需要：MST ＋ 局所参照価格つき MNL', desc: '木で市場を分け、各セグメントで日の間の乗り換えを表す選択モデルを最尤推定する。' },
      { y: 144, title: '価格：p_i = max{m₁, c_i + 1/(β_i + γ_i) + m₂}', desc: '最低価格とマークアップの2つだけを探す。最適性は保証しないヒューリスティック。' },
      { y: 228, title: '2段目の時間帯は別の MNL を付け足す', desc: '日の価格は固定し、時間帯の価格を1次元のマークアップ探索で決める（試行で 4〜10% 改善）。' }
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
    t2(S.s5card, 88, 362, 'KDD 2026 · Applied Data Science · arXiv:2512.22271', '', { 'font-size': 14, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 412, 'Choice Modeling and Pricing for Scheduled Services', '', { 'font-size': 23, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 448, 'Adam N. Elmachtoub, Kumar Goutam, Roger Lederman（Columbia, Amazon）', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 476, 'https://doi.org/10.1145/3770854.3783932', '', { 'font-size': 14, fill: '#94A3B8' });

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
      var n = seg(t, 0.4, 4.0) * PR.length;
      S.s1trees.forEach(function (g, k) { op(g, k < n ? 1 : 0); });
      S.s1dots.forEach(function (c, k) { op(c, k < n ? 1 : 0); });
      var m = Math.max(1, Math.min(PR.length, Math.ceil(n)));
      S.s1curve.setAttribute('points', PR.slice(0, m).map(function (pr, k) { return x1(k).toFixed(1) + ',' + y1(CV[k]).toFixed(1); }).join(' '));
      op(S.p1, seg(t, 2.0, 2.8));
    }

    if (a2 > 0.002) {
      op(S.s2tree, seg(t, 8.3, 9.0));
      op(S.s2top, seg(t, 9.2, 10.0));
      S.s2bars.forEach(function (g, k) { op(g, seg(t, 10.2 + k * 0.25, 10.6 + k * 0.25)); });
      op(S.p2, seg(t, 10.0, 10.8));
    }

    if (a3 > 0.002) {
      var m2 = 0.02 + 0.16 * (0.5 - 0.5 * Math.cos(Math.PI * seg(t, 17.2, 22.6) * 2));
      op(S.s3floor, seg(t, 16.6, 17.2));
      COST.forEach(function (c, k) {
        var pr = Math.max(M1, c + K + m2);
        S.s3p[k].setAttribute('y1', y3(pr).toFixed(1)); S.s3p[k].setAttribute('y2', y3(pr).toFixed(1));
        S.s3p[k].setAttribute('stroke', pr > M1 + 1e-9 ? C.b : '#6B8EE8');
      });
      S.s3m2.querySelector('text').textContent = 'マークアップ m₂ を動かす：m₂ = ' + m2.toFixed(2);
      op(S.p3, seg(t, 17.0, 17.8));
    }

    if (a4 > 0.002) {
      S.s4bars.forEach(function (g, i) {
        var k = seg(t, 24.6 + (i % 3) * 0.5 + (i >= 3 ? 1.6 : 0), 25.4 + (i % 3) * 0.5 + (i >= 3 ? 1.6 : 0));
        g.bar.setAttribute('width', (g.w * k).toFixed(1));
        op(g.lab, k);
      });
      op(S.p4, seg(t, 28.0, 28.8));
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
    still: 30.0
  });
})();
