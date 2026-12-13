// =====================================================================
// teaser-scenes.js — M. Tullii, S. Gaucher, N. Merlis, V. Perchet,
// Improved Algorithms for Contextual Dynamic Pricing
// (NeurIPS 2024; arXiv:2406.11316), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: valuations y_t = g(x_t) + xi_t, the seller only sees o_t (模式図, Sec 2.1).
// Scene 2: learning each context bin separately gives T^{3/4} (Sec 2.3, 模式図).
// Scene 3: VAPE — uniform-price rounds become rarer; demand per increment shared across contexts (模式図, toy values).
// Scene 4: exponents of T in the regret bounds for linear valuations with Lipschitz F (Table 1).
// Scene 5: takeaway badges + title card.
// Colours: orange = naive / existing approaches and their larger regret;
//          blue   = VAPE (shared demand estimates, adaptive phases); gray = uniform-price rounds.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '評価額は特徴量の関数と雑音の和で、売り手には<span class="A">売れたかどうかしか見えない</span>。', en: '' },
    { ja: '特徴量の区間ごとに別々に学ぶと、regret は <span class="A">T<sup>3/4</sup></span> にとどまる。', en: '' },
    { ja: 'VAPE は評価額の推定と価格の絞り込みを切り替え、<span class="B">上乗せ幅ごとの需要の推定を特徴量をまたいで共有する</span>。', en: '' },
    { ja: '雑音の分布関数がリプシッツ連続なだけの線形モデルで、<span class="B">下界に一致する T<sup>2/3</sup></span> を達成した。', en: '' },
    { ja: '敵対的な特徴量でも使え、ヘルダー連続な評価額にも広げられる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 670;
  function sup(s) { return '<tspan baseline-shift="super" font-size="70%">' + s + '</tspan>'; }
  function op(node, v) { node.setAttribute('opacity', v.toFixed(3)); }

  // ---------- Scene 1 (schematic) ----------
  var S1 = { x0: 80, x1: 590 };
  function px1(v) { return S1.x0 + v * (S1.x1 - S1.x0); }      // price axis on [0, 1]
  var CUST = [                                                   // toy customers
    { y: 150, g: 0.62, p: 0.55, sold: true,  t: 0.8 },
    { y: 260, g: 0.36, p: 0.46, sold: false, t: 2.4 },
    { y: 370, g: 0.50, p: 0.40, sold: true,  t: 4.0 }
  ];

  // ---------- Scene 3 toy values ----------
  var DK = [0.92, 0.84, 0.72, 0.58, 0.44, 0.30, 0.18, 0.08];    // toy demand D(delta_k)
  var S3 = { x0: 110, dx: 58, yBot: 470, yTop: 280 };
  function ry3(v) { return S3.yBot - v * (S3.yBot - S3.yTop); }

  // ---------- Scene 4: exponents (Table 1, linear model) ----------
  var S4 = { x0: 60, x1: 600 };
  function ex(e) { return S4.x0 + (e - 0.5) / 0.3 * (S4.x1 - S4.x0); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1 =====
    var g1 = S.g[0];
    t2(g1, 60, 82, '顧客ごとの評価額と、売り手が出す価格', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.s1 = CUST.map(function (c, i) {
      var g = el('g', {}, g1);
      t2(g, 60, c.y - 34, '特徴量 x_' + (i + 1) + ' の顧客', '', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
      el('line', { x1: S1.x0, y1: c.y + 20, x2: S1.x1, y2: c.y + 20, stroke: C.ink, 'stroke-width': 1.2 }, g);
      var band = el('rect', { x: px1(c.g - 0.14), y: c.y - 6, width: px1(c.g + 0.14) - px1(c.g - 0.14), height: 22, rx: 5, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.4, 'stroke-dasharray': '5 4' }, g);
      el('line', { x1: px1(c.g), y1: c.y - 10, x2: px1(c.g), y2: c.y + 20, stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, g);
      t2(g, px1(c.g), c.y - 14, 'g(x_' + (i + 1) + ')', '', { 'font-size': 13.5, fill: C.a, 'text-anchor': 'middle' });
      var pr = el('g', {}, g);
      el('line', { x1: px1(c.p), y1: c.y + 8, x2: px1(c.p), y2: c.y + 34, stroke: C.ink, 'stroke-width': 3 }, pr);
      t2(pr, px1(c.p), c.y + 52, 'p_' + (i + 1), '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle', 'font-weight': 650 });
      var res = t2(g, S1.x1 + 8, c.y + 25, c.sold ? '売れた' : '売れない', '', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
      return { g: g, band: band, pr: pr, res: res, t: c.t };
    });
    t2(g1, S1.x1, 470, '価格 →', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 140, '売り手に見えるもの', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 176, '特徴量 x_t と価格 p_t', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 204, '売れたか o_t ∈ {0, 1}', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 262, '見えないもの', '', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 298, '評価額 y_t = g(x_t) + ξ_t', '', { 'font-size': 16, fill: C.a });
    t2(p1, PX, 326, '評価額関数 g と', '', { 'font-size': 16, fill: C.a });
    t2(p1, PX, 354, '雑音の分布関数 F', '', { 'font-size': 16, fill: C.a });
    t2(p1, PX, 404, '特徴量は敵対的に', '', { 'font-size': 15, fill: C.muted });
    t2(p1, PX, 428, '選ばれてもよい。', '', { 'font-size': 15, fill: C.muted });
    t2(g1, 940, 518, '模式図（論文 2.1 節の設定、値は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: naive binning =====
    var g2 = S.g[1];
    t2(g2, 60, 82, '素朴な方法：特徴量の区間ごとに独立にバンディットを動かす', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: 80, y1: 330, x2: 590, y2: 330, stroke: C.ink, 'stroke-width': 1.4 }, g2);
    t2(g2, 590, 356, '特徴量 x', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.s2bins = [0, 1, 2, 3].map(function (i) {
      var g = el('g', {}, g2), x = 84 + i * 126;
      el('rect', { x: x, y: 130, width: 118, height: 190, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6 }, g);
      t2(g, x + 59, 156, '区間 ' + (i + 1), '', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
      for (var j = 0; j < 5; j++) {
        var h = 20 + 60 * Math.abs(Math.sin(1.3 * i + 0.9 * j + 0.4));
        el('rect', { x: x + 14 + j * 19, y: 300 - h, width: 13, height: h, rx: 2, fill: C.a, opacity: 0.55 }, g);
      }
      t2(g, x + 59, 182, '自分のデータだけ', '', { 'font-size': 13.5, fill: C.ink, 'text-anchor': 'middle' });
      return g;
    });
    S.s2box = el('g', {}, g2);
    el('rect', { x: 80, y: 392, width: 510, height: 92, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, S.s2box);
    t2(S.s2box, 335, 428, 'regret ≈ T/K + K(T/K)' + sup('2/3') + ' → T' + sup('3/4'), '', { 'font-size': 20, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    t2(S.s2box, 335, 462, '区間の数 K = T' + sup('1/4') + ' のときが最小', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 144, 'なぜ難しいか', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.a });
    t2(p2, PX, 184, '最適な上乗せ幅は', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 212, '評価額の水準ごとに違う。', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 256, '探索してから活用する', '', { 'font-size': 15.5, fill: C.muted });
    t2(p2, PX, 282, '二段階法でも T' + sup('3/4') + ' になる。', '', { 'font-size': 15.5, fill: C.muted });
    t2(p2, PX, 330, '特徴量のない問題は T' + sup('2/3'), '', { 'font-size': 15.5, fill: C.ink, 'font-weight': 650 });
    t2(p2, PX, 356, 'なのに、それより悪い。', '', { 'font-size': 15.5, fill: C.ink, 'font-weight': 650 });
    t2(g2, 940, 518, '論文 2.3 節の議論（模式図、定数と対数因子は省略）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: VAPE =====
    var g3 = S.g[2];
    t2(g3, 60, 82, '各回：推定が粗ければ一様な価格、十分なら上乗せ幅を絞り込む', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.s3r = [];
    for (var i = 0; i < 32; i++) {
      var va = ((i * 7919) % 100) / 100 < 0.9 * Math.exp(-i / 6);
      S.s3r.push({ n: el('rect', { x: 60 + i * 17, y: 104, width: 14, height: 26, rx: 2, fill: va ? C.gray : C.b }, g3), i: i });
    }
    el('rect', { x: 60, y: 146, width: 14, height: 14, fill: C.gray }, g3);
    t2(g3, 82, 159, '評価額の推定', '', { 'font-size': 13.5, fill: C.ink });
    el('rect', { x: 200, y: 146, width: 14, height: 14, fill: C.b }, g3);
    t2(g3, 222, 159, '価格の絞り込み', '', { 'font-size': 13.5, fill: C.ink });
    t2(g3, 60, 216, '上乗せ幅 δ_k ごとの需要の推定 D̂' + sup('k') + '（全ての特徴量で共通）', '', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    el('line', { x1: 90, y1: S3.yBot, x2: 590, y2: S3.yBot, stroke: C.ink, 'stroke-width': 1.4 }, g3);
    t2(g3, 590, S3.yBot + 26, '上乗せ幅 δ_k = kε →', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    t2(g3, 90, 244, '需要の推定と信頼区間（薄いもの：収益が劣ると判定され除かれた上乗せ幅）', '', { 'font-size': 13.5, fill: C.muted });
    S.s3c = DK.map(function (d, k) {
      var x = S3.x0 + k * S3.dx, g = el('g', {}, g3);
      var iv = el('rect', { x: x - 11, y: 0, width: 22, height: 0, rx: 4, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, g);
      el('circle', { cx: x, cy: ry3(d), r: 5, fill: C.b }, g);
      return { g: g, iv: iv, d: d, k: k };
    });
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 214, '共有がかなめ', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 252, '顧客 x でも x′ でも、', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 278, '価格 ĝ(x) + δ_k で売れたか', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 304, 'は同じ D(δ_k) の観測になる。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 348, 'データが溜まるほど信頼', '', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    t2(p3, PX, 374, '区間が狭まり、劣った', '', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    t2(p3, PX, 400, '上乗せ幅が消えていく。', '', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    t2(g3, 940, 518, '模式図（論文 3.1 節・アルゴリズム 1、値は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: exponents of T (Table 1, linear valuations) =====
    var g4 = S.g[3];
    t2(g4, 60, 82, '線形の評価額での regret の T の指数（論文 Table 1 から抜粋）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var rows = [
      { name: 'Fan+ (2024), Luo+ (2022)', need: 'F がリプシッツ連続', e: 0.75, txt: 'T' + sup('3/4'), col: C.a },
      { name: 'Xu & Wang (2022)', need: '雑音が有界', e: 0.75, txt: 'T' + sup('3/4'), col: C.a },
      { name: '本論文（VAPE）', need: 'F がリプシッツ連続', e: 2 / 3, txt: 'T' + sup('2/3'), col: C.b }
    ];
    S.s4rows = rows.map(function (r, i) {
      var y = 112 + i * 84, g = el('g', {}, g4);
      t2(g, 60, y + 18, r.name + '　<tspan fill="' + C.muted + '" font-weight="500">' + r.need + '</tspan>', '', { 'font-size': 15, 'font-weight': 700, fill: r.col });
      el('rect', { x: S4.x0, y: y + 30, width: S4.x1 - S4.x0, height: 30, rx: 6, fill: '#F2F4F7' }, g);
      var bar = el('rect', { x: S4.x0, y: y + 30, width: 0, height: 30, rx: 6, fill: r.col }, g);
      var lab = t2(g, ex(r.e) - 12, y + 51, r.txt, '', { 'font-size': 16, 'font-weight': 700, fill: '#fff', 'text-anchor': 'end' });
      return { bar: bar, lab: lab, w: ex(r.e) - S4.x0 };
    });
    S.s4lb = el('g', {}, g4);
    [[136, 178], [220, 262], [304, 372]].forEach(function (yy) {
      el('line', { x1: ex(2 / 3), y1: yy[0], x2: ex(2 / 3), y2: yy[1], stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, S.s4lb);
    });
    t2(S.s4lb, ex(2 / 3), 392, '下界 Ω(T' + sup('2/3') + ')', '', { 'font-size': 15, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    t2(g4, ex(0.75), 392, '3/4', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    t2(g4, S4.x0, 392, '1/2', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.s4box = el('g', {}, g4);
    el('rect', { x: 60, y: 414, width: 540, height: 72, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.s4box);
    t2(S.s4box, 330, 446, 'R_T ≤ C d' + sup('2/3') + 'T' + sup('2/3') + ' log(T)' + sup('2/3'), '', { 'font-size': 20, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(S.s4box, 330, 474, 'Theorem 1（確率 1 − Õ(T' + sup('−1') + ') で成立）', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    var p4 = S.p4 = el('g', {}, g4);
    t2(p4, PX, 144, '非パラメトリックでは', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p4, PX, 184, 'g が β-ヘルダー連続なら', '', { 'font-size': 16, fill: C.ink });
    t2(p4, PX, 214, 'Õ(T' + sup('(d+2β)/(d+3β)') + ')', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p4, PX, 244, '（Theorem 2）', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 292, '最適かどうかは未解決。', '', { 'font-size': 15.5, fill: C.muted });
    t2(p4, PX, 318, 'ふつうのヘルダーな', '', { 'font-size': 15.5, fill: C.muted });
    t2(p4, PX, 344, 'バンディットの指数', '', { 'font-size': 15.5, fill: C.muted });
    t2(p4, PX, 370, '(d+β)/(d+2β) より大きい。', '', { 'font-size': 15.5, fill: C.muted });
    t2(g4, 940, 518, '論文 Table 1・4〜5 節（定数と対数因子は省略）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: takeaway + title card =====
    var g5 = S.g[4];
    var badges = [
      { y: 60, title: '線形の評価額で下界に一致する Õ(T' + sup('2/3') + ')', desc: '雑音の分布関数のリプシッツ連続性だけを仮定する（Theorem 1）。' },
      { y: 144, title: '需要の推定を特徴量をまたいで共有', desc: '上乗せ幅ごとの観測をまとめ、段階は適応的に切り替える。特徴量は敵対的でもよい。' },
      { y: 228, title: 'ヘルダー連続な評価額で Õ(T' + sup('(d+2β)/(d+3β)') + ')', desc: '最適な価格のまわりの2次の振る舞いを仮定しない（Theorem 2）。' }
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
    t2(S.s5card, 88, 360, 'NeurIPS 2024 · arXiv 2406.11316', '', { 'font-size': 14, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 400, 'Improved Algorithms for Contextual Dynamic Pricing', '', { 'font-size': 22, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 436, 'Matilde Tullii, Solenne Gaucher, Nadav Merlis, Vianney Perchet', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 460, '（FairPlay Team, CREST, ENSAE / Criteo AI Lab）', '', { 'font-size': 14, fill: '#E2E8F0' });
    t2(S.s5card, 88, 482, 'https://arxiv.org/abs/2406.11316  ·  doi.org/10.52202/079017-4006', '', { 'font-size': 14, fill: '#94A3B8' });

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
      S.s1.forEach(function (c) {
        op(c.g, seg(t, c.t - 0.6, c.t));
        op(c.pr, seg(t, c.t + 0.3, c.t + 0.7));
        op(c.res, seg(t, c.t + 0.9, c.t + 1.3));
        op(c.band, 0.25 + 0.75 * (1 - seg(t, c.t + 1.4, c.t + 2.0)));
      });
      op(S.p1, seg(t, 1.2, 2.0));
    }

    if (a2 > 0.002) {
      S.s2bins.forEach(function (g, i) { op(g, seg(t, 8.5 + i * 0.5, 9.0 + i * 0.5)); });
      op(S.s2box, seg(t, 11.4, 12.2));
      op(S.p2, seg(t, 12.4, 13.2));
    }

    if (a3 > 0.002) {
      var prog = seg(t, 16.4, 21.4) * 32;
      S.s3r.forEach(function (r) { op(r.n, prog > r.i ? 1 : 0.08); });
      var rad = 0.30 - 0.22 * seg(t, 17.0, 22.0);
      var best = 0;     // toy elimination on revenue proxy (k+1)*d
      var rev = DK.map(function (d, k) { return (k + 2) * d; });
      rev.forEach(function (v) { if (v > best) best = v; });
      S.s3c.forEach(function (c) {
        var yTop = ry3(Math.min(1, c.d + rad)), yBot = ry3(Math.max(0, c.d - rad));
        c.iv.setAttribute('y', yTop.toFixed(1));
        c.iv.setAttribute('height', (yBot - yTop).toFixed(1));
        var gap = best - rev[c.k];
        var dead = gap > 0.9 ? seg(t, 20.0 - gap * 0.4, 20.6 - gap * 0.4) : 0;
        op(c.g, seg(t, 16.5 + c.k * 0.08, 17.0 + c.k * 0.08) * (1 - 0.75 * dead));
      });
      op(S.p3, seg(t, 17.2, 18.0));
    }

    if (a4 > 0.002) {
      S.s4rows.forEach(function (r, i) {
        var kk = seg(t, 24.6 + i * 0.9, 25.6 + i * 0.9);
        r.bar.setAttribute('width', (r.w * kk).toFixed(1));
        op(r.lab, seg(t, 25.3 + i * 0.9, 25.8 + i * 0.9));
      });
      op(S.s4lb, seg(t, 27.6, 28.3));
      op(S.s4box, seg(t, 28.6, 29.4));
      op(S.p4, seg(t, 29.6, 30.4));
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
