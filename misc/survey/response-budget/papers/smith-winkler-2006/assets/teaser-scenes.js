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
// teaser-scenes.js — Smith & Winkler, The Optimizer's Curse: Skepticism and Postdecision Surprise in
// Decision Analysis (Management Science 2006). Unofficial explainer.
// Scenes 1 and 3 are schematics (labelled 模式図). Scene 2 uses the paper's expected-disappointment values
// (n = 2, 3, 4, 5, 10: 0.56, 0.85, 1.03, 1.16, 1.54 SD). Scene 4 uses the Kodak simulation values in the text.
// Colours: orange = estimates taken at face value / disappointment; blue = Bayesian shrinkage.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '真の価値が同じ3案でも、推定にはばらつきがある。推定が最大の案を選ぶ。', en: '' },
    { ja: '選んだ案の推定は平均で 0.85σ だけ真の価値を上回る。<span class="A">推定が不偏でも、選ぶことで失望が生まれる</span>。', en: '' },
    { ja: '<span class="B">推定を事前の平均の方へ縮める</span>。粗い推定ほど大きく縮み、順位が入れ替わることもある。', en: '' },
    { ja: 'Kodak の分析を使ったシミュレーションでは、推定の誤差 10% で分析の価値が 39% 過大に見積もられた。', en: '' },
    { ja: '推定して最適化した結果が楽観的になる理由を、一般的に示した論文。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 670;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    var Y0 = 300, SC = 80;   // value axis: y = Y0 - v * SC

    // ===== scene 1 & 2 share a picture: 3 alternatives, true value 0, estimates =====
    function three(g) {
      var o = { est: [] };
      el('line', { x1: 90, y1: Y0, x2: 560, y2: Y0, stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '6 4' }, g);
      var V = [-0.4, 0.95, 0.2];
      ['案 1', '案 2', '案 3'].forEach(function (n, i) {
        var x = 180 + i * 150;
        T(g, x, 120, n, { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
        // estimate distribution as a vertical bell
        var d = '';
        for (var k = -30; k <= 30; k++) { var v = k / 10, w = 40 * Math.exp(-v * v / 2); d += (k === -30 ? 'M' : 'L') + (x + w).toFixed(1) + ',' + (Y0 - v * SC * 0.5).toFixed(1); }
        el('path', { d: d, fill: 'none', stroke: C.gray, 'stroke-width': 1.6 }, g);
        var c = el('circle', { cx: x, cy: Y0 - V[i] * SC, r: 9, fill: i === 1 ? C.a : C.ink }, g);
        o.est.push(c);
      });
      o.V = V;
      return o;
    }
    var g1 = S.g[0];
    S.o1 = three(g1);
    S.pick1 = T(g1, 330, Y0 - 0.95 * SC - 22, '最大 → 選ぶ', { 'font-size': 15, fill: C.a, 'font-weight': 650, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 140, '推定 Vᵢ', C.ink, [['どの推定も不偏', 15], ['E[Vᵢ | θ] = θᵢ', 15], null, ['破線 = 真の価値 θ = 0', 15, C.muted], ['（3案とも同じ）', 15, C.muted], ['灰色の線 = 推定の分布', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: expected disappointment by n (paper values) =====
    var g2 = S.g[1];
    T(g2, 70, 80, '選んだ案の期待される失望（推定の標準偏差 σ を単位）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    var D = [[2, 0.56], [3, 0.85], [4, 1.03], [5, 1.16], [10, 1.54]];
    S.b2 = D.map(function (d, i) {
      var x = 110 + i * 100, h = d[1] * 200;
      var r = el('rect', { x: x, y: 420 - h, width: 60, height: 0, rx: 4, fill: C.a }, g2);
      var lab = el('text', { x: x + 30, y: 410 - h, 'font-size': 17, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' }, g2);
      lab.textContent = d[1].toFixed(2);
      T(g2, x + 30, 446, String(d[0]), { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
      return { r: r, lab: lab, h: h, t0: 8.8 + i * 0.6 };
    });
    el('line', { x1: 90, x2: 610, y1: 420, y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, 350, 480, '案の数（真の価値はすべて同じ）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, PX, 140, 'optimizer’s curse', C.a, [['E[θᵢ* − Vᵢ*] ≤ 0', 16, C.ink, 600], null, ['案が多いほど', 15], ['真の価値の差が小さいほど', 15], ['失望は大きい', 15]]);
    TZ.note(g2, '論文の値');

    // ===== scene 3: shrinkage =====
    var g3 = S.g[2];
    el('line', { x1: 90, y1: Y0, x2: 560, y2: Y0, stroke: C.b, 'stroke-width': 1.5, 'stroke-dasharray': '6 4' }, g3);
    T(g3, 90, Y0 + 26, '事前の平均 μ', { 'font-size': 15, fill: C.b });
    // two alternatives: A high but noisy, B lower but precise
    var ALT = [['案 A（粗い推定）', 1.6, 0.4, 220], ['案 B（確かな推定）', 1.2, 0.9, 420]];
    S.sh = ALT.map(function (a) {
      var g = el('g', {}, g3), x = a[3];
      T(g, x, 110, a[0], { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      var v0 = el('circle', { cx: x, cy: Y0 - a[1] * SC, r: 9, fill: 'none', stroke: C.a, 'stroke-width': 2.4 }, g);
      T(g, x - 16, Y0 - a[1] * SC + 5, '推定 V', { 'font-size': 15, fill: C.a, 'text-anchor': 'end' });
      var arr = el('line', { x1: x, y1: Y0 - a[1] * SC + 10, x2: x, y2: Y0 - a[1] * SC + 10, stroke: C.b, 'stroke-width': 2.4 }, g);
      var v1 = el('circle', { cx: x, cy: Y0 - a[1] * SC, r: 9, fill: C.b }, g);
      var lab = T(g, x + 16, Y0 - a[1] * a[2] * SC + 5, '事後平均 v', { 'font-size': 15, fill: C.b });
      T(g, x, Y0 + 60, 'α = ' + a[2].toFixed(1), { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      return { v1: v1, arr: arr, lab: lab, top: Y0 - a[1] * SC, bot: Y0 - a[1] * a[2] * SC };
    });
    S.q3 = T(g3, 90, 450, '縮めたあとは B のほうが高い → B を選ぶ', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 140, 'ベイズの縮小', C.b, [['vᵢ = αᵢVᵢ + (1−αᵢ)μ', 15], ['αᵢ = 1 / (1 + λᵢ)', 15], ['λᵢ = 推定の分散 / 事前の分散', 15], null, ['事後平均で選べば', 15, C.muted], ['驚きの期待値は 0', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: Kodak =====
    var g4 = S.g[3];
    T(g4, 70, 80, 'Kodak の 38 件の分析：見積もられた価値の上乗せ', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    var K = [['真値', 487, C.ink], ['誤差 5%', 555, C.a], ['誤差 10%', 678, C.a], ['誤差 25%', 1111, C.a]];
    var BX = 170, SCK = 0.3;
    S.b4 = K.map(function (k, i) {
      var y = 120 + i * 72;
      T(g4, BX - 14, y + 30, k[0], { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
      var r = el('rect', { x: BX, y: y + 8, width: 0, height: 34, rx: 4, fill: k[2], 'fill-opacity': i ? 1 : 0.8 }, g4);
      var lab = el('text', { x: BX + k[1] * SCK + 8, y: y + 31, 'font-size': 16, 'font-weight': 650, fill: k[2] }, g4);
      lab.textContent = (k[1] / 100).toFixed(2) + ' 億ドル';
      return { r: r, lab: lab, w: k[1] * SCK, t0: 24.6 + i * 0.7 };
    });
    el('line', { x1: BX + 487 * SCK, x2: BX + 487 * SCK, y1: 110, y2: 420, stroke: C.ink, 'stroke-width': 1.2, 'stroke-dasharray': '4 4' }, g4);
    S.p4 = TZ.panel(g4, PX + 50, 140, '過大の割合', C.a, [['誤差 5%    +14%', 16, C.a, 600], ['誤差 10%  +39%', 16, C.a, 600], ['誤差 25%  +128%', 16, C.a, 600], null, ['推定の相関 0.5 なら', 15, C.muted], ['10% で +24%', 15, C.muted]]);
    TZ.note(g4, '論文の本文の値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['3案で期待される失望', '0.85σ'], ['補正', 'ベイズの縮小推定']],
      venue: 'MANAGEMENT SCIENCE 2006', title: ['The Optimizer’s Curse: Skepticism and', 'Postdecision Surprise in Decision Analysis'], tsize: 28,
      sub: '最適化する者の呪い：決定分析における懐疑と決定後の驚き', authors: ['J. E. Smith, R. L. Winkler'], url: 'doi.org/10.1287/mnsc.1050.0451'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.o1.est.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 1.2 + i * 0.6, 1.7 + i * 0.6)); });
    S.pick1.setAttribute('opacity', seg(t, 3.8, 4.4));
    S.p1.setAttribute('opacity', seg(t, 1.0, 1.8));
    S.b2.forEach(function (b) { var k = H.ease(seg(t, b.t0, b.t0 + 0.6)); b.r.setAttribute('height', b.h * k); b.r.setAttribute('y', 420 - b.h * k); b.lab.setAttribute('opacity', seg(t, b.t0 + 0.4, b.t0 + 0.8)); });
    S.p2.setAttribute('opacity', seg(t, 12.2, 13.0));
    var k3 = seg(t, 17.6, 19.4);
    S.sh.forEach(function (s) {
      var y = s.top + (s.bot - s.top) * k3;
      s.v1.setAttribute('cy', y); s.arr.setAttribute('y2', y - 10 > s.top + 10 ? y - 10 : s.top + 10);
      s.lab.setAttribute('opacity', seg(t, 19.2, 19.8));
    });
    S.q3.setAttribute('opacity', seg(t, 20.4, 21.0));
    S.p3.setAttribute('opacity', seg(t, 16.8, 17.6));
    S.b4.forEach(function (b) { b.r.setAttribute('width', b.w * seg(t, b.t0, b.t0 + 0.7)); b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9)); });
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
