// =====================================================================
// teaser-scenes.js — Chen, Chen, Qian & Huang, Personalized Pricing in
// Social Networks with Individual and Group Fairness Considerations
// (arXiv:2512.11252, 2025).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–3 are schematics (labelled 模式図). Scene 4 displays exact
// reported numbers from Table 1 (Pokec-z, linear demand), Table 2, and
// Sec. 5.3. Scene 5 shows the takeaway and title card.
// Colours: orange = unfairness perceptions, group price disparity, fixed-network / MLP limitations;
//          blue   = FairPricing (GNN + adversarial debiasing + price regularization), profit & fairness gains.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var ASOFT = '#FCEBDF';
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: 'SNS 上の個別価格では、知人との価格比較による<span class="A">個人の不公平感</span>と保護属性間の<span class="A">集団差別</span>が同時に問題になる。', en: '' },
    { ja: '不利な価格差は有利な差より強く需要を減らし、従来の最適化手法はネットワーク更新のたびに<span class="A">再最適化</span>を要する。', en: '' },
    { ja: '<span class="B">FairPricing</span> は GNN 表現に敵対的デバイアスと価格正則化を組み合わせ、両公平性と更新後への汎化を両立する。', en: '' },
    { ja: 'Pokec-z 線形需要で全 GNN 版が<span class="B">利益 10.85〜11.94</span>・集団差 ≤ 0.43・負の不公平感（−0.52〜−0.76）を達成した。', en: '' },
    { ja: 'GNN は隣接数の多い顧客ほど高値を付ける方策を学び、高い利益・二重の公平性・中程度の変化への汎化を実現した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 640;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sub(b, s) { return m(b) + '<tspan baseline-shift="sub" font-size="11">' + s + '</tspan>'; }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== scene 1: individual & group fairness in social networks =====
    var g1 = S.g[0];
    // Left top: Individual fairness graph
    el('rect', { x: 65, y: 100, width: 530, height: 162, rx: 12, fill: ASOFT, stroke: C.a, 'stroke-width': 1.8 }, g1);
    T(g1, 330, 130, '① 個人公平性：隣接者との価格比較（SNS 上の情報共有）', { 'font-size': 15.5, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    el('line', { x1: 215, y1: 196, x2: 330, y2: 196, stroke: C.ink, 'stroke-width': 2.2 }, g1);
    el('line', { x1: 330, y1: 196, x2: 445, y2: 196, stroke: C.ink, 'stroke-width': 2.2 }, g1);
    el('circle', { cx: 215, cy: 196, r: 24, fill: '#FFFFFF', stroke: C.ink, 'stroke-width': 2 }, g1);
    T(g1, 215, 202, '110', { 'font-size': 15, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    S.s1_node = el('circle', { cx: 330, cy: 196, r: 26, fill: C.a }, g1);
    T(g1, 330, 202, '150', { 'font-size': 15.5, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });
    el('circle', { cx: 445, cy: 196, r: 24, fill: '#FFFFFF', stroke: C.ink, 'stroke-width': 2 }, g1);
    T(g1, 445, 202, '120', { 'font-size': 15, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    T(g1, 330, 246, sub('Δ', 'i') + ' = ' + sub('p', 'i') + ' − 隣接平均 ＞ 0 → 不公平感 ' + sub('η', 'i') + ' ＞ 0 で購買意欲低下', { 'font-size': 14.5, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });

    // Left bottom: Group fairness disparity
    var s1Bot = at(1.6, el('g', {}, g1));
    el('rect', { x: 65, y: 286, width: 530, height: 146, rx: 12, fill: C.panel, stroke: C.hair, 'stroke-width': 1.8 }, s1Bot);
    T(s1Bot, 330, 316, '② 集団公平性：保護属性（性別・人種等）間の価格差', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    el('rect', { x: 105, y: 342, width: 170, height: 34, rx: 7, fill: '#FFFFFF', stroke: C.ink, 'stroke-width': 1.5 }, s1Bot);
    T(s1Bot, 190, 364, '集団 s = 0 平均価格', { 'font-size': 14, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    el('rect', { x: 350, y: 342, width: 215, height: 34, rx: 7, fill: C.a }, s1Bot);
    T(s1Bot, 457, 364, '集団 s = 1 平均価格（高）', { 'font-size': 14, 'font-weight': 650, fill: '#FFFFFF', 'text-anchor': 'middle' });
    T(s1Bot, 330, 410, '平均価格差 ' + sub('p', 'diff') + ' ≤ ' + m('τ') + ' を規制で遵守する必要', { 'font-size': 14.5, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });

    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 145, '既存研究のギャップ', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 188, '個人公平性と集団公平性は', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 216, 'これまで別々に扱われてきた', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(p1, PX, 266, '本論文の問い', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(p1, PX, 298, '高収益を保ちつつ、', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 326, '個人知覚の改善と集団規制の', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 354, '両方を同時に満たせるか', { 'font-size': 15, fill: C.ink });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 2: asymmetric penalty + re-optimization problem =====
    var g2 = S.g[1];
    // Asymmetric tanh curve box
    el('rect', { x: 65, y: 98, width: 530, height: 186, rx: 12, fill: '#FFFFFF', stroke: C.hair, 'stroke-width': 1.8 }, g2);
    T(g2, 330, 126, '非対称な不公平感ペナルティ（プロスペクト理論：α ＜ β）', { 'font-size': 15, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    var ox2 = 330, oy2 = 205;
    el('line', { x1: 110, y1: oy2, x2: 550, y2: oy2, stroke: C.muted, 'stroke-width': 1.3 }, g2);
    el('line', { x1: ox2, y1: 142, x2: ox2, y2: 268, stroke: C.muted, 'stroke-width': 1.3 }, g2);
    var pL2 = [], pR2 = [];
    for (var d = -22; d <= 0; d += 1) pL2.push((ox2 + d * 9).toFixed(1) + ',' + (oy2 - Math.tanh(0.08 * d) * 52).toFixed(1));
    for (var d2 = 0; d2 <= 22; d2 += 1) pR2.push((ox2 + d2 * 9).toFixed(1) + ',' + (oy2 - Math.tanh(0.22 * d2) * 52).toFixed(1));
    el('polyline', { points: pL2.join(' '), fill: 'none', stroke: C.b, 'stroke-width': 3.2 }, g2);
    el('polyline', { points: pR2.join(' '), fill: 'none', stroke: C.a, 'stroke-width': 3.2 }, g2);
    S.s2_dot = el('circle', { cx: ox2, cy: oy2, r: 7, fill: C.a, stroke: '#FFFFFF', 'stroke-width': 2 }, g2);
    T(g2, 118, 184, 'Δᵢ ＜ 0（有利）→ 需要増', { 'font-size': 14, 'font-weight': 600, fill: C.b });
    T(g2, 540, 236, 'Δᵢ ＞ 0（不利）→ 需要が急減', { 'font-size': 14, 'font-weight': 650, fill: C.a, 'text-anchor': 'end' });

    // Network update limitation box
    var s2Bot = at(10.2, el('g', {}, g2));
    el('rect', { x: 65, y: 304, width: 530, height: 132, rx: 12, fill: ASOFT, stroke: C.a, 'stroke-width': 1.8 }, s2Bot);
    T(s2Bot, 330, 334, '従来の最適化手法の限界：固定ネットワーク前提', { 'font-size': 15.5, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    T(s2Bot, 330, 368, '新規ユーザー・エッジが追加されるたびに', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    T(s2Bot, 330, 398, '最適化問題を最初から解き直す必要があり実運用が困難', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });

    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 145, '2 つの壁', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    T(p2, PX, 194, 'α ＜ β', { 'font-size': 42, 'font-weight': 700, fill: C.a });
    T(p2, PX, 240, '不利な価格差の悪影響が大きく、', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 268, 'トポロジー無視の MLP では', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 296, 'Δ_AVG ＞ 0 となり利益を落とす', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(p2, PX, 344, 'さらに保護属性 S を入力から', { 'font-size': 14.5, fill: C.muted });
    T(p2, PX, 370, '除いても相関とグラフ構造から', { 'font-size': 14.5, fill: C.muted });
    T(p2, PX, 396, '差別が間接的に残る', { 'font-size': 14.5, fill: C.muted });
    T(g2, 940, 520, '模式図（式 (2)–(4)）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 3: FairPricing architecture =====
    var g3 = S.g[2];
    T(g3, 70, 108, 'FairPricing：GNN 方策学習 ＋ 二重の集団公平性制御', { 'font-size': 16, 'font-weight': 700, fill: C.ink });

    // Input -> GNN
    el('rect', { x: 70, y: 185, width: 112, height: 112, rx: 10, fill: C.panel, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, 126, 224, '入力グラフ', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    T(g3, 126, 252, '(X, A)', { 'font-size': 16, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    T(g3, 126, 278, 'S は除外', { 'font-size': 13.5, fill: C.a, 'text-anchor': 'middle' });

    el('line', { x1: 182, y1: 241, x2: 214, y2: 241, stroke: C.ink, 'stroke-width': 2.2 }, g3);
    el('polygon', { points: '214,235 224,241 214,247', fill: C.ink }, g3);

    var s3Gnn = at(16.8, el('g', {}, g3));
    S.s3_gnn = el('rect', { x: 226, y: 175, width: 138, height: 132, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 2.2 }, s3Gnn);
    T(s3Gnn, 295, 212, 'GNN ψ_G', { 'font-size': 16, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    T(s3Gnn, 295, 240, 'GCN / GAT', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(s3Gnn, 295, 264, 'GraphSAGE', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(s3Gnn, 295, 292, '表現 hᵢ⁽ᴷ⁾', { 'font-size': 14.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });

    // Top branch: Pricing + Reg
    var s3Top = at(17.8, el('g', {}, g3));
    el('path', { d: 'M364,215 L392,215 L392,165 L414,165', stroke: C.b, 'stroke-width': 2.2, fill: 'none' }, s3Top);
    el('polygon', { points: '414,159 424,165 414,171', fill: C.b }, s3Top);
    el('rect', { x: 426, y: 122, width: 174, height: 102, rx: 10, fill: '#FFFFFF', stroke: C.b, 'stroke-width': 2 }, s3Top);
    T(s3Top, 513, 152, '価格層 ψ_P → pᵢ', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    T(s3Top, 513, 180, 'L_profit（ηᵢ 込み）', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(s3Top, 513, 206, '＋ λ L_reg（|p̄₀ − p̄₁|）', { 'font-size': 14, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });

    // Bottom branch: Adversary
    var s3Bot = at(18.8, el('g', {}, g3));
    el('path', { d: 'M364,267 L392,267 L392,318 L414,318', stroke: C.a, 'stroke-width': 2.2, fill: 'none' }, s3Bot);
    el('polygon', { points: '414,312 424,318 414,324', fill: C.a }, s3Bot);
    el('rect', { x: 426, y: 266, width: 174, height: 102, rx: 10, fill: ASOFT, stroke: C.a, 'stroke-width': 2 }, s3Bot);
    T(s3Bot, 513, 296, '敵対的分類器 ψ_A', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    T(s3Bot, 513, 324, '− φ L_adv でデバイアス', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(s3Bot, 513, 350, 'Prop.1：価格分布一致', { 'font-size': 13.8, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });

    // Generalization banner
    var s3Gen = at(20.0, el('g', {}, g3));
    el('rect', { x: 70, y: 392, width: 530, height: 52, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, s3Gen);
    T(s3Gen, 335, 424, '学習済み方策 ρ_w(X, A) を更新後のネットワークへそのまま適用可能', { 'font-size': 14.8, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });

    var p3 = at(17.4, el('g', {}, g3));
    T(p3, PX, 148, '3 つの役割', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p3, PX, 192, '① GNN による構造活用', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    T(p3, PX, 218, '近傍集約で個人公平性を改善', { 'font-size': 14.5, fill: C.muted });
    T(p3, PX, 260, '② 敵対的デバイアス（ψ_A）', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    T(p3, PX, 286, '表現から保護属性の偏りを除去', { 'font-size': 14.5, fill: C.muted });
    T(p3, PX, 328, '③ 価格正則化（L_reg）', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    T(p3, PX, 354, '敵対学習の不安定性を補い', { 'font-size': 14.5, fill: C.muted });
    T(p3, PX, 380, '規制閾値 τ = 0.5 を安定遵守', { 'font-size': 14.5, fill: C.muted });
    T(g3, 940, 520, '模式図（4 節）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 4: exact reported numbers (Table 1 Pokec-z Linear) =====
    var g4 = S.g[3];
    T(g4, 70, 108, 'Pokec-z・線形需要の平均利益 π_AVG と不公平感 η_AVG（Table 1）', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink });
    var rows = [
      { name: 'UniformPricing', val: 5.90, sub: 'η = 0.00', col: C.gray, txtCol: C.ink, isGnn: false },
      { name: 'FairPricing-MLP', val: 10.21, sub: 'Δ = +9.06, η = −0.09', col: C.a, txtCol: C.a, isGnn: false },
      { name: 'FairPricing-GCN', val: 10.85, sub: 'p_diff = 0.16, η = −0.76', col: C.b, txtCol: C.b, isGnn: true },
      { name: 'FairPricing-GAT', val: 11.38, sub: 'p_diff = 0.37, η = −0.57', col: C.b, txtCol: C.b, isGnn: true },
      { name: 'FairPricing-GraphSAGE', val: 11.94, sub: 'p_diff = 0.43, η = −0.52', col: C.b, txtCol: C.b, isGnn: true }
    ];
    var bx0 = 232, maxW = 290, maxV = 13.0;
    S.bars4 = [];
    S.lbls4 = [];
    rows.forEach(function (r, i) {
      var y = 140 + i * 64;
      T(g4, bx0 - 12, y + 22, r.name, { 'font-size': 14, 'font-weight': r.isGnn ? 700 : 600, fill: r.isGnn ? C.b : C.ink, 'text-anchor': 'end' });
      el('rect', { x: bx0, y: y + 2, width: maxW, height: 28, rx: 6, fill: C.panel }, g4);
      var bar = el('rect', { x: bx0, y: y + 2, width: 0, height: 28, rx: 6, fill: r.col }, g4);
      var valT = T(g4, bx0 + (r.val / maxV) * maxW + 10, y + 22, r.val.toFixed(2), { 'font-size': 15, 'font-weight': 700, fill: r.txtCol });
      T(g4, bx0, y + 48, r.sub, { 'font-size': 13.5, fill: r.isGnn ? C.b : C.muted });
      S.bars4.push({ el: bar, targetW: (r.val / maxV) * maxW, idx: i });
      S.lbls4.push({ el: valT, idx: i });
    });

    var p4 = at(26.0, el('g', {}, g4));
    T(p4, PX, 144, 'アブレーション（GCN）', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    T(p4, PX, 178, 'w/o Adv+Reg：p_diff = 5.80', { 'font-size': 14.5, 'font-weight': 650, fill: C.a });
    T(p4, PX, 206, 'w/o Reg：p_diff = 3.41', { 'font-size': 14.5, fill: C.a });
    T(p4, PX, 234, 'w/o Adv：p_diff = 0.34', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 264, 'FairPricing：p_diff = 0.16', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    T(p4, PX, 316, 'ネットワーク変化への汎化', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    T(p4, PX, 356, '＞ 99.5%', { 'font-size': 34, 'font-weight': 700, fill: C.b });
    T(p4, PX, 386, '訓練比率 60% 以上での再学習比', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 412, '公平性指標にも有意差なし（5.3 節）', { 'font-size': 14, fill: C.muted });
    T(g4, 940, 520, '出典：論文 Table 1・Table 2・5.3 節の記載値', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 5: takeaway + title card =====
    var g5 = S.g[4];
    el('rect', { x: 65, y: 38, width: 400, height: 78, rx: 12, fill: C.bsoft }, g5);
    T(g5, 265, 66, '収益性と二重公平性の両立（Table 1）', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    T(g5, 265, 99, '利益 10.85〜13.54 · 集団差 ≤ 0.43', { 'font-size': 17, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });

    el('rect', { x: 495, y: 38, width: 400, height: 78, rx: 12, fill: ASOFT }, g5);
    T(g5, 695, 66, '事後分析の知見（5.5 節）', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle' });
    T(g5, 695, 99, '隣接数が多い顧客ほど高値で周囲の不公平感減', { 'font-size': 15.8, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });

    el('text', { x: 480, y: 174, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.2 }, g5).textContent = 'ARXIV 2025 · ARXIV:2512.11252';
    el('text', { x: 480, y: 222, 'font-size': 26, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Personalized Pricing in Social Networks with';
    el('text', { x: 480, y: 260, 'font-size': 26, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Individual and Group Fairness Considerations';
    T(g5, 480, 308, 'ソーシャルネットワークにおける個人・集団の公平性を考慮した個別価格設定', { 'font-size': 16.5, fill: C.muted, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 356, 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Zeyu Chen · Bintong Chen · Wei Qian · Jing Huang';
    el('text', { x: 480, y: 402, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'arxiv.org/abs/2512.11252';
    T(g5, 480, 462, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
    items.forEach(function (it) { it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.6)); });

    // Scene 1: emphasize higher-priced customer node
    var k1 = seg(t, 0.8, 2.0);
    S.s1_node.setAttribute('r', (24 + 4 * k1).toFixed(1));

    // Scene 2: slide dot along asymmetric tanh curve into positive Delta region
    var k2 = seg(t, 9.2, 12.2);
    var d2 = -12 + 28 * k2;
    var y2 = 205 - Math.tanh((d2 <= 0 ? 0.08 : 0.22) * d2) * 52;
    S.s2_dot.setAttribute('cx', (330 + d2 * 9).toFixed(1));
    S.s2_dot.setAttribute('cy', y2.toFixed(1));
    S.s2_dot.setAttribute('fill', d2 > 0 ? C.a : C.b);

    // Scene 3: pulse GNN highlight
    var k3 = seg(t, 19.2, 20.6);
    S.s3_gnn.setAttribute('stroke-width', (2.0 + 1.4 * k3).toFixed(2));

    // Scene 4: grow horizontal bars in order
    S.bars4.forEach(function (b) {
      var tStart = 24.4 + b.idx * 0.4;
      var k = seg(t, tStart, tStart + 1.0);
      b.el.setAttribute('width', (b.targetW * k).toFixed(1));
    });
    S.lbls4.forEach(function (l) {
      var tStart = 25.0 + l.idx * 0.4;
      l.el.setAttribute('opacity', seg(t, tStart, tStart + 0.5));
    });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 29.5 });
})();
