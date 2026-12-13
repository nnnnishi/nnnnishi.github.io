// =====================================================================
// teaser-scenes.js — Z. Zhao, F. Jiang, Y. Yu,
// Contextual Dynamic Pricing: Algorithms, Optimality, and Local Differential Privacy Constraints
// (JASA 2026; arXiv:2406.02424), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: d context-free sub-problems of length T/d -> d * sqrt(T/d) = sqrt(dT) (Sec 1 intuition, 模式図).
// Scene 2: ETC trade-off: exploration tau vs exploitation dT/tau, minimised at tau = sqrt(dT)
//          (Sec 2.2, constants dropped; toy d = 4, T = 10,000).
// Scene 3: LDP: the price is computed on the device and only a privatised gradient w_t reaches the seller;
//          one private consumer carries eps^2/d of the information, regret x sqrt(d)/eps (Sec 3, 模式図).
// Scene 4: real auto-loan data, final mean regret (numbers from the text of Sec 5.3).
// Scene 5: takeaway badges + title card.
// Colours: orange = earlier d sqrt(T) bounds and the cost of LDP; blue = sqrt(dT) without privacy.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '次元 d の問題を長さ T/d の小さな問題 d 個に分けて考えると、<span class="B">√(dT)</span> の regret が自然に出てくる。', en: '' },
    { ja: '価格のずれの損失は2乗で効くので、<span class="B">√(dT) 回だけ探索</span>してから活用に切り替えればよい。', en: '' },
    { ja: '局所差分プライバシーでは乱した勾配しか届かず、<span class="A">regret は √d/ε 倍</span>になる。', en: '' },
    { ja: '自動車ローンのデータでは、ε = 1 の LDP で <span class="A">regret が約6倍</span>になった。', en: '' },
    { ja: '非公開でも LDP でも、上界と下界のオーダーが一致した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 670;
  function sup(s) { return '<tspan baseline-shift="super" font-size="70%">' + s + '</tspan>'; }
  function op(node, v) { node.setAttribute('opacity', v.toFixed(3)); }

  // ---------- Scene 2: f(tau) = tau + dT/tau, toy d = 4, T = 10000 ----------
  var S2 = { x0: 90, x1: 590, yBot: 430, yTop: 140, tauMax: 800, fMax: 900, dT: 40000 };
  function px2(tau) { return S2.x0 + tau / S2.tauMax * (S2.x1 - S2.x0); }
  function py2(v) { return S2.yBot - Math.min(v, S2.fMax) / S2.fMax * (S2.yBot - S2.yTop); }
  function curve(fn, upto) {
    var d = '', first = true;
    for (var i = 0; i <= 120; i++) {
      var tau = 50 + i / 120 * (S2.tauMax - 50);
      if (tau > upto) break;
      d += (first ? 'M' : 'L') + px2(tau).toFixed(1) + ' ' + py2(fn(tau)).toFixed(1);
      first = false;
    }
    return d || 'M0 0';
  }

  // ---------- Scene 4: final mean regret, Sec 5.3 ----------
  var REAL = [
    { n: 'ETC-Doubling', v: 2336.43, c: C.b },
    { n: '修正 MLE-Cycle', v: 2478.64, c: C.gray },
    { n: '修正 半近視眼的', v: 3011.84, c: C.gray },
    { n: 'ETC-LDP ε = 4', v: 7021.67, c: C.a },
    { n: 'ETC-LDP ε = 2', v: 10057.41, c: C.a },
    { n: 'ETC-LDP ε = 1', v: 15591.76, c: C.a },
    { n: 'Mixed ε = 1, p* = 0.1', v: 12666.85, c: '#E8A27C' }
  ];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: d sub-problems (schematic) =====
    var g1 = S.g[0];
    t2(g1, 60, 82, '特徴量が標準基底を順にとる例（論文 1 節、d = 4）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    t2(g1, 70, 140, '期間 T', '', { 'font-size': 15, fill: C.muted });
    el('rect', { x: 70, y: 152, width: 520, height: 46, rx: 8, fill: '#F2F4F7', stroke: C.hair }, g1);
    S.s1blocks = [0, 1, 2, 3].map(function (i) {
      var g = el('g', {}, g1), x = 70 + i * 130;
      el('rect', { x: x + 3, y: 155, width: 124, height: 40, rx: 6, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, g);
      t2(g, x + 65, 181, 'z = e' + '<tspan baseline-shift="sub" font-size="70%">' + (i + 1) + '</tspan>', '', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
      t2(g, x + 65, 226, '長さ T/d', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      var bar = el('rect', { x: x + 40, y: 300, width: 50, height: 0, rx: 4, fill: C.b }, g);
      var lab = t2(g, x + 65, 286, '√(T/d)', '', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
      return { g: g, bar: bar, lab: lab };
    });
    el('line', { x1: 70, y1: 360, x2: 590, y2: 360, stroke: C.ink, 'stroke-width': 1.2 }, g1);
    t2(g1, 70, 380, '各小問題の regret（特徴量なしの最適値）', '', { 'font-size': 14, fill: C.muted });
    S.s1sum = el('g', {}, g1);
    el('rect', { x: 70, y: 404, width: 520, height: 76, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.s1sum);
    t2(S.s1sum, 330, 450, 'd × √(T/d) = √(dT)', '', { 'font-size': 24, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 150, '従来の上界', '', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 188, 'Õ(d√T)', '', { 'font-size': 24, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 220, 'MLE-Cycle、半近視眼的な', '', { 'font-size': 15, fill: C.ink });
    t2(p1, PX, 246, '方策、UCB', '', { 'font-size': 15, fill: C.ink });
    S.p1b = el('g', {}, g1);
    t2(S.p1b, PX, 314, '本論文の上界', '', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    t2(S.p1b, PX, 352, 'Õ(√(dT))', '', { 'font-size': 24, 'font-weight': 700, fill: C.b });
    t2(S.p1b, PX, 384, '√d 倍の改善', '', { 'font-size': 15, fill: C.ink });
    t2(g1, 940, 518, '模式図（論文 1 節の直感）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: ETC trade-off =====
    var g2 = S.g[1];
    t2(g2, 60, 82, 'ETC の regret ≈ 探索 τ ＋ 活用 dT/τ（定数を除く、d = 4、T = 10,000）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: S2.x0, y1: S2.yBot, x2: S2.x1 + 10, y2: S2.yBot, stroke: C.ink, 'stroke-width': 1.4 }, g2);
    el('line', { x1: S2.x0, y1: S2.yBot, x2: S2.x0, y2: S2.yTop - 14, stroke: C.ink, 'stroke-width': 1.4 }, g2);
    t2(g2, S2.x1, S2.yBot + 34, '探索の長さ τ', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    t2(g2, S2.x0 + 8, S2.yTop - 22, 'regret（模式）', '', { 'font-size': 14.5, fill: C.muted });
    [0, 200, 400, 600, 800].forEach(function (tau) {
      t2(g2, px2(tau), S2.yBot + 20, String(tau), '', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    });
    S.s2exp = el('path', { d: '', fill: 'none', stroke: C.gray, 'stroke-width': 2.2, 'stroke-dasharray': '6 5' }, g2);
    S.s2exl = el('path', { d: '', fill: 'none', stroke: C.muted, 'stroke-width': 2.2, 'stroke-dasharray': '2 4' }, g2);
    S.s2sum = el('path', { d: '', fill: 'none', stroke: C.b, 'stroke-width': 3.4 }, g2);
    S.s2l1 = t2(g2, px2(700) + 6, py2(700) + 30, '探索 τ', '', { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'middle' });
    S.s2l2 = t2(g2, px2(70) + 14, py2(40000 / 70) + 4, '活用 dT/τ', '', { 'font-size': 14.5, fill: C.muted });
    S.s2min = el('g', {}, g2);
    el('line', { x1: px2(200), x2: px2(200), y1: py2(400), y2: S2.yBot, stroke: C.b, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, S.s2min);
    el('circle', { cx: px2(200), cy: py2(400), r: 7, fill: C.b }, S.s2min);
    t2(S.s2min, px2(200) + 12, py2(400) + 30, 'τ = √(dT) = 200', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 144, 'なぜ2乗で効くか', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p2, PX, 184, '最適な価格が区間の内側に', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 210, 'あれば、そこで1次の項が', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 236, '消える。損失は価格のずれ', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 262, 'の2乗になり、活用の regret', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 288, 'は dT/τ に収まる。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 338, '最尤推定は1回だけ。', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    t2(p2, PX, 364, '調整するパラメータもない。', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    t2(g2, 940, 518, '模式図（論文 2.2 節の式 (8) の議論、定数を除く）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: LDP pipeline (schematic) =====
    var g3 = S.g[2];
    t2(g3, 60, 82, 'ETC-LDP：価格は端末で計算し、売り手には乱した勾配だけを送る', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    // device box
    el('rect', { x: 60, y: 120, width: 250, height: 250, rx: 14, fill: '#F2F4F7', stroke: C.hair, 'stroke-width': 1.5 }, g3);
    t2(g3, 185, 150, '顧客の端末', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    S.s3raw = t2(g3, 185, 196, '生のデータ (z<tspan baseline-shift="sub" font-size="70%">t</tspan>, p<tspan baseline-shift="sub" font-size="70%">t</tspan>, y<tspan baseline-shift="sub" font-size="70%">t</tspan>)', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    S.s3grad = t2(g3, 185, 248, '勾配を切り詰める', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    S.s3ball = t2(g3, 185, 300, 'L2 球の機構で乱す', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.s3arrow1 = el('path', { d: 'M185 206 L185 230 M185 258 L185 282', stroke: C.muted, 'stroke-width': 2, fill: 'none' }, g3);
    // seller box
    el('rect', { x: 400, y: 120, width: 200, height: 250, rx: 14, fill: '#fff', stroke: C.ink, 'stroke-width': 1.5 }, g3);
    t2(g3, 500, 150, '売り手', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    t2(g3, 500, 214, 'w<tspan baseline-shift="sub" font-size="70%">t</tspan> だけで', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    t2(g3, 500, 238, '確率的勾配法の', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    t2(g3, 500, 262, '更新をする', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    S.s3pkt = el('g', {}, g3);
    el('circle', { cx: 0, cy: 0, r: 16, fill: C.a }, S.s3pkt);
    t2(S.s3pkt, 0, 5, 'w', '', { 'font-size': 15, 'font-weight': 700, fill: '#fff', 'text-anchor': 'middle' });
    el('line', { x1: 312, y1: 300, x2: 396, y2: 300, stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, g3);
    S.s3eff = el('g', {}, g3);
    el('rect', { x: 60, y: 396, width: 540, height: 90, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, S.s3eff);
    t2(S.s3eff, 330, 432, 'LDP の顧客1人 ＝ 非公開の顧客 ε' + sup('2') + '/d 人分', '', { 'font-size': 19, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    t2(S.s3eff, 330, 464, '有効な標本の大きさが τ から τε' + sup('2') + '/d に縮む（3.2 節）', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 144, '最適な regret', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.ink });
    t2(p3, PX, 182, '非公開', '', { 'font-size': 15, fill: C.muted });
    t2(p3, PX, 212, 'Õ(√(dT))', '', { 'font-size': 22, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 254, 'ε-LDP', '', { 'font-size': 15, fill: C.muted });
    t2(p3, PX, 284, 'Õ(d√T/ε)', '', { 'font-size': 22, 'font-weight': 700, fill: C.a });
    t2(p3, PX, 330, '上界と下界が一致し、', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 356, 'プライバシーの代償は', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 382, '√d/ε 倍と分かった。', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.a });
    t2(g3, 940, 518, '模式図（論文 3 節・Theorem 3.2・4.2）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: real data bars =====
    var g4 = S.g[3];
    t2(g4, 60, 82, '自動車ローンのデータでの最終的な平均 regret（T = 208,085、500 回）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var bx0 = 250, bx1 = 600, vmax = 16000;
    S.s4 = REAL.map(function (r, i) {
      var y = 112 + i * 50, g = el('g', {}, g4);
      t2(g, bx0 - 12, y + 23, r.n, '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      var bar = el('rect', { x: bx0, y: y + 4, width: 0, height: 28, rx: 4, fill: r.c }, g);
      var lab = t2(g, 0, y + 24, Math.round(r.v).toLocaleString('en-US'), '', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });
      return { g: g, bar: bar, lab: lab, w: r.v / vmax * (bx1 - bx0), t: 24.6 + i * 0.45 };
    });
    el('line', { x1: bx0, y1: 108, x2: bx0, y2: 112 + REAL.length * 50 - 10, stroke: C.ink, 'stroke-width': 1.4 }, g4);
    var p4 = S.p4 = el('g', {}, g4);
    el('rect', { x: PX + 10, y: 120, width: 260, height: 150, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6 }, p4);
    t2(p4, PX + 26, 152, 'ε = 1 の ETC-LDP', '', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    t2(p4, PX + 26, 188, 'regret は約 6 倍', '', { 'font-size': 21, 'font-weight': 700, fill: C.a });
    t2(p4, PX + 26, 220, '収益の損失に換算して', '', { 'font-size': 14.5, fill: C.ink });
    t2(p4, PX + 26, 246, '約 1,326 万ドル', '', { 'font-size': 14.5, fill: C.ink });
    el('rect', { x: PX + 10, y: 290, width: 260, height: 118, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, p4);
    t2(p4, PX + 26, 322, '非公開の顧客が 10% なら', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 26, 354, '損失を約 292 万ドル', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 26, 382, '（約 23%）減らせた', '', { 'font-size': 14.5, fill: C.ink });
    t2(g4, 940, 518, '論文 5.3 節の本文の数値から作図（単位は千ドル）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: takeaway + title card =====
    var g5 = S.g[4];
    var badges = [
      { y: 60, col: C.b, soft: C.bsoft, title: '非公開：Õ(√(dT)) で下界に一致', desc: 'ETC（探索 √(dT) 回、最尤推定は1回）と supCB。従来の Õ(d√T) を √d 倍改善（Theorem 2.2・4.1）。' },
      { y: 144, col: C.a, soft: '#FCEBDF', title: 'ε-LDP：Õ(d√T/ε) で下界に一致', desc: '乱した勾配による確率的勾配法の ETC-LDP。プライバシーの代償は √d/ε 倍（Theorem 3.2・4.2）。' },
      { y: 228, col: C.ink, soft: '#F2F4F7', title: '好みが混ざる場合は両者の間をつなぐ', desc: '非公開の顧客の割合 p* に応じて探索を短くする ETC-LDP-Mixed（Theorem 3.3）。' }
    ];
    S.s5b = badges.map(function (b) {
      var bg = el('g', {}, g5);
      el('rect', { x: 60, y: b.y, width: 840, height: 70, rx: 12, fill: b.soft, stroke: b.col, 'stroke-width': 1.5 }, bg);
      t2(bg, 82, b.y + 29, b.title, '', { 'font-size': 17, 'font-weight': 700, fill: b.col });
      t2(bg, 82, b.y + 55, b.desc, '', { 'font-size': 14.5, fill: C.ink });
      return bg;
    });
    S.s5card = el('g', {}, g5);
    el('rect', { x: 60, y: 326, width: 840, height: 166, rx: 14, fill: '#16202E' }, S.s5card);
    t2(S.s5card, 88, 360, 'JASA · 2026 · arXiv 2406.02424', '', { 'font-size': 14, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 396, 'Contextual Dynamic Pricing: Algorithms, Optimality,', '', { 'font-size': 20, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 422, 'and Local Differential Privacy Constraints', '', { 'font-size': 20, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 452, 'Zifeng Zhao, Feiyu Jiang, Yi Yu（Notre Dame, Fudan, Warwick）', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 478, 'https://arxiv.org/abs/2406.02424  ·  doi.org/10.1080/01621459.2026.2615188', '', { 'font-size': 14, fill: '#94A3B8' });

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
      S.s1blocks.forEach(function (b, i) {
        op(b.g, seg(t, 0.4 + i * 0.5, 0.9 + i * 0.5));
        var k = seg(t, 2.6 + i * 0.35, 3.3 + i * 0.35);
        b.bar.setAttribute('y', (360 - 60 * k).toFixed(1));
        b.bar.setAttribute('height', (60 * k).toFixed(1));
        op(b.lab, k);
      });
      op(S.s1sum, seg(t, 4.6, 5.3));
      op(S.p1, seg(t, 0.8, 1.6));
      op(S.p1b, seg(t, 5.4, 6.2));
    }

    // Scene 2
    if (a2 > 0.002) {
      var u = 50 + seg(t, 8.5, 11.5) * (S2.tauMax - 50);
      S.s2exp.setAttribute('d', curve(function (x) { return x; }, u));
      S.s2exl.setAttribute('d', curve(function (x) { return S2.dT / x; }, u));
      S.s2sum.setAttribute('d', curve(function (x) { return x + S2.dT / x; }, 50 + seg(t, 10.0, 12.6) * (S2.tauMax - 50)));
      op(S.s2l1, seg(t, 11.0, 11.6)); op(S.s2l2, seg(t, 9.0, 9.6));
      op(S.s2min, seg(t, 12.8, 13.5));
      op(S.p2, seg(t, 9.4, 10.2));
    }

    // Scene 3
    if (a3 > 0.002) {
      op(S.s3raw, seg(t, 16.5, 17.0));
      op(S.s3grad, seg(t, 17.2, 17.7));
      op(S.s3ball, seg(t, 17.9, 18.4));
      op(S.s3arrow1, seg(t, 17.0, 17.6));
      var k3 = seg(t, 18.6, 20.0);
      S.s3pkt.setAttribute('transform', 'translate(' + (320 + 160 * k3).toFixed(1) + ' ' + (300).toFixed(1) + ')');
      op(S.s3pkt, seg(t, 18.4, 18.7) * (1 - seg(t, 20.0, 20.4)));
      op(S.s3eff, seg(t, 20.4, 21.1));
      op(S.p3, seg(t, 21.0, 21.8));
    }

    // Scene 4
    if (a4 > 0.002) {
      S.s4.forEach(function (it) {
        var k = seg(t, it.t, it.t + 0.8);
        it.bar.setAttribute('width', (it.w * k).toFixed(1));
        it.lab.querySelector('text').setAttribute('x', (250 + it.w * k + 8).toFixed(1));
        op(it.lab, seg(t, it.t + 0.6, it.t + 0.9));
      });
      op(S.p4, seg(t, 28.6, 29.4));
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
