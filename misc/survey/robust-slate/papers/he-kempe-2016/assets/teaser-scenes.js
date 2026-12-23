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
// teaser-scenes.js — He & Kempe, Robust Influence Maximization (KDD 2016). Unofficial explainer.
// Scenes 1 and 3 are toy examples (reach and binary search are computed below); scene 2 is the paper's example
// with k = 2 and m = 100, with the values printed in the text; scene 4 lists results stated in the text.
// Colours: orange = simple heuristics; blue = Saturate Greedy.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '影響の広がり方には複数の候補がある。候補 1 で選んだ種が候補 2 でも広く届くとは限らない。', en: '' },
    { ja: '<span class="A">単純な貪欲法</span>はどの候補でも通用する組み合わせを見つけられないことがある。', en: '' },
    { ja: '<span class="B">Saturate Greedy</span> は比を c で頭打ちにして足し合わせ、種が増えすぎない範囲で c を上げていく。', en: '' },
    { ja: '実データでは3つの方法の差が小さく、確率の不確かさが大きいときに差が開いた。', en: '' },
    { ja: '1−1/e の保証は種を対数倍ほどに増やした1つの集合に対するものである。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 25, 33, 40];
  var PX = 690;

  // scene 1: one node set, two candidate edge sets; reach is computed by breadth-first search
  var N1 = [[60, 60], [140, 40], [215, 80], [40, 150], [130, 140], [220, 175], [70, 240], [160, 250], [240, 265], [130, 330]];
  var EDG = [
    [[4, 0], [4, 1], [4, 3], [1, 2], [4, 5], [3, 6], [8, 7]],
    [[7, 6], [7, 8], [7, 9], [8, 5], [5, 2], [4, 3], [6, 3]]
  ];
  function levels(edges, seeds) {
    var lv = N1.map(function (_, i) { return seeds.indexOf(i) >= 0 ? 0 : -1; }), ch = true;
    while (ch) { ch = false; edges.forEach(function (e) { if (lv[e[0]] >= 0 && lv[e[1]] < 0) { lv[e[1]] = lv[e[0]] + 1; ch = true; } }); }
    return lv;
  }

  // scene 3 toy: sigma_i(S) = 1 - prod(1 - p), k = 2, up to 4 seeds allowed
  var NAMES = ['a', 'b', 'c', 'd', 'e', 'f'];
  var P = [[0.80, 0.05, 0.05], [0.70, 0.15, 0.05], [0.05, 0.75, 0.10], [0.10, 0.60, 0.05], [0.05, 0.05, 0.70], [0.25, 0.25, 0.25]];
  function sg(S, i) { return 1 - S.reduce(function (q, j) { return q * (1 - P[j][i]); }, 1); }
  function greedy(f, stop, max) {
    var S = [];
    while (!stop(S) && S.length < max) {
      var best = -1, bv = -1;
      P.forEach(function (_, j) { if (S.indexOf(j) < 0) { var v = f(S.concat(j)); if (v > bv + 1e-12) { bv = v; best = j; } } });
      S.push(best);
    }
    return S;
  }
  var REF = [0, 1, 2].map(function (i) { return sg(greedy(function (S) { return sg(S, i); }, function () { return false; }, 2), i); });
  function ratio(S, i) { return S.length ? sg(S, i) / REF[i] : 0; }
  var GA = 0.1, LIM = 4;
  var ITER = (function () {
    var lo = 0, hi = 1, out = [];
    while (hi - lo >= GA) {
      var c = (lo + hi) / 2;
      var Hc = function (S) { return [0, 1, 2].reduce(function (q, i) { return q + Math.min(c, ratio(S, i)); }, 0); };
      var S = greedy(Hc, function (S) { return Hc(S) >= 3 * c - c * GA / 3; }, 6), ok = S.length <= LIM;
      out.push({ c: c, S: S, ok: ok });
      if (ok) lo = c * (1 - GA / 3); else hi = c;
    }
    return out;
  })();

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    S.n1 = [];
    [0, 1].forEach(function (k) {
      var ox = 70 + k * 310, oy = 80, lv = levels(EDG[k], [4]);
      T(g1, ox + 130, 62, '候補 ' + (k + 1), { 'font-size': 18, 'font-weight': 650, 'text-anchor': 'middle', fill: C.ink });
      EDG[k].forEach(function (e) {
        var a = N1[e[0]], b = N1[e[1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
        var hx = ox + b[0] - u[0] * 17, hy = oy + b[1] - u[1] * 17;
        el('line', { x1: ox + a[0], y1: oy + a[1], x2: hx, y2: hy, stroke: C.gray, 'stroke-width': 3 }, g1);
        el('path', { d: 'M' + hx + ' ' + hy + ' L' + (hx - u[0] * 11 - u[1] * 7) + ' ' + (hy - u[1] * 11 + u[0] * 7) + ' L' + (hx - u[0] * 11 + u[1] * 7) + ' ' + (hy - u[1] * 11 - u[0] * 7) + ' Z', fill: C.gray }, g1);
      });
      N1.forEach(function (p, i) {
        var c = el('circle', { cx: ox + p[0], cy: oy + p[1], r: i === 4 ? 17 : 12, fill: '#fff', stroke: C.ink, 'stroke-width': i === 4 ? 3 : 2 }, g1);
        S.n1.push({ c: c, lv: lv[i], k: k });
      });
      T(g1, ox + 130, 470, '反応したノード：' + lv.filter(function (v) { return v >= 0; }).length + ' 個', { 'font-size': 18, 'font-weight': 650, 'text-anchor': 'middle', fill: k ? C.a : C.ink });
    });
    S.p1 = TZ.panel(g1, PX, 150, '同じ種でも届く数が違う', C.ink, [['太い丸：選んだ種', 16], ['色つき：反応したノード', 16], null, ['モデル、話題、推定の', 16, C.muted], ['仕方が違えば、影響の', 16, C.muted], ['広がる先も変わる', 16, C.muted]]);
    TZ.note(g1, '模式図（1個の種から届く範囲）');

    // ===== scene 2 =====
    var g2 = S.g[1];
    S.s2 = [0, 1].map(function (k) {
      var g = el('g', {}, g2), ox = 90 + k * 290;
      T(g, ox + 100, 62, '候補 ' + (k + 1), { 'font-size': 18, 'font-weight': 650, 'text-anchor': 'middle', fill: C.ink });
      for (var j = 0; j < 5; j++) el('line', { x1: ox + 20, y1: 100 + k * 60, x2: ox + 190, y2: 86 + j * 24, stroke: C.b, 'stroke-width': 1.8 }, g);
      for (j = 0; j < 5; j++) el('circle', { cx: ox + 196, cy: 86 + j * 24, r: 7, fill: C.muted }, g);
      T(g, ox + 212, 140, 'm 個', { 'font-size': 14, fill: C.muted });
      [0, 1].forEach(function (i) {
        el('circle', { cx: ox, cy: 100 + i * 60, r: 19, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, g);
        T(g, ox, 105 + i * 60, i ? 'x₂' : 'x₁', { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
        el('line', { x1: ox + 20, y1: 225 + i * 50, x2: ox + 182, y2: 225 + i * 50, stroke: C.a, 'stroke-width': 2.4 }, g);
        el('circle', { cx: ox, cy: 225 + i * 50, r: 19, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, g);
        T(g, ox, 230 + i * 50, i ? 'u₂' : 'u₁', { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
        el('circle', { cx: ox + 196, cy: 225 + i * 50, r: 14, fill: '#fff', stroke: C.a, 'stroke-width': 2 }, g);
        T(g, ox + 196, 230 + i * 50, i ? 'v₂' : 'v₁', { 'font-size': 14, 'text-anchor': 'middle', fill: C.ink });
      });
      return g;
    });
    S.b2 = [['Single Greedy', '（u₁ と u₂）', 0.038, C.a], ['All Greedy', '（x₁ と u₁）', 0.029, C.a], ['Saturate Greedy', '（x₁ と x₂）', 0.985, C.b]].map(function (r, i) {
      var y = 345 + i * 50;
      T(g2, 235, y + 21, r[0] + r[1], { 'font-size': 15, 'text-anchor': 'end', fill: C.ink });
      var b = el('rect', { x: 250, y: y, width: 0, height: 32, rx: 3, fill: r[3] }, g2);
      var l = T(g2, 260 + 320 * r[2], y + 22, r[2].toFixed(3), { 'font-size': 17, 'font-weight': 650, fill: r[3] });
      return { b: b, l: l, w: 320 * r[2] };
    });
    S.p2 = TZ.panel(g2, PX, 120, '論文の例（k = 2）', C.ink, [['x₁ と x₂ をそろえれば', 16], ['どちらの候補でもほぼ最適', 16], null, ['1個ずつ見る貪欲法は', 16, C.a, 600], ['u を選んでしまう', 16, C.a, 600], null, ['棒：比の最小値 ρ', 16, C.muted], ['（m = 100 での値）', 16, C.muted]]);
    TZ.note(g2, '値は論文の本文による');

    // ===== scene 3 =====
    var g3 = S.g[2];
    S.X3 = function (v) { return 410 - v * 260; };
    T(g3, 90, 74, '候補ごとの比（貪欲法で選んだ 2 個の種と比べる）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    el('line', { x1: 90, x2: 480, y1: 410, y2: 410, stroke: C.ink, 'stroke-width': 1.6 }, g3);
    S.b3 = [0, 1, 2].map(function (i) {
      var x = 110 + i * 120;
      T(g3, x + 40, 434, '候補 ' + (i + 1), { 'font-size': 16, 'text-anchor': 'middle', fill: C.ink });
      return { over: el('rect', { x: x, width: 80, fill: '#fff', stroke: C.gray, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, g3), b: el('rect', { x: x, width: 80, fill: C.b }, g3) };
    });
    S.c3 = el('line', { x1: 80, x2: 490, stroke: C.ink, 'stroke-width': 2.5 }, g3);
    S.l3 = ITER.map(function (it) { return T(g3, 500, S.X3(it.c) + 6, 'c = ' + it.c.toFixed(it.c * 100 % 1 ? 3 : 2), { 'font-size': 17, 'font-weight': 650, fill: C.ink }); });
    T(g3, 90, 482, '選んだ種', { 'font-size': 16, fill: C.muted });
    S.t3 = ITER.map(function (it) {
      return it.S.map(function (j, n) {
        var g = el('g', {}, g3), over = n >= LIM;
        el('circle', { cx: 190 + n * 46, cy: 477, r: 18, fill: over ? '#FCEBDF' : C.bsoft, stroke: over ? C.a : C.b, 'stroke-width': 2 }, g);
        T(g, 190 + n * 46, 483, NAMES[j], { 'font-size': 17, 'text-anchor': 'middle', fill: C.ink });
        return g;
      });
    });
    S.v3 = ITER.map(function (it) { return T(g3, 474, 483, it.ok ? '4 個以内 → c を上げる' : '4 個を超えた → c を下げる', { 'font-size': 16, 'font-weight': 650, fill: it.ok ? C.b : C.a }); });
    S.p3 = TZ.panel(g3, PX, 130, 'Saturate Greedy', C.b, [['1. 比を c で頭打ちにする', 16], ['2. その合計を最も増やす', 16], ['　 種を1個ずつ足す', 16], ['3. 使った種の数を見て', 16], ['　 c を二分探索する', 16], null, ['破線の分は合計に数えない', 16, C.muted], ['ので、低い候補が先に', 16, C.muted], ['引き上げられる', 16, C.muted]]);
    TZ.note(g3, '小さな数値例による模式図');

    // ===== scene 4 =====
    var g4 = S.g[3];
    S.r4 = [
      ['話題・時期の違い', '種が k 個のまま', 'Saturate Greedy が最もよいが、差は小さい', C.b],
      ['話題・時期の違い', '種を 1.5k 個に増やす', '3つの方法とも、比の最小値が 1.0 以上', C.ink],
      ['辺の確率の区間', '相対的な幅が 100%', 'Saturate Greedy がよりはっきり上回る', C.b],
      ['合成グラフ', '計算時間', '単純な方法のほうが約 10 倍速い', C.a]
    ].map(function (r, i) {
      var g = el('g', {}, g4), y = 96 + i * 104;
      T(g, 90, y, r[0], { 'font-size': 16, fill: C.muted });
      T(g, 90, y + 32, r[1], { 'font-size': 20, 'font-weight': 600, fill: C.ink });
      T(g, 370, y + 20, r[2], { 'font-size': 22, 'font-weight': 650, fill: r[3] });
      el('line', { x1: 90, x2: 870, y1: y + 56, y2: y + 56, stroke: C.hair, 'stroke-width': 1.5 }, g);
      return g;
    });
    TZ.note(g4, '論文の本文の記述から作成。比は k 個の種の影響に対するもの');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['返すもの', '種 βk 個以下の1つの集合'], ['保証', '(1−1/e) × 最適値 − γ']],
      venue: 'KDD 2016', title: ['Robust Influence Maximization'], tsize: 38,
      sub: 'ロバストな影響最大化（最適値は k 個以下の種でのもの）', authors: ['Xinran He, David Kempe'], url: 'arxiv.org/abs/1602.05240'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.n1.forEach(function (n) {
      var q = n.lv < 0 ? 0 : seg(t, 1.2 + n.lv * 0.9 + n.k * 2.6, 1.7 + n.lv * 0.9 + n.k * 2.6);
      n.c.setAttribute('fill', H.mix('#FFFFFF', C.b, q));
    });
    S.p1.setAttribute('opacity', seg(t, 1.6, 2.4));
    S.s2.forEach(function (g, k) { g.setAttribute('opacity', seg(t, 8.4 + k * 0.7, 9.1 + k * 0.7)); });
    S.b2.forEach(function (r, i) {
      r.b.setAttribute('width', r.w * seg(t, 11 + i * 0.8, 11.7 + i * 0.8));
      r.l.setAttribute('opacity', seg(t, 11.4 + i * 0.8, 11.8 + i * 0.8));
    });
    S.p2.setAttribute('opacity', seg(t, 9.6, 10.4));
    // scene 3: every iteration gets an equal slot; seeds are added within the slot
    var D = 7.6 / ITER.length, u = H.clamp((t - 16.7) / 7.6) * ITER.length, n = Math.min(ITER.length - 1, Math.floor(u)), f = (u - n) * D;
    var it = ITER[n], ns = Math.min(it.S.length, Math.max(0, Math.floor((f - 0.15) / 0.22) + 1)), cur = it.S.slice(0, ns);
    S.b3.forEach(function (b, i) {
      var r = ratio(cur, i), lo = Math.min(r, it.c);
      b.b.setAttribute('y', S.X3(lo)); b.b.setAttribute('height', 410 - S.X3(lo));
      b.over.setAttribute('y', S.X3(r)); b.over.setAttribute('height', Math.max(0, S.X3(lo) - S.X3(r)));
      b.over.setAttribute('opacity', r > it.c + 1e-9 ? 1 : 0);
    });
    S.c3.setAttribute('y1', S.X3(it.c)); S.c3.setAttribute('y2', S.X3(it.c));
    ITER.forEach(function (_, m) {
      S.l3[m].setAttribute('opacity', m === n ? 1 : 0);
      S.v3[m].setAttribute('opacity', m === n && ns >= it.S.length && f > 0.35 + 0.22 * it.S.length ? 1 : 0);
      S.t3[m].forEach(function (g, q) { g.setAttribute('opacity', m === n && q < ns ? 1 : 0); });
    });
    S.p3.setAttribute('opacity', seg(t, 16.6, 17.4));
    S.r4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 25.6 + i * 0.9, 26.3 + i * 0.9)); });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
