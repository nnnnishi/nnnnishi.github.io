// =====================================================================
// teaser-scenes.js — Nishimura, Kobayashi, Nakata (PRICAI 2024).
// Player: ../../../assets/teaser-engine.js.
// Scenes 1–3 are schematics illustrating deterministic vs mixed data collection.
// Scene 4 uses window.PARETO (assets/pareto.js, re-run of the MIT-licensed public code),
// never values read off a plot image.
// Colours: orange = exploitation (model-based deterministic policy, small α₁);
//          blue   = exploration (random policy, large α₁).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg, clamp = H.clamp, mix = H.mix, rng = H.rng;

  function T(g, x, y, s, a) { return t2(g, x, y, s, '', a); }

  var CAPTIONS = [
    { ja: '収益だけを追う配布ルールは<span class="A">スコアの高い人にだけ</span>クーポンを出す。', en: '' },
    { ja: 'スコアの低い人への配布確率が 0 になり、新しい施策を<span class="A">ログで評価できなくなる</span>。', en: '' },
    { ja: '<span class="B">ランダム方策</span>を比率 α₁ で混ぜると、スコアの低い人にも配布される確率が残る。', en: '' },
    { ja: 'α₁ を下げるほど収益は上がり、OPE 誤差も増える。', en: '' },
    { ja: '探索のためにどれだけ収益を手放すかを<span class="B">事前に数字で</span>決める。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var RHO = 0.5;

  function build(svg) {
    var S = {};
    // ===== field: users by score (scenes 1–3, schematic) =====
    var gF = S.gF = el('g', {}, svg);
    var X0 = 95, X1 = 585, YT = 70, YB = 470, YZ = 270;
    S.grayRect = el('rect', { x: X0, y: YZ, width: X1 - X0, height: YB - YZ + 6, fill: C.panel, rx: 6 }, gF);
    S.blueRect = el('rect', { x: X0, y: YZ, width: X1 - X0, height: YB - YZ + 6, fill: C.bsoft, rx: 6 }, gF);
    S.regionLabel = T(gF, X0 + 12, YB - 6, 'スコアが z 未満の人（模式図）', { 'font-size': 15, fill: C.muted });
    el('line', { x1: 70, y1: YB + 4, x2: 70, y2: YT - 18, stroke: C.ink, 'stroke-width': 1.5 }, gF);
    el('path', { d: 'M64 ' + (YT - 10) + ' L70 ' + (YT - 22) + ' L76 ' + (YT - 10) + 'Z', fill: C.ink }, gF);
    T(gF, 40, 40, 'スコア <tspan ' + MI + '>φ</tspan>(<tspan ' + MI + '>x</tspan>)', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    el('text', { x: 52, y: YT + 5, 'font-size': 15, fill: C.muted, 'text-anchor': 'end' }, gF).textContent = '1';
    el('text', { x: 52, y: YB + 5, 'font-size': 15, fill: C.muted, 'text-anchor': 'end' }, gF).textContent = '0';
    S.z = el('line', { x1: X0 - 10, y1: YZ, x2: X0 - 10, y2: YZ, stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' }, gF);
    S.zLabel = T(gF, X1 + 8, YZ + 5, 'しきい値 <tspan ' + MI + '>z</tspan>', { 'font-size': 15, fill: C.ink });

    var r = rng(7), dots = [];
    for (var i = 0; i < 110; i++) {
      var d = { i: i, x: X0 + 18 + r() * (X1 - X0 - 36), s: r(), u: r(), v: r(), w: r() };
      d.y = YB - 12 - d.s * (YB - YT - 24);
      d.c = el('circle', { cx: d.x, cy: d.y, r: 7 }, gF);
      dots.push(d);
    }
    S.dots = dots;

    S.rings = []; S.qs = [];
    dots.forEach(function (d) {
      if (d.s < 0.5 && d.w < 0.3) {
        S.rings.push(el('circle', { cx: d.x, cy: d.y, r: 12, fill: 'none', stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '3 3' }, gF));
        var q = el('text', { x: d.x + 12, y: d.y - 10, 'font-size': 15, 'font-weight': 700, fill: C.ink }, gF);
        q.textContent = '?';
        S.qs.push(q);
      }
    });

    // side panels
    var PX = 690;
    function key(g, y, fill, stroke, label, dashed) {
      el('circle', { cx: PX + 8, cy: y - 5, r: 7, fill: fill, stroke: stroke || 'none', 'stroke-width': 2, 'stroke-dasharray': dashed ? '3 3' : 'none' }, g);
      T(g, PX + 24, y, label, { 'font-size': 16, fill: C.ink });
    }
    var p1 = S.p1 = el('g', {}, gF);
    key(p1, 110, C.a, null, 'モデル方策が配布');
    key(p1, 145, C.gray, null, '配布なし');
    T(p1, PX, 205, '<tspan ' + MI + '>φ</tspan>(<tspan ' + MI + '>x</tspan>) ≥ <tspan ' + MI + '>z</tspan> なら必ず配り、', { 'font-size': 17, fill: C.ink });
    T(p1, PX, 232, '<tspan ' + MI + '>z</tspan> 未満には配らない', { 'font-size': 17, fill: C.ink });

    var p2 = S.p2 = el('g', {}, gF);
    el('text', { x: PX, y: 150, 'font-size': 40, 'font-weight': 650, fill: C.ink }, p2).innerHTML = '<tspan ' + MI + '>p</tspan> = 0';
    el('text', { x: PX, y: 205, 'font-size': 40, 'font-weight': 650, fill: C.a }, p2).innerHTML = '1/<tspan ' + MI + '>p</tspan> = ∞';
    key(p2, 260, 'none', C.ink, '新しい施策が配りたい人', true);
    T(p2, PX, 300, 'この人たちに配ったときの結果は、', { 'font-size': 15, fill: C.muted });
    T(p2, PX, 324, 'ログに一度も記録されない。', { 'font-size': 15, fill: C.muted });

    var p3 = S.p3 = el('g', {}, gF);
    key(p3, 95, C.b, null, 'ランダム方策が配布');
    key(p3, 128, '#fff', C.b, 'ランダム方策・配布なし');
    key(p3, 161, C.a, null, 'モデル方策が配布');
    S.aText = el('text', { x: PX, y: 215, 'font-size': 22, 'font-weight': 650, fill: C.b }, p3);
    el('rect', { x: PX, y: 228, width: 250, height: 10, rx: 5, fill: C.a }, p3);
    S.aBar = el('rect', { x: PX, y: 228, width: 0, height: 10, rx: 5, fill: C.b }, p3);
    T(p3, PX, 275, 'スコアが <tspan ' + MI + '>z</tspan> 未満の人への配布確率', { 'font-size': 15, fill: C.muted });
    S.pText = el('text', { x: PX, y: 305, 'font-size': 22, 'font-weight': 600, fill: C.ink }, p3);
    S.wText = el('text', { x: PX, y: 340, 'font-size': 22, 'font-weight': 600, fill: C.b }, p3);
    T(p3, PX, 372, '（<tspan ' + MI + '>ρ</tspan> = 0.5 の例）', { 'font-size': 14, fill: C.muted });

    // ===== chart: real Pareto frontiers (scene 4) =====
    var gC = S.gC = el('g', {}, svg);
    var Y0 = 70, CH = 330, W = 330, YMIN = 0.515, YMAX = 0.645, XMAX = Math.log10(40);
    S.pts = []; S.ends = [];
    function panel(ox, data, title, t0, span) {
      var x0 = ox + 58;
      function px(e) { return x0 + Math.log10(e) / XMAX * W; }
      function py(v) { return Y0 + CH - (v - YMIN) / (YMAX - YMIN) * CH; }
      T(gC, x0, Y0 - 22, title, { 'font-size': 17, 'font-weight': 650, fill: C.ink });
      [0.52, 0.56, 0.60, 0.64].forEach(function (v) {
        el('line', { x1: x0, x2: x0 + W, y1: py(v), y2: py(v), stroke: C.hair, 'stroke-width': 1 }, gC);
        el('text', { x: x0 - 8, y: py(v) + 5, 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }, gC).textContent = v.toFixed(2);
      });
      [[1, '1'], [10, '10'], [40, '40']].forEach(function (p) {
        el('line', { x1: px(p[0]), x2: px(p[0]), y1: Y0 + CH, y2: Y0 + CH + 6, stroke: C.ink }, gC);
        el('text', { x: px(p[0]), y: Y0 + CH + 24, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, gC).textContent = p[1];
      });
      el('line', { x1: x0, x2: x0 + W, y1: Y0 + CH, y2: Y0 + CH, stroke: C.ink, 'stroke-width': 1.5 }, gC);
      el('line', { x1: x0, x2: x0, y1: Y0, y2: Y0 + CH, stroke: C.ink, 'stroke-width': 1.5 }, gC);
      T(gC, x0 + W / 2, Y0 + CH + 48, 'OPE 誤差（対数軸）', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      var yl = el('text', { x: 0, y: 0, 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' }, gC);
      yl.textContent = '収益';
      yl.setAttribute('transform', 'translate(' + (ox + 6) + ',' + (Y0 + CH / 2) + ') rotate(-90)');
      var sorted = data.slice().sort(function (a, b) { return b.a1 - a.a1; });
      sorted.forEach(function (d, k) {
        var c = el('circle', { cx: px(d.ope), cy: py(d.revenue), r: 7, fill: mix(C.a, C.b, clamp(d.a1 / 0.6)) }, gC);
        S.pts.push({ c: c, t0: t0 + k * span / sorted.length });
      });
      [sorted[0], sorted[sorted.length - 1]].forEach(function (d, k) {
        var e = el('text', { x: px(d.ope) + (k ? -10 : 12), y: py(d.revenue) + (k ? -14 : 5), 'font-size': 14, 'font-weight': 600, fill: C.ink, 'text-anchor': k ? 'end' : 'start' }, gC);
        e.innerHTML = '<tspan ' + MI + '>α</tspan>₁ = ' + d.a1.toFixed(2);
        S.ends.push(e);
      });
    }
    panel(40, window.PARETO.positive, '(a) 評価方策が収集方策と正の相関', 24.8, 2.8);
    panel(500, window.PARETO.negative, '(b) 負の相関', 26.6, 3.4);
    var lg = el('g', {}, gC);
    el('circle', { cx: 100, cy: 505, r: 7, fill: C.a }, lg);
    T(lg, 114, 510, '<tspan ' + MI + '>α</tspan>₁ が小さい（活用寄り）', { 'font-size': 15, fill: C.ink });
    el('circle', { cx: 330, cy: 505, r: 7, fill: C.b }, lg);
    T(lg, 344, 510, '<tspan ' + MI + '>α</tspan>₁ が大きい（探索寄り）', { 'font-size': 15, fill: C.ink });
    T(lg, 920, 510, '公開コードの再実行値（論文 Figure 2 と一致）', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });

    // ===== title card (scene 5) =====
    var gT = S.gT = el('g', {}, svg);
    el('text', { x: 480, y: 150, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, gT).textContent = 'PRICAI 2024';
    el('text', { x: 480, y: 210, 'font-size': 32, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, gT).textContent = 'Balancing Immediate Revenue and Future';
    el('text', { x: 480, y: 252, 'font-size': 32, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, gT).textContent = 'Off-Policy Evaluation in Coupon Allocation';
    T(gT, 480, 298, 'クーポン配布における即時収益と将来のオフ方策評価の両立', { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    T(gT, 480, 350, 'Naoki Nishimura · Ken Kobayashi · Kazuhide Nakata', { 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 410, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, gT).textContent = 'github.com/nnnnishi/pricai2024balancing';
    return S;
  }

  function render(S, t) {
    S.gF.setAttribute('opacity', seg(t, 0, 0.6) * (1 - seg(t, 23.3, 24)));
    S.gC.setAttribute('opacity', seg(t, 24, 24.6) * (1 - seg(t, 32.4, 33)));
    S.gT.setAttribute('opacity', seg(t, 33, 33.8) * (1 - seg(t, 39.3, 40)));

    S.z.setAttribute('x2', 85 + 510 * seg(t, 1, 2.5));
    S.zLabel.setAttribute('opacity', seg(t, 2, 2.6));
    var alpha = 0.3 * seg(t, 17, 20.5);
    S.dots.forEach(function (d) {
      var op = seg(t, 0.1 + d.i * 0.005, 0.6 + d.i * 0.005);
      var k = d.s >= 0.5 ? seg(t, 2.6 + (1 - d.s) * 2.4, 3.1 + (1 - d.s) * 2.4) : 0;
      if (d.u < alpha) {
        var got = d.v < RHO;
        d.c.setAttribute('fill', got ? C.b : '#fff');
        d.c.setAttribute('stroke', C.b);
        d.c.setAttribute('stroke-width', 2);
      } else {
        d.c.setAttribute('fill', mix(C.gray, C.a, k));
        d.c.setAttribute('stroke', 'none');
      }
      d.c.setAttribute('opacity', op);
    });

    S.grayRect.setAttribute('opacity', seg(t, 8.4, 9.4) * (1 - seg(t, 20, 21.5)));
    S.blueRect.setAttribute('opacity', seg(t, 20, 21.5));
    S.regionLabel.setAttribute('opacity', seg(t, 8.4, 9.4));
    S.rings.forEach(function (c) { c.setAttribute('opacity', seg(t, 10, 11.5)); });
    S.qs.forEach(function (q) { q.setAttribute('opacity', seg(t, 10.8, 11.8) * (1 - seg(t, 20, 21))); });

    S.p1.setAttribute('opacity', seg(t, 1.5, 2.3) * (1 - seg(t, 7.5, 8)));
    S.p2.setAttribute('opacity', seg(t, 8.5, 9.3) * (1 - seg(t, 15.5, 16)));
    S.p3.setAttribute('opacity', seg(t, 16.3, 17));
    var p = alpha * RHO;
    S.aText.innerHTML = '<tspan ' + MI + '>α</tspan>₁ = ' + alpha.toFixed(2);
    S.aBar.setAttribute('width', 250 * alpha);
    S.pText.innerHTML = '<tspan ' + MI + '>p</tspan> = <tspan ' + MI + '>α</tspan>₁<tspan ' + MI + '>ρ</tspan> = ' + p.toFixed(2);
    S.wText.innerHTML = '1/<tspan ' + MI + '>p</tspan> = ' + (p < 1e-6 ? '∞' : (1 / p).toFixed(2));

    S.pts.forEach(function (q) { q.c.setAttribute('opacity', seg(t, q.t0, q.t0 + 0.35)); });
    S.ends.forEach(function (e) { e.setAttribute('opacity', seg(t, 30.4, 31)); });
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 31.5
  });
})();
