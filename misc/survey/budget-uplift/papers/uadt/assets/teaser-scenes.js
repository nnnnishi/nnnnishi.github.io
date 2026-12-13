// =====================================================================
// teaser-scenes.js — Shi et al. (arXiv 2026, UADT), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1 is a schematic contrasting observed return (RTG) vs uplift (UTG).
// Scene 2 is a schematic showing SCU counterfactual subtraction and UTG accumulation.
// Scene 3 is a schematic showing multi-objective DT training and coarse-to-fine lambda_c search.
// Scene 4 uses the exact numbers printed in Table 1 (arXiv v1) across all 4 datasets.
// Colours: orange = observed return / inherent value (RTG, SACO) and cost weight lambda_c;
//          blue   = incremental uplift (UTG) and the proposed method UADT.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '従来の逐次手法は<span class="A">観測収益（RTG）</span>を条件にするため、施策なしでも収益が高いユーザーに予算が偏りやすい。', en: '' },
    { ja: '<span class="B">UADT</span> は非介入時の潜在収益を差し引き、増分だけを未来へ足し上げた <span class="B">UTG</span> を条件に使う。', en: '' },
    { ja: '二重頑健アップリフト、コスト制御、Critic 誘導で方策を学び、推論時は粗密探索で予算に合う <span class="A">λc</span> を選ぶ。', en: '' },
    { ja: '公開 2 種・合成・実務の 4 データセットすべてで、<span class="B">UADT</span> は相対収益と ROI で比較 13 手法を上回った。', en: '' },
    { ja: '非介入との差を累積した UTG とコスト制御で、観察ログから予算制約つき逐次方策を学ぶ。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 690;   // right-hand explanation column

  function txt(g, x, y, s, a) { var e = el('text', Object.assign({ x: x, y: y }, a || {}), g); e.innerHTML = s; return e; }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function SUB(c) { return '<tspan font-size="70%" baseline-shift="sub">' + c + '</tspan>'; }
  function SUP(c) { return '<tspan font-size="70%" baseline-shift="super">' + c + '</tspan>'; }
  function T(g, x, y, s, a) { return t2(g, x, y, s, '', a); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: RTG conflates inherent value with uplift (schematic) =====
    var g1 = S.g[0];
    T(g1, 66, 58, '観測収益に含まれる 2 つの成分（模式図）', { 'font-size': 18, 'font-weight': 600, fill: C.ink });
    var BASE1 = 420;
    el('line', { x1: 80, x2: 610, y1: BASE1, y2: BASE1, stroke: C.ink, 'stroke-width': 1.8 }, g1);
    // User A: inherent 220, uplift 36 -> total 256
    // User B: inherent 70, uplift 125 -> total 195
    S.s1 = {
      aBase: el('rect', { x: 150, y: BASE1, width: 100, height: 0, rx: 4, fill: C.a, opacity: 0.85 }, g1),
      aUp:   el('rect', { x: 150, y: BASE1, width: 100, height: 0, rx: 4, fill: C.b }, g1),
      bBase: el('rect', { x: 390, y: BASE1, width: 100, height: 0, rx: 4, fill: C.a, opacity: 0.85 }, g1),
      bUp:   el('rect', { x: 390, y: BASE1, width: 100, height: 0, rx: 4, fill: C.b }, g1),
      aTag:  T(g1, 200, 148, 'RTG が高く見える', { 'font-size': 16, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' }),
      bTag:  T(g1, 440, 208, '増分は B のほうが大きい', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' })
    };
    T(g1, 200, BASE1 + 30, 'ユーザー A', { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    T(g1, 200, BASE1 + 52, '固有価値が大・増分が小', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g1, 440, BASE1 + 30, 'ユーザー B', { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    T(g1, 440, BASE1 + 52, '固有価値が小・増分が大', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    // legend
    el('rect', { x: 96, y: 92, width: 16, height: 14, rx: 3, fill: C.a, opacity: 0.85 }, g1);
    T(g1, 120, 104, '固有価値（非介入でも発生）', { 'font-size': 15, fill: C.ink });
    el('rect', { x: 356, y: 92, width: 16, height: 14, rx: 3, fill: C.b }, g1);
    T(g1, 380, 104, '施策による増分（アップリフト）', { 'font-size': 15, fill: C.ink });
    var p1 = S.p1 = el('g', {}, g1);
    T(p1, PX, 120, '従来の Decision Transformer 系は', { 'font-size': 16, fill: C.ink });
    T(p1, PX, 146, '観測収益の累積（RTG）を', { 'font-size': 16, fill: C.a, 'font-weight': 600 });
    T(p1, PX, 172, '条件信号に使う。', { 'font-size': 16, fill: C.ink });
    T(p1, PX, 224, 'すると固有価値の高い', { 'font-size': 16, fill: C.ink });
    T(p1, PX, 250, 'ユーザー A を選びやすく、', { 'font-size': 16, fill: C.a });
    T(p1, PX, 276, '施策で本当に伸びる', { 'font-size': 16, fill: C.ink });
    T(p1, PX, 302, 'ユーザー B を見逃しやすい。', { 'font-size': 16, fill: C.b, 'font-weight': 600 });
    T(p1, PX, 354, 'さらに観察ログには過去方策の', { 'font-size': 15, fill: C.muted });
    T(p1, PX, 378, '選択バイアスも含まれる。', { 'font-size': 15, fill: C.muted });
    T(g1, 940, 520, '模式図（棒の高さは解説者が置いた概念図）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 2: SCU subtracts no-intervention baseline & accumulates UTG =====
    var g2 = S.g[1];
    T(g2, 66, 58, 'SCU で非介入の収益を差し引き、UTG を作る（模式図）', { 'font-size': 18, 'font-weight': 600, fill: C.ink });
    var steps = [
      { label: '時点 1', obs: 130, base: 70, up: 60 },
      { label: '時点 2', obs: 115, base: 75, up: 40 },
      { label: '時点 3', obs: 140, base: 85, up: 55 }
    ];
    var BASE2 = 310;
    el('line', { x1: 76, x2: 616, y1: BASE2, y2: BASE2, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    S.s2 = steps.map(function (st, i) {
      var cx = 166 + i * 170;
      var obsR = el('rect', { x: cx - 44, y: BASE2 - st.obs, width: 88, height: st.obs, rx: 4, fill: C.panel, stroke: C.hair, 'stroke-width': 1.5 }, g2);
      var baseR = el('rect', { x: cx - 44, y: BASE2 - st.base, width: 88, height: st.base, rx: 4, fill: C.a, opacity: 0.7 }, g2);
      var upR = el('rect', { x: cx - 44, y: BASE2 - st.obs, width: 88, height: st.up, rx: 4, fill: C.b }, g2);
      T(g2, cx, BASE2 + 24, st.label, { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      var upLab = txt(g2, cx, BASE2 - st.obs - 10, m('r̃') + SUB(String(i + 1)), { 'font-size': 16, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
      // UTG box below
      var utgG = el('g', {}, g2);
      el('rect', { x: cx - 64, y: 374, width: 128, height: 64, rx: 8, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, utgG);
      var formula = i === 0 ? m('r̃') + SUB('1') + ' + ' + m('r̃') + SUB('2') + ' + ' + m('r̃') + SUB('3')
                  : i === 1 ? m('r̃') + SUB('2') + ' + ' + m('r̃') + SUB('3')
                  : m('r̃') + SUB('3');
      txt(utgG, cx, 400, 'UTG' + SUB(String(i + 1)), { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
      txt(utgG, cx, 424, '= ' + formula, { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
      el('line', { x1: cx, y1: BASE2 + 34, x2: cx, y2: 370, stroke: C.b, 'stroke-width': 1.4, 'stroke-dasharray': '4 3' }, utgG);
      return { obsR: obsR, baseR: baseR, upR: upR, upLab: upLab, utgG: utgG, t0: 8.8 + i * 0.9 };
    });
    var p2 = S.p2 = el('g', {}, g2);
    txt(p2, PX, 120, m('r̃') + SUB('t') + ' = ' + m('Ỹ') + '(' + m('a') + SUB('t') + ') − ' + m('Ỹ') + '(0)', { 'font-size': 20, 'font-weight': 600, fill: C.ink });
    T(p2, PX, 166, 'SCU モデルが履歴から非介入時の', { 'font-size': 16, fill: C.ink });
    T(p2, PX, 192, '潜在収益と傾向スコアを推定する。', { 'font-size': 16, fill: C.ink });
    T(p2, PX, 244, '非介入との差を現在から末尾まで', { 'font-size': 16, fill: C.b, 'font-weight': 600 });
    T(p2, PX, 270, '足し上げた UTG が条件信号になる。', { 'font-size': 16, fill: C.b, 'font-weight': 600 });
    txt(p2, PX, 326, 'UTG' + SUB('t+1') + ' = UTG' + SUB('t') + ' − ' + m('r̃') + SUB('t'), { 'font-size': 17, fill: C.ink });
    T(p2, PX, 360, '固有価値を除いた長期の増分価値を', { 'font-size': 15, fill: C.muted });
    T(p2, PX, 384, '方策学習の目標に据える。', { 'font-size': 15, fill: C.muted });
    T(g2, 940, 520, '模式図（論文の UTG 定義から解説者が作成）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 3: Multi-objective policy learning + lambda_c sweep =====
    var g3 = S.g[2];
    T(g3, 66, 56, '4 つの損失で学び、推論時は粗密探索で λc を決める', { 'font-size': 18, 'font-weight': 600, fill: C.ink });
    // Lambda slider
    var LX0 = 110, LX1 = 560, LY = 104;
    el('line', { x1: LX0, x2: LX1, y1: LY, y2: LY, stroke: C.hair, 'stroke-width': 6, 'stroke-linecap': 'round' }, g3);
    T(g3, LX0, LY + 28, 'λc = 0（収益重視）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, LX1, LY + 28, 'λc = 1（コスト重視）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.knob3 = el('circle', { cx: LX0, cy: LY, r: 11, fill: C.a }, g3);
    S.lamTxt3 = txt(g3, LX0, LY - 18, m('λ') + SUB('c') + ' = 0.00', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    // DT central box
    el('rect', { x: 110, y: 162, width: 450, height: 64, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, g3);
    T(g3, 335, 189, 'UADT 方策（Decision Transformer）', { 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    txt(g3, 335, 214, '入力: 特徴 ' + m('z') + ' ⊕ UTG ⊕ ' + m('λ') + SUB('c') + '  →  行動分布 ' + m('π') + SUB('θ'), { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    // 4 loss cards in 2x2 grid
    var ASOFT = '#FCEBDF';
    var losses = [
      { title: '行動予測損失', sub: '過去分布からの逸脱を抑制', col: C.ink, bg: C.panel },
      { title: '二重頑健アップリフト', sub: '観察ログの選択バイアスを補正', col: C.b, bg: C.bsoft },
      { title: 'コスト考慮損失 λc', sub: '一様分布から引き直し多予算対応', col: C.a, bg: ASOFT },
      { title: 'Critic 誘導損失', sub: '固定 Critic で長期価値を誘導', col: C.b, bg: C.bsoft }
    ];
    S.loss3 = losses.map(function (ls, i) {
      var col = i % 2, row = Math.floor(i / 2);
      var x = 100 + col * 242, y = 256 + row * 94;
      var g = el('g', {}, g3);
      el('rect', { x: x, y: y, width: 228, height: 76, rx: 10, fill: ls.bg, stroke: ls.col, 'stroke-width': 1.6 }, g);
      T(g, x + 114, y + 31, ls.title, { 'font-size': 15, 'font-weight': 650, fill: ls.col, 'text-anchor': 'middle' });
      T(g, x + 114, y + 56, ls.sub, { 'font-size': 13.5, fill: C.ink, 'text-anchor': 'middle' });
      return { g: g, t0: 16.8 + i * 0.9 };
    });
    // Coarse-to-fine search bar at bottom
    S.grid3 = el('g', {}, g3);
    el('rect', { x: 100, y: 454, width: 470, height: 42, rx: 8, fill: ASOFT, stroke: C.a, 'stroke-width': 1.5 }, S.grid3);
    txt(S.grid3, 335, 480, '推論時: 刻み 0.1 → 0.02 の粗密探索で ' + m('C') + '(' + m('λ') + SUB('c') + ') ≤ ' + m('B') + ' の最良値を選択', { 'font-size': 14.5, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    var p3 = S.p3 = el('g', {}, g3);
    T(p3, PX, 118, '1 つのモデルで学習時に', { 'font-size': 16, fill: C.ink });
    txt(p3, PX, 144, m('λ') + SUB('c') + ' ~ Uniform(0, 1) を入力。', { 'font-size': 16, fill: C.a, 'font-weight': 600 });
    T(p3, PX, 196, '二重頑健損失と Critic 誘導で、', { 'font-size': 16, fill: C.b, 'font-weight': 600 });
    T(p3, PX, 222, '観察データでも長期の増分を', { 'font-size': 16, fill: C.ink });
    T(p3, PX, 248, '狙う方策を安定して学ぶ。', { 'font-size': 16, fill: C.ink });
    T(p3, PX, 304, '推論時は学習データの分位点', { 'font-size': 15, fill: C.muted });
    txt(p3, PX, 330, m('G') + SUB('0') + ' で UTG を初期化し、', { 'font-size': 15, fill: C.muted });
    T(p3, PX, 356, '予算 B に合う λc* を探索する。', { 'font-size': 15, fill: C.muted });
    T(g3, 940, 520, '模式図（論文の手法と付録のアルゴリズムから作成）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 4: Table 1 (arXiv v1), Rel. Rev. across 4 datasets =====
    var g4 = S.g[3];
    T(g4, 48, 56, '相対収益増 Rel. Rev.（Causal Forest 基準、9 予算比平均）', { 'font-size': 18, 'font-weight': 600, fill: C.ink });
    var dsets = [
      { name: 'CRITEO-UPLIFT v2', uadt: 9.55, saco: 5.89, roi: '1.1595' },
      { name: 'Hillstrom',        uadt: 6.97, saco: 0.93, roi: '1.1848' },
      { name: 'Synthetic',        uadt: 8.06, saco: 5.15, roi: '1.1908' },
      { name: 'Industrial',       uadt: 7.59, saco: 4.15, roi: '1.1806' }
    ];
    var X0 = 200, SC = 40, Y0 = 132, DY = 88;
    [0, 2, 4, 6, 8, 10].forEach(function (v) {
      el('line', { x1: X0 + v * SC, x2: X0 + v * SC, y1: Y0 - 24, y2: Y0 + DY * 3 + 44, stroke: C.hair }, g4);
      el('text', { x: X0 + v * SC, y: Y0 + DY * 3 + 66, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g4).textContent = '+' + v + '%';
    });
    // legend
    el('rect', { x: 200, y: 78, width: 16, height: 14, rx: 3, fill: C.b }, g4);
    T(g4, 224, 90, 'UADT（提案）', { 'font-size': 15, 'font-weight': 600, fill: C.ink });
    el('rect', { x: 356, y: 78, width: 16, height: 14, rx: 3, fill: C.a, opacity: 0.85 }, g4);
    T(g4, 380, 90, 'SACO（2 番目、RTG ベース）', { 'font-size': 15, fill: C.ink });

    S.rows4 = dsets.map(function (d, i) {
      var y = Y0 + DY * i;
      T(g4, X0 - 14, y + 18, d.name, { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'end' });
      var bU = el('rect', { x: X0, y: y - 10, width: 0, height: 22, rx: 3, fill: C.b }, g4);
      var vU = el('text', { x: X0 + d.uadt * SC + 8, y: y + 6, 'font-size': 15, 'font-weight': 650, fill: C.b }, g4);
      vU.textContent = '+' + d.uadt.toFixed(2) + '%';
      var bS = el('rect', { x: X0, y: y + 18, width: 0, height: 22, rx: 3, fill: C.a, opacity: 0.85 }, g4);
      var vS = el('text', { x: X0 + d.saco * SC + 8, y: y + 34, 'font-size': 15, fill: C.a }, g4);
      vS.textContent = '+' + d.saco.toFixed(2) + '%';
      return { bU: bU, vU: vU, wU: d.uadt * SC, bS: bS, vS: vS, wS: d.saco * SC, t0: 25 + i * 0.7 };
    });

    var p4 = S.p4 = el('g', {}, g4);
    T(p4, PX, 118, '4 データセットすべてで首位', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    txt(p4, PX, 162, '+6.97〜9.55%', { 'font-size': 28, 'font-weight': 650, fill: C.b });
    T(p4, PX, 192, 'UADT の平均相対収益増', { 'font-size': 15, fill: C.ink });
    txt(p4, PX, 244, 'ROI 1.16〜1.19', { 'font-size': 24, 'font-weight': 650, fill: C.b });
    T(p4, PX, 272, '全データセットで比較 13 手法中 1 位', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 326, 'BARate: 0.9914〜0.9991', { 'font-size': 15, fill: C.ink });
    T(p4, PX, 368, 'SCU のみ（逐次方策なし）にすると', { 'font-size': 14.5, fill: C.muted });
    T(p4, PX, 392, '相対収益が 7.06〜10.16% 低下', { 'font-size': 14.5, fill: C.a, 'font-weight': 600 });
    T(g4, 940, 520, '論文 Table 1・Table 2（arXiv v1）の数値から作図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 5: title card =====
    var g5 = S.g[4];
    el('text', { x: 480, y: 130, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g5).textContent = 'arXiv · 2026';
    el('text', { x: 480, y: 194, 'font-size': 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'UADT: Uplift-Aware Decision Transformer for';
    el('text', { x: 480, y: 236, 'font-size': 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Budget-Constrained Sequential Marketing Incentive Allocation';
    T(g5, 480, 286, '予算制約つき逐次インセンティブ配分のためのアップリフト考慮 Decision Transformer', { 'font-size': 17, fill: C.muted, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 344, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Zixing Shi · Yilei Zhao · Hua Wei · Shijiao Yu · Peng Li · Tianzhu Wei · Junjun Zhang';
    el('text', { x: 480, y: 396, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'arxiv.org/abs/2612.05359';
    T(g5, 480, 456, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
    // scene 1: inherent bars grow, then uplift bars stack on top
    var BASE1 = 420;
    var kb = seg(t, 0.8, 2.0), ku = seg(t, 2.4, 3.6);
    var aBH = 220 * kb, aUH = 36 * ku, bBH = 70 * kb, bUH = 125 * ku;
    S.s1.aBase.setAttribute('height', aBH); S.s1.aBase.setAttribute('y', BASE1 - aBH);
    S.s1.aUp.setAttribute('height', aUH);   S.s1.aUp.setAttribute('y', BASE1 - aBH - aUH);
    S.s1.bBase.setAttribute('height', bBH); S.s1.bBase.setAttribute('y', BASE1 - bBH);
    S.s1.bUp.setAttribute('height', bUH);   S.s1.bUp.setAttribute('y', BASE1 - bBH - bUH);
    S.s1.aTag.setAttribute('opacity', seg(t, 3.8, 4.5));
    S.s1.bTag.setAttribute('opacity', seg(t, 4.4, 5.1));
    S.p1.setAttribute('opacity', seg(t, 3.2, 4.0));

    // scene 2: steps appear, baseline fades slightly to emphasize uplift, UTG boxes appear
    S.s2.forEach(function (o) {
      var k = seg(t, o.t0, o.t0 + 0.6);
      o.obsR.setAttribute('opacity', k);
      o.upR.setAttribute('opacity', k);
      o.upLab.setAttribute('opacity', k);
      var fadeBase = 1 - 0.55 * seg(t, 11.4, 12.2);
      o.baseR.setAttribute('opacity', 0.75 * k * fadeBase);
      o.utgG.setAttribute('opacity', seg(t, o.t0 + 2.6, o.t0 + 3.2));
    });
    S.p2.setAttribute('opacity', seg(t, 9.2, 10.0));

    // scene 3: lambda sweeps, 4 loss cards appear, coarse-to-fine bar appears
    var lam = seg(t, 16.8, 21.8);
    var kx = 110 + lam * 450;
    S.knob3.setAttribute('cx', kx);
    S.lamTxt3.setAttribute('x', kx);
    S.lamTxt3.innerHTML = m('λ') + SUB('c') + ' = ' + lam.toFixed(2);
    S.loss3.forEach(function (o) {
      o.g.setAttribute('opacity', seg(t, o.t0, o.t0 + 0.6));
    });
    S.grid3.setAttribute('opacity', seg(t, 20.6, 21.4));
    S.p3.setAttribute('opacity', seg(t, 16.6, 17.4));

    // scene 4: paired bars grow in order
    S.rows4.forEach(function (o) {
      var k = seg(t, o.t0, o.t0 + 0.7);
      o.bU.setAttribute('width', o.wU * k);
      o.bS.setAttribute('width', o.wS * k);
      var tv = seg(t, o.t0 + 0.4, o.t0 + 0.9);
      o.vU.setAttribute('opacity', tv);
      o.vS.setAttribute('opacity', tv);
    });
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
