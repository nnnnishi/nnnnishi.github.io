// =====================================================================
// teaser-scenes.js — F. D'Onofrio, G. Grani, M. Monaci, L. Palagi,
// Margin Optimal Classification Trees
// (Computers & Operations Research 161, 2024; arXiv:2210.10567), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scenes 1-3 share one toy 2-D dataset (模式図, modelled on the 4-partitions description in Sec. 6.1):
//   Scene 1: misclassification-count OCT — splits may pass right next to the points (orange).
//   Scene 2: MM-SVM-OCT — only the minimum margin is maximised, one split is centred (orange).
//   Scene 3: MARGOT — sum of per-node SVM objectives, every last-level split gets a wide margin (blue).
// Scene 4: UCI, depth 2, 600 s: certified optimal instances and mean MIP gap (Table 6 / Sec. 6.2.2 text).
// Scene 5: Takeaways + title card.
// Colours: orange = existing OCT MIP models (OCT-H, MM-SVM-OCT); blue = MARGOT.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg, mix = H.mix;

  var CAPTIONS = [
    { ja: '誤分類の数を最小にする多変量の最適分類木では、<span class="A">データを分けられれば分岐が点のすぐそばを通ってもよい</span>。', en: '' },
    { ja: 'MM-SVM-OCT は<span class="A">最小のマージンだけを最大にする</span>ので、中央に寄る分岐は1本だけになる。', en: '' },
    { ja: 'MARGOT は<span class="B">各ノードの SVM の目的関数を足し合わせ</span>、すべての分岐のマージンを1つの MIQP で広げる。', en: '' },
    { ja: 'UCI の 10 データで、MARGOT は <span class="B">9 つで最適性を証明し、平均ギャップは 0.3%</span> だった。', en: '' },
    { ja: 'SVM のマージンを木に組み込むと、解きやすく汎化しやすい最適分類木になる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 540;

  // ---- toy data in the unit square (deterministic) ----
  var BX = 90, BY = 480, BS = 380;            // box: x 90..470, y 100..480
  function px(x) { return BX + x * BS; }
  function py(y) { return BY - y * BS; }
  var R2 = Math.SQRT2, GAP = 0.075;           // min. perpendicular distance of the points to both diagonals
  var rnd = H.rng(20221019), PTS = [];
  while (PTS.length < 64) {
    var x = 0.04 + 0.92 * rnd(), y = 0.04 + 0.92 * rnd();
    if (Math.abs(y - x) / R2 < GAP || Math.abs(x + y - 1) / R2 < GAP) continue;
    var filled = (y > x) === (x + y > 1);      // top and bottom regions vs left and right regions
    PTS.push({ x: x, y: y, f: filled });
  }

  // segment of y = m x + q (m = +1 or -1) for x in [xa, xb], clipped to the unit square
  function clipSeg(m, q, xa, xb) {
    var lo = m > 0 ? -q : q - 1, hi = m > 0 ? 1 - q : q;
    var a = Math.max(xa, lo, 0), b = Math.min(xb, hi, 1);
    if (b < a) b = a;
    return [px(a), py(m * a + q), px(b), py(m * b + q)];
  }
  function setLine(l, s) { l.setAttribute('x1', s[0].toFixed(1)); l.setAttribute('y1', s[1].toFixed(1)); l.setAttribute('x2', s[2].toFixed(1)); l.setAttribute('y2', s[3].toFixed(1)); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    S.diag = el('g', {}, svg);   // shared diagram for scenes 1-3

    // ===== shared toy diagram =====
    var gd = S.diag;
    el('rect', { x: BX, y: BY - BS, width: BS, height: BS, fill: '#FFFFFF', stroke: C.hair, 'stroke-width': 1.5 }, gd);
    S.bands = [0, 1, 2, 3].map(function () { return el('line', { 'stroke-width': 1.8, 'stroke-dasharray': '7 6' }, gd); });
    S.lines = [0, 1, 2].map(function () { return el('line', { 'stroke-width': 4, 'stroke-linecap': 'round' }, gd); });
    S.pts = el('g', {}, gd);
    PTS.forEach(function (p) {
      el('circle', { cx: px(p.x).toFixed(1), cy: py(p.y).toFixed(1), r: 6, fill: p.f ? C.ink : '#FFFFFF', stroke: C.ink, 'stroke-width': 1.8 }, S.pts);
    });
    S.nodeLab = el('g', {}, gd);
    S.labH = ['H₀', 'H₁', 'H₂'].map(function (s) { return t2(S.nodeLab, 0, 0, s, '', { 'font-size': 16, 'font-weight': 700 }); });
    S.heads = [
      t2(gd, BX, 82, '誤分類の数を最小にする分岐（OCT-H 型）', '', { 'font-size': 17, 'font-weight': 650, fill: C.a }),
      t2(gd, BX, 82, '最小のマージンだけを広げる（MM-SVM-OCT 型）', '', { 'font-size': 17, 'font-weight': 650, fill: C.a }),
      t2(gd, BX, 82, '各ノードのマージンの和（MARGOT）', '', { 'font-size': 17, 'font-weight': 650, fill: C.b })
    ];
    t2(gd, BX + 4, 508, '● ○ はクラス、破線は最後の段の分岐のマージン', '', { 'font-size': 14, fill: C.muted });
    t2(gd, 940, 518, '模式図（論文 6.1 節の 4-partitions の説明にもとづく）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 1 text =====
    var p1 = S.p1 = el('g', {}, S.g[0]);
    t2(p1, PX, 150, '誤分類の数を最小にする', '', { 'font-size': 20, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 194, '訓練データを分けられれば、', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 222, '分岐はどこに引いてもよい。', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 272, '点のすぐそばを通る分岐でも', '', { 'font-size': 16, fill: C.a });
    t2(p1, PX, 300, '目的関数の値は変わらない。', '', { 'font-size': 16, fill: C.a });
    t2(p1, PX, 352, 'OCT-H は使う特徴量の数も罰するので、', '', { 'font-size': 15, fill: C.muted });
    t2(p1, PX, 378, '軸に平行な分岐を選びやすい。', '', { 'font-size': 15, fill: C.muted });

    // ===== Scene 2 text =====
    var p2 = S.p2 = el('g', {}, S.g[1]);
    t2(p2, PX, 150, '最小のマージンだけを最大に', '', { 'font-size': 20, 'font-weight': 700, fill: C.a });
    t2(p2, PX, 194, 'MM-SVM-OCT は全分岐の', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 222, 'マージンの最小値を広げる。', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 272, '中央に寄るのは H₂ だけで、', '', { 'font-size': 16, fill: C.a });
    t2(p2, PX, 300, 'ほかの分岐は広がらない。', '', { 'font-size': 16, fill: C.a });
    t2(p2, PX, 352, '行き先の二値変数は分岐ノードごと', '', { 'font-size': 15, fill: C.muted });
    t2(p2, PX, 378, '（(2<tspan font-size="11" dy="-7">D</tspan><tspan dy="7"> − 1) |</tspan><tspan ' + H.MI + '>I</tspan><tspan>| 個）に持つ。</tspan>', '', { 'font-size': 15, fill: C.muted });

    // ===== Scene 3 text =====
    var p3 = S.p3 = el('g', {}, S.g[2]);
    t2(p3, PX, 150, '各ノードの SVM を足し合わせる', '', { 'font-size': 20, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 200, 'min Σ<tspan font-size="12" dy="5">t</tspan><tspan dy="-5"> ( ½‖</tspan><tspan ' + H.MI + '>w</tspan><tspan font-size="12" dy="5">t</tspan><tspan dy="-5">‖² + </tspan><tspan ' + H.MI + '>C</tspan><tspan font-size="12" dy="5">t</tspan><tspan dy="-5"> Σ</tspan><tspan font-size="12" dy="5">i</tspan><tspan dy="-5"> </tspan><tspan ' + H.MI + '>ξ</tspan><tspan font-size="12" dy="5">t,i</tspan><tspan dy="-5"> )</tspan>', '', { 'font-size': 18, fill: C.ink });
    t2(p3, PX, 252, 'どの分岐でもマージンが広がり、', '', { 'font-size': 16, fill: C.b });
    t2(p3, PX, 280, '正解の境界に近づく。', '', { 'font-size': 16, fill: C.b });
    t2(p3, PX, 332, '二値変数は最後の段だけの', '', { 'font-size': 15, fill: C.muted });
    t2(p3, PX, 358, '|<tspan ' + H.MI + '>I</tspan><tspan>| · 2</tspan><tspan font-size="11" dy="-7">D−1</tspan><tspan dy="7"> 個（葉に割り当てる</tspan>', '', { 'font-size': 15, fill: C.muted });
    t2(p3, PX, 384, '定式化の半分）。', '', { 'font-size': 15, fill: C.muted });

    // ===== Scene 4: UCI results (Table 6) =====
    var g4 = S.g[3];
    t2(g4, 60, 70, 'UCI の 10 データ、深さ 2、制限時間 600 秒', '', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    t2(g4, 260, 118, '最適性を証明したデータ（10 個中）', '', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    t2(g4, 620, 118, '平均 MIP ギャップ（%）', '', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    var rows = [
      { l: 'OCT-H', s: '平均 564.3 秒', n: 1, gap: 63.7, c: C.a },
      { l: 'MM-SVM-OCT', s: '平均 482.7 秒', n: 3, gap: 18.8, c: C.a },
      { l: 'MARGOT', s: '平均 121.5 秒', n: 9, gap: 0.3, c: C.b }
    ];
    S.s4 = rows.map(function (r, i) {
      var y = 150 + i * 100;
      t2(g4, 240, y + 26, r.l, '', { 'font-size': 17, 'font-weight': 700, fill: r.c, 'text-anchor': 'end' });
      t2(g4, 240, y + 50, r.s, '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
      el('rect', { x: 260, y: y + 8, width: 260, height: 34, rx: 5, fill: '#F2F4F7' }, g4);
      var bn = el('rect', { x: 260, y: y + 8, width: 0, height: 34, rx: 5, fill: r.c }, g4);
      var tn = t2(g4, 268 + r.n * 26, y + 32, String(r.n), '', { 'font-size': 17, 'font-weight': 700, fill: r.c });
      el('rect', { x: 620, y: y + 8, width: 300, height: 34, rx: 5, fill: '#F2F4F7' }, g4);
      var bg = el('rect', { x: 620, y: y + 8, width: 0, height: 34, rx: 5, fill: r.c }, g4);
      var tg = t2(g4, 628 + Math.max(r.gap * 3, 2), y + 32, r.gap.toFixed(1), '', { 'font-size': 17, 'font-weight': 700, fill: r.c });
      return { bn: bn, tn: tn, bg: bg, tg: tg, wn: r.n * 26, wg: Math.max(r.gap * 3, 2) };
    });
    S.s4note = t2(g4, 60, 470, 'テスト精度も 10 データ中 9 つで最高（同率を含む）。Ionosphere は 93.0%（OCT-H 87.3%）。', '', { 'font-size': 15, fill: C.ink });
    t2(g4, 940, 518, '論文 Table 5・6 と 6.2.2 節から作図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: takeaways + title card =====
    var g5 = S.g[4];
    var badges = [
      { k: 'マージン最大化', d: '全分岐で SVM のマージンを広げる' },
      { k: '二値変数は半分', d: '葉のラベルの変数が要らない' },
      { k: '特徴量の選択', d: 'HFS・SFS で使う特徴量を絞る' }
    ];
    S.s5b = badges.map(function (b, i) {
      var g = el('g', {}, g5);
      var x = 60 + i * 290;
      el('rect', { x: x, y: 70, width: 270, height: 110, rx: 14, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, g);
      t2(g, x + 135, 114, b.k, '', { 'font-size': 22, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
      t2(g, x + 135, 150, b.d, '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      return g;
    });
    S.s5mid = el('g', {}, g5);
    t2(S.s5mid, 480, 236, '2 次元の合成データでは、正解の境界に最も近い分岐を引いた（論文 Figure 3・4）', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    S.s5card = el('g', {}, g5);
    el('rect', { x: 60, y: 280, width: 840, height: 190, rx: 16, fill: C.ink }, S.s5card);
    t2(S.s5card, 480, 348, 'Margin Optimal Classification Trees', '', { 'font-size': 30, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });
    t2(S.s5card, 480, 396, 'F. D’Onofrio, G. Grani, M. Monaci, L. Palagi', '', { 'font-size': 17, fill: '#CBD5E1', 'text-anchor': 'middle' });
    t2(S.s5card, 480, 432, 'Computers &amp; Operations Research 161 · 2024 · arXiv:2210.10567', '', { 'font-size': 15, fill: '#94A3B8', 'text-anchor': 'middle' });
    return S;
  }

  function render(S, t) {
    var a = [0, 1, 2, 3, 4].map(function (i) {
      var s = BOUNDS[i], e = BOUNDS[i + 1];
      return seg(t, s, s + 0.5) * (1 - seg(t, e - 0.4, e));
    });
    a.forEach(function (v, i) {
      S.g[i].setAttribute('opacity', v.toFixed(3));
      S.g[i].style.display = v > 0.002 ? '' : 'none';
    });
    // shared diagram: visible during scenes 1-3
    var ad = seg(t, 0, 0.5) * (1 - seg(t, 23.6, 24));
    S.diag.setAttribute('opacity', ad.toFixed(3));
    S.diag.style.display = ad > 0.002 ? '' : 'none';
    if (ad > 0.002) {
      var OFF = 0.07, WIDE = 0.1, NARROW = 0.036;
      var k2 = seg(t, 9.0, 10.5);           // scene 2: H2 moves to the centre
      var k3 = seg(t, 17.0, 18.8);          // scene 3: all splits move to the centre
      var kc = seg(t, 16.5, 17.5);          // colour orange -> blue
      var c0 = OFF * (1 - k3), c1 = -OFF * (1 - k3), c2 = OFF * (1 - Math.max(k2, k3));
      var col = mix(C.a, C.b, kc);
      var xi1 = (1 + c1 - c0) / 2, xi2 = (1 + c2 - c0) / 2;
      setLine(S.lines[0], clipSeg(1, c0, 0, 1));
      setLine(S.lines[1], clipSeg(-1, 1 + c1, 0, xi1));
      setLine(S.lines[2], clipSeg(-1, 1 + c2, xi2, 1));
      var lo = seg(t, 1.0, 2.2);
      S.lines.forEach(function (l) { l.setAttribute('stroke', col); l.setAttribute('opacity', lo.toFixed(3)); });
      S.pts.setAttribute('opacity', seg(t, 0.2, 1.2).toFixed(3));
      // margin bands of the last-level splits (H1: bands 0,1; H2: bands 2,3)
      var w1 = NARROW * seg(t, 10.2, 11.2) * (1 - k3) + WIDE * k3;
      var w2 = WIDE * seg(t, 9.5, 11.0);
      var o1 = Math.max(seg(t, 10.2, 11.0), k3) * (t < 8 ? 0 : 1);
      var o2 = seg(t, 9.5, 10.5) * (t < 8 ? 0 : 1);
      setLine(S.bands[0], clipSeg(-1, 1 + c1 + w1, 0, xi1 + w1 / 2));
      setLine(S.bands[1], clipSeg(-1, 1 + c1 - w1, 0, xi1 - w1 / 2));
      setLine(S.bands[2], clipSeg(-1, 1 + c2 + w2, xi2 + w2 / 2, 1));
      setLine(S.bands[3], clipSeg(-1, 1 + c2 - w2, xi2 - w2 / 2, 1));
      [o1, o1, o2, o2].forEach(function (o, i) {
        S.bands[i].setAttribute('stroke', col);
        S.bands[i].setAttribute('opacity', (0.85 * o).toFixed(3));
      });
      // node labels next to each split
      var lab = [[px(0.86 - c0) - 34, py(0.86) + 4], [px(0.1), py(0.9 + c1) - 12], [px(0.9), py(0.1 + c2) - 12]];
      S.labH.forEach(function (g, i) {
        g.querySelector('text').setAttribute('x', lab[i][0].toFixed(1));
        g.querySelector('text').setAttribute('y', lab[i][1].toFixed(1));
        g.querySelector('text').setAttribute('fill', col);
      });
      S.nodeLab.setAttribute('opacity', lo.toFixed(3));
      var hs = [1 - seg(t, 7.6, 8.2), seg(t, 7.6, 8.2) * (1 - seg(t, 15.6, 16.2)), seg(t, 15.6, 16.2)];
      S.heads.forEach(function (g, i) { g.setAttribute('opacity', hs[i].toFixed(3)); });
    }
    if (a[0] > 0.002) S.p1.setAttribute('opacity', seg(t, 2.4, 3.2).toFixed(3));
    if (a[1] > 0.002) S.p2.setAttribute('opacity', seg(t, 10.0, 10.8).toFixed(3));
    if (a[2] > 0.002) S.p3.setAttribute('opacity', seg(t, 18.0, 18.8).toFixed(3));
    if (a[3] > 0.002) {
      S.s4.forEach(function (r, i) {
        var k = seg(t, 24.4 + i * 0.7, 25.4 + i * 0.7);
        r.bn.setAttribute('width', (r.wn * k).toFixed(1));
        r.bg.setAttribute('width', (r.wg * k).toFixed(1));
        var o = seg(t, 25.0 + i * 0.7, 25.6 + i * 0.7).toFixed(3);
        r.tn.setAttribute('opacity', o); r.tg.setAttribute('opacity', o);
      });
      S.s4note.setAttribute('opacity', seg(t, 27.6, 28.4).toFixed(3));
    }
    if (a[4] > 0.002) {
      S.s5b.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 32.4 + i * 0.5, 33.0 + i * 0.5).toFixed(3)); });
      S.s5mid.setAttribute('opacity', seg(t, 34.0, 34.6).toFixed(3));
      S.s5card.setAttribute('opacity', seg(t, 34.8, 35.6).toFixed(3));
    }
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
