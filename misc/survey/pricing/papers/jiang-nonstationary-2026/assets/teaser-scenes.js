// =====================================================================
// teaser-scenes.js — F. Jiang, Z. Zhao,
// On Non-Stationary Dynamic Pricing: Adaptivity and Optimality (arXiv:2607.24115), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: the demand parameter changes abruptly (Op2) or smoothly (Op3); the seller does not know which
//          (curves drawn from the definitions of Op2/Op3 in Sec 4.2.1, E(alpha' z) = 2 <-> 4).
// Scene 2: existing non-adaptive methods: fixed monitoring schedules, one method per kind of change
//          (Remark 3.1, Sec 1.2, Sec 2.4).
// Scene 3: MCP-DP: dyadic blocks, randomly scheduled multiscale intervals, LRT > gamma -> restart (模式図).
// Scene 4: average number of restarts of MCP-DP, d = 10, linear demand, (Z1) (Table 1).
// Scene 5: takeaway badges + title card.
// Colours: orange = existing non-adaptive methods (CPDP, MWDP); blue = the proposed MCP-DP.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '需要モデルは急に変わることも徐々に変わることもあり、売り手には<span class="A">どちらの変わり方か分からない</span>。', en: '' },
    { ja: '従来の方法は<span class="A">決まった間隔で検査し、変化の種類ごとに別の方法を使い分けていた</span>。', en: '' },
    { ja: 'MCP-DP は<span class="B">長さの違う検査区間を無作為に入れ、尤度比が閾値を超えたら最初からやり直す</span>。', en: '' },
    { ja: '再起動の平均回数は変化なしで 0、急な変化 3 回で 3.00、<span class="B">滑らかな変化では T とともに増えた</span>。', en: '' },
    { ja: '変化の種類も量も知らずに、急な変化でも徐々の変化でも下界に一致する regret を達成する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 670;
  function sup(s) { return '<tspan baseline-shift="super" font-size="70%">' + s + '</tspan>'; }
  function op(node, v) { node.setAttribute('opacity', v.toFixed(3)); }

  // ---------- Scene 1: Op2 / Op3 attractiveness E(alpha_t' z_t) over t/T ----------
  var S1 = { x0: 110, x1: 590 };
  function attrOp2(u) { return (u > 0.25 && u <= 0.5) || u > 0.75 ? 4 : 2; }
  function attrOp3(u) { var c = Math.cos(10 * Math.PI * u); return (1 + c) / 2 * 2 + (1 - c) / 2 * 4; }
  function path(f, yBase, upto) {
    var d = '', n = Math.max(1, Math.round(400 * upto));
    for (var i = 0; i <= n; i++) {
      var u = i / 400, x = S1.x0 + u * (S1.x1 - S1.x0), y = yBase - (f(u) - 2) / 2 * 70;
      d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    }
    return d;
  }

  // ---------- Scene 3 schematic layout ----------
  var S3 = { x0: 80, u: 30 };           // L = 30 px; blocks [0,1],[1,2],[2,4],[4,8] (in L), restart at 7.2
  var J3 = [ { a: 2.0, b: 2.3, t: 17.4, lam: 0.25 }, { a: 3.0, b: 3.45, t: 18.0, lam: 0.35 },
             { a: 4.0, b: 4.3, t: 18.7, lam: 0.30 }, { a: 5.0, b: 5.6, t: 19.4, lam: 0.40 },
             { a: 6.0, b: 6.3, t: 20.1, lam: 0.55 }, { a: 6.5, b: 7.2, t: 20.8, lam: 1.35 } ];
  function x3(v) { return S3.x0 + v * S3.u; }

  // ---------- Scene 4 data (Table 1) ----------
  var TT = ['1万', '2万', '4万', '6万', '8万', '10万', '20万', '30万', '40万'];
  var OP = [
    { name: 'Op3 滑らかな変化', v: [9.74, 10.79, 18.18, 19.21, 19.93, 20.55, 26.77, 29.29, 30.73], col: C.b, w: 3.4, dash: '' },
    { name: 'Op2 急な変化 3 回', v: [3, 3, 3, 3, 3, 3, 3, 3, 3], col: C.ink, w: 2.6, dash: '7 5' },
    { name: 'Op1 変化なし', v: [0, 0, 0, 0, 0, 0, 0, 0, 0], col: C.muted, w: 2.6, dash: '2 5' }
  ];
  var S4 = { x0: 100, x1: 510, yBot: 430, yTop: 130, rMax: 35 };
  function px4(k) { return S4.x0 + k / 8 * (S4.x1 - S4.x0); }
  function py4(r) { return S4.yBot - r / S4.rMax * (S4.yBot - S4.yTop); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1 =====
    var g1 = S.g[0];
    t2(g1, 60, 82, '製品の魅力 E(α_tᵀz_t) の時間変化（論文 4.2.1 節の設定）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    [[230, '急な変化（Op2）'], [400, '滑らかな変化（Op3）']].forEach(function (r) {
      el('line', { x1: S1.x0, y1: r[0], x2: S1.x1, y2: r[0], stroke: C.ink, 'stroke-width': 1.2 }, g1);
      el('line', { x1: S1.x0, y1: r[0] - 70, x2: S1.x1, y2: r[0] - 70, stroke: '#E5E9F0', 'stroke-width': 1 }, g1);
      t2(g1, S1.x0 - 10, r[0] + 5, '2', '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'end' });
      t2(g1, S1.x0 - 10, r[0] - 65, '4', '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'end' });
      t2(g1, S1.x0, r[0] - 86, r[1], '', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    });
    S.s1a = el('path', { d: '', fill: 'none', stroke: C.ink, 'stroke-width': 3 }, g1);
    S.s1b = el('path', { d: '', fill: 'none', stroke: C.ink, 'stroke-width': 3 }, g1);
    t2(g1, S1.x1, 436, '時刻 t（0 から T）', '', { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'end' });
    S.s1q = el('g', {}, g1);
    el('rect', { x: 110, y: 456, width: 480, height: 44, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6 }, S.s1q);
    t2(S.s1q, 350, 485, '売り手が見るのは z_t, p_t, y_t だけ。どちらの世界か分からない', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 140, '需要モデル', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 174, 'E[y_t] = ψ′(z_tᵀα_t − (z_tᵀβ_t) p_t)', '', { 'font-size': 15, fill: C.ink });
    t2(p1, PX, 222, '急な変化の量', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 250, '定常区間の数 s_T', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 296, '徐々の変化の量', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 324, '特徴量の分布で重みづけた', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 350, '変動量 V_T', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 400, 's_T も V_T も知らない', '', { 'font-size': 16, 'font-weight': 700, fill: C.a });
    t2(g1, 940, 518, '論文の Op2・Op3 の定義から作図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2 =====
    var g2 = S.g[1];
    t2(g2, 60, 82, '従来の方法：決まった間隔で価格実験を入れる', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var rows = [
      { y: 130, name: 'CPDP（Zhao et al., 2026b）', need: '急な変化向け。√T 回ごとに実験', n: 7, rate: '√(s_T T)' },
      { y: 270, name: 'MWDP（Keskin & Zeevi, 2017）', need: 'V を知っている前提で (T/V)' + sup('1/3') + ' 回ごとに実験', n: 11, rate: 'V' + sup('1/3') + 'T' + sup('2/3') }
    ];
    S.s2rows = rows.map(function (r) {
      var g = el('g', {}, g2);
      t2(g, 60, r.y, r.name, '', { 'font-size': 16, 'font-weight': 700, fill: C.a });
      t2(g, 60, r.y + 26, r.need, '', { 'font-size': 14.5, fill: C.ink });
      el('line', { x1: 60, y1: r.y + 70, x2: 600, y2: r.y + 70, stroke: C.ink, 'stroke-width': 1.4 }, g);
      var ticks = [];
      for (var k = 0; k < r.n; k++) {
        var x = 60 + (k + 0.5) * 540 / r.n;
        ticks.push(el('rect', { x: x - 6, y: r.y + 52, width: 12, height: 18, rx: 2, fill: C.a }, g));
      }
      t2(g, 600, r.y + 98, '特徴量なしの最適なオーダー ' + r.rate, '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
      return { g: g, ticks: ticks };
    });
    S.s2box = el('g', {}, g2);
    el('rect', { x: 60, y: 418, width: 540, height: 72, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, S.s2box);
    t2(S.s2box, 330, 448, '片方の変化にしか最適でない', '', { 'font-size': 19, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    t2(S.s2box, 330, 476, '急な変化では変化の大きさと区間の長さの条件も要る', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 144, 'バンディットの適応的な方法も', '', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    t2(p2, PX, 172, 'そのままでは使えない', '', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    t2(p2, PX, 214, '固定された行動の集合で', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 240, '最良の腕の報酬を追う。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 282, '価格では特徴量 z_t が来るたび', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 308, 'に最適な価格も収益も動く', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 334, '（Remark 3.3）。', '', { 'font-size': 15.5, fill: C.ink });
    t2(g2, 940, 518, '論文 1.2 節・Remark 3.1・2.4 節', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3 =====
    var g3 = S.g[2];
    t2(g3, 60, 82, 'MCP-DP の1つのエポック', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.s3blocks = [[0, 1], [1, 2], [2, 4], [4, 8]].map(function (b, j) {
      var g = el('g', {}, g3), xb = Math.min(b[1], 7.2);
      el('rect', { x: x3(b[0]) + 1, y: 110, width: x3(xb) - x3(b[0]) - 2, height: 32, rx: 6, fill: '#F2F4F7', stroke: '#CBD2DC' }, g);
      t2(g, (x3(b[0]) + x3(xb)) / 2, 131, j ? 'B' + j : '初期', '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
      return { g: g, t: 16.3 + j * 0.4 };
    });
    el('line', { x1: x3(0), y1: 160, x2: 600, y2: 160, stroke: C.ink, 'stroke-width': 1.4 }, g3);
    t2(g3, 600, 184, '時刻 t', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.s3E = [[0, 1], [1.62, 2], [3.47, 4]].map(function (e) {
      return el('rect', { x: x3(e[0]), y: 196, width: (e[1] - e[0]) * S3.u, height: 20, rx: 3, fill: '#B8C0CC' }, g3);
    });
    S.s3J = J3.map(function (e, k) {
      var r = el('rect', { x: x3(e.a), y: k === 5 ? 222 : 196, width: (e.b - e.a) * S3.u, height: 20, rx: 3, fill: C.b }, g3);
      return r;
    });
    // LRT gauge
    t2(g3, 80, 300, '検査区間ごとの尤度比 Λ_J', '', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    el('line', { x1: x3(0), y1: 440, x2: 600, y2: 440, stroke: C.ink, 'stroke-width': 1.2 }, g3);
    var yG = 440 - 1.0 * 110;
    el('line', { x1: x3(0), y1: yG, x2: 600, y2: yG, stroke: C.ink, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' }, g3);
    t2(g3, 600, yG - 8, '閾値 γ = c_γ d log(dT)', '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'end' });
    S.s3bars = J3.map(function (e, k) {
      var xc = x3((e.a + e.b) / 2);
      return el('rect', { x: xc - 9, y: 440, width: 18, height: 0, rx: 2, fill: k === 5 ? C.a : C.b }, g3);
    });
    S.s3star = el('g', {}, g3);
    el('line', { x1: x3(7.2), y1: 100, x2: x3(7.2), y2: 470, stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, S.s3star);
    t2(S.s3star, x3(7.2), 494, '★ 不合格 → 再起動', '', { 'font-size': 16, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 130, 'ブロックの長さは倍々', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 160, '中では推定した参照モデルを', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 186, '固定して貪欲な価格を出す。', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 230, '検査区間は無作為に置く', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 260, '短い区間は多く、長い区間', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 286, 'は少なく。大きな急変も', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 312, '小さな変化も見つける。', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 356, 'Λ_J が γ を超えたら', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 386, '新しいエポックを始める。', '', { 'font-size': 15, fill: C.ink });
    t2(g3, 940, 518, '模式図（論文 3 節。位置と値は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4 =====
    var g4 = S.g[3];
    t2(g4, 60, 82, 'MCP-DP の再起動の平均回数（d = 10、線形需要、論文 Table 1）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    [0, 10, 20, 30].forEach(function (r) {
      el('line', { x1: S4.x0, x2: S4.x1, y1: py4(r), y2: py4(r), stroke: r ? '#E5E9F0' : C.ink, 'stroke-width': r ? 1 : 1.4 }, g4);
      t2(g4, S4.x0 - 10, py4(r) + 5, String(r), '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'end' });
    });
    TT.forEach(function (s, k) { t2(g4, px4(k), S4.yBot + 24, s, '', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' }); });
    t2(g4, S4.x1, S4.yBot + 50, '期間 T（目盛りは等間隔でない）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.s4 = OP.map(function (o, oi) {
      var line = el('polyline', { points: '', fill: 'none', stroke: o.col, 'stroke-width': o.w, 'stroke-dasharray': o.dash, 'stroke-linejoin': 'round' }, g4);
      var dots = o.v.map(function (v, k) { return el('circle', { cx: px4(k), cy: py4(v), r: 4.5, fill: o.col }, g4); });
      var ly = [py4(30.73) - 12, py4(3) + 1, py4(0) + 9][oi];
      var lab = t2(g4, oi ? S4.x1 + 10 : S4.x1, ly, o.name, '', { 'font-size': 14, 'font-weight': 700, fill: o.col, 'text-anchor': oi ? 'start' : 'end' });
      return { o: o, line: line, dots: dots, lab: lab };
    });
    var p4 = S.p4 = el('g', {}, g4);
    el('rect', { x: PX, y: 120, width: 270, height: 170, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, p4);
    t2(p4, PX + 16, 152, 'T = 40 万で', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 184, 'Op1 変化なし 0.00', '', { 'font-size': 16, fill: C.ink });
    t2(p4, PX + 16, 214, 'Op2 急な変化 3 回 3.00', '', { 'font-size': 16, fill: C.ink });
    t2(p4, PX + 16, 244, 'Op3 滑らかな変化 30.73', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 272, '（200 回の平均）', '', { 'font-size': 14, fill: C.muted });
    el('rect', { x: PX, y: 306, width: 270, height: 120, rx: 12, fill: '#F2F4F7', stroke: '#CBD2DC', 'stroke-width': 1.4 }, p4);
    t2(p4, PX + 16, 336, '難しい設定 Op5（4.2.2 節）', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });
    t2(p4, PX + 16, 366, 's_T ≍ √T の急な変化で', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX + 16, 394, 'regret が CPDP より', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX + 16, 418, '25〜45% 小さい（d が大きいとき）', '', { 'font-size': 14, 'font-weight': 700, fill: C.b });
    t2(g4, 940, 518, '論文 Table 1 と 4.2.2 節の本文から作図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5 =====
    var g5 = S.g[4];
    var badges = [
      { y: 60, title: '上界 Õ(√(d s_T T) ∧ {√(dT) + d' + sup('1/3') + 'V_T' + sup('1/3') + 'T' + sup('2/3') + '})', desc: '変化の種類も s_T も V_T も知らずに達成する（Theorem 3.1）。' },
      { y: 144, title: '次元 d まで含めた下界と一致', desc: 'Assouad の補題で d への依存まで示した下界に、対数因子を除いて一致する（Theorem 2.1）。' },
      { y: 228, title: '変化の大きさや区間の長さの条件なし', desc: 'すべての変化点を当てなくてよい。小さな変化は s_T や V_T の項に吸収される（3.3 節）。' }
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
    t2(S.s5card, 88, 362, 'arXiv · 2026 · 2607.24115', '', { 'font-size': 14, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 400, 'On Non-Stationary Dynamic Pricing:', '', { 'font-size': 21, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 428, 'Adaptivity and Optimality', '', { 'font-size': 21, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 458, 'Feiyu Jiang, Zifeng Zhao（Fudan University, University of Notre Dame）', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 482, 'https://arxiv.org/abs/2607.24115', '', { 'font-size': 14, fill: '#94A3B8' });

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

    if (a1 > 0.002) {
      var k1 = seg(t, 0.6, 4.6);
      S.s1a.setAttribute('d', path(attrOp2, 230, k1));
      S.s1b.setAttribute('d', path(attrOp3, 400, k1));
      op(S.s1q, seg(t, 5.0, 5.8));
      op(S.p1, seg(t, 1.2, 2.0));
    }

    if (a2 > 0.002) {
      S.s2rows.forEach(function (r, i) {
        op(r.g, seg(t, 8.4 + i * 1.2, 9.0 + i * 1.2));
        r.ticks.forEach(function (tk, k) { op(tk, seg(t, 8.8 + i * 1.2 + k * 0.12, 9.1 + i * 1.2 + k * 0.12)); });
      });
      op(S.s2box, seg(t, 11.6, 12.4));
      op(S.p2, seg(t, 12.6, 13.4));
    }

    if (a3 > 0.002) {
      S.s3blocks.forEach(function (b) { op(b.g, seg(t, b.t, b.t + 0.4)); });
      S.s3E.forEach(function (r, k) { op(r, seg(t, 16.6 + k * 0.9, 17.0 + k * 0.9)); });
      S.s3J.forEach(function (r, k) { op(r, seg(t, J3[k].t - 0.5, J3[k].t - 0.1)); });
      S.s3bars.forEach(function (r, k) {
        var h = J3[k].lam * 110 * seg(t, J3[k].t, J3[k].t + 0.5);
        r.setAttribute('y', (440 - h).toFixed(1));
        r.setAttribute('height', h.toFixed(1));
      });
      op(S.s3star, seg(t, 21.4, 21.9));
      op(S.p3, seg(t, 17.0, 17.8));
    }

    if (a4 > 0.002) {
      var prog = seg(t, 24.6, 28.6) * 8;
      S.s4.forEach(function (it, oi) {
        var pts = [];
        for (var k = 0; k <= 8; k++) {
          if (k <= prog) pts.push([px4(k), py4(it.o.v[k])]);
          else { var f = prog - (k - 1); if (f > 0) pts.push([px4(k - 1 + f), py4(it.o.v[k - 1] + f * (it.o.v[k] - it.o.v[k - 1]))]); break; }
        }
        it.line.setAttribute('points', pts.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' '));
        it.dots.forEach(function (d, k3) { op(d, prog >= k3 ? 1 : 0); });
        op(it.lab, seg(t, 28.4 + oi * 0.3, 29.0 + oi * 0.3));
      });
      op(S.p4, seg(t, 29.4, 30.2));
    }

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
