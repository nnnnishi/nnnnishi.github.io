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
// teaser-scenes.js — Arora, Hazan & Kale, The Multiplicative Weights Update Method (Theory of Computing 2012).
// Unofficial explainer. Scenes 1-3 run on toy inputs made for this page: scene 2 is the weighted majority
// algorithm with eta = 1/2, scene 3 the MW algorithm with eta = 0.3 on random 0/1 costs (5 options, T = 30).
// Scene 4 evaluates the number of rounds in the proof of Theorem 3.1, ceil(4 ln n / eps^2).
// Colours: orange = majority vote / best fixed option in hindsight; blue = multiplicative weights.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '専門家の<span class="A">多数決</span>に従っても、過半数が外し続ければ毎日外れる。', en: '' },
    { ja: '外した専門家の<span class="B">重みを掛け算で下げる</span>と、当て続ける専門家の意見が通るようになる。', en: '' },
    { ja: '費用がどう出ても、<span class="B">総費用</span>と<span class="A">最良の選択肢</span>との差には上限があり、1回あたりの差は回数とともに 0 に近づく。', en: '' },
    { ja: '敵の選択肢をこの方法で更新すれば、ゼロサムゲームが解ける。反復回数は<span class="B">選択肢の数の対数</span>でしか増えない。', en: '' },
    { ja: '得られる戦略は混合戦略で、1つに決めた選択への保証ではない。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690, FIVE = [0, 1, 2, 3, 4];
  var WRONG = [1, 1, 1, 0, 0];   // experts 1-3 always wrong, 4-5 always right

  // scene 3 toy
  var TT = 30, ETA = 0.3, PR = [0.6, 0.5, 0.25, 0.55, 0.5];
  function run() {
    var r = H.rng(8), w = [1, 1, 1, 1, 1], alg = [0], cum = FIVE.map(function () { return [0]; }), ps = [];
    for (var t = 0; t < TT; t++) {
      var z = w.reduce(function (a, b) { return a + b; }), p = w.map(function (x) { return x / z; });
      ps.push(p);
      var m = PR.map(function (q) { return r() < q ? 1 : 0; });
      alg.push(alg[t] + m.reduce(function (s, v, i) { return s + v * p[i]; }, 0));
      m.forEach(function (v, i) { cum[i].push(cum[i][t] + v); w[i] *= 1 - ETA * v; });
    }
    var tot = cum.map(function (c) { return c[TT]; }), best = tot.indexOf(Math.min.apply(null, tot));
    return { alg: alg, cum: cum, ps: ps, best: best, bestTot: tot[best] };
  }

  function mark(g, x, y, wrong, color) {
    var c = el('g', {}, g);
    if (wrong) el('path', { d: 'M' + (x - 10) + ' ' + (y - 10) + ' L' + (x + 10) + ' ' + (y + 10) + ' M' + (x + 10) + ' ' + (y - 10) + ' L' + (x - 10) + ' ' + (y + 10), stroke: color, 'stroke-width': 4 }, c);
    else el('circle', { cx: x, cy: y, r: 11, fill: 'none', stroke: color, 'stroke-width': 4 }, c);
    return c;
  }

  function build(svg) {
    var S = {};
    S.g = FIVE.map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0], X = function (d) { return 230 + d * 82; };
    FIVE.forEach(function (d) { T(g1, X(d), 80, (d + 1) + '日目', { 'font-size': 16, 'text-anchor': 'middle', fill: C.muted }); });
    S.d1 = FIVE.map(function (d) {
      var g = el('g', {}, g1);
      FIVE.forEach(function (i) { mark(g, X(d), 124 + i * 58, WRONG[i], C.ink); });
      mark(g, X(d), 446, 1, C.a);
      return g;
    });
    FIVE.forEach(function (i) { T(g1, 70, 130 + i * 58, '専門家 ' + (i + 1), { 'font-size': 17, fill: C.ink }); });
    el('line', { x1: 70, x2: 610, y1: 404, y2: 404, stroke: C.hair, 'stroke-width': 1.5 }, g1);
    T(g1, 70, 452, '多数決', { 'font-size': 18, 'font-weight': 650, fill: C.a });
    S.p1 = TZ.panel(g1, PX, 140, '多数決では', C.a, [['○は当たり、×は外れ', 16], null, ['5人のうち3人が毎日', 16], ['外すと、多数決も', 16], ['毎日外れる', 16]]);
    TZ.note(g1, '例え話の模式図');

    // ===== scene 2: weighted majority, eta = 1/2 =====
    var g2 = S.g[1];
    FIVE.forEach(function (i) { T(g2, 70, 130 + i * 58, '専門家 ' + (i + 1), { 'font-size': 17, fill: C.ink }); });
    S.b2 = FIVE.map(function (i) {
      return { r: el('rect', { x: 180, y: 108 + i * 58, width: 200, height: 32, rx: 4, fill: C.b }, g2),
        t: T(g2, 590, 130 + i * 58, '', { 'font-size': 17, 'font-weight': 600, 'text-anchor': 'end', fill: C.b }) };
    });
    S.h2 = T(g2, 180, 80, '', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    T(g2, 590, 80, '重み', { 'font-size': 16, 'text-anchor': 'end', fill: C.muted });
    el('line', { x1: 70, x2: 610, y1: 404, y2: 404, stroke: C.hair, 'stroke-width': 1.5 }, g2);
    T(g2, 70, 452, '重みつき多数決', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    S.m2 = FIVE.map(function (d) { return mark(g2, 300 + d * 60, 446, d === 0, C.b); });
    S.p2 = TZ.panel(g2, PX, 140, '重みを下げる', C.b, [['外した専門家の重みを', 16], ['半分にする（η = 1/2）', 16], null, ['2日目からは専門家', 16], ['4 と 5 の重みの合計が', 16], ['上回り、予測が当たる', 16]]);
    TZ.note(g2, '例え話の模式図');

    // ===== scene 3 =====
    var g3 = S.g[2], R = S.R = run(), x3 = S.x3 = function (t) { return 80 + t * 16; }, y3 = S.y3 = function (v) { return 440 - v * 16; };
    el('line', { x1: 80, x2: 570, y1: 440, y2: 440, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: 80, x2: 80, y1: 70, y2: 440, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, 72, 56, '総費用', { 'font-size': 15, fill: C.muted });
    T(g3, 560, 466, '30回', { 'font-size': 15, 'text-anchor': 'middle', fill: C.muted });
    S.l3 = R.cum.map(function (c, i) { return el('polyline', { fill: 'none', stroke: i === R.best ? C.a : C.gray, 'stroke-width': i === R.best ? 4 : 2.5 }, g3); });
    S.a3 = el('polyline', { fill: 'none', stroke: C.b, 'stroke-width': 4 }, g3);
    var end = R.alg[TT];
    S.e3 = el('g', {}, g3);
    T(S.e3, 572, y3(end) + 1, end.toFixed(1), { 'font-size': 20, 'font-weight': 700, fill: C.b });
    T(S.e3, 572, y3(R.bestTot) + 12, String(R.bestTot), { 'font-size': 20, 'font-weight': 700, fill: C.a });
    T(S.e3, 572, y3(22) + 5, '22', { 'font-size': 16, fill: C.muted });
    var bound = (1 + ETA) * R.bestTot + Math.log(5) / ETA;
    S.p3 = TZ.panel(g3, PX, 140, '5つの選択肢で30回', C.b, [['青：重みに比例して', 16, C.b, 600], ['　　選んだ総費用', 16, C.b, 600], ['橙：最良の選択肢', 16, C.a, 600], ['灰：ほかの選択肢', 16, C.muted], null, ['定理2.1 の上限は', 16], ['', 4], [bound.toFixed(1), 26, C.b, 700]]);
    TZ.note(g3, '乱数で作った費用による数値例（η = 0.3）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 84, '値との差を 0.1 以内にする反復回数', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.r4 = [['', '選択肢 10', 10], ['', '選択肢 1,000', 1000], ['', '選択肢 1,000,000', 1e6]].map(function (r, i) {
      var y = 130 + i * 108, v = Math.ceil(4 * Math.log(r[2]) / 0.01);
      T(g4, 70, y, r[1], { 'font-size': 17, fill: C.ink });
      return { w: v / 5527 * 440, r: el('rect', { x: 70, y: y + 14, width: 0, height: 40, rx: 4, fill: C.b }, g4),
        t: T(g4, 80 + v / 5527 * 440, y + 42, v.toLocaleString('en-US') + ' 回', { 'font-size': 22, 'font-weight': 700, fill: C.b }) };
    });
    S.p4 = TZ.panel(g4, PX + 10, 130, '同じ枠で解けるもの', C.b, [['ゼロサムゲーム', 16], ['線形計画の近似', 16], ['最大多品種流', 16], ['集合被覆（貪欲法）', 16], ['ブースティング', 16], null, ['相手の側は毎回', 16, C.muted], ['最適応答を返せばよい', 16, C.muted]]);
    TZ.note(g4, '定理3.1 の証明の式（4 ln n / ε²）から解説者が計算');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['最良の選択肢との1回あたりの差', '回数とともに 0 に近づく'], ['ゲームの近似解', '混合戦略で誤差 ε']],
      venue: 'THEORY OF COMPUTING 2012', title: ['The Multiplicative Weights Update Method:', 'A Meta-Algorithm and Applications'], tsize: 32,
      sub: '乗法的重み更新：1つのメタアルゴリズムとその応用', authors: ['Sanjeev Arora, Elad Hazan, Satyen Kale'], url: 'doi.org/10.4086/toc.2012.v008a006'
    });
    return S;
  }

  function setT(node, s) { node.firstChild.textContent = s; }
  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.d1.forEach(function (g, d) { g.setAttribute('opacity', seg(t, 1 + d * 0.8, 1.5 + d * 0.8)); });
    S.p1.setAttribute('opacity', seg(t, 2, 2.8));
    // scene 2: day d shown from 8.8 + d*1.2; the weight falls at the end of the day
    var u = H.clamp((t - 8.8) / 6) * 5, d = Math.min(4, Math.floor(u)), f = u >= 5 ? 1 : seg(u - d, 0.55, 0.95);
    setT(S.h2, (d + 1) + '日目');
    S.b2.forEach(function (b, i) {
      var w0 = WRONG[i] ? Math.pow(0.5, d) : 1, w1 = WRONG[i] ? w0 / 2 : 1, w = w0 + (w1 - w0) * f;
      b.r.setAttribute('width', 300 * w);
      setT(b.t, f < 0.5 ? (w0 === 1 ? '1' : '1/' + 1 / w0) : (w1 === 1 ? '1' : '1/' + 1 / w1));
    });
    S.m2.forEach(function (m, i) { m.setAttribute('opacity', seg(u, i + 0.15, i + 0.4)); });
    S.p2.setAttribute('opacity', seg(t, 9.4, 10.2));
    // scene 3
    var n = Math.floor(H.clamp((t - 17) / 4) * TT);
    var pts = function (c) { var s = ''; for (var k = 0; k <= n; k++) s += S.x3(k) + ',' + S.y3(c[k]) + ' '; return s; };
    S.l3.forEach(function (l, i) { l.setAttribute('points', pts(S.R.cum[i])); });
    S.a3.setAttribute('points', pts(S.R.alg));
    S.e3.setAttribute('opacity', seg(t, 21, 21.5));
    S.p3.setAttribute('opacity', seg(t, 16.8, 17.6));
    S.r4.forEach(function (r, i) { r.r.setAttribute('width', r.w * seg(t, 24.8 + i * 0.9, 25.8 + i * 0.9)); r.t.setAttribute('opacity', seg(t, 25.6 + i * 0.9, 26 + i * 0.9)); });
    S.p4.setAttribute('opacity', seg(t, 27.8, 28.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
