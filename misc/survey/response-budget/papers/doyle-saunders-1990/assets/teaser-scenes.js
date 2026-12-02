// ---- shared helpers for the appointment-slot explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Doyle & Saunders, Multiproduct Advertising Budgeting (Marketing Science 1990).
// Unofficial explainer written from the abstract. Scenes 1-3 are schematics; scene 4 uses the abstract's
// "nearly 40 percent" profit increase at the same advertising budget (drawn as an index, approximately 140).
// Colours: orange = bottom-up budgeting; blue = model-based allocation with cross-product effects.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;
  var CAPTIONS = [
    { ja: '比べる相手は従来の<span class="A">ボトムアップの方法</span>で、一般には製品ごとに決めた予算を積み上げる決め方を指す。', en: '' },
    { ja: 'ある製品の広告はほかの製品の売上にも効く可能性が高い。積み上げではこの波及が勘定されないおそれがある。', en: '' },
    { ja: '<span class="B">対数線形のモデル</span>で波及を推定し、製品とメディアへの配分ルールを導く。', en: '' },
    { ja: '欧州の雑貨チェーンでは、同じ広告予算で利益が4割近く増えると推計された。', en: '' },
    { ja: '弾力性にもとづく配分を多製品に広げ、配分を変えるだけの効果を実データで示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  var PR = ['家庭用品', '玩具', '衣料', '文具'];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: bottom-up =====
    var g1 = S.g[0], hs = [70, 110, 50, 90];
    S.b1 = PR.map(function (p, i) {
      var y = 380, g = el('g', {}, g1), x = 110 + i * 120;
      el('rect', { x: x, y: y - hs[i], width: 70, height: hs[i], rx: 4, fill: C.a, 'fill-opacity': 0.85 }, g);
      T(g, x + 35, y + 26, p, { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
      T(g, x + 35, y - hs[i] - 10, '要求', { 'font-size': 14, 'text-anchor': 'middle', fill: C.a });
      return g;
    });
    el('line', { x1: 90, x2: 600, y1: 380, y2: 380, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    S.s1 = T(g1, 345, 160, '合計 ＝ 広告の予算', { 'font-size': 18, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 140, 'ボトムアップ', C.a, [['製品ごとに決めた', 15], ['予算を足し合わせる', 15], null, ['（一般的な意味。', 14, C.muted], ['解説者の補足）', 14, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: cross effects =====
    var g2 = S.g[1], pos = [[170, 170], [470, 170], [170, 380], [470, 380]];
    S.e2 = [];
    [[0, 1], [0, 2], [0, 3], [1, 3]].forEach(function (e, k) {
      var a = pos[e[0]], b = pos[e[1]];
      S.e2.push(el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': '7 6' }, g2));
    });
    pos.forEach(function (p, i) {
      el('rect', { x: p[0] - 70, y: p[1] - 28, width: 140, height: 56, rx: 12, fill: '#fff', stroke: i === 0 ? C.a : C.ink, 'stroke-width': i === 0 ? 3 : 1.6 }, g2);
      T(g2, p[0], p[1] + 6, PR[i], { 'font-size': 17, 'text-anchor': 'middle', fill: C.ink });
    });
    T(g2, 170, 125, '広告する製品', { 'font-size': 15, fill: C.a, 'text-anchor': 'middle', 'font-weight': 600 });
    S.p2 = TZ.panel(g2, PX, 140, '製品の間の波及', C.b, [['ある製品の広告が', 15], ['ほかの製品の売上にも', 15], ['効く可能性が高い', 15], null, ['積み上げでは', 15, C.muted], ['どの予算にも入らない', 15, C.muted]]);
    TZ.note(g2, '模式図（製品名は説明用）');

    // ===== scene 3: model =====
    var g3 = S.g[2];
    S.m3 = el('g', {}, g3);
    el('rect', { x: 70, y: 130, width: 560, height: 90, rx: 12, fill: C.bsoft }, S.m3);
    T(S.m3, 350, 186, 'ln 売上ᵢ ＝ α + Σⱼ βᵢⱼ ln 広告費ⱼ', { 'font-size': 22, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.a3 = el('g', {}, g3);
    T(S.a3, 350, 262, '↓ 推定した係数（弾力性と波及）から', { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' });
    el('rect', { x: 120, y: 290, width: 210, height: 64, rx: 12, fill: '#fff', stroke: C.b, 'stroke-width': 2 }, S.a3);
    T(S.a3, 225, 330, '製品への配分', { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    el('rect', { x: 370, y: 290, width: 210, height: 64, rx: 12, fill: '#fff', stroke: C.b, 'stroke-width': 2 }, S.a3);
    T(S.a3, 475, 330, 'メディアへの配分', { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.p3 = TZ.panel(g3, PX, 140, '対数線形のモデル', C.b, [['係数がそのまま', 15], ['弾力性になる', 15]]);
    TZ.note(g3, '模式図（式は一般形の例）');

    // ===== scene 4: result =====
    var g4 = S.g[3];
    T(g4, 70, 70, '同じ広告予算のもとでの利益（ボトムアップ ＝ 100 としたとき）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.bars = TZ.pairs(g4, { x0: 270, x1: 600, v0: 0, v1: 150, y0: 140, rowH: 90, t0: 24.8, dt: 0.9, ticks: [0, 50, 100, 150],
      rows: [{ label: 'ボトムアップ', a: 100, la: '100' }, { label: 'この論文の方法', b: 140, lb: '約 140' }] });
    S.p4 = TZ.panel(g4, PX, 140, '4 割近い増加', C.b, [['総額は変えず、', 15], ['配分だけを変える', 15], null, ['欧州の大型の', 15, C.muted], ['雑貨チェーンでの推計', 15, C.muted]]);
    TZ.note(g4, '要旨の「nearly 40 percent」から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['同じ予算での利益', '4 割近く増'], ['配分の対象', '製品とメディア']],
      venue: 'MARKETING SCIENCE 1990', title: ['Multiproduct Advertising Budgeting'],
      sub: '多製品の広告予算の決め方', authors: ['P. Doyle, J. Saunders'], url: 'doi.org/10.1287/mksc.9.2.97'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.b1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.8 + i * 0.6, 1.3 + i * 0.6)); });
    S.s1.setAttribute('opacity', seg(t, 3.8, 4.4));
    S.p1.setAttribute('opacity', seg(t, 4.8, 5.6));
    S.e2.forEach(function (e, i) { e.setAttribute('opacity', seg(t, 9.0 + i * 0.6, 9.5 + i * 0.6)); });
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));
    S.m3.setAttribute('opacity', seg(t, 16.8, 17.6));
    S.a3.setAttribute('opacity', seg(t, 18.6, 19.4));
    S.p3.setAttribute('opacity', seg(t, 20.0, 20.8));
    TZ.renderBars(S.bars, t);
    S.p4.setAttribute('opacity', seg(t, 27.4, 28.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
