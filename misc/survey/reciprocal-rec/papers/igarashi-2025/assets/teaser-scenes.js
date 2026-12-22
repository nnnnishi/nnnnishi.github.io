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
    el('text', { x: 480, y: 168, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 218 + i * 40, 'font-size': o.tsize || 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 218 + o.title.length * 40;
    T(g, 480, y + 6, o.sub, { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 48 + i * 26, 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 58 + o.authors.length * 26 + 18, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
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
// teaser-scenes.js — Igarashi et al., Two-Sided Fairness in Many-to-One
// Matching (WINE 2025 / arXiv:2509.24111v1).
// Scene 1: Example 1.2 — team-EF1 clashes with participant-justified EF.
// Scene 2: Team-justified SD-EF1 & failure of warm-up approaches (Alg 1, Alg 2 / Ex 3.4).
// Scene 3: Algorithm 3 on Example 4.1 — eligibility sets expand over 3 iterations.
// Scene 4: Property comparison table & unification of Round-Robin and Gale-Shapley.
// Scene 5: Takeaway and title card.
// Colours: orange = one-sided pitfalls / incompatibility / swap instability;
//          blue   = team-justified SD-EF1 / Algorithm 3 / unified guarantees.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '多対一マッチングでは、従来の<span class="A">team-EF1と参加者側の正当な無羨望が両立しない</span>。', en: '' },
    { ja: 'チーム側の正当なSD-EF1を導入しても、<span class="A">単純な準備手法は均衡性や交換安定性を破る</span>。', en: '' },
    { ja: '資格集合を広げながらスロットをラウンドロビン順に最適化する<span class="B">Algorithm 3</span>がすべてを同時に満たす。', en: '' },
    { ja: '<span class="B">Gale–Shapleyとラウンドロビンを同時に一般化</span>し、集団耐戦略性や定員つき設定へも広がる。', en: '' },
    { ja: '公平分配とマッチング理論を1つの多項式時間アルゴリズムで統合した研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: Example 1.2 incompatibility (Igarashi et al. 2024) =====
    var g1 = S.g[0];
    T(g1, 70, 74, 'team-EF1 と参加者側の正当な無羨望は両立しない（例 1.2）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    T(g1, 70, 102, '2 チーム・4 参加者（全員がチーム 1 ≻ チーム 2）', { 'font-size': 15, fill: C.muted });

    // Team valuation boxes
    S.s1vals = el('g', {}, g1);
    el('rect', { x: 70, y: 124, width: 245, height: 112, rx: 12, fill: C.panel, stroke: C.hair, 'stroke-width': 1.3 }, S.s1vals);
    T(S.s1vals, 90, 152, 'チーム 1 の評価（加法的）', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    T(S.s1vals, 90, 184, 'p₁: 3,  p₂: 3,  p₃: 2,  p₄: 2', { 'font-size': 15, fill: C.ink });
    T(S.s1vals, 90, 214, 'team-EF1 のため p₃ か p₄ が必要', { 'font-size': 14, fill: C.muted });

    el('rect', { x: 335, y: 124, width: 245, height: 112, rx: 12, fill: C.panel, stroke: C.hair, 'stroke-width': 1.3 }, S.s1vals);
    T(S.s1vals, 355, 152, 'チーム 2 の評価（加法的）', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    T(S.s1vals, 355, 184, 'p₁: 1,  p₂: 1,  p₃: 0,  p₄: 0', { 'font-size': 15, fill: C.ink });
    T(S.s1vals, 355, 214, 'team-EF1 のため p₁ か p₂ が必要', { 'font-size': 14, fill: C.muted });

    // Conflict diagram
    S.s1conf = el('g', {}, g1);
    el('rect', { x: 70, y: 262, width: 510, height: 196, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6 }, S.s1conf);
    T(S.s1conf, 94, 294, 'team-EF1 を満たそうとすると正当な羨望が必ず生じる', { 'font-size': 15, 'font-weight': 650, fill: C.a });

    el('rect', { x: 96, y: 316, width: 170, height: 64, rx: 8, fill: '#fff', stroke: C.a, 'stroke-width': 1.3 }, S.s1conf);
    T(S.s1conf, 181, 342, 'チーム 1', { 'font-size': 14, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(S.s1conf, 181, 366, 'p₃ を含む', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });

    el('rect', { x: 384, y: 316, width: 170, height: 64, rx: 8, fill: '#fff', stroke: C.a, 'stroke-width': 1.3 }, S.s1conf);
    T(S.s1conf, 469, 342, 'チーム 2', { 'font-size': 14, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(S.s1conf, 469, 366, 'p₂ を含む', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });

    T(S.s1conf, 325, 344, '← 正当な羨望', { 'font-size': 14, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    T(S.s1conf, 325, 366, 'p₂ ≻₁ p₃', { 'font-size': 14, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });

    T(S.s1conf, 94, 412, '• p₂ はチーム 1 を好み、チーム 1 も p₂(3) ≻ p₃(2)', { 'font-size': 14, fill: C.ink });
    T(S.s1conf, 94, 440, '⇒ 定数 k の team-EFk へ緩めても両立不能（Igarashi ら 2024）', { 'font-size': 14, 'font-weight': 650, fill: C.a });

    S.p1 = TZ.panel(g1, PX, 124, '既存の 2 つの壁', C.a, [
      ['1. 参加者側のみ（例 1.1）', 15, C.a, 650],
      ['参加者が無差別なとき', 14],
      ['全配分が安定になり', 14],
      ['チーム側に極端な偏り', 14],
      null,
      ['2. 従来の team-EF1', 15, C.a, 650],
      ['参加者側の正当な無羨望と', 14],
      ['両立せず、存在判定も', 14],
      ['NP 困難', 14]
    ]);
    TZ.note(g1, '数値例は論文 Example 1.2（Igarashi ら 2024）より');

    // ===== Scene 2: Team-justified SD-EF1 & Warm-up failures =====
    var g2 = S.g[1];
    T(g2, 70, 74, '新概念「チーム側の正当な SD-EF1」と準備手法の限界', { 'font-size': 16, 'font-weight': 650, fill: C.ink });

    // Top blue card: Definition of team-justified SD-EF1
    S.s2def = el('g', {}, g2);
    el('rect', { x: 70, y: 104, width: 515, height: 112, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, S.s2def);
    T(S.s2def, 92, 134, 'チーム側の正当な SD-EF1（定義 2.2）', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(S.s2def, 92, 164, 'チーム i がチーム j の集合 A<tspan dy="4" font-size="11">j</tspan><tspan dy="-4"> と比べるとき：</tspan>', { 'font-size': 14, fill: C.ink });
    T(S.s2def, 92, 194, 'j を厳密に好む参加者を除いた B<tspan dy="4" font-size="11">j</tspan><tspan dy="-4"> から高々 1 人除けば A</tspan><tspan dy="4" font-size="11">i</tspan><tspan dy="-4"> ≿</tspan><tspan dy="-5" font-size="10">SD</tspan><tspan dy="9" dx="-14" font-size="10">i</tspan><tspan dy="-4" dx="14"> B</tspan><tspan dy="4" font-size="11">j</tspan><tspan dy="-4"> \\ X</tspan>', { 'font-size': 14, 'font-weight': 650, fill: C.b });

    // Bottom left: Alg 1 failure
    S.s2a1 = el('g', {}, g2);
    el('rect', { x: 70, y: 238, width: 245, height: 226, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.4 }, S.s2a1);
    T(S.s2a1, 90, 268, '準備手法 1（Alg 1）', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(S.s2a1, 90, 294, '1 位希望者のみラウンドロビン', { 'font-size': 14, fill: C.ink });
    T(S.s2a1, 90, 326, '✓ チーム側正当 SD-EF1', { 'font-size': 14, fill: C.b });
    T(S.s2a1, 90, 352, '✓ participant-EF', { 'font-size': 14, fill: C.b });
    T(S.s2a1, 90, 384, '✗ 均衡性を破る', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    T(S.s2a1, 90, 412, '全員がチーム 1 希望なら', { 'font-size': 14, fill: C.muted });
    T(S.s2a1, 90, 436, '全員がチーム 1 に集中', { 'font-size': 14, fill: C.muted });

    // Bottom right: Alg 2 failure (Example 3.4)
    S.s2a2 = el('g', {}, g2);
    el('rect', { x: 335, y: 238, width: 250, height: 226, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.4 }, S.s2a2);
    T(S.s2a2, 355, 268, '準備手法 2（Alg 2）', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(S.s2a2, 355, 294, 'スロット複製の 1 対 1 補助問題', { 'font-size': 14, fill: C.ink });
    T(S.s2a2, 355, 326, '✓ 両側公平性＋均衡性', { 'font-size': 14, fill: C.b });
    T(S.s2a2, 355, 358, '✗ 交換安定性を破る（例 3.4）', { 'font-size': 14, 'font-weight': 700, fill: C.a });
    T(S.s2a2, 355, 388, '出力: T1={p₁,p₃}, T2={p₂,p₄}', { 'font-size': 14, fill: C.ink });
    T(S.s2a2, 355, 414, 'p₂ ↔ p₃ の交換で T1 が改善', { 'font-size': 14, fill: C.a });
    T(S.s2a2, 355, 440, '事後交換すると SD-EF1 が崩壊', { 'font-size': 14, fill: C.muted });

    S.p2 = TZ.panel(g2, PX, 120, '求める 4 条件の同時達成', C.b, [
      ['1. チーム側正当 SD-EF1', 15, C.b, 650],
      ['無差別なら team-SD-EF1 へ', 14, C.muted],
      null,
      ['2. 参加者側正当 EF', 15, C.ink, 600],
      ['3. 均衡性（人数差 ≤ 1）', 15, C.ink, 600],
      ['4. パレート最適性（PO）', 15, C.b, 650],
      ['有益な交換も改善サイクルも', 14, C.muted],
      ['一切残さない', 14, C.muted]
    ]);
    TZ.note(g2, '論文 第 2・3 節（定理 3.1・3.2、例 3.3・3.4）より');

    // ===== Scene 3: Algorithm 3 on Example 4.1 (3 iterations) =====
    var g3 = S.g[2];
    T(g3, 70, 74, 'Algorithm 3：資格集合の拡張＋ラウンドロビン辞書式最適化（例 4.1）', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(g3, 70, 102, '3 チーム（各 2 枠）・6 参加者。未マッチの p₅, p₆ の資格集合が 3 反復で広がる', { 'font-size': 14, fill: C.muted });

    // Iteration badge
    S.s3badge = el('rect', { x: 70, y: 124, width: 170, height: 34, rx: 17, fill: C.b }, g3);
    S.s3it = el('text', { x: 155, y: 147, 'font-size': 15, 'font-weight': 700, fill: '#fff', 'text-anchor': 'middle' }, g3);
    S.s3it.textContent = '反復 1 / 3';

    S.s3elNote = el('text', { x: 258, y: 147, 'font-size': 14, 'font-weight': 600, fill: C.b }, g3);
    S.s3elNote.textContent = 'E₅, E₆ = {2}（未マッチ）';

    // 6 slot boxes in round-robin order: 1_1, 2_1, 3_1, 1_2, 2_2, 3_2
    var slots3 = [
      { s: '1₁', p: 'p₁', always: true },
      { s: '2₁', p: 'p₃', always: true },
      { s: '3₁', p: 'p₅', always: false },
      { s: '1₂', p: 'p₂', always: true },
      { s: '2₂', p: 'p₄', always: true },
      { s: '3₂', p: 'p₆', always: false }
    ];
    S.s3slots = slots3.map(function (it, idx) {
      var col = idx % 3, row = Math.floor(idx / 3);
      var x = 70 + col * 176, y = 178 + row * 94;
      var box = el('rect', { x: x, y: y, width: 162, height: 74, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, g3);
      T(g3, x + 16, y + 28, 'スロット ' + it.s, { 'font-size': 14, 'font-weight': 650, fill: C.muted });
      var val = el('text', { x: x + 16, y: y + 58, 'font-size': 18, 'font-weight': 700, fill: C.b }, g3);
      val.textContent = '→ ' + it.p;
      return { box: box, val: val, p: it.p, always: it.always };
    });

    // Bottom explanation strip
    S.s3bot = el('g', {}, g3);
    el('rect', { x: 70, y: 378, width: 514, height: 96, rx: 12, fill: C.panel, stroke: C.hair, 'stroke-width': 1.3 }, S.s3bot);
    T(S.s3bot, 92, 408, '各反復の 2 段階（最大 O(nm) 反復・多項式時間）', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    T(S.s3bot, 92, 434, '① 未マッチ参加者の資格集合 E<tspan dy="4" font-size="11">j</tspan><tspan dy="-4"> に次順位チームをすべて追加</tspan>', { 'font-size': 14, fill: C.ink });
    T(S.s3bot, 92, 460, '② スロットを 1₁, 2₁, …, n₁, 1₂, … 順に辞書式最大化し参加者順で同点解消', { 'font-size': 14, fill: C.b });

    S.p3 = TZ.panel(g3, PX, 120, '証明を支える性質', C.b, [
      ['補題 4.3（単調性）', 15, C.b, 650],
      ['各スロットの価値は', 14],
      ['反復を通じて弱く単調増加', 14],
      ['⇒ 参加者側の正当な無羨望', 14, C.b],
      null,
      ['補題 4.4（Erdil–Ergin）', 15, C.b, 650],
      ['改善サイクル不在 ⇔ PO', 14],
      ['⇒ 辞書式最適性から PO', 14, C.b],
      null,
      ['命題 4.5（計算量）', 15, C.ink, 650],
      ['2 部グラフ最大マッチングで', 14],
      ['多項式時間実装が可能', 14]
    ]);
    TZ.note(g3, '割当の遷移は論文 Example 4.1（3 チーム・6 参加者）より');

    // ===== Scene 4: Unification + Summary Table =====
    var g4 = S.g[3];
    T(g4, 70, 74, '2 つの古典手法を統合し、集団耐戦略性と定員拡張まで備える', { 'font-size': 16, 'font-weight': 650, fill: C.ink });

    // Top: Unification diagram
    S.s4uni = el('g', {}, g4);
    el('rect', { x: 70, y: 106, width: 210, height: 84, rx: 12, fill: C.panel, stroke: C.hair, 'stroke-width': 1.4 }, S.s4uni);
    T(S.s4uni, 175, 136, '全参加者が無差別', { 'font-size': 14, 'font-weight': 650, fill: C.muted, 'text-anchor': 'middle' });
    T(S.s4uni, 175, 168, 'ラウンドロビン法', { 'font-size': 17, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });

    el('rect', { x: 376, y: 106, width: 210, height: 84, rx: 12, fill: C.panel, stroke: C.hair, 'stroke-width': 1.4 }, S.s4uni);
    T(S.s4uni, 481, 136, '両側が狭義選好', { 'font-size': 14, 'font-weight': 650, fill: C.muted, 'text-anchor': 'middle' });
    T(S.s4uni, 481, 168, 'Gale–Shapley 法', { 'font-size': 17, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });

    T(S.s4uni, 328, 155, '← 統一 →', { 'font-size': 14, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });

    // Bottom: Compact guarantee matrix
    var cols4 = ['アルゴリズム', '正当SD-EF1', '正当EF', '均衡', 'PO', '集団SP'];
    var cx4 = [72, 290, 376, 436, 488, 552];
    cols4.forEach(function (c, i) {
      T(g4, cx4[i], 238, c, { 'font-size': 14, 'font-weight': 650, fill: C.muted, 'text-anchor': i === 0 ? 'start' : 'middle' });
    });
    el('line', { x1: 70, x2: 590, y1: 248, y2: 248, stroke: C.ink, 'stroke-width': 1.5 }, g4);

    var rows4 = [
      { name: 'Alg 1（1位限定）', vals: ['✓', '✓', '✗', '—', '—'], hl: false },
      { name: 'Alg 2（補助問題）', vals: ['✓', '✓', '✓', '✗', '—'], hl: false },
      { name: 'Alg 3（提案手法）', vals: ['✓', '✓', '✓', '✓', '✓'], hl: true },
      { name: 'Alg 3 拡張（定員）', vals: ['拡張✓', '安定✓', '—', '✓', '✓'], hl: true }
    ];
    S.rows4 = rows4.map(function (r, idx) {
      var y = 286 + idx * 48;
      var grp = el('g', {}, g4);
      if (r.hl) el('rect', { x: 66, y: y - 24, width: 528, height: 38, rx: 8, fill: C.bsoft }, grp);
      T(grp, cx4[0], y, r.name, { 'font-size': 15, 'font-weight': 650, fill: r.hl ? C.b : C.ink });
      r.vals.forEach(function (v, vi) {
        var col = v.indexOf('✓') >= 0 ? C.b : (v === '✗' ? C.a : C.muted);
        T(grp, cx4[vi + 1], y, v, { 'font-size': 15, 'font-weight': 700, fill: col, 'text-anchor': 'middle' });
      });
      el('line', { x1: 70, x2: 590, y1: y + 15, y2: y + 15, stroke: C.hair, 'stroke-width': 1 }, grp);
      return grp;
    });

    S.p4 = TZ.panel(g4, PX, 120, '追加の主要結果', C.b, [
      ['集団耐戦略性（定理 5.2）', 15, C.b, 650],
      ['P × L の固定順で同点解消', 14],
      ['ブロッキングパス不在で', 14],
      ['直接証明（命題 5.3・5.4）', 14],
      null,
      ['定員・未割当（定理 6.2）', 15, C.b, 650],
      ['z 人のダミー参加者と', 14],
      ['定員 m のダミーチームで', 14],
      ['安定・拡張SD-EF1・PO・', 14],
      ['集団耐戦略を同時に達成', 14]
    ]);
    TZ.note(g4, '論文 定理 3.1・3.2・4.2・5.2・6.2 より整理');

    // ===== Scene 5: Title card =====
    TZ.title(S.g[4], {
      cards: [['両側公平・均衡・PO・集団SP', '定理 4.2・定理 5.2'], ['Gale–Shapley ＋ ラウンドロビン', '多項式時間（命題 4.5）']],
      venue: 'WINE 2025 · ARXIV 2025',
      title: ['Two-Sided Fairness in', 'Many-to-One Matching'],
      tsize: 30,
      sub: '多対一マッチングにおける両側の公平性',
      authors: [
        'Ayumi Igarashi, Naoyuki Kamiyama, Yasushi Kawase,',
        'Warut Suksompong, Hanna Sumita, Yu Yokoi'
      ],
      url: 'arxiv.org/abs/2509.24111'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);

    // Scene 1
    S.s1vals.setAttribute('opacity', seg(t, 0.4, 1.1));
    S.s1conf.setAttribute('opacity', seg(t, 1.9, 2.7));
    S.p1.setAttribute('opacity', seg(t, 3.0, 3.8));

    // Scene 2
    S.s2def.setAttribute('opacity', seg(t, 8.4, 9.1));
    S.s2a1.setAttribute('opacity', seg(t, 9.6, 10.3));
    S.s2a2.setAttribute('opacity', seg(t, 10.6, 11.3));
    S.p2.setAttribute('opacity', seg(t, 11.4, 12.2));

    // Scene 3: step through Example 4.1 iterations (1 -> 2 -> 3)
    var phase = t < 18.7 ? 1 : (t < 20.8 ? 2 : 3);
    S.s3it.textContent = '反復 ' + phase + ' / 3';
    if (phase === 1) {
      S.s3elNote.textContent = 'E₅, E₆ = {2}（3₁, 3₂ と p₅, p₆ が未マッチ）';
      S.s3elNote.setAttribute('fill', C.a);
    } else if (phase === 2) {
      S.s3elNote.textContent = 'E₅, E₆ = {1, 2} に拡張（同マッチ維持）';
      S.s3elNote.setAttribute('fill', C.a);
    } else {
      S.s3elNote.textContent = 'E₅, E₆ = {1, 2, 3} に拡張 → 完全マッチ完了';
      S.s3elNote.setAttribute('fill', C.b);
    }
    S.s3slots.forEach(function (sl) {
      var matched = sl.always || phase === 3;
      sl.box.setAttribute('fill', matched ? C.bsoft : '#FCEBDF');
      sl.box.setAttribute('stroke', matched ? C.b : C.a);
      sl.val.setAttribute('fill', matched ? C.b : C.a);
      sl.val.textContent = matched ? ('→ ' + sl.p) : '未マッチ';
    });
    S.s3bot.setAttribute('opacity', seg(t, 17.2, 18.0));
    S.p3.setAttribute('opacity', seg(t, 18.8, 19.6));

    // Scene 4
    S.s4uni.setAttribute('opacity', seg(t, 24.4, 25.2));
    S.rows4.forEach(function (g, i) {
      g.setAttribute('opacity', seg(t, 25.5 + i * 0.65, 26.1 + i * 0.65));
    });
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 22 });
})();
