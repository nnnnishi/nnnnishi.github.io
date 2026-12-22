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
// teaser-scenes.js — Smedira & Shmoys, Scheduling Appointments Online: The Power of Deferred
// Decision-Making (WAOA 2022; arXiv:2111.13986v1). Unofficial explainer, based on arXiv v1.
// Scenes 1 and 3 are schematics (labelled 模式図; item sizes are the explainer's own example).
// Scenes 2 and 4 use only values printed in the paper: Table 1 (1.54278, 1.57829, 1.536, 1.5),
// Theorem 1 (16/11), Theorems 2 and 4 (6/5), Appendix A (427/297 > 1.437).
// Colours: orange = committing the room on arrival (bin packing) and its limits;
//          blue = deferring the room decision (MPAS) and this paper's guarantees.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '予約が届くたびに時刻と部屋を決めると<span class="A">オンラインのビンパッキング</span>になり、隙間が残っても動かせない。', en: '' },
    { ja: '時刻だけを約束する MPAS では 1.5 が知られ、これより良くはできないと予想されていた。', en: '' },
    { ja: '<span class="B">時刻だけ決めて左寄せか右寄せの片側ビンに入れ</span>、最後に組み合わせて部屋を決める。', en: '' },
    { ja: '漸近競争比を <span class="B">16/11 ≈ 1.455</span> に下げ、どのアルゴリズムも 1.2 を下回れないことも示した。', en: '' },
    { ja: '部屋の決定を後回しにすると、ビンパッキングでは届かない性能保証が得られる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  // number line used by scenes 2 and 4: 1.0 -> 350, 1.6 -> 630
  function sc(v) { return 350 + (v - 1) / 0.6 * 280; }
  function axis(g, y) {
    [1.0, 1.2, 1.4, 1.6].forEach(function (v) {
      el('line', { x1: sc(v), x2: sc(v), y1: 100, y2: y, stroke: C.hair, 'stroke-width': 1 }, g);
      T(g, sc(v), y + 24, v.toFixed(1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: sc(1.0), x2: sc(1.6), y1: y, y2: y, stroke: C.ink, 'stroke-width': 1.5 }, g);
    T(g, sc(1.3), y + 50, '漸近競争比', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
  }
  // rows: [label, value, valueText, colour, hollow?, opacity]
  function dots(g, rows, y0, dy, t0, dt) {
    return rows.map(function (r, i) {
      var y = y0 + i * dy, gg = el('g', {}, g);
      T(gg, 330, y + 5, r[0], { 'font-size': 15, fill: r[3] === C.muted ? C.muted : r[3], 'text-anchor': 'end' });
      el('circle', { cx: sc(r[1]), cy: y, r: 8, fill: r[4] ? '#fff' : r[3], stroke: r[3], 'stroke-width': 2.5 }, gg);
      T(gg, sc(r[1]), y - 14, r[2], { 'font-size': 14, 'font-weight': 650, fill: r[3], 'text-anchor': 'middle' });
      gg.setAttribute('data-op', r[5] == null ? 1 : r[5]);
      return { g: gg, t0: t0 + i * dt, op: r[5] == null ? 1 : r[5] };
    });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: committing the room on arrival (first fit) =====
    var g1 = S.g[0], X0 = 150, BW = 440;
    T(g1, X0, 92, '届いた順に、入る部屋を決めて置く（大きさは 1 日に対する割合）', { 'font-size': 15, fill: C.muted });
    for (var r = 0; r < 4; r++) {
      T(g1, X0 - 12, 120 + r * 60 + 26, '部屋 ' + (r + 1), { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      el('rect', { x: X0, y: 120 + r * 60, width: BW, height: 40, rx: 4, fill: '#fff', stroke: C.hair, 'stroke-width': 1.4 }, g1);
    }
    S.items1 = [[0, 0, 0.40, 1.0], [0, 0.40, 0.35, 1.7], [1, 0, 0.50, 2.4], [1, 0.50, 0.30, 3.1], [2, 0, 0.45, 3.8], [2, 0.45, 0.30, 4.5], [3, 0, 0.55, 5.2]].map(function (it) {
      var g = el('g', {}, g1), x = X0 + it[1] * BW, y = 120 + it[0] * 60;
      el('rect', { x: x + 1, y: y + 1, width: it[2] * BW - 3, height: 38, rx: 4, fill: C.a, 'fill-opacity': 0.85 }, g);
      T(g, x + it[2] * BW / 2, y + 26, it[2].toFixed(2), { 'font-size': 14, fill: '#fff', 'font-weight': 600, 'text-anchor': 'middle' });
      return { g: g, t0: it[3] };
    });
    S.gaps1 = el('g', {}, g1);
    [[0, 0.75], [1, 0.80], [2, 0.75]].forEach(function (gp) {
      el('rect', { x: X0 + gp[1] * BW + 1, y: 120 + gp[0] * 60 + 1, width: (1 - gp[1]) * BW - 3, height: 38, rx: 4, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }, S.gaps1);
    });
    T(S.gaps1, X0, 400, '隙間は合計 0.70 あるのに、0.55 の予約で部屋 4 を開けた', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    S.p1 = TZ.panel(g1, PX, 140, '到着時に部屋も決める', C.a, [['届いた順に入る部屋へ', 15], ['置くと 4 部屋', 15], null, ['同じ 7 件は、まとめて', 15, C.muted], ['決めれば 3 部屋に入る', 15, C.muted]]);
    TZ.note(g1, '模式図（大きさは解説者の例）');

    // ===== scene 2: known bounds (paper, Table 1) =====
    var g2 = S.g[1];
    axis(g2, 360);
    S.d2 = dots(g2, [
      ['ビンパッキング・決定的の上界', 1.57829, '1.57829', C.a, false, 0.5],
      ['ビンパッキング・決定的の下界', 1.54278, '1.54278', C.a],
      ['ビンパッキング・乱択の下界', 1.536, '1.536', C.a],
      ['MPAS・乱択（Escribe ら）', 1.5, '1.5', C.ink]
    ], 140, 60, 8.6, 0.7);
    S.q2 = el('g', {}, g2);
    el('line', { x1: sc(1.5), x2: sc(1.5), y1: 328, y2: 360, stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, S.q2);
    el('rect', { x: sc(1.0), y: 352, width: sc(1.5) - sc(1.0), height: 8, fill: C.ink, 'fill-opacity': 0.12 }, S.q2);
    T(S.q2, sc(1.5) + 6, 445, '1.5 より良くはできない？（予想）', { 'font-size': 16, 'font-weight': 650, fill: C.ink, 'text-anchor': 'end' });
    S.p2 = TZ.panel(g2, PX, 140, '知られていた値', C.ink, [['ビンパッキングでは', 15], ['乱択でも下界が 1.536', 15], null, ['MPAS では Escribe らが', 15], ['1.5 を達成していた', 15]]);
    TZ.note(g2, '論文の Table 1 の値から作図');

    // ===== scene 3: one-sided bins, then rematching =====
    var g3 = S.g[2], X3 = 150, B3 = 420;
    T(g3, X3, 80, '受付の段階：開始時刻だけを決める', { 'font-size': 15, fill: C.muted });
    var L = [[0.30, 0.25], [0.60], [0.20, 0.20]], R = [[0.35], [0.30], [0.55]];
    S.rows3 = [];
    S.items3 = [];
    var order = [16.6, 17.0, 17.4, 17.8, 18.2, 18.6, 19.0, 19.4], oi = 0;
    for (var i = 0; i < 6; i++) {
      var left = i < 3, row = el('g', {}, g3), y = 100 + i * 50;
      var lab = T(row, X3 - 12, y + 23, left ? '左寄せ' : '右寄せ', { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      el('rect', { x: X3, y: y, width: B3, height: 34, rx: 4, fill: 'none', stroke: C.hair, 'stroke-width': 1.4 }, row);
      var sizes = left ? L[i] : R[i - 3], pos = left ? 0 : 1;
      sizes.forEach(function (s) {
        var start = left ? pos : pos - s;
        var gi = el('g', {}, row);
        el('rect', { x: X3 + start * B3 + 1, y: y + 1, width: s * B3 - 3, height: 32, rx: 4, fill: C.b, 'fill-opacity': 0.85 }, gi);
        T(gi, X3 + (start + s / 2) * B3, y + 23, s.toFixed(2), { 'font-size': 14, fill: '#fff', 'font-weight': 600, 'text-anchor': 'middle' });
        pos = left ? pos + s : pos - s;
        S.items3.push({ g: gi, t0: 0 });
      });
      S.rows3.push({ g: row, lab: lab, left: left });
    }
    // arrival order: L0a L0b R0 L1 R1 L2a L2b R2 -> items3 index order is L0a L0b L1 L2a L2b R0 R1 R2
    var idx = [0, 1, 5, 2, 6, 3, 4, 7];
    idx.forEach(function (k, j) { S.items3[k].t0 = order[j]; });
    S.rooms3 = el('g', {}, g3);
    for (var m = 0; m < 3; m++) T(S.rooms3, X3 - 12, 100 + m * 50 + 23, '部屋 ' + (m + 1), { 'font-size': 15, fill: C.b, 'font-weight': 650, 'text-anchor': 'end' });
    S.msg3 = el('g', {}, g3);
    T(S.msg3, X3, 440, '片側ビン 6 つを組んで 3 部屋に（時刻は動かさない）', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 140, '部屋を後で決める', C.b, [['受付：開始時刻だけ決め、', 15], ['片側ビンに入れる', 15], null, ['最後：左寄せと右寄せを', 15], ['組んで 1 部屋にする', 15], null, ['長さの合計が 1 以下なら', 15, C.muted], ['重ならない', 15, C.muted]]);
    TZ.note(g3, '模式図（大きさは解説者の例）');

    // ===== scene 4: results (Theorem 1, Theorems 2 and 4, Appendix A) =====
    var g4 = S.g[3];
    S.band4 = el('g', {}, g4);
    el('rect', { x: sc(1.2), y: 104, width: sc(16 / 11) - sc(1.2), height: 256, fill: C.bsoft, 'fill-opacity': 0.8 }, S.band4);
    T(S.band4, (sc(1.2) + sc(16 / 11)) / 2, 96, '上界と下界の間（未解決）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    axis(g4, 360);
    S.d4 = dots(g4, [
      ['ビンパッキング・乱択の下界', 1.536, '1.536', C.a, false, 0.5],
      ['MPAS の従来（Escribe ら）', 1.5, '1.5', C.ink],
      ['本論文の上界 16/11', 16 / 11, '1.455', C.b],
      ['本手法が苦手な入力', 427 / 297, '> 1.437', C.muted, true],
      ['どの手法も下回れない', 1.2, '1.2', C.b, true]
    ], 135, 52, 24.6, 0.8);
    S.p4 = TZ.panel(g4, PX, 140, '上界 1.5 → 1.455', C.b, [['「1.5 が限界」という', 15], ['予想を否定した', 15], null, ['下界 1.2 は決定的・', 15], ['乱択の両方で成り立つ', 15]]);
    TZ.note(g4, '論文の Table 1・定理1・定理4・付録A の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['漸近競争比の上界', '1.5 → 16/11 ≈ 1.455'], ['漸近競争比の下界', '1.2（決定的・乱択）']],
      venue: 'WAOA 2022 · ARXIV 2021', title: ['Scheduling Appointments Online:', 'The Power of Deferred Decision-Making'], tsize: 30,
      sub: 'オンラインの予約スケジューリング：決定を遅らせることの効果', authors: ['Devin Smedira, David Shmoys'], url: 'arxiv.org/abs/2111.13986'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1
    S.items1.forEach(function (it) {
      var k = seg(t, it.t0, it.t0 + 0.45);
      it.g.setAttribute('opacity', k);
      it.g.setAttribute('transform', 'translate(0,' + (-14 * (1 - k)) + ')');
    });
    S.gaps1.setAttribute('opacity', seg(t, 6.0, 6.6));
    S.p1.setAttribute('opacity', seg(t, 1.4, 2.2));
    // scene 2
    S.d2.forEach(function (d) { d.g.setAttribute('opacity', d.op * seg(t, d.t0, d.t0 + 0.5)); });
    S.q2.setAttribute('opacity', seg(t, 12.0, 12.8));
    S.p2.setAttribute('opacity', seg(t, 9.4, 10.2));
    // scene 3: items arrive into one-sided bins, then right-sided bins slide up onto left-sided ones
    S.items3.forEach(function (it) {
      var k = seg(t, it.t0, it.t0 + 0.35);
      it.g.setAttribute('opacity', k);
    });
    var mv = seg(t, 20.2, 21.6);
    S.rows3.forEach(function (r) {
      if (r.left) { r.lab.setAttribute('opacity', 1 - seg(t, 21.2, 21.6)); return; }
      r.g.setAttribute('transform', 'translate(0,' + (-150 * mv) + ')');
      r.lab.setAttribute('opacity', 1 - seg(t, 20.2, 20.6));
    });
    S.rooms3.setAttribute('opacity', seg(t, 21.6, 22.1));
    S.msg3.setAttribute('opacity', seg(t, 21.8, 22.4));
    S.p3.setAttribute('opacity', seg(t, 17.0, 17.8));
    // scene 4
    S.d4.forEach(function (d) { d.g.setAttribute('opacity', d.op * seg(t, d.t0, d.t0 + 0.5)); });
    S.band4.setAttribute('opacity', seg(t, 28.8, 29.6));
    S.p4.setAttribute('opacity', seg(t, 29.4, 30.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
