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
// teaser-scenes.js — Kong, Shmakov, Yang, Do not Waste Money on Advertising Spend: Bid Recommendation via
// Concavity Changes (arXiv 2212.13923, 2022). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses the click-prediction MAPE of Table 2.
// Colours: orange = spending into the flat part of the click curve; blue = the inflection point of the S-curve.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'クリック数だけを最大にすると、<span class="A">曲線が平らになった所</span>まで広告費を出してしまう。', en: '' },
    { ja: '入札額とクリック数の記録はまばらで雑音が多く、点をつなぐだけでは曲線が乱れる。', en: '' },
    { ja: '<span class="B">提案法</span>は S 字の曲線を当てはめ、増え方が最大の変曲点を入札額として勧める。', en: '' },
    { ja: '135,409 件のキャンペーンで、S 字の当てはめはクリック数を最も正確に予測した。', en: '' },
    { ja: 'オンラインの A/B テストでは、クリックが 30.24%、ROI が 14.50% 増えた。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 680;
  var X0 = 100, X1 = 580, Y0 = 400, Y1 = 130;
  function f(u) { return 1 / (1 + Math.exp(-(u - 0.4) * 11)); }
  function df(u) { var v = f(u); return 11 * v * (1 - v); }
  function px(u) { return X0 + u * (X1 - X0); }
  function py(v) { return Y0 - v * (Y0 - Y1); }
  function path(fn, a, b) {
    var d = '';
    for (var i = 0; i <= 80; i++) { var u = a + (b - a) * i / 80; d += (i ? 'L' : 'M') + px(u).toFixed(1) + ' ' + py(fn(u)).toFixed(1); }
    return d;
  }
  function axes(g) {
    el('line', { x1: X0, x2: X1 + 10, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g);
    el('line', { x1: X0, x2: X0, y1: Y0, y2: Y1 - 20, stroke: C.ink, 'stroke-width': 1.5 }, g);
    T(g, X1 + 10, Y0 + 30, '費用（eCPM）→', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g, X0 - 10, Y1 - 30, 'クリック数', { 'font-size': 15, fill: C.muted });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: maximise clicks -> spend into the flat part =====
    var g1 = S.g[0];
    axes(g1);
    el('path', { d: path(f, 0, 1), fill: 'none', stroke: C.gray, 'stroke-width': 3 }, g1);
    S.flat1 = el('rect', { x: px(0.72), y: Y1 - 10, width: px(1) - px(0.72), height: Y0 - Y1 + 10, fill: '#FCEBDF', opacity: 0 }, g1);
    g1.insertBefore(S.flat1, g1.firstChild);
    S.dot1 = el('circle', { r: 9, fill: C.a }, g1);
    S.lab1 = T(g1, px(0.86), Y1 + 60, '費用を足しても', { 'font-size': 15, fill: C.a, 'text-anchor': 'middle' });
    S.lab1b = T(g1, px(0.86), Y1 + 82, 'ほとんど増えない', { 'font-size': 15, fill: C.a, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 150, 'クリック数の最大化', C.a, [['予算の範囲で', 15], ['クリック数が最大の', 15], ['入札額を選ぶ', 15], null, ['飽和した部分にも', 15, C.muted], ['費用を出す', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: sparse, noisy records =====
    var g2 = S.g[1];
    axes(g2);
    var R = H.rng(7), pts = [];
    [0.08, 0.17, 0.26, 0.31, 0.43, 0.5, 0.58, 0.69, 0.77, 0.9].forEach(function (u) {
      pts.push([u, Math.max(0.02, Math.min(1.02, f(u) + (R() - 0.5) * 0.5))]);
    });
    S.pts2 = pts.map(function (p) { return el('circle', { cx: px(p[0]), cy: py(p[1]), r: 6, fill: C.ink }, g2); });
    S.zig2 = el('path', { d: pts.map(function (p, i) { return (i ? 'L' : 'M') + px(p[0]) + ' ' + py(p[1]); }).join(''), fill: 'none', stroke: C.a, 'stroke-width': 2.5, 'stroke-dasharray': '6 5' }, g2);
    S.p2 = TZ.panel(g2, PX, 150, '過去の入札の記録', C.ink, [['入札額ごとの点は', 15], ['まばらで雑音が多い', 15], null, ['点をつなぐ（線形補間）', 15, C.a], ['と曲線が上下する', 15, C.a]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: fit S-curve, inflection point =====
    var g3 = S.g[2];
    axes(g3);
    pts.forEach(function (p) { el('circle', { cx: px(p[0]), cy: py(p[1]), r: 5, fill: C.gray }, g3); });
    S.fit3 = el('path', { d: path(f, 0, 1), fill: 'none', stroke: C.b, 'stroke-width': 3.5 }, g3);
    S.fitLen = 900;
    S.fit3.setAttribute('stroke-dasharray', S.fitLen);
    S.slope3 = el('path', { d: path(function (u) { return df(u) / df(0.4) * 0.55; }, 0, 1), fill: 'none', stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '4 5', opacity: 0.7 }, g3);
    S.ip3 = el('g', {}, g3);
    el('line', { x1: px(0.4), x2: px(0.4), y1: Y0, y2: Y1 - 10, stroke: C.b, 'stroke-width': 1.5, 'stroke-dasharray': '3 4' }, S.ip3);
    el('circle', { cx: px(0.4), cy: py(f(0.4)), r: 9, fill: C.b }, S.ip3);
    T(S.ip3, px(0.4) + 14, py(f(0.4)) + 26, '変曲点', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(S.ip3, px(0.36), py(0.64), '増え方 h′(x)（点線）', { 'font-size': 15, fill: C.b, 'text-anchor': 'end' });
    S.p3 = TZ.panel(g3, PX, 150, '凹凸の変わり目', C.b, [['ロジスティック曲線を', 15], ['最小二乗で当てはめ、', 15], ['h″(x) = 0 の点を目標に', 15], null, ['予算を超えるときは', 15, C.muted], ['二分探索で費用を下げる', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: click MAPE by method (Table 2) =====
    var g4 = S.g[3];
    T(g4, 70, 70, 'クリック数の予測誤差（MAPE、小さいほどよい。論文 Table 2）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var rows = [['最近傍', 0.2619], ['線形補間', 0.2378], ['べき関数', 0.2406], ['Michaelis–Menten', 0.2279], ['負の指数関数', 0.2028], ['S 字（提案）', 0.1303]];
    var bx0 = 260, bx1 = 600, vmax = 0.3;
    S.b4 = rows.map(function (r, i) {
      var y = 110 + i * 52, col = i === 5 ? C.b : C.gray, w = r[1] / vmax * (bx1 - bx0);
      T(g4, bx0 - 14, y + 25, r[0], { 'font-size': 15, fill: i === 5 ? C.b : C.ink, 'text-anchor': 'end', 'font-weight': i === 5 ? 650 : 400 });
      var rect = el('rect', { x: bx0, y: y + 6, width: 0, height: 28, rx: 4, fill: col }, g4);
      var lab = el('text', { x: bx0 + w + 8, y: y + 26, 'font-size': 15, 'font-weight': 600, fill: i === 5 ? C.b : C.ink }, g4);
      lab.textContent = r[1].toFixed(4);
      return { rect: rect, lab: lab, w: w, t0: 24.5 + i * 0.5 };
    });
    el('line', { x1: bx0, x2: bx0, y1: 105, y2: 425, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.p4 = TZ.panel(g4, PX + 20, 150, 'S 字がいちばん正確', C.b, [['135,409 件の', 15], ['キャンペーンで比較', 15], null, ['支出の予測も', 15, C.muted], ['MAPE 0.1269 で最小', 15, C.muted]]);
    TZ.note(g4, '論文の表の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['A/B テストのクリック数', '+30.24%'], ['A/B テストの ROI', '+14.50%']],
      venue: 'ARXIV 2022', title: ['Do not Waste Money on Advertising Spend:', 'Bid Recommendation via Concavity Changes'], tsize: 28,
      sub: '広告費を無駄にしない：凹凸の変わり目による入札額の推奨', authors: ['Deguang Kong, Konstantin Shmakov, Jian Yang'], url: 'arxiv.org/abs/2212.13923'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var u = 0.1 + 0.85 * seg(t, 0.8, 5.0);
    S.dot1.setAttribute('cx', px(u)); S.dot1.setAttribute('cy', py(f(u)));
    S.flat1.setAttribute('opacity', seg(t, 4.0, 4.8));
    S.lab1.setAttribute('opacity', seg(t, 4.4, 5.0)); S.lab1b.setAttribute('opacity', seg(t, 4.4, 5.0));
    S.p1.setAttribute('opacity', seg(t, 5.2, 6.0));
    S.pts2.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 8.6 + i * 0.25, 9.0 + i * 0.25)); });
    S.zig2.setAttribute('opacity', seg(t, 11.4, 12.2));
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.8));
    S.fit3.setAttribute('stroke-dashoffset', S.fitLen * (1 - seg(t, 16.6, 18.6)));
    S.slope3.setAttribute('opacity', 0.7 * seg(t, 18.8, 19.6));
    S.ip3.setAttribute('opacity', seg(t, 19.6, 20.4));
    S.p3.setAttribute('opacity', seg(t, 20.4, 21.2));
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
