// ---- shared helpers for the geo-experiment explainer teasers (Japanese-only pages) ----
window.TZ = (function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, attrs) { return H.t2(g, x, y, s, '', attrs || {}); }
  function panel(g, x, y, title, color, lines) {
    var p = el('g', {}, g), yy = y;
    if (title) { T(p, x, yy, title, { 'font-size': 18, 'font-weight': 650, fill: color || C.ink }); yy += 44; }
    lines.forEach(function (l) {
      if (l === null) { yy += 22; return; }
      if (typeof l === 'string') l = [l];
      T(p, x, yy, l[0], { 'font-size': l[1] || 16, fill: l[2] || C.ink, 'font-weight': l[3] || 400 });
      yy += (l[1] || 16) + 10;
    });
    return p;
  }
  function title(g, o) {
    var n = o.cards.length, w = 300, gap = 60, x = 480 - (n * w + (n - 1) * gap) / 2;
    o.cards.forEach(function (c, i) {
      var cx = x + i * (w + gap);
      el('rect', { x: cx, y: 40, width: w, height: 70, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 68, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 96, c[1], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 170, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 220 + i * 40, 'font-size': o.tsize || 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 220 + o.title.length * 40;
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
// teaser-scenes.js — Abadie & L'Hour, A Penalized Synthetic Control Estimator
// for Disaggregated Data (JASA 2021, 116(536), 1817-1834). Unofficial explainer.
// Scenes 1-3 are schematics (Scene 1-2 use the paper's 1D numerical example in Section 2.2;
// Scene 3 illustrates Lemma 1 and Theorems 1-3). Scene 4 uses exact values from Table 5 (NSW data).
// Colours: orange = unpenalized SC (non-unique/dense/distant) and poorly tuned matching;
//          blue   = penalized SC (unique, sparse, Delaunay simplex vertices).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '細かいデータで処置単位が凸包に入ると、<span class="A">罰則なし SC</span> は解が無限にあり遠い対照が混じる。', en: '' },
    { ja: '<span class="B">個別の距離に罰則 λ を加える</span>と、純粋 SC と 1 近傍マッチングの間を連続的につなぐ。', en: '' },
    { ja: 'λ > 0 の解は常に一意で疎（高々 p+1 個）であり、正の重みはドロネー単体の頂点に限られる。', en: '' },
    { ja: 'NSW データでは罰則つき SC が疎な重みのまま実験ベンチマーク 1,794 ドルに近づいた。', en: '' },
    { ja: '罰則つき合成コントロールは多数の処置単位がある細かいデータで疎さと精度を両立する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 665;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: 1D numerical example (Section 2.2) =====
    var g1 = S.g[0];
    T(g1, 70, 82, '論文 2.2 節の数値例：X₁ = 2 に対する λ = 0 の解', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var AX = function (v) { return 100 + (v - 1) * 115; };
    el('line', { x1: 70, x2: 600, y1: 270, y2: 270, stroke: C.ink, 'stroke-width': 2 }, g1);
    [1, 2, 3, 4, 5].forEach(function (v) {
      el('line', { x1: AX(v), x2: AX(v), y1: 262, y2: 278, stroke: C.ink, 'stroke-width': 1.5 }, g1);
      T(g1, AX(v), 302, String(v), { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('circle', { cx: AX(1), cy: 270, r: 9, fill: C.b }, g1);
    T(g1, AX(1), 328, '対照 X₂', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    el('circle', { cx: AX(2), cy: 270, r: 11, fill: C.ink }, g1);
    T(g1, AX(2), 328, '処置 X₁', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    el('circle', { cx: AX(4), cy: 270, r: 9, fill: C.b }, g1);
    T(g1, AX(4), 328, '対照 X₃', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    el('circle', { cx: AX(5), cy: 270, r: 9, fill: C.a }, g1);
    T(g1, AX(5), 328, '遠い対照 X₄', { 'font-size': 14, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });

    S.arc1a = el('path', { d: 'M' + AX(1) + ' 254 Q' + ((AX(1) + AX(4)) / 2) + ' 135 ' + AX(4) + ' 254', fill: 'none', stroke: C.b, 'stroke-width': 3.5, 'stroke-dasharray': 700, 'stroke-dashoffset': 700 }, g1);
    S.lb1a = T(g1, (AX(1) + AX(4)) / 2, 168, 'W*(0) = (2/3, 1/3, 0)：個別距離和 = 2', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.arc1b = el('path', { d: 'M' + AX(1) + ' 346 Q' + ((AX(1) + AX(5)) / 2) + ' 455 ' + AX(5) + ' 346', fill: 'none', stroke: C.a, 'stroke-width': 3.5, 'stroke-dasharray': '8 6', opacity: 0 }, g1);
    S.lb1b = T(g1, (AX(1) + AX(5)) / 2, 434, 'W**(0) = (3/4, 0, 1/4)：遠い X₄ を使う（個別距離和 = 3）', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 145, 'λ = 0 の非一意性', C.a, [
      ['2つの解の凸結合は', 15], ['すべて X₁ = 2 に完全一致', 15, C.a, 600], null,
      ['解が無限に存在し', 15], ['遠い対照に重みが乗る', 15, C.a, 600], null,
      ['非線形な結果関数では', 14, C.muted], ['内挿バイアスが大きくなる', 14, C.muted]
    ]);
    TZ.note(g1, '模式図（論文 2.2 節の数値例）');

    // ===== scene 2: penalty lambda continuum =====
    var g2 = S.g[1];
    T(g2, 70, 82, '罰則つき目的関数：λ で全体一致と個別距離を調整', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('rect', { x: 70, y: 108, width: 550, height: 64, rx: 10, fill: C.bsoft }, g2);
    T(g2, 345, 136, 'min  || Xᵢ − Σ Wᵢⱼ Xⱼ ||²  +  λ Σ Wᵢⱼ || Xᵢ − Xⱼ ||²', { 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(g2, 200, 160, '合成全体のずれ', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(g2, 470, 160, '個別の対照との距離罰則', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle', 'font-weight': 600 });

    // 1D weight bar animation as lambda moves 0 -> 2+
    T(g2, 70, 218, '数値例（X₁ = 2）での重みの変化（X₄ = 5 は常に 0）', { 'font-size': 15, fill: C.muted });
    var B2 = [
      ['X₂ = 1（最近傍）', 250, C.b],
      ['X₃ = 4', 310, C.b],
      ['X₄ = 5（遠い対照）', 370, C.a]
    ];
    S.bar2 = B2.map(function (b) {
      T(g2, 224, b[1] + 22, b[0], { 'font-size': 15, fill: b[2] === C.a ? C.a : C.ink, 'text-anchor': 'end' });
      var r = el('rect', { x: 238, y: b[1], width: 0, height: 30, rx: 5, fill: b[2] }, g2);
      var lb = T(g2, 248, b[1] + 22, '0.00', { 'font-size': 15, 'font-weight': 650, fill: b[2] });
      return { r: r, lb: lb };
    });
    // lambda slider track
    el('line', { x1: 110, x2: 560, y1: 446, y2: 446, stroke: C.hair, 'stroke-width': 6, 'stroke-linecap': 'round' }, g2);
    T(g2, 110, 476, 'λ → 0（純粋 SC）', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle', 'font-weight': 600 });
    T(g2, 560, 476, 'λ → ∞（1近傍）', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle', 'font-weight': 600 });
    S.knob2 = el('circle', { cx: 110, cy: 446, r: 10, fill: C.b }, g2);
    S.lam2 = T(g2, 335, 430, 'λ = 0.0', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });

    S.p2 = TZ.panel(g2, PX, 145, 'λ の2つの極限', C.b, [
      ['λ → 0（純粋 SC）', 15, C.b, 600], ['最良一致の中で個別距離が', 14], ['最小の解を選ぶ', 14], null,
      ['λ → ∞（1近傍）', 15, C.ink, 600], ['最近傍の対照に重み 1', 14], null,
      ['データから CV で選定', 14, C.muted]
    ]);
    TZ.note(g2, '模式図（論文 2.2 節）');

    // ===== scene 3: Delaunay triangulation & uniqueness/sparsity =====
    var g3 = S.g[2];
    T(g3, 70, 82, '2次元でのドロネー分割と幾何学的性質（定理 1〜3）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var triLines = [
      [110, 395, 195, 155], [195, 155, 395, 175], [395, 175, 530, 275],
      [530, 275, 340, 415], [340, 415, 110, 395], [195, 155, 340, 415],
      [395, 175, 340, 415], [110, 395, 250, 455], [250, 455, 340, 415]
    ];
    triLines.forEach(function (l) {
      el('line', { x1: l[0], y1: l[1], x2: l[2], y2: l[3], stroke: C.hair, 'stroke-width': 1.8 }, g3);
    });
    S.simp3 = el('polygon', { points: '195,155 395,175 340,415', fill: C.bsoft, stroke: C.b, 'stroke-width': 2.2, opacity: 0 }, g3);
    S.circ3 = el('circle', { cx: 315, cy: 265, r: 121, fill: 'none', stroke: C.muted, 'stroke-width': 1.8, 'stroke-dasharray': '6 5', opacity: 0 }, g3);
    [[110, 395], [530, 275], [250, 455]].forEach(function (p) { el('circle', { cx: p[0], cy: p[1], r: 6, fill: C.gray }, g3); });
    S.verts3 = [[195, 155], [395, 175], [340, 415]].map(function (p) {
      return el('circle', { cx: p[0], cy: p[1], r: 8, fill: C.gray }, g3);
    });
    el('circle', { cx: 315, cy: 265, r: 9, fill: C.ink }, g3);
    T(g3, 300, 286, '処置 Xᵢ', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'end' });
    T(g3, 412, 168, '最近傍', { 'font-size': 14, 'font-weight': 600, fill: C.b });
    S.path3 = el('path', { d: 'M315 265 Q362 225 395 175', fill: 'none', stroke: C.b, 'stroke-width': 4, 'stroke-dasharray': 200, 'stroke-dashoffset': 200 }, g3);
    S.syn3 = el('circle', { cx: 315, cy: 265, r: 7, fill: C.b, opacity: 0 }, g3);
    S.p3 = TZ.panel(g3, PX, 130, 'λ > 0 の理論保証', C.b, [
      ['定理 1：一意かつ疎', 15, C.b, 600], ['非ゼロ重みは高々 p+1 個', 14], null,
      ['補題 1：最近傍距離の円内', 15, C.ink, 600], ['合成単位は破線円を出ない', 14], null,
      ['定理 2・3：ドロネー単体', 15, C.b, 600], ['正の重みは単体の頂点のみ', 14], null,
      ['回帰でバイアス補正も可', 14, C.muted]
    ]);
    TZ.note(g3, '模式図（論文 2.3 節・図 2）');

    // ===== scene 4: NSW / LaLonde (1986) empirical results (Table 5) =====
    var g4 = S.g[3];
    T(g4, 70, 82, 'NSW（職業訓練）データ：1978年年収への推定効果（ドル）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var X0 = 235, X1 = 485, VMAX = 2500;
    function sx(v) { return X0 + v / VMAX * (X1 - X0); }
    [0, 1000, 2000].forEach(function (v) {
      el('line', { x1: sx(v), x2: sx(v), y1: 112, y2: 430, stroke: C.hair, 'stroke-width': 1 }, g4);
      T(g4, sx(v), 452, '$' + v, { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: X0, x2: X0, y1: 112, y2: 430, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    // Experimental benchmark line ($1794.3)
    el('line', { x1: sx(1794.3), x2: sx(1794.3), y1: 108, y2: 432, stroke: C.ink, 'stroke-width': 2.2, 'stroke-dasharray': '6 4' }, g4);
    T(g4, sx(1794.3), 102, '実験値 $1,794', { 'font-size': 14, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });

    var ROWS4 = [
      ['罰則つき (λ=0.95)', 1881.4, '$1,881（最大6）', C.b],
      ['罰則つき (λ=0.1)', 1977.3, '$1,977（最大8）', C.b],
      ['純粋 SC (λ→0)', 2167.9, '$2,168（最大11）', C.b],
      ['罰則なし (λ=0)', 2171.4, '$2,171（最大1,021）', C.a],
      ['1近傍 (M=1)', 2138.8, '$2,139（最大2）', C.gray],
      ['最適近傍 (M=23)', 982.9, '$983（最大26）', C.a]
    ];
    S.b4 = ROWS4.map(function (r, i) {
      var y = 128 + i * 50;
      T(g4, X0 - 10, y + 20, r[0], { 'font-size': 14, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: X0, y: y, width: 0, height: 28, rx: 4, fill: r[3] }, g4);
      var w = sx(r[1]) - X0;
      var lb = T(g4, X0 + w + 8, y + 20, r[2], { 'font-size': 14, 'font-weight': 600, fill: r[3] === C.gray ? C.muted : r[3] });
      return { r: rect, lb: lb, w: w, t0: 24.8 + i * 0.4 };
    });
    S.p4 = TZ.panel(g4, PX, 145, 'NSW 実証の要点', C.b, [
      ['処置 185人 / PSID 2,490人', 14, C.muted], null,
      ['λ > 0 の罰則つき SC は', 15, C.b, 600], ['実験値に近く極めて疎', 15, C.b, 600], null,
      ['並べ替え検定 (λ = 0.1)', 15, C.ink, 600], ['順位和：p = 0.003', 14], ['集計効果：p = 0.013', 14]
    ]);
    TZ.note(g4, '論文の表5・図3注記の値');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['理論保証', '一意・疎（高々 p+1 個）'], ['NSW 実証', '疎な重みで $1,881〜1,977']],
      venue: 'JOURNAL OF THE AMERICAN STATISTICAL ASSOCIATION 2021',
      title: ['A Penalized Synthetic Control', 'Estimator for Disaggregated Data'],
      tsize: 30,
      sub: '細かい単位のデータのための罰則つき合成コントロール推定量',
      authors: ["Alberto Abadie, Jérémy L'Hour"],
      url: 'doi.org/10.1080/01621459.2021.1971535'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1
    S.arc1a.setAttribute('stroke-dashoffset', 700 * (1 - seg(t, 1.0, 2.4)));
    S.lb1a.setAttribute('opacity', seg(t, 2.0, 2.6));
    S.arc1b.setAttribute('opacity', seg(t, 3.0, 4.0));
    S.lb1b.setAttribute('opacity', seg(t, 3.6, 4.3));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));

    // scene 2: animate lambda from 0 to 2.5 smoothly over t in [9.5, 14.5]
    var u2 = H.ease(seg(t, 9.5, 14.2));
    var lam = u2 * 2.4;
    var w2 = lam <= 2 ? (2 + lam / 2) / 3 : 1;
    var w3 = lam <= 2 ? (1 - lam / 2) / 3 : 0;
    var ws = [w2, w3, 0];
    ws.forEach(function (w, i) {
      var px = w * 300;
      S.bar2[i].r.setAttribute('width', Math.max(0, px));
      S.bar2[i].lb.setAttribute('x', 248 + px);
      S.bar2[i].lb.textContent = w.toFixed(2);
    });
    S.knob2.setAttribute('cx', 110 + u2 * 450);
    S.lam2.textContent = lam > 2.0 ? 'λ > 2（1近傍一致）' : 'λ = ' + lam.toFixed(2);
    S.p2.setAttribute('opacity', seg(t, 11.4, 12.2));

    // scene 3
    S.simp3.setAttribute('opacity', seg(t, 16.8, 17.6));
    S.circ3.setAttribute('opacity', seg(t, 17.6, 18.4));
    var kv3 = seg(t, 17.2, 18.0);
    S.verts3.forEach(function (c) { c.setAttribute('fill', H.mix(C.gray, C.b, kv3)); });
    var kp3 = H.ease(seg(t, 18.6, 21.0));
    S.path3.setAttribute('stroke-dashoffset', 200 * (1 - kp3));
    // quadratic Bezier (315,265) -> (362,225) -> (395,175)
    var bx = (1 - kp3) * (1 - kp3) * 315 + 2 * (1 - kp3) * kp3 * 362 + kp3 * kp3 * 395;
    var by = (1 - kp3) * (1 - kp3) * 265 + 2 * (1 - kp3) * kp3 * 225 + kp3 * kp3 * 175;
    S.syn3.setAttribute('cx', bx);
    S.syn3.setAttribute('cy', by);
    S.syn3.setAttribute('opacity', seg(t, 18.4, 19.0));
    S.p3.setAttribute('opacity', seg(t, 20.0, 20.8));

    // scene 4
    S.b4.forEach(function (b) {
      b.r.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.6))));
      b.lb.setAttribute('opacity', seg(t, b.t0 + 0.4, b.t0 + 0.8));
    });
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
