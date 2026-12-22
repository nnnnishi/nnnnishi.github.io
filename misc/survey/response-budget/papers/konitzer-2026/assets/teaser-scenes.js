// ---- shared helpers for the response-budget explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Konitzer, Media Measurement and the Assisted Own Goal: Attribution, Marketing-Mix
// Models, and Individual-Level Incrementality (arXiv 2607.09608, 2026). Unofficial explainer.
// Scene 1: the paper's numerical example (10 buyers, tau = 0.3), drawn as a schematic.
// Scene 2: curves computed from the paper's eqs 7-8 with the Section 6 setting
//          tau(alpha) = 0.5 + 0.25 (alpha - 1), phi = 0.1, beta = 0.5 (index: alpha = 1 equals 1).
// Scene 3: schematic of hashed holdouts (users and purchases are invented).
// Scene 4: numbers printed in Section 6 (truth 15, ITT 15.4 +- 1.0, MMM 9.7 +- 2.4, attribution 5.5).
// Colours: orange = attribution-based measurement; blue = channel-complete measurement (ITT, true values).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;
  var PX = 690;

  var CAPTIONS = [
    { ja: 'SNS の広告で買う気になった10人のうち3人がマーケットプレイスで買うと、<span class="A">アトリビューション</span>はその3人を数えない。', en: '' },
    { ja: '効き目が上がるほど他店で買う人が増えるなら、G に帰属する収入は α≈1.7 を頂点に下がっていく。', en: '' },
    { ja: '<span class="B">配信のたびにハッシュで対照群を取り</span>、購入の場所を問わずに数えれば、ITT は τ・φ に左右されない。', en: '' },
    { ja: 'τ=0.7、φ=0.1 のシミュレーションで、<span class="B">ITT</span> は真値 15 を 15.4±1.0 と推定し、MMM は 9.7、<span class="A">アトリビューション</span>は 5.5 だった。', en: '' },
    { ja: 'アトリビューションの ROAS で配ると、需要を作る上流のチャネルから予算が引き揚げられる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];

  // ---- scene 2 data: paper eqs 7-8, Section 6 setting ----
  var BETA = 0.5, PHI = 0.1;
  function kap(a) { return 1 - (0.5 + 0.25 * (a - 1)) * (1 - PHI); }
  function att(a) { return Math.pow(kap(a) * a / kap(1), 1 / (1 - BETA)); }
  function best(a) { return Math.pow(a, 1 / (1 - BETA)); }
  var APK = 0.775 / 0.45; // argmax of alpha * kappa(alpha)
  var GX0 = 110, GX1 = 590, GY0 = 440, GY1 = 110, VMAX = 7;
  function gx(a) { return GX0 + (a - 1) / 1.6 * (GX1 - GX0); }
  function gy(v) { return GY0 - v / VMAX * (GY0 - GY1); }
  var NPT = 80;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: 10 buyers, 3 go to the marketplace =====
    var g1 = S.g[0];
    el('rect', { x: 250, y: 70, width: 220, height: 60, rx: 12, fill: '#fff', stroke: C.ink, 'stroke-width': 1.8 }, g1);
    T(g1, 360, 107, 'G：短尺動画の SNS の広告', { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    S.lab1 = T(g1, 360, 180, '買う気になった10人', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    el('rect', { x: 70, y: 360, width: 250, height: 110, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, g1);
    T(g1, 195, 390, 'G の店で買う', { 'font-size': 16, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    el('rect', { x: 380, y: 360, width: 210, height: 110, rx: 12, fill: '#F2F4F7', stroke: C.muted, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' }, g1);
    T(g1, 485, 390, 'R：マーケットプレイス', { 'font-size': 16, 'font-weight': 600, fill: C.muted, 'text-anchor': 'middle' });
    S.dots1 = [];
    for (var i = 0; i < 10; i++) {
      var toR = i >= 7, j = toR ? i - 7 : i;
      var d = { x0: 234 + i * 28, y0: 220, x1: toR ? 450 + j * 34 : 102 + j * 31, y1: 432, toR: toR };
      d.c = el('circle', { cx: d.x0, cy: d.y0, r: 10, fill: C.ink }, g1);
      S.dots1.push(d);
    }
    S.cnt1 = T(g1, 195, 500, 'アトリビューションが数える：7', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.cnt1b = T(g1, 485, 500, 'G の広告に結びつかない：3', { 'font-size': 15, 'font-weight': 600, fill: C.muted, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 140, '観測率 κ', C.a, [['κ = 1 − τ(1 − φ)', 17, C.a, 600], null, ['τ：R で買う割合（0.3）', 15], ['φ：R の購入が結びつく', 15], ['　　確率（ほぼ 0）', 15], null, ['測った ROAS', 15, C.muted], ['＝ κ × 真の ROAS', 15, C.muted]]);
    TZ.note(g1, '模式図（論文の2.4節の数値例）');

    // ===== scene 2: own-goal curve =====
    var g2 = S.g[1];
    S.zone2 = el('rect', { x: gx(APK), y: GY1, width: GX1 - gx(APK), height: GY0 - GY1, fill: '#FCEBDF' }, g2);
    [0, 2, 4, 6].forEach(function (v) {
      el('line', { x1: GX0, x2: GX1, y1: gy(v), y2: gy(v), stroke: C.hair, 'stroke-width': 1 }, g2);
      el('text', { x: GX0 - 10, y: gy(v) + 5, 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }, g2).textContent = v;
    });
    [1.0, 1.4, 1.8, 2.2, 2.6].forEach(function (a) {
      el('text', { x: gx(a), y: GY0 + 24, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g2).textContent = a.toFixed(1);
    });
    el('line', { x1: GX0, x2: GX1, y1: GY0, y2: GY0, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: GX0, x2: GX0, y1: GY1, y2: GY0, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, (GX0 + GX1) / 2, GY0 + 52, '効き目 α', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    T(g2, GX0, GY1 - 18, '指数（α = 1 を 1 とする）', { 'font-size': 14, fill: C.muted });
    S.pts2 = { best: [], att: [] };
    for (var k = 0; k <= NPT; k++) {
      var a = 1 + 1.6 * k / NPT;
      S.pts2.best.push(gx(a).toFixed(1) + ',' + gy(best(a)).toFixed(1));
      S.pts2.att.push(gx(a).toFixed(1) + ',' + gy(att(a)).toFixed(1));
    }
    S.lb2 = el('polyline', { fill: 'none', stroke: C.b, 'stroke-width': 3.5, points: '' }, g2);
    S.la2 = el('polyline', { fill: 'none', stroke: C.a, 'stroke-width': 3.5, points: '' }, g2);
    S.tb2 = T(g2, gx(2.05), gy(best(2.05)) - 14, '最適な支出', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'end' });
    S.ta2 = T(g2, gx(2.6) - 4, gy(att(2.6)) + 30, 'G に帰属する収入', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'end' });
    S.pk2 = el('g', {}, g2);
    el('circle', { cx: gx(APK), cy: gy(att(APK)), r: 7, fill: C.a }, S.pk2);
    T(S.pk2, gx(APK) - 10, gy(att(APK)) - 14, '頂点 α ≈ 1.7', { 'font-size': 15, 'font-weight': 600, fill: C.a, 'text-anchor': 'end' });
    S.zl2 = T(g2, gx(APK) + 10, GY1 + 26, 'オウンゴールの領域', { 'font-size': 15, 'font-weight': 600, fill: C.a });
    S.p2 = TZ.panel(g2, PX, 140, '効き目が裏目に', C.a, [['τ(α) = 0.5 + 0.25(α − 1)', 15], ['φ = 0.1、β = 0.5', 15], null, ['α = 2.6 では', 15], ['頂点の収入の', 15], ['ほぼ半分を失う', 15, C.a, 650]]);
    TZ.note(g2, '論文の式7・8と6節の設定から計算');

    // ===== scene 3: hashed holdouts, channel-complete outcomes =====
    var g3 = S.g[2], rnd = H.rng(7);
    T(g3, 90, 100, 'オーディエンス a を配信（1マス＝1人）', { 'font-size': 15, fill: C.muted });
    S.cells3 = [];
    for (var r = 0; r < 4; r++) for (var c = 0; c < 10; c++) {
      var ctrl = rnd() < 0.3, buy = rnd(), where = rnd();
      var p = ctrl ? 0.2 : 0.5;
      var x = 90 + c * 46, y = 120 + r * 46;
      var cell = { ctrl: ctrl, rect: el('rect', { x: x, y: y, width: 38, height: 38, rx: 6, fill: '#fff', stroke: C.hair, 'stroke-width': 1.6 }, g3) };
      if (buy < p) {
        cell.mark = el('text', { x: x + 19, y: y + 26, 'font-size': 16, 'font-weight': 650, 'text-anchor': 'middle', fill: ctrl ? C.muted : C.b }, g3);
        cell.mark.textContent = where < 0.6 ? 'R' : 'G';
      }
      S.cells3.push(cell);
    }
    S.leg3 = el('g', {}, g3);
    el('rect', { x: 90, y: 318, width: 18, height: 18, rx: 4, fill: C.b }, S.leg3);
    T(S.leg3, 116, 333, '処置群', { 'font-size': 15, fill: C.ink });
    el('rect', { x: 200, y: 318, width: 18, height: 18, rx: 4, fill: '#fff', stroke: C.muted, 'stroke-width': 1.6 }, S.leg3);
    T(S.leg3, 226, 333, '対照群（ハッシュで決まる）', { 'font-size': 15, fill: C.ink });
    S.buy3 = el('g', {}, g3);
    T(S.buy3, 90, 380, 'G・R：どこで買っても購入として数える', { 'font-size': 15, fill: C.ink });
    S.eq3 = el('g', {}, g3);
    el('rect', { x: 90, y: 405, width: 470, height: 64, rx: 10, fill: C.bsoft }, S.eq3);
    T(S.eq3, 110, 444, 'Δ_ITT ＝ 処置群の平均 − 対照群の平均', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 140, '常時の ITT 実験', C.b, [['h(i, a) mod 100 < 100c_a', 15], ['なら対照群', 15], null, ['成果 Y は G の店・R・', 15], ['店舗の購入の合計', 15], null, ['τ・φ・η に依存しない', 15, C.b, 650], ['（命題3）', 15, C.muted]]);
    TZ.note(g3, '模式図（人数と購入は架空）');

    // ===== scene 4: Section 6 recovery =====
    var g4 = S.g[3];
    var BX0 = 250, BX1 = 590, VM = 20;
    function bx(v) { return BX0 + v / VM * (BX1 - BX0); }
    [0, 5, 10, 15, 20].forEach(function (v) {
      el('line', { x1: bx(v), x2: bx(v), y1: 110, y2: 420, stroke: C.hair, 'stroke-width': 1 }, g4);
      el('text', { x: bx(v), y: 444, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g4).textContent = v;
    });
    el('line', { x1: BX0, x2: BX0, y1: 110, y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    T(g4, BX1, 472, '割り当てた 1,000 人あたりの増分購入', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var rows = [['真値', 15, 0, C.ink, '15'], ['ITT', 15.4, 1.0, C.b, '15.4 ± 1.0'], ['MMM', 9.7, 2.4, C.muted, '9.7 ± 2.4'], ['アトリビューション', 5.5, 0, C.a, '5.5']];
    S.bars4 = rows.map(function (rw, i) {
      var y = 130 + i * 74, g = el('g', {}, g4);
      T(g, BX0 - 12, y + 30, rw[0], { 'font-size': 16, 'font-weight': 600, fill: rw[3], 'text-anchor': 'end' });
      var rect = el('rect', { x: BX0, y: y + 8, width: 0, height: 36, fill: rw[3], opacity: i === 0 ? 0.35 : 1 }, g);
      var wh = el('g', {}, g);
      if (rw[2]) {
        el('line', { x1: bx(rw[1] - rw[2]), x2: bx(rw[1] + rw[2]), y1: y + 26, y2: y + 26, stroke: C.ink, 'stroke-width': 2 }, wh);
        el('line', { x1: bx(rw[1] - rw[2]), x2: bx(rw[1] - rw[2]), y1: y + 18, y2: y + 34, stroke: C.ink, 'stroke-width': 2 }, wh);
        el('line', { x1: bx(rw[1] + rw[2]), x2: bx(rw[1] + rw[2]), y1: y + 18, y2: y + 34, stroke: C.ink, 'stroke-width': 2 }, wh);
      }
      var lab = T(g, i === 0 ? bx(15) + 10 : Math.max(bx(rw[1] + rw[2]) + 10, bx(15) + 10), y + 32, rw[4], { 'font-size': 15, 'font-weight': 650, fill: rw[3] });
      return { rect: rect, wh: wh, lab: lab, w: bx(rw[1]) - BX0, t0: 25.0 + i * 0.9 };
    });
    S.truth4 = el('line', { x1: bx(15), x2: bx(15), y1: 115, y2: 420, stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, g4);
    S.p4 = TZ.panel(g4, PX, 140, '6節のシミュレーション', C.ink, [['τ = 0.7、φ = 0.1', 15], ['各群 200,000 人', 15], null, ['アトリビューションは', 15], ['κ × 真値（κ = 0.37）', 15, C.a, 600], ['MMM は不足分を R の', 15], ['手柄にした', 15]]);
    TZ.note(g4, '値は論文の6節の本文（± は本文の表記）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['アトリビューションの ROAS', 'κ 倍に縮む'], ['場所を問わない ITT', 'τ・φ・η に左右されない']],
      venue: 'ARXIV 2026', title: ['Media Measurement and the Assisted Own Goal:', 'Attribution, Marketing-Mix Models,', 'and Individual-Level Incrementality'], tsize: 26,
      sub: 'メディアの測定とアシスト・オウンゴール', authors: ['Tobias B. Konitzer（GrowthLoop）'], url: 'arxiv.org/abs/2607.09608'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1
    S.dots1.forEach(function (d, i) {
      var k = seg(t, 2.4 + i * 0.12, 3.9 + i * 0.12);
      d.c.setAttribute('cx', d.x0 + (d.x1 - d.x0) * k);
      d.c.setAttribute('cy', d.y0 + (d.y1 - d.y0) * k);
      d.c.setAttribute('opacity', seg(t, 0.4 + i * 0.1, 0.9 + i * 0.1));
      var m = seg(t, 4.6, 5.2);
      d.c.setAttribute('fill', d.toR ? H.mix(C.ink, C.gray, m) : H.mix(C.ink, C.a, m));
    });
    S.lab1.setAttribute('opacity', seg(t, 0.8, 1.4) * (1 - seg(t, 2.4, 2.9)));
    S.cnt1.setAttribute('opacity', seg(t, 4.8, 5.4));
    S.cnt1b.setAttribute('opacity', seg(t, 5.0, 5.6));
    S.p1.setAttribute('opacity', seg(t, 5.6, 6.4));
    // scene 2
    var n = Math.round(NPT * seg(t, 9.0, 12.5));
    S.lb2.setAttribute('points', S.pts2.best.slice(0, n + 1).join(' '));
    S.la2.setAttribute('points', S.pts2.att.slice(0, n + 1).join(' '));
    S.tb2.setAttribute('opacity', seg(t, 12.4, 13.0));
    S.ta2.setAttribute('opacity', seg(t, 12.4, 13.0));
    S.pk2.setAttribute('opacity', seg(t, 12.8, 13.4));
    S.zone2.setAttribute('opacity', seg(t, 13.0, 13.8));
    S.zl2.setAttribute('opacity', seg(t, 13.2, 13.8));
    S.p2.setAttribute('opacity', seg(t, 13.6, 14.4));
    // scene 3
    S.cells3.forEach(function (c, i) {
      var k = seg(t, 17.2 + (i % 10) * 0.08, 17.8 + (i % 10) * 0.08);
      c.rect.setAttribute('fill', c.ctrl ? '#fff' : H.mix('#FFFFFF', C.bsoft, k));
      c.rect.setAttribute('stroke', c.ctrl ? H.mix(C.hair, C.muted, k) : H.mix(C.hair, C.b, k));
      if (c.mark) c.mark.setAttribute('opacity', seg(t, 19.0 + (i % 7) * 0.1, 19.5 + (i % 7) * 0.1));
    });
    S.leg3.setAttribute('opacity', seg(t, 17.6, 18.2));
    S.buy3.setAttribute('opacity', seg(t, 19.4, 20.0));
    S.eq3.setAttribute('opacity', seg(t, 20.4, 21.0));
    S.p3.setAttribute('opacity', seg(t, 21.0, 21.8));
    // scene 4
    S.bars4.forEach(function (b) {
      b.rect.setAttribute('width', Math.max(0, b.w * seg(t, b.t0, b.t0 + 0.8)));
      b.wh.setAttribute('opacity', seg(t, b.t0 + 0.6, b.t0 + 1.0));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.6, b.t0 + 1.0));
    });
    S.truth4.setAttribute('opacity', seg(t, 25.6, 26.2));
    S.p4.setAttribute('opacity', seg(t, 28.8, 29.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
