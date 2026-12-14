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
// teaser-scenes.js — Zhang, Wurm, Wakim, Li & Liu, Bayesian Hierarchical Media Mix Model Incorporating
// Reach and Frequency Data (Google technical report, 2023). Unofficial explainer.
// Scenes 1–3 are schematics (labelled 模式図); scene 3 uses Hill(f; K = 2, S = 2), whose ROAS-maximising
// frequency is K (S − 1)^(1/S) = 2. Scene 4 uses Table 2 of the report (R², simulated data).
// Colours: orange = impression-only geo-level MMM (GBHMMM); blue = R&F MMM.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '同じ100インプレッションでも、<span class="A">1人が100回</span>か<span class="A">100人が1回ずつ</span>かを MMM は区別しない。', en: '' },
    { ja: '<span class="B">フリークエンシーに S 字の飽和</span>をかけ、リーチを掛けてから時間方向の持ち越しを入れる。', en: '' },
    { ja: 'ROAS は Hill(f)/f に比例し、<span class="B">原点からの接線の接点</span>が最適フリークエンシーになる。', en: '' },
    { ja: '個人から作った合成データで、<span class="B">R&amp;F MMM</span> は<span class="A">インプレッションの MMM</span> より当てはまりが良い。', en: '' },
    { ja: '地域レベルの階層 MMM を、リーチとフリークエンシーに分けて推定する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 25, 33, 40];

  function person(g, x, y, s, fill) {
    el('circle', { cx: x, cy: y - 1.1 * s, r: 0.45 * s, fill: fill }, g);
    el('path', { d: 'M' + (x - 0.75 * s) + ' ' + (y + 0.9 * s) + ' Q' + x + ' ' + (y - 0.9 * s) + ' ' + (x + 0.75 * s) + ' ' + (y + 0.9 * s) + ' Z', fill: fill }, g);
  }
  function hill(f) { return f <= 0 ? 0 : 1 / (1 + Math.pow(f / 2, -2)); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: 1 x 100 vs 100 x 1 =====
    var g1 = S.g[0];
    T(g1, 240, 110, '1人 × 100回', { 'font-size': 20, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g1, 690, 110, '100人 × 1回', { 'font-size': 20, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    person(g1, 240, 260, 60, C.b);
    S.rep1 = el('text', { x: 240, y: 380, 'font-size': 30, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' }, g1);
    S.ppl1 = [];
    for (var k = 0; k < 100; k++) {
      var g = el('g', {}, g1);
      person(g, 555 + (k % 10) * 30, 160 + Math.floor(k / 10) * 27, 7, C.b);
      S.ppl1.push(g);
    }
    S.eq1 = el('g', {}, g1);
    T(S.eq1, 480, 460, 'どちらもインプレッション = 100（MMM の入力は同じ）', { 'font-size': 18, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    TZ.note(g1, '模式図');

    // ===== scene 2: model structure =====
    var g2 = S.g[1];
    var boxes = [['週の平均フリークエンシー f', 40, C.b], ['Hill(f; K, S)', 280, C.b], ['× リーチ r', 470, C.b], ['Adstock（持ち越し）', 660, C.ink]];
    S.bx2 = boxes.map(function (b, i) {
      var g = el('g', {}, g2), w = i === 0 ? 200 : (i === 3 ? 200 : 150);
      el('rect', { x: b[1], y: 110, width: w, height: 60, rx: 10, fill: i === 3 ? C.panel : C.bsoft }, g);
      T(g, b[1] + w / 2, 147, b[0], { 'font-size': 15, 'font-weight': 600, fill: b[2], 'text-anchor': 'middle' });
      if (i < 3) T(g, b[1] + w + 20, 147, '→', { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
      return g;
    });
    // small hill curve
    var HX0 = 110, HX1 = 450, HY0 = 440, HY1 = 240;
    el('line', { x1: HX0, x2: HX1, y1: HY0, y2: HY0, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: HX0, x2: HX0, y1: HY0, y2: HY1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    var d = '';
    for (var i = 0; i <= 60; i++) { var f = i / 60 * 10; d += (i ? 'L' : 'M') + (HX0 + f / 10 * (HX1 - HX0)).toFixed(1) + ' ' + (HY0 - hill(f) * (HY0 - HY1)).toFixed(1); }
    S.cv2 = el('path', { d: d, fill: 'none', stroke: C.b, 'stroke-width': 4, 'stroke-dasharray': 800, 'stroke-dashoffset': 800 }, g2);
    T(g2, HX1, HY0 + 26, 'フリークエンシー f', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g2, HX0 + 6, HY1 - 16, 'Hill(f)：S 字で飽和', { 'font-size': 14, fill: C.muted });
    S.p2 = TZ.panel(g2, 540, 270, '', C.b, [['リーチには比例させる', 16, C.ink, 600], ['（非線形にすると識別しにくい）', 14, C.muted], null, ['地域ごとの係数 β_m,g は', 16], ['全体の β_m のまわりにばらつく', 16], null, ['パラメータ数は従来の MMM と同じ', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: tangent from origin =====
    var g3 = S.g[2];
    var X0 = 110, X1 = 560, Y0 = 440, Y1 = 130;
    S.fx3 = function (f) { return X0 + f / 8 * (X1 - X0); };
    S.fy3 = function (h) { return Y0 - h / 0.9 * (Y0 - Y1); };
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: X0, x2: X0, y1: Y0, y2: Y1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    [0, 2, 4, 6, 8].forEach(function (f) { T(g3, S.fx3(f), Y0 + 22, String(f), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }); });
    T(g3, X1, Y0 + 48, 'フリークエンシー f', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g3, X0 - 10, Y1 - 24, 'Hill(f; K = 2, S = 2)', { 'font-size': 15, fill: C.muted });
    var d3 = '';
    for (var j = 0; j <= 80; j++) { var f3 = j / 80 * 8; d3 += (j ? 'L' : 'M') + S.fx3(f3).toFixed(1) + ' ' + S.fy3(hill(f3)).toFixed(1); }
    el('path', { d: d3, fill: 'none', stroke: C.b, 'stroke-width': 4 }, g3);
    S.ln3 = el('line', { x1: X0, y1: Y0, x2: X0, y2: Y0, stroke: C.a, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, g3);
    S.dot3 = el('circle', { cx: X0, cy: Y0, r: 9, fill: C.a }, g3);
    S.f3 = el('text', { x: 640, y: 200, 'font-size': 26, 'font-weight': 650, fill: C.ink }, g3);
    S.r3 = el('text', { x: 640, y: 240, 'font-size': 17, fill: C.ink }, g3);
    S.p3 = TZ.panel(g3, 640, 300, '', C.b, [['f* = K(S − 1)^(1/S)', 20, C.b, 650], null, ['事後サンプルごとに計算し', 15], ['最適頻度の事後分布を得る', 15]]);
    TZ.note(g3, '模式図（傾き = Hill(f)/f ∝ ROAS）');

    // ===== scene 4: Table 2 =====
    var g4 = S.g[3];
    T(g4, 300, 70, '合成データでの R²（事後平均の予測）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.bars4 = TZ.pairs(g4, {
      x0: 300, x1: 780, v0: 0.95, v1: 1.0, y0: 110, rowH: 70, t0: 26.0, dt: 0.6,
      ticks: [0.95, 0.96, 0.97, 0.98, 0.99, 1.0], fmt: function (v) { return v.toFixed(2); },
      rows: [
        { label: '地域・学習', a: 0.9807, b: 0.9930, la: '0.981', lb: '0.993' },
        { label: '地域・検証', a: 0.9736, b: 0.9918, la: '0.974', lb: '0.992' },
        { label: '全国・学習', a: 0.9891, b: 0.9980, la: '0.989', lb: '0.998' },
        { label: '全国・検証', a: 0.9930, b: 0.9983, la: '0.993', lb: '0.998' }
      ]
    });
    T(g4, 300, 470, '■ GBHMMM（インプレッション）', { 'font-size': 15, fill: C.a });
    T(g4, 580, 470, '■ R&F MMM', { 'font-size': 15, fill: C.b });
    TZ.note(g4, '論文の表2より（横軸は 0.95 から）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['入力', 'リーチ × Hill(フリークエンシー)'], ['最適フリークエンシー', 'f* = K(S − 1)^(1/S)']],
      venue: 'GOOGLE TECHNICAL REPORT 2023', title: ['Bayesian Hierarchical Media Mix Model', 'Incorporating Reach and Frequency Data'], tsize: 28,
      sub: 'リーチとフリークエンシーのデータを取り込んだベイズ階層メディアミックスモデル',
      authors: ['Yingxiang Zhang, Mike Wurm, Alexander Wakim, Eddie Li, Ying Liu'], url: 'research.google/pubs'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var u = seg(t, 0.8, 4.2);
    S.rep1.textContent = '× ' + Math.round(u * 100);
    S.ppl1.forEach(function (g, k) { g.setAttribute('opacity', u * 100 > k ? 1 : 0); });
    S.eq1.setAttribute('opacity', seg(t, 4.6, 5.4));
    S.bx2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.6 + i * 0.7, 9.2 + i * 0.7)); });
    S.cv2.setAttribute('stroke-dashoffset', 800 * (1 - seg(t, 11.0, 12.6)));
    S.p2.setAttribute('opacity', seg(t, 12.8, 13.6));
    // scene 3: point slides along the curve from f = 6 to the tangent point f = 2
    var v = seg(t, 17.2, 22.0), f = 6 - 4 * v, h = 1 / (1 + Math.pow(f / 2, -2));
    var px = S.fx3(f), py = S.fy3(h), ext = 1.6;
    S.dot3.setAttribute('cx', px); S.dot3.setAttribute('cy', py);
    S.ln3.setAttribute('x2', 110 + (px - 110) * ext); S.ln3.setAttribute('y2', 440 + (py - 440) * ext);
    var on = seg(t, 16.6, 17.2);
    S.dot3.setAttribute('opacity', on); S.ln3.setAttribute('opacity', on);
    S.dot3.setAttribute('fill', v >= 1 ? C.b : C.a);
    S.f3.textContent = 'f = ' + f.toFixed(2);
    S.r3.textContent = 'Hill(f)/f = ' + (h / f).toFixed(3) + (v >= 1 ? '（最大）' : '');
    S.p3.setAttribute('opacity', seg(t, 22.2, 23.0));
    TZ.renderBars(S.bars4, t);
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
