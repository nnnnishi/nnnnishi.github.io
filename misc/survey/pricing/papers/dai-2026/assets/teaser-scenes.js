// =====================================================================
// teaser-scenes.js — Y. Dai, T. Lin, A. Slivkins,
// The Power of Two Choices in Dynamic Pricing: As Good As Full Feedback, Instance-Wise (arXiv:2611.10345),
// unofficial explainer. Player: ../../../assets/teaser-engine.js.
// Scene 1: posted price = threshold query; only 1[v >= p] is seen; minimax regret Θ~(T^{2/3}) (Sec 1).
// Scene 2: a size-2 menu from (1-γ)δ_a + γδ_b reveals whether v is in [a, b) (Lemma 3.1, Sec 3.1).
// Scene 3: Algorithm 2: layers Δ = 1/2, 1/4, ...; candidates shrink around p* (模式図, Uniform[0,1]).
// Scene 4: exponents of T in the regret per menu size (Table 1).
// Scene 5: takeaway badges + title card.
// Colours: orange = posted prices / threshold queries; blue = size-2 menus / interval queries.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '価格を1つ出すと、<span class="A">見えるのは買ったかどうかだけ</span>。最適な regret は T<sup>2/3</sup> のオーダーになる。', en: '' },
    { ja: '選択肢を2つ並べたメニューなら、<span class="B">評価額が区間 [a, b) に入るかどうか</span>まで分かる。', en: '' },
    { ja: 'アルゴリズム 2 は<span class="B">ほぼ最適な候補の間だけを調べ、精度を半分ずつにして候補を絞る</span>。', en: '' },
    { ja: '大きさ2のメニューの regret は、<span class="B">評価額をすべて観測できる場合と同じ指数</span>になる。', en: '' },
    { ja: '2つの選択肢で、無限の選択肢とほぼ同じ力が得られる。しかも分布ごとにほぼ最適である。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;
  function sup(s) { return '<tspan baseline-shift="super" font-size="70%">' + s + '</tspan>'; }
  function op(node, v) { node.setAttribute('opacity', v.toFixed(3)); }

  // value axis shared by scenes 1 and 2
  var AX = { x0: 70, x1: 590 };
  function xv(v) { return AX.x0 + v * (AX.x1 - AX.x0); }
  var rnd = H.rng(7);
  var VALS = [];
  for (var i = 0; i < 14; i++) VALS.push(0.05 + 0.9 * rnd());
  var P1 = 0.55, A2 = 0.40, B2 = 0.70;

  // scene 3 layout
  var S3 = { x0: 150, x1: 590, yb: 200, yt: 110 };
  function x3(p) { return S3.x0 + p * (S3.x1 - S3.x0); }
  var LAYERS = [0.5, 0.25, 0.125, 0.0625, 0.03125];

  // scene 4 data (Table 1): exponents of T
  var ROWS = [
    { name: '一般の分布', v: [2 / 3, 1 / 2, 1 / 2], lab: ['2/3', '1/2', '1/2'] },
    { name: 'MHR', v: [1 / 2, 1 / 3, 1 / 3], lab: ['1/2', '1/3', '1/3'] },
    { name: '曲率一定', v: [3 / 5, 1 / 3, 1 / 3], lab: ['3/5', '1/3', '1/3'] }
  ];
  var S4 = { x0: 230, x1: 600, unit: 440 };

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1 =====
    var g1 = S.g[0];
    t2(g1, 60, 82, '価格を1つ出す（大きさ1のメニュー）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: AX.x0, y1: 300, x2: AX.x1, y2: 300, stroke: C.ink, 'stroke-width': 1.4 }, g1);
    t2(g1, AX.x0, 324, '0', '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });
    t2(g1, AX.x1, 324, '1', '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });
    t2(g1, (AX.x0 + AX.x1) / 2, 350, '顧客の評価額 v（売り手には見えない）', '', { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'middle' });
    S.s1p = el('g', {}, g1);
    el('line', { x1: xv(P1), y1: 140, x2: xv(P1), y2: 308, stroke: C.a, 'stroke-width': 3 }, S.s1p);
    t2(S.s1p, xv(P1), 130, '価格 p', '', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    S.s1d = VALS.map(function (v, k) {
      var g = el('g', {}, g1), y = 170 + (k % 7) * 18;
      el('circle', { cx: xv(v), cy: y, r: 7, fill: '#CBD2DC' }, g);
      var buy = v >= P1;
      t2(g, xv(v), y + 4.5, buy ? '1' : '0', '', { 'font-size': 11, 'font-weight': 700, fill: buy ? C.ink : C.muted, 'text-anchor': 'middle' });
      return g;
    });
    S.s1box = el('g', {}, g1);
    el('rect', { x: 70, y: 400, width: 520, height: 80, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, S.s1box);
    t2(S.s1box, 330, 432, '見えるのは 1[v ≥ p] だけ（閾値クエリ）', '', { 'font-size': 17, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    t2(S.s1box, 330, 462, '評価額の分布 F は未知、R(p) = p · Pr[v ≥ p]', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 150, '最適な regret', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 192, 'Θ̃(T' + sup('2/3') + ')', '', { 'font-size': 30, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 226, 'Kleinberg & Leighton (2003)', '', { 'font-size': 14.5, fill: C.muted });
    t2(p1, PX, 290, '評価額をすべて見られれば', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 318, '（完全フィードバック）', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 352, 'Θ̃(√T) で済む。', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p1, PX, 400, '選択肢は何個あれば足りる？', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    t2(g1, 940, 518, '論文 1 節・2 節', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2 =====
    var g2 = S.g[1];
    t2(g2, 60, 82, '選択肢を2つ並べたメニュー（Lemma 3.1）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.s2menu = el('g', {}, g2);
    el('rect', { x: 70, y: 104, width: 520, height: 96, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, S.s2menu);
    t2(S.s2menu, 90, 136, '選択肢1：確率 1 − γ で商品を渡し、(1 − γ) a を払う', '', { 'font-size': 15.5, fill: C.ink });
    t2(S.s2menu, 90, 170, '選択肢2：確率 1 で商品を渡し、(1 − γ) a + γ b を払う', '', { 'font-size': 15.5, fill: C.ink });
    el('rect', { x: xv(0), y: 280, width: xv(A2) - xv(0), height: 40, fill: '#F2F4F7', stroke: '#CBD2DC' }, g2);
    el('rect', { x: xv(A2), y: 280, width: xv(B2) - xv(A2), height: 40, fill: C.bsoft, stroke: C.b }, g2);
    el('rect', { x: xv(B2), y: 280, width: xv(1) - xv(B2), height: 40, fill: '#C7D7FB', stroke: C.b }, g2);
    t2(g2, (xv(0) + xv(A2)) / 2, 305, '何もしない', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    t2(g2, (xv(A2) + xv(B2)) / 2, 305, '選択肢1', '', { 'font-size': 14, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(g2, (xv(B2) + xv(1)) / 2, 305, '選択肢2', '', { 'font-size': 14, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    [[0, '0'], [A2, 'a'], [B2, 'b'], [1, '1']].forEach(function (t) {
      t2(g2, xv(t[0]), 342, t[1], '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    });
    S.s2d = VALS.map(function (v, k) {
      var g = el('g', {}, g2), y = 226 + (k % 3) * 16;
      var col = v < A2 ? '#B8C0CC' : v < B2 ? '#93B4F5' : C.b;
      el('circle', { cx: xv(v), cy: y, r: 6.5, fill: col }, g);
      return g;
    });
    S.s2box = el('g', {}, g2);
    el('rect', { x: 70, y: 380, width: 520, height: 100, rx: 12, fill: '#FFFFFF', stroke: C.b, 'stroke-width': 1.8 }, S.s2box);
    t2(S.s2box, 330, 414, '選ばれた選択肢から v ∈ [a, b) かが分かる', '', { 'font-size': 17, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(S.s2box, 330, 446, '（区間クエリ）。期待収益は (1 − γ) R(a) + γ R(b)', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 150, 'γ = T' + sup('−2') + ' と小さくとる', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p2, PX, 184, '収益はほぼ価格 a のまま、', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 210, '情報は閾値クエリより多い。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 264, '条件', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    t2(p2, PX, 296, '収益を得られるのは端点 a か', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 322, 'b だけ。端点の一方がほぼ', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 348, '最適な価格でなければならない。', '', { 'font-size': 15.5, fill: C.ink });
    t2(g2, 940, 518, '模式図（論文 3.1 節。評価額の点は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3 =====
    var g3 = S.g[2];
    t2(g3, 60, 82, 'アルゴリズム 2：層ごとに候補を絞る（一様分布の例）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var pts = [];
    for (var i = 0; i <= 80; i++) { var p = i / 80; pts.push(x3(p).toFixed(1) + ',' + (S3.yb - p * (1 - p) / 0.25 * (S3.yb - S3.yt)).toFixed(1)); }
    el('line', { x1: S3.x0, y1: S3.yb, x2: S3.x1, y2: S3.yb, stroke: C.ink, 'stroke-width': 1.2 }, g3);
    el('polyline', { points: pts.join(' '), fill: 'none', stroke: C.ink, 'stroke-width': 2.4 }, g3);
    t2(g3, S3.x0, S3.yt - 8, '収益 R(p)', '', { 'font-size': 14, fill: C.muted });
    el('line', { x1: x3(0.5), y1: S3.yt - 4, x2: x3(0.5), y2: 470, stroke: C.b, 'stroke-width': 1.2, 'stroke-dasharray': '4 4' }, g3);
    t2(g3, x3(0.5) + 8, S3.yt - 10, 'p*', '', { 'font-size': 14, 'font-weight': 700, fill: C.b });
    S.s3rows = LAYERS.map(function (D, k) {
      var g = el('g', {}, g3), y = 250 + k * 46;
      t2(g, 60, y + 5, 'Δ = 1/' + Math.round(1 / D), '', { 'font-size': 14, fill: C.ink });
      el('line', { x1: S3.x0, y1: y, x2: S3.x1, y2: y, stroke: '#E5E9F0' }, g);
      for (var p = 0; p <= 1 + 1e-9; p += D / 2) if (0.25 - p * (1 - p) <= 2 * D + 1e-12) el('circle', { cx: x3(p), cy: y, r: 5, fill: C.b }, g);
      return g;
    });
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 140, '各層で3段階', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 176, '推定：候補の上のセグメント木', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 202, 'の区間の確率を推定する。', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 240, '細分：候補の間に Δ/2 の点を', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 266, '足して収益の差を推定する。', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 304, '除去：最良より Δ 以上低い', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 330, '候補を捨てる。', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 380, '近い2つのほぼ最適な価格の間', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 406, 'は確率が小さいので、少ない回数', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 432, 'で推定できる（式 (1)）。', '', { 'font-size': 15, fill: C.ink });
    t2(g3, 940, 518, '模式図（推定誤差を無視して解説者が計算）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4 =====
    var g4 = S.g[3];
    t2(g4, 60, 82, 'regret Θ̃(T' + sup('x') + ') の指数 x（論文 Table 1）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var leg = [['価格を1つだけ', C.a], ['大きさ2のメニュー（本論文）', C.b], ['無限のメニュー（下界）', '#8A94A6']];
    leg.forEach(function (l, i) {
      el('rect', { x: 60 + i * 260, y: 104, width: 16, height: 16, rx: 3, fill: l[1] }, g4);
      t2(g4, 84 + i * 260, 118, l[0], '', { 'font-size': 14.5, fill: C.ink });
    });
    [0, 1 / 3, 1 / 2, 2 / 3].forEach(function (v, i) {
      var x = S4.x0 + v * S4.unit;
      el('line', { x1: x, y1: 140, x2: x, y2: 470, stroke: v ? '#E5E9F0' : C.ink, 'stroke-width': v ? 1 : 1.4 }, g4);
      t2(g4, x, 490, ['0', '1/3', '1/2', '2/3'][i], '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    S.s4 = ROWS.map(function (r, ri) {
      var y0 = 160 + ri * 104;
      t2(g4, 60, y0 + 40, r.name, '', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
      var bars = r.v.map(function (v, k) {
        var col = [C.a, C.b, '#8A94A6'][k];
        var rect = el('rect', { x: S4.x0, y: y0 + k * 26, width: 0, height: 20, rx: 3, fill: col }, g4);
        var lab = t2(g4, S4.x0 + v * S4.unit + 8, y0 + k * 26 + 15, r.lab[k], '', { 'font-size': 13.5, 'font-weight': 700, fill: col });
        return { rect: rect, lab: lab, v: v };
      });
      return bars;
    });
    var p4 = S.p4 = el('g', {}, g4);
    el('rect', { x: 720, y: 150, width: 210, height: 150, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, p4);
    t2(p4, 736, 182, '青と灰色が一致', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(p4, 736, 212, '2択で無限の選択肢', '', { 'font-size': 14.5, fill: C.ink });
    t2(p4, 736, 236, 'と同じ指数になる', '', { 'font-size': 14.5, fill: C.ink });
    t2(p4, 736, 270, '（対数因子を除く）', '', { 'font-size': 13.5, fill: C.muted });
    t2(g4, 940, 518, '論文 Table 1 から作図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5 =====
    var g5 = S.g[4];
    var badges = [
      { y: 60, title: '大きさ2のメニューで Õ(√T)、MHR なら Õ(T' + sup('1/3') + ')', desc: '1つのアルゴリズムと1つの解析で、どのクラスでも無限のメニューの下界に一致（Theorem 3.4・3.5・4.1）。' },
      { y: 144, title: '分布ごとにほぼ最適', desc: 'どの F の近くにも、無限のメニューでも同時には上回れない2つのおとりの分布がある（Theorem 4.2）。' },
      { y: 228, title: '区間クエリは標本と同じだけ強い', desc: 'CDF と独占価格の推定で Õ(ε' + sup('−2') + ')。閾値クエリでは一般の分布の CDF に Θ̃(ε' + sup('−3') + ') かかる。' }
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
    t2(S.s5card, 88, 362, 'arXiv · 2026 · 2611.10345', '', { 'font-size': 14, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 400, 'The Power of Two Choices in Dynamic Pricing:', '', { 'font-size': 21, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 428, 'As Good As Full Feedback, Instance-Wise', '', { 'font-size': 21, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 458, 'Yan Dai, Tao Lin, Aleksandrs Slivkins（MIT, CUHK-Shenzhen, Microsoft Research）', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 482, 'https://arxiv.org/abs/2611.10345', '', { 'font-size': 14, fill: '#94A3B8' });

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
      op(S.s1p, seg(t, 0.4, 1.0));
      S.s1d.forEach(function (d, k) { op(d, seg(t, 1.0 + k * 0.22, 1.3 + k * 0.22)); });
      op(S.s1box, seg(t, 4.4, 5.0));
      op(S.p1, seg(t, 5.2, 6.0));
    }

    if (a2 > 0.002) {
      op(S.s2menu, seg(t, 8.4, 9.0));
      S.s2d.forEach(function (d, k) { op(d, seg(t, 9.4 + k * 0.2, 9.7 + k * 0.2)); });
      op(S.s2box, seg(t, 12.4, 13.0));
      op(S.p2, seg(t, 13.0, 13.8));
    }

    if (a3 > 0.002) {
      S.s3rows.forEach(function (r, k) { op(r, seg(t, 16.8 + k * 1.0, 17.3 + k * 1.0)); });
      op(S.p3, seg(t, 17.0, 17.8));
    }

    if (a4 > 0.002) {
      S.s4.forEach(function (bars, ri) {
        bars.forEach(function (b, k) {
          var f = seg(t, 24.6 + ri * 1.1 + k * 0.3, 25.4 + ri * 1.1 + k * 0.3);
          b.rect.setAttribute('width', (b.v * S4.unit * f).toFixed(1));
          op(b.lab, f);
        });
      });
      op(S.p4, seg(t, 29.2, 30.0));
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
