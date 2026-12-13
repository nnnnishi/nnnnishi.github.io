// =====================================================================
// teaser-scenes.js — Lin, Duan & Huang, Learning From Social Interactions:
// Personalized Pricing and Buyer Manipulation (IEEE TMC 2024; arXiv 2603.26631).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–3 are schematics (labelled 模式図). Scene 4 displays exact reported numbers
// from Propositions 6–7 (2-buyer theory) and Sec. 9.2 (SNAP Facebook subnetwork experiment).
// Scene 5 shows the takeaway and title card.
// Colours: orange = buyers' strategic manipulation, mutual externality dilemma, awareness revenue loss;
//          blue   = seller's strategic learning, mixed pricing (SLP), revenue gain & transparent consent.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var ASOFT = '#FCEBDF';
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '売り手は SNS の交流頻度から買い手間の選好相関を学び、先行客の購買結果と合わせて後続客に個別価格を提示する。', en: '' },
    { ja: '高選好の買い手同士は高値を避けようと<span class="A">交流を減らして操作する</span>が、互いの交流損失で利得が悪化しうる。', en: '' },
    { ja: '売り手は操作を織り込んで学習し、選好差が大きい領域では<span class="B">個別価格と一律価格を確率的に混ぜて</span>対抗する。', en: '' },
    { ja: '2 買い手理論では無学習比で<span class="B">最大 +25%</span>、開示損失は<span class="A">最大 8.3%</span> にとどまり、Facebook 実データでも <span class="B">+33.46%〜41.37%</span> を得た。', en: '' },
    { ja: '操作による減収は限定的であり、データ利用を明示するインフォームド・コンセントが売り手にも合理的になる。', en: '' }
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

    // ===== scene 1: homophily learning & 2-stage game =====
    var g1 = S.g[0];
    // Stage I box
    el('rect', { x: 65, y: 115, width: 220, height: 155, rx: 12, fill: C.panel, stroke: C.hair, 'stroke-width': 1.8 }, g1);
    T(g1, 175, 146, 'Stage I：SNS 交流', { 'font-size': 16, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    el('circle', { cx: 120, cy: 206, r: 24, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, g1);
    T(g1, 120, 212, m('i'), { 'font-size': 17, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    el('circle', { cx: 230, cy: 206, r: 24, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, g1);
    T(g1, 230, 212, m('j'), { 'font-size': 17, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    S.l1_edge = el('line', { x1: 146, y1: 206, x2: 204, y2: 206, stroke: C.b, 'stroke-width': 3.5 }, g1);
    T(g1, 175, 254, m('x̂') + ' = min{' + sub('x', 'ij') + ', ' + sub('x', 'ji') + '}', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });

    // Arrow Stage I -> Stage II
    var s1Mid = at(1.4, el('g', {}, g1));
    el('line', { x1: 290, y1: 192, x2: 334, y2: 192, stroke: C.b, 'stroke-width': 2.5 }, s1Mid);
    el('polygon', { points: '334,185 346,192 334,199', fill: C.b }, s1Mid);

    // Stage II box
    var s1St2 = at(1.8, el('g', {}, g1));
    el('rect', { x: 350, y: 115, width: 250, height: 155, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, s1St2);
    T(s1St2, 475, 146, 'Stage II：逐次販売', { 'font-size': 16, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    T(s1St2, 475, 184, '第 1 期：' + sub('p', '1') + ' = ' + sub('v', 'H') + ' で選好を観測', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    T(s1St2, 475, 218, '第 2 期：相関 ' + m('x̂') + ' + 購買 ' + sub('a', '1'), { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    T(s1St2, 475, 248, '→ 個別価格 ' + sub('p', '2') + ' を提示', { 'font-size': 15.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });

    // Double-layered info asymmetry strip
    var s1Bot = at(3.0, el('g', {}, g1));
    el('rect', { x: 65, y: 310, width: 535, height: 96, rx: 12, fill: '#FFFFFF', stroke: C.ink, 'stroke-width': 1.5 }, s1Bot);
    T(s1Bot, 332, 342, '二重の情報の非対称性', { 'font-size': 16, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    T(s1Bot, 332, 372, '① 個人の選好（' + sub('v', 'i') + ', ' + sub('v', 'j') + ' ∈ {' + sub('v', 'L') + ', ' + sub('v', 'H') + '}）  ② 買い手間の選好相関（同類選択）', { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'middle' });

    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 145, '同類選択（homophily）', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 186, '似た選好ほど活発に交流', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 222, '売り手の狙い', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(p1, PX, 254, '交流履歴と友人の購買から', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 282, '後続客の評価額を推定し', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 310, '個別価格で収益を上げる', { 'font-size': 15, fill: C.ink });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 2: high-preference manipulation & buyer dilemma =====
    var g2 = S.g[1];
    // High-preference pair cutting interaction
    el('rect', { x: 75, y: 105, width: 515, height: 155, rx: 12, fill: ASOFT, stroke: C.a, 'stroke-width': 2 }, g2);
    T(g2, 332, 136, '高選好の買い手ペア（' + sub('v', 'i') + ' = ' + sub('v', 'j') + ' = ' + sub('v', 'H') + '）のみ操作（Lemma 3）', { 'font-size': 15.5, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    el('circle', { cx: 185, cy: 196, r: 28, fill: C.a }, g2);
    T(g2, 185, 202, 'i (H)', { 'font-size': 15, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });
    el('circle', { cx: 480, cy: 196, r: 28, fill: C.a }, g2);
    T(g2, 480, 202, 'j (H)', { 'font-size': 15, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });

    S.l2_cut = el('line', { x1: 222, y1: 196, x2: 443, y2: 196, stroke: C.a, 'stroke-width': 3.5, 'stroke-dasharray': '8 6' }, g2);
    S.l2_x = T(g2, 332, 186, '確率 ρ* で x = 0（交流を控える）', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    T(g2, 332, 236, '異選好ペア（x̂ = 0）に見せかけて安値 vL を狙う', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });

    // Buyer payoff comparison bars (conceptual dilemma when l > 1/2)
    var s2Bar = at(10.6, el('g', {}, g2));
    T(s2Bar, 80, 304, '平均買い手利得（l ＞ 1/2 の中程度選好差、模式図）', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    el('rect', { x: 80, y: 326, width: 340, height: 34, rx: 7, fill: C.panel, stroke: C.ink, 'stroke-width': 1.4 }, s2Bar);
    T(s2Bar, 96, 349, '操作なし（秘密学習 ULP）', { 'font-size': 14.5, 'font-weight': 600, fill: C.ink });
    S.b2_st = el('rect', { x: 80, y: 376, width: 340, height: 34, rx: 7, fill: C.a }, s2Bar);
    T(s2Bar, 96, 399, '操作あり（戦略的学習 SLP）', { 'font-size': 14.5, 'font-weight': 650, fill: '#FFFFFF' });
    S.t2_drop = T(s2Bar, 395, 399, '← 利得が低下！', { 'font-size': 15, 'font-weight': 700, fill: C.a });

    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 145, '買い手のジレンマ', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    T(p2, PX, 198, 'Prop. 5', { 'font-size': 42, 'font-weight': 700, fill: C.a });
    T(p2, PX, 246, '双方とも単独操作を行い、', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 274, '互いに交流損失 l を与え合う', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 302, '負の外部性が発生', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(p2, PX, 348, 'l ＞ 1/2 の一部領域では', { 'font-size': 14.5, fill: C.muted });
    T(p2, PX, 374, '操作しない場合より損をする', { 'font-size': 14.5, fill: C.muted });
    T(g2, 940, 520, '模式図（Proposition 5）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 3: PBE 4 regions & seller's mixed pricing =====
    var g3 = S.g[2];
    T(g3, 75, 114, '2 買い手 PBE の 4 領域（Propositions 1–4、概念図）', { 'font-size': 16, 'font-weight': 700, fill: C.ink });

    // 4 stacked/grid regime boxes showing progression by preference gap
    var r1 = at(16.5, el('g', {}, g3));
    el('rect', { x: 75, y: 136, width: 245, height: 112, rx: 10, fill: C.panel, stroke: C.hair, 'stroke-width': 1.6 }, r1);
    T(r1, 197, 166, 'Region I（vL ≥ 2/3 vH）', { 'font-size': 15, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    T(r1, 197, 194, '操作なし（ρ* = 0）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(r1, 197, 222, '売り手：常に一律低価格 vL', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });

    var r2 = at(17.3, el('g', {}, g3));
    el('rect', { x: 340, y: 136, width: 255, height: 112, rx: 10, fill: '#FFFFFF', stroke: C.b, 'stroke-width': 1.6 }, r2);
    T(r2, 467, 166, 'Region II（小選好差）', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    T(r2, 467, 194, '操作なし（ρ* = 0）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(r2, 467, 222, '売り手：純粋な個別価格', { 'font-size': 14, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });

    var r3 = at(18.1, el('g', {}, g3));
    el('rect', { x: 75, y: 268, width: 245, height: 135, rx: 10, fill: ASOFT, stroke: C.a, 'stroke-width': 1.8 }, r3);
    T(r3, 197, 298, 'Region III（中選好差）', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    T(r3, 197, 326, '混合操作 ρ* ＞ 0', { 'font-size': 14.5, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(r3, 197, 354, '操作確率がまだ小さく', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(r3, 197, 380, '売り手は純粋個別価格を維持', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });

    var r4 = at(19.0, el('g', {}, g3));
    S.r4Box = el('rect', { x: 340, y: 268, width: 255, height: 135, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 2.6 }, r4);
    T(r4, 467, 298, 'Region IV（大選好差）', { 'font-size': 15.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    T(r4, 467, 328, '個別価格 ＋ 一律価格を混合', { 'font-size': 14.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    T(r4, 467, 356, 'Case 1：x̂*=1 で低一律 vL 混合', { 'font-size': 13.8, fill: C.ink, 'text-anchor': 'middle' });
    T(r4, 467, 382, 'Case 2：x̂*=0 で高一律 vH 混合', { 'font-size': 13.8, fill: C.ink, 'text-anchor': 'middle' });

    var p3 = at(17.5, el('g', {}, g3));
    T(p3, PX, 148, '売り手の対抗策', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p3, PX, 192, '① 操作を織り込んだ更新', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    T(p3, PX, 220, '信念整合性を保つ PBE を設計', { 'font-size': 14.5, fill: C.muted });
    T(p3, PX, 268, '② 一律価格との確率混合', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    T(p3, PX, 296, 'Case 1 では低選好客の逃失を抑制', { 'font-size': 14.5, fill: C.muted });
    T(p3, PX, 324, 'Case 2 では操作しても高値になり', { 'font-size': 14.5, fill: C.muted });
    T(p3, PX, 350, '買い手の操作動機そのものを弱める', { 'font-size': 14.5, fill: C.muted });
    T(g3, 940, 520, '模式図（Propositions 1–4）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 4: exact reported numbers (2-buyer theory + Facebook 100-node experiment) =====
    var g4 = S.g[3];
    T(g4, 80, 114, '無学習（NLP）に対する売り手収益の改善率（記載値のみ）', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    var ox4 = 115, oy4 = 405, h50 = 240; // 50% -> 240px
    el('line', { x1: ox4, y1: oy4, x2: 590, y2: oy4, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: ox4, y1: oy4, x2: ox4, y2: 145, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    [0, 25, 50].forEach(function (pct) {
      var y = oy4 - (pct / 50) * h50;
      if (pct > 0) el('line', { x1: ox4, y1: y, x2: 590, y2: y, stroke: C.hair, 'stroke-dasharray': '4 4' }, g4);
      T(g4, ox4 - 10, y + 5, '+' + pct + '%', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    });

    // Bar 1: 2-buyer SLP max +25%
    S.b4_2b = el('rect', { x: 155, y: oy4, width: 92, height: 0, rx: 6, fill: C.b }, g4);
    S.t4_2b = T(g4, 201, oy4 - (25 / 50) * h50 - 12, '最大 +25%', { 'font-size': 15.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    T(g4, 201, oy4 + 26, '2 買い手 SLP', { 'font-size': 14.5, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g4, 201, oy4 + 48, '（理論上限）', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });

    // Bar 2: Facebook SLP range 33.46% - 41.37% (base 33.46% solid + top to 41.37% soft blue)
    S.b4_fbLo = el('rect', { x: 305, y: oy4, width: 92, height: 0, rx: 6, fill: C.b }, g4);
    S.b4_fbHi = el('rect', { x: 305, y: oy4, width: 92, height: 0, rx: 4, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, g4);
    S.t4_fb = T(g4, 351, oy4 - (41.37 / 50) * h50 - 12, '+33.5〜41.4%', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    T(g4, 351, oy4 + 26, 'Facebook SLP', { 'font-size': 14.5, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(g4, 351, oy4 + 48, '（操作あり）', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });

    // Bar 3: Facebook ULP +48.5%
    S.b4_ulp = el('rect', { x: 455, y: oy4, width: 92, height: 0, rx: 6, fill: C.panel, stroke: C.ink, 'stroke-width': 1.8 }, g4);
    S.t4_ulp = T(g4, 501, oy4 - (48.5 / 50) * h50 - 12, '+48.5%', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    T(g4, 501, oy4 + 26, 'Facebook ULP', { 'font-size': 14.5, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g4, 501, oy4 + 48, '（秘密学習上限）', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });

    var p4 = at(26.0, el('g', {}, g4));
    T(p4, PX, 144, '開示による損失（vs ULP）', { 'font-size': 15.5, fill: C.muted });
    T(p4, PX, 196, '最大 8.3%', { 'font-size': 36, 'font-weight': 700, fill: C.a });
    T(p4, PX, 226, '2 買い手理論（1/12、Prop. 7）', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 270, 'Facebook 実験（9.2 節）', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    T(p4, PX, 300, '100 ノード・230 エッジ（次数 4.6）', { 'font-size': 14.5, fill: C.muted });
    T(p4, PX, 328, 'SLP 減収：4.80%〜10.13%', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(p4, PX, 356, 'l = 0.5, vL/vH = 1/2, 10,000 回', { 'font-size': 14, fill: C.muted });
    T(g4, 940, 520, '出典：論文 Propositions 6–7 および 9.2 節の記載値', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 5: takeaway + title card =====
    var g5 = S.g[4];
    el('rect', { x: 75, y: 38, width: 390, height: 78, rx: 12, fill: C.bsoft }, g5);
    T(g5, 270, 66, '2 買い手理論（Propositions 6–7）', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    T(g5, 270, 99, '無学習比 最大 +25% · 開示損失 ≤ 8.3%', { 'font-size': 17, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });

    el('rect', { x: 495, y: 38, width: 390, height: 78, rx: 12, fill: ASOFT }, g5);
    T(g5, 690, 66, '複数買い手の動的学習（Proposition 11）', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle' });
    T(g5, 690, 99, '既知高選好客は操作で収益増 0 になりうる', { 'font-size': 16.5, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });

    el('text', { x: 480, y: 174, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.2 }, g5).textContent = 'IEEE TRANS. MOBILE COMPUT. 2024 · ARXIV 2603.26631';
    el('text', { x: 480, y: 224, 'font-size': 28, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Learning From Social Interactions:';
    el('text', { x: 480, y: 262, 'font-size': 27, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Personalized Pricing and Buyer Manipulation';
    T(g5, 480, 310, 'ソーシャルな交流からの学習：個別価格と買い手による操作', { 'font-size': 17, fill: C.muted, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 358, 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Qinqi Lin · Lingjie Duan · Jianwei Huang';
    el('text', { x: 480, y: 404, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'doi.org/10.1109/TMC.2024.3411111 · arxiv.org/abs/2603.26631';
    T(g5, 480, 464, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
    items.forEach(function (it) { it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.6)); });

    // Scene 1: pulse edge opacity gently
    S.l1_edge.setAttribute('opacity', 0.4 + 0.6 * seg(t, 0.5, 1.4));

    // Scene 2: SLP buyer payoff bar shrinks to show dilemma
    var k2 = seg(t, 11.4, 13.4);
    var w2 = 340 - 65 * k2;
    S.b2_st.setAttribute('width', w2.toFixed(1));
    S.t2_drop.setAttribute('x', (80 + w2 + 16).toFixed(1));
    S.t2_drop.setAttribute('opacity', seg(t, 12.6, 13.4));

    // Scene 3: highlight Region IV stroke width
    var k3 = seg(t, 19.6, 21.2);
    S.r4Box.setAttribute('stroke-width', (1.8 + 1.4 * k3).toFixed(2));

    // Scene 4: bars grow
    var oy4 = 405, h50 = 240;
    var k4a = seg(t, 24.5, 25.7);
    var k4b = seg(t, 25.1, 26.4);
    var k4c = seg(t, 25.7, 27.0);

    var h2b = (25 / 50) * h50 * k4a;
    S.b4_2b.setAttribute('y', oy4 - h2b);
    S.b4_2b.setAttribute('height', h2b);
    S.t4_2b.setAttribute('opacity', seg(t, 25.4, 26.0));

    var hFbLo = (33.46 / 50) * h50 * k4b;
    var hFbHi = (41.37 / 50) * h50 * k4b;
    S.b4_fbLo.setAttribute('y', oy4 - hFbLo);
    S.b4_fbLo.setAttribute('height', hFbLo);
    S.b4_fbHi.setAttribute('y', oy4 - hFbHi);
    S.b4_fbHi.setAttribute('height', Math.max(0, hFbHi - hFbLo));
    S.t4_fb.setAttribute('opacity', seg(t, 26.0, 26.7));

    var hUlp = (48.5 / 50) * h50 * k4c;
    S.b4_ulp.setAttribute('y', oy4 - hUlp);
    S.b4_ulp.setAttribute('height', hUlp);
    S.t4_ulp.setAttribute('opacity', seg(t, 26.6, 27.3));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 29.5 });
})();
