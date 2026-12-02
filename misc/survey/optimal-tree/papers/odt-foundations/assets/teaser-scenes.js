// =====================================================================
// teaser-scenes.js — Xi He, Foundational theory for optimal decision tree problems.
// I. Algorithmic and geometric foundations (arXiv:2509.11226, 2025), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: schematic comparison of informal BnB definitions vs MIP standard form (模式図).
// Scene 2: Quant-BnB initial tree count vs theoretical lower bound on bidding (Sec 5.3.2).
// Scene 3: Proper decision tree axioms & constructive derivation of DP / fusion (模式図).
// Scene 4: Geometric embedding counts (Table 3) & 4-method comparison (Table 2).
// Scene 5: Takeaway badges + title card.
// Colours: orange = informal definitions / unverified bounds / discrepancies;
//          blue   = formal axioms / constructive derivations / geometric foundation.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg, ease = H.ease;

  var CAPTIONS = [
    { ja: '組合せ的最適決定木の研究では、<span class="A">探索空間や目的関数の定義が非形式的</span>で最適性の検証が難しかった。', en: '' },
    { ja: '実際、深さ 3 の <code>bidding</code> データでは Quant-BnB の初期カウントが<span class="A">理論下界を 1 桁超下回る</span>食い違いが生じる。', en: '' },
    { ja: '固有決定木の 4 公理と実行可能な総当たり仕様から、<span class="B">DP の存否と 2 つの融合定理</span>を構成的に導く。', en: '' },
    { ja: 'Veronese 埋め込みで<span class="B">多項式超曲面まで有限の点組合せへ帰着</span>し、4 手法の計算・並列特性を整理する。', en: '' },
    { ja: '5 種類の形式仕様とアルゴリズム的・幾何学的基礎を確立し、実装と実験評価は Part II へつなぐ。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 655;
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sub(s) { return '<tspan baseline-shift="sub" font-size="11">' + s + '</tspan>'; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: Informal BnB definitions vs formal standard form =====
    var g1 = S.g[0];
    // Top box: MIP standard form (reference)
    el('rect', { x: 60, y: 74, width: 540, height: 112, rx: 12, fill: '#F2F4F7', stroke: '#CBD2DC', 'stroke-width': 1.5 }, g1);
    t2(g1, 86, 108, '混合整数最適化（MIP）：標準形がある', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    t2(g1, 86, 138, '制約・変数・目的関数を厳密に記述 → 問題定義が一意に定まる', '', { 'font-size': 15, fill: C.muted });
    t2(g1, 86, 164, '誰でも同じ探索空間で結果を再現・検証できる', '', { 'font-size': 15, fill: C.muted });

    // Bottom box: Combinatorial BnB (orange)
    S.s1bad = el('g', {}, g1);
    el('rect', { x: 60, y: 224, width: 540, height: 196, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, S.s1bad);
    t2(S.s1bad, 86, 260, '従来の組合せ的 ODT（分枝限定法など）', '', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    var bullets1 = [
      '・探索空間 S が文章だけで曖昧、または未定義',
      '・主アルゴリズムの網羅性を証明せず下界だけ証明',
      '・同点解の選び方（argmin）や E の構造が不明確',
      '・疑似コードが長大で計算量解析が欠けやすい'
    ];
    S.s1items = bullets1.map(function (b, i) {
      return t2(S.s1bad, 86, 298 + i * 29, b, '', { 'font-size': 15, fill: C.ink });
    });

    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 124, 'なぜ問題なのか', '', { 'font-size': 19, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 166, '探索空間が定まらなければ、', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 194, '全候補を網羅したかどうかを', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 222, '証明できない。', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 276, '同じ問題を解くはずの手法が', '', { 'font-size': 15, fill: C.muted });
    t2(p1, PX, 302, '同一データで異なる最適値を', '', { 'font-size': 15, fill: C.muted });
    t2(p1, PX, 328, '返す食い違いも起きている。', '', { 'font-size': 15, fill: C.muted });
    t2(g1, 940, 518, '模式図（論文 2 節の問題提起）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: Quant-BnB vs Lower bound discrepancy on bidding =====
    var g2 = S.g[1];
    t2(g2, 60, 96, 'bidding データ（' + m('D') + ' = 9・深さ 3・ユニーク分岐規則 10,249 個）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    // Lower bound bar
    t2(g2, 60, 152, '本論文の探索空間下界 C(10249, 3)', '', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    el('rect', { x: 60, y: 168, width: 540, height: 48, rx: 8, fill: '#E7EEFC' }, g2);
    S.bar2lb = el('rect', { x: 60, y: 168, width: 0, height: 48, rx: 8, fill: C.b }, g2);
    S.txt2lb = t2(g2, 584, 199, '179,376,727,124', '', { 'font-size': 21, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'end' });

    // Quant-BnB bar
    t2(g2, 60, 266, 'Quant-BnB 初回出力（count_remain_3D、枝刈り前）', '', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    el('rect', { x: 60, y: 282, width: 540, height: 48, rx: 8, fill: '#FCEBDF' }, g2);
    S.bar2qb = el('rect', { x: 60, y: 282, width: 0, height: 48, rx: 8, fill: C.a }, g2);
    S.txt2qb = t2(g2, 90, 313, '3,781,512,036', '', { 'font-size': 21, 'font-weight': 700, fill: C.a });

    S.big2 = el('g', {}, g2);
    el('rect', { x: 60, y: 368, width: 540, height: 84, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, S.big2);
    t2(S.big2, 330, 403, '報告値 37.8 億  ＜  理論下界 1,794 億', '', { 'font-size': 22, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    t2(S.big2, 330, 434, '深さ 3 の軸平行木は少なくとも C(10249, 3) 本存在する', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });

    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 148, '下界の根拠', '', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    t2(p2, PX, 186, '深さ ' + m('d') + ' の木は少なくとも', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 214, m('d') + ' 個の分岐規則を含む。', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 258, '軸平行規則の任意の ' + m('d') + ' 個組は', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 286, '少なくとも 1 本の木を作る。', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 344, '→ 網羅性の制約または', '', { 'font-size': 15, fill: C.a });
    t2(p2, PX, 370, '特殊な問題変種の可能性を', '', { 'font-size': 15, fill: C.a });
    t2(p2, PX, 396, '論文は指摘している。', '', { 'font-size': 15, fill: C.a });
    t2(g2, 940, 518, '論文 5.3.2 節の報告値から作図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: Proper decision tree axioms & constructive derivation =====
    var g3 = S.g[2];
    // Step 1: Axioms + Spec
    S.s3a = el('g', {}, g3);
    el('rect', { x: 60, y: 62, width: 540, height: 106, rx: 12, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 2 }, S.s3a);
    t2(S.s3a, 330, 94, '固有決定木（PDT）4 公理 ＋ 祖先関係行列 K ∈ {1, 0, −1}', '', { 'font-size': 16, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(S.s3a, 330, 124, '実行可能な総当たり仕様：min' + sub('E') + ' ∘ filter' + sub('p') + ' ∘ gen', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    t2(S.s3a, 330, 150, 'サイズ制約 3 種 ＋ 深さ制約 1 種 ＋ ODT-BF 1 種（計 5 定義）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    // Arrows down
    S.s3b = el('g', {}, g3);
    el('line', { x1: 195, y1: 168, x2: 195, y2: 204, stroke: C.b, 'stroke-width': 2 }, S.s3b);
    el('polygon', { points: '189,198 195,210 201,198', fill: C.b }, S.s3b);
    el('line', { x1: 465, y1: 168, x2: 465, y2: 204, stroke: C.a, 'stroke-width': 2 }, S.s3b);
    el('polygon', { points: '459,198 465,210 471,198', fill: C.a }, S.s3b);

    // Left branch: Monotonic -> DP
    el('rect', { x: 60, y: 212, width: 262, height: 118, rx: 12, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 1.8 }, S.s3b);
    t2(S.s3b, 191, 244, '単調性あり → DP を導出', '', { 'font-size': 16, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(S.s3b, 191, 274, 'sodt_rec（サイズ制約・再帰）', '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    t2(S.s3b, 191, 297, 'odt_depth（ConTree を包含）', '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    t2(S.s3b, 191, 320, 'odt_BF（二値特徴量・非固有）', '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });

    // Right branch: Non-monotonic -> No DP
    el('rect', { x: 338, y: 212, width: 262, height: 118, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, S.s3b);
    t2(S.s3b, 469, 244, '単調性なし → DP 非存在', '', { 'font-size': 16, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    t2(S.s3b, 469, 274, 'sodt_vec（葉への逐次挿入）', '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    t2(S.s3b, 469, 297, 'sodt_kperms（K-順列）', '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    t2(S.s3b, 469, 320, 'ただし完全並列化に適する', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    // Bottom: Two fusion theorems
    S.s3c = el('g', {}, g3);
    el('rect', { x: 60, y: 356, width: 540, height: 96, rx: 12, fill: '#16202E' }, S.s3c);
    t2(S.s3c, 330, 388, '2 つの融合定理で制約と下界を安全に組み込む', '', { 'font-size': 16, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });
    t2(S.s3c, 330, 416, 'フィルタ融合（前置閉述語：N_min・深さ・サイズ制約）', '', { 'font-size': 14, fill: '#93C5FD', 'text-anchor': 'middle' });
    t2(S.s3c, 330, 440, '間引き融合（優越関係 fdom・大域上界 gubdom で下界を統一）', '', { 'font-size': 14, fill: '#CBD5E1', 'text-anchor': 'middle' });

    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 128, '構成的導出の利点', '', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 168, '仕様から等式推論で', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX, 196, 'アルゴリズムを導くため、', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX, 224, '設計の段階で最適性が', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX, 252, '保証される。', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX, 310, 'さらに主アルゴリズムと', '', { 'font-size': 15, fill: C.muted });
    t2(p3, PX, 336, '制約・下界（枝刈り）を', '', { 'font-size': 15, fill: C.muted });
    t2(p3, PX, 362, '分離して検証できる。', '', { 'font-size': 15, fill: C.muted });
    t2(g3, 940, 518, '模式図（論文 4 節の体系）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Geometric foundation (Table 3) + 4-method comparison (Table 2) =====
    var g4 = S.g[3];
    // Left panel: Table 2 rankings visualised as exact dot/bar scores (lower = better, 1..5)
    t2(g4, 60, 92, '4 手法の特性比較（論文 Table 2：1 が最良 〜 5 が最難）', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    var cols = ['理論効率', 'メモリ', '並列化', '再帰評価'];
    var rows = [
      { name: 'odt_rec', vals: [1, 2, 2, 1] },
      { name: 'odt_vec', vals: [2, 4, 1, 3] },
      { name: 'odt_kperms', vals: [2, 3, 1, 5] },
      { name: 'odt_depth', vals: [1, 1, 4, 1] }
    ];
    var TX = 186, TY = 128, CW = 104, RH = 52;
    cols.forEach(function (c, j) {
      t2(g4, TX + j * CW + CW / 2, TY, c, '', { 'font-size': 14, 'font-weight': 650, fill: C.muted, 'text-anchor': 'middle' });
    });
    S.t4cells = [];
    rows.forEach(function (r, i) {
      var y = TY + 24 + i * RH;
      t2(g4, 60, y + 26, r.name, '', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
      r.vals.forEach(function (v, j) {
        var cx = TX + j * CW + CW / 2;
        var isBest = v === 1;
        var isHard = v >= 4;
        var bg = isBest ? '#E7EEFC' : (isHard ? '#FCEBDF' : '#F2F4F7');
        var fg = isBest ? C.b : (isHard ? C.a : C.ink);
        var cellG = el('g', {}, g4);
        el('rect', { x: TX + j * CW + 10, y: y + 4, width: CW - 20, height: 36, rx: 8, fill: bg, stroke: isBest ? C.b : (isHard ? C.a : '#D9DEE6'), 'stroke-width': isBest || isHard ? 1.6 : 1 }, cellG);
        t2(cellG, cx, y + 28, String(v), '', { 'font-size': 17, 'font-weight': 700, fill: fg, 'text-anchor': 'middle' });
        S.t4cells.push({ g: cellG, t0: 24.8 + i * 0.45 + j * 0.12 });
      });
    });

    // Bottom left: Table 3 geometric embedding summary
    S.g4geo = el('g', {}, g4);
    el('rect', { x: 60, y: 374, width: 540, height: 96, rx: 12, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 1.6 }, S.g4geo);
    t2(S.g4geo, 82, 404, 'Veronese 埋め込み（Table 3）：必要点数 G で分岐を統一', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(S.g4geo, 82, 432, '軸平行 G=1  →  超平面 G=D  →  超球面 G=2D  →  次数 M: C(D+M, D)−1', '', { 'font-size': 14, fill: C.ink });
    t2(S.g4geo, 82, 456, 'nestedCombs / nestedCombs′ で固定次数・混合分岐の規則を融合生成', '', { 'font-size': 14, fill: C.muted });

    // Right column: Key trade-off
    var p4 = S.p4 = el('g', {}, g4);
    t2(p4, PX, 146, '並列化と理論効率の差', '', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    t2(p4, PX, 186, 'odt_depth はメモリに強いが', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 212, '並列化が難しい（評価 4）。', '', { 'font-size': 15, fill: C.a });
    t2(p4, PX, 260, 'odt_rec は理論効率 1 だが', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 286, 'データ依存再帰が壁になる。', '', { 'font-size': 15, fill: C.muted });
    t2(p4, PX, 334, 'odt_vec は並列化 1 で', '', { 'font-size': 15, fill: C.b });
    t2(p4, PX, 360, 'GPU 実行に向き、Part II の', '', { 'font-size': 15, fill: C.b });
    t2(p4, PX, 386, '超曲面木実装の中核になる。', '', { 'font-size': 15, fill: C.b });
    t2(g4, 940, 518, '論文 Table 2・Table 3 から作図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: Takeaway + Title card =====
    var g5 = S.g[4];
    var badges = [
      { x: 60, w: 266, t1: 'アルゴリズム的基礎', t2: '5 種類の形式仕様と融合定理' },
      { x: 347, w: 266, t1: '幾何学的基礎', t2: '多項式超曲面と混合分岐' },
      { x: 634, w: 266, t1: '計算量と検証', t2: '下界から既存実装を監査' }
    ];
    badges.forEach(function (b) {
      el('rect', { x: b.x, y: 44, width: b.w, height: 68, rx: 12, fill: C.bsoft }, g5);
      t2(g5, b.x + b.w / 2, 72, b.t1, '', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
      t2(g5, b.x + b.w / 2, 98, b.t2, '', { 'font-size': 16, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 168, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g5).textContent = 'ARXIV:2509.11226 · 2025';
    el('text', { x: 480, y: 218, 'font-size': 27, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Foundational theory for optimal decision tree problems.';
    el('text', { x: 480, y: 256, 'font-size': 27, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'I. Algorithmic and geometric foundations';
    t2(g5, 480, 302, '最適決定木問題の基礎理論 I：アルゴリズム的基礎と幾何学的基礎', '', { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 356, 'font-size': 18, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Xi He（Peking University）';
    el('text', { x: 480, y: 404, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'arxiv.org/abs/2509.11226';
    t2(g5, 480, 466, '非公式の解説（著者によるものではありません）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
    // Scene 1
    S.s1bad.setAttribute('opacity', seg(t, 1.0, 1.8));
    S.s1items.forEach(function (it, i) { it.setAttribute('opacity', seg(t, 1.6 + i * 0.55, 2.1 + i * 0.55)); });
    S.p1.setAttribute('opacity', seg(t, 2.2, 3.0));

    // Scene 2
    var lbP = ease(seg(t, 8.6, 10.2));
    S.bar2lb.setAttribute('width', 540 * lbP);
    S.txt2lb.setAttribute('opacity', seg(t, 9.6, 10.2));
    var qbP = ease(seg(t, 10.2, 11.4));
    S.bar2qb.setAttribute('width', 12 * qbP);
    S.txt2qb.setAttribute('opacity', seg(t, 10.8, 11.4));
    S.big2.setAttribute('opacity', seg(t, 11.6, 12.4));
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));

    // Scene 3
    S.s3a.setAttribute('opacity', seg(t, 16.4, 17.2));
    S.s3b.setAttribute('opacity', seg(t, 17.6, 18.6));
    S.s3c.setAttribute('opacity', seg(t, 19.2, 20.2));
    S.p3.setAttribute('opacity', seg(t, 18.2, 19.2));

    // Scene 4
    S.t4cells.forEach(function (c) { c.g.setAttribute('opacity', seg(t, c.t0, c.t0 + 0.5)); });
    S.g4geo.setAttribute('opacity', seg(t, 27.6, 28.6));
    S.p4.setAttribute('opacity', seg(t, 27.2, 28.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 21 });
})();
