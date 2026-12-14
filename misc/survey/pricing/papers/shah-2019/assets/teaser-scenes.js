// =====================================================================
// teaser-scenes.js — Shah, Johari & Blanchet, Semi-Parametric Dynamic
// Contextual Pricing (NeurIPS 2019, arXiv:1901.02045).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–4 are schematics (labelled 模式図). Scene 5 shows Theorem 1,
// the Decoupled DEEP-C rate (Sec. 3.2) and the percentile results stated
// in Sec. 5, with the title card.
// Colours: orange = parametric-noise / decoupled approaches;
//          blue   = semi-parametric model, DEEP-C free exploration.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '顧客の特徴量を見て価格を出すが、見えるのは<span class="A">買ったかどうかだけ</span>で、評価額そのものは見えない。', en: '' },
    { ja: '評価額の対数を「特徴量の線形関数」と<span class="B">分布を仮定しない残差</span>の和とする準パラメトリックなモデルを置く。', en: '' },
    { ja: '1 つの価格は多くの「係数と倍率の組」に同時に当てはまり、<span class="B">1 回の観測で多数のセルを更新できる</span>（free exploration）。', en: '' },
    { ja: '信頼限界で劣るセルを除き、<span class="B">生き残ったセルが出しうる価格から無作為に選ぶ</span>ことを繰り返す（DEEP-C）。', en: '' },
    { ja: 'regret は対数の因子を除いて <span class="B">√n</span>。シミュレーションでは regret の上位の分位点で DEEP-C 系が低い。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 620;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sub(b, s) { return m(b) + '<tspan baseline-shift="sub" font-size="11">' + s + '</tspan>'; }

  // grid geometry shared by scenes 3 and 4
  var GX = 80, GY = 120, CW = 50, CH = 40, NC = 9, NR = 7;

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };
    var rng = H.rng(11);

    // ===== Scene 1: customers, prices, binary feedback =====
    var g1 = S.g[0];
    var cust = [
      { v: 0.78, p: 0.55 }, { v: 0.35, p: 0.50 }, { v: 0.62, p: 0.70 },
      { v: 0.90, p: 0.60 }, { v: 0.45, p: 0.40 }
    ];
    var by = 430, bh = 260;
    el('line', { x1: 70, y1: by, x2: 560, y2: by, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    S.s1 = [];
    cust.forEach(function (c, i) {
      var x = 95 + i * 95;
      var vb = el('rect', { x: x, y: by - c.v * bh, width: 46, height: c.v * bh, rx: 4, fill: 'none', stroke: C.gray, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, g1);
      var pl = el('line', { x1: x - 8, y1: by - c.p * bh, x2: x + 54, y2: by - c.p * bh, stroke: C.b, 'stroke-width': 3.5 }, g1);
      var buy = c.v >= c.p;
      var mk = T(g1, x + 23, by + 34, buy ? '買う' : '買わない', { 'font-size': 14, 'font-weight': 700, fill: buy ? C.b : C.a, 'text-anchor': 'middle' });
      T(g1, x + 23, 150, sub('x', String(i + 1)), { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
      S.s1.push({ vb: vb, pl: pl, mk: mk });
    });
    var leg1 = at(2.0, el('g', {}, g1));
    el('line', { x1: 80, y1: 112, x2: 106, y2: 112, stroke: C.b, 'stroke-width': 3.5 }, leg1);
    T(leg1, 114, 117, '価格 ' + sub('p', 't'), { 'font-size': 14, fill: C.b });
    el('rect', { x: 210, y: 103, width: 18, height: 16, rx: 3, fill: 'none', stroke: C.gray, 'stroke-dasharray': '4 3' }, leg1);
    T(leg1, 236, 117, '評価額 ' + sub('V', 't') + '（見えない）', { 'font-size': 14, fill: C.muted });
    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 150, '特徴量つき動的価格', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 190, '顧客の特徴量 ' + sub('X', 't') + ' を見て', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 216, '価格 ' + sub('p', 't') + ' を決める', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 262, '観測は ' + sub('Y', 't') + ' = 1{' + sub('V', 't') + ' ≥ ' + sub('p', 't') + '} だけ', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(p1, PX, 310, '最適な価格は、特徴量で説明できない', { 'font-size': 14.5, fill: C.muted });
    T(p1, PX, 334, 'ばらつきの分布の形で変わる', { 'font-size': 14.5, fill: C.muted });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: semi-parametric model =====
    var g2 = S.g[1];
    T(g2, 80, 130, '残差 ' + sub('Z', 't') + ' の分布（未知・形を仮定しない）', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    var hx = 80, hy = 420, hw = 460, hh = 220, nb = 16;
    el('line', { x1: hx, y1: hy, x2: hx + hw, y2: hy, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, hx, hy + 24, '0', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    T(g2, hx + hw, hy + 24, '1', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    S.s2Bars = [];
    var shapes = [
      function (u) { return 0.6; },
      function (u) { return 0.15 + 0.85 * Math.exp(-Math.pow((u - 0.3) / 0.16, 2)) + 0.5 * Math.exp(-Math.pow((u - 0.75) / 0.1, 2)); },
      function (u) { return 0.1 + 0.9 * u * u; }
    ];
    for (var i = 0; i < nb; i++) {
      var r = el('rect', { x: hx + i * hw / nb + 2, y: hy, width: hw / nb - 4, height: 0, rx: 2, fill: C.b, opacity: 0.8 }, g2);
      S.s2Bars.push({ r: r, u: (i + 0.5) / nb });
    }
    S.s2Shapes = shapes; S.s2Geo = { hx: hx, hy: hy, hh: hh };
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 150, '準パラメトリックな評価額', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p2, PX, 196, 'ln ' + sub('V', 't') + ' = ' + sub('θ', '0') + '<tspan baseline-shift="super" font-size="11">⊤</tspan>' + sub('X', 't') + ' + ' + sub('Z′', 't'), { 'font-size': 19, 'font-weight': 700, fill: C.ink });
    T(p2, PX, 236, '・線形の部分：係数 ' + sub('θ', '0') + ' を学ぶ', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 262, '・残差：分布ごと学ぶ', { 'font-size': 14.5, 'font-weight': 650, fill: C.b });
    T(p2, PX, 306, 'オラクルの価格', { 'font-size': 14.5, fill: C.muted });
    T(p2, PX, 336, m('z') + '* · exp(' + sub('θ', '0') + '<tspan baseline-shift="super" font-size="11">⊤</tspan>' + m('x') + ')', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p2, PX, 366, m('z') + '* は ' + m('z') + '·P(' + m('Z') + ' ≥ ' + m('z') + ') の最大点', { 'font-size': 14, fill: C.muted });
    T(g2, 940, 520, '模式図（分布の形は説明用）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scenes 3 & 4: (theta, ln z) grid =====
    function grid(g) {
      var cells = [];
      for (var r = 0; r < NR; r++) for (var c = 0; c < NC; c++) {
        var rect = el('rect', { x: GX + c * CW, y: GY + r * CH, width: CW - 3, height: CH - 3, rx: 4, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.2 }, g);
        cells.push({ rect: rect, r: r, c: c, cx: GX + c * CW + CW / 2, cy: GY + r * CH + CH / 2 });
      }
      T(g, GX + NC * CW / 2, GY + NR * CH + 30, '係数 θ', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      T(g, GX - 10, GY + NR * CH / 2, 'ln ' + m('z'), { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
      return cells;
    }
    var g3 = S.g[2];
    S.s3Cells = grid(g3);
    S.s3Line = el('line', { x1: 0, y1: 0, x2: 0, y2: 0, stroke: C.b, 'stroke-width': 3.5 }, g3);
    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX, 150, 'free exploration', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p3, PX, 190, '価格 ' + sub('p', 't') + ' を出すと、', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 216, 'ln ' + m('z') + ' + θ·' + sub('x', 't') + ' = ln ' + sub('p', 't') + ' を満たす', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 242, 'セルがすべて同時に更新される', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(p3, PX, 290, '特徴量が変わるたびに直線の', { 'font-size': 14.5, fill: C.muted });
    T(p3, PX, 314, '傾きが変わり、多くのセルが調べられる', { 'font-size': 14.5, fill: C.muted });
    S.s3Count = el('text', { x: PX, y: 380, 'font-size': 22, 'font-weight': 700, fill: C.b }, g3);
    T(g3, 940, 520, '模式図（d = 1、格子の幅は n^(−1/4)）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    var g4 = S.g[3];
    S.s4Cells = grid(g4);
    var best = { r: 3, c: 5 };
    S.s4Cells.forEach(function (cell) {
      var d = Math.sqrt(Math.pow(cell.r - best.r, 2) + Math.pow((cell.c - best.c) * 0.8, 2));
      cell.kill = d < 0.5 ? 99 : 25.0 + (5.0 / (1 + d)) * 0 + (6 - Math.min(d, 6)) * 0.85 + rng() * 0.6;
    });
    S.s4Star = el('circle', { cx: GX + best.c * CW + CW / 2 - 1.5, cy: GY + best.r * CH + CH / 2 - 1.5, r: 7, fill: C.b }, g4);
    var p4 = at(25.0, el('g', {}, g4));
    T(p4, PX, 150, 'DEEP-C（腕の除去）', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p4, PX, 190, '・各セルの平均収益 ± √(γ / 回数)', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 218, '・上側の限界が他のセルの下側の', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 242, '　限界より低いセルを除く', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 270, '・価格は生き残りから一様に選ぶ', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 318, '生き残るのは最適な組', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(p4, PX, 342, '(' + m('z') + '*, ' + sub('θ', '0') + ') の近く', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    S.s4Count = el('text', { x: PX, y: 400, 'font-size': 20, 'font-weight': 700, fill: C.ink }, g4);
    T(g4, 940, 520, '模式図（除去の順序は説明用）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: takeaway + title card =====
    var g5 = S.g[4];
    var card5 = at(32.4, el('g', {}, g5));
    var boxes = [
      { x: 76, t: 'DEEP-C with Rounds', v: 'Õ(√n)', s: 'Theorem 1（n について最適）', col: C.b, bg: C.bsoft },
      { x: 356, t: 'Decoupled DEEP-C', v: 'Õ(n<tspan baseline-shift="super" font-size="15">2/3</tspan>)', s: '最初に無作為の価格で推定（3.2 節）', col: C.a, bg: '#FCEBDF' },
      { x: 636, t: 'regret の上位の分位点', v: '−13% / −24%', s: 'd = 2 の 98% 点（d = 100 では −33%）', col: C.ink, bg: C.panel }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card5);
      T(card5, b.x + 126, 144, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card5, b.x + 126, 184, b.v, { 'font-size': 26, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card5, b.x + 126, 212, b.s, { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card5);
    T(card5, 76, 304, 'NeurIPS 2019 · arXiv:1901.02045', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card5, 76, 348, 'Semi-Parametric Dynamic Contextual Pricing', { 'font-size': 28, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 392, 'Virag Shah · Ramesh Johari · Jose Blanchet', { 'font-size': 15, fill: C.muted });
    T(card5, 76, 428, 'https://arxiv.org/abs/1901.02045', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });
    T(card5, 76, 470, '13% / 24% / 33% は論文 5 節の本文の値。DEEP-C 系と Decoupled DEEP-C の比較。', { 'font-size': 13, fill: C.muted });

    return S;
  }

  function render(S, t) {
    for (var i = 0; i < 5; i++) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      var op = seg(t, a, a + 0.45) * (1 - seg(t, b - 0.35, b));
      S.g[i].setAttribute('opacity', op.toFixed(3));
      S.g[i].setAttribute('visibility', op > 0.005 ? 'visible' : 'hidden');
    }
    items.forEach(function (it) { it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.5).toFixed(3)); });

    // Scene 1
    S.s1.forEach(function (c, i) {
      var k = seg(t, 0.8 + i * 0.9, 1.4 + i * 0.9);
      c.pl.setAttribute('opacity', k.toFixed(3));
      c.mk.setAttribute('opacity', seg(t, 1.3 + i * 0.9, 1.8 + i * 0.9).toFixed(3));
      c.vb.setAttribute('opacity', (0.25 + 0.5 * seg(t, 5.5, 6.5)).toFixed(3));
    });

    // Scene 2: histogram morphs between candidate shapes
    var geo = S.s2Geo, sh = S.s2Shapes;
    var u = seg(t, 9.0, 11.5), v = seg(t, 12.0, 14.5);
    S.s2Bars.forEach(function (b) {
      var f0 = sh[0](b.u), f1 = sh[1](b.u), f2 = sh[2](b.u);
      var f = (1 - v) * ((1 - u) * f0 + u * f1) + v * f2;
      var h = Math.min(1, f) * geo.hh * seg(t, 8.3, 9.2);
      b.r.setAttribute('y', (geo.hy - h).toFixed(1));
      b.r.setAttribute('height', h.toFixed(1));
    });

    // Scene 3: sweeping line with changing slope
    var k3 = seg(t, 16.6, 23.0);
    var slope = -0.9 + 1.5 * k3;           // in cell units
    var icpt = 3.5 + 1.2 * Math.sin(k3 * 3.1);
    var x0 = GX, x1 = GX + NC * CW;
    function ly(x) { return GY + (icpt - slope * ((x - GX) / CW - NC / 2)) * CH; }
    S.s3Line.setAttribute('x1', x0); S.s3Line.setAttribute('y1', ly(x0).toFixed(1));
    S.s3Line.setAttribute('x2', x1); S.s3Line.setAttribute('y2', ly(x1).toFixed(1));
    var hit = 0;
    S.s3Cells.forEach(function (cell) {
      var yl = ly(cell.cx);
      var on = Math.abs(yl - cell.cy) < CH * 0.5 + Math.abs(slope) * CH * 0.5;
      if (on && t > 16.4) hit++;
      cell.rect.setAttribute('fill', on && t > 16.4 ? C.bsoft : '#F8FAFC');
      cell.rect.setAttribute('stroke', on && t > 16.4 ? C.b : C.hair);
    });
    S.s3Count.textContent = '1 回の観測で更新：' + hit + ' セル';

    // Scene 4: elimination
    var alive = 0;
    S.s4Cells.forEach(function (cell) {
      var gone = seg(t, cell.kill, cell.kill + 0.5);
      if (gone < 0.5) alive++;
      cell.rect.setAttribute('opacity', (1 - 0.85 * gone).toFixed(3));
      cell.rect.setAttribute('fill', gone > 0.5 ? '#FFFFFF' : C.bsoft);
      cell.rect.setAttribute('stroke', gone > 0.5 ? C.hair : C.b);
    });
    S.s4Star.setAttribute('opacity', seg(t, 29.0, 29.6).toFixed(3));
    S.s4Count.textContent = '生き残りのセル：' + alive + ' / ' + (NC * NR);
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 34.0
  });
})();
