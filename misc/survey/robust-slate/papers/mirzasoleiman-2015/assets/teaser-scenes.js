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
// teaser-scenes.js — Mirzasoleiman et al., Lazier Than Lazy Greedy (AAAI 2015; read as arXiv 1409.7938v3).
// Unofficial explainer. Scenes 1-3 are toy pictures (random values made for this page); scene 4 evaluates the
// formulas nk and n ln(1/eps) of the paper for n = 10,000.
// Colours: orange = look at every candidate; blue = look at a random sample.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;
  var CAPTIONS = [
    { ja: '貪欲法は1件選ぶたびに<span class="A">全部の候補を調べる</span>ので、選ぶ件数が増えるほど時間がかかる。', en: '' },
    { ja: '毎回いちばんよい候補でなくても、<span class="B">最適な集合のどれか1つ</span>が調べる候補に入っていれば足りる。', en: '' },
    { ja: '論文の方法は候補を<span class="B">無作為に抜き出し</span>、その中で値の増分が最大のものを足す。', en: '' },
    { ja: '関数を評価する回数は<span class="B">選ぶ件数を増やしても変わらない</span>。', en: '' },
    { ja: '選んだ k 件以下の1つの集合の値は乱数について平均すると最適値の <span class="B">1−1/e−ε</span> 倍以上になる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690, NX = 20, NY = 10, N = NX * NY, K = 10, SZ = 46;
  var rnd = H.rng(11), val = [], sam = [], i, j;
  for (i = 0; i < N; i++) val.push(rnd());
  function sample(m, ex) { var a = [], q; while (a.length < m) { q = Math.floor(rnd() * N); if (a.indexOf(q) < 0 && ex.indexOf(q) < 0) a.push(q); } return a; }
  var rank = val.map(function (v, q) { return q; }).sort(function (a, b) { return val[b] - val[a]; });
  var OPT = sample(K, []), pick = [];
  for (i = 0; i < K; i++) { var s0 = sample(SZ, pick); sam.push(s0); pick.push(s0.slice().sort(function (a, b) { return val[b] - val[a]; })[0]); }
  var S2 = sample(SZ - 2, OPT).concat([OPT[3], OPT[7]]);

  function field(g, y0) {
    var a = [];
    for (var q = 0; q < N; q++) a.push(el('circle', { cx: 84 + (q % NX) * 29, cy: y0 + Math.floor(q / NX) * 29, r: 7, fill: '#fff', stroke: C.gray, 'stroke-width': 1.6 }, g));
    return a;
  }
  function paint(c, f, s, r, o) { c.setAttribute('fill', f); c.setAttribute('stroke', s); c.setAttribute('r', r); c.setAttribute('fill-opacity', o == null ? 1 : o); }

  function build(svg) {
    var S = {};
    S.g = BOUNDS.slice(0, 5).map(function () { return el('g', {}, svg); });
    // scene 1
    var g1 = S.g[0];
    T(g1, 72, 66, '候補 200 個から 10 件を選ぶ例', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.f1 = field(g1, 104);
    T(g1, 72, 444, '調べた回数の合計', { 'font-size': 17, fill: C.muted });
    S.n1 = el('text', { x: 72, y: 490, 'font-size': 38, 'font-weight': 700, fill: C.a }, g1);
    S.p1 = TZ.panel(g1, PX, 140, '貪欲法', C.a, [['1. 残りの候補を全部調べる', 16], ['2. 増分が最大のものを足す', 16], ['3. k 件になるまで繰り返す', 16], null, ['回数はおよそ', 16], ['候補の数 × 選ぶ件数', 17, C.a, 600], null, ['Lazy Greedy は前の計算を', 16, C.muted], ['使って調べる数を減らすが、', 16, C.muted], ['データが増えると動かせない', 16, C.muted]]);
    TZ.note(g1, '解説者による模式図');
    // scene 2
    var g2 = S.g[1];
    T(g2, 72, 66, '最適な集合の 10 件（濃い青）と、抜き出した 46 個（薄い青）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.f2 = field(g2, 104);
    S.t2 = T(g2, 72, 450, '重なった2つ（大きい点）のどちらかを足せばよい', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    S.p2 = TZ.panel(g2, PX, 140, '1件目を選ぶとき', C.b, [['(n/k) ln(1/ε) 個を抜き出せば、', 15], ['最適な集合と重ならない確率は', 15], ['ε 以下になる', 17, C.b, 600], null, ['どれが最適な集合の要素かは', 15], ['分からないが、抜き出した中で', 15], ['最もよいものを足せば、それと', 15], ['同じかそれ以上に改善する', 15], null, ['n=200、k=10、ε=0.1 の例', 15, C.muted]]);
    TZ.note(g2, '解説者による模式図');
    // scene 3
    var g3 = S.g[2];
    S.h3 = el('text', { x: 72, y: 66, 'font-size': 17, 'font-weight': 600, fill: C.ink }, g3);
    S.f3 = field(g3, 104);
    T(g3, 72, 444, '調べた回数の合計', { 'font-size': 17, fill: C.muted });
    S.n3 = el('text', { x: 72, y: 490, 'font-size': 38, 'font-weight': 700, fill: C.b }, g3);
    S.p3 = TZ.panel(g3, PX, 140, 'Stochastic-Greedy', C.b, [['1. 候補を無作為に抜き出す', 16], ['　 （薄い青）', 16], ['2. その中で増分が最大の', 16], ['　 ものを足す（濃い青）', 16], ['3. k 件になるまで繰り返す', 16], null, ['k が大きいほど、1回に', 16], ['抜き出す数を減らせる', 16], null, ['増分は1件足すたびに変わるが、', 15, C.muted], ['この図では固定している', 15, C.muted]]);
    TZ.note(g3, '解説者による模式図');
    // scene 4: log axis 1e4..3e6
    var g4 = S.g[3], sc = function (v) { return 190 + (Math.log(v) / Math.LN10 - 4) * 176; };
    T(g4, 72, 66, '関数を評価する回数の上限（候補 10,000 個、対数目盛）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    [[1e4, '1万'], [1e5, '10万'], [1e6, '100万']].forEach(function (k) {
      el('line', { x1: sc(k[0]), x2: sc(k[0]), y1: 96, y2: 420, stroke: C.hair, 'stroke-width': 1 }, g4);
      T(g4, sc(k[0]), 444, k[1], { 'font-size': 14, 'text-anchor': 'middle', fill: C.muted });
    });
    el('line', { x1: 190, x2: 190, y1: 96, y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.b4 = [];
    [10, 50, 200].forEach(function (k, a) {
      var y = 108 + a * 106;
      T(g4, 176, y + 45, k + ' 件選ぶ', { 'font-size': 16, 'text-anchor': 'end', fill: C.ink });
      [[k * 1e4, C.a, ['10万回', '50万回', '200万回'][a]], [1e4 * Math.log(10), C.b, '約2.3万回']].forEach(function (b, q) {
        S.b4.push({ e: el('rect', { x: 190, y: y + q * 40, width: 0, height: 34, rx: 3, fill: b[1] }, g4), w: sc(b[0]) - 190, l: T(g4, sc(b[0]) + 8, y + 23 + q * 40, b[2], { 'font-size': 15, 'font-weight': 600, fill: b[1] }), t0: 25 + a * 1.1 + q * 0.4 });
      });
    });
    el('rect', { x: 190, y: 466, width: 16, height: 16, fill: C.a }, g4); T(g4, 212, 480, '貪欲法', { 'font-size': 15, fill: C.ink });
    el('rect', { x: 300, y: 466, width: 16, height: 16, fill: C.b }, g4); T(g4, 322, 480, '論文の方法（ε = 0.1）', { 'font-size': 15, fill: C.ink });
    S.p4 = TZ.panel(g4, PX + 15, 140, '論文の実験では', C.b, [['Lazy Greedy とほぼ同じ', 16], ['値を、ずっと少ない回数で', 16], ['得た', 16], null, ['画像 5 万枚のデータでは', 16], ['Lazy Greedy を動かせず、', 16], ['論文の方法は動いた', 16]]);
    TZ.note(g4, '論文の式 nk と n ln(1/ε) から解説者が計算');
    // scene 5
    TZ.title(S.g[4], {
      cards: [['評価の回数', 'n ln(1/ε)、k によらない'], ['保証（期待値）', '最適値の 1−1/e−ε 倍']],
      venue: 'AAAI 2015', title: ['Lazier Than Lazy Greedy'], tsize: 36,
      sub: 'Lazy Greedy よりさらに計算を省く貪欲法', authors: ['Baharan Mirzasoleiman, Ashwinkumar Badanidiyuru,', 'Amin Karbasi, Jan Vondrák, Andreas Krause'], url: 'doi.org/10.1609/aaai.v29i1.9486'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var u = H.clamp((t - 0.8) / 5.6) * K, r = Math.min(K - 1, Math.floor(u)), f = H.clamp(u - r) * 1.25, done = u >= K, q;
    for (q = 0; q < N; q++) {
      var rk = rank.indexOf(q), row = (q % N) / N;
      if (rk < r || (rk === r && (f > 1 || done))) paint(S.f1[q], C.a, C.a, 10);
      else if (t > 0.8 && !done && row < f) paint(S.f1[q], C.a, C.a, 7, 0.4);
      else paint(S.f1[q], '#fff', C.gray, 7);
    }
    S.n1.textContent = done ? '約 2,000 回' : '約 ' + Math.round((r + Math.min(1, f)) * 200).toLocaleString('en-US') + ' 回';
    S.p1.setAttribute('opacity', seg(t, 1.6, 2.4));

    var a2 = seg(t, 8.8, 9.6), b2 = seg(t, 10.6, 11.4), c2 = seg(t, 12.2, 12.8);
    for (q = 0; q < N; q++) {
      var o = OPT.indexOf(q) >= 0, m = S2.indexOf(q) >= 0;
      if (o && m) paint(S.f2[q], H.mix('#FFFFFF', C.b, a2), C.b, 7 + 4 * c2);
      else if (o) paint(S.f2[q], H.mix('#FFFFFF', C.b, a2), H.mix(C.gray, C.b, a2), 7);
      else if (m) paint(S.f2[q], C.b, H.mix(C.gray, C.b, b2), 7, 0.3 * b2);
      else paint(S.f2[q], '#fff', C.gray, 7);
    }
    S.t2.setAttribute('opacity', c2);
    S.p2.setAttribute('opacity', seg(t, 11, 11.8));

    var w = H.clamp((t - 16.8) / 5.6) * K, r3 = Math.min(K - 1, Math.floor(w)), f3 = w - r3, end = w >= K;
    for (q = 0; q < N; q++) {
      var p = pick.indexOf(q);
      if (p >= 0 && (p < r3 || (p === r3 && (f3 > 0.5 || end)))) paint(S.f3[q], C.b, C.b, 10);
      else if (t > 16.8 && !end && sam[r3].indexOf(q) >= 0) paint(S.f3[q], C.b, C.b, 7, 0.3);
      else paint(S.f3[q], '#fff', C.gray, 7);
    }
    S.h3.textContent = end ? '10 件を選び終えた' : (r3 + 1) + ' 件目：46 個を抜き出して選ぶ';
    S.n3.textContent = Math.min(K, r3 + 1) * SZ * (t > 16.8 ? 1 : 0) + ' 回';
    S.p3.setAttribute('opacity', seg(t, 17.2, 18));

    S.b4.forEach(function (b) { b.e.setAttribute('width', b.w * seg(t, b.t0, b.t0 + 0.7)); b.l.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9)); });
    S.p4.setAttribute('opacity', seg(t, 28.6, 29.4));
  }
  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
