// =====================================================================
// teaser-scenes.js — Casacuberta & Hardt, "Good Allocations from Bad Estimates" (arXiv 2601.05597 v1),
// unofficial explainer. Player: ../../../assets/teaser-engine.js.
// Scenes 1-3 are schematics: 20 toy units with evenly spaced effects chosen by the explainer (labelled 模式図).
// Scene 4 uses only numbers printed in the paper's text: the sample sizes of the five RCTs (appendix A.1),
// the failure rate below 5%, |K' - K| <= 2 and "one extra unit" (section 6, appendix A.4).
// Colours: orange = the standard route (every unit estimated to error eps, M/eps^2 samples);
//          blue = LEA (coarse estimates with error rho = gamma*sqrt(eps), top K, M/eps samples).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;
  function lerp(a, b, k) { return a + (b - a) * k; }

  var CAPTIONS = [
    { ja: 'グループごとの効果を<span class="A">すべて誤差 ε で推定</span>してから上位 K 個に配ると、M/ε² の標本が要る。', en: '' },
    { ja: '配分に要るのは効果が境目 τ<sub>K</sub> の上か下かだけで、境目から遠いグループは粗い推定でも判定を誤らない。', en: '' },
    { ja: '境目の近くで入れ替わっても損は小さいので、<span class="B">誤差 √ε の推定で上位 K 個を選べば</span>、標本は M/ε で足りる。', en: '' },
    { ja: '5 つの RCT から作った実験では、1 − ε を下回った予算は平均で 5% 未満で、予算を 1〜2 ずらせば回復した。', en: '' },
    { ja: '効果を正確に推定するのに要る標本と、良い配分を見つけるのに要る標本は、数が大きく違う。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 660;   // right-hand explanation column

  function txt(g, x, y, s, a) { var e = el('text', Object.assign({ x: x, y: y }, a || {}), g); e.innerHTML = s; return e; }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sub(s) { return '<tspan font-size="12" dy="5">' + s + '</tspan><tspan dy="-5"></tspan>'; }

  // ---- toy instance: 20 units, effects evenly spaced, budget K = 8 ----
  var M = 20, K = 8, tau = [], i;
  for (i = 0; i < M; i++) tau.push(0.05 + 0.9 * i / (M - 1));             // ascending
  var TK = tau[M - K];                                                     // K-th largest
  var EPS_PX = 5, RHO = 0.075;                                             // error bars: tight (eps) vs coarse (rho)
  function X(k) { return 100 + k * 24; }
  function Y(v) { return 440 - v * 340; }
  // the unit just below the threshold band and the one just above that the worst case swaps (scene 3)
  var LOW = M - K - 1, HIGH = M - K;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    S.shared = el('g', {}, svg);

    // ===== shared diagram (scenes 1-3) =====
    var sh = S.shared;
    S.band = el('rect', { x: 86, width: 494, y: Y(TK + 2 * RHO), height: Y(TK - 2 * RHO) - Y(TK + 2 * RHO), fill: C.bsoft }, sh);
    el('line', { x1: 86, x2: 86, y1: 90, y2: 450, stroke: C.ink, 'stroke-width': 1.5 }, sh);
    el('line', { x1: 86, x2: 590, y1: 450, y2: 450, stroke: C.ink, 'stroke-width': 1.5 }, sh);
    t2(sh, 96, 96, '↑ 効果 ' + m('τ') + '(' + m('u') + ')', '', { 'font-size': 16, fill: C.ink });
    t2(sh, 590, 478, '効果の小さい順に並べたグループ →', '', { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
    el('line', { x1: 86, x2: 590, y1: Y(TK), y2: Y(TK), stroke: C.b, 'stroke-width': 2.5, 'stroke-dasharray': '8 6' }, sh);
    txt(sh, 94, Y(TK) - 10, m('τ') + sub('K') + '　上位 ' + K + ' 個の境目', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    S.bandLab = t2(sh, 586, Y(TK - 2 * RHO) - 10, '±2' + m('ρ') + ' の帯', '', { 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'end' });
    S.units = tau.map(function (v, k) {
      var o = { v: v, k: k };
      o.bar = el('line', { x1: X(k), x2: X(k), stroke: C.a, 'stroke-width': 3, 'stroke-linecap': 'round' }, sh);
      o.c = el('circle', { cx: X(k), cy: Y(v), r: 7, fill: C.gray }, sh);
      return o;
    });
    S.swap = el('g', {}, sh);
    S.arc = el('path', { d: 'M' + X(LOW) + ',' + (Y(tau[LOW]) + 14) + ' Q' + (X(LOW) + 12) + ',' + (Y(tau[LOW]) + 50) + ' ' + X(HIGH) + ',' + (Y(tau[HIGH]) + 14),
      fill: 'none', stroke: C.b, 'stroke-width': 2.5 }, S.swap);
    t2(S.swap, 500, Y(TK - 2 * RHO) + 40, '入れ替わっても差は 4' + m('ρ') + ' 以下', '', { 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    t2(sh, 940, 520, '模式図（20 グループ、効果は架空の値）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 1: standard route =====
    var p1 = S.p1 = el('g', {}, S.g[0]);
    t2(p1, PX, 120, '標準の方法', '', { 'font-size': 20, 'font-weight': 650, fill: C.a });
    t2(p1, PX, 152, 'すべてのグループの効果を', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 176, '誤差 ' + m('ε') + ' で推定し、上位 ' + m('K') + ' 個に配る', '', { 'font-size': 16, fill: C.ink });
    txt(p1, PX, 256, m('O') + '(' + m('M') + '/' + m('ε') + '²)', { 'font-size': 40, 'font-weight': 650, fill: C.a });
    t2(p1, PX, 290, '必要な標本の数', '', { 'font-size': 16, fill: C.muted });
    t2(p1, PX, 340, m('ε') + ' = 0.01 なら 1 グループあたり', '', { 'font-size': 15, fill: C.ink });
    t2(p1, PX, 364, '1/' + m('ε') + '² = 10,000 の桁', '', { 'font-size': 15, fill: C.ink });

    // ===== scene 2: far from the threshold, coarse estimates suffice =====
    var p2 = S.p2 = el('g', {}, S.g[1]);
    t2(p2, PX, 120, '上か下かだけ分かればよい', '', { 'font-size': 20, 'font-weight': 650, fill: C.b });
    t2(p2, PX, 156, '誤差 ' + m('ρ') + ' の粗い推定でも、', '', { 'font-size': 16, fill: C.ink });
    txt(p2, PX, 196, '|' + m('τ') + '(' + m('u') + ') − ' + m('τ') + sub('K') + '| &gt; 2' + m('ρ'), { 'font-size': 22, 'font-weight': 650, fill: C.ink });
    t2(p2, PX, 230, 'のグループは正しく判定できる', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 254, '（補題 5）', '', { 'font-size': 15, fill: C.muted });
    el('circle', { cx: PX + 8, cy: 300, r: 7, fill: C.b }, p2);
    t2(p2, PX + 24, 306, '帯より上：必ず選ぶ', '', { 'font-size': 15, fill: C.ink });
    el('circle', { cx: PX + 8, cy: 334, r: 7, fill: C.gray }, p2);
    t2(p2, PX + 24, 340, '帯より下：必ず外す', '', { 'font-size': 15, fill: C.ink });
    el('circle', { cx: PX + 8, cy: 368, r: 7, fill: '#fff', stroke: C.b, 'stroke-width': 2.5 }, p2);
    t2(p2, PX + 24, 374, '帯の中：入れ替わりうる', '', { 'font-size': 15, fill: C.ink });

    // ===== scene 3: the band costs rho^2 =====
    var p3 = S.p3 = el('g', {}, S.g[2]);
    t2(p3, PX, 112, '帯の中の損', '', { 'font-size': 20, 'font-weight': 650, fill: C.b });
    t2(p3, PX, 146, '（入れ替わる数）×（1 つあたり 4' + m('ρ') + '）', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 178, m('ρ') + '-正則なら数は 2' + m('cρM') + ' 以下', '', { 'font-size': 15, fill: C.ink });
    txt(p3, PX, 222, '損 ∝ ' + m('ρ') + '² ≤ ' + m('ε'), { 'font-size': 24, 'font-weight': 650, fill: C.ink });
    txt(p3, PX, 270, m('ρ') + ' = ' + m('γ') + '√' + m('ε'), { 'font-size': 26, 'font-weight': 650, fill: C.b });
    txt(p3, PX, 340, m('O') + '(' + m('M') + '/' + m('ε') + ')', { 'font-size': 40, 'font-weight': 650, fill: C.b });
    t2(p3, PX, 372, '必要な標本の数（定理 7）', '', { 'font-size': 16, fill: C.muted });

    // ===== scene 4: the five RCTs (appendix A.1) and the results (section 6, appendix A.4) =====
    var g4 = S.g[3];
    t2(g4, 70, 92, '実験に使った 5 つの RCT（除外後の人数）', '', { 'font-size': 18, 'font-weight': 600, fill: C.ink });
    var rows = [['STAR', 3712], ['TUP', 864], ['NSW', 722], ['Acupuncture', 301], ['Post-op', 233]];
    var X0 = 210, SC = 330 / 3712;
    el('line', { x1: X0, x2: X0, y1: 120, y2: 450, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.rows4 = rows.map(function (rw, k) {
      var y = 150 + k * 62, o = {};
      t2(g4, X0 - 14, y + 6, rw[0], '', { 'font-size': 17, 'font-weight': 600, fill: C.ink, 'text-anchor': 'end' });
      o.bar = el('rect', { x: X0, y: y - 16, width: 0, height: 32, rx: 4, fill: C.gray }, g4);
      o.w = rw[1] * SC;
      o.lab = el('text', { y: y + 6, 'font-size': 17, 'font-weight': 600, fill: C.ink }, g4);
      o.lab.textContent = rw[1].toLocaleString('en-US');
      o.t0 = 25 + k * 0.6;
      return o;
    });
    var p4 = S.p4 = el('g', {}, g4);
    t2(p4, PX, 120, '失敗した予算の割合', '', { 'font-size': 16, fill: C.ink });
    txt(p4, PX, 168, '&lt; 5%', { 'font-size': 40, 'font-weight': 650, fill: C.b });
    t2(p4, PX, 194, '平均（どのデータ・分け方でも）', '', { 'font-size': 14, fill: C.muted });
    t2(p4, PX, 244, '最も近い予算までの距離', '', { 'font-size': 16, fill: C.ink });
    txt(p4, PX, 290, '|' + m('K') + '′ − ' + m('K') + '| ≤ 2', { 'font-size': 30, 'font-weight': 650, fill: C.b });
    t2(p4, PX, 316, '平均。多くは 1', '', { 'font-size': 14, fill: C.muted });
    t2(p4, PX, 366, '単位を足すなら', '', { 'font-size': 16, fill: C.ink });
    txt(p4, PX, 408, '+1 単位', { 'font-size': 30, 'font-weight': 650, fill: C.b });
    t2(p4, PX, 434, '失敗したすべての場合で回復', '', { 'font-size': 14, fill: C.muted });
    t2(g4, 940, 520, '論文本文の数値（付録 A.1、6 節、付録 A.4）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 5: title card =====
    var g5 = S.g[4];
    el('text', { x: 480, y: 160, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g5).textContent = 'ARXIV · 2026';
    el('text', { x: 480, y: 230, 'font-size': 42, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Good Allocations from Bad Estimates';
    t2(g5, 480, 280, '粗い推定からでも良い配分が得られる', '', { 'font-size': 19, fill: C.muted, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 336, 'font-size': 18, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Sílvia Casacuberta · Moritz Hardt';
    el('text', { x: 480, y: 396, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'arxiv.org/abs/2601.05597';
    t2(g5, 480, 460, '非公式の解説（著者によるものではありません）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
    S.shared.setAttribute('opacity', seg(t, 0, 0.6) * (1 - seg(t, 23.4, 24)));
    // error bars: tight orange (scene 1) -> wide blue (scenes 2-3)
    var wide = seg(t, 9, 10.5), decide = seg(t, 11.5, 12.5);
    var half = lerp(EPS_PX, RHO * 340, wide), barCol = H.mix(C.a, C.b, wide);
    S.band.setAttribute('opacity', seg(t, 11, 11.8));
    S.bandLab.setAttribute('opacity', seg(t, 11, 11.8));
    S.units.forEach(function (o) {
      var on = seg(t, 0.3 + o.k * 0.08, 0.8 + o.k * 0.08), y = Y(o.v);
      o.c.setAttribute('opacity', on);
      o.bar.setAttribute('opacity', on * (0.55 + 0.25 * (1 - wide)));
      o.bar.setAttribute('y1', y - half); o.bar.setAttribute('y2', y + half);
      o.bar.setAttribute('stroke', barCol);
      var inBand = Math.abs(o.v - TK) <= 2 * RHO, top = o.v >= TK;
      // scene 1: the true top K is blue only after the estimates are precise (from 4 s)
      var sel1 = seg(t, 4, 4.6) * (1 - seg(t, 8.6, 9));
      var fill = C.gray;
      if (decide > 0.5) fill = inBand ? '#fff' : (top ? C.b : C.gray);
      else if (sel1 > 0.5 && top) fill = C.a;
      o.c.setAttribute('fill', fill);
      o.c.setAttribute('stroke', decide > 0.5 && inBand ? C.b : 'none');
      o.c.setAttribute('stroke-width', 2.5);
    });
    // scene 3: worst-case swap inside the band
    var sw = seg(t, 18, 19.5);
    S.swap.setAttribute('opacity', seg(t, 17.6, 18.2));
    var lo = S.units[LOW], hi = S.units[HIGH];
    lo.c.setAttribute('r', 7 + 3 * sw); hi.c.setAttribute('r', 7 + 3 * sw);
    if (t > 18) { lo.c.setAttribute('fill', H.mix('#FFFFFF', C.b, sw)); hi.c.setAttribute('fill', H.mix('#FFFFFF', C.gray, sw)); }
    S.p1.setAttribute('opacity', seg(t, 1.2, 2));
    S.p2.setAttribute('opacity', seg(t, 10, 10.8));
    S.p3.setAttribute('opacity', seg(t, 17, 17.8));
    // scene 4: bars grow in order, then the results
    S.rows4.forEach(function (o) {
      var k = seg(t, o.t0, o.t0 + 0.9);
      o.bar.setAttribute('width', o.w * k);
      o.lab.setAttribute('x', 210 + o.w * k + 10);
      o.lab.setAttribute('opacity', seg(t, o.t0 + 0.6, o.t0 + 1));
    });
    S.p4.setAttribute('opacity', seg(t, 28.5, 29.3));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 21 });
})();
