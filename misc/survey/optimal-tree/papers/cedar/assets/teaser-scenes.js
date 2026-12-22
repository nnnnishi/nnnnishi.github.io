// =====================================================================
// teaser-scenes.js — Heredia Galleguillos, Li, Chumpitaz-Flores, Hua, CEDAR: CUDA-Enabled
// Decision-Tree Algorithm for Regression (AAAI 2027, arXiv:2612.21706), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: Existing exact methods (MIQP, binarized DP, CPU continuous B&B) and their limits.
// Scene 2: Gap lower bound over root thresholds (endpoints + ambiguous set) prunes whole intervals.
// Scene 3: Best-first queue -> batched wave -> GPU solves both subtrees per threshold (Auto MPG example).
// Scene 4: Datasets certified (of 43) at depths 2-4 (paper Table 1) and geometric-mean speedups.
// Scene 5: Takeaway + title card.
// Colours: orange = limits of existing methods; blue = CEDAR mechanisms & results.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '既存の厳密解法は、連続特徴量の最適回帰木で<span class="A">二値化して最適性を失うか、問題を膨らませるか、CPU で浅い木しか解けないか</span>のどれかだった。', en: '' },
    { ja: '<span class="B">CEDAR</span> は根のしきい値の区間に下界を付け、両端の部分木の値だけで<span class="B">区間の候補をまとめて捨てる</span>。', en: '' },
    { ja: '残った区間の候補は<span class="B">束ねて GPU に送り</span>、しきい値ごとに左右の部分木を並列に厳密に解く。', en: '' },
    { ja: '43 データで<span class="B">深さ 2 と 3 は全データ、深さ 4 は 36 データ</span>の最適性を証明した。', en: '' },
    { ja: '区間の下界でまとめて刈り込み、残りを GPU でまとめて解くことで、連続値のまま深さ 4 の最適な回帰木を証明する。', en: '' }
  ];

  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: existing exact methods =====
    var g1 = S.g[0];
    var cards1 = [
      { y: 60, title: 'MIQP（ORT）', l1: '各データの葉の割当てが変数になり、n とともに増える', l2: '深さ 2 で証明できたのは 43 中 5 データ' },
      { y: 200, title: '二値化して動的計画法（STreeD・OSRT）', l1: '推測したしきい値だけでは最適とは限らない', l2: '全しきい値を符号化すると、メモリ不足が多発' },
      { y: 340, title: '連続値の分枝限定法（Quant-BnB）', l1: '二値化せずに最適性を証明できる', l2: 'CPU 1 コアで動き、深さ 2・3 だけに対応' }
    ];
    S.s1cards = cards1.map(function (c) {
      var g = el('g', {}, g1);
      el('rect', { x: 60, y: c.y, width: 530, height: 118, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, g);
      t2(g, 82, c.y + 34, c.title, '', { 'font-size': 17, 'font-weight': 700, fill: C.a });
      t2(g, 82, c.y + 68, c.l1, '', { 'font-size': 15, fill: C.ink });
      t2(g, 82, c.y + 98, c.l2, '', { 'font-size': 15, 'font-weight': 650, fill: C.a });
      return g;
    });

    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 92, '特徴量の値としきい値', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    // all thresholds
    t2(p1, PX, 136, '全しきい値：最適だが表が膨らむ', '', { 'font-size': 14.5, fill: C.a, 'font-weight': 600 });
    el('line', { x1: PX, y1: 172, x2: PX + 280, y2: 172, stroke: C.muted, 'stroke-width': 2 }, p1);
    S.s1all = el('g', {}, p1);
    var xs = [8, 30, 44, 70, 96, 110, 138, 160, 182, 200, 226, 248, 272];
    xs.forEach(function (x) { el('circle', { cx: PX + x, cy: 172, r: 4.5, fill: C.ink }, p1); });
    for (var i = 0; i < xs.length - 1; i++) {
      var mx = PX + (xs[i] + xs[i + 1]) / 2;
      el('line', { x1: mx, y1: 154, x2: mx, y2: 190, stroke: C.a, 'stroke-width': 2 }, S.s1all);
    }
    // guessed thresholds
    t2(p1, PX, 246, '推測したしきい値：小さいが', '', { 'font-size': 14.5, fill: C.a, 'font-weight': 600 });
    t2(p1, PX, 268, '元のデータの最適とは限らない', '', { 'font-size': 14.5, fill: C.a, 'font-weight': 600 });
    el('line', { x1: PX, y1: 304, x2: PX + 280, y2: 304, stroke: C.muted, 'stroke-width': 2 }, p1);
    xs.forEach(function (x) { el('circle', { cx: PX + x, cy: 304, r: 4.5, fill: C.ink }, p1); });
    S.s1few = el('g', {}, p1);
    [2, 7, 10].forEach(function (k) {
      var mx = PX + (xs[k] + xs[k + 1]) / 2;
      el('line', { x1: mx, y1: 286, x2: mx, y2: 322, stroke: C.a, 'stroke-width': 2 }, S.s1few);
    });
    t2(p1, PX, 380, 'GPU は貪欲法やアンサンブルには', '', { 'font-size': 14.5, fill: C.ink });
    t2(p1, PX, 404, '使われてきたが、最適性を証明する', '', { 'font-size': 14.5, fill: C.ink });
    t2(p1, PX, 428, '決定木の学習には使われていない', '', { 'font-size': 14.5, fill: C.ink });
    t2(g1, 936, 514, '論文 1 節と Table 1 にもとづく模式図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 2: gap lower bound =====
    var g2 = S.g[1];
    t2(g2, 64, 82, '根の特徴量で並べたデータ', '', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    var N = 16, X0 = 84, DX = 32, Y2 = 150;
    S.s2dots = [];
    S.s2amb = el('rect', { x: X0 + 5 * DX - 16, y: Y2 - 26, width: 6 * DX, height: 52, rx: 8, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, g2);
    for (var d = 0; d < N; d++) {
      S.s2dots.push(el('circle', { cx: X0 + d * DX, cy: Y2, r: 7, fill: C.muted }, g2));
    }
    S.s2kp = el('g', {}, g2);
    el('line', { x1: X0 + 4.5 * DX, y1: Y2 - 40, x2: X0 + 4.5 * DX, y2: Y2 + 40, stroke: C.ink, 'stroke-width': 3 }, S.s2kp);
    t2(S.s2kp, X0 + 4.5 * DX, Y2 + 64, 'k_p', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    S.s2kn = el('g', {}, g2);
    el('line', { x1: X0 + 10.5 * DX, y1: Y2 - 40, x2: X0 + 10.5 * DX, y2: Y2 + 40, stroke: C.ink, 'stroke-width': 3 }, S.s2kn);
    t2(S.s2kn, X0 + 10.5 * DX, Y2 + 64, 'k_n', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    S.s2lab = el('g', {}, g2);
    t2(S.s2lab, X0 + 2 * DX, Y2 + 64, '必ず左', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    t2(S.s2lab, X0 + 7.5 * DX, Y2 + 64, '曖昧集合 A', '', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(S.s2lab, X0 + 13 * DX, Y2 + 64, '必ず右', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });

    // bound bar vs incumbent U
    t2(g2, 64, 286, '区間の中のどのしきい値にも効く下界', '', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    var BX = 64, BW = 470, BY = 312;
    el('rect', { x: BX, y: BY, width: BW, height: 34, rx: 6, fill: C.panel }, g2);
    S.s2barL = el('rect', { x: BX, y: BY, width: 0, height: 34, fill: '#3B5BDB' }, g2);
    S.s2barR = el('rect', { x: BX, y: BY, width: 0, height: 34, fill: '#1D4ED8' }, g2);
    S.s2barF = el('rect', { x: BX, y: BY, width: 0, height: 34, fill: '#93A9F2' }, g2);
    S.s2barLW = 180; S.s2barRW = 150; S.s2barFW = 120;
    var UX = BX + 400;
    el('line', { x1: UX, y1: BY - 12, x2: UX, y2: BY + 46, stroke: C.ink, 'stroke-width': 2.4, 'stroke-dasharray': '5 4' }, g2);
    t2(g2, UX, BY + 68, '暫定解の値 U', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    S.s2leg = el('g', {}, g2);
    t2(S.s2leg, BX, 410, 'J*_L(k_p) + J*_R(k_n) + α（両端の値）＋ Δ_free（A の緩和）', '', { 'font-size': 14.5, fill: C.b, 'font-weight': 600 });
    S.s2prune = el('g', {}, g2);
    el('rect', { x: BX, y: 432, width: 470, height: 44, rx: 10, fill: C.b }, S.s2prune);
    t2(S.s2prune, BX + 235, 460, '下界 ≥ U → 区間の候補を評価せずに捨てる', '', { 'font-size': 16, 'font-weight': 700, fill: '#fff', 'text-anchor': 'middle' });

    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 112, 'なぜ下界になるか', '', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    t2(p2, PX, 152, 'しきい値を右へ動かすと', '', { 'font-size': 15, fill: C.ink });
    t2(p2, PX, 178, '左の部分木にはデータが増えるだけ', '', { 'font-size': 15, fill: C.ink });
    t2(p2, PX, 204, '右の部分木からは減るだけ', '', { 'font-size': 15, fill: C.ink });
    t2(p2, PX, 244, '→ 両端で解いた値が、区間の中の', '', { 'font-size': 15, 'font-weight': 600, fill: C.b });
    t2(p2, PX, 270, '　すべてのしきい値の下界になる', '', { 'font-size': 15, 'font-weight': 600, fill: C.b });
    t2(p2, PX, 316, '区間を 3 等分するほど A が', '', { 'font-size': 15, fill: C.ink });
    t2(p2, PX, 342, '小さくなり、下界が締まる', '', { 'font-size': 15, fill: C.ink });
    t2(g2, 936, 514, '論文 3 節にもとづく模式図（点はデータではない）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 3: batched GPU wave =====
    var g3 = S.g[2];
    t2(g3, 64, 76, 'ホスト（CPU）', '', { 'font-size': 15, 'font-weight': 650, fill: C.muted });
    // queue
    t2(g3, 64, 108, '待ち行列（下界の順）', '', { 'font-size': 14.5, fill: C.ink });
    S.s3q = [];
    for (var q = 0; q < 4; q++) {
      var gq = el('g', {}, g3);
      el('rect', { x: 64, y: 122 + q * 40, width: 150, height: 30, rx: 6, fill: q === 0 ? C.bsoft : '#F2F4F7', stroke: q === 0 ? C.b : C.gray, 'stroke-width': 1.5 }, gq);
      el('line', { x1: 80, y1: 137 + q * 40, x2: 198, y2: 137 + q * 40, stroke: C.muted, 'stroke-width': 1.4 }, gq);
      el('circle', { cx: 80, cy: 137 + q * 40, r: 4.5, fill: C.ink }, gq);
      el('circle', { cx: 198, cy: 137 + q * 40, r: 4.5, fill: C.ink }, gq);
      S.s3q.push(gq);
    }
    // batch W
    t2(g3, 300, 108, 'wave に束ねる（最大 B_max 個）', '', { 'font-size': 14.5, fill: C.ink });
    S.s3slots = [];
    for (var s = 0; s < 6; s++) {
      S.s3slots.push(el('rect', { x: 300 + s * 46, y: 122, width: 40, height: 34, rx: 5, fill: '#F2F4F7', stroke: C.gray, 'stroke-width': 1.4 }, g3));
    }
    S.s3arrow = el('g', {}, g3);
    el('line', { x1: 230, y1: 137, x2: 290, y2: 137, stroke: C.b, 'stroke-width': 2.4 }, S.s3arrow);
    el('polygon', { points: '284,131 296,137 284,143', fill: C.b }, S.s3arrow);
    el('line', { x1: 438, y1: 164, x2: 438, y2: 262, stroke: C.b, 'stroke-width': 2.4 }, S.s3arrow);
    el('polygon', { points: '432,256 438,268 444,256', fill: C.b }, S.s3arrow);
    t2(S.s3arrow, 450, 222, 'GPU へ送る', '', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });
    // GPU grid
    el('line', { x1: 60, y1: 288, x2: 590, y2: 288, stroke: C.gray, 'stroke-width': 1.2 }, g3);
    t2(g3, 64, 316, 'GPU：しきい値ごとに左右 2 つの深さ D−1 の部分木を解く', '', { 'font-size': 15, 'font-weight': 650, fill: C.muted });
    S.s3trees = [];
    function miniTree(parent, cx, cy) {
      var g = el('g', {}, parent);
      el('rect', { x: cx - 38, y: cy - 30, width: 76, height: 62, rx: 7, fill: '#fff', stroke: C.gray, 'stroke-width': 1.3 }, g);
      var lines = [[0, -18, -18, 0], [0, -18, 18, 0], [-18, 0, -27, 18], [-18, 0, -9, 18], [18, 0, 9, 18], [18, 0, 27, 18]];
      lines.forEach(function (l) { el('line', { x1: cx + l[0], y1: cy + l[1], x2: cx + l[2], y2: cy + l[3], stroke: C.muted, 'stroke-width': 1.6 }, g); });
      var fillL = el('g', {}, g);
      [[-18, 0], [-27, 18], [-9, 18]].forEach(function (p) { el('circle', { cx: cx + p[0], cy: cy + p[1], r: 4, fill: C.b }, fillL); });
      [[18, 0], [9, 18], [27, 18]].forEach(function (p) { el('circle', { cx: cx + p[0], cy: cy + p[1], r: 4, fill: C.b }, fillL); });
      el('circle', { cx: cx, cy: cy - 18, r: 4.5, fill: C.ink }, g);
      return { g: g, f: fillL };
    }
    for (var r = 0; r < 2; r++) {
      for (var c = 0; c < 6; c++) {
        S.s3trees.push(miniTree(g3, 108 + c * 88, 370 + r * 76));
      }
    }

    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 96, 'Auto MPG・深さ 3 の実行例', '', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    t2(p3, PX, 124, '（論文の付録 B）', '', { 'font-size': 14, fill: C.muted });
    el('rect', { x: PX, y: 146, width: 290, height: 120, rx: 12, fill: C.bsoft }, p3);
    t2(p3, PX + 145, 182, '根の候補 495 個', '', { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
    t2(p3, PX + 145, 230, '347 個を刈り込み', '', { 'font-size': 26, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(p3, PX + 145, 256, '評価したのは 148 個', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    // stacked bar 495
    el('rect', { x: PX, y: 290, width: 290, height: 26, rx: 4, fill: C.panel }, p3);
    S.s3ev = el('rect', { x: PX, y: 290, width: 0, height: 26, fill: C.ink }, p3);
    S.s3pr = el('rect', { x: PX, y: 290, width: 0, height: 26, fill: C.b }, p3);
    S.s3evW = 290 * 148 / 495; S.s3prW = 290 * 347 / 495;
    t2(p3, PX, 344, '偵察 30 → wave 46・58・14 個', '', { 'font-size': 14.5, fill: C.ink });
    t2(p3, PX, 384, '1 回に 1 個ずつ解くと', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 410, '深さ 3 で 11.1 倍遅い', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 434, '（5 秒以上かかる 17 データの幾何平均）', '', { 'font-size': 13.5, fill: C.muted });
    t2(g3, 936, 514, '論文 Figure 1・付録 B・付録 N にもとづく模式図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 4: certified datasets (Table 1) =====
    var g4 = S.g[3];
    t2(g4, 64, 72, '最適性を証明したデータの数（43 中、論文 Table 1）', '', { 'font-size': 16.5, 'font-weight': 650, fill: C.ink });
    var methods = [
      { n: 'CEDAR', c: C.b, v: [43, 43, 36] },
      { n: 'Quant-BnB', c: '#E07A3F', v: [43, 32, null] },
      { n: 'STreeD 全', c: '#C2410C', v: [22, 17, 9] },
      { n: 'OSRT 全', c: '#9A3412', v: [13, 8, 1] },
      { n: 'ORT', c: '#7C2D12', v: [5, 0, 0] }
    ];
    // legend
    methods.forEach(function (m, i) {
      el('rect', { x: 64 + i * 106, y: 92, width: 14, height: 14, rx: 2, fill: m.c }, g4);
      t2(g4, 84 + i * 106, 105, m.n, '', { 'font-size': 14, fill: i === 0 ? C.b : C.ink, 'font-weight': i === 0 ? 700 : 400 });
    });
    var Y0 = 440, HMAX = 270, GW = 172, BW4 = 26;
    el('line', { x1: 64, y1: Y0, x2: 590, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    var yTop = Y0 - HMAX;
    el('line', { x1: 64, y1: yTop, x2: 590, y2: yTop, stroke: C.gray, 'stroke-width': 1, 'stroke-dasharray': '4 4' }, g4);
    t2(g4, 588, yTop - 6, '43', '', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    S.s4bars = [];
    ['深さ 2', '深さ 3', '深さ 4'].forEach(function (lab, gi) {
      var gx = 84 + gi * GW;
      t2(g4, gx + 2.5 * (BW4 + 4) - 2, Y0 + 26, lab, '', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
      methods.forEach(function (m, mi) {
        var x = gx + mi * (BW4 + 4);
        var v = m.v[gi];
        if (v === null) {
          var na = t2(g4, x + BW4 / 2, Y0 - 8, '—', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
          S.s4bars.push({ r: null, l: na, h: 0, y: Y0, t0: 25 + gi * 0.9 + mi * 0.12 });
          return;
        }
        var h = HMAX * v / 43;
        var r = el('rect', { x: x, y: Y0, width: BW4, height: 0, fill: m.c }, g4);
        var l = t2(g4, x + BW4 / 2, Y0 - h - 6, String(v), '', { 'font-size': 13.5, 'font-weight': mi === 0 ? 700 : 500, fill: mi === 0 ? C.b : C.ink, 'text-anchor': 'middle' });
        S.s4bars.push({ r: r, l: l, h: h, y: Y0, t0: 25 + gi * 0.9 + mi * 0.12 });
      });
    });
    t2(g4, 64, 496, 'Quant-BnB は深さ 4 に対応しない（—）。STreeD・OSRT は全しきい値の二値化', '', { 'font-size': 13.5, fill: C.muted });

    var p4 = S.p4 = el('g', {}, g4);
    t2(p4, PX, 96, 'どちらも証明したデータでの速さ', '', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    t2(p4, PX, 120, '（幾何平均）', '', { 'font-size': 14, fill: C.muted });
    var sp = [['深さ 2', '3.8×', '対 Quant-BnB'], ['深さ 3', '80×', '対 Quant-BnB'], ['深さ 4', '18×', '対 STreeD']];
    sp.forEach(function (s, i) {
      var y = 140 + i * 92;
      el('rect', { x: PX, y: y, width: 290, height: 78, rx: 12, fill: C.bsoft }, p4);
      t2(p4, PX + 20, y + 32, s[0], '', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
      t2(p4, PX + 20, y + 58, s[2], '', { 'font-size': 14, fill: C.muted });
      t2(p4, PX + 270, y + 52, s[1], '', { 'font-size': 32, 'font-weight': 700, fill: C.b, 'text-anchor': 'end' });
    });
    t2(p4, PX, 440, '最大 710 万件のデータでも', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 466, 'メモリ不足は一度もなし', '', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    t2(g4, 936, 514, 'GPU 1 枚と CPU 1〜32 コアの比較', '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 5: takeaway + title card =====
    var g5 = S.g[4];
    el('rect', { x: 110, y: 44, width: 340, height: 66, rx: 12, fill: C.bsoft }, g5);
    t2(g5, 280, 72, '探索の工夫', '', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
    t2(g5, 280, 98, '区間の下界 ＋ GPU の wave', '', { 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    el('rect', { x: 510, y: 44, width: 340, height: 66, rx: 12, fill: C.bsoft }, g5);
    t2(g5, 680, 72, '43 データ・最大 710 万件', '', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
    t2(g5, 680, 98, '深さ 4 まで連続値のまま証明', '', { 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });

    el('text', { x: 480, y: 168, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.2 }, g5).textContent = 'AAAI 2027 · ARXIV:2612.21706';
    el('text', { x: 480, y: 220, 'font-size': 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'CEDAR: CUDA-Enabled Decision-Tree';
    el('text', { x: 480, y: 260, 'font-size': 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Algorithm for Regression';
    t2(g5, 480, 304, 'GPU で解く連続特徴量の最適回帰木', '', { 'font-size': 17, fill: C.muted, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 356, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Cristobal Heredia Galleguillos, Yifan Li, Pedro Chumpitaz-Flores, Kaixun Hua';
    el('text', { x: 480, y: 392, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'University of South Florida · UIUC · arxiv.org/abs/2612.21706';
    t2(g5, 480, 468, '非公式の解説（著者によるものではありません）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });

    // scene 1
    S.s1cards.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 0.6 + i * 0.9, 1.3 + i * 0.9)); });
    S.p1.setAttribute('opacity', seg(t, 2.6, 3.4));
    S.s1all.setAttribute('opacity', seg(t, 3.2, 4.0));
    S.s1few.setAttribute('opacity', seg(t, 4.0, 4.8));

    // scene 2
    var amb = seg(t, 9.6, 10.4);
    S.s2dots.forEach(function (d, i) {
      var col = (i >= 5 && i <= 10) ? H.mix('#5B6676', '#1D4ED8', amb) : '#5B6676';
      d.setAttribute('fill', col);
    });
    S.s2amb.setAttribute('opacity', amb);
    S.s2kp.setAttribute('opacity', seg(t, 8.6, 9.2));
    S.s2kn.setAttribute('opacity', seg(t, 9.0, 9.6));
    S.s2lab.setAttribute('opacity', seg(t, 10.0, 10.8));
    var wl = S.s2barLW * seg(t, 10.8, 11.6), wr = S.s2barRW * seg(t, 11.6, 12.4), wf = S.s2barFW * seg(t, 12.4, 13.2);
    S.s2barL.setAttribute('width', wl);
    S.s2barR.setAttribute('x', 64 + wl); S.s2barR.setAttribute('width', wr);
    S.s2barF.setAttribute('x', 64 + wl + wr); S.s2barF.setAttribute('width', wf);
    S.s2leg.setAttribute('opacity', seg(t, 11.0, 11.8));
    S.s2prune.setAttribute('opacity', seg(t, 13.4, 14.0));
    S.p2.setAttribute('opacity', seg(t, 9.4, 10.2));
    var fade = seg(t, 13.6, 14.4);
    S.s2dots.forEach(function (d, i) { if (i >= 5 && i <= 10) d.setAttribute('opacity', 1 - 0.65 * fade); });

    // scene 3
    S.s3q.forEach(function (q, i) { q.setAttribute('opacity', 1 - (i < 3 ? 0.55 * seg(t, 17.2 + i * 0.5, 17.6 + i * 0.5) : 0)); });
    S.s3slots.forEach(function (s, i) {
      var k = seg(t, 17.2 + i * 0.25, 17.5 + i * 0.25);
      s.setAttribute('fill', H.mix('#F2F4F7', '#E7EEFC', k));
      s.setAttribute('stroke', H.mix('#CBD2DC', '#1D4ED8', k));
    });
    S.s3arrow.setAttribute('opacity', seg(t, 16.8, 17.4));
    S.s3trees.forEach(function (tr, i) {
      tr.f.setAttribute('opacity', seg(t, 19.0 + (i % 6) * 0.05, 19.6 + (i % 6) * 0.05));
    });
    S.p3.setAttribute('opacity', seg(t, 18.4, 19.2));
    S.s3ev.setAttribute('width', S.s3evW * seg(t, 19.6, 20.4));
    S.s3pr.setAttribute('x', 640 + S.s3evW * seg(t, 19.6, 20.4));
    S.s3pr.setAttribute('width', S.s3prW * seg(t, 20.4, 21.2));

    // scene 4
    S.s4bars.forEach(function (b) {
      var s = seg(t, b.t0, b.t0 + 0.7);
      if (b.r) {
        b.r.setAttribute('height', b.h * s);
        b.r.setAttribute('y', b.y - b.h * s);
      }
      b.l.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.9));
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 30
  });
})();
