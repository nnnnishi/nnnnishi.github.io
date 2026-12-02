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
// teaser-scenes.js — Zhang, Wurm, Wakim, Li, Liu, Bayesian Hierarchical Media Mix Model Incorporating Reach
// and Frequency Data (Google 2023). Unofficial explainer.
// Scenes 1-2 are schematics (labelled 模式図). Scene 3 draws Hill(f; K=2, S=2) (Media 1 of the paper's
// simulation, Table 1) and its tangent through the origin at f_opt = K(S-1)^(1/S) = 2 (Eq. 14).
// Scene 4 uses Table 2 (R^2). Colours: orange = impression-based model; blue = R&F model.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '同じ12回の<span class="A">インプレッション</span>でも、届いた人数と1人あたりの回数の組み合わせは違う。', en: '' },
    { ja: '<span class="B">フリークエンシーを Hill 関数に通してリーチを掛け</span>、アドストックで持ち越す。', en: '' },
    { ja: '最適なフリークエンシーは、原点を通る直線が Hill 曲線に接する点 K(S−1)^(1/S) である。', en: '' },
    { ja: 'シミュレーションでは、インプレッションのモデルより当てはまりがよく、ROAS の信用区間も狭かった。', en: '' },
    { ja: 'リーチとフリークエンシーを地域階層の MMM に入れ、フリークエンシーの最適化を加えた。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 680;

  function people(g, x, y, counts, col) {
    var out = [];
    counts.forEach(function (c, i) {
      var cx = x + i * 46;
      el('circle', { cx: cx, cy: y, r: 12, fill: col }, g);
      el('rect', { x: cx - 13, y: y + 15, width: 26, height: 24, rx: 8, fill: col }, g);
      T(g, cx, y + 64, '×' + c, { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    });
    return out;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 80, 100, 'キャンペーン A：リーチ 6 人、フリークエンシー 2', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.a1 = el('g', {}, g1); people(S.a1, 110, 140, [2, 2, 2, 2, 2, 2], C.b);
    T(g1, 80, 290, 'キャンペーン B：リーチ 2 人、フリークエンシー 6', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.b1 = el('g', {}, g1); people(S.b1, 110, 330, [6, 6], C.b);
    S.i1 = T(g1, 80, 470, 'インプレッションはどちらも 12 回', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    S.p1 = TZ.panel(g1, PX, 150, 'インプレッション', C.a, [['地域ごとの合計だけでは', 15], ['何度も見ることや', 15], ['回数で効果が変わることが', 15], ['見えない', 15]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: pipeline =====
    var g2 = S.g[1];
    function box(x, y, w, l1, l2, col) {
      var b = el('g', {}, g2);
      el('rect', { x: x, y: y, width: w, height: 70, rx: 10, fill: '#fff', stroke: col, 'stroke-width': 1.8 }, b);
      T(b, x + w / 2, y + 30, l1, { 'font-size': 16, 'font-weight': 600, fill: col, 'text-anchor': 'middle' });
      T(b, x + w / 2, y + 54, l2, { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      return b;
    }
    S.s2 = [box(55, 130, 170, 'フリークエンシー f', '1人あたりの回数', C.ink), box(260, 130, 130, 'Hill(f)', 'S 字', C.b),
            box(55, 260, 170, 'リーチ r', '線形のまま', C.ink), box(260, 260, 130, 'r × Hill(f)', '', C.b), box(430, 260, 150, 'アドストック', '持ち越し', C.b)];
    S.ar2 = el('g', {}, g2);
    [[225, 165, 260, 165], [325, 200, 325, 260], [225, 295, 260, 295], [390, 295, 430, 295]].forEach(function (a) {
      el('line', { x1: a[0], y1: a[1], x2: a[2], y2: a[3], stroke: C.muted, 'stroke-width': 2 }, S.ar2);
    });
    S.t2 = T(g2, 70, 420, '× 地域ごとの係数 β_g（地域の階層）', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    S.p2 = TZ.panel(g2, PX, 150, 'R&F の MMM', C.b, [['リーチに Hill をかけない', 15], ['（識別しにくくなる）', 15], null, ['1つのチャネルでも', 15, C.muted], ['データがあれば使える', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: tangent =====
    var g3 = S.g[2], ox = 110, oy = 430, w = 460, h = 300, fmax = 8;
    el('line', { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: ox, y1: oy, x2: ox, y2: oy - h, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, ox + w, oy + 28, 'フリークエンシー f', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g3, ox - 10, oy - h - 14, 'Hill(f)（K = 2、S = 2）', { 'font-size': 15, fill: C.muted });
    function hill(f) { return f <= 0 ? 0 : 1 / (1 + Math.pow(f / 2, -2)); }
    var p = []; for (var i = 0; i <= 80; i++) { var f = i / 80 * fmax; p.push((ox + f / fmax * w) + ' ' + (oy - hill(f) * h)); }
    S.c3 = el('path', { d: 'M' + p.join(' L'), fill: 'none', stroke: C.b, 'stroke-width': 3 }, g3);
    var slope = 0.25, fe = 4.4;
    S.l3 = el('line', { x1: ox, y1: oy, x2: ox + fe / fmax * w, y2: oy - slope * fe * h, stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, g3);
    S.pt3 = el('g', {}, g3);
    el('circle', { cx: ox + 2 / fmax * w, cy: oy - 0.5 * h, r: 7, fill: C.b }, S.pt3);
    el('line', { x1: ox + 2 / fmax * w, x2: ox + 2 / fmax * w, y1: oy, y2: oy - 0.5 * h, stroke: C.b, 'stroke-dasharray': '4 4' }, S.pt3);
    T(S.pt3, ox + 2 / fmax * w, oy + 28, 'f_opt = 2', { 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    T(S.pt3, ox + 2 / fmax * w + 20, oy - 0.5 * h + 30, '1回あたりの効果 Hill(f)/f が最大', { 'font-size': 14, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 150, '最適なフリークエンシー', C.b, [['f_opt = K(S−1)^(1/S)', 16], null, ['事後分布の標本ごとに', 15, C.muted], ['求め、広がりも示す', 15, C.muted]]);
    TZ.note(g3, '論文のシミュレーションのメディア1の値で計算');

    // ===== scene 4: R^2 cards =====
    var g4 = S.g[3];
    T(g4, 70, 80, '当てはまりの R²（テスト期間。論文の Table 2）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var rows = [['地域単位', '0.992', '0.974'], ['全国', '0.998', '0.993']];
    S.c4 = rows.map(function (r, i) {
      var g = el('g', {}, g4), y = 120 + i * 150;
      T(g, 80, y + 30, r[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      el('rect', { x: 80, y: y + 45, width: 250, height: 80, rx: 12, fill: C.bsoft }, g);
      T(g, 100, y + 75, 'リーチとフリークエンシー', { 'font-size': 14, fill: C.b });
      T(g, 100, y + 110, r[1], { 'font-size': 26, 'font-weight': 650, fill: C.b });
      el('rect', { x: 350, y: y + 45, width: 250, height: 80, rx: 12, fill: '#FCEBDF' }, g);
      T(g, 370, y + 75, 'インプレッション', { 'font-size': 14, fill: C.a });
      T(g, 370, y + 110, r[2], { 'font-size': 26, 'font-weight': 650, fill: C.a });
      return g;
    });
    S.p4 = TZ.panel(g4, PX + 10, 150, '信用区間も狭い', C.b, [['真の ROAS は', 15], ['90% 信用区間に入った', 15], null, ['実データでの評価は', 15, C.muted], ['ない', 15, C.muted]]);
    TZ.note(g4, '論文の表の値（小数第3位に丸めた）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['最適なフリークエンシー', 'K(S−1)^(1/S)'], ['入力', 'リーチ × Hill(フリークエンシー)']],
      venue: 'GOOGLE TECHNICAL REPORT 2023', title: ['Bayesian Hierarchical Media Mix Model', 'Incorporating Reach and Frequency Data'], tsize: 28,
      sub: 'リーチとフリークエンシーのデータを取り入れたベイズ階層 MMM', authors: ['Y. Zhang, M. Wurm, A. Wakim, E. Li, Y. Liu'], url: 'research.google/pubs/pub52624'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.a1.setAttribute('opacity', seg(t, 0.8, 1.5));
    S.b1.setAttribute('opacity', seg(t, 2.4, 3.1));
    S.i1.setAttribute('opacity', seg(t, 4.0, 4.6));
    S.p1.setAttribute('opacity', seg(t, 5.0, 5.8));
    S.s2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.6 + i * 0.5, 9.1 + i * 0.5)); });
    S.ar2.setAttribute('opacity', seg(t, 10.0, 11.0));
    S.t2.setAttribute('opacity', seg(t, 11.6, 12.2));
    S.p2.setAttribute('opacity', seg(t, 12.4, 13.2));
    S.c3.setAttribute('opacity', seg(t, 16.6, 17.4));
    S.l3.setAttribute('opacity', seg(t, 18.0, 18.8));
    S.pt3.setAttribute('opacity', seg(t, 19.2, 19.9));
    S.p3.setAttribute('opacity', seg(t, 20.2, 21.0));
    S.c4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.6 + i * 0.9, 25.2 + i * 0.9)); });
    S.p4.setAttribute('opacity', seg(t, 27.4, 28.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
