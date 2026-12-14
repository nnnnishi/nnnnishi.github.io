// =====================================================================
// teaser-scenes.js — Cohen, Leung, Panchamgam, Perakis & Smith, The Impact
// of Linear Optimization on Promotion Planning (Operations Research 2017),
// unofficial explainer. Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–3 are schematics (labelled 模式図). Scene 4 uses the values of the
// sensitivity analysis (ratio < 1.02 observed, 1/R < 1.35, 82% / 99%).
// Scene 5 shows the Brand 1 case-study profits and the title card.
// Colours: orange = nonlinear NP-hard POP, post-promotion dip, no-promo baseline;
//          blue   = linear approximation (APP), TU constraints, profit gains.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '値引きした週の後は買いだめで<span class="A">需要が落ち込む</span>ので、各週の販促は独立に決められない。', en: '' },
    { ja: '価格のはしご・販促回数の上限・販促の間隔を入れると、計画の問題は<span class="A">非線形で NP 困難</span>になる。', en: '' },
    { ja: '<span class="B">1 回ずつの販促の効果を足し合わせる</span>と目的関数は線形になり、制約は完全単模で線形計画で解ける。', en: '' },
    { ja: '近似の悪さは需要のパラメータで抑えられ、実際の差は<span class="B">1〜2%</span>だった。', en: '' },
    { ja: 'コーヒーのブランドの 35 週で、計画を変えると利益が<span class="B">3.5% 増える</span>と試算した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 600;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }

  // shared week bars (schematic): demand relative to the regular-price level
  var WEEKS = [0, 0, 1, -0.30, -0.15, 0, 0, 1, -0.32, -0.16, 0, 0];

  function weekBars(g, ox, oy, base, list, t0) {
    return WEEKS.map(function (v, i) {
      var x = ox + i * 38;
      var hgt = v > 0 ? base * 2.1 : base * (1 + v);
      var r = el('rect', { x: x, y: oy, width: 28, height: 0, rx: 3, fill: v > 0 ? C.b : (v < 0 ? '#FCEBDF' : C.panel), stroke: v < 0 ? C.a : (v > 0 ? C.b : C.muted), 'stroke-width': 1.2 }, g);
      list.push({ r: r, h: hgt, oy: oy, t0: t0 + i * 0.12 });
      return r;
    });
  }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }), bars: [] };

    // ===== Scene 1: post-promotion dip =====
    var g1 = S.g[0];
    var ox = 80, oy = 420, base = 110;
    el('line', { x1: ox - 10, y1: oy, x2: ox + 12 * 38, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: ox - 10, y1: oy - base, x2: ox + 12 * 38, y2: oy - base, stroke: C.muted, 'stroke-width': 1, 'stroke-dasharray': '4 4' }, g1);
    T(g1, ox + 12 * 38, oy - base - 8, '定価での需要', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    T(g1, ox + 12 * 38, oy + 28, '週', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    weekBars(g1, ox, oy, base, S.bars, 0.8);
    var lb1 = at(3.2, el('g', {}, g1));
    T(lb1, ox + 2 * 38 + 14, oy - base * 2.1 - 12, '販促', { 'font-size': 14, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    T(lb1, ox + 7 * 38 + 14, oy - base * 2.1 - 12, '販促', { 'font-size': 14, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    T(lb1, ox + 3.5 * 38 + 14, oy - base * 0.7 + 50, '落ち込み', { 'font-size': 14, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    T(lb1, ox + 8.5 * 38 + 14, oy - base * 0.7 + 50, '落ち込み', { 'font-size': 14, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 150, '日用消費財の販促', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 190, '週 ' + m('t') + ' の需要は今週の価格と', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 216, '直前の ' + m('M') + ' 週の価格に依存', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 260, '値引きの後は買いだめで', { 'font-size': 15, fill: C.a });
    T(p1, PX, 286, '定価でも需要が落ち込む', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: business rules and NP-hardness =====
    var g2 = S.g[1];
    var ladder = ['1.00（定価）', '0.95', '0.90', '0.85', '0.80', '0.75'];
    T(g2, 90, 126, '価格のはしご', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    ladder.forEach(function (s, i) {
      el('rect', { x: 90, y: 140 + i * 40, width: 150, height: 30, rx: 6, fill: i === 0 ? C.panel : C.bsoft, stroke: i === 0 ? C.muted : C.b, 'stroke-width': 1.2 }, g2);
      T(g2, 165, 160 + i * 40, s, { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    });
    var rules = at(9.6, el('g', {}, g2));
    T(rules, 290, 126, '業務ルール', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    el('rect', { x: 290, y: 140, width: 250, height: 70, rx: 10, fill: '#FFFFFF', stroke: C.hair, 'stroke-width': 1.4 }, rules);
    T(rules, 306, 168, '販促は期間中に高々 ' + m('L') + ' 回', { 'font-size': 15, fill: C.ink });
    T(rules, 306, 194, '（値引きへの慣れを防ぐ）', { 'font-size': 13, fill: C.muted });
    el('rect', { x: 290, y: 222, width: 250, height: 70, rx: 10, fill: '#FFFFFF', stroke: C.hair, 'stroke-width': 1.4 }, rules);
    T(rules, 306, 250, '販促の間は ' + m('S') + ' 週以上空ける', { 'font-size': 15, fill: C.ink });
    T(rules, 306, 276, '（連続した値引きを避ける）', { 'font-size': 13, fill: C.muted });
    var p2 = at(11.6, el('g', {}, g2));
    T(p2, PX, 150, '販促計画問題（POP）', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p2, PX, 190, 'Σ (' + m('p') + '<tspan baseline-shift="sub" font-size="12">' + m('t') + '</tspan> − ' + m('c') + ') ' + m('d') + '<tspan baseline-shift="sub" font-size="12">' + m('t') + '</tspan>(' + m('p') + '<tspan baseline-shift="sub" font-size="12">' + m('t') + '</tspan>, …, ' + m('p') + '<tspan baseline-shift="sub" font-size="12">' + m('t−M') + '</tspan>)', { 'font-size': 17, fill: C.ink });
    T(p2, PX, 216, 'を最大化', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 276, '目的関数は凹でも凸でもなく', { 'font-size': 15.5, fill: C.a });
    T(p2, PX, 316, '一般に NP 困難', { 'font-size': 26, 'font-weight': 700, fill: C.a });
    T(g2, 940, 520, '模式図（はしごの値は論文のケーススタディの例）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: unilateral deviations + TU =====
    var g3 = S.g[2];
    T(g3, 80, 126, '1 週だけ値引きしたときの利益の増減を表にする', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    var gains = [3, 5, 2, 6, 4, 1, 5, 3];
    S.s3 = [];
    gains.forEach(function (v, i) {
      var x = 80 + i * 56;
      T(g3, x + 22, 156, '週 ' + (i + 1), { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
      var r = el('rect', { x: x, y: 166, width: 44, height: 40, rx: 6, fill: C.panel }, g3);
      T(g3, x + 22, 192, '+' + v, { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
      S.s3.push({ r: r, pick: [1, 3, 6].indexOf(i) >= 0 });
    });
    var sum3 = at(19.0, el('g', {}, g3));
    T(sum3, 80, 250, '選んだ販促の効果を足す：5 + 6 + 5', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(sum3, 80, 276, '（販促どうしの重なりの効果は無視する）', { 'font-size': 13.5, fill: C.muted });
    var tu = at(20.6, el('g', {}, g3));
    T(tu, 80, 324, '間隔の制約の行列（例：' + m('S') + ' = 1）', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });
    for (var r = 0; r < 4; r++) {
      for (var c = 0; c < 8; c++) {
        var one = (c === r * 2 || c === r * 2 + 1);
        el('rect', { x: 80 + c * 56 + 10, y: 336 + r * 30, width: 24, height: 22, rx: 3, fill: one ? C.b : '#FFFFFF', stroke: one ? C.b : C.hair }, tu);
        T(tu, 80 + c * 56 + 22, 352 + r * 30, one ? '1' : '0', { 'font-size': 12, 'font-weight': 700, fill: one ? '#FFFFFF' : C.muted, 'text-anchor': 'middle' });
      }
    }
    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX + 30, 330, '1 が各行で連続して並ぶ', { 'font-size': 15, fill: C.ink });
    T(p3, PX + 30, 356, '（連続 1 性）', { 'font-size': 13.5, fill: C.muted });
    T(p3, PX + 30, 396, '→ 完全単模', { 'font-size': 20, 'font-weight': 700, fill: C.b });
    T(p3, PX + 30, 428, '線形計画の解がそのまま整数解', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(g3, 940, 520, '模式図（値は例）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: guarantees vs observed =====
    var g4 = S.g[3];
    T(g4, 80, 126, '真の最適値 ÷ 近似で選んだ計画の真の利益', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    var ax0 = 110, ax1 = 540, lo = 1.0, hi = 1.4;
    function X(v) { return ax0 + (v - lo) / (hi - lo) * (ax1 - ax0); }
    el('line', { x1: ax0, y1: 300, x2: ax1, y2: 300, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    [1.0, 1.1, 1.2, 1.3, 1.4].forEach(function (v) {
      el('line', { x1: X(v), y1: 296, x2: X(v), y2: 304, stroke: C.ink, 'stroke-width': 1.2 }, g4);
      T(g4, X(v), 324, v.toFixed(1), { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    });
    S.s4Theory = el('rect', { x: X(1.0), y: 190, width: 0, height: 34, rx: 5, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.5 }, g4);
    S.s4TheoryW = X(1.35) - X(1.0);
    T(g4, X(1.0), 180, '理論の上限 1/' + m('R') + '（1.35 未満）', { 'font-size': 14, 'font-weight': 650, fill: C.a });
    S.s4Obs = el('rect', { x: X(1.0), y: 244, width: 0, height: 34, rx: 5, fill: C.b }, g4);
    S.s4ObsW = X(1.02) - X(1.0);
    T(g4, X(1.02) + 10, 268, '観測した比の最大（1.02 未満）', { 'font-size': 14, 'font-weight': 650, fill: C.b });
    var nt4 = at(28.0, el('g', {}, g4));
    T(nt4, 80, 380, 'ケーススタディのブランド 1：', { 'font-size': 14.5, fill: C.ink });
    T(nt4, 80, 406, m('S') + ' = 1 で ' + m('R') + ' = 0.8748、' + m('S') + ' = 0 で ' + m('R') + ' = 0.7538', { 'font-size': 14.5, fill: C.ink });
    T(nt4, 80, 432, '（間隔が広いほど ' + m('R') + ' は 1 に近い）', { 'font-size': 13.5, fill: C.muted });
    var p4 = at(25.0, el('g', {}, g4));
    T(p4, PX, 150, '保証（Theorem 1）', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p4, PX, 186, '1 ≤ 比 ≤ 1/' + m('R'), { 'font-size': 18, fill: C.ink });
    T(p4, PX, 214, m('R') + ' は需要のパラメータから計算', { 'font-size': 14.5, fill: C.muted });
    T(p4, PX, 262, '理論の最悪：約 82%', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    T(p4, PX, 296, '実際：約 99%', { 'font-size': 22, 'font-weight': 700, fill: C.b });
    T(p4, PX, 324, '（真の最適値に対する割合）', { 'font-size': 13.5, fill: C.muted });
    T(g4, 940, 520, '値は論文の感度分析とケーススタディ', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: case-study profits + title card =====
    var g5 = S.g[4];
    var r5 = at(32.3, el('g', {}, g5));
    T(r5, 76, 96, 'ブランド 1 の 35 週の利益の試算（' + m('S') + ' = 1、原価 0.4）', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    var rows = [
      ['実際の価格', 18425, C.gray, ''],
      ['販促なし', 17890, C.a, '−2.9%'],
      ['最適化 ' + m('L') + ' = 8', 19083, C.b, '+3.5%'],
      ['最適化 ' + m('L') + ' = 11', 19362, C.b, '+5.1%']
    ];
    var x0 = 230, v0 = 17000, scl = 420 / (19500 - 17000);
    S.s5 = rows.map(function (d, i) {
      var y = 112 + i * 34;
      T(r5, x0 - 12, y + 18, d[0], { 'font-size': 14, fill: C.ink, 'text-anchor': 'end' });
      var r = el('rect', { x: x0, y: y, width: 0, height: 24, rx: 4, fill: d[2] }, r5);
      var w = (d[1] - v0) * scl;
      T(r5, x0 + w + 8, y + 18, d[1].toLocaleString('en-US') + (d[3] ? '（' + d[3] + '）' : ''), { 'font-size': 13.5, 'font-weight': 650, fill: d[2] === C.gray ? C.ink : d[2] });
      return { r: r, w: w };
    });
    T(r5, x0, 262, '横軸は 17,000 から（差を見やすくするため）', { 'font-size': 12.5, fill: C.muted });

    var card5 = at(34.2, el('g', {}, g5));
    el('line', { x1: 76, y1: 290, x2: 888, y2: 290, stroke: C.hair, 'stroke-width': 1.5 }, card5);
    T(card5, 76, 328, 'Operations Research 65(2), 2017', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card5, 76, 370, 'The Impact of Linear Optimization on Promotion Planning', { 'font-size': 26, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 410, 'Maxime C. Cohen · Ngai-Hang Zachary Leung · Kiran Panchamgam · Georgia Perakis · Anthony Smith', { 'font-size': 14, fill: C.muted });
    T(card5, 76, 444, 'https://doi.org/10.1287/opre.2016.1573', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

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

    // Scene 1: week bars grow
    S.bars.forEach(function (d) {
      var k = seg(t, d.t0, d.t0 + 0.5);
      d.r.setAttribute('y', (d.oy - d.h * k).toFixed(1));
      d.r.setAttribute('height', (d.h * k).toFixed(1));
    });

    // Scene 3: picked weeks light up
    var k3 = seg(t, 17.6, 18.4);
    S.s3.forEach(function (c) { c.r.setAttribute('fill', c.pick && k3 > 0.5 ? C.bsoft : C.panel); c.r.setAttribute('stroke', c.pick && k3 > 0.5 ? C.b : 'none'); });

    // Scene 4: theory band then observed band
    S.s4Theory.setAttribute('width', (S.s4TheoryW * seg(t, 25.4, 26.6)).toFixed(1));
    S.s4Obs.setAttribute('width', Math.max(0, S.s4ObsW * seg(t, 26.8, 27.4)).toFixed(1));

    // Scene 5: profit bars grow
    S.s5.forEach(function (d, i) { d.r.setAttribute('width', (d.w * seg(t, 32.6 + i * 0.25, 33.5 + i * 0.25)).toFixed(1)); });
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 38.5
  });
})();
