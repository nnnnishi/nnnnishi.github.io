// =====================================================================
// teaser-scenes.js — Erginbas, Courtade & Ramchandran, Online Assortment
// and Price Optimization Under Contextual Choice Models
// (AISTATS 2025, PMLR 258:4456–4464, arXiv:2503.11819).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–3 are schematics (labelled 模式図). Scene 4 summarises exact
// regret bounds from Table 1 & Theorems 4.2, 4.4, 4.5 and qualitative
// synthetic experiment results from Section 5 (no numbers read off plots).
// Scene 5 summarises the contribution with the title card.
// Colours: orange = single-task baselines & kappa = O(K^{2 + 1/L_0}) bottleneck;
//          blue   = CAP / CAP-ONS, Fisher info estimate V_t, price-dependent
//                   utility upper bound h_{ti}(p), 1D fixed-point search & bounds.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: 'EC や配達では到着する買い手の特徴量を見て<span class="B">品揃えと価格を同時に決める</span>が、既存研究はどちらか一方に限られていた。', en: '' },
    { ja: '既存の品揃え学習へ価格を単純に組み込むと、<span class="A">非線形定数 κ が K の 2+1/L₀ 乗へ膨らみ</span> regret が指数的に悪化する。', en: '' },
    { ja: '<span class="B">CAP</span> は推定選択確率でフィッシャー情報行列を近似し、<span class="B">傾き −L₀ 以下へ締めた効用上界と 1 次元不動点探索</span>で同時最適化する。', en: '' },
    { ja: 'CAP は <span class="B">Õ(d√(KT)/L₀)</span> を達成して下界 <span class="B">Ω(d√T/L₀)</span> に対数因子と √K を除き一致し、CAP-ONS は計算量を Θ(N) へ減らした。', en: '' },
    { ja: '文脈つき MNL の品揃えと価格を同時学習し、<span class="B">κ 依存を除いた近最適な理論保証</span>と効率的な解法を示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 630;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sub(b, s) { return m(b) + '<tspan baseline-shift="sub" font-size="11">' + s + '</tspan>'; }
  function sup(s, sz) { return '<tspan baseline-shift="super" font-size="' + (sz || 14) + '">' + s + '</tspan>'; }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: Problem setup (contextual assortment + pricing under MNL) =====
    var g1 = S.g[0];
    T(g1, 76, 108, '各期 t の意思決定：品揃え Sₜ（|Sₜ| ≤ K）と価格 pₜ の同時選択', { 'font-size': 16.5, 'font-weight': 700, fill: C.ink });

    // Catalog grid (N=6) on left
    var catItems = [
      { x: 82,  y: 146, label: '商品 1', offered: true,  price: 'p₁', chosen: false },
      { x: 248, y: 146, label: '商品 2', offered: false, price: '—',  chosen: false },
      { x: 414, y: 146, label: '商品 3', offered: true,  price: 'p₃', chosen: true  },
      { x: 82,  y: 256, label: '商品 4', offered: false, price: '—',  chosen: false },
      { x: 248, y: 256, label: '商品 5', offered: true,  price: 'p₅', chosen: false },
      { x: 414, y: 256, label: '商品 6', offered: false, price: '—',  chosen: false }
    ];
    S.s1Cards = [];
    catItems.forEach(function (it) {
      var box = el('rect', { x: it.x, y: it.y, width: 146, height: 86, rx: 10, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.6 }, g1);
      var ntx = el('text', { x: it.x + 73, y: it.y + 34, 'font-size': 15.5, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' }, g1);
      ntx.textContent = it.label;
      var ptx = el('text', { x: it.x + 73, y: it.y + 62, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g1);
      ptx.textContent = it.offered ? '提示・価格 ' + it.price : '非提示';
      S.s1Cards.push({ box: box, ntx: ntx, ptx: ptx, offered: it.offered, chosen: it.chosen });
    });

    var g1fb = at(2.8, el('g', {}, g1));
    el('rect', { x: 82, y: 374, width: 478, height: 82, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, g1fb);
    T(g1fb, 321, 408, '買い手は MNL 確率 qₜ(i | Sₜ, pₜ) で高々 1 商品を選択', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    T(g1fb, 321, 438, '観測：選ばれた商品 iₜ ∈ Sₜ ∪ {0}（非購買は収益 0）', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });

    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 148, '文脈つき MNL モデル', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 188, '効用：' + sub('u', 'ti') + '(' + m('p') + ') = ⟨ψ*, xₜᵢ⟩ − ⟨φ*, xₜᵢ⟩' + m('p'), { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 224, '・カタログ全 ' + m('N') + ' 商品から ' + m('K') + ' 個以内', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 254, '・特徴量 ' + sub('x', 'ti') + ' ∈ ℝ' + sup('d', 12) + ' で評価額と感度が変化', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 284, '・最小価格感度：⟨φ*, xₜᵢ⟩ ≥ ' + sub('L', '0') + ' ＞ 0', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 336, '既存の多くの研究は', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    T(p1, PX, 366, '「固定価格の品揃え」か', { 'font-size': 14.5, fill: C.a });
    T(p1, PX, 392, '「全 N 商品提示の価格」に限定', { 'font-size': 14.5, fill: C.a });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: Why naive extension fails (kappa bottleneck & N >> K) =====
    var g2 = S.g[1];
    T(g2, 76, 108, '既存手法をそのまま広げると起きる 2 つの障壁（1.1 節・付録 E）', { 'font-size': 16.5, 'font-weight': 700, fill: C.a });

    // Card A: Assortment-only extension
    el('rect', { x: 76, y: 146, width: 504, height: 136, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, g2);
    T(g2, 98, 178, '① 品揃え専用手法（Oh & Iyengar, 2021 等）の拡張', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    T(g2, 98, 208, '・regret が非線形定数 κ に比例：Õ(κ d√T)', { 'font-size': 14.5, fill: C.ink });
    T(g2, 98, 236, '・価格を動かすと最適価格が P = O(log K / L₀) へ伸び、', { 'font-size': 14.5, fill: C.ink });
    T(g2, 98, 264, '　κ ＞ (K − 1)' + sup('1/((1+ε)L₀)', 12) + ' となり L₀ が小さいと指数的に悪化', { 'font-size': 14.5, 'font-weight': 700, fill: C.a });

    // Card B: Pricing-only extension
    var g2b = at(9.2, el('g', {}, g2));
    el('rect', { x: 76, y: 306, width: 504, height: 132, rx: 12, fill: '#F8FAFC', stroke: C.a, 'stroke-width': 1.6 }, g2b);
    T(g2b, 98, 338, '② 価格専用手法（M3P / ONS-MPP）の流用', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    T(g2b, 98, 368, '・全 N 商品を提示する前提で設計されている', { 'font-size': 14.5, fill: C.ink });
    T(g2b, 98, 396, '・N ≫ K で品揃え選択が必要になると探索が噛み合わず', { 'font-size': 14.5, fill: C.ink });
    T(g2b, 98, 422, '　劣線形の regret を達成できない（5 節）', { 'font-size': 14.5, 'font-weight': 700, fill: C.a });

    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 148, '単純拡張の最悪スケール', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    T(p2, PX, 214, 'κ = O(K' + sup('2+1/L₀', 22) + ')', { 'font-size': 36, 'font-weight': 700, fill: C.a });
    T(p2, PX, 266, '→ Õ(K' + sup('2+1/L₀', 13) + ' d√T)', { 'font-size': 21, 'font-weight': 700, fill: C.a });
    T(p2, PX, 314, 'さらに Chen et al. (2020) 型は', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 342, '品揃え数 C(N, K) 通りの上界を', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 368, '価格関数として扱う必要があり', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 394, '計算面でも破綻する', { 'font-size': 14.5, fill: C.muted });
    T(g2, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: CAP mechanism (utility upper bound tightening + Fisher V_t + 1D fixed point) =====
    var g3 = S.g[2];
    T(g3, 76, 84, 'CAP の仕組み：傾き −L₀ 以下へ締めた楽観的効用上界 hₜᵢ(p)', { 'font-size': 16.5, 'font-weight': 700, fill: C.b });

    var ox3 = 86, oy3 = 424, gw3 = 480, gh3 = 236;
    el('line', { x1: ox3, y1: oy3, x2: ox3 + gw3 + 8, y2: oy3, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: ox3, y1: oy3, x2: ox3, y2: oy3 - gh3 - 8, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, ox3 - 6, oy3 - gh3 - 18, '効用', { 'font-size': 14, fill: C.muted });
    T(g3, ox3 + gw3 + 8, oy3 + 28, '価格 ' + m('p'), { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // True linear utility u(p) = 0.80 - 0.28 * p for p in [0, 4]
    function px3(p) { return ox3 + (p / 4.0) * gw3; }
    function py3(u) { return oy3 - ((u + 0.45) / 1.95) * gh3; }
    el('line', { x1: px3(0).toFixed(1), y1: py3(0.80).toFixed(1), x2: px3(4).toFixed(1), y2: py3(0.80 - 0.28 * 4).toFixed(1), stroke: C.ink, 'stroke-width': 2.5 }, g3);

    // Animated curves: h_tilde (orange dashed) and tightened h (blue solid)
    S.s3Tilde = el('polyline', { points: '', fill: 'none', stroke: C.a, 'stroke-width': 2.2, 'stroke-dasharray': '6 4' }, g3);
    S.s3Tight = el('polyline', { points: '', fill: 'none', stroke: C.b, 'stroke-width': 3.2 }, g3);
    S.s3P0Dot = el('circle', { cx: ox3, cy: oy3, r: 6.5, fill: C.b, stroke: '#FFFFFF', 'stroke-width': 2 }, g3);

    // Clean legend at top-right of plot area (never overlaps curves)
    el('line', { x1: 318, y1: 162, x2: 344, y2: 162, stroke: C.a, 'stroke-width': 2.4, 'stroke-dasharray': '6 4' }, g3);
    T(g3, 352, 167, '中間上界 h̃ₜᵢ(p)（非単調になりうる）', { 'font-size': 13, 'font-weight': 700, fill: C.a });
    el('line', { x1: 318, y1: 186, x2: 344, y2: 186, stroke: C.b, 'stroke-width': 3.2 }, g3);
    T(g3, 352, 191, '締めた上界 hₜᵢ(p)（傾き ≤ −L₀）', { 'font-size': 13, 'font-weight': 700, fill: C.b });
    el('line', { x1: 318, y1: 210, x2: 344, y2: 210, stroke: C.ink, 'stroke-width': 2.5 }, g3);
    T(g3, 352, 215, '真の効用 uₜᵢ(p)（線形）', { 'font-size': 13, 'font-weight': 600, fill: C.ink });

    S.s3Note = el('text', { x: ox3, y: 118, 'font-size': 14.5, 'font-weight': 700, fill: C.b }, g3);

    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX, 148, '3 つの技術的な柱', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    T(p3, PX, 188, '① フィッシャー情報行列の推定 Vₜ', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(p3, PX, 214, '推定確率 qₜᵢ(θ̂ₜ) を組み込み、', { 'font-size': 14, fill: C.ink });
    T(p3, PX, 238, '信頼幅 αₜ から K・L₀・κ を除去', { 'font-size': 14, fill: C.ink });
    T(p3, PX, 282, '② 価格依存の効用上界 hₜᵢ(p)', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(p3, PX, 308, '傾き −L₀ 以下へ締めて', { 'font-size': 14, fill: C.ink });
    T(p3, PX, 332, '狭義単調減少な上界を構成', { 'font-size': 14, fill: C.ink });
    T(p3, PX, 376, '③ 1 次元不動点探索（Alg. 1）', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(p3, PX, 402, '非凹な hₜᵢ(p) でも二分探索で', { 'font-size': 14, fill: C.ink });
    T(p3, PX, 426, 'Θ(N log(P₀/ε)) で同時最適化', { 'font-size': 14, fill: C.ink });
    T(g3, 940, 520, '模式図（学習に伴う上界の収束）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Theorems 4.2, 4.4, 4.5 & Section 5 experiments =====
    var g4 = S.g[3];
    T(g4, 76, 108, '理論保証（Theorem 4.2・4.4・4.5）と合成実験の検証（5 節）', { 'font-size': 16.5, 'font-weight': 700, fill: C.ink });

    var rows4 = [
      { y: 140, name: 'CAP（Algorithm 2）',      rate: 'Õ(d√(KT) / L₀)', note: 'Theorem 4.2 · 計算量 Θ(KT + N)、N・κ 非依存', col: C.b, bg: C.bsoft },
      { y: 240, name: 'CAP-ONS（Algorithm 3）',  rate: 'Õ(d K√T / L₀)',  note: 'Theorem 4.4 · オンライン更新で計算量 Θ(N)',    col: C.b, bg: C.bsoft },
      { y: 340, name: '情報理論的下界（任意方策）', rate: 'Ω(d√T / L₀)',    note: 'Theorem 4.5 · 上界と d, T, N, L₀ で一致（差 √K）', col: C.ink, bg: C.panel }
    ];
    S.s4Cards = [];
    rows4.forEach(function (rw) {
      var cg = el('g', { opacity: 0 }, g4);
      el('rect', { x: 76, y: rw.y, width: 518, height: 84, rx: 11, fill: rw.bg, stroke: rw.col, 'stroke-width': 1.8 }, cg);
      T(cg, 98, rw.y + 30, rw.name, { 'font-size': 15, 'font-weight': 700, fill: rw.col });
      T(cg, 574, rw.y + 34, rw.rate, { 'font-size': 21, 'font-weight': 700, fill: rw.col, 'text-anchor': 'end' });
      T(cg, 98, rw.y + 62, rw.note, { 'font-size': 14, fill: C.muted });
      S.s4Cards.push(cg);
    });

    var p4 = at(25.2, el('g', {}, g4));
    T(p4, PX, 148, '合成データ実験（5 節・Fig. 3）', { 'font-size': 16.5, 'font-weight': 700, fill: C.ink });
    T(p4, PX, 186, '20 試行平均、T = 2,000、3 環境：', { 'font-size': 14, fill: C.ink });
    T(p4, PX, 212, '(K,N,d,L₀) = (5,5,5,0.5) /', { 'font-size': 13.5, fill: C.muted });
    T(p4, PX, 236, '(5,100,10,0.5) / (10,100,10,0.1)', { 'font-size': 13.5, fill: C.muted });
    T(p4, PX, 282, '価格専用（M3P / ONS-MPP）', { 'font-size': 14.5, 'font-weight': 700, fill: C.a });
    T(p4, PX, 308, '→ N ≫ K で劣線形を達成できず', { 'font-size': 14, fill: C.a });
    T(p4, PX, 348, '品揃え拡張（DBL-MNL / TS-MNL）', { 'font-size': 14.5, 'font-weight': 700, fill: C.a });
    T(p4, PX, 374, '→ K 増・L₀ 減で CAP との差が拡大', { 'font-size': 14, fill: C.a });
    T(p4, PX, 414, 'CAP / CAP-ONS：全環境で優位', { 'font-size': 14.5, 'font-weight': 700, fill: C.b });
    T(p4, PX, 440, '（両対数の傾き α ≈ 0.5 を確認）', { 'font-size': 13.5, fill: C.b });
    T(g4, 940, 520, '出典：論文 Table 1・Theorem 4.2〜4.5・5 節・付録 H', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: Takeaway + Title card =====
    var g5 = S.g[4];
    var card5 = at(32.4, el('g', {}, g5));
    var boxes = [
      { x: 76,  t: 'CAP 上界',     v: 'Õ(d√(KT)/L₀)', sub: 'Theorem 4.2（N・κ 非依存）', col: C.b, bg: C.bsoft },
      { x: 356, t: 'CAP-ONS',     v: 'Θ(N) / 期',    sub: 'Theorem 4.4（Õ(dK√T/L₀)）',  col: C.b, bg: C.bsoft },
      { x: 636, t: '最悪時下界',   v: 'Ω(d√T/L₀)',    sub: 'Theorem 4.5（差は O(√K)）',   col: C.ink, bg: C.panel }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 110, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card5);
      T(card5, b.x + 126, 142, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card5, b.x + 126, 180, b.v, { 'font-size': 23, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card5, b.x + 126, 210, b.sub, { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    });

    el('line', { x1: 76, y1: 262, x2: 888, y2: 262, stroke: C.hair, 'stroke-width': 1.5 }, card5);
    T(card5, 76, 300, 'AISTATS 2025 · PMLR 258:4456–4464 · arXiv:2503.11819', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card5, 76, 340, 'Online Assortment and Price Optimization', { 'font-size': 25, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 374, 'Under Contextual Choice Models', { 'font-size': 25, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 418, 'Yigit Efe Erginbas · Thomas A. Courtade · Kannan Ramchandran（UC Berkeley）', { 'font-size': 15, fill: C.muted });
    T(card5, 76, 454, 'https://proceedings.mlr.press/v258/erginbas25a.html · https://arxiv.org/abs/2503.11819', { 'font-size': 13.5, 'font-weight': 600, fill: C.b });

    return S;
  }

  function render(S, t) {
    for (var i = 0; i < 5; i++) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      var op = seg(t, a, a + 0.45) * (1 - seg(t, b - 0.35, b));
      S.g[i].setAttribute('opacity', op.toFixed(3));
      S.g[i].setAttribute('visibility', op > 0.005 ? 'visible' : 'hidden');
    }

    items.forEach(function (it) {
      it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.5).toFixed(3));
    });

    // Scene 1: highlight offered assortment then purchased item
    var kOffer = seg(t, 1.0, 1.8);
    var kChoose = seg(t, 3.2, 4.0);
    S.s1Cards.forEach(function (c) {
      if (c.chosen && kChoose > 0.5) {
        c.box.setAttribute('fill', C.b);
        c.box.setAttribute('stroke', C.b);
        c.ntx.setAttribute('fill', '#FFFFFF');
        c.ptx.setAttribute('fill', '#FFFFFF');
      } else if (c.offered && kOffer > 0.4) {
        c.box.setAttribute('fill', C.bsoft);
        c.box.setAttribute('stroke', C.b);
        c.ntx.setAttribute('fill', C.ink);
        c.ptx.setAttribute('fill', C.b);
      } else {
        c.box.setAttribute('fill', '#F8FAFC');
        c.box.setAttribute('stroke', C.hair);
        c.ntx.setAttribute('fill', C.ink);
        c.ptx.setAttribute('fill', C.muted);
      }
    });

    // Scene 3: shrink confidence width alpha as learning progresses, showing h_tilde vs tightened h
    var ox3 = 86, oy3 = 424, gw3 = 480, gh3 = 236;
    function px3(p) { return ox3 + (p / 4.0) * gw3; }
    function py3(u) { return oy3 - ((u + 0.45) / 1.95) * gh3; }

    var prog = seg(t, 17.0, 22.8);
    var rad = 0.24 - 0.14 * prog; // confidence scale shrinks from 0.24 to 0.10
    var L0 = 0.18;
    // h_tilde(p) = 0.80 - 0.28*p + rad * sqrt(1.2 - 1.4*p + 1.5*p^2)
    function hTilde(p) {
      return 0.80 - 0.28 * p + rad * Math.sqrt(1.2 - 1.4 * p + 1.5 * p * p);
    }
    function dhTilde(p) {
      return -0.28 + rad * (1.5 * p - 0.7) / Math.sqrt(1.2 - 1.4 * p + 1.5 * p * p);
    }
    // Find p0 where dhTilde(p0) = -L0 via bisection on [0, 4]
    var lo = 0, hi = 4.0;
    for (var it = 0; it < 30; it++) {
      var mid = 0.5 * (lo + hi);
      if (dhTilde(mid) < -L0) lo = mid;
      else hi = mid;
    }
    var p0 = 0.5 * (lo + hi);
    var hAtP0 = hTilde(p0);

    var ptsT = [], ptsH = [];
    for (var s = 0; s <= 50; s++) {
      var p = (4.0 * s) / 50;
      var vt = hTilde(p);
      var vh = (p <= p0) ? vt : (hAtP0 - L0 * (p - p0));
      ptsT.push(px3(p).toFixed(1) + ',' + py3(vt).toFixed(1));
      ptsH.push(px3(p).toFixed(1) + ',' + py3(vh).toFixed(1));
    }
    S.s3Tilde.setAttribute('points', ptsT.join(' '));
    S.s3Tight.setAttribute('points', ptsH.join(' '));
    S.s3P0Dot.setAttribute('cx', px3(p0).toFixed(1));
    S.s3P0Dot.setAttribute('cy', py3(hAtP0).toFixed(1));
    S.s3Note.textContent = prog < 0.45
      ? '学習初期：h̃ₜᵢ(p) の増加を p₀ 以降で傾き −L₀ へ引き締める'
      : '学習進行：Vₜ の蓄積で信頼幅が縮み hₜᵢ(p) が uₜᵢ(p) へ近づく';

    // Scene 4: reveal theorem cards in order
    S.s4Cards.forEach(function (cg, idx) {
      cg.setAttribute('opacity', seg(t, 24.6 + idx * 0.75, 25.3 + idx * 0.75).toFixed(3));
    });
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 29.5
  });
})();
