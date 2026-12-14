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
      el('rect', { x: cx, y: 38, width: w, height: 72, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 66, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 96, c[1], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 162, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 210 + i * 36, 'font-size': o.tsize || 28, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 210 + o.title.length * 36;
    T(g, 480, y + 6, o.sub, { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 52 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 60 + o.authors.length * 26 + 18, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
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
// teaser-scenes.js — Chernozhukov, Wüthrich, Zhu, Debiasing and t-tests for synthetic
// control inference on average causal effects (arXiv 1812.10820v9; JPE).
// Unofficial explainer. Scenes 1-3 are schematics (模式図). Scene 4 uses Table 3 (coverage,
// K = 3) and Table 5 (carbon tax ATT).
// Colours: orange = plain SC estimate / subsampling; blue = cross-fitted debiased SC and t-test.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '処置単位が1つの合成コントロールでは、<span class="A">そのままの推定値</span>が偏り、標準誤差には長期分散が要る。', en: '' },
    { ja: '処置前を K 個に分け、<span class="B">1ブロックを除いて重みを推定し、そのブロックで偏りを測って引く</span>。', en: '' },
    { ja: 'K 個の推定値のばらつきで割ると、統計量は<span class="B">自由度 K−1 の t 分布</span>に従い、長期分散が要らない。', en: '' },
    { ja: '誤った特定でも被覆率は名目の 0.90 を保ち、スウェーデンの炭素税の効果は <span class="B">−0.27</span> と推定された。', en: '' },
    { ja: '交差適合による偏り補正と自己正規化 t 検定で、合成コントロールの平均効果に簡単な区間を付ける。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 665;
  var X0 = 70, X1 = 600, TS = 30, TT = 46;
  function xt(t) { return X0 + t / TT * (X1 - X0); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: SC bias =====
    var g1 = S.g[0];
    T(g1, 60, 86, '処置単位と合成コントロール（模式図）', { 'font-size': 16, fill: C.muted, 'font-weight': 600 });
    el('line', { x1: X0, x2: X1, y1: 420, y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: xt(TS), x2: xt(TS), y1: 120, y2: 420, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, g1);
    T(g1, xt(TS) + 6, 134, '処置開始', { 'font-size': 14, fill: C.ink });
    T(g1, X0, 446, '処置前 T₀ 期', { 'font-size': 14, fill: C.muted });
    T(g1, xt(TS) + 6, 446, '処置後 T₁ 期', { 'font-size': 14, fill: C.muted });
    var R = H.rng(11), dT = 'M', dS = 'M';
    for (var t = 0; t <= TT; t++) {
      var base = 300 - t * 3 + Math.sin(t / 3) * 14;
      var yT = base + (R() - 0.5) * 16 + (t > TS ? 45 : 0);
      var yS = base + 14 + (R() - 0.5) * 10;
      dT += (t ? ' L' : '') + xt(t).toFixed(1) + ' ' + yT.toFixed(1);
      dS += (t ? ' L' : '') + xt(t).toFixed(1) + ' ' + yS.toFixed(1);
    }
    S.lT = el('path', { d: dT, fill: 'none', stroke: C.ink, 'stroke-width': 3, 'stroke-dasharray': 1400, 'stroke-dashoffset': 1400 }, g1);
    S.lS = el('path', { d: dS, fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': 1400, 'stroke-dashoffset': 1400 }, g1);
    T(g1, X0 + 10, 210, '処置単位', { 'font-size': 14, fill: C.ink, 'font-weight': 600 });
    T(g1, X0 + 10, 340, '合成コントロール', { 'font-size': 14, fill: C.a, 'font-weight': 600 });
    S.p1 = TZ.panel(g1, PX, 165, '2つの問題', C.a, [
      ['1. 重みの推定誤差で', 15], ['処置前にも系統的なずれ', 15, C.a, 600], ['が残り、推定値が偏る', 15], null,
      ['2. 誤差の系列相関のため', 15], ['長期分散が必要で', 15], ['小標本では推定が不安定', 15, C.a, 600]
    ]);
    TZ.note(g1, '模式図');

    // ===== scene 2: cross-fitting =====
    var g2 = S.g[1];
    T(g2, 60, 86, 'K = 3 の交差適合', { 'font-size': 16, fill: C.muted, 'font-weight': 600 });
    var bw = (xt(TS) - X0) / 3;
    S.rows2 = [0, 1, 2].map(function (k) {
      var rg = el('g', { opacity: 0 }, g2), y = 140 + k * 86;
      T(rg, X0 - 12, y + 30, 'k=' + (k + 1), { 'font-size': 15, fill: C.ink, 'text-anchor': 'end', 'font-weight': 600 });
      for (var j = 0; j < 3; j++) {
        var hold = j === k;
        el('rect', { x: X0 + j * bw + 2, y: y, width: bw - 4, height: 44, rx: 6, fill: hold ? '#FCEBDF' : C.bsoft, stroke: hold ? C.a : C.b, 'stroke-width': 2 }, rg);
        T(rg, X0 + j * bw + bw / 2, y + 28, hold ? '偏りを測る' : '重みを推定', { 'font-size': 14, fill: hold ? C.a : C.b, 'text-anchor': 'middle', 'font-weight': 600 });
      }
      el('rect', { x: xt(TS) + 6, y: y, width: X1 - xt(TS) - 6, height: 44, rx: 6, fill: C.panel, stroke: C.muted, 'stroke-width': 1.5 }, rg);
      T(rg, (xt(TS) + X1) / 2 + 3, y + 28, '処置後の差', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
      return rg;
    });
    S.f2 = el('g', { opacity: 0 }, g2);
    T(S.f2, 335, 438, 'τ̂ₖ ＝（処置後の差の平均）−（ブロック k の差の平均）', { 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, PX, 165, '偏りを引く', C.b, [
      ['ブロック k は重みの推定に', 15], ['使っていないので、そこで', 15], ['測ったずれは偏りの推定', 15], null,
      ['偏りが処置前後で同じなら', 15, C.b, 650], ['差をとると偏りが消える', 15, C.b, 650]
    ]);
    TZ.note(g2, '模式図');

    // ===== scene 3: self-normalised t =====
    var g3 = S.g[2];
    T(g3, 60, 86, '3つの推定値から区間を作る', { 'font-size': 16, fill: C.muted, 'font-weight': 600 });
    var sx = function (v) { return 120 + (v + 0.6) / 0.8 * 440; };
    el('line', { x1: 110, x2: 580, y1: 300, y2: 300, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    [-0.6, -0.4, -0.2, 0, 0.2].forEach(function (v) {
      el('line', { x1: sx(v), x2: sx(v), y1: 294, y2: 306, stroke: C.ink, 'stroke-width': 1.5 }, g3);
      T(g3, sx(v), 330, v.toFixed(1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    S.d3 = [-0.33, -0.22, -0.26].map(function (v, i) {
      var c = el('g', { opacity: 0 }, g3);
      el('circle', { cx: sx(v), cy: 300, r: 9, fill: C.b }, c);
      T(c, sx(v), 276 - i * 22, 'τ̂' + ['₁', '₂', '₃'][i], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      return c;
    });
    S.ci3 = el('g', { opacity: 0 }, g3);
    el('line', { x1: sx(-0.41), x2: sx(-0.14), y1: 380, y2: 380, stroke: C.b, 'stroke-width': 6 }, S.ci3);
    el('rect', { x: sx(-0.27) - 7, y: 373, width: 14, height: 14, fill: C.ink }, S.ci3);
    T(S.ci3, sx(-0.27), 410, 'τ̂ ± t₂(0.95) · σ̂ / √3', { 'font-size': 16, fill: C.b, 'text-anchor': 'middle', 'font-weight': 650 });
    el('line', { x1: sx(0), x2: sx(0), y1: 250, y2: 400, stroke: C.muted, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, g3);
    S.p3 = TZ.panel(g3, PX, 165, '自己正規化', C.b, [
      ['分子も分母も長期標準偏差', 15], ['に比例するので比で消える', 15], null,
      ['T_K → 自由度 K−1 の t 分布', 15, C.b, 650], ['共通成分の補正 √(1+Kr/T₁)', 15], null,
      ['点の位置は説明用', 14, C.muted]
    ]);
    TZ.note(g3, '模式図（区間の端は表5の値）');

    // ===== scene 4: coverage & application =====
    var g4 = S.g[3];
    T(g4, 60, 96, '90% 区間の被覆率（表3、K = 3、真の効果 0）', { 'font-size': 16, fill: C.ink, 'font-weight': 650 });
    el('rect', { x: 220, y: 116, width: 14, height: 14, fill: C.a }, g4);
    T(g4, 240, 128, '部分標本法（Li 2020）', { 'font-size': 14, fill: C.a, 'font-weight': 600 });
    el('rect', { x: 420, y: 116, width: 14, height: 14, fill: C.b }, g4);
    T(g4, 440, 128, '偏り補正 t 検定', { 'font-size': 14, fill: C.b, 'font-weight': 600 });
    S.b4 = TZ.pairs(g4, {
      x0: 220, x1: 580, v0: 0, v1: 1.0, y0: 158, rowH: 88, t0: 25.0, dt: 0.7, ticks: [0, 0.25, 0.5, 0.75, 1.0],
      fmt: function (v) { return v.toFixed(2); },
      rows: [
        { label: '定常・正しい特定', a: 0.77, b: 0.91, la: '0.77', lb: '0.91' },
        { label: '定常・誤った特定', a: 0.0, b: 0.90, la: '0.00', lb: '0.90' },
        { label: '共通ランダムウォーク', a: 0.0, b: 0.90, la: '0.00', lb: '0.90' }
      ]
    });
    S.n4 = el('line', { x1: 220 + 0.9 * 360, x2: 220 + 0.9 * 360, y1: 146, y2: 422, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '5 4', opacity: 0 }, g4);
    S.p4 = TZ.panel(g4, PX, 160, '炭素税の再分析（表5）', C.b, [
      ['スウェーデン、対照 14 か国', 15], ['T₀ = 30, T₁ = 16（年）', 15], null,
      ['ATT −0.27 トン/人', 16, C.b, 650], ['90% 区間 [−0.41, −0.14]', 15, C.b, 600], null,
      ['破線は名目 0.90', 14, C.muted]
    ]);
    TZ.note(g4, '論文 表3・表5 の値');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['偏り補正', 'K 分割の交差適合'], ['推論', '自由度 K−1 の t 検定']],
      venue: 'JOURNAL OF POLITICAL ECONOMY · ARXIV 2018',
      title: ['Debiasing and t-tests for synthetic control', 'inference on average causal effects'],
      tsize: 27,
      sub: '合成コントロールによる平均処置効果の推論のための偏り補正と t 検定',
      authors: ['Victor Chernozhukov, Kaspar Wüthrich, Yinchu Zhu'],
      url: 'arxiv.org/abs/1812.10820'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1
    S.lT.setAttribute('stroke-dashoffset', 1400 * (1 - seg(t, 0.6, 3.0)));
    S.lS.setAttribute('stroke-dashoffset', 1400 * (1 - seg(t, 1.2, 3.6)));
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.6));
    // scene 2
    S.rows2.forEach(function (r, i) { r.setAttribute('opacity', seg(t, 8.6 + i * 1.0, 9.3 + i * 1.0)); });
    S.f2.setAttribute('opacity', seg(t, 11.8, 12.6));
    S.p2.setAttribute('opacity', seg(t, 12.6, 13.4));
    // scene 3
    S.d3.forEach(function (d, i) { d.setAttribute('opacity', seg(t, 16.6 + i * 0.7, 17.2 + i * 0.7)); });
    S.ci3.setAttribute('opacity', seg(t, 19.0, 19.8));
    S.p3.setAttribute('opacity', seg(t, 20.0, 20.8));
    // scene 4
    TZ.renderBars(S.b4, t);
    S.n4.setAttribute('opacity', seg(t, 27.0, 27.6));
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
