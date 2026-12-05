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
      el('text', { x: 480, y: 220 + i * 40, 'font-size': o.tsize || 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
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
// teaser-scenes.js — Jin, Wang, Sun, Chan & Koehler (Google, 2017).
// Bayesian Methods for Media Mix Modeling with Carryover and Shape Effects.
// Unofficial explainer. Scenes 1-3 are schematics (模式図); Scene 4 uses Table 4 (500 sims, x = 0.5).
// Colours: orange = small-sample bias / linear baseline / zero-spend counterfactual;
//          blue   = Bayesian carryover + Hill shape model / large-sample accuracy.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '従来の<span class="A">線形 MMM</span> では出稿後の持ち越し効果と高出稿時の飽和を捉えられない。', en: '' },
    { ja: '<span class="B">adstock 変換と Hill 関数</span>の2段階で、時間遅れと収穫逓減をベイズモデルに組み込む。', en: '' },
    { ja: '変更期間だけでなく<span class="B">事後の持ち越し期間</span>の予測売上差も含めて ROAS を算出する。', en: '' },
    { ja: '500回のシミュレーションでは<span class="A">2年データ</span>で反応曲線が大きく過小推定され、<span class="B">60年データ</span>で偏りが縮んだ。', en: '' },
    { ja: '少ない標本では事前分布が推定を支配し、地域データや実験による較正の必要性を示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 660;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: linear MMM misses carryover & saturation =====
    var g1 = S.g[0];
    var X0 = 90, X1 = 590, Y0 = 400, Y1 = 120;
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: X0, x2: X0, y1: Y0, y2: Y1, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, X1, Y0 + 28, '広告出稿額 x', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g1, X0 - 8, Y1 - 16, '売上への効果', { 'font-size': 15, fill: C.muted });
    S.lin1 = el('line', { x1: X0, y1: Y0, x2: X0, y2: Y0, stroke: C.a, 'stroke-width': 3.5, 'stroke-dasharray': '8 6' }, g1);
    S.sat1 = el('path', { d: 'M90,400 C170,396 240,260 350,190 C440,144 520,138 585,135', fill: 'none', stroke: C.b, 'stroke-width': 4, 'stroke-dasharray': 900, 'stroke-dashoffset': 900 }, g1);
    S.lbLin = T(g1, 560, 102, '線形モデルの仮定', { 'font-size': 15, fill: C.a, 'font-weight': 600, 'text-anchor': 'end' });
    S.lbSat = T(g1, 560, 172, '実際の反応（飽和・遅延）', { 'font-size': 15, fill: C.b, 'font-weight': 600, 'text-anchor': 'end' });
    S.p1 = TZ.panel(g1, PX, 155, '線形 MMM の限界', C.a, [
      ['高出稿でも直線的に', 15],
      ['増え続けると仮定する', 15],
      null,
      ['翌週以降に残る', 15, C.b, 600],
      ['持ち越し効果も無視', 15, C.b, 600],
      null,
      ['全国週次データだけでは', 15, C.muted],
      ['標本が少なく不安定', 15, C.muted]
    ]);
    TZ.note(g1, '模式図');

    // ===== scene 2: 2-stage transformation (adstock -> Hill) =====
    var g2 = S.g[1];
    // Top: Adstock weights
    T(g2, 70, 88, '① 持ち越し：adstock 変換（最大 L = 13 週）', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    el('line', { x1: 80, x2: 580, y1: 235, y2: 235, stroke: C.ink, 'stroke-width': 1.4 }, g2);
    el('line', { x1: 80, x2: 80, y1: 235, y2: 112, stroke: C.ink, 'stroke-width': 1.4 }, g2);
    T(g2, 580, 258, '経過週数 l', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.geo2 = el('path', { d: 'M86,120 Q180,175 290,210 T570,233', fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '7 5', opacity: 0 }, g2);
    S.del2 = el('path', { d: 'M86,230 Q165,222 220,150 Q255,108 290,150 Q350,225 570,234', fill: 'none', stroke: C.b, 'stroke-width': 3.5, 'stroke-dasharray': 800, 'stroke-dashoffset': 800 }, g2);
    T(g2, 175, 134, '幾何減衰', { 'font-size': 14, fill: C.a, 'font-weight': 600 });
    T(g2, 305, 128, '遅延 adstock（ピーク θ）', { 'font-size': 14, fill: C.b, 'font-weight': 600 });

    // Bottom: Hill curves
    T(g2, 70, 305, '② 飽和：β · Hill 変換（半飽和点 K、傾き S）', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    el('line', { x1: 80, x2: 580, y1: 455, y2: 455, stroke: C.ink, 'stroke-width': 1.4 }, g2);
    el('line', { x1: 80, x2: 80, y1: 455, y2: 330, stroke: C.ink, 'stroke-width': 1.4 }, g2);
    T(g2, 580, 478, '累積出稿 x*', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.reach2 = el('path', { d: 'M80,455 C140,370 280,350 570,342', fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '7 5', opacity: 0 }, g2);
    S.hill2 = el('path', { d: 'M80,455 C175,452 245,382 325,356 C410,336 490,334 570,333', fill: 'none', stroke: C.b, 'stroke-width': 3.5, 'stroke-dasharray': 800, 'stroke-dashoffset': 800 }, g2);
    T(g2, 165, 360, 'reach（S = 1）', { 'font-size': 14, fill: C.a, 'font-weight': 600 });
    T(g2, 420, 378, 'Hill 関数（S > 1）', { 'font-size': 14, fill: C.b, 'font-weight': 600 });

    S.p2 = TZ.panel(g2, PX, 150, 'ベイズ MMM', C.b, [
      ['yₜ = τ + Σ βₘ Hill(x*ₜ,ₘ)', 15, C.ink, 600],
      ['     + Σ γc zₜ,c + εₜ', 15, C.ink, 600],
      null,
      ['MCMC で事後サンプルを取得', 15],
      ['（C++ Gibbs / Stan HMC）', 14, C.muted],
      null,
      ['β·Hill は個別パラメータの', 15, C.a],
      ['識別性が弱い点に注意', 15, C.a]
    ]);
    TZ.note(g2, '模式図');

    // ===== scene 3: ROAS includes carryover post-change period =====
    var g3 = S.g[2];
    var A0 = 80, A1 = 600, YB = 410, N = 52, C0 = 14, C1 = 38;
    function qx(i) { return A0 + i / (N - 1) * (A1 - A0); }
    el('rect', { x: qx(C0), y: 110, width: qx(C1) - qx(C0), height: YB - 110, fill: C.bsoft }, g3);
    el('rect', { x: qx(C1), y: 110, width: qx(N - 1) - qx(C1), height: YB - 110, fill: '#FCEBDF' }, g3);
    T(g3, (qx(0) + qx(C0)) / 2, 100, '事前期間', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, (qx(C0) + qx(C1)) / 2, 100, '変更期間（t₀〜t₁）', { 'font-size': 15, fill: C.b, 'font-weight': 600, 'text-anchor': 'middle' });
    T(g3, (qx(C1) + qx(N - 1)) / 2, 100, '事後期間（L−1 週）', { 'font-size': 14, fill: C.a, 'font-weight': 600, 'text-anchor': 'middle' });
    el('line', { x1: A0, x2: A1, y1: YB, y2: YB, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, A1, YB + 26, '週', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var R = H.rng(19), dAct = '', dZero = '', dFill = '';
    var ptsA = [], ptsZ = [];
    for (var i = 0; i < N; i++) {
      var base = 240 + 26 * Math.sin(i / 4.2) + 12 * (R() - 0.5);
      var drop = 0;
      if (i >= C0 && i <= C1) drop = 72 * seg(i, C0, C0 + 4);
      else if (i > C1) drop = 72 * Math.exp(-(i - C1) / 3.8);
      ptsA.push([qx(i), base]);
      ptsZ.push([qx(i), base + drop]);
      dAct += (i ? 'L' : 'M') + qx(i).toFixed(1) + ' ' + base.toFixed(1);
      dZero += (i ? 'L' : 'M') + qx(i).toFixed(1) + ' ' + (base + drop).toFixed(1);
    }
    dFill = 'M' + ptsA[C0][0].toFixed(1) + ' ' + ptsA[C0][1].toFixed(1);
    for (var j = C0 + 1; j < N; j++) dFill += 'L' + ptsA[j][0].toFixed(1) + ' ' + ptsA[j][1].toFixed(1);
    for (var k = N - 1; k >= C0; k--) dFill += 'L' + ptsZ[k][0].toFixed(1) + ' ' + ptsZ[k][1].toFixed(1);
    dFill += 'Z';
    S.fill3 = el('path', { d: dFill, fill: C.b, opacity: 0 }, g3);
    S.la3 = el('path', { d: dAct, fill: 'none', stroke: C.b, 'stroke-width': 3.5, 'stroke-dasharray': 1200, 'stroke-dashoffset': 1200 }, g3);
    S.lz3 = el('path', { d: dZero, fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '7 5', opacity: 0 }, g3);
    T(g3, A0 + 8, 185, '実績出稿の予測売上', { 'font-size': 14, fill: C.b, 'font-weight': 600 });
    T(g3, qx(C0) + 16, 365, '出稿を 0 にした予測売上', { 'font-size': 14, fill: C.a, 'font-weight': 600 });
    S.p3 = TZ.panel(g3, PX, 155, 'ROAS と mROAS', C.b, [
      ['出稿 0 との予測差を', 15],
      ['変更期間＋事後期間で合算', 15, C.ink, 600],
      null,
      ['事後サンプル Φⱼ ごとに計算し', 15],
      ['ROAS の事後分布を得る', 15],
      null,
      ['最適配分もサンプルごとに', 15, C.muted],
      ['解いて不確実性を確認', 15, C.muted]
    ]);
    TZ.note(g3, '模式図（論文 図3 の考え方）');

    // ===== scene 4: Table 4 relative bias magnitude (2 years vs 60 years, x = 0.5) =====
    var g4 = S.g[3];
    T(g4, 210, 108, 'β·Hill 曲線の相対バイアスの大きさ（x = 0.5、500回平均）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    el('rect', { x: 210, y: 124, width: 14, height: 14, fill: C.a }, g4);
    T(g4, 230, 136, '2年データ（過小推定）', { 'font-size': 14, fill: C.a, 'font-weight': 600 });
    el('rect', { x: 405, y: 124, width: 14, height: 14, fill: C.b }, g4);
    T(g4, 425, 136, '60年データ', { 'font-size': 14, fill: C.b, 'font-weight': 600 });
    S.b4 = TZ.pairs(g4, {
      x0: 210, x1: 560, v0: 0, v1: 45, y0: 170, rowH: 88, t0: 25.0, dt: 0.7, ticks: [0, 10, 20, 30, 40],
      fmt: function (v) { return v + '%'; },
      rows: [
        { label: '媒体 1（S=1）', a: 39.7, b: 0.2, la: '-39.7%', lb: '-0.2%' },
        { label: '媒体 2（S=2）', a: 25.6, b: 3.4, la: '-25.6%', lb: '+3.4%' },
        { label: '媒体 3（弱信号）', a: 39.0, b: 10.4, la: '-39.0%', lb: '+10.4%' }
      ]
    });
    S.p4 = TZ.panel(g4, PX, 160, '標本サイズの影響', C.ink, [
      ['2年分の全国データでは', 15],
      ['事前分布が強く効き', 15, C.a, 600],
      ['18〜40% 過小推定', 15, C.a, 600],
      null,
      ['60年分なら偏りは縮小', 15, C.b, 600],
      null,
      ['実データ（2.5年）でも', 15, C.muted],
      ['BIC は最小構成を選択', 15, C.muted]
    ]);
    TZ.note(g4, '論文 表4 の値（棒の長さは相対バイアスの絶対値）');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['2年データの偏り', '曲線が 18〜40% 過小推定'], ['実データの BIC 選択', '最小構成 Model IV']],
      venue: 'GOOGLE TECHNICAL REPORT · 2017',
      title: ['Bayesian Methods for Media Mix Modeling', 'with Carryover and Shape Effects'],
      tsize: 28,
      sub: '持ち越し効果と飽和形状を組み込んだベイズ MMM',
      authors: ['Yuxue Jin, Yueqing Wang, Yunting Sun, David Chan, Jim Koehler'],
      url: 'research.google/pubs/pub46001'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1
    var k1 = seg(t, 0.8, 2.2);
    S.lin1.setAttribute('x2', 90 + (580 - 90) * k1);
    S.lin1.setAttribute('y2', 400 + (115 - 400) * k1);
    S.lbLin.setAttribute('opacity', seg(t, 1.8, 2.4));
    S.sat1.setAttribute('stroke-dashoffset', 900 * (1 - seg(t, 2.6, 4.4)));
    S.lbSat.setAttribute('opacity', seg(t, 4.0, 4.6));
    S.p1.setAttribute('opacity', seg(t, 4.8, 5.6));
    // scene 2
    S.geo2.setAttribute('opacity', seg(t, 8.6, 9.4));
    S.del2.setAttribute('stroke-dashoffset', 800 * (1 - seg(t, 9.4, 11.2)));
    S.reach2.setAttribute('opacity', seg(t, 11.2, 12.0));
    S.hill2.setAttribute('stroke-dashoffset', 800 * (1 - seg(t, 11.8, 13.4)));
    S.p2.setAttribute('opacity', seg(t, 13.0, 13.8));
    // scene 3
    S.la3.setAttribute('stroke-dashoffset', 1200 * (1 - seg(t, 16.6, 18.8)));
    S.lz3.setAttribute('opacity', seg(t, 18.8, 19.8));
    S.fill3.setAttribute('opacity', 0.16 * seg(t, 19.6, 20.8));
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.4));
    // scene 4
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
