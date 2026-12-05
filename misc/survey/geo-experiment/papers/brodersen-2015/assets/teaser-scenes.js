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
      var y = o.y0 + i * o.rowH, bh = o.single ? o.rowH - 22 : (o.rowH - 14) / 2;
      T(g, o.x0 - 12, y + (o.single ? bh / 2 + 5 : bh + 6), r.label, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      [['a', C.a, 0], ['b', C.b, o.single ? 0 : 1]].forEach(function (k) {
        if (r[k[0]] == null) return;
        var rect = el('rect', { x: o.x0, y: y + k[2] * (bh + 2), width: 0, height: bh, rx: 3, fill: k[1] }, g);
        var lab = el('text', { x: sc(r[k[0]]) + 8, y: y + k[2] * (bh + 2) + bh / 2 + 5, 'font-size': 14, 'font-weight': 600, fill: k[1] }, g);
        lab.textContent = r['l' + k[0]] || String(r[k[0]]);
        items.push({ rect: rect, lab: lab, w: sc(r[k[0]]) - o.x0, t0: o.t0 + i * (o.dt || 0.55) + (o.single ? 0 : k[2] * 0.25) });
      });
    });
    return items;
  }
  function renderBars(items, t) {
    items.forEach(function (b) {
      b.rect.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.65))));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.45, b.t0 + 0.85));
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
    el('text', { x: 480, y: 170, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 218 + i * 38, 'font-size': o.tsize || 28, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 218 + o.title.length * 38;
    T(g, 480, y + 4, o.sub, { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 48 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 58 + o.authors.length * 26 + 18, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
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
// teaser-scenes.js — Brodersen et al., Inferring Causal Impact Using
// Bayesian Structural Time-Series Models (AOAS, 2015).
// Unofficial explainer. Scenes 1-3 are schematics (模式図).
// Scene 4 uses exact values from Section 4 (84,700; 88,400; 85,900 clicks; placebo +2%).
// Colours: orange = static DD / counterfactual without intervention; blue = BSTS / CausalImpact.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '無作為化できない市場の施策では、<span class="A">静的な差の差</span>は自己相関や時間推移を捉えられない。', en: '' },
    { ja: '状態空間モデルにトレンド・季節性と対照系列を組み込み、<span class="B">spike-and-slab</span> で効く系列を選ぶ。', en: '' },
    { ja: 'MCMC で<span class="A">反実仮想の同時事後予測</span>を作り、観測との差から<span class="B">時点ごと・累積の効果</span>を得る。', en: '' },
    { ja: '検索広告の実験データで、対照地域を捨てて検索トレンドだけを使っても無作為化基準とほぼ一致した。', en: '' },
    { ja: 'ベイズ構造時系列とモデル平均により、時系列の因果効果と不確かさを一貫して推定する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 665;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: static DD vs dynamic time series =====
    var g1 = S.g[0];
    var X0 = 80, X1 = 605, YB = 410, N1 = 60, SPLIT = 34;
    function x1(k) { return X0 + k / (N1 - 1) * (X1 - X0); }
    el('line', { x1: X0, x2: X1, y1: YB, y2: YB, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: x1(SPLIT), x2: x1(SPLIT), y1: 115, y2: YB, stroke: C.muted, 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, g1);
    T(g1, (X0 + x1(SPLIT)) / 2, 102, '介入前', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g1, (x1(SPLIT) + X1) / 2, 102, '介入後', { 'font-size': 15, fill: C.ink, 'font-weight': 600, 'text-anchor': 'middle' });

    var R1 = H.rng(23), dObs1 = '';
    for (var i = 0; i < N1; i++) {
      var trend = -0.7 * i + 26 * Math.sin(i / 4.2) + 8 * (R1() - 0.5);
      var lift = i >= SPLIT ? 48 * Math.exp(-(i - SPLIT) / 10) * seg(i, SPLIT, SPLIT + 3) : 0;
      var y = 305 + trend - lift;
      dObs1 += (i ? 'L' : 'M') + x1(i).toFixed(1) + ' ' + y.toFixed(1);
    }
    S.obs1 = el('path', { d: dObs1, fill: 'none', stroke: C.ink, 'stroke-width': 3, 'stroke-dasharray': 1500, 'stroke-dashoffset': 1500 }, g1);
    S.ddPre = el('line', { x1: X0, x2: x1(SPLIT), y1: 292, y2: 292, stroke: C.a, 'stroke-width': 3.5, 'stroke-dasharray': '8 5', opacity: 0 }, g1);
    S.ddPost = el('line', { x1: x1(SPLIT), x2: X1, y1: 245, y2: 245, stroke: C.a, 'stroke-width': 3.5, 'stroke-dasharray': '8 5', opacity: 0 }, g1);
    S.ddLab = T(g1, X1, 232, '静的な差の差（前後2点のみ）', { 'font-size': 14, fill: C.a, 'font-weight': 600, 'text-anchor': 'end', opacity: 0 });
    S.p1 = TZ.panel(g1, PX, 155, '静的な差の差の限界', C.a, [
      ['自己相関を無視するため', 15],
      ['区間が狭くなりすぎる', 15, C.a, 600],
      null,
      ['効果の立ち上がりや', 15],
      ['減衰の推移が見えない', 15],
      null,
      ['対照の選び方の不確かさ', 15, C.muted],
      ['も反映できない', 15, C.muted]
    ]);
    TZ.note(g1, '模式図');

    // ===== scene 2: BSTS + spike-and-slab selection =====
    var g2 = S.g[1];
    T(g2, 60, 88, '候補となる多数の対照系列から、spike-and-slab 事前分布で疎な組を選ぶ', { 'font-size': 16, fill: C.ink, 'font-weight': 650 });
    var seriesNames = ['対照系列 X₁', '対照系列 X₂', '対照系列 X₃', '対照系列 X₄', '対照系列 X₅'];
    var probs = [0.92, 0.08, 0.85, 0.12, 0.74];
    var picked = [true, false, true, false, true];
    S.ser2 = [];
    for (var k = 0; k < 5; k++) {
      var yy = 142 + k * 54;
      var box = el('rect', { x: 64, y: yy - 20, width: 156, height: 38, rx: 7, fill: C.panel, stroke: C.hair, 'stroke-width': 1.5 }, g2);
      var tx = T(g2, 142, yy + 5, seriesNames[k], { 'font-size': 15, fill: C.ink, 'font-weight': 600, 'text-anchor': 'middle' });
      var ln = el('line', { x1: 220, y1: yy, x2: 390, y2: 250, stroke: C.gray, 'stroke-width': 2, opacity: 0.4 }, g2);
      var pr = T(g2, 275, yy + 4, '採択確率 ' + Math.round(probs[k] * 100) + '%', { 'font-size': 14, fill: picked[k] ? C.b : C.muted, 'font-weight': picked[k] ? 600 : 400, opacity: 0 });
      S.ser2.push({ box: box, tx: tx, ln: ln, pr: pr, picked: picked[k], k: k });
    }
    el('rect', { x: 390, y: 155, width: 220, height: 190, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, g2);
    T(g2, 500, 198, '状態空間モデル', { 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(g2, 500, 234, '＋ 局所トレンド μ, δ', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    T(g2, 500, 266, '＋ 季節性 γ', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    T(g2, 500, 298, '＋ 選んだ対照の回帰 βᵀx', { 'font-size': 15, fill: C.b, 'font-weight': 600, 'text-anchor': 'middle' });
    T(g2, 500, 328, '（ベイズモデル平均）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    S.p2 = TZ.panel(g2, PX, 160, '自動選択と平均化', C.b, [
      ['1組の対照に固定せず', 15],
      ['事後確率で重みづけ平均', 15, C.b, 600],
      null,
      ['凸結合の制約がなく', 15],
      ['尺度違いの系列も使える', 15],
      null,
      ['過適合を抑えて予測する', 15, C.muted]
    ]);
    TZ.note(g2, '模式図');

    // ===== scene 3: counterfactual + widening 95% credible band + cumulative impact =====
    var g3 = S.g[2];
    var BX0 = 80, BX1 = 605, N3 = 56, SP3 = 28;
    function x3(k) { return BX0 + k / (N3 - 1) * (BX1 - BX0); }
    el('line', { x1: BX0, x2: BX1, y1: 278, y2: 278, stroke: C.ink, 'stroke-width': 1.4 }, g3);
    el('line', { x1: BX0, x2: BX1, y1: 430, y2: 430, stroke: C.ink, 'stroke-width': 1.4 }, g3);
    el('line', { x1: x3(SP3), x2: x3(SP3), y1: 95, y2: 430, stroke: C.muted, 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, g3);
    T(g3, (BX0 + x3(SP3)) / 2, 86, '介入前（学習）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, (x3(SP3) + BX1) / 2, 86, '介入後（予測と効果）', { 'font-size': 14, fill: C.b, 'font-weight': 600, 'text-anchor': 'middle' });

    var R3 = H.rng(41);
    var dObs3 = '', dCf3 = '', bandUp = [], bandDn = [], dCum = '', cumUp = [], cumDn = [];
    var cumVal = 0;
    for (var j = 0; j < N3; j++) {
      var base = 210 - 18 * Math.sin(j / 3.8) + 6 * (R3() - 0.5);
      var eff = j >= SP3 ? 44 * Math.exp(-(j - SP3) / 14) * seg(j, SP3, SP3 + 3) : 0;
      var obs = base - eff;
      dObs3 += (j ? 'L' : 'M') + x3(j).toFixed(1) + ' ' + obs.toFixed(1);
      if (j >= SP3) {
        var spread = 8 + 1.15 * (j - SP3);
        dCf3 += (j === SP3 ? 'M' : 'L') + x3(j).toFixed(1) + ' ' + base.toFixed(1);
        bandUp.push(x3(j).toFixed(1) + ',' + (base - spread).toFixed(1));
        bandDn.unshift(x3(j).toFixed(1) + ',' + (base + spread).toFixed(1));
        cumVal += eff * 0.17;
        var cy = 415 - cumVal;
        var cSpread = 4 + 1.1 * (j - SP3);
        dCum += (j === SP3 ? 'M' : 'L') + x3(j).toFixed(1) + ' ' + cy.toFixed(1);
        cumUp.push(x3(j).toFixed(1) + ',' + (cy - cSpread).toFixed(1));
        cumDn.unshift(x3(j).toFixed(1) + ',' + (cy + cSpread).toFixed(1));
      }
    }
    S.band3 = el('polygon', { points: bandUp.concat(bandDn).join(' '), fill: '#FCEBDF', opacity: 0 }, g3);
    S.cf3 = el('path', { d: dCf3, fill: 'none', stroke: C.a, 'stroke-width': 2.8, 'stroke-dasharray': '7 5', opacity: 0 }, g3);
    S.obs3 = el('path', { d: dObs3, fill: 'none', stroke: C.b, 'stroke-width': 3.2, 'stroke-dasharray': 1500, 'stroke-dashoffset': 1500 }, g3);
    T(g3, BX0 + 6, 138, '観測系列 yₜ', { 'font-size': 14, fill: C.b, 'font-weight': 600 });
    S.cfLab3 = T(g3, BX1, 260, '反実仮想 ỹₜ（95% 予測区間）', { 'font-size': 14, fill: C.a, 'font-weight': 600, 'text-anchor': 'end', opacity: 0 });

    S.cBand3 = el('polygon', { points: cumUp.concat(cumDn).join(' '), fill: C.bsoft, opacity: 0 }, g3);
    S.cLine3 = el('path', { d: dCum, fill: 'none', stroke: C.b, 'stroke-width': 3.2, opacity: 0 }, g3);
    el('line', { x1: BX0, x2: BX1, y1: 415, y2: 415, stroke: C.hair, 'stroke-width': 1.2, 'stroke-dasharray': '4 4' }, g3);
    T(g3, BX0 + 6, 330, '累積効果 Σ(yₜ − ỹₜ)', { 'font-size': 14, fill: C.b, 'font-weight': 600 });

    S.p3 = TZ.panel(g3, PX, 155, '同時事後予測分布', C.b, [
      ['時間が経つほど不確かさ', 15],
      ['が自然に広がる', 15, C.a, 600],
      null,
      ['同じ MCMC 標本から', 15],
      ['時点ごとの効果と累積和', 15, C.b, 600],
      ['の 95% 信用区間を算出', 15, C.b, 600]
    ]);
    TZ.note(g3, '模式図');

    // ===== scene 4: Section 4 real numbers =====
    var g4 = S.g[3];
    T(g4, 60, 88, '米国 190 DMA の検索広告実験（6週間）における累積増分クリックの比較', { 'font-size': 16, fill: C.ink, 'font-weight': 650 });
    S.b4 = TZ.pairs(g4, {
      x0: 255, x1: 555, v0: 0, v1: 100, y0: 148, rowH: 88, t0: 24.8, dt: 0.65,
      ticks: [0, 30, 60, 90], single: true,
      fmt: function (v) { return v === 0 ? '0' : v + 'k'; },
      rows: [
        { label: '無作為化基準（2段階回帰）', a: 84.7, la: '+84,700 [19%, 22%]' },
        { label: 'CausalImpact（対照地域）', b: 88.4, lb: '+88,400 (+22%)' },
        { label: 'CausalImpact（検索トレンド）', b: 85.9, lb: '+85,900 (+21%)' }
      ]
    });
    S.p4 = TZ.panel(g4, PX, 155, '実データの検証（4 節）', C.b, [
      ['対照地域あり：基準との差', 15],
      ['約 4%（5% 未満）', 15, C.b, 600],
      null,
      ['検索トレンドのみ：差 約 1%', 15, C.b, 600],
      ['無作為化なしでも再現', 15],
      null,
      ['非処置地域のプラセボ：', 15, C.muted],
      ['+2% [−6%, 10%]（有意差なし）', 14, C.muted]
    ]);
    TZ.note(g4, '論文 4 節の本文の値（クリック数は有効数字3桁）');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['対照地域あり', '+88,400（+22%）'], ['検索トレンドのみ', '+85,900（+21%）']],
      venue: 'THE ANNALS OF APPLIED STATISTICS 2015',
      title: ['Inferring Causal Impact Using Bayesian', 'Structural Time-Series Models'],
      tsize: 28,
      sub: 'ベイズ構造時系列モデルによる因果効果の推論（CausalImpact）',
      authors: ['Kay H. Brodersen, Fabian Gallusser, Jim Koehler, Nicolas Remy, Steven L. Scott'],
      url: 'doi.org/10.1214/14-AOAS788'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // Scene 1
    S.obs1.setAttribute('stroke-dashoffset', 1500 * (1 - seg(t, 0.7, 3.3)));
    var kd = seg(t, 3.5, 4.3);
    S.ddPre.setAttribute('opacity', kd);
    S.ddPost.setAttribute('opacity', kd);
    S.ddLab.setAttribute('opacity', seg(t, 4.1, 4.7));
    S.p1.setAttribute('opacity', seg(t, 4.8, 5.6));

    // Scene 2
    S.ser2.forEach(function (s) {
      var k = seg(t, 9.0 + s.k * 0.45, 9.6 + s.k * 0.45);
      s.pr.setAttribute('opacity', k);
      if (s.picked) {
        s.box.setAttribute('fill', H.mix(C.panel, C.bsoft, k));
        s.box.setAttribute('stroke', H.mix(C.hair, C.b, k));
        s.ln.setAttribute('stroke', H.mix(C.gray, C.b, k));
        s.ln.setAttribute('stroke-width', 2 + 1.4 * k);
        s.ln.setAttribute('opacity', 0.4 + 0.6 * k);
      } else {
        s.ln.setAttribute('opacity', 0.4 - 0.28 * k);
      }
    });
    S.p2.setAttribute('opacity', seg(t, 12.2, 13.0));

    // Scene 3
    S.obs3.setAttribute('stroke-dashoffset', 1500 * (1 - seg(t, 16.5, 19.0)));
    S.band3.setAttribute('opacity', seg(t, 18.8, 19.8));
    S.cf3.setAttribute('opacity', seg(t, 18.8, 19.6));
    S.cfLab3.setAttribute('opacity', seg(t, 19.4, 20.0));
    S.cBand3.setAttribute('opacity', seg(t, 20.2, 21.0));
    S.cLine3.setAttribute('opacity', seg(t, 20.2, 21.0));
    S.p3.setAttribute('opacity', seg(t, 20.8, 21.6));

    // Scene 4
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
