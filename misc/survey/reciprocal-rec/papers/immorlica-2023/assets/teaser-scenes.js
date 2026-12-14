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
// teaser-scenes.js — N. Immorlica, B. Lucier, V. Manshadi, A. Wei, Designing Approximately Optimal Search
// on Matching Platforms (Management Science, 2023; arXiv 2102.09017). Unofficial explainer.
// Scene 1: the model: types arrive, the platform sets meeting rates, agents leave matched or by a life event (模式図).
// Scene 2: Example 3.4 (horizontal market): only 1 in n random meetings is compatible (n = 4 chosen by the explainer).
// Scene 3: Example 3.5 (vertical market): assortative welfare ≈ 2 vs the "diagonal" design ≈ 4 (values from the paper).
// Scene 4: the 4-approximation: first-best forest → disjoint stars (×1/2) → incentives restored per star (×1/2).
// Scene 5: title card. 1/4 (Theorem 4.1) and 24/23 (Theorem 4.2) are from arXiv v2.
// Colours: orange = random meeting, congestion and lost welfare; blue = designed (directed) search.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'プラットフォームはタイプの組ごとに<span class="B">出会いの率</span>を決め、利用者は出会った相手を受け入れるか待つかを選ぶ。', en: '' },
    { ja: '同じタイプ同士にしか相性がない市場では、<span class="A">無作為な出会い</span>はほとんどが無駄になる。', en: '' },
    { ja: '上下関係のある市場でも、似た者同士を会わせるのが最適とは限らない。混雑と需要の食い合いが起きる。', en: '' },
    { ja: '誘因を無視した最適解を<span class="B">星形の部分市場</span>に分け、各部分で誘因を戻す。損失は合わせて 4 倍以内。', en: '' },
    { ja: '選択肢を大きく絞った単純な設計で、最適な社会厚生の 1/4 以上を保証した研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function box(g, x, y, label, col) {
    el('rect', { x: x - 30, y: y - 20, width: 60, height: 40, rx: 8, fill: '#fff', stroke: col || C.ink, 'stroke-width': 1.6 }, g);
    T(g, x, y + 6, label, { 'font-size': 15, 'text-anchor': 'middle', fill: col || C.ink });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: the model =====
    var g1 = S.g[0];
    T(g1, 60, 60, '片側 3 タイプずつの市場（連続時間・定常状態）', { 'font-size': 15, fill: C.muted });
    var LX = 220, RX = 470, YS = [150, 260, 370];
    T(g1, LX, 112, '女性の側 W', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g1, RX, 112, '男性の側 M', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    var pairs = [[0, 0, 4], [0, 1, 2], [1, 1, 3], [2, 1, 1.5], [2, 2, 4]];
    S.meet = pairs.map(function (p, k) {
      return { l: el('line', { x1: LX + 30, y1: YS[p[0]], x2: RX - 30, y2: YS[p[1]], stroke: C.b, 'stroke-width': p[2], 'stroke-opacity': 0.7 }, g1), t0: 1.6 + k * 0.3 };
    });
    YS.forEach(function (y, i) { box(g1, LX, y, 'w' + (i + 1)); box(g1, RX, y, 'm' + (i + 1)); });
    S.inA = el('g', {}, g1);
    YS.forEach(function (y) {
      el('line', { x1: 110, y1: y, x2: LX - 34, y2: y, stroke: C.ink, 'stroke-width': 2, 'marker-end': '' }, S.inA);
      el('polygon', { points: (LX - 34) + ',' + (y - 5) + ' ' + (LX - 34) + ',' + (y + 5) + ' ' + (LX - 26) + ',' + y, fill: C.ink }, S.inA);
    });
    T(S.inA, 60, 470, '到着の率 α（外から決まる）', { 'font-size': 14, fill: C.ink });
    S.out = el('g', {}, g1);
    T(S.out, RX + 50, 160, '出会うと効用 u が分かり、', { 'font-size': 14, fill: C.ink });
    T(S.out, RX + 50, 182, '両者が受け入れればマッチ', { 'font-size': 14, fill: C.b, 'font-weight': 600 });
    T(S.out, RX + 50, 380, '率 δ のライフイベントで', { 'font-size': 14, fill: C.ink });
    T(S.out, RX + 50, 402, 'マッチせずに去る', { 'font-size': 14, fill: C.a, 'font-weight': 600 });
    S.p1 = TZ.panel(g1, 60, 500, '', C.ink, [['線の太さ＝プラットフォームが決める出会いの率 λ（各利用者の合計は 1 以下）', 14, C.muted]]);
    TZ.note(g1, '模式図（タイプと率は解説者が置いた例）');

    // ===== scene 2: horizontal market =====
    var g2 = S.g[1];
    T(g2, 60, 60, 'タイプ i の男女だけが相性をもつ市場（論文の例 3.4、n = 4 の場合）', { 'font-size': 15, fill: C.muted });
    function grid(x0, title, col, directed) {
      var g = el('g', {}, g2), cells = [];
      T(g, x0, 120, title, { 'font-size': 17, 'font-weight': 650, fill: col });
      for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) {
        var on = directed ? i === j : true;
        var r = el('rect', { x: x0 + j * 52, y: 145 + i * 52, width: 46, height: 46, rx: 6, fill: on ? (i === j ? col : C.gray) : '#fff', stroke: C.hair, opacity: 0 }, g);
        cells.push({ r: r, t0: 9.0 + (directed ? 2.4 : 0) + (i * 4 + j) * 0.05 });
      }
      return { g: g, cells: cells };
    }
    S.gr1 = grid(90, '無作為な出会い', C.a, false);
    S.gr2 = grid(380, '設計した出会い', C.b, true);
    S.cap2a = T(g2, 194, 380, '相性のある出会いは 1/4', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.cap2b = T(g2, 484, 380, '出会いはすべて相性あり', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, 680, 160, '', C.ink, [['色つきのマスに出会いがある', 15], null, ['δ が大きいと、厚生の差は', 15, C.muted], ['n 倍に近づく', 15, C.muted]]);
    TZ.note(g2, '模式図（論文の例 3.4 を解説者が描いたもの）');

    // ===== scene 3: vertical market =====
    var g3 = S.g[2];
    T(g3, 60, 60, '高いタイプ H と低いタイプ L の市場（論文の例 3.5、摩擦がほぼない場合）', { 'font-size': 15, fill: C.muted });
    function pairPic(x0, title, col, links, val) {
      var g = el('g', {}, g3);
      T(g, x0 + 110, 120, title, { 'font-size': 17, 'font-weight': 650, fill: col, 'text-anchor': 'middle' });
      links.forEach(function (l) {
        el('line', { x1: x0 + 30, y1: l[0], x2: x0 + 190, y2: l[1], stroke: col, 'stroke-width': 4 }, g);
      });
      box(g, x0, 180, 'mH'); box(g, x0, 300, 'mL'); box(g, x0 + 220, 180, 'wH'); box(g, x0 + 220, 300, 'wL');
      T(g, x0 - 34, 210, '多い', { 'font-size': 12, fill: C.muted }); T(g, x0 - 34, 330, '少ない', { 'font-size': 12, fill: C.muted });
      T(g, x0 + 250, 210, '少ない', { 'font-size': 12, fill: C.muted }); T(g, x0 + 250, 330, '多い', { 'font-size': 12, fill: C.muted });
      T(g, x0 + 110, 390, '社会厚生 ≈ ' + val, { 'font-size': 18, 'font-weight': 650, fill: col, 'text-anchor': 'middle' });
      return g;
    }
    S.v1 = pairPic(70, 'H 同士・L 同士', C.a, [[180, 180], [300, 300]], 2);
    S.v2 = pairPic(450, '対角に会わせる（最適）', C.b, [[180, 300], [300, 180]], 4);
    S.p3 = TZ.panel(g3, 90, 450, '', C.ink, [['H 同士だと少ない側に多い側が殺到して混雑し、mH が wL を断る（食い合い）', 14, C.muted]]);
    TZ.note(g3, '厚生の値は論文の例 3.5 の概算（≈2 と ≈4）');

    // ===== scene 4: the algorithm =====
    var g4 = S.g[3];
    T(g4, 60, 60, '4 倍近似の作り方（論文の Figure 2 の流れ）', { 'font-size': 15, fill: C.muted });
    var steps = [['first-best を解く', '線形計画で、解は森になる'], ['星形に分ける', '重みの半分以上を残す'], ['各星で誘因を戻す', '厚生の半分以上を残す']];
    S.st = steps.map(function (s, k) {
      var x = 70 + k * 290, g = el('g', {}, g4);
      el('rect', { x: x, y: 110, width: 250, height: 210, rx: 12, fill: k === 0 ? C.panel : C.bsoft, stroke: 'none' }, g);
      T(g, x + 125, 145, s[0], { 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle', fill: k === 0 ? C.ink : C.b });
      T(g, x + 125, 300, s[1], { 'font-size': 14, 'text-anchor': 'middle', fill: C.muted });
      // tiny graph
      var L = [[x + 60, 180], [x + 60, 220], [x + 60, 260]], R = [[x + 190, 175], [x + 190, 215], [x + 190, 255]];
      var E = k === 0 ? [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2]] : [[0, 0], [1, 0], [2, 1], [2, 2]];
      E.forEach(function (e) { el('line', { x1: L[e[0]][0], y1: L[e[0]][1], x2: R[e[1]][0], y2: R[e[1]][1], stroke: k === 0 ? C.ink : C.b, 'stroke-width': 2 }, g); });
      L.concat(R).forEach(function (p) { el('circle', { cx: p[0], cy: p[1], r: 9, fill: '#fff', stroke: C.ink, 'stroke-width': 1.5 }, g); });
      if (k > 0) T(g, x - 22, 225, '×½', { 'font-size': 18, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
      return { g: g, t0: 24.6 + k * 1.6 };
    });
    S.p4 = TZ.panel(g4, 70, 380, '', C.ink, [['片側が 1 タイプだけの星形の市場では、個人の誘因とプラットフォームの目的がそろう', 15], ['½ × ½ = ¼：誘因を無視した最適（first-best）の 1/4 以上を、多項式時間で達成する', 15, C.b, 600]]);
    TZ.note(g4, '模式図（グラフの形は解説者が置いた例）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['近似の保証', '最適な社会厚生の 1/4 以上'], ['近似の限界', '24/23 倍より良い近似は NP 困難']],
      venue: 'MANAGEMENT SCIENCE 2023', title: ['Designing Approximately Optimal Search', 'on Matching Platforms'],
      sub: 'マッチングプラットフォームでの近似的に最適な探索の設計',
      authors: ['N. Immorlica, B. Lucier, V. Manshadi, A. Wei'], url: 'doi.org/10.1287/mnsc.2022.4601'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.meet.forEach(function (m) { m.l.setAttribute('opacity', seg(t, m.t0, m.t0 + 0.6)); });
    S.inA.setAttribute('opacity', seg(t, 0.8, 1.4));
    S.out.setAttribute('opacity', seg(t, 3.4, 4.2));
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    [S.gr1, S.gr2].forEach(function (gr) {
      gr.cells.forEach(function (c) { c.r.setAttribute('opacity', seg(t, c.t0, c.t0 + 0.4)); });
    });
    S.cap2a.setAttribute('opacity', seg(t, 10.6, 11.2));
    S.cap2b.setAttribute('opacity', seg(t, 13.0, 13.6));
    S.p2.setAttribute('opacity', seg(t, 13.6, 14.4));
    S.v1.setAttribute('opacity', seg(t, 16.6, 17.4));
    S.v2.setAttribute('opacity', seg(t, 19.0, 19.8));
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.4));
    S.st.forEach(function (s) { s.g.setAttribute('opacity', seg(t, s.t0, s.t0 + 0.6)); });
    S.p4.setAttribute('opacity', seg(t, 29.4, 30.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
