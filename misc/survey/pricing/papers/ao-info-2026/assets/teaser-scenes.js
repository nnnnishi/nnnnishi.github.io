// =====================================================================
// teaser-scenes.js — Ruicheng Ao, Jiashuo Jiang, David Simchi-Levi,
// The Value of Information in Resource-Constrained Pricing (arXiv:2603.24974).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–3 are schematics (labelled 模式図). Scene 4 displays exact
// numbers printed in Section 7 and Table EC.2 (log-log slope 0.495,
// aligned-anchor regret bounds <2.6 / <4.7, 58-control revenue gains
// +3.5%..+5.9% and regret reductions 47%..60%, 232/232 pass).
// Scene 5 summarises the 4 regimes & title card.
// Colours: orange = degeneracy oscillation, no-info O(sqrt(T)) cost,
//                   multi-product exact-anchor obstruction, bias O(eta^2 T);
//          blue   = single-solve residual correction O(log T), pre-campaign
//                   selector, control-variate surrogate variance reduction.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '共有資源下の動的価格設定では、<span class="A">無情報の探索コスト O(√T)</span> と<span class="A">縮退下での再最適化の不安定さ</span>が課題になる。', en: '' },
    { ja: '事前価格があっても複数商品では<span class="A">単独で O(√T) を下回れず</span>、誤差が大きいと <span class="A">O(η²T)</span> のバイアスが蓄積する。', en: '' },
    { ja: '閾値 <span class="B">O(T^(-1/4))</span> で事前価格と無情報方策を切り替える選択器と、<span class="B">制御変量型の代理モデル</span>で情報を安全に活かす。', en: '' },
    { ja: '240ケース・58比較手法の実験で全232項目を通過し、収益 <span class="B">+3.5〜5.9%（中央値 +5.1%）</span>と regret <span class="B">47〜60% 削減</span>を達成した。', en: '' },
    { ja: '残差補正を共通基盤に、完全情報・無情報・事前価格・代理モデルの<span class="B">4つの情報体制の理論保証</span>を統一した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 620;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: Shared-resource pricing challenges & residual correction base =====
    var g1 = S.g[0];
    el('rect', { x: 74, y: 108, width: 512, height: 350, rx: 12, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.4 }, g1);
    T(g1, 94, 138, '共有資源ネットワークの動的価格設定（n 商品 × m 資源）', { 'font-size': 15, 'font-weight': 700, fill: C.ink });

    // Products row -> Shared capacity bars
    S.s1Prods = [];
    for (var i = 0; i < 4; i++) {
      var bx = 98 + i * 118;
      var box = el('rect', { x: bx, y: 162, width: 96, height: 48, rx: 8, fill: '#FFFFFF', stroke: C.ink, 'stroke-width': 1.4, opacity: 0 }, g1);
      var lbl = el('text', { x: bx + 48, y: 184, 'font-size': 13, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle', opacity: 0 }, g1);
      lbl.textContent = '商品 ' + (i + 1);
      var sub = el('text', { x: bx + 48, y: 201, 'font-size': 11.5, fill: C.muted, 'text-anchor': 'middle', opacity: 0 }, g1);
      sub.textContent = '価格 p_' + (i + 1);
      var arr = el('line', { x1: bx + 48, y1: 212, x2: 330, y2: 266, stroke: C.a, 'stroke-width': 1.8, opacity: 0 }, g1);
      S.s1Prods.push({ box: box, lbl: lbl, sub: sub, arr: arr });
    }

    // Shared capacity tank
    el('rect', { x: 118, y: 268, width: 424, height: 52, rx: 9, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, g1);
    S.s1CapFill = el('rect', { x: 120, y: 270, width: 420, height: 48, rx: 7, fill: C.a, opacity: 0.25 }, g1);
    T(g1, 330, 292, '共有資源の残余容量 c^t（在庫・配送枠）', { 'font-size': 14, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    T(g1, 330, 311, 'c^(t+1) = c^t − A d̂^t（不可逆な消費）', { 'font-size': 12.5, fill: C.ink, 'text-anchor': 'middle' });

    // Two obstacles box
    el('rect', { x: 98, y: 344, width: 222, height: 92, rx: 9, fill: '#FFFFFF', stroke: C.a, 'stroke-width': 1.5 }, g1);
    T(g1, 112, 368, '障害① 縮退下の再最適化', { 'font-size': 13.5, 'font-weight': 700, fill: C.a });
    T(g1, 112, 392, '双対価格が非一意になり', { 'font-size': 12.5, fill: C.ink });
    T(g1, 112, 414, '有効制約の切替で価格振動', { 'font-size': 12.5, fill: C.ink });

    el('rect', { x: 338, y: 344, width: 224, height: 92, rx: 9, fill: '#FFFFFF', stroke: C.a, 'stroke-width': 1.5 }, g1);
    T(g1, 352, 368, '障害② 未知需要の学習', { 'font-size': 13.5, 'font-weight': 700, fill: C.a });
    T(g1, 352, 392, '探索と推定誤差の均衡で', { 'font-size': 12.5, fill: C.ink });
    T(g1, 352, 414, '無情報の下界 Ω(√T) が不可避', { 'font-size': 12.5, fill: C.ink });

    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 146, '資源制約つき価格最適化の壁', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    T(p1, PX, 188, '・価格の誤りが当期の収益だけでなく', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 214, '  将来の在庫・容量を不可逆に消費する', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 260, '本論文の出発点：制御と情報の分離', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(p1, PX, 294, '1回だけ流体問題を解き、累積残差で', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 320, '需要目標を補正する制御（Alg. 1）で', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 346, '縮退を許しつつ O(log T) の基礎を作る', { 'font-size': 14.5, 'font-weight': 650, fill: C.b });
    T(p1, PX, 396, 'その上で不完全なオフライン情報の', { 'font-size': 14, fill: C.muted });
    T(p1, PX, 422, '使い分けと限界を定量化する', { 'font-size': 14, fill: C.muted });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: Why naive anchors fail (Prop 3 & bias O(eta^2 T)) =====
    var g2 = S.g[1];
    el('rect', { x: 74, y: 108, width: 512, height: 350, rx: 12, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.4 }, g2);
    T(g2, 94, 138, '事前価格アンカー (p⁰, d⁰) の2つの落とし穴（5節・Prop. 3）', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });

    // Left-inner plot: Bias O(eta^2 T) vs No-info O(sqrt(T))
    var gx2 = 122, gy2 = 402, gw2 = 428, gh2 = 208;
    el('line', { x1: gx2, y1: gy2, x2: gx2 + gw2, y2: gy2, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: gx2, y1: gy2, x2: gx2, y2: gy2 - gh2, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, gx2 - 10, gy2 - gh2 + 8, 'regret', { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'end' });
    T(g2, gx2 + gw2, gy2 + 24, '残差上界 η', { 'font-size': 13, fill: C.ink, 'text-anchor': 'end' });

    // No-info horizontal threshold line b_T = sqrt(T)
    var yNoInfo = gy2 - 104;
    el('line', { x1: gx2, y1: yNoInfo, x2: gx2 + gw2, y2: yNoInfo, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '7 5' }, g2);
    T(g2, gx2 + gw2 - 6, yNoInfo - 10, '無情報基準 O(√T)', { 'font-size': 13, 'font-weight': 700, fill: C.ink, 'text-anchor': 'end' });

    // Quadratic bias curve a_T = log T + T * eta^2 / (2 mu)
    var bPts = [];
    for (var s = 0; s <= 40; s++) {
      var u = s / 40; // u = 0.5 is crossover
      var rx = gx2 + u * gw2;
      var rv = 0.14 + 3.44 * u * u;
      var ry = gy2 - Math.min(2.0, rv) * 104;
      bPts.push(rx.toFixed(1) + ',' + ry.toFixed(1));
    }
    S.s2Curve = el('polyline', { points: bPts.join(' '), fill: 'none', stroke: C.a, 'stroke-width': 3.4 }, g2);
    var xCross = gx2 + 0.5 * gw2;
    S.s2CrossLine = el('line', { x1: xCross, y1: gy2 - gh2, x2: xCross, y2: gy2, stroke: C.a, 'stroke-width': 1.8, 'stroke-dasharray': '4 3', opacity: 0 }, g2);
    S.s2CrossDot = el('circle', { cx: xCross, cy: yNoInfo, r: 7, fill: C.a, stroke: '#fff', 'stroke-width': 2, opacity: 0 }, g2);
    S.s2CrossLbl = T(g2, xCross, gy2 + 24, '閾値 η ≈ T^(-1/4)', { 'font-size': 13, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    T(g2, gx2 + 202, gy2 - 174, 'バイアス蓄積 O(η²T)', { 'font-size': 13.5, 'font-weight': 700, fill: C.a, 'text-anchor': 'end' });

    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 146, '事前情報を過信できない理由', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    T(p2, PX, 206, 'η ≈ T^(−1/4)', { 'font-size': 38, 'font-weight': 700, fill: C.a });
    T(p2, PX, 240, 'バイアス η²T と探索 √T の逆転点', { 'font-size': 14.5, 'font-weight': 650, fill: C.ink });
    T(p2, PX, 286, '① 誤差が大きいと O(η²T) で悪化し、', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 312, '   無情報学習より大きく損をする', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 356, '② 2商品ネットワークでは正確なアンカー', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 382, '   (ε₀ = 0) 単独でも交差効果が識別できず', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 408, '   ミニマックス Θ(√T) が残る（Prop. 3）', { 'font-size': 14.5, 'font-weight': 650, fill: C.a });
    T(g2, 940, 520, '模式図（論文 5.2 節・Proposition 3 による）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: Two mechanisms (Selector sweep + Surrogate variance reduction) =====
    var g3 = S.g[2];
    el('rect', { x: 74, y: 108, width: 512, height: 350, rx: 12, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.4 }, g3);
    T(g3, 94, 138, '解決策① 事前選択器（Alg. 3）＋ ② 制御変量型代理モデル（6節）', { 'font-size': 14, 'font-weight': 700, fill: C.ink });

    // Top mini-panel: animated selector sweep over eta
    el('rect', { x: 96, y: 158, width: 468, height: 120, rx: 10, fill: '#FFFFFF', stroke: C.hair, 'stroke-width': 1.3 }, g3);
    T(g3, 114, 182, '① 事前選択器：残差上界 η の大きさで採否を自動切替', { 'font-size': 13.5, 'font-weight': 700, fill: C.b });
    el('rect', { x: 118, y: 196, width: 206, height: 30, rx: 6, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.4 }, g3);
    T(g3, 221, 216, '事前価格採用（O(log T) へ）', { 'font-size': 12.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    el('rect', { x: 328, y: 196, width: 214, height: 30, rx: 6, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.4 }, g3);
    T(g3, 435, 216, '無情報方策へ退避（O(√T) 保全）', { 'font-size': 12.5, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    el('line', { x1: 128, y1: 242, x2: 532, y2: 242, stroke: C.hair, 'stroke-width': 3, 'stroke-linecap': 'round' }, g3);
    S.s3Pointer = el('circle', { cx: 140, cy: 242, r: 6.5, fill: C.b, stroke: '#fff', 'stroke-width': 2 }, g3);
    S.s3SelLbl = el('text', { x: 118, y: 267, 'font-size': 12.5, 'font-weight': 700, fill: C.b }, g3);

    // Bottom mini-panel: surrogate variance reduction (1 - rho^2)
    el('rect', { x: 96, y: 294, width: 468, height: 146, rx: 10, fill: '#FFFFFF', stroke: C.hair, 'stroke-width': 1.3 }, g3);
    T(g3, 114, 318, '② 代理モデル：中心化制御変量で探索推定の分散を (1−ρ²) 倍へ', { 'font-size': 13.2, 'font-weight': 700, fill: C.b });
    var rhos = [
      { lab: '相関なし (ρ = 0)', pct: 0, rem: 1.00, col: '#94A3B8' },
      { lab: 'ρ = 0.5（−25%）', pct: 25, rem: 0.75, col: C.b },
      { lab: 'ρ = 0.7（−49%）', pct: 49, rem: 0.51, col: C.b },
      { lab: 'ρ = 0.9（−81%）', pct: 81, rem: 0.19, col: C.b }
    ];
    S.s3Bars = [];
    rhos.forEach(function (d, idx) {
      var ry = 334 + idx * 25;
      T(g3, 250, ry + 14, d.lab, { 'font-size': 12, 'font-weight': idx === 3 ? 700 : 500, fill: idx === 3 ? C.b : C.ink, 'text-anchor': 'end' });
      el('rect', { x: 262, y: ry + 2, width: 230, height: 15, rx: 4, fill: '#F2F4F7' }, g3);
      var bar = el('rect', { x: 262, y: ry + 2, width: 230, height: 15, rx: 4, fill: d.col }, g3);
      var vtx = el('text', { x: 500, y: ry + 14, 'font-size': 12, 'font-weight': 700, fill: idx === 0 ? C.muted : C.b }, g3);
      vtx.textContent = (d.rem * 100).toFixed(0) + '%';
      S.s3Bars.push({ bar: bar, rem: d.rem, idx: idx });
    });

    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX, 146, '情報を安全に活かす2つの柱', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    T(p3, PX, 188, '1. 事前価格の整合と選択器', { 'font-size': 14.5, 'font-weight': 700, fill: C.b });
    T(p3, PX, 214, '   逆像条件と a_T ≤ b_T を過去データで', { 'font-size': 14, fill: C.ink });
    T(p3, PX, 238, '   確認し、高精度なときだけ採用する', { 'font-size': 14, fill: C.ink });
    T(p3, PX, 282, '2. 制御変量型の代理モデル', { 'font-size': 14.5, 'font-weight': 700, fill: C.b });
    T(p3, PX, 308, '   D̃^t = D^t − Γ̂(S^t − m̂) を探索推定', { 'font-size': 14, fill: C.ink });
    T(p3, PX, 332, '   だけに使い、偏りがあっても分散を削減', { 'font-size': 14, fill: C.ink });
    T(p3, PX, 378, '3. 導入の採算条件（式 (19)）', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });
    T(p3, PX, 404, '   期待収益増 &gt; データ・計算費のみ購入', { 'font-size': 14, fill: C.muted });
    T(g3, 940, 520, '模式図（分散削減率は 6.2 節の解析式による）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Exact printed empirical results (Section 7) =====
    var g4 = S.g[3];
    T(g4, 78, 126, '数値実験の主な結果（7節・Table EC.2、すべて論文記載値）', { 'font-size': 16, 'font-weight': 700, fill: C.ink });

    // Top block: 58 controls revenue gain & regret reduction (Section 7.3)
    T(g4, 78, 158, '240ケース・58比較手法に対する収益改善率（7.3節）', { 'font-size': 14, 'font-weight': 700, fill: C.ink });
    var revBars = [
      { name: '生 OLS＋同一スクリーン（対既存基準）', val: 0.74, lab: '+0.74%', col: '#94A3B8' },
      { name: '提案法 vs 生 OLS＋同一スクリーン', val: 2.77, lab: '+2.77%', col: C.b },
      { name: '提案法 vs 最強の既存基準', val: 3.50, lab: '+3.5%', col: C.b },
      { name: '58比較手法の中央値（範囲 3.5〜5.9%）', val: 5.10, lab: '+5.1%', col: C.b, bold: true }
    ];
    var rX0 = 336, rMaxW = 190;
    el('line', { x1: rX0, y1: 170, x2: rX0, y2: 274, stroke: C.ink, 'stroke-width': 1.3 }, g4);
    S.s4RevBars = [];
    revBars.forEach(function (d, idx) {
      var ry = 176 + idx * 25;
      var w = (d.val / 6.0) * rMaxW;
      T(g4, rX0 - 10, ry + 14, d.name, { 'font-size': 12.2, 'font-weight': d.bold ? 700 : 500, fill: d.bold ? C.b : C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: rX0, y: ry, width: 0, height: 17, rx: 4, fill: d.col }, g4);
      var vtx = el('text', { x: (rX0 + w + 8).toFixed(1), y: ry + 13, 'font-size': 13, 'font-weight': d.bold ? 700 : 600, fill: d.bold ? C.b : C.ink, opacity: 0 }, g4);
      vtx.textContent = d.lab;
      S.s4RevBars.push({ rect: rect, vtx: vtx, w: w, idx: idx });
    });

    // Bottom block: Full-info pilot-adjusted regret across T (Table EC.2, 2,048 paths)
    T(g4, 78, 314, '完全情報・残差補正の平均 regret（Table EC.2、2,048経路）', { 'font-size': 14, 'font-weight': 700, fill: C.ink });
    var fiRows = [
      { name: 'T = 800', val: 15.10, lab: '15.10' },
      { name: 'T = 1,600', val: 16.93, lab: '16.93' },
      { name: 'T = 3,200', val: 18.52, lab: '18.52' },
      { name: 'T = 12,800', val: 19.28, lab: '19.28（log 成長）' }
    ];
    var fX0 = 176, fMaxW = 240;
    el('line', { x1: fX0, y1: 326, x2: fX0, y2: 432, stroke: C.ink, 'stroke-width': 1.3 }, g4);
    S.s4FiBars = [];
    fiRows.forEach(function (d, idx) {
      var ry = 332 + idx * 25;
      var w = (d.val / 22.0) * fMaxW;
      T(g4, fX0 - 10, ry + 14, d.name, { 'font-size': 12.5, 'font-weight': idx === 3 ? 700 : 500, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: fX0, y: ry, width: 0, height: 17, rx: 4, fill: C.b }, g4);
      var vtx = el('text', { x: (fX0 + w + 8).toFixed(1), y: ry + 13, 'font-size': 12.5, 'font-weight': idx === 3 ? 700 : 600, fill: C.b, opacity: 0 }, g4);
      vtx.textContent = d.lab;
      S.s4FiBars.push({ rect: rect, vtx: vtx, w: w, idx: idx });
    });

    var p4 = at(25.0, el('g', {}, g4));
    T(p4, PX, 148, '主な実証数値（7節）', { 'font-size': 16.5, 'font-weight': 700, fill: C.b });
    T(p4, PX, 206, '232 / 232', { 'font-size': 40, 'font-weight': 700, fill: C.b });
    T(p4, PX, 234, '58手法×4目標の全検証項目を通過', { 'font-size': 13.5, fill: C.ink });
    T(p4, PX, 294, '47〜60%', { 'font-size': 36, 'font-weight': 700, fill: C.b });
    T(p4, PX, 322, '58比較手法に対する regret 削減率', { 'font-size': 13.5, fill: C.ink });
    T(p4, PX, 380, '傾き 0.495', { 'font-size': 34, 'font-weight': 700, fill: C.a });
    T(p4, PX, 408, '無情報学習の両対数傾き（理論 0.5）', { 'font-size': 13.5, fill: C.ink });
    T(g4, 940, 520, '出典：論文 7.1–7.3 節および Table EC.2 記載値', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: Summary boxes + Title card =====
    var g5 = S.g[4];
    var card5 = at(32.4, el('g', {}, g5));
    var boxes = [
      { x: 74,  t: '残差補正（Alg. 1・2）',   v: 'O(log T) / O(√T)', sub: '縮退を許容する完全・無情報の基準', col: C.b, bg: C.bsoft },
      { x: 356, t: '事前価格＋選択器（Alg. 3）', v: 'min{√T, ε₀²T+log T}', sub: '閾値 T^(-1/4) で過去データのみ切替', col: C.b, bg: C.bsoft },
      { x: 638, t: '代理モデル（6節）',       v: '(1 − ρ_⋆²) 分散削減', sub: '偏りがあっても制御変量で regret 減', col: C.b, bg: C.bsoft }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 256, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card5);
      T(card5, b.x + 128, 144, b.t, { 'font-size': 13.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card5, b.x + 128, 180, b.v, { 'font-size': 18.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card5, b.x + 128, 210, b.sub, { 'font-size': 12.2, fill: C.muted, 'text-anchor': 'middle' });
    });

    el('line', { x1: 74, y1: 264, x2: 894, y2: 264, stroke: C.hair, 'stroke-width': 1.5 }, card5);
    T(card5, 74, 304, 'arXiv 2026 · arXiv:2603.24974', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card5, 74, 348, 'The Value of Information in Resource-Constrained Pricing', { 'font-size': 25, 'font-weight': 700, fill: C.ink });
    T(card5, 74, 394, 'Ruicheng Ao (MIT), Jiashuo Jiang (HKUST), David Simchi-Levi (MIT)', { 'font-size': 15.5, fill: C.muted });
    T(card5, 74, 436, 'https://arxiv.org/abs/2603.24974', { 'font-size': 15, 'font-weight': 600, fill: C.b });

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

    // Scene 1: products appear and capacity depletes
    S.s1Prods.forEach(function (pr, idx) {
      var k = seg(t, 0.4 + idx * 0.35, 0.9 + idx * 0.35);
      pr.box.setAttribute('opacity', k.toFixed(3));
      pr.lbl.setAttribute('opacity', k.toFixed(3));
      pr.sub.setAttribute('opacity', k.toFixed(3));
      pr.arr.setAttribute('opacity', (k * 0.85).toFixed(3));
    });
    var kDep = seg(t, 1.8, 5.8);
    S.s1CapFill.setAttribute('width', (420 * (1 - 0.55 * kDep)).toFixed(1));

    // Scene 2: highlight crossover point
    var kCross = seg(t, 9.5, 11.0);
    S.s2CrossLine.setAttribute('opacity', kCross.toFixed(3));
    S.s2CrossDot.setAttribute('opacity', kCross.toFixed(3));
    S.s2CrossLbl.setAttribute('opacity', kCross.toFixed(3));

    // Scene 3: sweep eta pointer across selector boundary + shrink variance bars
    var kSweep = seg(t, 16.6, 22.0);
    var ptrX = 140 + 368 * kSweep;
    var isInf = ptrX <= 326;
    S.s3Pointer.setAttribute('cx', ptrX.toFixed(1));
    S.s3Pointer.setAttribute('fill', isInf ? C.b : C.a);
    S.s3SelLbl.setAttribute('x', isInf ? '118' : '328');
    S.s3SelLbl.setAttribute('fill', isInf ? C.b : C.a);
    S.s3SelLbl.textContent = isInf ? '現在：η 小 → 事前価格を採用' : '現在：η 大 → 無情報方策へ切替';

    S.s3Bars.forEach(function (b) {
      var k = seg(t, 17.0 + b.idx * 0.4, 18.2 + b.idx * 0.4);
      var w = 230 * (1 - (1 - b.rem) * k);
      b.bar.setAttribute('width', w.toFixed(1));
    });

    // Scene 4: grow empirical bars
    S.s4RevBars.forEach(function (b) {
      var t0 = 24.4 + b.idx * 0.25;
      var k = seg(t, t0, t0 + 0.6);
      b.rect.setAttribute('width', (b.w * k).toFixed(1));
      b.vtx.setAttribute('opacity', seg(t, t0 + 0.35, t0 + 0.7).toFixed(3));
    });
    S.s4FiBars.forEach(function (b) {
      var t0 = 25.8 + b.idx * 0.25;
      var k = seg(t, t0, t0 + 0.6);
      b.rect.setAttribute('width', (b.w * k).toFixed(1));
      b.vtx.setAttribute('opacity', seg(t, t0 + 0.35, t0 + 0.7).toFixed(3));
    });
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 30.5
  });
})();
