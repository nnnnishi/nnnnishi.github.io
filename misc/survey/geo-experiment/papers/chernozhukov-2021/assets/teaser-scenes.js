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
// teaser-scenes.js — Chernozhukov, Wüthrich & Zhu, An Exact and Robust Conformal
// Inference Method for Counterfactual and Synthetic Controls (JASA, 2021 / arXiv:1712.09089v10).
// Unofficial explainer. Scenes 1-3 are schematics (模式図).
// Scene 4 uses exact numbers from Table 2 (Rhode Island application p-values)
// and Appendix Table I.4 (non-stationary DGP3, T0=100, J=50, nominal alpha=0.10).
// Colours: orange = pre-period-only estimation / misspecified distortion; blue = conformal inference under H0.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '処置単位が1つの分析では、<span class="A">割当の無作為化を仮定しにくく</span>、処置前だけの推定ではサイズも歪む。', en: '' },
    { ja: '<span class="B">鋭い帰無仮説 H₀ のもとで処置後を補完</span>し、全 T₀ + T* 期間からモデルと残差を推定する。', en: '' },
    { ja: '残差を<span class="B">時間方向に循環シフトして並べ替え</span>、介入後ブロックの統計量から p 値を得る。', en: '' },
    { ja: '非定常実験で誤特定モデルが歪む中、<span class="B">制約つき Lasso は名目水準を保ち</span>、実証でも有意差を示した。', en: '' },
    { ja: '多様な反実仮想推定法に組み込める、厳密かつ誤特定に頑健なコンフォーマル推論を示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 665;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: single treated unit & pitfalls =====
    var g1 = S.g[0];
    T(g1, 60, 82, '処置単位 1 の時系列（T₀ 期間の介入前 + T* 期間の介入後）', { 'font-size': 15, fill: C.muted });
    // timeline bar
    el('rect', { x: 60, y: 112, width: 390, height: 54, rx: 8, fill: C.panel, stroke: C.hair }, g1);
    T(g1, 255, 145, '介入前：T₀ 期間（Y₁ₜ = Y₁ₜᴺ）', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    el('rect', { x: 458, y: 112, width: 152, height: 54, rx: 8, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, g1);
    T(g1, 534, 145, '介入後：T* 期間', { 'font-size': 15, fill: C.a, 'font-weight': 650, 'text-anchor': 'middle' });

    // two pitfall cards
    S.card1a = el('g', { opacity: 0 }, g1);
    el('rect', { x: 60, y: 200, width: 550, height: 84, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.4 }, S.card1a);
    T(S.card1a, 82, 232, '課題 1：単位方向の並べ替え（空間プラセボ）', { 'font-size': 15, fill: C.a, 'font-weight': 650 });
    T(S.card1a, 82, 262, '政策の無作為割当が要り、全対照単位のモデル推定も必要', { 'font-size': 15, fill: C.ink });

    S.card1b = el('g', { opacity: 0 }, g1);
    el('rect', { x: 60, y: 306, width: 550, height: 84, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.4 }, S.card1b);
    T(S.card1b, 82, 338, '課題 2：介入前 T₀ だけで推定して残差を比べる', { 'font-size': 15, fill: C.a, 'font-weight': 650 });
    T(S.card1b, 82, 368, 'i.i.d. でも有限標本で厳密でなく、小標本で過大棄却が起きる', { 'font-size': 15, fill: C.ink });

    S.p1 = TZ.panel(g1, PX, 140, '発想の転換', C.b, [
      ['単位方向ではなく', 15],
      ['時間方向の構造変化検定', 15, C.b, 600],
      ['として捉え直す', 15],
      null,
      ['処置単位 1 に対する', 15, C.muted],
      ['局所的な当てはまりで足りる', 15, C.muted]
    ]);
    TZ.note(g1, '模式図');

    // ===== scene 2: impute under H0 and fit on all T periods =====
    var g2 = S.g[1];
    T(g2, 60, 82, '帰無仮説 H₀: θ = θ⁰ を課し、全期間で反実仮想 P̂ₜᴺ を推定する', { 'font-size': 15, fill: C.muted });
    var X0 = 80, X1 = 600, YB = 380, N = 24, TS = 18;
    function px(i) { return X0 + i / (N - 1) * (X1 - X0); }
    el('rect', { x: px(TS), y: 108, width: X1 - px(TS), height: YB - 108, fill: C.bsoft }, g2);
    T(g2, (px(0) + px(TS)) / 2, 128, '介入前 T₀', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g2, (px(TS) + X1) / 2, 128, '介入後 T*', { 'font-size': 14, fill: C.b, 'font-weight': 600, 'text-anchor': 'middle' });
    el('line', { x1: X0, x2: X1, y1: YB, y2: YB, stroke: C.ink, 'stroke-width': 1.5 }, g2);

    var R = H.rng(19);
    var dObs = '', dImp = '', dFit = '';
    var fitY = [], impY = [];
    for (var i = 0; i < N; i++) {
      var base = 260 - 28 * Math.sin(i / 4) - i * 1.4;
      var u = (R() - 0.5) * 42;
      var yN = base + u;
      var yObs = i >= TS ? yN - 58 : yN;
      fitY.push(base);
      impY.push(yN);
      dObs += (i ? 'L' : 'M') + px(i).toFixed(1) + ' ' + yObs.toFixed(1);
      if (i >= TS - 1) dImp += (i === TS - 1 ? 'M' : 'L') + px(i).toFixed(1) + ' ' + yN.toFixed(1);
      dFit += (i ? 'L' : 'M') + px(i).toFixed(1) + ' ' + base.toFixed(1);
    }
    el('path', { d: dObs, fill: 'none', stroke: C.a, 'stroke-width': 2.5, 'stroke-dasharray': '5 4' }, g2);
    T(g2, X1 - 4, impY[N - 1] - 68, '観測値 Y₁ₜᴵ', { 'font-size': 14, fill: C.a, 'text-anchor': 'end', 'font-weight': 600 });
    S.imp2 = el('path', { d: dImp, fill: 'none', stroke: C.ink, 'stroke-width': 3, opacity: 0 }, g2);
    S.impLab2 = T(g2, X1 - 4, impY[N - 1] + 24, '補完値 Y₁ₜᴵ − θₜ⁰', { 'font-size': 14, fill: C.ink, 'text-anchor': 'end', 'font-weight': 600, opacity: 0 });
    S.fit2 = el('path', { d: dFit, fill: 'none', stroke: C.b, 'stroke-width': 3.5, 'stroke-dasharray': 1200, 'stroke-dashoffset': 1200 }, g2);
    S.res2 = [];
    for (var j = 0; j < N; j++) {
      S.res2.push(el('line', { x1: px(j), x2: px(j), y1: fitY[j], y2: impY[j], stroke: C.b, 'stroke-width': 2.4, opacity: 0 }, g2));
    }
    S.p2 = TZ.panel(g2, PX, 140, '帰無仮説を課す意味', C.b, [
      ['全 T₀ + T* 期間で推定', 15, C.b, 600],
      ['残差列 û₁, …, û_T を得る', 15],
      null,
      ['交換可能なら残差も対称', 15],
      ['有限標本で厳密に妥当', 15, C.b, 600],
      null,
      ['DiD・SC・制約つき Lasso・', 15, C.muted],
      ['因子モデル・行列補完に対応', 15, C.muted]
    ]);
    TZ.note(g2, '模式図');

    // ===== scene 3: moving block permutations =====
    var g3 = S.g[2];
    T(g3, 60, 82, '残差列を循環シフトし、末尾 T* 期間の統計量 S(û^π) を比べる', { 'font-size': 15, fill: C.muted });
    var M = 10, bw = 48, gx = 75;
    var vals = [0.35, -0.25, 0.42, -0.30, 0.22, -0.40, 0.18, -0.28, 0.72, 0.85];
    S.cells3 = [];
    S.bars3 = [];
    for (var k = 0; k < M; k++) {
      var cx = gx + k * (bw + 5);
      var isPost = k >= 8;
      var box = el('rect', { x: cx, y: 155, width: bw, height: 42, rx: 6, fill: isPost ? C.b : C.panel, stroke: isPost ? C.b : C.hair, 'stroke-width': 1.5 }, g3);
      var lbl = el('text', { x: cx + bw / 2, y: 181, 'font-size': 14, 'font-weight': 600, fill: isPost ? '#fff' : C.ink, 'text-anchor': 'middle' }, g3);
      lbl.textContent = 't=' + (k + 1);
      var bh = Math.abs(vals[k]) * 110;
      var bar = el('rect', { x: cx + 9, y: 340 - bh, width: bw - 18, height: bh, rx: 3, fill: isPost ? C.b : C.gray }, g3);
      S.cells3.push({ box: box, lbl: lbl, idx: k });
      S.bars3.push({ bar: bar, h: bh });
    }
    el('line', { x1: gx - 8, x2: gx + M * (bw + 5), y1: 340, y2: 340, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    // sliding window frame showing evaluation window (last 2 slots)
    S.win3 = el('rect', { x: gx + 8 * (bw + 5) - 5, y: 146, width: 2 * (bw + 5) + 5, height: 204, rx: 10, fill: 'none', stroke: C.b, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }, g3);
    T(g3, gx + 9 * (bw + 5) - 2, 134, '統計量 S(û^π) の窓', { 'font-size': 14, fill: C.b, 'font-weight': 650, 'text-anchor': 'middle' });
    S.stat3 = T(g3, 340, 395, '元の並び（介入後ブロック）が極端なら帰無仮説を棄却', { 'font-size': 15, fill: C.ink, 'font-weight': 600, 'text-anchor': 'middle' });
    S.eq3 = T(g3, 340, 432, 'p̂ = 1 − (1 / |Π|) Σ 1{ S(û^π) < S(û) }', { 'font-size': 16, fill: C.b, 'font-weight': 650, 'text-anchor': 'middle' });

    S.p3 = TZ.panel(g3, PX, 140, '2通りの並べ替え', C.b, [
      ['Π_all（全並べ替え）', 15, C.ink, 600],
      ['独立誤差向け・精密な p 値', 14, C.muted],
      null,
      ['Π→（移動ブロック）', 15, C.b, 600],
      ['系列相関を保った循環シフト', 14, C.b],
      null,
      ['検定の反転で点ごとの', 15],
      ['信頼区間も得られる', 15]
    ]);
    TZ.note(g3, '模式図');

    // ===== scene 4: Non-stationary Table I.4 (orange=misspecified distortion, blue=valid) + Rhode Island Table 2 =====
    var g4 = S.g[3];
    T(g4, 60, 82, '非定常トレンドつき DGP3 の経験棄却率（付録表 I.4、名目 0.10）', { 'font-size': 15, fill: C.ink, 'font-weight': 600 });
    S.b4 = TZ.pairs(g4, {
      x0: 215, x1: 585, v0: 0, v1: 1.05, y0: 110, rowH: 64, t0: 24.8, dt: 0.55, ticks: [0, 0.10, 0.50, 1.0],
      fmt: function (v) { return v.toFixed(2); },
      rows: [
        { label: '差の差（誤特定）', a: 0.97, la: '0.97' },
        { label: 'SC（誤特定）', a: 0.97, la: '0.97' },
        { label: '制約つき Lasso（正）', b: 0.11, lb: '0.11' }
      ]
    });
    // dashed 0.10 nominal threshold line
    var x10 = 215 + (0.10 / 1.05) * (585 - 215);
    el('line', { x1: x10, x2: x10, y1: 102, y2: 304, stroke: C.b, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, g4);
    T(g4, 215, 344, '※ 定常データ（表 I.1–I.2）では全誤特定 DGP4 でも 3 手法とも 0.09〜0.11', { 'font-size': 13, fill: C.muted });

    // Rhode Island Table 2 empirical box
    S.sim4 = el('g', { opacity: 0 }, g4);
    el('rect', { x: 60, y: 374, width: 570, height: 114, rx: 10, fill: C.panel, stroke: C.hair }, S.sim4);
    T(S.sim4, 80, 404, '実証例：ロードアイランド州の売春非犯罪化（効果ゼロ検定 p 値、表 2）', { 'font-size': 14, fill: C.ink, 'font-weight': 600 });
    T(S.sim4, 80, 434, '移動ブロック Π→：DiD 0.08 ／ SC 0.04 ／ 制約つき Lasso 0.08', { 'font-size': 15, fill: C.b, 'font-weight': 650 });
    T(S.sim4, 80, 464, '全並べ替え Π_all：DiD 0.01 ／ SC 0.03 ／ 制約つき Lasso 0.01', { 'font-size': 15, fill: C.b, 'font-weight': 650 });

    S.p4 = TZ.panel(g4, PX, 140, '実証と数値実験', C.ink, [
      ['女性淋病発生率の減少を', 15],
      ['全手法が 10% 水準で支持', 15, C.b, 600],
      null,
      ['事前プラセボ検定では', 15],
      ['SC・制約つき Lasso が良好', 15, C.b, 600],
      ['DiD は慎重な解釈が要る', 15, C.a]
    ]);
    TZ.note(g4, '論文の表 1・表 2・付録表 I.1・I.4 の値');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['交換可能な有限標本', 'モデル非依存で厳密'], ['時系列・弱従属データ', '一致性または安定性で妥当']],
      venue: 'JOURNAL OF THE AMERICAN STATISTICAL ASSOCIATION · 2021',
      title: ['An Exact and Robust Conformal Inference Method', 'for Counterfactual and Synthetic Controls'],
      tsize: 25,
      sub: '反実仮想・合成コントロール法のための厳密で頑健なコンフォーマル推論',
      authors: ['Victor Chernozhukov, Kaspar Wüthrich, Yinchu Zhu'],
      url: 'arxiv.org/abs/1712.09089 · doi.org/10.1080/01621459.2021.1920957'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1
    S.card1a.setAttribute('opacity', seg(t, 1.4, 2.2));
    S.card1b.setAttribute('opacity', seg(t, 3.0, 3.8));
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    // scene 2
    S.imp2.setAttribute('opacity', seg(t, 9.0, 9.8));
    S.impLab2.setAttribute('opacity', seg(t, 9.2, 10.0));
    S.fit2.setAttribute('stroke-dashoffset', 1200 * (1 - seg(t, 10.2, 12.2)));
    S.res2.forEach(function (r, i) {
      r.setAttribute('opacity', seg(t, 12.0 + i * 0.04, 12.4 + i * 0.04));
    });
    S.p2.setAttribute('opacity', seg(t, 12.8, 13.6));
    // scene 3: animate cyclic shift smoothly in discrete steps over t in [16.5, 22.5]
    var shift = 0;
    if (t >= 17.2 && t < 23.2) {
      shift = Math.floor((t - 17.2) / 0.85) % 10;
    }
    var M = 10, bw = 48, gx = 75;
    for (var k = 0; k < M; k++) {
      var pos = (k + shift) % M;
      var cx = gx + pos * (bw + 5);
      S.cells3[k].box.setAttribute('x', cx);
      S.cells3[k].lbl.setAttribute('x', cx + bw / 2);
      S.bars3[k].bar.setAttribute('x', cx + 9);
    }
    S.p3.setAttribute('opacity', seg(t, 18.0, 19.0));
    // scene 4
    TZ.renderBars(S.b4, t);
    S.sim4.setAttribute('opacity', seg(t, 27.6, 28.6));
    S.p4.setAttribute('opacity', seg(t, 28.2, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
