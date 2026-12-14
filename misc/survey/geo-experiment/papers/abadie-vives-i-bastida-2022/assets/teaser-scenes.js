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
// teaser-scenes.js — Abadie & Vives-i-Bastida, Synthetic Controls in Action (arXiv 2203.06279v1, 2022).
// Unofficial explainer. Scene 1 and 4 are schematics (series drawn from a seeded toy factor model);
// the bar values in scenes 2 and 3 are the 10,000-simulation averages in the paper's Table A.1.
// Colours: orange = post-treatment error / over-fitting; blue = pre-treatment fit / principled design.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'ノイズが小さいほど介入前の当てはまりがよく、<span class="B">正しい対照の単位に重みが集まる</span>。', en: '' },
    { ja: '介入前が短くドナーが多いと、<span class="A">介入前はほぼ完全に合うのに介入後の誤差が大きい</span>（過学習）。', en: '' },
    { ja: '重みの制約を緩めると介入前の当てはまりは上がるが、<span class="A">介入後の誤差は増える</span>。', en: '' },
    { ja: '介入時期を前にずらして重みを推定し、<span class="B">残した期間の予測誤差で妥当性を確かめる</span>。', en: '' },
    { ja: '偏りの上界から7つの原則を引き出し、シミュレーションで効き方を見せる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];

  // toy series: common factor (AR(1)) + noise; synthetic control = factor + smaller deviation
  function series(seed, n, sigma, rho) {
    var r = H.rng(seed), f = [0], y = [], s = [];
    for (var t = 1; t < n; t++) f.push(rho * f[t - 1] + (r() - 0.5) * 1.6);
    for (var k = 0; k < n; k++) {
      y.push(f[k] + (r() - 0.5) * 2 * sigma);
      s.push(f[k] + (r() - 0.5) * 2 * sigma * 0.75);
    }
    return { y: y, s: s };
  }
  function pathOf(v, x0, dx, yc, sc) {
    var d = '';
    v.forEach(function (u, k) { d += (k ? 'L' : 'M') + (x0 + k * dx).toFixed(1) + ' ' + (yc - u * sc).toFixed(1); });
    return d;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: noise and fit =====
    var g1 = S.g[0];
    S.l1 = [];
    [[60, 'σ = 2（ノイズ大）', 2.0, 3, 'W₂ ≈ 0.17', C.a], [510, 'σ = 0.25（ノイズ小）', 0.25, 3, 'W₂ ≈ 0.89', C.b]].forEach(function (p, i) {
      var x0 = p[0], w = 390, n = 30, dx = w / (n - 1), yc = 250;
      T(g1, x0, 70, p[1], { 'font-size': 18, 'font-weight': 650, fill: C.ink });
      el('rect', { x: x0, y: 90, width: dx * 19, height: 320, fill: C.panel }, g1);
      T(g1, x0 + 6, 110, '介入前', { 'font-size': 13, fill: C.muted });
      T(g1, x0 + dx * 20 + 6, 110, '介入後', { 'font-size': 13, fill: C.muted });
      el('line', { x1: x0 + dx * 19, x2: x0 + dx * 19, y1: 90, y2: 410, stroke: C.muted, 'stroke-width': 1.2, 'stroke-dasharray': '4 4' }, g1);
      var sr = series(7 + i, n, p[2], 0.5);
      var py = el('path', { d: pathOf(sr.y, x0, dx, yc, 28), fill: 'none', stroke: C.ink, 'stroke-width': 2.4, 'stroke-dasharray': 1400, 'stroke-dashoffset': 1400 }, g1);
      var ps = el('path', { d: pathOf(sr.s, x0, dx, yc, 28), fill: 'none', stroke: p[5], 'stroke-width': 2.4, 'stroke-dasharray': 1400, 'stroke-dashoffset': 1400 }, g1);
      var lab = el('g', {}, g1);
      T(lab, x0, 450, '正しい単位への重み（1万回の平均）', { 'font-size': 14, fill: C.muted });
      T(lab, x0, 480, p[4], { 'font-size': 22, 'font-weight': 650, fill: p[5] });
      S.l1.push({ y: py, s: ps, lab: lab });
    });
    T(g1, 60, 30, '黒 = 処置単位、色 = 合成コントロール', { 'font-size': 14, fill: C.muted });
    TZ.note(g1, '模式図（重みは表 A.1 の値）');

    // ===== scene 2: short pre-period and many donors =====
    var g2 = S.g[1];
    T(g2, 80, 70, 'RMSE（1万回の平均、σ = 0.5、ρ = 1）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.b2 = TZ.pairs(g2, { x0: 300, x1: 860, v0: 0, v1: 3.5, y0: 130, rowH: 130, t0: 9.0, dt: 1.2, ticks: [0, 1, 2, 3],
      rows: [{ label: '介入前 20 期、ドナー 19', b: 0.609, a: 0.921, lb: '介入前 0.609', la: '介入後 0.921' },
             { label: '介入前 4 期、ドナー 199', b: 0.057, a: 3.305, lb: '介入前 0.057', la: '介入後 3.305' }] });
    S.p2 = T(g2, 300, 440, '正しい単位への重み：0.799 から 0.080 へ', { 'font-size': 17, 'font-weight': 600, fill: C.a });
    TZ.note(g2, '表 A.1 の値（青 = 介入前、橙 = 介入後）');

    // ===== scene 3: added flexibility =====
    var g3 = S.g[2];
    T(g3, 80, 70, 'RMSE（1万回の平均、介入前 15 期、σ = 0.25）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.b3 = TZ.pairs(g3, { x0: 300, x1: 860, v0: 0, v1: 1.2, y0: 120, rowH: 100, t0: 17.0, dt: 1.0, ticks: [0, 0.5, 1],
      rows: [{ label: '標準（非負・和が1）', b: 0.304, a: 0.381, lb: '0.304', la: '0.381' },
             { label: '定数シフトつき', b: 0.289, a: 0.405, lb: '0.289', la: '0.405' },
             { label: '制約なしの回帰', b: 0.0005, a: 1.019, lb: '0.000', la: '1.019' }] });
    S.p3 = T(g3, 300, 470, '重みの制約そのものが正則化として働く', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    TZ.note(g3, '表 A.1 の値（青 = 介入前、橙 = 介入後）');

    // ===== scene 4: backdating =====
    var g4 = S.g[3];
    var X0 = 90, W = 780, n4 = 30, dx4 = W / (n4 - 1), YC = 290;
    function xx(t) { return X0 + (t - 1) * dx4; }
    el('rect', { x: xx(1), y: 120, width: xx(10.5) - xx(1), height: 300, fill: C.bsoft }, g4);
    S.hold4 = el('rect', { x: xx(10.5), y: 120, width: xx(20.5) - xx(10.5), height: 300, fill: C.panel }, g4);
    T(g4, (xx(1) + xx(10.5)) / 2, 145, '重みの推定（1〜10期）', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle', 'font-weight': 600 });
    T(g4, (xx(10.5) + xx(20.5)) / 2, 145, '検証用に残す（11〜20期）', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle', 'font-weight': 600 });
    T(g4, (xx(20.5) + xx(30)) / 2, 145, '介入後（21〜30期）', { 'font-size': 15, fill: C.a, 'text-anchor': 'middle', 'font-weight': 600 });
    el('line', { x1: xx(20.5), x2: xx(20.5), y1: 110, y2: 430, stroke: C.a, 'stroke-width': 2 }, g4);
    el('line', { x1: xx(10.5), x2: xx(10.5), y1: 110, y2: 430, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, g4);
    var r4 = H.rng(21), f4 = [0];
    for (var t = 1; t < n4; t++) f4.push(0.6 * f4[t - 1] + (r4() - 0.5) * 1.4);
    var y4 = [], s4 = [];
    for (var k = 0; k < n4; k++) {
      var eff = k >= 20 ? 1.6 + 0.12 * (k - 20) : 0;
      y4.push(f4[k] + (r4() - 0.5) * 0.35 + eff);
      s4.push(f4[k] + (r4() - 0.5) * 0.35);
    }
    S.y4 = el('path', { d: pathOf(y4, X0, dx4, YC, 40), fill: 'none', stroke: C.ink, 'stroke-width': 2.6, 'stroke-dasharray': 1600, 'stroke-dashoffset': 1600 }, g4);
    S.s4 = el('path', { d: pathOf(s4, X0, dx4, YC, 40), fill: 'none', stroke: C.b, 'stroke-width': 2.6, 'stroke-dasharray': 1600, 'stroke-dashoffset': 1600 }, g4);
    S.t4a = T(g4, (xx(10.5) + xx(20.5)) / 2, 470, '残した期間でも合っている', { 'font-size': 16, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    S.t4b = T(g4, (xx(20.5) + xx(30)) / 2, 470, '効果は本当の介入時期から現れる', { 'font-size': 16, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    T(g4, 90, 80, '黒 = 処置単位、青 = 1〜10期だけで重みを推定した合成コントロール', { 'font-size': 14, fill: C.muted });
    TZ.note(g4, '模式図（期間の区切りは論文のシミュレーションと同じ）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['実務の指針', '7つの原則'], ['検証の方法', '介入時期の前倒し']],
      venue: 'ARXIV 2022', title: ['Synthetic Controls in Action'], tsize: 34,
      sub: '実際に使うときの合成コントロール：過学習を避け、結果を検証するための原則',
      authors: ['Alberto Abadie, Jaume Vives-i-Bastida'], url: 'arxiv.org/abs/2203.06279'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.l1.forEach(function (l, i) {
      var a = 0.8 + i * 1.6;
      l.y.setAttribute('stroke-dashoffset', 1400 * (1 - seg(t, a, a + 1.6)));
      l.s.setAttribute('stroke-dashoffset', 1400 * (1 - seg(t, a + 0.4, a + 2.0)));
      l.lab.setAttribute('opacity', seg(t, a + 2.0, a + 2.6));
    });
    TZ.renderBars(S.b2, t);
    S.p2.setAttribute('opacity', seg(t, 12.6, 13.4));
    TZ.renderBars(S.b3, t);
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.4));
    S.y4.setAttribute('stroke-dashoffset', 1600 * (1 - seg(t, 24.6, 28.6)));
    S.s4.setAttribute('stroke-dashoffset', 1600 * (1 - seg(t, 24.8, 28.8)));
    S.t4a.setAttribute('opacity', seg(t, 27.4, 28.0));
    S.t4b.setAttribute('opacity', seg(t, 29.0, 29.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
