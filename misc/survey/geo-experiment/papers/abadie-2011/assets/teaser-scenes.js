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
// teaser-scenes.js — Abadie, Diamond & Hainmueller, Synth: An R Package for Synthetic Control Methods
// in Comparative Case Studies (Journal of Statistical Software 42(13), 2011). Unofficial explainer.
// Scenes 1, 2 and 4 are schematics (labelled 模式図; the curves in scene 4 are random draws, not the Basque data).
// Scene 3 uses the region weights stated in the paper (Cataluña 85%, Madrid 15%).
// Colours: blue = synthetic control / what Synth returns; orange = placebo regions dropped for poor pre-period fit.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'dataprep() が長い形式のパネルデータから、処置単位と対照単位の予測変数と結果の行列を作る。', en: '' },
    { ja: 'synth() は入れ子の最適化で、<span class="B">対照単位の重み W</span> と予測変数の重み V を求める。', en: '' },
    { ja: 'バスク地方の例では、合成バスクはカタルーニャ 85% とマドリード 15% になる。', en: '' },
    { ja: '経路と差を図にし、対照の各地域に偽の処置を当てるプラセボ検定で効果の大きさを比べる。', en: '' },
    { ja: '合成コントロール法を R の関数の手順として使えるようにしたソフトウェア論文である。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 660;

  function box(g, x, y, w, h, title, sub, color, fill) {
    var b = el('g', {}, g);
    el('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: fill || '#fff', stroke: color || C.hair, 'stroke-width': 1.6 }, b);
    T(b, x + w / 2, y + (sub ? h / 2 - 4 : h / 2 + 6), title, { 'font-size': 16, 'font-weight': 650, fill: color || C.ink, 'text-anchor': 'middle' });
    if (sub) T(b, x + w / 2, y + h / 2 + 20, sub, { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    return b;
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var a = el('g', {}, g), c = color || C.muted;
    el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: c, 'stroke-width': 2 }, a);
    var ang = Math.atan2(y2 - y1, x2 - x1), s = 9;
    el('path', { d: 'M' + x2 + ' ' + y2 + ' L' + (x2 - s * Math.cos(ang - 0.45)).toFixed(1) + ' ' + (y2 - s * Math.sin(ang - 0.45)).toFixed(1) +
      ' M' + x2 + ' ' + y2 + ' L' + (x2 - s * Math.cos(ang + 0.45)).toFixed(1) + ' ' + (y2 - s * Math.sin(ang + 0.45)).toFixed(1), stroke: c, 'stroke-width': 2, fill: 'none' }, a);
    return a;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: dataprep =====
    var g1 = S.g[0];
    var tb = el('g', {}, g1);
    el('rect', { x: 60, y: 120, width: 230, height: 300, rx: 10, fill: C.panel }, tb);
    T(tb, 175, 100, 'パネルデータ（長い形式）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    ['地域  年  結果  予測変数…', 'バスク  1955  …', 'バスク  1956  …', '…', 'カタルーニャ  1955  …', '…', 'マドリード  1955  …', '…'].forEach(function (r, i) {
      T(tb, 76, 150 + i * 34, r, { 'font-size': 14, fill: i ? C.ink : C.muted, 'font-weight': i ? 400 : 600 });
    });
    S.a1 = arrow(g1, 298, 270, 360, 270, C.ink);
    T(S.a1, 330, 256, 'dataprep()', { 'font-size': 14, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    S.m1 = [
      box(g1, 370, 120, 125, 70, 'X₁', '処置の予測変数'),
      box(g1, 510, 120, 125, 70, 'X₀', '対照の予測変数'),
      box(g1, 370, 300, 125, 70, 'Z₁', '処置の介入前'),
      box(g1, 510, 300, 125, 70, 'Z₀', '対照の介入前')
    ];
    S.p1 = TZ.panel(g1, PX + 20, 160, '指定するもの', C.ink, [['処置単位と対照単位', 15], ['予測変数と平均する期間', 15], ['当てはめを評価する期間', 15], null, ['例：13 個の予測変数', 15, C.muted], ['1960〜1969 年で評価', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: nested optimisation =====
    var g2 = S.g[1];
    S.o2 = box(g2, 70, 110, 520, 330, '', '', C.hair);
    T(g2, 90, 140, '外側：V を変えて、介入前の結果の誤差を最小化', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    T(g2, 90, 166, '‖Z₁ − Z₀W(V)‖²　（optim() など）', { 'font-size': 15, fill: C.muted });
    S.i2 = el('g', {}, g2);
    el('rect', { x: 110, y: 200, width: 440, height: 150, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, S.i2);
    T(S.i2, 130, 232, '内側：V を固定して W を求める', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(S.i2, 130, 262, 'V で重みづけた ‖X₁ − X₀W‖ を最小化', { 'font-size': 15, fill: C.ink });
    T(S.i2, 130, 290, 'W ≥ 0、合計 = 1', { 'font-size': 15, fill: C.ink });
    T(S.i2, 130, 318, '2次計画法（kernlab の ipop()）', { 'font-size': 15, fill: C.muted });
    S.loop2 = arrow(g2, 560, 330, 560, 190, C.ink);
    S.p2 = TZ.panel(g2, PX + 20, 150, '既定の動き', C.b, [['V の初期値を2通り試す', 15], ['（等しい重みと回帰による重み）', 14, C.muted], ['損失の小さいほうを返す', 15], null, ['V は自分で与えることもできる', 15], ['genoud() による大域探索も可', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: weights =====
    var g3 = S.g[2];
    var W = [['カタルーニャ', 0.85], ['マドリード', 0.15], ['他の 14 地域', 0]];
    T(g3, 70, 100, '合成バスク = 対照の地域の重みつき平均', { 'font-size': 19, 'font-weight': 650, fill: C.b });
    S.w3 = W.map(function (w, i) {
      var y = 160 + i * 80, g = el('g', {}, g3);
      T(g, 220, y + 28, w[0], { 'font-size': 17, fill: C.ink, 'text-anchor': 'end' });
      var r = el('rect', { x: 236, y: y, width: 0, height: 40, rx: 4, fill: C.b }, g);
      var lb = T(g, 244 + w[1] * 340, y + 28, Math.round(w[1] * 100) + '%', { 'font-size': 17, 'font-weight': 650, fill: C.b });
      return { r: r, lb: lb, w: w[1] * 340, t0: 17.0 + i * 0.5 };
    });
    S.p3 = TZ.panel(g3, PX, 160, 'synth.tab() の出力', C.b, [['単位の重み W', 15], ['予測変数の重み V', 15], ['予測変数のバランス表', 15], ['損失の値', 15], null, ['対照の候補は 16 地域', 15, C.muted]]);
    TZ.note(g3, '論文の本文の重み（Abadie と Gardeazabal 2003 のデータ）');

    // ===== scene 4: plots and placebo =====
    var g4 = S.g[3];
    var X0 = 80, X1 = 600, Y0 = 300, N = 42, TI = 15;
    function px(t) { return X0 + t / N * (X1 - X0); }
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.2 }, g4);
    el('line', { x1: px(TI), x2: px(TI), y1: 110, y2: 490, stroke: C.muted, 'stroke-dasharray': '4 4' }, g4);
    T(g4, X0, 100, '処置単位 − 合成（gaps.plot の形）', { 'font-size': 15, fill: C.muted });
    T(g4, X0 - 8, Y0 + 5, '0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var R = H.rng(5);
    function walk(pre, post, drift) {
      var d = '', v = 0;
      for (var t = 0; t <= N; t++) {
        v = (t <= TI ? 0.4 * v : 0.85 * v) + (R() - 0.5) * (t <= TI ? pre : post) + (t > TI ? drift : 0);
        d += (t ? 'L' : 'M') + px(t).toFixed(1) + ' ' + (Y0 - v).toFixed(1);
      }
      return d;
    }
    S.pl4 = el('g', {}, g4);
    for (var j = 0; j < 12; j++) el('path', { d: walk(12, 36, 0), fill: 'none', stroke: C.gray, 'stroke-width': 1.4 }, S.pl4);
    S.bad4 = el('g', {}, g4);
    for (j = 0; j < 3; j++) el('path', { d: walk(70, 80, 0), fill: 'none', stroke: C.a, 'stroke-width': 1.2, 'stroke-dasharray': '5 4' }, S.bad4);
    S.bq4 = el('path', { d: walk(6, 10, -4.2), fill: 'none', stroke: C.b, 'stroke-width': 3.5, 'stroke-dasharray': 1400, 'stroke-dashoffset': 1400 }, g4);
    S.p4 = TZ.panel(g4, PX, 150, 'プラセボ検定', C.b, [['対照の各地域を処置とみなして', 15], ['同じ手順を繰り返す', 15], null, ['介入前の MSPE がバスクの', 15, C.a], ['5倍を超える地域は除く', 15, C.a, 600], ['（残りは 12 地域）', 15, C.muted]]);
    TZ.note(g4, '模式図（線は乱数で描いたもの）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['手順', 'dataprep・synth・図表'], ['例題', 'バスク地方とテロ']],
      venue: 'JOURNAL OF STATISTICAL SOFTWARE 2011', title: ['Synth: An R Package for Synthetic', 'Control Methods in Comparative Case Studies'], tsize: 26,
      sub: '比較事例研究のための合成コントロール法の R パッケージ', authors: ['Alberto Abadie, Alexis Diamond, Jens Hainmueller'], url: 'doi.org/10.18637/jss.v042.i13'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.a1.setAttribute('opacity', seg(t, 1.2, 1.9));
    S.m1.forEach(function (m, i) { m.setAttribute('opacity', seg(t, 2.0 + i * 0.4, 2.6 + i * 0.4)); });
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    S.i2.setAttribute('opacity', seg(t, 9.4, 10.2));
    S.loop2.setAttribute('opacity', seg(t, 10.8, 11.4));
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.8));
    S.w3.forEach(function (b) {
      b.r.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.7))));
      b.lb.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.p3.setAttribute('opacity', seg(t, 19.0, 19.8));
    S.pl4.setAttribute('opacity', seg(t, 24.8, 26.0));
    S.bad4.setAttribute('opacity', seg(t, 26.0, 26.8) * (1 - 0.75 * seg(t, 29.6, 30.4)));
    S.bq4.setAttribute('stroke-dashoffset', 1400 * (1 - seg(t, 26.8, 29.2)));
    S.p4.setAttribute('opacity', seg(t, 29.2, 30.0));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
