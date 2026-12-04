// ---- shared helpers for the geo-experiment explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Arkhangelsky, Athey, Hirshberg, Imbens & Wager, Synthetic Difference-in-Differences
// (AER 2021; read as arXiv:1812.09970v4, July 2021). Unofficial explainer.
// Scenes 1-2 are schematics (labelled 模式図). Scene 3 uses Table 1 (Proposition 99 estimates and SEs);
// scene 4 uses Tables 2-3 (RMSE in the placebo simulations).
// Colours: orange = DID / SC; blue = SDID.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">差の差</span>は平行トレンドが崩れると偏り、<span class="A">合成コントロール</span>は水準まで合わせる必要がある。', en: '' },
    { ja: '<span class="B">SDID</span> は、推移が平行になるよう単位に重みをつけ、介入後に近い時点にも重みをつける。', en: '' },
    { ja: 'Proposition 99 では SDID が −15.6 で、標準誤差は3つの中で最も小さい。', en: '' },
    { ja: '実データをまねたプラセボのシミュレーションで、SDID の誤差は差の差・合成コントロール以下だった。', en: '' },
    { ja: '単位と時点の両方に重みをつけた差の差が、両者の中間の標準的な推定量になった。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 660;

  var X0 = 90, X1 = 580, Y0 = 440, Y1 = 110, Tn = 30, Tc = 20;
  function px(t) { return X0 + t / Tn * (X1 - X0); }
  function line(f, a, b) { var d = ''; for (var t = a; t <= b + 1e-9; t += 0.5) d += (t === a ? 'M' : 'L') + px(t).toFixed(1) + ' ' + f(t).toFixed(1); return d; }
  function frame(g) {
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g);
    el('line', { x1: X0, x2: X0, y1: Y0, y2: Y1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g);
    el('line', { x1: px(Tc), x2: px(Tc), y1: Y0, y2: Y1, stroke: C.muted, 'stroke-dasharray': '4 4' }, g);
    T(g, px(Tc) + 6, Y1 + 4, '介入', { 'font-size': 14, fill: C.muted });
    T(g, X0 - 10, Y1 - 24, '結果', { 'font-size': 15, fill: C.muted });
    T(g, X1, Y0 + 26, '時点', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
  }
  // treated (counterfactual) path in px; up = larger value
  function tr(t) { return 170 + 1.6 * t - 10 * Math.sin(t / 2.6); }
  function trObs(t) { return tr(t) + (t > Tc ? 5 * (t - Tc) : 0); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: DID and SC =====
    var g1 = S.g[0];
    frame(g1);
    var R = H.rng(5), ctrls = [];
    for (var j = 0; j < 7; j++) {
      var off = 90 + j * 16 + R() * 8, sl = (R() - 0.3) * 2.4, ph = R() * 6;
      ctrls.push({ off: off, sl: sl, ph: ph });
      (function (c) {
        el('path', { d: line(function (t) { return tr(t) + c.off - (1.6 - c.sl) * t * 0.6 - 8 * Math.sin(t / 2.6 + c.ph) * 0.5; }, 0, Tn), fill: 'none', stroke: C.gray, 'stroke-width': 1.6 }, g1);
      })(ctrls[j]);
    }
    el('path', { d: line(trObs, 0, Tn), fill: 'none', stroke: C.ink, 'stroke-width': 3.5 }, g1);
    T(g1, px(Tn) + 6, trObs(Tn) + 5, '処置単位', { 'font-size': 14, 'font-weight': 600, fill: C.ink });
    S.did1 = el('path', { d: line(function (t) { return tr(0) + 190 - 0.2 * t * 2; }, 0, Tn), fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': 1400, 'stroke-dashoffset': 1400 }, g1);
    S.ld1 = T(g1, px(Tn) + 6, tr(0) + 190 - 12 + 5, '対照の平均', { 'font-size': 14, 'font-weight': 600, fill: C.a });
    S.p1 = TZ.panel(g1, PX + 20, 160, '2つの弱点', C.a, [['差の差：一様な重み', 15, C.ink, 600], ['介入前から傾きが違うと偏る', 15, C.muted], null, ['合成コントロール：', 15, C.ink, 600], ['処置単位が対照の範囲の外だと', 15, C.muted], ['水準を合わせきれない', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: unit + time weights =====
    var g2 = S.g[1];
    frame(g2);
    el('path', { d: line(trObs, 0, Tn), fill: 'none', stroke: C.ink, 'stroke-width': 3.5 }, g2);
    T(g2, px(Tn) + 6, trObs(Tn) + 5, '処置単位', { 'font-size': 14, 'font-weight': 600, fill: C.ink });
    function wc(t) { return tr(t) + 120 + 3 * Math.sin(t / 1.7); }
    S.wc2 = el('path', { d: line(wc, 0, Tn), fill: 'none', stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': 1400, 'stroke-dashoffset': 1400 }, g2);
    S.lw2 = T(g2, px(Tn) + 6, wc(Tn) + 5, '重みつき対照', { 'font-size': 14, 'font-weight': 600, fill: C.b });
    S.ar2 = el('g', {}, g2);
    el('line', { x1: px(6), x2: px(6), y1: tr(6) + 8, y2: wc(6) - 8, stroke: C.b, 'stroke-width': 1.6 }, S.ar2);
    T(S.ar2, px(6) + 8, (tr(6) + wc(6)) / 2 + 5, '水準の差は切片 ω₀ で吸収', { 'font-size': 14, fill: C.b });
    S.lam2 = [];
    var lam = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.05, 0.08, 0.12, 0.2, 0.25, 0.3];
    lam.forEach(function (v, i) {
      var r = el('rect', { x: px(i + 0.5) - 6, y: Y0, width: 12, height: 0, fill: C.b, opacity: 0.85 }, g2);
      S.lam2.push({ r: r, h: v * 160, t0: 12.0 + i * 0.05 });
    });
    S.ll2 = T(g2, px(14), Y0 - 60, '時点の重み λₜ', { 'font-size': 14, 'font-weight': 600, fill: C.b, 'text-anchor': 'end' });
    S.p2 = TZ.panel(g2, PX + 20, 160, 'SDID の重み', C.b, [['単位の重み ω：', 15, C.ink, 600], ['介入前の推移を平行にする', 15], null, ['時点の重み λ：', 15, C.ink, 600], ['介入後に似た時点を重く', 15], null, ['その後で二方向固定効果の', 14, C.muted], ['差の差をとる', 14, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: Proposition 99 estimates =====
    var g3 = S.g[2];
    var est = [['SDID', -15.6, 8.4, C.b], ['SC', -19.6, 9.9, C.a], ['DID', -27.3, 17.7, C.a], ['MC', -20.2, 11.5, C.muted], ['DIFP', -11.1, 9.5, C.muted]];
    var EX0 = 560, ek = 6.5;   // x of zero, px per pack
    function ex(v) { return EX0 + v * ek; }
    el('line', { x1: EX0, x2: EX0, y1: 120, y2: 440, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    [-50, -40, -30, -20, -10, 0].forEach(function (v) {
      el('line', { x1: ex(v), x2: ex(v), y1: 120, y2: 440, stroke: C.hair }, g3);
      T(g3, ex(v), 462, String(v), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    T(g3, EX0, 92, '1人あたりのたばこ販売への効果（箱）と ±1.96 × 標準誤差', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    S.e3 = est.map(function (e, i) {
      var y = 150 + i * 60, g = el('g', {}, g3);
      T(g, 130, y + 6, e[0], { 'font-size': 17, 'font-weight': 650, fill: e[3], 'text-anchor': 'end' });
      el('line', { x1: ex(e[1] - 1.96 * e[2]), x2: Math.min(ex(e[1] + 1.96 * e[2]), EX0 + 140), y1: y, y2: y, stroke: e[3], 'stroke-width': 2.5 }, g);
      el('circle', { cx: ex(e[1]), cy: y, r: 8, fill: e[3] }, g);
      T(g, 700, y + 6, e[1].toFixed(1) + '（' + e[2].toFixed(1) + '）', { 'font-size': 16, 'font-weight': 600, fill: e[3] });
      return g;
    });
    T(g3, 700, 124, '推定値（標準誤差）', { 'font-size': 14, fill: C.muted });
    TZ.note(g3, '論文の表 1');

    // ===== scene 4: RMSE =====
    var g4 = S.g[3];
    var rm = [['CPS 基本', [0.028, 0.037, 0.049]], ['PWT 民主化', [0.031, 0.038, 0.197]], ['PWT 教育', [0.030, 0.053, 0.172]]];
    var cols = [C.b, C.a, '#E8A27C'], names = ['SDID', 'SC', 'DID'];
    var BY = 430, bk = 1400;
    el('line', { x1: 110, x2: 860, y1: BY, y2: BY, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    T(g4, 110, 100, '二乗平均誤差（効果ゼロの偽の処置）', { 'font-size': 15, fill: C.muted });
    names.forEach(function (n, k) {
      el('rect', { x: 600 + k * 90, y: 88, width: 16, height: 16, fill: cols[k] }, g4);
      T(g4, 622 + k * 90, 102, n, { 'font-size': 15, fill: C.ink });
    });
    S.b4 = [];
    rm.forEach(function (r, i) {
      var x = 160 + i * 250;
      T(g4, x + 90, BY + 28, r[0], { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
      r[1].forEach(function (v, k) {
        var h = v * bk, rect = el('rect', { x: x + k * 64, y: BY, width: 52, height: 0, fill: cols[k] }, g4);
        var lb = T(g4, x + k * 64 + 26, BY - h - 8, v.toFixed(3), { 'font-size': 14, 'font-weight': 600, fill: k ? C.a : C.b, 'text-anchor': 'middle' });
        S.b4.push({ r: rect, lb: lb, h: h, t0: 25.0 + i * 0.9 + k * 0.25 });
      });
    });
    TZ.note(g4, '論文の表 2・表 3 から抜粋');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['重みをつけるもの', '単位 ＋ 時点'], ['Proposition 99', '−15.6（8.4）']],
      venue: 'AMERICAN ECONOMIC REVIEW 2021', title: ['Synthetic', 'Difference-in-Differences'], tsize: 32,
      sub: '合成差の差法', authors: ['Dmitry Arkhangelsky, Susan Athey, David A. Hirshberg,', 'Guido W. Imbens, Stefan Wager'], url: 'arxiv.org/abs/1812.09970'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.did1.setAttribute('stroke-dashoffset', 1400 * (1 - seg(t, 1.2, 3.6)));
    S.ld1.setAttribute('opacity', seg(t, 3.4, 3.9));
    S.p1.setAttribute('opacity', seg(t, 4.2, 5.0));
    S.wc2.setAttribute('stroke-dashoffset', 1400 * (1 - seg(t, 8.8, 11.0)));
    S.lw2.setAttribute('opacity', seg(t, 10.8, 11.3));
    S.ar2.setAttribute('opacity', seg(t, 11.0, 11.7));
    S.lam2.forEach(function (b) {
      var h = b.h * H.ease(seg(t, b.t0, b.t0 + 0.6));
      b.r.setAttribute('height', h); b.r.setAttribute('y', 440 - h);
    });
    S.ll2.setAttribute('opacity', seg(t, 12.8, 13.4));
    S.p2.setAttribute('opacity', seg(t, 13.2, 14.0));
    S.e3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 17.0 + i * 0.7, 17.6 + i * 0.7)); });
    S.b4.forEach(function (b) {
      var h = b.h * H.ease(seg(t, b.t0, b.t0 + 0.7));
      b.r.setAttribute('height', h); b.r.setAttribute('y', 430 - h);
      b.lb.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
