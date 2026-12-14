window.TZ = (function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, attrs) { return H.t2(g, x, y, s, '', attrs || {}); }
  // explanation column: title + lines [[text, size?, fill?, weight?], ...]
  function panel(g, x, y, title, color, lines) {
    var p = el('g', {}, g), yy = y;
    if (title) { T(p, x, yy, title, { 'font-size': 18, 'font-weight': 650, fill: color || C.ink }); yy += 44; }
    lines.forEach(function (l) {
      if (l === null) { yy += 22; return; }
      if (typeof l === 'string') l = [l];
      T(p, x, yy, l[0], { 'font-size': l[1] || 16, fill: l[2] || C.ink, 'font-weight': l[3] || 400 });
      yy += (l[1] || 16) + 10;
    });
    return p;
  }
  // paired horizontal bars (orange vs blue) on a common linear axis
  // o: {x0, x1, v0, v1, y0, rowH, rows:[{label, a, b, la, lb}], t0, dt, ticks:[..], fmt}
  function pairs(g, o) {
    var sc = function (v) { return o.x0 + (v - o.v0) / (o.v1 - o.v0) * (o.x1 - o.x0); };
    var yEnd = o.y0 + o.rows.length * o.rowH;
    (o.ticks || []).forEach(function (v) {
      el('line', { x1: sc(v), x2: sc(v), y1: o.y0 - 8, y2: yEnd, stroke: C.hair, 'stroke-width': 1 }, g);
      el('text', { x: sc(v), y: yEnd + 22, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.fmt ? o.fmt(v) : String(v);
    });
    el('line', { x1: o.x0, x2: o.x0, y1: o.y0 - 8, y2: yEnd, stroke: C.ink, 'stroke-width': 1.5 }, g);
    var items = [];
    o.rows.forEach(function (r, i) {
      var y = o.y0 + i * o.rowH, bh = (o.rowH - 14) / 2;
      T(g, o.x0 - 12, y + bh + 6, r.label, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      [['a', C.a, 0], ['b', C.b, 1]].forEach(function (k) {
        if (r[k[0]] == null) return;
        var rect = el('rect', { x: o.x0, y: y + k[2] * (bh + 2), width: 0, height: bh, fill: k[1] }, g);
        var lab = el('text', { x: sc(r[k[0]]) + 6, y: y + k[2] * (bh + 2) + bh - 3, 'font-size': 14, 'font-weight': 600, fill: k[1] }, g);
        lab.textContent = r['l' + k[0]] || String(r[k[0]]);
        items.push({ rect: rect, lab: lab, w: sc(r[k[0]]) - o.x0, t0: o.t0 + i * (o.dt || 0.5) + k[2] * 0.25 });
      });
    });
    return items;
  }
  function renderBars(items, t) {
    items.forEach(function (b) {
      b.rect.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.7))));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
  }
  // title card: o = {cards:[[label, value]...], venue, title:[l1,l2], sub, authors:[..lines], url}
  function title(g, o) {
    var n = o.cards.length, w = 300, gap = 60, x = 480 - (n * w + (n - 1) * gap) / 2;
    o.cards.forEach(function (c, i) {
      var cx = x + i * (w + gap);
      el('rect', { x: cx, y: 40, width: w, height: 70, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 68, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 96, c[1], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 170, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 220 + i * 40, 'font-size': o.tsize || 32, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 220 + o.title.length * 40;
    T(g, 480, y + 2, o.sub, { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 50 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 60 + o.authors.length * 26 + 20, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
    T(g, 480, 512, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
  }
  function note(g, s) { return T(g, 940, 520, s, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }); }
  function fades(gs, B, t) {
    gs.forEach(function (g, i) {
      var a = B[i], b = B[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
  }
  // a small binary tree drawn from a nested spec: {l:'B', y:[..], n:[..]} or {leaf:'1'}
  // returns {g, nodes:[{el, depth}], edges:[...]} ; dx halves per level
  function tree(g, spec, x, y, dx, dy, color) {
    var out = { nodes: [], edges: [] };
    (function rec(s, x, y, dx, d) {
      if (s.leaf != null) {
        var r = el('rect', { x: x - 20, y: y - 16, width: 40, height: 32, rx: 6, fill: '#fff', stroke: color, 'stroke-width': 1.8 }, g);
        var tx = el('text', { x: x, y: y + 6, 'font-size': 16, 'text-anchor': 'middle', fill: C.ink }, g); tx.textContent = s.leaf;
        out.nodes.push({ el: r, tx: tx, d: d, leaf: true });
        return;
      }
      [[s.yes, -1, '1'], [s.no, 1, '0']].forEach(function (c) {
        var e = el('line', { x1: x, y1: y + 18, x2: x + c[1] * dx, y2: y + dy - 18, stroke: color, 'stroke-width': 1.8 }, g);
        var lb = el('text', { x: x + c[1] * dx / 2 + c[1] * 10, y: y + dy / 2 + 4, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g); lb.textContent = c[2];
        out.edges.push({ el: e, lb: lb, d: d });
        rec(c[0], x + c[1] * dx, y + dy, dx / 2, d + 1);
      });
      var ci = el('circle', { cx: x, cy: y, r: 20, fill: color }, g);
      var tx = el('text', { x: x, y: y + 6, 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle', fill: '#fff' }, g); tx.textContent = s.l;
      out.nodes.push({ el: ci, tx: tx, d: d });
    })(spec, x, y, dx, 0);
    return out;
  }
  // a row of slot cells (one resource's timeline). returns array of rects; fill set in render or here
  // o: {x, y, n, w, h, label, states:[0 free | 1 booked | 2 highlight-a | 3 highlight-b], gap}
  function slots(g, o) {
    var cells = [], gap = o.gap == null ? 3 : o.gap;
    if (o.label) T(g, o.x - 12, o.y + o.h / 2 + 6, o.label, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
    for (var k = 0; k < o.n; k++) {
      var s = o.states ? o.states[k] : 0;
      cells.push(el('rect', { x: o.x + k * o.w, y: o.y, width: o.w - gap, height: o.h, rx: 4,
        fill: s === 1 ? C.gray : s === 2 ? C.a : s === 3 ? C.b : '#fff', stroke: s ? 'none' : C.hair, 'stroke-width': 1.4 }, g));
    }
    return cells;
  }
  function fillOf(s) { return s === 1 ? C.gray : s === 2 ? C.a : s === 3 ? C.b : s === 4 ? '#FCEBDF' : s === 5 ? C.bsoft : '#fff'; }
  return { T: T, panel: panel, pairs: pairs, renderBars: renderBars, title: title, note: note, fades: fades, tree: tree, slots: slots, fillOf: fillOf };
})();
// =====================================================================
// teaser-scenes.js — K. T. Li, Statistical Inference for Average Treatment Effects Estimated by
// Synthetic Control Methods (JASA 2020; read as the 2017 working paper). Unofficial explainer.
// All scenes are schematics (labelled 模式図). Scene 2 projects an unconstrained (OLS) weight onto the
// simplex; scene 3 contrasts a normal limit with the projected (boundary) limit; scene 4 animates
// m-out-of-T1 subsampling of pre-treatment periods.
// Colours: orange = standard SC / naive bootstrap; blue = subsampling (and modified SC).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '合成コントロールは処置後の差で効果を推定するが、<span class="A">その区間推定の理論がなかった</span>。', en: '' },
    { ja: '重みに制約（非負・和が1）がある推定量は、制約のない最小2乗の解を<span class="B">凸集合へ射影したもの</span>になる。', en: '' },
    { ja: '制約が効くと極限分布は正規分布にならず、<span class="A">通常のブートストラップは妥当でない</span>。', en: '' },
    { ja: '処置前の期間から <span class="B">m 個（m/T₁ → 0）を取り直すサブサンプリング</span>で信頼区間を作る。', en: '' },
    { ja: '合成コントロールの ATE に、漸近理論にもとづく信頼区間を与える。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: treated vs synthetic control =====
    var g1 = S.g[0];
    var X0 = 80, X1 = 620, Y0 = 430, Y1 = 110, NT = 40, T0 = 28;
    function px(k) { return X0 + k / (NT - 1) * (X1 - X0); }
    function py(v) { return Y0 - v / 10 * (Y0 - Y1); }
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: X0, x2: X0, y1: Y0, y2: Y1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: px(T0 - 0.5), x2: px(T0 - 0.5), y1: Y1 - 10, y2: Y0, stroke: C.muted, 'stroke-width': 1.2, 'stroke-dasharray': '5 5' }, g1);
    T(g1, px(T0 - 0.5) - 8, Y1 + 4, '処置前 T₁', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g1, px(T0 - 0.5) + 8, Y1 + 4, '処置後 T₂', { 'font-size': 14, fill: C.muted });
    T(g1, X1, Y0 + 28, '時間', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var r = H.rng(7), base = [], dT = '', dS = '';
    for (var k = 0; k < NT; k++) base.push(4 + 1.2 * Math.sin(k / 4) + 0.04 * k);
    for (k = 0; k < NT; k++) {
      var s = base[k] + (r() - 0.5) * 0.3, y = base[k] + (r() - 0.5) * 0.5 + (k >= T0 ? 2.2 : 0);
      dS += (k ? 'L' : 'M') + px(k).toFixed(1) + ' ' + py(s).toFixed(1);
      dT += (k ? 'L' : 'M') + px(k).toFixed(1) + ' ' + py(y).toFixed(1);
    }
    S.ctl = [];
    for (var c = 0; c < 4; c++) {
      var dc = '';
      for (k = 0; k < NT; k++) dc += (k ? 'L' : 'M') + px(k).toFixed(1) + ' ' + py(base[k] * (0.6 + 0.25 * c) + (c - 1.5) * 0.5).toFixed(1);
      S.ctl.push(el('path', { d: dc, fill: 'none', stroke: C.gray, 'stroke-width': 1.6 }, g1));
    }
    S.syn = el('path', { d: dS, fill: 'none', stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': '8 5' }, g1);
    S.trt = el('path', { d: dT, fill: 'none', stroke: C.ink, 'stroke-width': 3 }, g1);
    S.gap = el('rect', { x: px(T0), y: py(base[NT - 1] + 2.3), width: px(NT - 1) - px(T0), height: py(base[NT - 1]) - py(base[NT - 1] + 2.3), fill: C.bsoft, opacity: 0 }, g1);
    g1.insertBefore(S.gap, g1.firstChild);
    S.p1 = TZ.panel(g1, 660, 170, '', C.ink, [['黒：処置した地域', 16], ['灰：対照の地域', 16, C.muted], ['青の点線：合成コントロール', 16, C.b], null, ['処置後の差の平均 = ATE', 16, C.ink, 650], null, ['では、その信頼区間は？', 16, C.a, 650]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: projection onto the simplex =====
    var g2 = S.g[1];
    var A = [140, 430], B = [460, 430], Cc = [300, 150];
    el('polygon', { points: [A, B, Cc].map(function (p) { return p.join(','); }).join(' '), fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, g2);
    T(g2, A[0] - 10, A[1] + 26, '重みが1つの対照に集中', { 'font-size': 13, fill: C.muted });
    T(g2, 300, 300, '非負で和が1', { 'font-size': 16, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    T(g2, 300, 324, 'の重みの集合', { 'font-size': 16, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    var O = [470, 220], P = (function () {
      var ex = B[0] - Cc[0], ey = B[1] - Cc[1], L = ex * ex + ey * ey;
      var tt = ((O[0] - Cc[0]) * ex + (O[1] - Cc[1]) * ey) / L;
      return [Cc[0] + tt * ex, Cc[1] + tt * ey];
    })();
    S.o2 = el('g', {}, g2);
    el('circle', { cx: O[0], cy: O[1], r: 9, fill: C.a }, S.o2);
    T(S.o2, O[0] + 16, O[1] + 5, '制約なしの最小2乗', { 'font-size': 15, fill: C.a, 'font-weight': 600 });
    S.pl2 = el('line', { x1: O[0], y1: O[1], x2: O[0], y2: O[1], stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, g2);
    S.pp2 = el('g', {}, g2);
    el('circle', { cx: P[0], cy: P[1], r: 9, fill: C.b }, S.pp2);
    T(S.pp2, P[0] + 14, P[1] + 30, '射影 = 合成コントロールの重み', { 'font-size': 15, fill: C.b, 'font-weight': 600 });
    S.O = O; S.P = P;
    S.p2 = TZ.panel(g2, 650, 170, '推定量の形', C.b, [['重みの推定量は', 15], ['最小2乗の解を', 15], ['制約の集合へ射影したもの', 15, C.ink, 600], null, ['重みが境界（ある重みが 0）に', 15, C.muted], ['あると、性質が変わる', 15, C.muted]]);
    TZ.note(g2, '模式図（3つの対照の重みの場合）');

    // ===== scene 3: non-normal limit =====
    var g3 = S.g[2];
    var HX0 = 90, HX1 = 590, HY = 420, NB = 25;
    function hx(v) { return HX0 + (v + 3) / 6 * (HX1 - HX0); }
    el('line', { x1: HX0, x2: HX1, y1: HY, y2: HY, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, hx(0), HY + 24, '0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, HX1, HY + 46, '推定量の誤差（拡大したもの）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var dn = '';
    for (var i = 0; i <= 60; i++) { var v = -3 + i / 10; dn += (i ? 'L' : 'M') + hx(v).toFixed(1) + ' ' + (HY - 260 * Math.exp(-v * v / 2)).toFixed(1); }
    S.n3 = el('path', { d: dn, fill: 'none', stroke: C.muted, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, g3);
    S.n3l = T(g3, hx(-2.6), HY - 120, '正規分布', { 'font-size': 15, fill: C.muted });
    S.h3 = [];
    var bw = (HX1 - HX0) / NB;
    for (i = 0; i < NB; i++) {
      var lo = -3 + i * 6 / NB, mid = lo + 3 / NB, hgt;
      if (mid < 0) hgt = 0; else hgt = 260 * Math.exp(-mid * mid / 2) * 0.9;
      if (Math.abs(mid) < 3 / NB) hgt = 260 * 1.5;
      S.h3.push({ r: el('rect', { x: HX0 + i * bw + 1, y: HY, width: bw - 2, height: 0, fill: C.a, opacity: 0.85 }, g3), h: hgt, i: i });
    }
    S.h3l = T(g3, hx(0.3), HY - 360, '境界に確率が集まる', { 'font-size': 15, fill: C.a, 'font-weight': 600 });
    S.p3 = TZ.panel(g3, 640, 150, '極限分布', C.a, [['正規分布の確率変数を', 15], ['接錐へ射影したもの', 15, C.ink, 600], null, ['形は真の重みでどの制約が', 15], ['効いているかで変わる', 15], null, ['通常のブートストラップは', 15, C.a, 600], ['この分布を再現できない', 15, C.a, 600]]);
    TZ.note(g3, '模式図（形は一例）');

    // ===== scene 4: subsampling =====
    var g4 = S.g[3];
    var NT1 = 30, DX = 16, SX = 80, SY = 150;
    T(g4, SX, SY - 22, '処置前の T₁ 期', { 'font-size': 15, fill: C.ink, 'font-weight': 600 });
    S.c4 = [];
    for (i = 0; i < NT1; i++) S.c4.push(el('rect', { x: SX + i * DX, y: SY, width: DX - 3, height: 26, rx: 3, fill: '#fff', stroke: C.hair, 'stroke-width': 1.4 }, g4));
    S.draws = [];
    var rr = H.rng(11);
    for (var dd = 0; dd < 12; dd++) { var set = []; for (i = 0; i < 8; i++) set.push(Math.floor(rr() * NT1)); S.draws.push(set); }
    T(g4, SX, SY + 60, '・m 期を取り直して重みを推定し直す（m → ∞、m/T₁ → 0）', { 'font-size': 15, fill: C.b });
    T(g4, SX, SY + 88, '・処置後の誤差の分布は推定した分散の正規乱数で足す', { 'font-size': 15, fill: C.b });
    var HB = 14, HX = 120, HYY = 440, hw = 26;
    S.hist4 = [];
    var shape = [1, 2, 4, 6, 9, 12, 13, 11, 8, 5, 3, 2, 1, 1];
    for (i = 0; i < HB; i++) S.hist4.push({ r: el('rect', { x: HX + i * hw, y: HYY, width: hw - 3, height: 0, fill: C.b }, g4), h: shape[i] * 9 });
    el('line', { x1: HX - 10, x2: HX + HB * hw + 10, y1: HYY, y2: HYY, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.ci4 = el('g', {}, g4);
    el('line', { x1: HX + 2 * hw, x2: HX + 12 * hw, y1: HYY + 22, y2: HYY + 22, stroke: C.b, 'stroke-width': 4 }, S.ci4);
    el('line', { x1: HX + 2 * hw, x2: HX + 2 * hw, y1: HYY + 12, y2: HYY + 32, stroke: C.b, 'stroke-width': 4 }, S.ci4);
    el('line', { x1: HX + 12 * hw, x2: HX + 12 * hw, y1: HYY + 12, y2: HYY + 32, stroke: C.b, 'stroke-width': 4 }, S.ci4);
    T(S.ci4, HX + HB * hw + 24, HYY + 28, '分位点から 95% 信頼区間', { 'font-size': 15, fill: C.b, 'font-weight': 650 });
    TZ.note(g4, '模式図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['推定量の漸近分布', '凸集合への射影（非正規）'], ['信頼区間の作り方', 'サブサンプリング']],
      venue: 'JOURNAL OF THE AMERICAN STATISTICAL ASSOCIATION 2020', title: ['Statistical Inference for Average Treatment', 'Effects Estimated by Synthetic Control Methods'], tsize: 27,
      sub: '合成コントロール法で推定した平均処置効果の統計的推論',
      authors: ['Kathleen T. Li'], url: 'doi.org/10.1080/01621459.2019.1686986'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.ctl.forEach(function (p, i) { p.setAttribute('opacity', seg(t, 0.6 + i * 0.2, 1.2 + i * 0.2)); });
    S.trt.setAttribute('opacity', seg(t, 1.2, 2.0));
    S.syn.setAttribute('opacity', seg(t, 2.4, 3.2));
    S.gap.setAttribute('opacity', seg(t, 3.6, 4.4));
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    S.o2.setAttribute('opacity', seg(t, 9.0, 9.8));
    var u = seg(t, 10.2, 11.6);
    S.pl2.setAttribute('x2', S.O[0] + (S.P[0] - S.O[0]) * u);
    S.pl2.setAttribute('y2', S.O[1] + (S.P[1] - S.O[1]) * u);
    S.pp2.setAttribute('opacity', seg(t, 11.4, 12.0));
    S.p2.setAttribute('opacity', seg(t, 12.2, 13.0));
    S.n3.setAttribute('opacity', seg(t, 16.6, 17.4));
    S.n3l.setAttribute('opacity', seg(t, 16.6, 17.4));
    S.h3.forEach(function (b) {
      var k = seg(t, 17.6 + b.i * 0.06, 18.4 + b.i * 0.06);
      b.r.setAttribute('height', b.h * k); b.r.setAttribute('y', 420 - b.h * k);
    });
    S.h3l.setAttribute('opacity', seg(t, 19.6, 20.2));
    S.p3.setAttribute('opacity', seg(t, 20.2, 21.0));
    var step = Math.floor(Math.max(0, t - 24.6) / 0.55), on = t > 24.6 && t < 31.5;
    var set = on ? S.draws[step % S.draws.length] : [];
    S.c4.forEach(function (c, i) { var hit = set.indexOf(i) >= 0; c.setAttribute('fill', hit ? C.b : '#fff'); c.setAttribute('stroke', hit ? C.b : C.hair); });
    S.hist4.forEach(function (b, i) {
      var k = seg(t, 25.0 + i * 0.15, 29.0 + i * 0.15);
      b.r.setAttribute('height', b.h * k); b.r.setAttribute('y', 440 - b.h * k);
    });
    S.ci4.setAttribute('opacity', seg(t, 30.0, 30.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
