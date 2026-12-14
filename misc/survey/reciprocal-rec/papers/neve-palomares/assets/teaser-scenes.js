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
// teaser-scenes.js — Neve and Palomares, Latent factor models and aggregation operators for collaborative
// filtering in reciprocal recommender systems (RecSys 2019). Unofficial explainer.
// All scenes are schematics (labelled 模式図). The paper's full text was not available to the explainer; the
// aggregation examples in scene 3 are the explainer's own calculations with the textbook operator definitions.
// Colours: orange = neighbourhood-based RCF; blue = LFRR (two latent factor models + aggregation).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '相互推薦では、x が y を気に入るかと、y が x を気に入るかの 2 つの向きの選好を予測する。', en: '' },
    { ja: '<span class="B">LFRR</span> は、2 つの向きの選好の行列をそれぞれ行列分解で埋める。', en: '' },
    { ja: '2 つの予測を<span class="B">集約演算子</span>で 1 つにまとめる。演算子によって、片思いや相思相愛の扱いが変わる。', en: '' },
    { ja: '<span class="A">近傍法（RCF）</span>は全員の組の類似度が要るが、潜在因子なら大きなデータでも実時間で推薦できる。', en: '' },
    { ja: '行列分解と集約による相互推薦の形を示し、後の研究のベースラインになった。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 640;

  // a 5x5 sparse matrix of likes; filled: list of [r,c,val]; returns {known:[], pred:[]}
  function matrix(g, x0, y0, title, known, color) {
    var cs = 34, out = { known: [], pred: [] };
    T(g, x0, y0 - 14, title, { 'font-size': 15, fill: C.muted });
    var vals = {};
    known.forEach(function (k) { vals[k[0] + ',' + k[1]] = k[2]; });
    for (var r = 0; r < 5; r++) for (var c = 0; c < 5; c++) {
      var x = x0 + c * cs, y = y0 + r * cs, key = r + ',' + c;
      el('rect', { x: x, y: y, width: cs - 3, height: cs - 3, rx: 3, fill: '#fff', stroke: C.hair }, g);
      if (vals[key] != null) {
        var k = el('rect', { x: x, y: y, width: cs - 3, height: cs - 3, rx: 3, fill: vals[key] ? C.ink : C.gray }, g);
        out.known.push(k);
      } else {
        var v = ((r * 7 + c * 3) % 9) / 10 + 0.1;
        var p = el('rect', { x: x, y: y, width: cs - 3, height: cs - 3, rx: 3, fill: color, 'fill-opacity': 0.15 + 0.7 * v }, g);
        out.pred.push(p);
      }
    }
    return out;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    var K1 = [[0, 1, 1], [0, 3, 0], [1, 0, 1], [2, 2, 1], [2, 4, 0], [3, 1, 0], [4, 3, 1], [1, 4, 1]];
    var K2 = [[0, 0, 1], [1, 2, 0], [2, 1, 1], [3, 3, 1], [4, 0, 0], [3, 4, 1], [0, 2, 1]];

    // ===== scene 1: two directed preference matrices =====
    var g1 = S.g[0];
    S.m1a = matrix(g1, 80, 140, '女性 → 男性（行：女性、列：男性）', K1, C.b);
    S.m1b = matrix(g1, 340, 140, '男性 → 女性（行：男性、列：女性）', K2, C.b);
    S.m1a.pred.concat(S.m1b.pred).forEach(function (p) { p.setAttribute('opacity', 0); });
    T(g1, 80, 360, '黒：like した　灰：しなかった　白：観測なし', { 'font-size': 14, fill: C.muted });
    S.p1 = TZ.panel(g1, PX, 150, '2 つの向きの選好', C.ink, [['x → y と y → x を', 16], ['別々の行列で持つ', 16], null, ['ほとんどの組は', 15, C.muted], ['観測されていない', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: matrix factorisation =====
    var g2 = S.g[1];
    S.m2a = matrix(g2, 80, 140, '女性 → 男性', K1, C.b);
    S.m2b = matrix(g2, 340, 140, '男性 → 女性', K2, C.b);
    S.f2 = T(g2, 80, 380, '予測 = 選好ベクトル p_x と特徴ベクトル q_y の内積', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    S.f2b = T(g2, 80, 412, '既知の評価との二乗誤差 + 正則化を SGD で最小にする（行列ごとに別のモデル）', { 'font-size': 15, fill: C.ink });
    S.p2 = TZ.panel(g2, PX, 150, '潜在因子モデル', C.b, [['観測のない組の', 16], ['選好を埋める', 16], null, ['青の濃さ：予測した', 15, C.muted], ['気に入る見込み', 15, C.muted]]);
    TZ.note(g2, '模式図（青の値は解説者が置いた例）');

    // ===== scene 3: aggregation operators =====
    var g3 = S.g[2];
    T(g3, 70, 80, '2 つの向きの予測 a（x → y）と b（y → x）をまとめる', { 'font-size': 15, fill: C.muted });
    var ops = ['算術平均', '幾何平均', '調和平均', 'uninorm'];
    function agg(a, b) {
      return [(a + b) / 2, Math.sqrt(a * b), 2 * a * b / (a + b), a * b / (a * b + (1 - a) * (1 - b))];
    }
    var pairs = [['相思相愛（a = 0.8, b = 0.7）', 0.8, 0.7], ['片思い（a = 0.9, b = 0.2）', 0.9, 0.2]];
    S.b3 = [];
    pairs.forEach(function (pr, i) {
      var y0 = 110 + i * 190;
      T(g3, 70, y0 + 10, pr[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      agg(pr[1], pr[2]).forEach(function (v, k) {
        var y = y0 + 26 + k * 36;
        T(g3, 190, y + 20, ops[k], { 'font-size': 14, fill: k === 3 ? C.b : C.ink, 'text-anchor': 'end' });
        el('rect', { x: 205, y: y + 4, width: 400, height: 24, rx: 3, fill: C.panel }, g3);
        var r = el('rect', { x: 205, y: y + 4, width: 0, height: 24, rx: 3, fill: k === 3 ? C.b : C.gray }, g3);
        var lab = el('text', { x: 205 + 400 * v + 8, y: y + 22, 'font-size': 14, 'font-weight': 600, fill: k === 3 ? C.b : C.ink }, g3);
        lab.textContent = v.toFixed(2);
        S.b3.push({ rect: r, lab: lab, w: 400 * v, t0: 16.6 + i * 2.0 + k * 0.3 });
      });
    });
    S.p3 = TZ.panel(g3, 700, 150, '演算子の違い', C.b, [['調和平均は', 15], ['片思いを強く下げる', 15], null, ['uninorm は', 15], ['両方が高いと', 15], ['強め合う', 15]]);
    TZ.note(g3, '模式図（値は一般的な定義による解説者の計算）');

    // ===== scene 4: computational cost =====
    var g4 = S.g[3];
    T(g4, 70, 90, '利用者 n 人のときに必要な計算（模式）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    // left: all-pairs similarity grid (orange)
    T(g4, 90, 140, '近傍法（RCF）', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    S.c4 = [];
    for (var i = 0; i < 10; i++) for (var j = 0; j < 10; j++) {
      var c = el('rect', { x: 90 + j * 22, y: 160 + i * 22, width: 19, height: 19, rx: 2, fill: C.a, 'fill-opacity': 0.75 }, g4);
      S.c4.push({ el: c, t0: 24.4 + (i * 10 + j) * 0.02 });
    }
    T(g4, 90, 410, '全員の組の類似度：n × n', { 'font-size': 15, fill: C.ink });
    // right: k-dim factors (blue)
    T(g4, 440, 140, 'LFRR', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    S.v4 = [];
    for (var r = 0; r < 10; r++) for (var q = 0; q < 3; q++) {
      var v = el('rect', { x: 440 + q * 22, y: 160 + r * 22, width: 19, height: 19, rx: 2, fill: C.b, 'fill-opacity': 0.8 }, g4);
      S.v4.push({ el: v, t0: 26.6 + (r * 3 + q) * 0.03 });
    }
    T(g4, 440, 410, '利用者ごとに k 次元のベクトル：n × k', { 'font-size': 15, fill: C.ink });
    S.p4 = TZ.panel(g4, 680, 170, '紹介されている結果', C.b, [['精度は RCF と同程度', 15], ['RCF が計算しきれない', 15], ['大きさのデータでも', 15], ['実時間で推薦', 15]]);
    TZ.note(g4, '模式図（実際の計算時間の数値は未確認）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['集約演算子', '4 種を比較'], ['データ', '日本のオンラインデート']],
      venue: 'RecSys 2019', title: ['Latent factor models and aggregation operators', 'for collaborative filtering', 'in reciprocal recommender systems'], tsize: 26,
      sub: '相互推薦の協調フィルタリングのための潜在因子モデルと集約演算子', authors: ['James Neve, Ivan Palomares'], url: 'doi.org/10.1145/3298689.3347026'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.m1a.known.concat(S.m1b.known).forEach(function (k, i) { k.setAttribute('opacity', seg(t, 0.8 + i * 0.12, 1.2 + i * 0.12)); });
    S.p1.setAttribute('opacity', seg(t, 3.4, 4.2));
    S.m2a.pred.concat(S.m2b.pred).forEach(function (p, i) { p.setAttribute('opacity', seg(t, 9.0 + i * 0.06, 9.4 + i * 0.06)); });
    S.f2.setAttribute('opacity', seg(t, 11.6, 12.2));
    S.f2b.setAttribute('opacity', seg(t, 12.6, 13.2));
    S.p2.setAttribute('opacity', seg(t, 10.2, 11.0));
    S.b3.forEach(function (b) {
      b.rect.setAttribute('width', b.w * H.ease(seg(t, b.t0, b.t0 + 0.7)));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.4));
    S.c4.forEach(function (c) { c.el.setAttribute('opacity', seg(t, c.t0, c.t0 + 0.3)); });
    S.v4.forEach(function (c) { c.el.setAttribute('opacity', seg(t, c.t0, c.t0 + 0.3)); });
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
