// =====================================================================
// teaser-scenes.js — Zhuolin Wu et al. (Meituan et al.),
// A General Framework for Budgeted Threshold Incentives on Request (arXiv:2609.29724, 2026),
// unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: request-driven threshold incentives (127 windows, changing rules & budgets) and the
//          18-week cost of a full randomized trial (Sec 1-2; 模式図).
// Scene 2: why shortcuts and equal-effort RCTs fail — point forecast x3.08, equal split -15.7%,
//          1-week same-calendar RCT regret 0.421 (Sec 4-5, Tables 2 & 3).
// Scene 3: 4-stage 7-module framework + history-anchored exponential tilt from a 3-offer short
//          pilot + 4-term additive loss bound (Sec 2-3, Eq. 3, 5, 8; 模式図).
// Scene 4: real benchmark numbers — Table 3 (within 20% budget band) regret & Table 1 speedup.
// Scene 5: takeaway badges + title card.
// Colours: orange = conventional per-request / full-offer RCT / cheaper shortcuts;
//          blue   = proposed request-driven four-stage framework.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;
  var ASOFT = '#FCEBDF', AMID = '#F0A27A', BMID = '#93B0F0';

  var CAPTIONS = [
    { ja: '配達員向けしきい値インセンティブは期間・対象・ルール・予算が毎回変わり、<span class="A">長期の RCT を待てない</span>。', en: '' },
    { ja: '<span class="A">点予測や均等配分、短期の均等割付 RCT</span> では見積り誤差や後悔が大きく膨らむ。', en: '' },
    { ja: '<span class="B">4 段階 7 モジュールで軌跡分布を再利用し</span>、大量の履歴に短期パイロットのモーメントを合わせる。', en: '' },
    { ja: '1 週間パイロットで同期間 RCT より<span class="B">後悔を 51.2% 削減</span>し、4 週で 18 週 RCT に迫る精度を得た。', en: '' },
    { ja: '条件付き軌跡分布の再利用と短期パイロット補正により、変わるリクエストへ高速かつ高精度に応答できる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 668;

  function op(node, v) { node.setAttribute('opacity', v.toFixed(3)); }
  function box(g, x, y, w, h, fill, stroke) {
    return el('rect', { x: x, y: y, width: w, height: h, rx: 12, fill: fill, stroke: stroke, 'stroke-width': 1.8 }, g);
  }
  function arrow(g, x1, y1, x2, y2, col, sw) {
    var dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
    var ux = dx / len, uy = dy / len;
    var ax = x2 - ux * 8, ay = y2 - uy * 8;
    var px = -uy * 5, py = ux * 5;
    el('line', { x1: x1, y1: y1, x2: ax.toFixed(1), y2: ay.toFixed(1), stroke: col, 'stroke-width': sw || 1.8 }, g);
    el('polygon', {
      points: x2.toFixed(1) + ',' + y2.toFixed(1) + ' ' + (ax + px).toFixed(1) + ',' + (ay + py).toFixed(1) + ' ' + (ax - px).toFixed(1) + ',' + (ay - py).toFixed(1),
      fill: col
    }, g);
  }

  // ---------- Scene 4 data (Table 3: Within 20% of budget, 18 response laws) ----------
  var S4_GROUPS = [
    {
      label: '1 週間パイロット',
      bars: [
        { name: '同期間 RCT', val: 0.421, col: C.a },
        { name: '提案手法', val: 0.205, col: C.b, bold: true }
      ]
    },
    {
      label: '2 週間パイロット',
      bars: [
        { name: '同期間 RCT', val: 0.313, col: C.a },
        { name: '提案手法', val: 0.159, col: C.b, bold: true }
      ]
    },
    {
      label: '4 週間パイロット',
      bars: [
        { name: '同期間 RCT', val: 0.225, col: C.a },
        { name: '提案手法', val: 0.121, col: C.b, bold: true }
      ]
    }
  ];
  var S4X0 = 188, S4W = 390, VMAX = 0.48;
  function vx(v) { return S4X0 + (v / VMAX) * S4W; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: Changing requests & 18-week trial bottleneck =====
    var g1 = S.g[0];
    t2(g1, 60, 82, '毎回変わるリクエストと長期 RCT の壁', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });

    S.s1req = el('g', {}, g1);
    box(S.s1req, 60, 108, 540, 168, '#FAFCFF', BMID);
    t2(S.s1req, 82, 138, '運用リクエスト r = ( I, W, x, Γ, B )', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    var chips = [
      { x: 82, y: 154, w: 240, l: '対象期間 W：1 週間で 127 通り' },
      { x: 336, y: 154, w: 242, l: '対象集団 I：都市・活動層ごと' },
      { x: 82, y: 204, w: 240, l: 'ルール Γ：固定賞金・単価・稼働日' },
      { x: 336, y: 204, w: 242, l: '予算帯 B：[0.8B, 1.2B] など' }
    ];
    chips.forEach(function (ch) {
      el('rect', { x: ch.x, y: ch.y, width: ch.w, height: 38, rx: 8, fill: '#FFFFFF', stroke: C.hair, 'stroke-width': 1.3 }, S.s1req);
      t2(S.s1req, ch.x + 12, ch.y + 24, ch.l, '', { 'font-size': 13.8, fill: C.ink });
    });

    S.s1rct = el('g', {}, g1);
    box(S.s1rct, 60, 300, 540, 174, '#FFFDFB', AMID);
    t2(S.s1rct, 82, 332, '全オファーを測る従来の長期 RCT（5 群 × 9 オファー）', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.a });
    // 18 week blocks
    S.s1wks = [];
    for (var i = 0; i < 18; i++) {
      var bx = 82 + (i % 9) * 54;
      var by = 352 + Math.floor(i / 9) * 34;
      var r = el('rect', { x: bx, y: by, width: 46, height: 24, rx: 5, fill: ASOFT, stroke: C.a, 'stroke-width': 1.2 }, S.s1rct);
      t2(S.s1rct, bx + 23, by + 17, (i + 1) + '週', '', { 'font-size': 12.5, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
      S.s1wks.push(r);
    }
    t2(S.s1rct, 82, 454, '各セル 1,024 観測（512 人/群・週）で計 18 週間を要する', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.a });

    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 144, '現場の制約', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 184, '祝日や悪天候の数日前に', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 212, '数分以内で案を出す必要がある。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 268, '実験データは乏しいが、', '', { 'font-size': 15.5, fill: C.a, 'font-weight': 650 });
    t2(p1, PX, 296, '非介入の配達履歴は', '', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    t2(p1, PX, 324, '大量に蓄積されている。', '', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    t2(g1, 940, 518, '模式図（論文 1・2 節の設定）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: Why shortcuts & equal-effort RCTs fail =====
    var g2 = S.g[1];
    t2(g2, 60, 82, '安価な省略や短期の均等割付 RCT ではどこで破綻するか', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });

    var failCards = [
      { y: 112, title: '点予測で代替（分布予測を省略）', big: 'コスト誤差 ×3.08', sub: '達成率誤差の中央値が 4.0 pp → 66.9 pp へ悪化（Table 2）' },
      { y: 204, title: '独立な日次・簡易正規近似（結合積分を省略）', big: '誤差 ×1.51〜2.46', sub: '5–6 日稼働条件の達成率を最大 10.31 pp 過小評価（Table 2）' },
      { y: 296, title: '各層へ均等に予算を分割（同時配分を省略）', big: '価値 −15.7%', sub: '予算帯を層間で最適配分しないと大きく取りこぼす（Table 2）' },
      { y: 388, title: '1 週間を 9 オファーへ均等割付（同期間 RCT）', big: '相対後悔 0.421', sub: '±10% 帯では 0.542、予算帯内の妥当性は 53.2%（Table 3）' }
    ];
    S.s2cards = failCards.map(function (c) {
      var cg = el('g', {}, g2);
      box(cg, 60, c.y, 550, 78, '#FFFDFB', AMID);
      t2(cg, 80, c.y + 28, c.title, '', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });
      t2(cg, 80, c.y + 58, c.sub, '', { 'font-size': 13.5, fill: C.muted });
      t2(cg, 592, c.y + 34, c.big, '', { 'font-size': 17, 'font-weight': 700, fill: C.a, 'text-anchor': 'end' });
      return cg;
    });

    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 144, '理論も裏づける', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.a });
    t2(p2, PX, 184, 'Proposition 1(iii) は、', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 212, '4 段階のどれか 1 つを', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 240, '省くだけで他の段階が', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 268, '厳密でも消せない', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 296, '誤差下限が残ることを', '', { 'font-size': 15.5, fill: C.a, 'font-weight': 650 });
    t2(p2, PX, 324, '証明している。', '', { 'font-size': 15.5, fill: C.a, 'font-weight': 650 });
    t2(g2, 940, 518, '論文 3–5 節・Table 2・Table 3 の実測値', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: 4-stage pipeline + history-anchored tilt =====
    var g3 = S.g[2];
    t2(g3, 60, 82, '提案手法：4 段階の再利用設計と短期パイロット補正', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });

    S.s3pipe = el('g', {}, g3);
    var stages = [
      { x: 60, l: '1. 予測', s: 'M1–M3', d: '日次結合分布' },
      { x: 204, l: '2. 縮約', s: 'M4', d: '活動層へ集約' },
      { x: 348, l: '3. 積分', s: 'M5–M6', d: 'チルト＋集計' },
      { x: 492, l: '4. 配分', s: 'M7', d: '予算帯最適化' }
    ];
    stages.forEach(function (st, idx) {
      box(S.s3pipe, st.x, 110, 126, 98, idx === 2 ? C.bsoft : '#FAFCFF', C.b);
      t2(S.s3pipe, st.x + 63, 138, st.l, '', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
      t2(S.s3pipe, st.x + 63, 162, st.s, '', { 'font-size': 13.5, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      t2(S.s3pipe, st.x + 63, 188, st.d, '', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
      if (idx < 3) arrow(S.s3pipe, st.x + 126, 159, st.x + 144, 159, C.b, 2);
    });

    S.s3tilt = el('g', {}, g3);
    box(S.s3tilt, 60, 232, 558, 134, C.bsoft, C.b);
    t2(S.s3tilt, 82, 262, 'M5：最小相対エントロピーによる応答補正（式 (5)）', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    t2(S.s3tilt, 82, 294, 'q_{l,a}(z) ∝ p_l^0(z) · exp( λ_{l,a}^⊤ φ(z) )', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink });
    t2(S.s3tilt, 82, 324, '・非介入履歴 p_l^0(z) が軌跡分布の形状を固定', '', { 'font-size': 14, fill: C.ink });
    t2(S.s3tilt, 82, 349, '・3 オファーの短期パイロットがモーメント移動量を決定（中間は λ を補間）', '', { 'font-size': 14, fill: C.ink });

    S.s3bnd = el('g', {}, g3);
    box(S.s3bnd, 60, 386, 558, 92, '#F8FAFC', C.hair);
    t2(S.s3bnd, 82, 416, '4 項誤差分解（Proposition 1）：誤差は掛け算せず足し算で効く', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });
    t2(S.s3bnd, 82, 446, '価値損失 ≤ ω(2E_c) + 2( ε_syn + ε_mm + ε_int + ε_dec ) + η', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.b });

    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 144, '再利用が速さを生む', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 184, '新予算は M7 のみ、', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 212, '新期間は日座標の抽出と', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 240, 'M6・M7 の再計算で対応。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 296, 'すべてのルールを', '', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    t2(p3, PX, 324, '達成確率と達成時モーメントに', '', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    t2(p3, PX, 352, '統一して積分できる。', '', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    t2(g3, 940, 518, '模式図（論文 2・3 節、式 (3)・(5)・(8)）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Real numbers from Table 3 & Table 1 =====
    var g4 = S.g[3];
    t2(g4, 60, 82, '相対後悔の比較（18 応答法則・予算 ±20% 帯、Table 3）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });

    el('line', { x1: S4X0, y1: 112, x2: S4X0, y2: 454, stroke: C.ink, 'stroke-width': 1.4 }, g4);
    [0.0, 0.1, 0.2, 0.3, 0.4].forEach(function (tick) {
      var x = vx(tick);
      el('line', { x1: x, y1: 112, x2: x, y2: 454, stroke: C.hair, 'stroke-width': 1 }, g4);
      t2(g4, x, 476, tick.toFixed(1), '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });
    });

    // 18-week Long RCT reference line (0.113)
    var xLong = vx(0.113);
    el('line', { x1: xLong, y1: 112, x2: xLong, y2: 454, stroke: C.ink, 'stroke-width': 1.8, 'stroke-dasharray': '6 4' }, g4);
    t2(g4, xLong + 6, 128, '18 週 RCT (0.113)', '', { 'font-size': 13.5, 'font-weight': 700, fill: C.ink });

    S.s4bars = [];
    S4_GROUPS.forEach(function (grp, gi) {
      var gy = 148 + gi * 102;
      t2(g4, 60, gy + 12, grp.label, '', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });
      grp.bars.forEach(function (b, bi) {
        var y = gy + 24 + bi * 28;
        t2(g4, S4X0 - 10, y + 16, b.name, '', { 'font-size': 14, 'font-weight': b.bold ? 700 : 600, fill: b.bold ? C.b : C.a, 'text-anchor': 'end' });
        var rect = el('rect', { x: S4X0, y: y, width: 0, height: 20, rx: 4, fill: b.col }, g4);
        var valTxt = t2(g4, vx(b.val) + 8, y + 16, b.val.toFixed(3), '', { 'font-size': 14, 'font-weight': 700, fill: b.bold ? C.b : C.a });
        S.s4bars.push({ gi: gi, bi: bi, val: b.val, rect: rect, txt: valTxt });
      });
    });

    var p4 = S.p4 = el('g', {}, g4);
    el('rect', { x: PX, y: 114, width: 272, height: 158, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, p4);
    t2(p4, PX + 16, 144, '短期パイロットの効き目', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 180, '1 週で後悔 51.2% 減', '', { 'font-size': 20, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 212, '4 週（実験量 4.5 分の 1）で', '', { 'font-size': 14.5, fill: C.ink });
    t2(p4, PX + 16, 238, '18 週 RCT と差 +0.007', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });

    el('rect', { x: PX, y: 290, width: 272, height: 164, rx: 12, fill: '#F2F4F7', stroke: '#CBD2DC', 'stroke-width': 1.4 }, p4);
    t2(p4, PX + 16, 320, '実記録・ドメイン転用（Table 1）', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });
    t2(p4, PX + 16, 352, '配達員 3,000 人・127 期間：', '', { 'font-size': 14, fill: C.ink });
    t2(p4, PX + 16, 378, '11.04× 高速（準備込み）', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 412, 'M5 小売 3,000 系列：', '', { 'font-size': 14, fill: C.ink });
    t2(p4, PX + 16, 438, '20.0× 高速・価値損失 0', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(g4, 940, 518, '論文 Table 1・Table 3（低いほど良い、4 週の差は 95% CI [−0.012, +0.027]）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: Takeaway + title card =====
    var g5 = S.g[4];
    var badges = [
      { y: 58, title: '4 段階 7 モジュールが条件付き軌跡分布を受け渡して再利用', desc: '配達員 3,000 人の全 127 期間を 11.04 倍高速に解き、小売 M5 へも同一設計で転用できた。' },
      { y: 142, title: '大量の非介入履歴 × 3 オファー短期パイロットで長期 RCT を短縮', desc: '1 週間パイロットで同期間 RCT より後悔を 51.2% 削減し、4 週間で 18 週 RCT に迫る。' },
      { y: 226, title: '4 項分解の上下界が、すべての段階の必要性を理論づける', desc: '合成・モーメント・積分・意思決定の誤差が加法で効き、省略時の解消不能な下限を示した。' }
    ];
    S.s5b = badges.map(function (b) {
      var bg = el('g', {}, g5);
      el('rect', { x: 60, y: b.y, width: 840, height: 70, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, bg);
      t2(bg, 82, b.y + 29, b.title, '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
      t2(bg, 82, b.y + 55, b.desc, '', { 'font-size': 14.5, fill: C.ink });
      return bg;
    });
    S.s5card = el('g', {}, g5);
    el('rect', { x: 60, y: 322, width: 840, height: 174, rx: 14, fill: '#16202E' }, S.s5card);
    t2(S.s5card, 88, 356, 'arXiv · 2026 · 2609.29724', '', { 'font-size': 14, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 394, 'A General Framework for Budgeted Threshold Incentives on Request', '', { 'font-size': 20.5, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 428, 'Zhuolin Wu, Chengrui Zhu, Wenhua Nie, Kenny Ye Liang, Junming Lin, Haiyang Li,', '', { 'font-size': 14.5, fill: '#E2E8F0' });
    t2(S.s5card, 88, 450, 'Zhilin Li, Wenjia Geng, Zeyu Wu, Yinan Wu, Jinghua Hao, Renqing He', '', { 'font-size': 14.5, fill: '#E2E8F0' });
    t2(S.s5card, 88, 478, 'Meituan · NTU · Tsinghua · Tongji  |  https://arxiv.org/abs/2609.29724', '', { 'font-size': 14, fill: '#94A3B8' });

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
      op(S.s1req, seg(t, 0.3, 1.1));
      op(S.s1rct, seg(t, 1.8, 2.6));
      S.s1wks.forEach(function (r, i) {
        op(r, seg(t, 2.2 + i * 0.12, 2.5 + i * 0.12));
      });
      op(S.p1, seg(t, 1.4, 2.2));
    }

    if (a2 > 0.002) {
      S.s2cards.forEach(function (cg, i) {
        op(cg, seg(t, 8.4 + i * 0.65, 9.0 + i * 0.65));
      });
      op(S.p2, seg(t, 10.6, 11.4));
    }

    if (a3 > 0.002) {
      op(S.s3pipe, seg(t, 16.4, 17.2));
      op(S.s3tilt, seg(t, 17.8, 18.6));
      op(S.s3bnd, seg(t, 19.4, 20.2));
      op(S.p3, seg(t, 17.4, 18.2));
    }

    if (a4 > 0.002) {
      S.s4bars.forEach(function (b) {
        var t0 = 24.5 + b.gi * 1.1 + b.bi * 0.25;
        var k = seg(t, t0, t0 + 0.7);
        var w = (vx(b.val) - S4X0) * k;
        b.rect.setAttribute('width', Math.max(0, w).toFixed(1));
        op(b.txt, seg(t, t0 + 0.45, t0 + 0.8));
      });
      op(S.p4, seg(t, 28.0, 28.8));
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
