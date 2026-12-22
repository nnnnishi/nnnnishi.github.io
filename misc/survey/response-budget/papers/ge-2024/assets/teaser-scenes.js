// ---- shared helpers for the response-budget explainer teasers (Japanese-only pages) ----
window.TZ = (function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, attrs) { return H.t2(g, x, y, s, '', attrs || {}); }
  function panel(g, x, y, title, color, lines) {
    var p = el('g', {}, g), yy = y;
    if (title) { T(p, x, yy, title, { 'font-size': 18, 'font-weight': 650, fill: color || C.ink }); yy += 42; }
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
      el('rect', { x: cx, y: 40, width: w, height: 74, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 68, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 99, c[1], { 'font-size': 19, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 174, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 224 + i * 42, 'font-size': o.tsize || 32, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 224 + o.title.length * 42;
    T(g, 480, y + 6, o.sub, { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 54 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 64 + o.authors.length * 26 + 20, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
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
// teaser-scenes.js — Ge, Xu, Chu, Cramer, Li, Paulson, Song,
// Multi-Task Combinatorial Bandits for Budget Allocation (arXiv 2409.00561).
// Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図).
// Scene 4 uses the three headline numbers reported in the paper text
// (+18% concurrent clicks, +16% sequential clicks, -12.7% online CPC vs Hibou).
// Colours: orange = baselines & limits; blue = proposed MCMAB.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '従来の運用は<span class="A">キャンペーンごとに均等配分から独立に学習</span>するため、最適配分を決めるのに最大3週間かかる。', en: '' },
    { ja: '特徴量だけで反応を予測しても、<span class="A">同じ条件の広告ライン間にばらつき（腕間の異質性）</span>が残る。', en: '' },
    { ja: '<span class="B">MCMAB</span> は共有関数 g と腕固有の変量効果 δ を2段階のトンプソン抽出で学び、日々の配分を最適化する。', en: '' },
    { ja: 'Amazon DSP のオフライン評価で平均クリック数を約16〜18%増やし、3週間の実運用 A/B テストでクリック単価を12.7%下げた。', en: '' },
    { ja: '複数キャンペーン間の情報共有と腕の異質性のモデル化で、学習を早め累積成果を高める。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 675;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: Independent single-campaign learning (orange) =====
    var g1 = S.g[0];
    T(g1, 70, 72, '複数キャンペーンを別々に学習（Hibou・既存 CMAB）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.c1 = [0, 1, 2].map(function (i) {
      var cg = el('g', {}, g1);
      var y = 112 + i * 114;
      el('rect', { x: 70, y: y, width: 540, height: 92, rx: 12, fill: '#FFF8F5', stroke: C.a, 'stroke-width': 1.6 }, cg);
      T(cg, 92, y + 32, 'キャンペーン ' + (i + 1) + (i === 2 ? '（新設）' : ''), { 'font-size': 15, 'font-weight': 650, fill: i === 2 ? C.a : C.ink });
      T(cg, 92, y + 58, '広告ライン 1〜5 へ均等配分から開始', { 'font-size': 14, fill: C.muted });
      // 5 equal bars
      for (var k = 0; k < 5; k++) {
        el('rect', { x: 370 + k * 42, y: y + 26, width: 32, height: 42, rx: 4, fill: i === 2 ? C.a : '#E8B8A2' }, cg);
      }
      return cg;
    });
    S.x1 = el('g', {}, g1);
    T(S.x1, 340, 220, '× 情報共有なし', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    T(S.x1, 340, 334, '× 情報共有なし', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 140, '最大 3 週間', C.a, [
      ['最適配分が決まるまで', 15],
      ['非効率な配信が続く', 15],
      null,
      ['短期キャンペーンや', 15, C.muted],
      ['多数運用で影響が大きい', 15, C.muted]
    ]);
    TZ.note(g1, '模式図');

    // ===== Scene 2: Nonlinearity + Inter-arm heterogeneity (orange) =====
    var g2 = S.g[1];
    var ox = 115, oy = 425, w = 470, h = 300;
    el('line', { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: ox, y1: oy, x2: ox, y2: oy - h, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, ox + w, oy + 32, '予算の対数', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g2, ox - 10, oy - h - 14, 'クリック数の対数', { 'font-size': 15, fill: C.muted });

    // Nonlinear curve g(x, a)
    var pts = [];
    for (var j = 0; j <= 40; j++) {
      var u = j / 40;
      var v = 0.14 + 0.72 * (1 / (1 + Math.exp(-6.5 * (u - 0.45))));
      pts.push((ox + u * w).toFixed(1) + ' ' + (oy - v * h).toFixed(1));
    }
    S.g2curve = el('path', { d: 'M' + pts.join(' L'), fill: 'none', stroke: C.ink, 'stroke-width': 2.6 }, g2);
    T(g2, ox + w - 8, oy - 0.87 * h - 10, '特徴量による平均的な曲線 g(x, a)', { 'font-size': 14, 'font-weight': 600, fill: C.ink, 'text-anchor': 'end' });

    // Scattered dots around curve showing heterogeneity delta
    var rand = H.rng(2409);
    S.dots2 = [];
    for (var d = 0; d < 28; d++) {
      var du = 0.08 + 0.84 * rand();
      var dv = 0.14 + 0.72 * (1 / (1 + Math.exp(-6.5 * (du - 0.45))));
      var off = (rand() - 0.5) * 0.28;
      // Keep clean clearance around the delta callout at du ~ 0.62..0.90 above the curve
      if (du > 0.54 && du < 0.92 && off > 0.02) off = -Math.abs(off);
      var cy = oy - Math.max(0.06, Math.min(0.95, dv + off)) * h;
      S.dots2.push(el('circle', { cx: ox + du * w, cy: cy, r: 5.5, fill: C.a, opacity: 0 }, g2));
    }
    // Vertical heterogeneity arrow
    S.arr2 = el('g', {}, g2);
    var ax = ox + 0.60 * w, ay0 = oy - 0.67 * h, ay1 = oy - 0.85 * h;
    el('line', { x1: ax, y1: ay0, x2: ax, y2: ay1, stroke: C.a, 'stroke-width': 2.6 }, S.arr2);
    el('circle', { cx: ax, cy: ay1, r: 6.5, fill: C.a }, S.arr2);
    T(S.arr2, ax - 14, (ay0 + ay1) / 2 + 4, '腕固有の差 δ', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'end' });

    S.p2 = TZ.panel(g2, PX, 140, '腕間の異質性', C.a, [
      ['同じ特徴量・同じ予算でも', 15],
      ['広告ラインごとに差が出る', 15],
      null,
      ['・対数線形の仮定も外れやすい', 14, C.muted],
      ['・特徴量だけでは偏りが残る', 14, C.muted]
    ]);
    TZ.note(g2, '模式図（論文 Figure 1 の傾向）');

    // ===== Scene 3: MCMAB 2-step TS + MCKP (blue) =====
    var g3 = S.g[2];
    T(g3, 70, 68, '提案手法 MCMAB：階層ベイズ × 2段階トンプソン抽出', { 'font-size': 17, 'font-weight': 650, fill: C.b });

    // Step 1 box: shared g
    S.s3a = el('g', {}, g3);
    el('rect', { x: 70, y: 102, width: 530, height: 84, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, S.s3a);
    T(S.s3a, 92, 134, '① 共有モデル g を事後分布 P(g | H) から抽出', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(S.s3a, 92, 164, '全キャンペーンの履歴と特徴量（LR / GP / NN）から事前分布を作成', { 'font-size': 14, fill: C.ink });

    // Arrow 1 -> 2
    S.s3b = el('g', {}, g3);
    el('line', { x1: 335, y1: 186, x2: 335, y2: 218, stroke: C.b, 'stroke-width': 2.2 }, S.s3b);
    el('polygon', { points: '328,214 342,214 335,226', fill: C.b }, S.s3b);
    el('rect', { x: 70, y: 228, width: 530, height: 86, rx: 12, fill: '#FFFFFF', stroke: C.b, 'stroke-width': 1.8 }, S.s3b);
    T(S.s3b, 92, 260, '② 期待報酬 θ_m を P(θ_m | g, H) から抽出', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(S.s3b, 92, 290, '抽出した g に各腕の観測と変量効果 δ を統合して探索', { 'font-size': 14, fill: C.ink });

    // Arrow 2 -> 3
    S.s3c = el('g', {}, g3);
    el('line', { x1: 335, y1: 314, x2: 335, y2: 346, stroke: C.b, 'stroke-width': 2.2 }, S.s3c);
    el('polygon', { points: '328,342 342,342 335,354', fill: C.b }, S.s3c);
    el('rect', { x: 70, y: 356, width: 530, height: 96, rx: 12, fill: '#FFFFFF', stroke: C.ink, 'stroke-width': 1.6 }, S.s3c);
    T(S.s3c, 92, 388, '③ 多肢選択ナップサック問題（MCKP）を動的計画法で解く', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    T(S.s3c, 92, 418, '各広告ラインに離散化した予算割合（0, 1/N, …, 1）を1つ配分', { 'font-size': 14, fill: C.muted });

    S.p3 = TZ.panel(g3, PX, 140, '2段階の利点', C.b, [
      ['共有モデル g の不確実性と', 15],
      ['各腕の異質性 δ の両方を', 15],
      ['探索に組み込める', 15],
      null,
      ['g の更新はバッチでも可能', 14, C.muted],
      ['（オフライン学習・オンライン配備）', 14, C.muted]
    ]);
    TZ.note(g3, '模式図');

    // ===== Scene 4: Headline results vs Hibou (exact numbers from text) =====
    var g4 = S.g[3];
    T(g4, 70, 74, '現行手法 Hibou に対する MCMAB の改善率（論文の第5・6節）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });

    var bx0 = 260, bx1 = 590, vMax = 20;
    var sc = function (v) { return bx0 + (v / vMax) * (bx1 - bx0); };
    [0, 5, 10, 15, 20].forEach(function (v) {
      el('line', { x1: sc(v), x2: sc(v), y1: 112, y2: 416, stroke: C.hair, 'stroke-width': 1 }, g4);
      el('text', { x: sc(v), y: 440, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g4).textContent = v + '%';
    });
    el('line', { x1: bx0, x2: bx0, y1: 112, y2: 416, stroke: C.ink, 'stroke-width': 1.5 }, g4);

    var rows4 = [
      { label: 'オフライン・同時実行', sub: '平均クリック数の増加', val: 18, txt: '約 +18%' },
      { label: 'オフライン・逐次実行', sub: '平均クリック数の増加', val: 16, txt: '約 +16%' },
      { label: 'オンライン A/B（3週間）', sub: 'クリック単価の削減', val: 12.7, txt: '−12.7%' }
    ];
    S.b4 = rows4.map(function (r, i) {
      var y = 136 + i * 96;
      T(g4, bx0 - 16, y + 20, r.label, { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'end' });
      T(g4, bx0 - 16, y + 42, r.sub, { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'end' });
      var rect = el('rect', { x: bx0, y: y + 6, width: 0, height: 38, rx: 6, fill: C.b }, g4);
      var lab = el('text', { x: sc(r.val) + 10, y: y + 31, 'font-size': 16, 'font-weight': 700, fill: C.b, opacity: 0 }, g4);
      lab.textContent = r.txt;
      return { rect: rect, lab: lab, w: sc(r.val) - bx0, t0: 25.0 + i * 1.1 };
    });

    S.p4 = TZ.panel(g4, PX, 146, '実運用でも確認', C.b, [
      ['オフライン：ADSP 2023 Q1', 15],
      ['データ（100シード平均）', 15],
      null,
      ['オンライン：30キャンペーン', 15, C.muted],
      ['300広告ライン（MCMAB-LR）', 15, C.muted]
    ]);
    TZ.note(g4, '論文本文の数値から作図');

    // ===== Scene 5: Title card =====
    TZ.title(S.g[4], {
      cards: [['オフライン平均クリック数（対 Hibou）', '約 +18% / +16%'], ['オンライン A/B（3週間）', 'CPC −12.7%']],
      venue: 'ARXIV 2024',
      title: ['Multi-Task Combinatorial Bandits', 'for Budget Allocation'],
      tsize: 30,
      sub: '予算配分のためのマルチタスク組合せバンディット',
      authors: ['L. Ge, Y. Xu, J. Chu, D. Cramer, F. Li, K. Paulson, R. Song'],
      url: 'arxiv.org/abs/2409.00561'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // Scene 1
    S.c1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.7 + i * 0.7, 1.3 + i * 0.7)); });
    S.x1.setAttribute('opacity', seg(t, 3.0, 3.8));
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    // Scene 2
    S.g2curve.setAttribute('opacity', seg(t, 8.6, 9.4));
    S.dots2.forEach(function (dot, i) { dot.setAttribute('opacity', 0.78 * seg(t, 9.6 + (i % 7) * 0.25, 10.2 + (i % 7) * 0.25)); });
    S.arr2.setAttribute('opacity', seg(t, 11.4, 12.2));
    S.p2.setAttribute('opacity', seg(t, 12.4, 13.2));
    // Scene 3
    S.s3a.setAttribute('opacity', seg(t, 16.6, 17.4));
    S.s3b.setAttribute('opacity', seg(t, 18.0, 18.8));
    S.s3c.setAttribute('opacity', seg(t, 19.4, 20.2));
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.4));
    // Scene 4
    S.b4.forEach(function (b) {
      b.rect.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.8))));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.55, b.t0 + 0.95));
    });
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
