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
// teaser-scenes.js — Chang et al., Latent User Intent Modeling for Sequential Recommenders (WWW 2023 Companion).
// Unofficial explainer. Scenes 1–3 are schematics; scene 3 draws one-dimensional Gaussians p(z|x) and q(z|x,y).
// Scene 4 draws the means and 95% confidence intervals stated in Section 5.
// Colours: orange = recommenders that use only the item-level history, and hand-defined intents; blue = the latent intent z.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">見てきたものの履歴</span>が同じでも、サービスを開いたときに求めるものは違うことがある。', en: '' },
    { ja: '意図の一覧を<span class="A">人手で決める方法</span>は、多面的で本人も意識しない推薦の意図には使いにくい。', en: '' },
    { ja: '意図を観測できない変数とし、<span class="B">過去の行動から推定した分布</span>から1つ引いて推薦に使う。', en: '' },
    { ja: '数十億人が使うサービスの3週間の実験で、楽しさと多様性の指標が<span class="B">わずかに</span>上がった。', en: '' },
    { ja: '意図の分布は推薦のときまで残るが、使うのは引いた1つの値で、リストの組合せは最適化しない。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 700;

  function box(g, x, y, w, h, s, o) {
    var q = el('g', {}, g);
    el('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: o.f || C.panel, stroke: o.s || C.gray, 'stroke-width': 1.6 }, q);
    T(q, x + w / 2, y + h / 2 + 6, s, { 'font-size': o.z || 16, 'text-anchor': 'middle', fill: o.c || C.ink, 'font-weight': o.c ? 650 : 400 });
    return q;
  }
  var OR = { f: '#FCEBDF', s: C.a, c: C.a }, BL = { f: C.bsoft, s: C.b, c: C.b };
  function gauss(mu, sd, x0, k, base, hgt) {
    var d = '', i, u, x;
    for (i = 0; i <= 80; i++) { u = -3 + 6 * i / 80; x = mu + u * sd; d += (i ? 'L' : 'M') + (x0 + x * k).toFixed(1) + ' ' + (base - hgt / sd * Math.exp(-u * u / 2)).toFixed(1); }
    return d;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 112, '見てきたもの', { 'font-size': 18, 'font-weight': 650, fill: C.a });
    S.h1 = ['音楽', '料理', '音楽', '旅行'].map(function (s, i) { return box(g1, 200 + i * 100, 82, 90, 50, s, OR); });
    S.w1 = [['今日の朝', '前回の続きを見たい'], ['今日の昼', '新しいものを探したい'], ['今日の夜', '背景に音楽を流したい']].map(function (r, i) {
      var q = el('g', {}, g1), y = 190 + i * 84;
      T(q, 70, y + 34, r[0], { 'font-size': 18, 'font-weight': 650, fill: C.ink });
      el('path', { d: 'M168 ' + (y + 28) + 'H236M226 ' + (y + 20) + 'L236 ' + (y + 28) + 'L226 ' + (y + 36), stroke: C.b, 'stroke-width': 2.2, fill: 'none' }, q);
      box(q, 250, y, 260, 56, r[1], { f: C.bsoft, s: C.b, c: C.b, z: 17 });
      return q;
    });
    S.p1 = TZ.panel(g1, PX, 200, '意図', C.b, [['利用者が今、サービスに', 16], ['求めていること', 16], null, ['アイテムの履歴だけでは', 16], ['直接には分からない', 16]]);
    TZ.note(g1, '模式図（意図は論文の例、時間帯は説明用）');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 70, 100, '検索の意図の分類', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    S.s2 = ['サイトに行く', '情報を得る', '取引をする'].map(function (s, i) { return box(g2, 70 + i * 185, 120, 165, 60, s, {}); });
    S.t2 = T(g2, 70, 250, '推薦の意図の分類', { 'font-size': 18, 'font-weight': 650, fill: C.a });
    S.r2 = ['続きを見る', '新しいもの', '？', '？', '？', '？'].map(function (s, i) { return box(g2, 70 + (i % 3) * 185, 270 + Math.floor(i / 3) * 76, 165, 60, s, OR); });
    S.p2 = TZ.panel(g2, PX, 150, '人手で決めるには', C.a, [['専門家の知識が要る', 16], null, ['推薦の意図は多面的で、', 16], ['本人が意識していない', 16], ['ことも多い', 16]]);
    TZ.note(g2, '模式図');

    // ===== scene 3 =====
    var g3 = S.g[2];
    S.x3 = box(g3, 70, 76, 200, 56, '過去の行動 x', {});
    S.y3 = box(g3, 390, 76, 200, 56, 'この先の行動 y', {});
    el('line', { x1: 60, x2: 610, y1: 370, y2: 370, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, 600, 396, '意図 z', { 'font-size': 16, 'text-anchor': 'end', fill: C.muted });
    S.q3 = el('path', { fill: 'none', stroke: C.muted, 'stroke-width': 2.6, 'stroke-dasharray': '7 5' }, g3);
    S.c3 = el('path', { fill: C.bsoft, 'fill-opacity': 0.6, stroke: C.b, 'stroke-width': 3 }, g3);
    S.ql = T(g3, 446, 172, 'x と y から推定', { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'middle', fill: C.muted });
    S.cg = el('g', {}, g3); S.cl = T(S.cg, 0, 0, 'x だけから推定', { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'middle', fill: C.b });
    S.d3 = el('g', {}, g3);
    S.dl = el('line', { y1: 370, y2: 424, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '4 4' }, S.d3);
    S.dc = el('circle', { cy: 370, r: 9, fill: C.b }, S.d3);
    S.db = box(S.d3, 180, 426, 280, 50, '引いた z を推薦モデルに渡す', BL);
    S.p3 = TZ.panel(g3, PX, 130, '学習のとき', C.ink, [['この先の行動も見て', 16], ['推定した意図に近づける', 16]]);
    S.p3b = TZ.panel(g3, PX, 290, '推薦のとき', C.b, [['この先の行動はまだ', 16], ['分からないので、', 16], ['x だけから推定する', 16]]);
    TZ.note(g3, '模式図（z を1次元で描いた例）');

    // ===== scene 4 =====
    var g4 = S.g[3], sx = function (v) { return 230 + v / 0.15 * 400; };
    S.sx = sx;
    [0, 0.05, 0.1, 0.15].forEach(function (v) {
      el('line', { x1: sx(v), x2: sx(v), y1: 110, y2: 350, stroke: v ? C.hair : C.ink, 'stroke-width': v ? 1 : 1.6 }, g4);
      el('text', { x: sx(v), y: 376, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g4).textContent = v ? '+' + v.toFixed(2) + '%' : '0';
    });
    S.r4 = [['楽しさ', 0.07, 0.02, 0.11, 180], ['多様性', 0.10, 0.08, 0.13, 290]].map(function (r) {
      T(g4, 212, r[4] + 6, r[0], { 'font-size': 18, 'font-weight': 650, 'text-anchor': 'end', fill: C.ink });
      var q = el('g', {}, g4);
      el('path', { d: 'M' + sx(r[2]) + ' ' + r[4] + 'H' + sx(r[3]) + 'M' + sx(r[2]) + ' ' + (r[4] - 10) + 'v20M' + sx(r[3]) + ' ' + (r[4] - 10) + 'v20', stroke: C.b, 'stroke-width': 3, fill: 'none' }, q);
      el('circle', { cx: sx(r[1]), cy: r[4], r: 9, fill: C.b }, q);
      T(q, sx(r[1]), r[4] - 24, '+' + r[1].toFixed(2) + '%', { 'font-size': 20, 'font-weight': 650, 'text-anchor': 'middle', fill: C.b });
      return q;
    });
    S.p4 = TZ.panel(g4, PX, 150, '意図の有無を比べた変化', C.b, [['点：平均', 16], ['線：95% 信頼区間', 16], null, ['多様性は、利用者が', 16, C.muted], ['関わった話題の', 16, C.muted], ['種類の数で測る', 16, C.muted]]);
    TZ.note(g4, '論文の 5 節の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['意図', '確率分布で表す'], ['推薦のとき', '分布から1つ引いて使う']],
      venue: 'WWW 2023 COMPANION', title: ['Latent User Intent Modeling', 'for Sequential Recommenders'],
      sub: '系列推薦のための、利用者の潜在的な意図のモデル化',
      authors: ['Bo Chang, Alexandros Karatzoglou, Yuyan Wang,', 'Can Xu, Ed H. Chi, Minmin Chen'], url: 'arxiv.org/abs/2211.09832'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var op = function (e, a) { e.setAttribute('opacity', seg(t, a, a + 0.5)); };
    S.h1.forEach(function (q, i) { op(q, 0.6 + i * 0.25); });
    S.w1.forEach(function (q, i) { op(q, 2.2 + i * 0.8); }); op(S.p1, 4.8);
    S.s2.forEach(function (q, i) { op(q, 8.7 + i * 0.25); });
    op(S.t2, 10.3); S.r2.forEach(function (q, i) { op(q, 10.6 + i * 0.3); }); op(S.p2, 12);
    // scene 3: p(z|x) starts away from q(z|x,y) and is pulled towards it; then one z is drawn from p
    op(S.x3, 16.3); op(S.y3, 17.2);
    var m = H.ease(seg(t, 18.6, 20.6)), mu = 2.1 + 1.1 * m, sd = 0.8 - 0.1 * m;
    S.c3.setAttribute('d', gauss(mu, sd, 110, 80, 370, 118)); op(S.c3, 16.6);
    S.q3.setAttribute('d', gauss(4.2, 0.65, 110, 80, 370, 118)); S.q3.setAttribute('opacity', seg(t, 17.4, 18) * (1 - 0.65 * seg(t, 20.8, 21.3)));
    S.ql.setAttribute('opacity', seg(t, 17.4, 18) * (1 - 0.65 * seg(t, 20.8, 21.3)));
    S.cg.setAttribute('transform', 'translate(' + (110 + mu * 80 - 82) + ' ' + (370 - 118 / sd + 6) + ')'); op(S.cg, 16.8);
    var zx = 110 + 2.7 * 80; S.dc.setAttribute('cx', zx); S.dl.setAttribute('x1', zx); S.dl.setAttribute('x2', zx); op(S.d3, 21.2);
    op(S.p3, 18.4); op(S.p3b, 21);
    S.r4.forEach(function (q, i) { op(q, 25 + i * 1.2); }); op(S.p4, 27.2);
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
