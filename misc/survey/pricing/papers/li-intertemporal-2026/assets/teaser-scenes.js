// =====================================================================
// teaser-scenes.js — Li, Rusmevichientong & Topaloglu, Inter-Temporal
// Price Constraints in Dynamic Pricing: Performance Guarantees Under
// Price Monotonicity and Promotion Fatigue (arXiv:2609.28451).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–3 are schematics (labelled 模式図). Scene 4 displays exact
// 15-instance averages from Table 1 (synthetic) and Table 2 (hotel).
// Scene 5 summarises Theorems 5.1, 6.1, and Sec. 8 unification with the title card.
// Colours: orange = period-wise independent fluid randomization (constraint
//                   violation), worst-case 1/2 fluid gap, UCP / CAP;
//          blue   = constraint-preserving path sampling, <=2-path reduction,
//                   fixed-path approximate policies (AP1 / APT / EP1 / EPT).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '流体近似解から<span class="A">各期ごとに独立に価格を乱択</span>すると、価格単調性や販促疲労の制約を破ってしまう。', en: '' },
    { ja: '流体近似は制約を分布・期待値のみで課すため、<span class="A">最悪例では流体上界の 1/2 が最適方策でも限界</span>となる。', en: '' },
    { ja: '<span class="B">共通乱数による経路抽出と高々2経路への端点縮約</span>により、1本の固定価格経路と販売可否制御で制約を厳守する。', en: '' },
    { ja: '航空ネットワーク合成データで <span class="B">93.42%</span>、都市ホテル実データで <span class="B">97.55%</span> と、提案方策 AP1 は流体上界に近い収益を得た。', en: '' },
    { ja: '定数倍・大容量 <span class="B">1/2 保証</span>と<span class="B">事後漸近最適保証</span>を証明し、整数端点多面体により一般の期間横断制約へ統一した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 626;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sub(b, s) { return m(b) + '<tspan baseline-shift="sub" font-size="11">' + s + '</tspan>'; }
  function sup(s, sz) { return '<tspan baseline-shift="super" font-size="' + (sz || 15) + '">' + s + '</tspan>'; }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: Independent randomization violates constraints =====
    var g1 = S.g[0];
    // Top diagram: Price monotonicity violation
    el('rect', { x: 76, y: 108, width: 510, height: 185, rx: 12, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.4 }, g1);
    T(g1, 96, 136, '価格単調性（各期独立に乱択した価格列の例）', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });
    el('line', { x1: 112, y1: 266, x2: 552, y2: 266, stroke: C.ink, 'stroke-width': 1.4 }, g1);
    el('line', { x1: 112, y1: 266, x2: 112, y2: 156, stroke: C.ink, 'stroke-width': 1.4 }, g1);
    T(g1, 102, 166, '価格', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    T(g1, 552, 286, '時点 t', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });

    var pts1 = [
      { x: 155, y: 236, lab: 't=1' },
      { x: 240, y: 184, lab: 't=2' },
      { x: 325, y: 230, lab: 't=3', bad: true },
      { x: 410, y: 196, lab: 't=4' },
      { x: 495, y: 168, lab: 't=5' }
    ];
    S.s1Segs = [];
    for (var i = 0; i < pts1.length - 1; i++) {
      var isDrop = pts1[i + 1].y > pts1[i].y;
      var ln = el('line', {
        x1: pts1[i].x, y1: pts1[i].y, x2: pts1[i + 1].x, y2: pts1[i + 1].y,
        stroke: isDrop ? C.a : C.muted, 'stroke-width': isDrop ? 3.5 : 2.2,
        'stroke-dasharray': isDrop ? '6 3' : '', opacity: 0
      }, g1);
      S.s1Segs.push(ln);
    }
    S.s1Dots = pts1.map(function (p) {
      var c = el('circle', { cx: p.x, cy: p.y, r: 7, fill: p.bad ? C.a : C.ink, stroke: '#fff', 'stroke-width': 2, opacity: 0 }, g1);
      T(g1, p.x, 283, p.lab, { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'middle' });
      return c;
    });
    var v1Tag = at(2.8, el('g', {}, g1));
    el('rect', { x: 256, y: 158, width: 122, height: 26, rx: 6, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.4 }, v1Tag);
    T(v1Tag, 317, 176, '値下げ違反！', { 'font-size': 13.5, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });

    // Bottom diagram: Promotion fatigue violation
    el('rect', { x: 76, y: 312, width: 510, height: 148, rx: 12, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.4 }, g1);
    T(g1, 96, 340, '販促疲労（連続 K = 3 期で値引きは高々 1 回）', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });
    var pfCols = ['R', 'D', 'R', 'D', 'R', 'R'];
    S.s1Pf = [];
    pfCols.forEach(function (st, idx) {
      var bx = 104 + idx * 76;
      var isD = st === 'D';
      var r = el('rect', { x: bx, y: 360, width: 64, height: 42, rx: 7, fill: isD ? '#FCEBDF' : '#fff', stroke: isD ? C.a : C.hair, 'stroke-width': isD ? 2 : 1.3, opacity: 0 }, g1);
      var tx = T(g1, bx + 32, 386, isD ? '値引き' : '通常', { 'font-size': 13.5, 'font-weight': isD ? 700 : 500, fill: isD ? C.a : C.muted, 'text-anchor': 'middle' });
      T(g1, bx + 32, 420, 't=' + (idx + 1), { 'font-size': 12, fill: C.muted, 'text-anchor': 'middle' });
      S.s1Pf.push({ r: r, tx: tx });
    });
    var v2Tag = at(4.4, el('g', {}, g1));
    el('rect', { x: 174, y: 353, width: 228, height: 56, rx: 9, fill: 'none', stroke: C.a, 'stroke-width': 2.4, 'stroke-dasharray': '6 3' }, v2Tag);
    T(v2Tag, 288, 444, '長さ 3 の窓に値引きが 2 回（違反）', { 'font-size': 13.5, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });

    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 145, '期間横断の価格制約', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 186, '・価格単調性：時間とともに単調増加', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 214, '・販促疲労：連続 K 期で値引き高々1回', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 264, '従来の流体近似の乱択', { 'font-size': 15.5, 'font-weight': 700, fill: C.a });
    T(p1, PX, 296, '各期ごとに独立に価格を引くため', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 322, '制約を満たす価格経路が保てない', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 370, '動的計画法（DP）による厳密解は', { 'font-size': 14.5, fill: C.muted });
    T(p1, PX, 396, '高次元状態で計算困難', { 'font-size': 14.5, fill: C.muted });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: Fluid gap tightness (1/2) =====
    var g2 = S.g[1];
    el('rect', { x: 76, y: 112, width: 510, height: 344, rx: 12, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.4 }, g2);
    T(g2, 98, 144, '最悪反例（5節）：単一資源 容量 C、T = C² 期', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    T(g2, 98, 174, '価格1：r¹ = 1/C（全期 λ = 1） /  価格2：r² = 1（t=1 のみ λ = 1）', { 'font-size': 13.5, fill: C.muted });

    // Comparison bars: OPT = 1 vs Fluid Z_LP* -> 2
    var bx2 = 136, by2 = 408;
    el('line', { x1: 108, y1: by2, x2: 554, y2: by2, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    // Bar OPT
    S.s2BarOpt = el('rect', { x: bx2, y: by2, width: 120, height: 0, rx: 6, fill: C.b, opacity: 0.9 }, g2);
    T(g2, bx2 + 60, by2 + 26, '最適方策 opt', { 'font-size': 14, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    S.s2ValOpt = T(g2, bx2 + 60, by2 - 102, 'opt = 1.0', { 'font-size': 16, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });

    // Bar Fluid
    S.s2BarLp = el('rect', { x: bx2 + 220, y: by2, width: 120, height: 0, rx: 6, fill: C.a, opacity: 0.9 }, g2);
    T(g2, bx2 + 280, by2 + 26, '流体上界 Z*_LP', { 'font-size': 14, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    S.s2ValLp = T(g2, bx2 + 280, by2 - 196, '2C / (C+1) → 2.0', { 'font-size': 16, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });

    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 145, '流体上界に対する限界（5節）', { 'font-size': 16.5, 'font-weight': 700, fill: C.a });
    T(p2, PX, 214, '1 / 2', { 'font-size': 56, 'font-weight': 700, fill: C.a });
    T(p2, PX, 260, 'opt / Z*_LP = (C + 1) / (2C) → 1/2', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    T(p2, PX, 304, '実経路は t=1 で高価格か低価格か', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 330, '一方しか選べず収益は常に 1', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 372, '流体近似は両者を確率混合できるため', { 'font-size': 14.5, fill: C.muted });
    T(p2, PX, 398, '容量 C → ∞ でも比 1/2 がタイトになる', { 'font-size': 14.5, fill: C.muted });
    T(g2, 940, 520, '反例は論文5節・付録 F による', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: Common random number sweep + 2-path reduction =====
    var g3 = S.g[2];
    el('rect', { x: 76, y: 108, width: 510, height: 348, rx: 12, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.4 }, g3);
    T(g3, 96, 138, '共通乱数 Unif による単調経路抽出（4節）', { 'font-size': 15, 'font-weight': 700, fill: C.ink });

    // 4 period stacks of 4 price levels; boundaries shift down monotonically with t
    var stacks = [
      { lab: 't=1', b: [0, 0.42, 0.74, 0.90, 1.0] },
      { lab: 't=2', b: [0, 0.30, 0.62, 0.82, 1.0] },
      { lab: 't=3', b: [0, 0.18, 0.48, 0.72, 1.0] },
      { lab: 't=4', b: [0, 0.08, 0.32, 0.58, 1.0] }
    ];
    var lvCols = ['#E7EEFC', '#C7DBFA', '#93B4F5', '#1D4ED8'];
    var syTop = 164, syBot = 406, syH = syBot - syTop;
    S.s3Stacks = stacks;
    S.s3Cells = [];
    stacks.forEach(function (st, si) {
      var sx = 124 + si * 112;
      T(g3, sx + 38, syBot + 24, st.lab, { 'font-size': 13.5, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
      var colCells = [];
      for (var lv = 0; lv < 4; lv++) {
        var yHi = syBot - st.b[lv + 1] * syH;
        var yLo = syBot - st.b[lv] * syH;
        var rect = el('rect', {
          x: sx, y: yHi.toFixed(1), width: 76, height: Math.max(2, yLo - yHi).toFixed(1),
          fill: lvCols[lv], stroke: '#fff', 'stroke-width': 1.4
        }, g3);
        var txt = el('text', {
          x: sx + 38, y: ((yHi + yLo) / 2 + 5).toFixed(1), 'font-size': 12.5, 'font-weight': 650,
          fill: lv === 3 ? '#fff' : C.ink, 'text-anchor': 'middle'
        }, g3);
        txt.textContent = 'ℓ=' + (lv + 1);
        colCells.push({ rect: rect, txt: txt, b0: st.b[lv], b1: st.b[lv + 1] });
      }
      S.s3Cells.push(colCells);
    });
    // Sweeping horizontal Unif line
    S.s3Line = el('line', { x1: 100, y1: 300, x2: 564, y2: 300, stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': '7 4' }, g3);
    S.s3ULab = el('text', { x: 568, y: 138, 'font-size': 14, 'font-weight': 700, fill: C.b, 'text-anchor': 'end' }, g3);
    S.s3ULab.textContent = 'Unif';

    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX, 145, '経路抽出と高々 2 経路への縮約', { 'font-size': 16.5, 'font-weight': 700, fill: C.b });
    T(p3, PX, 186, '1. 共通乱数で確率 1 の単調経路', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 212, '   候補経路数は O(nT) 本', { 'font-size': 14.5, fill: C.muted });
    T(p3, PX, 250, '2. 経路型 LP の端点解（Prop. 4.2）', { 'font-size': 14.5, 'font-weight': 650, fill: C.b });
    T(p3, PX, 276, '   各商品で正確率は高々 2 経路 F, S', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 314, '3. 1 本の価格経路 F に固定し', { 'font-size': 14.5, 'font-weight': 650, fill: C.b });
    T(p3, PX, 340, '   販売可否だけを確率調整', { 'font-size': 14.5, fill: C.ink });
    S.s3PathTxt = el('text', { x: PX, y: 404, 'font-size': 19, 'font-weight': 700, fill: C.b }, g3);
    T(g3, 940, 520, '模式図（論文 4–5 節の仕組み）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Exact results from Table 1 & Table 2 =====
    var g4 = S.g[3];
    T(g4, 82, 126, '流体上界 Z*_LP = 100 に対する平均期待収益比（%）', { 'font-size': 16, 'font-weight': 700, fill: C.ink });

    var methods = [
      { name: 'AP1', syn: 93.42, hot: 97.55, col: C.b, bold: true },
      { name: 'APT', syn: 93.38, hot: 97.53, col: '#3B82F6', bold: false },
      { name: 'EP1', syn: 92.64, hot: 97.33, col: '#60A5FA', bold: false },
      { name: 'EPT', syn: 90.08, hot: 96.62, col: '#93C5FD', bold: false },
      { name: 'CAP', syn: 73.71, hot: 77.04, col: '#EA580C', bold: false },
      { name: 'UCP', syn: 68.68, hot: 67.96, col: C.a, bold: true }
    ];

    S.s4Bars = [];
    function buildGroup(title, yTop, field) {
      T(g4, 82, yTop - 10, title, { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });
      var xBase = 136, maxW = 390;
      el('line', { x1: xBase, y1: yTop, x2: xBase, y2: yTop + 150, stroke: C.ink, 'stroke-width': 1.3 }, g4);
      // 100% dashed guide
      el('line', { x1: xBase + maxW, y1: yTop, x2: xBase + maxW, y2: yTop + 150, stroke: C.hair, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, g4);
      methods.forEach(function (d, idx) {
        var ry = yTop + 4 + idx * 24;
        var val = d[field];
        var w = (val / 100) * maxW;
        T(g4, xBase - 10, ry + 14, d.name, { 'font-size': 13.5, 'font-weight': d.bold ? 700 : 600, fill: d.bold ? d.col : C.ink, 'text-anchor': 'end' });
        var rect = el('rect', { x: xBase, y: ry, width: 0, height: 18, rx: 4, fill: d.col }, g4);
        var vtx = el('text', { x: xBase + w + 8, y: ry + 14, 'font-size': 13, 'font-weight': d.bold ? 700 : 600, fill: d.bold ? d.col : C.ink, opacity: 0 }, g4);
        vtx.textContent = val.toFixed(2) + '%';
        S.s4Bars.push({ rect: rect, vtx: vtx, w: w, idx: S.s4Bars.length });
      });
    }
    buildGroup('航空ネットワーク合成データ（15 設定平均、Table 1）', 162, 'syn');
    buildGroup('都市ホテル実データ（15 設定平均、Table 2）', 346, 'hot');

    var p4 = at(25.0, el('g', {}, g4));
    T(p4, PX, 148, '提案方策 AP1 の達成率', { 'font-size': 16.5, 'font-weight': 700, fill: C.b });
    T(p4, PX, 208, '93.42%', { 'font-size': 44, 'font-weight': 700, fill: C.b });
    T(p4, PX, 236, '合成データ 15 設定平均（UCP 68.68%）', { 'font-size': 13.5, fill: C.ink });
    T(p4, PX, 304, '97.55%', { 'font-size': 44, 'font-weight': 700, fill: C.b });
    T(p4, PX, 332, 'ホテル実データ 15 設定平均（UCP 67.96%）', { 'font-size': 13.5, fill: C.ink });
    T(p4, PX, 384, '理論下界 50% を大きく上回り、', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 410, '容量逼迫時ほど UCP・CAP との差が拡大', { 'font-size': 14.5, fill: C.ink });
    T(g4, 940, 520, '出典：論文 Table 1・Table 2 の 15 設定平均値', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: Summary boxes + Title card =====
    var g5 = S.g[4];
    var card5 = at(32.4, el('g', {}, g5));
    var boxes = [
      { x: 76,  t: '事前性能保証（Thm 5.1）', v: 'max{ 1/(8L), 1/2 − ε }', sub: '定数倍・大容量時 1/2（タイト）', col: C.b, bg: C.bsoft },
      { x: 356, t: '事後性能保証（Thm 6.1）', v: '1 − ε\' − (L + <tspan text-decoration="overline">Δ</tspan>)/c_min', sub: '<tspan text-decoration="overline">Δ</tspan> = o(c_min) で漸近最適', col: C.b, bg: C.bsoft },
      { x: 636, t: '統一枠組み（8節）',       v: '整数端点多面体',         sub: '単調性・販促疲労とも全ユニモジュラ', col: C.ink, bg: C.panel }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 256, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card5);
      T(card5, b.x + 128, 144, b.t, { 'font-size': 14, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card5, b.x + 128, 180, b.v, { 'font-size': 19, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card5, b.x + 128, 210, b.sub, { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'middle' });
    });

    el('line', { x1: 76, y1: 264, x2: 892, y2: 264, stroke: C.hair, 'stroke-width': 1.5 }, card5);
    T(card5, 76, 300, 'arXiv 2026 · arXiv:2609.28451', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card5, 76, 338, 'Inter-Temporal Price Constraints in Dynamic Pricing:', { 'font-size': 23, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 370, 'Performance Guarantees Under Price Monotonicity and Promotion Fatigue', { 'font-size': 21, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 414, 'Weiyuan Li (Cornell Tech) · Paat Rusmevichientong (USC) · Huseyin Topaloglu (Cornell Tech)', { 'font-size': 14.5, fill: C.muted });
    T(card5, 76, 450, 'https://arxiv.org/abs/2609.28451', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

    return S;
  }

  function render(S, t) {
    // Scene cross-fades
    for (var i = 0; i < 5; i++) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      var op = seg(t, a, a + 0.45) * (1 - seg(t, b - 0.35, b));
      S.g[i].setAttribute('opacity', op.toFixed(3));
      S.g[i].setAttribute('visibility', op > 0.005 ? 'visible' : 'hidden');
    }

    // Staggered item reveals
    items.forEach(function (it) {
      it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.5).toFixed(3));
    });

    // Scene 1: reveal dots, segments, and promotion fatigue boxes
    S.s1Dots.forEach(function (d, idx) {
      d.setAttribute('opacity', seg(t, 0.5 + idx * 0.4, 1.0 + idx * 0.4).toFixed(3));
    });
    S.s1Segs.forEach(function (ln, idx) {
      ln.setAttribute('opacity', seg(t, 0.8 + idx * 0.4, 1.3 + idx * 0.4).toFixed(3));
    });
    S.s1Pf.forEach(function (item, idx) {
      var k = seg(t, 2.2 + idx * 0.25, 2.7 + idx * 0.25);
      item.r.setAttribute('opacity', k.toFixed(3));
      item.tx.setAttribute('opacity', k.toFixed(3));
    });

    // Scene 2: grow OPT and Fluid bars
    var by2 = 408;
    var kOpt = seg(t, 8.6, 10.0);
    var hOpt = 92 * kOpt;
    S.s2BarOpt.setAttribute('y', (by2 - hOpt).toFixed(1));
    S.s2BarOpt.setAttribute('height', hOpt.toFixed(1));
    S.s2ValOpt.setAttribute('opacity', seg(t, 9.6, 10.3).toFixed(3));

    var kLp = seg(t, 10.0, 11.8);
    var hLp = 184 * kLp;
    S.s2BarLp.setAttribute('y', (by2 - hLp).toFixed(1));
    S.s2BarLp.setAttribute('height', hLp.toFixed(1));
    S.s2ValLp.setAttribute('opacity', seg(t, 11.2, 12.0).toFixed(3));

    // Scene 3: sweep Unif vertically across stacks
    var syTop = 164, syBot = 406, syH = syBot - syTop;
    var uVal = 0.20 + 0.62 * seg(t, 16.8, 22.4);
    var uy = syBot - uVal * syH;
    S.s3Line.setAttribute('y1', uy.toFixed(1));
    S.s3Line.setAttribute('y2', uy.toFixed(1));
    S.s3ULab.textContent = 'Unif = ' + uVal.toFixed(2);

    var chosen = [];
    S.s3Cells.forEach(function (col) {
      var picked = 1;
      col.forEach(function (cell, lv) {
        var hit = (uVal >= cell.b0 && (uVal < cell.b1 || (lv === 3 && uVal <= 1)));
        if (hit) picked = lv + 1;
        cell.rect.setAttribute('stroke', hit ? C.a : '#fff');
        cell.rect.setAttribute('stroke-width', hit ? '3' : '1.4');
      });
      chosen.push(picked);
    });
    S.s3PathTxt.textContent = '抽出経路：(' + chosen.join(' ≤ ') + ')';

    // Scene 4: grow exact result bars
    S.s4Bars.forEach(function (b) {
      var t0 = 24.4 + b.idx * 0.22;
      var k = seg(t, t0, t0 + 0.65);
      b.rect.setAttribute('width', (b.w * k).toFixed(1));
      b.vtx.setAttribute('opacity', seg(t, t0 + 0.35, t0 + 0.7).toFixed(3));
    });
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
