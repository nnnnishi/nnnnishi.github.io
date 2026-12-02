// ---- shared helpers for the appointment-slot explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Ito, Yabe, Fujimaki, Unbiased Objective Estimation in Predictive Optimization (ICML 2018).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses the gross profits stated in
// Section 5.3 of the paper (106,348 / 490,502 / 124,477 JPY).
// Colours: orange = value of the chosen decision on the same estimate; blue = bias-corrected estimate.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '推定した目的関数で候補を比べ、<span class="A">推定値が最大の候補</span>を選ぶ。', en: '' },
    { ja: '選ばれるのは推定値が上に振れた候補なので、その推定値は真の価値より高く出る。', en: '' },
    { ja: '<span class="B">摂動法</span>は推定誤差をわざと大きくして解き直し、誤差 0 への外挿で真の価値を求める。', en: '' },
    { ja: 'ビール 50 商品のデータでは、粗利の増加の見込みが 361% から約 17% に下がった。', en: '' },
    { ja: '推定した目的関数で選んだ解は、同じ推定で評価せず、偏りを補正して評価する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  // schematic candidates: true value and estimate (estimate = true + noise)
  var TRUE = [5.2, 6.0, 5.6, 4.8, 5.9, 5.4];
  var EST = [5.6, 5.5, 7.4, 4.9, 6.2, 5.0];
  var X0 = 110, DX = 80, Y0 = 430, SC = 40; // value v -> y = Y0 - (v-2)*SC

  function vy(v) { return Y0 - (v - 2) * SC; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    function axis(g) {
      el('line', { x1: X0 - 40, x2: X0 + 5 * DX + 40, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g);
      for (var i = 0; i < 6; i++) T(g, X0 + i * DX, Y0 + 28, '案 ' + (i + 1), { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    }

    // ===== scene 1: pick the max of the estimates =====
    var g1 = S.g[0];
    T(g1, 70, 80, '案ごとの、推定したパラメータで計算した価値', { 'font-size': 16, fill: C.muted });
    axis(g1);
    S.b1 = EST.map(function (v, i) {
      return el('rect', { x: X0 + i * DX - 22, y: vy(v), width: 44, height: Y0 - vy(v), rx: 4, fill: i === 2 ? C.a : C.gray }, g1);
    });
    S.m1 = T(g1, X0 + 2 * DX, vy(EST[2]) - 14, '選ぶ', { 'font-size': 16, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 140, '予測にもとづく最適化', C.a, [['1. データからパラメータを推定', 15], ['2. 推定した価値が最大の案を選ぶ', 15], ['3. その推定値を価値とみなす', 15]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: estimate vs truth =====
    var g2 = S.g[1];
    T(g2, 70, 80, '灰色の枠 = 推定値、黒い線 = 真の価値', { 'font-size': 16, fill: C.muted });
    axis(g2);
    S.t2 = [];
    EST.forEach(function (v, i) {
      el('rect', { x: X0 + i * DX - 22, y: vy(v), width: 44, height: Y0 - vy(v), rx: 4, fill: i === 2 ? '#FCEBDF' : C.panel, stroke: i === 2 ? C.a : C.gray, 'stroke-width': 1.5 }, g2);
      S.t2.push(el('line', { x1: X0 + i * DX - 30, x2: X0 + i * DX + 30, y1: vy(TRUE[i]), y2: vy(TRUE[i]), stroke: C.ink, 'stroke-width': 3 }, g2));
    });
    S.gap2 = el('g', {}, g2);
    el('line', { x1: X0 + 2 * DX + 38, x2: X0 + 2 * DX + 38, y1: vy(EST[2]), y2: vy(TRUE[2]), stroke: C.a, 'stroke-width': 2.5 }, S.gap2);
    T(S.gap2, X0 + 2 * DX + 46, (vy(EST[2]) + vy(TRUE[2])) / 2 + 5, '楽観的な偏り', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    S.p2 = TZ.panel(g2, PX, 140, '命題 1', C.a, [['推定が不偏でも、期待値で', 15], ['選んだ案の推定値', 16, C.a, 600], ['≥ 真の最適値', 16], ['≥ 選んだ案の真の価値', 16, C.b, 600], null, ['知りたいのは最後の量', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: phi(gamma) and the tangent =====
    var g3 = S.g[2];
    var GX0 = 120, GX1 = 600, GY0 = 440, GY1 = 90;
    function gx(gm) { return GX0 + gm / 2.2 * (GX1 - GX0); }
    function phi(gm) { return 5.0 + 0.9 * gm * gm; }
    function gy(v) { return GY0 - (v - 3.0) / 5.0 * (GY0 - GY1); }
    el('line', { x1: GX0, x2: GX1, y1: GY0, y2: GY0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: GX0, x2: GX0, y1: GY0, y2: GY1, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, GX1, GY0 + 30, '推定誤差の倍率 γ', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    [[0, '0'], [1, '1'], [1.4, '1+h']].forEach(function (k) {
      T(g3, gx(k[0]), GY0 + 22, k[1], { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    });
    var d = '';
    for (var k = 0; k <= 40; k++) { var gm = k / 40 * 2.0; d += (k ? 'L' : 'M') + gx(gm).toFixed(1) + ' ' + gy(phi(gm)).toFixed(1); }
    S.curve = el('path', { d: d, fill: 'none', stroke: C.a, 'stroke-width': 3 }, g3);
    S.lab3 = T(g3, gx(2.0) - 6, gy(phi(2.0)) + 26, 'φ(γ)：同じ推定での評価', { 'font-size': 15, fill: C.a, 'text-anchor': 'end' });
    S.pt1 = el('circle', { cx: gx(1), cy: gy(phi(1)), r: 6, fill: C.a }, g3);
    S.pt2 = el('circle', { cx: gx(1.4), cy: gy(phi(1.4)), r: 6, fill: C.a }, g3);
    var slope = (phi(1.4) - phi(1)) / 0.4, icp = phi(1) - slope * 1;
    S.tan = el('line', { x1: gx(1.4), y1: gy(phi(1.4)), x2: gx(1.4), y2: gy(phi(1.4)), stroke: C.b, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, g3);
    S.tanEnd = [gx(0), gy(icp)]; S.tanStart = [gx(1.4), gy(phi(1.4))];
    S.icp = el('g', {}, g3);
    el('circle', { cx: gx(0), cy: gy(icp), r: 7, fill: C.b }, S.icp);
    T(S.icp, gx(0) + 14, gy(icp) + 26, 'γ = 0 への外挿 ≈ 選んだ案の真の価値', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 120, '摂動法', C.b, [['推定値に揺らぎを足して', 15], ['誤差を (1+h) 倍にし、', 15], ['解き直して φ(1+h) を測る', 15], null, ['η(γ) = φ(γ) − γφ′(γ)', 15, C.ink, 600], ['η：選んだ案の真の価値', 15, C.muted], ['（命題 3）', 15, C.muted]]);
    TZ.note(g3, '模式図（曲線は説明用）');

    // ===== scene 4: real data =====
    var g4 = S.g[3];
    T(g4, 70, 70, 'ビール 50 商品の粗利（円。論文 5.3 節）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var rows = [['過去の実績', 106348, C.gray, '106,348'], ['補正なしの見込み', 490502, C.a, '490,502（+361%）'], ['摂動法', 124477, C.b, '124,477（約 +17%）']];
    S.b4 = rows.map(function (r, i) {
      var y = 130 + i * 100, w = r[1] / 500000 * 420;
      T(g4, 230, y + 32, r[0], { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: 245, y: y, width: 0, height: 48, rx: 4, fill: r[2] }, g4);
      var lab = el('text', { x: 245 + w + 10, y: y + 31, 'font-size': 16, 'font-weight': 650, fill: r[2] === C.gray ? C.ink : r[2] }, g4);
      lab.textContent = r[3];
      return { r: rect, lab: lab, w: w, t0: 24.6 + i * 0.9 };
    });
    T(g4, 245, 470, '補正後の値が実際に正しいかは確かめられていない', { 'font-size': 15, fill: C.muted });
    TZ.note(g4, '論文の本文の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['粗利の増加の見込み', '361% → 約 17%'], ['摂動法', 'h → 0 で不偏']],
      venue: 'ICML 2018', title: ['Unbiased Objective Estimation', 'in Predictive Optimization'], tsize: 30,
      sub: '予測にもとづく最適化での、目的関数の値の不偏な推定', authors: ['Shinji Ito, Akihiro Yabe, Ryohei Fujimaki'], url: 'proceedings.mlr.press/v80/ito18a.html'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.b1.forEach(function (r, i) { r.setAttribute('opacity', seg(t, 0.6 + i * 0.4, 1.1 + i * 0.4)); });
    S.m1.setAttribute('opacity', seg(t, 3.6, 4.2));
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    S.t2.forEach(function (l, i) { l.setAttribute('opacity', seg(t, 9.0 + i * 0.3, 9.4 + i * 0.3)); });
    S.gap2.setAttribute('opacity', seg(t, 11.2, 11.8));
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.8));
    S.curve.setAttribute('opacity', seg(t, 16.6, 17.2));
    S.lab3.setAttribute('opacity', seg(t, 16.8, 17.4));
    S.pt1.setAttribute('opacity', seg(t, 17.4, 17.8));
    S.pt2.setAttribute('opacity', seg(t, 18.2, 18.6));
    var k = seg(t, 19.0, 20.6);
    S.tan.setAttribute('x2', S.tanStart[0] + (S.tanEnd[0] - S.tanStart[0]) * k);
    S.tan.setAttribute('y2', S.tanStart[1] + (S.tanEnd[1] - S.tanStart[1]) * k);
    S.tan.setAttribute('opacity', seg(t, 18.9, 19.1));
    S.icp.setAttribute('opacity', seg(t, 20.6, 21.2));
    S.p3.setAttribute('opacity', seg(t, 17.6, 18.4));
    S.b4.forEach(function (b) { b.r.setAttribute('width', b.w * H.ease(seg(t, b.t0, b.t0 + 0.8))); b.lab.setAttribute('opacity', seg(t, b.t0 + 0.6, b.t0 + 1.0)); });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
