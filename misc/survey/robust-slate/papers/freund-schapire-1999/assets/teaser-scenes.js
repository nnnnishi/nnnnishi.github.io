// ---- shared helpers for the explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Freund & Schapire, Adaptive Game Playing Using Multiplicative Weights (GEB 1999).
// Unofficial explainer. Scenes 1-3 run MW on rock-paper-scissors (loss 0 / 0.5 / 1), an example made for this page;
// scene 4 plots Delta(T, n) of Corollary 4.
// Colours: orange = the game value and fixed strategies; blue = MW.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">最悪に備えた戦略</span>は負けにくいが、相手の癖を生かせない。', en: '' },
    { ja: 'MW は<span class="B">損失の大きかった手の重みを掛け算で下げる</span>。グーが多い相手なら、パーの重みが増えていく。', en: '' },
    { ja: '最も厳しい相手には<span class="A">ゲームの値</span>の近くで踏みとどまり、癖のある相手にはもっと小さい損失に近づく。', en: '' },
    { ja: '最良の固定戦略との差は<span class="B">回数と手の数だけで決まる上限</span>に収まる。相手には何も仮定しない。', en: '' },
    { ja: '最も厳しい相手との記録を平均すると、ゲームの近似解とミニマックス定理の証明が得られる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690, N = ['グー', 'チョキ', 'パー'];
  var L = [[0.5, 0, 1], [1, 0.5, 0], [0, 1, 0.5]], Q0 = [0.6, 0.2, 0.2], TT = 200;

  function sim(opp) {
    var b = 1 / (1 + Math.sqrt(2 * Math.log(3) / TT)), P = [1 / 3, 1 / 3, 1 / 3], s = 0, out = { av: [], P: [] };
    for (var t = 0; t < TT; t++) {
      var Q = opp;
      if (!opp) {
        var c = [0, 1, 2].map(function (j) { return P[0] * L[0][j] + P[1] * L[1][j] + P[2] * L[2][j]; }), j = 0;
        if (c[1] > c[j] + 1e-12) j = 1; if (c[2] > c[j] + 1e-12) j = 2;
        Q = [0, 1, 2].map(function (k) { return k === j ? 1 : 0; });
      }
      var l = L.map(function (r) { return r[0] * Q[0] + r[1] * Q[1] + r[2] * Q[2]; });
      s += P[0] * l[0] + P[1] * l[1] + P[2] * l[2];
      out.av.push(s / (t + 1)); out.P.push(P);
      P = P.map(function (p, i) { return p * Math.pow(b, l[i]); });
      var z = P[0] + P[1] + P[2]; P = P.map(function (p) { return p / z; });
    }
    out.P.push(P);
    return out;
  }
  function delta(n, t) { return Math.sqrt(2 * Math.log(n) / t) + Math.log(n) / t; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    S.weak = sim(Q0); S.adv = sim(null);

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 76, '相手の出し方', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.q1 = Q0.map(function (q, i) {
      T(g1, 140, 116 + i * 42, N[i], { 'font-size': 16, 'text-anchor': 'end', fill: C.ink });
      T(g1, 160 + q * 420, 116 + i * 42, q * 100 + '%', { 'font-size': 16, fill: C.muted });
      return el('rect', { x: 152, y: 98 + i * 42, width: q * 420 - 4, height: 26, rx: 4, fill: C.gray }, g1);
    });
    S.r1 = [['ミニマックス戦略', '3つの手を等確率で出す', '0.5', C.a, '#FCEBDF'], ['最良の固定戦略', 'パーを出し続ける', '0.3', C.b, C.bsoft]].map(function (r, i) {
      var g = el('g', {}, g1), y = 268 + i * 104;
      el('rect', { x: 70, y: y, width: 580, height: 86, rx: 10, fill: r[4], stroke: r[3], 'stroke-width': 1.5 }, g);
      T(g, 94, y + 36, r[0], { 'font-size': 18, 'font-weight': 600, fill: r[3] });
      T(g, 94, y + 64, r[1], { 'font-size': 16, fill: C.ink });
      T(g, 420, y + 50, '平均損失', { 'font-size': 16, fill: C.muted });
      T(g, 580, y + 57, r[2], { 'font-size': 36, 'font-weight': 700, 'text-anchor': 'middle', fill: r[3] });
      return g;
    });
    S.p1 = TZ.panel(g1, PX, 140, 'じゃんけんの例', C.ink, [['損失は負けが 1、', 16], ['あいこが 0.5、勝ちが 0', 16], null, ['ただし相手の癖は、', 16], ['戦い始める前には', 16], ['わからない', 16]]);
    TZ.note(g1, '解説者による数値例');

    // ===== scene 2: weights =====
    var g2 = S.g[1];
    T(g2, 70, 76, 'MW の混合戦略', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    S.n2 = el('text', { x: 640, y: 76, 'font-size': 17, 'text-anchor': 'end', fill: C.ink }, g2);
    el('line', { x1: 90, x2: 640, y1: 400, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    S.b2 = [0, 1, 2].map(function (i) {
      var x = 130 + i * 180;
      T(g2, x + 50, 428, N[i], { 'font-size': 18, 'text-anchor': 'middle', fill: C.ink });
      return { r: el('rect', { x: x, y: 400, width: 100, height: 0, rx: 4, fill: C.b }, g2), t: el('text', { x: x + 50, y: 390, 'font-size': 18, 'font-weight': 650, 'text-anchor': 'middle', fill: C.b }, g2) };
    });
    S.p2 = TZ.panel(g2, PX, 140, '1回ごとの更新', C.b, [['重みに β の損失乗を掛け、', 16], ['合計を 1 に直す', 16], null, ['損失の表も相手の癖も、', 16], ['先に知っておく', 16], ['必要はない', 16]]);
    TZ.note(g2, '解説者による数値例（グーが6割の相手）');

    // ===== scene 3: running average loss =====
    var g3 = S.g[2], x0 = 120, x1 = 630, y0 = 420, y1 = 100;
    var sx = S.sx = function (t) { return x0 + t / TT * (x1 - x0); }, sy = S.sy = function (v) { return y0 - (v - 0.2) / 0.4 * (y0 - y1); };
    [0.2, 0.3, 0.4, 0.5, 0.6].forEach(function (v) {
      el('line', { x1: x0, x2: x1, y1: sy(v), y2: sy(v), stroke: v === 0.2 ? C.ink : C.hair, 'stroke-width': v === 0.2 ? 1.5 : 1 }, g3);
      T(g3, x0 - 12, sy(v) + 5, v.toFixed(1), { 'font-size': 14, 'text-anchor': 'end', fill: C.muted });
    });
    [0, 50, 100, 150, 200].forEach(function (t) { T(g3, sx(t), y0 + 24, String(t), { 'font-size': 14, 'text-anchor': 'middle', fill: C.muted }); });
    T(g3, x0 - 40, 74, '1回あたりの平均損失', { 'font-size': 15, fill: C.ink });
    T(g3, (x0 + x1) / 2, y0 + 52, '回数', { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
    [0.5, 0.3].forEach(function (v) { el('line', { x1: x0, x2: x1, y1: sy(v), y2: sy(v), stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '7 5' }, g3); });
    T(g3, x0 + 14, sy(0.5) - 24, 'ゲームの値', { 'font-size': 15, fill: C.a });
    T(g3, x0 + 14, sy(0.3) + 24, 'この相手への最良の固定戦略', { 'font-size': 15, fill: C.a });
    S.l3 = [S.adv, S.weak].map(function () { return el('path', { d: '', fill: 'none', stroke: C.b, 'stroke-width': 3.5 }, g3); });
    S.t3 = [T(g3, x1, sy(0.5) - 24, '最も厳しい相手', { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'end', fill: C.b }), T(g3, x1, sy(0.425), 'グーが6割の相手', { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'end', fill: C.b })];
    S.p3 = TZ.panel(g3, PX, 140, '同じ方法で両方に対応', C.b, [['相手がどちらなのかを', 16], ['見分ける必要はない', 16], null, ['最も厳しい相手は、こちらの', 15, C.muted], ['戦略を見てから手を選ぶ', 15, C.muted]]);
    TZ.note(g3, '解説者による数値例');

    // ===== scene 4: Delta(T,n) =====
    var g4 = S.g[3], xx = S.xx = function (t) { return 120 + (t - 0) / 2000 * 510; }, yy = S.yy = function (v) { return 420 - v / 0.4 * 310; };
    [0, 0.1, 0.2, 0.3, 0.4].forEach(function (v) {
      el('line', { x1: 120, x2: 630, y1: yy(v), y2: yy(v), stroke: v ? C.hair : C.ink, 'stroke-width': v ? 1 : 1.5 }, g4);
      T(g4, 108, yy(v) + 5, String(v), { 'font-size': 14, 'text-anchor': 'end', fill: C.muted });
    });
    [0, 500, 1000, 1500, 2000].forEach(function (t) { T(g4, xx(t), 444, t.toLocaleString('en-US'), { 'font-size': 14, 'text-anchor': 'middle', fill: C.muted }); });
    T(g4, 80, 74, '最良の固定戦略との差の上限', { 'font-size': 15, fill: C.ink });
    T(g4, 375, 474, '回数 T', { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
    S.l4 = [10, 1000].map(function () { return el('path', { d: '', fill: 'none', stroke: C.b, 'stroke-width': 3.5 }, g4); });
    S.l4[1].setAttribute('stroke-dasharray', '9 6');
    S.d4 = [[506, '506 回', 'end', -10], [1517, '1,517 回', 'start', 10]].map(function (d) {
      var g = el('g', {}, g4);
      el('circle', { cx: xx(d[0]), cy: yy(0.1), r: 6.5, fill: C.b }, g);
      T(g, xx(d[0]) + d[3], yy(0.1) + (d[2] === 'end' ? 26 : -12), d[1], { 'font-size': 17, 'font-weight': 650, 'text-anchor': d[2], fill: C.b });
      return g;
    });
    S.t4 = [T(g4, xx(1000), yy(0.035), '手が 10 個', { 'font-size': 16, fill: C.b }), T(g4, xx(560), yy(0.225), '手が 1,000 個', { 'font-size': 16, fill: C.b })];
    S.p4 = TZ.panel(g4, PX, 140, '回数と差の上限', C.b, [['手が 100 倍になっても、', 16], ['必要な回数は約 3 倍', 16], null, ['手の数は対数でしか', 16], ['現れない', 16], null, ['差を半分にするには', 15, C.muted], ['約 4 倍の回数が要る', 15, C.muted]]);
    TZ.note(g4, '論文の系4の式に数値を入れて作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['保証される相手', 'どんな相手でもよい'], ['近似解になるもの', '両者の戦略の平均']],
      venue: 'GAMES AND ECONOMIC BEHAVIOR 1999', title: ['Adaptive Game Playing', 'Using Multiplicative Weights'], tsize: 34,
      sub: '乗法的重みを使った適応的なゲームの戦い方', authors: ['Yoav Freund, Robert E. Schapire'], url: 'doi.org/10.1006/game.1999.0738'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.q1.forEach(function (r, i) { r.setAttribute('width', Math.max(0, (Q0[i] * 420 - 4) * seg(t, 0.7 + i * 0.2, 1.5 + i * 0.2))); });
    S.r1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 2.2 + i * 1.4, 3 + i * 1.4)); });
    S.p1.setAttribute('opacity', seg(t, 3.4, 4.2));
    var k = Math.round(H.clamp((t - 9.2) / 4.8) * TT);
    S.n2.textContent = k + ' 回のあと';
    S.b2.forEach(function (b, i) { var p = S.weak.P[k][i], h = p * 270; b.r.setAttribute('height', h); b.r.setAttribute('y', 400 - h); b.t.setAttribute('y', 390 - h); b.t.textContent = p.toFixed(2); });
    S.p2.setAttribute('opacity', seg(t, 9.6, 10.4));
    var m = Math.max(1, Math.round(H.clamp((t - 17) / 4) * TT));
    [S.adv, S.weak].forEach(function (s, i) {
      var d = ''; for (var q = 0; q < m; q++) d += (q ? ' L' : 'M') + S.sx(q + 1).toFixed(1) + ' ' + S.sy(s.av[q]).toFixed(1);
      S.l3[i].setAttribute('d', d); S.t3[i].setAttribute('opacity', seg(t, 19.6, 20.4));
    });
    S.p3.setAttribute('opacity', seg(t, 18, 18.8));
    var r = 60 + 1940 * seg(t, 24.8, 28);
    [10, 1000].forEach(function (n, i) {
      var d = '', st = 0;
      for (var q = 20; q <= r; q += 20) { var v = delta(n, q); if (v > 0.4) continue; d += (st++ ? ' L' : 'M') + S.xx(q).toFixed(1) + ' ' + S.yy(v).toFixed(1); }
      S.l4[i].setAttribute('d', d || 'M0 0');
      S.t4[i].setAttribute('opacity', seg(t, 26 + i * 0.6, 26.6 + i * 0.6));
      S.d4[i].setAttribute('opacity', seg(t, 28 + i * 0.7, 28.6 + i * 0.7));
    });
    S.p4.setAttribute('opacity', seg(t, 28.6, 29.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 21 });
})();
