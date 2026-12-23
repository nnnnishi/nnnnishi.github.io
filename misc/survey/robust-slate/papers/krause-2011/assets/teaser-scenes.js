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
// teaser-scenes.js — Krause, Roper & Golovin, Randomized Sensing in Adversarial Environments (IJCAI 2011).
// Unofficial explainer. Scene 1 is a schematic; scene 2 is the two-location example of Section 2 of the paper;
// scene 3 runs RSENSE (greedy best response, k = 2, T = 24) on toy numbers made for this page.
// Scene 4 shows figures stated in the text of the paper.
// Colours: orange = one fixed set / the adversary's weights; blue = RSENSE and its distribution.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">観測する場所を固定する</span>と、敵はそれを見て穴を狙える。', en: '' },
    { ja: '場所が2つで観測が1つなら、固定では最悪値が 0 になる。<span class="B">半々の確率で選べば</span> 1/2 に上がる。', en: '' },
    { ja: 'RSENSE は<span class="A">敵の重み</span>に合わせて集合を選び、検知できたシナリオの重みを下げる。選んだ集合を<span class="B">等確率で引く</span>。', en: '' },
    { ja: '捜索救助の実験では、線形計画を使う方法で約8時間かかる規模を<span class="B">約8分</span>で解いた。', en: '' },
    { ja: '保証は集合の確率分布に対するもので、引いた1つの集合に対するものではない。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  // scene 3 toy: 5 places x 5 scenarios, k = 2
  var P = [[0.9, 0.1, 0, 0, 0], [0, 0.8, 0.2, 0, 0], [0, 0, 0.9, 0.1, 0], [0, 0, 0, 0.7, 0.2], [0.1, 0, 0, 0, 0.8]];
  var N = ['a', 'b', 'c', 'd', 'e'], ALL = [0, 1, 2, 3, 4], TT = 24, K = 2;
  function F(S, i) { return 1 - S.reduce(function (q, j) { return q * (1 - P[j][i]); }, 1); }
  function solve() {
    var beta = 1 / (1 + Math.sqrt(2 * Math.log(5) / TT)), Q = [0.2, 0.2, 0.2, 0.2, 0.2];
    var out = { Q: [], S: [], sets: [], avg: [0, 0, 0, 0, 0] };
    for (var t = 0; t < TT; t++) {
      var S = [];
      for (var r = 0; r < K; r++) {
        var b = -1, bv = -1;
        ALL.forEach(function (j) {
          if (S.indexOf(j) >= 0) return;
          var v = Q.reduce(function (s, q, i) { return s + q * F(S.concat(j), i); }, 0);
          if (v > bv + 1e-12) { bv = v; b = j; }
        });
        S.push(b);
      }
      S.sort(); var key = S.join('');
      if (out.sets.indexOf(key) < 0) out.sets.push(key);
      out.Q.push(Q.slice()); out.S.push(S);
      ALL.forEach(function (i) { out.avg[i] += F(S, i) / TT; });
      Q = Q.map(function (q, i) { return q * Math.pow(beta, F(S, i)); });
      var z = Q.reduce(function (a, c) { return a + c; }); Q = Q.map(function (q) { return q / z; });
    }
    return out;
  }

  function build(svg) {
    var S = {};
    S.g = ALL.map(function () { return el('g', {}, svg); });

    // ===== scene 1: 5 x 4 grid of places, 4 fixed cameras, the adversary walks to an unwatched cell =====
    var g1 = S.g[0], fix = [1, 7, 10, 16];
    for (var n = 0; n < 20; n++) {
      var x = 80 + (n % 5) * 104, y = 80 + Math.floor(n / 5) * 96, on = fix.indexOf(n) >= 0;
      el('rect', { x: x, y: y, width: 92, height: 84, rx: 8, fill: on ? '#FCEBDF' : '#fff', stroke: on ? C.a : C.hair, 'stroke-width': on ? 2 : 1.5 }, g1);
      if (on) T(g1, x + 46, y + 48, '観測', { 'font-size': 17, 'font-weight': 600, 'text-anchor': 'middle', fill: C.a });
    }
    S.d1 = el('circle', { cx: 0, cy: 0, r: 20, fill: C.ink }, g1);
    S.dt1 = T(g1, 0, 0, '敵', { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'middle', fill: '#fff' });
    S.p1 = TZ.panel(g1, PX, 140, '1つに固定すると', C.a, [['敵は、観測していない', 16], ['場所を選べばよい', 16], null, ['1つの集合に決める問題は', 16, C.muted], ['近似することも難しい', 16, C.muted], ['（Krause ら 2008）', 16, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: two locations =====
    var g2 = S.g[1];
    T(g2, 330, 92, 'シナリオ1', { 'font-size': 16, 'text-anchor': 'middle', fill: C.muted });
    T(g2, 440, 92, 'シナリオ2', { 'font-size': 16, 'text-anchor': 'middle', fill: C.muted });
    T(g2, 580, 92, '最悪値', { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'middle', fill: C.ink });
    S.r2 = [['場所1に固定', '1', '0', '0', C.a], ['場所2に固定', '0', '1', '0', C.a], ['半々の確率で選ぶ', '1/2', '1/2', '1/2', C.b]].map(function (r, i) {
      var g = el('g', {}, g2), y = 170 + i * 112;
      el('rect', { x: 70, y: y - 52, width: 580, height: 90, rx: 10, fill: r[4] === C.b ? C.bsoft : '#fff', stroke: r[4], 'stroke-width': 1.5 }, g);
      T(g, 94, y + 2, r[0], { 'font-size': 18, 'font-weight': 600, fill: r[4] });
      [330, 440].forEach(function (x, k) { T(g, x, y + 4, r[k + 1], { 'font-size': 24, 'text-anchor': 'middle', fill: C.ink }); });
      T(g, 580, y + 8, r[3], { 'font-size': 36, 'font-weight': 700, 'text-anchor': 'middle', fill: r[4] });
      return g;
    });
    S.p2 = TZ.panel(g2, PX, 140, '確率的に選ぶ', C.b, [['敵は確率の配分を知る。', 16], ['しかし、今回どちらを', 16], ['観測するかは知らない', 16], null, ['値は検知できる確率', 16, C.muted], ['（期待値）', 16, C.muted]]);
    TZ.note(g2, '論文の第2節の例から作図');

    // ===== scene 3 =====
    var g3 = S.g[2], sol = S.sol = solve();
    T(g3, 70, 74, 'シナリオの重み', { 'font-size': 17, 'font-weight': 600, fill: C.a });
    S.b3 = ALL.map(function (i) {
      T(g3, 93 + i * 58, 262, String(i + 1), { 'font-size': 16, 'text-anchor': 'middle', fill: C.ink });
      return el('rect', { x: 74 + i * 58, y: 240, width: 38, height: 0, rx: 4, fill: C.a }, g3);
    });
    el('line', { x1: 66, x2: 356, y1: 240, y2: 240, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, 420, 74, '今回選ぶ2か所', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    S.c3 = ALL.map(function (i) {
      var x = 420 + (i % 3) * 74, y = 104 + Math.floor(i / 3) * 74;
      var r = el('rect', { x: x, y: y, width: 60, height: 60, rx: 8, fill: '#fff', stroke: C.hair, 'stroke-width': 1.8 }, g3);
      T(g3, x + 30, y + 37, N[i], { 'font-size': 19, 'text-anchor': 'middle', fill: C.ink });
      return r;
    });
    S.h3 = T(g3, 70, 310, '選んだ集合と回数（24回）', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    S.t3 = sol.sets.map(function (k, i) {
      var x = 70 + i * 114, g = el('g', {}, g3);
      el('rect', { x: x, y: 330, width: 100, height: 40, rx: 8, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, g);
      T(g, x + 50, 356, k.split('').map(function (j) { return N[+j]; }).join('　'), { 'font-size': 17, 'text-anchor': 'middle', fill: C.ink });
      return { key: k, bars: [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (m) { return el('rect', { x: x + 4 + m * 10.5, y: 382, width: 7.5, height: 26, rx: 2, fill: C.b }, g); }) };
    });
    S.v3 = T(g3, 70, 456, '最悪のシナリオでの検知確率：固定した2か所では 0、この分布では ' + Math.min.apply(null, sol.avg).toFixed(2), { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.p3 = TZ.panel(g3, PX, 140, 'RSENSE', C.b, [['1. 重みつき平均が大きい', 16], ['　 集合を貪欲法で選ぶ', 16], ['2. 検知できたシナリオの', 16], ['　 重みを下げる', 16], ['3. 選んだ集合を等確率で', 16], ['　 引く分布を返す', 16], null, ['重みつき平均を α 倍で', 16, C.muted], ['近似できれば、最悪値も', 16, C.muted], ['α 倍で近似できる', 16, C.muted]]);
    TZ.note(g3, '小さな数値例による模式図');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 330, 82, '比較法', { 'font-size': 16, 'font-weight': 600, fill: C.a });
    T(g4, 520, 82, 'RSENSE', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    S.r4 = [
      ['捜索救助の計算時間', '64 か所を選ぶ', '約8時間', '約8分', '線形計画', ''],
      ['環境モニタリング', '同程度の分散の減少に', '20', '10', 'SATURATE', '要る観測の数'],
      ['捜索救助の検知確率', '最悪の地点で比べる', '0', '最大に近い', '120 か所以下', '100 か所']
    ].map(function (r, i) {
      var g = el('g', {}, g4), y = 146 + i * 116;
      T(g, 70, y - 4, r[0], { 'font-size': 18, 'font-weight': 600, fill: C.ink });
      T(g, 70, y + 24, r[1], { 'font-size': 15, fill: C.muted });
      if (i === 1) T(g, 70, y + 46, r[5], { 'font-size': 15, fill: C.muted });
      T(g, 330, y + 6, r[2], { 'font-size': 32, 'font-weight': 700, fill: C.a });
      T(g, 330, y + 34, r[4], { 'font-size': 15, fill: C.a });
      T(g, 520, y + 6, r[3], { 'font-size': i === 2 ? 26 : 32, 'font-weight': 700, fill: C.b });
      if (i === 2) T(g, 520, y + 34, r[5], { 'font-size': 15, fill: C.b });
      el('line', { x1: 70, x2: 670, y1: y + 62, y2: y + 62, stroke: C.hair, 'stroke-width': 1.5 }, g);
      return g;
    });
    S.p4 = TZ.panel(g4, PX + 25, 140, '比べた相手', C.ink, [['線形計画：同じく確率的に', 15], ['選ぶ方法（Halvorson ら）', 15], null, ['SATURATE：1つの集合に', 15], ['決める方法（Krause ら）', 15], null, ['センサーが少なければ', 15, C.muted], ['線形計画のほうが速い', 15, C.muted]]);
    TZ.note(g4, '論文の本文の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['集合の確率分布', '最適な分布の α 倍 − ε'], ['引いた1つの集合', '保証はない']],
      venue: 'IJCAI 2011', title: ['Randomized Sensing', 'in Adversarial Environments'], tsize: 34,
      sub: '敵がいる環境での、確率的な観測の選択', authors: ['Andreas Krause, Alex Roper, Daniel Golovin'], url: 'doi.org/10.5591/978-1-57735-516-8/ijcai11-356'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1: the adversary visits unwatched cells
    var free = [12, 4, 8, 19, 13], a = H.clamp((t - 1.6) / 5.4) * (free.length - 1), i = Math.min(free.length - 2, Math.floor(a)), f = seg(a - i, 0.45, 1);
    var cx = function (n) { return 80 + (n % 5) * 104 + 46; }, cy = function (n) { return 80 + Math.floor(n / 5) * 96 + 42; };
    var x = cx(free[i]) + (cx(free[i + 1]) - cx(free[i])) * f, y = cy(free[i]) + (cy(free[i + 1]) - cy(free[i])) * f, op = seg(t, 1.2, 1.8);
    S.d1.setAttribute('cx', x); S.d1.setAttribute('cy', y); S.d1.setAttribute('opacity', op);
    S.dt1.setAttribute('transform', 'translate(' + x + ',' + (y + 6) + ')'); S.dt1.setAttribute('opacity', op);
    S.p1.setAttribute('opacity', seg(t, 2.2, 3));
    S.r2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.8 + i * 1.1, 9.5 + i * 1.1)); });
    S.p2.setAttribute('opacity', seg(t, 11.6, 12.4));
    // scene 3: one round every 0.2 s from 17.2
    var u = H.clamp((t - 17.2) / 4.6) * TT, r = Math.min(TT - 1, Math.floor(u)), done = u >= TT;
    S.b3.forEach(function (b, i) { var h = S.sol.Q[r][i] * 480; b.setAttribute('height', h); b.setAttribute('y', 240 - h); });
    S.c3.forEach(function (c, i) {
      var on = t > 17 && S.sol.S[r].indexOf(i) >= 0;
      c.setAttribute('fill', on ? C.bsoft : '#fff'); c.setAttribute('stroke', on ? C.b : C.hair);
    });
    var upto = done ? TT : t > 17.2 ? r + 1 : 0;
    S.t3.forEach(function (s) {
      var c = 0; for (var q = 0; q < upto; q++) if (S.sol.S[q].join('') === s.key) c++;
      s.bars.forEach(function (b, m) { b.setAttribute('opacity', m < c ? 1 : 0); });
    });
    S.v3.setAttribute('opacity', seg(t, 21.8, 22.3));
    S.p3.setAttribute('opacity', seg(t, 16.8, 17.6));
    S.r4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.8 + i * 0.9, 25.5 + i * 0.9)); });
    S.p4.setAttribute('opacity', seg(t, 27.8, 28.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
