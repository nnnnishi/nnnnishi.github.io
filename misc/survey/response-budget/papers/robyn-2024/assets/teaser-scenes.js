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
// teaser-scenes.js — Runge, Skokan, Zhou, Pauwels, Packaging Up Media Mix Modeling: An Introduction to Robyn's
// Open-Source Approach (arXiv 2403.14674v3). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 lists numbers the case studies report in the text.
// Colours: orange = biases Robyn guards against; blue = Robyn's remedies.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'メディアの支出をアドストックと Hill の飽和に通し、リッジ回帰で売上に結ぶ。', en: '' },
    { ja: '3つの誤差でパレート最適なモデルを集め、<span class="A">望む結論に合うモデルを選ぶ偏り</span>を抑える。', en: '' },
    { ja: '<span class="B">モデルを選んでから</span>、チャネルごとの上下限のもとで反応を最大にする予算を求める。', en: '' },
    { ja: '6つの事例では、予算の付け替えによる売上や効率の改善が報告されている。', en: '' },
    { ja: 'オープンソースの MMM の設計と使い方を、限界とあわせて説明した論文。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 690;

  function box(g, x, y, w, h, l1, l2, col) {
    var b = el('g', {}, g);
    el('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: '#fff', stroke: col || C.ink, 'stroke-width': 1.8 }, b);
    T(b, x + w / 2, y + (l2 ? h / 2 - 4 : h / 2 + 6), l1, { 'font-size': 16, 'font-weight': 600, fill: col || C.ink, 'text-anchor': 'middle' });
    if (l2) T(b, x + w / 2, y + h / 2 + 20, l2, { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    return b;
  }
  function arrow(g, x1, y1, x2, y2) {
    var a = el('g', {}, g);
    el('line', { x1: x1, y1: y1, x2: x2 - 8, y2: y2, stroke: C.muted, 'stroke-width': 2 }, a);
    el('path', { d: 'M' + x2 + ' ' + y2 + ' l-10 -6 l0 12 z', fill: C.muted }, a);
    return a;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: pipeline =====
    var g1 = S.g[0];
    S.s1 = [
      box(g1, 70, 200, 120, 70, '支出', 'メディアごと'),
      arrow(g1, 190, 235, 220, 235),
      box(g1, 220, 200, 130, 70, 'アドストック', '幾何 / Weibull'),
      arrow(g1, 350, 235, 380, 235),
      box(g1, 380, 200, 110, 70, '飽和', 'Hill'),
      arrow(g1, 490, 235, 520, 235),
      box(g1, 520, 200, 120, 70, 'リッジ回帰', '→ 売上')
    ];
    S.pr1 = box(g1, 380, 330, 260, 60, 'Prophet', 'トレンド・季節性・祝日');
    S.pa1 = arrow(g1, 580, 330, 580, 278);
    S.p1 = TZ.panel(g1, PX + 10, 150, 'リッジ回帰', C.ink, [['相関の強い変数の', 15], ['係数を縮める', 15], null, ['LASSO と違い', 15, C.muted], ['メディアを落とさない', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: Pareto set =====
    var g2 = S.g[1], ox = 110, oy = 430, w = 440, h = 290;
    el('line', { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: ox, y1: oy, x2: ox, y2: oy - h, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, ox + w, oy + 28, 'NRMSE（当てはまりの誤差）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g2, ox - 10, oy - h - 14, 'DECOMP.RSSD（ビジネスの誤差）', { 'font-size': 15, fill: C.muted });
    var R = H.rng(7), pts = [];
    for (var i = 0; i < 70; i++) { var u = 0.08 + R() * 0.85, v = 0.08 + R() * 0.85; if (u + v > 0.55 && u * v > 0.06) pts.push([u, v]); }
    S.d2 = el('g', {}, g2);
    pts.forEach(function (p) { el('circle', { cx: ox + p[0] * w, cy: oy - p[1] * h, r: 5, fill: C.gray }, S.d2); });
    S.f2 = el('g', {}, g2);
    var front = [[0.1, 0.7], [0.16, 0.45], [0.25, 0.3], [0.38, 0.2], [0.55, 0.13], [0.75, 0.1]];
    el('path', { d: 'M' + front.map(function (p) { return (ox + p[0] * w) + ' ' + (oy - p[1] * h); }).join(' L'), fill: 'none', stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, S.f2);
    front.forEach(function (p) { el('circle', { cx: ox + p[0] * w, cy: oy - p[1] * h, r: 7, fill: C.b }, S.f2); });
    T(S.f2, ox + 0.3 * w, oy - 0.3 * h - 14, 'パレート最適なモデル', { 'font-size': 15, fill: C.b });
    S.p2 = TZ.panel(g2, PX, 140, '3つの誤差', C.b, [['NRMSE', 15], ['DECOMP.RSSD', 15], ['MAPE.LIFT（実験との差）', 15], null, ['効果の割合が支出から', 15, C.a], ['かけ離れたモデルを避ける', 15, C.a]]);
    TZ.note(g2, '模式図（2つの誤差だけを描いた）');

    // ===== scene 3: allocator with bounds =====
    var g3 = S.g[2];
    T(g3, 80, 100, '選んだ1つのモデルの上で配分（max_response）', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    var ch = [['TV', 1.0, 0.75], ['検索', 1.0, 1.2], ['SNS', 1.0, 1.4], ['動画', 1.0, 0.9]];
    S.b3 = ch.map(function (c, i) {
      var y = 150 + i * 75, sx = 200, sc = 220;
      var g = el('g', {}, g3);
      T(g, sx - 14, y + 30, c[0], { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
      el('rect', { x: sx + 0.7 * sc, y: y + 4, width: (i === 0 ? 0.5 : 0.8) * sc, height: 40, rx: 6, fill: C.bsoft }, g);
      el('rect', { x: sx, y: y + 10, width: sc, height: 12, rx: 3, fill: C.gray }, g);
      var nb = el('rect', { x: sx, y: y + 26, width: c[2] * sc, height: 12, rx: 3, fill: C.b }, g);
      return { g: g, nb: nb, w: c[2] * sc };
    });
    T(g3, 200, 455, '灰：今の支出　青：配分　薄い青：上下限（0.7 倍〜1.2/1.5 倍）', { 'font-size': 14, fill: C.muted });
    S.p3 = TZ.panel(g3, PX, 150, '選んでから配る', C.b, [['モデルを選ぶまで', 15], ['配分の機能は動かない', 15], null, ['AUGLAG と SLSQP', 15, C.muted], ['（nloptr）で解く', 15, C.muted]]);
    TZ.note(g3, '模式図（上下限の値は論文の手順の例）');

    // ===== scene 4: case studies =====
    var g4 = S.g[3];
    var cases = [['Talisa（宝飾）', '支出を増やさずに北米の売上 +17%'], ['UniPegaso（オンライン大学）', '見込み客 +21%、CPA −18〜32%'], ['YOTTA by Publicis', 'マーケティングの効率 +10.3%'], ['Lemonade（保険）', '予算の5%ずつを付け替え'], ['Glint（貴金属）', '主な要因の広告の予算を +30%'], ['Bark（犬の用品）', '社内の MMM を3か月で構築']];
    S.c4 = cases.map(function (c, i) {
      var g = el('g', {}, g4), x = 70 + (i % 2) * 300, y = 90 + Math.floor(i / 2) * 120;
      el('rect', { x: x, y: y, width: 280, height: 96, rx: 12, fill: i < 3 ? C.bsoft : C.panel }, g);
      T(g, x + 16, y + 34, c[0], { 'font-size': 16, 'font-weight': 650, fill: i < 3 ? C.b : C.ink });
      T(g, x + 16, y + 68, c[1], { 'font-size': 15, fill: C.ink });
      return g;
    });
    S.p4 = TZ.panel(g4, PX + 20, 150, '各社の報告', C.ink, [['対照のある', 15], ['比較ではない', 15]]);
    TZ.note(g4, '論文の本文の値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['モデル選択', '3つの誤差のパレート最適'], ['予算配分', 'チャネルごとの上下限']],
      venue: 'ARXIV 2024', title: ['Packaging Up Media Mix Modeling: An', "Introduction to Robyn's Open-Source Approach"], tsize: 28,
      sub: 'メディア・ミックス・モデリングをパッケージにする', authors: ['J. Runge, I. Skokan, G. Zhou, K. Pauwels'], url: 'arxiv.org/abs/2403.14674'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.6 + i * 0.45, 1.1 + i * 0.45)); });
    S.pr1.setAttribute('opacity', seg(t, 4.2, 4.8)); S.pa1.setAttribute('opacity', seg(t, 4.2, 4.8));
    S.p1.setAttribute('opacity', seg(t, 5.2, 6.0));
    S.d2.setAttribute('opacity', seg(t, 8.8, 9.8));
    S.f2.setAttribute('opacity', seg(t, 10.6, 11.6));
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.8));
    S.b3.forEach(function (b, i) { b.g.setAttribute('opacity', seg(t, 16.6 + i * 0.4, 17.1 + i * 0.4)); b.nb.setAttribute('width', b.w * seg(t, 18.6, 20.0)); });
    S.p3.setAttribute('opacity', seg(t, 20.4, 21.2));
    S.c4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.6 + i * 0.5, 25.2 + i * 0.5)); });
    S.p4.setAttribute('opacity', seg(t, 28.2, 29.0));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
