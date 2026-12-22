// ---- shared helpers for the response-budget explainer teasers (Japanese-only pages) ----
window.TZ = (function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, attrs) { return H.t2(g, x, y, s, '', attrs || {}); }
  function panel(g, x, y, title, color, lines) {
    var p = el('g', {}, g), yy = y;
    if (title) { T(p, x, yy, title, { 'font-size': 18, 'font-weight': 650, fill: color || C.ink }); yy += 40; }
    lines.forEach(function (l) {
      if (l === null) { yy += 20; return; }
      if (typeof l === 'string') l = [l];
      T(p, x, yy, l[0], { 'font-size': l[1] || 16, fill: l[2] || C.ink, 'font-weight': l[3] || 400 });
      yy += (l[1] || 16) + 10;
    });
    return p;
  }
  function title(g, o) {
    var n = o.cards.length, w = 310, gap = 50, x = 480 - (n * w + (n - 1) * gap) / 2;
    o.cards.forEach(function (c, i) {
      var cx = x + i * (w + gap);
      el('rect', { x: cx, y: 36, width: w, height: 70, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 64, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 92, c[1], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 156, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g).textContent = o.venue;
    var lh = o.lh || 34;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 202 + i * lh, 'font-size': o.tsize || 26, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 202 + o.title.length * lh;
    T(g, 480, y + 6, o.sub, { 'font-size': 17, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 48 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 58 + o.authors.length * 26 + 16, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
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
// teaser-scenes.js — A. Quintero & E. Lesaffre, Spending patterns, panel size,
// and ROI recovery in Bayesian marketing mix models: A simulation study
// (arXiv:2612.22312, 2026). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図): spending series are our own random
// draws following the paper's rules (Sec. 3.1-3.2); the curves in scene 2 are the
// explainer's numerical example with the paper's Eq. 3 (beta = 1500, K = 150,
// always-on exposure band 133-555 from the caption of Figure 2).
// Scene 4 uses exact values from Tables 4 and 6.
// Colours: orange = always-on spending & total ROI resting on the unobserved
//          response near zero; blue = dark weeks / information near zero, mROI.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '常時出稿のチャネルでは、総 ROI を決める<span class="A">支出0付近の反応</span>がデータに現れない。', en: '' },
    { ja: '観測範囲で同じように当てはまる曲線でも、支出0で分かれて総 ROI が食い違う。限界 ROI はほぼそろう。', en: '' },
    { ja: '<span class="B">年4週の出稿停止</span>を入れると露出が0近くまで下がり、曲線の立ち上がりが決まる。', en: '' },
    { ja: '同じ予算のまま総 ROI のバイアスは −9.7% から −3.6% に縮み、地域を3倍にしたのと同程度になる。', en: '' },
    { ja: '総 ROI と限界 ROI の信頼性は別々に確かめる。出稿パターンも測定の設計の一部である。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 685;

  // ---- spending series (own random draws; paper's AR(1) rules) ----
  var NW = 104;
  function series() {
    var r = H.rng(11), phi = 0.7, s2 = Math.log(1 + 0.25), v = [], x = [], k;
    function nrm() { var u = r() || 1e-9, w = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * w); }
    v[0] = nrm() * Math.sqrt(s2);
    for (k = 1; k < NW; k++) v[k] = phi * v[k - 1] + nrm() * Math.sqrt(s2 * (1 - phi * phi));
    for (k = 0; k < NW; k++) x[k] = 300 * Math.exp(v[k] - s2 / 2);
    return x;
  }
  function blackout(x, starts) {
    var y = x.slice();
    starts.forEach(function (s) {
      var removed = 0, k, idx = [], tot = 0;
      for (k = s; k < s + 4; k++) { removed += y[k]; y[k] = 0; }
      for (k = s - 4; k < s; k++) idx.push(k);
      for (k = s + 4; k < s + 8; k++) idx.push(k);
      idx.forEach(function (i) { tot += y[i]; });
      idx.forEach(function (i) { y[i] += removed * y[i] / tot; });
    });
    return y;
  }
  function adstock(x) {
    var a = 0.3, L = 8, w = [], sw = 0, k, l, out = [], pre = (x[0] + x[1] + x[2] + x[3]) / 4;
    for (l = 0; l < L; l++) { w[l] = Math.pow(a, l); sw += w[l]; }
    for (k = 0; k < x.length; k++) {
      var s = 0;
      for (l = 0; l < L; l++) s += w[l] / sw * (k - l >= 0 ? x[k - l] : pre);
      out.push(s);
    }
    return out;
  }

  // ---- response curves (paper's Eq. 3) and least-squares fit over the band ----
  var LN3 = Math.log(3), BT = 1500, KT = 150, LO = 133, HI = 555;
  function f(x, K) { return Math.tanh(LN3 * x / (2 * K)); }
  function df(x, K) { var th = Math.tanh(LN3 * x / (2 * K)); return LN3 / (2 * K) * (1 - th * th); }
  function fit(K) {
    var n = 120, sx = 0, sy = 0, sxx = 0, sxy = 0, i, x, u, y;
    for (i = 0; i < n; i++) {
      x = LO + (HI - LO) * i / (n - 1); u = f(x, K); y = BT * f(x, KT);
      sx += u; sy += y; sxx += u * u; sxy += u * y;
    }
    var b = (n * sxy - sx * sy) / (n * sxx - sx * sx);
    return { b: b, d: (sy - b * sx) / n };
  }

  function barChart(g, x, color, dark, y0, h, ymax) {
    var X0 = 70, X1 = 620, bw = (X1 - X0) / NW, bars = [];
    if (dark) dark.forEach(function (p) {
      el('rect', { x: X0 + p * bw, y: y0, width: 4 * bw, height: h, fill: C.bsoft }, g);
    });
    for (var k = 0; k < NW; k++) {
      var hh = Math.min(x[k], ymax) / ymax * h;
      bars.push(el('rect', { x: X0 + k * bw + 0.6, y: y0 + h - hh, width: bw - 1.2, height: hh, fill: color, opacity: 0.35 }, g));
    }
    var a = adstock(x), pts = [];
    for (k = 0; k < NW; k++) pts.push((X0 + (k + 0.5) * bw).toFixed(1) + ',' + (y0 + h - Math.min(a[k], ymax) / ymax * h).toFixed(1));
    var line = el('polyline', { points: pts.join(' '), fill: 'none', stroke: color, 'stroke-width': 2.4 }, g);
    el('line', { x1: X0, x2: X1, y1: y0 + h, y2: y0 + h, stroke: C.ink, 'stroke-width': 1.3 }, g);
    return { bars: bars, line: line, a: a, X0: X0, bw: bw };
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    var xa = series(), xb = blackout(xa, [37, 71]);

    // ===== scene 1: always-on spending never reaches zero exposure =====
    var g1 = S.g[0];
    T(g1, 70, 96, '常時出稿（1地域・1チャネル、104週）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.c1 = barChart(g1, xa, C.a, null, 130, 250, 800);
    var amin = Math.min.apply(null, S.c1.a);
    S.gap1 = el('g', {}, g1);
    var yMin = 130 + 250 - amin / 800 * 250;
    el('rect', { x: 70, y: yMin, width: 550, height: 380 - yMin, fill: C.a, opacity: 0.12 }, S.gap1);
    el('line', { x1: 70, x2: 620, y1: yMin, y2: yMin, stroke: C.a, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' }, S.gap1);
    T(S.gap1, 345, yMin + 24, '露出がここより下がらない：支出0付近の反応は観測されない', { 'font-size': 14.5, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(g1, 70, 410, '棒：週の支出　線：持ち越しを入れた露出（減衰率 0.3、8週）', { 'font-size': 14, fill: C.muted });
    S.p1 = TZ.panel(g1, PX, 140, '観測できる範囲', C.a, [
      ['参照設計の常時出稿の露出は', 15],
      ['5〜95%点で 133〜555', 15, C.ink, 650],
      null,
      ['総 ROI は「支出0との差」', 15, C.muted],
      ['なので範囲の外を推定する', 15, C.muted]
    ]);
    TZ.note(g1, '模式図（露出の範囲は論文の Figure 2 の説明から）');

    // ===== scene 2: two curves fit the band alike but split at zero =====
    var g2 = S.g[1];
    T(g2, 70, 88, '観測範囲で同じように当てはまる2本の曲線', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var P = { x0: 100, x1: 610, y0: 460, y1: 120, xmax: 700, ymin: -250, ymax: 2100 };
    S.P = P;
    function px(x) { return P.x0 + x / P.xmax * (P.x1 - P.x0); }
    function py(y) { return P.y0 - (y - P.ymin) / (P.ymax - P.ymin) * (P.y0 - P.y1); }
    S.px = px; S.py = py;
    el('rect', { x: px(LO), y: P.y1, width: px(HI) - px(LO), height: P.y0 - P.y1, fill: '#EEF0F3' }, g2);
    T(g2, (px(LO) + px(HI)) / 2, P.y0 - 12, '観測される露出（133〜555）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    el('line', { x1: P.x0, x2: P.x1, y1: py(0), y2: py(0), stroke: C.ink, 'stroke-width': 1.3 }, g2);
    el('line', { x1: P.x0, x2: P.x0, y1: P.y1, y2: P.y0, stroke: C.ink, 'stroke-width': 1.3 }, g2);
    T(g2, P.x0 - 8, py(0) + 5, '0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g2, (P.x0 + P.x1) / 2, P.y0 + 26, '露出', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    var tp = [];
    for (var k = 0; k <= 100; k++) { var xx = P.xmax * k / 100; tp.push(px(xx).toFixed(1) + ',' + py(BT * f(xx, KT)).toFixed(1)); }
    el('polyline', { points: tp.join(' '), fill: 'none', stroke: C.ink, 'stroke-width': 2.6 }, g2);
    T(g2, px(690), py(BT * f(690, KT)) + 26, '真の曲線（K=150）', { 'font-size': 14, 'font-weight': 650, fill: C.ink, 'text-anchor': 'end' });
    S.alt2 = el('polyline', { points: '', fill: 'none', stroke: C.a, 'stroke-width': 2.6, 'stroke-dasharray': '8 5' }, g2);
    S.altLab2 = T(g2, px(690), 0, '', { 'font-size': 14, 'font-weight': 650, fill: C.a, 'text-anchor': 'end' });
    S.gapL2 = el('line', { x1: px(0) + 5, x2: px(0) + 5, y1: py(0), y2: py(0), stroke: C.a, 'stroke-width': 4 }, g2);
    S.gapT2 = el('g', {}, g2);
    S.gapTt = el('text', { x: px(0) + 16, y: 0, 'font-size': 14.5, 'font-weight': 650, fill: C.a }, S.gapT2);
    S.p2 = el('g', {}, g2);
    T(S.p2, PX, 140, '支出300での真値との比', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    S.k2 = el('text', { x: PX, y: 184, 'font-size': 15, fill: C.muted }, S.p2);
    S.r2 = el('text', { x: PX, y: 228, 'font-size': 17, 'font-weight': 650, fill: C.a }, S.p2);
    S.m2 = el('text', { x: PX, y: 262, 'font-size': 17, 'font-weight': 650, fill: C.b }, S.p2);
    T(S.p2, PX, 314, '差はベースラインに', { 'font-size': 15, fill: C.muted });
    T(S.p2, PX, 340, '吸収される', { 'font-size': 15, fill: C.muted });
    TZ.note(g2, '模式図（論文の式3による解説者の数値例）');

    // ===== scene 3: four-week blackout brings exposure near zero =====
    var g3 = S.g[2];
    T(g3, 70, 96, '年4週の停止（同じ予算を前後4週ずつに配り直す）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.c3 = barChart(g3, xb, C.b, [37, 71], 130, 250, 800);
    S.ann3 = el('g', {}, g3);
    [37, 71].forEach(function (p) {
      var cx = S.c3.X0 + (p + 2) * S.c3.bw;
      el('circle', { cx: cx, cy: 380 - Math.min.apply(null, S.c3.a.slice(p, p + 4)) / 800 * 250, r: 7, fill: 'none', stroke: C.b, 'stroke-width': 2.2 }, S.ann3);
    });
    T(S.ann3, 345, 160, '停止の週に露出が0近くまで下がる', { 'font-size': 14.5, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(g3, 70, 410, '網かけ：停止の4週（全地域で同じ週）', { 'font-size': 14, fill: C.muted });
    S.p3 = TZ.panel(g3, PX, 140, '支出0付近の情報', C.b, [
      ['停止週は全体の約7.7%', 15],
      ['（2週出稿・2週停止は50%）', 15, C.muted],
      null,
      ['地域・チャネルごとの', 15],
      ['支出の合計は変えない', 15]
    ]);
    TZ.note(g3, '模式図（手順は論文の 3.2 節）');

    // ===== scene 4: real numbers (Tables 4 and 6) =====
    var g4 = S.g[3];
    T(g4, 70, 84, '総 ROI の平均相対バイアス（各100データセット）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var rows = [
      ['常時出稿・10地域・104週', -9.7, C.a, 1],
      ['常時出稿・30地域・104週', -3.2, C.a, 0.55],
      ['年4週の停止・10地域・104週', -3.6, C.b, 1],
      ['2週出稿・2週停止・10地域・104週', -2.6, C.b, 1]
    ];
    var Z = 600, SC = 36;
    el('line', { x1: Z, x2: Z, y1: 104, y2: 440, stroke: C.ink, 'stroke-width': 1.4 }, g4);
    [0, -5, -10].forEach(function (v) {
      el('line', { x1: Z + v * SC, x2: Z + v * SC, y1: 104, y2: 440, stroke: C.hair, 'stroke-width': 1 }, g4);
      T(g4, Z + v * SC, 462, (v === 0 ? '0' : '−' + (-v)) + '%', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    S.b4 = [];
    rows.forEach(function (rw, i) {
      var y = 112 + i * 82;
      T(g4, 70, y + 18, rw[0], { 'font-size': 15, 'font-weight': 600, fill: C.ink });
      var rect = el('rect', { x: Z, y: y + 30, width: 0, height: 28, rx: 4, fill: rw[2], opacity: rw[3] }, g4);
      var lab = T(g4, Z + 10, y + 50, '−' + (-rw[1]).toFixed(1) + '%', { 'font-size': 15.5, 'font-weight': 650, fill: rw[2] });
      S.b4.push({ rect: rect, lab: lab, w: -rw[1] * SC, t0: 24.6 + i * 0.6 });
    });
    S.p4 = TZ.panel(g4, PX, 122, '代償：真の ROI', C.ink, [
      ['常時出稿　3.71', 15.5, C.a, 650],
      ['年4週の停止　3.57（−3.8%）', 15.5, C.b, 650],
      ['パルス　3.09（−16.7%）', 15.5, C.b, 650],
      null,
      ['限界 ROI のバイアスは', 15, C.muted],
      ['3つとも約2%以内', 15, C.muted]
    ]);
    TZ.note(g4, '論文の Table 4・6 の値');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['常時出稿 → 年4週の停止', '総 ROI バイアス −9.7% → −3.6%'], ['常時出稿の限界 ROI', 'バイアス −2.0%']],
      venue: 'ARXIV · 2612.22312 (2026)',
      title: ['Spending patterns, panel size, and ROI recovery', 'in Bayesian marketing mix models:', 'A simulation study'],
      tsize: 24,
      lh: 33,
      sub: 'ベイズ MMM における出稿パターン、パネルの大きさと ROI の回復',
      authors: ['Adrian Quintero, Emmanuel Lesaffre'],
      url: 'arxiv.org/abs/2612.22312'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);

    // Scene 1: bars grow in, then the unobserved band
    var n1 = Math.round(NW * seg(t, 0.3, 3.0));
    S.c1.bars.forEach(function (b, k) { b.setAttribute('opacity', k < n1 ? 0.35 : 0); });
    S.c1.line.setAttribute('opacity', seg(t, 2.6, 3.4));
    S.gap1.setAttribute('opacity', seg(t, 3.6, 4.3));
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.0));

    // Scene 2: K' sweeps from 150 to 300, curve refitted every frame
    var K = 150 + 150 * seg(t, 9.0, 12.5), r = fit(K), P = S.P, pts = [];
    for (var k = 0; k <= 100; k++) { var x = P.xmax * k / 100; pts.push(S.px(x).toFixed(1) + ',' + S.py(r.b * f(x, K) + r.d).toFixed(1)); }
    S.alt2.setAttribute('points', pts.join(' '));
    S.alt2.setAttribute('opacity', seg(t, 8.6, 9.2));
    S.altLab2.setAttribute('transform', 'translate(0,' + (S.py(r.b * f(690, K) + r.d) - 12) + ')');
    S.altLab2.querySelector('text').textContent = '当てはめた曲線（K′=' + Math.round(K) + '）';
    S.altLab2.setAttribute('opacity', seg(t, 9.0, 9.6));
    S.gapL2.setAttribute('y2', S.py(r.d));
    S.gapL2.setAttribute('opacity', seg(t, 10.0, 10.6));
    S.gapTt.setAttribute('y', (S.py(r.d) + S.py(0)) / 2 + 5);
    S.gapTt.textContent = '支出0での差 δ = +' + Math.round(Math.max(r.d, 0));
    S.gapT2.setAttribute('opacity', seg(t, 10.0, 10.6));
    var roi = r.b * f(300, K) / (BT * f(300, KT)), mroi = r.b * df(300, K) / (BT * df(300, KT));
    S.k2.textContent = 'K′ = ' + Math.round(K) + '（真値 150）';
    S.r2.textContent = '総 ROI　' + roi.toFixed(2) + ' 倍';
    S.m2.textContent = '限界 ROI　' + mroi.toFixed(2) + ' 倍';
    S.p2.setAttribute('opacity', seg(t, 9.4, 10.0));

    // Scene 3
    var n3 = Math.round(NW * seg(t, 16.3, 18.8));
    S.c3.bars.forEach(function (b, k) { b.setAttribute('opacity', k < n3 ? 0.35 : 0); });
    S.c3.line.setAttribute('opacity', seg(t, 18.4, 19.2));
    S.ann3.setAttribute('opacity', seg(t, 19.4, 20.0));
    S.p3.setAttribute('opacity', seg(t, 20.2, 20.8));

    // Scene 4: bars grow leftwards from zero
    S.b4.forEach(function (b) {
      var k = H.ease(seg(t, b.t0, b.t0 + 0.7));
      b.rect.setAttribute('x', 600 - b.w * k);
      b.rect.setAttribute('width', b.w * k);
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.p4.setAttribute('opacity', seg(t, 27.2, 27.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
