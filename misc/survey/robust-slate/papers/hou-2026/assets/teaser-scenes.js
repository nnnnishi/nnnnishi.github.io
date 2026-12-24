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
// teaser-scenes.js — Hou et al., Multi-objective Submodular Maximization with Differential Privacy
// (ECML PKDD 2026; read as arXiv 2606.05596v1). Unofficial explainer.
// Scenes 1 and 3 are toy pictures; scene 2 evaluates the exponential mechanism on toy gains; scene 4 shows the
// utility ratios printed in Tables 2 and 3 of the paper (k = 5, d = 5, epsilon = 2).
// Colours: orange = DP-MultiGreedy; blue = DP-Bicriteria.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;
  var CAPTIONS = [
    { ja: 'どの集団も取り残さないように、<span class="B">最も低い集団の便益</span>を上げる k 件を選びたい。', en: '' },
    { ja: '個人のデータを守るため、<span class="B">よい候補ほど選ばれやすいくじ</span>で要素を選ぶ。', en: '' },
    { ja: '<span class="A">件数を守る貪欲法</span>と、<span class="B">値を頭打ちにする方法</span>の2つがある。', en: '' },
    { ja: '目的が5つのときは、<span class="B">頭打ちの方法</span>が<span class="A">貪欲法</span>を4つのデータすべてで上回った。', en: '' },
    { ja: '守りを強めるほど誤差が増える。<span class="A">件数を守る保証</span>は、目的が増えると弱くなる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  var rnd = H.rng(7), GC = ['#7C8794', '#A9B3C0', '#4B5563'];

  // toy town: 3 groups of people around 3 centres; benefit = exp(-dist^2/s) to the nearest open site
  var CT = [[150, 190], [420, 190], [285, 352]], PPL = [];
  CT.forEach(function (c, g) { for (var i = 0; i < 18; i++) { var r = 62 * Math.sqrt(rnd()), a = 6.283 * rnd(); PPL.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a) * 0.8, g]); } });
  var SETS = [[[135, 180], [178, 214]], [[285, 194], [285, 322]]];
  function ben(S) {
    var s = [0, 0, 0];
    PPL.forEach(function (p) { s[p[2]] += Math.max.apply(null, S.map(function (q) { return Math.exp(-(Math.pow(p[0] - q[0], 2) + Math.pow(p[1] - q[1], 2)) / 22000); })) / 18; });
    return s;
  }
  var U = [10, 8, 5, 3, 2];
  function probs(e) { var w = U.map(function (u) { return Math.exp(e * u / 2); }), z = w.reduce(function (a, b) { return a + b; }, 0); return w.map(function (v) { return v / z; }); }

  function build(svg) {
    var S = {};
    S.g = BOUNDS.slice(0, 5).map(function () { return el('g', {}, svg); });
    // scene 1
    var g1 = S.g[0];
    T(g1, 70, 56, '3つの集団が住む町に、施設を2か所置く', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    PPL.forEach(function (p) { el('circle', { cx: p[0], cy: p[1], r: 5, fill: GC[p[2]], 'fill-opacity': 0.75 }, g1); });
    [[150, 122, 'A'], [420, 122, 'B'], [285, 440, 'C']].forEach(function (k) { T(g1, k[0], k[1], '集団 ' + k[2], { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink }); });
    S.s1 = SETS.map(function (s, r) {
      var q = el('g', {}, g1), col = r ? C.b : C.gray, b = ben(s), mn = Math.min.apply(null, b);
      s.forEach(function (c) { el('rect', { x: c[0] - 13, y: c[1] - 13, width: 26, height: 26, rx: 5, fill: r ? C.b : C.ink, stroke: '#fff', 'stroke-width': 2.5 }, q); });
      T(q, 590, 116, r ? '全体に置く' : 'A に寄せて置く', { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'middle', fill: r ? C.b : C.ink });
      el('line', { x1: 540, x2: 646, y1: 330, y2: 330, stroke: C.ink, 'stroke-width': 1.5 }, q);
      b.forEach(function (v, i) {
        el('rect', { x: 546 + i * 33, y: 330 - v * 180, width: 26, height: v * 180, rx: 3, fill: v === mn ? (r ? C.b : C.ink) : C.gray }, q);
        T(q, 559 + i * 33, 352, 'ABC'[i], { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
      });
      T(q, 593, 384, '最小 ' + mn.toFixed(2), { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'middle', fill: r ? C.b : C.ink });
      return q;
    });
    S.p1 = TZ.panel(g1, PX, 140, '便益を個人の位置で測る', C.ink, [ ['選んだ場所を公開すると、', 16], ['個人の情報が推測される', 16], ['おそれがある', 16], null, ['1人分のデータが変わっても', 16, C.b], ['結果の確率が大きく', 16, C.b], ['変わらないようにする', 16, C.b]]);
    TZ.note(g1, '解説者による模式図');
    // scene 2: exponential mechanism
    var g2 = S.g[1];
    T(g2, 70, 62, '候補を選ぶ確率（棒の下の数字は値の増分）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    el('line', { x1: 80, x2: 620, y1: 400, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    S.b2 = U.map(function (u, i) {
      T(g2, 140 + i * 104, 430, String(u), { 'font-size': 18, 'text-anchor': 'middle', fill: C.ink });
      return { e: el('rect', { x: 104 + i * 104, width: 72, rx: 4, fill: C.b }, g2), l: el('text', { x: 140 + i * 104, 'font-size': 17, 'font-weight': 600, 'text-anchor': 'middle', fill: C.b }, g2) };
    });
    S.e2 = el('text', { x: 400, y: 124, 'font-size': 30, 'font-weight': 700, fill: C.b }, g2);
    S.k2 = [T(g2, 400, 156, '守りが強く、選び方は粗い', { 'font-size': 16, fill: C.muted }), T(g2, 400, 156, '守りが弱く、最良の候補に集まる', { 'font-size': 16, fill: C.muted })];
    S.p2 = TZ.panel(g2, PX, 140, '指数メカニズム', C.b, [['増分の指数関数に比例する', 16], ['確率で1件を選ぶ', 16], null, ['ε が小さいほど、増分の', 16], ['低い候補も選ばれやすい', 16], null, ['その分、選んだ集合の値は', 16, C.muted], ['下がりやすい', 16, C.muted]]);
    TZ.note(g2, '解説者による数値例');
    // scene 3: two algorithms
    var g3 = S.g[2];
    T(g3, 70, 56, 'DP-MultiGreedy（k = 7、目的が3つの例）', { 'font-size': 17, 'font-weight': 600, fill: C.a });
    S.c3 = ['1', '1', '2', '2', '3', '3', '最低'].map(function (s, i) {
      var q = el('g', {}, g3), last = i === 6;
      el('rect', { x: 70 + i * 74 + (last ? 14 : 0), y: 78, width: 64, height: 54, rx: 8, fill: last ? C.a : '#FCEBDF', stroke: C.a, 'stroke-width': 1.6 }, q);
      T(q, 102 + i * 74 + (last ? 14 : 0), 111, s, { 'font-size': last ? 17 : 19, 'font-weight': 600, 'text-anchor': 'middle', fill: last ? '#fff' : C.a });
      return q;
    });
    T(g3, 70, 164, '目的ごとに2件ずつ選び、残りは最も低い目的のために選ぶ', { 'font-size': 16, fill: C.ink });
    T(g3, 70, 236, 'DP-Bicriteria', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    var V = [0.95, 0.5, 0.62];
    S.v3 = V;
    el('line', { x1: 90, x2: 372, y1: 450, y2: 450, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    S.b3 = V.map(function (v, i) {
      T(g3, 144 + i * 86, 474, '目的' + (i + 1), { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
      el('rect', { x: 116 + i * 86, y: 450 - v * 180, width: 56, height: v * 180, fill: '#fff', stroke: C.gray, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, g3);
      return el('rect', { x: 116 + i * 86, width: 56, fill: C.b }, g3);
    });
    S.l3 = el('line', { x1: 90, x2: 372, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '7 5' }, g3);
    S.t3 = T(g3, 382, 0, '目標 c', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    T(g3, 462, 360, '目標 c を超えた分は', { 'font-size': 16, fill: C.ink }); T(g3, 462, 386, '数えずに平均し、', { 'font-size': 16, fill: C.ink }); T(g3, 462, 412, 'c を二分探索で調べる', { 'font-size': 16, fill: C.ink });
    S.p3 = TZ.panel(g3, PX, 140, '違いは件数', C.ink, [['DP-MultiGreedy は', 16, C.a, 600], ['k 件を守る', 16], null, ['DP-Bicriteria は', 16, C.b, 600], ['k ln(d/α) 件まで増やした', 16], ['集合に保証がつく', 16], null, ['d は目的の数', 16, C.muted]]);
    TZ.note(g3, '解説者による模式図');
    // scene 4
    var g4 = S.g[3];
    T(g4, 70, 52, '最もよい方法の値を 1 とした比（k = 5、目的5つ、ε = 2）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.b4 = TZ.pairs(g4, { x0: 190, x1: 600, v0: 0, v1: 1, y0: 92, rowH: 84, t0: 25, dt: 0.7, ticks: [0, 0.5, 1], fmt: function (v) { return String(v); },
      rows: [['DBLP', 0.72, 0.94], ['Flickr', 0.75, 0.91], ['FourSquare', 0.86, 0.96], ['Gowalla', 0.95, 0.98]].map(function (r) { return { label: r[0], a: r[1], b: r[2], la: r[1].toFixed(2), lb: r[2].toFixed(2) }; }) });
    el('rect', { x: 190, y: 476, width: 16, height: 16, fill: C.a }, g4); T(g4, 212, 490, 'DP-MultiGreedy', { 'font-size': 15, fill: C.ink });
    el('rect', { x: 360, y: 476, width: 16, height: 16, fill: C.b }, g4); T(g4, 382, 490, 'DP-Bicriteria', { 'font-size': 15, fill: C.ink });
    S.p4 = TZ.panel(g4, PX, 140, '目的が2つなら', C.a, [['ε = 1 でも、4つのデータの', 16], ['すべてで DP-MultiGreedy が', 16], ['最もよい方法に並ぶ', 16], null, ['どちらの方法も k 件に', 16, C.muted], ['そろえて比べたので、', 16, C.muted], ['DP-Bicriteria の理論の', 16, C.muted], ['保証は当てはまらない', 16, C.muted]]);
    TZ.note(g4, '論文の Table 2・Table 3 の値から作図');
    // scene 5
    TZ.title(S.g[4], {
      cards: [['DP-MultiGreedy', 'k 件を守り、目的が2つで強い'], ['DP-Bicriteria', '件数を増やして最適値に近づく']],
      venue: 'ECML PKDD 2026', title: ['Multi-objective Submodular Maximization', 'with Differential Privacy'], tsize: 32,
      sub: '差分プライバシーを満たす、複数の劣モジュラ関数の同時最大化', authors: ['Ting Hou, Yanhao Wang, Yiping Wang,', 'Cen Chen, Minghao Zhao, Fan Dang'], url: 'doi.org/10.1007/978-3-032-37667-1_40'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var sw = seg(t, 3.6, 4.2);
    S.s1[0].setAttribute('opacity', seg(t, 0.9, 1.6) * (1 - sw)); S.s1[1].setAttribute('opacity', sw);
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    var e = Math.pow(10, -1 + 1.301 * seg(t, 9.4, 13.6)), p = probs(e);
    S.b2.forEach(function (b, i) { var h = p[i] * 250; b.e.setAttribute('y', 400 - h); b.e.setAttribute('height', h); b.l.setAttribute('y', 392 - h); b.l.textContent = p[i].toFixed(2); });
    S.e2.textContent = 'ε = ' + e.toFixed(1);
    S.k2[0].setAttribute('opacity', 1 - seg(t, 11.2, 11.7)); S.k2[1].setAttribute('opacity', seg(t, 12.2, 12.7));
    S.p2.setAttribute('opacity', seg(t, 9, 9.8));
    S.c3.forEach(function (q, i) { q.setAttribute('opacity', seg(t, 16.8 + i * 0.3, 17.1 + i * 0.3)); });
    var c = t < 19.4 ? 0.8 : t < 20.6 ? 0.8 - 0.4 * seg(t, 19.4, 19.9) : t < 21.5 ? 0.4 + 0.2 * seg(t, 20.6, 21.0) : 0.6 - 0.1 * seg(t, 21.5, 21.9), y = 450 - c * 180;
    S.b3.forEach(function (b, i) { var h = Math.min(S.v3[i], c) * 180; b.setAttribute('y', 450 - h); b.setAttribute('height', h); });
    S.l3.setAttribute('y1', y); S.l3.setAttribute('y2', y); S.t3.setAttribute('transform', 'translate(0,' + (y + 6) + ')');
    S.p3.setAttribute('opacity', seg(t, 19, 19.8));
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 28.6, 29.4));
  }
  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
