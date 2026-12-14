// =====================================================================
// teaser-scenes.js — Lim & Shanthikumar, Relative Entropy, Exponential
// Utility, and Robust Dynamic Pricing (Operations Research 55(2), 2007).
// Player: shared ../../../assets/teaser-engine.js.
// Only the publisher/RePEc abstract and keywords were available: every scene
// is a schematic (labelled 模式図) built from the abstract. No numbers.
// Colours: orange = model error, adversarial measure, relative-entropy neighbourhood;
//          blue   = robust policy (Isaacs equation), exponential-utility equivalence.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '動的価格の方策は1つの需要モデルから計算するが、そのモデルは<span class="A">単純化されすぎていたり、較正が不十分だったり</span>する。', en: '' },
    { ja: '名目のモデルからのずれを<span class="A">相対エントロピー</span>で測り、その近傍の中で最悪の需要を考える。', en: '' },
    { ja: '売り手が価格を選び、相手が最悪の測度を選ぶ確率微分ゲームとして、<span class="B">Isaacs 方程式</span>から最適な方策を得る。', en: '' },
    { ja: '頑健な問題は、<span class="B">指数効用をもつモデルの不確かさのない収益管理</span>と同値になる。指数型の需要なら閉じた形で解ける。', en: '' },
    { ja: '需要モデルの誤りへの備えを、在庫つき動的価格の最適化の中に組み込んだ（抄録にもとづく）。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 610;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }

  function curve(ox, oy, w, h, f) {
    var d = '';
    for (var q = 0; q <= 40; q++) { var u = q / 40; d += (q ? 'L' : 'M') + (ox + u * w).toFixed(1) + ',' + (oy - f(u) * h).toFixed(1); }
    return d;
  }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };
    var ox = 80, oy = 420, w = 470, h = 260;
    function axes(g, ylab) {
      el('line', { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g);
      el('line', { x1: ox, y1: oy, x2: ox, y2: oy - h - 20, stroke: C.ink, 'stroke-width': 1.5 }, g);
      T(g, ox + w, oy + 28, '価格 ' + m('p'), { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
      T(g, ox + 8, oy - h - 26, ylab, { 'font-size': 14, fill: C.muted });
    }
    var nominal = function (u) { return 0.9 * Math.exp(-2 * u); };

    // ===== Scene 1: nominal model may be wrong =====
    var g1 = S.g[0];
    axes(g1, '需要の強度 λ(' + m('p') + ')');
    el('path', { d: curve(ox, oy, w, h, nominal), fill: 'none', stroke: C.ink, 'stroke-width': 2.6 }, g1);
    var rnd = H.rng(11);
    S.s1Pts = [];
    for (var i = 0; i < 18; i++) {
      var u = 0.05 + 0.9 * rnd();
      var v = Math.max(0.02, (0.9 * Math.exp(-2.6 * u) + 0.06) * (0.85 + 0.3 * rnd()));
      S.s1Pts.push(el('circle', { cx: ox + u * w, cy: oy - v * h, r: 5, fill: C.a, opacity: 0 }, g1));
    }
    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 150, '名目の需要モデル', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 188, '・在庫つきの1商品の動的価格', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 216, '・方策は1つのモデルから計算する', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 266, '実際の需要（点）はずれうる', { 'font-size': 15.5, 'font-weight': 700, fill: C.a });
    T(p1, PX, 294, '単純化・較正の不足', { 'font-size': 14.5, fill: C.a });
    T(g1, 940, 520, '抄録にもとづく模式図（点は例示）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: relative-entropy neighbourhood =====
    var g2 = S.g[1];
    axes(g2, '需要の強度 λ(' + m('p') + ')');
    S.s2Band = el('path', { d: '', fill: '#FCEBDF', stroke: 'none' }, g2);
    el('path', { d: curve(ox, oy, w, h, nominal), fill: 'none', stroke: C.ink, 'stroke-width': 2.6 }, g2);
    S.s2Worst = el('path', { d: '', fill: 'none', stroke: C.a, 'stroke-width': 2.6, 'stroke-dasharray': '7 4' }, g2);
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 150, '相対エントロピーの近傍', { 'font-size': 16.5, 'font-weight': 700, fill: C.a });
    T(p2, PX, 192, '名目のモデルとの相対エントロピーで', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 218, 'ずれの大きさを測る', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 266, '破線：近傍の中の最悪の需要', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(p2, PX, 314, '点過程の測度の変換（Girsanov）で', { 'font-size': 14.5, fill: C.muted });
    T(p2, PX, 338, '扱いやすい問題に書き直す', { 'font-size': 14.5, fill: C.muted });
    T(g2, 940, 520, '抄録にもとづく模式図（帯の幅は例示）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: game =====
    var g3 = S.g[2];
    var sel = el('g', {}, g3), nat = el('g', {}, g3);
    el('rect', { x: 80, y: 150, width: 200, height: 120, rx: 14, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, sel);
    T(sel, 180, 196, '売り手', { 'font-size': 19, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    T(sel, 180, 228, '価格（強度）を選ぶ', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(sel, 180, 252, 'max', { 'font-size': 16, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    el('rect', { x: 350, y: 150, width: 200, height: 120, rx: 14, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, nat);
    T(nat, 450, 196, '相手（自然）', { 'font-size': 19, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    T(nat, 450, 228, '最悪の測度を選ぶ', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(nat, 450, 252, 'min', { 'font-size': 16, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    S.s3Arrows = el('g', { opacity: 0 }, g3);
    el('line', { x1: 284, y1: 196, x2: 344, y2: 196, stroke: C.muted, 'stroke-width': 2 }, S.s3Arrows);
    el('polygon', { points: '340,191 340,201 348,196', fill: C.muted }, S.s3Arrows);
    el('line', { x1: 346, y1: 228, x2: 286, y2: 228, stroke: C.muted, 'stroke-width': 2 }, S.s3Arrows);
    el('polygon', { points: '290,223 290,233 282,228', fill: C.muted }, S.s3Arrows);
    S.s3Eq = at(19.5, el('g', {}, g3));
    el('rect', { x: 80, y: 320, width: 470, height: 80, rx: 12, fill: '#FFFFFF', stroke: C.b, 'stroke-width': 1.8 }, S.s3Eq);
    T(S.s3Eq, 315, 356, 'Isaacs 方程式', { 'font-size': 18, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    T(S.s3Eq, 315, 384, '確率微分ゲームの価値関数の方程式', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX, 150, '確率微分ゲーム', { 'font-size': 16.5, 'font-weight': 700, fill: C.b });
    T(p3, PX, 192, '頑健な最適な方策を', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 218, 'Isaacs 方程式から得る', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 266, 'max と min を入れ替えられる', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    T(p3, PX, 292, '条件も示す', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    T(g3, 940, 520, '抄録にもとづく模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: equivalence =====
    var g4 = S.g[3];
    var L = el('g', {}, g4), R = at(26.2, el('g', {}, g4));
    el('rect', { x: 70, y: 150, width: 220, height: 200, rx: 14, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, L);
    T(L, 180, 190, '頑健な問題', { 'font-size': 18, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    T(L, 180, 230, 'モデルの誤りに対する', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(L, 180, 254, '最悪の場合の収益', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(L, 180, 300, 'max-min', { 'font-size': 20, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    S.s4Eq = el('text', { x: 320, y: 262, 'font-size': 40, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle', opacity: 0 }, g4);
    S.s4Eq.textContent = '＝';
    el('rect', { x: 350, y: 150, width: 220, height: 200, rx: 14, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, R);
    T(R, 460, 190, '指数効用の問題', { 'font-size': 18, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    T(R, 460, 230, 'モデルの不確かさなし', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(R, 460, 254, 'リスクを避ける売り手', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(R, 460, 300, 'max E[−e' + '<tspan baseline-shift="super" font-size="12">−θX</tspan>]', { 'font-size': 18, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    var p4 = at(25.0, el('g', {}, g4));
    T(p4, PX, 150, '指数効用との同値性', { 'font-size': 16.5, 'font-weight': 700, fill: C.b });
    T(p4, PX, 192, '頑健さ ＝ リスク回避', { 'font-size': 20, 'font-weight': 700, fill: C.b });
    T(p4, PX, 240, '指数型の名目の需要では', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 266, '閉じた形の解がある', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 314, '右の式の形は解説者が補った', { 'font-size': 14, fill: C.muted });
    T(p4, PX, 338, '一般的な指数効用の表し方', { 'font-size': 14, fill: C.muted });
    T(g4, 940, 520, '抄録にもとづく模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: summary + title card =====
    var g5 = S.g[4];
    var card5 = at(32.4, el('g', {}, g5));
    var boxes = [
      { x: 76,  t: '不確かさの尺度', v: '相対エントロピー', s: '点過程の測度の変換', col: C.a, bg: '#FCEBDF' },
      { x: 356, t: '解き方', v: 'Isaacs 方程式', s: '確率微分ゲーム', col: C.b, bg: C.bsoft },
      { x: 636, t: '同値な問題', v: '指数効用', s: 'モデルの不確かさなし', col: C.b, bg: C.bsoft }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card5);
      T(card5, b.x + 126, 144, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card5, b.x + 126, 184, b.v, { 'font-size': 22, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card5, b.x + 126, 212, b.s, { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card5);
    T(card5, 76, 304, 'Operations Research 55(2), 2007', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card5, 76, 344, 'Relative Entropy, Exponential Utility,', { 'font-size': 24, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 376, 'and Robust Dynamic Pricing', { 'font-size': 24, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 420, 'Andrew E. B. Lim · J. George Shanthikumar (UC Berkeley)', { 'font-size': 14.5, fill: C.muted });
    T(card5, 76, 456, 'https://doi.org/10.1287/opre.1070.0385', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

    S.ox = ox; S.oy = oy; S.w = w; S.h = h; S.nominal = nominal;
    return S;
  }

  function render(S, t) {
    for (var i = 0; i < 5; i++) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      var op = seg(t, a, a + 0.45) * (1 - seg(t, b - 0.35, b));
      S.g[i].setAttribute('opacity', op.toFixed(3));
      S.g[i].setAttribute('visibility', op > 0.005 ? 'visible' : 'hidden');
    }
    items.forEach(function (it) {
      it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.5).toFixed(3));
    });
    S.s1Pts.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 1.5 + i * 0.2, 1.8 + i * 0.2).toFixed(3)); });

    // Scene 2: band widens, worst case slides to the lower edge
    var k = seg(t, 9.2, 12.0), kw = seg(t, 12.4, 14.0);
    var up = '', lo = '';
    for (var q = 0; q <= 40; q++) {
      var u = q / 40, v = S.nominal(u);
      var x = (S.ox + u * S.w).toFixed(1);
      up += (q ? 'L' : 'M') + x + ',' + (S.oy - v * (1 + 0.1 * k) * S.h).toFixed(1);
      lo = 'L' + x + ',' + (S.oy - v * (1 - 0.35 * k) * S.h).toFixed(1) + lo;
    }
    S.s2Band.setAttribute('d', up + lo + 'Z');
    var wd = '';
    for (var r = 0; r <= 40; r++) {
      var uu = r / 40;
      wd += (r ? 'L' : 'M') + (S.ox + uu * S.w).toFixed(1) + ',' + (S.oy - S.nominal(uu) * (1 - 0.32 * k) * S.h).toFixed(1);
    }
    S.s2Worst.setAttribute('d', wd);
    S.s2Worst.setAttribute('opacity', kw.toFixed(3));

    S.s3Arrows.setAttribute('opacity', seg(t, 18.0, 18.6).toFixed(3));
    S.s4Eq.setAttribute('opacity', seg(t, 27.0, 27.5).toFixed(3));
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 30.5
  });
})();
