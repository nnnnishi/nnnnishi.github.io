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
// teaser-scenes.js — Canay, Romano & Shaikh, Randomization Tests under an Approximate Symmetry
// Assumption (Econometrica 2017; read as the May 2016 version). Unofficial explainer.
// All scenes are schematics (labelled 模式図): q = 6 cluster estimates with unequal precision,
// sign changes, the randomization distribution of |t| over 2^q sign vectors, and the DiD construction.
// Colours: orange = t-test with q - 1 df; blue = sign-change randomization test.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'クラスタは少ないが、各クラスタの中の観測は多い。<span class="B">クラスタごとに推定値</span>を作る。', en: '' },
    { ja: '帰無仮説の下では、各推定値は極限で<span class="B">0 を中心に対称</span>なので、符号を反転させても分布が変わらない。', en: '' },
    { ja: '2<sup>q</sup> 通りの符号の反転で統計量の分布を作り、実際の値がその上側 α に入れば棄却する。', en: '' },
    { ja: '差の差では、処置された単位ごとに、変化から対照の平均的な変化を引いた推定値を使う。', en: '' },
    { ja: 'クラスタの分散が違っても、<span class="B">ランダム化検定</span>は水準を保つ。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];

  var Q = 6;
  var EST = [0.9, 0.4, 1.3, 0.7, 1.1, 0.2], SD = [0.25, 0.6, 0.35, 0.15, 0.5, 0.3];
  var SX0 = 150, SX1 = 610;
  function sx(v) { return SX0 + (v + 2) / 4 * (SX1 - SX0); }

  function tstat(v) {
    var m = 0, s = 0, i;
    for (i = 0; i < v.length; i++) m += v[i];
    m /= v.length;
    for (i = 0; i < v.length; i++) s += (v[i] - m) * (v[i] - m);
    s = Math.sqrt(s / (v.length - 1));
    return Math.abs(m) / (s / Math.sqrt(v.length));
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 & 2 share a layout: cluster estimates on a line =====
    function rows(g, withZero) {
      el('line', { x1: sx(0), x2: sx(0), y1: 110, y2: 440, stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': withZero ? '6 5' : '' }, g);
      T(g, sx(0), 466, 'θ₀ = 0（帰無仮説）', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      var out = [];
      for (var j = 0; j < Q; j++) {
        var y = 135 + j * 52;
        T(g, SX0 - 30, y + 5, 'クラスタ ' + (j + 1), { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
        var ci = el('line', { x1: sx(EST[j] - 1.96 * SD[j]), x2: sx(EST[j] + 1.96 * SD[j]), y1: y, y2: y, stroke: C.b, 'stroke-width': 3 }, g);
        var d = el('circle', { cx: sx(EST[j]), cy: y, r: 8, fill: C.b }, g);
        out.push({ ci: ci, d: d, y: y });
      }
      return out;
    }
    var g1 = S.g[0];
    S.r1 = rows(g1, false);
    S.p1 = TZ.panel(g1, 680, 160, 'クラスタごとの推定値', C.b, [['q 個のクラスタで θ̂_j を計算', 15], null, ['q は固定、クラスタ内の', 15], ['観測数 n だけが増える', 15], null, ['精度（線の長さ）は', 15, C.muted], ['クラスタごとに違ってよい', 15, C.muted]]);
    TZ.note(g1, '模式図');

    var g2 = S.g[1];
    S.r2 = rows(g2, true);
    S.p2 = TZ.panel(g2, 680, 160, '符号の反転', C.b, [['帰無仮説の下で', 15], ['√n(θ̂_j − θ₀) → N(0, σ_j²)', 15, C.ink, 600], null, ['0 を中心に対称なので、', 15], ['各成分の符号を反転させても', 15], ['極限の分布は変わらない', 15, C.b, 650]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: randomization distribution of |t| over 2^q sign vectors =====
    var g3 = S.g[2];
    var ts = [], obs = tstat(EST);
    for (var m = 0; m < (1 << Q); m++) {
      var v = EST.map(function (e, j) { return (m >> j) & 1 ? -e : e; });
      ts.push(tstat(v));
    }
    var srt = ts.slice().sort(function (a, b) { return a - b; });
    var crit = srt[Math.ceil(ts.length * 0.95) - 1];
    var HX0 = 110, HX1 = 600, HY0 = 430, NB = 20, TMAX = Math.max(obs, srt[srt.length - 1]) * 1.05;
    var cnt = []; for (var b = 0; b < NB; b++) cnt.push(0);
    ts.forEach(function (x) { cnt[Math.min(NB - 1, Math.floor(x / TMAX * NB))]++; });
    var cmax = Math.max.apply(null, cnt), bw = (HX1 - HX0) / NB;
    el('line', { x1: HX0, x2: HX1, y1: HY0, y2: HY0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, (HX0 + HX1) / 2, HY0 + 30, '符号を反転させた |t| の値（2⁶ = 64 通り）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.h3 = cnt.map(function (c, k) {
      var x = HX0 + k * bw, hgt = c / cmax * 250;
      return el('rect', { x: x + 1, y: HY0 - hgt, width: bw - 2, height: hgt, fill: (k + 0.5) / NB * TMAX > crit ? C.b : C.gray }, g3);
    });
    var xc = HX0 + crit / TMAX * (HX1 - HX0), xo = HX0 + obs / TMAX * (HX1 - HX0);
    S.cr3 = el('g', {}, g3);
    el('line', { x1: xc, x2: xc, y1: 150, y2: HY0, stroke: C.muted, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, S.cr3);
    T(S.cr3, xc - 6, 145, '臨界値（上側 5%）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.ob3 = el('g', {}, g3);
    el('line', { x1: xo, x2: xo, y1: 120, y2: HY0, stroke: C.b, 'stroke-width': 3.5 }, S.ob3);
    T(S.ob3, xo, 112, '実際の |t|', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.p3 = TZ.panel(g3, 660, 170, 'ランダム化検定', C.b, [['T = |θ̄ − θ₀| / (s_θ / √q)', 15, C.ink, 600], null, ['尺度に依存しないので', 15], ['分散の違いを気にしない', 15], null, ['棄却確率 → α（定理3.1）', 15, C.b, 650]]);
    TZ.note(g3, '模式図（値は架空）');

    // ===== scene 4: DiD construction =====
    var g4 = S.g[3];
    var DX0 = 120, DX1 = 520, DY0 = 420, DY1 = 140;
    el('line', { x1: DX0, x2: DX1, y1: DY0, y2: DY0, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: DX0, x2: DX0, y1: DY0, y2: DY1, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    var xm = (DX0 + DX1) / 2;
    el('line', { x1: xm, x2: xm, y1: DY1, y2: DY0, stroke: C.hair, 'stroke-width': 2 }, g4);
    T(g4, (DX0 + xm) / 2, DY0 + 26, '処置前', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g4, (xm + DX1) / 2, DY0 + 26, '処置後', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    var rnd = H.rng(9);
    S.ctl4 = [];
    for (var c = 0; c < 14; c++) {
      var base = 300 + (rnd() - 0.5) * 120, ch = -20 + (rnd() - 0.5) * 30;
      S.ctl4.push(el('path', { d: 'M' + DX0 + ' ' + base + 'L' + xm + ' ' + base + 'L' + DX1 + ' ' + (base + ch * -1 - 20), fill: 'none', stroke: C.gray, 'stroke-width': 2 }, g4));
    }
    S.tr4 = [[250, -70], [330, -55], [200, -80]].map(function (p) {
      return el('path', { d: 'M' + DX0 + ' ' + p[0] + 'L' + xm + ' ' + p[0] + 'L' + DX1 + ' ' + (p[0] + p[1]), fill: 'none', stroke: C.b, 'stroke-width': 3.5 }, g4);
    });
    T(g4, DX1 + 8, 190, '処置された単位（q 個）', { 'font-size': 14, fill: C.b });
    T(g4, DX1 + 8, 330, '対照（多数）', { 'font-size': 14, fill: C.muted });
    S.p4 = TZ.panel(g4, 690, 170, '差の差', C.b, [['θ̂_j = Δ_j − 対照の Δ の平均', 15, C.ink, 600], null, ['Δ = 処置後の平均 − 処置前の平均', 14, C.muted], null, ['q を固定し、対照の数と', 15], ['期間の長さを増やす漸近論', 15]]);
    TZ.note(g4, '模式図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['必要な仮定', '極限の分布での対称性'], ['クラスタの数 q', '固定（少なくてよい）']],
      venue: 'ECONOMETRICA 2017', title: ['Randomization Tests under an', 'Approximate Symmetry Assumption'], tsize: 30,
      sub: '近似的な対称性の仮定の下でのランダム化検定',
      authors: ['Ivan A. Canay, Joseph P. Romano, Azeem M. Shaikh'], url: 'doi.org/10.3982/ECTA13081'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.r1.forEach(function (r, j) { var o = seg(t, 1.0 + j * 0.4, 1.5 + j * 0.4); r.ci.setAttribute('opacity', o); r.d.setAttribute('opacity', o); });
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    // sign flips: cycle through a few sign patterns
    var pats = [0, 0b101001, 0b010110, 0b110011, 0b001100];
    var k = Math.max(0, Math.min(pats.length - 1, Math.floor((t - 10.5) / 1.1)));
    var u = seg(t, 10.5 + k * 1.1, 10.9 + k * 1.1);
    var prev = k > 0 ? pats[k - 1] : 0;
    S.r2.forEach(function (r, j) {
      var s0 = (prev >> j) & 1 ? -1 : 1, s1 = (pats[k] >> j) & 1 ? -1 : 1;
      var s = s0 + (s1 - s0) * u;
      var c = EST[j] * s;
      r.d.setAttribute('cx', sx(c));
      r.ci.setAttribute('x1', sx(c - 1.96 * SD[j])); r.ci.setAttribute('x2', sx(c + 1.96 * SD[j]));
    });
    S.p2.setAttribute('opacity', seg(t, 9.0, 9.8));
    S.h3.forEach(function (h, i) { h.setAttribute('opacity', seg(t, 16.8 + i * 0.1, 17.2 + i * 0.1)); });
    S.cr3.setAttribute('opacity', seg(t, 19.2, 19.8));
    S.ob3.setAttribute('opacity', seg(t, 20.2, 20.8));
    S.p3.setAttribute('opacity', seg(t, 21.0, 21.8));
    S.ctl4.forEach(function (p, i) { p.setAttribute('opacity', seg(t, 24.8 + i * 0.06, 25.2 + i * 0.06)); });
    S.tr4.forEach(function (p, i) { p.setAttribute('opacity', seg(t, 26.4 + i * 0.4, 26.9 + i * 0.4)); });
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
