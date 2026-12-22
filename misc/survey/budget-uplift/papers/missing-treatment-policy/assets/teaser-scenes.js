// =====================================================================
// teaser-scenes.js — Johnna Sundberg, Rayid Ghani, Eli Ben-Michael, Edward Kennedy,
// Learning Who to Treat When Treatment is Missing (arXiv:2607.14346, 2026), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: budget-constrained policy learning with missing treatment records (R = 0); complete-case
//          (MCCAR) discards partially-observed units (Sec 1-2; 模式図).
// Scene 2: why complete-case fails under MAR (R depends on Y): misspecified MCCAR stays biased
//          regardless of sample size (Sec 2.2, 4.1; 模式図).
// Scene 3: proposed MAR influence function uses both R=1 and R=0 units via lambda_d(X,Y) and
//          achieves higher asymptotic efficiency even under MCCAR (Theorem 3.4, Sec 3.1).
// Scene 4: semi-synthetic STAR (MAR) policy values at 20% observation rate from Appendix Table 7.
// Scene 5: takeaway badges + title card.
// Colours: orange = MCCAR assumption / complete-case estimator (DR-MCCAR);
//          blue   = MAR assumption / proposed estimator (DR-MAR).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;
  var ASOFT = '#FCEBDF', AMID = '#F0A27A', BMID = '#93B0F0';

  var CAPTIONS = [
    { ja: '予算制約つき方策学習の現場データでは処置記録が欠測し、<span class="A">完全ケース解析は欠測標本を捨ててしまう</span>。', en: '' },
    { ja: '欠測が結果 Y にも依存する MAR のもとでは、<span class="A">完全ケース型の MCCAR 推定量に消えない偏りが残る</span>。', en: '' },
    { ja: '提案する <span class="B">MAR 推定量は欠測標本も重みづけに活かし</span>、MCCAR が成り立つ場面でも漸近分散を下げる。', en: '' },
    { ja: 'STAR（MAR 欠測・観測率 20%）では、<span class="B">DR-MAR がすべての予算で最大の方策価値を達成した</span>。', en: '' },
    { ja: '処置が欠測する観察データでも、MAR 推定量を既定にすることで偏りを避け効率よく方策を学べる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 670;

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

  // ---------- Scene 4 data (Appendix Table 7: STAR - MAR, 20% observed) ----------
  var S4_GROUPS = [
    {
      label: '予算 κ = 10%',
      rand: 1888.8,
      bars: [
        { name: 'DR-MAR', val: 1899.1, col: C.b, bold: true },
        { name: 'OR', val: 1891.4, col: '#64748B' },
        { name: 'DR-MCCAR', val: 1888.6, col: C.a },
        { name: 'Random', val: 1888.8, col: '#94A3B8' }
      ]
    },
    {
      label: '予算 κ = 25%',
      rand: 1891.1,
      bars: [
        { name: 'DR-MAR', val: 1905.1, col: C.b, bold: true },
        { name: 'OR', val: 1900.2, col: '#64748B' },
        { name: 'DR-MCCAR', val: 1895.5, col: C.a },
        { name: 'Random', val: 1891.1, col: '#94A3B8' }
      ]
    },
    {
      label: '予算 κ = 50%',
      rand: 1895.0,
      bars: [
        { name: 'DR-MAR', val: 1909.7, col: C.b, bold: true },
        { name: 'OR', val: 1903.2, col: '#64748B' },
        { name: 'DR-MCCAR', val: 1900.2, col: C.a },
        { name: 'Random', val: 1895.0, col: '#94A3B8' }
      ]
    }
  ];
  var VMIN = 1882, VMAX = 1914;
  var S4X0 = 175, S4W = 395;
  function vx(v) { return S4X0 + ((v - VMIN) / (VMAX - VMIN)) * S4W; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: observed data table with missing treatment R=0 (schematic) =====
    var g1 = S.g[0];
    t2(g1, 60, 82, '処置記録が欠測する観察データと完全ケース解析', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });

    // Table header
    var tx0 = 60, ty0 = 114, rowH = 44;
    el('rect', { x: tx0, y: ty0, width: 540, height: 38, rx: 8, fill: '#F2F4F7' }, g1);
    t2(g1, tx0 + 38, ty0 + 25, '標本', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    t2(g1, tx0 + 135, ty0 + 25, '共変量 X', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    t2(g1, tx0 + 255, ty0 + 25, '観測 R', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    t2(g1, tx0 + 375, ty0 + 25, '処置 A', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    t2(g1, tx0 + 485, ty0 + 25, '結果 Y', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });

    var sampleRows = [
      { id: '1', x: '観測', r: 1, a: '1', y: '観測' },
      { id: '2', x: '観測', r: 0, a: '?', y: '観測' },
      { id: '3', x: '観測', r: 1, a: '0', y: '観測' },
      { id: '4', x: '観測', r: 0, a: '?', y: '観測' },
      { id: '5', x: '観測', r: 0, a: '?', y: '観測' },
      { id: '6', x: '観測', r: 1, a: '1', y: '観測' }
    ];
    S.s1rows = sampleRows.map(function (rw, i) {
      var y = ty0 + 46 + i * rowH;
      var rg = el('g', {}, g1);
      var bg = el('rect', { x: tx0, y: y, width: 540, height: 38, rx: 7, fill: rw.r ? '#FFFFFF' : ASOFT, stroke: rw.r ? C.hair : AMID, 'stroke-width': 1.3 }, rg);
      t2(rg, tx0 + 38, y + 25, '#' + rw.id, '', { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'middle' });
      t2(rg, tx0 + 135, y + 25, rw.x, '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
      t2(rg, tx0 + 255, y + 25, 'R = ' + rw.r, '', { 'font-size': 14.5, 'font-weight': 700, fill: rw.r ? C.ink : C.a, 'text-anchor': 'middle' });
      t2(rg, tx0 + 375, y + 25, rw.r ? ('A = ' + rw.a) : '欠測（?）', '', { 'font-size': 14.5, 'font-weight': 700, fill: rw.r ? C.ink : C.a, 'text-anchor': 'middle' });
      t2(rg, tx0 + 485, y + 25, rw.y, '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
      var strike = rw.r ? null : el('line', { x1: tx0 + 10, y1: y + 19, x2: tx0 + 530, y2: y + 19, stroke: C.a, 'stroke-width': 2.2, 'stroke-dasharray': '7 4' }, rg);
      return { rg: rg, r: rw.r, bg: bg, strike: strike };
    });

    S.s1foot = t2(g1, 60, 462, '完全ケース（MCCAR）：R = 0 の標本は X も Y も観測されているのに捨てる', '', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 144, '解きたい問題', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 184, '予算上限 κ のもとで、', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 212, 'CATE の大きい順に', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 240, '処置する方策を学ぶ。', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 296, 'しかし実務では、', '', { 'font-size': 16, fill: C.a, 'font-weight': 650 });
    t2(p1, PX, 324, '記録の欠落などで', '', { 'font-size': 16, fill: C.a, 'font-weight': 650 });
    t2(p1, PX, 352, '処置 A が欠測する。', '', { 'font-size': 16, fill: C.a, 'font-weight': 650 });
    t2(g1, 940, 518, '模式図（論文 1・2 節の設定）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: MCCAR vs MAR causal structure & persistent bias (schematic) =====
    var g2 = S.g[1];
    t2(g2, 60, 82, '欠測の仕組みの違い：MCCAR と MAR', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });

    // Top box: MCCAR DAG
    S.s2mccar = el('g', {}, g2);
    box(S.s2mccar, 60, 110, 540, 145, '#FFFDFB', AMID);
    t2(S.s2mccar, 82, 140, 'MCCAR：欠測 R は共変量 X のみに依存', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.a });
    // Nodes X -> A -> Y, X -> R
    var nodes1 = [{ x: 140, y: 184, l: 'X' }, { x: 270, y: 184, l: 'A' }, { x: 400, y: 184, l: 'Y' }];
    nodes1.forEach(function (n) {
      el('circle', { cx: n.x, cy: n.y, r: 19, fill: '#fff', stroke: C.ink, 'stroke-width': 1.8 }, S.s2mccar);
      t2(S.s2mccar, n.x, n.y + 6, n.l, '', { 'font-size': 15, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    });
    el('circle', { cx: 270, cy: 234, r: 17, fill: ASOFT, stroke: C.a, 'stroke-width': 2 }, S.s2mccar);
    t2(S.s2mccar, 270, 240, 'R', '', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    arrow(S.s2mccar, 160, 184, 249, 184, C.ink, 1.8);
    arrow(S.s2mccar, 290, 184, 379, 184, C.ink, 1.8);
    arrow(S.s2mccar, 158, 193, 252, 230, C.a, 2.2);
    t2(S.s2mccar, 456, 206, 'Y → R なし', '', { 'font-size': 15, 'font-weight': 700, fill: C.muted });

    // Bottom box: MAR DAG
    S.s2mar = el('g', {}, g2);
    box(S.s2mar, 60, 278, 540, 155, '#FAFCFF', BMID);
    t2(S.s2mar, 82, 308, 'MAR：欠測 R は共変量 X と結果 Y の両方に依存可', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    var nodes2 = [{ x: 140, y: 356, l: 'X' }, { x: 270, y: 356, l: 'A' }, { x: 400, y: 356, l: 'Y' }];
    nodes2.forEach(function (n) {
      el('circle', { cx: n.x, cy: n.y, r: 19, fill: '#fff', stroke: C.ink, 'stroke-width': 1.8 }, S.s2mar);
      t2(S.s2mar, n.x, n.y + 6, n.l, '', { 'font-size': 15, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    });
    el('circle', { cx: 270, cy: 408, r: 17, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.s2mar);
    t2(S.s2mar, 270, 414, 'R', '', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    arrow(S.s2mar, 160, 356, 249, 356, C.ink, 1.8);
    arrow(S.s2mar, 290, 356, 379, 356, C.ink, 1.8);
    arrow(S.s2mar, 158, 365, 252, 403, C.b, 2.2);
    S.s2yr = el('g', {}, S.s2mar);
    arrow(S.s2yr, 382, 365, 288, 403, C.b, 2.8);
    t2(S.s2yr, 444, 386, 'Y → R を許容', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });

    S.s2warn = el('g', {}, g2);
    el('rect', { x: 60, y: 450, width: 540, height: 42, rx: 9, fill: ASOFT, stroke: C.a, 'stroke-width': 1.5 }, S.s2warn);
    t2(S.s2warn, 330, 477, 'MAR 下で MCCAR 推定量を使うと、N を増やしても偏りが消えない', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });

    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 144, 'なぜ問題なのか', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.a });
    t2(p2, PX, 184, '結果 Y に応じて処置が', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 212, '欠測しやすい場合、', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 240, 'R = 1 だけの標本は', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 268, '母集団から偏る。', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 324, 'MAR は MCCAR より', '', { 'font-size': 16, fill: C.b, 'font-weight': 650 });
    t2(p2, PX, 352, '真に弱い仮定であり、', '', { 'font-size': 16, fill: C.b, 'font-weight': 650 });
    t2(p2, PX, 380, '両方の設定で妥当。', '', { 'font-size': 16, fill: C.b, 'font-weight': 650 });
    t2(g2, 940, 518, '模式図（論文 2.2 節・Figure 1・Table 1）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: MAR IF + Theorem 3.4 efficiency gain =====
    var g3 = S.g[2];
    t2(g3, 60, 82, '提案手法：MAR 型の影響関数と漸近効率の優位性', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });

    S.s3top = el('g', {}, g3);
    box(S.s3top, 60, 108, 250, 112, '#FFFFFF', C.hair);
    t2(S.s3top, 185, 138, '完全観測標本（R = 1）', '', { 'font-size': 15, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    t2(S.s3top, 185, 168, 'λ_d(X, Y) と π(X, Y) で', '', { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'middle' });
    t2(S.s3top, 185, 194, '逆確率重みづけ補正', '', { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'middle' });

    box(S.s3top, 350, 108, 250, 112, C.bsoft, C.b);
    t2(S.s3top, 475, 138, '欠測標本（R = 0）も活用', '', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(S.s3top, 475, 168, 'λ_d(X, Y) で処置確率を補完し', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    t2(S.s3top, 475, 194, 'β_d(X) / γ_d(X) の推定に統合', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    t2(S.s3top, 330, 172, '+', '', { 'font-size': 24, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });

    S.s3thm = el('g', {}, g3);
    box(S.s3thm, 60, 246, 540, 232, '#FAFCFF', BMID);
    t2(S.s3thm, 84, 278, 'Theorem 3.4：MCCAR のもとでの漸近分散の比較', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    t2(S.s3thm, 84, 312, 'Var(φ_MAR) = Var(ϕ_MCCAR) − g(d, P) ≤ Var(ϕ_MCCAR)', '', { 'font-size': 15, 'font-weight': 650, fill: C.ink });

    // Variance bars comparing MCCAR vs MAR (illustrative with Sec 3.1 ARE numbers: 1.5 -> 2.0)
    t2(S.s3thm, 84, 354, 'MCCAR 推定量の分散', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.a });
    el('rect', { x: 256, y: 336, width: 310, height: 26, rx: 6, fill: C.a }, S.s3thm);
    t2(S.s3thm, 84, 400, 'MAR 推定量の分散', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.b });
    S.s3marBar = el('rect', { x: 256, y: 382, width: 207, height: 26, rx: 6, fill: C.b }, S.s3thm);
    S.s3gainBar = el('rect', { x: 463, y: 382, width: 103, height: 26, rx: 6, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.4, 'stroke-dasharray': '5 3' }, S.s3thm);
    S.s3gainTxt = t2(S.s3thm, 514, 400, '−g', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    S.s3areTxt = t2(S.s3thm, 84, 452, '例（3.1 節）：λ_d = 45% → 70% で ARE が 1.5 → 2.0 に増加', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.b });

    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 144, '方策学習への展開', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 184, '① 影響関数から疑似', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 210, '　アウトカムを構成。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 250, '② DR-Learner で', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 276, '　CATE を推定。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 316, '③ 上位 κ を処置する', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 342, '　しきい値方策へ。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 396, '任意の機械学習モデルを', '', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    t2(p3, PX, 422, 'そのまま組み込める。', '', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    t2(g3, 940, 518, '論文 3 節・Theorem 3.4（分散棒の幅は 3.1 節の ARE 1.5〜2.0 に連動）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Real numbers from Appendix Table 7 (STAR - MAR, 20% observed) =====
    var g4 = S.g[3];
    t2(g4, 60, 82, 'STAR（MAR 欠測・観測率 20%）のテスト方策価値（付録 Table 7）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    // Axis baseline
    el('line', { x1: S4X0, y1: 112, x2: S4X0, y2: 468, stroke: C.ink, 'stroke-width': 1.4 }, g4);
    [1885, 1895, 1905, 1910].forEach(function (tick) {
      var x = vx(tick);
      el('line', { x1: x, y1: 112, x2: x, y2: 468, stroke: C.hair, 'stroke-width': 1 }, g4);
      t2(g4, x, 488, String(tick), '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });
    });

    S.s4bars = [];
    S4_GROUPS.forEach(function (grp, gi) {
      var gy = 122 + gi * 116;
      t2(g4, 60, gy + 14, grp.label, '', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });
      grp.bars.forEach(function (b, bi) {
        var y = gy + 22 + bi * 21;
        t2(g4, S4X0 - 10, y + 14, b.name, '', { 'font-size': 13.5, 'font-weight': b.bold ? 700 : 500, fill: b.bold ? C.b : (b.name === 'DR-MCCAR' ? C.a : C.muted), 'text-anchor': 'end' });
        var rect = el('rect', { x: S4X0, y: y + 1, width: 0, height: 16, rx: 3, fill: b.col }, g4);
        var valTxt = t2(g4, vx(b.val) + 6, y + 14, b.val.toFixed(1), '', { 'font-size': 13.5, 'font-weight': b.bold ? 700 : 500, fill: b.bold ? C.b : (b.name === 'DR-MCCAR' ? C.a : C.ink) });
        S.s4bars.push({ gi: gi, bi: bi, val: b.val, rect: rect, txt: valTxt });
      });
    });

    var p4 = S.p4 = el('g', {}, g4);
    el('rect', { x: PX, y: 120, width: 270, height: 150, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, p4);
    t2(p4, PX + 16, 150, 'STAR（MAR 欠測）全体', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 186, '9 条件中 7 条件で首位', '', { 'font-size': 20, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 216, '観測率 50%・κ = 50% で', '', { 'font-size': 14.5, fill: C.ink });
    t2(p4, PX + 16, 240, 'DR-MAR 1919.2（無作為 1895.0）', '', { 'font-size': 14.5, fill: C.ink });

    el('rect', { x: PX, y: 288, width: 270, height: 144, rx: 12, fill: '#F2F4F7', stroke: '#CBD2DC', 'stroke-width': 1.4 }, p4);
    t2(p4, PX + 16, 318, '2 つの半合成実験（4.2 節）', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });
    t2(p4, PX + 16, 348, 'STAR（7,000 人・連続結果）', '', { 'font-size': 14, fill: C.ink });
    t2(p4, PX + 16, 372, 'Voting（230,000 人・二値結果）', '', { 'font-size': 14, fill: C.ink });
    t2(p4, PX + 16, 404, '観測率 10〜30% でも正の AUPEC', '', { 'font-size': 14, 'font-weight': 700, fill: C.b });
    t2(g4, 940, 518, '論文 4.2 節・付録 Table 7（10 回反復の平均、横軸の左端は 1882）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: takeaway + title card =====
    var g5 = S.g[4];
    var badges = [
      { y: 60, title: 'MAR は MCCAR より弱く、両方の欠測設定で妥当', desc: '欠測が結果 Y に依存する場合、完全ケース型の MCCAR 推定量には消えない偏りが残る。' },
      { y: 144, title: 'MCCAR が成り立つ場面でも MAR 推定量が効率的', desc: '部分観測標本を活かすことで漸近分散が低下（Theorem 3.4、ARE ≥ 1）。' },
      { y: 228, title: 'DR-Learner で任意の機械学習モデルと両立', desc: 'STAR と Voting の半合成実験で、処置観測率 10〜30% でも無作為配分を上回った。' }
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
    t2(S.s5card, 88, 360, 'arXiv · 2026 · 2607.14346', '', { 'font-size': 14, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 398, 'Learning Who to Treat When Treatment is Missing', '', { 'font-size': 21, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 434, 'Johnna Sundberg, Rayid Ghani, Eli Ben-Michael, Edward Kennedy', '', { 'font-size': 15.5, fill: '#E2E8F0' });
    t2(S.s5card, 88, 460, 'Carnegie Mellon University', '', { 'font-size': 14.5, fill: '#CBD5E1' });
    t2(S.s5card, 88, 482, 'https://arxiv.org/abs/2607.14346', '', { 'font-size': 14, fill: '#94A3B8' });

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
      var drop = seg(t, 3.4, 4.6);
      S.s1rows.forEach(function (rw, i) {
        var appear = seg(t, 0.4 + i * 0.25, 0.9 + i * 0.25);
        op(rw.rg, rw.r ? appear : appear * (1 - 0.55 * drop));
        if (rw.strike) op(rw.strike, drop);
      });
      op(S.s1foot, seg(t, 4.2, 5.0));
      op(S.p1, seg(t, 1.8, 2.6));
    }

    // Scene 2
    if (a2 > 0.002) {
      op(S.s2mccar, seg(t, 8.4, 9.2));
      op(S.s2mar, seg(t, 9.8, 10.6));
      op(S.s2yr, seg(t, 10.8, 11.6));
      op(S.s2warn, seg(t, 12.0, 12.8));
      op(S.p2, seg(t, 10.4, 11.2));
    }

    // Scene 3
    if (a3 > 0.002) {
      op(S.s3top, seg(t, 16.4, 17.2));
      op(S.s3thm, seg(t, 17.6, 18.4));
      var k = seg(t, 18.8, 22.0);
      // Animate ARE from 1.5 (width 310/1.5 = 207) to 2.0 (width 310/2.0 = 155)
      var marW = 207 - 52 * k;
      var gainW = 310 - marW;
      S.s3marBar.setAttribute('width', marW.toFixed(1));
      S.s3gainBar.setAttribute('x', (256 + marW).toFixed(1));
      S.s3gainBar.setAttribute('width', gainW.toFixed(1));
      S.s3gainTxt.querySelector('text').setAttribute('x', (256 + marW + gainW / 2).toFixed(1));
      op(S.s3areTxt, seg(t, 18.6, 19.4));
      op(S.p3, seg(t, 17.4, 18.2));
    }

    // Scene 4
    if (a4 > 0.002) {
      S.s4bars.forEach(function (b) {
        var t0 = 24.5 + b.gi * 1.1 + b.bi * 0.15;
        var k = seg(t, t0, t0 + 0.7);
        var w = (vx(b.val) - S4X0) * k;
        b.rect.setAttribute('width', Math.max(0, w).toFixed(1));
        op(b.txt, seg(t, t0 + 0.45, t0 + 0.8));
      });
      op(S.p4, seg(t, 28.4, 29.2));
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
