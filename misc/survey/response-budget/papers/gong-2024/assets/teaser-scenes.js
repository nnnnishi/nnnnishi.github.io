// ---- shared helpers for the response-budget explainer teasers ----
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
    T(g, 480, y + 4, o.sub, { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 50 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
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
  return { T: T, panel: panel, title: title, note: note, fades: fades };
})();
// =====================================================================
// teaser-scenes.js — C. Gong et al., CausalMMM: Learning Causal Structure for
// Marketing Mix Modeling (WSDM 2024 / arXiv 2406.16728). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses Simulation 2 AUROC
// from Table 3 and AirMMM 7-day GMV MSE from Table 7.
// Colours: orange = existing MMM assumptions (independent channels / fixed graph);
//          blue   = CausalMMM (shop-specific causal structure + carryover & saturation).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '従来の回帰型 MMM は、<span class="A">広告チャネルが独立に GMV へ効く</span>と仮定する。', en: '' },
    { ja: '実際にはチャネル間に波及があり、しかも<span class="A">因果構造は店舗ごとに異なる</span>。', en: '' },
    { ja: '<span class="B">CausalMMM</span> は店舗別の因果グラフを推定し、持ち越しと S 字飽和で予測する。', en: '' },
    { ja: '合成データの構造復元でも実データの 7 日先予測でも、比較法を上回った。', en: '' },
    { ja: '店舗ごとの因果構造と反応パターンを同時に学ぶニューラル MMM。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 685;

  function drawNode(g, x, y, r, label, fill, stroke, textFill) {
    var ng = el('g', {}, g);
    el('circle', { cx: x, cy: y, r: r, fill: fill, stroke: stroke, 'stroke-width': 2.2 }, ng);
    T(ng, x, y + 6, label, { 'font-size': 15, 'font-weight': 600, fill: textFill || C.ink, 'text-anchor': 'middle' });
    return ng;
  }

  function drawArrow(g, x1, y1, x2, y2, color, markerId, dash) {
    var attrs = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, 'stroke-width': 2.5, 'marker-end': 'url(#' + markerId + ')' };
    if (dash) attrs['stroke-dasharray'] = dash;
    return el('line', attrs, g);
  }

  function build(svg) {
    var S = {};
    var defs = el('defs', {}, svg);
    [['ma', C.a], ['mb', C.b], ['mk', C.muted]].forEach(function (m) {
      var mk = el('marker', { id: m[0], viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' }, defs);
      el('path', { d: 'M 0 1 L 10 5 L 0 9 z', fill: m[1] }, mk);
    });

    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: traditional MMM assumes independent channels =====
    var g1 = S.g[0];
    T(g1, 80, 96, '従来の回帰型 MMM の暗黙の仮定', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var ch1 = [['ブランド広告', 165], ['フィード広告', 265], ['検索広告', 365], ['ライブ広告', 465]];
    S.c1 = [];
    S.a1 = [];
    ch1.forEach(function (c) {
      var box = el('g', {}, g1);
      el('rect', { x: 90, y: c[1] - 24, width: 150, height: 48, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, box);
      T(box, 165, c[1] + 6, c[0], { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      S.c1.push(box);
      S.a1.push(drawArrow(g1, 244, c[1], 455, 315, C.a, 'ma'));
    });
    S.gmv1 = drawNode(g1, 515, 315, 48, 'GMV', C.a, C.a, '#fff');
    S.x1 = el('g', {}, g1);
    el('line', { x1: 165, y1: 194, x2: 165, y2: 236, stroke: C.muted, 'stroke-width': 1.8, 'stroke-dasharray': '4 4' }, S.x1);
    el('line', { x1: 165, y1: 294, x2: 165, y2: 336, stroke: C.muted, 'stroke-width': 1.8, 'stroke-dasharray': '4 4' }, S.x1);
    T(S.x1, 165, 514, '※ チャネル間の影響（点線）は無視', { 'font-size': 14, fill: C.a, 'font-weight': 600, 'text-anchor': 'middle' });

    S.p1 = TZ.panel(g1, PX, 140, '回帰型 MMM の限界', C.a, [
      ['各チャネルが独立に', 15],
      ['GMV へ直接効くと仮定', 15],
      null,
      ['認知から検索への波及など', 15, C.muted],
      ['チャネル間の因果を落とす', 15, C.muted]
    ]);
    TZ.note(g1, '模式図');

    // ===== scene 2: causal heterogeneity across shops =====
    var g2 = S.g[1];
    T(g2, 80, 96, '店舗の属性ごとに異なる因果構造', { 'font-size': 16, 'font-weight': 600, fill: C.ink });

    // Shop A: Beauty shop (Brand -> PV -> Search -> GMV)
    S.shopA = el('g', {}, g2);
    el('rect', { x: 74, y: 118, width: 264, height: 366, rx: 14, fill: '#F2F4F7', stroke: C.hair, 'stroke-width': 1.5 }, S.shopA);
    T(S.shopA, 206, 148, '美容店舗の例', { 'font-size': 16, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    drawNode(S.shopA, 140, 210, 36, 'ブランド', '#FCEBDF', C.a, C.ink);
    drawNode(S.shopA, 274, 210, 34, 'PV', '#fff', C.ink, C.ink);
    drawNode(S.shopA, 140, 330, 34, '検索', '#FCEBDF', C.a, C.ink);
    drawNode(S.shopA, 274, 396, 32, 'GMV', C.a, C.a, '#fff');
    drawArrow(S.shopA, 178, 210, 236, 210, C.a, 'ma');
    drawArrow(S.shopA, 250, 238, 168, 304, C.a, 'ma');
    drawArrow(S.shopA, 174, 344, 240, 380, C.a, 'ma');
    drawArrow(S.shopA, 274, 246, 274, 360, C.a, 'ma');
    T(S.shopA, 206, 466, 'ブランド → PV が効く', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    // Shop B: Menswear shop (different graph)
    S.shopB = el('g', {}, g2);
    el('rect', { x: 364, y: 118, width: 264, height: 366, rx: 14, fill: '#F2F4F7', stroke: C.hair, 'stroke-width': 1.5 }, S.shopB);
    T(S.shopB, 496, 148, '紳士服店舗の例', { 'font-size': 16, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    drawNode(S.shopB, 430, 210, 36, 'ブランド', '#fff', C.muted, C.muted);
    drawNode(S.shopB, 564, 210, 34, 'PV', '#fff', C.ink, C.ink);
    drawNode(S.shopB, 430, 330, 34, '検索', '#FCEBDF', C.a, C.ink);
    drawNode(S.shopB, 564, 396, 32, 'GMV', C.a, C.a, '#fff');
    drawArrow(S.shopB, 464, 344, 530, 380, C.a, 'ma');
    drawArrow(S.shopB, 456, 306, 538, 236, C.a, 'ma');
    drawArrow(S.shopB, 564, 246, 564, 360, C.a, 'ma');
    T(S.shopB, 496, 466, '固定グラフでは合わない', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    S.p2 = TZ.panel(g2, PX, 140, '因果構造の異質性', C.a, [
      ['既存の因果 MMM は', 15],
      ['人手で固定した 1 つの', 15],
      ['グラフを全店舗に適用', 15],
      null,
      ['店舗ごとに異なる構造を', 15, C.muted],
      ['データから見つける必要', 15, C.muted]
    ]);
    TZ.note(g2, '模式図');

    // ===== scene 3: CausalMMM architecture =====
    var g3 = S.g[2];
    T(g3, 80, 92, 'CausalMMM：因果グラフの推定と反応パターンを同時学習', { 'font-size': 16, 'font-weight': 600, fill: C.ink });

    // Step 1: Encoder
    S.e3 = el('g', {}, g3);
    el('rect', { x: 80, y: 126, width: 220, height: 154, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.e3);
    T(S.e3, 190, 156, '因果関係エンコーダ', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.e3, 190, 186, '完全グラフから GNN で集約', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(S.e3, 190, 212, 'Gumbel-Softmax で', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(S.e3, 190, 236, '辺 z_ij をサンプリング', { 'font-size': 14, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    T(S.e3, 190, 264, '→ 店舗別の因果構造 z', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    // Step 2: Temporal module
    S.t3 = el('g', {}, g3);
    drawArrow(S.t3, 304, 204, 356, 204, C.b, 'mb');
    el('rect', { x: 362, y: 126, width: 256, height: 154, rx: 12, fill: '#fff', stroke: C.b, 'stroke-width': 2 }, S.t3);
    T(S.t3, 490, 156, '時間反応モジュール', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.t3, 490, 188, 'z_ij 重み付きメッセージ集約', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(S.t3, 490, 216, '+ RNN で過去の履歴を保持', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(S.t3, 490, 250, '持ち越し効果（時間遅れ・減衰）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    // Step 3: Saturation module with animated S-curve
    S.s3 = el('g', {}, g3);
    drawArrow(S.s3, 490, 284, 490, 326, C.b, 'mb');
    el('rect', { x: 80, y: 332, width: 538, height: 152, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.s3);
    T(S.s3, 102, 366, '飽和反応モジュール（S 字変換）', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(S.s3, 102, 398, '文脈変数 C（店舗種別・景気・イベント）', { 'font-size': 14, fill: C.ink });
    T(S.s3, 102, 424, 'から α = f_α(C), γ = f_γ(C) を出力', { 'font-size': 14, fill: C.ink });
    T(S.s3, 102, 456, '→ 市場条件に応じた飽和曲線で予測', { 'font-size': 14, fill: C.muted });

    // Small S-curve plot inside Saturation box
    var cx0 = 424, cx1 = 594, cy0 = 456, cy1 = 356;
    el('line', { x1: cx0, x2: cx1, y1: cy0, y2: cy0, stroke: C.ink, 'stroke-width': 1.2 }, S.s3);
    el('line', { x1: cx0, x2: cx0, y1: cy1, y2: cy0, stroke: C.ink, 'stroke-width': 1.2 }, S.s3);
    S.curve3 = el('polyline', { points: '', fill: 'none', stroke: C.b, 'stroke-width': 3.2 }, S.s3);
    T(S.s3, cx1, cy0 + 18, '時間効果', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    S.p3 = TZ.panel(g3, PX, 140, '同時学習の利点', C.b, [
      ['z_ij = 0 ならデコーダは', 15],
      ['変数 i に依存しない', 15],
      ['（グレンジャー因果と整合）', 14, C.muted],
      null,
      ['計算量は O(WT) で', 15],
      ['店舗数に比例して拡張', 15]
    ]);
    TZ.note(g3, '模式図');

    // ===== scene 4: real results (Table 3 Simulation 2 AUROC + Table 7 AirMMM MSE) =====
    var g4 = S.g[3];
    T(g4, 70, 82, '合成データ（Simulation 2）での因果構造復元の AUROC（論文の Table 3）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var rows = [
      ['Linear Granger', 0.661, false],
      ['NGC', 0.639, false],
      ['GVAR', 0.859, false],
      ['InGRA', 0.854, false],
      ['CausalMMM', 0.903, true]
    ];
    var bx = 215, bs = 400; // 0.0 -> 1.0 maps to 0..400px (215..615)
    [0.0, 0.25, 0.5, 0.75, 1.0].forEach(function (v) {
      el('line', { x1: bx + v * bs, x2: bx + v * bs, y1: 112, y2: 432, stroke: C.hair, 'stroke-width': 1 }, g4);
      el('text', { x: bx + v * bs, y: 456, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g4).textContent = v.toFixed(2);
    });
    el('line', { x1: bx, x2: bx, y1: 112, y2: 432, stroke: C.ink, 'stroke-width': 1.4 }, g4);
    S.b4 = [];
    rows.forEach(function (rw, i) {
      var y = 132 + i * 60;
      var col = rw[2] ? C.b : C.a;
      T(g4, bx - 14, y + 24, rw[0], { 'font-size': 15, 'font-weight': rw[2] ? 650 : 400, fill: rw[2] ? C.b : C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: bx, y: y + 4, width: 0, height: 30, rx: 4, fill: col }, g4);
      var lab = T(g4, bx, y + 25, rw[1].toFixed(3), { 'font-size': 15, 'font-weight': 650, fill: col });
      S.b4.push({ rect: rect, lab: lab, w: rw[1] * bs, t0: 24.6 + i * 0.5 });
    });

    S.p4 = TZ.panel(g4, PX, 128, 'AirMMM 7日先 MSE', C.ink, [
      ['論文の Table 7（低いほど良）', 14, C.muted],
      null,
      ['CausalMMM：1.80（最小）', 16, C.b, 650],
      ['GVAR：1.91', 15, C.ink],
      ['BTVC：2.07', 15, C.ink],
      ['LSTM：3.31', 15, C.ink],
      null,
      ['Sim 1 AUROC も 0.935 で最高', 14, C.muted]
    ]);
    TZ.note(g4, '論文の Table 3・Table 7 の値から作図');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['因果構造 AUROC（Sim 1/2）', '0.935 / 0.903'], ['AirMMM 7日先 MSE', '1.80（最小）']],
      venue: 'WSDM 2024 · ARXIV 2406.16728',
      title: ['CausalMMM: Learning Causal Structure', 'for Marketing Mix Modeling'],
      tsize: 28,
      sub: 'マーケティング・ミックス・モデルのための因果構造の学習',
      authors: ['C. Gong, D. Yao, L. Zhang, S. Chen, W. Li, Y. Su, J. Bi'],
      url: 'doi.org/10.1145/3616855.3635766'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);

    // Scene 1
    S.c1.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 0.4 + i * 0.35, 0.9 + i * 0.35)); });
    S.a1.forEach(function (a, i) { a.setAttribute('opacity', seg(t, 1.8 + i * 0.3, 2.3 + i * 0.3)); });
    S.gmv1.setAttribute('opacity', seg(t, 1.2, 1.8));
    S.x1.setAttribute('opacity', seg(t, 3.6, 4.2));
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.4));

    // Scene 2
    S.shopA.setAttribute('opacity', seg(t, 8.5, 9.3));
    S.shopB.setAttribute('opacity', seg(t, 10.2, 11.0));
    S.p2.setAttribute('opacity', seg(t, 11.4, 12.0));

    // Scene 3
    S.e3.setAttribute('opacity', seg(t, 16.5, 17.2));
    S.t3.setAttribute('opacity', seg(t, 17.8, 18.5));
    S.s3.setAttribute('opacity', seg(t, 19.0, 19.7));
    S.p3.setAttribute('opacity', seg(t, 19.8, 20.4));
    // Animate S-curve shape smoothly with context parameter alpha in [1.4, 3.2]
    var phase = seg(t, 19.2, 23.2);
    var alpha = 1.4 + 1.8 * Math.sin(phase * Math.PI);
    var gamma = 0.25;
    var pts = [];
    for (var k = 0; k <= 40; k++) {
      var u = k / 40;
      var yv = (u === 0) ? 0 : Math.pow(u, alpha) / (Math.pow(u, alpha) + gamma);
      pts.push((424 + u * 170).toFixed(1) + ',' + (456 - yv * 94).toFixed(1));
    }
    S.curve3.setAttribute('points', pts.join(' '));

    // Scene 4
    S.b4.forEach(function (b) {
      var k = H.ease(seg(t, b.t0, b.t0 + 0.65));
      b.rect.setAttribute('width', b.w * k);
      b.lab.setAttribute('transform', 'translate(' + (b.w * k + 8) + ',0)');
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.4, b.t0 + 0.8));
    });
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
