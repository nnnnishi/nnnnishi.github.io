// =====================================================================
// teaser-scenes.js — Chen, Chen, Gao & Li, Dynamic Contextual Pricing
// with Doubly Non-Parametric Random Utility Models (arXiv 2405.06866, 2024).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–3 are schematics (labelled 模式図). Scene 4 displays exact theoretical
// regret exponents from Table 1 at d = 4. Scene 5 shows Theorems 8–9 bounds + title card.
// Colours: orange = parametric assumptions, misspecification, existing baselines;
//          blue   = doubly nonparametric estimation (DNN/TDNN + NW kernel) & proposed bounds.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '既存の文脈つき動的価格では平均効用か雑音分布のどちらかに<span class="A">パラメトリックな形を仮定</span>してきた。', en: '' },
    { ja: '仮定が現実とずれると<span class="A">モデル誤指定で誤差が下がり止まり</span>、しかも評価額と雑音は直接観測できない。', en: '' },
    { ja: '一様探索と 2 つの母集団方程式により、二値の購買有無から <span class="B">DNN・TDNN</span> と<span class="B">カーネル回帰</span>で両者を分離推定する。', en: '' },
    { ja: 'Table 1 の理論 regret 指数（d = 4）では、<span class="B">DNN と TDNN</span> が既存ノンパラメトリック法を下回る。', en: '' },
    { ja: '平均効用と雑音分布の双方をノンパラメトリック化し、次元 d と滑らかさ m に応じた regret 上界を示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 635;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sub(b, s) { return m(b) + '<tspan baseline-shift="sub" font-size="11">' + s + '</tspan>'; }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== scene 1: 2x2 matrix of model assumptions =====
    var g1 = S.g[0];
    T(g1, 330, 84, '市場雑音の分布 ' + m('F') + '(·)', { 'font-size': 16, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g1, 235, 114, '既知（パラメトリック）', { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'middle' });
    T(g1, 455, 114, '未知（ノンパラメトリック）', { 'font-size': 14.5, fill: C.ink, 'font-weight': 600, 'text-anchor': 'middle' });

    T(g1, 110, 212, '平均効用 ' + m('μ̊'), { 'font-size': 14.5, 'font-weight': 650, fill: C.ink, 'text-anchor': 'end' });
    T(g1, 110, 234, '線形（パラ）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g1, 110, 354, '平均効用 ' + m('μ̊'), { 'font-size': 14.5, 'font-weight': 650, fill: C.b, 'text-anchor': 'end' });
    T(g1, 110, 376, 'ノンパラ', { 'font-size': 14, fill: C.b, 'text-anchor': 'end' });

    // Cell (0,0): both parametric
    S.c1_00 = el('rect', { x: 130, y: 142, width: 205, height: 122, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6 }, g1);
    T(g1, 232, 182, '完全パラメトリック', { 'font-size': 15.5, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(g1, 232, 212, 'Javanmard & Nazerzadeh', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(g1, 232, 236, 'Cohen+ / Xu & Wang', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    // Cell (0,1): semiparametric
    S.c1_01 = el('rect', { x: 355, y: 142, width: 205, height: 122, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6 }, g1);
    T(g1, 457, 182, '半パラメトリック', { 'font-size': 15.5, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(g1, 457, 212, 'Shah+ / Fan+ / Luo+', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(g1, 457, 236, m('μ̊') + ' は線形・指数線形', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    // Cell (1,0): muted placeholder
    el('rect', { x: 130, y: 286, width: 205, height: 122, rx: 10, fill: C.panel, stroke: C.hair, 'stroke-width': 1.4, 'stroke-dasharray': '5 4' }, g1);
    T(g1, 232, 342, '雑音分布を固定', { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'middle' });
    T(g1, 232, 368, '（分布誤指定の危険）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    // Cell (1,1): This work — doubly nonparametric
    var g1New = at(2.2, el('g', {}, g1));
    el('rect', { x: 355, y: 286, width: 205, height: 122, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 2.5 }, g1New);
    T(g1New, 457, 326, '本論文（二重ノンパラ）', { 'font-size': 15.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    T(g1New, 457, 356, m('μ̊') + '(·) も ' + m('F') + '(·) も', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g1New, 457, 382, 'パラメトリック仮定なし', { 'font-size': 14.5, fill: C.b, 'text-anchor': 'middle' });

    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 148, 'ランダム効用モデル', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    T(p1, PX, 188, sub('v', 't') + ' = ' + m('μ̊') + '(' + sub('x', 't') + ') + ' + sub('ε', 't'), { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    T(p1, PX, 224, sub('y', 't') + ' = 1(' + sub('v', 't') + ' ≥ ' + sub('p', 't') + ')', { 'font-size': 16, fill: C.muted });
    T(p1, PX, 282, '従来の課題', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    T(p1, PX, 314, '片方でも形を仮定すると、', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 340, '現実の市場とのずれで', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 366, '最適価格から外れる。', { 'font-size': 15, fill: C.ink });
    T(g1, 940, 520, '模式図（論文 1.3 節の分類を整理）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 2: misspecification + indirect observability =====
    var g2 = S.g[1];
    var ox2 = 95, oy2 = 400;
    el('line', { x1: ox2, y1: oy2, x2: 560, y2: oy2, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: ox2, y1: oy2, x2: ox2, y2: 110, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, 560, oy2 + 28, '特徴量 ' + m('x'), { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g2, ox2 - 10, 98, '平均効用 ' + m('μ̊') + '(' + m('x') + ')', { 'font-size': 15, fill: C.muted });

    // True U-shaped quadratic mean utility (like Sec. 4.1) vs misspecified linear line
    var dTrue = '';
    for (var i2 = 0; i2 <= 60; i2++) {
      var u = i2 / 60; // x in [0, 2]
      var val = 2 * Math.pow(2 * u - 1, 2); // 0 to 2
      var px = ox2 + 25 + u * 410;
      var py = oy2 - 45 - (val / 2) * 200;
      dTrue += (i2 ? 'L' : 'M') + px.toFixed(1) + ',' + py.toFixed(1);
    }
    S.c2True = el('path', { d: dTrue, fill: 'none', stroke: C.b, 'stroke-width': 3.5, 'stroke-dasharray': 700, 'stroke-dashoffset': 700 }, g2);
    S.c2Lin = el('line', { x1: ox2 + 25, y1: oy2 - 115, x2: ox2 + 435, y2: oy2 - 115, stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '8 5' }, g2);

    // Gap arrows between linear fit and true curve
    var g2Gap = at(10.6, el('g', {}, g2));
    [0.08, 0.5, 0.92].forEach(function (u) {
      var px = ox2 + 25 + u * 410;
      var val = 2 * Math.pow(2 * u - 1, 2);
      var pyT = oy2 - 45 - (val / 2) * 200;
      var pyL = oy2 - 115;
      el('line', { x1: px, y1: pyT, x2: px, y2: pyL, stroke: C.a, 'stroke-width': 2.2 }, g2Gap);
    });
    T(g2Gap, 520, 145, '真の非線形 ' + m('μ̊') + '(' + m('x') + ')', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'end' });
    T(g2Gap, 325, oy2 - 130, '線形モデルの近似（誤指定）', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });

    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 140, '二重ノンパラ化の 2 つの課題', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    T(p2, PX, 186, '① 誤指定のバイアス', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    T(p2, PX, 214, '標本を増やしても線形近似の', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 238, 'ずれは消えず regret が残る', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 290, '② 間接観測と一様収束', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    T(p2, PX, 318, '見えるのは購買 ' + sub('y', 't') + ' ∈ {0, 1} のみ', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 344, sub('v', 't') + ' も ' + sub('ε', 't') + ' も直接見えず、', { 'font-size': 14.5, fill: C.muted });
    T(p2, PX, 370, '空間全体での一様保証も必要', { 'font-size': 14.5, fill: C.muted });
    T(g2, 940, 520, '模式図（4.1 節の二次平均効用を例示）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 3: uniform exploration + 2 population equations =====
    var g3 = S.g[2];
    var s3a = at(16.5, el('g', {}, g3));
    el('rect', { x: 65, y: 112, width: 175, height: 112, rx: 10, fill: C.panel, stroke: C.ink, 'stroke-width': 1.6 }, s3a);
    T(s3a, 152, 144, '探索期（倍増区間）', { 'font-size': 15.5, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(s3a, 152, 174, sub('p', 't') + ' ~ Unif(0, ' + m('B') + ')', { 'font-size': 15, fill: C.b, 'font-weight': 650, 'text-anchor': 'middle' });
    T(s3a, 152, 202, '二値観測 ' + sub('y', 't') + ' を収集', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    var s3b = at(17.7, el('g', {}, g3));
    el('path', { d: 'M242,148 L286,148', stroke: C.b, 'stroke-width': 2.5 }, s3b);
    el('polygon', { points: '286,142 297,148 286,154', fill: C.b }, s3b);
    el('rect', { x: 300, y: 92, width: 285, height: 112, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, s3b);
    T(s3b, 442, 122, '母集団方程式 ①（式 5）', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    T(s3b, 442, 152, 'E[' + m('B') + sub('y', 't') + ' | ' + sub('x', 't') + '] = ' + m('μ̊') + '(' + sub('x', 't') + ')', { 'font-size': 15.5, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(s3b, 442, 182, 'DNN / TDNN で ' + sub('μ̂', 'k') + ' を推定', { 'font-size': 14.5, fill: C.b, 'text-anchor': 'middle' });

    var s3c = at(19.0, el('g', {}, g3));
    el('path', { d: 'M442,205 L442,238', stroke: C.b, 'stroke-width': 2.5 }, s3c);
    el('polygon', { points: '436,238 442,249 448,238', fill: C.b }, s3c);
    el('rect', { x: 300, y: 252, width: 285, height: 112, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, s3c);
    T(s3c, 442, 282, '母集団方程式 ②（式 11）', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    T(s3c, 442, 312, m('F') + '(' + m('z') + ') = 1 − E[' + sub('y', 't') + ' | ' + sub('p', 't') + ' − ' + m('μ̊') + ' = ' + m('z') + ']', { 'font-size': 14.5, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(s3c, 442, 342, 'NW カーネル回帰で ' + sub('F̂', 'k') + ', ' + sub('F̂', 'k') + '⁽¹⁾', { 'font-size': 14.5, fill: C.b, 'text-anchor': 'middle' });

    var s3d = at(20.4, el('g', {}, g3));
    el('path', { d: 'M442,365 L442,394', stroke: C.b, 'stroke-width': 2.5 }, s3d);
    el('polygon', { points: '436,394 442,405 448,394', fill: C.b }, s3d);
    el('rect', { x: 300, y: 408, width: 285, height: 74, rx: 10, fill: '#FFFFFF', stroke: C.b, 'stroke-width': 2.2 }, s3d);
    T(s3d, 442, 438, '活用期の最適価格（式 18）', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    T(s3d, 442, 466, sub('p̂', 't') + ' = ' + sub('ĥ', 'k') + '(' + sub('μ̂', 'k') + '(' + sub('x', 't') + '))', { 'font-size': 16, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });

    var p3 = at(17.5, el('g', {}, g3));
    T(p3, PX, 145, '提案手法の要点', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    T(p3, PX, 190, '① DNN / TDNN の一様収束', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    T(p3, PX, 218, '2 スケール結合（TDNN）で', { 'font-size': 14.5, fill: C.muted });
    T(p3, PX, 242, '1 次バイアスを消去（Theorem 5）', { 'font-size': 14.5, fill: C.muted });
    T(p3, PX, 294, '② 二次の誤差依存', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    T(p3, PX, 322, 'rev′(' + m('p') + '*) = 0 のテイラー展開で', { 'font-size': 14.5, fill: C.muted });
    T(p3, PX, 348, 'regret は (' + sub('p̂', 't') + ' − ' + sub('p', 't') + '*)² に比例', { 'font-size': 14.5, fill: C.muted });
    T(p3, PX, 374, '（Remark 3）', { 'font-size': 14, fill: C.muted });
    T(g3, 940, 520, '模式図（Algorithm 1）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 4: exact theoretical regret exponents from Table 1 at d = 4 =====
    var g4 = S.g[3];
    T(g4, 72, 108, '累積 regret の理論指数 α（Regret = Õ(T^α)、d = 4、小さいほど良）', { 'font-size': 15.5, 'font-weight': 650, fill: C.ink });
    var ox4 = 240, w4 = 320; // map alpha in [0.50, 0.90] -> [0, 320]
    [0.5, 0.6, 0.7, 0.8, 0.9].forEach(function (v) {
      var x = ox4 + ((v - 0.5) / 0.4) * w4;
      el('line', { x1: x, y1: 128, x2: x, y2: 432, stroke: v === 0.5 ? C.ink : C.hair, 'stroke-dasharray': v === 0.5 ? '' : '4 4' }, g4);
      T(g4, x, 456, v.toFixed(1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });

    var rows4 = [
      { name: 'Slivkins (2011)', val: 6 / 7, txt: '6/7 (0.857)', col: C.a },
      { name: 'Chen & Gallego (2021)', val: 3 / 4, txt: '3/4 (0.750)', col: C.a },
      { name: 'Bu+ (2022) k_a=2,4', val: 3 / 4, txt: '3/4 (0.750)', col: C.a },
      { name: '本論文 DNN (m=2)', val: 5 / 7, txt: '5/7 (0.714)', col: C.b },
      { name: '本論文 TDNN (m=4)', val: 3 / 5, txt: '3/5 (0.600)', col: C.b }
    ];
    S.b4 = [];
    S.t4 = [];
    rows4.forEach(function (r, idx) {
      var y = 148 + idx * 56;
      T(g4, ox4 - 12, y + 22, r.name, { 'font-size': 14.5, 'font-weight': r.col === C.b ? 700 : 500, fill: r.col === C.b ? C.b : C.ink, 'text-anchor': 'end' });
      var bar = el('rect', { x: ox4, y: y + 4, width: 0, height: 26, rx: 5, fill: r.col }, g4);
      var lbl = T(g4, ox4 + ((r.val - 0.5) / 0.4) * w4 + 8, y + 23, r.txt, { 'font-size': 14.5, 'font-weight': 700, fill: r.col });
      S.b4.push({ el: bar, target: ((r.val - 0.5) / 0.4) * w4 });
      S.t4.push(lbl);
    });

    var p4 = at(26.2, el('g', {}, g4));
    T(p4, PX, 148, 'd = 4 での比較', { 'font-size': 16, fill: C.muted });
    T(p4, PX, 198, 'DNN：5/7', { 'font-size': 28, 'font-weight': 700, fill: C.b });
    T(p4, PX, 240, 'TDNN：3/5', { 'font-size': 28, 'font-weight': 700, fill: C.b });
    T(p4, PX, 290, 'd と m のトレードオフ：', { 'font-size': 15.5, 'font-weight': 650, fill: C.ink });
    T(p4, PX, 318, '雑音分布の項 (2m+1)/(4m−1)', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 344, '平均効用の項 (d+4)/(d+8)', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 370, '（TDNN は (d+8)/(d+16)）', { 'font-size': 14, fill: C.muted });
    T(p4, PX, 412, '合成実験・自動車ローン実データ', { 'font-size': 14.5, fill: C.b, 'font-weight': 600 });
    T(p4, PX, 436, 'でも既存 2 手法を大きく下回る', { 'font-size': 14.5, fill: C.b, 'font-weight': 600 });
    T(g4, 940, 520, '出典：論文 Table 1（d = 4 に代入した理論指数）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 5: summary bounds + title card =====
    var g5 = S.g[4];
    el('rect', { x: 70, y: 36, width: 395, height: 78, rx: 12, fill: C.bsoft }, g5);
    T(g5, 267, 64, 'DNN（2 階滑らか、Theorem 8）', { 'font-size': 14.5, fill: C.b, 'text-anchor': 'middle' });
    T(g5, 267, 98, 'Õ(T^max((2m+1)/(4m−1), (d+4)/(d+8)))', { 'font-size': 16.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });

    el('rect', { x: 495, y: 36, width: 395, height: 78, rx: 12, fill: C.panel }, g5);
    T(g5, 692, 64, 'TDNN（4 階滑らか、Theorem 9）', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    T(g5, 692, 98, 'Õ(T^max((2m+1)/(4m−1), (d+8)/(d+16), 7/13))', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });

    el('text', { x: 480, y: 174, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g5).textContent = 'ARXIV 2405.06866 · 2024';
    el('text', { x: 480, y: 226, 'font-size': 29, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Dynamic Contextual Pricing with';
    el('text', { x: 480, y: 266, 'font-size': 27, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Doubly Non-Parametric Random Utility Models';
    T(g5, 480, 314, '二重ノンパラメトリック・ランダム効用モデルによる文脈つき動的価格', { 'font-size': 17, fill: C.muted, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 362, 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Elynn Chen · Xi Chen · Lan Gao · Jiayu Li';
    el('text', { x: 480, y: 408, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'arxiv.org/abs/2405.06866';
    T(g5, 480, 466, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
    items.forEach(function (it) { it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.6)); });

    // Scene 2 curve draw
    S.c2True.setAttribute('stroke-dashoffset', 700 * (1 - seg(t, 8.6, 10.6)));
    S.c2Lin.setAttribute('opacity', seg(t, 9.6, 10.6));

    // Scene 4 bars grow sequentially
    S.b4.forEach(function (b, idx) {
      var k = seg(t, 24.4 + idx * 0.45, 25.4 + idx * 0.45);
      b.el.setAttribute('width', (b.target * k).toFixed(1));
      S.t4[idx].setAttribute('opacity', seg(t, 25.0 + idx * 0.45, 25.6 + idx * 0.45));
    });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 29.5 });
})();
