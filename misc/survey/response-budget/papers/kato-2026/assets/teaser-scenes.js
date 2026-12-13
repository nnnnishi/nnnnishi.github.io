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
// teaser-scenes.js — M. Kato, D. Honma, T. Kato, Generative Marketing Mix
// Modeling: A Causal Inference Framework Linking GEO and GEM to Business
// Impact (arXiv:2609.11915, 2026). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses Vector RMSE from
// Table 2 and Effect/Component RMSE values from Tables 3 and 4.
// Colours: orange = unrecorded AI exposure & fixed-transformation plug-in;
//          blue   = GMMM (expected noticed counts, estimated transforms, cut/joint).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '生成 AI の言及（GEO）やスポンサー枠（GEM）は、<span class="A">従来の広告ログに認知露出として記録されない</span>。', en: '' },
    { ja: '出現率だけでは市場の入力にならず、<span class="A">持ち越しがある環境では単期の係数比較も成り立たない</span>。', en: '' },
    { ja: '<span class="B">GMMM</span> は期待認知露出を構築し、持ち越しと Hill 飽和変換を経て処置系列全体を比較する。', en: '' },
    { ja: 'シミュレーションでは<span class="B">変換の推定</span>が係数回復の主因となり、測定更新の優位は一律ではなかった。', en: '' },
    { ja: '生成 AI 時代の施策を MMM の因果推論に接続する枠組み GMMM。', en: '' }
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

    // ===== scene 1: unrecorded AI exposure =====
    var g1 = S.g[0];
    T(g1, 70, 92, '既存メディアと生成 AI チャネルの計測の違い', { 'font-size': 16, 'font-weight': 600, fill: C.ink });

    // Established media (recorded)
    S.est1 = [];
    [['テレビ・動画', 152, 245, true], ['検索・SNS 広告', 224, 268, false]].forEach(function (row) {
      var b = el('g', {}, g1);
      el('rect', { x: 76, y: row[1] - 24, width: 176, height: 48, rx: 10, fill: '#F2F4F7', stroke: C.ink, 'stroke-width': 1.6 }, b);
      T(b, 164, row[1] + 6, row[0], { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      drawArrow(b, 256, row[1], 450, row[2], C.muted, 'mk');
      if (row[3]) T(b, 384, 174, '支出・表示ログあり', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      S.est1.push(b);
    });

    // AI channels (unrecorded)
    S.ai1 = [];
    [['GEO（回答内の言及）', 330, 298, 344, 302, '露出ログなし'], ['GEM（スポンサー枠）', 416, 320, 382, 408, '認知の有無が不明']].forEach(function (row) {
      var b = el('g', {}, g1);
      el('rect', { x: 76, y: row[1] - 26, width: 176, height: 52, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, b);
      T(b, 164, row[1] + 5, row[0], { 'font-size': 14.5, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
      drawArrow(b, 256, row[1], 450, row[2], C.a, 'ma', '6 5');
      T(b, row[3], row[4], '？ ' + row[5], { 'font-size': 14, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
      S.ai1.push(b);
    });

    // MMM box
    S.mmm1 = el('g', {}, g1);
    el('rect', { x: 458, y: 224, width: 164, height: 112, rx: 14, fill: '#fff', stroke: C.ink, 'stroke-width': 2 }, S.mmm1);
    T(S.mmm1, 540, 268, 'MMM', { 'font-size': 20, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    T(S.mmm1, 540, 298, '売上・コンバージョン', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(S.mmm1, 540, 320, 'への反応を推定', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    S.p1 = TZ.panel(g1, PX, 140, '生成 AI の計測課題', C.a, [
      ['非スポンサー言及は', 15],
      ['広告ログに載らない', 15],
      null,
      ['リンクを押さずに読む', 15, C.muted],
      ['利用者も参照ログから漏れる', 15, C.muted]
    ]);
    TZ.note(g1, '模式図');

    // ===== scene 2: two gaps (scale & sequence contrast) =====
    var g2 = S.g[1];
    T(g2, 70, 92, '標準的な MMM へ接続する前の二つの障壁', { 'font-size': 16, 'font-weight': 600, fill: C.ink });

    // Top block: occurrence rate != market count
    S.gapA = el('g', {}, g2);
    el('rect', { x: 70, y: 118, width: 556, height: 158, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, S.gapA);
    T(S.gapA, 92, 148, '1. 回答の出現率だけでは市場・期間の入力にならない', { 'font-size': 15.5, 'font-weight': 650, fill: C.a });
    T(S.gapA, 92, 182, '出現率 π が同じでも、市場ごとに以下が異なる：', { 'font-size': 14.5, fill: C.ink });
    [['質問数 N', 150], ['システムシェア ω', 338], ['認知確率 λ', 524]].forEach(function (bx) {
      el('rect', { x: bx[1] - 74, y: 202, width: 148, height: 48, rx: 8, fill: '#fff', stroke: C.a, 'stroke-width': 1.4 }, S.gapA);
      T(S.gapA, bx[1], 231, bx[0], { 'font-size': 14.5, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    });

    // Bottom block: carryover requires sequence contrast
    S.gapB = el('g', {}, g2);
    el('rect', { x: 70, y: 300, width: 556, height: 176, rx: 12, fill: '#F2F4F7', stroke: C.hair, 'stroke-width': 1.8 }, S.gapB);
    T(S.gapB, 92, 330, '2. 持ち越し効果により処置系列全体の比較が必要', { 'font-size': 15.5, 'font-weight': 650, fill: C.a });
    T(S.gapB, 92, 366, 'GEO あり (a_G=1)：', { 'font-size': 14, 'font-weight': 600, fill: C.b });
    T(S.gapB, 92, 412, 'GEO なし (a_G=0)：', { 'font-size': 14, 'font-weight': 600, fill: C.muted });
    for (var k = 0; k < 6; k++) {
      var xx = 250 + k * 58;
      var active = k >= 2;
      el('rect', { x: xx, y: 348, width: 44, height: 28, rx: 5, fill: active ? C.bsoft : '#fff', stroke: active ? C.b : C.hair, 'stroke-width': 1.4 }, S.gapB);
      T(S.gapB, xx + 22, 367, 't' + (k + 1), { 'font-size': 14, fill: active ? C.b : C.muted, 'text-anchor': 'middle' });
      el('rect', { x: xx, y: 394, width: 44, height: 28, rx: 5, fill: '#fff', stroke: C.hair, 'stroke-width': 1.4 }, S.gapB);
      T(S.gapB, xx + 22, 413, 't' + (k + 1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    }
    T(S.gapB, 92, 456, '※ ソース改訂は生成回答以外の経路（β_D Z_it）にも波及しうる', { 'font-size': 14, fill: C.muted });

    S.p2 = TZ.panel(g2, PX, 140, 'なぜ単純回帰では不十分か', C.a, [
      ['尺度要因が市場・期間で', 15],
      ['変動すると Hill の θ では', 15],
      ['吸収できない', 15],
      null,
      ['単期の係数ではなく', 15, C.muted],
      ['全期間の系列差 Δ_G を定義', 15, C.muted]
    ]);
    TZ.note(g2, '模式図');

    // ===== scene 3: GMMM pipeline =====
    var g3 = S.g[2];
    T(g3, 70, 92, 'GMMM：期待認知露出の構築から処置系列の比較まで', { 'font-size': 16, 'font-weight': 600, fill: C.ink });

    // Step 1: Measurement model
    S.m3 = el('g', {}, g3);
    el('rect', { x: 70, y: 122, width: 238, height: 156, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.m3);
    T(S.m3, 189, 152, '1. 測定モデル（η_M）', { 'font-size': 15.5, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.m3, 189, 184, 'GEO：E^G = Σ N ω π(z) λ', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(S.m3, 189, 212, 'GEM：E^P = μ^P(S^P) ρ^P', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(S.m3, 189, 246, '階層ロジット・ポアソンで推定', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    // Step 2: Carryover + Hill
    S.t3 = el('g', {}, g3);
    drawArrow(S.t3, 312, 200, 358, 200, C.b, 'mb');
    el('rect', { x: 364, y: 122, width: 262, height: 156, rx: 12, fill: '#fff', stroke: C.b, 'stroke-width': 2 }, S.t3);
    T(S.t3, 495, 152, '2. 持ち越し＋Hill 飽和（η_T）', { 'font-size': 15.5, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    var cx0 = 392, cx1 = 598, cy0 = 248, cy1 = 172;
    el('line', { x1: cx0, x2: cx1, y1: cy0, y2: cy0, stroke: C.ink, 'stroke-width': 1.2 }, S.t3);
    el('line', { x1: cx0, x2: cx0, y1: cy1, y2: cy0, stroke: C.ink, 'stroke-width': 1.2 }, S.t3);
    S.curve3 = el('polyline', { points: '', fill: 'none', stroke: C.b, 'stroke-width': 3 }, S.t3);
    T(S.t3, cx1, cy0 + 18, '持ち越し後入力 A', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // Step 3: Response & Contrast
    S.r3 = el('g', {}, g3);
    drawArrow(S.r3, 495, 282, 495, 322, C.b, 'mb');
    el('rect', { x: 70, y: 328, width: 556, height: 146, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.r3);
    T(S.r3, 94, 360, '3. 応答モデルと系列比較（縦断 g-formula）', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    T(S.r3, 94, 394, '応答：既存メディア + β_D Z + β_G H^G + β_P H^P + β_GP H^G H^P', { 'font-size': 14, fill: C.ink });
    T(S.r3, 94, 424, '処置効果：Δ_G = V(1, 1) − V(0, 1)（評価期間全体の差）', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });
    T(S.r3, 94, 454, 'カット事後分布は D_Y による η_M の更新を遮断し不確実性のみ伝播', { 'font-size': 14, fill: C.muted });

    S.p3 = TZ.panel(g3, PX, 140, 'GMMM の設計上の利点', C.b, [
      ['GEO なしでも E^G(0) > 0', 15],
      ['を自然に扱える', 15],
      null,
      ['無作為化実験の推定値も', 15, C.muted],
      ['尤度項として統合可能', 15, C.muted]
    ]);
    TZ.note(g3, '模式図');

    // ===== scene 4: real simulation numbers (Table 2 Vector RMSE + Tables 3 & 4 notes) =====
    var g4 = S.g[3];
    T(g4, 70, 82, '制御シミュレーションの係数ベクトル RMSE（論文の Table 2、低いほど良）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var rows = [
      ['Plug-in（変換固定）', 1.207, 'a'],
      ['Two-stage（事前分布）', 1.032, 'a'],
      ['Joint（変換推定）', 0.950, 'b'],
      ['Plug-in（変換推定）', 0.945, 'b'],
      ['Plug-in（真値・参考）', 0.882, 'm']
    ];
    var bx = 250, bs = 270; // 0.0 -> 1.4 maps to 0..378px (250..628)
    [0.0, 0.4, 0.8, 1.2].forEach(function (v) {
      el('line', { x1: bx + v * bs, x2: bx + v * bs, y1: 112, y2: 432, stroke: C.hair, 'stroke-width': 1 }, g4);
      el('text', { x: bx + v * bs, y: 456, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g4).textContent = v.toFixed(1);
    });
    el('line', { x1: bx, x2: bx, y1: 112, y2: 432, stroke: C.ink, 'stroke-width': 1.4 }, g4);
    S.b4 = [];
    rows.forEach(function (rw, i) {
      var y = 130 + i * 60;
      var col = rw[2] === 'b' ? C.b : (rw[2] === 'a' ? C.a : C.muted);
      T(g4, bx - 14, y + 24, rw[0], { 'font-size': 14.5, 'font-weight': rw[2] === 'b' ? 650 : 400, fill: rw[2] === 'b' ? C.b : C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: bx, y: y + 4, width: 0, height: 30, rx: 4, fill: col }, g4);
      var lab = T(g4, bx, y + 25, rw[1].toFixed(3), { 'font-size': 15, 'font-weight': 650, fill: col });
      S.b4.push({ rect: rect, lab: lab, w: rw[1] * bs, t0: 24.6 + i * 0.48 });
    });

    S.p4 = TZ.panel(g4, PX, 126, '総効果と成分誤差', C.ink, [
      ['推定出現率（Table 3・4）', 14, C.muted],
      null,
      ['Cut 総効果：17.326%', 15.5, C.b, 650],
      ['Joint 総効果：17.480%', 15, C.ink],
      null,
      ['GEO 入力成分：45.929%', 15, C.a, 650],
      ['成分誤差の相関：−0.556', 14.5, C.muted],
      ['（反対符号の誤差が相殺）', 14, C.muted]
    ]);
    TZ.note(g4, '論文の Table 2・Table 3・Table 4 の値から作図');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['係数 RMSE（変換推定）', '1.207 → 0.945'], ['実測回答（2モデル）', '2,240 件（33.8% / 27.8%）']],
      venue: 'ARXIV · 2609.11915 (2026)',
      title: ['Generative Marketing Mix Modeling:', 'A Causal Inference Framework Linking', 'GEO and GEM to Business Impact'],
      tsize: 24,
      lh: 33,
      sub: 'GEO と GEM を事業成果に結びつける因果推論の枠組み',
      authors: ['Masahiro Kato, Daiki Honma, Taka Kato'],
      url: 'arxiv.org/abs/2609.11915'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);

    // Scene 1
    S.est1.forEach(function (b, i) { b.setAttribute('opacity', seg(t, 0.4 + i * 0.4, 1.0 + i * 0.4)); });
    S.mmm1.setAttribute('opacity', seg(t, 0.9, 1.5));
    S.ai1.forEach(function (b, i) { b.setAttribute('opacity', seg(t, 2.0 + i * 0.6, 2.7 + i * 0.6)); });
    S.p1.setAttribute('opacity', seg(t, 3.6, 4.2));

    // Scene 2
    S.gapA.setAttribute('opacity', seg(t, 8.5, 9.2));
    S.gapB.setAttribute('opacity', seg(t, 10.2, 11.0));
    S.p2.setAttribute('opacity', seg(t, 11.4, 12.0));

    // Scene 3
    S.m3.setAttribute('opacity', seg(t, 16.5, 17.2));
    S.t3.setAttribute('opacity', seg(t, 17.8, 18.5));
    S.r3.setAttribute('opacity', seg(t, 19.2, 19.9));
    S.p3.setAttribute('opacity', seg(t, 20.0, 20.6));
    // Animate Hill curve over theta in [0.30, 0.70]
    var phase = seg(t, 18.2, 23.0);
    var theta = 0.30 + 0.40 * Math.sin(phase * Math.PI);
    var kappa = 0.70;
    var pts = [];
    for (var k = 0; k <= 40; k++) {
      var u = k / 40;
      var yv = (u === 0) ? 0 : Math.pow(u, kappa) / (Math.pow(u, kappa) + Math.pow(theta, kappa));
      pts.push((392 + u * 206).toFixed(1) + ',' + (248 - yv * 70).toFixed(1));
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
