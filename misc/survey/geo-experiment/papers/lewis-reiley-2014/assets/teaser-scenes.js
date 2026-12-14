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
// teaser-scenes.js — Lewis & Reiley, Online ads and offline sales (Quantitative Marketing and Economics 12(3), 2014).
// Unofficial explainer. Numbers from the published abstract (5%, 93%, 78%, ~3x) and the 2011 working-paper version
// (DID R$0.102, cross-sectional -R$0.23). Scenes 1-2 are schematics (labelled 模式図).
// Colours: orange = naive cross-sectional comparison; blue = experimental estimate.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '小売の顧客約160万人を、<span class="B">広告を出す群（81%）と出さない群（19%）</span>に無作為に分ける。', en: '' },
    { ja: 'キャンペーン前後の変化を比べると、広告を見た人の購買は<span class="B">約5%増えた</span>。', en: '' },
    { ja: '増えた購買の<span class="B">93%は実店舗</span>、<span class="B">78%はクリックしなかった人</span>によるものだった。', en: '' },
    { ja: '見た人と見なかった人を比べる観察推定は、<span class="A">符号まで逆</span>になる。', en: '' },
    { ja: 'クリックや観察データでは、オンライン広告の効果を正しく測れない。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: randomization =====
    var g1 = S.g[0];
    var rnd = H.rng(21), NC = 20, NR = 10, CS = 22;
    S.ppl1 = [];
    for (var r = 0; r < NR; r++) for (var c = 0; c < NC; c++) {
      var tr = rnd() < 0.81;
      var e = el('circle', { cx: 110 + c * CS, cy: 130 + r * CS, r: 8, fill: C.gray }, g1);
      S.ppl1.push({ e: e, tr: tr, k: r * NC + c });
    }
    S.p1 = TZ.panel(g1, 600, 150, '1,577,256 人', C.ink, [['小売の顧客を Yahoo! の利用者と照合', 15], null, ['処置群 81%：広告を出す', 16, C.b, 600], ['対照群 19%：広告を出さない', 16, C.muted, 600], null, ['2007年秋に2回のキャンペーン', 15, C.muted]]);
    TZ.note(g1, '模式図（1つの点 = 多数の顧客）');

    // ===== scene 2: DID =====
    var g2 = S.g[1];
    var X0 = 160, X1 = 560, Y0 = 430;
    function py(v) { return Y0 - (v - 1.6) / 0.6 * 280; }
    el('line', { x1: X0 - 40, x2: X1 + 40, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, X0, Y0 + 28, 'キャンペーン前', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g2, X1, Y0 + 28, 'キャンペーン中', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g2, X0 - 40, 120, '1人あたり売上（模式）', { 'font-size': 15, fill: C.muted });
    S.ln2c = el('g', {}, g2);
    el('line', { x1: X0, y1: py(1.80), x2: X1, y2: py(1.86), stroke: C.gray, 'stroke-width': 4 }, S.ln2c);
    T(S.ln2c, X1 + 14, py(1.86) + 5, '比較群', { 'font-size': 15, fill: C.muted });
    S.ln2t = el('g', {}, g2);
    el('line', { x1: X0, y1: py(1.90), x2: X1, y2: py(2.06), stroke: C.b, 'stroke-width': 4 }, S.ln2t);
    T(S.ln2t, X1 + 14, py(2.06) + 5, '広告を見た人', { 'font-size': 15, fill: C.b });
    S.cf2 = el('g', {}, g2);
    el('line', { x1: X0, y1: py(1.90), x2: X1, y2: py(1.96), stroke: C.b, 'stroke-width': 2.5, 'stroke-dasharray': '7 6' }, S.cf2);
    el('line', { x1: X1, x2: X1, y1: py(1.96), y2: py(2.06), stroke: C.ink, 'stroke-width': 3 }, S.cf2);
    T(S.cf2, X1 - 12, py(2.01) + 5, '差の差', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'end' });
    S.p2 = TZ.panel(g2, 690, 170, '差の差の推定', C.b, [['R$0.102（標準誤差 0.043）', 16, C.ink, 600], null, ['広告を見た人の購買の', 15], ['約5%', 22, C.b, 650], null, ['ITT は雑音が大きく有意でない', 14, C.muted]]);
    TZ.note(g2, '模式図（数値はワーキングペーパー版）');

    // ===== scene 3: offline / non-clickers =====
    var g3 = S.g[2];
    function stack(y, title, a, la, lb) {
      var g = el('g', {}, g3), W = 700, x = 130;
      T(g, x, y - 16, title, { 'font-size': 17, 'font-weight': 650, fill: C.ink });
      var ra = el('rect', { x: x, y: y, width: 0, height: 56, fill: C.b }, g);
      var rb = el('rect', { x: x, y: y, width: 0, height: 56, fill: C.gray }, g);
      var ta = T(g, x + 16, y + 35, la, { 'font-size': 17, 'font-weight': 650, fill: '#fff' });
      var tb = T(g, x + W, y + 82, lb, { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
      return { ra: ra, rb: rb, ta: ta, tb: tb, x: x, W: W, a: a };
    }
    S.st3 = [stack(150, '増えた購買はどこで起きたか', 0.93, '実店舗 93%', 'オンライン 7%'), stack(330, '誰が増やしたか', 0.78, 'クリックしなかった人 78%', 'クリックした人 22%')];
    TZ.note(g3, '掲載版の抄録の値');

    // ===== scene 4: observational vs experimental =====
    var g4 = S.g[3];
    var ZX = 480, SC = 1000;
    el('line', { x1: ZX, x2: ZX, y1: 130, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    T(g4, ZX, 430, '0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g4, ZX, 110, '1人あたりの効果の推定（R$）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.r4 = [
      { y: 170, v: 0.102, col: C.b, lab: '実験（差の差）+0.102', name: '' },
      { y: 300, v: -0.23, col: C.a, lab: '観察（見た人 − 見なかった人）−0.23', name: '' }
    ].map(function (r) {
      var rect = el('rect', { x: ZX, y: r.y, width: 0, height: 60, fill: r.col }, g4);
      var t = T(g4, r.v > 0 ? ZX - 12 : ZX + 12, r.y + 37, r.lab, { 'font-size': 16, 'font-weight': 650, fill: r.col, 'text-anchor': r.v > 0 ? 'end' : 'start' });
      return { rect: rect, t: t, v: r.v };
    });
    S.n4 = T(g4, 480, 480, '選択バイアスは約 R$0.31、実験の効果の約3倍', { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
    TZ.note(g4, 'ワーキングペーパー版の値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['購買の増加', '約5%'], ['実店舗 / クリックなし', '93% / 78%']],
      venue: 'QUANTITATIVE MARKETING AND ECONOMICS 2014', title: ['Online ads and offline sales'], tsize: 34,
      sub: 'Yahoo! での対照実験による小売広告の効果の測定',
      authors: ['Randall A. Lewis, David H. Reiley'], url: 'doi.org/10.1007/s11129-014-9146-6'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var u1 = seg(t, 1.5, 4.5);
    S.ppl1.forEach(function (p) { p.e.setAttribute('fill', u1 * 200 > p.k ? (p.tr ? C.b : C.muted) : C.gray); });
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    S.ln2c.setAttribute('opacity', seg(t, 8.6, 9.2));
    S.ln2t.setAttribute('opacity', seg(t, 9.6, 10.2));
    S.cf2.setAttribute('opacity', seg(t, 10.8, 11.6));
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.8));
    S.st3.forEach(function (s, i) {
      var v = seg(t, 17.0 + i * 2.2, 18.4 + i * 2.2);
      s.ra.setAttribute('width', s.W * s.a * v);
      s.rb.setAttribute('x', s.x + s.W * s.a * v);
      s.rb.setAttribute('width', s.W * (1 - s.a) * v);
      s.ta.setAttribute('opacity', seg(t, 18.2 + i * 2.2, 18.8 + i * 2.2));
      s.tb.setAttribute('opacity', seg(t, 18.2 + i * 2.2, 18.8 + i * 2.2));
    });
    S.r4.forEach(function (r, i) {
      var v = seg(t, 25.0 + i * 1.6, 26.0 + i * 1.6), w = Math.abs(r.v) * 1000 * v;
      r.rect.setAttribute('width', w);
      r.rect.setAttribute('x', r.v > 0 ? 480 : 480 - w);
      r.t.setAttribute('opacity', seg(t, 25.8 + i * 1.6, 26.4 + i * 1.6));
    });
    S.n4.setAttribute('opacity', seg(t, 28.6, 29.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
