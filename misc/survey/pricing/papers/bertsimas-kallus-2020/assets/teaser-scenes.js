// =====================================================================
// teaser-scenes.js — Bertsimas & Kallus, From Predictive to Prescriptive
// Analytics (Management Science 66(3), 2020; arXiv:1402.5481v4).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 shows the
// coefficients of prescriptiveness reported in Sec. 6.5. Scene 5 is the
// summary with the title card.
// Colours: orange = SAA and point-prediction-driven decisions,
//          blue   = weighted predictive prescriptions.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '補助データ X を見てから決定 z を選びたい。<span class="A">X を無視する SAA</span> も <span class="A">点予測を代入する方法</span>も、データを増やしても最適に届かない。', en: '' },
    { ja: '<span class="B">k 近傍・木・ランダムフォレストなどで過去の観測に重みを付け</span>、重み付きの費用の和を最小にする。', en: '' },
    { ja: '価格のように決定が需要を動かす場合は、<span class="B">過去の価格も X に加えて重みを作る</span>。過去の価格が X で説明できれば漸近最適になる。', en: '' },
    { ja: 'メディア商品の在庫配分の実データで、<span class="B">処方性の係数 P は 0.88</span>。点予測による決定（0.40〜0.57）の改善をほぼ倍にした。', en: '' },
    { ja: '予測モデルを最適化につなぐ一般的な枠組みを示し、計算しやすさと漸近最適性、打ち切りデータへの拡張を与えた。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 620;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sub(b, s) { return m(b) + '<tspan baseline-shift="sub" font-size="11">' + s + '</tspan>'; }

  var LOC = [['Munich', 0.89, 0.56], ['Paris', 0.90, 0.57], ['Waterloo', 0.85, 0.50], ['The Hague', 0.86, 0.40]];

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };
    var rnd = H.rng(3);

    // ===== Scene 1: schematic convergence curves =====
    var g1 = S.g[0];
    var ox = 100, oy = 420, W = 440, Hh = 270;
    el('line', { x1: ox, y1: oy, x2: ox + W, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: ox, y1: oy, x2: ox, y2: oy - Hh, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, ox - 6, oy - Hh - 12, '真の分布での費用（小さいほど良い）', { 'font-size': 13.5, fill: C.muted });
    T(g1, ox + W, oy + 28, '訓練データの数 ' + m('N'), { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'end' });
    function curve(f) { var d = ''; for (var k = 0; k <= 40; k++) { var u = k / 40; d += (k ? ' L' : 'M') + (ox + u * W).toFixed(1) + ',' + (oy - f(u) * Hh).toFixed(1); } return d; }
    el('line', { x1: ox, y1: oy - 0.18 * Hh, x2: ox + W, y2: oy - 0.18 * Hh, stroke: C.ink, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, g1);
    T(g1, ox + W - 4, oy - 0.18 * Hh + 22, '完全情報の最適', { 'font-size': 13, fill: C.ink, 'text-anchor': 'end' });
    S.c = [
      el('path', { d: curve(function (u) { return 0.62 + 0.3 * Math.exp(-u * 8); }), fill: 'none', stroke: C.a, 'stroke-width': 2.6 }, g1),
      el('path', { d: curve(function (u) { return 0.47 + 0.35 * Math.exp(-u * 6); }), fill: 'none', stroke: C.a, 'stroke-width': 2.6, 'stroke-dasharray': '7 4' }, g1),
      el('path', { d: curve(function (u) { return 0.2 + 0.75 * Math.exp(-u * 4); }), fill: 'none', stroke: C.b, 'stroke-width': 3 }, g1)
    ];
    S.cl = [
      T(g1, ox + W + 6, oy - 0.62 * Hh + 5, 'SAA', { 'font-size': 13.5, 'font-weight': 700, fill: C.a }),
      T(g1, ox + W + 6, oy - 0.47 * Hh + 5, '点予測', { 'font-size': 13.5, 'font-weight': 700, fill: C.a }),
      T(g1, ox + W + 6, oy - 0.25 * Hh + 5, '提案', { 'font-size': 13.5, 'font-weight': 700, fill: C.b })
    ];
    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX + 20, 160, '条件付きの確率的最適化', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX + 20, 200, 'min ' + m('E') + '[ ' + m('c') + '(' + m('z') + '; ' + m('Y') + ') | ' + m('X') + ' = ' + m('x') + ' ]', { 'font-size': 16, fill: C.ink });
    T(p1, PX + 20, 248, 'SAA：' + m('X') + ' を無視', { 'font-size': 15, fill: C.a, 'font-weight': 650 });
    T(p1, PX + 20, 278, '点予測：残る不確実性を無視', { 'font-size': 15, fill: C.a, 'font-weight': 650 });
    T(p1, PX + 20, 326, 'どちらも最適でない値に収束', { 'font-size': 15, fill: C.ink });
    T(g1, 940, 520, '模式図（論文 1.1 節の合成例の傾向を描いた）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: weights =====
    var g2 = S.g[1];
    var bx = 80, bw = 480, by = 390;
    el('line', { x1: bx, y1: by, x2: bx + bw, y2: by, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, bx + bw, by + 28, '補助データ ' + m('X'), { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g2, bx, 128, '過去の観測 (' + sub('x', 'i') + ', ' + sub('y', 'i') + ')：円の大きさが重み ' + sub('w', 'i') + '(' + m('x') + ')', { 'font-size': 14, fill: C.muted });
    S.pts = [];
    for (var i = 0; i < 26; i++) {
      var u = (i + 0.5) / 26 + (rnd() - 0.5) * 0.02;
      var yv = 0.5 + 0.3 * Math.sin(u * 5) + (rnd() - 0.5) * 0.25;
      var c = el('circle', { cx: bx + u * bw, cy: by - 30 - yv * 200, r: 3, fill: C.b, 'fill-opacity': 0.75 }, g2);
      S.pts.push({ c: c, u: u });
    }
    S.xl = el('line', { y1: 140, y2: by + 6, stroke: C.b, 'stroke-width': 2.4, 'stroke-dasharray': '6 4' }, g2);
    S.xt = el('text', { y: by + 50, 'font-size': 14, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' }, g2);
    S.xt.textContent = '新しい x';
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 150, '重み付きの処方', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p2, PX, 192, sub('ẑ', 'N') + '(' + m('x') + ') ∈ argmin Σ ' + sub('w', 'i') + '(' + m('x') + ') ' + m('c') + '(' + m('z') + '; ' + sub('y', 'i') + ')', { 'font-size': 15.5, 'font-weight': 650, fill: C.ink });
    T(p2, PX, 240, '重みの作り方', { 'font-size': 15, fill: C.muted });
    T(p2, PX, 268, '・k 近傍、カーネル、LOESS', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 296, '・CART（同じ葉の観測）', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 324, '・ランダムフォレスト', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 372, 'SAA は重みがすべて 1/' + m('N'), { 'font-size': 14.5, fill: C.a });
    T(g2, 940, 520, '模式図（重みはカーネル型で描いた）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: decisions affect uncertainty =====
    var g3 = S.g[2];
    function box(g, x, y, w, h, t1, t2s, col, bg) {
      el('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: bg, stroke: col, 'stroke-width': 1.8 }, g);
      T(g, x + w / 2, y + 30, t1, { 'font-size': 15, 'font-weight': 700, fill: col, 'text-anchor': 'middle' });
      if (t2s) T(g, x + w / 2, y + 54, t2s, { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    }
    var a1 = at(16.6, el('g', {}, g3)); box(a1, 70, 130, 210, 72, '補助データ ' + m('X'), '検索量、レビューなど', C.ink, '#fff');
    var a2 = at(17.6, el('g', {}, g3)); box(a2, 70, 250, 210, 72, '過去の価格 ' + sub('Z', '1'), 'X を見て決められた', C.a, '#FCEBDF');
    var a3 = at(18.6, el('g', {}, g3)); box(a3, 350, 190, 200, 72, '需要 ' + m('Y') + '(' + sub('z', '1') + ')', '価格で変わる', C.ink, '#fff');
    el('line', { x1: 280, y1: 170, x2: 350, y2: 214, stroke: C.muted, 'stroke-width': 1.8 }, a3);
    el('line', { x1: 280, y1: 286, x2: 350, y2: 240, stroke: C.muted, 'stroke-width': 1.8 }, a3);
    el('line', { x1: 175, y1: 202, x2: 175, y2: 250, stroke: C.muted, 'stroke-width': 1.8, 'stroke-dasharray': '4 3' }, a3);
    var a4 = at(20.0, el('g', {}, g3)); box(a4, 70, 370, 480, 72, '(' + m('x') + ', ' + sub('z', '1') + ') で重みを作る（式 (21)）', 'Theorem 1：X を条件にした無視可能性のもとで同値', C.b, C.bsoft);
    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX, 150, '決定が需要に影響する場合', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    T(p3, PX, 190, '・価格 ' + sub('z', '1') + ' と生産・出荷 ' + sub('z', '2') + ' に分ける', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 220, '・データは過去の価格での需要だけ', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 250, '・過去の価格が ' + m('X') + ' で説明できる', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 274, '　（見えない交絡がない）と仮定', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 322, 'カーネル・局所線形の重みで', { 'font-size': 14.5, fill: C.b });
    T(p3, PX, 346, '漸近最適（Theorem 10）', { 'font-size': 14.5, 'font-weight': 650, fill: C.b });
    T(g3, 940, 520, '模式図（論文 3 節）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: P by location =====
    var g4 = S.g[3];
    var lx = 90, ly = 410, lt = 150;
    function Y(v) { return ly - v * (ly - lt); }
    el('line', { x1: lx, y1: ly, x2: 560, y2: ly, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    [0.25, 0.5, 0.75, 1].forEach(function (v) {
      el('line', { x1: lx, y1: Y(v), x2: 560, y2: Y(v), stroke: C.hair, 'stroke-width': 1 }, g4);
      T(g4, lx - 8, Y(v) + 5, v.toFixed(2), { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'end' });
    });
    T(g4, lx - 8, lt - 18, '処方性の係数 ' + m('P'), { 'font-size': 14, fill: C.muted });
    S.s4 = [];
    LOC.forEach(function (r, k) {
      var x0 = lx + 26 + k * 116;
      [[r[2], '#FCEBDF', C.a], [r[1], C.bsoft, C.b]].forEach(function (c, j) {
        var rect = el('rect', { x: x0 + j * 40, y: ly, width: 36, height: 0, fill: c[1], stroke: c[2], 'stroke-width': 1.8 }, g4);
        var lab = T(g4, x0 + j * 40 + 18, Y(c[0]) - 8, c[0].toFixed(2), { 'font-size': 12.5, 'font-weight': 650, fill: c[2], 'text-anchor': 'middle' });
        S.s4.push({ rect: rect, lab: lab, v: c[0], k: k });
      });
      T(g4, x0 + 38, ly + 24, r[0], { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    });
    var leg = el('g', {}, g4);
    el('rect', { x: 120, y: 452, width: 14, height: 14, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.5 }, leg);
    T(leg, 140, 465, '点予測による決定', { 'font-size': 13.5, fill: C.a, 'font-weight': 650 });
    el('rect', { x: 300, y: 452, width: 14, height: 14, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, leg);
    T(leg, 320, 465, '提案する処方（RF の重み）', { 'font-size': 13.5, fill: C.b, 'font-weight': 650 });
    var p4 = at(25.0, el('g', {}, g4));
    T(p4, PX, 160, '在庫配分の実データ', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    T(p4, PX, 232, m('P') + ' = 0.88', { 'font-size': 50, 'font-weight': 700, fill: C.b });
    T(p4, PX, 272, '約 2 万店舗・150 週の平均', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    T(p4, PX, 318, 'SAA++ から完全な予見までの', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 344, '差の 88% を埋めた', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 390, m('d') + '<tspan baseline-shift="sub" font-size="11">x</tspan> = 91 の特徴量、500 本の木', { 'font-size': 14, fill: C.muted });
    T(g4, 940, 520, '出典：論文 6.5 節の本文の値', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: title card =====
    var g5 = S.g[4];
    var card = at(32.4, el('g', {}, g5));
    var boxes = [
      { x: 76, t: '処方', v: 'Σ wᵢ(x) c(z; yᵢ)', s: '機械学習の手法から重みを作る', col: C.b, bg: C.bsoft },
      { x: 356, t: '理論', v: '漸近最適', s: 'Theorem 5〜11（価格・打ち切りも）', col: C.b, bg: C.bsoft },
      { x: 636, t: '実データ', v: 'P = 0.88', s: 'メディア商品の在庫配分', col: C.b, bg: C.bsoft }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card);
      T(card, b.x + 126, 144, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 182, b.v, { 'font-size': 22, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 212, b.s, { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card);
    T(card, 76, 304, 'Management Science 66(3) · 2020 · arXiv:1402.5481', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card, 76, 352, 'From Predictive to Prescriptive Analytics', { 'font-size': 32, 'font-weight': 700, fill: C.ink });
    T(card, 76, 400, 'Dimitris Bertsimas (MIT) · Nathan Kallus (Cornell University)', { 'font-size': 14.5, fill: C.muted });
    T(card, 76, 436, 'https://doi.org/10.1287/mnsc.2018.3253', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

    S.bx = bx; S.bw = bw; S.ly = ly; S.Y = Y;
    return S;
  }

  function render(S, t) {
    for (var i = 0; i < 5; i++) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      var op = seg(t, a, a + 0.45) * (1 - seg(t, b - 0.35, b));
      S.g[i].setAttribute('opacity', op.toFixed(3));
      S.g[i].setAttribute('visibility', op > 0.005 ? 'visible' : 'hidden');
    }
    items.forEach(function (it) { it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.5).toFixed(3)); });

    // Scene 1: curves draw in
    S.c.forEach(function (p, k) {
      var kk = seg(t, 1.5 + k * 1.2, 2.8 + k * 1.2);
      p.setAttribute('opacity', kk.toFixed(3));
      S.cl[k].setAttribute('opacity', kk.toFixed(3));
    });

    // Scene 2: sweep x and resize weights (Gaussian kernel)
    var ux = 0.25 + 0.5 * (0.5 - 0.5 * Math.cos(Math.PI * seg(t, 9.2, 14.8)));
    var X = S.bx + ux * S.bw;
    S.xl.setAttribute('x1', X.toFixed(1)); S.xl.setAttribute('x2', X.toFixed(1));
    S.xt.setAttribute('x', X.toFixed(1));
    var on = seg(t, 8.8, 9.6);
    S.pts.forEach(function (p) {
      var w = Math.exp(-Math.pow((p.u - ux) / 0.08, 2));
      p.c.setAttribute('r', (3 + 11 * w * on).toFixed(1));
    });

    // Scene 4: bars
    S.s4.forEach(function (r) {
      var k = seg(t, 24.4 + r.k * 0.45, 25.4 + r.k * 0.45);
      var y = S.ly - (S.ly - S.Y(r.v)) * k;
      r.rect.setAttribute('y', y.toFixed(1));
      r.rect.setAttribute('height', (S.ly - y).toFixed(1));
      r.lab.setAttribute('opacity', seg(t, 25.4 + r.k * 0.45, 25.8 + r.k * 0.45).toFixed(3));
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
