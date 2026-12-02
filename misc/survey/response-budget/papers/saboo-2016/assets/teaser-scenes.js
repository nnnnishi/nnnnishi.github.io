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
// teaser-scenes.js — Saboo, Kumar & Park, Using Big Data to Model Time-Varying Effects for Marketing Resource
// (Re)Allocation (MIS Quarterly 2016). Unofficial explainer written from the abstract.
// Scenes 1–3 are schematics (labelled 模式図). Scene 4 uses only the abstract's "over 17 percent" figure.
// Colours: orange = constant-effect model and the misallocation it causes; blue = time-varying effect model (TVEM).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">効き目を一定とおくモデル</span>は、ダイレクトメールの効果を一つの数で表す。', en: '' },
    { ja: '<span class="B">時変効果モデル</span>は効果を顧客のライフサイクルに沿った関数として推定する。', en: '' },
    { ja: '連絡を受ける顧客は無作為ではなく、送る数も反応と無関係とは限らない。その偏りを補正する。', en: '' },
    { ja: '25 万人を超える顧客のデータで、配り直せば売上を 17% を超えて増やせると見積もった。', en: '' },
    { ja: '時間変化を無視すると、マーケティングの支出を大きく誤配分するおそれがある。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 670;
  var X0 = 110, X1 = 580, Y0 = 430, YH = 290;
  function sx(t) { return X0 + t * (X1 - X0); }
  function sy(v) { return Y0 - v * YH; }
  function beta(t) { return 0.2 + 0.7 * Math.exp(-Math.pow((t - 0.3) / 0.22, 2)) + 0.12 * t; }
  function axes(g) {
    el('line', { x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g);
    el('line', { x1: X0, y1: Y0, x2: X0, y2: Y0 - YH - 10, stroke: C.ink, 'stroke-width': 1.5 }, g);
    T(g, X1, Y0 + 28, '顧客のライフサイクル（関係の段階）→', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g, X0 + 8, Y0 - YH - 16, 'ダイレクトメールの効果', { 'font-size': 15, fill: C.muted });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    var mean = 0; for (var k = 0; k <= 100; k++) mean += beta(k / 100) / 101;
    var bd = ''; for (var j = 0; j <= 60; j++) { var t = j / 60; bd += (j ? 'L' : 'M') + sx(t).toFixed(1) + ',' + sy(beta(t)).toFixed(1); }

    // ===== scene 1: constant effect =====
    var g1 = S.g[0];
    axes(g1);
    S.flat1 = el('line', { x1: X0, x2: X0, y1: sy(mean), y2: sy(mean), stroke: C.a, 'stroke-width': 3 }, g1);
    S.fl1 = T(g1, X1 - 4, sy(mean) - 12, '一定の係数 β', { 'font-size': 15, fill: C.a, 'text-anchor': 'end', 'font-weight': 650 });
    S.p1 = TZ.panel(g1, PX, 140, '効き目は一定', C.a, [['いつ送っても', 15], ['効果は同じとみなす', 15], null, ['効く時期と効かない時期を', 15, C.muted], ['区別できない', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: time-varying =====
    var g2 = S.g[1];
    axes(g2);
    el('line', { x1: X0, x2: X1, y1: sy(mean), y2: sy(mean), stroke: C.a, 'stroke-width': 2, 'stroke-opacity': 0.5, 'stroke-dasharray': '6 4' }, g2);
    S.tv = el('path', { d: bd, fill: 'none', stroke: C.b, 'stroke-width': 3.2, 'stroke-dasharray': 900, 'stroke-dashoffset': 900 }, g2);
    S.tvl = T(g2, sx(0.3), sy(beta(0.3)) - 14, 'β(t)', { 'font-size': 16, fill: C.b, 'text-anchor': 'middle', 'font-weight': 650 });
    S.p2 = TZ.panel(g2, PX, 140, '時変効果モデル（TVEM）', C.b, [['効果を t の関数として推定', 15], null, ['ダイレクトメール', 15], ['取引の特徴（クーポン、返品、', 15], ['クロスバイ）、人口統計', 15]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: self-selection and endogeneity =====
    var g3 = S.g[2];
    var rnd = H.rng(3);
    S.dots = [];
    for (var i = 0; i < 60; i++) {
      var x = 120 + (i % 12) * 38, y = 150 + Math.floor(i / 12) * 52, act = rnd();
      var recv = act > 0.45;
      S.dots.push({ c: el('circle', { cx: x, cy: y, r: 11, fill: C.ink, 'fill-opacity': 0.25 }, g3), recv: recv, act: act });
    }
    T(g3, 120, 440, '顧客（色が濃いほど、もともと買う傾向が強い）', { 'font-size': 15, fill: C.muted });
    S.ring = S.dots.map(function (d) { return el('circle', { cx: d.c.getAttribute('cx'), cy: d.c.getAttribute('cy'), r: 15, fill: 'none', stroke: C.a, 'stroke-width': 2.4, opacity: 0 }, g3); });
    S.q3 = T(g3, 120, 478, '橙の輪 = 連絡を受けた顧客（無作為ではない）', { 'font-size': 15, fill: C.a, 'font-weight': 600 });
    S.p3 = TZ.panel(g3, PX, 140, '補正する二つの偏り', C.b, [['自己選択', 15, C.ink, 600], ['連絡を受けるかを顧客が選ぶ', 15], null, ['内生性', 15, C.ink, 600], ['送る数が反応と', 15], ['無関係とは限らない', 15]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: +17% =====
    var g4 = S.g[3];
    T(g4, 70, 90, '配り直しによる売上（要旨の値）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    var BX = 210, SC = 3.0;
    S.r4 = [['比べた配分', 100, C.a, '基準'], ['TVEM で配り直し', 117, C.b, '+17% 超']].map(function (r, i) {
      var y = 170 + i * 110;
      T(g4, BX - 14, y + 34, r[0], { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: BX, y: y + 10, width: 0, height: 44, rx: 4, fill: r[2] }, g4);
      var lab = el('text', { x: BX + r[1] * SC + 10, y: y + 40, 'font-size': 17, 'font-weight': 650, fill: r[2] }, g4);
      lab.textContent = r[3];
      return { r: rect, lab: lab, w: r[1] * SC, t0: 24.8 + i * 1.0 };
    });
    T(g4, 70, 430, 'Fortune 500 の小売企業、25 万人を超える顧客', { 'font-size': 15, fill: C.muted });
    T(g4, 70, 456, '棒の長さは 100 と 117 の模式（17% は下限）', { 'font-size': 14, fill: C.muted });
    S.p4 = TZ.panel(g4, PX, 140, '無視すると', C.a, [['時間変化を無視すると', 15], ['支出を大きく', 15], ['誤配分するおそれがある', 15]]);
    TZ.note(g4, '要旨の値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['データ', '25 万人を超える顧客'], ['配り直しで', '売上 +17% 超']],
      venue: 'MIS QUARTERLY 2016', title: ['Using Big Data to Model Time-Varying Effects', 'for Marketing Resource (Re)Allocation'], tsize: 27,
      sub: 'ビッグデータで時変の効果をモデル化し、マーケティング資源を配り直す', authors: ['A. R. Saboo, V. Kumar, I. Park'], url: 'aisel.aisnet.org/misq/vol40/iss4/8'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.flat1.setAttribute('x2', X0 + (X1 - X0) * seg(t, 1.0, 3.0));
    S.fl1.setAttribute('opacity', seg(t, 2.8, 3.4));
    S.p1.setAttribute('opacity', seg(t, 3.4, 4.2));
    S.tv.setAttribute('stroke-dashoffset', 900 * (1 - seg(t, 8.8, 11.4)));
    S.tvl.setAttribute('opacity', seg(t, 10.0, 10.6));
    S.p2.setAttribute('opacity', seg(t, 11.0, 11.8));
    var k = seg(t, 17.0, 18.2);
    S.dots.forEach(function (d, i) {
      d.c.setAttribute('fill-opacity', (1 - k) * 0.25 + k * (0.12 + 0.88 * d.act));
      S.ring[i].setAttribute('opacity', d.recv ? seg(t, 19.0 + (i % 12) * 0.05, 19.5 + (i % 12) * 0.05) : 0);
    });
    S.q3.setAttribute('opacity', seg(t, 19.6, 20.2));
    S.p3.setAttribute('opacity', seg(t, 20.4, 21.2));
    S.r4.forEach(function (b) { b.r.setAttribute('width', b.w * seg(t, b.t0, b.t0 + 0.8)); b.lab.setAttribute('opacity', seg(t, b.t0 + 0.6, b.t0 + 1.0)); });
    S.p4.setAttribute('opacity', seg(t, 27.4, 28.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
