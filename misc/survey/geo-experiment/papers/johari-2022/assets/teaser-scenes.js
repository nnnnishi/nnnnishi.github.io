// ---- shared helpers for the geo-experiment explainer teasers (Japanese-only pages) ----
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
      el('rect', { x: cx, y: 38, width: w, height: 70, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 66, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 94, c[1], { 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 164, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 212 + i * 38, 'font-size': o.tsize || 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 212 + o.title.length * 38;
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
// teaser-scenes.js — Johari, Li, Liskovich & Weintraub (Management Science 2022).
// Unofficial explainer. Scenes 1-3 are schematics (模式図).
// Scene 4 summarizes the paper's verified theorems (Section 6) and cluster
// comparison threshold from Section 8 / Appendix B (y/x = 0.5 for TSRI-1, N = 5000).
// Colours: orange = one-sided randomization (CR/LR) interference bias;
//          blue = two-sided randomization (TSR) and debiased TSRI-k estimators.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '在庫が有限な両側市場では、<span class="A">顧客側（CR）でもリスティング側（LR）でも競合による干渉</span>が生じる。', en: '' },
    { ja: '需給比 λ/τ により、需要制約では CR、供給制約では LR が不偏となり<span class="A">バイアスの向きが逆転</span>する。', en: '' },
    { ja: '<span class="B">両側ランダム化（TSR）</span>は処置同士の組だけに介入し、4区画の差から競合効果を見積もって補正する。', en: '' },
    { ja: '<span class="B">TSRI</span> は両極限で不偏かつ中間領域でもバイアスを抑え、結合の強い市場ではクラスタ設計を上回る。', en: '' },
    { ja: '市場の需給バランスと結合度に応じて実験設計と推定量を選ぶ理論的枠組みを示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 665;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: finite inventory two-sided marketplace =====
    var g1 = S.g[0];
    T(g1, 60, 72, '予約型プラットフォームの動的干渉（N 件の有限在庫）', { 'font-size': 16, 'font-weight': 600, fill: C.a });
    // Left column: arriving customers
    T(g1, 145, 118, '到着する顧客（率 λ）', { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    S.cust1 = [];
    for (var i = 0; i < 4; i++) {
      var y = 152 + i * 68;
      var col = i % 2 === 0 ? C.a : C.gray;
      S.cust1.push(el('circle', { cx: 145, cy: y, r: 21, fill: col, stroke: '#fff', 'stroke-width': 2 }, g1));
      el('text', { x: 145, y: y + 5, 'font-size': 14, 'font-weight': 650, fill: i % 2 === 0 ? '#fff' : C.ink, 'text-anchor': 'middle' }, g1).textContent = i % 2 === 0 ? '処置' : '対照';
    }
    // Right column: listings (some occupied)
    T(g1, 470, 118, 'リスティング（補充率 τ）', { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    S.list1 = [];
    var llabels = ['空き（処置）', '予約済（占有中）', '空き（対照）', '空き（処置）'];
    for (var j = 0; j < 4; j++) {
      var ly = 134 + j * 68;
      var occ = j === 1;
      var r = el('rect', { x: 382, y: ly, width: 176, height: 42, rx: 8, fill: occ ? '#FCEBDF' : '#fff', stroke: occ ? C.a : C.hair, 'stroke-width': occ ? 2 : 1.6 }, g1);
      var tx = T(g1, 470, ly + 26, llabels[j], { 'font-size': 14, 'font-weight': occ ? 650 : 400, fill: occ ? C.a : C.ink, 'text-anchor': 'middle' });
      S.list1.push({ r: r, tx: tx, occ: occ });
    }
    // Connecting choice arrows
    S.arr1 = [
      el('line', { x1: 170, y1: 152, x2: 376, y2: 155, stroke: C.a, 'stroke-width': 2.4, opacity: 0 }, g1),
      el('line', { x1: 170, y1: 220, x2: 376, y2: 223, stroke: C.a, 'stroke-width': 2.2, 'stroke-dasharray': '5 4', opacity: 0 }, g1),
      el('line', { x1: 170, y1: 220, x2: 376, y2: 291, stroke: '#94A3B8', 'stroke-width': 2, opacity: 0 }, g1),
      el('line', { x1: 170, y1: 288, x2: 376, y2: 359, stroke: C.a, 'stroke-width': 2.4, opacity: 0 }, g1)
    ];
    S.note1 = T(g1, 315, 446, '予約された在庫は一定時間埋まり、後の顧客の選択肢を変える', { 'font-size': 15, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 140, '2種類の干渉', C.a, [
      ['LR：顧客の検討集合内で', 15],
      ['リスティング同士が競合', 15, C.a, 600],
      null,
      ['CR：有限在庫をめぐり', 15],
      ['顧客同士が動的に競合', 15, C.a, 600],
      null,
      ['どちらの片側実験も', 15, C.muted],
      ['SUTVA が破れる', 15, C.muted]
    ]);
    TZ.note(g1, '模式図');

    // ===== Scene 2: market balance flips CR and LR bias =====
    var g2 = S.g[1];
    T(g2, 60, 72, '需給比 λ/τ によるバイアスの逆転（定理 3・4）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    // Left box: demand constrained
    S.box2L = el('g', { opacity: 0 }, g2);
    el('rect', { x: 60, y: 115, width: 262, height: 295, rx: 14, fill: C.panel, stroke: C.hair, 'stroke-width': 1.5 }, S.box2L);
    T(S.box2L, 191, 152, '需要制約（λ/τ → 0）', { 'font-size': 16, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(S.box2L, 191, 184, '在庫がすぐ補充される', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    el('rect', { x: 82, y: 210, width: 218, height: 74, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, S.box2L);
    T(S.box2L, 191, 240, 'CR（顧客側）：不偏', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.box2L, 191, 266, '顧客間の奪い合いなし', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    el('rect', { x: 82, y: 304, width: 218, height: 74, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, S.box2L);
    T(S.box2L, 191, 334, 'LR（供給側）：バイアス', { 'font-size': 16, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(S.box2L, 191, 360, '正の介入で過大推定', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle' });

    // Right box: supply constrained
    S.box2R = el('g', { opacity: 0 }, g2);
    el('rect', { x: 356, y: 115, width: 262, height: 295, rx: 14, fill: C.panel, stroke: C.hair, 'stroke-width': 1.5 }, S.box2R);
    T(S.box2R, 487, 152, '供給制約（λ/τ → ∞）', { 'font-size': 16, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(S.box2R, 487, 184, '空き在庫が即座に埋まる', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    el('rect', { x: 378, y: 210, width: 218, height: 74, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, S.box2R);
    T(S.box2R, 487, 240, 'CR（顧客側）：バイアス', { 'font-size': 16, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(S.box2R, 487, 266, '正の介入で過大推定', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle' });
    el('rect', { x: 378, y: 304, width: 218, height: 74, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, S.box2R);
    T(S.box2R, 487, 334, 'LR（供給側）：漸近不偏', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.box2R, 487, 360, 'リスティング間の競合なし', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });

    S.p2 = TZ.panel(g2, PX, 140, '両極限の対称性', C.ink, [
      ['λ/τ → 0：顧客が', 15],
      ['リスティングを選ぶ', 15],
      null,
      ['λ/τ → ∞：リスティングが', 15],
      ['顧客を選ぶ形に一致', 15],
      null,
      ['中間（λ/τ ≈ 1）では', 15, C.a, 600],
      ['CR も LR も偏る', 15, C.a, 600]
    ]);
    TZ.note(g2, '模式図（論文 6.1 節の定理 3・4、命題 4）');

    // ===== Scene 3: TSR 2x2 matrix & debiasing terms =====
    var g3 = S.g[2];
    T(g3, 60, 72, '両側ランダム化（TSR）と競合補正項', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    T(g3, 275, 112, '対照リスティング', { 'font-size': 14, 'font-weight': 600, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, 505, 112, '処置リスティング', { 'font-size': 14, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    T(g3, 146, 198, '対照顧客', { 'font-size': 14, 'font-weight': 600, fill: C.muted, 'text-anchor': 'end' });
    T(g3, 146, 330, '処置顧客', { 'font-size': 14, 'font-weight': 600, fill: C.b, 'text-anchor': 'end' });

    S.c00 = el('g', { opacity: 0 }, g3);
    el('rect', { x: 160, y: 132, width: 220, height: 112, rx: 12, fill: C.panel, stroke: C.hair, 'stroke-width': 1.6 }, S.c00);
    T(S.c00, 270, 178, '(0, 0) 対照', { 'font-size': 16, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(S.c00, 270, 206, '基準となる予約率 Q₀₀', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    S.c01 = el('g', { opacity: 0 }, g3);
    el('rect', { x: 398, y: 132, width: 220, height: 112, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, S.c01);
    T(S.c01, 508, 178, '(0, 1) 対照パラメータ', { 'font-size': 16, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(S.c01, 508, 206, 'Q₀₀ − Q₀₁ で顧客競合を観測', { 'font-size': 13.5, fill: C.a, 'text-anchor': 'middle' });

    S.c10 = el('g', { opacity: 0 }, g3);
    el('rect', { x: 160, y: 266, width: 220, height: 112, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, S.c10);
    T(S.c10, 270, 312, '(1, 0) 対照パラメータ', { 'font-size': 16, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(S.c10, 270, 340, 'Q₀₀ − Q₁₀ で食い合いを観測', { 'font-size': 13.5, fill: C.a, 'text-anchor': 'middle' });

    S.c11 = el('g', { opacity: 0 }, g3);
    el('rect', { x: 398, y: 266, width: 220, height: 112, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 2.5 }, S.c11);
    T(S.c11, 508, 312, '(1, 1) 介入を適用', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.c11, 508, 340, '処置顧客 × 処置リスティング', { 'font-size': 13.5, fill: C.b, 'text-anchor': 'middle' });

    S.corr3 = T(g3, 355, 424, 'β = e^(−λ/τ) で CR と LR を補間し、2つの競合項を差し引く（TSRI-k）', { 'font-size': 14.5, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.p3 = TZ.panel(g3, PX, 140, 'TSR の利点', C.b, [
      ['a_C, a_L を λ/τ で調整', 15],
      ['両極限で不偏（系 1）', 15, C.b, 650],
      null,
      ['4区画の差から', 15],
      ['両側の競合を直接観測', 15],
      null,
      ['k = 1, 2 の補正で', 15, C.muted],
      ['中間領域の偏りも低減', 15, C.b, 650]
    ]);
    TZ.note(g3, '模式図');

    // ===== Scene 4: cluster comparison & finite market results (Sections 7-8, Appendix B) =====
    var g4 = S.g[3];
    T(g4, 60, 72, 'クラスタランダム化との比較（選好比 y/x、N = 5000）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    // Horizontal axis for preference ratio y/x from 0 to 1
    var AX0 = 90, AX1 = 590, AY = 230;
    function ax(v) { return AX0 + v * (AX1 - AX0); }
    S.zone4L = el('rect', { x: ax(0), y: 122, width: ax(0.5) - ax(0), height: 108, rx: 8, fill: '#FCEBDF', opacity: 0 }, g4);
    S.zone4R = el('rect', { x: ax(0.5), y: 122, width: ax(1) - ax(0.5), height: 108, rx: 8, fill: C.bsoft, opacity: 0 }, g4);
    el('line', { x1: AX0, x2: AX1, y1: AY, y2: AY, stroke: C.ink, 'stroke-width': 2 }, g4);
    el('line', { x1: ax(0.5), x2: ax(0.5), y1: 118, y2: AY + 10, stroke: C.ink, 'stroke-width': 1.8, 'stroke-dasharray': '5 4' }, g4);
    [0, 0.5, 1].forEach(function (v) {
      el('line', { x1: ax(v), x2: ax(v), y1: AY - 6, y2: AY + 6, stroke: C.ink, 'stroke-width': 1.8 }, g4);
      el('text', { x: ax(v), y: AY + 28, 'font-size': 14, 'font-weight': v === 0.5 ? 650 : 400, fill: C.ink, 'text-anchor': 'middle' }, g4).textContent = 'y/x = ' + v;
    });
    T(g4, (ax(0) + ax(0.5)) / 2, 158, '密にクラスタ化（y/x < 0.5）', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(g4, (ax(0) + ax(0.5)) / 2, 186, 'クラスタ設計が低バイアス', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle' });
    T(g4, (ax(0) + ax(0.5)) / 2, 210, '（真のクラスタ既知の条件）', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });

    T(g4, (ax(0.5) + ax(1)) / 2, 158, '結合が強い市場（y/x > 0.5）', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(g4, (ax(0.5) + ax(1)) / 2, 186, 'TSRI-1 がクラスタ設計より', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    T(g4, (ax(0.5) + ax(1)) / 2, 210, '低バイアス（TSRI-2 はさらに低減）', { 'font-size': 13.5, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });

    // Bottom cards: verified simulation details
    S.cards4 = el('g', { opacity: 0 }, g4);
    el('rect', { x: 90, y: 292, width: 240, height: 126, rx: 12, fill: C.panel, stroke: C.hair }, S.cards4);
    T(S.cards4, 210, 326, '有限市場シミュレーション', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(S.cards4, 210, 356, 'N = 5000・500 回反復', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(S.cards4, 210, 382, '基本設定：予約率 20% → 23%', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(S.cards4, 210, 404, '（効用 +25%、λ = τ）', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });

    el('rect', { x: 350, y: 292, width: 240, height: 126, rx: 12, fill: C.panel, stroke: C.hair }, S.cards4);
    T(S.cards4, 470, 326, '分散とのトレードオフ', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(S.cards4, 470, 356, 'TSRI-2：最小バイアスだが', { 'font-size': 14, fill: C.b, 'font-weight': 600, 'text-anchor': 'middle' });
    T(S.cards4, 470, 382, '標準誤差は最大', { 'font-size': 14, fill: C.a, 'font-weight': 600, 'text-anchor': 'middle' });
    T(S.cards4, 470, 404, '規模と期間で RMSE が変化', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });

    S.p4 = TZ.panel(g4, PX, 140, '設計の使い分け', C.ink, [
      ['市場が明確に分離なら', 15],
      ['クラスタ設計が有利', 15, C.ink, 600],
      null,
      ['クラスタをまたぐ', 15],
      ['結合が強い市場なら', 15],
      ['TSR が有力な代替', 15, C.b, 650],
      null,
      ['小規模・短期実験は', 15, C.muted],
      ['分散増にも注意が必要', 15, C.muted]
    ]);
    TZ.note(g4, '論文 7・8 節および付録 B の本文に基づく整理（模式図）');

    // ===== Scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['需給比 λ/τ', 'CR と LR の不偏が逆転'], ['両側ランダム化 TSR', '両極限で不偏・競合補正']],
      venue: 'MANAGEMENT SCIENCE 2022',
      title: ['Experimental Design in Two-Sided Platforms:', 'An Analysis of Bias'],
      tsize: 27,
      sub: '両側プラットフォームにおける実験設計：干渉バイアスの解析',
      authors: ['Ramesh Johari, Hannah Li, Inessa Liskovich, Gabriel Y. Weintraub'],
      url: 'doi.org/10.1287/mnsc.2021.4247'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // Scene 1
    S.arr1.forEach(function (a, i) { a.setAttribute('opacity', seg(t, 1.4 + i * 0.4, 2.0 + i * 0.4)); });
    S.note1.setAttribute('opacity', seg(t, 3.2, 3.8));
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));

    // Scene 2
    S.box2L.setAttribute('opacity', seg(t, 8.8, 9.6));
    S.box2R.setAttribute('opacity', seg(t, 10.6, 11.4));
    S.p2.setAttribute('opacity', seg(t, 12.2, 13.0));

    // Scene 3
    S.c00.setAttribute('opacity', seg(t, 16.6, 17.2));
    S.c11.setAttribute('opacity', seg(t, 17.4, 18.0));
    S.c01.setAttribute('opacity', seg(t, 18.4, 19.0));
    S.c10.setAttribute('opacity', seg(t, 19.0, 19.6));
    S.corr3.setAttribute('opacity', seg(t, 20.0, 20.6));
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.4));

    // Scene 4
    S.zone4L.setAttribute('opacity', seg(t, 24.8, 25.6));
    S.zone4R.setAttribute('opacity', seg(t, 26.0, 26.8));
    S.cards4.setAttribute('opacity', seg(t, 27.0, 27.8));
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
