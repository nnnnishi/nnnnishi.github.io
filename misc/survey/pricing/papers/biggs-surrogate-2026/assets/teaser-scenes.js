// =====================================================================
// teaser-scenes.js — Biggs, Convex Surrogate Loss Functions for Contextual
// Pricing with Transaction Data (Management Science, arXiv:2202.10944).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 draws a schematic
// curve through the exact values of Corollaries 1, 2 and 4 (c, 1/e, 0.7715
// at c = 0.8234). Scene 5 summarises Corollaries 4 and 8 with the title card.
// Colours: orange = predict-then-optimise with a non-convex revenue surface;
//          blue   = the convex hinge / quantile pricing losses.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '残っているのは過去に出した価格と<span class="B">買ったかどうか</span>だけ。評価額も、別の価格での反応も見えない。', en: '' },
    { ja: '需要を推定してから最適化すると、複雑なモデルほど<span class="A">推定した収益が非凸</span>になり、局所解に捕まりやすい。', en: '' },
    { ja: '<span class="B">ヒンジ型の損失</span>は売れたら上げ、売れなければ下げる。凸で、最小化点は評価額の期待値の c 倍になる。', en: '' },
    { ja: '対数凹のどんな評価額の分布でも、<span class="B">c = 0.8234 で最適な収益の 0.7715 倍以上</span>を保証する。', en: '' },
    { ja: '分位点型は売れた取引だけで <span class="B">0.749 倍</span>を保証する。線形の価格方策なら学習は凸最適化で済む。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 610;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sub(b, s) { return m(b) + '<tspan baseline-shift="sub" font-size="11">' + s + '</tspan>'; }

  function build(svg) {
    var St = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: transaction data =====
    var g1 = St.g[0];
    var cols = ['顧客の特徴量 ' + m('X'), '出した価格 ' + m('P'), '買った ' + m('Y'), '評価額 ' + m('V')];
    var cx = [100, 260, 380, 470];
    cols.forEach(function (c, i) {
      T(g1, cx[i], 130, c, { 'font-size': 14.5, 'font-weight': 700, fill: i === 3 ? C.muted : C.ink });
    });
    el('line', { x1: 90, y1: 142, x2: 560, y2: 142, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    var rows = [
      ['30 代・単身', '¥420', 1], ['50 代・家族', '¥520', 0], ['20 代・単身', '¥380', 1],
      ['40 代・家族', '¥450', 1], ['60 代・夫婦', '¥560', 0], ['30 代・家族', '¥400', 0]
    ];
    rows.forEach(function (r, i) {
      var y = 178 + i * 40;
      var g = at(0.6 + i * 0.35, el('g', {}, g1));
      T(g, cx[0], y, r[0], { 'font-size': 14, fill: C.ink });
      T(g, cx[1], y, r[1], { 'font-size': 14, fill: C.ink });
      T(g, cx[2] + 14, y, r[2] ? '○' : '×', { 'font-size': 16, 'font-weight': 700, fill: r[2] ? C.b : C.a, 'text-anchor': 'middle' });
      T(g, cx[3] + 22, y, '?', { 'font-size': 16, 'font-weight': 700, fill: C.muted, 'text-anchor': 'middle' });
    });
    var p1 = at(3.4, el('g', {}, g1));
    T(p1, PX, 160, '取引データからの個別価格', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 200, '過去の価格方策 φ(' + m('P') + ' | ' + m('X') + ') は既知', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 228, m('Y') + ' = 1{' + m('P') + ' ≤ ' + m('V') + '} だけが見える', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 280, '別の価格での反応は観測できない', { 'font-size': 14.5, fill: C.muted });
    T(p1, PX, 306, '観測は過去の価格方策に左右される', { 'font-size': 14.5, fill: C.muted });
    T(g1, 940, 520, '模式図（数値は架空）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: non-convex estimated revenue =====
    var g2 = St.g[1];
    var ox = 90, oy = 420, w = 460, h = 260;
    el('line', { x1: ox, y1: oy, x2: ox + w + 10, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: ox, y1: oy, x2: ox, y2: oy - h - 20, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, ox - 6, oy - h - 30, '推定した収益', { 'font-size': 15, fill: C.muted });
    T(g2, ox + w + 10, oy + 28, '価格', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    var pts = [];
    for (var i = 0; i <= 60; i++) {
      var u = i / 60;
      var base = 0.75 * Math.sin(Math.PI * u);
      var wig = 0.16 * Math.sin(9 * Math.PI * u) * Math.sin(Math.PI * u);
      var step = (u > 0.62 && u < 0.7) ? 0.12 : 0;
      pts.push([ox + u * w, oy - (base + wig + step) * h]);
    }
    St.s2Path = el('path', { d: 'M' + pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' L'), fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '1600', 'stroke-dashoffset': '1600' }, g2);
    St.s2Ball = el('circle', { cx: 0, cy: 0, r: 9, fill: C.a, opacity: 0 }, g2);
    St.s2Pts = pts;
    St.s2Peak = 2;
    for (var q = 3; q < 59; q++) { if (pts[q][1] < pts[q - 1][1] && pts[q][1] <= pts[q + 1][1]) { St.s2Peak = q; if (q > 8) break; } }
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 160, '予測してから最適化', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    T(p2, PX, 198, '1. 需要（購買確率）を木やNNで推定', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 226, '2. 価格 × 推定需要 を最大化', { 'font-size': 14.5, fill: C.ink });
    var p2b = at(11.8, el('g', {}, g2));
    T(p2b, PX, 280, '・推定した収益が非凸で局所解がある', { 'font-size': 14.5, fill: C.a });
    T(p2b, PX, 308, '・単純なモデルは関係を表しきれない', { 'font-size': 14.5, fill: C.ink });
    T(p2b, PX, 336, '・得られる収益の保証がない', { 'font-size': 14.5, fill: C.ink });
    T(g2, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: hinge loss =====
    var g3 = St.g[2];
    var ax = 90, ay = 400, aw = 460, ah = 230;
    el('line', { x1: ax, y1: ay, x2: ax + aw + 10, y2: ay, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: ax, y1: ay, x2: ax, y2: ay - ah - 20, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, ax - 6, ay - ah - 30, '期待損失（凸）', { 'font-size': 15, fill: C.muted });
    T(g3, ax + aw + 10, ay + 52, '新しい価格 π(' + m('X') + ')', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    var minU = 0.45;
    var cp = [];
    for (var j = 0; j <= 50; j++) {
      var uu = j / 50, d = uu - minU;
      var val = d < 0 ? 0.55 * d * d * 3.2 + 0.10 : 0.9 * d * d * 3.2 + 0.10;
      cp.push((ax + uu * aw).toFixed(1) + ',' + (ay - Math.min(val, 1.05) * ah).toFixed(1));
    }
    St.s3Curve = el('path', { d: 'M' + cp.join(' L'), fill: 'none', stroke: C.b, 'stroke-width': 3.2, 'stroke-dasharray': '1400', 'stroke-dashoffset': '1400' }, g3);
    var mx = ax + minU * aw;
    St.s3Min = at(20.0, el('g', {}, g3));
    el('line', { x1: mx, y1: ay - 0.10 * ah - 4, x2: mx, y2: ay, stroke: C.b, 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }, St.s3Min);
    el('circle', { cx: mx, cy: ay - 0.10 * ah, r: 7, fill: C.b }, St.s3Min);
    T(St.s3Min, mx, ay + 26, sub('p', 'h') + ' = ' + m('c') + '·E[' + m('V') + ' | ' + m('X') + ']', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    var mx2 = ax + 0.56 * aw;
    el('line', { x1: mx2, y1: ay - 4, x2: mx2, y2: ay + 4, stroke: C.muted, 'stroke-width': 1.5 }, St.s3Min);
    T(St.s3Min, mx2 + 6, ay - 10, 'E[' + m('V') + ' | ' + m('X') + ']', { 'font-size': 13, fill: C.muted });
    var p3 = at(16.6, el('g', {}, g3));
    T(p3, PX, 150, 'ヒンジ型の価格損失', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p3, PX, 188, '売れた取引：' + m('P') + ' より低い価格を罰する', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 214, '売れない取引：' + m('P') + ' より高い価格を罰する', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 240, '重み 1/φ(' + m('P') + ' | ' + m('X') + ') で過去の偏りを補正', { 'font-size': 14.5, fill: C.ink });
    var p3b = at(20.6, el('g', {}, g3));
    T(p3b, PX, 296, '評価額を見ずに最小化点が決まる', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(p3b, PX, 324, '（Lemma 1）', { 'font-size': 14, fill: C.muted });
    T(g3, 940, 520, '模式図（論文 Definition 1・Lemma 1）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: revenue-ratio bound vs c =====
    var g4 = St.g[3];
    var bx = 100, by = 420, bw = 440, bh = 280;
    function X(c) { return bx + c * bw; }
    function Y(r) { return by - r * bh; }
    el('line', { x1: bx, y1: by, x2: bx + bw + 10, y2: by, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: bx, y1: by, x2: bx, y2: by - bh - 20, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    T(g4, bx - 6, by - bh - 30, '最悪の場合の収益比 ' + m('R') + '(' + sub('p', 'h') + ') / ' + m('R') + '(' + m('p') + '*)', { 'font-size': 15, fill: C.muted });
    T(g4, bx + bw + 10, by + 30, m('c'), { 'font-size': 16, fill: C.muted, 'text-anchor': 'end' });
    [0, 0.5, 1].forEach(function (c) {
      T(g4, X(c), by + 22, String(c), { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    });
    [0.5, 1].forEach(function (r) {
      el('line', { x1: bx - 4, y1: Y(r), x2: bx, y2: Y(r), stroke: C.ink, 'stroke-width': 1.5 }, g4);
      T(g4, bx - 8, Y(r) + 5, String(r), { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    });
    var bp = [];
    for (var k = 0; k <= 80; k++) {
      var c = k / 80, r;
      if (c <= 0.5) r = c;
      else if (c <= 0.8234) { var s = (c - 0.5) / 0.3234; r = 0.5 + (0.7715 - 0.5) * (1 - (1 - s) * (1 - s)) * 0.9 + (0.7715 - 0.5) * 0.1 * s; }
      else { var s2 = (c - 0.8234) / 0.1766; r = 0.7715 - (0.7715 - 0.3679) * Math.pow(s2, 1.3); }
      bp.push(X(c).toFixed(1) + ',' + Y(r).toFixed(1));
    }
    St.s4Curve = el('path', { d: 'M' + bp.join(' L'), fill: 'none', stroke: C.b, 'stroke-width': 3.2, 'stroke-dasharray': '1400', 'stroke-dashoffset': '1400' }, g4);
    var pk = at(27.4, el('g', {}, g4));
    el('line', { x1: X(0.8234), y1: Y(0.7715), x2: X(0.8234), y2: by, stroke: C.b, 'stroke-width': 1.4, 'stroke-dasharray': '4 3' }, pk);
    el('circle', { cx: X(0.8234), cy: Y(0.7715), r: 7, fill: C.b }, pk);
    T(pk, X(0.8234) - 10, Y(0.7715) - 16, '0.7715（c = 0.8234）', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'end' });
    var e1 = at(28.4, el('g', {}, g4));
    el('circle', { cx: X(1), cy: Y(0.3679), r: 6, fill: C.a }, e1);
    T(e1, X(1) + 12, Y(0.3679) + 34, 'c = 1 で 1/e', { 'font-size': 13.5, fill: C.a, 'text-anchor': 'end' });
    var p4 = at(24.8, el('g', {}, g4));
    T(p4, PX, 160, '対数凹の分布の中で最悪の場合', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    T(p4, PX, 198, '・c ≤ 0.5：比は c（Corollary 1）', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 226, '・c = 1：比は 1/e ≈ 0.368（Corollary 2）', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 254, '・c = 0.8234：0.7715（Corollary 4）', { 'font-size': 14.5, 'font-weight': 700, fill: C.b });
    T(p4, PX, 304, '期待値より少し低めにつけるのが安全', { 'font-size': 14.5, fill: C.muted });
    T(p4, PX, 330, '（高すぎると売上ゼロになるため）', { 'font-size': 14.5, fill: C.muted });
    T(g4, 940, 520, '概形の模式図（3 点の値は Corollary 1・2・4）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: summary + title =====
    var g5 = St.g[4];
    var card = at(32.3, el('g', {}, g5));
    var boxes = [
      { x: 76, t: 'ヒンジ型（c = 0.8234）', v: '≥ 0.7715', s: 'Corollary 4（タイト）', col: C.b, bg: C.bsoft },
      { x: 356, t: '分位点型（τ = 0.209）', v: '≥ 0.749', s: 'Corollary 8（売れた取引だけ）', col: C.b, bg: C.bsoft },
      { x: 636, t: '線形の価格方策', v: '凸最適化', s: '汎化の上界（Lemma 8）', col: C.ink, bg: C.panel }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 100, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card);
      T(card, b.x + 126, 132, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 174, b.v, { 'font-size': 27, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 204, b.s, { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 256, x2: 888, y2: 256, stroke: C.hair, 'stroke-width': 1.5 }, card);
    T(card, 76, 294, 'Management Science · 2026 · arXiv:2202.10944', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card, 76, 338, 'Convex Surrogate Loss Functions for Contextual', { 'font-size': 26, 'font-weight': 700, fill: C.ink });
    T(card, 76, 372, 'Pricing with Transaction Data', { 'font-size': 26, 'font-weight': 700, fill: C.ink });
    T(card, 76, 414, 'Max Biggs (Darden School of Business, University of Virginia)', { 'font-size': 14.5, fill: C.muted });
    T(card, 76, 450, 'https://doi.org/10.1287/mnsc.2023.00122', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

    return St;
  }

  function render(St, t) {
    for (var i = 0; i < 5; i++) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      var op = seg(t, a, a + 0.45) * (1 - seg(t, b - 0.35, b));
      St.g[i].setAttribute('opacity', op.toFixed(3));
      St.g[i].setAttribute('visibility', op > 0.005 ? 'visible' : 'hidden');
    }
    items.forEach(function (it) { it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.5).toFixed(3)); });

    // Scene 2: draw curve, then a ball climbs and gets stuck at a local peak
    St.s2Path.setAttribute('stroke-dashoffset', (1600 * (1 - seg(t, 8.4, 10.6))).toFixed(1));
    var kb = seg(t, 11.0, 13.6);
    var idx = Math.round(Math.max(0, St.s2Peak - 6) + kb * Math.min(6, St.s2Peak)); // climb to the first local peak
    var p = St.s2Pts[idx];
    St.s2Ball.setAttribute('cx', p[0].toFixed(1));
    St.s2Ball.setAttribute('cy', (p[1] - 9).toFixed(1));
    St.s2Ball.setAttribute('opacity', seg(t, 10.8, 11.2).toFixed(3));

    // Scene 3 / 4: draw curves
    St.s3Curve.setAttribute('stroke-dashoffset', (1400 * (1 - seg(t, 17.6, 19.8))).toFixed(1));
    St.s4Curve.setAttribute('stroke-dashoffset', (1400 * (1 - seg(t, 25.2, 27.4))).toFixed(1));
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 38
  });
})();
