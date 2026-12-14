// =====================================================================
// teaser-scenes.js — Hua, Yan, Xu & Yang, Markdowns in E-Commerce Fresh
// Retail: A Counterfactual Prediction and Multi-Period Optimization
// Approach (KDD 2021, arXiv:2105.08313).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–3 are schematics (labelled 模式図). Scene 4 shows the exact
// A/B-test values of Table 1 (TCR total 80.93% vs 92.12%,
// GMV_IMP 101.49% vs 118.63%). Scene 5 is the title card.
// Colours: orange = manual discounts, unobserved prices, exponential DP;
//          blue   = semi-parametric model, two-stage MDP, proposed method.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '生鮮品は期限までに売り切りたいが、過去の値引き率は1〜2通りしかなく、<span class="A">新しい値引き率での販売数が分からない</span>。', en: '' },
    { ja: '機械学習でベースの販売数を予測し、<span class="B">カテゴリの階層で共有する価格弾力性</span>を重ねて反実仮想の需要を予測する。', en: '' },
    { ja: '店舗ごとの在庫を状態とするマルコフ決定過程を<span class="B">2段階で解き</span>、計算量を店舗数について多項式に下げる。', en: '' },
    { ja: '約2か月の A/B テストで、販売目標の達成率は<span class="A">手動 80.93%</span> に対し<span class="B">提案手法 92.12%</span>。', en: '' },
    { ja: '観察データからの需要予測と多期間の値下げ最適化を、実際の生鮮小売で組み合わせた。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 610;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: inventory must sell out; few observed discounts =====
    var g1 = S.g[0];
    var ox = 80, oy = 420, w = 460, h = 280;
    el('line', { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: ox, y1: oy, x2: ox, y2: oy - h, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, ox - 6, oy - h - 12, '販売数', { 'font-size': 15, fill: C.muted });
    T(g1, ox + w, oy + 46, '値引き率 ' + m('d') + '（定価に対する割合）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    [0.5, 0.6, 0.7, 0.8, 0.9, 1.0].forEach(function (v, i) {
      T(g1, ox + 40 + i * 80, oy + 18, v.toFixed(1), { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'middle' });
    });
    // observed points only at two discounts
    S.s1Obs = [];
    [[0.7, 150], [0.7, 165], [0.7, 140], [1.0, 80], [1.0, 92], [1.0, 70]].forEach(function (p, i) {
      var x = ox + 40 + (p[0] - 0.5) / 0.1 * 80;
      S.s1Obs.push({ c: el('circle', { cx: x + (i % 3 - 1) * 8, cy: oy - p[1], r: 7, fill: C.ink, opacity: 0 }, g1), i: i });
    });
    S.s1Q = [];
    [0.5, 0.6, 0.8, 0.9].forEach(function (v, i) {
      var x = ox + 40 + (v - 0.5) / 0.1 * 80;
      var g = el('g', { opacity: 0 }, g1);
      el('rect', { x: x - 18, y: oy - 250, width: 36, height: 36, rx: 8, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }, g);
      T(g, x, oy - 224, '?', { 'font-size': 20, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
      S.s1Q.push({ g: g, i: i });
    });
    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 140, '生鮮品の値下げ', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 178, '店舗 ' + m('j') + ' の在庫 ' + m('B') + '<tspan baseline-shift="sub" font-size="11">j</tspan> を ' + m('T') + '<tspan baseline-shift="sub" font-size="11">j</tspan> 日で売り切る', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 204, '売れ残りは廃棄', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 252, '手動では 30% 引き・50% 引き', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(p1, PX, 278, 'など経験的な値引き率', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(p1, PX, 330, '過去の値引き率は 1〜2 通りだけ', { 'font-size': 14.5, fill: C.muted });
    T(p1, PX, 356, '観測のない値引き率は反実仮想', { 'font-size': 14.5, fill: C.muted });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: semi-parametric model =====
    var g2 = S.g[1];
    var bx = 80, by = 420, bw = 460, bh = 280;
    el('line', { x1: bx, y1: by, x2: bx + bw, y2: by, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: bx, y1: by, x2: bx, y2: by - bh, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, bx - 6, by - bh - 12, '予測販売数 ' + m('Y') + '(' + m('d') + ')', { 'font-size': 15, fill: C.muted });
    T(g2, bx + bw, by + 30, '値引き率 ' + m('d'), { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    // curve Y = Yo * (d/do)^e, d in [0.5,1], do = 0.7
    var d2 = '';
    for (var i = 0; i <= 40; i++) {
      var dd = 0.5 + 0.5 * i / 40;
      var yv = 150 * Math.pow(dd / 0.7, -2.2);
      d2 += (i ? ' L' : 'M') + (bx + 40 + (dd - 0.5) / 0.1 * 80).toFixed(1) + ',' + (by - Math.min(yv, 270)).toFixed(1);
    }
    S.s2Curve = el('path', { d: d2, fill: 'none', stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': 900, 'stroke-dashoffset': 900 }, g2);
    var base = el('g', {}, g2);
    S.s2Base = base;
    el('circle', { cx: bx + 40 + 2 * 80, cy: by - 150, r: 9, fill: C.ink }, base);
    T(base, bx + 40 + 2 * 80 + 16, by - 160, 'ベース ' + m('d') + '<tspan baseline-shift="sub" font-size="11">o</tspan>：機械学習 ' + m('h'), { 'font-size': 14, 'font-weight': 650, fill: C.ink });
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 140, '半パラメトリックな構造モデル', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    T(p2, PX, 180, '① ベースの値引き率での販売数を', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 204, '　XGBoost などで予測（' + m('h') + '）', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 240, '② 値引きの効果は弾力性一定', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 266, '　弾力性 = ' + m('θ') + '<tspan baseline-shift="sub" font-size="11">1</tspan> + カテゴリ 3 階層の係数', { 'font-size': 14.5, 'font-weight': 650, fill: C.b });
    T(p2, PX, 302, '③ 全商品で同時に推定し', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 326, '　逐次最小二乗で毎日更新', { 'font-size': 14.5, fill: C.ink });
    T(g2, 940, 520, '模式図（論文 4 節）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: two-stage MDP =====
    var g3 = S.g[2];
    var shops = ['店舗 A', '店舗 B', '店舗 C'];
    S.s3Cells = [];
    shops.forEach(function (nm, r) {
      var y = 140 + r * 80;
      T(g3, 70, y + 24, nm, { 'font-size': 14, fill: C.muted });
      for (var c = 0; c < 5; c++) {
        var rect = el('rect', { x: 140 + c * 78, y: y, width: 66, height: 38, rx: 7, fill: C.panel, stroke: C.hair, 'stroke-width': 1.5 }, g3);
        T(g3, 173 + c * 78, y + 24, 't=' + (c + 1), { 'font-size': 12.5, fill: C.ink, 'text-anchor': 'middle' });
        S.s3Cells.push({ rect: rect, r: r, c: c });
      }
    });
    S.s3Joint = el('rect', { x: 132, y: 128, width: 82, height: 222, rx: 10, fill: 'none', stroke: C.b, 'stroke-width': 3, opacity: 0 }, g3);
    var j3 = at(21.0, el('g', {}, g3));
    T(j3, 173, 382, '第 1 期だけ共同で', { 'font-size': 13.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    T(j3, 173, 402, '共通の値引き率', { 'font-size': 13.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    T(g3, 330, 112, '← 店舗ごとに後ろ向き帰納', { 'font-size': 14, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX, 140, 'マルコフ決定過程（5 節）', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    T(p3, PX, 176, '状態は店舗ごとの在庫、販売数は', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 200, '予測値を平均とするポアソン分布', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 252, '素朴な動的計画', { 'font-size': 14.5, 'font-weight': 650, fill: C.a });
    T(p3, PX, 278, 'O(' + m('T') + m('M') + m('B') + '<tspan baseline-shift="super" font-size="11">2|J|</tspan>)：店舗数で指数的', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    T(p3, PX, 322, '2 段階の解き方', { 'font-size': 14.5, 'font-weight': 650, fill: C.b });
    T(p3, PX, 348, 'O(' + m('T') + m('M') + m('B') + '<tspan baseline-shift="super" font-size="11">2</tspan>|' + m('J') + '|)：多項式', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(g3, 940, 520, '模式図（論文 5.2〜5.3 節）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: A/B test exact values =====
    var g4 = S.g[3];
    T(g4, 80, 110, '販売目標の達成率 TCR（合計）', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    T(g4, 500, 110, '値引きチャネルの売上の比 GMV_IMP', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    el('line', { x1: 70, y1: 420, x2: 440, y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: 490, y1: 420, x2: 880, y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    var vals = [[80.93, 92.12], [101.49, 118.63]];
    var labs = ['手動（運用担当者）', '提案手法'];
    S.s4 = [];
    for (var pnl = 0; pnl < 2; pnl++) {
      for (var j = 0; j < 2; j++) {
        var x = (pnl ? 540 : 120) + j * 150;
        var col = j ? C.b : C.a, fill = j ? C.bsoft : '#FCEBDF';
        var r = el('rect', { x: x, y: 420, width: 100, height: 0, rx: 6, fill: fill, stroke: col, 'stroke-width': 1.8 }, g4);
        var lt = el('text', { x: x + 50, y: 410, 'font-size': 18, 'font-weight': 700, fill: col, 'text-anchor': 'middle', opacity: 0 }, g4);
        lt.textContent = vals[pnl][j].toFixed(2) + '%';
        T(g4, x + 50, 444, labs[j], { 'font-size': 13, fill: col, 'text-anchor': 'middle' });
        S.s4.push({ r: r, lt: lt, h: vals[pnl][j] / 125 * 260, k: pnl * 2 + j });
      }
    }
    T(g4, 940, 520, '数値は論文 6.2 節・Table 1（約 2 か月の A/B テスト）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: title card =====
    var g5 = S.g[4];
    var card = at(32.4, el('g', {}, g5));
    var boxes = [
      { x: 76, t: '需要の予測', v: '半パラメトリック', s: 'ML のベース予測 + 弾力性', col: C.b, bg: C.bsoft },
      { x: 356, t: '値引き率の決定', v: '2 段階の MDP', s: '指数 → 多項式の計算量', col: C.b, bg: C.bsoft },
      { x: 636, t: 'A/B テスト', v: '80.93% → 92.12%', s: '販売目標の達成率（合計）', col: C.ink, bg: C.panel }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card);
      T(card, b.x + 126, 144, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 182, b.v, { 'font-size': 22, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 212, b.s, { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card);
    T(card, 76, 304, 'KDD 2021 · arXiv:2105.08313', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card, 76, 344, 'Markdowns in E-Commerce Fresh Retail: A Counterfactual', { 'font-size': 23, 'font-weight': 700, fill: C.ink });
    T(card, 76, 376, 'Prediction and Multi-Period Optimization Approach', { 'font-size': 23, 'font-weight': 700, fill: C.ink });
    T(card, 76, 418, 'Junhao Hua · Ling Yan · Huan Xu · Cheng Yang (Alibaba Group)', { 'font-size': 15, fill: C.muted });
    T(card, 76, 454, 'https://doi.org/10.1145/3447548.3467083', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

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
    S.s1Obs.forEach(function (o) { o.c.setAttribute('opacity', seg(t, 0.8 + o.i * 0.25, 1.2 + o.i * 0.25).toFixed(3)); });
    S.s1Q.forEach(function (q) { q.g.setAttribute('opacity', seg(t, 3.4 + q.i * 0.4, 3.9 + q.i * 0.4).toFixed(3)); });

    // Scene 2
    S.s2Base.setAttribute('opacity', seg(t, 8.6, 9.3).toFixed(3));
    S.s2Curve.setAttribute('stroke-dashoffset', (900 * (1 - seg(t, 10.5, 13.5))).toFixed(1));

    // Scene 3: backward induction sweeps from last column to column 2
    var k3 = seg(t, 17.2, 20.6);
    var col = 4 - Math.floor(k3 * 3.999);
    S.s3Cells.forEach(function (cell) {
      var done = cell.c >= col && cell.c >= 1 && t >= 17.2;
      cell.rect.setAttribute('fill', done ? C.bsoft : C.panel);
      cell.rect.setAttribute('stroke', done ? C.b : C.hair);
    });
    S.s3Joint.setAttribute('opacity', seg(t, 20.8, 21.4).toFixed(3));

    // Scene 4
    S.s4.forEach(function (s) {
      var k = seg(t, 24.6 + s.k * 0.7, 25.6 + s.k * 0.7);
      s.r.setAttribute('y', (420 - s.h * k).toFixed(1));
      s.r.setAttribute('height', (s.h * k).toFixed(1));
      s.lt.setAttribute('y', (412 - s.h * k).toFixed(1));
      s.lt.setAttribute('opacity', k.toFixed(3));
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
