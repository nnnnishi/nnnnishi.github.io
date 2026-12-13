// =====================================================================
// teaser-scenes.js — Dimitris Bertsimas, Matthew Peroni,
// Policy Trees for Prediction: Interpretable and Adaptive Model Selection for Machine Learning
// (arXiv:2405.20486, 2024), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: Problem — diverse pre-trained / physical / API models; existing ME & rejection need retraining and are opaque.
// Scene 2: Pitfall of predictive Meta-Tree — majority vote ignores relative rewards (Projectile depth-2 MSE 79,344.09).
// Scene 3: OP²T mechanism — query-only complete reward matrix + Optimal Policy Trees + sweeping rejection α.
// Scene 4: Real benchmark results (Concrete Table 1, Projectile Table 4, IMDb Table 5, MIMIC-IV Table 6).
// Scene 5: Summary + title card.
// Colours: orange = existing opaque ME / predictive Meta-Tree limitations;
//          blue   = proposed OP²T (interpretable adaptive selection, ensembling, and rejection).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '複数の予測モデルや API を使い分けたいが、<span class="A">従来の Mixture of Experts や棄却学習</span>は再学習が前提で選択理由も不透明である。', en: '' },
    { ja: '最良モデル名だけを分類する <span class="A">Meta-Tree</span> は相対報酬を無視するため、浅い木では大きな誤差を伴う誤選択を招くことがある。', en: '' },
    { ja: '<span class="B">OP²T</span> は出力だけから完全な報酬行列と棄却モデルを作り、最適方策木で選択・アンサンブル・棄却を大域最適化する。', en: '' },
    { ja: 'Concrete・放物運動・IMDb・MIMIC-IV の 4 実験で、<span class="B">OP²T は最良単体と Meta-Tree を一貫して上回った</span>。', en: '' },
    { ja: '処方木の枠組みを予測モデル選択と棄却へ広げ、出力のみから解釈可能なルーティングを実現する OP²T を提案した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 668;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: Diverse models & existing ME / rejection gap =====
    var g1 = S.g[0];
    t2(g1, 56, 72, '性質の異なる複数モデルをどう使い分けるか（論文 1 節）', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });

    var models1 = [
      { y: 108, name: '物理シミュレーション', note: '微分不能・仮定外では大誤差' },
      { y: 192, name: '勾配ブースティング木', note: '表データに強い・非微分' },
      { y: 276, name: '深層モデル / 公開 API', note: '高精度だがブラックボックス・再学習困難' },
      { y: 360, name: '線形モデル / Word2Vec', note: '解釈しやすいが苦手領域がある' }
    ];
    S.s1cards = models1.map(function (m) {
      var cg = el('g', {}, g1);
      el('rect', { x: 56, y: m.y, width: 290, height: 68, rx: 10, fill: '#FAFBFC', stroke: C.hair, 'stroke-width': 1.5 }, cg);
      t2(cg, 74, m.y + 28, m.name, '', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink });
      t2(cg, 74, m.y + 52, m.note, '', { 'font-size': 13.5, fill: C.muted });
      return cg;
    });

    // Black-box gating box
    S.s1gate = el('g', {}, g1);
    for (var i = 0; i < 4; i++) {
      var ly = 142 + i * 84;
      el('line', { x1: 346, y1: ly, x2: 432, y2: 268, stroke: C.a, 'stroke-width': 2, opacity: 0.7 }, S.s1gate);
    }
    el('rect', { x: 432, y: 186, width: 192, height: 164, rx: 14, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2.2 }, S.s1gate);
    t2(S.s1gate, 528, 224, '従来の ME・棄却', '', { 'font-size': 16.5, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    t2(S.s1gate, 528, 258, '・再学習・微分が前提', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    t2(S.s1gate, 528, 286, '・重み付けが不透明', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    t2(S.s1gate, 528, 314, '・棄却理由が読めない', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });

    // Right column
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 128, '答えたい 4 つの問い', '', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 174, '1. どのモデルをいつ使うか', '', { 'font-size': 15, fill: C.ink });
    t2(p1, PX, 212, '2. アンサンブルを使うべきか', '', { 'font-size': 15, fill: C.ink });
    t2(p1, PX, 250, '3. いつ全モデルが誤りやすいか', '', { 'font-size': 15, fill: C.ink });
    t2(p1, PX, 288, '4. 解釈可能モデルで済むか', '', { 'font-size': 15, fill: C.ink });
    t2(p1, PX, 344, '既存モデルの出力だけを', '', { 'font-size': 15.5, fill: C.a, 'font-weight': 650 });
    t2(p1, PX, 370, '使って答える枠組みが必要', '', { 'font-size': 15.5, fill: C.a, 'font-weight': 650 });
    t2(g1, 940, 518, '模式図（論文 1 節の動機）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: Why predictive Meta-Tree fails =====
    var g2 = S.g[1];
    t2(g2, 56, 72, '予測的分類木（Meta-Tree）は相対報酬を無視する（論文 4.2・5.4 節）', '', { 'font-size': 17.5, 'font-weight': 700, fill: C.ink });

    // Left diagram: Depth-2 leaf in projectile motion (2,805 samples)
    el('rect', { x: 56, y: 106, width: 572, height: 356, rx: 12, fill: '#FAFBFC', stroke: C.hair, 'stroke-width': 1.5 }, g2);
    t2(g2, 78, 138, '放物運動・深さ 2 の葉（2,805 件：v₀ ≥ 13.63, θ ≥ 0.538）', '', { 'font-size': 15, 'font-weight': 700, fill: C.ink });

    // Majority bar
    t2(g2, 78, 174, '「最良モデル名」の多数決（Meta-Tree が見る情報）', '', { 'font-size': 14.5, fill: C.muted });
    el('rect', { x: 78, y: 188, width: 528, height: 32, rx: 6, fill: '#E5E7EB' }, g2);
    S.s2barMaj = el('rect', { x: 78, y: 188, width: 313, height: 32, rx: 6, fill: C.a }, g2);
    t2(g2, 234, 210, '物理式（抵抗極限）が最良：1,664 件 (59%)', '', { 'font-size': 14, 'font-weight': 700, fill: '#fff', 'text-anchor': 'middle' });
    t2(g2, 500, 210, '他 1,141 件', '', { 'font-size': 13.5, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });

    // Actual MSE comparison inside the same leaf
    S.s2mse = el('g', {}, g2);
    t2(S.s2mse, 78, 264, '同じ葉で実際に生じる平均二乗誤差（葉 MSE）', '', { 'font-size': 14.5, fill: C.muted });

    // Huge orange card for physics_drag
    el('rect', { x: 78, y: 280, width: 528, height: 74, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, S.s2mse);
    t2(S.s2mse, 98, 310, 'Meta-Tree が選んだ物理式（抵抗極限）', '', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    t2(S.s2mse, 98, 338, '少数側での極端な外れが直撃', '', { 'font-size': 14, fill: C.ink });
    t2(S.s2mse, 588, 326, '135,197.52', '', { 'font-size': 26, 'font-weight': 800, fill: C.a, 'text-anchor': 'end' });

    // Small blue card for MLP
    el('rect', { x: 78, y: 368, width: 528, height: 74, rx: 10, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 2 }, S.s2mse);
    t2(S.s2mse, 98, 398, '同じ葉での MLP の誤差', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(S.s2mse, 98, 426, '桁違いに小さい誤差に収まる', '', { 'font-size': 14, fill: C.ink });
    t2(S.s2mse, 588, 414, '220.38', '', { 'font-size': 26, 'font-weight': 800, fill: C.b, 'text-anchor': 'end' });

    // Right column
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 128, '深さ 2 のテスト MSE', '', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    t2(p2, PX, 178, 'Meta-Tree', '', { 'font-size': 15, fill: C.muted });
    t2(p2, PX, 214, '79,344.09', '', { 'font-size': 32, 'font-weight': 800, fill: C.a });
    t2(p2, PX, 268, 'OP²T（相対報酬）', '', { 'font-size': 15, fill: C.muted });
    t2(p2, PX, 304, '183.26', '', { 'font-size': 32, 'font-weight': 800, fill: C.b });
    t2(p2, PX, 356, '・分離できない葉では', '', { 'font-size': 14.5, fill: C.ink });
    t2(p2, PX, 382, '  多数決と総報酬が逆転', '', { 'font-size': 14.5, fill: C.ink });
    t2(p2, PX, 408, '・総報酬差は任意に大', '', { 'font-size': 14.5, fill: C.a, 'font-weight': 650 });
    t2(p2, PX, 434, '  （Proposition 2）', '', { 'font-size': 14, fill: C.muted });
    t2(g2, 940, 518, '論文 5.4 節・Table 4・Figure 8 の実測値', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: OP²T mechanism & sweeping rejection α =====
    var g3 = S.g[2];
    t2(g3, 56, 72, 'OP²T：完全な報酬行列と棄却閾値 α を最適方策木で解く', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });

    // Top row: pipeline boxes
    el('rect', { x: 56, y: 102, width: 174, height: 68, rx: 10, fill: '#F8FAFF', stroke: C.b, 'stroke-width': 1.6 }, g3);
    t2(g3, 143, 130, '検証データで評価', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(g3, 143, 154, '出力のみで完全 R', '', { 'font-size': 13.5, fill: C.ink, 'text-anchor': 'middle' });

    el('line', { x1: 230, y1: 136, x2: 256, y2: 136, stroke: C.b, 'stroke-width': 2 }, g3);
    el('rect', { x: 256, y: 102, width: 174, height: 68, rx: 10, fill: '#F8FAFF', stroke: C.b, 'stroke-width': 1.6 }, g3);
    t2(g3, 343, 130, '行動集合 W ∪ {hᵣ}', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(g3, 343, 154, '単体・固定重み・棄却', '', { 'font-size': 13.5, fill: C.ink, 'text-anchor': 'middle' });

    el('line', { x1: 430, y1: 136, x2: 456, y2: 136, stroke: C.b, 'stroke-width': 2 }, g3);
    el('rect', { x: 456, y: 102, width: 172, height: 68, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, g3);
    t2(g3, 542, 130, 'Optimal Policy Tree', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(g3, 542, 154, '座標降下で大域最適化', '', { 'font-size': 13.5, fill: C.ink, 'text-anchor': 'middle' });

    // Bottom plot: 1-D synthetic example from Section 5.2 with animated α line
    var x0 = 96, x1 = 608, y0 = 200, y1 = 446;
    el('rect', { x: 56, y: 186, width: 572, height: 288, rx: 12, fill: '#FAFBFC', stroke: C.hair, 'stroke-width': 1.5 }, g3);
    t2(g3, 76, 212, '1 次元合成例（論文 5.2 節）：棄却報酬 α を上げると低報酬領域が棄却へ', '', { 'font-size': 14, 'font-weight': 650, fill: C.muted });

    // Axes
    el('line', { x1: x0, y1: y1, x2: x1, y2: y1, stroke: C.ink, 'stroke-width': 1.3 }, g3);
    el('line', { x1: x0, y1: 230, x2: x0, y2: y1, stroke: C.ink, 'stroke-width': 1.3 }, g3);
    t2(g3, x0 - 10, 240, '1.0', '', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    t2(g3, x0 - 10, y1 + 4, '0', '', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    t2(g3, (x0 + x1) / 2, y1 + 22, '特徴量 x ∈ [0, 12]', '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });

    // Shaded rejection region below α (animated height)
    S.s3rejBand = el('rect', { x: x0, y: y1, width: x1 - x0, height: 0, fill: '#FCEBDF', opacity: 0.72 }, g3);

    // Gaussian reward curves R(M1)=exp(-0.5(x-4)^2), R(M2)=exp(-0.5(x-8)^2)
    function px3(x) { return x0 + (x / 12) * (x1 - x0); }
    function py3(v) { return y1 - v * (y1 - 242); }
    var d1 = [], d2 = [];
    for (var k = 0; k <= 180; k++) {
      var xk = (k / 180) * 12;
      var v1 = Math.exp(-0.5 * (xk - 4) * (xk - 4));
      var v2 = Math.exp(-0.5 * (xk - 8) * (xk - 8));
      d1.push((k === 0 ? 'M' : 'L') + px3(xk).toFixed(1) + ',' + py3(v1).toFixed(1));
      d2.push((k === 0 ? 'M' : 'L') + px3(xk).toFixed(1) + ',' + py3(v2).toFixed(1));
    }
    el('path', { d: d1.join(' '), fill: 'none', stroke: C.b, 'stroke-width': 3 }, g3);
    el('path', { d: d2.join(' '), fill: 'none', stroke: '#0F766E', 'stroke-width': 3 }, g3);
    t2(g3, px3(4), py3(1.0) - 8, 'M₁', '', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(g3, px3(8), py3(1.0) - 8, 'M₂', '', { 'font-size': 15, 'font-weight': 700, fill: '#0F766E', 'text-anchor': 'middle' });

    // Animated horizontal α line
    S.s3line = el('line', { x1: x0, y1: y1, x2: x1, y2: y1, stroke: C.a, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, g3);
    S.s3lbl = el('text', { x: x1 - 6, y: y1 - 8, 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'end', 'paint-order': 'stroke', stroke: '#FAFBFC', 'stroke-width': 5 }, g3);
    S.s3lbl.textContent = 'α = 0.00';

    // Right column
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 128, '棄却の 2 つの利点', '', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 174, '・全モデルが不安定な', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 200, '  領域をルールで特定', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 242, '・α を上げるほど細かい', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 268, '  優位領域が減り、高報酬', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 294, '  領域に集中（Prop. 3）', '', { 'font-size': 15, fill: C.b, 'font-weight': 650 });
    t2(p3, PX, 344, '・特徴空間は元特徴量', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 370, '  だけでなくモデル出力', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 396, '  スコアだけでも可', '', { 'font-size': 15, fill: C.ink });
    t2(g3, 940, 518, '論文 3・4.3・5.2 節', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Real numerical results across 4 tasks =====
    var g4 = S.g[3];
    t2(g4, 56, 70, '4 つの評価タスクでのテスト結果（論文 Table 1・4・5・6）', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });

    var cards4 = [
      {
        x: 56, y: 102, w: 416, h: 176,
        title: 'Concrete 回帰（n=1,080, MSE ↓）',
        rows: [
          { lbl: '最良単体（アンサンブル含）', val: '39.2', w: 162, col: '#9AA3B0' },
          { lbl: 'Meta-Tree（棄却なし）', val: '39.57', w: 164, col: C.a },
          { lbl: 'OP²T（棄却なし）', val: '36.13', w: 150, col: C.b },
          { lbl: 'OP²T（α=30・37.4%棄却）', val: '25.22', w: 105, col: C.b }
        ]
      },
      {
        x: 492, y: 102, w: 416, h: 176,
        title: '放物運動 回帰（n=20,000, MSE ↓）',
        rows: [
          { lbl: 'MLP 単体（最良単体）', val: '241.16', w: 162, col: '#9AA3B0' },
          { lbl: 'Meta-Tree（深さ 2）', val: '79,344', w: 174, col: C.a },
          { lbl: 'OP²T（深さ 2）', val: '183.26', w: 123, col: C.b },
          { lbl: 'OP²T（棄却なし最適深さ）', val: '141.74', w: 95, col: C.b }
        ]
      },
      {
        x: 56, y: 296, w: 416, h: 176,
        title: 'IMDb 感情分類（n=50,000, 正解率 ↑）',
        rows: [
          { lbl: 'BERT 単体（最良単体）', val: '92.8%', w: 126, col: '#9AA3B0' },
          { lbl: 'Meta-Tree（棄却なし）', val: '92.78%', w: 125, col: C.a },
          { lbl: 'OP²T（棄却なし）', val: '93.53%', w: 134, col: C.b },
          { lbl: 'OP²T（α=0.02・48.6%棄却）', val: '99.13%', w: 172, col: C.b }
        ]
      },
      {
        x: 492, y: 296, w: 416, h: 176,
        title: 'MIMIC-IV 死亡予測（n=11,306, AUC ↑）',
        rows: [
          { lbl: 'Meta-Tree（棄却なし）', val: '0.9137', w: 128, col: C.a },
          { lbl: 'Meta-XGB（棄却なし）', val: '0.9224', w: 138, col: '#9AA3B0' },
          { lbl: 'OP²T（棄却なし）', val: '0.9235', w: 140, col: C.b },
          { lbl: 'OP²T（α=0.40・33.0%棄却）', val: '0.9673', w: 172, col: C.b }
        ]
      }
    ];

    S.s4cards = cards4.map(function (c) {
      var cg = el('g', {}, g4);
      el('rect', { x: c.x, y: c.y, width: c.w, height: c.h, rx: 12, fill: '#FAFBFC', stroke: C.hair, 'stroke-width': 1.5 }, cg);
      t2(cg, c.x + 18, c.y + 30, c.title, '', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink });
      c.rows.forEach(function (r, idx) {
        var ry = c.y + 60 + idx * 29;
        t2(cg, c.x + 18, ry, r.lbl, '', { 'font-size': 13.5, fill: r.col === C.b ? C.b : C.ink, 'font-weight': r.col === C.b ? 650 : 400 });
        el('rect', { x: c.x + 216, y: ry - 12, width: r.w * 0.72, height: 14, rx: 4, fill: r.col }, cg);
        t2(cg, c.x + c.w - 14, ry, r.val, '', { 'font-size': 13.5, 'font-weight': 700, fill: r.col === '#9AA3B0' ? C.muted : r.col, 'text-anchor': 'end' });
      });
      return cg;
    });
    t2(g4, 908, 508, '論文 Table 1・2・3・4・5・6 の実測値（棒長さは各カード内の相対比較）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: Summary + title card =====
    var g5 = S.g[4];
    el('rect', { x: 56, y: 76, width: 848, height: 392, rx: 16, fill: '#F8FAFF', stroke: C.b, 'stroke-width': 1.8 }, g5);
    t2(g5, 96, 134, 'ARXIV:2405.20486 · 2024', '', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'letter-spacing': '0.12em' });
    t2(g5, 96, 186, 'Policy Trees for Prediction:', '', { 'font-size': 31, 'font-weight': 700, fill: C.ink });
    t2(g5, 96, 226, 'Interpretable and Adaptive Model Selection', '', { 'font-size': 27, 'font-weight': 700, fill: C.ink });
    t2(g5, 96, 262, 'for Machine Learning', '', { 'font-size': 27, 'font-weight': 700, fill: C.ink });
    t2(g5, 96, 314, 'Dimitris Bertsimas, Matthew Peroni（MIT）', '', { 'font-size': 18, fill: C.muted });

    el('line', { x1: 96, y1: 344, x2: 864, y2: 344, stroke: C.hair, 'stroke-width': 1.4 }, g5);
    t2(g5, 96, 384, '・出力のみから完全な報酬行列を作り、Optimal Policy Trees で大域最適化', '', { 'font-size': 16.5, fill: C.ink });
    t2(g5, 96, 416, '・単体選択・固定アンサンブル・パラメータ付き棄却を 1 本の解釈可能な木で実現', '', { 'font-size': 16.5, fill: C.b, 'font-weight': 650 });
    t2(g5, 864, 448, 'https://arxiv.org/abs/2405.20486', '', { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'end' });

    return S;
  }

  function render(S, t) {
    // Scene visibilities
    for (var i = 0; i < 5; i++) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      var op = 0;
      if (t >= a && t < b) {
        var fadeIn = (i === 0 && t < 0.45) ? 1 : seg(t, a, a + 0.45);
        op = fadeIn * (1 - seg(t, b - 0.35, b));
      }
      S.g[i].setAttribute('opacity', op.toFixed(3));
      S.g[i].style.display = op > 0.005 ? '' : 'none';
    }

    // Scene 1 stagger (visible right away from t = 0)
    if (t >= 0 && t < 8) {
      S.s1cards.forEach(function (c, idx) {
        c.setAttribute('opacity', (0.35 + 0.65 * seg(t, idx * 0.35, 0.55 + idx * 0.35)).toFixed(3));
      });
      S.s1gate.setAttribute('opacity', (0.25 + 0.75 * seg(t, 1.4, 2.2)).toFixed(3));
      S.p1.setAttribute('opacity', (0.25 + 0.75 * seg(t, 2.2, 3.0)).toFixed(3));
    }

    // Scene 2 stagger
    if (t >= 8 && t < 16) {
      var kMaj = seg(t, 8.6, 9.8);
      S.s2barMaj.setAttribute('width', (313 * kMaj).toFixed(1));
      S.s2mse.setAttribute('opacity', seg(t, 10.2, 11.2).toFixed(3));
      S.p2.setAttribute('opacity', seg(t, 11.4, 12.4).toFixed(3));
    }

    // Scene 3: animate α from 0.0 to 0.35 smoothly
    if (t >= 16 && t < 24) {
      var kAlpha = seg(t, 17.0, 22.0);
      var alpha = 0.35 * kAlpha;
      var y1 = 446, yTop = 242;
      var yAlpha = y1 - alpha * (y1 - yTop);
      S.s3line.setAttribute('y1', yAlpha.toFixed(1));
      S.s3line.setAttribute('y2', yAlpha.toFixed(1));
      S.s3rejBand.setAttribute('y', yAlpha.toFixed(1));
      S.s3rejBand.setAttribute('height', (y1 - yAlpha).toFixed(1));
      S.s3lbl.setAttribute('y', (yAlpha - 8).toFixed(1));
      S.s3lbl.textContent = 'α = ' + alpha.toFixed(2);
      S.p3.setAttribute('opacity', seg(t, 17.2, 18.4).toFixed(3));
    }

    // Scene 4 stagger
    if (t >= 24 && t < 33) {
      S.s4cards.forEach(function (c, idx) {
        c.setAttribute('opacity', seg(t, 24.4 + idx * 0.85, 25.1 + idx * 0.85).toFixed(3));
      });
    }
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 30.5
  });
})();
