// =====================================================================
// teaser-scenes.js — Delong, Farhadi, Niazadeh, Sivan, Udwani,
// Online Bipartite Matching with Reusable Resources (EC 2022 merged / arXiv:2110.07084v2).
// Unofficial explainer (Japanese only).
// Scenes 1-3 are schematics (labelled 模式図).
// Scene 4 plots the exact competitive ratio guarantees proved or cited in the paper:
// Greedy 0.5, OPD (1/32-OCR) 50/99 ≈ 0.505, PR (beta=1) 0.554, PR (beta=0.89) 0.589,
// and the OBM upper bound 1 - 1/e ≈ 0.632.
// Colours: orange = greedy / 0.5 barrier / unavailability; blue = proposed PR & OPD.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, attrs) { return H.t2(g, x, y, s, '', attrs || {}); }

  function panel(g, x, y, title, color, lines) {
    var p = el('g', {}, g), yy = y;
    if (title) { T(p, x, yy, title, { 'font-size': 18, 'font-weight': 650, fill: color || C.ink }); yy += 40; }
    lines.forEach(function (l) {
      if (l === null) { yy += 20; return; }
      if (typeof l === 'string') l = [l];
      T(p, x, yy, l[0], { 'font-size': l[1] || 16, fill: l[2] || C.ink, 'font-weight': l[3] || 400 });
      yy += (l[1] || 16) + 10;
    });
    return p;
  }

  function note(g, s) { return T(g, 940, 520, s, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }); }

  var CAPTIONS = [
    { ja: '割り当てた資源が利用時間 d のあと戻る再利用資源で、各資源の在庫が 1 単位の問題を扱う。', en: '' },
    { ja: '単位在庫の整数割当では、<span class="A">貪欲法の競争比 0.5</span> を超える手法が知られていなかった。', en: '' },
    { ja: '<span class="B">周期的再順位づけ（PR）</span>は利用時間 d ごとに乱数シードを引き直し、離れた時刻の依存を切る。', en: '' },
    { ja: 'PR は競争比 <span class="B">0.589</span>、OCR 主双対法（OPD）は <span class="B">50/99（約 0.505）</span>で貪欲法の 0.5 を初めて超えた。', en: '' },
    { ja: '単位在庫の再利用資源オンライン二部マッチングで、0.5 を超える初の 2 手法を示した基礎論文。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 670;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: Unit-inventory reusable resource timeline (d = 3) =====
    var g1 = S.g[0];
    T(g1, 60, 68, '単位在庫（容量 1）の再利用資源と利用時間 d = 3', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var X0 = 155, X1 = 605;
    for (var r = 0; r < 3; r++) {
      var yy = 112 + r * 86;
      T(g1, X0 - 16, yy + 28, '資源 ' + (r + 1), { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'end' });
      el('rect', { x: X0, y: yy, width: X1 - X0, height: 42, rx: 6, fill: C.panel }, g1);
    }
    el('line', { x1: X0, x2: X1 + 12, y1: 382, y2: 382, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    for (var tk = 1; tk <= 6; tk++) {
      var tx = X0 + (tk - 1) * 86 + 10;
      el('line', { x1: tx, x2: tx, y1: 100, y2: 382, stroke: C.hair, 'stroke-dasharray': '3 4' }, g1);
      el('text', { x: tx, y: 406, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g1).textContent = 'j=' + tk;
    }
    T(g1, X0, 444, '資源 1 は j=1 で割当 → j=2, 3 は使用中 → j=4 (=1+d) で再割当', { 'font-size': 14, fill: C.muted });

    // Animated occupancy blocks [row, xStart, width, color, label, t0]
    var blocks = [
      [0, X0 + 10, 240, C.a, 'u₁（d=3 期間占有）', 0.9],
      [1, X0 + 96, 240, C.a, 'u₂（d=3 期間占有）', 1.9],
      [2, X0 + 182, 240, C.a, 'u₃（d=3 期間占有）', 2.9],
      [0, X0 + 268, 172, C.b, 'u₄ へ再割当', 4.1]
    ];
    S.b1 = blocks.map(function (b) {
      var by = 112 + b[0] * 86;
      var rect = el('rect', { x: b[1], y: by, width: 0, height: 42, rx: 6, fill: b[3] }, g1);
      var lab = el('text', { x: b[1] + 10, y: by + 26, 'font-size': 14, 'font-weight': 600, fill: '#fff', opacity: 0 }, g1);
      lab.textContent = b[4];
      return { rect: rect, lab: lab, w: b[2], t0: b[5] };
    });
    S.p1 = panel(g1, PX, 128, 'OBMRR の設定', C.ink, [
      ['各資源の在庫は 1 単位', 16],
      ['割当後 d−1 期間は', 16],
      ['再割当できない', 16],
      null,
      ['到着順は敵対的', 15, C.muted],
      ['頂点重み r_i つきも対象', 15, C.muted]
    ]);
    note(g1, '模式図（d = 3 は解説者が置いた例）');

    // ===== Scene 2: The 0.5 barrier =====
    var g2 = S.g[1];
    T(g2, 60, 74, '単位在庫の整数マッチングにおける 0.5 の上限', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.big2 = el('text', { x: 330, y: 278, 'font-size': 132, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' }, g2);
    S.big2.textContent = '0.5';
    T(g2, 330, 328, '単純な貪欲法の競争比（決定論的アルゴリズムの上界）', { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' });
    // Two pitfalls at bottom left
    var pit = el('g', {}, g2);
    el('rect', { x: 60, y: 368, width: 258, height: 92, rx: 10, fill: '#FCEBDF' }, pit);
    T(pit, 78, 398, '固定 RANKING', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(pit, 78, 424, '前半の正解が後半の失敗を', { 'font-size': 14, fill: C.ink });
    T(pit, 78, 446, '引き起こし解析が絡む', { 'font-size': 14, fill: C.ink });
    el('rect', { x: 338, y: 368, width: 262, height: 92, rx: 10, fill: '#FCEBDF' }, pit);
    T(pit, 356, 398, '毎回の再順位づけ', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(pit, 356, 424, '一様ランダム選択と同じになり', { 'font-size': 14, fill: C.ink });
    T(pit, 356, 446, '最悪比は 0.5 のまま', { 'font-size': 14, fill: C.ink });
    S.pit2 = pit;
    S.p2 = panel(g2, PX, 128, '既存研究との差', C.a, [
      ['大在庫・分数割当では', 16],
      ['1 − 1/e が既知だった', 16],
      null,
      ['しかし 1 単位在庫では', 16, C.a, 600],
      ['0.5 を超える保証が', 16, C.a, 600],
      ['存在しなかった', 16, C.a, 600]
    ]);

    // ===== Scene 3: Periodic Reranking & OCR =====
    var g3 = S.g[2];
    T(g3, 60, 68, '提案手法 1：Periodic Reranking（PR、長さ d ごとに再抽選）', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    // Period 1 box & Period 2 box
    el('rect', { x: 55, y: 98, width: 235, height: 245, rx: 12, fill: '#F8FAFF', stroke: C.b, 'stroke-width': 1.6 }, g3);
    T(g3, 172, 126, '周期 k = 1（長さ d）', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    el('rect', { x: 355, y: 98, width: 235, height: 245, rx: 12, fill: '#F8FAFF', stroke: C.b, 'stroke-width': 1.6 }, g3);
    T(g3, 472, 126, '周期 k = 2（長さ d）', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });

    // Rerank arrow between periods
    el('line', { x1: 298, x2: 344, y1: 220, y2: 220, stroke: C.b, 'stroke-width': 2.5 }, g3);
    el('polygon', { points: '340,213 351,220 340,227', fill: C.b }, g3);
    T(g3, 322, 200, '再抽選', { 'font-size': 14, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });

    // Seed bars inside Period 1 and Period 2 (schematic values)
    var p1Seeds = [['資源 1', 0.22, 'y₁=0.22'], ['資源 2', 0.68, 'y₂=0.68'], ['資源 3', 0.45, 'y₃=0.45']];
    var p2Seeds = [['資源 1', 0.78, 'y₁=0.78'], ['資源 2', 0.19, 'y₂=0.19'], ['資源 3', 0.51, 'y₃=0.51']];
    S.pr1 = p1Seeds.map(function (s, i) {
      var y = 152 + i * 56, score = 1 - Math.exp(0.89 * (s[1] - 1));
      T(g3, 72, y + 18, s[0] + '  ' + s[2], { 'font-size': 14, fill: C.ink });
      el('rect', { x: 72, y: y + 26, width: 200, height: 14, rx: 4, fill: C.panel }, g3);
      var bar = el('rect', { x: 72, y: y + 26, width: 0, height: 14, rx: 4, fill: i === 0 ? C.b : '#93B4F5' }, g3);
      return { bar: bar, w: 200 * score / 0.6, t0: 16.6 + i * 0.35 };
    });
    S.pr2 = p2Seeds.map(function (s, i) {
      var y = 152 + i * 56, score = 1 - Math.exp(0.89 * (s[1] - 1));
      T(g3, 372, y + 18, s[0] + '  ' + s[2], { 'font-size': 14, fill: C.ink });
      el('rect', { x: 372, y: y + 26, width: 200, height: 14, rx: 4, fill: C.panel }, g3);
      var bar = el('rect', { x: 372, y: y + 26, width: 0, height: 14, rx: 4, fill: i === 1 ? C.b : '#93B4F5' }, g3);
      return { bar: bar, w: 200 * score / 0.6, t0: 19.2 + i * 0.35 };
    });

    // Bottom callout for Approach 2 (OCR)
    S.ocr3 = el('g', {}, g3);
    el('rect', { x: 60, y: 368, width: 530, height: 96, rx: 12, fill: C.bsoft }, S.ocr3);
    T(S.ocr3, 80, 398, '提案手法 2：OCR に基づく主双対法（OPD）', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(S.ocr3, 80, 424, '最大 2 資源を提案し、d−1 期間の一時タグで負の相関を作る', { 'font-size': 14, fill: C.ink });
    T(S.ocr3, 80, 446, '1/32-OCR により、貪欲法の 0.5 を超える 50/99 ≈ 0.505 を証明', { 'font-size': 14, fill: C.muted });

    S.p3 = panel(g3, PX, 128, 'd ごとに引き直す理由', C.b, [
      ['1 周期内は各資源が', 16],
      ['高々 1 回しか使われない', 16],
      null,
      ['周期内で順位を保ち、', 15, C.muted],
      ['周期境界で独立に更新', 15, C.muted],
      ['割引率 g(x) = e^(β(x−1))', 15, C.b, 600]
    ]);
    note(g3, '模式図（シード値 y_i は解説者が置いた例）');

    // ===== Scene 4: Competitive ratio comparison (exact paper numbers) =====
    var g4 = S.g[3];
    T(g4, 60, 68, '論文で証明・比較された競争比（単位在庫・頂点重みつき）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var BX0 = 335, BX1 = 845;
    function sx4(v) { return BX0 + (v - 0.4) / (0.68 - 0.4) * (BX1 - BX0); }
    [0.45, 0.50, 0.55, 0.60, 0.65].forEach(function (v) {
      var xx = sx4(v);
      el('line', { x1: xx, x2: xx, y1: 100, y2: 430, stroke: C.hair }, g4);
      el('text', { x: xx, y: 454, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g4).textContent = v.toFixed(2);
    });
    el('line', { x1: BX0, x2: BX0, y1: 100, y2: 430, stroke: C.ink, 'stroke-width': 1.5 }, g4);

    // 1 - 1/e dashed reference
    var xOpt = sx4(1 - 1 / Math.E);
    el('line', { x1: xOpt, x2: xOpt, y1: 96, y2: 430, stroke: C.muted, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, g4);
    T(g4, xOpt, 88, 'OBM 上界 1−1/e ≈ 0.632', { 'font-size': 13.5, 'font-weight': 600, fill: C.muted, 'text-anchor': 'middle' });

    var rows = [
      ['単純な貪欲法 / Random', 0.500, '0.500', C.a],
      ['OPD（1/32-OCR、Theorem 2）', 50 / 99, '50/99 ≈ 0.505', C.b],
      ['PR（β = 1.00、3.1 節）', 0.554, '0.554', C.b],
      ['PR（β = 0.89、Theorem 1）', 0.5893, '0.5893超（約 0.589）', C.b]
    ];
    S.bars4 = rows.map(function (r, i) {
      var y = 122 + i * 76;
      T(g4, BX0 - 14, y + 26, r[0], { 'font-size': 15, 'font-weight': i === 3 ? 650 : 500, fill: r[3], 'text-anchor': 'end' });
      var rect = el('rect', { x: BX0, y: y + 4, width: 0, height: 34, rx: 4, fill: r[3], opacity: i === 3 ? 1 : (i === 0 ? 1 : 0.78) }, g4);
      var inside = i === 3;
      var lab = el('text', { x: inside ? sx4(r[1]) - 10 : sx4(r[1]) + 8, y: y + 27, 'font-size': 15, 'font-weight': 650, fill: inside ? '#fff' : r[3], 'text-anchor': inside ? 'end' : 'start', opacity: 0 }, g4);
      lab.textContent = r[2];
      return { rect: rect, lab: lab, w: sx4(r[1]) - BX0, t0: 24.5 + i * 0.9 };
    });
    note(g4, '論文 Theorem 1・2 および 3.1 節に記載された保証値（横軸は 0.40 開始）');

    // ===== Scene 5: Title card =====
    var g5 = S.g[4];
    var cards = [['周期的再順位づけ（PR）', '競争比 0.589（β = 0.89）'], ['OCR 主双対法（OPD）', '競争比 50/99 ≈ 0.505']];
    var cw = 320, gap = 50, cx0 = 480 - (2 * cw + gap) / 2;
    cards.forEach(function (c, i) {
      var cx = cx0 + i * (cw + gap);
      el('rect', { x: cx, y: 46, width: cw, height: 74, rx: 12, fill: C.bsoft }, g5);
      T(g5, cx + cw / 2, 74, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g5, cx + cw / 2, 104, c[1], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 184, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.2 }, g5).textContent = 'EC 2022 · ARXIV:2110.07084';
    el('text', { x: 480, y: 238, 'font-size': 31, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Online Bipartite Matching with';
    el('text', { x: 480, y: 278, 'font-size': 31, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Reusable Resources';
    T(g5, 480, 322, '再利用資源のオンライン二部マッチング', { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 374, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Steven Delong, Alireza Farhadi, Rad Niazadeh,';
    el('text', { x: 480, y: 400, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Balasubramanian Sivan, Rajan Udwani';
    el('text', { x: 480, y: 448, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'arxiv.org/abs/2110.07084';
    T(g5, 480, 510, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.55) * (1 - seg(t, b - 0.55, b)));
    });
    // Scene 1
    S.b1.forEach(function (b) {
      b.rect.setAttribute('width', b.w * H.ease(seg(t, b.t0, b.t0 + 0.7)));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.45, b.t0 + 0.85));
    });
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    // Scene 2
    S.big2.setAttribute('opacity', seg(t, 8.6, 9.4));
    S.pit2.setAttribute('opacity', seg(t, 10.2, 11.2));
    S.p2.setAttribute('opacity', seg(t, 11.4, 12.2));
    // Scene 3
    S.pr1.forEach(function (b) { b.bar.setAttribute('width', b.w * H.ease(seg(t, b.t0, b.t0 + 0.6))); });
    S.pr2.forEach(function (b) { b.bar.setAttribute('width', b.w * H.ease(seg(t, b.t0, b.t0 + 0.6))); });
    S.ocr3.setAttribute('opacity', seg(t, 20.4, 21.3));
    S.p3.setAttribute('opacity', seg(t, 18.0, 18.8));
    // Scene 4
    S.bars4.forEach(function (b) {
      b.rect.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.7))));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
