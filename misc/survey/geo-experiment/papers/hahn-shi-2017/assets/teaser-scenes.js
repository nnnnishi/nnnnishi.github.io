// ---- shared helpers for the geo-experiment explainer teasers (Japanese-only pages) ----
window.TZ = (function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, attrs) { return H.t2(g, x, y, s, '', attrs || {}); }
  function panel(g, x, y, title, color, lines) {
    var p = el('g', {}, g), yy = y;
    if (title) { T(p, x, yy, title, { 'font-size': 18, 'font-weight': 650, fill: color || C.ink }); yy += 40; }
    lines.forEach(function (l) {
      if (l === null) { yy += 20; return; }
      if (typeof l === 'string') l = [l];
      T(p, x, yy, l[0], { 'font-size': l[1] || 15, fill: l[2] || C.ink, 'font-weight': l[3] || 400 });
      yy += (l[1] || 15) + 10;
    });
    return p;
  }
  function title(g, o) {
    var n = o.cards.length, w = 310, gap = 50, x = 480 - (n * w + (n - 1) * gap) / 2;
    o.cards.forEach(function (c, i) {
      var cx = x + i * (w + gap);
      el('rect', { x: cx, y: 40, width: w, height: 70, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 68, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 96, c[1], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 170, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 224 + i * 42, 'font-size': o.tsize || 34, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 224 + o.title.length * 42;
    T(g, 480, y + 6, o.sub, { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 54 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 66 + o.authors.length * 26 + 18, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
    T(g, 480, 512, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
  }
  function note(g, s) { return T(g, 940, 520, s, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }); }
  function fades(gs, B, t) {
    gs.forEach(function (g, i) {
      var a = B[i], b = B[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
  }
  return { T: T, panel: panel, title: title, note: note, fades: fades };
})();

// =====================================================================
// teaser-scenes.js — Hahn & Shi, Synthetic Control and Inference (Econometrics, 2017).
// Unofficial explainer. Scenes 1, 2, 4 are schematics (labelled 模式図).
// Scene 3 plots exact null rejection rates from Table 2 (alpha = 10%, J = 40, T0 = 800).
// Colours: orange = permutation / placebo test and size distortion;
//          blue = asymptotically valid alternative inference methods (Andrews 2003 etc.).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '合成コントロールの<span class="A">プラセボ検定</span>は対照単位に偽の処置を割り当てて帰無分布を作る。', en: '' },
    { ja: '反復抽出では単位ごとに重みや因子負荷が異なり、誤差の<span class="A">対称性</span>が成り立たない。', en: '' },
    { ja: '共通ショックへの負荷が揃わないと、水準 10% で<span class="A">棄却率が 8 割超</span>までゆがむ。', en: '' },
    { ja: '反復抽出では<span class="B">時系列の定常性検定（Andrews 2003）</span>など 3 系統の代替法が候補になる。', en: '' },
    { ja: 'プラセボ検定の限界を反復抽出の視点から示し、代替推論法の方向を整理した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 670;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: placebo test & symmetry requirement =====
    var g1 = S.g[0];
    T(g1, 60, 82, 'J + 1 単位でのプラセボ（並べ替え）検定', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var units = ['処置 0', '対照 1', '対照 2', '対照 3', '対照 4', '対照 5'];
    S.u1 = units.map(function (u, i) {
      var x = 60 + i * 94;
      var box = el('rect', { x: x, y: 112, width: 82, height: 54, rx: 8, fill: i === 0 ? '#FCEBDF' : '#fff', stroke: i === 0 ? C.a : C.hair, 'stroke-width': i === 0 ? 2.2 : 1.5 }, g1);
      T(g1, x + 41, 144, u, { 'font-size': 15, 'font-weight': i === 0 ? 650 : 400, fill: i === 0 ? C.a : C.ink, 'text-anchor': 'middle' });
      var ar = el('line', { x1: x + 41, y1: 170, x2: x + 41, y2: 226, stroke: i === 0 ? C.a : C.muted, 'stroke-width': 1.8, opacity: 0 }, g1);
      return { box: box, ar: ar, i: i };
    });
    // placebo distribution curve
    var distG = el('g', { opacity: 0 }, g1);
    el('line', { x1: 80, x2: 600, y1: 390, y2: 390, stroke: C.ink, 'stroke-width': 1.5 }, distG);
    var dCurve = '';
    for (var k = 0; k <= 60; k++) {
      var u = (k - 30) / 10;
      var px = 340 + u * 82;
      var py = 390 - 125 * Math.exp(-0.5 * u * u);
      dCurve += (k ? 'L' : 'M') + px.toFixed(1) + ' ' + py.toFixed(1);
    }
    el('path', { d: dCurve, fill: 'none', stroke: C.muted, 'stroke-width': 2.6 }, distG);
    // critical tails
    el('rect', { x: 88, y: 360, width: 96, height: 30, fill: '#FCEBDF', opacity: 0.85 }, distG);
    el('rect', { x: 496, y: 360, width: 96, height: 30, fill: '#FCEBDF', opacity: 0.85 }, distG);
    T(distG, 340, 248, '対照単位のプラセボ誤差の経験分布', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(distG, 136, 415, '下側 5%', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle' });
    T(distG, 544, 415, '上側 5%', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle' });
    S.dist1 = distG;
    S.dot1 = el('circle', { cx: 545, cy: 382, r: 9, fill: C.a, opacity: 0 }, g1);
    S.dot1Lb = T(g1, 545, 346, '処置単位の誤差', { 'font-size': 14, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle', opacity: 0 });
    S.p1 = TZ.panel(g1, PX, 145, '厳密さの条件', C.a, [
      ['並べ替え検定が妥当になるには', 15],
      ['全単位で誤差の分布が同じ', 15, C.a, 600],
      ['（対称性）が必要', 15, C.a, 600],
      null,
      ['設計ベースの無作為化なら', 15, C.muted],
      ['前提に含まれるが、反復抽出では', 15, C.muted],
      ['自然には成り立たない', 15, C.muted]
    ]);
    TZ.note(g1, '模式図');

    // ===== scene 2: why symmetry fails (Eq. 5 variance mismatch) =====
    var g2 = S.g[1];
    T(g2, 60, 82, '反復抽出のもとで対称性が崩れる 2 つの経路', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    // Two overlapping density curves: narrow gray (controls) vs wide orange (treated)
    el('line', { x1: 80, x2: 600, y1: 355, y2: 355, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    var dCtrl = '', dTrt = '';
    for (var j = 0; j <= 80; j++) {
      var z = (j - 40) / 8;
      var x2 = 340 + z * 50;
      var yCtrl = 355 - 155 * Math.exp(-0.5 * (z / 0.85) * (z / 0.85));
      var yTrt = 355 - 68 * Math.exp(-0.5 * (z / 2.2) * (z / 2.2));
      dCtrl += (j ? 'L' : 'M') + x2.toFixed(1) + ' ' + yCtrl.toFixed(1);
      dTrt += (j ? 'L' : 'M') + x2.toFixed(1) + ' ' + yTrt.toFixed(1);
    }
    S.c2Ctrl = el('path', { d: dCtrl, fill: 'none', stroke: C.muted, 'stroke-width': 3, 'stroke-dasharray': 900, 'stroke-dashoffset': 900 }, g2);
    S.c2Trt = el('path', { d: dTrt, fill: 'none', stroke: C.a, 'stroke-width': 3.5, 'stroke-dasharray': 900, 'stroke-dashoffset': 900 }, g2);
    S.l2Ctrl = T(g2, 340, 186, 'プラセボの分布（分散が小さい）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle', opacity: 0 });
    S.l2Trt = T(g2, 500, 268, '処置単位の真の分布', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle', opacity: 0 });
    S.l2Trt2 = T(g2, 500, 290, '（共通ショックで分散大）', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle', opacity: 0 });
    // Rejection cutoff markers
    S.cutL = el('line', { x1: 266, x2: 266, y1: 205, y2: 355, stroke: C.a, 'stroke-width': 1.8, 'stroke-dasharray': '5 4', opacity: 0 }, g2);
    S.cutR = el('line', { x1: 414, x2: 414, y1: 205, y2: 355, stroke: C.a, 'stroke-width': 1.8, 'stroke-dasharray': '5 4', opacity: 0 }, g2);
    S.cutLb = T(g2, 340, 388, 'プラセボ基準の棄却域に、処置単位が頻繁に落ちる', { 'font-size': 15, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle', opacity: 0 });
    // Box for normality result
    S.normBox = el('g', { opacity: 0 }, g2);
    el('rect', { x: 80, y: 416, width: 520, height: 58, rx: 10, fill: '#FCEBDF' }, S.normBox);
    T(S.normBox, 340, 442, 'さらに、誤差の線形結合 ε₀ − Σωⱼεⱼ が正規化後に対称になるには', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(S.normBox, 340, 464, '有限分散のもとで誤差の正規分布が必要条件になる', { 'font-size': 14, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, PX, 140, '分散が揃わない要因', C.a, [
      ['1. 因子負荷のずれ', 15, C.a, 600],
      ['(γ₀ − Σω*ⱼγⱼ)′ δ_T', 15],
      ['共通ショックが処置単位に残る', 14, C.muted],
      null,
      ['2. 重みの違い', 15, C.a, 600],
      ['1 + Σω*ⱼ² が単位で異なる', 15],
      ['正規分布以外では形も変わる', 14, C.muted]
    ]);
    TZ.note(g2, '模式図');

    // ===== scene 3: Monte Carlo Table 2 real numbers =====
    var g3 = S.g[2];
    T(g3, 60, 80, 'プラセボ検定の帰無棄却率（名目水準 10%、J = 40、T₀ = 800）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var X0 = 245, X1 = 595, Y0 = 128, RH = 64;
    function sc3(v) { return X0 + v * (X1 - X0); }
    [0, 0.2, 0.4, 0.6, 0.8, 1.0].forEach(function (v) {
      el('line', { x1: sc3(v), x2: sc3(v), y1: Y0 - 12, y2: Y0 + 5 * RH - 6, stroke: C.hair, 'stroke-width': 1 }, g3);
      el('text', { x: sc3(v), y: Y0 + 5 * RH + 18, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g3).textContent = Math.round(v * 100) + '%';
    });
    // Nominal 10% dashed line
    el('line', { x1: sc3(0.10), x2: sc3(0.10), y1: Y0 - 16, y2: Y0 + 5 * RH - 6, stroke: C.b, 'stroke-width': 2.2, 'stroke-dasharray': '5 4' }, g3);
    T(g3, sc3(0.10) + 4, Y0 - 20, '名目水準 10%', { 'font-size': 14, 'font-weight': 650, fill: C.b });
    el('line', { x1: X0, x2: X0, y1: Y0 - 12, y2: Y0 + 5 * RH - 6, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    var rows3 = [
      { lb: 'DGP 1（負荷なし・均一）', v: 0.093, col: C.muted },
      { lb: 'DGP 3（2単位に集中）', v: 0.153, col: C.a },
      { lb: 'DGP 2（σ²_δ = 1）', v: 0.589, col: C.a },
      { lb: 'DGP 2（σ²_δ = 10）', v: 0.844, col: C.a },
      { lb: 'DGP 4（σ²_δ = 10）', v: 0.852, col: C.a }
    ];
    S.b3 = rows3.map(function (r, i) {
      var y = Y0 + i * RH;
      T(g3, X0 - 12, y + 25, r.lb, { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: X0, y: y + 6, width: 0, height: 28, rx: 4, fill: r.col }, g3);
      var lab = el('text', { x: sc3(r.v) + 8, y: y + 26, 'font-size': 14.5, 'font-weight': 650, fill: r.col, opacity: 0 }, g3);
      lab.textContent = (r.v * 100).toFixed(1) + '%';
      return { rect: rect, lab: lab, w: sc3(r.v) - X0, t0: 17.0 + i * 0.55 };
    });
    S.p3 = TZ.panel(g3, PX, 140, '推定誤差が原因ではない', C.a, [
      ['T₀ = 800 でも歪みは消えない', 15, C.ink, 600],
      null,
      ['真の重み ω* を使っても', 15],
      ['DGP 2：84.6%', 15, C.a, 600],
      ['DGP 4：84.8%', 15, C.a, 600],
      null,
      ['表 2 全体の最大棄却率', 14, C.muted],
      ['87.4%（DGP 4, J=80）', 15, C.a, 600]
    ]);
    TZ.note(g3, '論文の表 2（推定重み・1,000 回反復）');

    // ===== scene 4: 3 alternatives (Andrews 2003 focus) =====
    var g4 = S.g[3];
    T(g4, 60, 82, '代替法 1：Andrews（2003）の時系列による端の安定性検定', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    // Time series W_t plot
    var TX0 = 80, TX1 = 600, TYB = 275;
    el('line', { x1: TX0, x2: TX1, y1: TYB, y2: TYB, stroke: C.ink, 'stroke-width': 1.4 }, g4);
    el('line', { x1: TX0, x2: TX1, y1: 190, y2: 190, stroke: C.hair, 'stroke-width': 1.2, 'stroke-dasharray': '5 4' }, g4);
    el('rect', { x: 540, y: 108, width: 60, height: TYB - 108, fill: C.bsoft }, g4);
    T(g4, 310, 124, '介入前 t = 1, ..., T₀ の残差 W_t の経験分布', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g4, 570, 124, 'T₀+1', { 'font-size': 14, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    var rng4 = H.rng(19);
    var dW = '';
    for (var m = 0; m < 28; m++) {
      var wx = TX0 + m / 29 * (TX1 - TX0 - 30);
      var wy = 190 + (rng4() - 0.5) * 90;
      dW += (m ? 'L' : 'M') + wx.toFixed(1) + ' ' + wy.toFixed(1);
    }
    S.wPath = el('path', { d: dW, fill: 'none', stroke: C.b, 'stroke-width': 2.6, 'stroke-dasharray': 1000, 'stroke-dashoffset': 1000 }, g4);
    S.wDot = el('circle', { cx: 570, cy: 140, r: 8, fill: C.b, opacity: 0 }, g4);
    S.wDotLb = T(g4, 568, 165, 'W(T₀+1)', { 'font-size': 14, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle', opacity: 0 });
    // Two other alternative cards below
    S.altCards = el('g', { opacity: 0 }, g4);
    el('rect', { x: 60, y: 318, width: 265, height: 140, rx: 12, fill: '#fff', stroke: C.b, 'stroke-width': 1.6 }, S.altCards);
    T(S.altCards, 78, 348, '代替法 2：J → ∞（T₀ が小）', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(S.altCards, 78, 378, 'Holtz-Eakin ら（1988）で', { 'font-size': 14, fill: C.ink });
    T(S.altCards, 78, 400, '因子を消去し、Conley と', { 'font-size': 14, fill: C.ink });
    T(S.altCards, 78, 422, 'Taber（2011）型で残差検定', { 'font-size': 14, fill: C.ink });

    el('rect', { x: 345, y: 318, width: 265, height: 140, rx: 12, fill: '#fff', stroke: C.b, 'stroke-width': 1.6 }, S.altCards);
    T(S.altCards, 363, 348, '代替法 3：T₀, J → ∞', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(S.altCards, 363, 378, 'Bai（2009）の対話型', { 'font-size': 14, fill: C.ink });
    T(S.altCards, 363, 400, '固定効果モデルで因子と', { 'font-size': 14, fill: C.ink });
    T(S.altCards, 363, 422, '負荷を直接推定して推論', { 'font-size': 14, fill: C.ink });

    S.p4 = TZ.panel(g4, PX, 140, '3 系統の使い分け', C.b, [
      ['Andrews 検定（T₀ → ∞）', 15, C.b, 600],
      ['全 4 DGP でサイズ歪みなし', 15],
      ['単位間の分散不均一に頑健', 14, C.muted],
      null,
      ['因子モデル前提の 2 手法', 15, C.ink, 600],
      ['モデルが正しければ高検出力', 14, C.muted],
      null,
      ['※ 設計ベース推論では', 14, C.muted],
      ['並べ替え検定が厳密サイズ', 14, C.muted]
    ]);
    TZ.note(g4, '模式図（論文 4 節の整理）');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['水準 10% の帰無棄却率', '最大 87.4%（DGP 4）'], ['反復抽出での代替候補', '時系列検定など 3 系統']],
      venue: 'ECONOMETRICS 2017',
      title: ['Synthetic Control and Inference'],
      tsize: 34,
      sub: '合成コントロールと推論',
      authors: ['Jinyong Hahn, Ruoyao Shi'],
      url: 'doi.org/10.3390/econometrics5040052'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // Scene 1
    S.u1.forEach(function (u) {
      u.ar.setAttribute('opacity', seg(t, 1.0 + u.i * 0.2, 1.5 + u.i * 0.2));
    });
    S.dist1.setAttribute('opacity', seg(t, 2.2, 3.0));
    S.dot1.setAttribute('opacity', seg(t, 3.4, 4.0));
    S.dot1Lb.setAttribute('opacity', seg(t, 3.6, 4.2));
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    // Scene 2
    S.c2Ctrl.setAttribute('stroke-dashoffset', 900 * (1 - seg(t, 8.6, 10.2)));
    S.l2Ctrl.setAttribute('opacity', seg(t, 9.8, 10.4));
    S.c2Trt.setAttribute('stroke-dashoffset', 900 * (1 - seg(t, 10.4, 12.0)));
    S.l2Trt.setAttribute('opacity', seg(t, 11.4, 12.0));
    S.l2Trt2.setAttribute('opacity', seg(t, 11.4, 12.0));
    var cCut = seg(t, 12.0, 12.6);
    S.cutL.setAttribute('opacity', cCut);
    S.cutR.setAttribute('opacity', cCut);
    S.cutLb.setAttribute('opacity', cCut);
    S.normBox.setAttribute('opacity', seg(t, 12.8, 13.6));
    S.p2.setAttribute('opacity', seg(t, 11.6, 12.4));
    // Scene 3
    S.b3.forEach(function (b) {
      b.rect.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.7))));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.p3.setAttribute('opacity', seg(t, 19.8, 20.6));
    // Scene 4
    S.wPath.setAttribute('stroke-dashoffset', 1000 * (1 - seg(t, 24.6, 26.8)));
    S.wDot.setAttribute('opacity', seg(t, 26.8, 27.4));
    S.wDotLb.setAttribute('opacity', seg(t, 26.8, 27.4));
    S.altCards.setAttribute('opacity', seg(t, 27.6, 28.4));
    S.p4.setAttribute('opacity', seg(t, 28.2, 29.0));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 21.5 });
})();
