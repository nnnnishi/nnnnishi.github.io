// =====================================================================
// teaser-scenes.js — Tengmu Hu, Chen Chen, Theodore T. Allen,
// Recursive Pricing and Incumbent Subtree Column Generation for Solving
// Optimal Classification Trees (arXiv:2611.11578, 2026), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: Bottlenecks of existing exact OCT methods (MIP, path CG, binarized DP).
// Scene 2: MSSF set-packing/partitioning + recursive class-boundary split reduction.
// Scene 3: Incumbent-centered closed subtree column generation + recursive DP & lower bound.
// Scene 4: Results on 27 UCI datasets (0% gap counts across D=2..5 & Thoracic Surgery times).
// Scene 5: Summary badges + title card.
// Colours: orange = conventional baselines / bottlenecks / pruned states;
//          blue   = MSSF / recursive class-boundary reduction / ISCG-OCT.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '最適分類木の厳密解法は<span class="A">分岐と経路の結合や全二値化</span>により大規模データや深い木で計算負荷が膨らむ。', en: '' },
    { ja: 'Big-M の代わりに<span class="B">集合パッキング制約（MSSF）</span>で整合性を表し、再帰的クラス境界で候補しきい値を絞る。', en: '' },
    { ja: '<span class="B">現在解中心の部分木列生成</span>では変化量 ΔC で列を評価し、再帰的 DP と階層割当下界で不要な状態を枝刈りする。', en: '' },
    { ja: 'UCI 27 データで<span class="B">全 MIP 手法より多くの最適性を証明</span>し、高次元 4 データでのメモリ超過も回避した。', en: '' },
    { ja: 'MSSF、現在解中心の列生成、再帰的 DP により、最適分類木を効率よく厳密に解く枠組みを示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 660;
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: Bottlenecks of existing exact OCT methods =====
    var g1 = S.g[0];
    t2(g1, 58, 76, '既存の最適分類木（OCT）厳密解法に残る 3 つの壁', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });

    var cards1 = [
      { y: 104, t: '1. 従来の MIP 定式化（OCT・Benders OCT 等）', d1: '分岐・経路・葉割当てを Big-M 等で強く結合', d2: 'データ数や深さが増えると制限時間内に証明しにくい' },
      { y: 222, t: '2. 経路ベースの列生成（LP 双対値依存）', d1: '根から葉への経路を列にして LP 緩和を解く', d2: '経路の実行可能性検証が難しくプライシングが発見的になる' },
      { y: 340, t: '3. 全二値化ベースの DP（STreeD 等）', d1: '連続特徴量の全しきい値を二値特徴量へ展開', d2: '高次元データでは特徴量数が急増しメモリ超過を招く' }
    ];
    S.s1cards = cards1.map(function (c) {
      var cg = el('g', {}, g1);
      el('rect', { x: 58, y: c.y, width: 562, height: 100, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.7 }, cg);
      t2(cg, 80, c.y + 32, c.t, '', { 'font-size': 16, 'font-weight': 700, fill: C.a });
      t2(cg, 80, c.y + 60, c.d1, '', { 'font-size': 14.5, fill: C.ink });
      t2(cg, 80, c.y + 84, c.d2, '', { 'font-size': 14, fill: C.muted });
      return cg;
    });

    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 128, '本論文のアプローチ', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p1, PX, 172, '・Big-M なしの定式化', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 204, '・現在解中心の部分木列', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 236, '・プライシング専用の DP', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 294, '整数実行可能な木を', '', { 'font-size': 15, fill: C.muted });
    t2(p1, PX, 320, '常に保ちながら改善し、', '', { 'font-size': 15, fill: C.muted });
    t2(p1, PX, 346, '根の探索で最適性を証明。', '', { 'font-size': 15, fill: C.muted });
    t2(g1, 940, 518, '模式図（論文 1 節の問題設定）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: MSSF + recursive class-boundary reduction =====
    var g2 = S.g[1];
    t2(g2, 58, 76, 'Big-M を使わない MSSF と再帰的クラス境界による候補削減', '', { 'font-size': 17.5, 'font-weight': 700, fill: C.ink });

    // Top block: MSSF equations box
    S.s2top = el('g', {}, g2);
    el('rect', { x: 58, y: 100, width: 562, height: 158, rx: 12, fill: '#F8FAFF', stroke: C.b, 'stroke-width': 1.8 }, S.s2top);
    t2(S.s2top, 80, 132, '集合パッキング・分割定式化（MSSF）', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(S.s2top, 80, 164, '・集合分割：各ノードで 1 分岐（または非活性）、各観測を 1 葉へ', '', { 'font-size': 14.5, fill: C.ink });
    t2(S.s2top, 80, 194, '・集合パッキング：b_qv ＋ Σ b_q\'v ＋ Σ z_ukt ≤ 1', '', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    t2(S.s2top, 80, 224, '→ 経路整合性（補題 1）と葉の単一クラス性（補題 2）を同時保証', '', { 'font-size': 14, fill: C.muted });
    t2(S.s2top, 80, 246, '→ 単一特徴量・深さ 1 では線形緩和が凸包に一致（定理 1）', '', { 'font-size': 14, fill: C.b, 'font-weight': 600 });

    // Bottom block: Class-boundary visual (4 points sorted)
    S.s2bot = el('g', {}, g2);
    el('rect', { x: 58, y: 278, width: 562, height: 196, rx: 12, fill: '#FFFFFF', stroke: C.hair, 'stroke-width': 1.6 }, S.s2bot);
    t2(S.s2bot, 80, 308, '再帰的クラス境界による候補しきい値削減（アルゴリズム 1）', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink });
    t2(S.s2bot, 80, 334, '各部分集合を特徴量順に並べ、クラスが切り替わる前後の値だけを抽出', '', { 'font-size': 14, fill: C.muted });

    // Sorted points strip
    var pts = [
      { x: 112, cls: 'A', v: '1', keep: false },
      { x: 204, cls: 'A', v: '2', keep: true },
      { x: 312, cls: 'B', v: '3', keep: true },
      { x: 404, cls: 'B', v: '4', keep: false }
    ];
    pts.forEach(function (pt) {
      el('rect', {
        x: pt.x - 36, y: 356, width: 72, height: 42, rx: 8,
        fill: pt.cls === 'A' ? '#E7EEFC' : '#FCEBDF',
        stroke: pt.cls === 'A' ? C.b : C.a,
        'stroke-width': pt.keep ? 2.5 : 1.2
      }, S.s2bot);
      t2(S.s2bot, pt.x, 382, pt.cls + ' (' + pt.v + ')', '', {
        'font-size': 15, 'font-weight': pt.keep ? 700 : 500,
        fill: pt.cls === 'A' ? C.b : C.a, 'text-anchor': 'middle'
      });
    });
    S.s2cut = el('line', { x1: 258, y1: 348, x2: 258, y2: 408, stroke: C.a, 'stroke-width': 2.5, 'stroke-dasharray': '5 3' }, S.s2bot);
    t2(S.s2bot, 468, 382, '境界 2, 3 を保持', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(S.s2bot, 80, 434, '→ 左右の子部分集合でも全特徴量について再帰的に境界を収集', '', { 'font-size': 14, fill: C.ink });
    t2(S.s2bot, 80, 458, '→ 最適性証明はこの削減後候補集合 R_j 上で成り立つ', '', { 'font-size': 14, fill: C.muted });

    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 128, 'なぜ MSSF か', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p2, PX, 170, '分岐決定と葉割当てが', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 198, '明確に分かれているため、', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 226, '部分木単位の閉じた列へ', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 254, '自然に分解できる。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 312, '候補しきい値も', '', { 'font-size': 15, fill: C.muted });
    t2(p2, PX, 338, '全観測値ではなく', '', { 'font-size': 15, fill: C.muted });
    t2(p2, PX, 364, 'クラス境界に絞り込む。', '', { 'font-size': 15, fill: C.muted });
    t2(g2, 940, 518, '模式図（論文 2 節・付録 A.2）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: Incumbent-centered CG + Recursive DP & Lower bound =====
    var g3 = S.g[2];
    t2(g3, 58, 76, '現在解中心の部分木列生成と再帰的 DP（付録 C.3 の例）', '', { 'font-size': 17.5, 'font-weight': 700, fill: C.ink });

    // Root node fixing
    S.s3root = el('g', {}, g3);
    el('rect', { x: 184, y: 104, width: 300, height: 68, rx: 10, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 2 }, S.s3root);
    t2(S.s3root, 334, 132, '根分岐 x₁ ≤ 2 を固定（UB = 0）', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(S.s3root, 334, 156, '左 {1,2,3,4} / 右 {5,6,7,8}　下界 LB₁ = −1.00', '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });

    // Arrows to 3 child candidates
    S.s3edges = el('g', { stroke: C.b, 'stroke-width': 1.8 }, g3);
    el('line', { x1: 254, y1: 172, x2: 148, y2: 224 }, S.s3edges);
    el('line', { x1: 334, y1: 172, x2: 334, y2: 224 }, S.s3edges);
    el('line', { x1: 414, y1: 172, x2: 520, y2: 224 }, S.s3edges);

    // Three extension cards
    var exts = [
      { x: 58,  title: 'x₂ ≤ 2',     lb: 'LB = −0.90', note: '純粋葉 → 展開', best: true },
      { x: 244, title: 'x₂ ≤ 1',     lb: 'LB = −0.65', note: '1 誤分類',      best: false },
      { x: 430, title: '非活性化',    lb: 'LB = −0.50', note: '2 誤分類',      best: false }
    ];
    S.s3cards = exts.map(function (ex) {
      var cg = el('g', {}, g3);
      var rect = el('rect', { x: ex.x, y: 224, width: 180, height: 102, rx: 10, fill: '#F8FAFF', stroke: C.b, 'stroke-width': ex.best ? 2.2 : 1.5 }, cg);
      t2(cg, ex.x + 90, 254, ex.title, '', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
      t2(cg, ex.x + 90, 284, ex.lb, '', { 'font-size': 16.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
      t2(cg, ex.x + 90, 310, ex.note, '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      return { g: cg, rect: rect, best: ex.best };
    });

    // Bottom result bar
    S.s3res = el('g', {}, g3);
    el('rect', { x: 58, y: 354, width: 552, height: 112, rx: 12, fill: '#16202E' }, S.s3res);
    t2(S.s3res, 82, 386, '階層割当下界 L_v^z ＋ 未確定分岐下界 → LB_v(I_v)', '', { 'font-size': 15, 'font-weight': 700, fill: '#93C5FD' });
    t2(S.s3res, 82, 418, '展開条件：LB_v(I_v) < UB − ρ N_I α（厳密版は ρ = 0）', '', { 'font-size': 15.5, 'font-weight': 650, fill: '#FFFFFF' });
    t2(S.s3res, 82, 448, '完成した閉じた部分木列（ΔC = −0.80 < 0）で現在解を直接更新', '', { 'font-size': 14.5, fill: '#CBD5E1' });

    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 128, '再中心化の利点', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 170, '・維持列のみの双対解は', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 198, '　π* = 0, σ* = 0（命題 2）', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 234, '・CART 初期解が即座に', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 262, '　上界 UB = 0 を与える', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 304, '・2 クラスでは階層下界が', '', { 'font-size': 15, fill: C.muted });
    t2(p3, PX, 330, '　O(|T(v)| + |I_v|) で線形', '', { 'font-size': 15, fill: C.muted });
    t2(g3, 940, 518, '論文 3〜5 節・付録 C.3 の計算例', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Experimental results on 27 UCI datasets =====
    var g4 = S.g[3];
    t2(g4, 58, 72, 'UCI 27 データセット（深さ 2〜5、制限時間 3,600 秒）の結果', '', { 'font-size': 17.5, 'font-weight': 700, fill: C.ink });

    // Left chart: 0% gap counts at D=2 and D=5
    t2(g4, 58, 108, '最適性ギャップ 0% 達成数（/27 データ）', '', { 'font-size': 15, 'font-weight': 650, fill: C.muted });
    var bars4 = [
      { y: 128, label: 'D=2  ISCG U=0%', val: 26, color: C.b, bold: true },
      { y: 164, label: 'D=2  Benders',   val: 24, color: C.a, bold: false },
      { y: 200, label: 'D=2  OCT / BNP', val: 19, color: '#E5A989', bold: false },
      { y: 252, label: 'D=5  ISCG U=0%', val: 12, color: C.b, bold: true },
      { y: 288, label: 'D=5  Benders',   val: 6,  color: C.a, bold: false },
      { y: 324, label: 'D=5  OCT / BNP', val: 1,  color: '#E5A989', bold: false }
    ];
    S.s4bars = bars4.map(function (b) {
      t2(g4, 212, b.y + 18, b.label, '', { 'font-size': 14, 'font-weight': b.bold ? 700 : 500, fill: b.bold ? C.b : C.ink, 'text-anchor': 'end' });
      var w = (b.val / 27) * 320;
      var rect = el('rect', { x: 224, y: b.y, width: 0, height: 24, rx: 4, fill: b.color }, g4);
      var txt = t2(g4, 224 + w + 10, b.y + 18, b.val + ' / 27', '', { 'font-size': 14.5, 'font-weight': b.bold ? 700 : 600, fill: b.bold ? C.b : C.muted });
      return { rect: rect, txt: txt, w: w };
    });

    // Bottom highlight box: Thoracic Surgery D=2 speedup
    S.s4box = el('g', {}, g4);
    el('rect', { x: 58, y: 374, width: 562, height: 102, rx: 12, fill: '#F8FAFF', stroke: C.b, 'stroke-width': 1.6 }, S.s4box);
    t2(S.s4box, 80, 404, 'Thoracic Surgery（D=2）の計算時間比較', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(S.s4box, 80, 434, 'ISCG U=0%：0.82 秒　vs　Benders：72.32 秒 / BNP：328.28 秒', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.ink });
    t2(S.s4box, 80, 460, 'OCT は 3,600 秒で打ち切り（高次元 4 データでは STreeD が OOM）', '', { 'font-size': 14, fill: C.muted });

    var p4 = S.p4 = el('g', {}, g4);
    t2(p4, PX, 128, '主な傾向', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p4, PX, 170, '・深さ 2〜5 すべてで', '', { 'font-size': 15.5, fill: C.ink });
    t2(p4, PX, 198, '　MIP 3 手法を上回る証明数', '', { 'font-size': 15.5, fill: C.ink });
    t2(p4, PX, 236, '・高次元 4 データで', '', { 'font-size': 15.5, fill: C.ink });
    t2(p4, PX, 264, '　STreeD の OOM を回避', '', { 'font-size': 15.5, fill: C.ink });
    t2(p4, PX, 302, '・しきい値版 U=5% は', '', { 'font-size': 15.5, fill: C.ink });
    t2(p4, PX, 330, '　深さ 4・5 で最速域', '', { 'font-size': 15.5, fill: C.ink });
    t2(p4, PX, 368, '※STreeD は別分割の参考値', '', { 'font-size': 14, fill: C.muted });
    t2(g4, 940, 518, '論文 6 節・Table A.3〜A.6 の実測値', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: Summary + Title Card =====
    var g5 = S.g[4];
    var badges = [
      { x: 58,  t: 'MSSF 定式化',     d1: 'Big-M なしの集合パッキング',   d2: '再帰的クラス境界で候補削減' },
      { x: 348, t: '現在解中心の列生成', d1: '閉じた部分木列を変化量評価',   d2: '常に整数実行可能な木を維持' },
      { x: 638, t: '再帰的 DP＋階層下界', d1: '分岐固定で左右の子に分離',     d2: '26/27 証明（D=2）・OOM 回避' }
    ];
    S.s5b = badges.map(function (b) {
      var bg = el('g', {}, g5);
      el('rect', { x: b.x, y: 74, width: 266, height: 112, rx: 12, fill: '#F8FAFF', stroke: C.b, 'stroke-width': 1.7 }, bg);
      t2(bg, b.x + 20, 108, b.t, '', { 'font-size': 16.5, 'font-weight': 700, fill: C.b });
      t2(bg, b.x + 20, 140, b.d1, '', { 'font-size': 14.5, fill: C.ink });
      t2(bg, b.x + 20, 166, b.d2, '', { 'font-size': 14, fill: C.muted });
      return bg;
    });

    S.s5card = el('g', {}, g5);
    el('rect', { x: 58, y: 224, width: 846, height: 248, rx: 16, fill: '#16202E' }, S.s5card);
    t2(S.s5card, 92, 268, 'arXiv:2611.11578 · 2026', '', { 'font-size': 15, 'font-weight': 700, fill: '#93C5FD', 'letter-spacing': '0.08em' });
    t2(S.s5card, 92, 314, 'Recursive Pricing and Incumbent Subtree Column Generation', '', { 'font-size': 22, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 92, 348, 'for Solving Optimal Classification Trees', '', { 'font-size': 22, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 92, 396, 'Tengmu Hu · Chen Chen · Theodore T. Allen', '', { 'font-size': 16.5, fill: '#CBD5E1' });
    t2(S.s5card, 92, 434, 'https://arxiv.org/abs/2611.11578', '', { 'font-size': 15, fill: '#93C5FD' });

    return S;
  }

  function render(S, t) {
    var op = [
      seg(t, 0, 0.5) * (1 - seg(t, 7.4, 8.0)),
      seg(t, 8.0, 8.6) * (1 - seg(t, 15.4, 16.0)),
      seg(t, 16.0, 16.6) * (1 - seg(t, 23.4, 24.0)),
      seg(t, 24.0, 24.6) * (1 - seg(t, 32.4, 33.0)),
      seg(t, 33.0, 33.6) * (1 - seg(t, 39.4, 40.0))
    ];
    for (var i = 0; i < 5; i++) {
      S.g[i].setAttribute('opacity', op[i].toFixed(3));
      S.g[i].setAttribute('visibility', op[i] > 0.005 ? 'visible' : 'hidden');
    }

    // Scene 1: staggered cards
    S.s1cards.forEach(function (c, idx) {
      c.setAttribute('opacity', seg(t, 0.4 + idx * 1.0, 1.1 + idx * 1.0).toFixed(3));
    });
    S.p1.setAttribute('opacity', seg(t, 3.2, 4.1).toFixed(3));

    // Scene 2: MSSF then class-boundary cut
    S.s2top.setAttribute('opacity', seg(t, 8.2, 9.0).toFixed(3));
    S.s2bot.setAttribute('opacity', seg(t, 9.8, 10.6).toFixed(3));
    S.s2cut.setAttribute('opacity', seg(t, 11.2, 11.8).toFixed(3));
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6).toFixed(3));

    // Scene 3: Root -> edges -> 3 extensions -> highlight best -> bottom rule
    S.s3root.setAttribute('opacity', seg(t, 16.2, 16.9).toFixed(3));
    S.s3edges.setAttribute('opacity', seg(t, 17.2, 17.9).toFixed(3));
    S.s3cards.forEach(function (c, idx) {
      c.g.setAttribute('opacity', seg(t, 17.6 + idx * 0.5, 18.2 + idx * 0.5).toFixed(3));
    });
    S.s3res.setAttribute('opacity', seg(t, 19.6, 20.4).toFixed(3));
    S.p3.setAttribute('opacity', seg(t, 20.2, 21.0).toFixed(3));

    // Scene 4: Animated bars + Thoracic box
    S.s4bars.forEach(function (b, idx) {
      var k = seg(t, 24.6 + idx * 0.45, 25.5 + idx * 0.45);
      b.rect.setAttribute('width', (b.w * k).toFixed(1));
      b.txt.setAttribute('opacity', seg(t, 25.2 + idx * 0.45, 25.7 + idx * 0.45).toFixed(3));
    });
    S.s4box.setAttribute('opacity', seg(t, 28.0, 28.8).toFixed(3));
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.2).toFixed(3));

    // Scene 5: Badges + title card
    S.s5b.forEach(function (b, idx) {
      b.setAttribute('opacity', seg(t, 33.2 + idx * 0.45, 33.9 + idx * 0.45).toFixed(3));
    });
    S.s5card.setAttribute('opacity', seg(t, 34.8, 35.6).toFixed(3));
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 30.0
  });
})();
