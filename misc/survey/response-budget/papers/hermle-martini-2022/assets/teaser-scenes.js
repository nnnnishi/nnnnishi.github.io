// ---- shared helpers for the response-budget explainer teasers (Japanese-only pages) ----
window.TZ = (function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, attrs) { return H.t2(g, x, y, s, '', attrs || {}); }
  function panel(g, x, y, title, color, lines) {
    var p = el('g', {}, g), yy = y;
    if (title) { T(p, x, yy, title, { 'font-size': 18, 'font-weight': 650, fill: color || C.ink }); yy += 42; }
    lines.forEach(function (l) {
      if (l === null) { yy += 20; return; }
      if (typeof l === 'string') l = [l];
      T(p, x, yy, l[0], { 'font-size': l[1] || 16, fill: l[2] || C.ink, 'font-weight': l[3] || 400 });
      yy += (l[1] || 16) + 10;
    });
    return p;
  }
  function title(g, o) {
    var n = o.cards.length, w = 400, gap = 32, x = 480 - (n * w + (n - 1) * gap) / 2;
    o.cards.forEach(function (c, i) {
      var cx = x + i * (w + gap);
      el('rect', { x: cx, y: 38, width: w, height: 74, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 65, c[0], { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 96, c[1], { 'font-size': 15.5, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 170, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 218 + i * 40, 'font-size': o.tsize || 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 218 + o.title.length * 40;
    T(g, 480, y + 6, o.sub, { 'font-size': 17, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 50 + i * 25, 'font-size': 15.5, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 56 + o.authors.length * 25 + 22, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
    T(g, 480, 512, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
  }
  function note(g, s) { return T(g, 940, 520, s, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }); }
  function fades(gs, B, t) {
    gs.forEach(function (g, i) {
      var a = B[i], b = B[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
  }
  return { T: T, panel: panel, title: title, note: note, fades: fades };
})();

// =====================================================================
// teaser-scenes.js — Hermle & Martini, Valid and Unobtrusive Measurement
// of Returns to Advertising through Asymmetric Budget Split (arXiv:2207.00206, 2022).
// Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図).
// Scene 4 presents the exact regression estimator from Section 2.3 and
// the LinkedIn Jobs Marketplace deployment (alpha = 0.6, qualitative country
// and seniority patterns; y-axes are censored in the paper).
// Colours: orange = observational bias / holdout cost / low-budget copy;
//          blue   = Asymmetric Budget Split / high-budget copy / causal incrementality.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '観測データでは広告予算が内生的に決まるため、<span class="A">選択・欠落変数バイアスで増分収益を正しく測れない</span>。', en: '' },
    { ja: '通常の対称予算分割（α = 0.5）は A/B テストの予算干渉を防ぐが、<span class="A">2つの複製が同額なので予算変動がゼロ</span>になる。', en: '' },
    { ja: '<span class="B">非対称予算分割</span>は総予算 B_i を変えずに α B_i と (1−α) B_i を2つの部分市場へ無作為配置し、外生変動を作る。', en: '' },
    { ja: '広告固定効果と逆二乗重みつき回帰で限界収益 ρ を推定し、<span class="B">LinkedIn 求人市場に α = 0.6 で常時導入</span>している。', en: '' },
    { ja: '総予算も出稿機会も損なわず予算の外生変動を作る非対称予算分割で、広告の限界収益を妥当かつ低コストに測定する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 675;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: Endogeneity & experimental costs (orange) =====
    var g1 = S.g[0];
    T(g1, 70, 68, '予算1単位あたりの増分収益（incrementality）を測る難しさ', { 'font-size': 17, 'font-weight': 650, fill: C.ink });

    S.s1a = el('g', {}, g1);
    el('rect', { x: 70, y: 102, width: 540, height: 158, rx: 12, fill: '#FFF8F5', stroke: C.a, 'stroke-width': 1.6 }, S.s1a);
    T(S.s1a, 94, 134, '① 観測データの回帰：未観測要因による内生性', { 'font-size': 15.5, 'font-weight': 700, fill: C.a });
    // Simple DAG: Unobserved -> Budget, Unobserved -> Outcome
    el('rect', { x: 245, y: 150, width: 190, height: 36, rx: 8, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.3 }, S.s1a);
    T(S.s1a, 340, 173, '未観測の品質・期待成果', { 'font-size': 14, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    el('line', { x1: 290, y1: 186, x2: 190, y2: 212, stroke: C.a, 'stroke-width': 1.8 }, S.s1a);
    el('line', { x1: 390, y1: 186, x2: 490, y2: 212, stroke: C.a, 'stroke-width': 1.8 }, S.s1a);
    el('rect', { x: 104, y: 214, width: 156, height: 34, rx: 8, fill: '#FFFFFF', stroke: C.ink, 'stroke-width': 1.2 }, S.s1a);
    T(S.s1a, 182, 236, '広告予算 B_i', { 'font-size': 14, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    el('rect', { x: 420, y: 214, width: 156, height: 34, rx: 8, fill: '#FFFFFF', stroke: C.ink, 'stroke-width': 1.2 }, S.s1a);
    T(S.s1a, 498, 236, '広告成果 Y_i', { 'font-size': 14, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    el('line', { x1: 260, y1: 231, x2: 412, y2: 231, stroke: C.muted, 'stroke-width': 1.8, 'stroke-dasharray': '5 4' }, S.s1a);
    T(S.s1a, 340, 224, '真の傾き ρ = ?', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });

    S.s1b = el('g', {}, g1);
    el('rect', { x: 70, y: 282, width: 540, height: 154, rx: 12, fill: '#FFF8F5', stroke: C.a, 'stroke-width': 1.6 }, S.s1b);
    T(S.s1b, 94, 314, '② 直接実験・ホールドアウトの制約', { 'font-size': 15.5, 'font-weight': 700, fill: C.a });
    T(S.s1b, 94, 350, '・総予算 B_i の直接増減：広告主の費用増や成果低下を招き実行困難', { 'font-size': 14.5, fill: C.ink });
    T(S.s1b, 94, 382, '・利用者ホールドアウト：広告非表示による収益機会の損失が大きい', { 'font-size': 14.5, fill: C.ink });
    T(S.s1b, 94, 414, '・しかもホールドアウトが測るのは「露出効果」で「予算1単位の効果」ではない', { 'font-size': 14, fill: C.muted });

    S.p1 = TZ.panel(g1, PX, 140, '偏りの方向', C.a, [
      ['高期待に大予算：', 15, C.ink, 650],
      ['増分収益を過大評価', 14.5, C.muted],
      null,
      ['低効率を予算で補填：', 15, C.ink, 650],
      ['負の推定値すら生じる', 14.5, C.muted]
    ]);
    TZ.note(g1, '模式図');

    // ===== Scene 2: Symmetric budget split (alpha = 0.5) has zero budget variation =====
    var g2 = S.g[1];
    T(g2, 70, 68, '既存の対称予算分割（Liu ら, 2020）：α = 0.5 の構造と限界', { 'font-size': 17, 'font-weight': 650, fill: C.ink });

    S.s2top = el('g', {}, g2);
    el('rect', { x: 70, y: 108, width: 250, height: 112, rx: 12, fill: '#F2F4F7', stroke: C.hair, 'stroke-width': 1.5 }, S.s2top);
    T(S.s2top, 195, 142, '部分市場 M_1（利用者 50%）', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    el('rect', { x: 100, y: 162, width: 190, height: 42, rx: 8, fill: '#FFFFFF', stroke: C.muted, 'stroke-width': 1.4 }, S.s2top);
    T(S.s2top, 195, 189, 'コピー予算 0.5 B_i', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });

    el('rect', { x: 360, y: 108, width: 250, height: 112, rx: 12, fill: '#F2F4F7', stroke: C.hair, 'stroke-width': 1.5 }, S.s2top);
    T(S.s2top, 485, 142, '部分市場 M_2（利用者 50%）', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    el('rect', { x: 390, y: 162, width: 190, height: 42, rx: 8, fill: '#FFFFFF', stroke: C.muted, 'stroke-width': 1.4 }, S.s2top);
    T(S.s2top, 485, 189, 'コピー予算 0.5 B_i', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });

    S.s2mid = el('g', {}, g2);
    el('rect', { x: 70, y: 254, width: 540, height: 172, rx: 12, fill: '#FFF8F5', stroke: C.a, 'stroke-width': 1.8 }, S.s2mid);
    T(S.s2mid, 340, 314, 'ΔB = 0.5 B_i − 0.5 B_i = 0', { 'font-size': 30, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    T(S.s2mid, 340, 358, '両部分市場の予算が同一のため、同一広告内の予算変動が得られない', { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    T(S.s2mid, 340, 392, '→ 予算に対する限界収益 ρ の識別には使えない', { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'middle' });

    S.p2 = TZ.panel(g2, PX, 146, '発想の転換', C.a, [
      ['部分市場の基盤はそのまま', 15, C.ink, 650],
      ['活かし、比率だけを', 14.5, C.muted],
      ['0.5 からわずかにずらす', 14.5, C.muted],
      null,
      ['合計予算は常に B_i', 15, C.b, 650],
      ['ホールドアウトも不要', 14.5, C.b]
    ]);
    TZ.note(g2, '模式図');

    // ===== Scene 3: Asymmetric Budget Split (animated sweep of alpha from 0.50 to 0.60) =====
    var g3 = S.g[2];
    T(g3, 70, 66, '提案手法：非対称予算分割（α > 0.5）で外生変動を作る', { 'font-size': 17, 'font-weight': 650, fill: C.b });

    // Top: User base split into M1 and M2
    el('rect', { x: 70, y: 98, width: 252, height: 126, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, g3);
    T(g3, 196, 128, '部分市場 M_1（利用者 U_1）', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g3, 196, 152, '独立した入札・ペーシング', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });
    S.m1box = el('rect', { x: 96, y: 168, width: 200, height: 42, rx: 8, fill: C.b }, g3);
    S.m1txt = el('text', { x: 196, y: 195, 'font-size': 15, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' }, g3);

    el('rect', { x: 358, y: 98, width: 252, height: 126, rx: 12, fill: '#FFF8F5', stroke: C.a, 'stroke-width': 1.6 }, g3);
    T(g3, 484, 128, '部分市場 M_2（利用者 U_2）', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g3, 484, 152, '独立した入札・ペーシング', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });
    S.m2box = el('rect', { x: 384, y: 168, width: 200, height: 42, rx: 8, fill: C.a }, g3);
    S.m2txt = el('text', { x: 484, y: 195, 'font-size': 15, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' }, g3);

    // Animated total budget bar below
    S.s3bar = el('g', {}, g3);
    T(S.s3bar, 70, 266, '各広告の総予算 B_i の分割（高・低コピーを各広告ごとに確率 0.5 で配置）', { 'font-size': 14.5, 'font-weight': 650, fill: C.ink });
    S.barHigh = el('rect', { x: 70, y: 286, width: 270, height: 46, rx: 7, fill: C.b }, S.s3bar);
    S.barLow = el('rect', { x: 340, y: 286, width: 270, height: 46, rx: 7, fill: C.a }, S.s3bar);
    el('line', { x1: 340, y1: 276, x2: 340, y2: 344, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '5 3' }, S.s3bar);
    S.barHighTxt = el('text', { x: 205, y: 315, 'font-size': 15, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' }, S.s3bar);
    S.barLowTxt = el('text', { x: 475, y: 315, 'font-size': 15, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' }, S.s3bar);
    T(S.s3bar, 340, 366, '均等分割 0.5 B_i', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });

    S.s3eq = el('g', {}, g3);
    el('rect', { x: 70, y: 386, width: 540, height: 64, rx: 10, fill: '#F2F4F7', stroke: C.hair, 'stroke-width': 1.2 }, S.s3eq);
    S.randTxt = el('text', { x: 340, y: 416, 'font-size': 16, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' }, S.s3eq);
    T(S.s3eq, 340, 439, 'E[RandB_ij] = 0 ・ 全広告が全利用者に表示されうる（非侵襲）', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });

    S.p3 = TZ.panel(g3, PX, 136, '3つの利点', C.b, [
      ['1. 因果的に妥当', 15.5, C.ink, 650],
      ['予算に外生変動を作る', 14.5, C.muted],
      null,
      ['2. 非侵襲的', 15.5, C.ink, 650],
      ['総予算も露出機会も不変', 14.5, C.muted],
      null,
      ['3. 低コスト・常時運用', 15.5, C.ink, 650],
      ['ホールドアウト不要', 14.5, C.muted]
    ]);
    TZ.note(g3, '模式図');

    // ===== Scene 4: Estimator + LinkedIn Jobs Marketplace deployment =====
    var g4 = S.g[3];
    T(g4, 70, 66, '重みつき固定効果回帰と、LinkedIn 求人市場での本番導入（α = 0.6）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });

    S.s4eq = el('g', {}, g4);
    el('rect', { x: 70, y: 98, width: 540, height: 112, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, S.s4eq);
    T(S.s4eq, 92, 128, '増分収益の推定式（第2.3節）', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(S.s4eq, 92, 160, 'Y_ij = cons + ρ · RandB_ij + ξ × Λ_i + ε_ij', { 'font-size': 16.5, 'font-weight': 700, fill: C.ink });
    T(S.s4eq, 92, 192, '重み w = 1/(RandB_ij)² ・ 広告固定効果で高精度化 ・ 広告単位クラスタ SE', { 'font-size': 13.8, fill: C.muted });

    S.s4li = el('g', {}, g4);
    el('rect', { x: 70, y: 232, width: 540, height: 222, rx: 12, fill: '#FFFFFF', stroke: C.hair, 'stroke-width': 1.4 }, S.s4li);
    T(S.s4li, 92, 262, 'LinkedIn 求人市場の測定傾向（縦軸の数値は機密保持のため非公開・模式図）', { 'font-size': 14, 'font-weight': 650, fill: C.ink });

    // Qualitative trend bars (relative schematic only, no fabricated numbers)
    T(S.s4li, 92, 300, '1人あたり GDP（3か国・3求人商品）', { 'font-size': 14, 'font-weight': 650, fill: C.b });
    S.barGdp1 = el('rect', { x: 256, y: 312, width: 0, height: 22, rx: 4, fill: C.b, opacity: 0.45 }, S.s4li);
    S.barGdp2 = el('rect', { x: 256, y: 342, width: 0, height: 22, rx: 4, fill: C.b, opacity: 0.72 }, S.s4li);
    S.barGdp3 = el('rect', { x: 256, y: 372, width: 0, height: 22, rx: 4, fill: C.b }, S.s4li);
    T(S.s4li, 246, 328, '高 GDP 国（Country I）', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'end' });
    T(S.s4li, 246, 358, '中 GDP 国（Country II）', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'end' });
    T(S.s4li, 246, 388, '低 GDP 国（Country III）', { 'font-size': 13.5, fill: C.ink, 'font-weight': 600, 'text-anchor': 'end' });
    T(S.s4li, 592, 328, '増分応募数 / $1：低い', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    T(S.s4li, 592, 388, '増分応募数 / $1：高い', { 'font-size': 13, fill: C.b, 'font-weight': 650, 'text-anchor': 'end' });
    T(S.s4li, 92, 434, '職位（1 Low〜4 High）も同様：上位職種ほど市場価格が高く増分応募数 / $1 が低い', { 'font-size': 13.5, fill: C.ink });

    S.p4 = TZ.panel(g4, PX, 136, '本番運用の要点', C.b, [
      ['設定：α = 0.6', 16, C.b, 700],
      ['検出力計算にもとづき決定', 14.5, C.muted],
      null,
      ['広告単位 A/B テスト：', 15, C.ink, 650],
      ['広告成果への有意な', 14.5, C.muted],
      ['悪影響は認められず', 14.5, C.muted],
      null,
      ['A/B テストでの Δρ 推定や', 14.5, C.ink],
      ['予算対応の予測にも活用', 14.5, C.ink]
    ]);
    TZ.note(g4, '第2.3節の式と第4・5節の定性結果（模式図）');

    // ===== Scene 5: Title card =====
    TZ.title(S.g[4], {
      cards: [
        ['LinkedIn 求人市場で常時運用', 'α = 0.6（有意な性能低下なし）'],
        ['発展的な応用', 'A/B テストの Δρ 推定・予算予測']
      ],
      venue: 'ARXIV:2207.00206 · 2022',
      title: ['Valid and Unobtrusive Measurement of Returns', 'to Advertising through Asymmetric Budget Split'],
      tsize: 27,
      sub: '非対称予算分割による広告収益の妥当かつ非侵襲的な測定',
      authors: ['Johannes Hermle, Giorgio Martini (LinkedIn Corporation)'],
      url: 'arxiv.org/abs/2207.00206'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // Scene 1
    S.s1a.setAttribute('opacity', seg(t, 0.5, 1.3));
    S.s1b.setAttribute('opacity', seg(t, 2.4, 3.2));
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    // Scene 2
    S.s2top.setAttribute('opacity', seg(t, 8.5, 9.3));
    S.s2mid.setAttribute('opacity', seg(t, 10.2, 11.0));
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.8));
    // Scene 3: animate alpha smoothly from 0.50 to 0.60
    var p = seg(t, 17.0, 20.0);
    var alpha = 0.50 + 0.10 * p;
    var wHigh = 540 * alpha;
    var wLow = 540 * (1 - alpha);
    S.barHigh.setAttribute('width', wHigh.toFixed(1));
    S.barLow.setAttribute('x', (70 + wHigh).toFixed(1));
    S.barLow.setAttribute('width', wLow.toFixed(1));
    S.barHighTxt.setAttribute('x', (70 + wHigh / 2).toFixed(1));
    S.barHighTxt.textContent = '高コピー ' + alpha.toFixed(2) + ' B_i';
    S.barLowTxt.setAttribute('x', (70 + wHigh + wLow / 2).toFixed(1));
    S.barLowTxt.textContent = '低コピー ' + (1 - alpha).toFixed(2) + ' B_i';
    S.m1txt.textContent = '高コピー ' + alpha.toFixed(2) + ' B_i';
    S.m2txt.textContent = '低コピー ' + (1 - alpha).toFixed(2) + ' B_i';
    S.randTxt.textContent = '外生偏差 RandB_ij = ±' + (alpha - 0.5).toFixed(2) + ' B_i（α = ' + alpha.toFixed(2) + '）';
    S.s3eq.setAttribute('opacity', seg(t, 18.4, 19.2));
    S.p3.setAttribute('opacity', seg(t, 19.6, 20.4));
    // Scene 4
    S.s4eq.setAttribute('opacity', seg(t, 24.5, 25.3));
    S.s4li.setAttribute('opacity', seg(t, 25.5, 26.3));
    var b1 = H.ease(seg(t, 26.2, 27.2));
    var b2 = H.ease(seg(t, 26.6, 27.6));
    var b3 = H.ease(seg(t, 27.0, 28.0));
    S.barGdp1.setAttribute('width', (76 * b1).toFixed(1));
    S.barGdp2.setAttribute('width', (136 * b2).toFixed(1));
    S.barGdp3.setAttribute('width', (198 * b3).toFixed(1));
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
