// =====================================================================
// teaser-scenes.js — X. Gong, W. You, J. Zhang,
// Minimax Optimality in Contextual Dynamic Pricing with General Valuation Models
// (Operations Research 2026; arXiv:2406.17184), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: the demand curve moves with the context; the seller only sees y_t (模式図).
// Scene 2: Lipschitz-only upper bounds before this paper vs the T^{2/3} lower bound (Table 1, Sec 4.2).
// Scene 3: candidate prices on a grid of the noise range, narrowed layer by layer (UCB-LDP, 模式図, toy values).
// Scene 4: cumulative regret vs T (data behind Figure 3: data/*.csv in the arXiv source).
// Scene 5: takeaway badges + title card.
// Colours: orange = existing methods / strong assumptions / larger regret;
//          blue   = the proposed UCB-LDP policy.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '特徴量が変わるたびに需要曲線が動き、売り手には<span class="A">買ったかどうかしか見えない</span>。', en: '' },
    { ja: 'リプシッツ連続性だけを仮定すると、従来の上界は <span class="A">d₀T<sup>3/4</sup></span> にとどまり、下界 T<sup>2/3</sup> との差が残っていた。', en: '' },
    { ja: '雑音の範囲を等分して候補価格を有限個にし、<span class="B">層ごとに精度を確かめながら価格を絞り込む</span>。', en: '' },
    { ja: '4 次元の線形評価額のシミュレーションで、累積 regret は<span class="B">比較手法より最大 80〜90% 低かった</span>。', en: '' },
    { ja: '弱い仮定だけで regret の上界が下界と対数因子を除いて一致し、線形モデルでは従来の上界を改善した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 670;
  function sup(s) { return '<tspan baseline-shift="super" font-size="70%">' + s + '</tspan>'; }
  function op(node, v) { node.setAttribute('opacity', v.toFixed(3)); }

  // ---------- Scene 1 helpers (toy demand curve) ----------
  var S1 = { x0: 90, x1: 590, yTop: 140, yBot: 420 };
  function demand(p, c) {           // toy 1 - F(p - c), F = smooth CDF on [-0.2, 0.2]
    var z = (p - c + 0.2) / 0.4;
    z = z < 0 ? 0 : z > 1 ? 1 : z;
    return 1 - z * z * (3 - 2 * z);
  }
  function curvePath(c) {
    var d = '';
    for (var i = 0; i <= 60; i++) {
      var p = i / 60, x = S1.x0 + p * (S1.x1 - S1.x0), y = S1.yBot - demand(p, c) * (S1.yBot - S1.yTop);
      d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    }
    return d;
  }
  function centerAt(t) { return 0.36 + 0.26 * seg(t, 3.0, 4.4) - 0.26 * seg(t, 6.0, 7.3); }

  // ---------- Scene 3 toy values ----------
  var REV = [0.30, 0.45, 0.58, 0.66, 0.69, 0.62, 0.48, 0.30];
  var GONE = [19.0, 20.4, 21.8, null, null, 21.8, 20.4, 19.0];   // time at which each candidate is eliminated
  var LAYER_T = [16.4, 17.8, 19.2, 20.6];                         // start of layer 1..4
  var S3 = { x0: 110, dx: 62, yBot: 430, yTop: 150 };
  function ry(r) { return S3.yBot - r * (S3.yBot - S3.yTop); }
  function radiusAt(t) {           // B 2^{-s}, eased between layers
    var r = 0.25;
    for (var s = 1; s < 4; s++) r -= (0.25 / Math.pow(2, s - 1) - 0.25 / Math.pow(2, s)) * seg(t, LAYER_T[s] - 0.5, LAYER_T[s]);
    return r;
  }

  // ---------- Scene 4 data (means from data/*.csv of the arXiv source) ----------
  var TT = [1000, 5000, 10000, 20000, 50000];
  var SERIES = [
    { name: 'Tullii et al. (2024)', short: 'Tullii et al.', v: [579.8, 2776.1, 5116.4, 8258.9, 15697.2], col: C.a, dash: '', w: 2.6, end: '15,697' },
    { name: 'Fan et al. (2024)', short: 'Fan et al.', v: [311.3, 1079.2, 2021.9, 3458.2, 7490.8], col: C.a, dash: '7 5', w: 2.6, end: '7,491' },
    { name: '本論文', short: '本論文', v: [58.6, 213.9, 373.8, 735.7, 1696.9], col: C.b, dash: '', w: 3.6, end: '1,697' }
  ];
  var S4 = { x0: 100, x1: 500, yBot: 440, yTop: 130, tMax: 50000, rMax: 16000 };
  function px4(T) { return S4.x0 + T / S4.tMax * (S4.x1 - S4.x0); }
  function py4(r) { return S4.yBot - r / S4.rMax * (S4.yBot - S4.yTop); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: setting (schematic) =====
    var g1 = S.g[0];
    t2(g1, 60, 82, '特徴量で動く需要曲線と、売り手に見えるもの', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: S1.x0, y1: S1.yBot, x2: S1.x1 + 10, y2: S1.yBot, stroke: C.ink, 'stroke-width': 1.4 }, g1);
    el('line', { x1: S1.x0, y1: S1.yBot, x2: S1.x0, y2: S1.yTop - 12, stroke: C.ink, 'stroke-width': 1.4 }, g1);
    t2(g1, S1.x1, S1.yBot + 30, '価格 p', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    t2(g1, S1.x0 - 10, S1.yTop + 4, '1', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    t2(g1, S1.x0 - 10, S1.yBot + 5, '0', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    t2(g1, S1.x0 + 8, S1.yTop - 20, '購買確率 1 − F(p − v*(x))', '', { 'font-size': 14.5, fill: C.muted });
    S.s1ghost = el('path', { d: curvePath(0.62), fill: 'none', stroke: C.gray, 'stroke-width': 2, 'stroke-dasharray': '5 5' }, g1);
    S.s1curve = el('path', { d: curvePath(0.36), fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '9 6' }, g1);
    S.s1lab = t2(g1, 0, 0, '見えない需要曲線', '', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    S.s1labText = S.s1lab.querySelector('text');
    // observed purchases (toy): y = 1 at the top band, y = 0 at the bottom band
    var rnd = H.rng(7), pts = [];
    for (var i = 0; i < 9; i++) {
      var p = 0.08 + 0.84 * rnd(), c = i < 5 ? 0.36 : 0.62, y = rnd() < demand(p, c) ? 1 : 0;
      pts.push({ p: p, y: y, t: 0.8 + i * 0.6 });
    }
    S.s1pts = pts.map(function (q) {
      var g = el('g', {}, g1), x = S1.x0 + q.p * (S1.x1 - S1.x0), y = q.y ? S1.yTop : S1.yBot;
      el('circle', { cx: x, cy: y, r: 7, fill: q.y ? C.ink : '#fff', stroke: C.ink, 'stroke-width': 2 }, g);
      return { g: g, t: q.t };
    });
    t2(g1, S1.x1 + 14, S1.yTop + 5, '買った', '', { 'font-size': 13.5, fill: C.ink });
    t2(g1, S1.x1 + 14, S1.yBot - 8, '買わない', '', { 'font-size': 13.5, fill: C.ink });
    S.s1ctx = [t2(g1, 230, 470, '特徴量 x_A の顧客', '', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }),
               t2(g1, 230, 470, '特徴量 x_B の顧客', '', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' })];

    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 140, '売り手に見えるもの', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 176, '特徴量 x_t', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 204, '出した価格 p_t', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 232, '買ったか y_t ∈ {0, 1}', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 290, '見えないもの', '', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 326, '評価額 v_t = v*(x_t) + ε_t', '', { 'font-size': 16, fill: C.a });
    t2(p1, PX, 354, '評価額関数 v* と', '', { 'font-size': 16, fill: C.a });
    t2(p1, PX, 382, '雑音の分布 F', '', { 'font-size': 16, fill: C.a });
    t2(g1, 940, 518, '模式図（論文 2 節の設定）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: Lipschitz-only bounds before this paper (Table 1, Sec 4.2) =====
    var g2 = S.g[1];
    t2(g2, 60, 82, '線形の評価額での regret の上界（T の指数、論文 Table 1 から抜粋）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var ex = function (e) { return 60 + (e - 0.5) / 0.3 * 540; };
    var rows = [
      { name: 'Luo et al. (2022, 2024)', need: '追加の仮定なし', e: 0.75, txt: 'd₀T' + sup('3/4') },
      { name: 'Fan et al. (2024)', need: '要：最適な価格の一意性', e: 0.75, txt: '(d₀T)' + sup('3/4') },
      { name: 'Tullii et al. (2024)', need: '要：リプシッツ定数 L が既知', e: 2 / 3, txt: '(d₀T)' + sup('2/3') }
    ];
    S.s2rows = rows.map(function (r, i) {
      var y = 112 + i * 84, g = el('g', {}, g2);
      t2(g, 60, y + 18, r.name + '　<tspan fill="' + C.a + '" font-weight="600">' + r.need + '</tspan>', '', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
      el('rect', { x: 60, y: y + 30, width: 540, height: 30, rx: 6, fill: '#F2F4F7' }, g);
      var bar = el('rect', { x: 60, y: y + 30, width: 0, height: 30, rx: 6, fill: C.a }, g);
      var lab = t2(g, ex(r.e) - 12, y + 51, r.txt, '', { 'font-size': 16, 'font-weight': 700, fill: '#fff', 'text-anchor': 'end' });
      return { g: g, bar: bar, lab: lab, w: ex(r.e) - 60 };
    });
    S.s2lb = el('g', {}, g2);
    [[136, 178], [220, 262], [304, 372]].forEach(function (yy) {   // skip the rows' name lines
      el('line', { x1: ex(2 / 3), y1: yy[0], x2: ex(2 / 3), y2: yy[1], stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, S.s2lb);
    });
    t2(S.s2lb, ex(2 / 3), 392, '下界 Ω(T' + sup('2/3') + ')', '', { 'font-size': 15, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    t2(g2, ex(0.75), 392, '3/4', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    t2(g2, 60, 392, '1/2', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.s2box = el('g', {}, g2);
    el('rect', { x: 60, y: 414, width: 540, height: 72, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, S.s2box);
    t2(S.s2box, 330, 446, '追加の仮定なしでは上界は T' + sup('3/4') + ' 止まり', '', { 'font-size': 20, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    t2(S.s2box, 330, 474, '下界 T' + sup('2/3') + '（Xu & Wang, 2022）との差が残っていた', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 144, '従来の方法の弱点', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.a });
    t2(p2, PX, 186, '追加の仮定がないと、', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 214, '上界は d₀T' + sup('3/4') + ' にとどまる。', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 262, 'T' + sup('2/3') + ' に届くには、L を', '', { 'font-size': 15.5, fill: C.muted });
    t2(p2, PX, 290, '知っていることや、収益の', '', { 'font-size': 15.5, fill: C.muted });
    t2(p2, PX, 318, '2次の滑らかさなどの仮定', '', { 'font-size': 15.5, fill: C.muted });
    t2(p2, PX, 346, 'が必要だった。', '', { 'font-size': 15.5, fill: C.muted });
    t2(g2, 940, 518, '論文 Table 1・4.2 節（定数と対数因子は省略）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: UCB-LDP (schematic, toy values) =====
    var g3 = S.g[2];
    t2(g3, 60, 82, '雑音の範囲を等分した候補価格を、層ごとに絞り込む', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: 80, y1: S3.yBot, x2: 590, y2: S3.yBot, stroke: C.ink, 'stroke-width': 1.4 }, g3);
    t2(g3, 80, 140, '収益の UCB', '', { 'font-size': 14, fill: C.muted });
    t2(g3, 335, 486, '候補価格 m_j + v̂_k(x_t)（j = 1, …, N_k）', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.s3c = REV.map(function (r, j) {
      var x = S3.x0 + j * S3.dx, g = el('g', {}, g3);
      el('line', { x1: x, y1: S3.yBot, x2: x, y2: S3.yBot + 8, stroke: C.ink, 'stroke-width': 1.4 }, g);
      var iv = el('rect', { x: x - 11, y: 0, width: 22, height: 0, rx: 4, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, g);
      var dot = el('circle', { cx: x, cy: ry(r), r: 5, fill: C.b }, g);
      var top = el('line', { x1: x - 14, x2: x + 14, y1: 0, y2: 0, stroke: C.b, 'stroke-width': 3 }, g);
      return { g: g, iv: iv, dot: dot, top: top, r: r, j: j };
    });
    S.s3thr = el('g', {}, g3);
    S.s3thrLine = el('line', { x1: 86, x2: 590, y1: 0, y2: 0, stroke: C.ink, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' }, S.s3thr);
    S.s3thrLab = t2(S.s3thr, 590, 0, '最大の UCB − B·2' + sup('1−s'), '', { 'font-size': 13.5, fill: C.ink, 'text-anchor': 'end' });
    S.s3layers = [1, 2, 3, 4].map(function (s) {
      return t2(g3, 590, 140, s < 4 ? '層 s = ' + s : '最後の層：UCB 最大の価格を出す', '', { 'font-size': 16, 'font-weight': 700, fill: C.b, 'text-anchor': 'end' });
    });
    S.s3pick = t2(g3, S3.x0 + 4 * S3.dx, 170, '▼', '', { 'font-size': 18, fill: C.b, 'text-anchor': 'middle' });
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 144, '層 s での判定', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 184, '精度が足りない価格があれば', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 210, 'その価格を出して探索する。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 246, '足りていれば、UCB が最大値', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 272, 'より B·2' + sup('1−s') + ' 以上低い価格を', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 298, '削って次の層へ進む。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 346, '層ごとにデータを分けるので', '', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    t2(p3, PX, 372, 'Azuma の不等式が使え、', '', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    t2(p3, PX, 398, 'L を知らなくてよい。', '', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    t2(g3, 940, 518, '模式図（論文 3.2〜3.3 節、値は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: cumulative regret (data behind Figure 3) =====
    var g4 = S.g[3];
    t2(g4, 60, 82, '累積 regret の平均（4 次元の線形評価額、10 インスタンス）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    [0, 5000, 10000, 15000].forEach(function (r) {
      el('line', { x1: S4.x0, x2: S4.x1, y1: py4(r), y2: py4(r), stroke: r ? '#E5E9F0' : C.ink, 'stroke-width': r ? 1 : 1.4 }, g4);
      t2(g4, S4.x0 - 10, py4(r) + 5, r.toLocaleString('en-US'), '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'end' });
    });
    [0, 10000, 20000, 30000, 40000, 50000].forEach(function (T) {
      t2(g4, px4(T), S4.yBot + 24, T ? (T / 10000) + ' 万' : '0', '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });
    });
    t2(g4, S4.x1, S4.yBot + 50, '期間 T', '', { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'end' });
    S.s4 = SERIES.map(function (s) {
      var line = el('polyline', { points: '', fill: 'none', stroke: s.col, 'stroke-width': s.w, 'stroke-dasharray': s.dash, 'stroke-linejoin': 'round' }, g4);
      var dots = s.v.map(function (v, k) { return el('circle', { cx: px4(TT[k]), cy: py4(v), r: 4.5, fill: s.col }, g4); });
      var yEnd = py4(s.v[4]);
      var lab = t2(g4, S4.x1 + 12, yEnd + 5, s.short + ' ' + s.end, '', { 'font-size': 14, 'font-weight': 700, fill: s.col });
      return { s: s, line: line, dots: dots, lab: lab };
    });
    var p4 = S.p4 = el('g', {}, g4);
    el('rect', { x: PX, y: 120, width: 270, height: 150, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, p4);
    t2(p4, PX + 16, 150, 'T = 50,000 で', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 184, '本論文 1,697', '', { 'font-size': 20, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 214, 'Fan et al. 7,491', '', { 'font-size': 15.5, fill: C.a });
    t2(p4, PX + 16, 242, 'Tullii et al. 15,697', '', { 'font-size': 15.5, fill: C.a });
    el('rect', { x: PX, y: 288, width: 270, height: 118, rx: 12, fill: '#F2F4F7', stroke: '#CBD2DC', 'stroke-width': 1.4 }, p4);
    t2(p4, PX + 16, 318, '論文の本文（6.1 節）', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });
    t2(p4, PX + 16, 348, '最大 80〜90% 低い regret', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 376, '計算時間は Tullii et al. の', '', { 'font-size': 14.5, fill: C.ink });
    t2(p4, PX + 16, 398, '1.8〜4.5 倍', '', { 'font-size': 14.5, fill: C.ink });
    t2(g4, 940, 518, '論文 Figure 3 の元データ（arXiv ソースの CSV）から作図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: takeaway + title card =====
    var g5 = S.g[4];
    var badges = [
      { y: 60, title: '下界に一致する Õ(ρ' + sup('1/3') + 'T' + sup('2/3') + ')', desc: '雑音の分布のリプシッツ連続性と評価額の有界性だけを仮定する（Theorem 1・4.2 節）。' },
      { y: 144, title: '線形モデルで d₀' + sup('1/3') + 'T' + sup('2/3'), desc: '従来の d₀T' + sup('3/4') + ' を改善し、リプシッツ定数を知らなくてよい（Corollary 1）。' },
      { y: 228, title: '回帰オラクルで一般の関数クラスへ', desc: 'regret はオラクルの推定誤差だけで決まり、疎な線形や RKHS にも使える（5 節）。' }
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
    t2(S.s5card, 88, 360, 'Operations Research · 2026 · arXiv 2406.17184', '', { 'font-size': 14, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 396, 'Minimax Optimality in Contextual Dynamic Pricing', '', { 'font-size': 20, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 422, 'with General Valuation Models', '', { 'font-size': 20, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 452, 'Xueping Gong, Wei You, Jiheng Zhang（Xiamen University, HKUST）', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 478, 'https://arxiv.org/abs/2406.17184  ·  doi.org/10.1287/opre.2025.1779', '', { 'font-size': 14, fill: '#94A3B8' });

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

    // Scene 1
    if (a1 > 0.002) {
      var c = centerAt(t);
      S.s1curve.setAttribute('d', curvePath(c));
      S.s1ghost.setAttribute('d', curvePath(c < 0.49 ? 0.62 : 0.36));
      var lx = S1.x0 + (c + 0.12) * (S1.x1 - S1.x0);
      S.s1labText.setAttribute('x', lx.toFixed(1));
      S.s1labText.setAttribute('y', '232');
      op(S.s1lab, seg(t, 1.5, 2.2));
      var k = seg(t, 3.0, 4.4) - seg(t, 6.0, 7.3);
      op(S.s1ctx[0], 1 - k); op(S.s1ctx[1], k);
      S.s1pts.forEach(function (q) { op(q.g, seg(t, q.t, q.t + 0.4)); });
      op(S.p1, seg(t, 1.0, 1.8));
    }

    // Scene 2
    if (a2 > 0.002) {
      S.s2rows.forEach(function (r, i) {
        var kk = seg(t, 8.6 + i * 0.9, 9.6 + i * 0.9);
        r.bar.setAttribute('width', (r.w * kk).toFixed(1));
        op(r.lab, seg(t, 9.3 + i * 0.9, 9.8 + i * 0.9));
      });
      op(S.s2lb, seg(t, 11.6, 12.3));
      op(S.s2box, seg(t, 12.6, 13.4));
      op(S.p2, seg(t, 10.4, 11.2));
    }

    // Scene 3
    if (a3 > 0.002) {
      var rad = radiusAt(t), maxU = 0;
      S.s3c.forEach(function (c3) { var g = GONE[c3.j]; if (g === null || t < g) maxU = Math.max(maxU, c3.r + rad); });
      S.s3c.forEach(function (c3) {
        var yTop = ry(c3.r + rad), yBot = ry(c3.r - rad);
        c3.iv.setAttribute('y', yTop.toFixed(1));
        c3.iv.setAttribute('height', (yBot - yTop).toFixed(1));
        c3.top.setAttribute('y1', yTop.toFixed(1)); c3.top.setAttribute('y2', yTop.toFixed(1));
        var g = GONE[c3.j], dead = g === null ? 0 : seg(t, g - 0.3, g + 0.3);
        op(c3.g, seg(t, 16.3 + c3.j * 0.08, 16.8 + c3.j * 0.08) * (1 - 0.78 * dead));
      });
      var yThr = ry(maxU - 2 * rad);
      S.s3thrLine.setAttribute('y1', yThr.toFixed(1)); S.s3thrLine.setAttribute('y2', yThr.toFixed(1));
      S.s3thrLab.querySelector('text').setAttribute('y', (yThr - 8).toFixed(1));
      op(S.s3thr, seg(t, 17.0, 17.6) * (1 - seg(t, 20.6, 21.0)));
      S.s3layers.forEach(function (n, i) {
        var on = seg(t, LAYER_T[i] - 0.3, LAYER_T[i]) * (i < 3 ? 1 - seg(t, LAYER_T[i + 1] - 0.3, LAYER_T[i + 1]) : 1);
        op(n, on);
      });
      op(S.s3pick, seg(t, 22.2, 22.7));
      S.s3pick.querySelector('text').setAttribute('y', (ry(REV[4] + rad) - 10).toFixed(1));
      op(S.p3, seg(t, 17.4, 18.2));
    }

    // Scene 4
    if (a4 > 0.002) {
      var prog = seg(t, 24.6, 28.6) * 50000;
      S.s4.forEach(function (it, si) {
        var pts = [[px4(0), py4(0)]];
        for (var k2 = 0; k2 < TT.length; k2++) {
          var T0 = k2 ? TT[k2 - 1] : 0, v0 = k2 ? it.s.v[k2 - 1] : 0;
          if (prog >= TT[k2]) { pts.push([px4(TT[k2]), py4(it.s.v[k2])]); }
          else if (prog > T0) { var f = (prog - T0) / (TT[k2] - T0); pts.push([px4(prog), py4(v0 + f * (it.s.v[k2] - v0))]); break; }
          else break;
        }
        it.line.setAttribute('points', pts.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' '));
        it.dots.forEach(function (d, k3) { op(d, prog >= TT[k3] ? 1 : 0); });
        op(it.lab, seg(t, 28.4 + si * 0.3, 29.0 + si * 0.3));
      });
      op(S.p4, seg(t, 29.4, 30.2));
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
