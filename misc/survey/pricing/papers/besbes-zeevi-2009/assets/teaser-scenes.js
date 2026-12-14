// =====================================================================
// teaser-scenes.js — Besbes & Zeevi, Dynamic Pricing Without Knowing the
// Demand Function: Risk Bounds and Near-Optimal Algorithms (OR 57(6), 2009).
// Player: shared ../../../assets/teaser-engine.js.
// All scenes are schematics (labelled 模式図). Rates are those of
// Propositions 1–5 of the authors' accepted manuscript (Dec. 2007).
// The log-log lines in scene 4 are drawn with the theoretical slopes only.
// Colours: orange = unknown demand, regret, lower bounds, error sources;
//          blue   = explore-then-exploit policies and their upper bounds.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '在庫を期限までに売るが、価格で需要の強度がどう変わるかを知らない。<span class="A">需要関数を知っている場合との収益の差</span>を regret として測る。', en: '' },
    { ja: '期間の最初に<span class="B">格子の価格を順に試して需要を推定</span>し、残りの期間は1つの価格に固定する。', en: '' },
    { ja: '探索の長さ、格子の粗さ、ポアソンの雑音の<span class="A">3つの誤差</span>を釣り合わせると、regret は <span class="B">n<sup>−1/4</sup></span> のオーダー（対数の因子を除く）。', en: '' },
    { ja: 'パラメトリックな族なら <span class="B">n<sup>−1/3</sup></span>。どの方策も <span class="A">n<sup>−1/2</sup></span> より小さくはできず、パラメータが1つならそこに届く。', en: '' },
    { ja: '需要関数を知らないことの代償を、在庫と期限のある価格設定で、上界と下界の形で示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 610;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sup(s, sz) { return '<tspan baseline-shift="super" font-size="' + (sz || 16) + '">' + s + '</tspan>'; }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: unknown demand curve, inventory and deadline =====
    var g1 = S.g[0];
    var ox = 80, oy = 420, w = 460, h = 260;
    el('line', { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: ox, y1: oy, x2: ox, y2: oy - h - 20, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, ox + w, oy + 28, '価格 ' + m('p'), { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g1, ox + 8, oy - h - 26, '需要の強度 λ(' + m('p') + ')（どれが本当か分からない）', { 'font-size': 14, fill: C.muted });
    S.s1 = [];
    var curves = [
      function (u) { return 0.95 * Math.exp(-2.2 * u); },
      function (u) { return Math.max(0, 0.9 - 0.95 * u); },
      function (u) { return 0.85 / (1 + Math.exp(8 * (u - 0.45))); },
      function (u) { return 0.75 * Math.exp(-1.2 * u) - 0.1 * u; }
    ];
    curves.forEach(function (f, i) {
      var d = '';
      for (var q = 0; q <= 40; q++) {
        var u = q / 40;
        d += (q ? 'L' : 'M') + (ox + u * w).toFixed(1) + ',' + (oy - Math.max(0, f(u)) * h).toFixed(1);
      }
      var p = el('path', { d: d, fill: 'none', stroke: i === 2 ? C.a : C.gray, 'stroke-width': i === 2 ? 2.6 : 1.8, 'stroke-dasharray': '900', 'stroke-dashoffset': 900 }, g1);
      S.s1.push({ p: p, i: i });
    });
    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 150, '在庫つきの価格設定', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 188, '・在庫 ' + m('x') + ' を期間 ' + m('T') + ' のうちに売る', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 216, '・需要は強度 λ(' + m('p') + ') のポアソン過程', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 264, 'regret = 1 − ' + m('J') + sup('π', 11) + ' / ' + m('J') + sup('D', 11), { 'font-size': 19, 'font-weight': 700, fill: C.a });
    T(p1, PX, 294, m('J') + sup('D', 11) + '：需要関数を知るときの確定的な問題の値', { 'font-size': 14, fill: C.ink });
    T(p1, PX, 342, '在庫と需要を同時に ' + m('n') + ' 倍にした', { 'font-size': 14.5, fill: C.muted });
    T(p1, PX, 366, '大規模な市場で、最悪の場合を評価する', { 'font-size': 14.5, fill: C.muted });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: explore on a grid, then exploit =====
    var g2 = S.g[1];
    var tx = 70, ty = 330, tw = 480;
    el('line', { x1: tx, y1: ty, x2: tx + tw, y2: ty, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, tx, ty + 24, '0', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    T(g2, tx + 170, ty + 24, 'τ', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g2, tx + tw, ty + 24, m('T'), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g2, tx, ty + 56, '時間', { 'font-size': 14, fill: C.muted });
    var kap = 6, sw = 170 / kap;
    S.s2 = [];
    for (var k = 0; k < kap; k++) {
      var ph = 40 + k * 26;
      var r = el('rect', { x: tx + k * sw, y: ty - ph, width: sw - 2, height: ph, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.3, opacity: 0 }, g2);
      S.s2.push({ r: r, k: k });
    }
    T(g2, tx + 85, 150, '探索：' + m('κ') + ' 個の価格を τ/' + m('κ') + ' ずつ', { 'font-size': 14.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    S.s2Exp = el('rect', { x: tx + 172, y: ty - 118, width: 0, height: 118, fill: C.b, opacity: 0.85 }, g2);
    S.s2Lab = at(13.0, el('g', {}, g2));
    T(S.s2Lab, tx + 325, ty - 52, '活用：' + m('p̂') + ' を示し続ける', { 'font-size': 15, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 150, 'Algorithm 1（非パラメトリック）', { 'font-size': 16.5, 'font-weight': 700, fill: C.b });
    T(p2, PX, 194, m('p̂') + sub('u') + '：推定した収益が最大の価格', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 222, m('p̂') + sub('c') + '：在庫をちょうど売り切る価格', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 268, m('p̂') + ' = max{' + m('p̂') + sub('c') + ', ' + m('p̂') + sub('u') + '}', { 'font-size': 22, 'font-weight': 700, fill: C.b });
    T(p2, PX, 314, '需要関数が既知のときの', { 'font-size': 14.5, fill: C.muted });
    T(p2, PX, 338, '確定的な問題の解の形をまねる', { 'font-size': 14.5, fill: C.muted });
    T(g2, 940, 520, '模式図（価格の高さは例示）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    function sub(s) { return '<tspan baseline-shift="sub" font-size="11">' + s + '</tspan>'; }

    // ===== Scene 3: three error sources =====
    var g3 = S.g[2];
    var bars = [
      { lab: '探索の損失', f: 'τ', col: C.a },
      { lab: '格子の粗さ', f: '1/' + m('κ'), col: C.a },
      { lab: 'ポアソンの雑音', f: '(' + m('n') + 'τ/' + m('κ') + ')' + sup('−1/2', 12), col: C.a }
    ];
    S.s3 = [];
    bars.forEach(function (b, i) {
      var y = 170 + i * 90;
      T(g3, 80, y - 12, b.lab + '　' + b.f, { 'font-size': 15, 'font-weight': 650, fill: C.ink });
      el('rect', { x: 80, y: y, width: 460, height: 30, rx: 6, fill: C.panel }, g3);
      var r = el('rect', { x: 80, y: y, width: 100, height: 30, rx: 6, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.5 }, g3);
      S.s3.push({ r: r, i: i });
    });
    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX, 150, '3つの誤差の釣り合い', { 'font-size': 16.5, 'font-weight': 700, fill: C.a });
    T(p3, PX, 192, 'τ ≍ ' + m('n') + sup('−1/4', 12) + '、' + m('κ') + ' ≍ ' + m('n') + sup('1/4', 12), { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p3, PX, 258, m('C') + '(log ' + m('n') + ')' + sup('1/2', 14) + ' / ' + m('n') + sup('1/4', 14), { 'font-size': 32, 'font-weight': 700, fill: C.b });
    T(p3, PX, 296, 'Proposition 1 の上界', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 344, '需要関数は有界・リプシッツ連続で、', { 'font-size': 14.5, fill: C.muted });
    T(p3, PX, 368, '収益の率に最低限の大きさがある族', { 'font-size': 14.5, fill: C.muted });
    T(g3, 940, 520, '模式図（棒の長さは例示）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: log-log slopes =====
    var g4 = S.g[3];
    var lx = 90, ly = 430, lw = 440, lh = 280;
    el('line', { x1: lx, y1: ly, x2: lx + lw, y2: ly, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: lx, y1: ly, x2: lx, y2: ly - lh, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    T(g4, lx + lw, ly + 28, 'log ' + m('n'), { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g4, lx + 8, ly - lh - 8, 'log regret（傾きだけを描いた模式図）', { 'font-size': 14, fill: C.muted });
    var lines = [
      { s: 0.25, lab: '非パラメトリック −1/4', col: C.b, dash: '' },
      { s: 1 / 3, lab: 'パラメトリック −1/3', col: C.b, dash: '7 4' },
      { s: 0.5, lab: '下界 −1/2', col: C.a, dash: '' }
    ];
    S.s4 = [];
    lines.forEach(function (L, i) {
      var y0 = ly - lh + 20, y1 = y0 + L.s * lw * 0.9;
      var ln = el('line', { x1: lx + 10, y1: y0, x2: lx + 10, y2: y0, stroke: L.col, 'stroke-width': 3, 'stroke-dasharray': L.dash }, g4);
      var tx4 = el('g', {}, g4);
      el('line', { x1: lx + 20, y1: ly - 86 + i * 26, x2: lx + 50, y2: ly - 86 + i * 26, stroke: L.col, 'stroke-width': 3, 'stroke-dasharray': L.dash }, tx4);
      T(tx4, lx + 58, ly - 81 + i * 26, L.lab, { 'font-size': 13.5, 'font-weight': 700, fill: L.col });
      tx4.setAttribute('opacity', 0);
      S.s4.push({ ln: ln, y0: y0, y1: y1, tx: tx4, i: i });
    });
    var p4 = at(25.0, el('g', {}, g4));
    T(p4, PX, 150, 'パラメトリック（Proposition 3）', { 'font-size': 16.5, 'font-weight': 700, fill: C.b });
    T(p4, PX, 196, m('C') + '(log ' + m('n') + ')' + sup('1/2', 12) + ' / ' + m('n') + sup('1/3', 12), { 'font-size': 24, 'font-weight': 700, fill: C.b });
    T(p4, PX, 250, '下界（Proposition 2・4）', { 'font-size': 16.5, 'font-weight': 700, fill: C.a });
    T(p4, PX, 292, m('C') + '′ / ' + m('n') + sup('1/2', 12), { 'font-size': 24, 'font-weight': 700, fill: C.a });
    T(p4, PX, 338, 'パラメータが1つなら多段の方策で', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 362, '対数の因子を除いて下界に届く', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 386, '（Proposition 5）', { 'font-size': 14.5, fill: C.ink });
    T(g4, 940, 520, '模式図（傾きは理論の指数）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: summary + title card =====
    var g5 = S.g[4];
    var card5 = at(32.4, el('g', {}, g5));
    var boxes = [
      { x: 76,  t: '非パラメトリック', v: m('n') + sup('−1/4', 15), s: 'Proposition 1（対数の因子つき）', col: C.b, bg: C.bsoft },
      { x: 356, t: 'パラメトリック', v: m('n') + sup('−1/3', 15), s: 'Proposition 3（対数の因子つき）', col: C.b, bg: C.bsoft },
      { x: 636, t: '下界', v: m('n') + sup('−1/2', 15), s: 'Proposition 2・4', col: C.a, bg: '#FCEBDF' }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card5);
      T(card5, b.x + 126, 144, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card5, b.x + 126, 186, b.v, { 'font-size': 28, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card5, b.x + 126, 212, b.s, { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card5);
    T(card5, 76, 304, 'Operations Research 57(6), 2009', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card5, 76, 344, 'Dynamic Pricing Without Knowing the Demand Function:', { 'font-size': 24, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 376, 'Risk Bounds and Near-Optimal Algorithms', { 'font-size': 24, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 420, 'Omar Besbes (Wharton) · Assaf Zeevi (Columbia)', { 'font-size': 14.5, fill: C.muted });
    T(card5, 76, 456, 'https://doi.org/10.1287/opre.1080.0640', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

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

    // Scene 1
    S.s1.forEach(function (c) {
      c.p.setAttribute('stroke-dashoffset', (900 * (1 - seg(t, 0.6 + c.i * 0.8, 2.2 + c.i * 0.8))).toFixed(1));
    });

    // Scene 2
    S.s2.forEach(function (d) {
      d.r.setAttribute('opacity', seg(t, 9.0 + d.k * 0.5, 9.4 + d.k * 0.5).toFixed(3));
    });
    S.s2Exp.setAttribute('width', (308 * seg(t, 12.2, 14.0)).toFixed(1));

    // Scene 3: tau grows -> first bar grows, noise shrinks; settle at balance
    var k3 = seg(t, 17.5, 20.0), k3b = seg(t, 20.5, 22.5);
    var lens = [
      100 + 260 * k3 - 220 * k3b,
      100 + 260 * k3 - 220 * k3b,
      420 - 300 * k3 + 20 * k3b
    ];
    S.s3.forEach(function (d) { d.r.setAttribute('width', Math.max(20, lens[d.i]).toFixed(1)); });

    // Scene 4
    S.s4.forEach(function (d) {
      var k = seg(t, 24.6 + d.i * 0.9, 25.8 + d.i * 0.9);
      d.ln.setAttribute('x2', (100 + 420 * k).toFixed(1));
      d.ln.setAttribute('y2', (d.y0 + (d.y1 - d.y0) * k).toFixed(1));
      d.tx.setAttribute('opacity', seg(t, 25.8 + d.i * 0.9, 26.2 + d.i * 0.9).toFixed(3));
    });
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
