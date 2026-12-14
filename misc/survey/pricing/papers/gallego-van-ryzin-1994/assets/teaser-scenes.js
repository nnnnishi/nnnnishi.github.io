// =====================================================================
// teaser-scenes.js — Gallego & van Ryzin, Optimal Dynamic Pricing of
// Inventories with Stochastic Demand over Finite Horizons (Mgmt Sci 1994).
// Player: shared ../../../assets/teaser-engine.js.
// Scene 2 evaluates the exponential-demand closed form
//   p*(n,t) = 1 + log( S_n(λ* t) / S_{n-1}(λ* t) ),  S_n(x) = Σ_{i≤n} x^i/i!
// along an illustrative (fixed) sales path; the path itself is made up.
// Scene 4 plots the bound of Theorem 3 and the three values quoted in the paper.
// Colours: orange = stochastic demand, exact dynamic policy (price jumps);
//          blue   = deterministic problem, upper bound, fixed-price heuristic.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '在庫 n 個を期間 t のうちに売る。需要は価格で強度が決まる<span class="A">ポアソン過程</span>で、価格を変えて期待収益を最大にする。', en: '' },
    { ja: '最適価格は在庫が多いほど低く、残り時間が長いほど高い。そのため<span class="A">売れるたびに上がり、売れない間は下がる</span>。', en: '' },
    { ja: '需要を期待値どおりとみなすと、解は<span class="B">1つの固定価格</span>になり、その収益は<span class="B">どの方策の期待収益よりも大きい</span>。', en: '' },
    { ja: 'その価格を固定して使う方策の収益は最適の <span class="B">1 − 1/(2√min{n, λ*t})</span> 以上で、規模が大きいと最適に近づく。', en: '' },
    { ja: '在庫つき動的価格の基本のモデルと、確定的な問題の上界・固定価格の方策という道具を与えた。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 610;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sup(s, sz) { return '<tspan baseline-shift="super" font-size="' + (sz || 16) + '">' + s + '</tspan>'; }

  // closed form for exponential demand (alpha = 1, lambda* = 1)
  function Sn(n, x) { var s = 0, term = 1; for (var i = 0; i <= n; i++) { if (i > 0) term *= x / i; s += term; } return s; }
  function pstar(n, rem) { if (n <= 0) return null; return 1 + Math.log(Sn(n, rem) / Sn(n - 1, rem)); }

  var HOR = 10, N0 = 6;
  var SALES = [1.4, 2.9, 3.6, 5.8, 7.9];   // illustrative sale times

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: inventory path =====
    var g1 = S.g[0];
    var ox = 80, oy = 420, w = 470, h = 250;
    el('line', { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: ox, y1: oy, x2: ox, y2: oy - h - 20, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, ox + w, oy + 28, '時間（期限まで）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g1, ox + 8, oy - h - 26, '残りの在庫', { 'font-size': 14, fill: C.muted });
    var d1 = 'M' + ox + ',' + (oy - N0 * 40), inv = N0;
    SALES.forEach(function (s) {
      var x = ox + s / HOR * w;
      d1 += ' L' + x.toFixed(1) + ',' + (oy - inv * 40);
      inv -= 1;
      d1 += ' L' + x.toFixed(1) + ',' + (oy - inv * 40);
    });
    d1 += ' L' + (ox + w) + ',' + (oy - inv * 40);
    S.s1Path = el('path', { d: d1, fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': 1200, 'stroke-dashoffset': 1200 }, g1);
    S.s1Dots = SALES.map(function (s, i) {
      return el('circle', { cx: ox + s / HOR * w, cy: oy - (N0 - i - 0.5) * 40, r: 5, fill: C.a, opacity: 0 }, g1);
    });
    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 150, '在庫を期限までに売る', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 188, '・補充なしの在庫 ' + m('n') + '、期間 ' + m('t'), { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 216, '・売れ残りに価値はない', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 244, '・需要は強度 λ(' + m('p') + ') のポアソン過程', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 296, '収益の率 ' + m('r') + '(λ) = λ ' + m('p') + '(λ) は凹', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(p1, PX, 322, 'その最大点を λ* とする', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 370, '需要関数は既知（本論文の前提）', { 'font-size': 14.5, fill: C.muted });
    T(g1, 940, 520, '模式図（販売の時刻は例示）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: optimal price path (closed form) =====
    var g2 = S.g[1];
    var py = function (p) { return oy - (p - 0.8) / 1.6 * h; };
    el('line', { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: ox, y1: oy, x2: ox, y2: oy - h - 20, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, ox + w, oy + 28, '時間（期限まで）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g2, ox + 8, oy - h - 26, '最適価格 ' + m('p') + '*(' + m('n') + ', ' + m('t') + ')', { 'font-size': 14, fill: C.muted });
    el('line', { x1: ox, y1: py(1), x2: ox + w, y2: py(1), stroke: C.hair, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, g2);
    T(g2, ox + w, py(1) + 18, m('p') + '* = 1（収益の最大点）', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    var d2 = '', invn = N0, si = 0, first = true;
    for (var q = 0; q <= 400; q++) {
      var tt = q / 400 * HOR;
      while (si < SALES.length && SALES[si] <= tt) {
        var xs = ox + SALES[si] / HOR * w;
        d2 += ' L' + xs.toFixed(1) + ',' + py(pstar(invn, HOR - SALES[si])).toFixed(1);
        invn -= 1; si++;
        d2 += ' L' + xs.toFixed(1) + ',' + py(pstar(invn, HOR - SALES[si - 1])).toFixed(1);
      }
      var pv = pstar(invn, Math.max(1e-3, HOR - tt));
      d2 += (first ? 'M' : ' L') + (ox + tt / HOR * w).toFixed(1) + ',' + py(Math.min(pv, 2.4)).toFixed(1);
      first = false;
    }
    S.s2Path = el('path', { d: d2, fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': 2400, 'stroke-dashoffset': 2400 }, g2);
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 150, '最適価格の形（Theorem 1）', { 'font-size': 16.5, 'font-weight': 700, fill: C.a });
    T(p2, PX, 192, '在庫が多いほど低い', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    T(p2, PX, 220, '残り時間が長いほど高い', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    T(p2, PX, 268, '売れると在庫が減って値上げ', { 'font-size': 14.5, fill: C.a });
    T(p2, PX, 294, '売れない間は時間が減って値下げ', { 'font-size': 14.5, fill: C.a });
    T(p2, PX, 344, '指数型の需要の閉じた形の解', { 'font-size': 14, fill: C.muted });
    T(p2, PX, 368, m('p') + '*(' + m('n') + ',' + m('t') + ') = ' + m('J') + '*(' + m('n') + ',' + m('t') + ') − ' + m('J') + '*(' + m('n') + '−1,' + m('t') + ') + 1', { 'font-size': 14, fill: C.muted });
    T(g2, 940, 520, '指数型の需要の式で計算（λ*t = 10、在庫 6、販売の時刻は例示）', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: deterministic problem =====
    var g3 = S.g[2];
    el('line', { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: ox, y1: oy, x2: ox, y2: oy - h - 20, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, ox + w, oy + 28, '強度 λ', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g3, ox + 8, oy - h - 26, '収益の率 ' + m('r') + '(λ)', { 'font-size': 14, fill: C.muted });
    var d3 = '';
    for (var k = 0; k <= 60; k++) {
      var lam = k / 60 * 2.4;
      var rr = lam * (1 - Math.log(Math.max(lam, 1e-6)));   // r(λ)=λ(1−log λ) for λ(p)=e^{1−p}
      d3 += (k ? 'L' : 'M') + (ox + lam / 2.4 * w).toFixed(1) + ',' + (oy - Math.max(0, rr) * 200).toFixed(1);
    }
    el('path', { d: d3, fill: 'none', stroke: C.ink, 'stroke-width': 2.2 }, g3);
    var xStar = ox + 1 / 2.4 * w, x0 = ox + 0.6 / 2.4 * w;
    el('line', { x1: xStar, y1: oy, x2: xStar, y2: oy - 210, stroke: C.muted, 'stroke-width': 1.4, 'stroke-dasharray': '4 4' }, g3);
    T(g3, xStar, oy + 22, 'λ*', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.s3Line = el('line', { x1: x0, y1: oy, x2: x0, y2: oy, stroke: C.b, 'stroke-width': 3 }, g3);
    S.s3Lab = at(18.5, el('g', {}, g3));
    T(S.s3Lab, x0, oy + 22, 'λ⁰ = ' + m('n') + '/' + m('t'), { 'font-size': 14, fill: C.b, 'text-anchor': 'middle', 'font-weight': 700 });
    T(S.s3Lab, ox + 12, oy - 236, '在庫が少ないと売り切りの強度 λ⁰ で止まる', { 'font-size': 13.5, fill: C.b, 'font-weight': 650 });
    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX, 150, '確定的な問題（Proposition 2）', { 'font-size': 16.5, 'font-weight': 700, fill: C.b });
    T(p3, PX, 194, 'λ' + sup('D', 11) + ' = min{λ*, λ⁰}', { 'font-size': 20, 'font-weight': 700, fill: C.b });
    T(p3, PX, 226, m('p') + sup('D', 11) + ' = max{' + m('p') + '*, ' + m('p') + '⁰} を期間中ずっと', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 276, '上界（Theorem 2）', { 'font-size': 16.5, 'font-weight': 700, fill: C.b });
    T(p3, PX, 314, m('J') + '*(' + m('n') + ', ' + m('t') + ') ≤ ' + m('J') + sup('D', 11) + '(' + m('n') + ', ' + m('t') + ')', { 'font-size': 20, 'font-weight': 700, fill: C.b });
    T(p3, PX, 360, '確率的な揺らぎがある分だけ', { 'font-size': 14.5, fill: C.muted });
    T(p3, PX, 384, '最適な方策でも上界に届かない', { 'font-size': 14.5, fill: C.muted });
    T(g3, 940, 520, '模式図（曲線は λ(p) = e^(1−p) の場合）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: fixed price guarantee =====
    var g4 = S.g[3];
    var gx = 80, gy = 420, gw = 470, gh = 260;
    function yr(r) { return gy - (r - 0.8) / 0.2 * gh; }
    function xm(mm) { return gx + mm / 400 * gw; }
    el('line', { x1: gx, y1: gy, x2: gx + gw, y2: gy, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: gx, y1: gy, x2: gx, y2: gy - gh - 10, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: gx, y1: yr(1), x2: gx + gw, y2: yr(1), stroke: C.hair, 'stroke-width': 1.4, 'stroke-dasharray': '5 4' }, g4);
    T(g4, gx - 8, yr(1) + 5, '1.0', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    T(g4, gx - 8, gy + 5, '0.8', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    T(g4, gx + gw, gy + 28, m('m') + ' = min{' + m('n') + ', λ*' + m('t') + '}', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g4, gx + 8, yr(1) - 14, '固定価格の収益 ÷ 最適な収益 の下界', { 'font-size': 14, fill: C.muted });
    var d4 = '', mm = 6.25, f4 = true;
    while (mm <= 400) { d4 += (f4 ? 'M' : 'L') + xm(mm).toFixed(1) + ',' + yr(1 - 1 / (2 * Math.sqrt(mm))).toFixed(1); f4 = false; mm *= 1.06; }
    d4 += 'L' + xm(400).toFixed(1) + ',' + yr(0.975).toFixed(1);
    S.s4Path = el('path', { d: d4, fill: 'none', stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': 1200, 'stroke-dashoffset': 1200 }, g4);
    S.s4Pts = [[25, 0.9, 'm = 25：90%'], [100, 0.95, 'm = 100：95%'], [400, 0.975, 'm = 400：97.5%']].map(function (d, i) {
      var g = el('g', { opacity: 0 }, g4);
      el('circle', { cx: xm(d[0]), cy: yr(d[1]), r: 6, fill: C.b }, g);
      T(g, xm(d[0]) + (i === 2 ? -10 : 10), yr(d[1]) + 24, d[2], { 'font-size': 14, 'font-weight': 700, fill: C.b, 'text-anchor': i === 2 ? 'end' : 'start' });
      return g;
    });
    var p4 = at(25.0, el('g', {}, g4));
    T(p4, PX, 150, '固定価格の方策（Theorem 3）', { 'font-size': 16.5, 'font-weight': 700, fill: C.b });
    T(p4, PX, 206, '1 − 1/(2√' + m('m') + ')', { 'font-size': 34, 'font-weight': 700, fill: C.b });
    T(p4, PX, 250, '価格を一度も変えずに', { 'font-size': 15, fill: C.ink });
    T(p4, PX, 276, '最適な収益のこの割合以上', { 'font-size': 15, fill: C.ink });
    T(p4, PX, 324, 'λ*' + m('t') + ' = 10 の数値例（Table 1）', { 'font-size': 14.5, 'font-weight': 650, fill: C.a });
    T(p4, PX, 350, '固定価格の最大の損失は 12.9%（' + m('n') + ' = 1）', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 376, '最良の固定価格なら 5.5%', { 'font-size': 14.5, fill: C.ink });
    T(g4, 940, 520, 'Theorem 3 の式と論文が挙げる値を描いた図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: summary + title card =====
    var g5 = S.g[4];
    var card5 = at(32.4, el('g', {}, g5));
    var boxes = [
      { x: 76,  t: '最適価格の単調性', v: '在庫が多いと低く', v2: '時間が長いと高く', s: 'Theorem 1', col: C.a, bg: '#FCEBDF' },
      { x: 356, t: '確定的な問題が上界', v: m('J') + '* ≤ ' + m('J') + sup('D', 13), v2: '', s: 'Theorem 2', col: C.b, bg: C.bsoft },
      { x: 636, t: '固定価格の保証', v: '1 − 1/(2√' + m('m') + ')', v2: '', s: 'Theorem 3', col: C.b, bg: C.bsoft }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card5);
      T(card5, b.x + 126, 144, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      if (b.v2) {
        T(card5, b.x + 126, 172, b.v, { 'font-size': 17, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
        T(card5, b.x + 126, 196, b.v2, { 'font-size': 17, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      } else {
        T(card5, b.x + 126, 186, b.v, { 'font-size': 24, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      }
      T(card5, b.x + 126, 216, b.s, { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card5);
    T(card5, 76, 304, 'Management Science 40(8), 1994', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card5, 76, 344, 'Optimal Dynamic Pricing of Inventories with Stochastic', { 'font-size': 24, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 376, 'Demand over Finite Horizons', { 'font-size': 24, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 420, 'Guillermo Gallego · Garrett van Ryzin (Columbia University)', { 'font-size': 14.5, fill: C.muted });
    T(card5, 76, 456, 'https://doi.org/10.1287/mnsc.40.8.999', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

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
    S.s1Path.setAttribute('stroke-dashoffset', (1200 * (1 - seg(t, 0.8, 5.5))).toFixed(1));
    S.s1Dots.forEach(function (d, i) { d.setAttribute('opacity', seg(t, 1.6 + i * 0.85, 1.9 + i * 0.85).toFixed(3)); });
    S.s2Path.setAttribute('stroke-dashoffset', (2400 * (1 - seg(t, 8.8, 14.0))).toFixed(1));
    S.s3Line.setAttribute('y2', (420 - 200 * 0.6 * (1 - Math.log(0.6)) * seg(t, 17.6, 18.6)).toFixed(1));
    S.s4Path.setAttribute('stroke-dashoffset', (1200 * (1 - seg(t, 24.6, 27.0))).toFixed(1));
    S.s4Pts.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 25.4 + i * 0.7, 25.8 + i * 0.7).toFixed(3)); });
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
