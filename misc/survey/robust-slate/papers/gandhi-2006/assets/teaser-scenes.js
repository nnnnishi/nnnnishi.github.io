// ---- shared helpers for the explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Gandhi, Khuller, Parthasarathy & Srinivasan, Dependent Rounding (J. ACM 53(3), 2006).
// Unofficial explainer. All scenes are toy examples: scene 1 draws independent samples (sum x = 3), scenes 2 and 4 use
// 12 elements with x = 1/4 (the grouping example of Section 1), scene 3 runs the star-graph scheme step by step.
// Colours: orange = independent rounding / picking a whole group; blue = dependent rounding.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">値を確率とみて独立に丸める</span>と、選ばれる件数が毎回変わり、「ちょうど 3 件」を守れない。', en: '' },
    { ja: '<span class="A">組をまるごと1つ選べば</span>件数は守れるが、同じ組の要素が必ず一緒に選ばれる。', en: '' },
    { ja: '<span class="B">従属丸め</span>は2つの値を逆向きに同じだけ動かし、どちらかが 0 か 1 になるまで進める。', en: '' },
    { ja: '件数を守っても、<span class="B">そろって外れる確率は独立な場合を超えない</span>。', en: '' },
    { ja: '選ばれる確率、頂点ごとの本数、負の相関の3つを保って、小数の解を整数に丸められる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 25, 33, 40];
  var PX = 690;

  var X = [0.9, 0.7, 0.5, 0.4, 0.3, 0.2];
  var DR = (function () {
    var r = H.rng(5), out = [];
    for (var n = 0; n < 5; n++) out.push(X.map(function (p) { return r() < p ? 1 : 0; }));
    return out;
  })();
  // scene 3: star-graph dependent rounding, first two floating values each time
  var ST = (function () {
    var r = H.rng(8), y = X.slice(), out = [{ y: y.slice(), p: null }];
    for (;;) {
      var fl = []; y.forEach(function (v, i) { if (v > 1e-9 && v < 1 - 1e-9) fl.push(i); });
      if (fl.length < 2) break;
      var i = fl[0], j = fl[1], al = Math.min(1 - y[i], y[j]), be = Math.min(y[i], 1 - y[j]);
      var up = r() < be / (al + be), d = up ? al : -be;
      y[i] = Math.round((y[i] + d) * 10) / 10; y[j] = Math.round((y[j] - d) * 10) / 10;
      out.push({ y: y.slice(), p: [i, j], d: Math.abs(d), up: up });
    }
    return out;
  })();
  var NS = ST.length - 1, T0 = 17.4, DT = 6.2 / NS;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 66, '小数の解 x（合計はちょうど 3）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    X.forEach(function (p, i) {
      el('rect', { x: 74 + i * 70, y: 84, width: 46, height: 100, rx: 4, fill: C.panel }, g1);
      el('rect', { x: 74 + i * 70, y: 184 - 100 * p, width: 46, height: 100 * p, rx: 4, fill: C.muted }, g1);
      T(g1, 97 + i * 70, 206, p.toFixed(1), { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
    });
    T(g1, 70, 246, '独立に丸めた 5 回の結果', { 'font-size': 17, 'font-weight': 600, fill: C.a });
    S.d1 = DR.map(function (d, n) {
      var g = el('g', {}, g1), y = 264 + n * 44, c = d.reduce(function (a, b) { return a + b; }, 0);
      d.forEach(function (v, i) { el('rect', { x: 81 + i * 70, y: y, width: 32, height: 32, rx: 5, fill: v ? C.a : '#fff', stroke: v ? C.a : C.hair, 'stroke-width': 1.6 }, g); });
      T(g, 510, y + 23, c + ' 件' + (c === 3 ? '' : '（違反）'), { 'font-size': 18, 'font-weight': 650, fill: c === 3 ? C.ink : C.a });
      return g;
    });
    S.p1 = TZ.panel(g1, PX, 140, '独立な丸め', C.a, [['要素 i を確率 xᵢ で選ぶ', 16], null, ['選ばれる確率は守れる', 16], ['件数は守れない', 16], null, ['「1時刻に1番組まで」の', 16, C.muted], ['ような破れない制約には', 16, C.muted], ['使えない', 16, C.muted]]);
    TZ.note(g1, '小さな数値例による模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 70, 66, '12 個の要素がどれも x = 1/4 で、3 件を選ぶ例', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.c2 = [];
    for (var c = 0; c < 4; c++) {
      el('rect', { x: 80 + c * 128, y: 92, width: 104, height: 262, rx: 14, fill: '#fff', stroke: C.hair, 'stroke-width': 1.6 }, g2);
      T(g2, 132 + c * 128, 382, '組 ' + (c + 1), { 'font-size': 16, 'text-anchor': 'middle', fill: C.muted });
      var cs = [];
      for (var k = 0; k < 3; k++) cs.push(el('circle', { cx: 132 + c * 128, cy: 140 + k * 83, r: 28, stroke: C.a, 'stroke-width': 2 }, g2));
      S.c2.push(cs);
    }
    T(g2, 70, 440, '組 1 の 3 件がそろって選ばれる確率は 1/4', { 'font-size': 19, 'font-weight': 650, fill: C.a });
    T(g2, 70, 472, '独立に丸めた場合は 1/64 になる', { 'font-size': 17, fill: C.ink });
    S.p2 = TZ.panel(g2, PX, 140, '組をまるごと選ぶ', C.a, [['1組を確率 1/4 で選ぶ', 16], null, ['件数はいつも 3 件で、', 16], ['どの要素の確率も 1/4', 16], null, ['しかし、同じ組の要素は', 16], ['一緒に選ばれ、一緒に', 16], ['外れる（正の相関）', 16]]);
    TZ.note(g2, '論文の例に数値を入れた模式図');

    // ===== scene 3 =====
    var g3 = S.g[2];
    S.hl = [0, 1].map(function () { return el('rect', { y: 92, width: 66, height: 292, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, g3); });
    S.b3 = X.map(function (_, i) {
      var x = 80 + i * 84;
      el('rect', { x: x, y: 110, width: 46, height: 220, rx: 4, fill: C.panel }, g3);
      return { r: el('rect', { x: x, width: 46, rx: 4 }, g3), l: el('text', { x: x + 23, y: 362, 'font-size': 20, 'font-weight': 650, 'text-anchor': 'middle' }, g3) };
    });
    S.a3 = ST.slice(1).map(function (s) {
      var a = s.up ? s.p[0] : s.p[1], b = s.up ? s.p[1] : s.p[0];
      return T(g3, 70, 428, (b + 1) + ' 番目から ' + (a + 1) + ' 番目へ ' + s.d.toFixed(1) + ' を移す', { 'font-size': 20, 'font-weight': 650, fill: C.b });
    });
    S.e3 = T(g3, 70, 428, 'ちょうど 3 件が 1 になった', { 'font-size': 20, 'font-weight': 650, fill: C.b });
    T(g3, 70, 466, '合計は途中もずっと 3 のまま変わらない', { 'font-size': 17, fill: C.muted });
    S.p3 = TZ.panel(g3, PX, 130, '1回の操作', C.b, [['・α：1つ目を増やせる幅', 16], ['・β：1つ目を減らせる幅', 16], null, ['増やす確率は β/(α+β)', 16], ['減らす確率は α/(α+β)', 16], null, ['期待値が動かないので、', 16], ['選ばれる確率は元の値の', 16], ['まま', 16]]);
    TZ.note(g3, '星型のグラフの例による模式図');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 66, '組 1 の 3 件が1つも選ばれない確率（場面2と同じ例）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.b4 = [['組をまるごと選ぶ', 0.75, '0.75', C.a, 1], ['独立に丸める', 27 / 64, '0.42', C.a, 0], ['従属丸め', 0.25, '0.25', C.b, 1]].map(function (r, i) {
      var y = 116 + i * 100;
      T(g4, 74, y, r[0], { 'font-size': 18, 'font-weight': 600, fill: r[3] });
      el('rect', { x: 74, y: y + 14, width: 500, height: 38, rx: 4, fill: C.panel }, g4);
      return { w: 500 * r[1], b: el('rect', { x: 74, y: y + 14, height: 38, rx: 4, fill: r[4] ? r[3] : '#FCEBDF', stroke: r[3], 'stroke-width': 1.8 }, g4), l: T(g4, 74 + 500 * r[1] + 12, y + 41, r[2], { 'font-size': 22, 'font-weight': 650, fill: r[3] }) };
    });
    T(g4, 74, 420, 'この3件を先に組んだ場合の値。組む順を変えると変わる', { 'font-size': 16, fill: C.muted });
    T(g4, 74, 446, 'が、独立な場合の 0.42 を超えることはない', { 'font-size': 16, fill: C.muted });
    S.p4 = TZ.panel(g4, PX, 140, '負の相関（P3）', C.b, [['同じ頂点の辺が', 16], ['・そろって選ばれる確率', 16], ['・そろって外れる確率', 16], ['は、独立な場合を超えない', 16], null, ['重みつきの合計は', 16], ['期待値の近くに集まる', 16]]);
    TZ.note(g4, '値は解説者が計算した');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['頂点ごとの本数', '必ず守る'], ['同じ頂点の辺', '一緒に偏らない']],
      venue: 'JOURNAL OF THE ACM 2006', title: ['Dependent Rounding and Its Applications', 'to Approximation Algorithms'], tsize: 32,
      sub: '従属丸めと、その近似アルゴリズムへの応用', authors: ['Rajiv Gandhi, Samir Khuller,', 'Srinivasan Parthasarathy, Aravind Srinivasan'], url: 'doi.org/10.1145/1147954.1147956'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.d1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 1.4 + i * 0.7, 1.8 + i * 0.7)); });
    S.p1.setAttribute('opacity', seg(t, 1, 1.8));
    // scene 2: the chosen group changes every 1.5 s
    var pick = [0, 2, 3, 1, 0][Math.max(0, Math.min(4, Math.floor((t - 8.6) / 1.5)))];
    S.c2.forEach(function (cs, c) { cs.forEach(function (e) { e.setAttribute('fill', c === pick ? C.a : '#fff'); e.setAttribute('stroke', c === pick ? C.a : C.gray); }); });
    S.p2.setAttribute('opacity', seg(t, 9.4, 10.2));
    // scene 3
    var u = H.clamp((t - T0) / (NS * DT)) * NS, k = Math.min(NS - 1, Math.floor(u)), f = u - k, done = u >= NS, s = ST[k + 1], q = done ? 1 : seg(f, 0.35, 0.8);
    S.b3.forEach(function (b, i) {
      var v = ST[k].y[i] + (s.y[i] - ST[k].y[i]) * q, fixed = v < 1e-6 || v > 1 - 1e-6;
      b.r.setAttribute('height', 220 * v); b.r.setAttribute('y', 330 - 220 * v); b.r.setAttribute('fill', v > 1 - 1e-6 ? C.b : C.muted);
      b.l.textContent = fixed ? String(Math.round(v)) : v.toFixed(1); b.l.setAttribute('fill', fixed ? C.b : C.ink);
    });
    S.hl.forEach(function (r, n) { r.setAttribute('x', 70 + s.p[n] * 84); r.setAttribute('opacity', done ? 0 : seg(t, 16.6, 17.2)); });
    S.a3.forEach(function (g, n) { g.setAttribute('opacity', n === k && !done ? seg(f, 0.05, 0.2) * seg(t, 16.6, 17.2) : 0); });
    S.e3.setAttribute('opacity', done ? seg(t, T0 + NS * DT, T0 + NS * DT + 0.4) : 0);
    S.p3.setAttribute('opacity', seg(t, 16.6, 17.4));
    // scene 4
    S.b4.forEach(function (r, i) { var a = 26 + i * 1.1; r.b.setAttribute('width', r.w * seg(t, a, a + 0.9)); r.l.setAttribute('opacity', seg(t, a + 0.7, a + 1.1)); });
    S.p4.setAttribute('opacity', seg(t, 27.4, 28.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
