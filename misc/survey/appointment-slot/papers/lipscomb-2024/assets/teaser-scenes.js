// =====================================================================
// teaser-scenes.js — N. Lipscomb, X. Liu, V. G. Kulkarni,
// Asymptotically Optimal Appointment Scheduling in the Presence of Patient Unpunctuality
// (arXiv:2412.18215, 2024), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: appointments a_i, arrivals T_i = a_i + U_i, and the doctor's busy / idle / overtime (模式図, toy values).
// Scene 2: the QCP objective (eq. (3)) and why it is hard (Sec 1, Sec 3).
// Scene 3: fluid limit — scaled arrival staircases approach H(t) as n grows (模式図, toy values; Sec 4.1-5).
// Scene 4: mean cost of Actual / ZU / QP schedules, deterministic service times (Table 1).
// Scene 5: takeaway badges + title card.
// Colours: orange = unpunctuality costs, the hard QCP, baseline schedules (Actual, ZU);
//          blue   = fluid limit, FCP / QP and the proposed schedule.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '患者は予約時刻より早く来たり遅れて来たりするので、<span class="A">待ち・空き・残業が同時に生じる</span>。', en: '' },
    { ja: '収益から3つの費用を引いた期待値を最大にしたいが、この問題は非線形で、<span class="A">患者が多いと従来の解き方では計算が重い</span>。', en: '' },
    { ja: '患者を増やした極限では到着数が決定論的な曲線に近づくので、<span class="B">予約の配分を選ぶ決定論的な問題に置き換えて二次計画で解く</span>。', en: '' },
    { ja: '1人の医師の 492 日分の実データで、遅刻を見込んだ予約表は<span class="B">実際の予約表より費用が 9.17〜12.55% 低かった</span>（診療時間が一定のとき）。', en: '' },
    { ja: 'この予約表は患者が多いほど最適に近づき、遅刻の分布が連続でもブロック予約が最適になることがある。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 680;
  var ASOFT = '#FCEBDF';
  function op(node, v) { node.setAttribute('opacity', v.toFixed(3)); }

  // ---------- Scene 1 toy schedule (x in px; t = 0 at X0, T at XT) ----------
  var X0 = 90, XT = 560;
  var AP = [110, 170, 230, 290, 350, 410, 470, 530];        // appointment times
  var UU = [40, -35, 5, 70, -50, -10, 55, -25];             // unpunctuality (toy)
  var SV = 55;                                               // service time (toy, constant)
  var Y_A = 175, Y_T = 275, Y_D = 372;
  function fifo() {
    var arr = AP.map(function (a, i) { return { i: i, t: a + UU[i] }; }).sort(function (p, q) { return p.t - q.t; });
    var free = X0, busy = [], idle = [], wait = [];
    arr.forEach(function (p) {
      if (p.t > free) { idle.push([free, p.t]); free = p.t; }
      else if (p.t < free) wait.push({ i: p.i, a: p.t, b: free });
      busy.push([free, free + SV]); free += SV;
    });
    return { busy: busy, idle: idle, wait: wait, end: free };
  }

  // ---------- Scene 3 toy fluid limit ----------
  var F3 = { x0: 90, x1: 560, yB: 440, yT: 150, vMax: 1.1 };
  function fx(t) { return F3.x0 + t * (F3.x1 - F3.x0); }
  function fy(v) { return F3.yB - v / F3.vMax * (F3.yB - F3.yT); }
  var UM = -0.03, US = 0.07, A0 = 0.08, A1 = 0.92;           // toy: N(UM, US^2), A uniform on [A0, A1]
  function Phi(z) {                                          // standard normal CDF (Abramowitz-Stegun 7.1.26)
    var s = z < 0 ? -1 : 1, x = Math.abs(z) / Math.SQRT2, k = 1 / (1 + 0.3275911 * x);
    var y = 1 - (((((1.061405429 * k - 1.453152027) * k) + 1.421413741) * k - 0.284496736) * k + 0.254829592) * k * Math.exp(-x * x);
    return 0.5 * (1 + s * y);
  }
  function Hfun(t) {
    var sum = 0, N = 200;
    for (var j = 0; j < N; j++) { var s = A0 + (j + 0.5) / N * (A1 - A0); sum += Phi((t - s - UM) / US); }
    return sum / N;
  }
  function stairPath(n, seed) {
    var r = H.rng(seed), ts = [];
    for (var k = 0; k < n; k++) {
      var a = A0 + (k + 0.5) / n * (A1 - A0);
      var u1 = Math.max(r(), 1e-9), u2 = r();
      var z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      ts.push(a + UM + US * z);
    }
    ts.sort(function (p, q) { return p - q; });
    var c = 0, d = '';
    while (c < n && ts[c] <= 0) c++;
    d = 'M' + fx(0).toFixed(1) + ' ' + fy(c / n).toFixed(1);
    for (var i = c; i < n && ts[i] <= 1; i++) {
      var x = fx(ts[i]).toFixed(1);
      d += 'L' + x + ' ' + fy(i / n).toFixed(1) + 'L' + x + ' ' + fy((i + 1) / n).toFixed(1);
      c = i + 1;
    }
    d += 'L' + fx(1).toFixed(1) + ' ' + fy(c / n).toFixed(1);
    return d;
  }
  var NS3 = [{ n: 12, a: 16.8, b: 18.8 }, { n: 40, a: 18.8, b: 20.6 }, { n: 300, a: 20.6, b: 24.2 }];

  // ---------- Scene 4 data (Table 1: deterministic service times) ----------
  var CI = [50, 75, 100, 150];
  var ACT = [36.44, 37.39, 38.33, 40.22];
  var ZU = [34.32, 35.36, 36.40, 38.49];
  var QP = [31.86, 33.02, 34.19, 36.51];
  var IMP = ['12.55', '11.63', '10.76', '9.17'];
  var B4 = { x0: 170, x1: 560, vMax: 45, y0: 138, gh: 86, bh: 20 };
  function bx(v) { return B4.x0 + v / B4.vMax * (B4.x1 - B4.x0); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: unpunctual arrivals (schematic) =====
    var g1 = S.g[0], q = fifo();
    t2(g1, 60, 82, '予約時刻、実際の到着、医師の時間（模式図）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    [Y_A, Y_T].forEach(function (y) { el('line', { x1: X0, y1: y, x2: XT + 60, y2: y, stroke: C.gray, 'stroke-width': 1.4 }, g1); });
    t2(g1, X0, Y_A - 24, '予約時刻 aᵢ', '', { 'font-size': 15, fill: C.muted });
    t2(g1, X0, Y_T - 24, '実際の到着 Tᵢ = aᵢ + Uᵢ', '', { 'font-size': 15, fill: C.muted });
    t2(g1, X0, Y_D - 16, '医師（着いた順に診る）', '', { 'font-size': 15, fill: C.muted });
    el('line', { x1: XT, y1: 128, x2: XT, y2: Y_D + 52, stroke: C.ink, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, g1);
    t2(g1, XT, Y_D + 72, '終業 T', '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    S.s1t = AP.map(function (a) {
      return el('line', { x1: a, y1: Y_A - 9, x2: a, y2: Y_A + 9, stroke: C.ink, 'stroke-width': 2.4 }, g1);
    });
    S.s1l = AP.map(function (a, i) {
      return el('line', { x1: a, y1: Y_A, x2: a, y2: Y_A, stroke: C.a, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }, g1);
    });
    S.s1d = AP.map(function (a) { return el('circle', { cx: a, cy: Y_A, r: 7, fill: C.a }, g1); });
    S.s1w = q.wait.map(function (w) {
      return el('line', { x1: w.a, y1: Y_T + 16, x2: w.b, y2: Y_T + 16, stroke: C.a, 'stroke-width': 4, 'stroke-linecap': 'round' }, g1);
    });
    S.s1wl = t2(g1, 175, Y_T + 40, '待ち', '', { 'font-size': 14, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    S.s1swap = t2(g1, 330, Y_T + 40, '順番が入れ替わる', '', { 'font-size': 14, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    S.s1b = q.busy.map(function (b) {
      return el('rect', { x: b[0] + 1, y: Y_D, width: b[1] - b[0] - 2, height: 30, rx: 4, fill: b[1] > XT + 1 ? C.a : C.gray }, g1);
    });
    S.s1i = q.idle.map(function (b) {
      return el('rect', { x: b[0], y: Y_D, width: b[1] - b[0], height: 30, fill: ASOFT, stroke: C.a, 'stroke-width': 1.2, 'stroke-dasharray': '3 2' }, g1);
    });
    S.s1il = t2(g1, (q.idle[2][0] + q.idle[2][1]) / 2, Y_D + 52, '空き', '', { 'font-size': 14, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    S.s1ol = t2(g1, (XT + q.end) / 2, Y_D - 10, '残業', '', { 'font-size': 14, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    S.s1q = q;
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 140, '到着のずれ', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 178, 'Tᵢ = aᵢ + Uᵢ', '', { 'font-size': 17, fill: C.ink });
    t2(p1, PX, 210, 'Uᵢ < 0：早く来る', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 236, 'Uᵢ > 0：遅れて来る', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 272, 'Uᵢ の分布 F(t, aᵢ) は', '', { 'font-size': 15.5, fill: C.muted });
    t2(p1, PX, 298, '予約時刻によって変わってよい', '', { 'font-size': 15.5, fill: C.muted });
    t2(p1, PX, 346, '待ち・空き・残業が', '', { 'font-size': 16.5, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 374, '同時に生じる', '', { 'font-size': 16.5, 'font-weight': 700, fill: C.a });
    t2(g1, 940, 518, '模式図（論文 3 節の設定、値は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: the QCP and why it is hard =====
    var g2 = S.g[1];
    t2(g2, 60, 82, '期待純収益を最大にする予約表（QCP、論文の式 (3)）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var terms = [
      { h: '報酬', f: 'r · E(T)', c: C.ink, bg: '#F2F4F7', s: '' },
      { h: '待ち', f: 'c_w ∫Q dt', c: C.a, bg: ASOFT, s: '−' },
      { h: '空き', f: 'c_i · I(T)', c: C.a, bg: ASOFT, s: '−' },
      { h: '残業', f: 'c_o · O(T)', c: C.a, bg: ASOFT, s: '−' }
    ];
    S.s2t = terms.map(function (tm, i) {
      var x = 60 + i * 132, g = el('g', {}, g2);
      if (tm.s) t2(g, x - 10, 158, tm.s, '', { 'font-size': 22, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
      el('rect', { x: x, y: 112, width: 112, height: 78, rx: 10, fill: tm.bg, stroke: tm.c, 'stroke-width': 1.6 }, g);
      t2(g, x + 56, 142, tm.h, '', { 'font-size': 16, 'font-weight': 700, fill: tm.c, 'text-anchor': 'middle' });
      t2(g, x + 56, 172, tm.f, '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      return g;
    });
    S.s2dec = el('g', {}, g2);
    t2(S.s2dec, 60, 236, '決めるもの：人数 m と予約時刻 a₁ ≤ a₂ ≤ … ≤ aₘ', '', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    var r2 = H.rng(11);
    S.s2rows = [0, 1, 2].map(function (k) {
      var y = 262 + k * 36, sets = [];
      el('line', { x1: 60, y1: y + 12, x2: 580, y2: y + 12, stroke: C.gray, 'stroke-width': 1.2 }, S.s2dec);
      for (var v = 0; v < 4; v++) {
        var g = el('g', {}, S.s2dec), m = 7 + Math.floor(r2() * 6);
        for (var j = 0; j < m; j++) {
          var x = 70 + r2() * 500;
          el('line', { x1: x, y1: y, x2: x, y2: y + 24, stroke: C.ink, 'stroke-width': 2.2 }, g);
        }
        sets.push(g);
      }
      return sets;
    });
    S.s2box = el('g', {}, g2);
    el('rect', { x: 60, y: 384, width: 540, height: 100, rx: 12, fill: ASOFT, stroke: C.a, 'stroke-width': 2 }, S.s2box);
    t2(S.s2box, 330, 418, '強い非線形性があり、最適に解くのは難しい', '', { 'font-size': 18, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    t2(S.s2box, 330, 448, '混合整数計画・ロバスト最適化・局所探索は', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    t2(S.s2box, 330, 472, '患者数が増えると計算が手に負えなくなる（1 節）', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 140, 'QCP の難しさ', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.a });
    t2(p2, PX, 180, '到着は確率的で、', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 206, '順番も入れ替わる。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 244, '費用は予約時刻の', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 270, '非線形な関数になる。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 308, '人数 m も同時に選ぶ。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 356, '1日に 100 人以上を診る', '', { 'font-size': 15, fill: C.muted });
    t2(p2, PX, 380, '接種会場などで影響が大きい', '', { 'font-size': 15, fill: C.muted });
    t2(g2, 940, 518, '論文 1 節・3 節', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: fluid limit (schematic, toy values) =====
    var g3 = S.g[2];
    t2(g3, 60, 82, '到着の累積数を n で割ると、n が大きいほど H(t) に近づく', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: F3.x0, y1: F3.yB, x2: F3.x1 + 12, y2: F3.yB, stroke: C.ink, 'stroke-width': 1.4 }, g3);
    el('line', { x1: F3.x0, y1: F3.yB, x2: F3.x0, y2: F3.yT - 14, stroke: C.ink, 'stroke-width': 1.4 }, g3);
    t2(g3, F3.x0, F3.yB + 24, '0', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    t2(g3, F3.x1, F3.yB + 24, 'T', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    t2(g3, (F3.x0 + F3.x1) / 2, F3.yB + 30, '時刻 t', '', { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'middle' });
    t2(g3, F3.x0 + 10, F3.yT - 22, '到着の累積数 ÷ n', '', { 'font-size': 14.5, fill: C.muted });
    var hd = '';
    for (var i = 0; i <= 120; i++) { var tt = i / 120; hd += (i ? 'L' : 'M') + fx(tt).toFixed(1) + ' ' + fy(Hfun(tt)).toFixed(1); }
    S.s3H = el('path', { d: hd, fill: 'none', stroke: C.b, 'stroke-width': 4, 'stroke-linejoin': 'round' }, g3);
    S.s3Hl = t2(g3, fx(0.66) + 18, fy(Hfun(0.66)) + 34, 'H(t)', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    S.s3st = NS3.map(function (o, k) {
      var g = el('g', {}, g3);
      el('path', { d: stairPath(o.n, 21 + k), fill: 'none', stroke: C.ink, 'stroke-width': o.n > 100 ? 1.4 : 2, 'stroke-linejoin': 'round' }, g);
      t2(g, fx(0.06), fy(0.86), 'n = ' + o.n, '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
      return g;
    });
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 140, '流体近似', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 176, 'H(t) = m̄ ∫ F(t − s, s) dA(s)', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 210, '待ち q(t) と空き i(t) は', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 236, 'H(t) − μ̄t から決まる。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 284, '予約の配分 A(t) を選ぶ', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    t2(p3, PX, 310, '決定論的な問題（FCP）に', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    t2(p3, PX, 336, '置き換える。', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    t2(p3, PX, 380, '時間を K 等分すると', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 406, '線形制約つき二次計画になる。', '', { 'font-size': 15.5, fill: C.ink });
    t2(g3, 940, 518, '模式図（論文 4.1〜5 節、値は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Table 1 =====
    var g4 = S.g[3];
    t2(g4, 60, 82, '費用の平均（小さいほどよい）：492 日、診療時間は一定', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var leg = [['Actual（実際）', ASOFT, C.a], ['ZU（遅刻なしと仮定）', C.a, C.a], ['QP（本論文）', C.b, C.b]];
    leg.forEach(function (L, k) {
      var x = 60 + [0, 150, 350][k];
      el('rect', { x: x, y: 104, width: 16, height: 16, rx: 3, fill: L[1], stroke: L[2], 'stroke-width': 1.4 }, g4);
      t2(g4, x + 22, 117, L[0], '', { 'font-size': 14, fill: C.ink });
    });
    [0, 10, 20, 30, 40].forEach(function (v) {
      el('line', { x1: bx(v), x2: bx(v), y1: B4.y0 + 2, y2: B4.y0 + 4 * B4.gh - 8, stroke: v ? '#E5E9F0' : C.ink, 'stroke-width': v ? 1 : 1.4 }, g4);
      t2(g4, bx(v), B4.y0 + 4 * B4.gh + 10, String(v), '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    S.s4 = CI.map(function (c, k) {
      var y = B4.y0 + k * B4.gh + 6;
      t2(g4, 60, y + 38, 'cᵢ = ' + c, '', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
      return [[ACT[k], ASOFT, C.a], [ZU[k], C.a, C.a], [QP[k], C.b, C.b]].map(function (b, j) {
        var yy = y + j * (B4.bh + 3);
        var r = el('rect', { x: B4.x0, y: yy, width: 0, height: B4.bh, rx: 3, fill: b[1], stroke: b[2], 'stroke-width': 1.2 }, g4);
        var lab = t2(g4, bx(b[0]) + 6, yy + 15.5, b[0].toFixed(2), '', { 'font-size': 14, 'font-weight': j === 2 ? 700 : 500, fill: j === 2 ? C.b : C.ink });
        return { r: r, lab: lab, w: bx(b[0]) - B4.x0 };
      });
    });
    var p4 = S.p4 = el('g', {}, g4);
    el('rect', { x: PX, y: 112, width: 262, height: 196, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, p4);
    t2(p4, PX + 16, 142, '実際の予約表に対する', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 166, 'QP の費用の相対改善', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    CI.forEach(function (c, k) {
      t2(p4, PX + 16, 200 + k * 27, 'cᵢ = ' + c, '', { 'font-size': 15, fill: C.ink });
      t2(p4, PX + 240, 200 + k * 27, IMP[k] + '%', '', { 'font-size': 17, 'font-weight': 700, fill: C.b, 'text-anchor': 'end' });
    });
    el('rect', { x: PX, y: 324, width: 262, height: 92, rx: 12, fill: '#F2F4F7', stroke: '#CBD2DC', 'stroke-width': 1.4 }, p4);
    t2(p4, PX + 16, 354, '遅刻を無視した ZU の', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX + 16, 380, '相対改善は', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX + 16, 404, '4.17〜5.63%', '', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    t2(g4, 940, 518, '論文 Table 1（1人の医師、1日 60 人以上の 492 日。信頼区間は省略）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: takeaway + title card =====
    var g5 = S.g[4];
    var badges = [
      { y: 52, title: 'FCP の解から作る予約表が漸近最適', desc: '処理能力と患者数を n 倍にした極限で上界に到達し、誤差は O(√n)（Theorem 4.16・4.18）。' },
      { y: 136, title: '線形制約つき二次計画で計算できる', desc: '時間を K 等分し、K を大きくすると最適値が FCP に収束する（5 節）。' },
      { y: 220, title: '連続な遅刻でもブロック予約が最適になりうる', desc: '正規分布や一様分布の遅刻では、患者をまとめて入れる階段状の予約表になる（6.1 節）。' }
    ];
    S.s5b = badges.map(function (b) {
      var bg = el('g', {}, g5);
      el('rect', { x: 60, y: b.y, width: 840, height: 70, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, bg);
      t2(bg, 82, b.y + 29, b.title, '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
      t2(bg, 82, b.y + 55, b.desc, '', { 'font-size': 14.5, fill: C.ink });
      return bg;
    });
    S.s5card = el('g', {}, g5);
    el('rect', { x: 60, y: 318, width: 840, height: 174, rx: 14, fill: '#16202E' }, S.s5card);
    t2(S.s5card, 88, 352, 'arXiv · 2024 · 2412.18215', '', { 'font-size': 14, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 388, 'Asymptotically Optimal Appointment Scheduling', '', { 'font-size': 21, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 416, 'in the Presence of Patient Unpunctuality', '', { 'font-size': 21, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 448, 'Nikolai Lipscomb, Xin Liu, Vidyadhar G. Kulkarni（UNC Chapel Hill, Amazon.com Inc.）', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 474, 'https://arxiv.org/abs/2412.18215', '', { 'font-size': 14, fill: '#94A3B8' });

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
      S.s1t.forEach(function (n, i) { op(n, seg(t, 0.4 + i * 0.1, 0.8 + i * 0.1)); });
      AP.forEach(function (a, i) {
        var k = seg(t, 1.6 + i * 0.15, 2.8 + i * 0.15);
        var x = a + UU[i] * k, y = Y_A + (Y_T - Y_A) * k;
        var d = S.s1d[i]; d.setAttribute('cx', x.toFixed(1)); d.setAttribute('cy', y.toFixed(1));
        op(d, seg(t, 0.4 + i * 0.1, 0.8 + i * 0.1));
        var l = S.s1l[i]; l.setAttribute('x2', x.toFixed(1)); l.setAttribute('y2', y.toFixed(1));
        op(l, k > 0.01 ? 0.9 : 0);
      });
      op(S.s1swap, seg(t, 3.6, 4.1));
      var q = S.s1q, tl = X0 + (q.end - X0) * seg(t, 4.0, 6.2);
      S.s1b.forEach(function (r, i) {
        var b = q.busy[i], w = Math.max(0, Math.min(b[1], tl) - b[0] - 2);
        r.setAttribute('width', w.toFixed(1));
      });
      S.s1i.forEach(function (r, i) { op(r, tl >= q.idle[i][1] ? 1 : 0); });
      S.s1w.forEach(function (r, i) { op(r, tl >= q.wait[i].b ? 1 : 0); });
      op(S.s1wl, seg(t, 5.0, 5.4));
      op(S.s1il, seg(t, 5.6, 6.0));
      op(S.s1ol, seg(t, 6.2, 6.6));
      op(S.p1, seg(t, 1.0, 1.8));
    }

    // Scene 2
    if (a2 > 0.002) {
      S.s2t.forEach(function (g, i) { op(g, seg(t, 8.5 + i * 0.5, 9.0 + i * 0.5)); });
      op(S.s2dec, seg(t, 10.6, 11.2));
      var phase = Math.floor(Math.max(0, t - 10.6) / 0.7) % 4;
      S.s2rows.forEach(function (sets, k) { sets.forEach(function (g, v) { op(g, v === (phase + k) % 4 ? 1 : 0); }); });
      op(S.s2box, seg(t, 12.4, 13.2));
      op(S.p2, seg(t, 9.4, 10.2));
    }

    // Scene 3
    if (a3 > 0.002) {
      S.s3st.forEach(function (g, k) {
        var o = NS3[k], on = seg(t, o.a, o.a + 0.4) * (k < 2 ? 1 - seg(t, o.b - 0.3, o.b) : 1);
        op(g, on);
      });
      op(S.s3H, 0.25 + 0.75 * seg(t, 17.6, 18.4));
      op(S.s3Hl, seg(t, 17.8, 18.4));
      op(S.p3, seg(t, 17.2, 18.0));
    }

    // Scene 4
    if (a4 > 0.002) {
      S.s4.forEach(function (grp, k) {
        grp.forEach(function (b, j) {
          var kk = seg(t, 24.6 + j * 1.0 + k * 0.15, 25.6 + j * 1.0 + k * 0.15);
          b.r.setAttribute('width', (b.w * kk).toFixed(1));
          op(b.lab, seg(t, 25.4 + j * 1.0 + k * 0.15, 25.9 + j * 1.0 + k * 0.15));
        });
      });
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
