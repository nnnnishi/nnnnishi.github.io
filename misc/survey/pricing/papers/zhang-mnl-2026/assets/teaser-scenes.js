// =====================================================================
// teaser-scenes.js — Y. Zhang, Y. Han, H. Shan, J. Blanchet, Z. Zhou, Optimal Online and Offline
// Algorithms for Contextual MNL with Applications to Assortment and Pricing (arXiv:2604.19008),
// unofficial explainer. Player: ../../../assets/teaser-engine.js.
// Scene 1: choose at most K of N items and their prices; MNL choice with v_i(p) = exp(α_i − β_i p) (Sec 1–2).
// Scene 2: earlier guarantees: Õ(e^W d√(KT)/L0) online (Erginbas et al. 2025); no offline guarantee for the
//          joint problem, and offline assortment-only results count exact repeats of S* or items (Table 1).
// Scene 3: price-wise confidence band of width ∝ ‖x̃(p)‖_{H^{-1}} without √d (Theorem 3.2) and the
//          pessimistic utility u^LCB(p) used offline (Algorithm 1). 模式図 with made-up curves.
// Scene 4: SupCB elimination: candidate pairs, thresholds max R^UCB − 2^{−ℓ} for ℓ = 1, 2, 3; the optimal pair
//          survives (Algorithm 2, Proposition 5.2). 模式図 with deterministic random dots.
// Scene 5: takeaway badges + title card.
// Colours: orange = what earlier bounds pay (√d, e^W, exact coverage); blue = the paper's tools and bounds.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '多数の商品から <span class="B">K 個以下を選び、それぞれの価格も決める</span>。顧客は特徴量と価格で魅力が決まる MNL で選ぶ。', en: '' },
    { ja: 'これまでの同時最適化の regret には <span class="A">d√K や e<sup>W</sup> が掛かり、オフラインの保証はなかった</span>。', en: '' },
    { ja: '<span class="B">√d を含まない価格ごとの信頼区間</span>を作り、オフラインでは<span class="B">悲観的な効用</span>で収益を最大にする。', en: '' },
    { ja: 'オンラインでは標本を箱に分けて独立を保ち、<span class="B">候補の組を段階的に絞り込む</span>。', en: '' },
    { ja: 'regret の主要項は Õ(W√(dT log N)/L<sub>0</sub>)。品揃えだけ・価格だけの場合の鋭い率も再現する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 660;
  function sup(s) { return '<tspan baseline-shift="super" font-size="70%">' + s + '</tspan>'; }
  function sub(s) { return '<tspan baseline-shift="sub" font-size="70%">' + s + '</tspan>'; }
  function op(node, v) { node.setAttribute('opacity', v.toFixed(3)); }

  // scene 1: 8 items in 2 rows, K = 3 chosen
  var ITEMS = [], CHOSEN = [1, 4, 6], PRICES = ['¥3,200', '¥2,450', '¥5,980'];
  for (var i = 0; i < 8; i++) ITEMS.push({ x: 70 + (i % 4) * 135, y: 130 + Math.floor(i / 4) * 150 });

  // scene 3: utility vs price, x in [0, P]
  var G = { x0: 90, x1: 590, y0: 420, y1: 130 };
  function gx(p) { return G.x0 + p * (G.x1 - G.x0); }          // p in [0,1] (scaled price)
  function gy(u) { return G.y0 - (u + 1.2) / 2.6 * (G.y0 - G.y1); } // u in [-1.2, 1.4]
  function utrue(p) { return 1.1 - 2.0 * p; }
  function uhat(p) { return 1.05 - 1.92 * p + 0.04 * Math.sin(6 * p); }
  function width(p) { return 0.08 + 0.32 * Math.pow(Math.abs(p - 0.35) / 0.65, 1.6); } // narrow where past prices were
  function poly(f, n) { var a = []; for (var k = 0; k <= n; k++) { var p = k / n; a.push(gx(p).toFixed(1) + ',' + gy(f(p)).toFixed(1)); } return a.join(' '); }
  function band(f, w, n) {
    var lo = [], hi = [];
    for (var k = 0; k <= n; k++) { var p = k / n; lo.push(gx(p).toFixed(1) + ',' + gy(f(p) - w(p)).toFixed(1)); hi.unshift(gx(p).toFixed(1) + ',' + gy(f(p) + w(p)).toFixed(1)); }
    return lo.concat(hi).join(' ');
  }

  // scene 4: candidate pairs
  var CAND = (function () {
    var r = H.rng(11), out = [];
    for (var k = 0; k < 46; k++) out.push({ x: 90 + r() * 480, u: 0.15 + 0.85 * Math.pow(r(), 0.7) });
    out.push({ x: 380, u: 0.985, star: true });
    return out;
  })();
  var E = { y0: 430, y1: 150 };
  function ey(u) { return E.y0 - u * (E.y0 - E.y1); }
  var CUTS = [0.5, 0.75, 0.875]; // max − 2^{−ℓ} with max ≈ 1 (schematic scale)

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1 =====
    var g1 = S.g[0];
    t2(g1, 60, 82, 'N 個の商品から K 個以下を表示し、価格もつける（N = 8, K = 3 の模式図）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.s1cards = ITEMS.map(function (it, k) {
      var g = el('g', {}, g1), on = CHOSEN.indexOf(k) >= 0;
      var r = el('rect', { x: it.x, y: it.y, width: 110, height: 110, rx: 12, fill: '#FFFFFF', stroke: C.gray, 'stroke-width': 1.6 }, g);
      el('rect', { x: it.x + 22, y: it.y + 18, width: 66, height: 44, rx: 6, fill: '#E5E9F0' }, g);
      t2(g, it.x + 55, it.y + 88, '商品 ' + (k + 1), '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
      g.r = r; g.on = on;
      return g;
    });
    S.s1tags = CHOSEN.map(function (k, j) {
      var it = ITEMS[k], g = el('g', {}, g1);
      el('rect', { x: it.x + 10, y: it.y - 16, width: 90, height: 28, rx: 14, fill: C.b }, g);
      t2(g, it.x + 55, it.y + 3, PRICES[j], '', { 'font-size': 15, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });
      return g;
    });
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 140, '魅力（特徴量 x_i と価格 p_i）', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 170, 'v_i = exp(⟨ψ, x_i⟩ − ⟨φ, x_i⟩ p_i)', '', { 'font-size': 15, fill: C.ink });
    t2(p1, PX, 218, '選ぶ確率（0 は買わない）', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 248, 'q_i = v_i / (1 + Σ' + sub('j∈S') + ' v_j)', '', { 'font-size': 15, fill: C.ink });
    t2(p1, PX, 296, '期待収益', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 326, 'R(S, p) = Σ' + sub('i∈S') + ' p_i q_i', '', { 'font-size': 15, fill: C.ink });
    t2(p1, PX, 374, 'ψ, φ は未知', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(p1, PX, 404, '価格の感度 ⟨φ, x_i⟩ ≥ L' + sub('0') + ' > 0', '', { 'font-size': 15, fill: C.ink });
    t2(g1, 940, 518, '模式図（価格は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2 =====
    var g2 = S.g[1];
    t2(g2, 60, 82, 'これまでの保証（論文の Table 1 から）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var rows = [
      { y: 120, h: 'オンライン・同時最適化', a: 'Erginbas et al. (2025)', b: 'Õ(e' + sup('W') + ' d√(KT) / L' + sub('0') + ')', col: C.a },
      { y: 230, h: 'オンライン・品揃えだけ', a: 'Oh & Iyengar (2021) ほか', b: 'Õ(√(dT)) が鋭い基準', col: C.ink },
      { y: 340, h: 'オフライン', a: '品揃えだけ：S* や各商品の出現回数で決まる', b: '品揃えと価格の同時最適化の保証はなかった', col: C.a }
    ];
    S.s2rows = rows.map(function (r) {
      var g = el('g', {}, g2);
      el('rect', { x: 60, y: r.y, width: 560, height: 92, rx: 12, fill: '#FFFFFF', stroke: r.col === C.a ? C.a : C.gray, 'stroke-width': 1.6 }, g);
      t2(g, 82, r.y + 30, r.h, '', { 'font-size': 15, fill: C.muted });
      t2(g, 82, r.y + 56, r.a, '', { 'font-size': 15.5, fill: C.ink });
      t2(g, 82, r.y + 80, r.b, '', { 'font-size': 17, 'font-weight': 700, fill: r.col });
      return g;
    });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 150, '同時最適化でも', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    t2(p2, PX, 178, '√(dT) に届くか？', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    t2(p2, PX, 236, '信頼区間の幅の √d', '', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    t2(p2, PX, 264, 'を除くことが √(dT) の', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 290, 'regret への重要な一歩', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 348, '過去のデータだけで', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    t2(p2, PX, 376, '品揃えと価格を決める', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 402, '方法の保証はなかった', '', { 'font-size': 15.5, fill: C.ink });

    // ===== Scene 3 =====
    var g3 = S.g[2];
    t2(g3, 60, 82, '価格ごとの信頼区間と悲観的な効用（1つの商品の模式図）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: G.x0, y1: G.y0, x2: G.x1, y2: G.y0, stroke: C.ink, 'stroke-width': 1.3 }, g3);
    el('line', { x1: G.x0, y1: G.y0, x2: G.x0, y2: G.y1 - 10, stroke: C.ink, 'stroke-width': 1.3 }, g3);
    t2(g3, G.x1, G.y0 + 26, '価格 p（0 から P）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    t2(g3, G.x0 + 8, G.y1 - 16, '効用 x̃(p)' + sup('T') + 'ϑ', '', { 'font-size': 14, fill: C.muted });
    S.s3old = el('polygon', { points: band(uhat, function (p) { return 2.0 * width(p); }, 80), fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.2, 'stroke-dasharray': '5 4' }, g3);
    S.s3band = el('polygon', { points: band(uhat, width, 80), fill: C.bsoft, stroke: C.b, 'stroke-width': 1.2 }, g3);
    S.s3true = el('polyline', { points: poly(utrue, 60), fill: 'none', stroke: C.ink, 'stroke-width': 2.4 }, g3);
    S.s3lcb = el('polyline', { points: poly(function (p) { return uhat(p) - width(p); }, 80), fill: 'none', stroke: C.b, 'stroke-width': 3.6 }, g3);
    S.s3data = el('g', {}, g3);
    [0.22, 0.28, 0.33, 0.36, 0.41, 0.46].forEach(function (p) { el('line', { x1: gx(p), y1: G.y0 - 8, x2: gx(p), y2: G.y0 + 8, stroke: C.ink, 'stroke-width': 2.4 }, S.s3data); });
    t2(S.s3data, gx(0.34), G.y0 + 26, '過去の価格', '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    S.s3lab = el('g', {}, g3);
    S.s3labB = el('g', {}, g3);
    el('line', { x1: gx(0.04), y1: gy(-0.78), x2: gx(0.12), y2: gy(-0.78), stroke: C.b, 'stroke-width': 3.6 }, S.s3labB);
    t2(S.s3labB, gx(0.14), gy(-0.78) + 5, '悲観的な効用 u' + sup('LCB') + '(p)', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(S.s3lab, gx(0.66), gy(0.6), '√d が掛かる幅', '', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 140, '信頼区間（Theorem 3.2）', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 170, '|x̃(p)' + sup('T') + '(推定値 − ϑ*)| ≤', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 196, '16‖x̃(p)‖' + sub('H⁻¹') + '(√log(NT/δ) + √λW)', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 240, '√d の代わりに √log N', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 266, '過去の価格から遠いと広い', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 320, 'オフライン（Algorithm 1）', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 350, '下端 u' + sup('LCB') + ' で収益を最大化', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 376, '保証は S* と最適な価格での', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 402, '‖x̃' + sub('j') + '(p' + sub('j') + '*)‖' + sub('H⁻¹') + ' で決まる', '', { 'font-size': 15.5, fill: C.ink });
    t2(g3, 940, 518, '模式図（曲線と幅は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4 =====
    var g4 = S.g[3];
    t2(g4, 60, 82, 'SupCB：箱 ℓ ごとに候補の組を絞る（模式図）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: 80, y1: E.y0, x2: 600, y2: E.y0, stroke: C.ink, 'stroke-width': 1.3 }, g4);
    el('line', { x1: 80, y1: E.y0, x2: 80, y2: E.y1 - 20, stroke: C.ink, 'stroke-width': 1.3 }, g4);
    t2(g4, 88, E.y1 - 26, '楽観的な収益 R' + sup('UCB'), '', { 'font-size': 14, fill: C.muted });
    t2(g4, 600, E.y0 + 26, '候補の組 (S, p)', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.s4dots = CAND.map(function (c) {
      var d = el('circle', { cx: c.x, cy: ey(c.u), r: c.star ? 9 : 6, fill: c.star ? C.b : C.ink }, g4);
      d.u = c.u; d.star = c.star;
      return d;
    });
    S.s4cuts = CUTS.map(function (u, k) {
      var g = el('g', {}, g4);
      el('line', { x1: 80, y1: ey(u), x2: 600, y2: ey(u), stroke: C.b, 'stroke-width': 1.8, 'stroke-dasharray': '6 4' }, g);
      t2(g, 604, ey(u) + 5, 'ℓ = ' + (k + 1), '', { 'font-size': 14, 'font-weight': 700, fill: C.b });
      return g;
    });
    S.s4star = el('g', {}, g4);
    t2(S.s4star, 380, ey(0.985) - 16, '最適な組は残る', '', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    var p4 = S.p4 = el('g', {}, g4);
    t2(p4, PX + 10, 140, '各回、箱 ℓ = 1, 2, … の順に', '', { 'font-size': 15.5, fill: C.ink });
    t2(p4, PX + 10, 178, '(a) 不確かさ > 2' + sup('−ℓ') + ' → 探索', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink });
    t2(p4, PX + 10, 210, '(b) すべて ≤ 1/√T → 活用', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink });
    t2(p4, PX + 10, 242, '(c) 最大値 − 2' + sup('−ℓ') + ' 未満を除く', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 10, 296, '箱の中の選択は独立のまま', '', { 'font-size': 15.5, fill: C.ink });
    t2(p4, PX + 10, 322, '→ Theorem 3.2 が使える', '', { 'font-size': 15.5, fill: C.ink });
    t2(p4, PX + 10, 376, 'regret（Theorem 5.3）', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 10, 404, 'Õ(W√(dT log(NT)) / L' + sub('0') + ')', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 10, 430, '+ Õ(κ' + sup('−1') + 'd' + sup('2') + 'W log(NT) / L' + sub('0') + ')', '', { 'font-size': 15, fill: C.ink });
    t2(g4, 940, 518, '模式図（点の位置は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5 =====
    var g5 = S.g[4];
    var badges = [
      { y: 48, title: 'オンライン Õ(W√(dT log N) / L' + sub('0') + ')', desc: 'SupCB-MNL-Pricing。Erginbas et al. (2025) より主要項の √d が小さい（log N = o(d) のとき）。' },
      { y: 132, title: 'オフラインは最適解のまわりの情報で決まる', desc: 'LCB-MNL-Pricing。最適な品揃えそのものの観測回数を要しない。' },
      { y: 216, title: '品揃えだけ・価格だけの率も再現', desc: '線形 MNL で Õ(√(dT log(NT)))、品揃えを固定した価格で Õ(√(dT log(KT)))（定数倍を除く）。' }
    ];
    S.s5b = badges.map(function (b) {
      var bg = el('g', {}, g5);
      el('rect', { x: 60, y: b.y, width: 840, height: 70, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, bg);
      t2(bg, 82, b.y + 29, b.title, '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
      t2(bg, 82, b.y + 55, b.desc, '', { 'font-size': 14.5, fill: C.ink });
      return bg;
    });
    S.s5card = el('g', {}, g5);
    el('rect', { x: 60, y: 306, width: 840, height: 196, rx: 14, fill: '#16202E' }, S.s5card);
    t2(S.s5card, 88, 342, 'arXiv · 2026 · 2604.19008', '', { 'font-size': 14, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 382, 'Optimal Online and Offline Algorithms for Contextual MNL', '', { 'font-size': 21, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 410, 'with Applications to Assortment and Pricing', '', { 'font-size': 21, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 442, 'Yunfan Zhang, Yuxuan Han, Hongyu Shan, Jose Blanchet, Zhengyuan Zhou', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 466, '（NYU Stern, CEIBS, Stanford）', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 490, 'https://arxiv.org/abs/2604.19008', '', { 'font-size': 14, fill: '#94A3B8' });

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
      S.s1cards.forEach(function (g, k) {
        var j = CHOSEN.indexOf(k), on = j >= 0 ? seg(t, 1.2 + j * 0.6, 1.7 + j * 0.6) : 0;
        g.r.setAttribute('stroke', on > 0.5 ? C.b : C.gray);
        g.r.setAttribute('stroke-width', (1.6 + 1.8 * on).toFixed(2));
        op(g, j >= 0 ? 1 : 1 - 0.55 * seg(t, 3.0, 3.6));
      });
      S.s1tags.forEach(function (g, j) { op(g, seg(t, 3.0 + j * 0.4, 3.5 + j * 0.4)); });
      op(S.p1, seg(t, 1.0, 1.8));
    }

    if (a2 > 0.002) {
      S.s2rows.forEach(function (g, i) { op(g, seg(t, 8.4 + i * 0.9, 9.0 + i * 0.9)); });
      op(S.p2, seg(t, 11.0, 11.8));
    }

    if (a3 > 0.002) {
      op(S.s3true, seg(t, 16.4, 17.0));
      op(S.s3data, seg(t, 16.8, 17.4));
      op(S.s3old, seg(t, 17.4, 18.0) * (1 - 0.65 * seg(t, 19.0, 19.6)));
      op(S.s3band, seg(t, 18.6, 19.4));
      op(S.s3lcb, seg(t, 20.2, 21.0));
      op(S.s3lab, seg(t, 18.0, 18.6));
      op(S.s3labB, seg(t, 20.2, 21.0));
      op(S.p3, seg(t, 17.2, 18.0));
    }

    if (a4 > 0.002) {
      var lv = [seg(t, 25.6, 26.2), seg(t, 27.4, 28.0), seg(t, 29.2, 29.8)];
      S.s4cuts.forEach(function (g, k) { op(g, lv[k]); });
      S.s4dots.forEach(function (d) {
        var gone = 0;
        CUTS.forEach(function (u, k) { if (d.u < u) gone = Math.max(gone, lv[k]); });
        d.setAttribute('fill', d.star ? C.b : H.mix('#16202E', '#CBD2DC', gone));
        d.setAttribute('opacity', (1 - 0.6 * gone).toFixed(3));
      });
      op(S.s4star, seg(t, 30.2, 30.8));
      op(S.p4, seg(t, 24.8, 25.6));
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
