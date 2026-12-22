// =====================================================================
// teaser-scenes.js — Z. Heile, H. McTavish, M. Seltzer, C. Rudin,
// ArborEnum: Rashomon Sets for Decision Trees with Continuous Features via Exact,
// Approximate, and Anytime Algorithms (arXiv:2608.04310v4, AAAI 2027), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: Coarse binarization of a continuous feature keeps only a few thresholds (模式図).
// Scene 2: Exhaustive binarization: number of columns per dataset (Appendix "Datasets", Table 1/7).
// Scene 3: ArborEnum's interval pruning around a failed threshold (模式図, toy numbers).
// Scene 4: Bike runtimes on a log scale (Table 7, lambda = 0.02) + headline counts.
// Scene 5: Takeaway badges + title card.
// Colours: orange = enumeration that needs binary features (coarse / exhaustive binarization,
//          existing methods); blue = ArborEnum (threshold pruning, LicketySNIP, anytime).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg, ease = H.ease;

  var CAPTIONS = [
    { ja: '既存のラショモン集合の列挙は二値の特徴量が前提で、連続の特徴量を<span class="A">粗く二値化すると、残りのしきい値を使う木を見落とす</span>。', en: '' },
    { ja: '<span class="A">すべてのしきい値を列にすると Helena では 1,540,012 列</span>になり、既存の 4 手法はどれも 100 時間以内に終わらない。', en: '' },
    { ja: 'ArborEnum は予算を Δ 超えたしきい値から<span class="B">標本の距離が Δ 未満のしきい値をまとめて枝刈り</span>し、連続の特徴量のまま列挙する。', en: '' },
    { ja: 'Bike では厳密版が SORTeD より約 63 倍速く、<span class="B">LicketySNIP を使う近似版は 8 秒ほどで終わる</span>。', en: '' },
    { ja: '厳密・近似・任意時間の 3 つから計算資源に合わせて選べ、連続の特徴量のラショモン集合を二値化せずに扱える。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 680;
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: coarse binarization of one continuous feature (schematic) =====
    var g1 = S.g[0];
    t2(g1, 60, 84, '連続の特徴量 ' + m('x') + ' の 16 標本と、隣り合う値の間の 15 本のしきい値', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: 70, y1: 250, x2: 600, y2: 250, stroke: C.ink, 'stroke-width': 1.6 }, g1);
    t2(g1, 612, 255, m('x'), '', { 'font-size': 16, fill: C.ink });
    var cls = [1, 1, 0, 1, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0];
    var px = function (i) { return 90 + i * 33; };
    S.dots = cls.map(function (c, i) {
      return el('circle', { cx: px(i), cy: 250, r: 8, fill: c ? C.ink : '#FFFFFF', stroke: C.ink, 'stroke-width': 1.6 }, g1);
    });
    S.ticks = [];
    var keep = { 3: 1, 7: 1, 11: 1 };
    for (var k = 0; k < 15; k++) {
      var x = (px(k) + px(k + 1)) / 2;
      var tk = el('line', { x1: x, y1: 140, x2: x, y2: 236, stroke: keep[k] ? C.a : '#8A94A3', 'stroke-width': keep[k] ? 3 : 1.4, 'stroke-dasharray': keep[k] ? '' : '4 3' }, g1);
      S.ticks.push({ e: tk, keep: !!keep[k] });
    }
    S.keepLbl = t2(g1, 335, 128, '粗い二値化で残す 3 本（橙）', '', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    S.legend1 = el('g', {}, g1);
    el('circle', { cx: 90, cy: 304, r: 7, fill: C.ink }, S.legend1);
    t2(S.legend1, 104, 309, 'クラス 1', '', { 'font-size': 14, fill: C.ink });
    el('circle', { cx: 200, cy: 304, r: 7, fill: '#FFFFFF', stroke: C.ink, 'stroke-width': 1.6 }, S.legend1);
    t2(S.legend1, 214, 309, 'クラス 0', '', { 'font-size': 14, fill: C.ink });
    t2(S.legend1, 70, 352, '点線のしきい値で分ける木は、二値化した列の中に', '', { 'font-size': 15, fill: C.muted });
    t2(S.legend1, 70, 378, 'ないので、ラショモン集合の計算から外れる。', '', { 'font-size': 15, fill: C.muted });

    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 140, '既存の列挙の前提', '', { 'font-size': 19, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 182, 'TreeFARMS・SORTeD・', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 208, 'PRAXIS・RESPLIT は', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 234, '二値の特徴量を入力に取る。', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 286, '連続の特徴量は先に', '', { 'font-size': 15, fill: C.muted });
    t2(p1, PX, 312, 'しきい値を選んで', '', { 'font-size': 15, fill: C.muted });
    t2(p1, PX, 338, '0/1 の列にする必要がある。', '', { 'font-size': 15, fill: C.muted });
    t2(g1, 940, 518, '模式図（論文 1・3 節）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: exhaustive binarization = many columns (numbers from the paper) =====
    var g2 = S.g[1];
    t2(g2, 60, 84, 'すべてのしきい値を列にしたときの列の数 Σ(u − 1)（対数目盛）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var rows2 = [
      { n: 'Bike', v: 279, ex: 'SORTeD 86,351 秒' },
      { n: 'Diamonds', v: 2074, ex: '厳密な既存手法は終わらず' },
      { n: 'Abalone', v: 6039, ex: '既存の 4 手法は終わらず' },
      { n: 'Adult', v: 27237, ex: '既存の 4 手法は終わらず' },
      { n: 'Credit', v: 174581, ex: '既存の 4 手法は終わらず' },
      { n: 'Helena', v: 1540012, ex: '既存の 4 手法は終わらず' }
    ];
    var L0 = 2, L1 = 6.3, X0 = 170, W2 = 360;
    S.bars2 = rows2.map(function (r, i) {
      var y = 100 + i * 60;
      t2(g2, X0 - 12, y + 25, r.n, '', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'end' });
      el('rect', { x: X0, y: y + 6, width: W2, height: 28, rx: 5, fill: '#F2F4F7' }, g2);
      var w = W2 * (Math.log10(r.v) - L0) / (L1 - L0);
      var bar = el('rect', { x: X0, y: y + 6, width: 0, height: 28, rx: 5, fill: i === 5 ? C.a : '#E9967A' }, g2);
      var lbl = t2(g2, X0 + w + 8, y + 26, r.v.toLocaleString('en-US'), '', { 'font-size': 15, 'font-weight': 700, fill: i === 5 ? C.a : C.ink });
      var ex = t2(g2, X0, y + 52, r.ex, '', { 'font-size': 13, fill: i === 0 ? C.ink : C.a });
      return { bar: bar, lbl: lbl, ex: ex, w: w, t0: 8.6 + i * 0.5 };
    });
    t2(g2, X0, 474, '小さい字：既存の 4 手法の結果（λ = 0.02）', '', { 'font-size': 13, fill: C.muted });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX + 10, 150, '探索が膨らむ', '', { 'font-size': 19, 'font-weight': 700, fill: C.a });
    t2(p2, PX + 10, 192, '二値の特徴量 20 個・深さ 4', '', { 'font-size': 15, fill: C.ink });
    t2(p2, PX + 10, 218, 'でも木は約 8.4 × 10¹⁸ 本。', '', { 'font-size': 15, fill: C.ink });
    t2(p2, PX + 10, 270, '列が数千〜百万を超えると', '', { 'font-size': 15, fill: C.muted });
    t2(p2, PX + 10, 296, '100 時間・128 GB 以内に', '', { 'font-size': 15, fill: C.muted });
    t2(p2, PX + 10, 322, '終わらなくなる。', '', { 'font-size': 15, fill: C.muted });
    t2(g2, 940, 518, '列の数は論文の付録 Datasets、実行時間は Table 7（d = 5）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: interval pruning (schematic, toy numbers) =====
    var g3 = S.g[2];
    t2(g3, 60, 84, '予算 ε = 60 のもとで、しきい値 7 の代理の値が 68（Δ = 8）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var dist = [21, 17, 14, 12, 9, 6, 3, 0, 2, 5, 7, 10, 13, 15, -1, -1];
    S.cells3 = dist.map(function (dv, i) {
      var x = 60 + i * 35;
      var g = el('g', {}, g3);
      var r = el('rect', { x: x, y: 150, width: 30, height: 34, rx: 6, fill: '#FFFFFF', stroke: '#CBD2DC', 'stroke-width': 1.4 }, g);
      var tx = el('text', { x: x + 15, y: 173, 'font-size': 14, 'font-weight': 650, 'text-anchor': 'middle', fill: C.ink }, g);
      tx.textContent = String(i);
      var dt = el('text', { x: x + 15, y: 212, 'font-size': 14, 'text-anchor': 'middle', fill: dv >= 0 && dv < 8 ? C.a : C.muted }, g);
      dt.textContent = dv < 0 ? '—' : String(dv);
      return { r: r, tx: tx, dt: dt, dv: dv };
    });
    t2(g3, 52, 173, '番号', '', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    S.distLbl = t2(g3, 52, 212, '距離', '', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    S.fail3 = t2(g3, 60 + 7 * 35 + 15, 136, 'P = 68 > ε', '', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    S.prune3 = el('g', {}, g3);
    el('path', { d: 'M 235 232 L 235 244 L 440 244 L 440 232', fill: 'none', stroke: C.a, 'stroke-width': 2 }, S.prune3);
    t2(S.prune3, 337, 268, '距離 &lt; 8 → まとめて枝刈り', '', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    S.const3 = el('g', {}, g3);
    t2(S.const3, 582, 268, '定数', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.queue3 = el('g', {}, g3);
    el('rect', { x: 60, y: 300, width: 556, height: 92, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, S.queue3);
    t2(S.queue3, 80, 330, '残る区間 [0, 4] と [11, 13] の中点 2 と 12 を次に評価', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(S.queue3, 80, 360, '予算内なら分岐を加えて左右の小区間を戻し、', '', { 'font-size': 14, fill: C.ink });
    t2(S.queue3, 80, 382, '超えたら同じ規則で近くを捨てる', '', { 'font-size': 14, fill: C.ink });

    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 140, 'なぜ捨ててよいか', '', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 180, 'しきい値を動かして', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 204, '行き先が変わる標本が k 個なら', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 228, '代理の値も k までしか', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 252, '変わらないとみなす。', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 300, '最適な代理ならこの仮定が', '', { 'font-size': 15, fill: C.muted });
    t2(p3, PX, 324, '成り立ち、列挙は厳密になる。', '', { 'font-size': 15, fill: C.muted });
    t2(p3, PX, 372, '近似の代理 LicketySNIP にも', '', { 'font-size': 15, fill: C.b });
    t2(p3, PX, 396, '同じ規則を使う。', '', { 'font-size': 15, fill: C.b });
    t2(g3, 940, 518, '模式図（論文 3 節、番号と距離は説明用の値）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Bike runtimes (Table 7, lambda = 0.02, d = 5, eps = 0.03) =====
    var g4 = S.g[3];
    t2(g4, 60, 84, 'Bike の実行時間（秒、対数目盛。λ = 0.02、d = 5、全しきい値）', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    var methods = [
      { n: 'LSR', v: 7.58, col: C.b },
      { n: 'SNIP+GR', v: 7.95, col: C.b },
      { n: 'SNIP', v: 27.05, col: C.b },
      { n: 'OPT（厳密）', v: 1379.90, col: C.b },
      { n: 'PRAXIS', v: 116.84, col: C.a },
      { n: 'RESPLIT', v: 3813.08, col: C.a },
      { n: 'SORTeD', v: 86351.11, col: C.a },
      { n: 'TreeFARMS', v: -1, col: C.a }
    ];
    var B0 = 186, BW = 360, LMAX = 5.2;
    S.bars4 = methods.map(function (it, i) {
      var y = 102 + i * 46;
      t2(g4, B0 - 12, y + 24, it.n, '', { 'font-size': 15, 'font-weight': 650, fill: it.col, 'text-anchor': 'end' });
      el('rect', { x: B0, y: y + 6, width: BW, height: 26, rx: 5, fill: '#F2F4F7' }, g4);
      var w = it.v > 0 ? BW * Math.log10(it.v) / LMAX : 0;
      var bar = el('rect', { x: B0, y: y + 6, width: 0, height: 26, rx: 5, fill: it.col }, g4);
      var txt = it.v > 0 ? it.v.toLocaleString('en-US', { maximumFractionDigits: 2 }) : '100 時間以内に終わらず';
      var lbl = t2(g4, it.v > 0 ? B0 + w + 8 : B0 + 10, y + 25, txt, '', { 'font-size': 14, 'font-weight': 700, fill: it.col });
      return { bar: bar, lbl: lbl, w: w, t0: 24.6 + i * 0.4 };
    });
    t2(g4, B0, 484, '1', '', { 'font-size': 13, fill: C.muted });
    t2(g4, B0 + BW * 2 / LMAX, 484, '100', '', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    t2(g4, B0 + BW * 4 / LMAX, 484, '10⁴', '', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });

    var p4 = S.p4 = el('g', {}, g4);
    el('rect', { x: 640, y: 104, width: 296, height: 110, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, p4);
    t2(p4, 658, 132, '厳密な列挙が終わったデータ', '', { 'font-size': 14, fill: C.b, 'font-weight': 650 });
    t2(p4, 658, 172, '14 / 20', '', { 'font-size': 32, 'font-weight': 700, fill: C.b });
    t2(p4, 658, 200, 'SORTeD 6、TreeFARMS 2', '', { 'font-size': 14, fill: C.ink });
    el('rect', { x: 640, y: 228, width: 296, height: 110, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, p4);
    t2(p4, 658, 256, '近似版の再現率（20 データ・3 つの λ）', '', { 'font-size': 14, fill: C.b, 'font-weight': 650 });
    t2(p4, 658, 296, '≥ 94.5%', '', { 'font-size': 32, 'font-weight': 700, fill: C.b });
    t2(p4, 658, 324, 'LicketySNIP を使う 2 つの近似版', '', { 'font-size': 14, fill: C.ink });
    el('rect', { x: 640, y: 352, width: 296, height: 92, rx: 12, fill: '#F2F4F7', stroke: '#CBD2DC', 'stroke-width': 1.4 }, p4);
    t2(p4, 658, 380, '任意時間版の余分な時間', '', { 'font-size': 14, 'font-weight': 650, fill: C.ink });
    t2(p4, 658, 420, '中央値 2.7%', '', { 'font-size': 24, 'font-weight': 700, fill: C.b });
    t2(g4, 940, 518, '論文の Table 2・Table 7・Table 22 の報告値から作図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: takeaway + title card =====
    var g5 = S.g[4];
    var badges = [
      { x: 60, w: 266, t1: '厳密版', t2: '順序を使うしきい値の枝刈り' },
      { x: 347, w: 266, t1: '近似版', t2: '代理 LicketySNIP で高速化' },
      { x: 634, w: 266, t1: '任意時間版', t2: 'しきい値を増やして収束' }
    ];
    badges.forEach(function (b) {
      el('rect', { x: b.x, y: 44, width: b.w, height: 68, rx: 12, fill: C.bsoft }, g5);
      t2(g5, b.x + b.w / 2, 72, b.t1, '', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
      t2(g5, b.x + b.w / 2, 98, b.t2, '', { 'font-size': 16, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 160, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g5).textContent = 'AAAI 2027 · ARXIV:2608.04310';
    el('text', { x: 480, y: 204, 'font-size': 25, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'ArborEnum: Rashomon Sets for Decision Trees';
    el('text', { x: 480, y: 238, 'font-size': 25, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'with Continuous Features via Exact,';
    el('text', { x: 480, y: 272, 'font-size': 25, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Approximate, and Anytime Algorithms';
    t2(g5, 480, 316, '連続の特徴量を持つ決定木のラショモン集合', '', { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 364, 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Zakk Heile, Hayden McTavish, Margo Seltzer, Cynthia Rudin';
    el('text', { x: 480, y: 392, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'Duke University · University of British Columbia';
    el('text', { x: 480, y: 432, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'arxiv.org/abs/2608.04310';
    t2(g5, 480, 476, '非公式の解説（著者によるものではありません）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
    // Scene 1: all thresholds appear, then the non-kept ones fade
    S.ticks.forEach(function (tk, i) {
      var on = seg(t, 0.8 + i * 0.08, 1.2 + i * 0.08);
      var fade = tk.keep ? 1 : 1 - 0.75 * seg(t, 3.4, 4.4);
      tk.e.setAttribute('opacity', on * fade);
    });
    S.keepLbl.setAttribute('opacity', seg(t, 3.6, 4.4));
    S.legend1.setAttribute('opacity', seg(t, 4.4, 5.2));
    S.p1.setAttribute('opacity', seg(t, 2.0, 2.8));

    // Scene 2
    S.bars2.forEach(function (b) {
      var p = ease(seg(t, b.t0, b.t0 + 0.7));
      b.bar.setAttribute('width', b.w * p);
      b.lbl.setAttribute('opacity', seg(t, b.t0 + 0.4, b.t0 + 0.8));
      b.ex.setAttribute('opacity', seg(t, b.t0 + 0.6, b.t0 + 1.0));
    });
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));

    // Scene 3: evaluate 7 -> show distances -> prune 5..10 -> constant 14,15 -> queue
    var sFail = seg(t, 17.0, 17.6), sDist = seg(t, 18.0, 18.8), sPrune = seg(t, 19.4, 20.2), sConst = seg(t, 20.6, 21.2), sQ = seg(t, 21.6, 22.4);
    S.cells3.forEach(function (c, i) {
      var fill = '#FFFFFF', stroke = '#CBD2DC', tc = C.ink;
      if (i === 7 && sFail > 0.5) { fill = C.a; stroke = C.a; tc = '#FFFFFF'; }
      else if (i >= 5 && i <= 10 && sPrune > 0.5) { fill = '#FCEBDF'; stroke = C.a; tc = C.a; }
      else if ((i === 4 || i === 11) && sPrune > 0.5) { stroke = C.b; tc = C.b; }
      else if (i >= 14 && sConst > 0.5) { fill = '#E5E8ED'; tc = '#8A94A3'; }
      else if ((i === 2 || i === 12) && sQ > 0.5) { fill = C.bsoft; stroke = C.b; tc = C.b; }
      c.r.setAttribute('fill', fill); c.r.setAttribute('stroke', stroke); c.tx.setAttribute('fill', tc);
      c.dt.setAttribute('opacity', c.dv < 0 ? sConst : sDist);
    });
    S.distLbl.setAttribute('opacity', sDist);
    S.fail3.setAttribute('opacity', sFail);
    S.prune3.setAttribute('opacity', sPrune);
    S.const3.setAttribute('opacity', sConst);
    S.queue3.setAttribute('opacity', sQ);
    S.p3.setAttribute('opacity', seg(t, 18.4, 19.2));

    // Scene 4
    S.bars4.forEach(function (b) {
      var p = ease(seg(t, b.t0, b.t0 + 0.7));
      b.bar.setAttribute('width', b.w * p);
      b.lbl.setAttribute('opacity', seg(t, b.t0 + 0.4, b.t0 + 0.8));
    });
    S.p4.setAttribute('opacity', seg(t, 28.2, 29.0));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30.5 });
})();
