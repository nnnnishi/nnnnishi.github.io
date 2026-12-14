// =====================================================================
// teaser-scenes.js — Lykouris, Nietert, Okoroafor, Podimata & Zimmert,
// Contextual Dynamic Pricing with Heterogeneous Buyers (NeurIPS 2025,
// arXiv:2512.09513).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1-4 are schematics (labelled 模式図). Scene 5 summarises
// Theorems 3.8 and 4.1 with the title card. The paper has no experiments.
// Colours: orange = homogeneous-buyer approaches that break down;
//          blue   = heterogeneous model, OPS / POPS, dis <= 2(K*+1).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '買い手のタイプが <span class="B">K* 個</span>あり、毎回どれかが未知の確率で来る。特徴量を固定すると需要は K* 段の階段になる。', en: '' },
    { ja: '<span class="A">回帰</span>は i.i.d. の雑音を、<span class="A">二分探索</span>はタイプが1つであることを前提にし、<span class="A">単純な離散化</span>は価格の数だけ損をする。', en: '' },
    { ja: '<span class="B">楽観的な事後サンプリング</span>：候補の分布を事後の重みから引いて最適な価格を出し、予測のずれと収益の見込みで重みを更新する。', en: '' },
    { ja: '需要の差は <span class="B">K*+1 個の区間で単調</span>なので、価格が連続でも探索の難しさは行動が K* 個の場合と同じ程度に収まる。', en: '' },
    { ja: 'regret は <span class="B">Õ(K*√(dT))</span>。下界 Ω(√(K* dT)) と d・T について一致し、特徴量がなければ Õ(√(K* T)) まで下がる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 610;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sub(b, s) { return m(b) + '<tspan baseline-shift="sub" font-size="11">' + s + '</tspan>'; }
  function sup(s, sz) { return '<tspan baseline-shift="super" font-size="' + (sz || 16) + '">' + s + '</tspan>'; }

  var PL = { x0: 80, x1: 540, y0: 420, y1: 150 };
  var TYPES = [{ v: 0.30, w: 0.35 }, { v: 0.55, w: 0.40 }, { v: 0.80, w: 0.25 }];
  var TCOL = ['#1D4ED8', '#5B6676', '#16202E'];
  function px(u) { return PL.x0 + u * (PL.x1 - PL.x0); }
  function py(s) { return PL.y0 - s * (PL.y0 - PL.y1); }
  function stepPath(types) {
    var d = 'M' + px(0) + ',' + py(1), lvl = 1;
    types.forEach(function (tp) {
      d += ' L' + px(tp.v) + ',' + py(lvl);
      lvl -= tp.w;
      d += ' L' + px(tp.v) + ',' + py(lvl);
    });
    d += ' L' + px(1) + ',' + py(lvl);
    return d;
  }
  function axes(g) {
    el('line', { x1: PL.x0, y1: PL.y0, x2: PL.x1 + 14, y2: PL.y0, stroke: C.ink, 'stroke-width': 1.5 }, g);
    el('line', { x1: PL.x0, y1: PL.y0, x2: PL.x0, y2: PL.y1 - 26, stroke: C.ink, 'stroke-width': 1.5 }, g);
    T(g, PL.x0 - 6, PL.y1 - 36, '購買確率 dem★(' + m('p') + ', ' + m('u') + ')', { 'font-size': 15, fill: C.muted });
    T(g, PL.x1 + 14, PL.y0 + 56, '価格 ' + m('p'), { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
  }

  function build(svg) {
    var St = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: K* types -> staircase demand =====
    var g1 = St.g[0];
    axes(g1);
    St.s1Path = el('path', { d: stepPath(TYPES), fill: 'none', stroke: C.b, 'stroke-width': 3.2, 'stroke-dasharray': '1400', 'stroke-dashoffset': '1400' }, g1);
    TYPES.forEach(function (tp, i) {
      var g = at(1.2 + i * 0.6, el('g', {}, g1));
      el('circle', { cx: px(tp.v), cy: PL.y0, r: 7, fill: TCOL[i] }, g);
      T(g, px(tp.v), PL.y0 + 28, '⟨' + m('u') + ', θ' + sup('(' + (i + 1) + ')', 11) + '⟩', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    });
    var p1 = at(0.8, el('g', {}, g1));
    T(p1, PX, 150, '異質な買い手', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p1, PX, 188, 'タイプ ' + sub('θ', 't') + ' ∼ 𝒟★（台の大きさ K*、未知）', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 216, '評価額 ' + sub('v', 't') + ' = ⟨' + sub('u', 't') + ', ' + sub('θ', 't') + '⟩', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 244, '観測は買ったかどうかだけ', { 'font-size': 15, fill: C.ink });
    var p1b = at(4.0, el('g', {}, g1));
    T(p1b, PX, 300, '特徴量 ' + m('u') + ' を固定すると、需要は', { 'font-size': 14.5, fill: C.ink });
    T(p1b, PX, 326, 'タイプの位置でだけ跳ぶ階段', { 'font-size': 14.5, 'font-weight': 700, fill: C.b });
    T(p1b, PX, 366, 'K* = 1 が従来の同質な買い手', { 'font-size': 14.5, fill: C.muted });
    T(g1, 940, 520, '模式図（K* = 3 の例）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: three obstacles =====
    var g2 = St.g[1];
    var obs = [
      { h: '回帰による推定', s1: '1 つの θ★ と i.i.d. の雑音を仮定', s2: 'タイプ由来のばらつきは特徴量に依存する' },
      { h: '多次元の二分探索', s1: '観測と矛盾しない θ★ の集合を削る', s2: 'タイプが見えず、どの集合を削るか不明' },
      { h: '価格を離散化した EXP4', s1: 'regret が行動の数とともに増える', s2: '連続な価格では最適な依存にならない' }
    ];
    obs.forEach(function (o, i) {
      var y = 120 + i * 120;
      var g = at(8.5 + i * 1.6, el('g', {}, g2));
      el('rect', { x: 80, y: y, width: 800, height: 98, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6 }, g);
      T(g, 104, y + 36, (i + 1) + '. ' + o.h, { 'font-size': 18, 'font-weight': 700, fill: C.a });
      T(g, 104, y + 70, o.s1, { 'font-size': 15, fill: C.ink });
      T(g, 480, y + 70, '→ ' + o.s2, { 'font-size': 15, fill: C.ink });
    });
    T(g2, 940, 520, '論文 1.1 節の整理', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: OPS loop =====
    var g3 = St.g[2];
    T(g3, 80, 120, '候補の分布（モデル）の事後の重み ' + sub('μ', 't'), { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    var nM = 8, bx0 = 90, bw = 46;
    St.s3Bars = [];
    var w0 = [0.125, 0.125, 0.125, 0.125, 0.125, 0.125, 0.125, 0.125];
    var w1 = [0.03, 0.06, 0.08, 0.40, 0.17, 0.12, 0.09, 0.05];
    for (var i = 0; i < nM; i++) {
      var r = el('rect', { x: bx0 + i * (bw + 12), y: 300, width: bw, height: 0, rx: 5, fill: i === 3 ? C.b : C.panel, stroke: i === 3 ? C.b : C.hair, 'stroke-width': 1.4 }, g3);
      T(g3, bx0 + i * (bw + 12) + bw / 2, 400, 'D' + sub('', String(i + 1)), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      St.s3Bars.push({ r: r, a: w0[i], b: w1[i] });
    }
    el('line', { x1: bx0 - 10, y1: 380, x2: bx0 + nM * (bw + 12), y2: 380, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    var steps = [
      '1. モデル ' + sub('D', 't') + ' ∼ ' + sub('μ', 't') + ' を引く',
      '2. 価格 ' + sub('p', 't') + ' = br(' + sub('D', 't') + ', ' + sub('u', 't') + ') を出す',
      '3. 買ったかどうか ' + sub('y', 't') + ' を観測',
      '4. 重みを exp(−ℓ) 倍に更新'
    ];
    steps.forEach(function (s, i) {
      var g = at(16.6 + i * 0.9, el('g', {}, g3));
      T(g, PX, 160 + i * 34, s, { 'font-size': 15, fill: C.ink });
    });
    var p3 = at(20.4, el('g', {}, g3));
    el('rect', { x: PX - 12, y: 300, width: 330, height: 96, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.4 }, p3);
    T(p3, PX, 330, 'ℓ = (' + m('y') + ' − dem(' + m('p') + '))' + sup('2', 11) + ' − λ·rev(br)', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    T(p3, PX, 358, '予測のずれを罰し、', { 'font-size': 14, fill: C.ink });
    T(p3, PX, 380, '収益の見込みが大きいモデルを優遇', { 'font-size': 14, fill: C.ink });
    T(g3, 940, 520, '模式図（論文 Algorithm 1）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: decomposition into K*+1 monotone pieces =====
    var g4 = St.g[3];
    axes(g4);
    var bands = [[0, 0.30], [0.30, 0.55], [0.55, 0.80], [0.80, 1.0]];
    St.s4Bands = bands.map(function (b, i) {
      var r = el('rect', { x: px(b[0]), y: PL.y1 - 10, width: px(b[1]) - px(b[0]), height: PL.y0 - PL.y1 + 10, fill: i % 2 ? '#F3F6FD' : C.bsoft, opacity: 0 }, g4);
      g4.insertBefore(r, g4.firstChild);
      return r;
    });
    el('path', { d: stepPath(TYPES), fill: 'none', stroke: C.b, 'stroke-width': 3 }, g4);
    var cand = [{ v: 0.22, w: 0.25 }, { v: 0.45, w: 0.30 }, { v: 0.68, w: 0.30 }, { v: 0.90, w: 0.15 }];
    el('path', { d: stepPath(cand), fill: 'none', stroke: C.muted, 'stroke-width': 2.2, 'stroke-dasharray': '6 4' }, g4);
    St.s4Lab = bands.map(function (b, i) {
      return T(g4, (px(b[0]) + px(b[1])) / 2, PL.y0 + 28, '区間 ' + (i + 1), { 'font-size': 13.5, fill: C.b, 'text-anchor': 'middle' });
    });
    var p4 = at(24.8, el('g', {}, g4));
    T(p4, PX, 160, '不一致係数の評価', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    T(p4, PX, 196, '真の需要（実線）は K* 回だけ跳ぶ', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 222, '候補（破線）との差は各区間で単調', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 262, '単調な関数：dis ≤ 2（Lemma 3.4）', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 288, '区間に分割：× (K* + 1)（Lemma 3.5）', { 'font-size': 14.5, fill: C.ink });
    var p4b = at(27.6, el('g', {}, g4));
    T(p4b, PX, 344, 'dis(𝒟, 𝒟★) ≤ 2(K* + 1)', { 'font-size': 22, 'font-weight': 700, fill: C.b });
    T(p4b, PX, 380, '価格の連続体でも K* 本の腕と同程度', { 'font-size': 14.5, fill: C.muted });
    T(g4, 940, 520, '模式図（Theorem 3.2 の証明）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: results + title =====
    var g5 = St.g[4];
    var card = at(32.3, el('g', {}, g5));
    var boxes = [
      { x: 76, t: 'POPS（K* 未知）', v: 'Õ(K*√(dT))', s: 'Theorem 3.8 の上界', col: C.b, bg: C.bsoft },
      { x: 356, t: '下界', v: 'Ω(√(K* dT))', s: 'Theorem 3.8（T ≥ 8dK*³ log 2d）', col: C.ink, bg: C.panel },
      { x: 636, t: 'ZoomV（特徴量なし）', v: 'Õ(√(K* T))', s: 'Theorem 4.1（T²ᐟ³ との min）', col: C.b, bg: C.bsoft }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 100, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card);
      T(card, b.x + 126, 132, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 172, b.v, { 'font-size': 24, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 202, b.s, { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 256, x2: 888, y2: 256, stroke: C.hair, 'stroke-width': 1.5 }, card);
    T(card, 76, 294, 'NeurIPS 2025 · arXiv:2512.09513', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card, 76, 340, 'Contextual Dynamic Pricing with Heterogeneous Buyers', { 'font-size': 27, 'font-weight': 700, fill: C.ink });
    T(card, 76, 386, 'Thodoris Lykouris (MIT) · Sloan Nietert (EPFL) · Princewill Okoroafor (Harvard)', { 'font-size': 14.5, fill: C.muted });
    T(card, 76, 410, 'Chara Podimata (MIT) · Julian Zimmert (Google)', { 'font-size': 14.5, fill: C.muted });
    T(card, 76, 450, 'https://arxiv.org/abs/2512.09513', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

    return St;
  }

  function render(St, t) {
    for (var i = 0; i < 5; i++) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      var op = seg(t, a, a + 0.45) * (1 - seg(t, b - 0.35, b));
      St.g[i].setAttribute('opacity', op.toFixed(3));
      St.g[i].setAttribute('visibility', op > 0.005 ? 'visible' : 'hidden');
    }
    items.forEach(function (it) { it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.5).toFixed(3)); });

    // Scene 1: draw staircase
    St.s1Path.setAttribute('stroke-dashoffset', (1400 * (1 - seg(t, 2.6, 5.0))).toFixed(1));

    // Scene 3: posterior weights move from uniform to concentrated
    var k3 = seg(t, 19.0, 22.5);
    St.s3Bars.forEach(function (b) {
      var w = b.a + (b.b - b.a) * k3;
      var h = w * 360;
      b.r.setAttribute('y', (380 - h).toFixed(1));
      b.r.setAttribute('height', h.toFixed(1));
    });

    // Scene 4: highlight bands one by one
    St.s4Bands.forEach(function (r, i) {
      r.setAttribute('opacity', seg(t, 25.0 + i * 0.6, 25.5 + i * 0.6).toFixed(3));
    });
    St.s4Lab.forEach(function (l, i) {
      l.setAttribute('opacity', seg(t, 25.0 + i * 0.6, 25.5 + i * 0.6).toFixed(3));
    });
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 38
  });
})();
