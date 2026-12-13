// =====================================================================
// teaser-scenes.js — Zineng Xu, Subhro Ghosh, Yan Shuo Tan,
// On the Statistical Optimality of Optimal Decision Trees (arXiv:2603.05340, 2026),
// unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: 3 limitations of existing statistical theory for decision trees (模式図).
// Scene 2: Non-dyadic random-design ERM tree & sharp oracle inequalities (Thm 3.1, 3.8).
// Scene 3: PSHAB space — sparsity, anisotropy, spatial heterogeneity (模式図).
// Scene 4: Exact theorem convergence exponents comparison (Thm 6.1, 6.8, 6.14, Rem 6.9, 8.6).
// Scene 5: Takeaway badges + title card.
// Colours: orange = limitations of prior theory & heavy-tailed noise degradation;
//          blue   = non-dyadic ERM oracle bounds, PSHAB space & minimax optimality.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg, ease = H.ease;

  var CAPTIONS = [
    { ja: '最適決定木は実務で広がる一方、統計理論は<span class="A">二進分割や固定設計、古典的関数空間</span>に限られていた。', en: '' },
    { ja: '深さや葉サイズを仮定せず、<span class="B">葉数 L と log(nd)/n</span> で抑えるシャープなオラクル不等式を導く。', en: '' },
    { ja: '疎性・異方性・空間的不均一性を統合した <span class="B">PSHAB 空間</span>で、葉数を領域ごとに自動配分する。', en: '' },
    { ja: '周囲次元 d は対数因子にとどまり<span class="B">ミニマックス最適率</span>を達成する一方、<span class="A">重い裾ノイズ</span>では分散増大で率が落ちる。', en: '' },
    { ja: '経験局所化 Rademacher 複雑度と PSHAB 空間により、最適決定木の統計的最適性に理論的基盤を与える。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 655;
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  var ABAR = '<tspan text-decoration="overline">α</tspan>';

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: 3 limitations of prior statistical theory =====
    var g1 = S.g[0];
    t2(g1, 60, 86, '従来の決定木統計理論に残っていた 3 つの空白', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });

    var cards1 = [
      { y: 112, t: '1. 二進分割・固定設計の制約', d1: 'セル中点だけで切る二進木や格子上の固定設計が中心', d2: '実務の非二進 ERM 木・確率設計には直接当てはまらない' },
      { y: 230, t: '2. 解釈性制約（葉数上限 L）の不在', d1: '漸近的な予測精度のみを評価する研究がほとんど', d2: '葉数 L を抑えたときの最良木との差を捉えられない' },
      { y: 348, t: '3. 低次元の古典的関数空間', d1: 'Hölder・Sobolev・有界変動空間ではカーネル法も最適', d2: 'なぜ木構造が非適応的手法より有利かを説明できない' }
    ];
    S.s1cards = cards1.map(function (c) {
      var cg = el('g', {}, g1);
      el('rect', { x: 60, y: c.y, width: 550, height: 98, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.7 }, cg);
      t2(cg, 84, c.y + 32, c.t, '', { 'font-size': 16, 'font-weight': 700, fill: C.a });
      t2(cg, 84, c.y + 60, c.d1, '', { 'font-size': 14.5, fill: C.ink });
      t2(cg, 84, c.y + 84, c.d2, '', { 'font-size': 14, fill: C.muted });
      return cg;
    });

    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 134, '本論文の狙い', '', { 'font-size': 19, 'font-weight': 700, fill: C.b });
    t2(p1, PX, 178, '貪欲法（CART）の最適化の', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 206, '難しさと切り離し、', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 234, '大域最適な ERM 木を解析。', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 290, '決定木という表現クラスが', '', { 'font-size': 15, fill: C.muted });
    t2(p1, PX, 316, '持つ統計的能力を', '', { 'font-size': 15, fill: C.muted });
    t2(p1, PX, 342, '確率設計のもとで解明する。', '', { 'font-size': 15, fill: C.muted });
    t2(g1, 940, 518, '模式図（論文 1 節の問題提起）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: Non-dyadic ERM tree & sharp oracle inequalities =====
    var g2 = S.g[1];
    // Left top: Non-dyadic partition box on [0,1]^2
    t2(g2, 60, 82, '任意のデータ点で分割する非二進 ERM 木（|P_L^X| ≤ (dn)^L）', '', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    el('rect', { x: 60, y: 100, width: 250, height: 210, rx: 10, fill: '#F8FAFF', stroke: C.b, 'stroke-width': 2 }, g2);
    // Deterministic scatter points inside [60..310, 100..310]
    var rand = H.rng(2603);
    for (var i = 0; i < 28; i++) {
      var px = 74 + rand() * 222, py = 114 + rand() * 182;
      el('circle', { cx: px.toFixed(1), cy: py.toFixed(1), r: 3.5, fill: '#94A3B8' }, g2);
    }
    // Animated non-dyadic split lines (not at midpoints!)
    S.sp1 = el('line', { x1: 152, y1: 100, x2: 152, y2: 310, stroke: C.b, 'stroke-width': 2.4 }, g2);
    S.sp2 = el('line', { x1: 152, y1: 238, x2: 310, y2: 238, stroke: C.b, 'stroke-width': 2.2 }, g2);
    S.sp3 = el('line', { x1: 60, y1: 162, x2: 152, y2: 162, stroke: C.b, 'stroke-width': 2.2 }, g2);
    S.sp4 = el('line', { x1: 254, y1: 100, x2: 254, y2: 238, stroke: C.b, 'stroke-width': 2.0 }, g2);
    // Highlight non-midpoint note
    S.spLab = el('g', {}, g2);
    el('rect', { x: 326, y: 100, width: 284, height: 210, rx: 10, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 1.5 }, S.spLab);
    t2(S.spLab, 346, 134, '経験局所化 Rademacher 複雑度', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    t2(S.spLab, 346, 166, '・標本条件づけで (dn)^L 個の', '', { 'font-size': 14.5, fill: C.ink });
    t2(S.spLab, 362, 190, 'L 次元ユークリッド球に帰着', '', { 'font-size': 14.5, fill: C.ink });
    t2(S.spLab, 346, 224, '・Bousquet 不等式＋ピーリングで', '', { 'font-size': 14.5, fill: C.ink });
    t2(S.spLab, 362, 248, '自己正規化一様集中を導出', '', { 'font-size': 14.5, fill: C.ink });
    t2(S.spLab, 346, 286, '深さ・最小葉サイズを仮定しない', '', { 'font-size': 14, 'font-weight': 650, fill: C.b });

    // Bottom: Oracle inequality card
    S.s2eq = el('g', {}, g2);
    el('rect', { x: 60, y: 332, width: 550, height: 142, rx: 12, fill: '#16202E' }, S.s2eq);
    t2(S.s2eq, 86, 366, 'シャープなオラクル不等式（Thm 3.1・3.8・Rem 3.3）', '', { 'font-size': 15, 'font-weight': 700, fill: '#93C5FD' });
    t2(S.s2eq, 86, 404, '回帰：√E_reg(f̂_L) ≤ √E_reg,L ＋ C √((L log(nd) + u) / n)', '', { 'font-size': 16.5, 'font-weight': 650, fill: '#FFFFFF' });
    t2(S.s2eq, 86, 438, '分類：推定誤差項は ((L log(nd) + u) / n)^((1+ρ)/(2+ρ))', '', { 'font-size': 15.5, fill: '#CBD5E1' });
    t2(S.s2eq, 86, 462, '未知分割の探索コストは既知最適分割に対して log(nd) 因子のみ', '', { 'font-size': 14, fill: '#94A3B8' });

    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 128, '解釈性との両立', '', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    t2(p2, PX, 168, '葉数 ' + m('L') + ' を小さく固定しても、', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 196, '最良 ' + m('L') + ' 葉木との差は', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 224, '推定誤差 n^(−1/2) のみ。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 282, '分類では罰則指数 θ が', '', { 'font-size': 15, fill: C.muted });
    t2(p2, PX, 308, '未知のマージン ρ に依存。', '', { 'font-size': 15, fill: C.muted });
    t2(p2, PX, 338, '→ 実務で葉数制約形が', '', { 'font-size': 15, fill: C.b });
    t2(p2, PX, 364, '好まれる理論的理由にもなる。', '', { 'font-size': 15, fill: C.b });
    t2(g2, 940, 518, '模式図＋定理 3.1・3.8 の要旨', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: PSHAB space =====
    var g3 = S.g[2];
    t2(g3, 60, 82, 'PSHAB 空間：領域ごとに疎性・異方性・滑らかさが異なる関数族', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink });

    // Three regions inside [60..610, 104..346]
    S.s3r1 = el('g', {}, g3);
    el('rect', { x: 60, y: 104, width: 220, height: 242, rx: 10, fill: '#F8FAFF', stroke: C.b, 'stroke-width': 1.8 }, S.s3r1);
    t2(S.s3r1, 170, 140, '領域 G₁（滑らか）', '', { 'font-size': 16, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(S.s3r1, 170, 170, '有効特徴 S₁ = {x₁}', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    t2(S.s3r1, 170, 196, 'ノルム Λ₁ 小', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    el('rect', { x: 92, y: 222, width: 156, height: 96, rx: 6, fill: '#FFFFFF', stroke: '#93C5FD', 'stroke-width': 1.5 }, S.s3r1);
    el('line', { x1: 170, y1: 222, x2: 170, y2: 318, stroke: '#93C5FD', 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, S.s3r1);
    t2(S.s3r1, 170, 275, '粗い分割で十分', '', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });

    S.s3r2 = el('g', {}, g3);
    el('rect', { x: 296, y: 104, width: 314, height: 114, rx: 10, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 1.8 }, S.s3r2);
    t2(S.s3r2, 453, 134, '領域 G₂（異方性：α₂ ≪ α₅）', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    el('rect', { x: 326, y: 150, width: 254, height: 50, rx: 6, fill: '#FFFFFF', stroke: C.b, 'stroke-width': 1.4 }, S.s3r2);
    [162, 175, 188].forEach(function (yy) { el('line', { x1: 326, y1: yy, x2: 580, y2: yy, stroke: C.b, 'stroke-width': 1.2 }, S.s3r2); });
    el('line', { x1: 453, y1: 150, x2: 453, y2: 200, stroke: '#93C5FD', 'stroke-width': 1.2 }, S.s3r2);

    S.s3r3 = el('g', {}, g3);
    el('rect', { x: 296, y: 232, width: 314, height: 114, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, S.s3r3);
    t2(S.s3r3, 453, 262, '領域 G₃（別特徴 S₃・変動 Λ₃ 大）', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    el('rect', { x: 326, y: 278, width: 254, height: 50, rx: 6, fill: '#FFFFFF', stroke: C.a, 'stroke-width': 1.4 }, S.s3r3);
    [368, 410, 453, 496, 538].forEach(function (xx) { el('line', { x1: xx, y1: 278, x2: xx, y2: 328, stroke: C.a, 'stroke-width': 1.2 }, S.s3r3); });
    el('line', { x1: 326, y1: 303, x2: 580, y2: 303, stroke: C.a, 'stroke-width': 1.2 }, S.s3r3);

    // Bottom approximation formula
    S.s3bot = el('g', {}, g3);
    el('rect', { x: 60, y: 368, width: 550, height: 104, rx: 12, fill: '#16202E' }, S.s3bot);
    t2(S.s3bot, 86, 400, '最適な葉数配分による近似誤差上界（Thm 5.5・5.6、L ≥ 2B）', '', { 'font-size': 15, 'font-weight': 700, fill: '#93C5FD' });
    t2(S.s3bot, 86, 432, '回帰：E_reg,L ≲ ‖v₁‖ · L^(−2' + ABAR + '/s)　／　分類：L^(−(ρ+1)' + ABAR + '/s)', '', { 'font-size': 16, 'font-weight': 650, fill: '#FFFFFF' });
    t2(S.s3bot, 86, 456, '有効次元 s と調和平均 ' + ABAR + ' だけで決まり、周囲次元 d に依存しない', '', { 'font-size': 14, fill: '#CBD5E1' });

    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 128, '2 種類の自動適応', '', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 168, '1. 疎性と異方性：', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.ink });
    t2(p3, PX, 194, '少数の有効特徴 s と', '', { 'font-size': 15, fill: C.muted });
    t2(p3, PX, 218, '方向別の滑らかさへ適応。', '', { 'font-size': 15, fill: C.muted });
    t2(p3, PX, 266, '2. 空間的不均一性：', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.ink });
    t2(p3, PX, 292, '領域ごとに異なる構造へ', '', { 'font-size': 15, fill: C.muted });
    t2(p3, PX, 316, '葉を重点配分できる。', '', { 'font-size': 15, fill: C.muted });
    t2(p3, PX, 370, 'カーネル法との差を', '', { 'font-size': 15, fill: C.b });
    t2(p3, PX, 396, '理論的に説明する。', '', { 'font-size': 15, fill: C.b });
    t2(g3, 940, 518, '模式図（論文 4 節・5 節）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Exact theorem convergence exponents comparison =====
    var g4 = S.g[3];
    t2(g4, 60, 82, '収束率指数 γ（n^(−γ)、大きいほど速い）の定理公式による比較', '', { 'font-size': 16.5, 'font-weight': 700, fill: C.ink });
    t2(g4, 60, 108, '例示パラメータ：d = 20, s = 2, ' + ABAR + ' = 0.5, ρ = 1, m = 4', '', { 'font-size': 14.5, fill: C.muted });

    // Exact values from formulas:
    // 1. ERM regression (sub-Gaussian / L^{psi_beta}): 2*0.5 / (2 + 1) = 1/3 = 0.333
    // 2. ERM classification (rho=1): 2*0.5 / (2 + 1.5) = 1/3.5 = 0.286
    // 3. ERM regression (heavy-tail L^m, m=4): 2*(1-0.5)*0.5 / 3 = 1/6 = 0.167
    // 4. Classical full-dim (d=20): 2*0.5 / (20 + 1) = 1/21 = 0.048
    var bars4 = [
      { y: 146, label: 'ERM 回帰木（PSHAB・サブガウス）', sub: '2' + ABAR + '/(s+2' + ABAR + ')  [ミニマックス最適]', val: 0.333, w: 460, col: C.b, bg: '#E7EEFC' },
      { y: 230, label: 'ERM 分類木（PSHAB・ρ = 1）', sub: '(1+ρ)' + ABAR + '/(s+(2+ρ)' + ABAR + ')  [ミニマックス最適]', val: 0.286, w: 394, col: C.b, bg: '#E7EEFC' },
      { y: 314, label: 'ERM 回帰木（重い裾 L^m, m = 4）', sub: '2(1−2/m)' + ABAR + '/(s+2' + ABAR + ')  [分散増大で劣化]', val: 0.167, w: 230, col: C.a, bg: '#FCEBDF' },
      { y: 398, label: '古典的全次元回帰（非適応・d = 20）', sub: '2' + ABAR + '/(d+2' + ABAR + ')  [次元の呪い]', val: 0.048, w: 66, col: C.a, bg: '#FCEBDF' }
    ];
    S.b4rects = [];
    S.b4txts = [];
    bars4.forEach(function (b, idx) {
      t2(g4, 60, b.y, b.label, '', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
      t2(g4, 60, b.y + 20, b.sub, '', { 'font-size': 13.5, fill: C.muted });
      el('rect', { x: 60, y: b.y + 28, width: 540, height: 30, rx: 7, fill: b.bg }, g4);
      var r = el('rect', { x: 60, y: b.y + 28, width: 0, height: 30, rx: 7, fill: b.col }, g4);
      var inside = b.w > 120;
      var tx = t2(g4, inside ? 60 + b.w - 12 : 60 + b.w + 12, b.y + 49, 'γ = ' + b.val.toFixed(3), '', {
        'font-size': 15, 'font-weight': 700, fill: inside ? '#FFFFFF' : b.col, 'text-anchor': inside ? 'end' : 'start'
      });
      S.b4rects.push({ r: r, w: b.w, t0: 24.8 + idx * 0.7 });
      S.b4txts.push({ g: tx, t0: 25.4 + idx * 0.7 });
    });

    var p4 = S.p4 = el('g', {}, g4);
    t2(p4, PX, 146, '見えてきた強みと限界', '', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    t2(p4, PX, 188, '・サブガウス・L^ψβ では', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 214, '  d に依存せず最適率を達成。', '', { 'font-size': 15, fill: C.b });
    t2(p4, PX, 260, '・重い裾 L^m（m > 2）では', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 286, '  初の明示的収束率を証明。', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 332, '・ただし葉の単純平均が', '', { 'font-size': 15, fill: C.a });
    t2(p4, PX, 358, '  外れ値で分散を増大させ、', '', { 'font-size': 15, fill: C.a });
    t2(p4, PX, 384, '  最適率に届かない限界も特定。', '', { 'font-size': 15, fill: C.a });
    t2(g4, 940, 518, '定理 6.1・6.14・Remark 6.9・8.6 の公式から作図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: Takeaway + Title card =====
    var g5 = S.g[4];
    var badges = [
      { x: 60, w: 266, t1: 'オラクル不等式', t2: '葉数 L で解釈性と精度を定式化' },
      { x: 347, w: 266, t1: 'PSHAB 空間', t2: '高次元回帰・分類で最適適応' },
      { x: 634, w: 266, t1: '重い裾ノイズ', t2: 'L^m 収束率と葉平均の限界' }
    ];
    badges.forEach(function (b) {
      el('rect', { x: b.x, y: 44, width: b.w, height: 68, rx: 12, fill: C.bsoft }, g5);
      t2(g5, b.x + b.w / 2, 72, b.t1, '', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
      t2(g5, b.x + b.w / 2, 98, b.t2, '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 170, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g5).textContent = 'ARXIV:2603.05340 · 2026';
    el('text', { x: 480, y: 226, 'font-size': 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'On the Statistical Optimality';
    el('text', { x: 480, y: 266, 'font-size': 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'of Optimal Decision Trees';
    t2(g5, 480, 312, '最適決定木の統計的最適性について', '', { 'font-size': 19, fill: C.muted, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 364, 'font-size': 18, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Zineng Xu, Subhro Ghosh*, Yan Shuo Tan*（National University of Singapore）';
    el('text', { x: 480, y: 410, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'arxiv.org/abs/2603.05340';
    t2(g5, 480, 470, '非公式の解説（著者によるものではありません）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });

    // Scene 1
    S.s1cards.forEach(function (cg, i) { cg.setAttribute('opacity', i === 0 ? 1 : seg(t, 0.4 + (i - 1) * 0.9, 1.1 + (i - 1) * 0.9)); });
    S.p1.setAttribute('opacity', seg(t, 1.8, 2.6));

    // Scene 2
    S.sp1.setAttribute('opacity', seg(t, 8.6, 9.2));
    S.sp2.setAttribute('opacity', seg(t, 9.2, 9.8));
    S.sp3.setAttribute('opacity', seg(t, 9.8, 10.4));
    S.sp4.setAttribute('opacity', seg(t, 10.4, 11.0));
    S.spLab.setAttribute('opacity', seg(t, 9.4, 10.4));
    S.s2eq.setAttribute('opacity', seg(t, 11.0, 12.0));
    S.p2.setAttribute('opacity', seg(t, 11.4, 12.4));

    // Scene 3
    S.s3r1.setAttribute('opacity', seg(t, 16.5, 17.3));
    S.s3r2.setAttribute('opacity', seg(t, 17.4, 18.2));
    S.s3r3.setAttribute('opacity', seg(t, 18.3, 19.1));
    S.s3bot.setAttribute('opacity', seg(t, 19.3, 20.2));
    S.p3.setAttribute('opacity', seg(t, 18.4, 19.4));

    // Scene 4
    S.b4rects.forEach(function (b) {
      b.r.setAttribute('width', (b.w * ease(seg(t, b.t0, b.t0 + 1.1))).toFixed(1));
    });
    S.b4txts.forEach(function (tx) { tx.g.setAttribute('opacity', seg(t, tx.t0, tx.t0 + 0.5)); });
    S.p4.setAttribute('opacity', seg(t, 27.0, 28.0));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 29 });
})();
