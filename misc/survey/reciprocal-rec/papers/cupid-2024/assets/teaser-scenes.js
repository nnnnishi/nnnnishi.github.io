// =====================================================================
// teaser-scenes.js — Kim et al. (2024),
// CUPID: A Real-Time Session-Based Reciprocal Recommendation System
// for a One-on-One Social Discovery Platform
// (ICDM 2024 WS (DMU2) / arXiv:2410.18087). Unofficial explainer.
// Shared engine: ../../../assets/teaser-engine.js (uses H.t2, captions { ja, en }).
// Scenes 1-3 are schematics (labelled 模式図) citing exact numbers from Table I & V.
// Scene 4 plots exact online latency (Table V) and Switchback lift (Table II).
// Colours: orange = synchronous pipeline bottleneck & naive joint training cost;
//          blue   = CUPID asynchronous embedding, two-phase training & Azar results.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, seg = H.seg;

  function T(parent, x, y, s, attrs) {
    return H.t2(parent, x, y, s, '', attrs || {});
  }

  var CAPTIONS = [
    { ja: '<span class="A">従来の同期型セッション推薦</span>はマッチ要求のたびに重い系列モデルを実行するため、応答遅延がボトルネックになる。', en: '' },
    { ja: '相互推薦では両側のユーザー表現が動的に変わるため、<span class="A">標準学習では 1 履歴ごとに両者の系列推論</span>が要る。', en: '' },
    { ja: '<span class="B">CUPID</span> はセッション更新を非同期化してメモリへ格納し、埋め込み層と予測層を分ける <span class="B">2 段階学習</span>で計算量を削減する。', en: '' },
    { ja: 'Azar 本番で<span class="B">応答遅延を 90p で 79.7%・99p で 75.9% 削減</span>し、平均通話時間も既存 +6.8%・新規 +5.9% 伸ばした。', en: '' },
    { ja: '非同期セッション埋め込みと 2 段階学習で、リアルタイム相互推薦の低遅延と高精度を両立した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 675;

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
    [['arrA', C.a], ['arrB', C.b], ['arrInk', C.ink], ['arrMuted', C.muted]].forEach(function (pair) {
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

    // ===== Scene 1: Synchronous pipeline latency bottleneck =====
    var g1 = S.g[0];
    T(g1, 68, 64, '従来の同期型パイプライン：マッチ要求ごとに系列モデルを実行', { 'font-size': 16, 'font-weight': 650, fill: C.ink });

    // Boxes: Match request -> Parallel sync (Session Transformer vs Feature Wide&Deep) -> Prediction
    el('rect', { x: 68, y: 186, width: 112, height: 64, rx: 10, fill: C.panel, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, 124, 214, 'マッチ要求', { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    T(g1, 124, 236, 'プール U(t)', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    // Branch arrows
    el('path', { d: 'M180,206 L218,148 L244,148', fill: 'none', stroke: C.a, 'stroke-width': 2.2, 'marker-end': 'url(#arrA)' }, g1);
    el('path', { d: 'M180,230 L218,292 L244,292', fill: 'none', stroke: C.muted, 'stroke-width': 1.8, 'marker-end': 'url(#arrMuted)' }, g1);

    // Heavy session block
    S.s1Heavy = el('g', {}, g1);
    el('rect', { x: 252, y: 108, width: 242, height: 80, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2.2 }, S.s1Heavy);
    T(S.s1Heavy, 373, 138, 'セッション埋め込み f_s', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(S.s1Heavy, 373, 162, '因果 Transformer（同期）', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(S.s1Heavy, 373, 181, '90p: 236ms / 99p: 290ms', { 'font-size': 14, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });

    // Light feature block
    el('rect', { x: 252, y: 254, width: 170, height: 74, rx: 12, fill: '#fff', stroke: C.hair, 'stroke-width': 1.6 }, g1);
    T(g1, 337, 282, '特徴埋め込み f_u', { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    T(g1, 337, 304, '90p: 9ms / 99p: 17ms', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    // Merge into prediction
    el('path', { d: 'M494,148 L528,206', fill: 'none', stroke: C.a, 'stroke-width': 2.2, 'marker-end': 'url(#arrA)' }, g1);
    el('path', { d: 'M422,292 L528,232', fill: 'none', stroke: C.muted, 'stroke-width': 1.8, 'marker-end': 'url(#arrMuted)' }, g1);

    el('rect', { x: 534, y: 186, width: 100, height: 64, rx: 10, fill: C.panel, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, 584, 214, '予測層', { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    T(g1, 584, 236, 'f_o', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    // Bottleneck progress bar below
    S.s1BarBg = el('rect', { x: 68, y: 386, width: 566, height: 22, rx: 11, fill: C.panel }, g1);
    S.s1BarFill = el('rect', { x: 68, y: 386, width: 0, height: 22, rx: 11, fill: C.a }, g1);
    T(g1, 68, 374, 'マッチング要求あたりの応答待ち時間（同期実装）', { 'font-size': 14, fill: C.muted });
    S.s1Badge = T(g1, 351, 446, 'セッション計算が全体の遅延を支配：99p 290ms', { 'font-size': 16, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });

    S.p1 = panel(g1, PX, 128, 'リアルタイム推薦の壁', C.a, [
      ['1 対 1 ビデオ通話では', 15],
      ['遅延が待機時間と離脱に直結', 15],
      null,
      ['特徴計算 f_u は 9ms（90p）', 14, C.muted],
      ['系列処理 f_s は 236ms（90p）', 14, C.a, 650],
      ['同期実行では間に合わない', 14, C.muted]
    ]);
    T(g1, 940, 520, '模式図（遅延数値は論文 Table V）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: Reciprocal training complexity (2N|D|) =====
    var g2 = S.g[1];
    T(g2, 68, 64, '学習時の課題：相互推薦では相手ユーザーも動的に変化する', { 'font-size': 16, 'font-weight': 650, fill: C.ink });

    // Two user histories feeding causal transformers for every match m = (u_i, u_j, y_ij)
    el('rect', { x: 68, y: 110, width: 224, height: 92, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, g2);
    T(g2, 180, 140, 'ユーザー u_i のセッション S_i', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g2, 180, 166, '因果 Transformer f_s(S_i)', { 'font-size': 14, fill: C.a, 'font-weight': 600, 'text-anchor': 'middle' });
    T(g2, 180, 188, '計算量 O(|S|²)', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    el('rect', { x: 348, y: 110, width: 248, height: 92, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, g2);
    T(g2, 472, 140, '相手 u_j のセッション S_j', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g2, 472, 166, '因果 Transformer f_s(S_j)', { 'font-size': 14, fill: C.a, 'font-weight': 600, 'text-anchor': 'middle' });
    T(g2, 472, 188, '相手も通話ごとに状態が変化', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    // Arrows down to big cost box
    el('line', { x1: 180, y1: 202, x2: 280, y2: 266, stroke: C.a, 'stroke-width': 2.2, 'marker-end': 'url(#arrA)' }, g2);
    el('line', { x1: 472, y1: 202, x2: 380, y2: 266, stroke: C.a, 'stroke-width': 2.2, 'marker-end': 'url(#arrA)' }, g2);

    S.s2Cost = el('g', {}, g2);
    el('rect', { x: 98, y: 274, width: 468, height: 150, rx: 14, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2.4 }, S.s2Cost);
    T(S.s2Cost, 332, 312, '標準学習での因果 Transformer 推論回数', { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    T(S.s2Cost, 332, 370, '2 N |D| 回', { 'font-size': 42, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    T(S.s2Cost, 332, 404, '10 億件規模のマッチ履歴 |D| × N エポック × 両ユーザー', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    S.p2 = panel(g2, PX, 128, '大規模学習の困難', C.a, [
      ['1 回のマッチ履歴ごとに', 15],
      ['u_i と u_j の両側を推論', 15, C.a, 650],
      null,
      ['系列間の交差注意を', 14, C.muted],
      ['素朴に組めば O(|S|⁴)', 14, C.muted],
      null,
      ['実サービスの 10 億件ログでは', 14, C.ink],
      ['標準学習の計算量が過大', 14, C.a, 650]
    ]);
    T(g2, 940, 520, '模式図（計算量は論文 III-E 節・Table I）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: CUPID async + two-phase training =====
    var g3 = S.g[2];
    T(g3, 68, 58, 'CUPID の 2 つの柱：非同期セッション更新と 2 段階学習', { 'font-size': 16, 'font-weight': 650, fill: C.ink });

    // Top block: Asynchronous inference
    S.s3Async = el('g', {}, g3);
    el('rect', { x: 68, y: 84, width: 562, height: 170, rx: 12, fill: '#fff', stroke: C.b, 'stroke-width': 2 }, S.s3Async);
    T(S.s3Async, 86, 110, '1. 推論時：セッション更新を非同期化して埋め込みメモリ E へ格納', { 'font-size': 15, 'font-weight': 650, fill: C.b });

    el('rect', { x: 86, y: 126, width: 152, height: 48, rx: 8, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.4, 'stroke-dasharray': '5 3' }, S.s3Async);
    T(S.s3Async, 162, 155, '非同期 f_s 更新', { 'font-size': 14, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    el('line', { x1: 238, y1: 150, x2: 274, y2: 150, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '5 3', 'marker-end': 'url(#arrB)' }, S.s3Async);

    el('rect', { x: 282, y: 126, width: 140, height: 48, rx: 8, fill: C.b, stroke: C.b, 'stroke-width': 1.4 }, S.s3Async);
    T(S.s3Async, 352, 155, 'メモリ E（e_i^s）', { 'font-size': 14, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' });
    el('line', { x1: 422, y1: 150, x2: 458, y2: 176, stroke: C.b, 'stroke-width': 2, 'marker-end': 'url(#arrB)' }, S.s3Async);

    el('rect', { x: 282, y: 190, width: 140, height: 46, rx: 8, fill: C.panel, stroke: C.ink, 'stroke-width': 1.4 }, S.s3Async);
    T(S.s3Async, 352, 218, '同期 f_u（e_i^u）', { 'font-size': 14, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    el('line', { x1: 422, y1: 212, x2: 458, y2: 192, stroke: C.ink, 'stroke-width': 1.8, 'marker-end': 'url(#arrInk)' }, S.s3Async);

    el('rect', { x: 466, y: 150, width: 146, height: 68, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, S.s3Async);
    T(S.s3Async, 539, 178, '予測層 f_o', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.s3Async, 539, 202, '独立射影 + 指数変換', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });

    // Bottom block: Two-phase training
    S.s3Train = el('g', {}, g3);
    el('rect', { x: 68, y: 274, width: 562, height: 192, rx: 12, fill: '#fff', stroke: C.b, 'stroke-width': 2 }, S.s3Train);
    T(S.s3Train, 86, 300, '2. 学習時：2 段階学習で Transformer 推論を削減', { 'font-size': 15, 'font-weight': 650, fill: C.b });

    el('rect', { x: 86, y: 318, width: 238, height: 84, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, S.s3Train);
    T(S.s3Train, 205, 344, 'Phase 1：埋め込み層学習', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.s3Train, 205, 368, '片側セッション + 補助層 f̃_u', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(S.s3Train, 205, 391, 'N₁|D| / |S| 回', { 'font-size': 14, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });

    el('line', { x1: 324, y1: 360, x2: 366, y2: 360, stroke: C.b, 'stroke-width': 2.2, 'marker-end': 'url(#arrB)' }, S.s3Train);

    el('rect', { x: 374, y: 318, width: 238, height: 84, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, S.s3Train);
    T(S.s3Train, 493, 344, 'Phase 2：予測層学習', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.s3Train, 493, 368, 'f_u, f_s 凍結・両側セッション', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(S.s3Train, 493, 391, '事前抽出 2|D| / |S| 回', { 'font-size': 14, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });

    S.s3Badge = el('g', {}, g3);
    el('rect', { x: 158, y: 416, width: 380, height: 38, rx: 9, fill: C.b }, S.s3Badge);
    T(S.s3Badge, 348, 441, 'N=N₁=10, |S|=128 で推論回数を 213 倍削減', { 'font-size': 15, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' });

    S.p3 = panel(g3, PX, 122, '設計のポイント', C.b, [
      ['非同期更新', 15, C.b, 650],
      ['推論時はメモリ参照のみ', 14, C.muted],
      null,
      ['独立線形射影 + 指数変換', 15, C.b, 650],
      ['類似ユーザーの過大評価を防ぎ', 14, C.muted],
      ['ロングテール分布に適合', 14, C.muted],
      null,
      ['2 段階学習', 15, C.b, 650],
      ['削減倍率 2N|S|/(N₁+2)', 14, C.ink, 600]
    ]);
    T(g3, 940, 520, '模式図（論文 Section III・Table I）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Real Azar online results (Table V latency + Table II lift) =====
    var g4 = S.g[3];
    T(g4, 68, 56, 'Azar 本番での検証：応答遅延の削減とスイッチバック実験の改善', { 'font-size': 16, 'font-weight': 650, fill: C.ink });

    // Top half: Latency bars (0..300ms -> x=210..610, scale 400/300 = 1.333)
    T(g4, 68, 92, '① オンライン応答遅延（論文 Table V、低いほど良い）', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    var lx0 = 216, lscale = 380 / 300;
    el('line', { x1: lx0, x2: lx0, y1: 106, y2: 244, stroke: C.ink, 'stroke-width': 1.4 }, g4);
    [100, 200, 300].forEach(function (v) {
      var xx = lx0 + v * lscale;
      el('line', { x1: xx, x2: xx, y1: 106, y2: 244, stroke: C.hair, 'stroke-dasharray': '4 4' }, g4);
    });

    var latRows = [
      { label: '90p 同期実装', val: 236, txt: '236ms', col: C.a, y: 112 },
      { label: '90p CUPID',   val: 48,  txt: '48ms (−79.7%)', col: C.b, y: 144 },
      { label: '99p 同期実装', val: 290, txt: '290ms', col: C.a, y: 182 },
      { label: '99p CUPID',   val: 70,  txt: '70ms (−75.9%)', col: C.b, y: 214 }
    ];
    S.latBars = latRows.map(function (r, i) {
      T(g4, lx0 - 12, r.y + 18, r.label, { 'font-size': 14, 'font-weight': i % 2 === 1 ? 650 : 400, fill: C.ink, 'text-anchor': 'end' });
      var w = r.val * lscale;
      var rect = el('rect', { x: lx0, y: r.y + 2, width: 0, height: 22, rx: 4, fill: r.col }, g4);
      var lab = T(g4, lx0 + w + 8, r.y + 18, r.txt, { 'font-size': 14, 'font-weight': 650, fill: r.col });
      lab.setAttribute('opacity', 0);
      return { rect: rect, lab: lab, w: w, t0: 24.4 + i * 0.45 };
    });

    // Bottom half: Switchback online lift vs Wide&Deep (Table II)
    T(g4, 68, 286, '② 本番スイッチバック実験：Wide&Deep 比の相対変化（論文 Table II）', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    var bx0 = 310, bscale = 20; // +1% -> 20px, -1% -> -20px; range -5%..+14% -> 210..590
    el('line', { x1: bx0, x2: bx0, y1: 304, y2: 472, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    [-4, 0, 6, 12].forEach(function (v) {
      var xx = bx0 + v * bscale;
      if (v !== 0) el('line', { x1: xx, x2: xx, y1: 304, y2: 472, stroke: C.hair, 'stroke-dasharray': '4 4' }, g4);
      T(g4, xx, 492, (v > 0 ? '+' : '') + v + '%', { 'font-size': 14, fill: v === 0 ? C.ink : C.muted, 'text-anchor': 'middle' });
    });

    var liftRows = [
      { label: '全ユーザー 平均通話時間', val: 6.8,  txt: '+6.8%',  y: 312 },
      { label: '新規ユーザー 平均通話時間', val: 5.9, txt: '+5.9%', y: 350 },
      { label: '全ユーザー 長時間マッチ比率', val: 12.6, txt: '+12.6%', y: 388 },
      { label: '全ユーザー 短時間マッチ比率', val: -2.4, txt: '−2.4%（改善）', y: 426 }
    ];
    S.liftBars = liftRows.map(function (r, i) {
      T(g4, 214, r.y + 18, r.label, { 'font-size': 14, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: bx0, y: r.y + 2, width: 0, height: 22, rx: 4, fill: C.b }, g4);
      var targetX = bx0 + r.val * bscale;
      var labX = r.val >= 0 ? targetX + 8 : bx0 + 8;
      var lab = T(g4, labX, r.y + 18, r.txt, { 'font-size': 14, 'font-weight': 650, fill: C.b });
      lab.setAttribute('opacity', 0);
      return { rect: rect, lab: lab, val: r.val, t0: 26.4 + i * 0.45 };
    });

    S.p4 = panel(g4, PX, 126, 'Azar 実運用の成果', C.b, [
      ['低遅延を達成', 15, C.b, 650],
      ['90p: 236ms → 48ms', 14, C.ink],
      ['99p: 290ms → 70ms', 14, C.ink],
      null,
      ['コールドスタートも改善', 15, C.b, 650],
      ['新規通話時間 +5.9%', 14, C.ink],
      ['新規長時間比率 +9.7%', 14, C.ink],
      ['新規短時間比率 −4.1%', 14, C.ink],
      null,
      ['16 秒の更新遅延でも', 14, C.muted],
      ['Wide&Deep-S を上回る', 14, C.muted]
    ]);
    T(g4, 940, 520, '論文 Table II・Table V の数値から作図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: Title card =====
    var g5 = S.g[4];
    var cards = [
      ['オンライン応答遅延（90p / 99p）', '−79.7% / −75.9%（48ms / 70ms）'],
      ['本番平均通話時間（全体 / 新規）', '+6.8% / +5.9%（vs Wide&Deep）']
    ];
    cards.forEach(function (c, i) {
      var cx = 90 + i * 400;
      el('rect', { x: cx, y: 40, width: 380, height: 74, rx: 12, fill: C.bsoft }, g5);
      T(g5, cx + 190, 68, c[0], { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
      T(g5, cx + 190, 97, c[1], { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    T(g5, 480, 168, 'ICDM 2024 WORKSHOP (DMU2)  ·  ARXIV:2410.18087', { 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 1.8 });
    T(g5, 480, 214, 'CUPID: A Real-Time Session-Based', { 'font-size': 27, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g5, 480, 250, 'Reciprocal Recommendation System for a', { 'font-size': 27, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g5, 480, 286, 'One-on-One Social Discovery Platform', { 'font-size': 27, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g5, 480, 334, 'リアルタイム 1 対 1 ソーシャルディスカバリーのためのセッションベース相互推薦', { 'font-size': 17, fill: C.muted, 'text-anchor': 'middle' });
    T(g5, 480, 384, 'Beomsu Kim*, Sangbum Kim*, Minchan Kim*, et al. (Hyperconnect / Sogang Univ.)', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    T(g5, 480, 422, 'arxiv.org/abs/2410.18087', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g5, 480, 512, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });

    // Scene 1
    var k1 = seg(t, 1.0, 3.8);
    S.s1BarFill.setAttribute('width', (566 * k1).toFixed(1));
    S.s1Badge.setAttribute('opacity', seg(t, 3.2, 4.0));
    S.p1.setAttribute('opacity', seg(t, 2.0, 2.8));

    // Scene 2
    S.s2Cost.setAttribute('opacity', seg(t, 9.2, 10.4));
    S.p2.setAttribute('opacity', seg(t, 10.2, 11.0));

    // Scene 3
    S.s3Async.setAttribute('opacity', seg(t, 16.5, 17.5));
    S.s3Train.setAttribute('opacity', seg(t, 18.0, 19.0));
    S.s3Badge.setAttribute('opacity', seg(t, 19.6, 20.4));
    S.p3.setAttribute('opacity', seg(t, 17.5, 18.5));

    // Scene 4
    S.latBars.forEach(function (b) {
      var k = seg(t, b.t0, b.t0 + 0.6);
      b.rect.setAttribute('width', (b.w * k).toFixed(1));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.35, b.t0 + 0.75));
    });
    var bx0 = 310, bscale = 20;
    S.liftBars.forEach(function (b) {
      var k = seg(t, b.t0, b.t0 + 0.6);
      var dx = b.val * bscale * k;
      if (dx >= 0) {
        b.rect.setAttribute('x', bx0);
        b.rect.setAttribute('width', dx.toFixed(1));
      } else {
        b.rect.setAttribute('x', (bx0 + dx).toFixed(1));
        b.rect.setAttribute('width', (-dx).toFixed(1));
      }
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.35, b.t0 + 0.75));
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
