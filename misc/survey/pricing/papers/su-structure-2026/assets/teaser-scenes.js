// =====================================================================
// teaser-scenes.js — Su, Désir & Parmentier, Scalable Dynamic Pricing
// of Substitutable Products through Structure-Guided Policy Learning
// (arXiv:2609.24605).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–3 are schematics (labelled 模式図). Scene 4 displays exact
// numbers from Table 3 (small MNL) and Tables 4 & 6 (large-scale).
// Scene 5 summarises the ODFL vs. PDFL trade-off and the title card.
// Colours: orange = exact DP curse of dimensionality, degenerate
//                   anticipative price labels, existing DP baselines;
//          blue   = PDFL / ODFL structure-guided DFL, max-cost flow
//                   anticipative choice labels, and empirical gains.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '代替商品と有限在庫の動的価格では、<span class="A">在庫状態数が乗法的に爆発</span>し厳密な動的計画法が計算できなくなる。', en: '' },
    { ja: '完全情報の先読み価格を模倣しようとしても、<span class="A">同じ購買を誘導する価格は無数にあり、非選択商品の価格も任意に決まってしまう</span>。', en: '' },
    { ja: '最大費用流で求めた<span class="B">先読み顧客選択</span>を教師信号にし、<span class="B">MNL 構造を組み込んだ PDFL・ODFL</span> を Fenchel–Young 損失で学ぶ。', en: '' },
    { ja: '小規模 MNL で最適差 <span class="B">0.3%・0.4%</span>、大規模 4 設定の平均では検証選択ベースライン比 <span class="B">+12.0%</span> の収益改善を得た。', en: '' },
    { ja: '需要が MNL なら構造特化の <span class="B">ODFL</span>、異質な MixMNL なら柔軟な <span class="B">PDFL</span> が優位となり、構造と柔軟性の使い分けを示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 632;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: Substitution coupling & DP curse of dimensionality =====
    var g1 = S.g[0];
    el('rect', { x: 64, y: 102, width: 526, height: 170, rx: 12, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.4 }, g1);
    T(g1, 86, 132, '代替商品の需要結合（並列便の例）', { 'font-size': 15, 'font-weight': 700, fill: C.ink });

    var flights = [
      { x: 96, lab: '便 1', inv: '残席 I₁' },
      { x: 258, lab: '便 2', inv: '残席 I₂' },
      { x: 420, lab: '便 3', inv: '残席 I₃' }
    ];
    S.s1Cards = [];
    flights.forEach(function (f) {
      var cg = el('g', { opacity: 0 }, g1);
      el('rect', { x: f.x, y: 152, width: 126, height: 74, rx: 10, fill: '#fff', stroke: C.hair, 'stroke-width': 1.5 }, cg);
      T(cg, f.x + 63, 182, f.lab, { 'font-size': 16, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
      T(cg, f.x + 63, 208, f.inv, { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });
      S.s1Cards.push(cg);
    });
    var s1Link = at(2.2, el('g', {}, g1));
    el('path', { d: 'M 222 189 Q 240 164 258 189', fill: 'none', stroke: C.a, 'stroke-width': 2.5 }, s1Link);
    el('path', { d: 'M 384 189 Q 402 164 420 189', fill: 'none', stroke: C.a, 'stroke-width': 2.5 }, s1Link);
    T(s1Link, 327, 254, '1 便の価格変更が他便の購買確率すべてに波及（代替効果）', { 'font-size': 13.5, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });

    // Bottom box: State space explosion
    var s1Exp = at(3.5, el('g', {}, g1));
    el('rect', { x: 64, y: 294, width: 526, height: 170, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, s1Exp);
    T(s1Exp, 86, 328, '厳密な動的計画法（DP）の状態空間', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    T(s1Exp, 327, 386, '状態数 = ∏ (cᵢ + 1)', { 'font-size': 30, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    T(s1Exp, 327, 434, '商品数 n と在庫 cᵢ に対して乗法的に爆発（次元の呪い）', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });

    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 142, 'なぜ難しいか', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 184, '・各商品に有限の専用在庫', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 214, '・顧客選択が商品間を結合', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 266, '既存手法のジレンマ', { 'font-size': 15.5, 'font-weight': 700, fill: C.a });
    T(p1, PX, 298, '厳密 DP：大規模で計算不能', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 326, '便ごとの独立 DP：代替を近似', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 354, 'モデルフリー RL：RM 構造を放棄', { 'font-size': 14.5, fill: C.muted });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: Why anticipative price labels fail =====
    var g2 = S.g[1];
    el('rect', { x: 64, y: 102, width: 526, height: 362, rx: 12, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.4 }, g2);
    T(g2, 86, 134, '先読み（完全情報）シナリオでの価格ラベルの縮退', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    T(g2, 86, 162, '時点 t の顧客が「商品 1」を選ぶ条件：U₁(r₁) ≥ U₀ かつ他商品より高い', { 'font-size': 13.5, fill: C.muted });

    // Three candidate price vectors yielding the same purchase
    var candY = [194, 276, 358];
    var cands = [
      { lab: '価格案 A', p1: 'r₁ = 8.0', p2: 'r₂ = 20.0', p3: 'r₃ = 35.0' },
      { lab: '価格案 B', p1: 'r₁ = 8.0', p2: 'r₂ = 99.0', p3: 'r₃ = 15.0' },
      { lab: '価格案 C', p1: 'r₁ = 8.0', p2: 'r₂ = 50.0', p3: 'r₃ = 999' }
    ];
    S.s2Rows = [];
    cands.forEach(function (c, idx) {
      var rg = el('g', { opacity: 0 }, g2);
      var y = candY[idx];
      el('rect', { x: 86, y: y, width: 320, height: 60, rx: 9, fill: '#fff', stroke: C.a, 'stroke-width': 1.5 }, rg);
      T(rg, 102, y + 24, c.lab, { 'font-size': 13.5, 'font-weight': 700, fill: C.ink });
      T(rg, 102, y + 46, c.p1, { 'font-size': 13.5, 'font-weight': 700, fill: C.b });
      T(rg, 194, y + 46, c.p2 + '  ' + c.p3, { 'font-size': 13.5, 'font-weight': 700, fill: C.a });
      el('line', { x1: 406, y1: y + 30, x2: 452, y2: 306, stroke: C.a, 'stroke-width': 1.8, 'stroke-dasharray': '5 3' }, rg);
      S.s2Rows.push(rg);
    });

    var s2Target = at(10.6, el('g', {}, g2));
    el('rect', { x: 454, y: 264, width: 118, height: 84, rx: 10, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 2 }, s2Target);
    T(s2Target, 513, 298, '同一の購買', { 'font-size': 14.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    T(s2Target, 513, 326, 'y = (1, 0, 0)', { 'font-size': 14, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });

    var s2Note = at(12.2, el('g', {}, g2));
    T(s2Note, 327, 444, '非選択商品（r₂, r₃）の価格は十分高ければ何でもよく一意に定まらない', { 'font-size': 13.5, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });

    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 142, '教師信号の落とし穴', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    T(p2, PX, 186, '・厳密 DP の最適価格は', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 212, '  大規模では作れない', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 256, '・先読み価格を直接模倣すると', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 284, '  非選択商品の価格が任意で', { 'font-size': 14.5, fill: C.a, 'font-weight': 700 });
    T(p2, PX, 312, '  教師信号として不安定になる', { 'font-size': 14.5, fill: C.a, 'font-weight': 700 });
    T(p2, PX, 366, '→ 価格ではなく「顧客選択」を', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(p2, PX, 394, '  教師信号にする発想へ転換', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(g2, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: Structure-guided DFL (PDFL / ODFL) + Max-cost flow =====
    var g3 = S.g[2];
    // Top: Max-cost flow oracle
    var s3Flow = at(16.6, el('g', {}, g3));
    el('rect', { x: 64, y: 98, width: 526, height: 112, rx: 12, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 1.6 }, s3Flow);
    T(s3Flow, 84, 128, '1. 先読み顧客選択の生成（Proposition 4）', { 'font-size': 14.5, 'font-weight': 700, fill: C.b });
    T(s3Flow, 84, 158, '効用雑音 η（MixMNL は層 k も）を抽出 → 上限価格 r̄ᵢ,ₜ を算出', { 'font-size': 13.5, fill: C.ink });
    T(s3Flow, 84, 188, '容量つき最大費用流（多項式時間）で先読み選択 ȳₜ を厳密計算', { 'font-size': 13.5, 'font-weight': 700, fill: C.b });

    // Bottom: PDFL & ODFL pipelines
    var s3Pdfl = at(18.2, el('g', {}, g3));
    el('rect', { x: 64, y: 230, width: 526, height: 108, rx: 12, fill: '#F8FAFC', stroke: C.b, 'stroke-width': 1.5 }, s3Pdfl);
    T(s3Pdfl, 84, 258, '2a. PDFL（価格ベース・柔軟）', { 'font-size': 14.5, 'font-weight': 700, fill: C.b });
    T(s3Pdfl, 84, 290, '状態 xₜ → 残差 GLM → 価格 r̂ₜ → MNL 層 (Ω_PDFL) → 誘導選択 ŷₜ', { 'font-size': 13.5, fill: C.ink });
    T(s3Pdfl, 84, 318, '負シャノンエントロピー正則化（負対数尤度と一致）', { 'font-size': 13, fill: C.muted });

    var s3Odfl = at(19.6, el('g', {}, g3));
    el('rect', { x: 64, y: 356, width: 526, height: 118, rx: 12, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 2.0 }, s3Odfl);
    T(s3Odfl, 84, 384, '2b. ODFL（機会費用ベース・MNL 構造特化）', { 'font-size': 14.5, 'font-weight': 700, fill: C.b });
    T(s3Odfl, 84, 416, '状態 xₜ → 残差 GLM → 機会費用 Δ̂ₜ → r̂ᵢ = Δ̂ᵢ + m/β → 誘導選択 ŷₜ', { 'font-size': 13.5, fill: C.ink });
    T(s3Odfl, 84, 448, '専用正則化 Ω_ODFL = Σ yᵢ log yᵢ − log y₀  /  凸共役 Ω*(θ) = m − 1', { 'font-size': 13, 'font-weight': 600, fill: C.b });

    var p3 = at(17.2, el('g', {}, g3));
    T(p3, PX, 142, '構造付き DFL の仕組み', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p3, PX, 186, '・両手法とも正則化線形最適化層', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 214, '  として Fenchel–Young 損失で訓練', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 260, '共通の単純な勾配', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    T(p3, PX, 294, '∇_θ L = ŷ − ȳ', { 'font-size': 22, 'font-weight': 700, fill: C.b });
    T(p3, PX, 332, '（モデルの誘導選択 − 先読み選択）', { 'font-size': 13.5, fill: C.muted });
    T(p3, PX, 384, '・既存ベースラインを残差補正', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 412, '  するため学習が安定', { 'font-size': 14.5, fill: C.ink });
    T(g3, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Real numerical results (Tables 3, 4, 6) =====
    var g4 = S.g[3];
    // Left chart: Small MNL optimality gap (Table 3)
    el('rect', { x: 58, y: 104, width: 396, height: 356, rx: 12, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.4 }, g4);
    T(g4, 78, 136, '小規模 MNL 最適性ギャップ（Table 3）', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    T(g4, 78, 160, '厳密 DP との差（3 例平均・小さいほど良い）', { 'font-size': 13, fill: C.muted });
    el('line', { x1: 186, y1: 180, x2: 186, y2: 432, stroke: C.ink, 'stroke-width': 1.3 }, g4);

    var smallBars = [
      { lab: 'ItPri', val: 6.8, col: C.a, op: 0.72 },
      { lab: 'ItPri(t)', val: 5.5, col: C.a, op: 0.78 },
      { lab: 'JoPri(t)', val: 2.6, col: C.a, op: 0.92 },
      { lab: 'PDFL', val: 0.4, col: C.b, op: 0.95, bold: true },
      { lab: 'ODFL', val: 0.3, col: C.b, op: 1.0, bold: true }
    ];
    S.s4Small = [];
    smallBars.forEach(function (b, idx) {
      var y = 196 + idx * 46;
      T(g4, 176, y + 19, b.lab, { 'font-size': 14, 'font-weight': b.bold ? 700 : 500, fill: b.bold ? C.b : C.ink, 'text-anchor': 'end' });
      var w = Math.max(6, (b.val / 8.0) * 196);
      var rect = el('rect', { x: 186, y: y, width: 0, height: 26, rx: 4, fill: b.col, opacity: b.op }, g4);
      var lbl = T(g4, 194 + w, y + 19, b.val.toFixed(1) + '%', { 'font-size': 14.5, 'font-weight': 700, fill: b.col });
      lbl.setAttribute('opacity', '0');
      S.s4Small.push({ rect: rect, lbl: lbl, w: w, idx: idx });
    });

    // Right chart: Large-scale 4 settings mean gain (Tables 4 & 6)
    el('rect', { x: 478, y: 104, width: 424, height: 356, rx: 12, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.4 }, g4);
    T(g4, 498, 136, '大規模 4 設定の平均収益改善率（Table 4・6）', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    T(g4, 498, 160, '検証選択ベースライン比（各 10 例平均）', { 'font-size': 13, fill: C.muted });

    var by4 = 388;
    el('line', { x1: 506, y1: by4, x2: 878, y2: by4, stroke: C.ink, 'stroke-width': 1.4 }, g4);
    var bigBars = [
      { x: 526, l1: 'MNL', l2: '完全情報', val: 2.9 },
      { x: 616, l1: 'MixMNL', l2: '完全情報', val: 27.2 },
      { x: 706, l1: 'MNL', l2: 'データ駆動', val: 3.4 },
      { x: 796, l1: 'MixMNL', l2: 'データ駆動', val: 14.3 }
    ];
    S.s4Big = [];
    bigBars.forEach(function (b, idx) {
      var h = (b.val / 30.0) * 184;
      var rect = el('rect', { x: b.x, y: by4, width: 58, height: 0, rx: 5, fill: C.b, opacity: b.val > 10 ? 0.95 : 0.72 }, g4);
      var lbl = T(g4, b.x + 29, by4 - h - 10, '+' + b.val.toFixed(1) + '%', { 'font-size': 14.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
      lbl.setAttribute('opacity', '0');
      T(g4, b.x + 29, by4 + 22, b.l1, { 'font-size': 13, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      T(g4, b.x + 29, by4 + 42, b.l2, { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'middle' });
      S.s4Big.push({ rect: rect, lbl: lbl, h: h, idx: idx });
    });

    var s4Avg = at(28.6, el('g', {}, g4));
    el('rect', { x: 676, y: 184, width: 202, height: 36, rx: 8, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 1.4 }, s4Avg);
    T(s4Avg, 777, 207, '4 設定平均 +12.0%', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });

    // ===== Scene 5: Trade-off takeaway + title card =====
    var g5 = S.g[4];
    var s5Top = at(32.5, el('g', {}, g5));
    el('rect', { x: 64, y: 106, width: 404, height: 122, rx: 12, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 1.6 }, s5Top);
    T(s5Top, 88, 138, '真の需要が MNL に近いとき', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(s5Top, 88, 170, 'ODFL が概ね優位（完全情報 9/10 例）', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    T(s5Top, 88, 200, '最適マークアップ則の経済構造が直接活きる', { 'font-size': 13.5, fill: C.muted });

    el('rect', { x: 492, y: 106, width: 404, height: 122, rx: 12, fill: '#F8FAFC', stroke: C.b, 'stroke-width': 1.6 }, s5Top);
    T(s5Top, 516, 138, '需要が異質な MixMNL のとき', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(s5Top, 516, 170, 'PDFL が優位（完全情報 10/10 例）', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    T(s5Top, 516, 200, '強い構造仮定を外した柔軟な価格予測が強い', { 'font-size': 13.5, fill: C.muted });

    var s5Card = at(34.2, el('g', {}, g5));
    el('rect', { x: 64, y: 256, width: 832, height: 222, rx: 14, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, s5Card);
    T(s5Card, 96, 296, 'arXiv 2026 · arXiv:2609.24605', { 'font-size': 14, 'font-weight': 700, fill: C.b });
    T(s5Card, 96, 338, 'Scalable Dynamic Pricing of Substitutable Products', { 'font-size': 22, 'font-weight': 700, fill: C.ink });
    T(s5Card, 96, 368, 'through Structure-Guided Policy Learning', { 'font-size': 22, 'font-weight': 700, fill: C.ink });
    T(s5Card, 96, 412, 'Yue Su · Antoine Désir · Axel Parmentier', { 'font-size': 16, fill: C.muted });
    T(s5Card, 96, 448, 'https://arxiv.org/abs/2609.24605', { 'font-size': 15, 'font-weight': 600, fill: C.b });

    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, idx) {
      var a = BOUNDS[idx], b = BOUNDS[idx + 1];
      var op = seg(t, a, a + 0.45) * (1 - seg(t, b - 0.35, b));
      g.setAttribute('opacity', op.toFixed(3));
      g.style.display = op > 0.002 ? '' : 'none';
    });

    items.forEach(function (it) {
      var op = seg(t, it.t0, it.t0 + 0.55);
      it.g.setAttribute('opacity', op.toFixed(3));
    });

    // Scene 1 cards staggered
    S.s1Cards.forEach(function (cg, idx) {
      cg.setAttribute('opacity', seg(t, 0.5 + idx * 0.45, 1.0 + idx * 0.45).toFixed(3));
    });

    // Scene 2 candidate rows staggered
    S.s2Rows.forEach(function (rg, idx) {
      rg.setAttribute('opacity', seg(t, 8.6 + idx * 0.7, 9.2 + idx * 0.7).toFixed(3));
    });

    // Scene 4 bars animated
    S.s4Small.forEach(function (b) {
      var p = seg(t, 24.6 + b.idx * 0.45, 25.3 + b.idx * 0.45);
      b.rect.setAttribute('width', (b.w * p).toFixed(1));
      b.lbl.setAttribute('opacity', p.toFixed(3));
    });
    S.s4Big.forEach(function (b) {
      var p = seg(t, 26.2 + b.idx * 0.5, 27.0 + b.idx * 0.5);
      var h = b.h * p;
      b.rect.setAttribute('y', (388 - h).toFixed(1));
      b.rect.setAttribute('height', h.toFixed(1));
      b.lbl.setAttribute('opacity', p.toFixed(3));
    });
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    captions: CAPTIONS,
    bounds: BOUNDS,
    still: 29.5,
    build: build,
    render: render
  });
})();
