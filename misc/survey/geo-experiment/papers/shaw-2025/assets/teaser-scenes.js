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
// teaser-scenes.js — Shaw, Optimized Supergeo Design: A Scalable Framework for Geographic Marketing
// Experiments (arXiv:2506.20499v4, 2025). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 plots the run times of Table 2 of v4
// (OSD vs the exact Supergeo MILP, N = 50..400) on a log axis; values are copied from the table.
// Colours: orange = trimming / exact Supergeo MILP; blue = OSD.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '大きさの違う地域をペアにすると外れ値が残る。刈り込みは地域を捨て、<span class="A">supergeo の厳密な最適化は NP 困難</span>になる。', en: '' },
    { ja: '<span class="B">第1段階</span>：共変量を PCA で埋め込み、階層クラスタリングで supergeo の候補を作る。', en: '' },
    { ja: '<span class="B">第2段階</span>：候補から分割を選び、標準化平均差が小さくなるよう処置と対照に割り当てる。', en: '' },
    { ja: '設計にかかる時間は、地域が 1000 でも数秒（表2）。', en: '' },
    { ja: '推定誤差は地域単位のランダム化と同程度のまま、全地域を残して共変量の釣り合いをとる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: heterogeneity, trimming, supergeos =====
    var g1 = S.g[0];
    var sizes = [46, 40, 16, 14, 12, 12, 10, 10, 9, 8];
    var xs = [], x = 90;
    sizes.forEach(function (r) { x += r; xs.push(x); x += r + 14; });
    S.c1 = sizes.map(function (r, i) {
      return el('circle', { cx: xs[i], cy: 170, r: r, fill: C.bsoft, stroke: C.ink, 'stroke-width': 1.6 }, g1);
    });
    T(g1, 90, 100, '地域（円の大きさ = 売上の規模）', { 'font-size': 15, fill: C.muted });
    S.x1 = el('g', {}, g1);
    [0, 1].forEach(function (i) {
      el('line', { x1: xs[i] - 26, y1: 144, x2: xs[i] + 26, y2: 196, stroke: C.a, 'stroke-width': 4 }, S.x1);
      el('line', { x1: xs[i] + 26, y1: 144, x2: xs[i] - 26, y2: 196, stroke: C.a, 'stroke-width': 4 }, S.x1);
    });
    T(S.x1, xs[0], 250, '刈り込み：合わない地域を捨てる', { 'font-size': 15, fill: C.a, 'font-weight': 600 });
    S.sg1 = el('g', {}, g1);
    var gy = 360;
    el('circle', { cx: 150, cy: gy, r: 46, fill: C.bsoft, stroke: C.ink, 'stroke-width': 1.6 }, S.sg1);
    T(S.sg1, 150, gy + 80, '大きな地域', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(S.sg1, 240, gy + 6, '≈', { 'font-size': 30, fill: C.ink, 'text-anchor': 'middle' });
    el('rect', { x: 280, y: gy - 50, width: 220, height: 100, rx: 50, fill: 'none', stroke: C.b, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, S.sg1);
    [[318, 16], [362, 14], [404, 14], [450, 16]].forEach(function (c) { el('circle', { cx: c[0], cy: gy, r: c[1] + 6, fill: C.bsoft, stroke: C.ink, 'stroke-width': 1.6 }, S.sg1); });
    T(S.sg1, 390, gy + 80, 'supergeo（小さな地域の束）', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle', 'font-weight': 600 });
    S.p1 = TZ.panel(g1, PX, 300, '', C.ink, [['Supergeo Design は全地域を残すが', 15], ['分割の厳密な最適化は NP 困難', 16, C.a, 650], ['N = 210 の DMA で数週間', 15], ['かかりうるとされる', 15]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: PCA embedding + clustering =====
    var g2 = S.g[1], rnd = H.rng(5);
    el('line', { x1: 100, x2: 560, y1: 440, y2: 440, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: 100, x2: 100, y1: 440, y2: 110, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, 560, 466, '第1主成分（例：規模）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g2, 92, 96, '第2主成分（例：所得）', { 'font-size': 14, fill: C.muted });
    var centers = [[190, 370], [330, 275], [450, 370], [480, 170], [210, 175]];
    var pal = [C.b, '#5B7FE0', '#123A9E', '#9DB3EE', '#3B5FC0'];
    S.d2 = [];
    centers.forEach(function (c, k) {
      for (var i = 0; i < 9; i++) {
        var px = c[0] + (rnd() - 0.5) * 80, py = c[1] + (rnd() - 0.5) * 70;
        S.d2.push({ e: el('circle', { cx: px, cy: py, r: 7, fill: C.gray }, g2), k: k, i: S.d2.length });
      }
    });
    S.h2 = el('g', {}, g2);
    centers.forEach(function (c, k) { el('ellipse', { cx: c[0], cy: c[1], rx: 56, ry: 50, fill: 'none', stroke: pal[k], 'stroke-width': 2.2, 'stroke-dasharray': '6 4' }, S.h2); });
    S.pal2 = pal;
    S.p2 = TZ.panel(g2, PX, 150, '第1段階：候補を作る', C.b, [['① 人口・所得・過去の売上や', 15], ['　広告費を標準化', 15], ['② PCA で低次元に埋め込む', 15], ['　（分散の 95% を残す）', 15, C.muted], ['③ Ward 法の階層クラスタリング', 15], ['　（クラスタ数は N の約 10%）', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: MILP assignment and SMD =====
    var g3 = S.g[2];
    var sgx = [[120, 0, 120], [180, 1, 360], [240, 0, 180], [300, 1, 420], [360, 1, 480], [420, 0, 240]];
    S.s3 = sgx.map(function (s, i) {
      var c = el('rect', { x: s[0], y: 130, width: 48, height: 48, rx: 14, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, g3);
      return { e: c, x: s[0], tx: s[2], grp: s[1], i: i };
    });
    T(g3, 200, 110, '候補の supergeo', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, 204, 300, '処置', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(g3, 444, 300, '対照', { 'font-size': 16, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    var bars = [['過去の売上', 0.30], ['所得', 0.22], ['人口', 0.26]];
    S.b3 = bars.map(function (b, i) {
      var y = 350 + i * 34;
      T(g3, 230, y + 18, b[0], { 'font-size': 14, fill: C.ink, 'text-anchor': 'end' });
      var r = el('rect', { x: 240, y: y + 4, width: b[1] * 600, height: 20, fill: C.a }, g3);
      return { r: r, w0: b[1] * 600 };
    });
    T(g3, 240, 340, '|標準化平均差|', { 'font-size': 14, fill: C.muted });
    S.p3 = TZ.panel(g3, PX, 150, '第2段階：混合整数線形計画', C.b, [['候補の分割を1つ選び、各 supergeo', 15], ['を処置か対照に割り当てる', 15], null, ['目的：|SMD(過去の売上)|', 15, C.ink, 600], ['　＋ Σ λ |SMD(効果修飾変数)|', 15, C.ink, 600], null, ['λ は全部 1。HiGHS で解き、', 14, C.muted], ['30 秒の制限をかける', 14, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: runtime (Table 2) =====
    var g4 = S.g[3], RX0 = 200, RX1 = 600;
    function lx(v) { return RX0 + (Math.log(v) / Math.LN10 + 2) / 6 * (RX1 - RX0); }   // 0.01 s .. 10^4 s
    [0.01, 1, 100, 10000].forEach(function (v) {
      el('line', { x1: lx(v), x2: lx(v), y1: 110, y2: 440, stroke: C.hair, 'stroke-width': 1 }, g4);
      T(g4, lx(v), 462, v >= 1 ? String(v) : '0.01', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    });
    T(g4, RX1, 490, '設計の時間（秒、対数）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var rows = [[50, 0.02, 4, ''], [100, 0.05, 25, ''], [200, 0.20, 180, ''], [400, 0.59, 1800, '打ち切り'], [1000, 3.75, null, '—']];
    S.b4 = [];
    rows.forEach(function (r, i) {
      var y = 120 + i * 64;
      T(g4, RX0 - 14, y + 30, 'N = ' + r[0], { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      var a = el('rect', { x: lx(0.01), y: y + 4, width: 0, height: 22, fill: C.b }, g4);
      var la = T(g4, lx(r[1]) + 6, y + 21, r[1] + ' 秒', { 'font-size': 13, 'font-weight': 600, fill: C.b });
      S.b4.push({ r: a, l: la, w: lx(r[1]) - lx(0.01), t0: 24.6 + i * 0.5 });
      if (r[2] != null) {
        var b = el('rect', { x: lx(0.01), y: y + 30, width: 0, height: 22, fill: C.a }, g4);
        var lb = T(g4, lx(r[2]) + 6, y + 47, r[2] + ' 秒' + (r[3] ? '（' + r[3] + '）' : ''), { 'font-size': 13, 'font-weight': 600, fill: C.a });
        S.b4.push({ r: b, l: lb, w: lx(r[2]) - lx(0.01), t0: 24.85 + i * 0.5 });
      } else {
        var lc = T(g4, lx(0.01) + 6, y + 47, '厳密解法は結果なし', { 'font-size': 13, fill: C.a });
        S.b4.push({ r: null, l: lc, w: 0, t0: 24.85 + i * 0.5 });
      }
    });
    S.p4 = TZ.panel(g4, 710, 150, '', C.ink, [['OSD', 17, C.b, 650], ['厳密な Supergeo の MILP', 17, C.a, 650], null, ['表2の値（単一スレッド、', 14, C.muted], ['平均5回）', 14, C.muted], null, ['OSD の時間は約 N<tspan baseline-shift="super" font-size="0.75em">1.9</tspan>', 15], ['（両対数の傾き 1.86）', 15]]);
    TZ.note(g4, '論文 v4 の表2から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['設計の時間（N = 200）', '0.2 秒（表2）'], ['N = 200 の最大 |SMD|', '0.03（地域単位のランダム化 0.17）']],
      venue: 'ARXIV 2025 · PREPRINT', title: ['Optimized Supergeo Design: A Scalable Framework', 'for Geographic Marketing Experiments'], tsize: 26,
      sub: '最適化 supergeo 設計：地域単位のマーケティング実験のための大規模化の枠組み',
      authors: ['Charles Shaw'], url: 'arxiv.org/abs/2506.20499'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.x1.setAttribute('opacity', seg(t, 1.6, 2.4));
    S.sg1.setAttribute('opacity', seg(t, 3.4, 4.2));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    var k = seg(t, 10.6, 11.6);
    S.d2.forEach(function (d) {
      d.e.setAttribute('opacity', seg(t, 8.6 + d.i * 0.03, 9.0 + d.i * 0.03));
      d.e.setAttribute('fill', H.mix(C.gray, S.pal2[d.k], k));
    });
    S.h2.setAttribute('opacity', seg(t, 11.2, 12.0));
    S.p2.setAttribute('opacity', seg(t, 9.6, 10.4));
    var m = seg(t, 17.4, 19.4);
    S.s3.forEach(function (s) {
      var tx = s.tx;
      s.e.setAttribute('x', s.x + (tx - s.x) * m);
      s.e.setAttribute('y', 130 + 100 * m);
      s.e.setAttribute('fill', s.grp ? H.mix(C.bsoft, '#FFFFFF', m) : C.bsoft);
    });
    var sh = seg(t, 19.6, 21.0);
    S.b3.forEach(function (b) { b.r.setAttribute('width', b.w0 * (1 - 0.9 * sh)); b.r.setAttribute('fill', H.mix(C.a, C.b, sh)); });
    S.p3.setAttribute('opacity', seg(t, 16.8, 17.6));
    S.b4.forEach(function (b) {
      if (b.r) b.r.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.7))));
      b.l.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
