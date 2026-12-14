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
// teaser-scenes.js — Chen, Longfils & Remy, Trimmed Match Design for Randomized Paired Geo Experiments
// (arXiv:2105.07060v2). Unofficial explainer.
// All scenes are schematics with made-up geo sizes and curves (labelled 模式図). The numbers quoted in
// scene 4 (RMSE <= 1 needs n < 30, budget ratio <= 2% needs n >= 24, so n = 24) are from Section 5.2.
// Colours: orange = naive design (all geos / no sample splitting); blue = Trimmed Match Design.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '地域の売上は裾が重く、<span class="A">釣り合う相手のいない大きな地域</span>がペアの誤差を支配する。', en: '' },
    { ja: '<span class="B">疑似地域を足したマッチング</span>で、どの地域を除き、残りをどうペアにするかを同時に決める。', en: '' },
    { ja: 'ペア化と検出力の評価に<span class="B">事前データの別々の期間</span>を使う。同じ期間だと RMSE を過小評価する。', en: '' },
    { ja: 'ペアの数ごとの RMSE と予算の比を並べ、<span class="B">検出力と予算の両方を満たす設計</span>を選ぶ。', en: '' },
    { ja: '外れたペアを刈り込む Trimmed Match を、ペアの作り方と検出力の評価に広げた設計である。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];

  // schematic heavy-tailed geo sizes (sorted, 12 geos)
  var SIZES = [0.05, 0.07, 0.08, 0.1, 0.12, 0.14, 0.17, 0.2, 0.26, 0.31, 0.62, 1.0];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: heavy-tailed sizes, all geos paired =====
    var g1 = S.g[0], base1 = 400, sc1 = 280;
    el('line', { x1: 70, x2: 890, y1: base1, y2: base1, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    S.b1 = SIZES.map(function (v, i) {
      return el('rect', { x: 90 + i * 66, y: base1 - v * sc1, width: 46, height: v * sc1, fill: i >= 10 ? C.a : C.gray }, g1);
    });
    S.pr1 = [];
    for (var k = 0; k < 12; k += 2) {
      var x1 = 90 + k * 66 + 23, x2 = x1 + 66, bad = k === 10;
      S.pr1.push(el('path', { d: 'M' + x1 + ' ' + (base1 + 14) + ' Q ' + (x1 + 33) + ' ' + (base1 + 44) + ' ' + x2 + ' ' + (base1 + 14), fill: 'none', stroke: bad ? C.a : C.b, 'stroke-width': bad ? 3.5 : 2.2 }, g1));
    }
    S.t1 = T(g1, 740, 90, '差の大きいペア', { 'font-size': 18, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.t1b = T(g1, 90, 110, '地域が少なく、大きさが桁違い', { 'font-size': 17, fill: C.ink });
    T(g1, 890, 474, '事前期間の売上（小さい地域から大きい地域へ）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    TZ.note(g1, '模式図（地域の大きさは架空）');

    // ===== scene 2: optimal subset pairing with pseudo geos =====
    var g2 = S.g[1];
    var px = function (i) { return 90 + i * 66 + 23; };
    S.c2 = SIZES.map(function (v, i) {
      return el('circle', { cx: px(i), cy: 250, r: 10 + v * 16, fill: C.gray }, g2);
    });
    S.ps2 = [0, 1].map(function (j) {
      var gg = el('g', {}, g2);
      el('rect', { x: 380 + j * 160, y: 90, width: 110, height: 40, rx: 20, fill: '#fff', stroke: C.muted, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, gg);
      T(gg, 435 + j * 160, 116, '疑似地域', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
      return gg;
    });
    S.ln2 = [10, 11].map(function (i, j) {
      return el('line', { x1: 435 + j * 160, y1: 130, x2: px(i), y2: 250 - 10 - SIZES[i] * 16, stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, g2);
    });
    S.pr2 = [];
    for (var m = 0; m < 10; m += 2) {
      var a1 = px(m), a2 = px(m + 1);
      S.pr2.push(el('path', { d: 'M' + a1 + ' 286 Q ' + ((a1 + a2) / 2) + ' 330 ' + a2 + ' 286', fill: 'none', stroke: C.b, 'stroke-width': 2.6 }, g2));
    }
    S.p2 = TZ.panel(g2, 90, 380, '', C.ink, [['疑似地域との距離は 0、疑似地域どうしは ∞', 16], ['→ マッチングで疑似地域と組んだ地域を実験から除く', 16, C.b, 600], ['損失：ペアの中の差の絶対値の和（L1）', 16, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: sample splitting =====
    var g3 = S.g[2];
    var X0 = 90, X1 = 870;
    el('line', { x1: X0, x2: X1, y1: 300, y2: 300, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, X1, 330, '時間', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var rnd = H.rng(7), d1 = '', d2 = '';
    for (var t = 0; t <= 60; t++) {
      var x = X0 + t * 9.5, v1 = 200 - 30 * Math.sin(t / 7 * 2 * Math.PI) - (rnd() - 0.5) * 30, v2 = 150 - 25 * Math.sin(t / 7 * 2 * Math.PI) - (rnd() - 0.5) * 25;
      d1 += (t ? 'L' : 'M') + x.toFixed(1) + ' ' + v1.toFixed(1);
      d2 += (t ? 'L' : 'M') + x.toFixed(1) + ' ' + v2.toFixed(1);
    }
    el('path', { d: d1, fill: 'none', stroke: C.gray, 'stroke-width': 2 }, g3);
    el('path', { d: d2, fill: 'none', stroke: C.gray, 'stroke-width': 2 }, g3);
    S.te3 = el('rect', { x: X0, y: 90, width: 190, height: 210, fill: C.b, opacity: 0.12 }, g3);
    S.tp3 = el('rect', { x: X0 + 200, y: 90, width: 380, height: 210, fill: C.gray, opacity: 0.35 }, g3);
    el('rect', { x: X0 + 590, y: 90, width: 190, height: 210, fill: '#fff', stroke: C.ink, 'stroke-dasharray': '6 4', 'stroke-width': 1.5 }, g3);
    T(g3, X0 + 685, 80, '試験期間', { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
    S.tl3 = T(g3, X0 + 95, 80, '評価 T_e', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.tl3b = T(g3, X0 + 390, 80, 'ペア化 T_p', { 'font-size': 16, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    S.p3 = TZ.panel(g3, 90, 380, '', C.ink, [['T_e で効果を注入し、Trimmed Match の RMSE を見積もる', 16, C.b, 600], ['ペア化の期間で評価すると過学習で RMSE を過小評価する', 16, C.a]]);
    TZ.note(g3, '模式図（系列は架空）');

    // ===== scene 4: choose n =====
    var g4 = S.g[3];
    var AX0 = 110, AX1 = 600, AY0 = 440, AY1 = 110;
    function nx(n) { return AX0 + (n - 10) / 40 * (AX1 - AX0); }
    function ry(r) { return AY0 - r / 2.4 * (AY0 - AY1); }
    el('line', { x1: AX0, x2: AX1 + 10, y1: AY0, y2: AY0, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: AX0, x2: AX0, y1: AY0, y2: AY1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    [10, 20, 30, 40, 50].forEach(function (n) { T(g4, nx(n), AY0 + 24, String(n), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }); });
    T(g4, AX1, AY0 + 48, 'ペアの数 n', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g4, AX0 - 10, AY1 - 22, 'RMSE', { 'font-size': 15, fill: C.muted });
    var dr = '';
    for (var n = 10; n <= 50; n++) {
      var r = 0.45 + 0.55 * Math.pow((n - 10) / 20, 1.8);
      dr += (n === 10 ? 'M' : 'L') + nx(n).toFixed(1) + ' ' + ry(r).toFixed(1);
    }
    S.cv4 = el('path', { d: dr, fill: 'none', stroke: C.b, 'stroke-width': 3.5, 'stroke-dasharray': 900, 'stroke-dashoffset': 900 }, g4);
    S.h4 = el('g', {}, g4);
    el('line', { x1: AX0, x2: AX1, y1: ry(1), y2: ry(1), stroke: C.a, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' }, S.h4);
    T(S.h4, AX0 + 6, ry(1) - 8, 'RMSE ≤ 1', { 'font-size': 14, fill: C.a });
    S.v4 = el('g', {}, g4);
    el('rect', { x: nx(24), y: AY1, width: nx(30) - nx(24), height: AY0 - AY1, fill: C.bsoft }, S.v4);
    el('line', { x1: nx(24), x2: nx(24), y1: AY1, y2: AY0, stroke: C.b, 'stroke-width': 2 }, S.v4);
    T(S.v4, nx(24), AY1 - 6, 'n = 24', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    g4.insertBefore(S.v4, g4.firstChild);
    S.p4 = TZ.panel(g4, 650, 150, '例（5.2節）', C.b, [['θ₀ = 2.56、α = 10%、検出力 90%', 15], ['→ RMSE ≤ 1 なので n < 30', 15], null, ['予算は応答の 2% 以下', 15], ['→ n ≥ 24', 15], null, ['両方を満たし RMSE 最小', 15, C.muted], ['の n = 24 を選ぶ', 15, C.b, 650]]);
    TZ.note(g4, '模式図（曲線の形は架空、数値は本文の例）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['ペアの作り方', '部分集合を最適にペア化'], ['検出力の評価', '期間を分けて RMSE を見積もる']],
      venue: 'ARXIV 2021', title: ['Trimmed Match Design for', 'Randomized Paired Geo Experiments'], tsize: 30,
      sub: 'ペア化したランダム化ジオ実験のための Trimmed Match Design',
      authors: ['Aiyou Chen, Marco Longfils, Nicolas Remy'], url: 'arxiv.org/abs/2105.07060'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.b1.forEach(function (b, i) { b.setAttribute('opacity', seg(t, 0.4 + i * 0.12, 0.8 + i * 0.12)); });
    S.t1b.setAttribute('opacity', seg(t, 1.8, 2.4));
    S.pr1.forEach(function (p, i) { p.setAttribute('opacity', seg(t, 2.8 + i * 0.35, 3.2 + i * 0.35)); });
    S.t1.setAttribute('opacity', seg(t, 5.2, 5.8));
    S.ps2.forEach(function (p, i) { p.setAttribute('opacity', seg(t, 9.2 + i * 0.4, 9.8 + i * 0.4)); });
    S.ln2.forEach(function (l, i) { l.setAttribute('opacity', seg(t, 10.4 + i * 0.4, 11.0 + i * 0.4)); });
    S.c2.forEach(function (c, i) { c.setAttribute('fill', i >= 10 ? H.mix(C.gray, C.a, seg(t, 10.8, 11.6)) : C.gray); });
    S.pr2.forEach(function (p, i) { p.setAttribute('opacity', seg(t, 11.8 + i * 0.3, 12.2 + i * 0.3)); });
    S.p2.setAttribute('opacity', seg(t, 13.2, 14.0));
    S.tp3.setAttribute('opacity', 0.35 * seg(t, 17.0, 17.6));
    S.tl3b.setAttribute('opacity', seg(t, 17.0, 17.6));
    S.te3.setAttribute('opacity', 0.12 * seg(t, 18.2, 18.8));
    S.tl3.setAttribute('opacity', seg(t, 18.2, 18.8));
    S.p3.setAttribute('opacity', seg(t, 19.6, 20.4));
    S.cv4.setAttribute('stroke-dashoffset', 900 * (1 - seg(t, 24.8, 26.8)));
    S.h4.setAttribute('opacity', seg(t, 27.0, 27.6));
    S.p4.setAttribute('opacity', seg(t, 27.4, 28.2));
    S.v4.setAttribute('opacity', seg(t, 29.0, 29.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
