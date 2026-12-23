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
// teaser-scenes.js — Natarajan, Padmanabhan, Ramachandra, DRO through the lens of submodularity (arXiv 2312.04890v2).
// Unofficial explainer. Scenes 1-3 are toy examples (scenes 2-3 follow Example 7 with p1 = p2 = 0.5).
// Scene 4 shows values printed in Table 1 (50 support points). Orange = marginals only; blue = submodular ambiguity set.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg, T = TZ.T;
  var CAPTIONS = [
    { ja: '離散の確率変数がたくさんあると、起こりうる値の組み合わせは指数的に増える。', en: '' },
    { ja: '<span class="A">それぞれの分布</span>が決まっていても、連動のしかたが違えば期待費用は変わる。', en: '' },
    { ja: '劣モジュラ関数の期待値に上限を置く集合なら、<span class="B">連動の下限</span>も入れられる。', en: '' },
    { ja: '作業時間の相関に<span class="B">下限</span>を入れると、最悪の場合の工期の見積もりが下がる。', en: '' },
    { ja: '離散の不確実性でも、連動の情報を入れたまま最悪の期待費用を多項式時間で計算できる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40], PX = 690;

  // 2 x 2 joint table of two 0/1 variables with P = 0.5 each
  function joint(g, x0, y0, w, color) {
    var cs = [[0, 1], [1, 1], [0, 0], [1, 0]].map(function (c) {
      var x = x0 + c[0] * w, y = y0 + (1 - c[1]) * w;
      el('rect', { x: x, y: y, width: w - 6, height: w - 6, rx: 10, fill: '#fff', stroke: C.hair, 'stroke-width': 1.5 }, g);
      var r = el('rect', { x: x, y: y, width: w - 6, height: w - 6, rx: 10, fill: color }, g);
      var t = el('text', { x: x + w / 2 - 3, y: y + w / 2 + 6, 'font-size': 24, 'font-weight': 700, 'text-anchor': 'middle' }, g);
      return { r: r, t: t, same: c[0] === c[1] };
    });
    [0, 1].forEach(function (a) {
      T(g, x0 + a * w + w / 2 - 3, y0 + 2 * w + 20, String(a), { 'font-size': 17, 'text-anchor': 'middle', fill: C.muted });
      T(g, x0 - 14, y0 + (1 - a) * w + w / 2 + 3, String(a), { 'font-size': 17, 'text-anchor': 'end', fill: C.muted });
    });
    T(g, x0 + w - 3, y0 + 2 * w + 46, '1つ目の変数', { 'font-size': 16, 'text-anchor': 'middle', fill: C.muted });
    T(g, x0 - 34, y0 - 14, '2つ目の変数', { 'font-size': 16, fill: C.muted });
    return cs;
  }
  function setJoint(cs, p) {
    cs.forEach(function (c) {
      var v = c.same ? p : 0.5 - p;
      c.r.setAttribute('fill-opacity', v * 2); c.t.textContent = v.toFixed(2);
      c.t.setAttribute('fill', v > 0.27 ? '#fff' : C.ink);
    });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // scene 1: 2^N
    var g1 = S.g[0];
    T(g1, 70, 76, '0 か 1 の値をとる変数', { 'font-size': 17, 'font-weight': 600 });
    S.c1 = [];
    for (var i = 0; i < 30; i++) {
      var x = 70 + (i % 10) * 54, y = 104 + Math.floor(i / 10) * 60;
      S.c1.push(el('rect', { x: x, y: y, width: 44, height: 44, rx: 8, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, g1));
    }
    T(g1, 70, 334, '変数の数', { 'font-size': 17, fill: C.muted });
    S.n1 = el('text', { x: 70, y: 376, 'font-size': 34, 'font-weight': 700, fill: C.ink }, g1);
    T(g1, 220, 334, '起こりうる組み合わせの数', { 'font-size': 17, fill: C.muted });
    S.m1 = el('text', { x: 220, y: 376, 'font-size': 34, 'font-weight': 700, fill: C.a }, g1);
    S.p1 = TZ.panel(g1, PX, 140, 'すべては並べられない', C.a, [['分布を決めるとは、', 16], ['組み合わせの1つ1つに', 16], ['確率を割り当てること', 16], null, ['最悪の分布をそのまま', 16, C.muted], ['探すと、変数の数に', 16, C.muted], ['対して指数的に大きな', 16, C.muted], ['問題になる', 16, C.muted]]);
    TZ.note(g1, '模式図');

    // scene 2: same marginals, different dependence
    var g2 = S.g[1];
    T(g2, 116, 62, 'どちらの変数も、確率 0.5 で 1 になる', { 'font-size': 17, 'font-weight': 600, fill: C.a });
    S.j2 = joint(g2, 150, 120, 160, C.a);
    T(g2, PX, 130, '同時に 1 になる確率', { 'font-size': 17 });
    S.q2 = el('text', { x: PX, y: 170, 'font-size': 32, 'font-weight': 700, fill: C.ink }, g2);
    T(g2, PX, 226, '大きいほうの値の期待値', { 'font-size': 17 });
    S.e2 = el('text', { x: PX, y: 268, 'font-size': 36, 'font-weight': 700, fill: C.a }, g2);
    S.p2 = TZ.panel(g2, PX, 326, '', C.a, [['それぞれの分布だけでは、', 16], ['どの表が正しいか', 16], ['決まらない', 16]]);
    TZ.note(g2, '論文の例 7 の式に p₁ = p₂ = 0.5 を入れた計算');

    // scene 3: lower bound on joint probability
    var g3 = S.g[2], x0 = 90, x1 = 610, y0 = 420, y1 = 110;
    S.sx = function (p) { return x0 + p / 0.5 * (x1 - x0); }; S.sy = function (v) { return y0 - v * (y0 - y1); };
    T(g3, 60, 76, '最悪の期待費用（大きいほうの値の期待値）', { 'font-size': 17, 'font-weight': 600 });
    [0, 0.5, 1].forEach(function (v) {
      el('line', { x1: x0, x2: x1, y1: S.sy(v), y2: S.sy(v), stroke: v ? C.hair : C.ink, 'stroke-width': 1.5 }, g3);
      T(g3, x0 - 10, S.sy(v) + 6, v.toFixed(1), { 'font-size': 16, 'text-anchor': 'end', fill: C.muted });
    });
    [0, 0.25, 0.5].forEach(function (p) { T(g3, S.sx(p), y0 + 26, String(p), { 'font-size': 16, 'text-anchor': 'middle', fill: C.muted }); });
    T(g3, (x0 + x1) / 2, y0 + 56, '同時に 1 になる確率の下限', { 'font-size': 16, 'text-anchor': 'middle' });
    el('line', { x1: x0, x2: x1, y1: S.sy(1), y2: S.sy(1), stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '7 5' }, g3);
    T(g3, x1, S.sy(1) - 10, '周辺分布だけを決めた場合', { 'font-size': 16, 'text-anchor': 'end', fill: C.a, 'font-weight': 600 });
    S.l3 = el('line', { x1: S.sx(0), y1: S.sy(1), x2: S.sx(0), y2: S.sy(1), stroke: C.b, 'stroke-width': 4 }, g3);
    S.d3 = el('circle', { r: 10, fill: C.b }, g3);
    T(g3, PX, 130, '下限', { 'font-size': 17 });
    S.q3 = el('text', { x: PX, y: 170, 'font-size': 32, 'font-weight': 700, fill: C.b }, g3);
    T(g3, PX, 220, '最悪の期待費用', { 'font-size': 17 });
    S.e3 = el('text', { x: PX, y: 260, 'font-size': 32, 'font-weight': 700, fill: C.b }, g3);
    S.p3 = TZ.panel(g3, PX, 316, '', C.b, [['連動が強いと分かるほど', 16], ['候補の分布が減り、', 16], ['最悪の値も下がる', 16]]);
    TZ.note(g3, '論文の例 7 の式に p₁ = p₂ = 0.5 を入れた計算');

    // scene 4: Table 1, 50 support points
    var g4 = S.g[3];
    T(g4, 60, 70, '最悪の場合の工期の期待値（作業時間は一様分布）', { 'font-size': 17, 'font-weight': 600 });
    S.b4 = [['−1（周辺分布だけ）', 24.55, '24.55'], ['0', 24.11, '24.11'], ['0.2', 23.86, '23.86'], ['0.4', 23.52, '23.52'], ['0.6', 22.64, '22.64'], ['0.8', 21.44, '21.44'], ['1', 19, '19.0']].map(function (r, i) {
      var g = el('g', {}, g4), y = 122 + i * 50, col = i ? C.b : C.a;
      T(g, 216, y + 23, r[0], { 'font-size': 16, 'text-anchor': 'end' });
      var b = el('rect', { x: 230, y: y, width: 0, height: 34, rx: 4, fill: col }, g);
      var w = r[1] * 14;
      T(g, 230 + w + 10, y + 25, r[2], { 'font-size': 19, 'font-weight': 700, fill: col });
      return { g: g, b: b, w: w };
    });
    T(g4, 216, 106, '相関の下限', { 'font-size': 16, 'text-anchor': 'end', fill: C.muted });
    S.p4 = TZ.panel(g4, PX, 150, '7つの作業の工期', C.b, [['最も長い経路の長さを', 16], ['工期とし、線形計画で', 16], ['最悪の期待値を求めた', 16], null, ['下限が 1 のときは、', 16, C.muted], ['作業時間がすべて', 16, C.muted], ['一緒に動く', 16, C.muted]]);
    TZ.note(g4, '論文の Table 1（分点 50 個）の値から作図');

    TZ.title(S.g[4], {
      cards: [['離散の場合', '多項式時間で計算できる'], ['1変数と2変数の情報だけなら', '線形計画1つで解ける']],
      venue: 'ARXIV 2023', title: ['Distributionally robust optimization', 'through the lens of submodularity'], tsize: 30,
      sub: '劣モジュラ性の観点からみた分布ロバスト最適化', authors: ['Karthik Natarajan, Divya Padmanabhan, Arjun Ramachandra'], url: 'arxiv.org/abs/2312.04890'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var n = Math.round(1 + 29 * H.clamp((t - 0.8) / 4));
    S.c1.forEach(function (c, i) { c.setAttribute('opacity', i < n ? 1 : 0.12); });
    S.n1.textContent = n; S.m1.textContent = Math.pow(2, n).toLocaleString('en-US');
    S.p1.setAttribute('opacity', seg(t, 4, 4.8));
    var p2 = 0.25 - 0.25 * Math.cos(H.clamp((t - 9) / 6) * 2 * Math.PI);
    setJoint(S.j2, p2); S.q2.textContent = p2.toFixed(2); S.e2.textContent = (1 - p2).toFixed(2);
    S.p2.setAttribute('opacity', seg(t, 11.5, 12.3));
    var p3 = 0.5 * H.ease(H.clamp((t - 17.4) / 5));
    S.l3.setAttribute('x2', S.sx(p3)); S.l3.setAttribute('y2', S.sy(1 - p3));
    S.d3.setAttribute('cx', S.sx(p3)); S.d3.setAttribute('cy', S.sy(1 - p3));
    S.q3.textContent = p3.toFixed(2); S.e3.textContent = (1 - p3).toFixed(2);
    S.p3.setAttribute('opacity', seg(t, 19, 19.8));
    S.b4.forEach(function (r, i) { r.g.setAttribute('opacity', seg(t, 24.8 + i * 0.5, 25.2 + i * 0.5)); r.b.setAttribute('width', r.w * seg(t, 24.9 + i * 0.5, 25.6 + i * 0.5)); });
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.2));
  }
  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
