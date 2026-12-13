// =====================================================================
// teaser-scenes.js — Goda, Hayashi, Saito,
// A Best-of-Both Approach to Improve Match Predictions and Reciprocal
// Recommendations for Job Search (arXiv:2409.10992). Unofficial explainer.
// Shared engine: ../../../assets/teaser-engine.js (uses H.t2, captions { ja, en }).
// Scenes 1-3 are schematics (labelled 模式図).
// Scene 4 plots exact NDCG@10 values from Table 1 of the paper.
// Colours: orange = existing DMP / PtA approaches and their tradeoffs;
//          blue   = proposed Best-of-Both (BoB) method and test gains.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, seg = H.seg;

  function T(parent, x, y, s, attrs) {
    return H.t2(parent, x, y, s, '', attrs || {});
  }

  var CAPTIONS = [
    { ja: '求人マッチングの予測には<span class="A">直接マッチ予測（DMP）</span>と<span class="A">予測後集約（PtA）</span>の 2 通りの定番手法がある。', en: '' },
    { ja: '<span class="A">真のマッチラベル</span>は正確だが極端に疎で、<span class="A">両側の個別予測</span>は密だがモデル間の誤差伝播を招く。', en: '' },
    { ja: '<span class="B">BoB 手法</span>は両者を重み α で加重平均した擬似マッチスコアを作り、メタモデルに学習させる。', en: '' },
    { ja: 'Wantedly Visit の実データでは、<span class="B">個人化 BoB の NDCG@10 が 0.1050</span> に達し、既存手法を上回った。', en: '' },
    { ja: '真のラベルの正確さと予測値の密度を活動度に応じて組み合わせ、求人相互推薦の精度を高めた。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 668;

  function panel(g, x, y, title, color, lines) {
    var p = el('g', {}, g), yy = y;
    if (title) {
      T(p, x, yy, title, { 'font-size': 18, 'font-weight': 650, fill: color || C.ink });
      yy += 40;
    }
    lines.forEach(function (l) {
      if (l === null) { yy += 18; return; }
      if (typeof l === 'string') l = [l];
      T(p, x, yy, l[0], { 'font-size': l[1] || 15, fill: l[2] || C.ink, 'font-weight': l[3] || 400 });
      yy += (l[1] || 15) + 11;
    });
    return p;
  }

  function addArrowDefs(svg) {
    var defs = el('defs', {}, svg);
    [['arrA', C.a], ['arrB', C.b], ['arrInk', C.ink]].forEach(function (pair) {
      var m = el('marker', {
        id: pair[0], viewBox: '0 0 10 10', refX: 8, refY: 5,
        markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse'
      }, defs);
      el('path', { d: 'M0,1 L9,5 L0,9 z', fill: pair[1] }, m);
    });
  }

  function build(svg) {
    addArrowDefs(svg);
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: Existing two approaches (DMP vs PtA) =====
    var g1 = S.g[0];
    T(g1, 68, 62, '既存の 2 アプローチ：直接予測（DMP）と予測後集約（PtA）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });

    // Top block: DMP
    S.s1Dmp = el('g', {}, g1);
    el('rect', { x: 68, y: 92, width: 556, height: 158, rx: 12, fill: '#fff', stroke: C.a, 'stroke-width': 1.8 }, S.s1Dmp);
    T(S.s1Dmp, 88, 122, '1. 直接マッチ予測（DMP）', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    el('rect', { x: 88, y: 144, width: 146, height: 68, rx: 9, fill: '#FCEBDF' }, S.s1Dmp);
    T(S.s1Dmp, 161, 173, '真のマッチラベル', { 'font-size': 14, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(S.s1Dmp, 161, 196, 'm ∈ {0, 1}', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    el('line', { x1: 234, y1: 178, x2: 290, y2: 178, stroke: C.a, 'stroke-width': 2.2, 'marker-end': 'url(#arrA)' }, S.s1Dmp);
    el('rect', { x: 298, y: 144, width: 136, height: 68, rx: 9, fill: C.panel, stroke: C.hair }, S.s1Dmp);
    T(S.s1Dmp, 366, 173, '直接モデル m̂', { 'font-size': 14, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(S.s1Dmp, 366, 196, '1 モデルで学習', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    el('line', { x1: 434, y1: 178, x2: 486, y2: 178, stroke: C.ink, 'stroke-width': 2, 'marker-end': 'url(#arrInk)' }, S.s1Dmp);
    el('rect', { x: 494, y: 144, width: 112, height: 68, rx: 9, fill: C.panel, stroke: C.hair }, S.s1Dmp);
    T(S.s1Dmp, 550, 173, '推薦順位', { 'font-size': 14, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(S.s1Dmp, 550, 196, 'σ_c^dmp', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    // Bottom block: PtA
    S.s1Pta = el('g', {}, g1);
    el('rect', { x: 68, y: 274, width: 556, height: 204, rx: 12, fill: '#fff', stroke: C.a, 'stroke-width': 1.8 }, S.s1Pta);
    T(S.s1Pta, 88, 304, '2. 予測後集約（PtA）', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    el('rect', { x: 88, y: 326, width: 172, height: 56, rx: 9, fill: '#FCEBDF' }, S.s1Pta);
    T(S.s1Pta, 174, 350, 'スカウト予測 p̂_c→j', { 'font-size': 14, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    T(S.s1Pta, 174, 371, '企業 → 求職者', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    el('rect', { x: 88, y: 398, width: 172, height: 56, rx: 9, fill: '#FCEBDF' }, S.s1Pta);
    T(S.s1Pta, 174, 422, '返信予測 p̂_j→c', { 'font-size': 14, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    T(S.s1Pta, 174, 443, '求職者 → 企業', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    el('line', { x1: 260, y1: 354, x2: 318, y2: 382, stroke: C.a, 'stroke-width': 2.2, 'marker-end': 'url(#arrA)' }, S.s1Pta);
    el('line', { x1: 260, y1: 426, x2: 318, y2: 398, stroke: C.a, 'stroke-width': 2.2, 'marker-end': 'url(#arrA)' }, S.s1Pta);

    el('rect', { x: 326, y: 354, width: 112, height: 72, rx: 9, fill: C.panel, stroke: C.hair }, S.s1Pta);
    T(S.s1Pta, 382, 384, '集約関数 M', { 'font-size': 14, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(S.s1Pta, 382, 408, '積・調和平均', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    el('line', { x1: 438, y1: 390, x2: 486, y2: 390, stroke: C.ink, 'stroke-width': 2, 'marker-end': 'url(#arrInk)' }, S.s1Pta);
    el('rect', { x: 494, y: 354, width: 112, height: 72, rx: 9, fill: C.panel, stroke: C.hair }, S.s1Pta);
    T(S.s1Pta, 550, 384, '推薦順位', { 'font-size': 14, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(S.s1Pta, 550, 408, 'σ_c^pta', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    S.p1 = panel(g1, PX, 122, '相互推薦の目標', C.ink, [
      ['m(c, j) = p_c→j · p_j→c', 15, C.ink, 650],
      ['企業からのスカウトと', 15],
      ['求職者からの返信が', 15],
      ['そろってマッチ成立', 15],
      null,
      ['DMP と PtA の両方に', 15, C.a, 600],
      ['実務上の弱点がある', 15, C.a, 600]
    ]);
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: Sparsity vs Error Propagation tradeoff =====
    var g2 = S.g[1];
    T(g2, 68, 62, '2 つの情報源は「正確さ」と「密度」が正反対', { 'font-size': 16, 'font-weight': 650, fill: C.ink });

    // Left: Sparse matrix (True match labels)
    T(g2, 206, 108, '真のマッチラベル m', { 'font-size': 16, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g2, 206, 130, '正確だが極端に疎', { 'font-size': 14, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.s2Sparse = [];
    var hits = { '0-2': 1, '2-4': 1, '4-1': 1 };
    for (var r = 0; r < 6; r++) {
      for (var c = 0; c < 6; c++) {
        var isHit = !!hits[r + '-' + c];
        var cell = el('rect', {
          x: 92 + c * 38, y: 148 + r * 38, width: 32, height: 32, rx: 5,
          fill: isHit ? C.b : '#F2F4F7', stroke: isHit ? C.b : C.hair, 'stroke-width': 1.2
        }, g2);
        var txt = T(g2, 108 + c * 38, 170 + r * 38, isHit ? '1' : '0', {
          'font-size': 14, 'font-weight': isHit ? 700 : 400, fill: isHit ? '#fff' : C.muted, 'text-anchor': 'middle'
        });
        S.s2Sparse.push({ el: cell, txt: txt, delay: (r * 6 + c) * 0.03 });
      }
    }
    el('rect', { x: 92, y: 392, width: 222, height: 58, rx: 9, fill: '#FCEBDF', stroke: C.a }, g2);
    T(g2, 203, 417, '両側の行動が必要で', { 'font-size': 14, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    T(g2, 203, 439, '正例がほぼ 0（学習困難）', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });

    // Right: Dense matrix (PtA predictions)
    T(g2, 488, 108, 'PtA 予測値 p̂_c→j · p̂_j→c', { 'font-size': 16, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g2, 488, 130, '密だが誤差伝播あり', { 'font-size': 14, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.s2Dense = [];
    var rand = H.rng(2024);
    for (var r2 = 0; r2 < 6; r2++) {
      for (var c2 = 0; c2 < 6; c2++) {
        var v = 0.15 + rand() * 0.7;
        var cell2 = el('rect', {
          x: 374 + c2 * 38, y: 148 + r2 * 38, width: 32, height: 32, rx: 5,
          fill: C.a, 'fill-opacity': (0.14 + v * 0.55).toFixed(2), stroke: '#fff', 'stroke-width': 1
        }, g2);
        S.s2Dense.push({ el: cell2, delay: 0.8 + (r2 * 6 + c2) * 0.03 });
      }
    }
    el('rect', { x: 374, y: 392, width: 222, height: 58, rx: 9, fill: '#FCEBDF', stroke: C.a }, g2);
    T(g2, 485, 417, '1 段目の予測誤差が', { 'font-size': 14, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    T(g2, 485, 439, '集約後の順位に偏って伝播', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });

    S.p2 = panel(g2, PX, 122, '解決したいジレンマ', C.a, [
      ['DMP（真のラベルのみ）', 15, C.ink, 650],
      ['正確だが極端に疎', 14, C.muted],
      null,
      ['PtA（2 モデルの集約）', 15, C.ink, 650],
      ['密だが誤差が伝播', 14, C.muted],
      null,
      ['→ どちらか一方だけでは', 15, C.a, 600],
      ['性能に限界がある', 15, C.a, 600]
    ]);
    T(g2, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: Proposed BoB mechanism (animated alpha blend) =====
    var g3 = S.g[2];
    T(g3, 68, 60, '提案手法 BoB：擬似マッチスコアでメタモデルを学習する', { 'font-size': 16, 'font-weight': 650, fill: C.ink });

    // Formula pill
    el('rect', { x: 68, y: 82, width: 564, height: 46, rx: 10, fill: C.bsoft }, g3);
    T(g3, 350, 111, 's_pseudo(c, j; α) = α · m + (1 − α) · (p̂_c→j · p̂_j→c)', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });

    // Animated alpha bar
    T(g3, 68, 162, '重み α の調整（セグメント別）', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    S.s3AlphaLabel = T(g3, 632, 162, 'α = 0.25', { 'font-size': 16, 'font-weight': 700, fill: C.b, 'text-anchor': 'end' });
    el('rect', { x: 68, y: 176, width: 564, height: 22, rx: 11, fill: '#FCEBDF', stroke: C.hair }, g3);
    S.s3Fill = el('rect', { x: 68, y: 176, width: 141, height: 22, rx: 11, fill: C.b }, g3);
    S.s3Knob = el('circle', { cx: 209, cy: 187, r: 12, fill: '#fff', stroke: C.b, 'stroke-width': 3 }, g3);
    T(g3, 68, 222, '← 予測値重視（High 活動度：最適 0.0）', { 'font-size': 14, fill: C.a });
    T(g3, 632, 222, '真のラベル重視（Low 活動度：最適 0.75）→', { 'font-size': 14, fill: C.b, 'text-anchor': 'end' });

    // 3-step pipeline boxes
    var steps3 = [
      { x: 68,  w: 172, t: 'Step 1：PtA 学習', s1: 'p̂_c→j と p̂_j→c を', s2: '別々に学習' },
      { x: 264, w: 172, t: 'Step 2：擬似スコア', s1: 'α_c,j で真ラベルと', s2: '予測値を加重平均' },
      { x: 460, w: 172, t: 'Step 3：メタモデル', s1: 'GBDT で f̂(c, j) を', s2: '学習し降順推薦' }
    ];
    S.s3Steps = steps3.map(function (st, i) {
      var sg = el('g', {}, g3);
      el('rect', {
        x: st.x, y: 264, width: st.w, height: 112, rx: 11,
        fill: i === 0 ? '#fff' : C.bsoft, stroke: i === 0 ? C.hair : C.b, 'stroke-width': i === 0 ? 1.5 : 2
      }, sg);
      T(sg, st.x + st.w / 2, 296, st.t, { 'font-size': 15, 'font-weight': 650, fill: i === 0 ? C.ink : C.b, 'text-anchor': 'middle' });
      T(sg, st.x + st.w / 2, 326, st.s1, { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
      T(sg, st.x + st.w / 2, 350, st.s2, { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      return sg;
    });
    el('line', { x1: 240, y1: 320, x2: 258, y2: 320, stroke: C.b, 'stroke-width': 2.2, 'marker-end': 'url(#arrB)' }, g3);
    el('line', { x1: 436, y1: 320, x2: 454, y2: 320, stroke: C.b, 'stroke-width': 2.2, 'marker-end': 'url(#arrB)' }, g3);

    // Segment summary strip
    el('rect', { x: 68, y: 406, width: 564, height: 74, rx: 11, fill: C.panel }, g3);
    T(g3, 88, 434, '個人化 BoB の最適 α（活動度別）', { 'font-size': 14, 'font-weight': 650, fill: C.ink });
    T(g3, 88, 462, 'High：0.0　／　Middle：0.75　／　Low：0.75', { 'font-size': 15, 'font-weight': 650, fill: C.b });

    S.p3 = panel(g3, PX, 122, 'BoB の 3 つの利点', C.b, [
      ['1. 疎らさに強い', 15, C.b, 650],
      ['真ラベルのみに頼らない', 14, C.muted],
      null,
      ['2. 誤差伝播を緩和', 15, C.b, 650],
      ['メタモデルが直接学習', 14, C.muted],
      null,
      ['3. 活動度に適応', 15, C.b, 650],
      ['セグメント別に α を調整', 14, C.muted]
    ]);
    T(g3, 940, 520, '模式図（最適 α は論文 5.4.3 節）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Real Wantedly Visit results (exact Table 1 NDCG@10) =====
    var g4 = S.g[3];
    T(g4, 68, 56, 'Wantedly Visit 実データ：NDCG@10 の比較（論文 Table 1）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });

    // x scale: 0.00 -> 244, 0.11 -> 624 (3454.5 px per 1.0)
    function sx4(v) { return 244 + (v / 0.11) * 380; }
    var xBase = sx4(0.0979);
    [0, 0.04, 0.08, 0.10].forEach(function (tk) {
      el('line', { x1: sx4(tk), x2: sx4(tk), y1: 86, y2: 446, stroke: tk === 0 ? C.ink : C.hair, 'stroke-width': tk === 0 ? 1.4 : 1 }, g4);
      T(g4, sx4(tk), 468, tk.toFixed(2), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: xBase, x2: xBase, y1: 86, y2: 446, stroke: C.a, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, g4);

    var rows4 = [
      { label: 'Scout-Only',          v: 0.0592, col: C.a,     op: 0.45, bold: false },
      { label: 'Reply-Only',          v: 0.0886, col: C.a,     op: 0.58, bold: false },
      { label: 'Multiplication',      v: 0.0969, col: C.a,     op: 0.75, bold: false },
      { label: 'Harmonic Mean',       v: 0.0979, col: C.a,     op: 1.00, bold: true  },
      { label: 'BoB (Global α=1.00)', v: 0.0932, col: C.muted, op: 0.65, bold: false },
      { label: 'BoB (Global α=0.00)', v: 0.1017, col: C.b,     op: 0.75, bold: false },
      { label: 'BoB (Global α=0.25)', v: 0.1021, col: C.b,     op: 0.88, bold: true  },
      { label: 'BoB (Personalized)',  v: 0.1050, col: C.b,     op: 1.00, bold: true  }
    ];
    S.bars4 = rows4.map(function (r, i) {
      var y = 96 + i * 43;
      T(g4, 232, y + 20, r.label, {
        'font-size': 14, fill: r.bold ? r.col : C.ink, 'font-weight': r.bold ? 650 : 400, 'text-anchor': 'end'
      });
      var w = sx4(r.v) - 244;
      var rect = el('rect', { x: 244, y: y + 4, width: 0, height: 22, rx: 3, fill: r.col, 'fill-opacity': r.op }, g4);
      var lab = T(g4, 244 + w + 8, y + 20, r.v.toFixed(4), {
        'font-size': 14, 'font-weight': r.bold ? 700 : 500, fill: r.col,
        stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke', 'stroke-linejoin': 'round'
      });
      lab.setAttribute('opacity', 0);
      return { rect: rect, lab: lab, w: w, t0: 24.5 + i * 0.48 };
    });

    S.p4 = panel(g4, 694, 122, '実データ実験の要点', C.b, [
      ['Wantedly Visit', 15, C.ink, 650],
      ['2023年11月〜2024年2月', 14, C.muted],
      null,
      ['最良ベースライン', 15, C.a, 650],
      ['Harmonic Mean：0.0979', 14, C.ink],
      null,
      ['提案手法（BoB）', 15, C.b, 650],
      ['Global α=0.25：0.1021', 14, C.ink],
      ['Personalized：0.1050', 15, C.b, 700]
    ]);
    T(g4, 940, 520, '論文 Table 1 の数値から作図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: Title card =====
    var g5 = S.g[4];
    var cards = [
      ['最良ベースライン（調和平均）', 'NDCG@10 = 0.0979', C.a, '#FCEBDF'],
      ['提案手法（BoB・個人化 α）', 'NDCG@10 = 0.1050', C.b, C.bsoft]
    ];
    cards.forEach(function (c, i) {
      var cx = 120 + i * 380;
      el('rect', { x: cx, y: 40, width: 340, height: 74, rx: 12, fill: c[3] }, g5);
      T(g5, cx + 170, 68, c[0], { 'font-size': 14, fill: c[2], 'text-anchor': 'middle' });
      T(g5, cx + 170, 97, c[1], { 'font-size': 17, 'font-weight': 700, fill: c[2], 'text-anchor': 'middle' });
    });
    T(g5, 480, 174, 'ARXIV:2409.10992  ·  2024', { 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2 });
    T(g5, 480, 222, 'A Best-of-Both Approach to Improve', { 'font-size': 28, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g5, 480, 260, 'Match Predictions and Reciprocal', { 'font-size': 28, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g5, 480, 298, 'Recommendations for Job Search', { 'font-size': 28, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g5, 480, 344, '求人検索におけるマッチ予測と相互推薦を改善する Best-of-Both 手法', { 'font-size': 17, fill: C.muted, 'text-anchor': 'middle' });
    T(g5, 480, 392, 'Shuhei Goda, Yudai Hayashi, Yuta Saito', { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
    T(g5, 480, 428, 'arxiv.org/abs/2409.10992', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g5, 480, 512, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });

    // Scene 1
    S.s1Dmp.setAttribute('opacity', seg(t, 0.5, 1.3));
    S.s1Pta.setAttribute('opacity', seg(t, 2.0, 2.8));
    S.p1.setAttribute('opacity', seg(t, 2.6, 3.4));

    // Scene 2
    S.s2Sparse.forEach(function (c) {
      var k = seg(t, 8.4 + c.delay, 8.8 + c.delay);
      c.el.setAttribute('opacity', k);
      c.txt.setAttribute('opacity', k);
    });
    S.s2Dense.forEach(function (c) {
      c.el.setAttribute('opacity', seg(t, 8.4 + c.delay, 8.8 + c.delay));
    });
    S.p2.setAttribute('opacity', seg(t, 10.2, 11.0));

    // Scene 3: animate alpha sweeping 0.0 -> 0.75 -> 0.25
    var aVal = 0.0;
    if (t < 19.5) {
      aVal = 0.75 * seg(t, 17.0, 19.3);
    } else {
      aVal = 0.75 - 0.50 * seg(t, 20.0, 21.8);
    }
    var fillW = Math.max(0, Math.min(564, aVal * 564));
    S.s3Fill.setAttribute('width', fillW.toFixed(1));
    S.s3Knob.setAttribute('cx', (68 + fillW).toFixed(1));
    var jaTxt = S.s3AlphaLabel.querySelector('text[data-l="ja"]');
    if (jaTxt) jaTxt.textContent = 'α = ' + aVal.toFixed(2);
    S.s3Steps.forEach(function (sg, idx) {
      sg.setAttribute('opacity', seg(t, 16.5 + idx * 0.7, 17.2 + idx * 0.7));
    });
    S.p3.setAttribute('opacity', seg(t, 17.8, 18.6));

    // Scene 4
    S.bars4.forEach(function (b) {
      var k = seg(t, b.t0, b.t0 + 0.65);
      b.rect.setAttribute('width', (b.w * k).toFixed(1));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.45, b.t0 + 0.85));
    });
    S.p4.setAttribute('opacity', seg(t, 26.2, 27.0));
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 30
  });
})();
