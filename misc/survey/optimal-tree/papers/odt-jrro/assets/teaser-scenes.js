// =====================================================================
// teaser-scenes.js — L. Bonasera, D. Pisinger,
// Largest Rashomon sets of decision trees for robust contextual optimization
// (arXiv:2610.04385, 2026), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: Predictive multiplicity of near-optimal regression trees at query x0 (模式図).
// Scene 2: Single-tree violation & explosion of explicit tree enumeration (Table 3: 1,235,809 trees).
// Scene 3: Query-neighborhood reduction, monotone entry-level scan & DP constraint generation (模式図).
// Scene 4: Real-world YAZ benchmark CVaR_0.1 bars & headline numbers (Table 4, Sec 6.2-6.3).
// Scene 5: Takeaway badges + title card.
// Colours: orange = single nominal tree / enumeration cost / constraint violation;
//          blue   = ODT-JRRO (query neighborhoods, DP + constraint generation, robust certification).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg, ease = H.ease;

  var CAPTIONS = [
    { ja: '推定損失がほぼ同じ決定木でも、クエリ点を異なる葉へ振り分けて<span class="A">異なる局所経験分布を誘導する</span>。', en: '' },
    { ja: '単一木の決定は別の近最適木で目標を破り得る一方、<span class="A">木を全列挙すると N = 50 でも 123 万本超に膨らむ</span>。', en: '' },
    { ja: 'ODT-JRRO は同じ葉の標本集合を<span class="B">クエリ近傍へ縮約</span>し、動的計画法と制約生成で最大許容半径を求める。', en: '' },
    { ja: 'レストラン需要の実データでは ODT-SAA より<span class="B">許容損失半径を 17.55% 広げ、上位 10% コスト CVaR を 8.27% 下げる</span>。', en: '' },
    { ja: '木を列挙せずにラショモン集合全体でロバスト認証を行い、保持した少数近傍で判断の根拠も説明できる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 655;
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sub(s) { return '<tspan baseline-shift="sub" font-size="11">' + s + '</tspan>'; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: Predictive multiplicity at query x0 (schematic) =====
    var g1 = S.g[0];
    t2(g1, 60, 84, '同じ訓練データにほぼ同じ損失で当てはまる複数の回帰木', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });

    var trees = [
      { y: 112, title: '公称最適木 T⁰（過剰損失 0）', leaf: 'x⁰ の葉：標本集合 S₁', dist: '平均低め → 発注量 z⁰ を決定', col: C.a, bg: '#FCEBDF' },
      { y: 222, title: '近最適木 T₁（過剰損失 ≤ r）', leaf: 'x⁰ の葉：標本集合 S₂', dist: '別の局所経験分布を誘導', col: C.ink, bg: '#F2F4F7' },
      { y: 332, title: '近最適木 T₂（過剰損失 ≤ r）', leaf: 'x⁰ の葉：標本集合 S₃', dist: 'さらに別の局所経験分布を誘導', col: C.ink, bg: '#F2F4F7' }
    ];
    S.s1cards = trees.map(function (tr) {
      var cg = el('g', {}, g1);
      el('rect', { x: 60, y: tr.y, width: 540, height: 88, rx: 12, fill: tr.bg, stroke: tr.col, 'stroke-width': tr.col === C.a ? 2 : 1.4 }, cg);
      t2(cg, 84, tr.y + 32, tr.title, '', { 'font-size': 16, 'font-weight': 700, fill: tr.col });
      t2(cg, 84, tr.y + 58, tr.leaf, '', { 'font-size': 15, fill: C.ink });
      t2(cg, 340, tr.y + 58, tr.dist, '', { 'font-size': 14, fill: C.muted });
      return cg;
    });

    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 140, '予測の多重性', '', { 'font-size': 19, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 182, '回帰木はクエリ点 x⁰ が', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 210, '落ちた葉の訓練標本から', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 238, '局所経験分布を作る。', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 290, '損失がほぼ同じ別の木では', '', { 'font-size': 15, fill: C.muted });
    t2(p1, PX, 316, '葉の中身が変わり、単一木の', '', { 'font-size': 15, fill: C.muted });
    t2(p1, PX, 342, '意思決定が目標を破り得る。', '', { 'font-size': 15, fill: C.muted });
    t2(g1, 940, 518, '模式図（論文 1・3 節の問題設定）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: Enumeration explosion vs query neighborhood compression (Table 3, N=50) =====
    var g2 = S.g[1];
    t2(g2, 60, 88, '深さ 2・N = 50・d' + sub('x') + ' = 4 の比較（論文 Table 3 の平均値）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });

    // Bar 1: Full tree enumeration
    t2(g2, 60, 144, '全木列挙（18.7324 秒）', '', { 'font-size': 16, 'font-weight': 700, fill: C.a });
    el('rect', { x: 60, y: 158, width: 540, height: 42, rx: 8, fill: '#FCEBDF' }, g2);
    S.bar2tree = el('rect', { x: 60, y: 158, width: 0, height: 42, rx: 8, fill: C.a }, g2);
    S.txt2tree = t2(g2, 586, 186, '1,235,809 木', '', { 'font-size': 19, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'end' });

    // Bar 2: Full neighborhood enumeration
    t2(g2, 60, 234, '全近傍列挙（0.0963 秒）', '', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    el('rect', { x: 60, y: 248, width: 540, height: 42, rx: 8, fill: '#F2F4F7' }, g2);
    S.bar2nb = el('rect', { x: 60, y: 248, width: 0, height: 42, rx: 8, fill: '#5B6676' }, g2);
    S.txt2nb = t2(g2, 148, 276, '6,215 近傍', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });

    // Bar 3: Proposed CG
    t2(g2, 60, 324, '提案の制約生成 Algorithm 1（0.0130 秒）', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    el('rect', { x: 60, y: 338, width: 540, height: 42, rx: 8, fill: '#E7EEFC' }, g2);
    S.bar2cg = el('rect', { x: 60, y: 338, width: 0, height: 42, rx: 8, fill: C.b }, g2);
    S.txt2cg = t2(g2, 92, 366, '2.88 近傍のみ生成', '', { 'font-size': 18, 'font-weight': 700, fill: C.b });

    S.big2 = el('g', {}, g2);
    el('rect', { x: 60, y: 406, width: 540, height: 74, rx: 12, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 1.8 }, S.big2);
    t2(S.big2, 330, 438, 'N = 50〜200 で全近傍列挙より約 7〜39 倍高速', '', { 'font-size': 19, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(S.big2, 330, 466, '同じクエリ近傍を生む多数の木を 1 つの制約に束ねて探索', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });

    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 144, 'なぜ劇的に減るか', '', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    t2(p2, PX, 184, '多数の異なる決定木が', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 212, '同じクエリ近傍を誘導する。', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 260, 'さらに制約生成は目標を', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 288, '破る近傍だけを選ぶため、', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 316, '大半の近傍を列挙せずに', '', { 'font-size': 16, fill: C.b });
    t2(p2, PX, 344, '厳密な最大半径を認証する。', '', { 'font-size': 16, fill: C.b });
    t2(g2, 940, 518, '論文 Table 3 の報告値から作図（棒の長さは概念比）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: ODT-JRRO mechanism (Monotone scan + Query-path DP CG) =====
    var g3 = S.g[2];
    t2(g3, 60, 82, '参入水準の単調走査とクエリ経路 DP による制約生成', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });

    // Top diagram: shrinking feasible interval as r sweeps
    el('rect', { x: 60, y: 102, width: 540, height: 196, rx: 12, fill: '#F8FAFC', stroke: '#CBD2DC', 'stroke-width': 1.4 }, g3);
    // Axes inside box
    el('line', { x1: 106, y1: 256, x2: 564, y2: 256, stroke: C.ink, 'stroke-width': 1.6 }, g3);
    el('line', { x1: 106, y1: 256, x2: 106, y2: 124, stroke: C.ink, 'stroke-width': 1.6 }, g3);
    t2(g3, 574, 260, m('r'), '', { 'font-size': 15, fill: C.ink });
    t2(g3, 94, 128, m('z'), '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });

    // Bands
    S.s3b1 = el('rect', { x: 106, y: 136, width: 106, height: 104, fill: '#E7EEFC' }, g3);
    S.s3b2 = el('rect', { x: 212, y: 136, width: 106, height: 82, fill: '#D5E3FA' }, g3);
    S.s3b3 = el('rect', { x: 318, y: 156, width: 106, height: 62, fill: '#BDD4F7' }, g3);
    S.s3b4 = el('rect', { x: 424, y: 156, width: 86, height: 38, fill: '#9BBDF3' }, g3);
    // Breakdown line
    S.s3brk = el('g', {}, g3);
    el('line', { x1: 510, y1: 126, x2: 510, y2: 256, stroke: C.a, 'stroke-width': 2.4 }, S.s3brk);
    t2(S.s3brk, 510, 278, 'r*（破綻）', '', { 'font-size': 14, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    t2(S.s3brk, 520, 180, '∅', '', { 'font-size': 22, 'font-weight': 700, fill: C.a });

    // Sweep cursor
    S.s3line = el('line', { x1: 106, y1: 124, x2: 106, y2: 256, stroke: C.b, 'stroke-width': 2.6 }, g3);
    t2(g3, 106, 278, 'η₁=0', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    t2(g3, 212, 278, 'η₂', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    t2(g3, 318, 278, 'η₃', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    t2(g3, 424, 278, 'η₄', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    t2(g3, 290, 180, '実行可能集合 F_p が単調縮小', '', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });

    // Bottom box: Query-path DP separation
    S.s3bot = el('g', {}, g3);
    el('rect', { x: 60, y: 320, width: 540, height: 144, rx: 12, fill: '#16202E' }, S.s3bot);
    t2(S.s3bot, 86, 354, 'クエリ経路の兄弟部分木を DP で独立評価（Proposition 3）', '', { 'font-size': 16, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s3bot, 86, 386, 'ρ' + sub('π') + '(x⁰) = SSE(R(π))/N + λ|π| + Σ Ψ' + sub('D−j') + '(Q' + sub('j') + '(π))', '', { 'font-size': 15, fill: '#93C5FD' });
    t2(S.s3bot, 86, 418, '・下界 c + Ψ' + sub('h') + '(A) と状態優越で深さ優先探索を枝刈り', '', { 'font-size': 14, fill: '#CBD5E1' });
    t2(S.s3bot, 86, 444, '・違反近傍 S と厳密な参入水準 e' + sub('S') + ' を制限主問題へ逐次追加', '', { 'font-size': 14, fill: '#CBD5E1' });

    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 134, '2 つの柱', '', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 174, '① 制限主問題：', '', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    t2(p3, PX, 200, '発見済み近傍の参入水準を', '', { 'font-size': 15, fill: C.muted });
    t2(p3, PX, 224, '昇順に走査し候補解を得る。', '', { 'font-size': 15, fill: C.muted });
    t2(p3, PX, 274, '② 最小損失分離問題：', '', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    t2(p3, PX, 300, '現在の上界以下で目標を破る', '', { 'font-size': 15, fill: C.muted });
    t2(p3, PX, 324, '最小損失の未発見近傍を DP 値で', '', { 'font-size': 15, fill: C.muted });
    t2(p3, PX, 348, '枝刈りしながら探索する。', '', { 'font-size': 15, fill: C.muted });
    t2(g3, 940, 518, '模式図（論文 4・5 節の手法）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Real-world YAZ benchmark (Table 4) =====
    var g4 = S.g[3];
    t2(g4, 60, 84, 'YAZ レストラン鶏肉需要（153 テスト日）：上位 10% コスト CVaR' + sub('0.1'), '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });

    var methods = [
      { name: 'ODT-JRRO', val: 51.3, col: C.b, bold: true },
      { name: 'ODT-SAA', val: 55.9, col: '#64748B', bold: false },
      { name: 'Global-SAA', val: 61.5, col: '#94A3B8', bold: false },
      { name: 'kNN-SAA', val: 68.5, col: '#94A3B8', bold: false },
      { name: 'ODT-mean', val: 72.1, col: '#E07A5F', bold: false },
      { name: 'JERO-OLS', val: 73.2, col: C.a, bold: true }
    ];
    S.bars4 = [];
    methods.forEach(function (it, i) {
      var y = 114 + i * 56;
      t2(g4, 174, y + 26, it.name, '', { 'font-size': 15, 'font-weight': it.bold ? 700 : 600, fill: it.bold ? it.col : C.ink, 'text-anchor': 'end' });
      el('rect', { x: 188, y: y + 4, width: 412, height: 34, rx: 6, fill: '#F2F4F7' }, g4);
      var maxW = 412 * (it.val / 80);
      var bar = el('rect', { x: 188, y: y + 4, width: 0, height: 34, rx: 6, fill: it.col }, g4);
      var lbl = t2(g4, 196 + maxW, y + 27, it.val.toFixed(1), '', { 'font-size': 16, 'font-weight': 700, fill: it.bold ? it.col : C.ink });
      S.bars4.push({ bar: bar, lbl: lbl, maxW: maxW, t0: 24.6 + i * 0.45 });
    });
    t2(g4, 188, 466, '0', '', { 'font-size': 14, fill: C.muted });
    t2(g4, 394, 466, '40', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    t2(g4, 600, 466, '80（低いほど良好）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    var p4 = S.p4 = el('g', {}, g4);
    el('rect', { x: PX, y: 112, width: 280, height: 106, rx: 12, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 1.6 }, p4);
    t2(p4, PX + 18, 140, '許容損失半径（vs ODT-SAA）', '', { 'font-size': 14, fill: C.b, 'font-weight': 650 });
    t2(p4, PX + 18, 178, '+17.55%', '', { 'font-size': 30, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 18, 204, '71.24% のテスト日で増加', '', { 'font-size': 14, fill: C.ink });

    el('rect', { x: PX, y: 232, width: 280, height: 106, rx: 12, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 1.6 }, p4);
    t2(p4, PX + 18, 260, 'CVaR' + sub('0.1') + ' 低減（vs ODT-SAA）', '', { 'font-size': 14, fill: C.b, 'font-weight': 650 });
    t2(p4, PX + 18, 298, '−8.27%', '', { 'font-size': 30, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 18, 324, '差の 95% CI：[1.8, 8.0]', '', { 'font-size': 14, fill: C.ink });

    el('rect', { x: PX, y: 352, width: 280, height: 102, rx: 12, fill: '#F2F4F7', stroke: '#CBD2DC', 'stroke-width': 1.4 }, p4);
    t2(p4, PX + 18, 380, 'テスト初日の局所説明', '', { 'font-size': 14, 'font-weight': 700, fill: C.ink });
    t2(p4, PX + 18, 408, '全 26,940 近傍のうち', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX + 18, 434, '5 近傍だけで発注と限界を説明', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });

    t2(g4, 940, 518, '論文 Table 4・6.2–6.3 節の報告値から作図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: Takeaway + Title card =====
    var g5 = S.g[4];
    var badges = [
      { x: 60, w: 266, t1: 'クエリ近傍への縮約', t2: '有限の参入水準で厳密化' },
      { x: 347, w: 266, t1: 'DP ＋ 制約生成', t2: '木を列挙せず最大半径を探索' },
      { x: 634, w: 266, t1: '実データでの実証', t2: 'CVaR −8.27%・5 近傍で説明' }
    ];
    badges.forEach(function (b) {
      el('rect', { x: b.x, y: 44, width: b.w, height: 68, rx: 12, fill: C.bsoft }, g5);
      t2(g5, b.x + b.w / 2, 72, b.t1, '', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
      t2(g5, b.x + b.w / 2, 98, b.t2, '', { 'font-size': 16, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 168, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g5).textContent = 'ARXIV:2610.04385 · 2026';
    el('text', { x: 480, y: 218, 'font-size': 27, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Largest Rashomon sets of decision trees';
    el('text', { x: 480, y: 256, 'font-size': 27, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'for robust contextual optimization';
    t2(g5, 480, 302, 'ロバスト文脈最適化のための決定木の最大ラショモン集合', '', { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 356, 'font-size': 18, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Lorenzo Bonasera, David Pisinger（Technical University of Denmark）';
    el('text', { x: 480, y: 404, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'arxiv.org/abs/2610.04385';
    t2(g5, 480, 466, '非公式の解説（著者によるものではありません）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
    // Scene 1
    S.s1cards.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 0.8 + i * 0.9, 1.5 + i * 0.9)); });
    S.p1.setAttribute('opacity', seg(t, 2.6, 3.4));

    // Scene 2
    S.bar2tree.setAttribute('width', 540 * ease(seg(t, 8.6, 10.0)));
    S.txt2tree.setAttribute('opacity', seg(t, 9.4, 10.0));
    S.bar2nb.setAttribute('width', 78 * ease(seg(t, 9.8, 10.8)));
    S.txt2nb.setAttribute('opacity', seg(t, 10.4, 10.9));
    S.bar2cg.setAttribute('width', 22 * ease(seg(t, 10.8, 11.6)));
    S.txt2cg.setAttribute('opacity', seg(t, 11.2, 11.7));
    S.big2.setAttribute('opacity', seg(t, 11.8, 12.6));
    S.p2.setAttribute('opacity', seg(t, 11.4, 12.2));

    // Scene 3
    var sweep = ease(seg(t, 16.8, 21.0));
    var cx = 106 + (510 - 106) * sweep;
    S.s3line.setAttribute('x1', cx);
    S.s3line.setAttribute('x2', cx);
    S.s3b1.setAttribute('opacity', seg(t, 16.4, 17.0));
    S.s3b2.setAttribute('opacity', seg(t, 17.6, 18.2));
    S.s3b3.setAttribute('opacity', seg(t, 18.8, 19.4));
    S.s3b4.setAttribute('opacity', seg(t, 19.8, 20.4));
    S.s3brk.setAttribute('opacity', seg(t, 20.6, 21.3));
    S.s3bot.setAttribute('opacity', seg(t, 18.4, 19.4));
    S.p3.setAttribute('opacity', seg(t, 17.4, 18.4));

    // Scene 4
    S.bars4.forEach(function (b) {
      var p = ease(seg(t, b.t0, b.t0 + 0.7));
      b.bar.setAttribute('width', b.maxW * p);
      b.lbl.setAttribute('opacity', seg(t, b.t0 + 0.4, b.t0 + 0.8));
    });
    S.p4.setAttribute('opacity', seg(t, 26.8, 27.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 28.5 });
})();
