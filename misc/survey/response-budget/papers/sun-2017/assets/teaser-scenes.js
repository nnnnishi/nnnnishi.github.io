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
// teaser-scenes.js — Sun, Wang, Jin, Chan, Koehler, Geo-level Bayesian Hierarchical Media Mix Modeling
// (Google 2017). Unofficial explainer. Scenes 1-2 are schematics (labelled 模式図). Scene 3 uses the relative
// bias of ROAS stated in the text (Simulations I-III). Scene 4 uses the observation counts of the auto data.
// Colours: orange = national-level model; blue = geo-level hierarchical model.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">全国のデータ</span>だけでは観測が少なく、支出の変動も少ない。', en: '' },
    { ja: '<span class="B">地域の階層モデル</span>は係数を地域ごとに変え、持ち越しと反応の形は共有する。', en: '' },
    { ja: 'シミュレーションでは、全国のモデルの ROAS は大きく偏り、地域のモデルはほぼ偏らなかった。', en: '' },
    { ja: '自動車の12ブランドのデータでは観測が 288 から 5,184 に増え、信用区間がかなり狭くなった。', en: '' },
    { ja: '地域の支出の独立な変動が要る。全国の支出を割り振って補うと推定は悪くなる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 680;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: one national series =====
    var g1 = S.g[0];
    T(g1, 80, 110, '全国の支出（1本の時系列）', { 'font-size': 15, fill: C.a });
    var p = []; for (var i = 0; i <= 52; i++) { var u = i / 52; p.push((90 + u * 480) + ' ' + (260 - 70 * (0.5 + 0.5 * Math.sin(u * 12)))); }
    S.n1 = el('path', { d: 'M' + p.join(' L'), fill: 'none', stroke: C.a, 'stroke-width': 3 }, g1);
    T(g1, 80, 330, '基礎の需要（季節）', { 'font-size': 15, fill: C.muted });
    var q = []; for (var j = 0; j <= 52; j++) { var v = j / 52; q.push((90 + v * 480) + ' ' + (460 - 70 * (0.5 + 0.5 * Math.sin(v * 12 - 0.2)))); }
    S.d1 = el('path', { d: 'M' + q.join(' L'), fill: 'none', stroke: C.muted, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }, g1);
    S.p1 = TZ.panel(g1, PX, 150, '全国のモデル', C.a, [['観測が少ない', 15], ['支出が需要と一緒に動く', 15], null, ['支出の効果と需要を', 15, C.muted], ['見分けにくい', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: geo hierarchy =====
    var g2 = S.g[1];
    S.top2 = el('g', {}, g2);
    el('rect', { x: 230, y: 90, width: 220, height: 56, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, S.top2);
    T(S.top2, 340, 125, '全体の平均 β_m', { 'font-size': 16, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    S.geo2 = [0, 1, 2, 3, 4].map(function (k) {
      var g = el('g', {}, g2), x = 90 + k * 105;
      el('line', { x1: 340, y1: 146, x2: x + 45, y2: 240, stroke: C.b, 'stroke-width': 1.5 }, g);
      el('rect', { x: x, y: 240, width: 90, height: 50, rx: 8, fill: '#fff', stroke: C.b, 'stroke-width': 1.5 }, g);
      T(g, x + 45, 271, '地域' + (k + 1) + ' β_g', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
      var pp = []; for (var i = 0; i <= 20; i++) { var u = i / 20; pp.push((x + 5 + u * 80) + ' ' + (360 - 35 * (0.5 + 0.5 * Math.sin(u * 7 + k * 1.3)))); }
      el('path', { d: 'M' + pp.join(' L'), fill: 'none', stroke: C.b, 'stroke-width': 2 }, g);
      return g;
    });
    S.sh2 = T(g2, 90, 430, '共有：残存率 α_m、Hill の K_m と S_m', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.p2 = TZ.panel(g2, PX, 150, '地域の階層モデル', C.b, [['β_g ~ N(β_m, η_m²)', 15], ['1人あたりに調整', 15], null, ['地域ごとの支出の', 15, C.muted], ['独立な変動を使う', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: relative bias of ROAS =====
    var g3 = S.g[2];
    T(g3, 70, 70, 'ROAS の相対的な偏り（%。論文の本文の値）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.b3 = TZ.pairs(g3, { x0: 250, x1: 600, v0: 0, v1: 400, y0: 130, rowH: 100, t0: 17, dt: 0.9, ticks: [0, 100, 200, 300, 400],
      rows: [{ label: 'I：支出が同じ', a: 132.62, b: 2.06, la: '132.62', lb: '2.06' }, { label: 'II：支出が違う', a: 356.7, b: 1.35, la: '356.7', lb: '1.35' }, { label: 'III：制御変数が不完全', a: 263.03, b: 140.06, la: '263.03', lb: '140.06' }] });
    S.p3 = TZ.panel(g3, PX + 10, 150, '偏りが減る', C.b, [['橙：全国のモデル', 15, C.a], ['青：地域の階層モデル', 15, C.b], null, ['III でも MSE は', 15, C.muted], ['約5分の1', 15, C.muted]]);
    TZ.note(g3, '論文の本文の値から作図');

    // ===== scene 4: observations =====
    var g4 = S.g[3];
    T(g4, 70, 80, '観測数（自動車12ブランド、月次の2年分）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.b4 = TZ.pairs(g4, { x0: 280, x1: 600, v0: 0, v1: 6000, y0: 140, rowH: 95, t0: 25, dt: 0.8, ticks: [0, 2000, 4000, 6000],
      rows: [{ label: '1ブランドの全国', a: 24, la: '24' }, { label: 'カテゴリの全国', a: 288, la: '288' }, { label: 'カテゴリの18地域', b: 5184, lb: '5,184' }] });
    S.p4 = TZ.panel(g4, PX + 10, 150, '信用区間が狭い', C.b, [['テレビ：約1か月後に', 15], ['ピーク', 15], ['検索：1〜2週で', 15], ['ピーク', 15]]);
    TZ.note(g4, '論文の本文の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['ROAS の偏り（シミュレーション II）', '356.7% → 1.35%'], ['地域のデータを補うと', '偏りが大きくなる']],
      venue: 'GOOGLE TECHNICAL REPORT 2017', title: ['Geo-level Bayesian Hierarchical', 'Media Mix Modeling'], tsize: 32,
      sub: '地域別のデータによるベイズ階層メディア・ミックス・モデリング', authors: ['Y. Sun, Y. Wang, Y. Jin, D. Chan, J. Koehler'], url: 'research.google/pubs/pub46000'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.n1.setAttribute('opacity', seg(t, 0.8, 1.6));
    S.d1.setAttribute('opacity', seg(t, 2.6, 3.4));
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    S.top2.setAttribute('opacity', seg(t, 8.6, 9.2));
    S.geo2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 9.4 + i * 0.4, 9.9 + i * 0.4)); });
    S.sh2.setAttribute('opacity', seg(t, 11.8, 12.4));
    S.p2.setAttribute('opacity', seg(t, 12.6, 13.4));
    TZ.renderBars(S.b3, t);
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.4));
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
