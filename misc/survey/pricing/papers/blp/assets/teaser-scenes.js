// =====================================================================
// teaser-scenes.js — Berry, Levinsohn & Pakes, Automobile Prices in Market
// Equilibrium (Econometrica 63(4), 1995).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–3 are schematics (labelled 模式図). Scene 1 quotes the counts of
// inelastic demands in Table III (1494 / 2217 OLS logit, 22 IV logit);
// scene 4 shows Table VII (outside-good substitution, 1990 models);
// scene 5 quotes the 1990 average markup ($3,753, ratio 0.239).
// Colours: orange = price endogeneity / plain logit;
//          blue   = random-coefficients logit, contraction, instruments, BLP results.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '価格は分析者に見えない製品の質と相関する。内生性を無視したロジットでは、<span class="A">2217 モデル・年のうち 1494 の需要が非弾力的</span>になる。', en: '' },
    { ja: '消費者ごとに特性への好みがばらつく<span class="B">ランダム係数ロジット</span>なら、似た車どうしで代替が起きる。', en: '' },
    { ja: '観測された市場シェアに合う平均効用を<span class="B">縮小写像の反復</span>で逆算し、見えない質 ξ を取り出す。', en: '' },
    { ja: 'ライバル製品の特性などを操作変数にして推定すると、外部財への代替は<span class="A">ロジットの約 90%</span> から <span class="B">約 10〜28%</span> に変わる。', en: '' },
    { ja: '1990 年の平均マークアップは 3,753 ドル（価格の 0.239）。集計データからの需要推定の出発点になった。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 610;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sub(b, s) { return m(b) + '<tspan baseline-shift="sub" font-size="11">' + s + '</tspan>'; }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: endogeneity, inelastic count =====
    var g1 = S.g[0];
    var ox = 80, oy = 420, w = 460, h = 250;
    el('line', { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: ox, y1: oy, x2: ox, y2: oy - h - 10, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, ox + w, oy + 28, '価格', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g1, ox + 8, oy - h - 16, '市場シェア（の対数）', { 'font-size': 14, fill: C.muted });
    var rnd = H.rng(5);
    S.s1Pts = [];
    for (var i = 0; i < 26; i++) {
      var q = rnd();                      // unobserved quality
      var px = 0.1 + 0.6 * q + 0.25 * rnd();
      var sh = 0.25 + 0.55 * q - 0.35 * px + 0.25 + 0.12 * (rnd() - 0.5);
      var c = el('circle', { cx: ox + px * w, cy: oy - Math.max(0.03, sh) * h, r: 5 + 3 * q, fill: C.a, 'fill-opacity': 0.25 + 0.6 * q, opacity: 0 }, g1);
      S.s1Pts.push({ c: c, i: i });
    }
    S.s1Ols = el('line', { x1: ox + 20, y1: oy - 0.36 * h, x2: ox + w - 20, y2: oy - 0.46 * h, stroke: C.a, 'stroke-width': 2.6, 'stroke-dasharray': '7 4', opacity: 0 }, g1);
    var leg1 = at(2.0, el('g', {}, g1));
    T(leg1, ox + 16, oy - 12, '濃く大きい点ほど見えない質 ξ が高い', { 'font-size': 13, fill: C.muted });
    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 150, '価格の内生性', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    T(p1, PX, 188, '質の高い車ほど価格も高い', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 214, '回帰すると価格の効果が弱く見える', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 262, 'ロジット（最小二乗）', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    T(p1, PX, 310, '1494 / 2217', { 'font-size': 40, 'font-weight': 700, fill: C.a });
    T(p1, PX, 340, 'の需要が非弾力的（Table III）', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 380, '操作変数を使うと 22 に減る', { 'font-size': 14.5, 'font-weight': 650, fill: C.b });
    T(g1, 940, 520, '散布図は模式図、件数は Table III', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: random coefficients =====
    var g2 = S.g[1];
    var cars = [
      { x: 150, y: 330, lab: '小型 A' }, { x: 210, y: 300, lab: '小型 B' },
      { x: 330, y: 220, lab: '中型' }, { x: 460, y: 150, lab: '高級 A' }, { x: 510, y: 180, lab: '高級 B' }
    ];
    el('line', { x1: 90, y1: 400, x2: 560, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: 90, y1: 400, x2: 90, y2: 120, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, 560, 428, '大きさ', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g2, 98, 114, '馬力・重量比', { 'font-size': 14, fill: C.muted });
    S.s2Cars = cars.map(function (c, k) {
      var g = el('g', {}, g2);
      el('rect', { x: c.x - 22, y: c.y - 12, width: 44, height: 24, rx: 6, fill: k === 3 ? C.b : C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, g);
      T(g, c.x, c.y + 32, c.lab, { 'font-size': 12.5, fill: C.ink, 'text-anchor': 'middle' });
      return g;
    });
    S.s2Arrow = el('g', { opacity: 0 }, g2);
    el('path', { d: 'M460,150 C480,130 500,150 505,168', fill: 'none', stroke: C.b, 'stroke-width': 4 }, S.s2Arrow);
    el('polygon', { points: '498,166 512,166 506,178', fill: C.b }, S.s2Arrow);
    S.s2Thin = el('g', { opacity: 0 }, g2);
    [[150, 318], [210, 288], [330, 208]].forEach(function (d) {
      el('line', { x1: 450, y1: 160, x2: d[0] + 10, y2: d[1], stroke: C.gray, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, S.s2Thin);
    });
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 150, 'ランダム係数ロジット', { 'font-size': 16.5, 'font-weight': 700, fill: C.b });
    T(p2, PX, 192, sub('u', 'ij') + ' = α log(' + sub('y', 'i') + ' − ' + sub('p', 'j') + ') + ' + sub('x', 'j') + 'β̄ + ' + sub('ξ', 'j'), { 'font-size': 15, fill: C.ink });
    T(p2, PX, 218, '　　+ Σ ' + sub('σ', 'k') + sub('x', 'jk') + sub('ν', 'ik') + ' + ' + sub('ε', 'ij'), { 'font-size': 15, fill: C.ink });
    T(p2, PX, 268, '高級 A が値上げすると', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 294, '似た高級 B へ多く移る（太い矢印）', { 'font-size': 14.5, 'font-weight': 650, fill: C.b });
    T(p2, PX, 340, '単純なロジットでは代替が', { 'font-size': 14.5, fill: C.muted });
    T(p2, PX, 364, '市場シェアだけで決まる', { 'font-size': 14.5, fill: C.muted });
    T(g2, 940, 520, '模式図（車種の配置は例示）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: contraction mapping =====
    var g3 = S.g[2];
    var bx = 90, by = 400, bw = 70, gap = 24;
    var obs = [0.32, 0.22, 0.17, 0.12, 0.08];
    T(g3, bx, 130, '製品ごとの市場シェア', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    S.s3 = obs.map(function (o, k) {
      var x = bx + k * (bw + gap);
      el('rect', { x: x, y: by - o * 700, width: bw, height: o * 700, rx: 4, fill: 'none', stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '5 3' }, g3);
      var r = el('rect', { x: x + 8, y: by, width: bw - 16, height: 0, rx: 3, fill: C.b, opacity: 0.85 }, g3);
      T(g3, x + bw / 2, by + 22, '製品 ' + (k + 1), { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'middle' });
      return { r: r, o: o, k: k };
    });
    el('line', { x1: bx - 10, y1: by, x2: bx + 5 * (bw + gap), y2: by, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    var leg3 = el('g', {}, g3);
    el('rect', { x: bx, y: 440, width: 16, height: 14, fill: 'none', stroke: C.ink, 'stroke-dasharray': '4 2' }, leg3);
    T(leg3, bx + 22, 452, '観測されたシェア ' + m('s'), { 'font-size': 13, fill: C.ink });
    el('rect', { x: bx + 210, y: 440, width: 16, height: 14, fill: C.b }, leg3);
    T(leg3, bx + 232, 452, 'モデルのシェア ' + m('ŝ') + '(δ)', { 'font-size': 13, fill: C.b });
    S.s3Iter = el('text', { x: PX, y: 330, 'font-size': 22, 'font-weight': 700, fill: C.b }, g3);
    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX, 150, '平均効用の逆算（6 節）', { 'font-size': 16.5, 'font-weight': 700, fill: C.b });
    T(p3, PX, 200, 'δ ← δ + ln ' + m('s') + ' − ln ' + m('ŝ') + '(δ; θ)', { 'font-size': 20, 'font-weight': 700, fill: C.b });
    T(p3, PX, 240, '縮小写像なので反復が収束する', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 266, '（付録 I）', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 380, '求めた δ から ' + sub('ξ', 'j') + ' = ' + sub('δ', 'j') + ' − ' + sub('x', 'j') + 'β̄', { 'font-size': 14.5, fill: C.muted });
    T(g3, 940, 520, '模式図（シェアと反復の様子は例示）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Table VII outside-good substitution =====
    var g4 = S.g[3];
    var rows = [
      ['Mazda 323', 90.870, 27.123], ['Ford Escort', 90.592, 27.996], ['Honda Accord', 90.458, 21.839],
      ['Ford Taurus', 90.566, 25.214], ['Lincoln Town Car', 90.739, 20.309], ['Cadillac Seville', 90.860, 16.734],
      ['Lexus LS400', 90.851, 10.090], ['BMW 735i', 90.883, 10.101]
    ];
    T(g4, 80, 120, '値上げで離れる人のうち外部財へ移る割合（%、1990 年）', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });
    S.s4 = rows.map(function (r, k) {
      var y = 140 + k * 40;
      T(g4, 210, y + 22, r[0], { 'font-size': 13, fill: C.ink, 'text-anchor': 'end' });
      var a = el('rect', { x: 220, y: y + 4, width: 0, height: 14, fill: C.a, opacity: 0.8 }, g4);
      var b = el('rect', { x: 220, y: y + 20, width: 0, height: 14, fill: C.b }, g4);
      return { a: a, b: b, va: r[1], vb: r[2], k: k };
    });
    el('line', { x1: 220, y1: 136, x2: 220, y2: 464, stroke: C.ink, 'stroke-width': 1.3 }, g4);
    var leg4 = el('g', {}, g4);
    el('rect', { x: 230, y: 476, width: 14, height: 12, fill: C.a, opacity: 0.8 }, leg4);
    T(leg4, 250, 487, 'ロジット', { 'font-size': 13, fill: C.a });
    el('rect', { x: 330, y: 476, width: 14, height: 12, fill: C.b }, leg4);
    T(leg4, 350, 487, 'BLP', { 'font-size': 13, fill: C.b });
    var p4 = at(25.0, el('g', {}, g4));
    T(p4, PX, 150, '操作変数と一般化モーメント法', { 'font-size': 16.5, 'font-weight': 700, fill: C.b });
    T(p4, PX, 190, '各特性について、自分の値、', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 214, '自社の他製品の和、ライバルの和', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 264, 'ロジット：どの車でも約 90%', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    T(p4, PX, 292, 'BLP：約 10〜28%', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(p4, PX, 338, '安い車の買い手ほど', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 362, '車を買わない選択に移りやすい', { 'font-size': 14.5, fill: C.ink });
    T(g4, 940, 520, '出典：論文 Table VII（13 車種から 8 車種を抜粋）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: summary + title card =====
    var g5 = S.g[4];
    var card5 = at(32.4, el('g', {}, g5));
    var boxes = [
      { x: 76,  t: 'データ', v: '2217', s: 'モデル・年（1971〜1990）', col: C.ink, bg: C.panel },
      { x: 356, t: 'ロジットで非弾力的', v: '1494 / 2217', s: 'BLP ではすべて弾力的', col: C.b, bg: C.bsoft },
      { x: 636, t: '1990 年の平均マークアップ', v: '$3,753', s: '価格に対する比 0.239', col: C.b, bg: C.bsoft }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card5);
      T(card5, b.x + 126, 144, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card5, b.x + 126, 186, b.v, { 'font-size': 28, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card5, b.x + 126, 212, b.s, { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card5);
    T(card5, 76, 304, 'Econometrica 63(4), 1995', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card5, 76, 350, 'Automobile Prices in Market Equilibrium', { 'font-size': 26, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 400, 'Steven Berry · James Levinsohn · Ariel Pakes', { 'font-size': 14.5, fill: C.muted });
    T(card5, 76, 436, 'https://doi.org/10.2307/2171802', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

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
    S.s1Pts.forEach(function (p) { p.c.setAttribute('opacity', seg(t, 0.6 + p.i * 0.06, 0.9 + p.i * 0.06).toFixed(3)); });
    S.s1Ols.setAttribute('opacity', seg(t, 3.0, 3.6).toFixed(3));

    S.s2Thin.setAttribute('opacity', seg(t, 11.0, 11.5).toFixed(3));
    S.s2Arrow.setAttribute('opacity', seg(t, 11.5, 12.0).toFixed(3));

    // Scene 3: iterate 0..6 steps toward observed shares
    var it3 = Math.floor(7 * seg(t, 17.2, 22.5));
    S.s3.forEach(function (d) {
      var start = 0.18;                         // poor initial guess
      var cur = d.o + (start - d.o) * Math.pow(0.45, it3);
      var hgt = cur * 700;
      d.r.setAttribute('y', (400 - hgt).toFixed(1));
      d.r.setAttribute('height', hgt.toFixed(1));
    });
    S.s3Iter.textContent = '反復 ' + it3 + ' 回目';

    // Scene 4
    S.s4.forEach(function (d) {
      var ka = seg(t, 24.4 + d.k * 0.15, 25.0 + d.k * 0.15);
      var kb = seg(t, 26.0 + d.k * 0.15, 26.6 + d.k * 0.15);
      d.a.setAttribute('width', (d.va * 3.6 * ka).toFixed(1));
      d.b.setAttribute('width', (d.vb * 3.6 * kb).toFixed(1));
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
