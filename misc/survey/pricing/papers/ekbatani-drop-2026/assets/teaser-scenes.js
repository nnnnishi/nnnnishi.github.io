// =====================================================================
// teaser-scenes.js — Farbod Ekbatani, Dynamic Run-Out Pricing for
// Perishable Goods (arXiv:2610.17416).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–3 are schematics (labelled 模式図). Scene 4 displays exact
// numbers printed in Table 2 (convergence rate alpha) and Fig. 2
// captions (max optimality gaps for k=5 under U[0,1] and exp(1)).
// Scene 5 summarises Theorems 1–3 with the title card.
// Colours: orange = SROP excess inventory loss, small-market DROP gap,
//                   Pareto underpricing by plain DROP;
//          blue   = DROP, DROP* (monopoly floor), TA-DROP (tail-aware
//                   price inflation), and vanishing absolute-gap bounds.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '従来の<span class="A">静的売り切り価格（SROP）</span>は期首に価格を固定するため、需要の揺らぎで売れ残りと収益損失が生じる。', en: '' },
    { ja: '残余在庫と残余顧客の比に合わせる DROP も、<span class="A">裾の重いパレート需要では過小価格となり</span>最適収益に収束しない。', en: '' },
    { ja: '独占価格を下限にする <span class="B">DROP*</span> と、目標販売確率を絞って値上げする <span class="B">TA-DROP</span> により、小規模市場と重い裾の需要に対応する。', en: '' },
    { ja: '指数需要で収束率 <span class="B">α = 1 − ε</span> を示し、小規模市場の最大ギャップも DROP* で <span class="B">0.6 → 0.1 / 0.73 → 0.22</span> に縮小した。', en: '' },
    { ja: '単純な売り切り規則で、有界・指数・パレートの3分布にわたり<span class="B">最適オンライン収益との絶対差が0へ収束する</span>ことを証明した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 626;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: SROP fixed price & excess inventory =====
    var g1 = S.g[0];
    el('rect', { x: 76, y: 108, width: 510, height: 348, rx: 12, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.4 }, g1);
    T(g1, 96, 138, 'ホテル客室アップグレード（在庫 K、潜在顧客 N）', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    T(g1, 96, 166, 'SROP：期首に p = q̄_F(K / N) を固定して最後まで変更しない', { 'font-size': 13.5, fill: C.a, 'font-weight': 650 });

    // Inventory slots (K = 5)
    T(g1, 96, 212, '在庫スロット（例：K = 5）', { 'font-size': 13.5, 'font-weight': 650, fill: C.ink });
    S.s1Slots = [];
    for (var i = 0; i < 5; i++) {
      var sx = 96 + i * 92;
      var unsold = i >= 4;
      var box = el('rect', {
        x: sx, y: 226, width: 78, height: 54, rx: 8,
        fill: unsold ? '#FCEBDF' : '#E7EEFC',
        stroke: unsold ? C.a : C.b, 'stroke-width': unsold ? 2.2 : 1.5, opacity: 0
      }, g1);
      var lab = el('text', {
        x: sx + 39, y: 258, 'font-size': 13, 'font-weight': 700,
        fill: unsold ? C.a : C.b, 'text-anchor': 'middle', opacity: 0
      }, g1);
      lab.textContent = unsold ? '売れ残り' : '販売済';
      S.s1Slots.push({ box: box, lab: lab });
    }

    // Flat price line diagram
    el('line', { x1: 110, y1: 416, x2: 548, y2: 416, stroke: C.ink, 'stroke-width': 1.4 }, g1);
    el('line', { x1: 110, y1: 416, x2: 110, y2: 316, stroke: C.ink, 'stroke-width': 1.4 }, g1);
    T(g1, 102, 326, '価格', { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'end' });
    T(g1, 548, 436, '到着客 1 … N', { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'end' });
    S.s1Line = el('line', { x1: 110, y1: 364, x2: 110, y2: 364, stroke: C.a, 'stroke-width': 3.5 }, g1);
    T(g1, 330, 352, '固定価格 p = q̄_F(K / N)', { 'font-size': 13.5, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });

    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 145, '静的売り切り価格 SROP', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    T(p1, PX, 186, '・Gallego & van Ryzin (1994)', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 216, '・価格を固定するため需要の揺らぎを', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 242, '  販売途中で吸収できない', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 288, 'N → ∞ の期待販売数（Prop. 1）', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    T(p1, PX, 322, 'K − e^(−K) · K^K / (K − 1)!', { 'font-size': 16.5, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 366, '売れ残りが常に残るため、指数・パレート', { 'font-size': 14, fill: C.muted });
    T(p1, PX, 392, '分布では最適収益との絶対差が発散する', { 'font-size': 14, fill: C.muted });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: DROP & failure on heavy-tailed Pareto =====
    var g2 = S.g[1];
    el('rect', { x: 76, y: 108, width: 510, height: 348, rx: 12, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.4 }, g2);
    T(g2, 96, 138, 'パレート分布 1 − F(p) = p^(−β)（k = 1、β = 1.5 の例）', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });
    T(g2, 96, 166, '漸近収益係数（n^(1/β) の係数、4.1–4.2節）の比較', { 'font-size': 13.5, fill: C.muted });

    // Bar comparison for k=1, beta=1.5:
    // Optimal C_1 = (1 - 1/1.5)^(1 - 1/1.5) = (1/3)^(1/3) = 0.6934
    // DROP: beta / (1 + beta) = 1.5 / 2.5 = 0.6000
    var bx2 = 148, by2 = 408;
    el('line', { x1: 110, y1: by2, x2: 552, y2: by2, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    S.s2BarDrop = el('rect', { x: bx2, y: by2, width: 120, height: 0, rx: 6, fill: C.a, opacity: 0.9 }, g2);
    T(g2, bx2 + 60, by2 + 26, '標準 DROP', { 'font-size': 14, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    S.s2ValDrop = T(g2, bx2 + 60, by2 - 150, 'β / (1+β) = 0.600', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });

    S.s2BarOpt = el('rect', { x: bx2 + 216, y: by2, width: 120, height: 0, rx: 6, fill: C.b, opacity: 0.9 }, g2);
    T(g2, bx2 + 276, by2 + 26, '最適 / TA-DROP', { 'font-size': 14, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    S.s2ValOpt = T(g2, bx2 + 276, by2 - 176, 'C₁ = 0.693', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });

    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 145, '重い裾で標準 DROP が失敗する理由', { 'font-size': 16.5, 'font-weight': 700, fill: C.a });
    T(p2, PX, 200, '過小価格', { 'font-size': 42, 'font-weight': 700, fill: C.a });
    T(p2, PX, 244, 'β / (1 + β) < (1 − 1/β)^(1 − 1/β)', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    T(p2, PX, 288, '標準 DROP は購買確率を k / n に固定', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 316, '→ 右裾の極端に高い評価額を待つ', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 342, '  オプション価値を見落としてしまう', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 386, 'また小規模市場（n = k）では', { 'font-size': 14, fill: C.muted });
    T(p2, PX, 412, 'DROP が p = 0 を提示する弱点もある', { 'font-size': 14, fill: C.muted });
    T(g2, 940, 520, '係数は論文 4.1–4.2 節の解析式による', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: DROP* and TA-DROP mechanism (animated beta sweep) =====
    var g3 = S.g[2];
    el('rect', { x: 76, y: 108, width: 510, height: 348, rx: 12, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.4 }, g3);
    T(g3, 96, 138, 'TA-DROP：裾の重さ β に応じて価格を引き上げ在庫を保護', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });

    // Axes for target sale probability vs price inflation (k=1: q_TA/(1/n) = (beta-1)/beta, p_TA/p_DROP = (1-1/beta)^(-1/beta))
    var gx0 = 128, gx1 = 544, gy0 = 398, gy1 = 178;
    el('line', { x1: gx0, y1: gy0, x2: gx1, y2: gy0, stroke: C.ink, 'stroke-width': 1.4 }, g3);
    el('line', { x1: gx0, y1: gy0, x2: gx0, y2: gy1, stroke: C.ink, 'stroke-width': 1.4 }, g3);
    T(g3, gx0 - 10, gy1 + 8, '1.0', { 'font-size': 12, fill: C.muted, 'text-anchor': 'end' });
    T(g3, gx0 - 10, (gy0 + gy1) / 2 + 4, '0.5', { 'font-size': 12, fill: C.muted, 'text-anchor': 'end' });
    T(g3, gx0 - 10, gy0 + 4, '0.0', { 'font-size': 12, fill: C.muted, 'text-anchor': 'end' });
    T(g3, gx0, gy0 + 24, 'β = 1.2（重い裾）', { 'font-size': 12.5, fill: C.a, 'text-anchor': 'start' });
    T(g3, gx1, gy0 + 24, 'β = 5.0（軽い裾）', { 'font-size': 12.5, fill: C.b, 'text-anchor': 'end' });

    // Reference line y=1.0 (DROP target sale prob ratio = 1)
    el('line', { x1: gx0, y1: gy1, x2: gx1, y2: gy1, stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, g3);
    T(g3, gx1 - 6, gy1 - 8, '標準 DROP の販売確率比 = 1.0', { 'font-size': 12.5, 'font-weight': 650, fill: C.a, 'text-anchor': 'end' });

    // Curve for (beta - 1) / beta (k=1 TA-DROP sale prob ratio)
    var qPts = [];
    for (var s = 0; s <= 40; s++) {
      var bv = 1.2 + (5.0 - 1.2) * (s / 40);
      var qv = (bv - 1) / bv;
      var x = gx0 + (s / 40) * (gx1 - gx0);
      var y = gy0 - qv * (gy0 - gy1);
      qPts.push(x.toFixed(1) + ',' + y.toFixed(1));
    }
    el('polyline', { points: qPts.join(' '), fill: 'none', stroke: C.b, 'stroke-width': 3.2 }, g3);
    T(g3, 344, 286, 'TA-DROP 販売確率比 (β−1)/β', { 'font-size': 13, 'font-weight': 700, fill: C.b });

    // Animated cursor on curve
    S.s3Vline = el('line', { x1: 200, y1: gy1, x2: 200, y2: gy0, stroke: C.b, 'stroke-width': 1.8, 'stroke-dasharray': '4 3' }, g3);
    S.s3Dot = el('circle', { cx: 200, cy: 300, r: 7, fill: C.b, stroke: '#fff', 'stroke-width': 2 }, g3);
    S.s3BetaTxt = el('text', { x: PX, y: 382, 'font-size': 18, 'font-weight': 700, fill: C.b }, g3);
    S.s3MultTxt = el('text', { x: PX, y: 412, 'font-size': 15.5, 'font-weight': 650, fill: C.ink }, g3);

    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX, 145, '2つの改良メカニズム', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    T(p3, PX, 186, '1. 小規模市場：DROP*（3.1節）', { 'font-size': 14.5, 'font-weight': 700, fill: C.b });
    T(p3, PX, 212, '   価格を max(p, p^M) で下限保護', { 'font-size': 14, fill: C.ink });
    T(p3, PX, 254, '2. 重い裾：TA-DROP（4.3節）', { 'font-size': 14.5, 'font-weight': 700, fill: C.b });
    T(p3, PX, 280, '   p^TA = C_k^(1/(1−β)) · n^(1/β)', { 'font-size': 14, fill: C.ink });
    T(p3, PX, 306, '   目標販売確率を C_k^(β/(β−1)) / n', { 'font-size': 14, fill: C.ink });
    T(p3, PX, 332, '   へ絞り、高評価客のために在庫保護', { 'font-size': 14, fill: C.ink });
    T(g3, 940, 520, '模式図（k = 1 の解析式による）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Exact results from Table 2 & Fig. 2 captions =====
    var g4 = S.g[3];
    T(g4, 82, 126, '論文の理論収束率（Table 2）と最大最適ギャップ（Fig. 2）', { 'font-size': 16, 'font-weight': 700, fill: C.ink });

    // Top block: Table 2 convergence rate alpha
    T(g4, 82, 156, '指数需要の収束率 α（大きいほど速い、Table 2）', { 'font-size': 14, 'font-weight': 700, fill: C.ink });
    var rates = [
      { name: 'Reiman & Wang (2008)', val: -0.5, lab: '−1/2', col: '#94A3B8' },
      { name: 'Gallego & van Ryzin (1994)', val: -0.05, lab: '−ε', col: C.a },
      { name: 'Abdallah & Reed (2026)', val: 0.0, lab: '0', col: '#64748B' },
      { name: '本論文 DROP（Ekbatani, 2026）', val: 0.96, lab: '1 − ε', col: C.b, bold: true }
    ];
    // Scale: x for alpha in [-0.6, 1.1] mapped to [296, 540], zero at xZero
    var rX0 = 296, rX1 = 532;
    function rpx(v) { return rX0 + ((v + 0.6) / 1.7) * (rX1 - rX0); }
    var xZero = rpx(0);
    el('line', { x1: xZero.toFixed(1), y1: 168, x2: xZero.toFixed(1), y2: 274, stroke: C.ink, 'stroke-width': 1.2, 'stroke-dasharray': '3 3' }, g4);
    S.s4RateBars = [];
    rates.forEach(function (d, idx) {
      var ry = 172 + idx * 25;
      T(g4, rX0 - 10, ry + 14, d.name, { 'font-size': 12.5, 'font-weight': d.bold ? 700 : 500, fill: d.bold ? C.b : C.ink, 'text-anchor': 'end' });
      var xEnd = rpx(d.val);
      var bx = Math.min(xZero, xEnd);
      var bw = Math.max(4, Math.abs(xEnd - xZero));
      var rect = el('rect', { x: bx.toFixed(1), y: ry, width: 0, height: 17, rx: 4, fill: d.col }, g4);
      var vtx = el('text', { x: (Math.max(xZero, xEnd) + 8).toFixed(1), y: ry + 13, 'font-size': 13, 'font-weight': d.bold ? 700 : 600, fill: d.bold ? C.b : C.ink, opacity: 0 }, g4);
      vtx.textContent = 'α = ' + d.lab;
      S.s4RateBars.push({ rect: rect, vtx: vtx, w: bw, idx: idx });
    });

    // Bottom block: Fig. 2 caption exact max optimality gaps (k=5)
    T(g4, 82, 314, '小規模市場（k = 5）の最大最適ギャップ（小さいほど良い、Fig. 2）', { 'font-size': 14, 'font-weight': 700, fill: C.ink });
    var gaps = [
      { name: '一様 U[0,1] · DROP', val: 0.60, lab: '0.60', col: C.a },
      { name: '一様 U[0,1] · DROP*', val: 0.10, lab: '0.10', col: C.b, bold: true },
      { name: '指数 exp(1) · DROP', val: 0.73, lab: '0.73', col: C.a },
      { name: '指数 exp(1) · DROP*', val: 0.22, lab: '0.22', col: C.b, bold: true }
    ];
    var gX0 = 248, gMaxW = 280;
    el('line', { x1: gX0, y1: 326, x2: gX0, y2: 434, stroke: C.ink, 'stroke-width': 1.3 }, g4);
    S.s4GapBars = [];
    gaps.forEach(function (d, idx) {
      var ry = 332 + idx * 25;
      var w = (d.val / 0.80) * gMaxW;
      T(g4, gX0 - 10, ry + 14, d.name, { 'font-size': 13, 'font-weight': d.bold ? 700 : 600, fill: d.bold ? C.b : C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: gX0, y: ry, width: 0, height: 17, rx: 4, fill: d.col }, g4);
      var vtx = el('text', { x: (gX0 + w + 8).toFixed(1), y: ry + 13, 'font-size': 13, 'font-weight': d.bold ? 700 : 600, fill: d.bold ? C.b : C.a, opacity: 0 }, g4);
      vtx.textContent = d.lab;
      S.s4GapBars.push({ rect: rect, vtx: vtx, w: w, idx: idx });
    });

    var p4 = at(25.0, el('g', {}, g4));
    T(p4, PX, 148, '主な理論・数値成果', { 'font-size': 16.5, 'font-weight': 700, fill: C.b });
    T(p4, PX, 206, 'α = 1 − ε', { 'font-size': 40, 'font-weight': 700, fill: C.b });
    T(p4, PX, 234, '指数需要での絶対差の収束率（Thm. 2）', { 'font-size': 13.5, fill: C.ink });
    T(p4, PX, 294, '0.6 → 0.1', { 'font-size': 36, 'font-weight': 700, fill: C.b });
    T(p4, PX, 322, '一様分布 U[0,1]（k=5）の最大差（Fig. 2a）', { 'font-size': 13.5, fill: C.ink });
    T(p4, PX, 380, '0.73 → 0.22', { 'font-size': 36, 'font-weight': 700, fill: C.b });
    T(p4, PX, 408, '指数分布 exp(1)（k=5）の最大差（Fig. 2b）', { 'font-size': 13.5, fill: C.ink });
    T(g4, 940, 520, '出典：論文 Table 2 および Fig. 2 キャプション記載値', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: Summary boxes + Title card =====
    var g5 = S.g[4];
    var card5 = at(32.4, el('g', {}, g5));
    var boxes = [
      { x: 76,  t: '有界分布（Theorem 1）',   v: 'V − D → 0',           sub: 'オンライン・オフラインとも p̄k へ収束', col: C.b, bg: C.bsoft },
      { x: 356, t: '指数分布（Theorem 2）',   v: 'o(n^(ε − 1))',        sub: 'DROP が絶対差で多項式収束',           col: C.b, bg: C.bsoft },
      { x: 636, t: 'パレート分布（Theorem 3）', v: 'o(n^(ε + 1/β − 1))', sub: 'TA-DROP で重い裾の収束を回復',       col: C.b, bg: C.bsoft }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 256, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card5);
      T(card5, b.x + 128, 144, b.t, { 'font-size': 14, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card5, b.x + 128, 180, b.v, { 'font-size': 21, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card5, b.x + 128, 210, b.sub, { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'middle' });
    });

    el('line', { x1: 76, y1: 264, x2: 892, y2: 264, stroke: C.hair, 'stroke-width': 1.5 }, card5);
    T(card5, 76, 304, 'arXiv 2026 · arXiv:2610.17416', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card5, 76, 350, 'Dynamic Run-Out Pricing for Perishable Goods', { 'font-size': 27, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 396, 'Farbod Ekbatani (University of Chicago Booth School of Business)', { 'font-size': 15.5, fill: C.muted });
    T(card5, 76, 438, 'https://arxiv.org/abs/2610.17416', { 'font-size': 15, 'font-weight': 600, fill: C.b });

    return S;
  }

  function render(S, t) {
    for (var i = 0; i < 5; i++) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      var op = seg(t, a, a + 0.45) * (1 - seg(t, b - 0.35, b));
      S.g[i].setAttribute('opacity', op.toFixed(3));
      S.g[i].setAttribute('visibility', op > 0.005 ? 'visible' : 'hidden');
    }

    items.forEach(function (it) {
      it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.5).toFixed(3));
    });

    // Scene 1: reveal slots and static price line
    S.s1Slots.forEach(function (sl, idx) {
      var k = seg(t, 0.5 + idx * 0.45, 1.0 + idx * 0.45);
      sl.box.setAttribute('opacity', k.toFixed(3));
      sl.lab.setAttribute('opacity', k.toFixed(3));
    });
    var kLine = seg(t, 1.2, 3.8);
    S.s1Line.setAttribute('x2', (110 + 438 * kLine).toFixed(1));

    // Scene 2: grow DROP vs OPT bars
    var by2 = 408;
    var kDrop = seg(t, 8.6, 10.1);
    var hDrop = 140 * kDrop;
    S.s2BarDrop.setAttribute('y', (by2 - hDrop).toFixed(1));
    S.s2BarDrop.setAttribute('height', hDrop.toFixed(1));
    S.s2ValDrop.setAttribute('opacity', seg(t, 9.7, 10.4).toFixed(3));

    var kOpt = seg(t, 10.0, 11.6);
    var hOpt = 162 * kOpt;
    S.s2BarOpt.setAttribute('y', (by2 - hOpt).toFixed(1));
    S.s2BarOpt.setAttribute('height', hOpt.toFixed(1));
    S.s2ValOpt.setAttribute('opacity', seg(t, 11.1, 11.9).toFixed(3));

    // Scene 3: sweep beta from 4.2 down to 1.25 (heavier tail!)
    var gx0 = 128, gx1 = 544, gy0 = 398, gy1 = 178;
    var kSweep = seg(t, 16.8, 22.4);
    var beta = 4.2 - (4.2 - 1.25) * kSweep;
    var qv = (beta - 1) / beta;
    var pMult = Math.pow(qv, -1 / beta);
    var cx = gx0 + ((beta - 1.2) / (5.0 - 1.2)) * (gx1 - gx0);
    var cy = gy0 - qv * (gy0 - gy1);
    S.s3Vline.setAttribute('x1', cx.toFixed(1));
    S.s3Vline.setAttribute('x2', cx.toFixed(1));
    S.s3Dot.setAttribute('cx', cx.toFixed(1));
    S.s3Dot.setAttribute('cy', cy.toFixed(1));
    S.s3BetaTxt.textContent = 'β = ' + beta.toFixed(2) + ' → 販売確率比 ' + qv.toFixed(2);
    S.s3MultTxt.textContent = '価格倍率 p^TA / p^DROP = ' + pMult.toFixed(2) + '×';

    // Scene 4: grow Table 2 rate bars and Fig. 2 gap bars
    S.s4RateBars.forEach(function (b) {
      var t0 = 24.4 + b.idx * 0.25;
      var k = seg(t, t0, t0 + 0.6);
      b.rect.setAttribute('width', (b.w * k).toFixed(1));
      b.vtx.setAttribute('opacity', seg(t, t0 + 0.35, t0 + 0.7).toFixed(3));
    });
    S.s4GapBars.forEach(function (b) {
      var t0 = 25.8 + b.idx * 0.25;
      var k = seg(t, t0, t0 + 0.6);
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
