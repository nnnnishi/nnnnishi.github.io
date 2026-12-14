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
// teaser-scenes.js — Owen & Launay, Multibrand geographic experiments (arXiv:1612.00503, 2016). Unofficial explainer.
// Scene 1 uses the single-brand power in Table 1; scene 2 animates the scrambled checkerboard (schematic, own RNG);
// scene 3 is a schematic of shrinkage toward the common mean; scene 4 uses the efficiency gains in Section 5.1.
// Colours: orange = single-brand experiment; blue = multibrand design with shrinkage.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '1ブランドの実験では、増額が小さいと<span class="A">効果を見逃しやすい</span>。', en: '' },
    { ja: '<span class="B">各ブランドは半数の地域、各地域は半数のブランド</span>で増額し、入れ替えでかき混ぜる。', en: '' },
    { ja: '各ブランドの推定を、<span class="B">全ブランドの平均に向けて縮める</span>。', en: '' },
    { ja: '増額が小さいほど、<span class="B">縮小推定の効率の向上</span>は大きい。', en: '' },
    { ja: '複数ブランドを一度に実験し、少ない地域と小さな増額で精度を上げる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: single-brand power =====
    var g1 = S.g[0];
    T(g1, 60, 70, '単独ブランドの実験（20 地域、真の効果 β = 5）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.cells1 = [];
    for (var k = 0; k < 20; k++) {
      var tr = k % 2 === 0;
      S.cells1.push(el('rect', { x: 60 + k * 28, y: 100, width: 24, height: 24, rx: 4, fill: tr ? C.a : '#fff', stroke: tr ? 'none' : C.hair, 'stroke-width': 1.4 }, g1));
    }
    T(g1, 640, 118, '橙 = 増額する地域', { 'font-size': 14, fill: C.muted });
    S.bars1 = TZ.pairs(g1, {
      x0: 300, x1: 800, v0: 0, v1: 100, y0: 200, rowH: 110, t0: 2.0, dt: 1.2,
      ticks: [0, 25, 50, 75, 100], fmt: function (v) { return v + '%'; },
      rows: [
        { label: '増額 = 前期間の売上の 0.5%', a: 28.6, la: '検出力 28.6%' },
        { label: '増額 = 前期間の売上の 1%', a: 81.3, la: '検出力 81.3%' }
      ]
    });
    T(g1, 60, 480, '0.5% では、有意になったときの推定の平均が 8.64（真の値 5 を大きく上回る）', { 'font-size': 15, fill: C.muted });
    TZ.note(g1, '論文の表 1 の値');

    // ===== scene 2: scrambled checkerboard =====
    var g2 = S.g[1];
    var NB = 16, NG = 12, CS = 24, GX = 120, GY = 110;
    T(g2, GX + NB * CS / 2, GY - 20, 'ブランド', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g2, GX - 14, GY + NG * CS / 2, '地域', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    var M0 = [], rnd = H.rng(7);
    for (var gg = 0; gg < NG; gg++) { M0.push([]); for (var b = 0; b < NB; b++) M0[gg].push((gg + b) % 2 === 0 ? 1 : -1); }
    // precompute a sequence of states via Diaconis-Gangolli swaps
    S.states2 = [M0.map(function (r) { return r.slice(); })];
    var M = M0.map(function (r) { return r.slice(); });
    for (var st = 0; st < 40; st++) {
      for (var a = 0; a < 25; a++) {
        var r1 = Math.floor(rnd() * NG), r2 = Math.floor(rnd() * NG), c1 = Math.floor(rnd() * NB), c2 = Math.floor(rnd() * NB);
        if (r1 === r2 || c1 === c2) continue;
        if (M[r1][c1] === M[r2][c2] && M[r1][c2] === M[r2][c1] && M[r1][c1] !== M[r1][c2]) {
          M[r1][c1] *= -1; M[r2][c2] *= -1; M[r1][c2] *= -1; M[r2][c1] *= -1;
        }
      }
      S.states2.push(M.map(function (r) { return r.slice(); }));
    }
    S.cells2 = [];
    for (var g = 0; g < NG; g++) for (var bb = 0; bb < NB; bb++)
      S.cells2.push({ g: g, b: bb, e: el('rect', { x: GX + bb * CS, y: GY + g * CS, width: CS - 2, height: CS - 2, rx: 3, fill: C.b }, g2) });
    S.p2 = TZ.panel(g2, 560, 150, 'scrambled checkerboard', C.b, [['行（地域）の和 = 0', 15], ['列（ブランド）の和 = 0', 15], null, ['2行2列の「+−／−+」を', 15], ['「−+／+−」に入れ替える', 15], null, ['行和・列和を保ったまま', 15, C.muted], ['一様にかき混ぜる', 15, C.muted]]);
    S.step2 = T(g2, GX, GY + NG * CS + 34, '', { 'font-size': 15, fill: C.muted });
    TZ.note(g2, '模式図（青 = 増額、白 = 対照）');

    // ===== scene 3: shrinkage =====
    var g3 = S.g[2];
    var AX0 = 120, AX1 = 600;
    function ax(v) { return AX0 + (v - 0) / 10 * (AX1 - AX0); }
    el('line', { x1: AX0, x2: AX1, y1: 440, y2: 440, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    [0, 2, 4, 6, 8, 10].forEach(function (v) { T(g3, ax(v), 464, String(v), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }); });
    T(g3, AX1, 492, '広告1ドルあたりの追加収益', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var rnd3 = H.rng(5), mean = 5.0;
    el('line', { x1: ax(mean), x2: ax(mean), y1: 90, y2: 440, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '5 5' }, g3);
    T(g3, ax(mean), 80, '全ブランドの平均', { 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    S.pts3 = [];
    for (var i = 0; i < 10; i++) {
      var raw = Math.max(0.6, Math.min(9.4, mean + (rnd3() - 0.5) * 11)), w = 0.2 + rnd3() * 0.25;
      var y = 110 + i * 31;
      var c = el('circle', { cx: ax(raw), cy: y, r: 8, fill: C.a }, g3);
      S.pts3.push({ c: c, raw: raw, sh: w * raw + (1 - w) * mean });
    }
    S.p3 = TZ.panel(g3, 650, 170, '縮小推定', C.b, [['分散の大きいブランドほど', 15], ['平均に強く寄せる', 15], null, ['重みは SURE で選ぶ', 15, C.muted], ['（Xie ら, 2012）', 15, C.muted]]);
    TZ.note(g3, '模式図（橙 = 単独の推定、青 = 縮めた推定）');

    // ===== scene 4: efficiency =====
    var g4 = S.g[3];
    T(g4, 60, 70, '各ブランドの効果の MSE：単独の推定 ÷ 縮小推定（30 ブランド × 20 地域）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.bars4 = TZ.pairs(g4, {
      x0: 260, x1: 800, v0: 0, v1: 8, y0: 140, rowH: 120, t0: 25.0, dt: 1.4,
      ticks: [0, 2, 4, 6, 8], fmt: function (v) { return v + ' 倍'; },
      rows: [
        { label: '増額 1%', b: 3.17, lb: '3.17 倍' },
        { label: '増額 0.5%', b: 7.82, lb: '7.82 倍' }
      ]
    });
    T(g4, 60, 470, '2 × 標準誤差：単独ブランドの β は 3.34、30 ブランドの平均効果は 0.62（増額 1%）', { 'font-size': 15, fill: C.muted });
    TZ.note(g4, '論文の 5.1 節・表 2 の値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['縮小推定の効率（増額 0.5%）', '7.82 倍'], ['設計', '行・列とも半数を増額']],
      venue: 'ARXIV 2016', title: ['Multibrand geographic experiments'], tsize: 34,
      sub: '複数ブランドをまとめて行う地域実験',
      authors: ['Art B. Owen, Tristan Launay'], url: 'arxiv.org/abs/1612.00503'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.cells1.forEach(function (c, k) { c.setAttribute('opacity', seg(t, 0.4 + k * 0.05, 0.8 + k * 0.05)); });
    TZ.renderBars(S.bars1, t);
    var u = seg(t, 10.0, 14.5), idx = Math.round(u * (S.states2.length - 1)), St = S.states2[idx];
    S.cells2.forEach(function (c) { c.e.setAttribute('fill', St[c.g][c.b] > 0 ? C.b : '#fff'); c.e.setAttribute('stroke', St[c.g][c.b] > 0 ? 'none' : C.hair); });
    S.step2.textContent = idx === 0 ? '市松模様から開始' : '入れ替えの試行 ' + (idx * 25) + ' 回';
    S.p2.setAttribute('opacity', seg(t, 9.0, 9.8));
    var v = seg(t, 18.5, 21.0);
    S.pts3.forEach(function (p) {
      p.c.setAttribute('cx', 120 + (p.raw + (p.sh - p.raw) * v) / 10 * 480);
      p.c.setAttribute('fill', v > 0.5 ? C.b : C.a);
    });
    S.p3.setAttribute('opacity', seg(t, 21.2, 22.0));
    TZ.renderBars(S.bars4, t);
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
