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
// teaser-scenes.js — Kawase & Sumita, Randomized Strategies for Robust Combinatorial Optimization (AAAI 2019).
// Unofficial explainer. Scene 1 is the two-element example in the introduction of the paper; scene 2 plots the two
// guarantee formulas (alpha = 1-1/e, eps = 0.01); scene 3 is a schematic with toy values; scene 4 lists Table 1.
// Colours: orange = one fixed solution / the additive error of earlier analyses; blue = the distribution and the reduction.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">解を1つに決める</span>と、敵はその弱点を突く目的関数を選べる。<span class="B">確率で選べば</span>最悪値が上がる。', en: '' },
    { ja: '従来の保証には<span class="A">値の最大値に比例する誤差</span>が残り、最悪値が小さい問題では意味を失うことがあった。', en: '' },
    { ja: '論文は<span class="B">大きすぎる値を \u03b7 で打ち切り</span>、それから敵の重みを更新する。小さい値しか取らない関数の重みも十分に動く。', en: '' },
    { ja: 'これで、目的関数が1つの問題と<span class="B">ほぼ同じ近似比</span>が、最悪の場合の期待値にもつく。', en: '' },
    { ja: '保証は解の確率分布に対するもので、引いた1つの解に対するものではない。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  var AL = 1 - Math.exp(-1), EP = 0.01, RX = 80;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    [['「a を選んだか」', 340], ['「b を選んだか」', 480]].forEach(function (h) { T(g1, h[1], 92, h[0], { 'font-size': 15, 'text-anchor': 'middle', fill: C.muted }); });
    T(g1, 600, 92, '最悪値', { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'middle', fill: C.ink });
    S.r1 = [['a に決める', '1', '0', '0', C.a], ['b に決める', '0', '1', '0', C.a], ['半々の確率で選ぶ', '1/2', '1/2', '1/2', C.b]].map(function (r, i) {
      var g = el('g', {}, g1), y = 170 + i * 112;
      el('rect', { x: 70, y: y - 52, width: 590, height: 90, rx: 10, fill: r[4] === C.b ? C.bsoft : '#fff', stroke: r[4], 'stroke-width': 1.5 }, g);
      T(g, 94, y + 2, r[0], { 'font-size': 18, 'font-weight': 600, fill: r[4] });
      [340, 480].forEach(function (x, k) { T(g, x, y + 4, r[k + 1], { 'font-size': 24, 'text-anchor': 'middle', fill: C.ink }); });
      T(g, 600, y + 8, r[3], { 'font-size': 36, 'font-weight': 700, 'text-anchor': 'middle', fill: r[4] });
      return g;
    });
    S.p1 = TZ.panel(g1, PX, 140, '解を1つに決めると', C.a, [['目的関数が線形でも', 16], ['近似すら難しい', 16], ['（P ≠ NP のとき）', 16, C.muted], null, ['確率で選ぶ問題なら、', 16], ['同じ条件で多項式時間で', 16], ['解ける', 16]]);
    TZ.note(g1, '論文の序論の例から作図');

    // ===== scene 2: guarantee versus max f / nu* =====
    var g2 = S.g[1], x0 = 130, x1 = 640, y0 = 420, yt = 90;
    var sx = S.sx = function (r) { return x0 + r / RX * (x1 - x0); }, sy = S.sy = function (v) { return y0 - v / 0.8 * (y0 - yt); };
    [0, 0.2, 0.4, 0.6, 0.8].forEach(function (v) {
      el('line', { x1: x0, x2: x1, y1: sy(v), y2: sy(v), stroke: v ? C.hair : C.ink, 'stroke-width': v ? 1 : 1.5 }, g2);
      T(g2, x0 - 12, sy(v) + 5, String(v), { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    });
    [0, 20, 40, 60, 80].forEach(function (r) { T(g2, sx(r), y0 + 24, String(r), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }); });
    T(g2, x0 - 40, 62, '保証される近似比', { 'font-size': 15, fill: C.ink });
    T(g2, (x0 + x1) / 2, y0 + 54, '値の最大値が、最適な最悪値の何倍か', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    S.la = el('path', { d: '', fill: 'none', stroke: C.a, 'stroke-width': 3.5 }, g2);
    S.lb = el('path', { d: '', fill: 'none', stroke: C.b, 'stroke-width': 3.5 }, g2);
    S.ta = T(g2, sx(29), sy(0.27), '従来', { 'font-size': 17, 'font-weight': 650, fill: C.a, 'text-anchor': 'end' });
    S.tb = T(g2, sx(60), sy(0.66), 'この論文', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    S.p2 = TZ.panel(g2, PX, 140, '誤差の形の違い', C.ink, [['従来：', 16, C.a, 600], ['α − ε ×（横軸の値）', 16, C.a], null, ['この論文：', 16, C.b, 600], ['α − ε', 16, C.b], null, ['α = 1 − 1/e、ε = 0.01', 15, C.muted], ['として描いた', 15, C.muted]]);
    TZ.note(g2, '論文の式に数値を入れて作図');

    // ===== scene 3: truncation, then weights =====
    var g3 = S.g[2];
    T(g3, 190, 66, '選んだ集合での値', { 'font-size': 17, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    S.v3 = [260, 44, 28]; S.eta = 84;
    S.b3 = S.v3.map(function (v, i) {
      var x = 90 + i * 76;
      el('rect', { x: x, y: 380 - v, width: 48, height: v, fill: 'none', stroke: C.gray, 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, g3);
      T(g3, x + 24, 404, '関数' + (i + 1), { 'font-size': 15, 'text-anchor': 'middle', fill: C.muted });
      return el('rect', { x: x, y: 380 - v, width: 48, height: v, fill: C.a }, g3);
    });
    el('line', { x1: 70, x2: 314, y1: 380, y2: 380, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    S.e3 = el('g', {}, g3);
    el('line', { x1: 70, x2: 314, y1: 296, y2: 296, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '7 5' }, S.e3);
    T(S.e3, 324, 302, 'η', { 'font-size': 20, 'font-style': 'italic', fill: C.b });
    S.w3 = el('g', {}, g3);
    T(S.w3, 500, 66, '更新後の重み', { 'font-size': 17, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    // weights after one round with 1-delta = 0.5: 0.5^(f/scale); scale = 260 (max value) or eta = 84
    [['打ち切らない場合', 260, C.a, 150], ['η で打ち切った場合', 84, C.b, 320]].forEach(function (r) {
      T(S.w3, 390, r[3] - 38, r[0], { 'font-size': 16, 'font-weight': 600, fill: r[2] });
      S.v3.forEach(function (v, i) {
        var w = Math.pow(0.5, Math.min(v, r[1]) / r[1]), y = r[3] - 18 + i * 30;
        el('rect', { x: 456, y: y, width: 160, height: 20, fill: '#fff', stroke: C.gray, 'stroke-width': 1.2 }, S.w3);
        el('rect', { x: 456, y: y, width: 160 * w, height: 20, fill: r[2] }, S.w3);
        T(S.w3, 446, y + 16, '関数' + (i + 1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
        T(S.w3, 624, y + 16, w.toFixed(2), { 'font-size': 15, fill: C.ink });
      });
    });
    T(S.w3, 536, 446, '更新前の重みはどれも 1', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.p3 = TZ.panel(g3, PX + 10, 140, '打ち切ってから更新', C.b, [['値の大きい関数ほど', 16], ['重みを下げる', 16], null, ['最大値で割ると、小さい値', 16, C.a], ['の関数はほとんど動かない', 16, C.a], null, ['η で割れば、同じ回数で', 16, C.b], ['はっきり差がつく', 16, C.b]]);
    TZ.note(g3, '小さな数値例による模式図（1−δ = 0.5）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    [['目的関数', 70], ['制約', 270], ['近似比', 520]].forEach(function (h, i) { T(g4, h[1], 76, h[0], { 'font-size': 16, 'font-weight': 600, fill: i === 2 ? C.b : C.muted }); });
    el('line', { x1: 70, x2: 665, y1: 90, y2: 90, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.r4 = [['線形', 'マトロイド', '厳密'], ['線形', 'ナップサック', '1 − ε'], ['単調な劣モジュラ', 'マトロイド、', '1 − 1/e − ε', 'ナップサック'], ['劣モジュラ', 'なし', '1/2 − ε']].map(function (r, i) {
      var g = el('g', {}, g4), y = 142 + i * 90;
      T(g, 70, y, r[0], { 'font-size': 18, fill: C.ink });
      T(g, 270, r[3] ? y - 11 : y, r[1], { 'font-size': 18, fill: C.ink });
      if (r[3]) T(g, 270, y + 15, r[3], { 'font-size': 18, fill: C.ink });
      T(g, 520, y + 3, r[2], { 'font-size': 24, 'font-weight': 700, fill: C.b });
      el('line', { x1: 70, x2: 665, y1: y + 38, y2: y + 38, stroke: C.hair, 'stroke-width': 1.5 }, g);
      return g;
    });
    S.p4 = TZ.panel(g4, PX + 10, 140, '比べる相手', C.ink, [['最適な確率分布の、', 16], ['最悪の目的関数での', 16], ['期待値', 16], null, ['マトロイドは「K 件まで」', 15, C.muted], ['のような制約を含む', 15, C.muted], null, ['論文に数値実験はない', 15, C.muted]]);
    TZ.note(g4, '論文の Table 1 から作図（一部）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['解の確率分布', '最適な分布の α − ε 倍'], ['引いた1つの解', '保証はない']],
      venue: 'AAAI 2019', title: ['Randomized Strategies for', 'Robust Combinatorial Optimization'], tsize: 34,
      sub: 'ロバスト組合せ最適化のための確率的な戦略', authors: ['Yasushi Kawase, Hanna Sumita'], url: 'arxiv.org/abs/1805.07809'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.r1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.8 + i * 1.1, 1.5 + i * 1.1)); });
    S.p1.setAttribute('opacity', seg(t, 4, 4.8));
    // scene 2: both lines grow to the right
    var r = 1 + (RX - 1) * seg(t, 8.8, 12.4), zero = AL / EP, ra = Math.min(r, zero);
    S.la.setAttribute('d', 'M' + S.sx(1) + ' ' + S.sy(AL - EP) + ' L' + S.sx(ra) + ' ' + S.sy(AL - EP * ra));
    S.lb.setAttribute('d', 'M' + S.sx(1) + ' ' + S.sy(AL - EP) + ' L' + S.sx(r) + ' ' + S.sy(AL - EP));
    S.ta.setAttribute('opacity', seg(t, 11, 11.6)); S.tb.setAttribute('opacity', seg(t, 12, 12.6));
    S.p2.setAttribute('opacity', seg(t, 9.4, 10.2));
    // scene 3
    var k = seg(t, 18, 19.4);
    S.b3.forEach(function (b, i) {
      var h = S.v3[i] + (Math.min(S.v3[i], S.eta) - S.v3[i]) * k;
      b.setAttribute('height', h); b.setAttribute('y', 380 - h); b.setAttribute('fill', H.mix(C.a, C.b, k));
    });
    S.e3.setAttribute('opacity', seg(t, 17.2, 17.9));
    S.w3.setAttribute('opacity', seg(t, 19.6, 20.4));
    S.p3.setAttribute('opacity', seg(t, 20.4, 21.2));
    S.r4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.8 + i * 0.8, 25.5 + i * 0.8)); });
    S.p4.setAttribute('opacity', seg(t, 28.2, 29));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
