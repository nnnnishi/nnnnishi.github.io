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
// teaser-scenes.js — Basse, Ding & Toulis, Minimax designs for causal effects in temporal experiments
// with treatment habituation (Biometrika 2023; read as arXiv v2). Unofficial explainer.
// Scene 3 uses the relaxed solution of Proposition 1 for T = 30, N = 10000 (N1 = N0 ≈ 1040,
// N_et ≈ 273; balanced design 322 each). Scenes 1, 2 and 4 are schematics (labelled 模式図);
// the allocation in scene 4 is qualitative (few always-control units, more units for later pulses).
// Colours: orange = habituation / balanced benchmark; blue = minimax design.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '同じ単位に繰り返し処置すると、効果は最初に大きく、<span class="A">慣れで弱まる</span>ことが多い。', en: '' },
    { ja: '常に処置・常に対照・1期だけ処置（パルス）を比べ、慣れの効果 λ と瞬間的な効果 δ を分ける。', en: '' },
    { ja: '<span class="B">ミニマックス設計</span>は完全ランダム化だが、人数は均等でない。', en: '' },
    { ja: 'まだ処置していない後のパルスを<span class="B">対照に加える</span>と、最適な配分はさらに変わる。', en: '' },
    { ja: '時間方向の実験で、置換不変な結果の集合の上の最悪リスクを最小にする設計を導く。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];

  // grid of assignment rows: rows = [[label, [0/1 x n]]], returns array of row groups
  function grid(g, x, y, w, h, rows, n) {
    for (var k = 0; k < n; k++) T(g, x + k * w + (w - 4) / 2, y - 10, String(k + 1), { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    return rows.map(function (r, i) {
      var rg = el('g', {}, g), yy = y + i * (h + 8);
      T(rg, x - 14, yy + h / 2 + 6, r[0], { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      r[1].forEach(function (z, k) { el('rect', { x: x + k * w, y: yy, width: w - 4, height: h, rx: 4, fill: z ? C.b : C.gray }, rg); });
      return rg;
    });
  }
  function pulse(n, t) { var a = []; for (var k = 1; k <= n; k++) a.push(k === t ? 1 : 0); return a; }
  function ones(n, v) { var a = []; for (var k = 0; k < n; k++) a.push(v); return a; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: habituation =====
    var g1 = S.g[0];
    var X0 = 110, Y0 = 420, BW = 46;
    el('line', { x1: X0, x2: X0 + 12 * 56, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, X0, 90, '毎月同じ家庭にレポートを送ったときの、その月の効果', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.b1 = [];
    for (var k = 0; k < 12; k++) {
      var v = 0.25 + 0.75 * Math.exp(-k / 1.6);
      var r = el('rect', { x: X0 + 10 + k * 56, y: Y0, width: BW, height: 0, fill: k === 0 ? C.b : C.a }, g1);
      S.b1.push({ r: r, h: v * 250, k: k });
      T(g1, X0 + 10 + k * 56 + BW / 2, Y0 + 22, String(k + 1), { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    }
    T(g1, X0 + 12 * 56, Y0 + 46, '処置の回数（月）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.t1 = el('g', {}, g1);
    T(S.t1, 520, 170, '最初の接触で大きい効果が、', { 'font-size': 16, fill: C.ink });
    T(S.t1, 520, 198, '繰り返すと縮む（慣れ）', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    T(S.t1, 520, 236, '広告を繰り返し見せたときにも報告がある', { 'font-size': 14, fill: C.muted });
    TZ.note(g1, '模式図');

    // ===== scene 2: estimands =====
    var g2 = S.g[1], n2 = 6, GX = 230, GY = 110, GW = 56, GH = 44;
    grid(g2, GX, GY, GW, GH, [['常に処置 1', ones(n2, 1)], ['パルス e₄', pulse(n2, 4)], ['常に対照 0', ones(n2, 0)]], n2);
    var cx = GX + 3 * GW + (GW - 4) / 2;
    S.hl2 = el('rect', { x: GX + 3 * GW - 6, y: GY - 6, width: GW + 8, height: 3 * GH + 28, rx: 8, fill: 'none', stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, g2);
    S.lam2 = el('g', {}, g2);
    T(S.lam2, cx + 64 + 2 * GW, GY + GH + 2, 'λ₄ = 1 と e₄ の差', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(S.lam2, cx + 64 + 2 * GW, GY + GH + 26, '時点4の処置は同じ、過去だけ違う', { 'font-size': 14, fill: C.muted });
    S.del2 = el('g', {}, g2);
    T(S.del2, cx + 64 + 2 * GW, GY + 2 * GH + 64, 'δ₄ = e₄ と 0 の差', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(S.del2, cx + 64 + 2 * GW, GY + 2 * GH + 88, '過去は同じ、時点4の処置だけ違う', { 'font-size': 14, fill: C.muted });
    S.sum2 = T(g2, GX, 400, 'ATE(4) = λ₄ + δ₄　（常に処置と常に対照の差を2つに分ける）', { 'font-size': 17, fill: C.ink, 'font-weight': 600 });
    T(g2, GX, 440, '青 = 処置、灰 = 対照。各単位にどれか1つの割当の列を無作為に割り当てる', { 'font-size': 14, fill: C.muted });
    TZ.note(g2, '模式図');

    // ===== scene 3: allocation for T = 30, N = 10000 =====
    var g3 = S.g[2], AX = 110, AY = 430, AW = 25, SC = 0.26;
    T(g3, AX, 80, '人数配分（T = 30、N = 10000、命題1の連続緩和）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: AX - 6, x2: AX + 31 * AW + 6, y1: AY, y2: AY, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    S.b3 = [];
    for (var j = 0; j < 31; j++) {
      var val = j < 2 ? 1040 : 273;
      var rr = el('rect', { x: AX + j * AW, y: AY, width: AW - 4, height: 0, fill: j < 2 ? C.b : '#6B8FE8' }, g3);
      S.b3.push({ r: rr, h: val * SC, j: j });
    }
    T(g3, AX + (AW - 4) / 2, AY + 22, '1', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, AX + AW + (AW - 4) / 2, AY + 22, '0', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, AX + 2 * AW, AY + 22, 'e₂', { 'font-size': 13, fill: C.muted });
    T(g3, AX + 30 * AW, AY + 22, 'e₃₀', { 'font-size': 13, fill: C.muted });
    T(g3, AX + 16 * AW, AY + 50, 'パルス（29群）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.v3 = el('g', {}, g3);
    T(S.v3, AX + 2 * AW + 4, AY - 1040 * SC + 6, '約 1040', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(S.v3, AX + 22 * AW, AY - 273 * SC - 50, '各 約 273', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    S.bal3 = el('g', {}, g3);
    el('line', { x1: AX - 6, x2: AX + 31 * AW + 6, y1: AY - 322 * SC, y2: AY - 322 * SC, stroke: C.a, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, S.bal3);
    T(S.bal3, AX + 31 * AW + 6, AY - 322 * SC - 10, '均等なら各 322', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'end' });
    TZ.note(g3, '本文の数値（命題1の後の例）');

    // ===== scene 4: augmented controls =====
    var g4 = S.g[3], n4 = 6, QX = 200, QY = 100, QW = 50, QH = 36;
    grid(g4, QX, QY, QW, QH, [['常に処置 1', ones(n4, 1)], ['常に対照 0', ones(n4, 0)], ['パルス e₃', pulse(n4, 3)], ['パルス e₅', pulse(n4, 5)], ['パルス e₆', pulse(n4, 6)]], n4);
    S.hl4 = el('g', {}, g4);
    el('rect', { x: QX + 2 * QW - 5, y: QY + (QH + 8) - 4, width: QW + 6, height: QH + 8, rx: 6, fill: 'none', stroke: C.b, 'stroke-width': 2.5, 'stroke-dasharray': '5 4' }, S.hl4);
    el('rect', { x: QX + 2 * QW - 5, y: QY + 3 * (QH + 8) - 4, width: QW + 6, height: 2 * (QH + 8), rx: 6, fill: 'none', stroke: C.b, 'stroke-width': 2.5, 'stroke-dasharray': '5 4' }, S.hl4);
    T(S.hl4, QX, QY + 5 * (QH + 8) + 26, '時点3の対照 = 常に対照 ＋ 時点3より後のパルス', { 'font-size': 15, 'font-weight': 600, fill: C.b });
    // qualitative allocation
    S.al4 = el('g', {}, g4);
    var BX = 620, BY = 400;
    T(S.al4, BX, 110, '最適な配分の形', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    el('line', { x1: BX - 4, x2: BX + 8 * 34, y1: BY, y2: BY, stroke: C.ink, 'stroke-width': 1.5 }, S.al4);
    [190, 45, 70, 85, 100, 115, 130, 145].forEach(function (hh, i) {
      el('rect', { x: BX + i * 34, y: BY - hh, width: 28, height: hh, fill: i === 0 ? C.b : i === 1 ? C.gray : '#6B8FE8' }, S.al4);
    });
    ['1', '0', 'e₂', '', '', '', '', 'e<tspan baseline-shift="sub" font-size="10">T</tspan>'].forEach(function (s, i) {
      if (s) T(S.al4, BX + i * 34 + 14, BY + 22, s, { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    });
    T(S.al4, BX, BY + 56, '常に対照は少なく、後のパルスほど多い', { 'font-size': 14, fill: C.ink });
    T(S.al4, BX, BY + 80, '最大リスクは均等な設計より最大で約2割小さい', { 'font-size': 14, fill: C.b, 'font-weight': 600 });
    TZ.note(g4, '模式図（配分の形は定性的）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['推定の対象', 'λₜ（慣れ）と δₜ（瞬間）'], ['ミニマックス設計', '不均等な完全ランダム化']],
      venue: 'BIOMETRIKA 2023', title: ['Minimax designs for causal effects in temporal', 'experiments with treatment habituation'], tsize: 27,
      sub: '処置への慣れがある時間方向の実験のミニマックス設計',
      authors: ['Guillaume Basse, Yi Ding, Panos Toulis'], url: 'doi.org/10.1093/biomet/asac024'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.b1.forEach(function (b) {
      var h = b.h * H.ease(seg(t, 0.6 + b.k * 0.3, 1.2 + b.k * 0.3));
      b.r.setAttribute('height', h); b.r.setAttribute('y', 420 - h);
    });
    S.t1.setAttribute('opacity', seg(t, 4.8, 5.6));
    S.hl2.setAttribute('opacity', seg(t, 9.4, 10.0));
    S.lam2.setAttribute('opacity', seg(t, 10.4, 11.2));
    S.del2.setAttribute('opacity', seg(t, 11.8, 12.6));
    S.sum2.setAttribute('opacity', seg(t, 13.2, 14.0));
    S.b3.forEach(function (b) {
      var h = b.h * H.ease(seg(t, 16.6 + b.j * 0.05, 17.6 + b.j * 0.05));
      b.r.setAttribute('height', h); b.r.setAttribute('y', 430 - h);
    });
    S.v3.setAttribute('opacity', seg(t, 19.4, 20.2));
    S.bal3.setAttribute('opacity', seg(t, 20.8, 21.6));
    S.hl4.setAttribute('opacity', seg(t, 25.0, 25.8));
    S.al4.setAttribute('opacity', seg(t, 27.4, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
