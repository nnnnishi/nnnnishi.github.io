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
// teaser-scenes.js — Chen, Kanoria, Kumar, Zhang, Feature-Based Dynamic Matching (Operations Research 2026).
// Unofficial explainer.
// Scenes 1-3 are schematics with explainer-chosen toy positions (labelled 模式図). Scene 4 shows the regret
// rates of Theorem 2 and the fitted slopes reported for the uniform setting (approximate values).
// Colours: orange = myopic Greedy assignment; blue = SOAR.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '到着した顧客に<span class="A">いちばん近い提供者を渡す</span>と、後から来た顧客に遠い提供者しか残らないことがある。', en: '' },
    { ja: '<span class="B">SOAR</span> は残りの顧客を 1 本だけ模擬し、割り当て問題を解いて、今の顧客の相手だけを確定する。', en: '' },
    { ja: 'SOAR の 1 件あたりの価値は、後知恵の最適値を市場の大きさ 1 から n まで平均したものに等しい。', en: '' },
    { ja: '<span class="A">Greedy</span> の後悔は消えない例があり、<span class="B">SOAR</span> の後悔はほぼ最適な速さで 0 に近づく。', en: '' },
    { ja: '将来の需要を模擬して割り当てることの価値を、経験最適輸送を使って示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var LX0 = 140, LX1 = 820;
  function lx(v) { return LX0 + v * (LX1 - LX0); }

  // a 1-D line with providers (squares) at given positions
  function line(g, y, label) {
    el('line', { x1: LX0, y1: y, x2: LX1, y2: y, stroke: C.hair, 'stroke-width': 3 }, g);
    T(g, LX0 - 16, y + 5, label, { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    [0.2, 0.8].forEach(function (v, k) {
      el('rect', { x: lx(v) - 14, y: y - 14, width: 28, height: 28, rx: 5, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g);
      T(g, lx(v), y + 44, '提供者 ' + ['P', 'Q'][k], { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    });
  }
  function cust(g, v, y, name, color, dashed) {
    var c = el('g', {}, g);
    el('circle', { cx: lx(v), cy: y, r: 15, fill: dashed ? '#fff' : color, stroke: color, 'stroke-width': 1.8, 'stroke-dasharray': dashed ? '4 3' : 'none' }, c);
    T(c, lx(v), y - 24, name, { 'font-size': 14, fill: color, 'text-anchor': 'middle', 'font-weight': 600 });
    return c;
  }
  function arc(g, v0, v1, y, color, up) {
    var x0 = lx(v0), x1 = lx(v1), h = Math.abs(x1 - x0) * 0.35 + 20;
    return el('path', { d: 'M' + x0 + ',' + y + ' Q' + (x0 + x1) / 2 + ',' + (y + (up ? -h : h)) + ' ' + x1 + ',' + y, fill: 'none', stroke: color, 'stroke-width': 2.6 }, g);
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: greedy vs forward-looking on a line =====
    var g1 = S.g[0];
    T(g1, 80, 90, '価値 = −距離。顧客 1（位置 0.45）、顧客 2（位置 0.05）の順に到着', { 'font-size': 15, fill: C.muted });
    line(g1, 190, '近視眼');
    S.c1a = [cust(g1, 0.45, 190, '顧客 1', C.a), cust(g1, 0.05, 190, '顧客 2', C.a)];
    S.a1a = [arc(g1, 0.45, 0.2, 190, C.a, false), arc(g1, 0.05, 0.8, 190, C.a, false)];
    S.t1a = T(g1, 880, 196, '距離の合計 1.00', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'end' });
    line(g1, 380, '先を見る');
    S.c1b = [cust(g1, 0.45, 380, '顧客 1', C.b), cust(g1, 0.05, 380, '顧客 2', C.b)];
    S.a1b = [arc(g1, 0.45, 0.8, 380, C.b, false), arc(g1, 0.05, 0.2, 380, C.b, false)];
    S.t1b = T(g1, 880, 386, '距離の合計 0.50', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'end' });
    TZ.note(g1, '模式図（位置は解説者が置いた例）');

    // ===== scene 2: SOAR step =====
    var g2 = S.g[1];
    var steps = [['1. 模擬', '残りの顧客を 1 本だけ引く'], ['2. 最適化', '今の顧客 + 模擬した顧客と、空いている提供者の割り当て問題'], ['3. 割り当て', '今の顧客の相手だけを確定し、模擬は捨てる'], ['4. 繰り返す', '次の顧客が来たら、また模擬から']];
    S.s2 = steps.map(function (s, k) {
      var b = el('g', {}, g2), y = 300 + k * 52;
      T(b, 100, y, s[0], { 'font-size': 16, 'font-weight': 650, fill: C.b });
      T(b, 230, y, s[1], { 'font-size': 15, fill: C.ink });
      return b;
    });
    // small picture: providers row, current customer, simulated customers
    var prov = [0.1, 0.35, 0.6, 0.9], sim = [0.15, 0.55, 0.85];
    prov.forEach(function (v) { el('rect', { x: lx(v) - 13, y: 197, width: 26, height: 26, rx: 5, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g2); });
    T(g2, LX0 - 16, 215, '提供者', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g2, LX0 - 16, 125, '顧客', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.cur2 = cust(g2, 0.4, 120, '今の顧客', C.b);
    S.sim2 = sim.map(function (v) { return cust(g2, v, 120, '模擬', C.b, true); });
    var pairs = [[0.4, 0.35, 1], [0.15, 0.1, 0], [0.55, 0.6, 0], [0.85, 0.9, 0]];
    S.l2 = pairs.map(function (p) { return el('line', { x1: lx(p[0]), y1: 136, x2: lx(p[1]), y2: 196, stroke: C.b, 'stroke-width': p[2] ? 3.2 : 1.6, 'stroke-dasharray': p[2] ? 'none' : '5 4' }, g2); });
    TZ.note(g2, '模式図（論文 3 節の手順を解説者が作図）');

    // ===== scene 3: identity =====
    var g3 = S.g[2];
    T(g3, 480, 100, 'U_n(SOAR) = (1/n) Σ_{k=1..n} U^H_k', { 'font-size': 24, fill: C.ink, 'text-anchor': 'middle' });
    var X0 = 160, X1 = 800, Y0 = 430, Y1 = 170;
    el('line', { x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: X0, y1: 175, x2: X1, y2: 175, stroke: C.muted, 'stroke-width': 1.2, 'stroke-dasharray': '6 5' }, g3);
    T(g3, X1, 165, 'U∞（後知恵の最適値の極限）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.b3 = [];
    for (var k = 1; k <= 12; k++) {
      var v = 1 - 0.6 / Math.sqrt(k), x = X0 + 20 + (k - 1) * 52, h = (Y0 - 185) * v;
      var r = el('rect', { x: x, y: Y0 - h, width: 36, height: h, fill: C.b, 'fill-opacity': 0.75 }, g3);
      S.b3.push({ r: r, t0: 17.0 + k * 0.18 });
    }
    T(g3, (X0 + X1) / 2, Y0 + 28, '残りの人数 k（後知恵の最適値 U^H_k は k とともに U∞ に近づく）', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    S.n3 = T(g3, 480, 484, '後悔 = 棒と点線の差の平均。経験最適輸送の収束の速さで評価できる', { 'font-size': 16, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    TZ.note(g3, '模式図（棒の高さは解説者が置いた例）');

    // ===== scene 4: rates =====
    var g4 = S.g[3];
    T(g4, 80, 90, '1 件あたりの後悔の速さ（価値 −‖X−Y‖^p）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var rows = [['Greedy', '0 に近づかない例がある（命題 1）', C.a], ['SOAR（低い次元）', 'n^(−1/2)', C.b], ['SOAR（高い次元）', 'n^(−(p∧2)/d)', C.b], ['どの方針でも', '同じ速さの下界（定理 2）', C.ink]];
    S.r4 = rows.map(function (r, i) {
      var b = el('g', {}, g4), y = 140 + i * 48;
      T(b, 100, y, r[0], { 'font-size': 16, 'font-weight': 650, fill: r[2] });
      T(b, 330, y, r[1], { 'font-size': 16, fill: r[2] });
      return b;
    });
    T(g4, 80, 360, '数値実験の傾き（一様分布、両対数）', { 'font-size': 15, 'font-weight': 600, fill: C.ink });
    var sl = [['d = 1', 0.82], ['d = 2', 0.78], ['d = 3', 0.64]];
    var BX = 200, BW = 520;
    S.b4 = [];
    sl.forEach(function (s, i) {
      var y = 380 + i * 36;
      T(g4, BX - 12, y + 19, s[0], { 'font-size': 14, fill: C.ink, 'text-anchor': 'end' });
      var r = el('rect', { x: BX, y: y + 4, width: 0, height: 22, fill: C.b }, g4);
      var lab = el('text', { x: BX + s[1] * BW + 6, y: y + 21, 'font-size': 14, 'font-weight': 600, fill: C.b }, g4);
      lab.textContent = 'SOAR 約 −' + s[1].toFixed(2);
      S.b4.push({ rect: r, lab: lab, w: s[1] * BW, t0: 27.6 + i * 0.4 });
    });
    el('line', { x1: BX + 0.5 * BW, y1: 372, x2: BX + 0.5 * BW, y2: 492, stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, g4);
    S.g4l = T(g4, BX + 0.5 * BW, 508, 'Greedy 系は約 −0.5', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle' });
    TZ.note(g4, '定理 2 と数値実験の傾き（概数）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['近視眼的な割り当て', '後悔が消えない例'], ['SOAR', 'ほぼ最適な速さで 0 へ']],
      venue: 'OPERATIONS RESEARCH 2026', title: ['Feature-Based Dynamic Matching'], tsize: 32,
      sub: '特徴量で表される需要と供給を、到着順にその場で組み合わせる', authors: ['Yilun Chen, Yash Kanoria, Akshit Kumar, Wenxin Zhang'], url: 'doi.org/10.1287/opre.2024.0730'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.c1a[0].setAttribute('opacity', seg(t, 0.6, 1.0)); S.a1a[0].setAttribute('opacity', seg(t, 1.2, 1.7));
    S.c1a[1].setAttribute('opacity', seg(t, 2.0, 2.4)); S.a1a[1].setAttribute('opacity', seg(t, 2.6, 3.1));
    S.t1a.setAttribute('opacity', seg(t, 3.2, 3.7));
    S.c1b[0].setAttribute('opacity', seg(t, 4.0, 4.4)); S.a1b[0].setAttribute('opacity', seg(t, 4.6, 5.1));
    S.c1b[1].setAttribute('opacity', seg(t, 5.3, 5.7)); S.a1b[1].setAttribute('opacity', seg(t, 5.9, 6.4));
    S.t1b.setAttribute('opacity', seg(t, 6.5, 7.0));
    S.cur2.setAttribute('opacity', seg(t, 8.6, 9.0));
    S.sim2.forEach(function (c, k) { c.setAttribute('opacity', seg(t, 9.4 + k * 0.2, 9.8 + k * 0.2)); });
    S.l2.forEach(function (l, k) { l.setAttribute('opacity', k === 0 ? seg(t, 11.6, 12.1) : seg(t, 10.6, 11.1) * (1 - 0.7 * seg(t, 12.6, 13.2))); });
    S.s2.forEach(function (b, k) { b.setAttribute('opacity', seg(t, 9.0 + k * 1.3, 9.5 + k * 1.3)); });
    S.b3.forEach(function (b) { b.r.setAttribute('opacity', seg(t, b.t0, b.t0 + 0.3)); });
    S.n3.setAttribute('opacity', seg(t, 20.0, 20.6));
    S.r4.forEach(function (b, k) { b.setAttribute('opacity', seg(t, 24.6 + k * 0.6, 25.1 + k * 0.6)); });
    S.b4.forEach(function (b) {
      b.rect.setAttribute('width', b.w * H.ease(seg(t, b.t0, b.t0 + 0.7)));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.g4l.setAttribute('opacity', seg(t, 29.2, 29.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
