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
  function pairs(g, o) {
    var sc = function (v) { return o.x0 + (v - o.v0) / (o.v1 - o.v0) * (o.x1 - o.x0); };
    var yEnd = o.y0 + o.rows.length * o.rowH;
    (o.ticks || []).forEach(function (v) {
      el('line', { x1: sc(v), x2: sc(v), y1: o.y0 - 8, y2: yEnd, stroke: C.hair, 'stroke-width': 1 }, g);
      el('text', { x: sc(v), y: yEnd + 22, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.fmt ? o.fmt(v) : String(v);
    });
    el('line', { x1: o.x0, x2: o.x0, y1: o.y0 - 8, y2: yEnd, stroke: C.ink, 'stroke-width': 1.5 }, g);
    var items = [];
    o.rows.forEach(function (r, i) {
      var y = o.y0 + i * o.rowH, bh = (o.rowH - 14) / 2;
      T(g, o.x0 - 12, y + bh + 6, r.label, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      [['a', C.a, 0], ['b', C.b, 1]].forEach(function (k) {
        if (r[k[0]] == null) return;
        var rect = el('rect', { x: o.x0, y: y + k[2] * (bh + 2), width: 0, height: bh, fill: k[1] }, g);
        var lab = el('text', { x: sc(r[k[0]]) + 6, y: y + k[2] * (bh + 2) + bh - 3, 'font-size': 14, 'font-weight': 600, fill: k[1] }, g);
        lab.textContent = r['l' + k[0]] || String(r[k[0]]);
        items.push({ rect: rect, lab: lab, w: sc(r[k[0]]) - o.x0, t0: o.t0 + i * (o.dt || 0.5) + k[2] * 0.25 });
      });
    });
    return items;
  }
  function renderBars(items, t) {
    items.forEach(function (b) {
      b.rect.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.7))));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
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
      el('text', { x: 480, y: 220 + i * 40, 'font-size': o.tsize || 32, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 220 + o.title.length * 40;
    T(g, 480, y + 2, o.sub, { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 50 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 60 + o.authors.length * 26 + 20, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
    T(g, 480, 512, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
  }
  function note(g, s) { return T(g, 940, 520, s, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }); }
  function fades(gs, B, t) {
    gs.forEach(function (g, i) {
      var a = B[i], b = B[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
  }
  return { T: T, panel: panel, pairs: pairs, renderBars: renderBars, title: title, note: note, fades: fades };
})();
// =====================================================================
// teaser-scenes.js — Hahn, Hirano & Karlan, Adaptive Experimental Design
// Using the Propensity Score (JBES, 2011; read Yale EGC DP 969 / MPRA 8315).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図).
// Scene 4 uses exact values from Section 3.1 (normalized asymptotic variance
// 320 vs 291 unconstrained = 9.1% gain / 4,558 fewer obs; 319 constrained = 0.04%).
// Colours: orange = fixed uniform random assignment;
//          blue   = adaptive propensity score minimizing asymptotic variance bound.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '複数波の実験でも<span class="A">一定の割当確率</span>を続けると、層ごとの結果のばらつきの差を活かせない。', en: '' },
    { ja: '処置群の分散が大きい層ほど<span class="B">割当確率を高める</span>と、平均処置効果の漸近分散が下がる。', en: '' },
    { ja: '第1段階の標本分散から第2段階の<span class="B">傾向スコア</span>を決め、両段階を統合して推定する。', en: '' },
    { ja: '慈善寄付実験では制約なしの適応割当で漸近分散が 320 から 291 へ 9.1% 下がった。', en: '' },
    { ja: '推定精度を目的に割当確率を適応させる2段階設計と大標本理論を示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 665;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: uniform assignment ignores stratum heteroskedasticity =====
    var g1 = S.g[0];
    T(g1, 60, 84, '共変量の層ごとに結果のばらつき（分散）が異なるのに、割当は一律', { 'font-size': 15, fill: C.muted });
    var strata1 = [
      { y: 140, name: '層 X = 0', s0: 110, s1: 102, desc: '対照と処置で分散が近い' },
      { y: 290, name: '層 X = 1', s0: 84, s1: 185, desc: '処置群の分散が特に大きい' }
    ];
    S.st1 = strata1.map(function (st) {
      var sg = el('g', { opacity: 0 }, g1);
      el('rect', { x: 60, y: st.y - 12, width: 556, height: 116, rx: 12, fill: '#F9FAFB', stroke: C.hair, 'stroke-width': 1.4 }, sg);
      T(sg, 84, st.y + 18, st.name, { 'font-size': 16, 'font-weight': 650, fill: C.ink });
      T(sg, 84, st.y + 42, st.desc, { 'font-size': 14, fill: C.muted });
      // variance bars (control gray, treatment orange)
      T(sg, 315, st.y + 26, '対照 σ₀²', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
      el('rect', { x: 325, y: st.y + 10, width: st.s0, height: 22, rx: 4, fill: C.gray }, sg);
      T(sg, 315, st.y + 62, '処置 σ₁²', { 'font-size': 14, fill: C.a, 'text-anchor': 'end', 'font-weight': 600 });
      el('rect', { x: 325, y: st.y + 46, width: st.s1, height: 22, rx: 4, fill: C.a }, sg);
      T(sg, 84, st.y + 82, '一律の割当確率 π₁ = 一定', { 'font-size': 14, fill: C.a, 'font-weight': 600 });
      return sg;
    });
    S.p1 = TZ.panel(g1, PX, 148, '一律ランダム化の限界', C.a, [
      ['分散が大きい側の平均は', 15],
      ['推定しにくい', 15],
      null,
      ['第1波で分かった', 15],
      ['分散の違いを使わないと', 15],
      ['標本を無駄にしやすい', 15, C.a, 600]
    ]);
    TZ.note(g1, '模式図');

    // ===== scene 2: variance bound curve as function of p(x) =====
    var g2 = S.g[1];
    T(g2, 64, 82, '層ごとの効率下界：σ₁²/p + σ₀²/(1−p) を最小にする p*(x)', { 'font-size': 15, fill: C.muted });
    var X0 = 100, X1 = 580, Y0 = 408, Y1 = 130;
    function gx(p) { return X0 + p * (X1 - X0); }
    function gy(v) { return Y0 - (v - 2.0) / 5.5 * (Y0 - Y1); }
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: X0, x2: X0, y1: Y0, y2: Y1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, X1, Y0 + 28, '割当確率 p(x)', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g2, X0 - 8, Y1 - 16, '漸近分散の寄与', { 'font-size': 14, fill: C.muted });
    [0.2, 0.5, 0.8].forEach(function (v) {
      el('line', { x1: gx(v), x2: gx(v), y1: Y0, y2: Y0 + 6, stroke: C.ink, 'stroke-width': 1.2 }, g2);
      el('text', { x: gx(v), y: Y0 + 22, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g2).textContent = String(v);
    });
    // Curve for s1^2 = 1.6, s0^2 = 0.6 -> opt p* = sqrt(1.6)/(sqrt(1.6)+sqrt(0.6)) ≈ 0.62
    var s1 = 1.6, s0 = 0.6, pOpt = Math.sqrt(s1) / (Math.sqrt(s1) + Math.sqrt(s0));
    var dCurve = '';
    for (var k = 0; k <= 64; k++) {
      var p = 0.20 + k / 64 * 0.68;
      var val = s1 / p + s0 / (1 - p);
      if (val > 7.4) val = 7.4;
      dCurve += (k ? 'L' : 'M') + gx(p).toFixed(1) + ' ' + gy(val).toFixed(1);
    }
    S.cv2 = el('path', { d: dCurve, fill: 'none', stroke: C.b, 'stroke-width': 3.5, 'stroke-dasharray': 1200, 'stroke-dashoffset': 1200 }, g2);
    var vUnif = s1 / 0.5 + s0 / 0.5;
    var vOpt = s1 / pOpt + s0 / (1 - pOpt);
    S.ptA2 = el('circle', { cx: gx(0.5), cy: gy(vUnif), r: 8, fill: C.a, opacity: 0 }, g2);
    S.lbA2 = T(g2, gx(0.5) - 10, gy(vUnif) + 28, '一律 p = 0.5', { 'font-size': 14, 'font-weight': 600, fill: C.a, 'text-anchor': 'end' });
    S.ptB2 = el('circle', { cx: gx(pOpt), cy: gy(vOpt), r: 9, fill: C.b, opacity: 0 }, g2);
    S.lbB2 = el('g', { opacity: 0 }, g2);
    T(S.lbB2, gx(pOpt) + 12, gy(vOpt) + 24, '最適 p*(x)', { 'font-size': 14, 'font-weight': 650, fill: C.b });
    T(S.lbB2, gx(pOpt) + 12, gy(vOpt) + 44, 'σ₁² が大 → 右へ', { 'font-size': 14, fill: C.b });
    S.p2 = TZ.panel(g2, PX, 148, '不均一分散が鍵', C.b, [
      ['処置群の分散 σ₁²(x) が', 15],
      ['対照群 σ₀²(x) より大きいと', 15],
      ['p*(x) を高めるほど得', 15, C.b, 600],
      null,
      ['全体の比率制約 E[p]=p も', 15, C.muted],
      ['ラグランジュ乗数で扱える', 15, C.muted]
    ]);
    TZ.note(g2, '模式図（σ₁² > σ₀² の層の例）');

    // ===== scene 3: 2-stage adaptive pipeline =====
    var g3 = S.g[2];
    T(g3, 64, 82, '2段階適応設計と Hahn / HIR 統合推定量', { 'font-size': 15, fill: C.muted });
    var boxes3 = [
      { y: 120, h: 72, t: '第1段階（標本 n₁）：一定確率 π₁ で割当', s: '層ごとの標本分散 σ̂₀²(x), σ̂₁²(x) を推定', fill: '#FAF4F0', st: C.a },
      { y: 218, h: 78, t: '第2段階（標本 n₂）：最適化された π̂₂(Xᵢ) で割当', s: '総合の傾向スコア π(x) = κπ₁ + (1−κ)π̂₂(x) の下界を最小化', fill: C.bsoft, st: C.b },
      { y: 322, h: 80, t: '全 n = n₁ + n₂ 件を統合して β̂ を推定', s: '推定した傾向スコア p̂(Xᵢ) を使う Hahn / HIR 推定量', fill: C.bsoft, st: C.b }
    ];
    S.bx3 = boxes3.map(function (b) {
      var bg = el('g', { opacity: 0 }, g3);
      el('rect', { x: 64, y: b.y, width: 556, height: b.h, rx: 12, fill: b.fill, stroke: b.st, 'stroke-width': 1.8 }, bg);
      T(bg, 88, b.y + 30, b.t, { 'font-size': 16, 'font-weight': 650, fill: b.st === C.b ? C.b : C.a });
      T(bg, 88, b.y + 56, b.s, { 'font-size': 14, fill: C.muted });
      return bg;
    });
    S.ar3 = [192, 296].map(function (y) {
      var ag = el('g', { opacity: 0 }, g3);
      el('line', { x1: 342, x2: 342, y1: y + 2, y2: y + 22, stroke: C.b, 'stroke-width': 2.4 }, ag);
      el('polygon', { points: '335,' + (y + 18) + ' 349,' + (y + 18) + ' 342,' + (y + 26), fill: C.b }, ag);
      return ag;
    });
    S.p3 = TZ.panel(g3, PX, 148, '定理 1（適応性）', C.b, [
      ['n₁, n₂ → ∞ の大標本では', 15],
      ['第1段階の推定誤差は', 15],
      ['漸近分散に残らない', 15, C.b, 650],
      null,
      ['真の分散を知る設計と', 15, C.muted],
      ['同じ漸近効率を達成', 15, C.muted]
    ]);
    TZ.note(g3, '模式図');

    // ===== scene 4: Karlan & List (2007) exact variance comparison =====
    var g4 = S.g[3];
    T(g4, 60, 82, 'Karlan–List 寄付実験（n₁ = 50,083）：正規化した漸近分散の比較', { 'font-size': 15, fill: C.muted });
    S.b4 = TZ.pairs(g4, {
      x0: 245, x1: 550, v0: 0, v1: 380, y0: 136, rowH: 88, t0: 24.8, dt: 0.7, ticks: [0, 100, 200, 300],
      fmt: function (v) { return String(v); },
      rows: [
        { label: '一律 2/3 ランダム化', a: 320, la: '320' },
        { label: '適応割当（全体 2/3 制約）', a: 319, la: '約 319' },
        { label: '適応割当（制約なし）', b: 291, lb: '291' }
      ]
    });
    S.p4 = TZ.panel(g4, PX, 140, '制約の有無で大きく変わる', C.ink, [
      ['制約なしの適応割当', 15, C.b, 650],
      ['Red State π* = 0.57', 15],
      ['Blue State π* = 0.49', 15],
      ['効率 9.1% 向上（4,558 件分）', 15, C.b, 600],
      null,
      ['2/3 固定制約では', 15, C.muted],
      ['改善は 0.04% のみ', 15, C.muted]
    ]);
    TZ.note(g4, '論文 3.1 節・表 1 の値（WP 版）');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['2段階適応設計', '真の分散を知る設計と同効率'], ['寄付実験の例', '漸近分散 320 → 291']],
      venue: 'JOURNAL OF BUSINESS & ECONOMIC STATISTICS 2011',
      title: ['Adaptive Experimental Design', 'Using the Propensity Score'],
      tsize: 30,
      sub: '傾向スコアを用いた適応的実験設計',
      authors: ['Jinyong Hahn, Keisuke Hirano, Dean Karlan'],
      url: 'doi.org/10.1198/jbes.2009.08161'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1
    S.st1.forEach(function (sg, i) { sg.setAttribute('opacity', seg(t, 0.8 + i * 1.8, 1.6 + i * 1.8)); });
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    // scene 2
    S.cv2.setAttribute('stroke-dashoffset', 1200 * (1 - seg(t, 8.6, 11.4)));
    var kA = seg(t, 10.6, 11.4);
    S.ptA2.setAttribute('opacity', kA);
    S.lbA2.setAttribute('opacity', kA);
    var kB = seg(t, 11.8, 12.6);
    S.ptB2.setAttribute('opacity', kB);
    S.lbB2.setAttribute('opacity', kB);
    S.p2.setAttribute('opacity', seg(t, 12.6, 13.4));
    // scene 3
    S.bx3.forEach(function (bg, i) { bg.setAttribute('opacity', seg(t, 16.6 + i * 1.5, 17.3 + i * 1.5)); });
    S.ar3.forEach(function (ag, i) { ag.setAttribute('opacity', seg(t, 17.8 + i * 1.5, 18.3 + i * 1.5)); });
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.4));
    // scene 4
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
