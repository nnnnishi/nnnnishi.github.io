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
// teaser-scenes.js — Ben-Michael, Feller & Rothstein, Synthetic Controls with Staggered Adoption
// (JRSS B 2022; read as arXiv 1912.03290v2). Unofficial explainer.
// Scenes 1-4 are schematics (labelled 模式図); the only numbers shown are the ones stated in the text
// (ATT = -0.03, interval [-0.06, +0.005]; -30% / -80% imbalance changes along the frontier).
// Colours: orange = the two extremes (separate SCM / fully pooled SCM); blue = partially pooled SCM.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '州ごとに<span class="B">別々の年に処置が始まる</span>（段階的な導入）。', en: '' },
    { ja: '単位別に合わせると<span class="A">平均がずれ</span>、平均だけを合わせると<span class="A">個々が崩れる</span>。', en: '' },
    { ja: '<span class="B">部分プーリング</span>は ν で2つの不均衡の重みを決め、フロンティアの曲がり角を選ぶ。', en: '' },
    { ja: '単位ごとの切片を入れると、推定量は<span class="B">重みつきの差の差</span>になる。', en: '' },
    { ja: '教員の団体交渉法が支出を増やしたという証拠は見られない。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: staggered adoption grid =====
    var g1 = S.g[0];
    var NY = 26, CW = 24, X0 = 220, Y0 = 90, RH = 30;
    var starts = [4, 6, 6, 8, 11, 11, 14, 19, null, null, null, null];
    var names = ['州 A', '州 B', '州 C', '州 D', '州 E', '州 F', '州 G', '州 H', '州 I', '州 J', '州 K', '州 L'];
    S.c1 = [];
    starts.forEach(function (s0, r) {
      T(g1, X0 - 14, Y0 + r * RH + 19, names[r] + (s0 == null ? '（処置なし）' : ''), { 'font-size': 14, fill: C.ink, 'text-anchor': 'end' });
      for (var k = 0; k < NY; k++) {
        var on = s0 != null && k >= s0;
        var rc = el('rect', { x: X0 + k * CW, y: Y0 + r * RH, width: CW - 3, height: RH - 6, rx: 3, fill: '#fff', stroke: C.hair, 'stroke-width': 1.2 }, g1);
        S.c1.push({ rc: rc, on: on, k: k });
      }
    });
    T(g1, X0, Y0 + starts.length * RH + 24, '年 →', { 'font-size': 14, fill: C.muted });
    S.p1 = TZ.panel(g1, X0, 500, null, null, [['青 = 処置中。開始年は州ごとに異なり、まだ処置されていない州もドナーになる', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: separate vs pooled =====
    var g2 = S.g[1];
    function gaps(g, x0, title, col, vals, avg, avgLab) {
      T(g, x0, 90, title, { 'font-size': 18, 'font-weight': 650, fill: col });
      var yb = 290, items = [];
      el('line', { x1: x0, x2: x0 + 360, y1: yb, y2: yb, stroke: C.ink, 'stroke-width': 1.5 }, g);
      vals.forEach(function (v, i) {
        var x = x0 + 20 + i * 62;
        var r = el('rect', { x: x, y: v > 0 ? yb - v : yb, width: 40, height: Math.abs(v), fill: C.gray }, g);
        T(g, x + 20, v > 0 ? yb + 24 : yb - 10, '州' + (i + 1), { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
        items.push(r);
      });
      var xa = x0 + 20 + vals.length * 62 + 10;
      var ra = el('rect', { x: xa, y: avg > 0 ? yb - avg : yb, width: 40, height: Math.max(3, Math.abs(avg)), fill: col }, g);
      T(g, xa + 20, yb + 24, '平均', { 'font-size': 13, fill: col, 'text-anchor': 'middle', 'font-weight': 650 });
      var lab = T(g, x0, 400, avgLab[0], { 'font-size': 16, fill: C.ink });
      var lab2 = T(g, x0, 428, avgLab[1], { 'font-size': 16, 'font-weight': 600, fill: col });
      return { bars: items, avg: ra, lab: [lab, lab2] };
    }
    T(g2, 60, 50, '介入前の当てはまりの誤差（灰 = 各州、色 = 平均）', { 'font-size': 14, fill: C.muted });
    S.s2 = gaps(g2, 60, '単位別（ν = 0）', C.a, [34, 22, 40, 28, 18], 28, ['個々の誤差は小さめだが同じ向き', '平均の誤差が残る']);
    S.q2 = gaps(g2, 510, '平均だけ（ν = 1）', C.a, [90, -80, 70, -60, -20], 1, ['平均はほぼ0だが', '個々の当てはまりが大きく崩れる']);
    TZ.note(g2, '模式図');

    // ===== scene 3: frontier =====
    var g3 = S.g[2];
    var FX0 = 110, FY0 = 440, FW = 470, FH = 330;
    el('line', { x1: FX0, x2: FX0 + FW, y1: FY0, y2: FY0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: FX0, x2: FX0, y1: FY0, y2: FY0 - FH, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, FX0 + FW, FY0 + 28, '単位別の不均衡', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g3, FX0, FY0 - FH - 14, '平均の不均衡', { 'font-size': 15, fill: C.muted });
    // frontier parameterised by nu in [0,1]: separate at upper left, pooled at lower right
    function fp(nu) {
      var xs = 0.08 + 0.9 * Math.pow(nu, 8);             // unit-level imbalance rises sharply only near nu = 1
      var ys = 0.92 * Math.pow(1 - nu, 2.2) + 0.03;      // pooled imbalance falls quickly from nu = 0
      return [FX0 + xs * FW, FY0 - ys * FH];
    }
    var d = '';
    for (var k = 0; k <= 100; k++) { var p = fp(k / 100); d += (k ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }
    S.cv3 = el('path', { d: d, fill: 'none', stroke: C.b, 'stroke-width': 4, 'stroke-dasharray': 1200, 'stroke-dashoffset': 1200 }, g3);
    var p0 = fp(0), p1 = fp(1);
    el('circle', { cx: p0[0], cy: p0[1], r: 8, fill: C.a }, g3);
    el('circle', { cx: p1[0], cy: p1[1], r: 8, fill: C.a }, g3);
    T(g3, p0[0] + 14, p0[1] + 5, 'ν = 0', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(g3, p1[0] - 6, p1[1] - 16, 'ν = 1', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'end' });
    S.dot3 = el('circle', { cx: p0[0], cy: p0[1], r: 11, fill: C.b }, g3);
    S.nu3 = el('text', { x: 660, y: 200, 'font-size': 28, 'font-weight': 650, fill: C.b }, g3);
    S.p3 = TZ.panel(g3, 660, 250, null, null, [['ν q̃pool² + (1 − ν) q̃sep²', 17, C.ink, 600], null, ['応用例では', 15, C.muted], ['ν: 0 → 0.5 で平均の不均衡 −80%', 15], ['ν: 1 → 0.99 で個別の不均衡 −30%', 15]]);
    TZ.note(g3, '模式図（曲線の形は定性的）');

    // ===== scene 4: intercept shift =====
    var g4 = S.g[3];
    var X4 = 90, W4 = 500, n4 = 20, dx4 = W4 / (n4 - 1);
    var r4 = H.rng(5), base = [];
    var syn = [];
    for (var t = 0; t < n4; t++) { base.push(Math.sin(t / 3) * 18 + (r4() - 0.5) * 10); }
    for (var t2 = 0; t2 < n4; t2++) syn.push(base[t2] + (r4() - 0.5) * 12 - 6);
    function line(v, off, col, w, dash) {
      var dd = '';
      v.forEach(function (u, k) { dd += (k ? 'L' : 'M') + (X4 + k * dx4).toFixed(1) + ' ' + (off - u).toFixed(1); });
      return el('path', { d: dd, fill: 'none', stroke: col, 'stroke-width': w, 'stroke-dasharray': dash || 'none' }, g4);
    }
    el('rect', { x: X4, y: 100, width: dx4 * 13, height: 360, fill: C.panel }, g4);
    T(g4, X4 + 6, 122, '介入前', { 'font-size': 13, fill: C.muted });
    line(base, 180, C.ink, 2.6);
    S.lo4 = line(syn, 360, C.b, 2.6, '6 5');
    S.hi4 = line(syn, 180, C.b, 2.6);
    S.ar4 = el('line', { x1: X4 + dx4 * 6, x2: X4 + dx4 * 6, y1: 340, y2: 200, stroke: C.b, 'stroke-width': 2.5, 'marker-end': '' }, g4);
    S.al4 = T(g4, X4 + dx4 * 6 + 12, 280, '切片 α', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(g4, X4, 80, '黒 = 支出の水準が高い州、青 = 合成コントロール', { 'font-size': 14, fill: C.muted });
    S.p4 = TZ.panel(g4, 640, 170, '切片のシフト', C.b, [['介入前の平均からの差で', 15], ['重みを選ぶのと同じ', 15], null, ['水準の差は合わせなくてよい', 15], ['重みが一様なら差の差と一致', 15], null, ['論文はこれを既定に勧める', 15, C.muted]]);
    TZ.note(g4, '模式図');

    // ===== scene 5: result + title =====
    var g5 = S.g[4];
    TZ.title(g5, {
      cards: [['生徒1人あたり支出への効果', 'ATT = −0.03'], ['近似 95% 区間', '[−0.06, +0.005]']],
      venue: 'JRSS SERIES B 2022', title: ['Synthetic Controls with Staggered Adoption'], tsize: 30,
      sub: '処置の開始時期が単位ごとに異なる場合の合成コントロール',
      authors: ['Eli Ben-Michael, Avi Feller, Jesse Rothstein'], url: 'doi.org/10.1111/rssb.12448'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var u = seg(t, 0.8, 5.5) * 26;
    S.c1.forEach(function (c) { c.rc.setAttribute('fill', c.on && c.k < u ? C.b : '#fff'); });
    S.p1.setAttribute('opacity', seg(t, 5.0, 5.8));
    [[S.s2, 9.0], [S.q2, 11.6]].forEach(function (q) {
      q[0].bars.forEach(function (b, i) { b.setAttribute('opacity', seg(t, q[1] + i * 0.2, q[1] + i * 0.2 + 0.4)); });
      q[0].avg.setAttribute('opacity', seg(t, q[1] + 1.2, q[1] + 1.6));
      q[0].lab.forEach(function (l) { l.setAttribute('opacity', seg(t, q[1] + 1.4, q[1] + 2.0)); });
    });
    S.cv3.setAttribute('stroke-dashoffset', 1200 * (1 - seg(t, 16.6, 18.4)));
    var nu = 0.5 * seg(t, 18.6, 21.0) + 0.49 * seg(t, 21.6, 22.6);
    var FX0 = 110, FY0 = 440, FW = 470, FH = 330;
    var xs = 0.08 + 0.9 * Math.pow(nu, 8), ys = 0.92 * Math.pow(1 - nu, 2.2) + 0.03;
    S.dot3.setAttribute('cx', FX0 + xs * FW);
    S.dot3.setAttribute('cy', FY0 - ys * FH);
    S.dot3.setAttribute('opacity', seg(t, 18.2, 18.6));
    S.nu3.textContent = 'ν = ' + nu.toFixed(2);
    S.p3.setAttribute('opacity', seg(t, 19.0, 19.8));
    var a = seg(t, 25.4, 27.4);
    S.hi4.setAttribute('opacity', a);
    S.lo4.setAttribute('opacity', 1 - 0.7 * a);
    S.ar4.setAttribute('opacity', seg(t, 24.8, 25.4) * (1 - seg(t, 27.4, 27.8)));
    S.al4.setAttribute('opacity', seg(t, 24.8, 25.4));
    S.p4.setAttribute('opacity', seg(t, 27.8, 28.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 23 });
})();
