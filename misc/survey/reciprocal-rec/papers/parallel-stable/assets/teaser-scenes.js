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
// teaser-scenes.js — Nakada, Kawamura, Furukawa, Parallel and Mini-Batch Stable Matching for Large-Scale
// Reciprocal Recommender Systems (RecSys in HR 2024). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses values read by eye from Figures 4-6 of arXiv v1 (labelled 概数).
// Colours: orange = baselines and the batch IPFP holding the full matrix; blue = IPFP / mini-batch IPFP.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'TU マッチングの解法は<span class="A">全員の組の行列</span>を使うので、利用者が増えるとメモリに載らない。', en: '' },
    { ja: 'IPFP の更新は行列とベクトルの積で書けるので、GPU で並列に計算できる。', en: '' },
    { ja: '<span class="B">ミニバッチ IPFP</span> は、因子ベクトルから行列の一部だけをその場で作って更新する。', en: '' },
    { ja: '期待マッチ数は行列全体を使う IPFP とほぼ同じで、100 万人ずつの市場でもメモリは 1GB に収まった。', en: '' },
    { ja: '安定マッチングにもとづく相互推薦を、実際のサービスの規模で動かすための計算の工夫。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: the full |X| x |Y| matrix grows quadratically =====
    var g1 = S.g[0];
    T(g1, 70, 92, '全員の組の行列 A（行：求職者、列：雇用者）', { 'font-size': 15, fill: C.muted });
    S.sq1 = [[100, 'n = 100'], [190, 'n = 1,000'], [300, 'n = 10,000']].map(function (s, k) {
      var r = el('rect', { x: 80, y: 120, width: s[0], height: s[0], fill: C.a, 'fill-opacity': 0.14 + k * 0.08, stroke: C.a, 'stroke-width': 1.6 }, g1);
      var lb = T(g1, 80 + s[0] + 10, 120 + s[0] - 6, s[1], { 'font-size': 14, fill: C.a });
      return { r: r, lb: lb, t0: 1.2 + k * 1.0 };
    });
    S.p1 = TZ.panel(g1, PX, 140, '要素の数は n × n', C.a, [['1 万人ずつで 1 億', 16], ['100 万人ずつで 1 兆', 16], null, ['行列全体を持つ IPFP は', 15, C.muted], ['10 万人を超えると', 15, C.muted], ['メモリ不足で動かなかった', 15, C.muted]]);
    TZ.note(g1, '模式図（正方形の大きさは実際の比ではない）');

    // ===== scene 2: IPFP as matrix-vector products =====
    var g2 = S.g[1];
    T(g2, 70, 92, 'IPFP の 1 回の更新', { 'font-size': 15, fill: C.muted });
    S.m2 = el('g', {}, g2);
    el('rect', { x: 90, y: 130, width: 200, height: 200, fill: C.a, 'fill-opacity': 0.16, stroke: C.a, 'stroke-width': 1.6 }, S.m2);
    T(S.m2, 190, 238, 'A', { 'font-size': 26, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(S.m2, 312, 238, '×', { 'font-size': 24, fill: C.ink, 'text-anchor': 'middle' });
    el('rect', { x: 336, y: 130, width: 30, height: 200, fill: C.b, 'fill-opacity': 0.2, stroke: C.b, 'stroke-width': 1.6 }, S.m2);
    T(S.m2, 351, 238, 'v', { 'font-size': 20, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.m2, 392, 238, '→', { 'font-size': 22, fill: C.ink, 'text-anchor': 'middle' });
    el('rect', { x: 420, y: 130, width: 30, height: 200, fill: C.b, 'fill-opacity': 0.2, stroke: C.b, 'stroke-width': 1.6 }, S.m2);
    T(S.m2, 435, 238, 's', { 'font-size': 20, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.f2 = T(g2, 90, 390, 'u = √(n + s²) − s,  s = A v / 2（v も同じ形で A の転置を使う）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.p2 = TZ.panel(g2, PX, 140, 'Sinkhorn と同じ形', C.b, [['行列とベクトルの積なので', 15], ['GPU で並列に計算できる', 15], null, ['A = exp(Φ / 2β)', 15, C.muted], ['Φ は両側の効用の和', 15, C.muted]]);
    TZ.note(g2, '模式図（論文の式 7）');

    // ===== scene 3: mini-batch rows built from factor vectors =====
    var g3 = S.g[2];
    T(g3, 70, 92, 'ミニバッチ j の行だけを作る', { 'font-size': 15, fill: C.muted });
    el('rect', { x: 90, y: 130, width: 240, height: 240, fill: 'none', stroke: C.hair, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' }, g3);
    T(g3, 210, 395, '行列全体はメモリに持たない', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.rows3 = [0, 1, 2, 3, 4, 5].map(function (k) {
      return el('rect', { x: 90, y: 130 + k * 40, width: 240, height: 40, fill: C.b, 'fill-opacity': 0.75, opacity: 0 }, g3);
    });
    T(g3, 370, 160, 'F_j Gᵀ + K_j Lᵀ', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    T(g3, 370, 190, '因子ベクトル（D 次元）の内積', { 'font-size': 14, fill: C.muted });
    S.p3 = TZ.panel(g3, PX, 140, 'メモリは n に比例', C.b, [['ブロック A_j を作って', 15], ['u_j を更新し、捨てる', 15], ['近似はしない', 15], null, ['推薦の得点は 2D + 2 次元', 15, C.muted], ['のベクトルの内積で出る', 15, C.muted]]);
    TZ.note(g3, '模式図（論文の式 9、10）');

    // ===== scene 4: results =====
    var g4 = S.g[3];
    T(g4, 70, 64, '期待マッチ数（合成データ、混雑 0.75）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var X0 = 200, X1 = 520, VMAX = 260;
    var data = [['Naive', 133, C.a], ['Reciprocal', 222, C.a], ['CR', 199, C.a], ['Batch IPFP', 233, C.b], ['Mini-batch', 233, C.b]];
    el('line', { x1: X0, x2: X0, y1: 90, y2: 380, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.bars4 = data.map(function (d, k) {
      var y = 96 + k * 56;
      T(g4, X0 - 12, y + 26, d[0], { 'font-size': 15, fill: d[2], 'text-anchor': 'end' });
      var w = (X1 - X0) * d[1] / VMAX;
      var rect = el('rect', { x: X0, y: y + 8, width: 0, height: 28, fill: d[2], 'fill-opacity': k === 0 ? 0.55 : 1 }, g4);
      var lab = el('text', { x: X0 + w + 8, y: y + 28, 'font-size': 14, 'font-weight': 600, fill: d[2] }, g4);
      lab.textContent = '約 ' + d[1];
      return { rect: rect, lab: lab, w: w, t0: 24.6 + k * 0.4 };
    });
    S.p4 = TZ.panel(g4, PX, 90, 'メモリ（GPU）', C.b, [['1 万人ずつ', 15, C.muted], ['batch 約 350MB', 16, C.a, 600], ['ミニバッチ 約 8MB', 16, C.b, 600], null, ['100 万人ずつ（B = 100）', 15, C.muted], ['約 750MB', 16, C.b, 600], ['1 反復 約 40 秒', 16, C.b, 600]]);
    TZ.note(g4, '論文 Figure 4〜6 からの読み取り（概数）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['市場の大きさ', '100 万人ずつを GPU 1 枚で'], ['期待マッチ数', 'batch IPFP とほぼ同じ']],
      venue: 'RECSYS IN HR 2024', title: ['Parallel and Mini-Batch Stable Matching for', 'Large-Scale Reciprocal Recommender Systems'], tsize: 28,
      sub: '大規模な相互推薦のための並列・ミニバッチの安定マッチング', authors: ['Kento Nakada, Kazuki Kawamura, Ryosuke Furukawa'], url: 'arxiv.org/abs/2411.19214'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.sq1.forEach(function (s) { var v = seg(t, s.t0, s.t0 + 0.6); s.r.setAttribute('opacity', v); s.lb.setAttribute('opacity', v); });
    S.p1.setAttribute('opacity', seg(t, 4.2, 5.0));
    S.m2.setAttribute('opacity', seg(t, 8.6, 9.4));
    S.f2.setAttribute('opacity', seg(t, 10.4, 11.0));
    S.p2.setAttribute('opacity', seg(t, 11.6, 12.4));
    // one highlighted block sweeps down the matrix
    var k = Math.floor(((t - 16.8) / 0.9)) % 6;
    S.rows3.forEach(function (r, i) { r.setAttribute('opacity', t > 16.8 && i === k ? 1 : 0); });
    S.p3.setAttribute('opacity', seg(t, 18.0, 18.8));
    TZ.renderBars(S.bars4, t);
    S.p4.setAttribute('opacity', seg(t, 27.4, 28.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
