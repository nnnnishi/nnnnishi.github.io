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
// teaser-scenes.js — Sun, Wang, Jin, Chan & Koehler, Geo-level Bayesian Hierarchical Media Mix Modeling
// (Google technical report, 2017). Unofficial explainer.
// Scenes 1, 2 are schematics (labelled 模式図). Scene 3 uses the relative bias of the average ROAS in Tables 3-5;
// scene 4 uses media.1 relative bias in Table 6.
// Colours: orange = national-level model (BMMM) / imputed spend; blue = geo-level model (GBHMMM).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '全国で集計すると観測は少なく、<span class="A">出稿の幅も狭い</span>。地域別に見ると幅が広がる。', en: '' },
    { ja: '<span class="B">地域ごとの係数を共通の平均のまわりに置き</span>、地域間で情報を借りる。', en: '' },
    { ja: 'シミュレーションでは、全国モデルの ROAS は<span class="A">大きく過大</span>、<span class="B">地域モデルはほぼ偏りなし</span>。', en: '' },
    { ja: '地域の出稿を全国値から<span class="A">補完すると</span>、補完する媒体が増えるほど推定が悪化する。', en: '' },
    { ja: '地域別のデータで、MMM の情報不足を補う。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: national vs geo time series =====
    var g1 = S.g[0];
    var X0 = 80, X1 = 600, NW = 52;
    function sx(k) { return X0 + k / (NW - 1) * (X1 - X0); }
    var rnd = H.rng(11), geos = [], nat = [];
    for (var j = 0; j < 5; j++) {
      var row = [];
      for (var k = 0; k < NW; k++) row.push(Math.max(0, (j + 1) * 0.8 + 0.5 * Math.sin(k / 6) + (rnd() - 0.5) * 1.6));
      geos.push(row);
    }
    for (var k2 = 0; k2 < NW; k2++) { var s = 0; for (var j2 = 0; j2 < 5; j2++) s += geos[j2][k2]; nat.push(s / 5); }
    function sy(v) { return 440 - v * 52; }
    el('line', { x1: X0, x2: X1, y1: 440, y2: 440, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: X0, x2: X0, y1: 440, y2: 90, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, X0 - 10, 76, '1人あたり出稿', { 'font-size': 15, fill: C.muted });
    T(g1, X1, 470, '週', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    function pathOf(arr) { return arr.map(function (v, k) { return (k ? 'L' : 'M') + sx(k).toFixed(1) + ' ' + sy(v).toFixed(1); }).join(''); }
    S.nat1 = el('path', { d: pathOf(nat), fill: 'none', stroke: C.a, 'stroke-width': 4, 'stroke-dasharray': 1400, 'stroke-dashoffset': 1400 }, g1);
    S.geo1 = geos.map(function (r) { return el('path', { d: pathOf(r), fill: 'none', stroke: C.b, 'stroke-width': 2, opacity: 0 }, g1); });
    S.p1a = TZ.panel(g1, 650, 150, '全国', C.a, [['5地域の平均', 15], ['出稿の幅が狭い', 15, C.a, 600]]);
    S.p1b = TZ.panel(g1, 650, 300, '地域別', C.b, [['観測は地域数倍', 15], ['出稿の幅が広い', 15, C.b, 600]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: hierarchical coefficients =====
    var g2 = S.g[1];
    el('line', { x1: 100, x2: 560, y1: 300, y2: 300, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    var cx = 330;
    var bell = '';
    for (var i = 0; i <= 60; i++) { var x = 130 + i * 400 / 60, z = (x - cx) / 60; bell += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + (300 - 150 * Math.exp(-z * z / 2)).toFixed(1); }
    S.bell2 = el('path', { d: bell, fill: C.bsoft, stroke: C.b, 'stroke-width': 2.5 }, g2);
    T(g2, cx, 136, '共通の平均 βₘ', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    el('line', { x1: cx, x2: cx, y1: 145, y2: 300, stroke: C.b, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, g2);
    var offs = [-70, -25, 10, 45, 95];
    S.dots2 = offs.map(function (o, i) {
      var g = el('g', {}, g2);
      el('circle', { cx: cx + o, cy: 360, r: 10, fill: C.b }, g);
      T(g, cx + o, 395, 'β' + ['₁', '₂', '₃', '₄', '₅'][i], { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      return g;
    });
    T(g2, 330, 440, '地域ごとの媒体係数 βₘ,g', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, 620, 140, 'GBHMMM', C.b, [['地域で変わる：', 15, C.muted], ['切片・媒体係数・統制係数', 15], null, ['地域で共有：', 15, C.muted], ['持ち越し α・飽和 K, S', 15], null, ['1人あたりにそろえて推定', 15, C.ink, 600]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: relative bias bars (Tables 3-5) =====
    var g3 = S.g[2];
    T(g3, 60, 70, '平均 ROAS の相対バイアス（100 データセット）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.bars3 = TZ.pairs(g3, {
      x0: 330, x1: 820, v0: 0, v1: 400, y0: 130, rowH: 100, t0: 17.0, dt: 1.2,
      ticks: [0, 100, 200, 300, 400], fmt: function (v) { return v + '%'; },
      rows: [
        { label: 'I：出稿分布が同じ', a: 132.62, b: 2.06, la: '全国 132.6%', lb: '地域 2.1%' },
        { label: 'II：平均出稿が違う', a: 356.7, b: 1.35, la: '全国 356.7%', lb: '地域 1.4%' },
        { label: 'III：ターゲティングの偏り', a: 263.03, b: 140.06, la: '全国 263.0%', lb: '地域 140.1%' }
      ]
    });
    TZ.note(g3, '論文の表 3〜5 の値');

    // ===== scene 4: imputation (Table 6, media.1) =====
    var g4 = S.g[3];
    T(g4, 60, 70, '媒体1の ROAS の相対バイアス（補完する媒体の数を増やす）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.bars4 = TZ.pairs(g4, {
      x0: 260, x1: 760, v0: 0, v1: 200, y0: 120, rowH: 72, t0: 25.0, dt: 0.9,
      ticks: [0, 50, 100, 150, 200], fmt: function (v) { return v + '%'; },
      rows: [
        { label: '補完なし', b: 1.13, lb: '1.13%' },
        { label: '1媒体を補完', a: 128.9, la: '128.9%' },
        { label: '2媒体を補完', a: 158.91, la: '158.9%' },
        { label: '3媒体を補完', a: 170.81, la: '170.8%' }
      ]
    });
    T(g4, 60, 480, '全国値を人口比で割り振る補完は、時間方向の有用な変動を加えない', { 'font-size': 15, fill: C.muted });
    TZ.note(g4, '論文の表 6 の値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['ROAS の相対バイアス（I）', '132.6% から 2.1% へ'], ['実データ', '12 ブランド × 18 DMA']],
      venue: 'GOOGLE RESEARCH 2017', title: ['Geo-level Bayesian Hierarchical', 'Media Mix Modeling'], tsize: 30,
      sub: '地域レベルのベイズ階層メディアミックスモデル',
      authors: ['Yunting Sun, Yueqing Wang, Yuxue Jin, David Chan, Jim Koehler'], url: 'research.google/pubs/geo-level-bayesian-hierarchical-media-mix-modeling'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.nat1.setAttribute('stroke-dashoffset', 1400 * (1 - seg(t, 0.8, 3.0)));
    S.p1a.setAttribute('opacity', seg(t, 2.6, 3.2));
    S.geo1.forEach(function (p, i) { p.setAttribute('opacity', 0.85 * seg(t, 3.6 + i * 0.4, 4.2 + i * 0.4)); });
    S.p1b.setAttribute('opacity', seg(t, 5.6, 6.2));
    S.bell2.setAttribute('opacity', seg(t, 8.8, 9.6));
    S.dots2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 10.0 + i * 0.4, 10.6 + i * 0.4)); });
    S.p2.setAttribute('opacity', seg(t, 12.4, 13.2));
    TZ.renderBars(S.bars3, t);
    TZ.renderBars(S.bars4, t);
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 22 });
})();
