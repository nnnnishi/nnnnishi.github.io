// ---- shared helpers for the geo-experiment explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Vaver & Koehler, Measuring Ad Effectiveness Using Geo Experiments (Google, 2011).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses the numbers in the text
// of the case study (CPC $2.40, CPIC about $3, 1/3 incremental click per dollar, IAC 80%).
// Colours: orange = baseline expected from the pretest; blue = treated geos / spend differential / ROAS.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '地域を規模の順に2つずつまとめ、各まとまりから1つを<span class="B">処置群</span>に無作為に選ぶ。', en: '' },
    { ja: '実験前はどの地域も同じに運用し、実験期間だけ処置群の広告費を変える。', en: '' },
    { ja: '<span class="A">実験前から見込んだ水準</span>からのずれを広告費の差で回帰し、その傾き β₂ を ROAS とする。', en: '' },
    { ja: '検索広告の事例では、増分クリックの単価が約3ドルで、クリック単価 2.40 ドルより約2割高かった。', en: '' },
    { ja: '地域の無作為化と地域ごとの回帰という、ジオ実験の基本形を示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 660;

  var SIZES = [92, 84, 76, 70, 62, 56, 50, 44, 38, 33, 28, 24];
  var TREAT = [1, 0, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: sort, group, randomise =====
    var g1 = S.g[0];
    T(g1, 60, 90, '地域（実験前の反応の大きさの順）', { 'font-size': 15, fill: C.muted });
    S.bars1 = SIZES.map(function (s, i) {
      var x = 60 + i * 46, h = s * 2.4;
      return { r: el('rect', { x: x, y: 380 - h, width: 38, height: h, rx: 4, fill: C.gray }, g1), t: TREAT[i], i: i };
    });
    S.br1 = [];
    for (var k = 0; k < 6; k++) {
      var x = 60 + k * 92;
      S.br1.push(el('path', { d: 'M' + x + ' 392 v8 h84 v-8', fill: 'none', stroke: C.muted, 'stroke-width': 1.6 }, g1));
    }
    S.lb1 = T(g1, 60 + 3 * 92 - 4, 430, '2つずつのまとまり（M = 2）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 170, '制約つきの無作為化', C.b, [['各まとまりから1つを', 15], ['処置群に選ぶ', 15], null, ['ROAS の信頼区間が', 15, C.ink, 600], ['10% 以上縮んだ', 15, C.ink, 600]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: pretest and test periods =====
    var g2 = S.g[1];
    var X0 = 80, X1 = 600, YB = 400, N = 56, TS = 32, TE = 46;
    function px(t) { return X0 + t / (N - 1) * (X1 - X0); }
    el('rect', { x: px(TS), y: 110, width: px(TE) - px(TS), height: YB - 110, fill: C.bsoft }, g2);
    T(g2, (px(0) + px(TS)) / 2, 100, '実験前の期間', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g2, (px(TS) + px(TE)) / 2, 100, '実験期間', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle', 'font-weight': 600 });
    T(g2, (px(TE) + px(N - 1)) / 2 + 6, 100, '遅れの分', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    el('line', { x1: X0, x2: X1, y1: YB, y2: YB, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, X1, YB + 26, '日', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var R = H.rng(7);
    var base = [], dC = '', dT = '', dTp = '';
    for (var t = 0; t < N; t++) {
      var s = 1 + 0.18 * Math.sin(t / 6) + 0.05 * (R() - 0.5);
      var lift = t >= TS && t < TE ? 0.32 * seg(t, TS, TS + 2) : t >= TE ? 0.32 * Math.exp(-(t - TE) / 2.5) : 0;
      var yc = 330 - 90 * (s - 1) - 40, yt = 250 - 90 * (s - 1) - 40, ytl = yt - 150 * lift;
      dC += (t ? 'L' : 'M') + px(t).toFixed(1) + ' ' + yc.toFixed(1);
      dT += (t ? 'L' : 'M') + px(t).toFixed(1) + ' ' + ytl.toFixed(1);
      if (t >= TS - 1) dTp += (t === TS - 1 ? 'M' : 'L') + px(t).toFixed(1) + ' ' + yt.toFixed(1);
    }
    S.lc2 = el('path', { d: dC, fill: 'none', stroke: C.gray, 'stroke-width': 3.5, 'stroke-dasharray': 1400, 'stroke-dashoffset': 1400 }, g2);
    S.lt2 = el('path', { d: dT, fill: 'none', stroke: C.b, 'stroke-width': 3.5, 'stroke-dasharray': 1400, 'stroke-dashoffset': 1400 }, g2);
    S.lp2 = el('path', { d: dTp, fill: 'none', stroke: C.a, 'stroke-width': 2.5, 'stroke-dasharray': '7 6', opacity: 0 }, g2);
    T(g2, X0 + 4, 165, '処置群の反応', { 'font-size': 14, fill: C.b, 'font-weight': 600 });
    T(g2, X0 + 4, 330, '対照群の反応', { 'font-size': 14, fill: C.muted, 'font-weight': 600 });
    S.p2 = TZ.panel(g2, PX, 170, '2つの期間', C.ink, [['実験前：すべての地域で', 15], ['同じキャンペーン', 15], null, ['実験期間：処置群だけ', 15, C.b, 600], ['広告費を変える', 15, C.b, 600], null, ['遅れて出る反応は', 15, C.muted], ['期間を延ばして測る', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: regression on the spend differential =====
    var g3 = S.g[2];
    var A0 = 110, A1 = 560, B0 = 420, B1 = 120;
    function qx(d) { return A0 + d / 10 * (A1 - A0); }
    function qy(v) { return B0 - (v + 2) / 10 * (B0 - B1); }
    el('line', { x1: A0, x2: A1, y1: qy(0), y2: qy(0), stroke: C.a, 'stroke-width': 1.6, 'stroke-dasharray': '6 5' }, g3);
    T(g3, A1, qy(0) + 22, '実験前から見込んだ水準', { 'font-size': 14, fill: C.a, 'text-anchor': 'end' });
    el('line', { x1: A0, x2: A1, y1: B0, y2: B0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: A0, x2: A0, y1: B0, y2: B1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, A1, B0 + 28, '広告費の差 δᵢ', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g3, A0 - 6, B1 - 22, '実験期間の反応 − 見込み', { 'font-size': 15, fill: C.muted });
    var R3 = H.rng(11), pts = [];
    for (var i = 0; i < 12; i++) pts.push([0, (R3() - 0.5) * 1.6, false]);
    for (var j = 0; j < 12; j++) { var d = 2 + R3() * 7.5; pts.push([d, 0.7 * d + (R3() - 0.5) * 1.6, true]); }
    S.pt3 = pts.map(function (p, i) {
      return el('circle', { cx: qx(p[0]) + (p[2] ? 0 : (i % 4) * 5), cy: qy(p[1]), r: 7, fill: p[2] ? C.b : C.gray, opacity: 0 }, g3);
    });
    S.ln3 = el('line', { x1: qx(0), y1: qy(0), x2: qx(0), y2: qy(0), stroke: C.b, 'stroke-width': 4 }, g3);
    S.lnEnd = [qx(9.8), qy(0.7 * 9.8)];
    S.lb3 = T(g3, qx(9.8) - 6, qy(0.7 * 9.8) - 14, '傾き β₂ = ROAS', { 'font-size': 16, fill: C.b, 'font-weight': 650, 'text-anchor': 'end' });
    T(g3, qx(0) + 14, qy(-1.6), '対照群（δ = 0）', { 'font-size': 14, fill: C.muted });
    S.p3 = TZ.panel(g3, PX, 160, '地域ごとの回帰', C.b, [['y₁ = β₀ + β₁ y₀ + β₂ δ', 16, C.ink, 600], null, ['β₀, β₁：季節の差を吸収', 15], ['重み 1 / y₀ の最小二乗', 15], null, ['1つの地域が1つの点', 15, C.muted]]);
    TZ.note(g3, '模式図（縦軸は β₀ + β₁ y₀ からのずれ）');

    // ===== scene 4: case study numbers =====
    var g4 = S.g[3];
    S.b4 = TZ.pairs(g4, {
      x0: 260, x1: 600, v0: 0, v1: 3.5, y0: 170, rowH: 90, t0: 25.0, dt: 0.8, ticks: [0, 1, 2, 3],
      fmt: function (v) { return '$' + v; },
      rows: [{ label: '報告上のクリック単価', a: 2.40, la: '$2.40' }, { label: '増分クリックの単価', b: 3.0, lb: '約 $3' }]
    });
    S.p4 = TZ.panel(g4, PX, 170, '検索広告の事例', C.ink, [['広告費1ドルで', 15], ['増分クリック約 1/3', 15, C.b, 600], null, ['広告クリックのうち', 15], ['増分は 80%', 15, C.b, 600], null, ['クリック単価は増分の', 15, C.muted], ['単価を約 2 割低く見せる', 15, C.muted]]);
    TZ.note(g4, '論文 4 節の本文の値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['ROAS', '回帰の係数 β₂'], ['制約つきの無作為化', '区間 10% 以上縮小']],
      venue: 'GOOGLE TECHNICAL REPORT 2011', title: ['Measuring Ad Effectiveness', 'Using Geo Experiments'], tsize: 32,
      sub: '地域実験による広告効果の測定', authors: ['Jon Vaver, Jim Koehler'], url: 'research.google/pubs/pub38355'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.bars1.forEach(function (b) {
      var k = b.t ? seg(t, 3.2 + b.i * 0.12, 3.8 + b.i * 0.12) : 0;
      b.r.setAttribute('fill', H.mix(C.gray, C.b, k));
    });
    S.br1.forEach(function (p, i) { p.setAttribute('opacity', seg(t, 1.2 + i * 0.15, 1.6 + i * 0.15)); });
    S.lb1.setAttribute('opacity', seg(t, 1.6, 2.2));
    S.p1.setAttribute('opacity', seg(t, 5.0, 5.8));
    S.lc2.setAttribute('stroke-dashoffset', 1400 * (1 - seg(t, 8.6, 12.0)));
    S.lt2.setAttribute('stroke-dashoffset', 1400 * (1 - seg(t, 8.6, 12.0)));
    S.lp2.setAttribute('opacity', seg(t, 12.2, 12.8));
    S.p2.setAttribute('opacity', seg(t, 12.6, 13.4));
    S.pt3.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 16.6 + i * 0.07, 17.0 + i * 0.07)); });
    var k3 = seg(t, 19.2, 20.6);
    S.ln3.setAttribute('x2', +S.ln3.getAttribute('x1') + (S.lnEnd[0] - S.ln3.getAttribute('x1')) * k3);
    S.ln3.setAttribute('y2', +S.ln3.getAttribute('y1') + (S.lnEnd[1] - S.ln3.getAttribute('y1')) * k3);
    S.lb3.setAttribute('opacity', seg(t, 20.4, 21.0));
    S.p3.setAttribute('opacity', seg(t, 21.0, 21.8));
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
