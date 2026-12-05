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
    el('text', { x: 480, y: 165, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 214 + i * 38, 'font-size': o.tsize || 28, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 214 + o.title.length * 38;
    T(g, 480, y + 6, o.sub, { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 52 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 62 + o.authors.length * 26 + 18, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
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
// teaser-scenes.js — Firpo & Possebom, Synthetic Control Method: Inference,
// Sensitivity Analysis and Confidence Sets (JCI 2018 / 2017 Yale WP).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図).
// Scene 4 uses exact values from Table 1 (lambda = 0.25) and Table 2 Panel B
// plus Basque empirical results (Section 7: p = 0.41, phi_bar = 1.845).
// Colours: orange = uniform-assignment benchmark / zero-only null / competitors;
//          blue = proposed sensitivity analysis, confidence sets and RMSPE.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '従来のプラセボ検定は<span class="A">一様な割当確率</span>と<span class="A">「効果ゼロ」のみの検定</span>に限られていた。', en: '' },
    { ja: '感度パラメータ <span class="B">φ</span> で割当確率を一般化し、結論が覆る最小のずれで頑健性を測る。', en: '' },
    { ja: '任意のシャープ帰無仮説を <span class="B">RMSPEᶠ</span> で検定し、反転して有限標本の信頼集合を作る。', en: '' },
    { ja: '21,000 回の実験で <span class="B">RMSPE（θ²）</span>は競合より高検出力で、感度分析の性質も安定していた。', en: '' },
    { ja: '単一の処置地域の並べ替え推論に感度分析と有限標本の信頼集合を体系化した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 670;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: 2 limitations of standard placebo inference =====
    var g1 = S.g[0];
    T(g1, 60, 82, '従来のプラセボ検定（Abadie ら 2010, 2015）の 2 つの制約', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    // Box 1: uniform assignment probability
    el('rect', { x: 60, y: 112, width: 550, height: 155, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6 }, g1);
    T(g1, 82, 142, '制約 1：全地域の処置確率が等しい（仮定 4：πⱼ = 1 / (J+1)）', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    S.uBars1 = [];
    for (var i = 0; i < 8; i++) {
      var bx = 92 + i * 62;
      var bar = el('rect', { x: bx, y: 185, width: 42, height: 50, rx: 4, fill: i === 0 ? C.a : C.gray }, g1);
      T(g1, bx + 21, 252, i === 0 ? '地域1' : '対照' + i, { 'font-size': 13, fill: i === 0 ? C.a : C.muted, 'text-anchor': 'middle' });
      S.uBars1.push(bar);
    }
    // Box 2: only exact zero null
    S.box1b = el('g', { opacity: 0 }, g1);
    el('rect', { x: 60, y: 292, width: 550, height: 155, rx: 12, fill: '#fff', stroke: C.a, 'stroke-width': 1.6 }, S.box1b);
    T(S.box1b, 82, 322, '制約 2：「一切の効果がない」帰無仮説 H₀ : f(t) = 0 のみ', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    el('line', { x1: 96, x2: 572, y1: 392, y2: 392, stroke: C.a, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, S.box1b);
    T(S.box1b, 334, 376, '検定できるのは f(t) = 0 の 1 本だけ', { 'font-size': 14.5, fill: C.a, 'text-anchor': 'middle' });
    T(S.box1b, 334, 424, '推定精度を示す有限標本の信頼集合は得られない', { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'middle' });

    S.p1 = TZ.panel(g1, PX, 145, '観察研究の課題', C.a, [
      ['処置確率が一様でないと', 15],
      ['隠れた偏り（hidden bias）で', 15, C.a, 600],
      ['検定のサイズがずれる', 15, C.a, 600],
      null,
      ['さらに費用との比較や', 15, C.muted],
      ['点推定の精度評価には', 15, C.muted],
      ['一般の帰無仮説が要る', 15, C.muted]
    ]);
    TZ.note(g1, '模式図');

    // ===== scene 2: parametric sensitivity analysis =====
    var g2 = S.g[1];
    T(g2, 60, 82, '感度パラメータ φ で処置確率の偏りを動かす', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    // Top: animated probability bars pi_(j)(phi)
    T(g2, 60, 114, '割当確率 π₍ⱼ₎(φ) ∝ exp(φ v₍ⱼ₎)（順位の低い対照ほど確率大）', { 'font-size': 14, fill: C.muted });
    el('line', { x1: 68, x2: 604, y1: 238, y2: 238, stroke: C.ink, 'stroke-width': 1.4 }, g2);
    S.sBars2 = [];
    for (var k = 0; k < 7; k++) {
      var sx = 86 + k * 72;
      var vFlag = k >= 3 ? 1 : 0; // best-case non-rejection: v=0 for j<=jbar, v=1 for j>jbar
      var r = el('rect', { x: sx, y: 186, width: 46, height: 52, rx: 4, fill: vFlag ? C.b : C.a }, g2);
      T(g2, sx + 23, 256, k === 2 ? '地域1' : '(' + (k + 1) + ')', { 'font-size': 13, 'font-weight': k === 2 ? 650 : 400, fill: k === 2 ? C.a : C.muted, 'text-anchor': 'middle' });
      S.sBars2.push({ r: r, v: vFlag });
    }
    // Bottom: p(phi, v) curve vs phi
    var CX0 = 86, CX1 = 590, CY0 = 448, CY1 = 295;
    el('line', { x1: CX0, x2: CX1, y1: CY0, y2: CY0, stroke: C.ink, 'stroke-width': 1.4 }, g2);
    el('line', { x1: CX0, x2: CX0, y1: CY0, y2: CY1, stroke: C.ink, 'stroke-width': 1.4 }, g2);
    el('line', { x1: CX0, x2: CX1, y1: 417.4, y2: 417.4, stroke: C.a, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' }, g2);
    T(g2, CX1, 409, '水準 γ = 0.10', { 'font-size': 14, fill: C.a, 'text-anchor': 'end' });
    T(g2, CX1, CY0 + 24, '感度パラメータ φ', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g2, CX0 - 10, CY1 + 8, 'p', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var dP = '';
    for (var m = 0; m <= 50; m++) {
      var phi = m / 50 * 4.0;
      var pv = 3 / (3 + 4 * Math.exp(phi)); // exact formula for jbar=3 of 7
      var px2 = CX0 + phi / 4.0 * (CX1 - CX0);
      var py2 = CY0 - pv / 0.5 * (CY0 - CY1);
      dP += (m ? 'L' : 'M') + px2.toFixed(1) + ' ' + py2.toFixed(1);
    }
    S.pCurve2 = el('path', { d: dP, fill: 'none', stroke: C.b, 'stroke-width': 3.2, 'stroke-dasharray': 700, 'stroke-dashoffset': 700 }, g2);
    // Crossing marker at p = 0.10 -> 3/(3+4 e^phi)=0.1 => 4 e^phi = 27 => phi = ln(6.75) = 1.91
    var phiCross = Math.log(6.75);
    var xCross = CX0 + phiCross / 4.0 * (CX1 - CX0);
    S.cross2 = el('circle', { cx: xCross, cy: 417.4, r: 7, fill: C.b, opacity: 0 }, g2);
    S.crossLb2 = T(g2, xCross + 10, 392, '結論が覆る φ̄', { 'font-size': 14.5, 'font-weight': 650, fill: C.b, opacity: 0 });
    S.p2 = TZ.panel(g2, PX, 140, '頑健性の指標', C.b, [
      ['Φ = exp(φ) は割当確率の比', 15, C.b, 600],
      null,
      ['棄却時：最悪ケース φ̲', 15],
      ['非棄却時：最良ケース φ̄', 15],
      null,
      ['バスク地方の再分析', 14.5, C.muted],
      ['p = 0.41（φ = 0）', 15, C.ink, 600],
      ['棄却には φ̄ = 1.845', 15, C.b, 600],
      ['（6 倍超の確率差が要る）', 14, C.muted]
    ]);
    TZ.note(g2, '模式図');

    // ===== scene 3: sharp null inversion & confidence sets =====
    var g3 = S.g[2];
    T(g3, 60, 82, '任意のシャープ帰無仮説 f(t) を反転して信頼集合を構成', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    var A0 = 86, A1 = 590, AY0 = 420, AY1 = 122, XT0 = 260;
    function qy(v) { return 270 - v * 65; }
    el('line', { x1: A0, x2: A1, y1: qy(0), y2: qy(0), stroke: C.muted, 'stroke-width': 1.4, 'stroke-dasharray': '5 4' }, g3);
    el('line', { x1: XT0, x2: XT0, y1: AY1, y2: AY0, stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, g3);
    el('line', { x1: A0, x2: A1, y1: AY0, y2: AY0, stroke: C.ink, 'stroke-width': 1.4 }, g3);
    T(g3, XT0, AY1 - 8, '介入開始 T₀', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, A1, AY0 + 24, '時間 t', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g3, A0 + 4, qy(0) - 8, '効果 0', { 'font-size': 13.5, fill: C.muted });
    // Wide confidence band (phi = 0)
    S.bandWide = el('polygon', { points: XT0 + ',' + qy(0) + ' ' + A1 + ',' + qy(1.85) + ' ' + A1 + ',' + qy(-1.95), fill: C.bsoft, opacity: 0 }, g3);
    // Narrower dashed sensitivity band (phi = phi_bar)
    S.bandSensU = el('line', { x1: XT0, y1: qy(0), x2: A1, y2: qy(0.05), stroke: C.b, 'stroke-width': 2.2, 'stroke-dasharray': '7 5', opacity: 0 }, g3);
    S.bandSensL = el('line', { x1: XT0, y1: qy(0), x2: A1, y2: qy(-1.25), stroke: C.b, 'stroke-width': 2.2, 'stroke-dasharray': '7 5', opacity: 0 }, g3);
    // Point estimate curve
    var dEst = 'M' + A0 + ' ' + qy(0.04) + ' L145 ' + qy(-0.08) + ' L205 ' + qy(0.07) + ' L' + XT0 + ' ' + qy(0.02)
      + ' L325 ' + qy(-0.18) + ' L390 ' + qy(-0.48) + ' L465 ' + qy(-0.78) + ' L535 ' + qy(-0.88) + ' L' + A1 + ' ' + qy(-0.75);
    S.estPath3 = el('path', { d: dEst, fill: 'none', stroke: C.ink, 'stroke-width': 3.2, 'stroke-dasharray': 700, 'stroke-dashoffset': 700 }, g3);
    // Candidate linear functions tested
    S.cands3 = [1.4, 0.7, -0.5, -1.5].map(function (sl) {
      return el('line', { x1: XT0, y1: qy(0), x2: A1, y2: qy(sl), stroke: C.b, 'stroke-width': 1.5, opacity: 0 }, g3);
    });
    S.lb3Wide = T(g3, A1 - 8, qy(1.55), 'φ = 0 の信頼集合（広い）', { 'font-size': 14, 'font-weight': 600, fill: C.b, 'text-anchor': 'end', opacity: 0 });
    S.lb3Sens = T(g3, A1 - 8, qy(-1.42), 'φ = φ̄ の信頼集合（破線）', { 'font-size': 14, fill: C.b, 'text-anchor': 'end', opacity: 0 });
    S.p3 = TZ.panel(g3, PX, 140, '1 枚で 3 つが分かる', C.b, [
      ['1. 統計的有意性', 15, C.b, 600],
      ['ゼロ関数を含むか', 14, C.muted],
      null,
      ['2. 点推定の精度', 15, C.b, 600],
      ['信頼集合の幅の広さ', 14, C.muted],
      null,
      ['3. 割当仮定への頑健性', 15, C.b, 600],
      ['φ を動かしたときの縮み方', 14, C.muted]
    ]);
    TZ.note(g3, '模式図（線形効果の信頼集合）');

    // ===== scene 4: Monte Carlo Table 1 & Table 2 real numbers =====
    var g4 = S.g[3];
    T(g4, 60, 80, 'モンテカルロ実験：検出力（表 1、λ = 0.25、水準 10%）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var X0 = 250, X1 = 595, Y0 = 122, RH = 56;
    function sc4(v) { return X0 + v * (X1 - X0); }
    [0, 0.2, 0.4, 0.6, 0.8, 1.0].forEach(function (v) {
      el('line', { x1: sc4(v), x2: sc4(v), y1: Y0 - 10, y2: Y0 + 6 * RH - 8, stroke: C.hair, 'stroke-width': 1 }, g4);
      el('text', { x: sc4(v), y: Y0 + 6 * RH + 16, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g4).textContent = Math.round(v * 100) + '%';
    });
    el('line', { x1: X0, x2: X0, y1: Y0 - 10, y2: Y0 + 6 * RH - 8, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    var rows4 = [
      { lb: 'CT（Conley-Taber）', v: 0.32, col: C.a },
      { lb: 'θ⁴（単純平均差）', v: 0.36, col: C.a },
      { lb: 'θ⁵（並べ替え DiD）', v: 0.36, col: C.a },
      { lb: 'θ¹（SC 絶対差平均）', v: 0.36, col: C.muted },
      { lb: 'θ²（SC RMSPE）', v: 0.49, col: C.b },
      { lb: 'θ³（SC t 統計量）', v: 0.80, col: C.muted }
    ];
    S.b4 = rows4.map(function (r, i) {
      var y = Y0 + i * RH;
      T(g4, X0 - 12, y + 23, r.lb, { 'font-size': 14.5, 'font-weight': i === 4 ? 650 : 400, fill: i === 4 ? C.b : C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: X0, y: y + 5, width: 0, height: 26, rx: 4, fill: r.col }, g4);
      var lab = el('text', { x: sc4(r.v) + 8, y: y + 24, 'font-size': 14.5, 'font-weight': 650, fill: r.col, opacity: 0 }, g4);
      lab.textContent = (r.v * 100).toFixed(0) + '%';
      return { rect: rect, lab: lab, w: sc4(r.v) - X0, t0: 25.0 + i * 0.45 };
    });
    S.p4 = TZ.panel(g4, PX, 130, 'なぜ RMSPE（θ²）か', C.b, [
      ['全統計量でサイズ = 10%', 15, C.ink, 600],
      null,
      ['非棄却時の φ̄（表 2 B）', 15, C.ink, 600],
      ['θ²：2.50 → 1.72（望ましく減少）', 14.5, C.b, 600],
      ['θ³：2.50 → 3.91（不自然に増加）', 14.5, C.a, 600],
      null,
      ['検出力と感度分析の', 15, C.muted],
      ['両面で θ² が最も安定', 15, C.b, 600]
    ]);
    TZ.note(g4, '論文の表 1・表 2（J+1 = 20、各 3,000 回反復）');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['感度分析', '非一様割当パラメータ φ'], ['有限標本の信頼集合', 'RMSPE 検定の反転']],
      venue: 'JOURNAL OF CAUSAL INFERENCE 2018',
      title: ['Synthetic Control Method: Inference,', 'Sensitivity Analysis and Confidence Sets'],
      tsize: 27,
      sub: '合成コントロール法の推論・感度分析・信頼集合',
      authors: ['Sergio Firpo, Vitor Possebom'],
      url: 'doi.org/10.1515/jci-2016-0026'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // Scene 1
    S.uBars1.forEach(function (b, i) {
      var k = seg(t, 0.8 + i * 0.12, 1.4 + i * 0.12);
      b.setAttribute('opacity', k);
    });
    S.box1b.setAttribute('opacity', seg(t, 2.6, 3.4));
    S.p1.setAttribute('opacity', seg(t, 4.2, 5.0));
    // Scene 2: animate phi from 0 to 1.91
    var phiAnim = 1.91 * seg(t, 9.0, 12.2);
    var denom = 3 * 1 + 4 * Math.exp(phiAnim);
    S.sBars2.forEach(function (b) {
      var p = (b.v ? Math.exp(phiAnim) : 1) / denom;
      var h = Math.max(8, p * 360);
      b.r.setAttribute('y', (238 - h).toFixed(1));
      b.r.setAttribute('height', h.toFixed(1));
    });
    S.pCurve2.setAttribute('stroke-dashoffset', 700 * (1 - seg(t, 9.2, 12.2)));
    S.cross2.setAttribute('opacity', seg(t, 12.2, 12.8));
    S.crossLb2.setAttribute('opacity', seg(t, 12.4, 13.0));
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));
    // Scene 3
    S.estPath3.setAttribute('stroke-dashoffset', 700 * (1 - seg(t, 16.5, 18.2)));
    S.cands3.forEach(function (l, i) {
      l.setAttribute('opacity', seg(t, 18.2 + i * 0.25, 18.7 + i * 0.25) * (1 - 0.55 * seg(t, 20.0, 20.6)));
    });
    S.bandWide.setAttribute('opacity', 0.9 * seg(t, 19.6, 20.4));
    S.lb3Wide.setAttribute('opacity', seg(t, 20.0, 20.6));
    var ks = seg(t, 20.8, 21.6);
    S.bandSensU.setAttribute('opacity', ks);
    S.bandSensL.setAttribute('opacity', ks);
    S.lb3Sens.setAttribute('opacity', ks);
    S.p3.setAttribute('opacity', seg(t, 20.2, 21.0));
    // Scene 4
    S.b4.forEach(function (b) {
      b.rect.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.7))));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
