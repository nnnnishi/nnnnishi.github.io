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
    var n = o.cards.length, w = 360, gap = 40, x = 480 - (n * w + (n - 1) * gap) / 2;
    o.cards.forEach(function (c, i) {
      var cx = x + i * (w + gap);
      el('rect', { x: cx, y: 40, width: w, height: 74, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 68, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 99, c[1], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 168, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 218 + i * 40, 'font-size': o.tsize || 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 218 + o.title.length * 40;
    T(g, 480, y + 6, o.sub, { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 50 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 64 + o.authors.length * 26 + 14, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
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
// teaser-scenes.js — Karni, Rothblum & Yona, On Fairness and Stability
// in Two-Sided Matchings (ITCS 2022 / arXiv:2111.10885v1).
// Scene 1: Composition failure of classical Gale-Shapley (Theorem 4.2).
// Scene 2: Probabilistic fairness (PIIF) and stability hierarchy.
// Scene 3: Probability-mass propose-and-reject (Alg 3 PSP & Alg 4 Rising Tide).
// Scene 4: Positive vs. impossibility map across settings (Thm 5.4/5.14 vs 6.6/6.10).
// Scene 5: Takeaway and title card.
// Colours: orange = GS composition failure / unfair prefs / general metrics / barriers;
//          blue   = PIIF / contract stability / probability-mass algorithms.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '病院の選好が厳密に公平でも、<span class="A">古典的なGale–Shapley法をそのまま走らせると不公平な配分</span>が生じる。', en: '' },
    { ja: '確率的配分では<span class="B">選好考慮型個人公平性（PIIF）と契約安定性</span>を軸に設定ごとの基準を定める。', en: '' },
    { ja: 'プロト距離と公平選好では、確率質量を提案し合う<span class="B">2つの新手法</span>が公平性と安定性を両立させる。', en: '' },
    { ja: '<span class="A">不公平な病院選好や一般距離</span>では、局所提案アルゴリズムのクラスで弱事前安定性すら両立できない。', en: '' },
    { ja: '二面マッチングにおける公平性と安定性の両立条件と限界を示した理論研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: Theorem 4.2 — Composition failure of Gale-Shapley =====
    var g1 = S.g[0];
    T(g1, 70, 72, '合成の失敗：厳密に公平な病院選好＋Gale–Shapley 法（定理 4.2）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    T(g1, 70, 100, '同クラスタの医師 i₁, i₂（距離 0）と医師 j、3 病院 A, B, C', { 'font-size': 14, fill: C.muted });

    // Two sampled branches
    S.s1b1 = el('g', {}, g1);
    el('rect', { x: 70, y: 122, width: 248, height: 118, rx: 12, fill: C.panel, stroke: C.hair, 'stroke-width': 1.3 }, S.s1b1);
    T(S.s1b1, 88, 150, '標本 1（確率 1/2）', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    T(S.s1b1, 88, 178, 'A の選好：j ≻ i₁ ≻ i₂', { 'font-size': 14, fill: C.muted });
    T(S.s1b1, 88, 206, '連鎖で i₁ が A から追い出される', { 'font-size': 14, fill: C.ink });
    T(S.s1b1, 88, 228, '結果：(i₁, B), (i₂, C), (j, A)', { 'font-size': 14, 'font-weight': 650, fill: C.ink });

    S.s1b2 = el('g', {}, g1);
    el('rect', { x: 336, y: 122, width: 248, height: 118, rx: 12, fill: C.panel, stroke: C.hair, 'stroke-width': 1.3 }, S.s1b2);
    T(S.s1b2, 354, 150, '標本 2（確率 1/2）', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    T(S.s1b2, 354, 178, 'A の選好：j ≻ i₂ ≻ i₁', { 'font-size': 14, fill: C.muted });
    T(S.s1b2, 354, 206, 'i₁ が B へ移り連鎖せず終了', { 'font-size': 14, fill: C.ink });
    T(S.s1b2, 354, 228, '結果：(i₁, B), (i₂, A), (j, C)', { 'font-size': 14, 'font-weight': 650, fill: C.ink });

    // Unfair outcome highlight
    S.s1res = el('g', {}, g1);
    el('rect', { x: 70, y: 262, width: 514, height: 198, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6 }, S.s1res);
    T(S.s1res, 92, 294, '第 1 希望「病院 A」を得る確率に大きな差が生じる', { 'font-size': 15, 'font-weight': 650, fill: C.a });

    // Bar for i1 = 0
    T(S.s1res, 94, 340, '医師 i₁（A ≻ B ≻ C）', { 'font-size': 14, 'font-weight': 650, fill: C.ink });
    el('rect', { x: 280, y: 324, width: 220, height: 22, rx: 6, fill: '#fff', stroke: C.hair, 'stroke-width': 1 }, S.s1res);
    T(S.s1res, 514, 340, '0', { 'font-size': 18, 'font-weight': 700, fill: C.a });

    // Bar for i2 = 1/2
    T(S.s1res, 94, 386, '医師 i₂（A ≻ C ≻ B）', { 'font-size': 14, 'font-weight': 650, fill: C.ink });
    el('rect', { x: 280, y: 370, width: 220, height: 22, rx: 6, fill: '#fff', stroke: C.hair, 'stroke-width': 1 }, S.s1res);
    S.s1bar = el('rect', { x: 280, y: 370, width: 110, height: 22, rx: 6, fill: C.a }, S.s1res);
    T(S.s1res, 514, 386, '1/2', { 'font-size': 18, 'font-weight': 700, fill: C.a });

    T(S.s1res, 94, 434, '⇒ 距離 0 の i₁ が i₂ を羨み PIIF 違反（病院提案型でも定理 4.3）', { 'font-size': 14, 'font-weight': 650, fill: C.a });

    S.p1 = TZ.panel(g1, PX, 122, 'なぜ失敗するか', C.a, [
      ['病院選好は厳密に公平', 15, C.ink, 650],
      ['同クラスタ内は一様無作為', 14, C.muted],
      null,
      ['しかし標本抽出すると', 15, C.a, 650],
      ['各実行で一方が弾かれ、', 14],
      ['別クラスタ経由の拒否連鎖が', 14],
      ['非対称に起きる', 14],
      null,
      ['公平な入力 × 安定手法 ≠ 公平', 14, C.a, 650]
    ]);
    TZ.note(g1, '反例は論文 Theorem 4.2（3 医師・3 病院）より');

    // ===== Scene 2: Fairness & Stability Definitions =====
    var g2 = S.g[1];
    T(g2, 70, 72, '確率的配分における公平性（PIIF）と安定性の定式化', { 'font-size': 16, 'font-weight': 650, fill: C.ink });

    S.s2fair = el('g', {}, g2);
    el('rect', { x: 70, y: 106, width: 514, height: 152, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, S.s2fair);
    T(S.s2fair, 92, 136, '医師側の公平性：PIIF（定義 2.7・系 2.8）', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(S.s2fair, 92, 166, '• 一般距離：他者の配分を距離 d(i, j) 以内動かした分布を確率優越', { 'font-size': 14, fill: C.ink });
    T(S.s2fair, 92, 194, '• プロト距離（d ∈ {0, 1}）：同一クラスタ内の無羨望（π(i) ≿ᵢ π(j)）', { 'font-size': 14, 'font-weight': 650, fill: C.b });
    T(S.s2fair, 92, 224, '• 病院選好：厳密 IF（クラスタ間決定論・内一様）⊂ 相互置換 IF ⊂ 順位 IF', { 'font-size': 14, fill: C.muted });

    S.s2stab = el('g', {}, g2);
    el('rect', { x: 70, y: 278, width: 524, height: 184, rx: 12, fill: C.panel, stroke: C.hair, 'stroke-width': 1.4 }, S.s2stab);
    T(S.s2stab, 92, 308, '病院側の参加誘因：安定性の 3 段階（第 3 節）', { 'font-size': 15, 'font-weight': 650, fill: C.ink });

    var tiers = [
      { y: 326, lbl: '強：局所安定性（事後）', d: '標本抽出した全解にブロック対なし', col: C.muted, bg: '#fff' },
      { y: 372, lbl: '中：契約安定性（事前）', d: '別クラスタ間の改善契約が確率 ≤ τ', col: C.b, bg: C.bsoft },
      { y: 418, lbl: '弱：弱事前安定性（一般）', d: '公平な代替配分への強い不安定を禁止', col: C.a, bg: '#FCEBDF' }
    ];
    tiers.forEach(function (tr) {
      el('rect', { x: 86, y: tr.y, width: 492, height: 34, rx: 8, fill: tr.bg, stroke: C.hair, 'stroke-width': 1 }, S.s2stab);
      T(S.s2stab, 98, tr.y + 22, tr.lbl, { 'font-size': 14, 'font-weight': 650, fill: tr.col });
      T(S.s2stab, 294, tr.y + 22, tr.d, { 'font-size': 13, fill: C.ink });
    });

    S.p2 = TZ.panel(g2, PX, 120, '一般距離での難しさ', C.a, [
      ['素朴なブロック対禁止は', 15, C.a, 650],
      ['PIIF と自明に矛盾する', 15, C.a, 650],
      null,
      ['例：d(i, j) = 1/3（第 3.1.3 節）', 14, C.ink, 650],
      ['PIIF 配分での 1 位確率 ≤ 5/9', 14],
      ['不公平に i を選ぶと 2/3', 14],
      null,
      ['⇒ 病院の逸脱も公平な', 14, C.b, 650],
      ['代替配分に限って定義', 14, C.b, 650]
    ]);
    TZ.note(g2, '論文 第 2・3 節（定義 2.7・3.5・3.7・3.12、主張 3.9・3.13）より');

    // ===== Scene 3: Two Probability-Mass Algorithms =====
    var g3 = S.g[2];
    T(g3, 70, 72, '提案手法：確率質量を提案し合う 2 つの多項式時間アルゴリズム', { 'font-size': 16, 'font-weight': 650, fill: C.b });

    // Top two cards: Alg 3 and Alg 4
    S.s3top = el('g', {}, g3);
    el('rect', { x: 70, y: 102, width: 248, height: 142, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, S.s3top);
    T(S.s3top, 88, 130, 'Algorithm 3（病院提案型）', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(S.s3top, 88, 156, 'クラスタへ確率質量を提案', { 'font-size': 14, fill: C.ink });
    T(S.s3top, 88, 180, '受入側：PSP（食べ尽くし法）', { 'font-size': 14, fill: C.ink });
    T(S.s3top, 88, 206, '✓ 厳密 PIIF・τ-契約安定', { 'font-size': 14, 'font-weight': 650, fill: C.b });
    T(S.s3top, 88, 230, 'O(n|C|/τ) ラウンド（定理 5.11）', { 'font-size': 14, fill: C.muted });

    el('rect', { x: 336, y: 102, width: 248, height: 142, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, S.s3top);
    T(S.s3top, 354, 130, 'Algorithm 4（医師提案型）', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(S.s3top, 354, 156, '病院へ確率質量を提案', { 'font-size': 14, fill: C.ink });
    T(S.s3top, 354, 180, '受入側：水位上昇法（Alg 2）', { 'font-size': 14, fill: C.ink });
    T(S.s3top, 354, 206, '✓ 2τ-PIIF・τ-契約安定', { 'font-size': 14, 'font-weight': 650, fill: C.b });
    T(S.s3top, 354, 230, 'O(n²/τ) ラウンド（定理 5.21）', { 'font-size': 14, fill: C.muted });

    // Bottom animated trace of Algorithm 4 on Theorem 4.2 / Claim 5.22 example
    el('rect', { x: 70, y: 264, width: 520, height: 204, rx: 12, fill: C.panel, stroke: C.hair, 'stroke-width': 1.3 }, g3);
    S.s3badge = el('rect', { x: 88, y: 280, width: 116, height: 30, rx: 15, fill: C.b }, g3);
    S.s3it = el('text', { x: 146, y: 300, 'font-size': 14, 'font-weight': 700, fill: '#fff', 'text-anchor': 'middle' }, g3);
    S.s3it.textContent = 'ラウンド 1';
    S.s3sub = el('text', { x: 216, y: 300, 'font-size': 14, 'font-weight': 600, fill: C.ink }, g3);
    S.s3sub.textContent = 'i₁, i₂ が A に提案 → 各 1/2（自由質量 1）';

    var docLbls = ['医師 i₁ → A', '医師 i₂ → A', '医師 j → A'];
    S.s3bars = docLbls.map(function (lb, idx) {
      var y = 332 + idx * 42;
      T(g3, 94, y + 17, lb, { 'font-size': 14, 'font-weight': 650, fill: C.ink });
      el('rect', { x: 210, y: y, width: 260, height: 24, rx: 6, fill: '#fff', stroke: C.hair, 'stroke-width': 1 }, g3);
      var bar = el('rect', { x: 210, y: y, width: 130, height: 24, rx: 6, fill: C.b }, g3);
      var val = el('text', { x: 486, y: y + 17, 'font-size': 15, 'font-weight': 700, fill: C.b }, g3);
      val.textContent = '1/2';
      return { bar: bar, val: val };
    });

    S.p3 = TZ.panel(g3, PX, 120, '仕組みの要点', C.b, [
      ['1. 同クラスタを同時に扱う', 15, C.b, 650],
      ['水位上昇法や PSP で', 14],
      ['クラスタ内の格差を防止', 14],
      null,
      ['2. 余剰質量 ≤ τ で停止', 15, C.b, 650],
      ['二重確率行列を BvN 分解', 14],
      ['※ τ = 0 では 2 ラウンド毎に', 14, C.muted],
      ['半減し非停止あり（主張 5.12・5.22）', 13, C.muted],
      null,
      ['3. 順位 IF へ拡張（付録 A）', 15, C.ink, 650],
      ['Alg 6 で厳密 IF へ帰着可能', 14]
    ]);
    TZ.note(g3, '推移は論文 Claim 5.22（Algorithm 4 の実行例）より');

    // ===== Scene 4: Positive vs Impossibility Map =====
    var g4 = S.g[3];
    T(g4, 70, 72, '両立条件の境界：仮定を 1 つ外すと局所提案クラスで不可能', { 'font-size': 16, 'font-weight': 650, fill: C.ink });

    var cols4 = ['設定（距離 × 病院選好）', '結果', '根拠'];
    var cx4 = [74, 386, 514];
    cols4.forEach(function (c, i) {
      T(g4, cx4[i], 122, c, { 'font-size': 14, 'font-weight': 650, fill: C.muted, 'text-anchor': i === 0 ? 'start' : 'middle' });
    });
    el('line', { x1: 70, x2: 590, y1: 132, y2: 132, stroke: C.ink, 'stroke-width': 1.5 }, g4);

    var rows4 = [
      { name: 'プロト距離 × 厳密個人公平', res: '両立（多項式時間）', ref: '定理 5.4・5.14', ok: true },
      { name: 'プロト距離 × 順位個人公平', res: '帰着により両立', ref: '主張 A.3・系 A.4', ok: true },
      { name: 'プロト距離 × 不公平選好', res: '局所提案は不可能', ref: '定理 6.6–6.9', ok: false },
      { name: '一般距離 × 相互置換個人公平', res: '局所提案は不可能', ref: '定理 6.10–6.13', ok: false }
    ];
    S.rows4 = rows4.map(function (r, idx) {
      var y = 172 + idx * 54;
      var grp = el('g', {}, g4);
      el('rect', { x: 68, y: y - 24, width: 524, height: 42, rx: 8, fill: r.ok ? C.bsoft : '#FCEBDF' }, grp);
      T(grp, cx4[0] + 6, y + 2, r.name, { 'font-size': 15, 'font-weight': 650, fill: C.ink });
      T(grp, cx4[1], y + 2, r.res, { 'font-size': 14, 'font-weight': 700, fill: r.ok ? C.b : C.a, 'text-anchor': 'middle' });
      T(grp, cx4[2], y + 2, r.ref, { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      return grp;
    });

    // Bottom intuition box for impossibility
    S.s4box = el('g', {}, g4);
    el('rect', { x: 70, y: 382, width: 520, height: 92, rx: 12, fill: C.panel, stroke: C.hair, 'stroke-width': 1.3 }, S.s4box);
    T(S.s4box, 92, 410, '不可能性の核（病院 A の選好 j ≻ k ≻ i ≻ l、d(i,j)=d(k,l) ∈ {0, 1/3}）', { 'font-size': 14, 'font-weight': 650, fill: C.a });
    T(S.s4box, 92, 436, '• j が来ないなら k に確率 1（i は 0）が唯一の安定解', { 'font-size': 14, fill: C.ink });
    T(S.s4box, 92, 460, '• j が来るなら (i, j) に配分が必要 → 第 1 ラウンドで区別不能', { 'font-size': 14, fill: C.ink });

    S.p4 = TZ.panel(g4, PX, 120, '局所提案クラスと課題', C.a, [
      ['対象クラス（定義 6.1–6.3）', 15, C.a, 650],
      ['LADP（医師提案）と', 14],
      ['α-LAHP（病院提案）の和', 14],
      ['古典 GS・Alg 3・4 を一般化', 14, C.muted],
      null,
      ['近似しても回避不能（注 6.5）', 15, C.a, 650],
      ['LADP / 1-LAHP：定数誤差 1/3', 14],
      null,
      ['残る未解決問題（第 7 節）', 15, C.b, 650],
      ['非局所手法での両立可否や', 14],
      ['病院側最適性・耐戦略性', 14]
    ]);
    TZ.note(g4, '論文 第 5・6・7 節および付録 A より整理');

    // ===== Scene 5: Title card =====
    TZ.title(S.g[4], {
      cards: [['プロト距離 × 公平選好', '多項式時間で両立（定理 5.4・5.14）'], ['不公平選好／一般距離', '局所提案は不可能（定理 6.6・6.10）']],
      venue: 'ITCS 2022 · LIPICS VOL. 215',
      title: ['On Fairness and Stability', 'in Two-Sided Matchings'],
      tsize: 30,
      sub: '二面マッチングにおける公平性と安定性',
      authors: ['Gili Karni, Guy N. Rothblum, Gal Yona（Weizmann Institute of Science）'],
      url: 'arxiv.org/abs/2111.10885 · doi:10.4230/LIPIcs.ITCS.2022.92'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);

    // Scene 1 (0–8s)
    S.s1b1.setAttribute('opacity', seg(t, 0.5, 1.4));
    S.s1b2.setAttribute('opacity', seg(t, 1.6, 2.5));
    S.s1res.setAttribute('opacity', seg(t, 3.0, 4.0));
    S.s1bar.setAttribute('width', (110 * seg(t, 3.6, 5.2)).toFixed(1));
    S.p1.setAttribute('opacity', seg(t, 4.2, 5.2));

    // Scene 2 (8–16s)
    S.s2fair.setAttribute('opacity', seg(t, 8.4, 9.4));
    S.s2stab.setAttribute('opacity', seg(t, 10.0, 11.2));
    S.p2.setAttribute('opacity', seg(t, 11.6, 12.8));

    // Scene 3 (16–24s): animate Alg 4 Round 1 -> Round 2 -> Round 3 (Claim 5.22)
    S.s3top.setAttribute('opacity', seg(t, 16.3, 17.2));
    S.p3.setAttribute('opacity', seg(t, 17.4, 18.4));
    var phase = t < 19.6 ? 0 : (t < 21.6 ? 1 : 2);
    var states = [
      { badge: 'ラウンド 1', sub: 'i₁, i₂ が A に提案 → 各 1/2（自由質量 1）', vals: [0.5, 0.5, 0], txt: ['1/2', '1/2', '0'] },
      { badge: 'ラウンド 2', sub: 'i₁→B, i₂→C 提案 → C が j の 1/2 を拒否', vals: [0.5, 0.5, 0], txt: ['1/2', '1/2', '0'] },
      { badge: 'ラウンド 3', sub: 'j が A へ 1/2 提案 → j: 1/2, i₁·i₂: 1/4', vals: [0.25, 0.25, 0.5], txt: ['1/4', '1/4', '1/2'] }
    ];
    var st = states[phase];
    S.s3it.textContent = st.badge;
    S.s3sub.textContent = st.sub;
    S.s3bars.forEach(function (b, idx) {
      b.bar.setAttribute('width', (260 * st.vals[idx]).toFixed(1));
      b.val.textContent = st.txt[idx];
    });

    // Scene 4 (24–33s)
    S.rows4.forEach(function (r, idx) {
      r.setAttribute('opacity', seg(t, 24.4 + idx * 0.7, 25.1 + idx * 0.7));
    });
    S.s4box.setAttribute('opacity', seg(t, 27.6, 28.6));
    S.p4.setAttribute('opacity', seg(t, 28.2, 29.2));
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 29.5
  });
})();
