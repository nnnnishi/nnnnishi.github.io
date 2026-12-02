// ---- shared helpers for the appointment-slot explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Alon, Gamzu, Tennenholtz, Optimizing Budget Allocation among Channels and Influencers
// (WWW 2012). Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図). Scene 4 shows the
// approximation ratios stated in the paper: 1-1/e (Thm 2.5), (e-1)/(2e) (faster variant).
// Colours: orange = what makes the allocation hard; blue = the paper's algorithm and its guarantee.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;
  var CAPTIONS = [
    { ja: 'チャネルが届く顧客は<span class="A">重なっている</span>。予算 B をどう分けるかで、動く顧客の数が変わる。', en: '' },
    { ja: '同じチャネルに予算を足すと、<span class="A">後の1単位のほうが効く</span>ことがある。1単位ずつの貪欲法には保証がない。', en: '' },
    { ja: '<span class="B">少数のチャネルへの配分を列挙し、まとまった額を1単位あたりの効果の順に足す</span>。', en: '' },
    { ja: 'チャネル側のモデルでは最適値の 1−1/e ≈ 0.632 倍を保証し、これより良い比は P ≠ NP のもとで得られない。', en: '' },
    { ja: 'メディアへの予算配分を組合せ最適化として定式化し、近似の保証と限界を示した論文。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: bipartite graph =====
    var g1 = S.g[0];
    var CH = [['テレビ', 130], ['新聞', 250], ['ウェブ', 370]];
    var CU = [0, 1, 2, 3, 4, 5, 6, 7].map(function (k) { return 95 + k * 45; });
    var E = [[0, 0], [0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [1, 4], [1, 5], [2, 4], [2, 5], [2, 6], [2, 7], [0, 6]];
    T(g1, 120, 70, 'チャネル', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g1, 500, 70, '顧客', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.e1 = E.map(function (e) {
      return el('line', { x1: 175, y1: CH[e[0]][1], x2: 482, y2: CU[e[1]], stroke: C.gray, 'stroke-width': 2 }, g1);
    });
    CH.forEach(function (c) {
      el('rect', { x: 65, y: c[1] - 24, width: 110, height: 48, rx: 10, fill: '#fff', stroke: C.ink, 'stroke-width': 1.8 }, g1);
      T(g1, 120, c[1] + 6, c[0], { 'font-size': 16, 'text-anchor': 'middle', fill: C.ink });
    });
    S.cu1 = CU.map(function (y, k) {
      var over = (k === 2 || k === 3 || k === 4 || k === 5 || k === 6);
      return el('circle', { cx: 500, cy: y, r: 15, fill: '#fff', stroke: over ? C.a : C.ink, 'stroke-width': over ? 3 : 1.6 }, g1);
    });
    S.o1 = T(g1, 530, 236, '← 2 つのチャネルから', { 'font-size': 15, fill: C.a, 'font-weight': 600 });
    S.p1 = TZ.panel(g1, PX, 140, '予算配分の問題', C.ink, [['予算 B を整数の単位で', 15], ['チャネルに分ける', 15], null, ['目的：動く顧客の数の', 15, C.muted], ['期待値を最大にする', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: increasing marginal gains =====
    var g2 = S.g[1];
    T(g2, 80, 80, 'あるチャネルの i 回目の試行が成功する確率 p_i（例）', { 'font-size': 15, fill: C.muted });
    var P = [0.05, 0.1, 0.6];
    S.b2 = P.map(function (p, i) {
      var x = 120 + i * 130, h = p * 300;
      var r = el('rect', { x: x, y: 400 - h, width: 80, height: h, rx: 4, fill: i === 2 ? C.a : C.gray }, g2);
      T(g2, x + 40, 392 - h, String(p), { 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle', fill: i === 2 ? C.a : C.ink });
      T(g2, x + 40, 428, (i + 1) + ' 単位目', { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
      return r;
    });
    el('line', { x1: 100, x2: 520, y1: 400, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    S.p2 = TZ.panel(g2, PX, 140, '逓減しない効き目', C.a, [['1〜2 単位目だけ見ると', 15], ['効かないチャネルに見える', 15], null, ['確率の並びに順の', 15, C.muted], ['制約がないため、', 15, C.muted], ['劣モジュラ性がない', 15, C.muted]]);
    TZ.note(g2, '模式図（数値は説明用）');

    // ===== scene 3: partial enumeration + greedy =====
    var g3 = S.g[2];
    var steps = [
      ['① 予算を受け取るチャネルが ℓ 個以下の配分を', '　 すべて列挙する（ℓ ≥ 3）'],
      ['② 各配分から、（チャネル、追加額）の組を', '　 1単位あたりの効果の大きい順に足す'],
      ['③ 得られた配分のうち最も良いものを出す', '']
    ];
    S.s3 = steps.map(function (s, i) {
      var g = el('g', {}, g3), y = 120 + i * 105;
      el('rect', { x: 70, y: y - 34, width: 560, height: 82, rx: 12, fill: C.bsoft }, g);
      T(g, 90, y, s[0], { 'font-size': 17, fill: C.b, 'font-weight': 600 });
      if (s[1]) T(g, 90, y + 28, s[1], { 'font-size': 17, fill: C.b, 'font-weight': 600 });
      return g;
    });
    S.p3 = TZ.panel(g3, PX, 140, '部分列挙＋貪欲法', C.b, [['追加額を1単位に限らない', 15], ['ので、後から効く', 15], ['チャネルにも配れる', 15], null, ['列挙の数は', 15, C.muted], ['O(|S|<tspan dy="-7" font-size="11">ℓ</tspan><tspan dy="7"> B</tspan><tspan dy="-7" font-size="11">ℓ</tspan><tspan dy="7">)</tspan>', 15, C.muted]]);
    TZ.note(g3, '模式図（手順は論文 Theorem 2.5 による）');

    // ===== scene 4: approximation ratios =====
    var g4 = S.g[3];
    T(g4, 70, 70, 'チャネル側のモデルで保証される近似の比（論文の本文の値）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.bars = TZ.pairs(g4, { x0: 290, x1: 620, v0: 0, v1: 1, y0: 130, rowH: 90, t0: 24.8, dt: 0.8, ticks: [0, 0.25, 0.5, 0.75, 1], fmt: function (v) { return String(v); },
      rows: [{ label: '部分列挙＋貪欲法', b: 0.632, lb: '1 − 1/e ≈ 0.632' }, { label: '計算を軽くした方法', a: 0.316, la: '(e − 1)/(2e) ≈ 0.316' }] });
    T(g4, 455, 375, '最適値に対する期待影響の比の下限', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.p4 = TZ.panel(g4, PX, 140, '最良の比', C.b, [['最大被覆問題と同じく', 15], ['1 − 1/e より良い比は', 15], ['P ≠ NP のもとで不可能', 15], null, ['顧客側のモデルは', 15, C.muted], ['近似自体が難しい', 15, C.muted]]);
    TZ.note(g4, '論文の本文の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['チャネル側のモデル', '1 − 1/e 近似'], ['顧客側のモデル', '近似の難しさ']],
      venue: 'WWW 2012', title: ['Optimizing Budget Allocation', 'among Channels and Influencers'],
      sub: 'チャネルとインフルエンサーへの予算配分の最適化', authors: ['N. Alon, I. Gamzu, M. Tennenholtz'], url: 'doi.org/10.1145/2187836.2187888'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.e1.forEach(function (e, i) { e.setAttribute('opacity', seg(t, 0.6 + i * 0.15, 1.0 + i * 0.15)); });
    S.o1.setAttribute('opacity', seg(t, 3.6, 4.2));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    S.b2.forEach(function (r, i) { r.setAttribute('opacity', seg(t, 8.8 + i * 1.0, 9.4 + i * 1.0)); });
    S.p2.setAttribute('opacity', seg(t, 11.6, 12.4));
    S.s3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.8 + i * 1.4, 17.4 + i * 1.4)); });
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.4));
    TZ.renderBars(S.bars, t);
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
