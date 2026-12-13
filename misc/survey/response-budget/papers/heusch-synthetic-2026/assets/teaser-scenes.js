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
// teaser-scenes.js — N. Heusch, A Synthetic Benchmark Dataset with
// Endogenous Marketing Spend for Validating Marketing Mix Models
// (arXiv:2608.21130, 2026). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses exact values
// from Table II and Section 4 (reference instance, seed 42).
// Colours: orange = exogenous-spend blind spot & endogenous coordination;
//          blue   = parameterized DGP, dual truth/observed data, geo-exp.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '実データでは増分売上の真値が分からず、既存の合成データも<span class="A">外生的な支出</span>しか作れない。', en: '' },
    { ja: '実務の支出は <span class="A">4 つの協調メカニズム</span>で需要と結びつき、観測誤差や未観測センチメントも交絡を生む。', en: '' },
    { ja: '提案 DGP は<span class="B">真値と観測変数の二重構造</span>を記録し、同一 DGP から go-dark 地域実験も生成する。', en: '' },
    { ja: '参照インスタンス（156 週・3 チャネル）では基礎売上 70.3%・販促 11.1%・広告 18.7%、全体 ROAS 3.30 となる。', en: '' },
    { ja: '内生的な支出と正確な真値で MMM と地域実験を検証するベンチマーク。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 685;

  function drawArrow(g, x1, y1, x2, y2, color, markerId, dash) {
    var attrs = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, 'stroke-width': 2.4, 'marker-end': 'url(#' + markerId + ')' };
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

    // ===== scene 1: real data vs exogenous synthetic data =====
    var g1 = S.g[0];
    T(g1, 70, 92, 'MMM の検証が難しい 2 つの理由', { 'font-size': 16, 'font-weight': 600, fill: C.ink });

    S.s1a = el('g', {}, g1);
    el('rect', { x: 70, y: 122, width: 556, height: 152, rx: 12, fill: '#F2F4F7', stroke: C.hair, 'stroke-width': 1.8 }, S.s1a);
    T(S.s1a, 94, 152, '1. 実データ：増分売上の真値が観測できない', { 'font-size': 15.5, 'font-weight': 650, fill: C.ink });
    el('rect', { x: 94, y: 176, width: 144, height: 70, rx: 10, fill: '#fff', stroke: C.ink, 'stroke-width': 1.5 }, S.s1a);
    T(S.s1a, 166, 207, '売上と支出', { 'font-size': 14.5, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    T(S.s1a, 166, 230, '観測データのみ', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    drawArrow(S.s1a, 242, 211, 302, 211, C.muted, 'mk');
    el('rect', { x: 310, y: 176, width: 296, height: 70, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, S.s1a);
    T(S.s1a, 458, 207, '真のチャネル別増分 ＝ ？', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(S.s1a, 458, 231, '当てはまりが良くても誤帰属し得る', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle' });

    S.s1b = el('g', {}, g1);
    el('rect', { x: 70, y: 298, width: 556, height: 176, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, S.s1b);
    T(S.s1b, 94, 328, '2. 既存の合成データ：支出を外生的に生成する', { 'font-size': 15.5, 'font-weight': 650, fill: C.a });
    el('rect', { x: 94, y: 356, width: 156, height: 52, rx: 10, fill: '#fff', stroke: C.ink, 'stroke-width': 1.5 }, S.s1b);
    T(S.s1b, 172, 388, '需要・季節・販促', { 'font-size': 14.5, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    el('rect', { x: 392, y: 356, width: 204, height: 52, rx: 10, fill: '#fff', stroke: C.a, 'stroke-width': 1.5 }, S.s1b);
    T(S.s1b, 494, 388, '外生支出（ランダム・固定）', { 'font-size': 14.5, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    drawArrow(S.s1b, 256, 382, 384, 382, C.a, 'ma', '6 5');
    T(S.s1b, 320, 372, '× 協調なし', { 'font-size': 14.5, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    T(S.s1b, 94, 444, '実務で MMM を難しくする交絡を除いた問題を解いている', { 'font-size': 14.5, fill: C.ink });

    S.p1 = TZ.panel(g1, PX, 140, '既存ベンチマークの盲点', C.a, [
      ['siMMMulator などは', 15],
      ['売上から支出への', 15],
      ['フィードバックを持たない', 15],
      null,
      ['既知の真値 × 内生支出が', 15, C.muted],
      ['そろった検証基盤が要る', 15, C.muted]
    ]);
    TZ.note(g1, '模式図');

    // ===== scene 2: 4 coordination mechanisms + unobserved sentiment =====
    var g2 = S.g[1];
    T(g2, 70, 88, '4 つの支出協調メカニズムと未観測の需要シフター', { 'font-size': 16, 'font-weight': 600, fill: C.ink });

    var mechs = [
      ['1. 四半期予算フィードバック Q_t', '直近四半期比で 13 週ごと調整（倍率 0.90〜1.18）', 114],
      ['2. 販促カレンダー先行出稿 A_t', '翌 3 週の販促数に反応（Meta €73.3K vs €40.9K）', 196],
      ['3. 計画された TV バースト τ_c,t', 'クリスマス前 5 週（15 倍）・初夏 3 週（8 倍）', 278],
      ['4. PLA アルゴリズム業績追従 ρ_t', '前週比で自動入札（ラグ業績比との相関 0.46）', 360]
    ];
    S.m2 = [];
    mechs.forEach(function (m) {
      var grp = el('g', {}, g2);
      el('rect', { x: 70, y: m[2], width: 416, height: 68, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6 }, grp);
      T(grp, 88, m[2] + 27, m[0], { 'font-size': 15, 'font-weight': 650, fill: C.a });
      T(grp, 88, m[2] + 52, m[1], { 'font-size': 14, fill: C.ink });
      drawArrow(grp, 490, m[2] + 34, 536, 268, C.a, 'ma');
      S.m2.push(grp);
    });

    S.sp2 = el('g', {}, g2);
    el('rect', { x: 542, y: 214, width: 104, height: 108, rx: 12, fill: '#fff', stroke: C.ink, 'stroke-width': 2 }, S.sp2);
    T(S.sp2, 594, 256, '支出 x_c,t', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    T(S.sp2, 594, 282, 'PLA / Meta', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(S.sp2, 594, 304, '/ TV', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    S.u2 = el('g', {}, g2);
    el('rect', { x: 70, y: 444, width: 576, height: 48, rx: 10, fill: '#F2F4F7', stroke: C.a, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' }, S.u2);
    T(S.u2, 358, 474, '＋ 未観測の市場センチメント u_t（観測層から除外）と販促・価格の観測誤差', { 'font-size': 14, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });

    S.p2 = TZ.panel(g2, PX, 140, '閉形式で制御可能', C.a, [
      ['各メカニズムは独立した', 15],
      ['関数として実装され、', 15],
      ['1 つずつ無効化できる', 15],
      null,
      ['販促先行 A_t は前向きな', 15, C.muted],
      ['協調でラグ統制では消えない', 15, C.muted]
    ]);
    TZ.note(g2, '模式図（数値は論文の 3.4 節）');

    // ===== scene 3: dual ground-truth/observed structure + geo-experiment =====
    var g3 = S.g[2];
    T(g3, 70, 88, '二重データ構造と並列世界の go-dark 地域実験', { 'font-size': 16, 'font-weight': 600, fill: C.ink });

    S.d3a = el('g', {}, g3);
    el('rect', { x: 70, y: 118, width: 266, height: 158, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.d3a);
    T(S.d3a, 203, 148, '真値レイヤー（評価用）', { 'font-size': 15.5, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.d3a, 203, 180, 'y_t = b_t + p_t + Σ m_c,t', { 'font-size': 14.5, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    T(S.d3a, 203, 210, '幾何アドストック＋飽和曲線', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(S.d3a, 203, 240, 'ground_truth.json で機械可読', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });

    S.d3b = el('g', {}, g3);
    el('rect', { x: 360, y: 118, width: 266, height: 158, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, S.d3b);
    T(S.d3b, 493, 148, '観測レイヤー（分析者用）', { 'font-size': 15.5, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(S.d3b, 493, 180, '販促指標：一致率 82.1%', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    T(S.d3b, 493, 208, '価格水準：真値との相関 0.89', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    T(S.d3b, 493, 238, '支出は無誤差 ／ u_t は欠落', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    S.geo3 = el('g', {}, g3);
    el('rect', { x: 70, y: 300, width: 556, height: 184, rx: 12, fill: '#fff', stroke: C.b, 'stroke-width': 2 }, S.geo3);
    T(S.geo3, 94, 330, '並列世界の go-dark 地域実験（全履歴でアドストック再計算）', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    // Mini schematic of treatment-control gap animated
    var gx0 = 104, gx1 = 594, gy0 = 374;
    el('rect', { x: 268, y: 344, width: 120, height: 112, fill: '#FCEBDF' }, S.geo3);
    T(S.geo3, 328, 362, '広告停止期間', { 'font-size': 14, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    el('rect', { x: 388, y: 344, width: 96, height: 112, fill: C.bsoft }, S.geo3);
    T(S.geo3, 436, 362, 'クールダウン', { 'font-size': 14, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    el('line', { x1: gx0, x2: gx1, y1: gy0, y2: gy0, stroke: C.muted, 'stroke-width': 1.3, 'stroke-dasharray': '4 4' }, S.geo3);
    S.gapPath = el('polyline', { points: '', fill: 'none', stroke: C.b, 'stroke-width': 3.2 }, S.geo3);
    T(S.geo3, 182, 432, 'テスト前は厳密に 0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(S.geo3, 328, 444, '枯渇で差が開く', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });

    S.p3 = TZ.panel(g3, PX, 140, '正確な処置効果つき', C.b, [
      ['観測データ推定と', 15],
      ['地域実験の統合手法を', 15],
      ['同じ DGP で検証可能', 15],
      null,
      ['逆符号ノイズ（平均売上の', 15, C.muted],
      ['1%）を 2 世界に付与', 15, C.muted]
    ]);
    TZ.note(g3, '模式図（数値は論文の 3.6・5 節）');

    // ===== scene 4: real numbers from Table II and Section 4 =====
    var g4 = S.g[3];
    T(g4, 70, 78, '参照インスタンス（シード 42）の真の ROAS と累積売上構成', { 'font-size': 16, 'font-weight': 600, fill: C.ink });

    // Top chart: Channel ROAS (Table II & Section 4)
    var roasRows = [
      ['PLA（週 €75.8K）', 4.20, C.b],
      ['全体合算 ROAS', 3.30, C.ink],
      ['Meta（週 €52.5K）', 2.90, C.b],
      ['TV（週 €27.5K）', 1.56, C.a]
    ];
    var bx = 250, bs = 76; // 0..4.5 -> 0..342px (250..592)
    [0, 1, 2, 3, 4].forEach(function (v) {
      el('line', { x1: bx + v * bs, x2: bx + v * bs, y1: 102, y2: 314, stroke: C.hair, 'stroke-width': 1 }, g4);
      el('text', { x: bx + v * bs, y: 334, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g4).textContent = v.toFixed(1);
    });
    el('line', { x1: bx, x2: bx, y1: 102, y2: 314, stroke: C.ink, 'stroke-width': 1.4 }, g4);
    S.b4 = [];
    roasRows.forEach(function (rw, i) {
      var y = 114 + i * 50;
      T(g4, bx - 14, y + 22, rw[0], { 'font-size': 14.5, 'font-weight': i === 1 ? 650 : 500, fill: i === 1 ? C.ink : C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: bx, y: y + 4, width: 0, height: 26, rx: 4, fill: rw[2] }, g4);
      var lab = T(g4, bx, y + 23, rw[1].toFixed(2), { 'font-size': 15, 'font-weight': 650, fill: rw[2] });
      S.b4.push({ rect: rect, lab: lab, w: rw[1] * bs, t0: 24.6 + i * 0.45 });
    });

    // Bottom stacked bar: Cumulative sales decomposition (Section 4)
    T(g4, 70, 382, '3 年間の累積売上の真の分解（基礎 70.3%・販促 11.1%・広告 18.7%）', { 'font-size': 14.5, 'font-weight': 600, fill: C.ink });
    var sx0 = 70, sw = 560;
    S.st4 = el('g', {}, g4);
    var wBase = sw * (70.3 / 100.1), wPromo = sw * (11.1 / 100.1), wMkt = sw - wBase - wPromo;
    el('rect', { x: sx0, y: 398, width: wBase, height: 42, rx: 4, fill: '#CBD2DC' }, S.st4);
    el('rect', { x: sx0 + wBase, y: 398, width: wPromo, height: 42, fill: C.a }, S.st4);
    el('rect', { x: sx0 + wBase + wPromo, y: 398, width: wMkt, height: 42, rx: 4, fill: C.b }, S.st4);
    T(S.st4, sx0 + wBase / 2, 425, '基礎売上 70.3%', { 'font-size': 14.5, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(S.st4, sx0 + wBase + wPromo / 2, 464, '販促 11.1%', { 'font-size': 14, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(S.st4, sx0 + wBase + wPromo + wMkt / 2, 425, '広告 18.7%', { 'font-size': 14, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' });

    S.p4 = TZ.panel(g4, PX, 122, '参照インスタンスの規模', C.ink, [
      ['156 週（3 年間・シード 42）', 14.5, C.muted],
      null,
      ['平均週次売上：€2.75M', 15.5, C.b, 650],
      ['（最小 €1.81M〜最大 €6.03M）', 14, C.muted],
      null,
      ['3 年総支出：€24.3M', 15.5, C.ink, 650],
      ['対売上広告費率：5.7%', 14.5, C.muted],
      null,
      ['再現ノートブック付き公開', 14.5, C.b]
    ]);
    TZ.note(g4, '論文の Table II・4 節の値から作図');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['参照インスタンス', '156 週 × 3 チャネル'], ['全体 ROAS ／ 広告比', '3.30 ／ 18.7%']],
      venue: 'ARXIV · 2608.21130 (2026)',
      title: ['A Synthetic Benchmark Dataset with', 'Endogenous Marketing Spend for', 'Validating Marketing Mix Models'],
      tsize: 24,
      lh: 33,
      sub: '内生的なマーケティング支出を備えた MMM 検証用合成ベンチマークデータセット',
      authors: ['Niklas Heusch'],
      url: 'arxiv.org/abs/2608.21130'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);

    // Scene 1
    S.s1a.setAttribute('opacity', seg(t, 0.4, 1.1));
    S.s1b.setAttribute('opacity', seg(t, 1.8, 2.5));
    S.p1.setAttribute('opacity', seg(t, 3.2, 3.8));

    // Scene 2
    S.m2.forEach(function (m, i) { m.setAttribute('opacity', seg(t, 8.4 + i * 0.55, 9.0 + i * 0.55)); });
    S.sp2.setAttribute('opacity', seg(t, 8.8, 9.5));
    S.u2.setAttribute('opacity', seg(t, 10.8, 11.5));
    S.p2.setAttribute('opacity', seg(t, 11.4, 12.0));

    // Scene 3
    S.d3a.setAttribute('opacity', seg(t, 16.4, 17.1));
    S.d3b.setAttribute('opacity', seg(t, 17.2, 17.9));
    S.geo3.setAttribute('opacity', seg(t, 18.2, 18.9));
    S.p3.setAttribute('opacity', seg(t, 19.4, 20.0));
    // Animate go-dark gap curve progressive draw
    var prog = seg(t, 18.8, 22.8);
    var gx0 = 104, gx1 = 594, gy0 = 374;
    var pts = [];
    var steps = 60;
    var nDraw = Math.max(2, Math.round(steps * prog));
    for (var k = 0; k <= nDraw; k++) {
      var u = k / steps; // 0..1
      var x = gx0 + u * (gx1 - gx0);
      var drop = 0;
      if (x >= 268 && x <= 388) {
        var p = (x - 268) / 120;
        drop = 52 * (1 - Math.exp(-3.4 * p));
      } else if (x > 388 && x <= 484) {
        var q = (x - 388) / 96;
        drop = 52 * (1 - Math.exp(-3.4)) * Math.exp(-3.8 * q);
      }
      pts.push(x.toFixed(1) + ',' + (gy0 + drop).toFixed(1));
    }
    S.gapPath.setAttribute('points', pts.join(' '));

    // Scene 4
    S.b4.forEach(function (b) {
      var k = H.ease(seg(t, b.t0, b.t0 + 0.65));
      b.rect.setAttribute('width', b.w * k);
      b.lab.setAttribute('transform', 'translate(' + (b.w * k + 8) + ',0)');
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.4, b.t0 + 0.8));
    });
    S.st4.setAttribute('opacity', seg(t, 26.8, 27.6));
    S.p4.setAttribute('opacity', seg(t, 27.4, 28.0));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
