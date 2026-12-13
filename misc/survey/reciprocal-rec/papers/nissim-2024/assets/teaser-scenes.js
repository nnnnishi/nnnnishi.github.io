// ---- shared helpers for the reciprocal-rec explainer teasers (Japanese-only pages) ----
window.TZ = (function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, attrs) { return H.t2(g, x, y, s, '', attrs || {}); }
  // explanation column: title + lines [[text, size?, fill?, weight?], ...]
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
  // title card: o = {cards:[[label, value]...], venue, title:[l1,l2], sub, authors:[..lines], url}
  function title(g, o) {
    var n = o.cards.length, w = 310, gap = 50, x = 480 - (n * w + (n - 1) * gap) / 2;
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
    T(g, 480, y + 4, o.sub, { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 52 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 62 + o.authors.length * 26 + 20, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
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
// teaser-scenes.js — Nissim, Segev, Torrico, Revenue Maximization in Choice-Based Matching Markets
// (arXiv:2411.15727v2). Unofficial explainer.
// Scene 1: schematic two-stage choice market with pairwise rewards (模式図).
// Scene 2: non-monotonicity illustration using the paper's Appendix C.4 formula at eps = 0.1.
// Scene 3: LP relaxation + reward-threshold truncation schematic (模式図).
// Scene 4: semi-synthetic labor-market rewards from Table 6 of the paper (n=500, m=100).
// Scene 5: takeaway and title card.
// Colours: orange = reward-oblivious / non-monotonicity obstacle; blue = proposed LP-based method.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg, MI = H.MI;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '二面マッチングでは顧客と供給者がそれぞれ選択し、組ごとに異なる<span class="A">報酬</span>が発生する。', en: '' },
    { ja: '組ごとの報酬があると<span class="A">単調性や劣モジュラ性</span>が成り立たず、候補を足すだけで期待収益が下がりうる。', en: '' },
    { ja: '<span class="B">提案法</span>は両側の MNL 多面体を結ぶ多項式サイズ LP を解き、報酬しきい値で低報酬の組を切り捨てる。', en: '' },
    { ja: 'LinkedIn 求人等に基づく半合成市場で、<span class="B">提案法</span>は<span class="A">報酬無視</span>の約 2 倍の収益を得た。', en: '' },
    { ja: '組ごとの一般報酬をもつ二面品揃え最適化に、多項式サイズ LP で初の定数比近似保証を与えた研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: Two-stage MNL matching with pairwise rewards =====
    var g1 = S.g[0];
    T(g1, 120, 84, '顧客 C（第1段階）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g1, 470, 84, '供給者 S（第2段階）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    var cy = [150, 260, 370], sy = [195, 330];
    var edges1 = [
      [0, 0, 'r₁₁ = 9', C.b, 0.3, 0.48, -14],
      [0, 1, 'r₁₂ = 2', C.a, 0.7, 0.27, 16],
      [1, 0, 'r₂₁ = 1', C.a, 1.1, 0.72, -14],
      [1, 1, 'r₂₂ = 8', C.b, 1.5, 0.50, -14],
      [2, 1, 'r₃₂ = 6', C.b, 1.9, 0.48, 18]
    ];
    S.e1 = edges1.map(function (e) {
      var grp = el('g', {}, g1);
      var x1 = 152, y1 = cy[e[0]], x2 = 424, y2 = sy[e[1]];
      el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: e[3], 'stroke-width': 2.6, 'stroke-linecap': 'round' }, grp);
      var mx = x1 + (x2 - x1) * e[5];
      var my = y1 + (y2 - y1) * e[5] + e[6];
      el('rect', { x: mx - 38, y: my - 15, width: 76, height: 22, rx: 5, fill: '#fff', stroke: C.hair, 'stroke-width': 1 }, grp);
      T(grp, mx, my + 1, e[2], { 'font-size': 14, 'font-weight': 600, fill: e[3], 'text-anchor': 'middle' });
      return { grp: grp, t0: 0.9 + e[4] };
    });
    cy.forEach(function (y, i) {
      el('circle', { cx: 120, cy: y, r: 28, fill: '#fff', stroke: C.ink, 'stroke-width': 1.8 }, g1);
      T(g1, 120, y + 6, '顧客 ' + (i + 1), { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    });
    sy.forEach(function (y, j) {
      el('rect', { x: 428, y: y - 28, width: 84, height: 56, rx: 10, fill: '#fff', stroke: C.ink, 'stroke-width': 1.8 }, g1);
      T(g1, 470, y + 6, '供給者 ' + (j + 1), { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    });
    S.m1 = el('g', {}, g1);
    el('rect', { x: 76, y: 425, width: 472, height: 56, rx: 10, fill: C.panel }, S.m1);
    T(S.m1, 312, 449, 'customized：選んだ顧客から一部を絞って供給者へ提示', { 'font-size': 14, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    T(S.m1, 312, 471, 'inclusive：選んだ顧客全員をそのまま供給者へ提示', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 126, '逐次二面品揃え最適化', C.ink, [
      ['1. 各顧客へメニュー提示', 15],
      ['2. 顧客が MNL で 1 人選択', 15],
      ['3. 供給者が MNL で 1 人選択', 15],
      null,
      ['組 (i, j) ごとに', 15, C.a, 600],
      ['任意の報酬 r_ij がある', 15, C.a, 600]
    ]);
    TZ.note(g1, '模式図（報酬の数値は解説者が置いた例）');

    // ===== Scene 2: Non-monotonicity & non-submodularity (Appendix C.4 at eps=0.1) =====
    var g2 = S.g[1];
    T(g2, 72, 86, '付録 C.4 の例（ε = 0.1）：候補を足すと期待収益が下がる', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    // Card A: {1} only
    S.c2a = el('g', {}, g2);
    el('rect', { x: 72, y: 112, width: 510, height: 112, rx: 12, fill: '#fff', stroke: C.b, 'stroke-width': 1.8 }, S.c2a);
    T(S.c2a, 94, 142, '候補 { 顧客 1 } のみ提示（r₁ = 1.0, w₁ = 1.1）', { 'font-size': 15, 'font-weight': 600, fill: C.b });
    el('rect', { x: 94, y: 162, width: 360, height: 24, rx: 5, fill: C.panel }, S.c2a);
    S.bar2a = el('rect', { x: 94, y: 162, width: 0, height: 24, rx: 5, fill: C.b }, S.c2a);
    T(S.c2a, 468, 180, '期待収益 0.524', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(S.c2a, 94, 208, '1.0 × 1.1 / (1 + 1.1) = 0.524', { 'font-size': 14, fill: C.muted });

    // Card B: {1, 2} inclusive
    S.c2b = el('g', {}, g2);
    el('rect', { x: 72, y: 246, width: 510, height: 132, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, S.c2b);
    T(S.c2b, 94, 276, '候補 { 顧客 1, 顧客 2 } をそのまま提示（inclusive）', { 'font-size': 15, 'font-weight': 600, fill: C.a });
    T(S.c2b, 94, 300, '顧客 2：報酬 r₂ = 0.1 と低いが、魅力度 w₂ = 10 と高い', { 'font-size': 14, fill: C.ink });
    el('rect', { x: 94, y: 316, width: 360, height: 24, rx: 5, fill: '#fff' }, S.c2b);
    S.bar2b = el('rect', { x: 94, y: 316, width: 0, height: 24, rx: 5, fill: C.a }, S.c2b);
    T(S.c2b, 468, 334, '期待収益 0.174', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(S.c2b, 94, 362, '高魅力・低報酬の顧客 2 が選ばれやすくなり、収益が約 1/3 に低下', { 'font-size': 14, fill: C.a });

    S.big2 = el('g', {}, g2);
    T(S.big2, 327, 444, '0.524  →  0.174', { 'font-size': 34, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    T(S.big2, 327, 474, '単調性・劣モジュラ性・劣加法性が成り立たない', { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });

    S.p2 = TZ.panel(g2, PX, 126, '従来手法の壁', C.a, [
      ['一様報酬や供給者別報酬', 15],
      ['では劣モジュラ性が成立', 15],
      null,
      ['組ごとの一般報酬 r_ij では', 15, C.a, 600],
      ['候補を増やすと収益が下がり', 15],
      ['既存の連続貪欲法が', 15],
      ['使えない', 15]
    ]);
    TZ.note(g2, '論文 付録 C.4 の式に ε = 0.1 を代入して計算');

    // ===== Scene 3: Polynomial-size LP + threshold truncation =====
    var g3 = S.g[2];
    T(g3, 72, 82, '多項式サイズ LP 緩和としきい値切り捨て（主アルゴリズム）', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    // Step 1 box
    S.s3a = el('g', {}, g3);
    el('rect', { x: 72, y: 102, width: 516, height: 84, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, S.s3a);
    T(S.s3a, 92, 130, '1. 両側の MNL 多面体を結ぶ線形計画（LP）を解く', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(S.s3a, 92, 158, 'max Σ r_ij y_ij   s.t.  y_ij = ŵ_ij x_ij,   x ∈ P^C,   y ∈ P^S', { 'font-size': 15, fill: C.ink });
    T(S.s3a, 92, 178, '多項式サイズで最適解 (x*, y*) を計算（OPT(LP) ≥ OPT^cust ≥ OPT^inc）', { 'font-size': 14, fill: C.muted });

    // Step 2: Threshold truncation bar illustration
    S.s3b = el('g', {}, g3);
    T(S.s3b, 72, 220, '2. 供給者ごとのしきい値 ρ*_j を求め、r_ij ≤ ρ*_j を切り捨て', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    var bx0 = 96, by0 = 386, bw = 54, bgap = 22;
    var rews = [
      { lab: '組 A', r: 9.2, keep: true },
      { lab: '組 B', r: 7.4, keep: true },
      { lab: '組 C', r: 5.8, keep: true },
      { lab: '組 D', r: 2.3, keep: false },
      { lab: '組 E', r: 1.5, keep: false },
      { lab: '組 F', r: 0.9, keep: false }
    ];
    el('line', { x1: 76, x2: 576, y1: by0, y2: by0, stroke: C.ink, 'stroke-width': 1.5 }, S.s3b);
    S.bars3 = rews.map(function (d, i) {
      var x = bx0 + i * (bw + bgap);
      var h = d.r * 11.5;
      var rect = el('rect', { x: x, y: by0 - h, width: bw, height: h, rx: 4, fill: d.keep ? C.b : C.a }, S.s3b);
      T(S.s3b, x + bw / 2, by0 + 20, d.lab, { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
      var st = T(S.s3b, x + bw / 2, by0 - h - 8, d.keep ? '残す' : '0 に', { 'font-size': 14, 'font-weight': 600, fill: d.keep ? C.b : C.a, 'text-anchor': 'middle' });
      return { rect: rect, st: st, keep: d.keep };
    });
    // Threshold dashed line at r = 4.9 -> y = by0 - 4.9*11.5 = 330
    S.th3 = el('g', {}, S.s3b);
    el('line', { x1: 76, x2: 576, y1: 330, y2: 330, stroke: C.b, 'stroke-width': 2.2, 'stroke-dasharray': '7 5' }, S.th3);
    el('rect', { x: 438, y: 302, width: 138, height: 24, rx: 6, fill: '#fff', stroke: C.b, 'stroke-width': 1.2 }, S.th3);
    T(S.th3, 507, 319, 'しきい値 ρ*_j', { 'font-size': 14, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });

    S.s3c = el('g', {}, g3);
    el('rect', { x: 72, y: 424, width: 516, height: 52, rx: 10, fill: C.panel }, S.s3c);
    T(S.s3c, 330, 456, '3. 切り捨て解 x̃ から無作為メニュー D(x̃) を抽出 → 両モデルで 1/2 近似', { 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });

    S.p3 = TZ.panel(g3, PX, 126, '理論保証と限界', C.b, [
      ['LP ベース手法（定理 1.2）', 15, C.b, 600],
      ['両モデルで 1/2 近似', 16, C.ink, 650],
      null,
      ['組合せ的手法（定理 1.1）', 15, C.b, 600],
      ['代理モデルで 1/4 近似', 15],
      null,
      ['報酬ギャップ = 2（定理 3.12）', 15, C.muted],
      ['この LP の限界も 1/2（補題 3.11）', 14, C.muted]
    ]);
    TZ.note(g3, '模式図（棒の高さはしきい値切り捨ての概念図）');

    // ===== Scene 4: Table 6 semi-synthetic results (n=500, m=100) =====
    var g4 = S.g[3];
    T(g4, 72, 66, '半合成の求人市場（n = 500, m = 100）：期待収益の比較（論文 Table 6）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    // Legend
    el('rect', { x: 72, y: 84, width: 16, height: 14, rx: 3, fill: C.b }, g4);
    T(g4, 96, 96, '提案法 ALG_cust（報酬考慮）', { 'font-size': 14, 'font-weight': 600, fill: C.b });
    el('rect', { x: 320, y: 84, width: 16, height: 14, rx: 3, fill: C.a }, g4);
    T(g4, 344, 96, '報酬無視 ALG_cust^obv', { 'font-size': 14, 'font-weight': 600, fill: C.a });

    var X0 = 186, X1 = 594, VMAX = 6800;
    function sx(v) { return X0 + (v / VMAX) * (X1 - X0); }
    var rows4 = [
      { lab: 'ρ = −0.9', b: 3228.3, a: 1583.3, gap: '差 51.0%' },
      { lab: 'ρ = −0.3', b: 5133.1, a: 1903.3, gap: '差 62.9%' },
      { lab: 'ρ =  0.0', b: 6013.6, a: 2060.0, gap: '差 65.7%' },
      { lab: 'ρ = +0.3', b: 6263.3, a: 2239.6, gap: '差 64.2%' },
      { lab: 'ρ = +0.9', b: 4796.2, a: 2434.7, gap: '差 49.2%' }
    ];
    var ticks = [0, 2000, 4000, 6000];
    ticks.forEach(function (v) {
      el('line', { x1: sx(v), x2: sx(v), y1: 118, y2: 468, stroke: C.hair, 'stroke-width': 1 }, g4);
      el('text', { x: sx(v), y: 488, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g4).textContent = v.toLocaleString();
    });
    el('line', { x1: X0, x2: X0, y1: 118, y2: 468, stroke: C.ink, 'stroke-width': 1.5 }, g4);

    S.bars4 = [];
    rows4.forEach(function (r, i) {
      var y = 128 + i * 68;
      T(g4, X0 - 14, y + 32, r.lab, { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'end' });
      var rb = el('rect', { x: X0, y: y + 4, width: 0, height: 22, rx: 3, fill: C.b }, g4);
      var lb = el('text', { x: sx(r.b) + 8, y: y + 21, 'font-size': 14, 'font-weight': 650, fill: C.b }, g4);
      lb.textContent = r.b.toFixed(1);
      var ra = el('rect', { x: X0, y: y + 30, width: 0, height: 22, rx: 3, fill: C.a }, g4);
      var la = el('text', { x: sx(r.a) + 8, y: y + 47, 'font-size': 14, 'font-weight': 600, fill: C.a }, g4);
      la.textContent = r.a.toFixed(1);
      var t0 = 24.5 + i * 0.7;
      S.bars4.push({ rect: rb, lab: lb, w: sx(r.b) - X0, t0: t0 });
      S.bars4.push({ rect: ra, lab: la, w: sx(r.a) - X0, t0: t0 + 0.2 });
    });

    S.p4 = TZ.panel(g4, 670, 146, '報酬考慮の効果', C.b, [
      ['無相関（ρ = 0）で', 15, C.b, 600],
      ['相対差が最大の 65.7%', 16, C.ink, 650],
      ['（報酬無視は約 34% のみ）', 14, C.muted],
      null,
      ['ρ = −0.9 でも LP 上界の', 15],
      ['57.5% を達成（> 50%）', 15, C.b, 600],
      null,
      ['合成 n=100 の計算時間は', 14, C.muted],
      ['0.06〜0.13 秒（Table 2・4）', 14, C.muted]
    ]);
    TZ.note(g4, '論文 Table 6 の数値から作図（抜粋 5 水準）');

    // ===== Scene 5: Title card =====
    TZ.title(S.g[4], {
      cards: [['近似保証 / 報酬ギャップ', '1/2 近似 / ギャップ 2'], ['半合成市場（ρ = 0）', '2,060 → 6,014']],
      venue: 'ARXIV · 2024 (V2: OCT 2026)',
      title: ['Revenue Maximization in', 'Choice-Based Matching Markets'],
      tsize: 30,
      sub: '選択モデルに基づくマッチング市場での収益最大化',
      authors: ['Dan Nissim, Danny Segev, Alfredo Torrico'],
      url: 'arxiv.org/abs/2411.15727'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // Scene 1
    S.e1.forEach(function (e) { e.grp.setAttribute('opacity', seg(t, e.t0, e.t0 + 0.5)); });
    S.m1.setAttribute('opacity', seg(t, 3.6, 4.4));
    S.p1.setAttribute('opacity', seg(t, 4.2, 5.0));

    // Scene 2
    S.c2a.setAttribute('opacity', seg(t, 8.3, 8.9));
    S.bar2a.setAttribute('width', 360 * 0.524 * seg(t, 8.7, 9.5));
    S.c2b.setAttribute('opacity', seg(t, 10.2, 10.8));
    S.bar2b.setAttribute('width', 360 * 0.174 * seg(t, 10.7, 11.5));
    S.big2.setAttribute('opacity', seg(t, 11.8, 12.5));
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.8));

    // Scene 3
    S.s3a.setAttribute('opacity', seg(t, 16.4, 17.0));
    S.s3b.setAttribute('opacity', seg(t, 17.5, 18.2));
    var cut = seg(t, 19.0, 20.2);
    S.th3.setAttribute('opacity', seg(t, 18.4, 19.0));
    S.bars3.forEach(function (b) {
      if (!b.keep) {
        b.rect.setAttribute('opacity', 1 - 0.72 * cut);
        b.st.setAttribute('opacity', cut);
      } else {
        b.st.setAttribute('opacity', cut);
      }
    });
    S.s3c.setAttribute('opacity', seg(t, 20.4, 21.1));
    S.p3.setAttribute('opacity', seg(t, 18.0, 18.8));

    // Scene 4
    S.bars4.forEach(function (b) {
      b.rect.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.7))));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.45, b.t0 + 0.85));
    });
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
