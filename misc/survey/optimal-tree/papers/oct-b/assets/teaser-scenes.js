// =====================================================================
// teaser-scenes.js — Nolan Alexander, Henning Mortveit,
// Robust Interpretable Learning via a Single Optimal Classification Tree
// Trained Across Bagged Samples (arXiv:2612.07988, 2026),
// unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: Tradeoff between single-sample OCT and multi-tree Random Forest (模式図).
// Scene 2: Three pitfalls of naively putting bagging into OCT's MIO (模式図).
// Scene 3: OCT-B design — shared c_kt tied to original majority + weakened upper bound (模式図).
// Scene 4: Benders decomposition (B-independent master, O(nDB) subproblem, subtree cuts) + Props 1-2.
// Scene 5: Takeaway badges + title card.
// Colours: orange = existing methods & naive bagging pitfalls;
//          blue   = proposed OCT-B formulation, Benders decomposition & theoretical guarantees.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg, ease = H.ease;

  var CAPTIONS = [
    { ja: '単一標本で学ぶ <span class="A">OCT</span> は過学習しやすく、<span class="A">ランダムフォレスト</span>は複数木のため解釈性を失う。', en: '' },
    { ja: 'バギングを素朴に MIO へ入れると、<span class="A">過小評価・上界の衝突・変数数の B 倍増</span>という 3 つの問題が生じる。', en: '' },
    { ja: '<span class="B">OCT-B</span> は元データ多数決の葉ラベルを共有し、上界を緩めて単一木の配備時損失と一致させる。', en: '' },
    { ja: '<span class="B">ベンダーズ分解</span>で主問題からバッグ別変数を除き、部分木カットと命題 1・2 を示す（実験は今後）。', en: '' },
    { ja: 'バギングを目的関数へ直接組み込んだ単一の最適分類木 OCT-B の定式化と解法を提案する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 650;
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: OCT vs Random Forest tradeoff =====
    var g1 = S.g[0];
    t2(g1, 60, 84, '既存アプローチに残る「解釈性」と「汎化」のギャップ', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });

    // Top card: OCT
    S.s1a = el('g', {}, g1);
    el('rect', { x: 60, y: 108, width: 552, height: 158, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.7 }, S.s1a);
    t2(S.s1a, 84, 140, 'OCT（Bertsimas & Dunn 2017）', '', { 'font-size': 16.5, 'font-weight': 700, fill: C.a });
    // Mini single tree
    el('line', { x1: 144, y1: 176, x2: 108, y2: 224, stroke: C.a, 'stroke-width': 2.2 }, S.s1a);
    el('line', { x1: 144, y1: 176, x2: 180, y2: 224, stroke: C.a, 'stroke-width': 2.2 }, S.s1a);
    el('circle', { cx: 144, cy: 174, r: 12, fill: '#FFFFFF', stroke: C.a, 'stroke-width': 2 }, S.s1a);
    el('rect', { x: 92, y: 220, width: 32, height: 22, rx: 5, fill: '#FFFFFF', stroke: C.a, 'stroke-width': 1.5 }, S.s1a);
    el('rect', { x: 164, y: 220, width: 32, height: 22, rx: 5, fill: '#FFFFFF', stroke: C.a, 'stroke-width': 1.5 }, S.s1a);
    t2(S.s1a, 232, 182, '○ 単一の最適木で解釈可能（CART より高精度）', '', { 'font-size': 14.5, fill: C.ink });
    t2(S.s1a, 232, 212, '× 訓練標本 1 組の損失だけを最小化', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.a });
    t2(S.s1a, 232, 240, '→ 標本雑音に合いやすく RF に及ばない', '', { 'font-size': 14, fill: C.muted });

    // Bottom card: Random Forest
    S.s1b = el('g', {}, g1);
    el('rect', { x: 60, y: 292, width: 552, height: 158, rx: 12, fill: '#F8FAFC', stroke: '#94A3B8', 'stroke-width': 1.7 }, S.s1b);
    t2(S.s1b, 84, 324, 'ランダムフォレスト（Breiman 2001）', '', { 'font-size': 16.5, 'font-weight': 700, fill: C.ink });
    [102, 144, 186].forEach(function (cx) {
      el('line', { x1: cx, y1: 360, x2: cx - 14, y2: 400, stroke: C.muted, 'stroke-width': 1.8 }, S.s1b);
      el('line', { x1: cx, y1: 360, x2: cx + 14, y2: 400, stroke: C.muted, 'stroke-width': 1.8 }, S.s1b);
      el('circle', { cx: cx, cy: 358, r: 8, fill: '#FFFFFF', stroke: C.muted, 'stroke-width': 1.7 }, S.s1b);
    });
    t2(S.s1b, 144, 430, 'B 本の別々の木を投票', '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });
    t2(S.s1b, 232, 366, '○ ブートストラップ集約で分散を大幅に低減', '', { 'font-size': 14.5, fill: C.ink });
    t2(S.s1b, 232, 396, '× 多数の木を束ねるため解釈性を失う', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.a });
    t2(S.s1b, 232, 424, '→ 臨床診断や審査での監査に使いにくい', '', { 'font-size': 14, fill: C.muted });

    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 142, '本論文の問い', '', { 'font-size': 19, 'font-weight': 700, fill: C.b });
    t2(p1, PX, 186, '木を増やすのではなく、', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 216, '単一の最適分類木の', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 246, '目的関数にバギングを', '', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    t2(p1, PX, 276, '組み込めないか？', '', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    t2(p1, PX, 336, '人工データ・貪欲分割・', '', { 'font-size': 14.5, fill: C.muted });
    t2(p1, PX, 362, '分岐候補の制限を', '', { 'font-size': 14.5, fill: C.muted });
    t2(p1, PX, 388, '使わずに 1 本を学ぶ。', '', { 'font-size': 14.5, fill: C.muted });
    t2(g1, 940, 518, '模式図（論文 1 節・3 節）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: Three pitfalls of naive bagging in MIO =====
    var g2 = S.g[1];
    t2(g2, 60, 84, 'OCT の MIO にバギングを素朴に足すと起きる 3 つの問題', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });

    var pits = [
      { y: 112, t: '1. バッグ別の葉ラベル c_kt^(b) による過小評価', d1: 'バッグごとに葉の多数クラスを付け替えられるため、', d2: '配備時に 1 ラベルしか持てない木の損失より小さく見積もる' },
      { y: 230, t: '2. OCT 対称上界 L_t^(b) ≤ N_t^(b) − N_kt^(b) + n c_kt の衝突', d1: 'バッグ内で多数クラスが元データと逆転すると、', d2: '下界 N_t^(b) − N_{k*,t}^(b) ＞ 上界 N_t^(b) − N_{k,t}^(b) で実行不能' },
      { y: 348, t: '3. 経路変数の爆発：O(n · |T_L| · B) 個の二値変数', d1: '各バッグの経路変数 z_it^(b) をそのまま MIO に入れると、', d2: 'バッグ数 B に比例して問題規模と計算コストが膨らむ' }
    ];
    S.s2cards = pits.map(function (c) {
      var cg = el('g', {}, g2);
      el('rect', { x: 60, y: c.y, width: 556, height: 98, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.7 }, cg);
      t2(cg, 84, c.y + 32, c.t, '', { 'font-size': 15.5, 'font-weight': 700, fill: C.a });
      t2(cg, 84, c.y + 60, c.d1, '', { 'font-size': 14.5, fill: C.ink });
      t2(cg, 84, c.y + 84, c.d2, '', { 'font-size': 14, fill: C.muted });
      return cg;
    });

    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 146, 'なぜ難しいか', '', { 'font-size': 19, 'font-weight': 700, fill: C.a });
    t2(p2, PX, 192, '元データとバッグで', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 222, '葉内の多数クラスが', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 252, '食い違うことが', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 282, 'ブートストラップでは', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 312, '日常的に起きる。', '', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    t2(p2, PX, 368, 'さらに B を大きくすると', '', { 'font-size': 14.5, fill: C.muted });
    t2(p2, PX, 394, '完全 MIO は解けなくなる。', '', { 'font-size': 14.5, fill: C.muted });
    t2(g2, 940, 518, '模式図（論文 3.2 節・4 節）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: OCT-B design =====
    var g3 = S.g[2];
    t2(g3, 60, 82, 'OCT-B：単一の木と共有葉ラベル c_kt で全バッグの損失を平均', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });

    // Top row: B bags -> single tree (aligned evenly across x=60..612)
    S.s3bags = el('g', {}, g3);
    [60, 203, 346, 489].forEach(function (bx, idx) {
      var lbl = idx < 3 ? 'D^(' + (idx + 1) + ')' : '… D^(B)';
      el('rect', { x: bx, y: 106, width: 123, height: 38, rx: 8, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 1.5 }, S.s3bags);
      t2(S.s3bags, bx + 61.5, 130, lbl, '', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
      el('line', { x1: bx + 61.5, y1: 144, x2: 336, y2: 176, stroke: C.b, 'stroke-width': 1.6 }, S.s3bags);
    });

    // Shared tree box
    S.s3tree = el('g', {}, g3);
    el('rect', { x: 60, y: 178, width: 552, height: 140, rx: 12, fill: '#F8FAFF', stroke: C.b, 'stroke-width': 2 }, S.s3tree);
    t2(S.s3tree, 84, 210, '共有する単一の木（a_jt, d_t, τ_t）と共有葉ラベル c_kt', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    t2(S.s3tree, 84, 242, '・argmax 制約 N_{k\'t} − N_kt ≤ n(1 − c_kt) で元データ多数決に固定', '', { 'font-size': 14.2, fill: C.ink });
    t2(S.s3tree, 84, 270, '・緩和上界 L_t^(b) ≤ N_t^(b) でバッグ多数逆転時の衝突を解消', '', { 'font-size': 14.2, fill: C.ink });
    t2(S.s3tree, 84, 298, '・最小葉サイズ N_min は元データ経路 z_it, ℓ_t にのみ課す', '', { 'font-size': 14.2, fill: C.ink });

    // Objective dark card
    S.s3obj = el('g', {}, g3);
    el('rect', { x: 60, y: 338, width: 552, height: 122, rx: 12, fill: '#16202E' }, S.s3obj);
    t2(S.s3obj, 86, 370, 'OCT-B の目的関数（論文 Eq. 2）', '', { 'font-size': 14.5, 'font-weight': 700, fill: '#93C5FD' });
    t2(S.s3obj, 86, 408, 'min  (1/B) Σ_b (1/L̂^(b)) Σ_t L_t^(b)  ＋  α Σ_t d_t', '', { 'font-size': 17, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s3obj, 86, 440, '整数最適解で L_t^(b) は配備時の木がバッグ b で被る損失と一致', '', { 'font-size': 14, fill: '#CBD5E1' });

    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 140, '3 つの整合性', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 184, '1. 配備時と同じ 1 ラベル：', '', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    t2(p3, PX, 210, '共有 c_kt により訓練目的が', '', { 'font-size': 14.5, fill: C.muted });
    t2(p3, PX, 234, '配備損失のモンテカルロ推定に。', '', { 'font-size': 14.5, fill: C.muted });
    t2(p3, PX, 280, '2. 学習時＝配備時の分岐：', '', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    t2(p3, PX, 306, '右分岐の δ と非活性ノード', '', { 'font-size': 14.5, fill: C.muted });
    t2(p3, PX, 330, '補正で CART 規則に一致。', '', { 'font-size': 14.5, fill: C.muted });
    t2(p3, PX, 378, '3. 標本変動に頑健な N_min。', '', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    t2(g3, 940, 518, '模式図（論文 2.2 節・3 節）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Benders decomposition + Propositions 1 & 2 =====
    var g4 = S.g[3];
    t2(g4, 60, 82, 'ベンダーズ分解による高速化と 2 つの理論命題', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });

    // Master & Subproblem row
    S.s4m = el('g', {}, g4);
    el('rect', { x: 60, y: 108, width: 256, height: 158, rx: 12, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 1.8 }, S.s4m);
    t2(S.s4m, 80, 138, '主問題（B に非依存）', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(S.s4m, 80, 168, 'min  η ＋ α Σ d_t', '', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    t2(S.s4m, 80, 198, '・中点離散化 θ_jtk ∈ {0,1}', '', { 'font-size': 14, fill: C.ink });
    t2(S.s4m, 80, 224, '・元データ経路のみ保持', '', { 'font-size': 14, fill: C.ink });
    t2(S.s4m, 80, 250, '・OCT ウォームスタート', '', { 'font-size': 14, fill: C.muted });

    S.s4arr = el('g', {}, g4);
    el('line', { x1: 316, y1: 154, x2: 368, y2: 154, stroke: C.b, 'stroke-width': 2.2 }, S.s4arr);
    el('polygon', { points: '362,148 372,154 362,160', fill: C.b }, S.s4arr);
    el('line', { x1: 372, y1: 214, x2: 320, y2: 214, stroke: C.a, 'stroke-width': 2.2 }, S.s4arr);
    el('polygon', { points: '326,208 316,214 326,220', fill: C.a }, S.s4arr);
    t2(S.s4arr, 344, 142, '候補木', '', { 'font-size': 13, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    t2(S.s4arr, 344, 236, 'カット', '', { 'font-size': 13, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });

    S.s4s = el('g', {}, g4);
    el('rect', { x: 372, y: 108, width: 244, height: 158, rx: 12, fill: '#FFFFFF', stroke: C.b, 'stroke-width': 1.8 }, S.s4s);
    t2(S.s4s, 392, 138, '部分問題（解析評価）', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(S.s4s, 392, 168, '・最適化なし O(n·D·B)', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.ink });
    t2(S.s4s, 392, 198, '・部分木カット（最大 |T_B| 本）', '', { 'font-size': 14, fill: C.ink });
    t2(S.s4s, 392, 224, '・祖先 A(t)∪B(t) で妥当性保証', '', { 'font-size': 14, fill: C.ink });
    t2(S.s4s, 392, 250, '・500 超で再起動（200 保持）', '', { 'font-size': 13.5, fill: C.muted });

    // Propositions card
    S.s4prop = el('g', {}, g4);
    el('rect', { x: 60, y: 288, width: 556, height: 176, rx: 12, fill: '#16202E' }, S.s4prop);
    t2(S.s4prop, 86, 320, '理論的根拠（論文 5 節：命題 1・命題 2）', '', { 'font-size': 15, 'font-weight': 700, fill: '#93C5FD' });
    t2(S.s4prop, 86, 356, '命題 1：OCT 最適解は実行可能 ⇒ J_OCT-B(T*_OCT-B) ≤ J_OCT-B(T*_OCT)', '', { 'font-size': 14.5, 'font-weight': 650, fill: '#FFFFFF' });
    t2(S.s4prop, 86, 392, '命題 2：損失項は B→∞ でブートストラップ期待配備損失 J_boot(T) へ収束', '', { 'font-size': 14.5, 'font-weight': 650, fill: '#FFFFFF' });
    t2(S.s4prop, 86, 434, '※ 54 UCI データでの実証実験は今後公開予定（Empirical results forthcoming）', '', { 'font-size': 13.8, fill: '#FDBA74' });

    var p4 = S.p4 = el('g', {}, g4);
    t2(p4, PX, 140, '計算量と留保', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p4, PX, 184, '・O(n·|T_L|·B) 変数を削除し', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 210, '  同じ最適解を厳密に探索。', '', { 'font-size': 15, fill: C.b });
    t2(p4, PX, 258, '・ただし近似最適化は', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 284, '  母集団損失の優位を', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 310, '  必ずしも保証しない。', '', { 'font-size': 15, fill: C.a });
    t2(p4, PX, 358, '・近似差は n に依存し、', '', { 'font-size': 15, fill: C.muted });
    t2(p4, PX, 384, '  実データでの検証が課題。', '', { 'font-size': 15, fill: C.muted });
    t2(g4, 940, 518, '論文 4 節・5 節・6 節の要旨', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: Takeaway + Title card =====
    var g5 = S.g[4];
    var badges = [
      { x: 60, w: 266, t1: '単一の木＋共有葉ラベル', t2: 'バギングを目的関数へ統合' },
      { x: 347, w: 266, t1: 'ベンダーズ分解', t2: 'B 非依存の主問題＋部分木カット' },
      { x: 634, w: 266, t1: '理論と進捗', t2: '命題 1・2 を証明（実験は今後）' }
    ];
    badges.forEach(function (b) {
      el('rect', { x: b.x, y: 44, width: b.w, height: 68, rx: 12, fill: C.bsoft }, g5);
      t2(g5, b.x + b.w / 2, 72, b.t1, '', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
      t2(g5, b.x + b.w / 2, 98, b.t2, '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 168, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g5).textContent = 'ARXIV:2612.07988 · 2026';
    el('text', { x: 480, y: 222, 'font-size': 26.5, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Robust Interpretable Learning via a Single';
    el('text', { x: 480, y: 260, 'font-size': 26.5, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Optimal Classification Tree Trained Across Bagged Samples';
    t2(g5, 480, 308, 'バギング標本全体で学習する単一の最適分類木による頑健で解釈可能な学習', '', { 'font-size': 17.5, fill: C.muted, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 362, 'font-size': 18, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Nolan Alexander, Henning Mortveit（University of Virginia）';
    el('text', { x: 480, y: 408, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'arxiv.org/abs/2612.07988';
    t2(g5, 480, 470, '非公式の解説（著者によるものではありません）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });

    // Scene 1
    S.s1a.setAttribute('opacity', 1);
    S.s1b.setAttribute('opacity', seg(t, 0.8, 1.6));
    S.p1.setAttribute('opacity', seg(t, 1.8, 2.6));

    // Scene 2
    S.s2cards.forEach(function (cg, i) { cg.setAttribute('opacity', i === 0 ? 1 : seg(t, 8.5 + (i - 1) * 0.9, 9.2 + (i - 1) * 0.9)); });
    S.p2.setAttribute('opacity', seg(t, 10.2, 11.0));

    // Scene 3
    S.s3bags.setAttribute('opacity', seg(t, 16.4, 17.1));
    S.s3tree.setAttribute('opacity', seg(t, 17.2, 18.0));
    S.s3obj.setAttribute('opacity', seg(t, 18.4, 19.3));
    S.p3.setAttribute('opacity', seg(t, 18.8, 19.8));

    // Scene 4
    S.s4m.setAttribute('opacity', seg(t, 24.4, 25.1));
    S.s4arr.setAttribute('opacity', seg(t, 25.2, 25.9));
    S.s4s.setAttribute('opacity', seg(t, 25.6, 26.4));
    S.s4prop.setAttribute('opacity', seg(t, 26.8, 27.8));
    S.p4.setAttribute('opacity', seg(t, 27.2, 28.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 29 });
})();
