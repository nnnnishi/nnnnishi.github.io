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
// teaser-scenes.js — Ferman & Pinto, Synthetic Controls with Imperfect Pretreatment Fit
// (Quantitative Economics 2021; read as arXiv:1911.08521v2). Unofficial explainer.
// Scenes 1-3 are schematics with made-up series and weights (labelled 模式図). Scene 4 uses the
// T0 = 480 rows of Table 1 (bias in Panels A and C, standard error in Panel A).
// Colours: orange = original SC / DID that stay biased; blue = demeaned SC.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'SC の理論は、処置前に<span class="A">完全に当てはまる</span>重みがあることを前提にしている。', en: '' },
    { ja: '当てはまりが不完全だと、SC の重みは<span class="A">固有のショックの分散を下げる方向に散らばり</span>、因子負荷を再現しない。', en: '' },
    { ja: '<span class="B">処置前の平均を引いてから重みを推定する SC</span> は、DID と同じ仮定で偏らず、分散は小さい。', en: '' },
    { ja: '米国の州の雇用データに基づく実験で、<span class="B">平均を引いた SC</span> は DID より偏りが同じか小さく、標準誤差は小さかった。', en: '' },
    { ja: '当てはまりが不完全な SC の偏りを示し、平均を引いた SC と DID との比較を勧める。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];

  function series(seed, n, base, amp, noise) {
    var r = H.rng(seed), out = [], ar = 0;
    for (var t = 0; t < n; t++) { ar = 0.6 * ar + (r() - 0.5) * noise; out.push(base + amp * Math.sin(t / 5) + ar); }
    return out;
  }
  function pathOf(v, x0, dx, y0, sc) {
    return v.map(function (y, i) { return (i ? 'L' : 'M') + (x0 + i * dx).toFixed(1) + ' ' + (y0 - y * sc).toFixed(1); }).join('');
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: perfect vs imperfect fit =====
    var g1 = S.g[0], N = 40, TT = 28;
    var tr = series(11, N, 0, 1, 0.0);
    var sc = series(12, N, 0, 1, 0.9);
    for (var k = TT; k < N; k++) tr[k] -= (k - TT) * 0.12;  // schematic effect after treatment
    var X0 = 90, DX = 14, Y0 = 290, SCL = 70;
    el('line', { x1: X0 + TT * DX, x2: X0 + TT * DX, y1: 120, y2: 440, stroke: C.muted, 'stroke-width': 1.2, 'stroke-dasharray': '5 4' }, g1);
    T(g1, X0 + TT * DX + 8, 135, '処置', { 'font-size': 14, fill: C.muted });
    el('path', { d: pathOf(tr, X0, DX, Y0, SCL), fill: 'none', stroke: C.ink, 'stroke-width': 3 }, g1);
    S.fitA = el('path', { d: pathOf(tr.slice(0, TT).concat(series(11, N, 0, 1, 0).slice(TT)), X0, DX, Y0, SCL), fill: 'none', stroke: C.b, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, g1);
    S.fitB = el('path', { d: pathOf(sc.map(function (v, i) { return 0.5 * v + 0.5 * tr[i < TT ? i : 0] * 0 + 0.5 * Math.sin(i / 5); }), X0, DX, Y0, SCL), fill: 'none', stroke: C.a, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, g1);
    S.l1a = T(g1, 680, 200, '前提：処置前に完全に一致', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    S.l1b = T(g1, 680, 240, '実際：処置前にもずれが残る', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    S.l1c = T(g1, 680, 300, '黒 = 処置単位', { 'font-size': 15, fill: C.muted });
    T(g1, 680, 326, '破線 = 合成コントロール', { 'font-size': 15, fill: C.muted });
    TZ.note(g1, '模式図（系列は架空）');

    // ===== scene 2: objective and weight dilution =====
    var g2 = S.g[1];
    S.p2 = TZ.panel(g2, 90, 110, '目的関数の確率極限 Q₀(w)', C.ink, [
      ['(c₀ − c′w)²  +  (μ₀ − μ′w)′Ω₀(μ₀ − μ′w)', 18, C.ink, 600],
      ['固定効果と因子負荷のずれ', 15, C.muted],
      null,
      ['+  σ²(1 + w′w)', 18, C.a, 650],
      ['重みを散らすほど小さくなる', 15, C.a]
    ]);
    var ideal = [0.85, 0.15, 0, 0, 0, 0], dil = [0.4, 0.22, 0.14, 0.1, 0.08, 0.06];
    S.w2 = ideal.map(function (v, i) {
      return el('rect', { x: 590 + i * 50, y: 440 - v * 220, width: 34, height: v * 220, fill: C.a }, g2);
    });
    el('line', { x1: 575, x2: 900, y1: 440, y2: 440, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, 737, 470, '対照単位ごとの重み', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.wl2 = el('text', { x: 737, y: 170, 'font-size': 16, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g2);
    S.ideal = ideal; S.dil = dil;
    S.n2 = T(g2, 90, 420, 'T₀ → ∞ でも、因子負荷を再現する重みには収束しない（命題1）', { 'font-size': 16, 'font-weight': 600, fill: C.a });
    TZ.note(g2, '模式図（重みは架空）');

    // ===== scene 3: demeaned SC =====
    var g3 = S.g[2];
    var a3 = series(21, 30, 1.6, 0.8, 0.4), b3 = series(22, 30, -0.6, 0.8, 0.4);
    var mA = a3.reduce(function (s, v) { return s + v; }, 0) / 30, mB = b3.reduce(function (s, v) { return s + v; }, 0) / 30;
    S.a3 = el('path', { d: pathOf(a3, 90, 15, 300, 60), fill: 'none', stroke: C.ink, 'stroke-width': 3 }, g3);
    S.b3 = el('path', { d: pathOf(b3, 90, 15, 300, 60), fill: 'none', stroke: C.b, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, g3);
    S.mA = mA; S.mB = mB;
    T(g3, 90, 110, '水準が違っても、平均を引けば形だけを合わせればよい', { 'font-size': 16, fill: C.ink });
    S.p3 = TZ.panel(g3, 640, 190, '平均を引いた SC', C.b, [['固定効果を再現しなくてよい', 15], ['処置後の因子の期待値が 0 なら', 15], ['DID と同じく偏らない（命題2）', 15], null, ['前後で分布が安定なら', 15], ['漸近 MSE で DID を支配（命題3）', 15, C.b, 650]]);
    TZ.note(g3, '模式図（系列は架空）');

    // ===== scene 4: MC table 1 =====
    var g4 = S.g[3];
    T(g4, 90, 84, '偏り（真の効果 0、T₀ = 480）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    var rows = [
      ['A：構造変化なし', [['SC', 0.196, C.a], ['平均を引いた SC', 0.006, C.b], ['DID', 0.007, C.gray]]],
      ['C：処置後に因子1がずれる', [['SC', 0.808, C.a], ['平均を引いた SC', 0.675, C.b], ['DID', 2.110, C.gray]]]
    ];
    var BX0 = 290, BX1 = 760, VM = 2.2;
    function bx(v) { return BX0 + v / VM * (BX1 - BX0); }
    S.bars4 = [];
    rows.forEach(function (r, i) {
      var y = 120 + i * 150;
      T(g4, 90, y + 18, r[0], { 'font-size': 15, fill: C.ink });
      r[1].forEach(function (b, j) {
        var yy = y + 34 + j * 32;
        T(g4, BX0 - 10, yy + 18, b[0], { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
        var rc = el('rect', { x: BX0, y: yy, width: 0, height: 24, fill: b[2] }, g4);
        var lb = T(g4, bx(b[1]) + 8, yy + 18, b[1].toFixed(3), { 'font-size': 14, 'font-weight': 600, fill: b[2] === C.gray ? C.ink : b[2] });
        S.bars4.push({ r: rc, l: lb, w: bx(b[1]) - BX0, t0: 25 + i * 1.6 + j * 0.3 });
      });
    });
    S.se4 = T(g4, 90, 448, '標準誤差（A）：SC 0.501、平均を引いた SC 0.514、DID 1.007', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    TZ.note(g4, '論文の表1（5000回の平均）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['元の SC', 'T₀ → ∞ でも偏りうる'], ['平均を引いた SC', 'DID より偏りも分散も小さく']],
      venue: 'QUANTITATIVE ECONOMICS 2021', title: ['Synthetic Controls with', 'Imperfect Pretreatment Fit'], tsize: 32,
      sub: '処置前の当てはまりが不完全なときの合成コントロール',
      authors: ['Bruno Ferman, Cristine Pinto'], url: 'doi.org/10.3982/QE1596'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.fitA.setAttribute('opacity', seg(t, 1.0, 1.8) * (1 - seg(t, 4.2, 4.8)));
    S.l1a.setAttribute('opacity', seg(t, 1.4, 2.0));
    S.fitB.setAttribute('opacity', seg(t, 4.4, 5.2));
    S.l1b.setAttribute('opacity', seg(t, 4.8, 5.4));
    var u = seg(t, 11.0, 13.0);
    S.w2.forEach(function (r, i) {
      var v = S.ideal[i] + (S.dil[i] - S.ideal[i]) * u;
      r.setAttribute('y', 440 - v * 220); r.setAttribute('height', v * 220);
    });
    S.wl2.textContent = u < 0.5 ? '因子負荷を再現する重み' : 'SC が収束する重み';
    S.wl2.setAttribute('fill', u < 0.5 ? C.ink : C.a);
    S.n2.setAttribute('opacity', seg(t, 13.4, 14.0));
    var d = seg(t, 18.0, 20.0);
    S.a3.setAttribute('transform', 'translate(0,' + (S.mA * 60 * d) + ')');
    S.b3.setAttribute('transform', 'translate(0,' + (S.mB * 60 * d) + ')');
    S.p3.setAttribute('opacity', seg(t, 20.2, 21.0));
    S.bars4.forEach(function (b) {
      b.r.setAttribute('width', Math.max(0, b.w * seg(t, b.t0, b.t0 + 0.7)));
      b.l.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.se4.setAttribute('opacity', seg(t, 29.6, 30.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
