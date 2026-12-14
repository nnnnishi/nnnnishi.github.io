// =====================================================================
// teaser-scenes.js — Kallus & Zhou, Fairness, Welfare, and Equity in
// Personalized Pricing (FAccT 2021, arXiv:2012.11066).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–3 are schematics (labelled 模式図). Scene 4 shows the exact
// values reported in Sec. 6.1 (revenue 313.6 / 282.2 / 318.8 thousand,
// low-income take-up 24.2% / 26.7% / 27.5%). Scene 5 is the title card.
// Colours: orange = concerns (price disparity, group segmentation);
//          blue   = observational metrics and covariate-personalized pricing.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '特徴量から需要を予測して価格を個別に変えると、保護属性を使わなくても<span class="A">集団ごとに価格の分布がずれる</span>。', en: '' },
    { ja: '評価額の分布を仮定せず、<span class="B">観測できる量だけで定義した5つの観点</span>に公平性・厚生を整理した。', en: '' },
    { ja: '平均価格の差を制限すると、<span class="A">属性を使わない価格のほうが収益を失う</span>。最適価格は閉じた形で求まる（Theorem 1）。', en: '' },
    { ja: 'ワクチンの事例では、<span class="B">特徴量による個別価格が収益と低所得層の接種率をともに上げた</span>。', en: '' },
    { ja: '個別価格は条件しだいで、収益・利用の広がり・長期の便益を同時に高めうる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 610;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: covariate pricing shifts group price distributions =====
    var g1 = S.g[0];
    var ox = 80, oy = 420, w = 460, h = 280;
    el('line', { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: ox, y1: oy, x2: ox, y2: oy - h, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, ox - 6, oy - h - 12, '個別価格 ' + m('p') + '*(' + m('x') + ')', { 'font-size': 15, fill: C.muted });
    T(g1, ox + w, oy + 30, '特徴量 ' + m('x') + '（例：地域・所得の代理）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    // increasing price curve
    var d = 'M' + ox + ',' + (oy - 60);
    for (var i = 1; i <= 40; i++) {
      var u = i / 40;
      d += ' L' + (ox + u * w).toFixed(1) + ',' + (oy - 60 - 170 * (u * u * (3 - 2 * u))).toFixed(1);
    }
    S.s1Curve = el('path', { d: d, fill: 'none', stroke: C.ink, 'stroke-width': 2.6, 'stroke-dasharray': 800, 'stroke-dashoffset': 800 }, g1);
    var rng = H.rng(7);
    S.s1Dots = [];
    for (var k = 0; k < 36; k++) {
      var isA = k % 2 === 0;
      var ux = isA ? 0.45 + 0.5 * rng() : 0.05 + 0.5 * rng();
      var px = ox + ux * w;
      var py = oy - 60 - 170 * (ux * ux * (3 - 2 * ux));
      var c = el('circle', { cx: px.toFixed(1), cy: py.toFixed(1), r: 6, fill: isA ? C.a : C.b, opacity: 0 }, g1);
      S.s1Dots.push({ c: c, k: k });
    }
    var leg = at(3.0, el('g', {}, g1));
    el('circle', { cx: 110, cy: 482, r: 6, fill: C.a }, leg);
    T(leg, 124, 487, '集団 ' + m('A') + ' = ' + m('a'), { 'font-size': 14, fill: C.a, 'font-weight': 650 });
    el('circle', { cx: 250, cy: 482, r: 6, fill: C.b }, leg);
    T(leg, 264, 487, '集団 ' + m('A') + ' = ' + m('b'), { 'font-size': 14, fill: C.b, 'font-weight': 650 });

    var p1 = at(1.2, el('g', {}, g1));
    T(p1, PX, 140, '特徴量による個別価格', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 178, '売り手に見えるのは買ったかどうかだけ', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 226, '属性 ' + m('A') + ' を使わなくても', { 'font-size': 15, fill: C.a, 'font-weight': 650 });
    T(p1, PX, 252, '特徴量の分布の違いで', { 'font-size': 15, fill: C.a, 'font-weight': 650 });
    T(p1, PX, 278, '平均価格に差が出る', { 'font-size': 15, fill: C.a, 'font-weight': 650 });
    T(p1, PX, 330, '何が不公平かは財で変わる', { 'font-size': 14.5, fill: C.muted });
    T(p1, PX, 356, '融資・保険／消費財／公共性のある財', { 'font-size': 14.5, fill: C.muted });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: five observational notions =====
    var g2 = S.g[1];
    var cards = [
      { t: '価格の平等', s: 'P ⊥ A、平均価格の差', col: C.a, bg: '#FCEBDF' },
      { t: 'モデルの誤差の公平性', s: '推定による価格のずれ', col: C.a, bg: '#FCEBDF' },
      { t: '利用の広がりと平等', s: 'E[D(P)]、集団間の差', col: C.b, bg: C.bsoft },
      { t: '配分の効率', s: '評価額と価格の一致度', col: C.b, bg: C.bsoft },
      { t: '長期の効果', s: '購入後の結果 E[Y(D(P))]', col: C.b, bg: C.bsoft }
    ];
    S.s2Cards = [];
    cards.forEach(function (cd, idx) {
      var y = 100 + idx * 74;
      var g = el('g', { opacity: 0 }, g2);
      el('rect', { x: 80, y: y, width: 440, height: 60, rx: 10, fill: cd.bg, stroke: cd.col, 'stroke-width': 1.6 }, g);
      T(g, 100, y + 26, (idx + 1) + '. ' + cd.t, { 'font-size': 16, 'font-weight': 700, fill: cd.col });
      T(g, 100, y + 48, cd.s, { 'font-size': 13.5, fill: C.ink });
      S.s2Cards.push({ g: g, idx: idx });
    });
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 150, '観測できる量だけで定義', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p2, PX, 190, '価格・購入の有無・購入後の結果', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 238, '評価額は見えず、表に出た選好を', { 'font-size': 14.5, fill: C.muted });
    T(p2, PX, 262, 'そのまま厚生とみなすのも疑わしい', { 'font-size': 14.5, fill: C.muted });
    T(p2, PX, 318, '財の種類ごとに重要な観点が違う', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    T(p2, PX, 344, '（論文の Table 1）', { 'font-size': 14, fill: C.muted });
    T(g2, 940, 520, '論文 4 節の分類を整理', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: price parity constraint =====
    var g3 = S.g[2];
    var by = 400;
    el('line', { x1: 80, y1: by, x2: 520, y2: by, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, 80, 112, '集団ごとの平均価格', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    S.s3BarA = el('rect', { x: 120, y: by - 240, width: 90, height: 240, rx: 6, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, g3);
    S.s3BarB = el('rect', { x: 250, y: by - 140, width: 90, height: 140, rx: 6, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, g3);
    T(g3, 165, by + 24, m('A') + ' = ' + m('a'), { 'font-size': 14, fill: C.a, 'text-anchor': 'middle' });
    T(g3, 295, by + 24, m('A') + ' = ' + m('b'), { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    S.s3Gap = el('line', { x1: 380, y1: by - 240, x2: 380, y2: by - 140, stroke: C.ink, 'stroke-width': 2.4 }, g3);
    S.s3GapLbl = el('text', { x: 392, y: by - 185, 'font-size': 16, 'font-weight': 700, fill: C.ink }, g3);
    S.s3GapLbl.textContent = '差 ≤ Γ';
    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX, 140, '平均価格の差の制約（式 (2)）', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    T(p3, PX, 178, '線形の需要 ' + m('β') + '<tspan baseline-shift="sub" font-size="11">a</tspan>' + m('p') + ' + ' + m('D') + '(' + m('x') + ', ' + m('a') + ') のもとで', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 204, '最適価格を閉じた形で導く（Theorem 1）', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 256, '属性を使わない価格は', { 'font-size': 15.5, 'font-weight': 700, fill: C.a });
    T(p3, PX, 282, '属性を使う価格より収益が低い', { 'font-size': 15.5, 'font-weight': 700, fill: C.a });
    T(p3, PX, 330, '一部の ' + m('x') + ' では属性を使うほうが', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 354, '両集団とも安くなりうる（Prop. 1）', { 'font-size': 14.5, fill: C.ink });
    T(g3, 940, 520, '模式図（論文 5.1 節）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: vaccine case study (exact values) =====
    var g4 = S.g[3];
    var labels = ['一律の独占価格', '集団別の価格', '個別価格 p*(X)'];
    var rev = [313.6, 282.2, 318.8], tk = [24.2, 26.7, 27.5];
    var cols = [C.muted, C.a, C.b], fills = [C.panel, '#FCEBDF', C.bsoft];
    T(g4, 80, 110, '期待収益（千）', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    T(g4, 500, 110, '低所得層の期待接種率', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    el('line', { x1: 70, y1: 420, x2: 440, y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: 490, y1: 420, x2: 880, y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.s4 = [];
    for (var j = 0; j < 3; j++) {
      var rx = 90 + j * 118, tx = 510 + j * 124;
      var rr = el('rect', { x: rx, y: 420, width: 86, height: 0, rx: 5, fill: fills[j], stroke: cols[j], 'stroke-width': 1.8 }, g4);
      var tr = el('rect', { x: tx, y: 420, width: 86, height: 0, rx: 5, fill: fills[j], stroke: cols[j], 'stroke-width': 1.8 }, g4);
      var rl = el('text', { x: rx + 43, y: 410, 'font-size': 16, 'font-weight': 700, fill: cols[j], 'text-anchor': 'middle', opacity: 0 }, g4);
      rl.textContent = rev[j].toFixed(1);
      var tl = el('text', { x: tx + 43, y: 410, 'font-size': 16, 'font-weight': 700, fill: cols[j], 'text-anchor': 'middle', opacity: 0 }, g4);
      tl.textContent = tk[j].toFixed(1) + '%';
      T(g4, rx + 43, 444, labels[j], { 'font-size': 12.5, fill: cols[j], 'text-anchor': 'middle' });
      T(g4, tx + 43, 444, labels[j], { 'font-size': 12.5, fill: cols[j], 'text-anchor': 'middle' });
      S.s4.push({ rr: rr, tr: tr, rl: rl, tl: tl, rh: rev[j] / 330 * 250, th: tk[j] / 30 * 250, j: j });
    }
    T(g4, 940, 520, '数値は論文 6.1 節の本文（N = 1116 の調査）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: takeaway + title card =====
    var g5 = S.g[4];
    var card = at(32.4, el('g', {}, g5));
    var boxes = [
      { x: 76, t: '指標の分類', v: '5 つの観点', s: '観測できる量で定義（4 節）', col: C.b, bg: C.bsoft },
      { x: 356, t: '平等の制約', v: '閉じた形の価格', s: 'Theorem 1・Corollary 1', col: C.a, bg: '#FCEBDF' },
      { x: 636, t: 'ワクチンの事例', v: '318.8 千・27.5%', s: '収益と低所得層の接種率', col: C.b, bg: C.bsoft }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card);
      T(card, b.x + 126, 144, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 182, b.v, { 'font-size': 22, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 212, b.s, { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card);
    T(card, 76, 304, 'FAccT 2021 · arXiv:2012.11066', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card, 76, 348, 'Fairness, Welfare, and Equity in Personalized Pricing', { 'font-size': 26, 'font-weight': 700, fill: C.ink });
    T(card, 76, 392, 'Nathan Kallus · Angela Zhou (Cornell University and Cornell Tech)', { 'font-size': 15, fill: C.muted });
    T(card, 76, 430, 'https://doi.org/10.1145/3442188.3445895', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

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

    // Scene 1
    S.s1Curve.setAttribute('stroke-dashoffset', (800 * (1 - seg(t, 0.4, 2.4))).toFixed(1));
    S.s1Dots.forEach(function (d) {
      d.c.setAttribute('opacity', seg(t, 2.4 + d.k * 0.08, 2.8 + d.k * 0.08).toFixed(3));
    });

    // Scene 2
    S.s2Cards.forEach(function (c) {
      c.g.setAttribute('opacity', seg(t, 8.6 + c.idx * 0.9, 9.2 + c.idx * 0.9).toFixed(3));
    });

    // Scene 3: gap shrinks to Gamma
    var k3 = seg(t, 18.5, 21.5);
    var by = 400, hA = 240 - 60 * k3, hB = 140 + 40 * k3;
    S.s3BarA.setAttribute('y', (by - hA).toFixed(1));
    S.s3BarA.setAttribute('height', hA.toFixed(1));
    S.s3BarB.setAttribute('y', (by - hB).toFixed(1));
    S.s3BarB.setAttribute('height', hB.toFixed(1));
    S.s3Gap.setAttribute('y1', (by - hA).toFixed(1));
    S.s3Gap.setAttribute('y2', (by - hB).toFixed(1));
    S.s3GapLbl.setAttribute('y', (by - (hA + hB) / 2 + 5).toFixed(1));
    S.s3GapLbl.setAttribute('opacity', seg(t, 20.5, 21.5).toFixed(3));

    // Scene 4
    S.s4.forEach(function (s) {
      var kr = seg(t, 24.6 + s.j * 0.6, 25.6 + s.j * 0.6);
      var kt = seg(t, 27.0 + s.j * 0.6, 28.0 + s.j * 0.6);
      s.rr.setAttribute('y', (420 - s.rh * kr).toFixed(1));
      s.rr.setAttribute('height', (s.rh * kr).toFixed(1));
      s.rl.setAttribute('y', (412 - s.rh * kr).toFixed(1));
      s.rl.setAttribute('opacity', kr.toFixed(3));
      s.tr.setAttribute('y', (420 - s.th * kt).toFixed(1));
      s.tr.setAttribute('height', (s.th * kt).toFixed(1));
      s.tl.setAttribute('y', (412 - s.th * kt).toFixed(1));
      s.tl.setAttribute('opacity', kt.toFixed(3));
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
