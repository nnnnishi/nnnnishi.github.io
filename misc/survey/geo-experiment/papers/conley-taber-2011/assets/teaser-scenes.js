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
    var n = o.cards.length, w = 310, gap = 50, x = 480 - (n * w + (n - 1) * gap) / 2;
    o.cards.forEach(function (c, i) {
      var cx = x + i * (w + gap);
      el('rect', { x: cx, y: 40, width: w, height: 70, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 68, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 96, c[1], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 168, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 218 + i * 38, 'font-size': o.tsize || 28, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 218 + o.title.length * 38;
    T(g, 480, y + 6, o.sub, { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 52 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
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
// teaser-scenes.js — Conley & Taber, Inference with "Difference in Differences"
// with a Small Number of Policy Changes (REStat, 2011).
// Unofficial explainer. Scenes 1-3 are schematics (模式図).
// Scene 4 uses exact numbers from Table 3 (Monte Carlo rejection rates at 5% level)
// and Table 1 (Georgia HOPE 95% CIs).
// Colours: orange = conventional / cluster-robust inference; blue = Conley-Taber inference.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '処置群が少数だと、対照群がどれだけ増えても<span class="A">推定誤差 W は消えない</span>。', en: '' },
    { ja: 'そこで<span class="B">多数の対照群の残差</span>から処置群と同じ重みの線形結合 Wⱼ を集めて分布を作る。', en: '' },
    { ja: '帰無仮説ごとの残差分布から棄却域を求め、<span class="B">検定を反転して信頼区間</span>を構成する。', en: '' },
    { ja: '処置群1つのシミュレーションで、クラスタ標準誤差の 5% 棄却率は <span class="A">84.28%</span>、提案法は <span class="B">4.13%</span> だった。', en: '' },
    { ja: '処置群が少数の差の差分析で、対照群の残差から推論する枠組みを示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 665;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: small N1, large N0, noise W does not vanish =====
    var g1 = S.g[0];
    T(g1, 60, 82, '処置群（政策を変更）', { 'font-size': 15, fill: C.a, 'font-weight': 600 });
    el('rect', { x: 60, y: 100, width: 140, height: 68, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, g1);
    T(g1, 130, 130, 'N₁ = 1 群', { 'font-size': 17, fill: C.a, 'font-weight': 650, 'text-anchor': 'middle' });
    T(g1, 130, 154, '誤差 W が残る', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle' });

    T(g1, 240, 82, '対照群（政策が変わらない：N₀ 群）', { 'font-size': 15, fill: C.muted, 'font-weight': 600 });
    S.ctrl1 = [];
    for (var r = 0; r < 5; r++) {
      for (var c = 0; c < 8; c++) {
        S.ctrl1.push(el('rect', {
          x: 240 + c * 46, y: 100 + r * 36, width: 38, height: 28, rx: 5, fill: C.gray, opacity: 0
        }, g1));
      }
    }
    S.eq1 = el('g', { opacity: 0 }, g1);
    el('rect', { x: 60, y: 310, width: 550, height: 86, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.5 }, S.eq1);
    T(S.eq1, 335, 344, 'α̂ − α  →  W（処置群のショックの線形結合）', { 'font-size': 17, fill: C.ink, 'font-weight': 600, 'text-anchor': 'middle' });
    T(S.eq1, 335, 376, 'N₀ → ∞ でも 0 に収束しない（一致推定量でない）', { 'font-size': 15, fill: C.a, 'font-weight': 600, 'text-anchor': 'middle' });

    S.p1 = TZ.panel(g1, PX, 140, '通常の近似の限界', C.a, [
      ['標準誤差やクラスタは', 15],
      ['N₁ も大きいと仮定する', 15],
      null,
      ['N₁ が固定のままでは', 15, C.a, 600],
      ['信頼区間が過度に狭くなる', 15, C.a, 600]
    ]);
    TZ.note(g1, '模式図');

    // ===== scene 2: control residuals build empirical CDF =====
    var g2 = S.g[1];
    T(g2, 60, 82, '各対照群の残差 η̃ⱼₜ から偽の推定誤差 Wⱼ を計算する', { 'font-size': 15, fill: C.muted });
    var A0 = 90, A1 = 590, B0 = 400, B1 = 120;
    el('line', { x1: A0, x2: A1, y1: B0, y2: B0, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: A0, x2: A0, y1: B0, y2: B1, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, A1, B0 + 28, 'w（対照群の残差の線形結合 Wⱼ）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g2, A0 - 10, B1 + 6, '1.0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g2, A0 - 10, B0 + 4, '0.0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var xs = [130, 175, 210, 240, 268, 295, 320, 342, 365, 390, 420, 455, 495, 540];
    S.dots2 = xs.map(function (x) {
      return el('circle', { cx: x, cy: B0 - 12, r: 5, fill: C.b, opacity: 0 }, g2);
    });
    var dStep = 'M' + A0 + ' ' + B0;
    for (var k = 0; k < xs.length; k++) {
      var yNext = B0 - ((k + 1) / xs.length) * (B0 - B1);
      dStep += ' H' + xs[k] + ' V' + yNext.toFixed(1);
    }
    dStep += ' H' + A1;
    S.cdf2 = el('path', { d: dStep, fill: 'none', stroke: C.b, 'stroke-width': 3.5, 'stroke-dasharray': 1200, 'stroke-dashoffset': 1200 }, g2);
    S.lab2 = T(g2, 415, 165, '経験分布 Γ̂(w)', { 'font-size': 16, fill: C.b, 'font-weight': 650 });
    S.p2 = TZ.panel(g2, PX, 140, '対照群の残差を使う', C.b, [
      ['処置群と対照群で', 15],
      ['誤差の分布が共通なら', 15],
      null,
      ['N₀ → ∞ で W の分布', 15, C.b, 600],
      ['Γ(w) を一致推定できる', 15, C.b, 600],
      null,
      ['群内の系列相関は任意', 15, C.muted]
    ]);
    TZ.note(g2, '模式図');

    // ===== scene 3: test inversion -> confidence interval =====
    var g3 = S.g[2];
    T(g3, 60, 82, '帰無仮説 α = α₀ を変え、棄却されない α₀ を集める', { 'font-size': 15, fill: C.muted });
    el('line', { x1: 90, x2: 590, y1: 350, y2: 350, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: 90, x2: 90, y1: 350, y2: 120, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    // rejection tails & acceptance region
    S.acc3 = el('rect', { x: 195, y: 120, width: 270, height: 230, fill: C.bsoft, opacity: 0 }, g3);
    el('line', { x1: 90, x2: 590, y1: 332, y2: 332, stroke: C.hair, 'stroke-width': 1, 'stroke-dasharray': '5 4' }, g3);
    el('line', { x1: 90, x2: 590, y1: 138, y2: 138, stroke: C.hair, 'stroke-width': 1, 'stroke-dasharray': '5 4' }, g3);
    T(g3, 82, 336, '2.5%', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g3, 82, 142, '97.5%', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var dStep3 = 'M90 350 H145 V340 H195 V326 H235 V300 H275 V268 H315 V232 H355 V195 H395 V165 H435 V145 H465 V132 H520 V124 H590';
    el('path', { d: dStep3, fill: 'none', stroke: C.b, 'stroke-width': 3 }, g3);
    T(g3, 330, 380, '採択域（α̂ − α₀ がここに入れば棄却しない）', { 'font-size': 14, fill: C.b, 'font-weight': 600, 'text-anchor': 'middle' });

    // inverted CI bar below
    S.ci3 = el('g', { opacity: 0 }, g3);
    el('line', { x1: 140, x2: 540, y1: 448, y2: 448, stroke: C.hair, 'stroke-width': 2 }, S.ci3);
    el('line', { x1: 210, x2: 470, y1: 448, y2: 448, stroke: C.b, 'stroke-width': 8, 'stroke-linecap': 'round' }, S.ci3);
    el('circle', { cx: 340, cy: 448, r: 7, fill: C.ink }, S.ci3);
    T(S.ci3, 340, 428, '点推定値 α̂ と 95% 信頼区間', { 'font-size': 15, fill: C.b, 'font-weight': 650, 'text-anchor': 'middle' });
    T(S.ci3, 210, 474, '下限', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(S.ci3, 470, 474, '上限', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    S.p3 = TZ.panel(g3, PX, 140, '小標本向けの改良 Γ̂*', C.b, [
      ['帰無仮説の残差も混ぜ', 15],
      ['全 N₁ + N₀ 群から', 15],
      ['N₁ 群を非復元抽出する', 15],
      null,
      ['N₀ → ∞ で Γ̂ と同値', 15, C.muted],
      ['小標本でより安定する', 15, C.b, 600]
    ]);
    TZ.note(g3, '模式図');

    // ===== scene 4: Monte Carlo Table 3 + Georgia HOPE Table 1 =====
    var g4 = S.g[3];
    T(g4, 60, 82, '名目 5% 水準での真の帰無仮説の棄却率（表 3、理想は 5%）', { 'font-size': 15, fill: C.ink, 'font-weight': 600 });
    S.b4 = TZ.pairs(g4, {
      x0: 210, x1: 585, v0: 0, v1: 95, y0: 112, rowH: 76, t0: 24.8, dt: 0.7, ticks: [0, 5, 25, 50, 75],
      fmt: function (v) { return v + '%'; },
      rows: [
        { label: '処置群 N₁ = 1', a: 84.28, la: '84.28%', b: 4.13, lb: '4.13%' },
        { label: '処置群 N₁ = 2', a: 35.74, la: '35.74%', b: 4.99, lb: '4.99%' },
        { label: '処置群 N₁ = 5', a: 16.27, la: '16.27%', b: 4.88, lb: '4.88%' }
      ]
    });
    // Legend under bars
    el('rect', { x: 210, y: 382, width: 14, height: 14, fill: C.a }, g4);
    T(g4, 232, 394, '群クラスタ標準誤差', { 'font-size': 14, fill: C.a, 'font-weight': 600 });
    el('rect', { x: 400, y: 382, width: 14, height: 14, fill: C.b }, g4);
    T(g4, 422, 394, 'Conley–Taber（Γ̂*）', { 'font-size': 14, fill: C.b, 'font-weight': 600 });

    // HOPE empirical box
    S.hope4 = el('g', { opacity: 0 }, g4);
    el('rect', { x: 60, y: 416, width: 570, height: 74, rx: 10, fill: C.panel, stroke: C.hair }, S.hope4);
    T(S.hope4, 80, 444, '実証例：ジョージア州 HOPE 奨学金（N₁ = 1, N₀ = 41, 表 1 列 A）', { 'font-size': 14, fill: C.ink, 'font-weight': 600 });
    T(S.hope4, 80, 472, '州クラスタ 95% CI: (0.058, 0.097)  →  提案法: (−0.010, 0.207)', { 'font-size': 15, fill: C.b, 'font-weight': 650 });

    S.p4 = TZ.panel(g4, PX, 140, '実証への影響', C.ink, [
      ['ジョージア 1 州だけだと', 15],
      ['提案法では 0 を含み', 15, C.b, 600],
      ['有意でなくなる', 15, C.b, 600],
      null,
      ['全 10 州の等重み推定では', 15],
      ['(0.012, 0.093) と有意', 15, C.ink, 600]
    ]);
    TZ.note(g4, '論文の表 1・表 2・表 3 の値');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['処置群 1 つ・5% 水準', '84.3% → 4.1%'], ['ジョージア HOPE 95% CI', '(−0.010, 0.207)']],
      venue: 'THE REVIEW OF ECONOMICS AND STATISTICS · 2011',
      title: ['Inference with "Difference in Differences"', 'with a Small Number of Policy Changes'],
      tsize: 27,
      sub: '政策変更の少ない差の差分析での推論',
      authors: ['Timothy G. Conley, Christopher R. Taber'],
      url: 'doi.org/10.1162/REST_a_00049'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1
    S.ctrl1.forEach(function (r, i) {
      r.setAttribute('opacity', seg(t, 0.7 + i * 0.05, 1.1 + i * 0.05));
    });
    S.eq1.setAttribute('opacity', seg(t, 3.2, 4.0));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    // scene 2
    S.dots2.forEach(function (d, i) {
      d.setAttribute('opacity', seg(t, 8.6 + i * 0.14, 9.0 + i * 0.14));
    });
    S.cdf2.setAttribute('stroke-dashoffset', 1200 * (1 - seg(t, 10.2, 13.0)));
    S.lab2.setAttribute('opacity', seg(t, 12.6, 13.4));
    S.p2.setAttribute('opacity', seg(t, 12.8, 13.6));
    // scene 3
    S.acc3.setAttribute('opacity', 0.85 * seg(t, 16.8, 18.0));
    S.ci3.setAttribute('opacity', seg(t, 18.6, 19.6));
    S.p3.setAttribute('opacity', seg(t, 20.0, 21.0));
    // scene 4
    TZ.renderBars(S.b4, t);
    S.hope4.setAttribute('opacity', seg(t, 27.8, 28.8));
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
