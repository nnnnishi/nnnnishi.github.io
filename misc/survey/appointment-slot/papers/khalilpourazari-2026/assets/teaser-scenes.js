// ---- shared helpers for the appointment-slot explainer teasers (Japanese-only pages) ----
window.TZ = (function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, attrs) { return H.t2(g, x, y, s, '', attrs || {}); }
  function panel(g, x, y, title, color, lines) {
    var p = el('g', {}, g), yy = y;
    if (title) { T(p, x, yy, title, { 'font-size': 18, 'font-weight': 650, fill: color || C.ink }); yy += 42; }
    lines.forEach(function (l) {
      if (l === null) { yy += 20; return; }
      if (typeof l === 'string') l = [l];
      T(p, x, yy, l[0], { 'font-size': l[1] || 15, fill: l[2] || C.ink, 'font-weight': l[3] || 400 });
      yy += (l[1] || 15) + 11;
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
      var y = o.y0 + i * o.rowH, bh = (o.rowH - 18) / 2;
      T(g, o.x0 - 14, y + bh + 6, r.label, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      [['a', C.a, 0], ['b', C.b, 1]].forEach(function (k) {
        if (r[k[0]] == null) return;
        var rect = el('rect', { x: o.x0, y: y + k[2] * (bh + 3), width: 0, height: bh, rx: 3, fill: k[1] }, g);
        var lab = el('text', { x: sc(r[k[0]]) + 8, y: y + k[2] * (bh + 3) + bh - 4, 'font-size': 14, 'font-weight': 600, fill: k[1] }, g);
        lab.textContent = r['l' + k[0]] || String(r[k[0]]);
        items.push({ rect: rect, lab: lab, w: sc(r[k[0]]) - o.x0, t0: o.t0 + i * (o.dt || 0.6) + k[2] * 0.25 });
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
      el('rect', { x: cx, y: 36, width: w, height: 74, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 65, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 95, c[1], { 'font-size': 19, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 164, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 212 + i * 38, 'font-size': o.tsize || 28, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 212 + o.title.length * 38;
    T(g, 480, y + 8, o.sub, { 'font-size': 17, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 54 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 66 + o.authors.length * 26 + 18, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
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
// teaser-scenes.js — Khalilpourazari & Doulabi, Stochastic Appointment Scheduling
// with Patient-and-Time-Dependent Probability Distributions (arXiv 2609.27016).
// Scenes 1 and 3 are schematics (labelled 模式図). Scene 2 uses scenario/variable counts
// from Table 2. Scene 4 plots average total costs from Tables 6–9.
// Colours: orange = homogeneous/simplified assumptions; blue = proposed state-variable model.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '外来予約では、診察時間・到着のずれ・無断キャンセルが<span class="A">患者と時間帯によって変わる</span>。', en: '' },
    { ja: 'これらを同時に扱うと、シナリオ数は <span class="A">10⁴⁰⁵⁰〜10⁸⁸⁹⁰ 通り</span>に膨らみ、そのままでは解けない。', en: '' },
    { ja: '<span class="B">状態変数モデル</span>は終了時刻の確率分布を順につなぎ、サンプリングなしで厳密に定式化する。', en: '' },
    { ja: '患者・時刻依存の分布とリマインダー応答を組み込むと、平均総費用が大きく下がる。', en: '' },
    { ja: '患者と時刻の不確実性をまとめて厳密に解く、外来予約スケジューリングの確率計画モデル。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: three patient-and-time-dependent uncertainties =====
    var g1 = S.g[0];
    T(g1, 60, 72, '1 日の予約セッション（模式図）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var cards1 = [
      { y: 105, head: '1. 診察時間のばらつき（患者依存）', body: '初診・慢性疾患は長く、再診の経過観察は短い', tag: 'dᵢ' },
      { y: 225, head: '2. 到着のずれ（患者 × 時刻依存）', body: 'ラッシュアワーの渋滞や個人の癖で早着・遅刻が変わる', tag: 'aᵢₜ' },
      { y: 345, head: '3. 無断キャンセル（患者 × 時刻依存）', body: '来院しない確率が患者の履歴と予約時間帯で変わる', tag: 'πᵢₜ' }
    ];
    S.c1 = cards1.map(function (c) {
      var gg = el('g', {}, g1);
      el('rect', { x: 60, y: c.y, width: 530, height: 96, rx: 12, fill: '#fff', stroke: C.a, 'stroke-width': 2 }, gg);
      el('rect', { x: 515, y: c.y + 24, width: 58, height: 46, rx: 8, fill: '#FCEBDF' }, gg);
      T(gg, 544, c.y + 54, c.tag, { 'font-size': 18, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
      T(gg, 82, c.y + 38, c.head, { 'font-size': 16, 'font-weight': 650, fill: C.a });
      T(gg, 82, c.y + 70, c.body, { 'font-size': 15, fill: C.ink });
      return gg;
    });
    S.p1 = TZ.panel(g1, PX, 125, '既存モデルの簡略化', C.a, [
      ['全患者・全時間帯で', 15],
      ['同じ分布を仮定しがち', 15],
      null,
      ['現実の偏りを見落とすと', 15, C.muted],
      ['待ち時間・空き時間・残業が', 15, C.muted],
      ['増えやすくなる', 15, C.muted]
    ]);
    TZ.note(g1, '模式図');

    // ===== scene 2: scenario explosion =====
    var g2 = S.g[1];
    T(g2, 70, 86, '患者 10〜14 人の問題に含まれるシナリオ数（論文 Table 2）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('rect', { x: 70, y: 125, width: 520, height: 155, rx: 14, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, g2);
    S.big2 = el('g', {}, g2);
    T(S.big2, 330, 195, '9.14 × 10⁴⁰⁵⁰ 〜 1.97 × 10⁸⁸⁹⁰', { 'font-size': 28, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    T(S.big2, 330, 240, '（10 人・150 分 〜 14 人・270 分の設定）', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });

    S.comp2 = el('g', {}, g2);
    el('rect', { x: 70, y: 315, width: 520, height: 135, rx: 14, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.comp2);
    T(S.comp2, 94, 355, '提案する状態変数モデルの規模（270 問の平均）', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(S.comp2, 94, 392, '変数の数：平均 171,323　／　制約の数：平均 12,020', { 'font-size': 16, fill: C.ink });
    T(S.comp2, 94, 426, '平均最適性ギャップ：0.20%（10・12 人は全問 0.00%）', { 'font-size': 15, fill: C.muted });

    S.p2 = TZ.panel(g2, PX, 140, 'なぜ難しいか', C.a, [
      ['従来の確率計画は', 15],
      ['シナリオを抽出（SAA）', 15],
      ['して近似するしかない', 15],
      null,
      ['本論文は多項式個の', 15, C.b],
      ['変数と制約で全シナリオを', 15, C.b],
      ['厳密に扱う', 15, C.b]
    ]);
    TZ.note(g2, '数値は論文 Table 2 より');

    // ===== scene 3: state-variable propagation =====
    var g3 = S.g[2];
    T(g3, 60, 74, '終了時刻の確率分布を患者ごとに順につなぐ（模式図）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    function node(g, x, y, w, l1, l2, col) {
      el('rect', { x: x, y: y, width: w, height: 78, rx: 10, fill: '#fff', stroke: col, 'stroke-width': 2 }, g);
      T(g, x + w / 2, y + 32, l1, { 'font-size': 16, 'font-weight': 650, fill: col, 'text-anchor': 'middle' });
      T(g, x + w / 2, y + 58, l2, { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    }
    S.s3a = el('g', {}, g3);
    node(S.s3a, 60, 120, 165, '患者 i−1 の終了', '状態 z(i−1, f, t)', C.b);
    S.s3b = el('g', {}, g3);
    el('line', { x1: 228, y1: 159, x2: 274, y2: 159, stroke: C.b, 'stroke-width': 2.5 }, S.s3b);
    el('polygon', { points: '274,153 286,159 274,165', fill: C.b }, S.s3b);
    node(S.s3b, 290, 120, 145, '遷移確率', 'dᵢ, aᵢₜ, πᵢₜ, πⁱⁿᶠᵒ', C.b);
    S.s3c = el('g', {}, g3);
    el('line', { x1: 438, y1: 159, x2: 484, y2: 159, stroke: C.b, 'stroke-width': 2.5 }, S.s3c);
    el('polygon', { points: '484,153 496,159 484,165', fill: C.b }, S.s3c);
    node(S.s3c, 500, 120, 120, '患者 i の終了', '状態 z(i, f, t)', C.b);

    // schematic ridgeline propagation curves
    S.s3d = el('g', {}, g3);
    el('rect', { x: 60, y: 235, width: 560, height: 225, rx: 12, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.5 }, S.s3d);
    T(S.s3d, 80, 265, '終了時刻の確率分布のイメージ（後ろの患者ほど広がる）', { 'font-size': 15, fill: C.muted });
    var curves = [
      { y: 315, label: '患者 1', d: 'M 150 315 Q 175 270 200 315 Z' },
      { y: 375, label: '患者 5', d: 'M 225 375 Q 260 330 295 360 Q 330 335 365 375 Z' },
      { y: 435, label: '患者 14', d: 'M 330 435 Q 380 392 435 412 Q 495 400 570 435 Z' }
    ];
    curves.forEach(function (cv) {
      T(S.s3d, 136, cv.y - 4, cv.label, { 'font-size': 14, fill: C.ink, 'text-anchor': 'end' });
      el('line', { x1: 145, y1: cv.y, x2: 590, y2: cv.y, stroke: C.hair, 'stroke-width': 1 }, S.s3d);
      el('path', { d: cv.d, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.s3d);
    });

    S.p3 = TZ.panel(g3, PX + 10, 125, '拡張も遷移確率だけ', C.b, [
      ['来院時：', 15, C.ink, 650],
      ['到着ずれ aᵢₜ と診察 dᵢ', 15],
      null,
      ['無断キャンセル：', 15, C.ink, 650],
      ['連絡なしは tᵢ まで待機', 15],
      ['リマインダー応答なら', 15, C.b],
      ['待たずに次へ進む', 15, C.b]
    ]);
    TZ.note(g3, '模式図（分布の広がりは論文 Figure 1 の傾向を表す）');

    // ===== scene 4: average total cost comparisons (Tables 6-9) =====
    var g4 = S.g[3];
    T(g4, 70, 62, '各要因の個別化とリマインダーによる平均総費用の変化（270 問平均）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    // legend
    el('rect', { x: 70, y: 80, width: 16, height: 12, rx: 2, fill: C.a }, g4);
    T(g4, 94, 91, '無考慮（HS0・SA0・NS0）／応答なし（πⁱⁿᶠᵒ=0）', { 'font-size': 14, fill: C.a });
    el('rect', { x: 445, y: 80, width: 16, height: 12, rx: 2, fill: C.b }, g4);
    T(g4, 469, 91, '最も詳細な分布／応答あり（πⁱⁿᶠᵒ=1）', { 'font-size': 14, fill: C.b });

    S.bars4 = TZ.pairs(g4, {
      x0: 270, x1: 790, v0: 0, v1: 220, y0: 118, rowH: 88, t0: 24.6, dt: 0.9,
      ticks: [0, 50, 100, 150, 200], fmt: function (v) { return String(v); },
      rows: [
        { label: '診察時間（HS0 → HS3）', a: 105.36, b: 69.11, la: '105.36', lb: '69.11（−34%）' },
        { label: '到着のずれ（SA0 → SA4）', a: 78.5, b: 69.11, la: '78.50', lb: '69.11（−12%）' },
        { label: '無断キャンセル（NS0 → NS4）', a: 208.04, b: 69.11, la: '208.04', lb: '69.11（−67%）' },
        { label: 'リマインダー（πⁱⁿᶠᵒ 0 → 1）', a: 69.11, b: 52.95, la: '69.11', lb: '52.95（−23%）' }
      ]
    });
    TZ.note(g4, '論文 Tables 6–9 の Average Total Cost から作図');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['最良 Bailey ルール比', 'Bailey は +97.29% 高い'], ['リマインダー事前連絡', '平均総費用 −23%']],
      venue: 'arXiv 2026',
      title: ['Stochastic Appointment Scheduling with', 'Patient-and-Time-Dependent Probability Distributions'],
      tsize: 25,
      sub: '患者と時刻に依存する確率分布を組み込んだ確率的予約スケジューリング',
      authors: ['Soheyl Khalilpourazari, Hossein Hashemi Doulabi'],
      url: 'arxiv.org/abs/2609.27016'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.c1.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 0.8 + i * 1.1, 1.5 + i * 1.1)); });
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    S.big2.setAttribute('opacity', seg(t, 8.8, 9.6));
    S.comp2.setAttribute('opacity', seg(t, 10.8, 11.6));
    S.p2.setAttribute('opacity', seg(t, 12.2, 13.0));
    S.s3a.setAttribute('opacity', seg(t, 16.6, 17.3));
    S.s3b.setAttribute('opacity', seg(t, 17.6, 18.3));
    S.s3c.setAttribute('opacity', seg(t, 18.6, 19.3));
    S.s3d.setAttribute('opacity', seg(t, 19.6, 20.4));
    S.p3.setAttribute('opacity', seg(t, 20.2, 21.0));
    TZ.renderBars(S.bars4, t);
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
