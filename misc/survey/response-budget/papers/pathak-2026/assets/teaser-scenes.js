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
// teaser-scenes.js — Pathak, Jeunen & Lambert, Auditing Marketing Budget Allocation with Hindsight Regret
// (arXiv 2026). Unofficial explainer.
// Scenes 1–3 are schematics (labelled 模式図). Scene 4 uses Table 2 of the paper (epsilon = 0.8 column).
// Colours: orange = realized allocation / regret; blue = constraint-faithful hindsight benchmark.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">実際に行った配分</span>は実行できた範囲の最善にどれだけ近かったのか。実験をせずにログだけで確かめたい。', en: '' },
    { ja: '時期ごとに反応を推定する。<span class="A">観測した支出の範囲の外では不確実性を上乗せする</span>。', en: '' },
    { ja: '<span class="B">前の時期から ±δ に抑えた事後の最善</span>と比べ、後悔をモンテカルロで分布にする。', en: '' },
    { ja: '変更幅を広げると上積みは増えるが、確信度 0.8 で改善と言える組は 20% から 47% までにとどまる。', en: '' },
    { ja: '中程度の配り直しで利得の大半が得られ、大きく動かすほど不確実性が増して改善を確信しにくくなる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 670;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: realized allocation by epoch, stacked bars =====
    var g1 = S.g[0];
    T(g1, 70, 90, '時期ごとの実際の配分（予算の総額は一定）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    var SH = [[0.5, 0.3, 0.2], [0.45, 0.35, 0.2], [0.55, 0.25, 0.2], [0.4, 0.35, 0.25], [0.5, 0.3, 0.2]];
    var OP = [1, 0.62, 0.32];
    S.b1 = SH.map(function (sh, e) {
      var g = el('g', {}, g1), x = 110 + e * 92, y = 430;
      sh.forEach(function (v, i) {
        var h = v * 280; y -= h;
        el('rect', { x: x, y: y, width: 60, height: h - 2, fill: C.a, 'fill-opacity': OP[i] }, g);
      });
      T(g, x + 30, 456, '時期 ' + (e + 1), { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      return g;
    });
    S.p1 = TZ.panel(g1, PX, 140, '資産 i = チャネル など', C.a, [['時期 τ・資産 i ごとの支出と成果', 15], null, ['成果は実行した配分の', 15], ['ところでしか見えない', 15], null, ['濃さ = 資産 1, 2, 3', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: response curve with support-aware uncertainty =====
    var g2 = S.g[1];
    var X0 = 100, X1 = 580, Y0 = 440, Y1 = 120;
    function sx(s) { return X0 + s * (X1 - X0); }
    function sy(v) { return Y0 - v * (Y0 - Y1); }
    el('line', { x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: X0, y1: Y0, x2: X0, y2: Y1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, X1, Y0 + 28, '支出', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g2, X0 + 8, Y1 - 16, '成果', { 'font-size': 15, fill: C.muted });
    var lo = 0.25, hi = 0.55;
    el('rect', { x: sx(lo), y: Y1 - 10, width: sx(hi) - sx(lo), height: Y0 - Y1 + 10, fill: C.panel }, g2);
    T(g2, (sx(lo) + sx(hi)) / 2, Y0 + 28, '観測した範囲', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    var up = '', dn = '', mid = '';
    for (var k = 0; k <= 50; k++) {
      var s = k / 50, m = 0.75 * (1 - Math.exp(-3 * s));
      var w = 0.03 + (s > hi ? 1.3 * Math.pow(s - hi, 1.4) : 0) + (s < lo ? 0.5 * (lo - s) : 0);
      mid += (k ? 'L' : 'M') + sx(s).toFixed(1) + ',' + sy(m).toFixed(1);
      up += (k ? 'L' : 'M') + sx(s).toFixed(1) + ',' + sy(m + w).toFixed(1);
      dn = 'L' + sx(s).toFixed(1) + ',' + sy(Math.max(0, m - w)).toFixed(1) + dn;
    }
    S.band = el('path', { d: up + dn.replace(/^L/, 'L') + 'Z', fill: C.a, 'fill-opacity': 0.16 }, g2);
    S.curve = el('path', { d: mid, fill: 'none', stroke: C.ink, 'stroke-width': 2.4 }, g2);
    var pts = [0.28, 0.33, 0.38, 0.42, 0.47, 0.52];
    S.pts2 = pts.map(function (s, i) {
      var r = H.rng(7 + i)() - 0.5;
      return el('circle', { cx: sx(s), cy: sy(0.75 * (1 - Math.exp(-3 * s)) + r * 0.05), r: 6, fill: C.ink }, g2);
    });
    S.inf = T(g2, sx(0.8), sy(1.0), '不確実性を上乗せ', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, PX, 140, 'Step I：反応の推定', C.ink, [['a(1 − e⁻ᵇˢ)', 15], ['+ ガウス過程の残差', 15], ['+ 不均一な雑音', 15], null, ['範囲の外ほど', 15, C.a], ['区間を広げる', 15, C.a]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: benchmark within ±delta and regret distribution =====
    var g3 = S.g[2];
    T(g3, 70, 90, 'ある資産の支出（前の時期 → 今の時期）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    var AX = 110, AW = 440, AY = 170;
    el('line', { x1: AX, y1: AY, x2: AX + AW, y2: AY, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    var prev = AX + 200;
    S.box = el('rect', { x: prev, y: AY - 22, width: 0, height: 44, fill: C.b, 'fill-opacity': 0.14, stroke: C.b, 'stroke-width': 1.5 }, g3);
    el('line', { x1: prev, y1: AY - 30, x2: prev, y2: AY + 30, stroke: C.ink, 'stroke-width': 2 }, g3);
    T(g3, prev, AY + 52, '前の時期', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    S.real3 = el('circle', { cx: prev + 30, cy: AY, r: 8, fill: C.a }, g3);
    S.best3 = el('circle', { cx: prev + 100, cy: AY, r: 8, fill: C.b }, g3);
    S.dl = T(g3, prev, AY - 34, '(1−δ)s  〜  (1+δ)s', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
    // histogram of regret
    var HX = 120, HY = 450, bins = 18;
    el('line', { x1: HX, y1: HY, x2: HX + 430, y2: HY, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    var zx = HX + 6 * 24;
    el('line', { x1: zx, y1: HY - 170, x2: zx, y2: HY + 8, stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, g3);
    T(g3, zx, HY + 28, '後悔 0', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    S.hist = [];
    for (var b = 0; b < bins; b++) {
      var c = (b - 8.5) / 3.4, h = 150 * Math.exp(-c * c / 2);
      S.hist.push({ r: el('rect', { x: HX + b * 24, y: HY, width: 22, height: 0, fill: b < 6 ? C.a : C.b, 'fill-opacity': 0.85 }, g3), h: h, t0: 19.5 + b * 0.08 });
    }
    S.pr = T(g3, HX + 300, HY - 180, 'P(Reg > 0) ≈ 0.8', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.p3 = TZ.panel(g3, PX, 140, 'Reg = R(s*) − R(s_real)', C.b, [['s* = 事後の最善（青）', 15, C.b], ['s_real = 実際（橙）', 15, C.a], null, ['抽出ごとに後悔を計算', 15], ['→ 分布と改善の確率', 15]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: Table 2, epsilon = 0.8 =====
    var g4 = S.g[3];
    T(g4, 70, 80, '確信度 0.8 で改善と言えた組の割合（64 組のうち）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    var D = [['±20%', 0.20, 8.2], ['±30%', 0.28, 10.3], ['±40%', 0.38, 11.3], ['±50%', 0.42, 12.8], ['制約なし', 0.47, 14.0]];
    S.b4 = D.map(function (d, i) {
      var x = 100 + i * 100, h = d[1] * 560;
      var r = el('rect', { x: x, y: 420, width: 64, height: 0, rx: 4, fill: C.b }, g4);
      var lab = el('text', { x: x + 32, y: 410 - h, 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' }, g4);
      lab.textContent = d[1].toFixed(2);
      var lift = el('text', { x: x + 32, y: 498, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g4);
      lift.textContent = '+' + d[2].toFixed(1) + '%';
      T(g4, x + 32, 446, d[0], { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      return { r: r, lab: lab, lift: lift, h: h, t0: 24.8 + i * 0.6 };
    });
    el('line', { x1: 80, x2: 610, y1: 420, y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    T(g4, 70, 474, '変更幅 δ', { 'font-size': 15, fill: C.muted });
    T(g4, 70, 522, '下段 = その組の上積みの平均', { 'font-size': 14, fill: C.muted });
    S.p4 = TZ.panel(g4, PX, 140, '論文の表2', C.ink, [['確信度 0.6 なら', 15], ['0.59 → 0.89', 15, C.b, 600], ['確信度 0.9 なら', 15], ['0.08 → 0.22', 15, C.b, 600], null, ['±20〜40% で', 15, C.muted], ['利得の大半', 15, C.muted]]);
    TZ.note(g4, '論文の表の値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['利得の大半', '変更幅 ±20〜40%'], ['確信度 0.8 で改善', '64 組の 20〜47%']],
      venue: 'ARXIV 2026', title: ['Auditing Marketing Budget Allocation', 'with Hindsight Regret'], tsize: 30,
      sub: '事後の後悔によるマーケティング予算配分の監査', authors: ['N. Pathak, O. Jeunen, E. Lambert'], url: 'arxiv.org/abs/2604.25977'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.b1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.8 + i * 0.5, 1.3 + i * 0.5)); });
    S.p1.setAttribute('opacity', seg(t, 3.6, 4.4));
    S.pts2.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 8.6 + i * 0.25, 9.0 + i * 0.25)); });
    S.curve.setAttribute('opacity', seg(t, 10.4, 11.2));
    S.band.setAttribute('opacity', seg(t, 11.6, 12.6));
    S.inf.setAttribute('opacity', seg(t, 12.6, 13.2));
    S.p2.setAttribute('opacity', seg(t, 9.0, 9.8));
    var k = seg(t, 16.8, 17.8), half = 90 * k;
    S.box.setAttribute('x', 310 - half); S.box.setAttribute('width', 2 * half);
    S.dl.setAttribute('opacity', seg(t, 17.6, 18.2));
    S.real3.setAttribute('opacity', seg(t, 16.6, 17.0));
    S.best3.setAttribute('opacity', seg(t, 18.2, 18.8));
    S.hist.forEach(function (b) { var v = b.h * seg(t, b.t0, b.t0 + 0.5); b.r.setAttribute('height', v); b.r.setAttribute('y', 450 - v); });
    S.pr.setAttribute('opacity', seg(t, 21.4, 22.0));
    S.p3.setAttribute('opacity', seg(t, 18.6, 19.4));
    S.b4.forEach(function (b) { var v = b.h * H.ease(seg(t, b.t0, b.t0 + 0.6)); b.r.setAttribute('height', v); b.r.setAttribute('y', 420 - v); b.lab.setAttribute('opacity', seg(t, b.t0 + 0.4, b.t0 + 0.8)); b.lift.setAttribute('opacity', seg(t, b.t0 + 0.4, b.t0 + 0.8)); });
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
