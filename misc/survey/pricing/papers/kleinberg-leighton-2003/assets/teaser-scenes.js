// =====================================================================
// teaser-scenes.js — Kleinberg & Leighton, The Value of Knowing a Demand
// Curve: Bounds on Regret for On-line Posted-Price Auctions (FOCS 2003).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–4 are schematics (labelled 模式図); the rates shown are those of
// Theorems 1.1–1.3 of the extended manuscript (2004). No experiments exist.
// Colours: orange = regret / cost of not knowing the demand curve, lower bounds;
//          blue   = seller strategies (shrinking search, UCB1, Exp3) and upper bounds.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '買い手が1人ずつ来て、示された価格が評価額以下なら買う。売り手は需要曲線を知らず、<span class="A">最良の固定価格との差（regret）</span>が生じる。', en: '' },
    { ja: '評価額が全員同じなら、<span class="B">刻み幅を2乗ずつ細かくする探索</span>で regret は <span class="B">Θ(log log n)</span> に収まる。', en: '' },
    { ja: '評価額が独立に同じ分布から出るなら、価格を格子に区切って <span class="B">UCB1</span> を使い、regret は <span class="B">O(√(n log n))</span>、下界は Ω(√n)。', en: '' },
    { ja: '評価額が敵対的に決まるなら、格子の上で <span class="B">Exp3</span> を使い、regret は <span class="A">n<sup>2/3</sup> のオーダー</span>が避けられない。', en: '' },
    { ja: '仮定が弱いほど需要曲線を知らない代償は大きい。3つの場合のすべてで上界と下界がほぼ一致する。', en: '' }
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

    // ===== Scene 1: posted prices, buy or not =====
    var g1 = S.g[0];
    var oy1 = 420, top1 = 140, h1 = 280;
    el('line', { x1: 70, y1: oy1, x2: 560, y2: oy1, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: 70, y1: oy1, x2: 70, y2: top1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, 62, top1 - 2, '1', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    T(g1, 62, oy1 + 4, '0', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    T(g1, 560, oy1 + 30, '買い手 ' + m('i') + ' = 1, 2, …', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var vals = [0.72, 0.35, 0.58, 0.81, 0.44, 0.66, 0.28, 0.6];
    var prices = [0.5, 0.5, 0.62, 0.62, 0.55, 0.55, 0.58, 0.58];
    S.s1 = [];
    vals.forEach(function (v, i) {
      var x = 92 + i * 58;
      var bar = el('rect', { x: x, y: oy1, width: 30, height: 0, rx: 4, fill: C.panel, stroke: C.gray, 'stroke-width': 1.5 }, g1);
      var pr = el('line', { x1: x - 8, x2: x + 38, y1: oy1 - prices[i] * h1, y2: oy1 - prices[i] * h1, stroke: C.ink, 'stroke-width': 3, opacity: 0 }, g1);
      var mark = el('text', { x: x + 15, y: oy1 - Math.max(v, prices[i]) * h1 - 12, 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', fill: v >= prices[i] ? C.b : C.a, opacity: 0 }, g1);
      mark.textContent = v >= prices[i] ? '買う' : '買わない';
      S.s1.push({ bar: bar, pr: pr, mark: mark, v: v, buy: v >= prices[i], i: i });
    });
    var leg1 = at(1.2, el('g', {}, g1));
    el('rect', { x: 96, y: 98, width: 16, height: 16, rx: 3, fill: C.panel, stroke: C.gray }, leg1);
    T(leg1, 120, 112, '評価額（売り手には見えない）', { 'font-size': 13.5, fill: C.muted });
    el('line', { x1: 330, y1: 106, x2: 358, y2: 106, stroke: C.ink, 'stroke-width': 3 }, leg1);
    T(leg1, 366, 112, '掲示価格', { 'font-size': 13.5, fill: C.ink });
    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 150, '掲示価格で順に売る', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 188, '・商品は何個でも用意できる', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 216, '・価格は [0, 1]、見えるのは買ったかどうかだけ', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 266, 'regret =', { 'font-size': 15.5, 'font-weight': 700, fill: C.a });
    T(p1, PX, 294, '最良の固定価格の収益 − 方策の収益', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(p1, PX, 344, '「需要曲線を知ることの価値」を', { 'font-size': 14.5, fill: C.muted });
    T(p1, PX, 368, '買い手の数 ' + m('n') + ' の関数として求める', { 'font-size': 14.5, fill: C.muted });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: identical valuations, eps -> eps^2 =====
    var g2 = S.g[1];
    var lx = 80, lw = 460, ly = 200;
    S.s2Rows = [];
    var rows = [
      { a: 0, b: 1, eps: '1/2', probes: [0, 0.5], lab: 'ε = 1/2' },
      { a: 0.5, b: 1, eps: '1/4', probes: [0.5, 0.75], lab: 'ε = 1/4' },
      { a: 0.5, b: 0.75, eps: '1/16', probes: [0.5, 0.5625, 0.625, 0.6875], lab: 'ε = 1/16' },
      { a: 0.6875, b: 0.75, eps: '1/256', probes: [0.6875, 0.69140625, 0.6953125, 0.69921875, 0.703125], lab: 'ε = 1/256' }
    ];
    var pTrue = 0.705;
    rows.forEach(function (r, k) {
      var y = ly + k * 62;
      var g = el('g', { opacity: 0 }, g2);
      el('line', { x1: lx, y1: y, x2: lx + lw, y2: y, stroke: C.hair, 'stroke-width': 2 }, g);
      el('rect', { x: lx + r.a * lw, y: y - 9, width: (r.b - r.a) * lw, height: 18, rx: 4, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.4 }, g);
      r.probes.forEach(function (q) {
        el('circle', { cx: lx + q * lw, cy: y, r: 4, fill: C.b }, g);
      });
      T(g, lx - 10, y + 5, r.lab, { 'font-size': 13, fill: C.b, 'text-anchor': 'end', 'font-weight': 650 });
      S.s2Rows.push(g);
    });
    T(g2, lx, ly - 52, '段階 ' + m('k') + '：区間を最後に買われた刻みの中へ縮め、刻み幅を2乗する', { 'font-size': 14.5, 'font-weight': 650, fill: C.ink });
    el('line', { x1: lx + pTrue * lw, y1: ly - 26, x2: lx + pTrue * lw, y2: ly + 3 * 62 + 20, stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, g2);
    T(g2, lx + pTrue * lw, ly - 30, '未知の評価額 ' + m('p'), { 'font-size': 13.5, fill: C.a, 'text-anchor': 'middle', 'font-weight': 650 });
    T(g2, lx, ly + 3 * 62 + 44, '0', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    T(g2, lx + lw, ly + 3 * 62 + 44, '1', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 150, '評価額が全員同じ（Theorem 1.1）', { 'font-size': 16.5, 'font-weight': 700, fill: C.b });
    T(p2, PX, 222, 'Θ(log log ' + m('n') + ')', { 'font-size': 40, 'font-weight': 700, fill: C.b });
    T(p2, PX, 272, '刻み幅が 1/2, 1/4, 1/16, 1/256, … と', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 298, '2乗で小さくなるので段階が少ない', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 346, '区間の幅が 1/' + m('n') + ' を切ったら', { 'font-size': 14.5, fill: C.muted });
    T(p2, PX, 370, '下端の価格を示し続ける', { 'font-size': 14.5, fill: C.muted });
    T(g2, 940, 520, '模式図（刻みの数は描きやすさのため減らした）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: random valuations, UCB1 on a grid =====
    var g3 = S.g[2];
    var ox3 = 80, oy3 = 420, gw3 = 470, gh3 = 240;
    el('line', { x1: ox3, y1: oy3, x2: ox3 + gw3, y2: oy3, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: ox3, y1: oy3, x2: ox3, y2: oy3 - gh3 - 20, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, ox3 + gw3, oy3 + 28, '価格の格子（' + m('K') + ' 本の腕）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g3, ox3 + 8, oy3 - gh3 - 26, '収益 ' + m('f') + '(' + m('x') + ') と各腕を選んだ回数', { 'font-size': 14, fill: C.muted });
    var K = 8;
    S.s3 = [];
    for (var k = 0; k < K; k++) {
      var x = (k + 1) / (K + 1);
      var f = 1 - Math.pow((x - 0.56) / 0.56, 2);
      var bx = ox3 + x * gw3 - 14;
      var bar = el('rect', { x: bx, y: oy3, width: 28, height: 0, rx: 4, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.4 }, g3);
      el('circle', { cx: bx + 14, cy: oy3 - f * gh3, r: 4.5, fill: C.ink }, g3);
      S.s3.push({ bar: bar, f: f, k: k });
    }
    var path = '';
    for (var q = 0; q <= 40; q++) {
      var xx = q / 40, ff = Math.max(0, 1 - Math.pow((xx - 0.56) / 0.56, 2));
      path += (q ? 'L' : 'M') + (ox3 + xx * gw3).toFixed(1) + ',' + (oy3 - ff * gh3).toFixed(1);
    }
    el('path', { d: path, fill: 'none', stroke: C.ink, 'stroke-width': 1.6, 'stroke-dasharray': '4 4' }, g3);
    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX, 150, '独立に同じ分布から（Theorem 1.2）', { 'font-size': 16.5, 'font-weight': 700, fill: C.b });
    T(p3, PX, 214, 'O(√(' + m('n') + ' log ' + m('n') + '))', { 'font-size': 34, 'font-weight': 700, fill: C.b });
    T(p3, PX, 256, '下界 Ω(√' + m('n') + ')', { 'font-size': 20, 'font-weight': 700, fill: C.a });
    T(p3, PX, 300, '・' + m('K') + ' = Θ((' + m('n') + '/log ' + m('n') + ')' + sup('1/4', 12) + ') の格子で UCB1', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 328, '・' + m('f') + ' の最大点が1つで ' + m('f') + '″(' + m('x') + '*) < 0', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 352, '　（頂上が滑らか）と仮定する', { 'font-size': 14.5, fill: C.ink });
    T(g3, 940, 520, '模式図（腕の数と回数は例示）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: adversarial valuations, Exp3 =====
    var g4 = S.g[3];
    T(g4, 80, 130, '敵が前もって決めた評価額の列', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    var rnd = H.rng(7);
    S.s4Dots = [];
    for (var i = 0; i < 36; i++) {
      var v = 0.25 + 0.7 * rnd();
      var d = el('circle', { cx: 92 + i * 13, cy: 290 - v * 140, r: 4, fill: C.gray, opacity: 0 }, g4);
      S.s4Dots.push({ d: d, i: i });
    }
    el('line', { x1: 80, y1: 290, x2: 560, y2: 290, stroke: C.hair, 'stroke-width': 1.5 }, g4);
    T(g4, 80, 336, 'Exp3 が格子の各価格に置く確率', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    var K4 = 10;
    S.s4Bars = [];
    var target = [0.03, 0.04, 0.05, 0.08, 0.12, 0.3, 0.2, 0.1, 0.05, 0.03];
    for (var j = 0; j < K4; j++) {
      var r4 = el('rect', { x: 92 + j * 46, y: 470, width: 34, height: 0, rx: 3, fill: C.b }, g4);
      S.s4Bars.push({ r: r4, w: target[j] });
    }
    el('line', { x1: 80, y1: 470, x2: 560, y2: 470, stroke: C.ink, 'stroke-width': 1.4 }, g4);
    var p4 = at(25.0, el('g', {}, g4));
    T(p4, PX, 150, '敵対的な評価額（Theorem 1.3）', { 'font-size': 16.5, 'font-weight': 700, fill: C.b });
    T(p4, PX, 214, 'O(' + m('n') + sup('2/3', 18) + '(log ' + m('n') + ')' + sup('1/3', 18) + ')', { 'font-size': 32, 'font-weight': 700, fill: C.b });
    T(p4, PX, 258, '下界 Ω(' + m('n') + sup('2/3', 14) + ')', { 'font-size': 20, 'font-weight': 700, fill: C.a });
    T(p4, PX, 302, '・' + m('K') + ' ≈ (' + m('n') + '/log ' + m('n') + ')' + sup('1/3', 12) + ' の格子で Exp3', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 330, '・格子に限る損失は ' + m('n') + '/' + m('K'), { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 374, '下界の構成では評価額を', { 'font-size': 14.5, fill: C.muted });
    T(p4, PX, 398, '無作為に選んだ分布から独立に引く', { 'font-size': 14.5, fill: C.muted });
    T(g4, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: summary + title card =====
    var g5 = S.g[4];
    var card5 = at(32.4, el('g', {}, g5));
    var boxes = [
      { x: 76,  t: '評価額が全員同じ', v: 'Θ(log log ' + m('n') + ')', s: 'Theorem 1.1', col: C.b, bg: C.bsoft },
      { x: 356, t: '独立に同じ分布から', v: 'Θ̃(√' + m('n') + ')', s: 'Theorem 1.2（頂上が滑らか）', col: C.b, bg: C.bsoft },
      { x: 636, t: '敵対的', v: 'Θ̃(' + m('n') + sup('2/3', 15) + ')', s: 'Theorem 1.3', col: C.a, bg: '#FCEBDF' }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card5);
      T(card5, b.x + 126, 144, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card5, b.x + 126, 184, b.v, { 'font-size': 26, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card5, b.x + 126, 212, b.s, { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card5);
    T(card5, 76, 304, 'FOCS 2003', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card5, 76, 344, 'The Value of Knowing a Demand Curve: Bounds on Regret', { 'font-size': 24, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 376, 'for On-line Posted-Price Auctions', { 'font-size': 24, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 420, 'Robert Kleinberg · F. Thomson Leighton', { 'font-size': 14.5, fill: C.muted });
    T(card5, 76, 456, 'https://doi.org/10.1109/SFCS.2003.1238232', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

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
    var oy1 = 420, h1 = 280;
    S.s1.forEach(function (d) {
      var k = seg(t, 0.6 + d.i * 0.5, 1.1 + d.i * 0.5);
      d.bar.setAttribute('y', (oy1 - d.v * h1 * k).toFixed(1));
      d.bar.setAttribute('height', (d.v * h1 * k).toFixed(1));
      d.pr.setAttribute('opacity', seg(t, 1.0 + d.i * 0.5, 1.3 + d.i * 0.5).toFixed(3));
      var km = seg(t, 1.3 + d.i * 0.5, 1.6 + d.i * 0.5);
      d.mark.setAttribute('opacity', km.toFixed(3));
      d.bar.setAttribute('fill', km > 0.5 ? (d.buy ? C.bsoft : '#FCEBDF') : C.panel);
      d.bar.setAttribute('stroke', km > 0.5 ? (d.buy ? C.b : C.a) : C.gray);
    });

    // Scene 2
    S.s2Rows.forEach(function (g, k) {
      g.setAttribute('opacity', seg(t, 9.0 + k * 1.4, 9.5 + k * 1.4).toFixed(3));
    });

    // Scene 3: pulls concentrate near the best arm
    var k3 = seg(t, 17.0, 22.5);
    S.s3.forEach(function (d) {
      var share = 0.18 + 0.82 * Math.pow(Math.max(0, d.f), 6);
      var h = 210 * share * k3;
      d.bar.setAttribute('y', (420 - h).toFixed(1));
      d.bar.setAttribute('height', h.toFixed(1));
    });

    // Scene 4
    S.s4Dots.forEach(function (d) {
      d.d.setAttribute('opacity', seg(t, 24.3 + d.i * 0.06, 24.6 + d.i * 0.06).toFixed(3));
    });
    var k4 = seg(t, 26.5, 30.0);
    S.s4Bars.forEach(function (b) {
      var w = 0.1 + (b.w - 0.1) * k4;
      var h = w * 360;
      b.r.setAttribute('y', (470 - h).toFixed(1));
      b.r.setAttribute('height', h.toFixed(1));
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
