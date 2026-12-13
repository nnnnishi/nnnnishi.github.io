// ---- shared helpers for the reciprocal-rec explainer teasers (Japanese-only pages) ----
window.TZ = (function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, attrs) { return H.t2(g, x, y, s, '', attrs || {}); }
  function panel(g, x, y, title, color, lines) {
    var p = el('g', {}, g), yy = y;
    if (title) { T(p, x, yy, title, { 'font-size': 18, 'font-weight': 650, fill: color || C.ink }); yy += 40; }
    lines.forEach(function (l) {
      if (l === null) { yy += 18; return; }
      if (typeof l === 'string') l = [l];
      T(p, x, yy, l[0], { 'font-size': l[1] || 15, fill: l[2] || C.ink, 'font-weight': l[3] || 400 });
      yy += (l[1] || 15) + 10;
    });
    return p;
  }
  function title(g, o) {
    var n = o.cards.length, w = 340, gap = 44, x = 480 - (n * w + (n - 1) * gap) / 2;
    o.cards.forEach(function (c, i) {
      var cx = x + i * (w + gap);
      el('rect', { x: cx, y: 40, width: w, height: 72, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 68, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 98, c[1], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 170, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 222 + i * 40, 'font-size': o.tsize || 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 222 + o.title.length * 40;
    T(g, 480, y + 6, o.sub, { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 54 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 64 + o.authors.length * 26 + 20, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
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
// teaser-scenes.js — Bayraktar, Chu, Li, Tai, Optimal Matching Strategies
// in Two-sided Markets: A Mean Field Approach (arXiv:2509.26531v2).
// Scene 1: dynamic two-sided matching via Poisson meetings & mutual thresholds (模式図).
// Scene 2: dual-coupling difficulty + Proposition 3.1 no-match stagnation condition.
// Scene 3: coupled HJB-FP mean field equilibrium & matching region O_A*(x,t) (模式図).
// Scene 4: US 2024 Q3 calibrated 30-year earnings quantiles (Table 1) & labor market findings.
// Scene 5: takeaway and title card.
// Colours: orange = traditional static/unilateral limits & stagnation; blue = proposed MFG HJB-FP.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '従来のマッチング理論は静的均衡か片側の最適化にとどまり、<span class="A">両側の動的相互作用</span>を同時に扱えていなかった。', en: '' },
    { ja: '両側が同時に動く市場では個人戦略と人口分布が<span class="A">二重に結合</span>し、留保効用が高すぎると成約が一切起きない。', en: '' },
    { ja: '<span class="B">平均場ゲーム</span>で最適しきい値と未マッチ分布を HJB–FP 連立系にまとめ、単調性条件なしで大域解を証明した。', en: '' },
    { ja: '米国賃金データで較正した数値実験では、<span class="B">中品質求職者の高マッチ率</span>や上位企業の不変なしきい値が現れた。', en: '' },
    { ja: '動的二面マッチングを平均場ゲームとして定式化し、均衡の存在・一意性と労働市場の動学を示した研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: Dynamic two-sided matching with Poisson meetings =====
    var g1 = S.g[0];
    T(g1, 145, 78, 'タイプ A（例：求職者）', { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    T(g1, 475, 78, 'タイプ B（例：採用企業）', { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    el('rect', { x: 70, y: 96, width: 150, height: 290, rx: 14, fill: C.panel, stroke: C.hair, 'stroke-width': 1.2 }, g1);
    el('rect', { x: 400, y: 96, width: 150, height: 290, rx: 14, fill: C.panel, stroke: C.hair, 'stroke-width': 1.2 }, g1);

    var ay = [148, 224, 300, 354], by = [148, 224, 300, 354];
    var alabs = ['品質 x 高', '品質 x 中', '品質 x 低', '既マッチ'];
    var blabs = ['品質 y 高', '品質 y 中', '品質 y 低', '既マッチ'];
    ay.forEach(function (y, i) {
      var matched = i === 3;
      el('rect', { x: 88, y: y - 20, width: 114, height: 40, rx: 8, fill: matched ? '#E5E7EB' : '#fff', stroke: matched ? C.muted : C.ink, 'stroke-width': 1.5, 'stroke-dasharray': matched ? '4 3' : '' }, g1);
      T(g1, 145, y + 6, alabs[i], { 'font-size': 14, 'font-weight': matched ? 400 : 600, fill: matched ? C.muted : C.ink, 'text-anchor': 'middle' });
    });
    by.forEach(function (y, i) {
      var matched = i === 3;
      el('rect', { x: 418, y: y - 20, width: 114, height: 40, rx: 8, fill: matched ? '#E5E7EB' : '#fff', stroke: matched ? C.muted : C.ink, 'stroke-width': 1.5, 'stroke-dasharray': matched ? '4 3' : '' }, g1);
      T(g1, 475, y + 6, blabs[i], { 'font-size': 14, 'font-weight': matched ? 400 : 600, fill: matched ? C.muted : C.ink, 'text-anchor': 'middle' });
    });

    // Animated Poisson meetings
    var meetings = [
      { y1: 148, y2: 148, ok: true, lab: '相互受容 → 成約', col: C.b, t0: 1.0 },
      { y1: 224, y2: 148, ok: false, lab: '基準未満 → 見送り', col: C.a, t0: 2.3 },
      { y1: 300, y2: 354, ok: false, lab: '既マッチ → 不成立', col: C.muted, t0: 3.6 }
    ];
    S.m1 = meetings.map(function (m) {
      var grp = el('g', {}, g1);
      el('line', { x1: 204, y1: m.y1, x2: 416, y2: m.y2, stroke: m.col, 'stroke-width': m.ok ? 3 : 2, 'stroke-dasharray': m.ok ? '' : '6 4' }, grp);
      var mx = 310, my = (m.y1 + m.y2) / 2 + (m.y1 !== m.y2 && m.y2 === 148 ? 14 : 0);
      el('rect', { x: mx - 80, y: my - 14, width: 160, height: 26, rx: 6, fill: '#fff', stroke: m.col, 'stroke-width': 1.2 }, grp);
      T(grp, mx, my + 4, m.lab, { 'font-size': 14, 'font-weight': 600, fill: m.col, 'text-anchor': 'middle' });
      return { grp: grp, t0: m.t0 };
    });

    S.cond1 = el('g', {}, g1);
    el('rect', { x: 70, y: 408, width: 480, height: 74, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.2 }, S.cond1);
    T(S.cond1, 310, 436, '相互受容条件：y ≥ u_A(x, t)  かつ  x ≥ u_B(y, t)', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.cond1, 310, 464, '未マッチ同士なら先着順（FCFS）で即成約し、以後は退出', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });

    S.p1 = TZ.panel(g1, PX, 120, '従来の限界と新設定', C.a, [
      ['静的安定マッチング', 15, C.muted],
      ['→ 時間発展や探索なし', 14, C.a],
      null,
      ['片側最適化・定常均衡', 15, C.muted],
      ['→ 相手側の動的変化なし', 14, C.a],
      null,
      ['本論文：有限期間 [0, T]', 15, C.b, 600],
      ['両側のしきい値と分布が', 15, C.ink],
      ['同時に時間発展する', 15, C.ink]
    ]);
    TZ.note(g1, '模式図（ポアソン出会いと相互受容の概念図）');

    // ===== Scene 2: Dual coupling & Proposition 3.1 no-match stagnation =====
    var g2 = S.g[1];
    T(g2, 70, 82, '二重の結合構造と市場停滞（無マッチ均衡）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });

    // Top box: Dual coupling diagram
    S.c2a = el('g', {}, g2);
    el('rect', { x: 70, y: 104, width: 520, height: 150, rx: 12, fill: '#fff', stroke: C.hair, 'stroke-width': 1.5 }, S.c2a);
    el('rect', { x: 96, y: 128, width: 184, height: 52, rx: 8, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.4 }, S.c2a);
    T(S.c2a, 188, 150, 'タイプ A の戦略 u_A', { 'font-size': 14, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    T(S.c2a, 188, 170, '後向きに最適化 (T → 0)', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });

    el('rect', { x: 380, y: 128, width: 184, height: 52, rx: 8, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.4 }, S.c2a);
    T(S.c2a, 472, 150, 'タイプ B の戦略 u_B', { 'font-size': 14, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    T(S.c2a, 472, 170, '後向きに最適化 (T → 0)', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });

    el('line', { x1: 282, y1: 154, x2: 378, y2: 154, stroke: C.a, 'stroke-width': 2.5 }, S.c2a);
    T(S.c2a, 330, 144, '2 集団結合', { 'font-size': 14, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });

    el('rect', { x: 150, y: 202, width: 360, height: 38, rx: 8, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.4 }, S.c2a);
    T(S.c2a, 330, 226, '未マッチ密度 f_A, f_B：前向きに減少 (0 → T)', { 'font-size': 14, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    el('line', { x1: 188, y1: 180, x2: 240, y2: 202, stroke: C.a, 'stroke-width': 1.8 }, S.c2a);
    el('line', { x1: 472, y1: 180, x2: 420, y2: 202, stroke: C.a, 'stroke-width': 1.8 }, S.c2a);

    // Bottom box: Proposition 3.1 no-match threshold
    S.c2b = el('g', {}, g2);
    el('rect', { x: 70, y: 278, width: 520, height: 204, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6 }, S.c2b);
    T(S.c2b, 94, 308, '命題 3.1：留保効用が高すぎると成約は一切起きない', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(S.c2b, 330, 360, 'R_A(t) · R_B(t)  >  1', { 'font-size': 34, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    T(S.c2b, 330, 394, '⇒  全品質・全時刻でマッチ領域 O_I*(x, t) = ∅', { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    // Mini bar illustrating closing gap
    el('rect', { x: 110, y: 416, width: 440, height: 16, rx: 8, fill: '#fff' }, S.c2b);
    S.bar2L = el('rect', { x: 110, y: 416, width: 120, height: 16, rx: 8, fill: C.a, opacity: 0.85 }, S.c2b);
    S.bar2R = el('rect', { x: 430, y: 416, width: 120, height: 16, rx: 8, fill: C.a, opacity: 0.85 }, S.c2b);
    T(S.c2b, 330, 460, '片側の外部選択肢が低くても、相手側の基準が高すぎれば市場は停滞', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });

    S.p2 = TZ.panel(g2, PX, 120, '解析上の 2 つの壁', C.a, [
      ['1. 二重の非局所結合', 15, C.a, 600],
      ['前向き FP と後向き HJB、', 14],
      ['さらに A・B 2 集団が結合', 14],
      null,
      ['2. コンパクト性の欠如', 15, C.a, 600],
      ['品質領域 [0, ∞) は非有界、', 14],
      ['時間 1 階微分のみで', 14],
      ['通常の L¹ 空間では不足', 14]
    ]);
    TZ.note(g2, 'R_I(t) = e^{−ρ(T−t)} l_I + (1 − e^{−ρ(T−t)}) γ_I/ρ（論文 式 3.22）');

    // ===== Scene 3: Mean Field HJB-FP & Matching Region =====
    var g3 = S.g[2];
    T(g3, 70, 78, '最適しきい値 u*_I = V*_I とマッチ領域 O*_A(x, t) の時間発展', { 'font-size': 16, 'font-weight': 650, fill: C.b });

    // Coordinate plane (x, y) showing V_A*(x,t) and (V_B*)^{-1}(x,t)
    var ox = 115, oy = 370, pw = 450, ph = 250;
    el('rect', { x: ox, y: oy - ph, width: pw, height: ph, fill: '#FAFBFC', stroke: C.hair, 'stroke-width': 1.2 }, g3);
    el('line', { x1: ox, x2: ox + pw, y1: oy, y2: oy, stroke: C.ink, 'stroke-width': 1.6 }, g3);
    el('line', { x1: ox, x2: ox, y1: oy - ph, y2: oy, stroke: C.ink, 'stroke-width': 1.6 }, g3);
    T(g3, ox + pw - 10, oy + 26, 'タイプ A の品質 x', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g3, ox + 8, oy - ph + 18, 'タイプ B の品質 y', { 'font-size': 14, fill: C.muted });

    // Matching band polygon (animated slope as t moves from 0 to T)
    S.band3 = el('polygon', { points: '', fill: C.b, opacity: 0.16 }, g3);
    S.line3U = el('line', { x1: ox, y1: oy, x2: ox + pw, y2: oy - ph, stroke: C.b, 'stroke-width': 2.8 }, g3);
    S.line3L = el('line', { x1: ox, y1: oy, x2: ox + pw, y2: oy - 120, stroke: C.b, 'stroke-width': 2.8, 'stroke-dasharray': '7 4' }, g3);
    S.lab3U = T(g3, ox + 175, oy - 190, 'y = (V*_B)⁻¹(x, t)', { 'font-size': 14, 'font-weight': 650, fill: C.b });
    S.lab3L = T(g3, ox + 320, oy - 42, 'y = V*_A(x, t)', { 'font-size': 14, 'font-weight': 650, fill: C.b });
    S.lab3M = T(g3, ox + 348, oy - 118, '相互受容領域 O*_A(x, t)', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });

    // Time bar
    S.tbar3 = el('g', {}, g3);
    el('rect', { x: ox, y: 406, width: pw, height: 10, rx: 5, fill: C.panel }, S.tbar3);
    S.tprog3 = el('rect', { x: ox, y: 406, width: 0, height: 10, rx: 5, fill: C.b }, S.tbar3);
    S.tlab3 = el('text', { x: ox, y: 440, 'font-size': 14, 'font-weight': 600, fill: C.b }, S.tbar3);
    S.tlab3.textContent = '時刻 t = 0.0 → T（時間経過とともにしきい値が調整）';

    // Proof box below
    S.proof3 = el('g', {}, g3);
    el('rect', { x: 70, y: 454, width: 515, height: 40, rx: 8, fill: C.bsoft }, S.proof3);
    T(S.proof3, 327, 479, '欠陥密度 + 原点アトム q_I δ_D → 1-Wasserstein 空間で Schauder 不動点定理', { 'font-size': 14, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });

    S.p3 = TZ.panel(g3, PX, 118, '主定理（第 3 節）', C.b, [
      ['定理 3.1：大域的存在', 15, C.b, 650],
      ['単調性条件なしで成立', 14],
      null,
      ['定理 3.2：一意性', 15, C.b, 650],
      ['時間幅条件 (C.I) または', 14],
      ['係数条件 (C.II) で一意', 14],
      null,
      ['定理 3.3：検証定理', 15, C.b, 650],
      ['HJB–FP 解が平均場', 14],
      ['ナッシュ均衡を成す', 14],
      null,
      ['命題 3.2：K_A K_B ≤ 1 で', 14, C.muted],
      ['全品質・全時刻で非空', 14, C.muted]
    ]);
    TZ.note(g3, '模式図（しきい値曲線とマッチ帯の変化の概念図）');

    // ===== Scene 4: US 2024 Q3 calibrated quantiles (Table 1) + labor market findings =====
    var g4 = S.g[3];
    T(g4, 70, 68, '米国 2024 Q3 フルタイム賃金：30 年現在価値の 5 分位点（論文 Table 1）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    T(g4, 70, 94, '初期分布の適合精度：求職者 RRMSE 0.510%、企業 RRMSE 0.326%（最低時給換算 約 $12.64）', { 'font-size': 14, fill: C.muted });

    var X0 = 165, X1 = 575, VMAX = 2900;
    function sx(v) { return X0 + (v / VMAX) * (X1 - X0); }
    var rows4 = [
      { lab: '10% 分位', val: 551.43 },
      { lab: '25% 分位', val: 717.67 },
      { lab: '50% 分位', val: 1058.34 },
      { lab: '75% 分位', val: 1687.90 },
      { lab: '90% 分位', val: 2627.23 }
    ];
    [0, 1000, 2000].forEach(function (v) {
      el('line', { x1: sx(v), x2: sx(v), y1: 118, y2: 432, stroke: C.hair, 'stroke-width': 1 }, g4);
      el('text', { x: sx(v), y: 454, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g4).textContent = v.toLocaleString() + ' 千$';
    });
    el('line', { x1: X0, x2: X0, y1: 118, y2: 432, stroke: C.ink, 'stroke-width': 1.5 }, g4);

    // Minimum quality reference line mu = 459.44
    el('line', { x1: sx(459.44), x2: sx(459.44), y1: 118, y2: 432, stroke: C.a, 'stroke-width': 1.8, 'stroke-dasharray': '5 4' }, g4);
    T(g4, sx(459.44) + 6, 134, '企業下限 μ = 459.4 千$', { 'font-size': 14, 'font-weight': 600, fill: C.a });

    S.bars4 = [];
    rows4.forEach(function (r, i) {
      var y = 152 + i * 56;
      T(g4, X0 - 12, y + 22, r.lab, { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: X0, y: y + 2, width: 0, height: 28, rx: 4, fill: C.b }, g4);
      var lab = el('text', { x: sx(r.val) + 8, y: y + 22, 'font-size': 14, 'font-weight': 650, fill: C.b }, g4);
      lab.textContent = r.val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      S.bars4.push({ rect: rect, lab: lab, w: sx(r.val) - X0, t0: 24.5 + i * 0.65 });
    });

    T(g4, 70, 486, '有限差分・不動点反復（600 回超、総相対誤差 < 10⁻⁴、T = 1 年、λ_A = 20、λ_B = 26）', { 'font-size': 14, fill: C.muted });

    S.p4 = TZ.panel(g4, 650, 124, '労働市場の動的知見', C.b, [
      ['1. 求職者の成約率は非単調', 15, C.b, 650],
      ['中品質が最速、両端で遅れる', 14],
      null,
      ['2. 上位企業は基準が不変', 15, C.b, 650],
      ['低〜中位企業のみ時間低下', 14],
      null,
      ['3. 未マッチは低品質へ偏る', 15, C.ink, 600],
      ['高品質ほど早期に成約退出', 14],
      null,
      ['4. 隣接層が重なり上方移動', 15, C.ink, 600],
      ['完全選別にならない現実動学', 14]
    ]);
    TZ.note(g4, '棒グラフは論文 Table 1 の数値、右列は第 4.2 節の報告より');

    // ===== Scene 5: Title card =====
    TZ.title(S.g[4], {
      cards: [['HJB–FP 連立系', '単調性条件なしで大域解'], ['米国労働市場の較正', 'RRMSE 0.51%・0.33%']],
      venue: 'ARXIV · 2025 (V2: MAY 2026)',
      title: ['Optimal Matching Strategies in', 'Two-sided Markets: A Mean Field Approach'],
      tsize: 28,
      sub: '二面市場における最適マッチング戦略：平均場ゲームによるアプローチ',
      authors: ['Erhan Bayraktar, Dantong Chu, Bohan Li, Ho Man Tai'],
      url: 'arxiv.org/abs/2509.26531'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);

    // Scene 1
    S.m1.forEach(function (m) { m.grp.setAttribute('opacity', seg(t, m.t0, m.t0 + 0.6)); });
    S.cond1.setAttribute('opacity', seg(t, 4.4, 5.2));
    S.p1.setAttribute('opacity', seg(t, 4.2, 5.0));

    // Scene 2
    S.c2a.setAttribute('opacity', seg(t, 8.3, 9.0));
    S.c2b.setAttribute('opacity', seg(t, 10.2, 11.0));
    var squeeze = seg(t, 11.2, 14.2);
    var lw = 95 + 125 * squeeze;
    var rw = 95 + 125 * squeeze;
    S.bar2L.setAttribute('width', lw);
    S.bar2R.setAttribute('x', 550 - rw);
    S.bar2R.setAttribute('width', rw);
    S.p2.setAttribute('opacity', seg(t, 11.0, 11.8));

    // Scene 3
    var ox = 115, oy = 370, pw = 450;
    var prog = seg(t, 17.0, 22.5);
    // Upper curve (V_B*)^{-1} rises slightly as firms lower thresholds; lower curve V_A* drops as seekers lower thresholds
    var yU = oy - (205 + 32 * prog);
    var yL = oy - (140 - 42 * prog);
    S.line3U.setAttribute('y2', yU);
    S.line3L.setAttribute('y2', yL);
    S.band3.setAttribute('points', ox + ',' + oy + ' ' + (ox + pw) + ',' + yU + ' ' + (ox + pw) + ',' + yL);
    S.tprog3.setAttribute('width', pw * prog);
    S.proof3.setAttribute('opacity', seg(t, 19.2, 20.0));
    S.p3.setAttribute('opacity', seg(t, 17.8, 18.6));

    // Scene 4
    S.bars4.forEach(function (b) {
      b.rect.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.75))));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.45, b.t0 + 0.85));
    });
    S.p4.setAttribute('opacity', seg(t, 27.5, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
