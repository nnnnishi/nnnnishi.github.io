// =====================================================================
// teaser-scenes.js — Elmachtoub, Gupta & Zhao, Balanced Off-Policy
// Evaluation for Personalized Pricing (AISTATS 2023, arXiv:2302.12736).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–3 are schematics (labelled 模式図). Scene 4 shows MSE values
// from Table 3 (+5% target policy). Scene 5 shows Table 7 (+5%) bounds.
// Colours: orange = IPW / low overlap; blue = balanced weights (BOPE-B).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '企業の価格はほぼ決定的に決まるので、<span class="A">過去の価格と新しい方策の価格はほとんど重ならない</span>。', en: '' },
    { ja: '<span class="A">逆確率重み付けは重なりに入った少数の点に大きな重みを集め</span>、分散が大きくなる。重なりが無ければ定義できない。', en: '' },
    { ja: '<span class="B">収益関数の候補（RKHS の球）の中で最悪の場合の誤差が最小になる重み</span>を、購買が 0/1 であることを入れて計算する。', en: '' },
    { ja: '自動車ローンのデータ（1,065 件、5% 値上げの方策）で、<span class="B">BOPE-B の平均二乗誤差は 0.11</span>。BOPE 0.13、LASSO 0.17、SPPE 0.80。', en: '' },
    { ja: '最悪の場合の下界を最大にする <span class="B">BOPE-Bern は、真の収益 4.22 に対し 1.99 の下界</span>を出す（BOPE-B の重みでは 1.52）。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 620;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sub(b, s) { return m(b) + '<tspan baseline-shift="sub" font-size="11">' + s + '</tspan>'; }

  function bump(cx, w, h, ox, oy) {
    // smooth bump path from cx-w to cx+w with peak h
    return 'M' + (cx - w) + ',' + oy + ' C' + (cx - w / 2) + ',' + oy + ' ' + (cx - w / 3) + ',' + (oy - h) + ' ' + cx + ',' + (oy - h) +
      ' C' + (cx + w / 3) + ',' + (oy - h) + ' ' + (cx + w / 2) + ',' + oy + ' ' + (cx + w) + ',' + oy + ' Z';
  }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };
    var ox = 70, oy = 400;

    // ===== Scene 1: little overlap =====
    var g1 = S.g[0];
    el('line', { x1: ox, y1: oy, x2: 560, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, 560, oy + 30, '価格 ' + m('p'), { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    S.s1Log = el('path', { d: bump(220, 130, 220, ox, oy), fill: '#E2E8F0', stroke: C.muted, 'stroke-width': 2 }, g1);
    S.s1Tgt = el('path', { d: bump(430, 110, 200, ox, oy), fill: C.bsoft, stroke: C.b, 'stroke-width': 2, opacity: 0 }, g1);
    var l1 = at(0.8, el('g', {}, g1));
    T(l1, 220, oy - 235, '過去の価格 ' + sub('g', '0'), { 'font-size': 16, 'font-weight': 650, fill: C.muted, 'text-anchor': 'middle' });
    var l2 = at(2.4, el('g', {}, g1));
    T(l2, 440, oy - 215, '新しい方策 ' + sub('g', '1'), { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    var l3 = at(4.0, el('g', {}, g1));
    el('rect', { x: 320, y: oy - 60, width: 30, height: 60, fill: C.a, opacity: 0.35 }, l3);
    T(l3, 335, oy + 26, '重なり', { 'font-size': 14, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    var p1 = at(1.2, el('g', {}, g1));
    T(p1, PX, 150, '個別価格のオフ方策評価', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 190, '記録：特徴量 ' + m('x') + '、価格 ' + m('p') + '、購買 ' + m('D') + ' ∈ {0, 1}', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 222, '目的：新しい方策の収益 ' + m('R') + ' を推定', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 276, '価格を無作為に変える企業は少ない', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(p1, PX, 304, '決定的な価格なら「全部 2% 上げる」', { 'font-size': 14.5, fill: C.muted });
    T(p1, PX, 328, 'だけでも重なりは 0（1 節）', { 'font-size': 14.5, fill: C.muted });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: IPW weights =====
    var g2 = S.g[1];
    el('line', { x1: ox, y1: oy, x2: 560, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, ox, 120, '各データ点の重み ' + sub('w', 'i') + ' = ' + sub('g', '1') + ' / ' + sub('g', '0'), { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    S.s2Bars = [];
    var ipw = [0, 0, 0, 0, 0, 0, 0, 0, 0.05, 0.12, 0.35, 1.0, 0.7, 0, 0, 0];
    ipw.forEach(function (v, i) {
      var x = ox + 14 + i * 29;
      el('circle', { cx: x + 9, cy: oy + 16, r: 4, fill: C.muted }, g2);
      var r = el('rect', { x: x, y: oy, width: 18, height: 0, rx: 3, fill: v > 0 ? C.a : C.gray }, g2);
      S.s2Bars.push({ r: r, h: v > 0 ? v * 230 : 3 });
    });
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 150, '逆確率重み付け（IPW・DR）', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    T(p2, PX, 196, '・重なりの少数点に巨大な重み', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 226, '・それ以外の点の重みは 0', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 256, '・分散が大きく、重なり 0 なら未定義', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 310, '重みの切り詰めは分散を下げるが', { 'font-size': 14.5, fill: C.muted });
    T(p2, PX, 334, '偏りの大きさを測りにくい', { 'font-size': 14.5, fill: C.muted });
    T(g2, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: balanced weights =====
    var g3 = S.g[2];
    el('line', { x1: ox, y1: oy, x2: 560, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: ox, y1: oy, x2: ox, y2: 110, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, ox + 8, 118, '収益 ' + m('r') + '(' + m('x') + ', ' + m('p') + ')', { 'font-size': 15, fill: C.muted });
    T(g3, 560, oy + 30, '価格 ' + m('p'), { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    // band of plausible revenue curves
    el('path', { d: 'M80,360 C180,210 300,150 420,200 C480,225 520,270 550,300 L550,350 C520,320 480,280 420,255 C300,205 180,260 80,385 Z', fill: C.bsoft, stroke: 'none' }, g3);
    S.s3Curves = [];
    [[-20, 0], [0, 0], [18, 0]].forEach(function (d, k) {
      var c = el('path', { d: 'M80,' + (372 + d[0] / 2) + ' C180,' + (235 + d[0]) + ' 300,' + (178 + d[0]) + ' 420,' + (228 + d[0]) + ' C480,' + (252 + d[0]) + ' 520,' + (295 + d[0]) + ' 550,' + (325 + d[0]),
        fill: 'none', stroke: k === 1 ? C.b : '#93B4F5', 'stroke-width': k === 1 ? 3 : 2, 'stroke-dasharray': k === 1 ? '' : '6 4', opacity: 0 }, g3);
      S.s3Curves.push(c);
    });
    T(g3, 300, 140, '候補の収益関数（RKHS の球）', { 'font-size': 14.5, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX, 150, 'バランシング（BOPE-B）', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p3, PX, 196, 'min' + '<tspan baseline-shift="sub" font-size="11">w</tspan> max' + '<tspan baseline-shift="sub" font-size="11">r</tspan>  MSE(' + m('w') + ', ' + m('r') + ')', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p3, PX, 240, '・' + m('r') + ' − ' + m('r̂') + ' は RKHS の球の中', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 268, '・0 ≤ ' + m('r') + ' ≤ ' + m('p') + '（購買確率は 0〜1）', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 296, '・分散は ' + sub('r', 'i') + '(' + sub('p', 'i') + ' − ' + sub('r', 'i') + ')', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 340, '過去の価格の密度 ' + sub('g', '0') + ' は不要', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(g3, 940, 520, '模式図（論文 4 節の定式化を整理）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: MSE on auto loan data (Table 3, +5%) =====
    var g4 = S.g[3];
    var bars4 = [['BOPE-B', 0.11, C.b], ['BOPE', 0.13, C.gray], ['LASSO', 0.17, C.gray], ['SPPE', 0.80, C.a]];
    el('line', { x1: 140, y1: 140, x2: 140, y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    T(g4, 140, 118, '平均二乗誤差（小さいほどよい）', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    S.s4 = [];
    bars4.forEach(function (b, i) {
      var y = 160 + i * 64;
      T(g4, 130, y + 28, b[0], { 'font-size': 15, 'font-weight': 650, fill: i === 0 ? C.b : C.ink, 'text-anchor': 'end' });
      var r = el('rect', { x: 140, y: y, width: 0, height: 40, rx: 4, fill: b[2] }, g4);
      var v = el('text', { x: 150, y: y + 27, 'font-size': 16, 'font-weight': 700, fill: C.ink }, g4);
      v.textContent = b[1].toFixed(2);
      S.s4.push({ r: r, v: v, w: b[1] * 480, i: i });
    });
    var p4 = at(25.0, el('g', {}, g4));
    T(p4, PX + 20, 470, '自動車ローン 1,065 件・5% 値上げ（Table 3）', { 'font-size': 14.5, fill: C.muted });
    var p4b = at(27.5, el('g', {}, g4));
    T(p4b, PX + 20, 170, '実データ：北米の自動車ローン', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    T(p4b, PX + 20, 206, '価格 = 提示した金利', { 'font-size': 15, fill: C.ink });
    T(p4b, PX + 20, 234, '特徴量 = FICO スコア、希望額', { 'font-size': 15, fill: C.ink });
    T(p4b, PX + 20, 282, 'BOPE との差は主に分散の減少', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(p4b, PX + 20, 330, '設定によっては SPPE や', { 'font-size': 14.5, fill: C.muted });
    T(p4b, PX + 20, 354, 'LASSO のほうが小さい', { 'font-size': 14.5, fill: C.muted });

    // ===== Scene 5: Bernstein lower bounds (Table 7, +5%) =====
    var g5 = S.g[4];
    var base5 = 420, sc5 = 62;
    el('line', { x1: 90, y1: base5, x2: 560, y2: base5, stroke: C.ink, 'stroke-width': 1.5 }, g5);
    var bars5 = [['真の収益', 4.22, C.ink], ['BOPE-Bern の下界', 1.99, C.b], ['BOPE-B 重みの下界', 1.52, C.gray]];
    S.s5 = [];
    bars5.forEach(function (b, i) {
      var x = 120 + i * 150;
      var r = el('rect', { x: x, y: base5, width: 90, height: 0, rx: 4, fill: b[2] }, g5);
      var v = el('text', { x: x + 45, y: base5 - 8, 'font-size': 17, 'font-weight': 700, fill: b[2] === C.gray ? C.muted : b[2], 'text-anchor': 'middle' }, g5);
      v.textContent = b[1].toFixed(2);
      T(g5, x + 45, base5 + 26, b[0], { 'font-size': 13.5, fill: C.ink, 'text-anchor': 'middle' });
      S.s5.push({ r: r, v: v, h: b[1] * sc5 });
    });
    var p5 = at(33.0, el('g', {}, g5));
    T(p5, PX, 150, 'Elmachtoub, Gupta & Zhao', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    T(p5, PX, 176, 'AISTATS 2023', { 'font-size': 15, fill: C.muted });
    T(p5, PX, 228, '重なりがあれば', { 'font-size': 15, fill: C.ink });
    T(p5, PX, 262, 'MSE = ' + sub('O', 'p') + '(1/' + m('n') + ')', { 'font-size': 22, 'font-weight': 700, fill: C.b });
    T(p5, PX, 300, '下界のゆるさ ' + sub('O', 'p') + '(1/√' + m('n') + ')', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(p5, PX, 350, '片側 90% の下界（Table 7）', { 'font-size': 14.5, fill: C.muted });
    return S;
  }

  function render(S, t) {
    // Scene cross-fades
    for (var i = 0; i < 5; i++) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      var op = seg(t, a, a + 0.45) * (1 - seg(t, b - 0.35, b));
      S.g[i].setAttribute('opacity', op.toFixed(3));
      S.g[i].setAttribute('visibility', op > 0.005 ? 'visible' : 'hidden');
    }
    items.forEach(function (it) { it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.5).toFixed(3)); });

    S.s1Tgt.setAttribute('opacity', seg(t, 2.0, 2.8).toFixed(3));

    S.s2Bars.forEach(function (b, i) {
      var h = b.h * seg(t, 9.5 + i * 0.12, 10.5 + i * 0.12);
      b.r.setAttribute('y', (400 - h).toFixed(1));
      b.r.setAttribute('height', h.toFixed(1));
    });

    S.s3Curves.forEach(function (c, k) { c.setAttribute('opacity', seg(t, 17.5 + k * 0.8, 18.3 + k * 0.8).toFixed(3)); });

    S.s4.forEach(function (b) {
      var w = b.w * seg(t, 25.0 + b.i * 0.6, 26.4 + b.i * 0.6);
      b.r.setAttribute('width', w.toFixed(1));
      b.v.setAttribute('x', (150 + w).toFixed(1));
      b.v.setAttribute('opacity', seg(t, 26.0 + b.i * 0.6, 26.5 + b.i * 0.6).toFixed(3));
    });

    S.s5.forEach(function (b, i) {
      var h = b.h * seg(t, 33.0 + i * 0.8, 34.4 + i * 0.8);
      b.r.setAttribute('y', (420 - h).toFixed(1));
      b.r.setAttribute('height', h.toFixed(1));
      b.v.setAttribute('y', (420 - h - 8).toFixed(1));
      b.v.setAttribute('opacity', seg(t, 34.0 + i * 0.8, 34.5 + i * 0.8).toFixed(3));
    });
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 36.5
  });
})();
