// =====================================================================
// teaser-scenes.js — S. Farabi, D. Marti Pinto, W. Lu, M. Ramos-Maqueda,
// S. Das, A. Deeb, A. Sautmann,
// SMaRT: Online Reusable Resource Assignment and an Application to Mediation
// in the Kenyan Judiciary (IJCAI 2026 / arXiv:2602.18431), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: Kenyan CAM setting & greedy overload on shared mediator (模式図, Fig 2).
// Scene 2: Why existing BwK / online matching / MDP fail (Sec 1-2).
// Scene 3: SMaRT mechanism — VA Bayesian belief + shadow-case convex QP with tunable λ (模式図, Sec 3).
// Scene 4: Real-data warm-start results from Table 5 (30,633 cases, ~2,100 mediators).
// Scene 5: Takeaway badges + title card.
// Colours: orange = greedy / manual overload, baseline algorithms (Greedy*, TS*);
//          blue   = SMaRT framework, Bayesian VA + shadow-case QP, SMaRT(S) results.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: 'ケニア司法の調停では、認定範囲が重なる2,100人超の調停者へ案件を即時に割り当てる必要があり、<span class="A">近視眼的な割当は共有調停者を過負荷にする</span>。', en: '' },
    { ja: '未知の質・確率的に回復する容量・超過を許す緩い制約が重なるため、<span class="A">既存のバンディットやオンライン配分手法はそのまま使えない</span>。', en: '' },
    { ja: 'SMaRT は付加価値のベイズ推定と仮想案件を含む凸二次計画を組み合わせ、<span class="B">二乗罰則 λ で共有調停者の温存と過負荷を制御する</span>。', en: '' },
    { ja: '30,633件の実データに基づく実験（過去6年データで初期化）で、探索を組み込んだ <span class="B">SMaRT(S) が合意率 0.495 を記録し基準手法を上回った</span>。', en: '' },
    { ja: '未知の質の学習と緩い容量制約を実規模の凸二次計画で結びつけ、1年間の現場 RCT へ進む。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 680;
  var ASOFT = '#FCEBDF';
  function op(node, v) { node.setAttribute('opacity', v.toFixed(3)); }

  // ---------- Scene 4 data (Table 5 right panel: warm start from 6 years of real data) ----------
  var S4_ROWS = [
    { name: 'Greedy*', ar: 0.473, ocdm: 0.38, gini: '63.1%', col: C.a, bg: ASOFT, bold: false },
    { name: 'SMaRT(E) λ=0.01', ar: 0.448, ocdm: 37.22, gini: '74.0%', col: C.a, bg: ASOFT, bold: false },
    { name: 'TS*', ar: 0.489, ocdm: 0.31, gini: '50.8%', col: C.a, bg: '#F2F4F7', bold: false },
    { name: 'SMaRT(S) λ=0.01', ar: 0.495, ocdm: 9.31, gini: '52.3%', col: C.b, bg: C.b, bold: true },
    { name: 'SMaRT(S) λ=0.05', ar: 0.492, ocdm: 3.17, gini: '49.1%', col: C.b, bg: C.b, bold: true },
    { name: 'SMaRT(S) λ=0.50', ar: 0.489, ocdm: 0.29, gini: '47.3%', col: C.b, bg: C.bsoft, bold: true }
  ];
  var B4 = { x0: 215, x1: 550, vMin: 0.43, vMax: 0.51, y0: 142, rh: 56, bh: 28 };
  function bx4(v) { return B4.x0 + (v - B4.vMin) / (B4.vMax - B4.vMin) * (B4.x1 - B4.x0); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: Greedy overload on shared mediator (schematic from Fig 2) =====
    var g1 = S.g[0];
    t2(g1, 60, 78, '共有調停者への近視眼的な割当（模式図、論文 Figure 2）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });

    // Cell boxes
    el('rect', { x: 60, y: 112, width: 255, height: 155, rx: 12, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.5 }, g1);
    t2(g1, 78, 140, 'Cell A（認定：Med 1・Med 2）', '', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    el('rect', { x: 345, y: 112, width: 255, height: 155, rx: 12, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.5 }, g1);
    t2(g1, 363, 140, 'Cell B（認定：Med 1 のみ）', '', { 'font-size': 15, 'font-weight': 700, fill: C.ink });

    // Case pills arriving
    S.s1c1 = el('g', {}, g1);
    el('rect', { x: 112, y: 162, width: 150, height: 38, rx: 8, fill: ASOFT, stroke: C.a, 'stroke-width': 1.6 }, S.s1c1);
    t2(S.s1c1, 187, 186, 'Case 1 が到着', '', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });

    S.s1c2 = el('g', {}, g1);
    el('rect', { x: 397, y: 162, width: 150, height: 38, rx: 8, fill: ASOFT, stroke: C.a, 'stroke-width': 1.6 }, S.s1c2);
    t2(S.s1c2, 472, 186, 'Case 2 が到着', '', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });

    // Mediators row
    el('rect', { x: 60, y: 318, width: 255, height: 146, rx: 12, fill: '#FFFFFF', stroke: C.ink, 'stroke-width': 1.8 }, g1);
    t2(g1, 78, 348, 'Med 1（VA = +0.10、共有）', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink });
    t2(g1, 78, 374, '目安容量：3 件', '', { 'font-size': 14, fill: C.muted });

    el('rect', { x: 345, y: 318, width: 255, height: 146, rx: 12, fill: '#FFFFFF', stroke: C.hair, 'stroke-width': 1.5 }, g1);
    t2(g1, 363, 348, 'Med 2（VA = +0.05、Cell A）', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink });
    t2(g1, 363, 374, '目安容量：3 件（現在 1 件）', '', { 'font-size': 14, fill: C.muted });

    // Load slots for Med 1 (4 slots, 4th is overload)
    S.s1m1slots = [0, 1, 2, 3].map(function (k) {
      var x = 78 + k * 54;
      var over = k === 3;
      return el('rect', { x: x, y: 394, width: 46, height: 34, rx: 6, fill: k < 2 ? C.gray : (over ? C.a : C.ink), stroke: over ? C.a : C.ink, 'stroke-width': 1.4 }, g1);
    });
    t2(g1, 101, 416, '1', '', { 'font-size': 14, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    t2(g1, 155, 416, '2', '', { 'font-size': 14, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    S.s1s3t = t2(g1, 209, 416, '3', '', { 'font-size': 14, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });
    S.s1s4t = t2(g1, 263, 416, '4!', '', { 'font-size': 14, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });
    S.s1over = t2(g1, 263, 450, '過負荷', '', { 'font-size': 14, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });

    // Load slots for Med 2 (1 filled, 2 empty)
    [0, 1, 2].forEach(function (k) {
      var x = 363 + k * 54;
      el('rect', { x: x, y: 394, width: 46, height: 34, rx: 6, fill: k === 0 ? C.gray : '#F8FAFC', stroke: C.gray, 'stroke-width': 1.4 }, g1);
    });
    t2(g1, 386, 416, '1', '', { 'font-size': 14, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });

    // Greedy arrows from Case 1 and Case 2 to Med 1
    S.s1arr1 = el('line', { x1: 187, y1: 204, x2: 187, y2: 314, stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '6 4' }, g1);
    S.s1arr2 = el('line', { x1: 472, y1: 204, x2: 248, y2: 314, stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '6 4' }, g1);
    S.s1g1 = el('g', {}, g1);
    el('rect', { x: 74, y: 277, width: 226, height: 24, rx: 4, fill: '#FFFFFF', opacity: 0.94 }, S.s1g1);
    t2(S.s1g1, 187, 294, 'Greedy：VA 最大の Med 1 へ', '', { 'font-size': 14, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    S.s1g2 = t2(g1, 462, 294, '他候補なし → Med 1 へ', '', { 'font-size': 14, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });

    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 140, 'ケニア司法の調停', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 178, '調停者：約 2,100 人', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 206, '裁判所：87 か所', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 234, '案件種別：13 種別', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 272, '到着案件は待たせず割当。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 300, '目安容量は 1 人 3 件。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 348, '近視眼的に選ぶと', '', { 'font-size': 16.5, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 376, '共有調停者が過負荷になる', '', { 'font-size': 16.5, 'font-weight': 700, fill: C.a });
    t2(g1, 940, 518, '模式図（論文 3.1・3.3 節、Figure 2）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: Why existing methods fail =====
    var g2 = S.g[1];
    t2(g2, 60, 78, '既存手法がそのまま適用できない 3 つの構造（論文 1〜2 節）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var cards2 = [
      { y: 116, tag: '1. 未知の質と履歴の偏り', existing: '固定報酬・一様探索', gap: '調停者の VA は 1 SD = 13.36pt 差。新人の探索が必要' },
      { y: 236, tag: '2. 確率的に回復する緩い容量制約', existing: 'BwK（厳格な総予算）', gap: '案件終了で容量が戻り、即時割当のため一時超過を許す' },
      { y: 356, tag: '3. 重複する認定と 2,100 人規模', existing: 'OM-RR-PA / MDP', gap: '割当延期不可・確率的所要時間・状態空間の爆発' }
    ];
    S.s2c = cards2.map(function (cd) {
      var g = el('g', {}, g2);
      el('rect', { x: 60, y: cd.y, width: 575, height: 102, rx: 12, fill: '#FFFFFF', stroke: C.a, 'stroke-width': 1.8 }, g);
      el('rect', { x: 60, y: cd.y, width: 10, height: 102, rx: 4, fill: C.a }, g);
      t2(g, 86, cd.y + 30, cd.tag, '', { 'font-size': 16.5, 'font-weight': 700, fill: C.ink });
      t2(g, 86, cd.y + 58, '既存：' + cd.existing, '', { 'font-size': 14.5, 'font-weight': 600, fill: C.a });
      t2(g, 86, cd.y + 84, '現実：' + cd.gap, '', { 'font-size': 14.5, fill: C.ink });
      return g;
    });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 140, '解決すべき課題', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.a });
    t2(p2, PX, 182, '3 つの要件を同時に満たす', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 208, '手法が必要。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 256, '・未知の質の学習', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.ink });
    t2(p2, PX, 286, '・緩い容量制約の制御', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.ink });
    t2(p2, PX, 316, '・2,100 人規模での即時計算', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.ink });
    t2(p2, PX, 372, '手作業はラウンドロビンと', '', { 'font-size': 15, fill: C.muted });
    t2(p2, PX, 398, '大差ない合意率にとどまる', '', { 'font-size': 15, fill: C.muted });
    t2(g2, 940, 518, '論文 1 節・2 節・3.2 節', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: SMaRT mechanism with sweeping λ =====
    var g3 = S.g[2];
    t2(g3, 60, 78, 'SMaRT：ベイズ VA 推定＋仮想案件入り凸二次計画（模式図）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });

    // Top pipeline boxes
    var steps3 = [
      { x: 60, w: 170, h1: '① VA 信念', h2: 'N(μⱼ, σⱼ²)', h3: '毎週再較正' },
      { x: 256, w: 170, h1: '② 仮想案件', h2: 'V_sh を標本化', h3: '時間幅 T=10' },
      { x: 452, w: 180, h1: '③ 凸二次計画', h2: 'Σx(μ+p) − λΣξ²', h3: '中央値 0.25 秒' }
    ];
    S.s3steps = steps3.map(function (st, i) {
      var g = el('g', {}, g3);
      el('rect', { x: st.x, y: 108, width: st.w, height: 96, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, g);
      t2(g, st.x + st.w / 2, 136, st.h1, '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
      t2(g, st.x + st.w / 2, 163, st.h2, '', { 'font-size': 14.5, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      t2(g, st.x + st.w / 2, 188, st.h3, '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      if (i < 2) el('line', { x1: st.x + st.w + 4, y1: 156, x2: st.x + st.w + 22, y2: 156, stroke: C.b, 'stroke-width': 2.2 }, g);
      return g;
    });

    // Interactive-style λ sweep panel
    el('rect', { x: 60, y: 230, width: 572, height: 244, rx: 14, fill: '#FFFFFF', stroke: C.hair, 'stroke-width': 1.6 }, g3);
    t2(g3, 82, 260, '罰則 λ を大きくすると過負荷を抑え、共有調停者を温存する', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink });

    // Slider bar for λ
    el('line', { x1: 86, y1: 296, x2: 590, y2: 296, stroke: C.hair, 'stroke-width': 6, 'stroke-linecap': 'round' }, g3);
    S.s3fill = el('line', { x1: 86, y1: 296, x2: 86, y2: 296, stroke: C.b, 'stroke-width': 6, 'stroke-linecap': 'round' }, g3);
    S.s3knob = el('circle', { cx: 86, cy: 296, r: 10, fill: C.b, stroke: '#FFFFFF', 'stroke-width': 2.5 }, g3);
    t2(g3, 86, 322, 'λ = 0.01（合意率重視）', '', { 'font-size': 14, fill: C.muted });
    t2(g3, 590, 322, 'λ = 0.50（過負荷抑制）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // Animated trade-off bars (real Table 4 values: SMaRT(GS) λ=0.01 → 0.50)
    t2(g3, 86, 368, '合意率（Table 4）', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.ink });
    el('rect', { x: 245, y: 348, width: 280, height: 26, rx: 5, fill: '#F2F4F7' }, g3);
    S.s3barAR = el('rect', { x: 245, y: 348, width: 220, height: 26, rx: 5, fill: C.b }, g3);
    S.s3txtAR = el('text', { x: 536, y: 367, 'font-size': 15.5, 'font-weight': 700, fill: C.b }, g3);

    t2(g3, 86, 412, 'OCDM（過負荷）', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.ink });
    el('rect', { x: 245, y: 392, width: 280, height: 26, rx: 5, fill: '#F2F4F7' }, g3);
    S.s3barOC = el('rect', { x: 245, y: 392, width: 220, height: 26, rx: 5, fill: C.a }, g3);
    S.s3txtOC = el('text', { x: 536, y: 411, 'font-size': 15.5, 'font-weight': 700, fill: C.a }, g3);

    t2(g3, 86, 456, '負荷ジニ係数', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.ink });
    el('rect', { x: 245, y: 436, width: 280, height: 26, rx: 5, fill: '#F2F4F7' }, g3);
    S.s3barGN = el('rect', { x: 245, y: 436, width: 220, height: 26, rx: 5, fill: '#5B6676' }, g3);
    S.s3txtGN = el('text', { x: 536, y: 455, 'font-size': 15.5, 'font-weight': 700, fill: C.ink }, g3);

    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 140, 'SMaRT の仕組み', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 178, '二乗罰則 λΣξᵤ² で', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 204, '特定の人への集中を防ぐ。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 246, '仮想案件への割当が', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    t2(p3, PX, 272, '共有調停者の「温存」になる。', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    t2(p3, PX, 320, '学習ありの 2 変種：', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 348, '・SMaRT(E)：平均信念', '', { 'font-size': 15, fill: C.muted });
    t2(p3, PX, 374, '・SMaRT(S)：標本抽出', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(g3, 940, 518, '論文 3.2〜3.4 節、Table 4（SMaRT(GS) の実測値）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Real data warm-start results (Table 5 right panel) =====
    var g4 = S.g[3];
    t2(g4, 60, 78, '実データ実験（過去 6 年で初期化）：合意率と OCDM（論文 Table 5）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var leg4 = [['基準手法・SMaRT(E)', ASOFT, C.a], ['SMaRT(S)（探索あり）', C.b, C.b]];
    leg4.forEach(function (L, k) {
      var x = 60 + k * 210;
      el('rect', { x: x, y: 100, width: 16, height: 16, rx: 3, fill: L[1], stroke: L[2], 'stroke-width': 1.4 }, g4);
      t2(g4, x + 22, 113, L[0], '', { 'font-size': 14, fill: C.ink });
    });

    [0.44, 0.46, 0.48, 0.50].forEach(function (v) {
      el('line', { x1: bx4(v), x2: bx4(v), y1: B4.y0 - 4, y2: B4.y0 + S4_ROWS.length * B4.rh - 14, stroke: '#E5E9F0', 'stroke-width': 1.2 }, g4);
      t2(g4, bx4(v), B4.y0 + S4_ROWS.length * B4.rh + 6, v.toFixed(2), '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: B4.x0, x2: B4.x0, y1: B4.y0 - 4, y2: B4.y0 + S4_ROWS.length * B4.rh - 14, stroke: C.ink, 'stroke-width': 1.4 }, g4);

    S.s4 = S4_ROWS.map(function (row, k) {
      var y = B4.y0 + k * B4.rh;
      t2(g4, 60, y + 20, row.name, '', { 'font-size': 15, 'font-weight': row.bold ? 700 : 500, fill: row.bold ? C.b : C.ink });
      var r = el('rect', { x: B4.x0, y: y + 2, width: 0, height: B4.bh, rx: 4, fill: row.bg, stroke: row.col, 'stroke-width': 1.5 }, g4);
      var lab = t2(g4, bx4(row.ar) + 8, y + 21, row.ar.toFixed(3) + '（OCDM ' + row.ocdm.toFixed(2) + '）', '', { 'font-size': 14, 'font-weight': row.bold ? 700 : 500, fill: row.bold ? C.b : C.ink });
      return { r: r, lab: lab, w: bx4(row.ar) - B4.x0 };
    });

    var p4 = S.p4 = el('g', {}, g4);
    el('rect', { x: PX, y: 112, width: 264, height: 186, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, p4);
    t2(p4, PX + 16, 142, 'SMaRT(S) の強み', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 174, 'λ = 0.01：合意率 0.495', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 200, '（Greedy* 0.473 を大きく超える）', '', { 'font-size': 14, fill: C.ink });
    t2(p4, PX + 16, 236, 'λ = 0.50：合意率 0.489', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 262, 'OCDM 0.29・ジニ 47.3%', '', { 'font-size': 14.5, fill: C.ink });
    t2(p4, PX + 16, 286, '（TS* 0.31・50.8% より改善）', '', { 'font-size': 14, fill: C.muted });

    el('rect', { x: PX, y: 314, width: 264, height: 112, rx: 12, fill: ASOFT, stroke: C.a, 'stroke-width': 1.4 }, p4);
    t2(p4, PX + 16, 344, 'SMaRT(E) が落ち込む理由', '', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    t2(p4, PX + 16, 372, '経験者の推定が狭く、', '', { 'font-size': 14.5, fill: C.ink });
    t2(p4, PX + 16, 396, '有望な新人を探索できない。', '', { 'font-size': 14.5, fill: C.ink });
    t2(g4, 940, 518, '論文 Table 5（30,633 件・約 2,100 人・128 試行平均）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: Takeaway + title card =====
    var g5 = S.g[4];
    var badges = [
      { y: 50, title: '未知の質を学びつつ緩い容量制約を制御する SMaRT', desc: '付加価値モデルのベイズ推定（週次再較正）と仮想案件入り凸二次計画を統合（3 節）。' },
      { y: 134, title: '約 2,100 人規模で 1 件あたり中央値 0.25 秒の即時計算', desc: '単一の罰則 λ で合意率・過負荷（OCDM）・公平性（ジニ係数）を調整できる（4.3・6.2 節）。' },
      { y: 218, title: '履歴に偏りがある実運用条件では SMaRT(S) が最良', desc: '過去 6 年データ初期化で Greedy*・TS* を上回り、ケニア司法での 1 年間 RCT へ進む（4.3・5 節）。' }
    ];
    S.s5b = badges.map(function (b) {
      var bg = el('g', {}, g5);
      el('rect', { x: 60, y: b.y, width: 840, height: 70, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, bg);
      t2(bg, 82, b.y + 29, b.title, '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
      t2(bg, 82, b.y + 55, b.desc, '', { 'font-size': 14.5, fill: C.ink });
      return bg;
    });
    S.s5card = el('g', {}, g5);
    el('rect', { x: 60, y: 314, width: 840, height: 178, rx: 14, fill: '#16202E' }, S.s5card);
    t2(S.s5card, 88, 348, 'IJCAI 2026 · AI and Social Good · arXiv:2602.18431', '', { 'font-size': 14, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 382, 'SMaRT: Online Reusable Resource Assignment', '', { 'font-size': 21, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 410, 'and an Application to Mediation in the Kenyan Judiciary', '', { 'font-size': 21, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 444, 'Shafkat Farabi, Didac Marti Pinto, Wei Lu, Manuel Ramos-Maqueda, Sanmay Das, Antoine Deeb, Anja Sautmann', '', { 'font-size': 14, fill: '#E2E8F0' });
    t2(S.s5card, 88, 472, 'https://doi.org/10.24963/ijcai.2026/794  |  https://arxiv.org/abs/2602.18431', '', { 'font-size': 14, fill: '#94A3B8' });

    return S;
  }

  // Exact Table 4 points for Scene 3 λ sweep
  var T4_SWEEP = [
    { ar: 0.617, ocdm: 52.68, gini: 87.3 },
    { ar: 0.605, ocdm: 33.22, gini: 83.8 },
    { ar: 0.596, ocdm: 24.30, gini: 81.8 },
    { ar: 0.590, ocdm: 15.96, gini: 79.8 },
    { ar: 0.584, ocdm: 8.82, gini: 77.9 },
    { ar: 0.574, ocdm: 0.94, gini: 74.7 }
  ];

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
      op(S.s1c1, seg(t, 0.6, 1.2));
      op(S.s1arr1, seg(t, 1.5, 2.2));
      op(S.s1g1, seg(t, 1.6, 2.2));
      op(S.s1m1slots[2], seg(t, 2.0, 2.5));
      op(S.s1s3t, seg(t, 2.0, 2.5));
      op(S.s1c2, seg(t, 3.0, 3.6));
      op(S.s1arr2, seg(t, 3.8, 4.5));
      op(S.s1g2, seg(t, 4.0, 4.6));
      op(S.s1m1slots[3], seg(t, 4.5, 5.1));
      op(S.s1s4t, seg(t, 4.5, 5.1));
      op(S.s1over, seg(t, 4.9, 5.5));
      op(S.p1, seg(t, 0.8, 1.6));
    }

    // Scene 2
    if (a2 > 0.002) {
      S.s2c.forEach(function (g, i) { op(g, seg(t, 8.6 + i * 1.2, 9.4 + i * 1.2)); });
      op(S.p2, seg(t, 9.0, 9.8));
    }

    // Scene 3
    if (a3 > 0.002) {
      S.s3steps.forEach(function (g, i) { op(g, seg(t, 16.4 + i * 0.6, 17.0 + i * 0.6)); });
      var k = seg(t, 18.2, 22.8);
      var kx = 86 + (590 - 86) * k;
      S.s3fill.setAttribute('x2', kx.toFixed(1));
      S.s3knob.setAttribute('cx', kx.toFixed(1));
      var idx = Math.min(T4_SWEEP.length - 1, Math.floor(k * T4_SWEEP.length));
      var pt = T4_SWEEP[idx];
      var wAR = (pt.ar - 0.50) / 0.16 * 280;
      var wOC = pt.ocdm / 55 * 280;
      var wGN = pt.gini / 100 * 280;
      S.s3barAR.setAttribute('width', Math.max(8, wAR).toFixed(1));
      S.s3txtAR.textContent = pt.ar.toFixed(3);
      S.s3barOC.setAttribute('width', Math.max(6, wOC).toFixed(1));
      S.s3txtOC.textContent = pt.ocdm.toFixed(2);
      S.s3barGN.setAttribute('width', Math.max(8, wGN).toFixed(1));
      S.s3txtGN.textContent = pt.gini.toFixed(1) + '%';
      op(S.p3, seg(t, 17.0, 17.8));
    }

    // Scene 4
    if (a4 > 0.002) {
      S.s4.forEach(function (b, k) {
        var kk = seg(t, 24.5 + k * 0.55, 25.4 + k * 0.55);
        b.r.setAttribute('width', (b.w * kk).toFixed(1));
        op(b.lab, seg(t, 25.1 + k * 0.55, 25.6 + k * 0.55));
      });
      op(S.p4, seg(t, 28.0, 28.8));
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
