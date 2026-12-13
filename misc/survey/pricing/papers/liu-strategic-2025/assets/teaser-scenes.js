// =====================================================================
// teaser-scenes.js — P. Liu, Z. Yang, Z. Wang, W. W. Sun,
// Contextual Dynamic Pricing with Strategic Buyers
// (JASA 2025; arXiv:2307.04055), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: the buyer shifts the true feature before the seller sees it (模式図, Sec 1-2).
// Scene 2: pricing on the manipulated feature leaves a loss that does not vanish -> Omega(T) (Theorem 1, S.9; 模式図).
// Scene 3: doubling episodes with exploration length floor(sqrt(Ca*l_k)) (Algorithm 1; l0 = 200, Ca = 100 as in Sec 6.1)
//          and the corrected price.
// Scene 4: what the theorems and the experiments (text of Sec 6) say. No values are read from the plots.
// Scene 5: takeaway badges + title card.
// Colours: orange = manipulation / non-strategic policy / Omega(T);
//          blue   = the proposed strategic policy / O(sqrt T).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '買い手は安い価格を引き出すために特徴量をずらし、売り手には<span class="A">ずらした後の特徴量</span>と買ったかどうかしか見えない。', en: '' },
    { ja: 'ずらした特徴量にそのまま価格をつけると、推定が正確になっても毎回の損失が残り、<span class="A">regret は T に比例して増える</span>。', en: '' },
    { ja: '探索では一様な価格で操作のないデータを集めて推定し、活用では<span class="B">ずらした量を価格の式に足し戻す</span>。', en: '' },
    { ja: '<span class="B">regret の上界は √T のオーダー</span>で、操作のコストを知らなくてもリピーターの記録から同じオーダーを保つ。', en: '' },
    { ja: '特徴量を偽る戦略的な買い手を特徴量つき動的価格に持ち込み、オーダーとして最適な方策を示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 670;
  function sup(s) { return '<tspan baseline-shift="super" font-size="70%">' + s + '</tspan>'; }
  function sub(s) { return '<tspan baseline-shift="sub" font-size="70%">' + s + '</tspan>'; }
  // hat accent over a single glyph (the combining U+0302 renders off-centre in Inter)
  function hat(s) { return s + '<tspan dx="-0.52em" dy="-0.5em" font-size="80%">ˆ</tspan><tspan dy="0.5em" dx="0.1em">\u200b</tspan>'; }
  function op(node, v) { node.setAttribute('opacity', v.toFixed(3)); }

  // ---------- Scene 1 geometry (schematic feature plane) ----------
  var S1 = { x0: 90, x1: 540, yTop: 130, yBot: 440 };
  var TRUE = [340, 190], SHOWN = [340, 360];      // toy positions: the shift goes along -A^{-1} beta0 (downwards here)

  // ---------- Scene 2: cumulative regret shapes (schematic, orders only) ----------
  var S2 = { x0: 90, x1: 560, yBot: 440, yTop: 140 };
  function c2(f, slope) {           // f in [0, 1]
    return S2.yBot - slope * f * (S2.yBot - S2.yTop);
  }

  // ---------- Scene 3 episodes: l_k = 2^{k-1} l0, a_k = floor(sqrt(Ca l_k)), l0 = 200, Ca = 100 ----------
  var EP = [200, 400, 800, 1600].map(function (l) { return { l: l, a: Math.floor(Math.sqrt(100 * l)) }; });
  var EPX = { x0: 70, w: 520, tot: 3000 };

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1 =====
    var g1 = S.g[0];
    t2(g1, 60, 82, '買い手は真の特徴量をずらしてから見せる', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('rect', { x: S1.x0, y: S1.yTop, width: S1.x1 - S1.x0, height: S1.yBot - S1.yTop, rx: 12, fill: '#F7F8FA', stroke: C.hair }, g1);
    t2(g1, S1.x0 + 14, S1.yTop + 26, '特徴量の空間（端末・収入・職業など）', '', { 'font-size': 14.5, fill: C.muted });
    S.s1true = el('g', {}, g1);
    el('circle', { cx: TRUE[0], cy: TRUE[1], r: 11, fill: C.ink }, S.s1true);
    t2(S.s1true, TRUE[0] + 20, TRUE[1] + 6, '真の特徴量 x̃' + sup('0') + '（評価額を決める）', '', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    S.s1arrow = el('line', { x1: TRUE[0], y1: TRUE[1] + 14, x2: TRUE[0], y2: TRUE[1] + 14, stroke: C.a, 'stroke-width': 3.5, 'stroke-dasharray': '8 5' }, g1);
    S.s1shown = el('g', {}, g1);
    el('circle', { cx: SHOWN[0], cy: SHOWN[1], r: 11, fill: '#fff', stroke: C.a, 'stroke-width': 3 }, S.s1shown);
    t2(S.s1shown, SHOWN[0] + 20, SHOWN[1] + 6, '見せる特徴量 x̃（価格を決める）', '', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    S.s1cost = t2(g1, TRUE[0] - 20, 280, '操作のコスト ½ΔᵀAΔ', '', { 'font-size': 15, fill: C.a, 'text-anchor': 'end', 'font-weight': 600 });
    S.s1dir = t2(g1, TRUE[0] - 20, 306, 'ずれの向きは −A' + sup('−1') + 'β₀', '', { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'end' });

    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 140, '売り手に見えるもの', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 176, '操作後の特徴量 x̃' + sub('t'), '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 204, '出した価格 p' + sub('t'), '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 232, '買ったか y' + sub('t') + ' ∈ {0, 1}', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 290, '見えないもの', '', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 326, '真の特徴量 x̃' + sub('t') + sup('0'), '', { 'font-size': 16, fill: C.a });
    t2(p1, PX, 354, '評価額 v' + sub('t') + ' = θ₀ᵀx' + sub('t') + sup('0') + ' + z' + sub('t'), '', { 'font-size': 16, fill: C.a });
    t2(p1, PX, 382, 'パラメータ θ₀', '', { 'font-size': 16, fill: C.a });
    t2(g1, 940, 518, '模式図（論文 1〜2 節の設定）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2 =====
    var g2 = S.g[1];
    t2(g2, 60, 82, 'ずらした特徴量にそのまま価格をつけると', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: S2.x0, y1: S2.yBot, x2: S2.x1, y2: S2.yBot, stroke: C.ink, 'stroke-width': 1.4 }, g2);
    el('line', { x1: S2.x0, y1: S2.yBot, x2: S2.x0, y2: S2.yTop - 16, stroke: C.ink, 'stroke-width': 1.4 }, g2);
    t2(g2, S2.x1, S2.yBot + 28, '期間 T', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    t2(g2, S2.x0 + 8, S2.yTop - 22, '累積 regret', '', { 'font-size': 15, fill: C.muted });
    S.s2line = el('polyline', { points: '', fill: 'none', stroke: C.a, 'stroke-width': 3.4 }, g2);
    S.s2lab = t2(g2, S2.x1 - 4, c2(1, 0.95) - 14, 'Ω(T)', '', { 'font-size': 20, 'font-weight': 700, fill: C.a, 'text-anchor': 'end' });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 140, '毎回の損失（Theorem 1 の例）', '', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    t2(p2, PX, 180, '(θ₀ᵀx' + sub('t') + sup('0') + ' − ' + hat('θ') + 'ᵀx' + sub('t') + ')² / 4', '', { 'font-size': 17, fill: C.ink });
    t2(p2, PX, 226, '' + hat('θ') + ' = θ₀ と正確に推定しても', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 252, 'x' + sub('t') + ' ≠ x' + sub('t') + sup('0') + ' なので差が残る。', '', { 'font-size': 15.5, fill: C.ink });
    S.s2box = el('g', {}, p2);
    el('rect', { x: PX, y: 286, width: 260, height: 86, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, S.s2box);
    t2(S.s2box, PX + 16, 320, '価格が低すぎるまま', '', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    t2(S.s2box, PX + 16, 350, 'regret が T に比例して増える', '', { 'font-size': 15, fill: C.ink });
    t2(g2, 940, 518, '模式図（形はオーダーのみ。論文 Theorem 1・付録 S.9）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3 =====
    var g3 = S.g[2];
    t2(g3, 60, 82, '倍増するエピソードと、探索・活用の2段階', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var x = EPX.x0;
    S.s3ep = EP.map(function (e, k) {
      var wa = e.a / EPX.tot * EPX.w, wl = e.l / EPX.tot * EPX.w;
      var g = el('g', {}, g3);
      el('rect', { x: x, y: 140, width: wa, height: 40, fill: C.gray }, g);
      el('rect', { x: x + wa, y: 140, width: wl - wa, height: 40, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.2 }, g);
      el('line', { x1: x, y1: 132, x2: x, y2: 188, stroke: C.ink, 'stroke-width': 1.6 }, g);
      if (k >= 1) t2(g, x + wl / 2, 210, 'ℓ' + sub(String(k + 1)) + ' = ' + e.l, '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      if (k >= 1) t2(g, x + wa / 2, 126, 'a' + sub(String(k + 1)) + ' = ' + e.a, '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
      x += wl;
      return g;
    });
    t2(g3, EPX.x0, 236, '灰：探索 a' + sub('k') + ' = ⌊√(C' + sub('a') + 'ℓ' + sub('k') + ')⌋　青：活用（ℓ₁ = ℓ₀ = 200、C' + sub('a') + ' = 100）', '', { 'font-size': 14, fill: C.muted });

    S.s3a = el('g', {}, g3);
    el('rect', { x: 60, y: 262, width: 540, height: 96, rx: 12, fill: '#F2F4F7', stroke: '#CBD2DC', 'stroke-width': 1.4 }, S.s3a);
    t2(S.s3a, 78, 292, '探索：一様な価格 p' + sub('t') + ' ~ Unif(0, B)', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    t2(S.s3a, 78, 320, '価格が特徴量によらないので、買い手は操作しない。', '', { 'font-size': 14.5, fill: C.ink });
    t2(S.s3a, 78, 344, '真の特徴量で最尤推定し ' + hat('θ') + sub('k') + ' を得る。', '', { 'font-size': 14.5, fill: C.ink });
    S.s3b = el('g', {}, g3);
    el('rect', { x: 60, y: 372, width: 540, height: 110, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, S.s3b);
    t2(S.s3b, 78, 402, '活用：ずらした量を足し戻した価格', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(S.s3b, 78, 436, 'p' + sub('t') + ' = g( ' + hat('θ') + 'ᵀx' + sub('t') + ' + ' + hat('β') + 'ᵀA' + sup('−1') + hat('β') + ' g′(' + hat('θ') + 'ᵀx' + sub('t') + ') )', '', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    t2(S.s3b, 78, 466, '第2項が、操作で下がった評価額の見積もりを戻す。', '', { 'font-size': 14.5, fill: C.ink });

    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 144, 'A が未知のとき', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 184, '両方の段階で買った', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 210, 'リピーター（割合 τ）の', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 236, '操作前と操作後の特徴量を', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 262, 'ID で対応づける。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 306, 'γ = −A' + sup('−1') + 'β₀ の d 個を', '', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    t2(p3, PX, 332, '最小二乗法で推定する', '', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    t2(p3, PX, 358, '（A なら (d² + d)/2 個）。', '', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    t2(g3, 940, 518, '論文 アルゴリズム 1〜3（エピソードの長さは 6.1 節の設定）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4 =====
    var g4 = S.g[3];
    t2(g4, 60, 82, '理論が示すこと（定数は省略）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var rows = [
      { y: 110, col: C.a, soft: '#FCEBDF', a: '非戦略的な方策', b: 'Ω(T)', c: 'Theorem 1' },
      { y: 186, col: C.b, soft: C.bsoft, a: '提案方策（A が既知）', b: 'O(√((d+1)T))', c: 'Theorem 2' },
      { y: 262, col: C.b, soft: C.bsoft, a: '提案方策（A が未知）', b: 'O((d+1)√T / τ)', c: 'Theorem 3' },
      { y: 338, col: C.ink, soft: '#F2F4F7', a: 'どの方策でも', b: 'Ω(√T)', c: '付録 S.1' }
    ];
    S.s4r = rows.map(function (r) {
      var g = el('g', {}, g4);
      el('rect', { x: 60, y: r.y, width: 540, height: 62, rx: 10, fill: r.soft, stroke: r.col, 'stroke-width': 1.5 }, g);
      t2(g, 80, r.y + 38, r.a, '', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
      t2(g, 430, r.y + 39, r.b, '', { 'font-size': 19, 'font-weight': 700, fill: r.col, 'text-anchor': 'middle' });
      t2(g, 588, r.y + 38, r.c, '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'end' });
      return g;
    });
    t2(g4, 60, 434, 'λ' + sub('A min') + '（A の最小固有値）が小さく操作が安いほど、上界は大きい。', '', { 'font-size': 14.5, fill: C.muted });
    var p4 = S.p4 = el('g', {}, g4);
    t2(p4, PX, 140, '実験の本文が述べること', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    t2(p4, PX, 180, '・非戦略的な方策の regret は', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 204, '　提案方策より速く増える', '', { 'font-size': 15, fill: C.a, 'font-weight': 650 });
    t2(p4, PX, 240, '・操作のコストが 4A₀ で最小、', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 264, '　A₀/4 で最大の regret', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 300, '・τ = 0.1% のほうが', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 324, '　0.05% より regret が小さい', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 360, '・自動車ローンのデータでも', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 384, '　同じ傾向', '', { 'font-size': 15, fill: C.ink });
    t2(g4, 940, 518, '論文 Theorem 1〜3・付録 S.1・6 節の本文（図の値は使っていない）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5 =====
    var g5 = S.g[4];
    var badges = [
      { y: 60, title: '操作を無視すると Ω(T)', desc: '操作後の特徴量にそのまま価格をつけると、推定が正確でも損失が残る（Theorem 1）。' },
      { y: 144, title: '操作を価格に織り込んで O(√T)', desc: '探索で操作のないデータから推定し、活用でずれを足し戻す。下界 Ω(√T) とオーダーが一致する。' },
      { y: 228, title: 'コストが未知でも O(√T)', desc: 'リピーターの操作前後の特徴量から、補正に必要な d 個のパラメータを推定する（Theorem 3）。' }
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
    t2(S.s5card, 88, 360, 'JASA · 2025 · arXiv 2307.04055', '', { 'font-size': 14, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 400, 'Contextual Dynamic Pricing with Strategic Buyers', '', { 'font-size': 22, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 438, 'Pangpang Liu, Zhuoran Yang, Zhaoran Wang, Will Wei Sun（Purdue, Yale, Northwestern）', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 470, 'https://arxiv.org/abs/2307.04055  ·  doi.org/10.1080/01621459.2024.2370613', '', { 'font-size': 14, fill: '#94A3B8' });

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
      op(S.s1true, seg(t, 0.4, 1.0));
      var k = seg(t, 1.6, 3.4);
      S.s1arrow.setAttribute('y2', (TRUE[1] + 14 + k * (SHOWN[1] - TRUE[1] - 28)).toFixed(1));
      op(S.s1arrow, seg(t, 1.5, 1.8));
      op(S.s1shown, seg(t, 3.0, 3.6));
      op(S.s1cost, seg(t, 2.2, 2.8));
      op(S.s1dir, seg(t, 2.6, 3.2));
      op(S.p1, seg(t, 4.0, 4.8));
    }

    // Scene 2
    if (a2 > 0.002) {
      var f = seg(t, 8.6, 12.0), pts = [];
      for (var i = 0; i <= 40; i++) {
        var u = i / 40 * f;
        pts.push((S2.x0 + u * (S2.x1 - S2.x0)).toFixed(1) + ',' + c2(u, 0.95).toFixed(1));
      }
      S.s2line.setAttribute('points', pts.join(' '));
      op(S.s2lab, seg(t, 11.6, 12.2));
      op(S.p2, seg(t, 9.6, 10.4));
      op(S.s2box, seg(t, 12.4, 13.2));
    }

    // Scene 3
    if (a3 > 0.002) {
      S.s3ep.forEach(function (g, k) { op(g, seg(t, 16.4 + k * 0.6, 16.9 + k * 0.6)); });
      op(S.s3a, seg(t, 18.6, 19.2));
      op(S.s3b, seg(t, 19.8, 20.4));
      op(S.p3, seg(t, 21.0, 21.8));
    }

    // Scene 4
    if (a4 > 0.002) {
      S.s4r.forEach(function (g, i) { op(g, seg(t, 24.5 + i * 0.8, 25.1 + i * 0.8)); });
      op(S.p4, seg(t, 28.2, 29.0));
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
