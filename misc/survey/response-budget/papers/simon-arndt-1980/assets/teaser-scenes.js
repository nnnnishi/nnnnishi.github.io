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
// teaser-scenes.js — Simon, Arndt, The Shape of the Advertising Response Function (J. Advertising Research
// 1980). Unofficial explainer written from citing papers. All scenes are schematics (labelled 模式図).
// Colours: orange = S-shaped (threshold) response; blue = diminishing marginal returns.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '広告への反応は <span class="A">S 字</span>か、最初から効き方が小さくなる<span class="B">収穫逓減</span>か。', en: '' },
    { ja: 'Simon と Arndt は、広告と売上の関係を調べた 100 を超える研究をレビューした。', en: '' },
    { ja: '結論は、売上と広告の関係は限界的な効果が逓減する形だというものだった。', en: '' },
    { ja: '後の研究は反応の研究の多くが成熟したカテゴリを扱ってきたと指摘し、この論文を引いた。', en: '' },
    { ja: '推定した S 字が本当に S 字なのかを疑うときの出発点になるレビュー。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 680, X0 = 100, X1 = 580, Y0 = 410, Y1 = 140;
  function px(u) { return X0 + u * (X1 - X0); }
  function py(v) { return Y0 - v * (Y0 - Y1); }
  function sS(u) { return 1 / (1 + Math.exp(-(u - 0.45) * 10)); }
  function dr(u) { return 1 - Math.exp(-u * 3.2); }
  function path(fn) { var d = ''; for (var i = 0; i <= 80; i++) { var u = i / 80; d += (i ? 'L' : 'M') + px(u).toFixed(1) + ' ' + py(fn(u)).toFixed(1); } return d; }
  function axes(g) {
    el('line', { x1: X0, x2: X1 + 10, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g);
    el('line', { x1: X0, x2: X0, y1: Y0, y2: Y1 - 20, stroke: C.ink, 'stroke-width': 1.5 }, g);
    T(g, X1 + 10, Y0 + 30, '広告 →', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g, X0 - 10, Y1 - 30, '売上', { 'font-size': 15, fill: C.muted });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    var g1 = S.g[0];
    axes(g1);
    S.s1 = el('path', { d: path(sS), fill: 'none', stroke: C.a, 'stroke-width': 4 }, g1);
    S.d1 = el('path', { d: path(dr), fill: 'none', stroke: C.b, 'stroke-width': 4 }, g1);
    S.ls = T(g1, px(0.62), py(sS(0.62)) + 34, 'S 字', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    S.ld = T(g1, px(0.22), py(dr(0.22)) - 16, '収穫逓減', { 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'end' });
    S.p1 = TZ.panel(g1, PX, 170, '2つの形', C.ink, [['S 字：少ない出稿では', 15, C.a], ['ほとんど効かない', 15, C.a], null, ['収穫逓減：最初から効き、', 15, C.b], ['しだいに効きが小さくなる', 15, C.b]]);
    TZ.note(g1, '模式図');

    var g2 = S.g[1];
    S.doc2 = [];
    for (var i = 0; i < 40; i++) {
      var x = 90 + (i % 10) * 52, y = 120 + Math.floor(i / 10) * 72;
      S.doc2.push(el('rect', { x: x, y: y, width: 38, height: 52, rx: 4, fill: '#fff', stroke: C.gray, 'stroke-width': 1.6 }, g2));
    }
    T(g2, 330, 440, '（図の数は実際の件数ではない）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, PX, 170, 'レビュー', C.ink, [['100 を超える', 18, C.ink, 650], ['実証研究を集めた', 15]]);
    TZ.note(g2, '模式図');

    var g3 = S.g[2];
    axes(g3);
    S.many3 = [];
    var R = H.rng(3);
    for (var k = 0; k < 7; k++) {
      var a = 2.2 + R() * 2.5, sc = 0.6 + R() * 0.35;
      S.many3.push(el('path', { d: path(function (u) { return sc * (1 - Math.exp(-u * a)); }), fill: 'none', stroke: C.b, 'stroke-width': 2, opacity: 0 }, g3));
    }
    S.p3 = TZ.panel(g3, PX, 170, '結論', C.b, [['限界的な効果が', 15], ['逓減する形', 15], null, ['S 字を支持する', 15, C.muted], ['証拠は乏しい', 15, C.muted]]);
    TZ.note(g3, '模式図');

    var g4 = S.g[3];
    var cats = [['頻繁に買われる成熟したカテゴリ', '研究の多くが対象', C.muted], ['成長期の耐久財（SUV・ミニバン）', 'Vakratsas らは閾値を発見', C.a], ['成熟した液体洗剤', 'Vakratsas らでも閾値なし', C.b]];
    S.c4 = cats.map(function (c, i) {
      var g = el('g', {}, g4), y = 130 + i * 100;
      el('rect', { x: 80, y: y, width: 540, height: 74, rx: 12, fill: '#fff', stroke: c[2], 'stroke-width': 1.6 }, g);
      T(g, 104, y + 32, c[0], { 'font-size': 17, 'font-weight': 650, fill: c[2] });
      T(g, 104, y + 58, c[1], { 'font-size': 15, fill: C.ink });
      return g;
    });
    S.p4 = TZ.panel(g4, PX + 10, 170, 'カテゴリの偏り', C.ink, [['Vakratsas ら（2004）の', 15], ['指摘', 15]]);
    TZ.note(g4, '引用する論文の記述を並べた図');

    TZ.title(S.g[4], {
      cards: [['レビューした研究', '100 を超える'], ['結論', '収穫逓減']],
      venue: 'JOURNAL OF ADVERTISING RESEARCH 1980', title: ['The Shape of the', 'Advertising Response Function'], tsize: 32,
      sub: '広告の反応関数の形', authors: ['Julian L. Simon, Johan Arndt'], url: 'Journal of Advertising Research 20, 11–28'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.setAttribute('opacity', seg(t, 0.8, 1.6)); S.ls.setAttribute('opacity', seg(t, 1.2, 1.8));
    S.d1.setAttribute('opacity', seg(t, 2.4, 3.2)); S.ld.setAttribute('opacity', seg(t, 2.8, 3.4));
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    S.doc2.forEach(function (r, i) { r.setAttribute('opacity', seg(t, 8.4 + i * 0.06, 8.8 + i * 0.06)); });
    S.p2.setAttribute('opacity', seg(t, 11.4, 12.2));
    S.many3.forEach(function (p, i) { p.setAttribute('opacity', 0.8 * seg(t, 16.6 + i * 0.4, 17.0 + i * 0.4)); });
    S.p3.setAttribute('opacity', seg(t, 20.0, 20.8));
    S.c4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.6 + i * 1.0, 25.2 + i * 1.0)); });
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
