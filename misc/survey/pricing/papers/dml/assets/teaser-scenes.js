// =====================================================================
// teaser-scenes.js — Chernozhukov et al., Double/debiased machine learning
// for treatment and structural parameters (Econometrics J. 21(1), 2018;
// arXiv:1608.00060v7).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 shows the 401(k)
// numbers from Sec. 6.2 / Table 2. Scene 5 is the summary card.
// Colours: orange = naive plug-in ML estimator and unadjusted estimates,
//          blue   = orthogonalised, cross-fitted DML estimator.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '処置 D の効果 θ₀ を、多数の共変量 X の交絡を除いて推定したい。<span class="A">機械学習の推定を代入するだけだと、推定値の分布が真の値からずれる</span>。', en: '' },
    { ja: '<span class="B">D と Y の両方から X の影響を機械学習で除き、残差どうしで効果を推定する</span>。偏りは 2 つの推定誤差の積になる。', en: '' },
    { ja: '<span class="B">局外関数を学習する標本と効果を評価する標本を分け、役割を入れ替えて平均する</span>（クロスフィッティング）。', en: '' },
    { ja: '401(k) の加入資格の効果は、<span class="A">共変量なしで 19,559 ドル</span>、<span class="B">DML では 6,830〜9,247 ドル</span>だった。', en: '' },
    { ja: '直交なスコアとクロスフィッティングで、どの機械学習を使っても √N の速さで推定し、信頼区間を作れる。', en: '' }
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

    // ===== Scene 1: shifted vs centred histograms =====
    var g1 = S.g[0];
    var ox = 80, oy = 410, W = 470;
    el('line', { x1: ox, y1: oy, x2: ox + W, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    var cx = ox + W * 0.38;
    el('line', { x1: cx, y1: 150, x2: cx, y2: oy + 6, stroke: C.ink, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, g1);
    T(g1, cx, oy + 26, '真の値 ' + sub('θ', '0'), { 'font-size': 13.5, fill: C.ink, 'text-anchor': 'middle' });
    T(g1, ox, 132, '推定値の分布（シミュレーションの繰り返し）', { 'font-size': 14, fill: C.muted });
    function hist(g, mu, sd, col, bg) {
      var bars = [];
      for (var k = -9; k <= 9; k++) {
        var x = mu + k * 12;
        var h = 220 * Math.exp(-0.5 * Math.pow(k * 12 / sd, 2));
        bars.push({ r: el('rect', { x: x - 6, y: oy, width: 12, height: 0, fill: bg, stroke: col, 'stroke-width': 1 }, g), h: h });
      }
      return bars;
    }
    S.hA = hist(g1, cx + 120, 38, C.a, '#FCEBDF');
    S.hB = hist(g1, cx, 36, C.b, C.bsoft);
    S.la = T(g1, cx + 120, 170, '素朴な代入', { 'font-size': 14, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    S.lb = T(g1, cx - 70, 170, 'DML', { 'font-size': 14, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    var p1 = at(0.8, el('g', {}, g1));
    T(p1, PX, 150, '部分線形モデル', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 190, m('Y') + ' = ' + m('D') + sub('θ', '0') + ' + ' + sub('g', '0') + '(' + m('X') + ') + ' + m('U'), { 'font-size': 16, fill: C.ink });
    T(p1, PX, 220, m('D') + ' = ' + sub('m', '0') + '(' + m('X') + ') + ' + m('V'), { 'font-size': 16, fill: C.ink });
    T(p1, PX, 270, sub('ĝ', '0') + ' を学習して代入すると', { 'font-size': 15, fill: C.a });
    T(p1, PX, 296, '正則化の偏りが残り、√' + m('n') + ' で', { 'font-size': 15, fill: C.a });
    T(p1, PX, 322, '収束しない', { 'font-size': 15, fill: C.a });
    T(g1, 940, 520, '模式図（論文 Figure 1 の傾向を描いた）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: residual-on-residual =====
    var g2 = S.g[1];
    function box(g, x, y, w, h, t1, t2s, col, bg) {
      el('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: bg, stroke: col, 'stroke-width': 1.8 }, g);
      T(g, x + w / 2, y + 30, t1, { 'font-size': 15, 'font-weight': 700, fill: col, 'text-anchor': 'middle' });
      if (t2s) T(g, x + w / 2, y + 53, t2s, { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'middle' });
    }
    var q1 = at(8.6, el('g', {}, g2)); box(q1, 60, 110, 210, 70, '処置の予測 ' + sub('m̂', '0') + '(' + m('X') + ')', '機械学習（RF、lasso など）', C.ink, '#fff');
    var q2 = at(9.4, el('g', {}, g2)); box(q2, 300, 110, 210, 70, '結果の予測 ' + sub('ĝ', '0') + '(' + m('X') + ')', '機械学習', C.ink, '#fff');
    var q3 = at(10.4, el('g', {}, g2)); box(q3, 60, 220, 210, 70, m('V̂') + ' = ' + m('D') + ' − ' + sub('m̂', '0'), '処置の残差', C.b, C.bsoft);
    var q4 = at(11.0, el('g', {}, g2)); box(q4, 300, 220, 210, 70, m('Y') + ' − ' + sub('ĝ', '0'), '結果の残差', C.b, C.bsoft);
    el('line', { x1: 165, y1: 180, x2: 165, y2: 220, stroke: C.muted, 'stroke-width': 1.8 }, q3);
    el('line', { x1: 405, y1: 180, x2: 405, y2: 220, stroke: C.muted, 'stroke-width': 1.8 }, q4);
    var q5 = at(12.2, el('g', {}, g2)); box(q5, 60, 340, 450, 72, '残差どうしの回帰で ' + sub('θ̌', '0'), 'スコア {' + m('Y') + ' − ' + m('Dθ') + ' − ' + m('g') + '(' + m('X') + ')}(' + m('D') + ' − ' + m('m') + '(' + m('X') + '))（式 (4.3)）', C.b, C.bsoft);
    el('line', { x1: 165, y1: 290, x2: 230, y2: 340, stroke: C.muted, 'stroke-width': 1.8 }, q5);
    el('line', { x1: 405, y1: 290, x2: 340, y2: 340, stroke: C.muted, 'stroke-width': 1.8 }, q5);
    var p2 = at(13.0, el('g', {}, g2));
    T(p2, PX, 150, 'Neyman 直交性', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p2, PX, 192, '局外パラメータの小さな誤差に', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 218, 'スコアの期待値が 1 次で反応しない', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 270, '偏り ∝ (' + sub('m̂', '0') + ' − ' + sub('m', '0') + ') × (' + sub('ĝ', '0') + ' − ' + sub('g', '0') + ')', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(p2, PX, 304, '積なので、それぞれが遅くても消えうる', { 'font-size': 14.5, fill: C.ink });
    T(g2, 940, 520, '模式図（論文 1 節の説明を整理）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: cross-fitting =====
    var g3 = S.g[2];
    var K = 5, fx = 90, fy = 140, fw = 90, fh = 40;
    S.rows = [];
    for (var r = 0; r < K; r++) {
      var row = [];
      for (var c = 0; c < K; c++) {
        row.push(el('rect', { x: fx + c * fw, y: fy + r * (fh + 14), width: fw - 4, height: fh, rx: 4, fill: C.bsoft, stroke: '#fff' }, g3));
      }
      S.rows.push(row);
      T(g3, fx - 12, fy + r * (fh + 14) + 26, m('k') + ' = ' + (r + 1), { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    }
    T(g3, fx, 120, '標本を ' + m('K') + ' = 5 個に分割', { 'font-size': 14, fill: C.muted });
    var lg = el('g', {}, g3);
    el('rect', { x: fx, y: 430, width: 16, height: 14, fill: C.bsoft, stroke: C.b }, lg);
    T(lg, fx + 22, 442, '局外関数を学習', { 'font-size': 13, fill: C.ink });
    el('rect', { x: fx + 170, y: 430, width: 16, height: 14, fill: C.b }, lg);
    T(lg, fx + 192, 442, 'スコアを評価', { 'font-size': 13, fill: C.ink });
    var p3 = at(16.8, el('g', {}, g3));
    T(p3, PX, 150, 'クロスフィッティング', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p3, PX, 190, '・評価する観測は学習に使わない', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 220, '　ので、過学習の偏りが消える', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 254, '・役割を入れ替えて平均', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 284, '　ので、標本を無駄にしない', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 334, 'DML1：推定を平均', { 'font-size': 14.5, fill: C.b, 'font-weight': 650 });
    T(p3, PX, 360, 'DML2：スコアの平均を 0 に（推奨）', { 'font-size': 14.5, fill: C.b, 'font-weight': 650 });
    T(g3, 940, 520, '模式図（論文 3.1 節の定義）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: 401(k) =====
    var g4 = S.g[3];
    var lx = 120, ly = 420, top = 150, vmax = 22000;
    function Y(v) { return ly - v / vmax * (ly - top); }
    el('line', { x1: lx, y1: ly, x2: 560, y2: ly, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    [5000, 10000, 15000, 20000].forEach(function (v) {
      el('line', { x1: lx, y1: Y(v), x2: 560, y2: Y(v), stroke: C.hair, 'stroke-width': 1 }, g4);
      T(g4, lx - 8, Y(v) + 5, v.toLocaleString('en-US'), { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'end' });
    });
    T(g4, lx - 8, top - 22, '純金融資産への効果（ドル）', { 'font-size': 14, fill: C.muted });
    S.s4 = [];
    var x0 = lx + 60;
    S.s4.push({ rect: el('rect', { x: x0, y: ly, width: 110, height: 0, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, g4), lo: 0, hi: 19559, k: 0 });
    S.s4.push({ rect: el('rect', { x: x0 + 190, y: Y(9247), width: 110, height: 0, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, g4), lo: 6830, hi: 9247, k: 1, range: true });
    S.l4 = [
      T(g4, x0 + 55, Y(19559) - 10, '19,559', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' }),
      T(g4, x0 + 245, Y(9247) - 10, '6,830〜9,247', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' })
    ];
    T(g4, x0 + 55, ly + 26, '共変量なし', { 'font-size': 13.5, fill: C.a, 'text-anchor': 'middle', 'font-weight': 650 });
    T(g4, x0 + 245, ly + 26, 'DML（7 方法 × 2 モデル × 2 分割数）', { 'font-size': 13, fill: C.b, 'text-anchor': 'middle', 'font-weight': 650 });
    var p4 = at(25.0, el('g', {}, g4));
    T(p4, PX, 150, '401(k) の加入資格（6.2 節）', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    T(p4, PX, 176, 'Chernozhukov &amp; Hansen（2004）と同じデータ', { 'font-size': 14, fill: C.muted });
    T(p4, PX, 226, '所得などで交絡を調整すると', { 'font-size': 15, fill: C.ink });
    T(p4, PX, 252, '効果は大きく小さくなる', { 'font-size': 15, fill: C.ink });
    T(p4, PX, 302, '機械学習の方法を変えても', { 'font-size': 15, fill: C.b, 'font-weight': 650 });
    T(p4, PX, 328, '推定はおおむね一致', { 'font-size': 15, fill: C.b, 'font-weight': 650 });
    T(g4, 940, 520, '出典：論文 6.2 節の本文と Table 2（棒は範囲）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: title card =====
    var g5 = S.g[4];
    var card = at(32.4, el('g', {}, g5));
    var boxes = [
      { x: 76, t: '直交化', v: 'Neyman 直交', s: '偏りは推定誤差の積', col: C.b, bg: C.bsoft },
      { x: 356, t: '標本分割', v: 'クロスフィッティング', s: 'DML1 / DML2（K 分割）', col: C.b, bg: C.bsoft },
      { x: 636, t: '推論', v: '√N 一致・正規', s: 'Theorem 3.1〜3.3', col: C.b, bg: C.bsoft }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card);
      T(card, b.x + 126, 144, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 182, b.v, { 'font-size': 21, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 212, b.s, { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card);
    T(card, 76, 304, 'The Econometrics Journal 21(1) · 2018 · arXiv:1608.00060', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card, 76, 348, 'Double/Debiased Machine Learning for', { 'font-size': 26, 'font-weight': 700, fill: C.ink });
    T(card, 76, 380, 'Treatment and Structural Parameters', { 'font-size': 26, 'font-weight': 700, fill: C.ink });
    T(card, 76, 416, 'Chernozhukov · Chetverikov · Demirer · Duflo · Hansen · Newey · Robins', { 'font-size': 14.5, fill: C.muted });
    T(card, 76, 448, 'https://doi.org/10.1111/ectj.12097', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

    S.oy = oy; S.ly = ly; S.Y = Y; S.K = K;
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

    // Scene 1: histograms grow (naive first, then DML)
    var ka = seg(t, 1.5, 3.2), kb = seg(t, 4.0, 5.7);
    S.hA.forEach(function (b) { var h = b.h * ka; b.r.setAttribute('y', (S.oy - h).toFixed(1)); b.r.setAttribute('height', h.toFixed(1)); });
    S.hB.forEach(function (b) { var h = b.h * kb; b.r.setAttribute('y', (S.oy - h).toFixed(1)); b.r.setAttribute('height', h.toFixed(1)); });
    S.la.setAttribute('opacity', seg(t, 2.6, 3.1).toFixed(3));
    S.lb.setAttribute('opacity', seg(t, 5.2, 5.7).toFixed(3));

    // Scene 3: highlight the evaluation fold row by row
    S.rows.forEach(function (row, r) {
      var shown = t >= 17.0 + r * 1.1;
      row.forEach(function (cell, c) {
        var ev = shown && c === r;
        cell.setAttribute('fill', ev ? C.b : C.bsoft);
        cell.setAttribute('opacity', shown ? 1 : 0.35);
      });
    });

    // Scene 4: bars
    S.s4.forEach(function (r) {
      var k = seg(t, 24.4 + r.k * 0.8, 25.4 + r.k * 0.8);
      var yTop = S.Y(r.hi), yBot = S.Y(r.lo);
      if (r.range) {
        r.rect.setAttribute('y', yTop.toFixed(1));
        r.rect.setAttribute('height', Math.max(2, (yBot - yTop) * k).toFixed(1));
        r.rect.setAttribute('opacity', seg(t, 25.2, 25.5).toFixed(3));
      } else {
        var y = S.ly - (S.ly - yTop) * k;
        r.rect.setAttribute('y', y.toFixed(1));
        r.rect.setAttribute('height', (S.ly - y).toFixed(1));
      }
      S.l4[r.k].setAttribute('opacity', seg(t, 25.4 + r.k * 0.8, 25.8 + r.k * 0.8).toFixed(3));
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
