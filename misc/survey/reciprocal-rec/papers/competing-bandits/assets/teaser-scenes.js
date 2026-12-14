// ---- shared helpers for the reciprocal-rec explainer teasers (Japanese-only pages) ----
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
  return { T: T, panel: panel, pairs: pairs, renderBars: renderBars, title: title, note: note, fades: fades, tree: tree };
})();
// =====================================================================
// teaser-scenes.js — Liu, Mania, Jordan, Competing Bandits in Matching Markets (AISTATS 2020).
// Unofficial explainer.
// Scenes 1-3 are schematics with explainer-chosen toy markets (labelled 模式図). Scene 4 redraws
// Example 6 of the paper (arXiv v2): the preferences and the two matchings are the paper's.
// Colours: orange = exploration and wrong rankings that persist; blue = stable matchings reached by the platform.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'プレイヤーは腕（相手）の価値を知らず、報酬から学ぶ。同じ腕を選ぶと、<span class="B">腕が好むプレイヤー</span>だけが報酬を得る。', en: '' },
    { ja: '<span class="A">探索してから確定する</span>中央の仕組みでは、全員が各腕を同じ回数試し、推定の順位で Gale–Shapley 法を 1 回だけ回す。', en: '' },
    { ja: '<span class="B">UCB の順位</span>を毎回 Gale–Shapley 法に渡すと、各プレイヤーの後悔は O(log n) に抑えられる。', en: '' },
    { ja: 'ただし 1 人の<span class="A">誤った順位</span>が直らないまま、他のプレイヤーの後悔が n に比例して増える市場がある。', en: '' },
    { ja: '選好を学ぶバンディットと安定マッチングを組み合わせ、学習と競合の兼ね合いを定式化した研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function node(g, x, y, label, isArm) {
    if (isArm) el('rect', { x: x - 30, y: y - 22, width: 60, height: 44, rx: 8, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g);
    else el('circle', { cx: x, cy: y, r: 22, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g);
    T(g, x, y + 6, label, { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: collision on an arm =====
    var g1 = S.g[0];
    var py = [150, 260, 370], ay = [150, 260, 370];
    T(g1, 110, 92, 'プレイヤー', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g1, 470, 92, '腕', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.l1 = [];
    // p1 and p2 both pick a1, p3 picks a3
    [[0, 0, C.gray, '6 4'], [1, 0, C.b, ''], [2, 2, C.b, '']].forEach(function (l, k) {
      var a = { x1: 134, y1: py[l[0]], x2: 438, y2: ay[l[1]], stroke: l[2], 'stroke-width': 3, 'stroke-linecap': 'round' };
      if (l[3]) a['stroke-dasharray'] = l[3];
      S.l1.push({ el: el('line', a, g1), t0: 1.0 + k * 0.6 });
    });
    ['p1', 'p2', 'p3'].forEach(function (s, i) { node(g1, 110, py[i], s); });
    ['a1', 'a2', 'a3'].forEach(function (s, i) { node(g1, 470, ay[i], s, true); });
    S.pref1 = T(g1, 520, 140, 'a1 の選好：p2 ＞ p1', { 'font-size': 14, fill: C.b });
    S.r1 = el('g', {}, g1);
    T(S.r1, 110, 430, 'p1 は負けて報酬 0、p2 は報酬を観測', { 'font-size': 15, fill: C.ink, 'text-anchor': 'start' });
    S.p1 = TZ.panel(g1, PX + 60, 140, '両側に選好がある', C.b, [['プレイヤー：腕の平均報酬', 16], ['を知らず、報酬から学ぶ', 16], null, ['腕：プレイヤーの順位を', 16], ['あらかじめ持つ（既知）', 16]]);
    TZ.note(g1, '模式図（3 人のプレイヤーと 3 本の腕）');

    // ===== scene 2: explore-then-commit platform =====
    var g2 = S.g[1];
    T(g2, 70, 96, '時刻', { 'font-size': 15, fill: C.muted });
    S.cells2 = [];
    for (var k = 0; k < 9; k++) {
      var r = el('rect', { x: 70 + k * 40, y: 112, width: 36, height: 40, rx: 4, fill: C.a, 'fill-opacity': 0.25 + 0.25 * (k % 3) }, g2);
      S.cells2.push({ el: r, t0: 8.6 + k * 0.25 });
    }
    S.gs2 = el('rect', { x: 430, y: 112, width: 36, height: 40, rx: 4, fill: C.ink }, g2);
    S.cm2 = el('rect', { x: 470, y: 112, width: 0, height: 40, rx: 4, fill: C.b }, g2);
    T(g2, 70, 180, '探索：各腕を h 回ずつ（hK 回）', { 'font-size': 15, fill: C.a });
    S.lgs2 = T(g2, 448, 180, 'GS 法', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    S.lcm2 = T(g2, 500, 220, '確定：同じ組を使い続ける', { 'font-size': 15, fill: C.b });
    S.eq2 = el('g', {}, g2);
    T(S.eq2, 70, 290, '最適安定基準の後悔が O(log n)（定理 1）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    T(S.eq2, 70, 326, 'ただし h を決めるには時間の長さ n と最小の差 Δ を知る必要がある', { 'font-size': 15, fill: C.ink });
    T(S.eq2, 70, 358, '各自の後悔が、他のプレイヤーの報酬の差 Δ にも左右される（例 2）', { 'font-size': 15, fill: C.a });
    TZ.note(g2, '模式図（K = 3、h = 3 の例）');

    // ===== scene 3: GS platform with UCB rankings =====
    var g3 = S.g[2];
    var box = function (x, y, w, s, col) {
      el('rect', { x: x, y: y, width: w, height: 50, rx: 10, fill: '#fff', stroke: col, 'stroke-width': 2 }, g3);
      T(g3, x + w / 2, y + 31, s, { 'font-size': 15, 'text-anchor': 'middle', fill: col });
    };
    S.s3 = [el('g', {}, g3), el('g', {}, g3), el('g', {}, g3)];
    (function () {
      var g = S.s3[0];
      el('rect', { x: 60, y: 100, width: 170, height: 50, rx: 10, fill: '#fff', stroke: C.b, 'stroke-width': 2 }, g);
      T(g, 145, 131, 'UCB で腕を並べる', { 'font-size': 15, 'text-anchor': 'middle', fill: C.b });
      g = S.s3[1];
      el('line', { x1: 234, y1: 125, x2: 286, y2: 125, stroke: C.ink, 'stroke-width': 1.6 }, g);
      el('rect', { x: 290, y: 100, width: 190, height: 50, rx: 10, fill: '#fff', stroke: C.ink, 'stroke-width': 2 }, g);
      T(g, 385, 131, '中央で GS 法', { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
      g = S.s3[2];
      el('line', { x1: 484, y1: 125, x2: 520, y2: 125, stroke: C.ink, 'stroke-width': 1.6 }, g);
      T(g, 530, 131, '組んだ腕の報酬で更新', { 'font-size': 15, fill: C.b });
    })();
    // schematic regret curves
    var X0 = 90, Y0 = 440, W = 440, Hh = 220;
    el('line', { x1: X0, y1: Y0, x2: X0 + W, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: X0, y1: Y0, x2: X0, y2: Y0 - Hh, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, X0 + W, Y0 + 24, '時刻 n', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g3, X0 + 8, Y0 - Hh + 4, '後悔', { 'font-size': 14, fill: C.muted });
    var pts = [], lin = [];
    for (var i = 0; i <= 40; i++) {
      var u = i / 40;
      pts.push((X0 + u * W) + ',' + (Y0 - 60 * Math.log(1 + 30 * u) / Math.log(31) * 1.6));
      lin.push((X0 + u * W) + ',' + (Y0 - 200 * u));
    }
    S.lin3 = el('polyline', { points: lin.join(' '), fill: 'none', stroke: C.gray, 'stroke-width': 2.5, 'stroke-dasharray': '6 5' }, g3);
    S.log3 = el('polyline', { points: pts.join(' '), fill: 'none', stroke: C.b, 'stroke-width': 3.5 }, g3);
    S.lbl3 = T(g3, X0 + W + 6, Y0 - 98, 'O(log n)', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    S.lbll3 = T(g3, X0 + W * 0.62, Y0 - 150, 'n に比例', { 'font-size': 14, fill: C.muted });
    S.p3 = TZ.panel(g3, PX + 20, 210, '悲観安定基準の後悔', C.b, [['真の選好での安定マッチング', 15], ['のうち、自分に最も悪い相手', 15], ['との差で測る', 15], null, ['O(log n)（定理 5）', 15, C.b, 600]]);
    TZ.note(g3, '模式図（曲線の形は説明のため）');

    // ===== scene 4: Example 6 =====
    var g4 = S.g[3];
    T(g4, 60, 80, '論文の例 6 の選好', { 'font-size': 15, 'font-weight': 600, fill: C.ink });
    [['p1：a1 ＞ a2 ＞ a3', 'a1：p2 ＞ p3 ＞ p1'], ['p2：a2 ＞ a1 ＞ a3', 'a2：p1 ＞ p2 ＞ p3'], ['p3：a3 ＞ a1 ＞ a2', 'a3：p3 ＞ p1 ＞ p2']].forEach(function (r, i) {
      T(g4, 60, 114 + i * 28, r[0], { 'font-size': 15, fill: C.ink });
      T(g4, 250, 114 + i * 28, r[1], { 'font-size': 15, fill: C.muted });
    });
    function mk(g, x0, pairs, col) {
      var ys = [250, 320, 390];
      pairs.forEach(function (p) {
        el('line', { x1: x0 + 22, y1: ys[p[0]], x2: x0 + 140, y2: ys[p[1]], stroke: col, 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
      });
      ['p1', 'p2', 'p3'].forEach(function (s, i) { node(g, x0, ys[i], s); });
      ['a1', 'a2', 'a3'].forEach(function (s, i) { node(g, x0 + 170, ys[i], s, true); });
    }
    S.m4a = el('g', {}, g4); S.m4b = el('g', {}, g4);
    T(S.m4a, 60, 214, '真の選好での最適安定マッチング', { 'font-size': 14, fill: C.b });
    mk(S.m4a, 80, [[0, 0], [1, 1], [2, 2]], C.b);
    T(S.m4b, 340, 214, 'p3 が a1 ＞ a3 と誤ったとき', { 'font-size': 14, fill: C.a });
    mk(S.m4b, 360, [[0, 1], [1, 0], [2, 2]], C.a);
    S.p4 = TZ.panel(g4, PX + 30, 230, '誤りが直らない', C.a, [['p3 は a1 と組まないので', 15], ['a1 の UCB が下がらない', 15], null, ['p1 と p2 の最適安定基準の', 15], ['後悔が n に比例して増える', 15]]);
    TZ.note(g4, '論文の例 6 を作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['中央の UCB・ETC の後悔', 'O(log n)'], ['後悔の大きさ', '他人の報酬の差にも依存']],
      venue: 'AISTATS 2020', title: ['Competing Bandits in Matching Markets'], tsize: 30,
      sub: 'マッチング市場で競合するバンディット', authors: ['Lydia T. Liu, Horia Mania, Michael I. Jordan'], url: 'arxiv.org/abs/1906.05363'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.l1.forEach(function (l) { l.el.setAttribute('opacity', seg(t, l.t0, l.t0 + 0.5)); });
    S.pref1.setAttribute('opacity', seg(t, 2.8, 3.4));
    S.r1.setAttribute('opacity', seg(t, 3.6, 4.2));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    S.cells2.forEach(function (c) { c.el.setAttribute('opacity', seg(t, c.t0, c.t0 + 0.3)); });
    S.gs2.setAttribute('opacity', seg(t, 11.0, 11.4));
    S.lgs2.setAttribute('opacity', seg(t, 11.0, 11.4));
    S.cm2.setAttribute('width', 360 * seg(t, 11.6, 13.0));
    S.lcm2.setAttribute('opacity', seg(t, 12.2, 12.8));
    S.eq2.setAttribute('opacity', seg(t, 13.2, 14.0));
    S.s3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.6 + i * 0.7, 17.1 + i * 0.7)); });
    var L = S.log3.getTotalLength ? S.log3.getTotalLength() : 600;
    var u = seg(t, 18.8, 21.6);
    S.log3.setAttribute('stroke-dasharray', L + ' ' + L);
    S.log3.setAttribute('stroke-dashoffset', L * (1 - u));
    S.lin3.setAttribute('opacity', 0.9 * seg(t, 18.8, 19.4));
    S.lbl3.setAttribute('opacity', seg(t, 21.2, 21.8));
    S.lbll3.setAttribute('opacity', seg(t, 19.2, 19.8));
    S.p3.setAttribute('opacity', seg(t, 20.0, 20.8));
    S.m4a.setAttribute('opacity', seg(t, 25.4, 26.0));
    S.m4b.setAttribute('opacity', seg(t, 27.2, 27.8));
    S.p4.setAttribute('opacity', seg(t, 29.0, 29.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
