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
// teaser-scenes.js — Freeland, Weinberg, S-Shaped Response Functions: Implications for Decision Models
// (Stanford GSB WP 394, 1979). Unofficial explainer written from the abstract.
// All scenes are schematics (labelled 模式図); the abstract gives no numbers.
// Colours: orange = the convex part below the inflection point; blue = the inflection point and above.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'S 字の反応関数は、変曲点より下が<span class="A">凸</span>、上が凹になる。', en: '' },
    { ja: '変曲点より下の形だけが違う2つの曲線でも、最適な投入量はふつうほとんど変わらない。', en: '' },
    { ja: '制約のない問題とある問題、整数と連続の変数のどれでも、同じ傾向だった。', en: '' },
    { ja: 'だから推定の手間は<span class="B">変曲点の位置とその上の形</span>に注ぐべきだと論じる。', en: '' },
    { ja: 'S 字の反応のもとで、どこを正確に推定すべきかを示した早い研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 680, X0 = 100, X1 = 580, Y0 = 410, Y1 = 140, IP = 0.4;
  function px(u) { return X0 + u * (X1 - X0); }
  function py(v) { return Y0 - v * (Y0 - Y1); }
  function sA(u) { return 1 / (1 + Math.exp(-(u - IP) * 10)); }
  function sB(u) { return u < IP ? sA(IP) * Math.pow(u / IP, 3.2) : sA(u); }
  function path(fn, a, b) { var d = ''; for (var i = 0; i <= 80; i++) { var u = a + (b - a) * i / 80; d += (i ? 'L' : 'M') + px(u).toFixed(1) + ' ' + py(fn(u)).toFixed(1); } return d; }
  function axes(g, yl) {
    el('line', { x1: X0, x2: X1 + 10, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g);
    el('line', { x1: X0, x2: X0, y1: Y0, y2: Y1 - 20, stroke: C.ink, 'stroke-width': 1.5 }, g);
    T(g, X1 + 10, Y0 + 30, '投入（広告・営業）→', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g, X0 - 10, Y1 - 30, yl || '反応', { 'font-size': 15, fill: C.muted });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    var g1 = S.g[0];
    axes(g1);
    S.lo1 = el('path', { d: path(sA, 0, IP), fill: 'none', stroke: C.a, 'stroke-width': 4 }, g1);
    S.hi1 = el('path', { d: path(sA, IP, 1), fill: 'none', stroke: C.b, 'stroke-width': 4 }, g1);
    S.ip1 = el('g', {}, g1);
    el('circle', { cx: px(IP), cy: py(sA(IP)), r: 8, fill: C.ink }, S.ip1);
    T(S.ip1, px(IP) + 14, py(sA(IP)) + 24, '変曲点', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    T(S.ip1, px(0.18), py(0.2), '凸', { 'font-size': 18, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(S.ip1, px(0.75), py(0.8), '凹', { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 170, 'S 字の反応関数', C.ink, [['少ない投入では効きにくく、', 15], ['やがて飽和する', 15], null, ['最適化は非凸になる', 15, C.muted]]);
    TZ.note(g1, '模式図');

    var g2 = S.g[1];
    axes(g2);
    el('path', { d: path(sA, 0, IP), fill: 'none', stroke: C.a, 'stroke-width': 3 }, g2);
    S.alt2 = el('path', { d: path(sB, 0, IP), fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '6 5' }, g2);
    el('path', { d: path(sA, IP, 1), fill: 'none', stroke: C.b, 'stroke-width': 4 }, g2);
    S.opt2 = el('g', {}, g2);
    var uo = 0.62;
    el('line', { x1: px(uo), x2: px(uo), y1: Y0, y2: py(sA(uo)), stroke: C.b, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, S.opt2);
    el('circle', { cx: px(uo), cy: py(sA(uo)), r: 8, fill: C.b }, S.opt2);
    T(S.opt2, px(uo) + 12, py(sA(uo)) + 26, '最適な投入量', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(S.opt2, px(0.2), py(0.45), '下の形が違っても', { 'font-size': 15, fill: C.a, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, PX, 170, 'ほとんど同じ解', C.b, [['変曲点より下の形は', 15], ['最適解にふつう', 15], ['ほとんど影響しない', 15]]);
    TZ.note(g2, '模式図');

    var g3 = S.g[2];
    var cells = [['制約なし', '連続'], ['制約なし', '整数'], ['制約あり', '連続'], ['制約あり', '整数']];
    S.c3 = cells.map(function (c, i) {
      var g = el('g', {}, g3), x = 120 + (i % 2) * 240, y = 130 + Math.floor(i / 2) * 150;
      el('rect', { x: x, y: y, width: 210, height: 120, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, g);
      T(g, x + 105, y + 50, c[0] + '・' + c[1], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
      T(g, x + 105, y + 84, '下の部分はほぼ効かない', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      return g;
    });
    S.p3 = TZ.panel(g3, PX, 170, '調べた問題', C.b, [['制約の有無と', 15], ['変数の種類の組み合わせ', 15]]);
    TZ.note(g3, '模式図（問題の種類は要旨による）');

    var g4 = S.g[3];
    axes(g4);
    el('path', { d: path(sA, 0, IP), fill: 'none', stroke: C.gray, 'stroke-width': 3 }, g4);
    el('path', { d: path(sA, IP, 1), fill: 'none', stroke: C.b, 'stroke-width': 4 }, g4);
    S.band4 = el('rect', { x: px(IP) - 20, y: Y1 - 10, width: px(1) - px(IP) + 20, height: Y0 - Y1 + 10, fill: C.bsoft }, g4);
    g4.insertBefore(S.band4, g4.firstChild);
    S.t4 = T(g4, px(0.75), py(0.55), 'ここを正確に', { 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.p4 = TZ.panel(g4, PX, 170, 'モデル化の指針', C.b, [['変曲点の位置', 15, C.ink, 600], ['変曲点より上の形', 15, C.ink, 600], ['に手間を注ぐ', 15]]);
    TZ.note(g4, '模式図');

    TZ.title(S.g[4], {
      cards: [['変曲点より下', 'ほぼ効かない'], ['推定するなら', '変曲点とその上']],
      venue: 'STANFORD GSB WORKING PAPER 1979', title: ['S-Shaped Response Functions:', 'Implications for Decision Models'], tsize: 30,
      sub: 'S 字の反応関数：意思決定のモデルへの含意', authors: ['James R. Freeland, Charles B. Weinberg'], url: 'gsb.stanford.edu（Working Paper No. 394）'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.lo1.setAttribute('opacity', seg(t, 0.8, 1.6)); S.hi1.setAttribute('opacity', seg(t, 1.8, 2.6));
    S.ip1.setAttribute('opacity', seg(t, 2.8, 3.4)); S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    S.alt2.setAttribute('opacity', seg(t, 9.0, 9.8)); S.opt2.setAttribute('opacity', seg(t, 10.4, 11.2));
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));
    S.c3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.6 + i * 0.8, 17.2 + i * 0.8)); });
    S.p3.setAttribute('opacity', seg(t, 20.0, 20.8));
    S.band4.setAttribute('opacity', seg(t, 25.0, 25.8)); S.t4.setAttribute('opacity', seg(t, 25.6, 26.2));
    S.p4.setAttribute('opacity', seg(t, 27.0, 27.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
