// =====================================================================
// teaser-scenes.js — Inokuma, Ikeda & Takano, Estimating profitable price bounds
// for prescriptive price optimization (arXiv:2508.15248).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–3 are schematics (labelled 模式図). Scene 4 tabulates which method gave
// higher relative revenue in each of the 12 settings, as stated in the text of the
// results section (no values are read from the figures). Scene 5 is the title card.
// Colours: orange = fixed / quantile ranges, too narrow or too wide;
//          blue   = the proposed bootstrap and cross-validation bounds.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '価格の範囲が<span class="A">狭すぎれば最適な価格を逃し、広すぎれば非現実的な価格</span>を提案する。', en: '' },
    { ja: '本当に欲しいのは、最適化した価格での<span class="B">真の総収益が最大になる上下限</span>。しかし真の需要は分からない。', en: '' },
    { ja: '<span class="B">ブートストラップ</span>で最適価格のばらつきから区間を作るか、<span class="B">交差検証の収益</span>を Nelder–Mead 法で最大にする。', en: '' },
    { ja: '商品が少なく雑音が小さいと<span class="B">提案の方法</span>が良く、商品が多く雑音が大きいと<span class="A">分位点の方法</span>が良い条件もあった。', en: '' },
    { ja: '処方的価格最適化の上下限を、<span class="B">将来の収益のために</span>推定する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 620;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function gauss(x, mu, sd) { return Math.exp(-0.5 * Math.pow((x - mu) / sd, 2)); }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: price axis, history, optimal price, ranges =====
    var g1 = S.g[0];
    var ox = 70, oy = 380, w = 500;
    function X(p) { return ox + (p - 0.5) / 0.6 * w; }   // price 0.5 .. 1.1
    el('line', { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, ox, oy + 26, '0.5', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    T(g1, ox + w, oy + 26, '1.1', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    T(g1, ox + w / 2, oy + 50, '商品 j の価格', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.s1Hist = [];
    for (var k = 0; k < 20; k++) {
      var p = 0.5 + (k + 0.5) * 0.03;
      var h = 150 * gauss(p, 0.8, 0.1);
      S.s1Hist.push({ r: el('rect', { x: X(p) - 11, y: oy, width: 22, height: 0, fill: C.panel, stroke: C.muted, 'stroke-width': 1 }, g1), h: h });
    }
    T(g1, X(0.8), oy - 172, '過去の価格', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    var opt = at(2.4, el('g', {}, g1));
    el('line', { x1: X(0.97), y1: 150, x2: X(0.97), y2: oy, stroke: C.b, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }, opt);
    T(opt, X(0.97), 140, '収益の良い価格', { 'font-size': 14, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    S.s1Narrow = el('rect', { x: X(0.72), y: oy + 62, width: X(0.88) - X(0.72), height: 16, rx: 4, fill: C.a, opacity: 0 }, g1);
    S.s1NarrowL = T(g1, X(0.72) - 8, oy + 75, '狭い', { 'font-size': 13, 'font-weight': 700, fill: C.a, 'text-anchor': 'end' });
    S.s1Wide = el('rect', { x: X(0.5), y: oy + 88, width: w, height: 16, rx: 4, fill: 'none', stroke: C.a, 'stroke-width': 2, opacity: 0 }, g1);
    var p1 = at(3.6, el('g', {}, g1));
    T(p1, PX, 160, '価格の上下限 ' + m('α') + ' ≤ ' + m('p') + ' ≤ ' + m('β'), { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 214, '狭すぎる：収益の良い価格を逃す', { 'font-size': 15, fill: C.a });
    T(p1, PX, 246, '広すぎる：現実的でない価格を提案', { 'font-size': 15, fill: C.a });
    T(p1, PX, 302, '先行研究の範囲の推定は', { 'font-size': 14.5, fill: C.muted });
    T(p1, PX, 326, '解釈しやすさとデータとの整合性が目的', { 'font-size': 14.5, fill: C.muted });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: bilevel formulation =====
    var g2 = S.g[1];
    var outer = at(8.6, el('g', {}, g2));
    el('rect', { x: 80, y: 130, width: 800, height: 290, rx: 16, fill: '#FFFFFF', stroke: C.b, 'stroke-width': 2 }, outer);
    T(outer, 104, 166, '外側：上下限 ' + m('α') + ', ' + m('β') + ' を選び、真の総収益 ' + m('f') + '(p̂, Θ*) を最大にする', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    var inner = at(10.0, el('g', {}, g2));
    el('rect', { x: 120, y: 196, width: 520, height: 120, rx: 12, fill: C.panel, stroke: C.muted, 'stroke-width': 1.4 }, inner);
    T(inner, 144, 232, '内側：推定した需要で価格最適化', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    T(inner, 144, 266, 'p̂ ∈ argmax ' + m('f') + '(' + m('p') + ', Θ̂)　s.t. ' + m('α') + ' ≤ ' + m('p') + ' ≤ ' + m('β'), { 'font-size': 15, fill: C.ink });
    T(inner, 144, 296, '需要は線形回帰、係数は最小二乗', { 'font-size': 13.5, fill: C.muted });
    var cons = at(11.4, el('g', {}, g2));
    T(cons, 104, 356, '制約：範囲の幅の合計 Σ(' + m('β') + '<tspan baseline-shift="sub" font-size="11">j</tspan> − ' + m('α') + '<tspan baseline-shift="sub" font-size="11">j</tspan>) ≤ Γ', { 'font-size': 15, fill: C.ink });
    var warn = at(12.8, el('g', {}, g2));
    el('rect', { x: 662, y: 214, width: 196, height: 86, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6 }, warn);
    T(warn, 760, 248, '真の係数 Θ* は未知', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    T(warn, 760, 276, 'なので直接は解けない', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(g2, 940, 520, '模式図（式 (5)〜(8)）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: two methods =====
    var g3 = S.g[2];
    T(g3, 70, 126, '方法1：ブートストラップ', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    var ox3 = 80, oy3 = 330, w3 = 380;
    el('line', { x1: ox3, y1: oy3, x2: ox3 + w3, y2: oy3, stroke: C.ink, 'stroke-width': 1.4 }, g3);
    T(g3, ox3 + w3, oy3 + 24, '各組の最適価格 p̂⁽ᵇ⁾', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    var rng = H.rng(5);
    S.s3Dots = [];
    var counts = {};
    for (var i = 0; i < 60; i++) {
      var u = (rng() + rng() + rng() - 1.5) / 1.5;
      var bin = Math.round(u * 9);
      counts[bin] = (counts[bin] || 0) + 1;
      var cx = ox3 + w3 / 2 + bin * 19;
      var cy = oy3 - 8 - (counts[bin] - 1) * 12;
      S.s3Dots.push(el('circle', { cx: cx, cy: cy, r: 5, fill: C.b, opacity: 0 }, g3));
    }
    S.s3Lo = el('line', { x1: ox3 + w3 / 2 - 80, y1: 160, x2: ox3 + w3 / 2 - 80, y2: oy3 + 6, stroke: C.b, 'stroke-width': 3, opacity: 0 }, g3);
    S.s3Hi = el('line', { x1: ox3 + w3 / 2 + 80, y1: 160, x2: ox3 + w3 / 2 + 80, y2: oy3 + 6, stroke: C.b, 'stroke-width': 3, opacity: 0 }, g3);
    var lab3 = at(20.0, el('g', {}, g3));
    T(lab3, ox3 + w3 / 2, 154, '平均 ± κ × 標準偏差', { 'font-size': 14, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    T(lab3, 70, 380, '復元抽出したデータ 100 組で最適化を繰り返す', { 'font-size': 13.5, fill: C.ink });
    // method 2 on the right
    var m2 = at(20.8, el('g', {}, g3));
    T(m2, 530, 126, '方法2：交差検証＋Nelder–Mead 法', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    var ox4 = 540, oy4 = 330, w4 = 360, h4 = 160;
    el('line', { x1: ox4, y1: oy4, x2: ox4 + w4, y2: oy4, stroke: C.ink, 'stroke-width': 1.4 }, m2);
    T(m2, ox4 + w4, oy4 + 24, '上下限の候補', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    var d = '';
    for (var k2 = 0; k2 <= 40; k2++) {
      var xx = k2 / 40;
      var yy = 0.35 + 0.55 * gauss(xx, 0.58, 0.22);
      d += (k2 ? 'L' : 'M') + (ox4 + xx * w4).toFixed(1) + ',' + (oy4 - yy * h4).toFixed(1);
    }
    el('path', { d: d, fill: 'none', stroke: C.muted, 'stroke-width': 2 }, m2);
    T(m2, ox4 + 4, oy4 - h4 - 14, '交差検証で推定した総収益 CV(α, β)', { 'font-size': 13.5, fill: C.ink });
    S.s3NM = [];
    var seq = [0.12, 0.3, 0.75, 0.45, 0.62, 0.55, 0.58];
    seq.forEach(function (xx) {
      var yy = 0.35 + 0.55 * gauss(xx, 0.58, 0.22);
      S.s3NM.push(el('circle', { cx: ox4 + xx * w4, cy: oy4 - yy * h4, r: 6, fill: C.b, opacity: 0 }, m2));
    });
    T(m2, 530, 380, '幅の制約はペナルティにして探索する', { 'font-size': 13.5, fill: C.ink });
    T(g3, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: 12-setting grid (from the text) =====
    var g4 = S.g[3];
    T(g4, 70, 120, '範囲を狭めたときに相対収益が高かった方法（本文の記述）', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    var rows = [
      { lab: 'n = 300, m = 5', r: ['P', 'P', 'CV'] },
      { lab: 'n = 300, m = 10', r: ['P', 'Q', 'Q'] },
      { lab: 'n = 1000, m = 5', r: ['P', 'P', 'P'] },
      { lab: 'n = 1000, m = 10', r: ['P', 'P', 'Q'] }
    ];
    ['δ = 0.25', 'δ = 0.50', 'δ = 0.75'].forEach(function (h, c) {
      T(g4, 300 + c * 150 + 65, 160, h, { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    S.s4Tiles = [];
    rows.forEach(function (row, r) {
      var y = 176 + r * 62;
      T(g4, 280, y + 32, row.lab, { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'end' });
      row.r.forEach(function (v, c) {
        var x = 300 + c * 150;
        var fill = v === 'Q' ? C.a : C.b;
        var g = el('g', { opacity: 0 }, g4);
        el('rect', { x: x, y: y, width: 130, height: 48, rx: 8, fill: fill }, g);
        T(g, x + 65, y + 30, v === 'Q' ? '分位点' : v === 'CV' ? '交差検証のみ' : '提案の2つ', { 'font-size': 14, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });
        S.s4Tiles.push(g);
      });
    });
    var n4 = at(29.0, el('g', {}, g4));
    T(n4, 760, 210, 'データが増えると', { 'font-size': 14.5, fill: C.ink });
    T(n4, 760, 234, '提案の方法の', { 'font-size': 14.5, fill: C.ink });
    T(n4, 760, 258, '優位が広がる', { 'font-size': 14.5, 'font-weight': 700, fill: C.b });
    T(n4, 760, 318, '高次元で雑音が', { 'font-size': 14.5, fill: C.ink });
    T(n4, 760, 342, '大きいと単純な', { 'font-size': 14.5, fill: C.ink });
    T(n4, 760, 366, '方法が有用なことも', { 'font-size': 14.5, 'font-weight': 700, fill: C.a });
    T(g4, 940, 520, '出典：論文の結果の節の本文（図の値は使っていない）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: title card =====
    var g5 = S.g[4];
    var card5 = at(32.4, el('g', {}, g5));
    var bx = [
      { x: 76, t: '定式化', v: '2段階の最適化', s: '真の総収益を上下限で最大化', col: C.b, bg: C.bsoft },
      { x: 356, t: '方法1', v: 'ブートストラップ', s: '最適価格の信頼区間', col: C.b, bg: C.bsoft },
      { x: 636, t: '方法2', v: '交差検証 × NM 法', s: '推定した収益を最大化', col: C.b, bg: C.bsoft }
    ];
    bx.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card5);
      T(card5, b.x + 126, 144, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card5, b.x + 126, 182, b.v, { 'font-size': 21, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card5, b.x + 126, 212, b.s, { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card5);
    T(card5, 76, 304, 'arXiv 2025 · arXiv:2508.15248', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card5, 76, 344, 'Estimating profitable price bounds', { 'font-size': 26, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 378, 'for prescriptive price optimization', { 'font-size': 26, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 420, 'Masato Inokuma · Shunnosuke Ikeda · Yuichi Takano (University of Tsukuba)', { 'font-size': 14.5, fill: C.muted });
    T(card5, 76, 456, 'https://arxiv.org/abs/2508.15248', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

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

    var oy = 380;
    S.s1Hist.forEach(function (b, k) {
      var h = b.h * seg(t, 0.4 + k * 0.05, 1.4 + k * 0.05);
      b.r.setAttribute('y', (oy - h).toFixed(1)); b.r.setAttribute('height', h.toFixed(1));
    });
    S.s1Narrow.setAttribute('opacity', seg(t, 4.4, 4.9).toFixed(3));
    S.s1NarrowL.setAttribute('opacity', seg(t, 4.4, 4.9).toFixed(3));
    S.s1Wide.setAttribute('opacity', seg(t, 5.6, 6.1).toFixed(3));

    S.s3Dots.forEach(function (d, k) { d.setAttribute('opacity', seg(t, 16.6 + k * 0.045, 16.9 + k * 0.045).toFixed(3)); });
    var kb = seg(t, 19.6, 20.2);
    S.s3Lo.setAttribute('opacity', kb.toFixed(3)); S.s3Hi.setAttribute('opacity', kb.toFixed(3));
    S.s3NM.forEach(function (d, k) {
      var on = seg(t, 21.4 + k * 0.35, 21.6 + k * 0.35);
      var last = k === S.s3NM.length - 1;
      d.setAttribute('opacity', (last ? on : on * (1 - seg(t, 21.8 + (k + 1) * 0.35, 22.1 + (k + 1) * 0.35)) * 0.85 + (last ? 0 : 0.15 * on)).toFixed(3));
    });

    S.s4Tiles.forEach(function (g, k) { g.setAttribute('opacity', seg(t, 24.6 + k * 0.3, 25.0 + k * 0.3).toFixed(3)); });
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
