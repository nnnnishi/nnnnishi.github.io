// ---- shared helpers for the response-budget explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Vaver & Koehler, Measuring Ad Effectiveness Using Geo Experiments (Google, 2011).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses values stated in the
// text of Section 4: CPIC about $3, reported CPC $2.40 (IAC = CPC/CPIC = 80%), 1/3 incremental click per $.
// Colours: orange = counterfactual level without the change; blue = treatment geos and the increment.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '地域を規模の順にまとめ、各まとまりから1つを<span class="B">処置群</span>に無作為に選ぶ。', en: '' },
    { ja: '実験前はどの地域も同じに運用し、実験期間だけ処置群の広告費を変える。', en: '' },
    { ja: '実験前の反応から見込んだ水準との差を、広告費の差で回帰した係数が ROAS になる。', en: '' },
    { ja: '検索広告の事例では、増分クリックの単価が約3ドルで、クリック単価 2.40 ドルより約2割高かった。', en: '' },
    { ja: '地域を単位にした無作為化で、MMM を較正・検証する外部の基準を作る方法。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 680;

  // 12 geos sorted by size, groups of M = 2; treated index within each group (schematic, fixed)
  var SIZES = [92, 84, 76, 70, 62, 56, 50, 44, 38, 33, 28, 24];
  var TREAT = [1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: grouping and randomisation =====
    var g1 = S.g[0];
    T(g1, 80, 100, '地域（規模の順。2つずつのまとまり）', { 'font-size': 15, fill: C.muted });
    S.geo1 = SIZES.map(function (s, i) {
      var x = 80 + i * 46, y = 330 - s * 2;
      var r = el('rect', { x: x, y: y, width: 38, height: s * 2, rx: 4, fill: C.gray }, g1);
      return { r: r, treat: TREAT[i], i: i };
    });
    S.br1 = el('g', {}, g1);
    for (var k = 0; k < 6; k++) {
      el('path', { d: 'M' + (80 + k * 92) + ',345 v10 h84 v-10', fill: 'none', stroke: C.muted, 'stroke-width': 1.5 }, S.br1);
    }
    S.lg1 = el('g', {}, g1);
    el('rect', { x: 80, y: 400, width: 18, height: 18, rx: 3, fill: C.b }, S.lg1);
    T(S.lg1, 106, 415, '処置群', { 'font-size': 15, fill: C.ink });
    el('rect', { x: 190, y: 400, width: 18, height: 18, rx: 3, fill: C.gray }, S.lg1);
    T(S.lg1, 216, 415, '対照群', { 'font-size': 15, fill: C.ink });
    S.p1 = TZ.panel(g1, PX, 140, '地域実験', C.b, [['重ならない地域', 15], ['（米国なら DMA など）', 15], null, ['規模でまとめると', 15, C.muted], ['信頼区間が 10% 以上', 15, C.muted], ['狭まった', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: pre-period vs test period =====
    var g2 = S.g[1];
    var X0 = 90, X1 = 590, Y0 = 380, mid = 360, end = 520;
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('rect', { x: mid, y: 110, width: end - mid, height: Y0 - 110, fill: C.bsoft }, g2);
    T(g2, (X0 + mid) / 2, 410, '実験前', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    T(g2, (mid + end) / 2, 410, '実験期間', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
    T(g2, (end + X1) / 2, 410, '遅れの分', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    el('line', { x1: end, x2: end, y1: 110, y2: Y0, stroke: C.muted, 'stroke-dasharray': '4 4' }, g2);
    T(g2, X0, 100, '広告費（処置群と対照群）', { 'font-size': 15, fill: C.muted });
    el('polyline', { points: X0 + ',260 ' + X1 + ',260', fill: 'none', stroke: C.gray, 'stroke-width': 4 }, g2);
    S.tl2 = el('polyline', { points: X0 + ',262 ' + mid + ',262 ' + mid + ',170 ' + end + ',170 ' + end + ',262 ' + X1 + ',262', fill: 'none', stroke: C.b, 'stroke-width': 4 }, g2);
    S.d2 = el('g', {}, g2);
    el('line', { x1: 440, x2: 440, y1: 176, y2: 254, stroke: C.b, 'stroke-width': 2 }, S.d2);
    T(S.d2, 440, 300, '広告費の差 δ', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, PX, 140, '処置の例', C.b, [['配信を止める', 15], ['入札を上げる', 15], ['キーワードを足す', 15], null, ['反応が遅れて出る指標は', 15, C.muted], ['広告費を戻した後も測る', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: geo-based regression =====
    var g3 = S.g[2];
    var ax = 100, ay = 440, W3 = 470, H3 = 330;
    el('line', { x1: ax, x2: ax + W3, y1: ay, y2: ay, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: ax, x2: ax, y1: ay, y2: ay - H3, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, ax + W3, ay + 28, '実験前の反応 y₀', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g3, ax - 6, ay - H3 - 12, '実験期間の反応 y₁', { 'font-size': 15, fill: C.muted });
    el('line', { x1: ax + 20, y1: ay - 30, x2: ax + W3 - 20, y2: ay - 250, stroke: C.a, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, g3);
    T(g3, ax + W3 - 10, ay - 200, 'β₀ + β₁y₀', { 'font-size': 15, fill: C.a, 'text-anchor': 'end' });
    var rnd = H.rng(7);
    S.pts3 = SIZES.map(function (s, i) {
      var u = (s - 20) / 76, x = ax + 30 + u * (W3 - 70), base = ay - 30 - (x - ax - 20) / (W3 - 40) * 220;
      var jitter = (rnd() - 0.5) * 14, lift = TREAT[i] ? 18 + s * 0.6 : 0;
      var c = el('circle', { cx: x, cy: base + jitter, r: 7, fill: TREAT[i] ? C.b : C.gray }, g3);
      var ln = TREAT[i] ? el('line', { x1: x, x2: x, y1: base + jitter, y2: base + jitter, stroke: C.b, 'stroke-width': 2 }, g3) : null;
      return { c: c, ln: ln, y: base + jitter, lift: lift };
    });
    S.f3 = T(g3, ax, 495, 'y₁ = β₀ + β₁y₀ + β₂δ + ε　（β₂ = ROAS、重み 1/y₀）', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 140, '地域ベースの回帰', C.b, [['β₀, β₁：季節の差', 15], ['β₂：広告費あたりの増分', 15], null, ['処置群の点は、広告費の', 15, C.muted], ['差に応じて上にずれる', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: case study =====
    var g4 = S.g[3];
    T(g4, 70, 70, '検索広告の事例（論文 4 節の本文の値）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.b4 = TZ.pairs(g4, {
      x0: 260, x1: 600, v0: 0, v1: 3.5, y0: 140, rowH: 120, t0: 24.8, dt: 1.0, ticks: [0, 1, 2, 3],
      fmt: function (v) { return '$' + v; },
      rows: [
        { label: '報告上のクリック単価', a: 2.4, la: '$2.40' },
        { label: '増分クリックの単価', b: 3.0, lb: '約 $3' }
      ]
    });
    S.n4 = T(g4, 70, 430, '広告費 1 ドルあたり約 1/3 の増分クリック', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    S.p4 = TZ.panel(g4, PX + 20, 140, '約 2 割の差', C.b, [['クリック単価は増分の', 15], ['単価を約 20% 低く見せる', 15], null, ['増分の割合', 15, C.muted], ['= 2.40 / 3 = 80%', 15, C.muted]]);
    TZ.note(g4, '論文の本文の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['ROAS', '回帰の係数 β₂'], ['増分クリックの単価', '約 3 ドル']],
      venue: 'GOOGLE TECHNICAL REPORT 2011', title: ['Measuring Ad Effectiveness', 'Using Geo Experiments'], tsize: 32,
      sub: '地域実験による広告効果の測定', authors: ['Jon Vaver, Jim Koehler'], url: 'research.google/pubs/measuring-ad-effectiveness-using-geo-experiments'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.br1.setAttribute('opacity', seg(t, 1.0, 1.8));
    S.geo1.forEach(function (g) {
      var k = seg(t, 2.6 + Math.floor(g.i / 2) * 0.5, 3.2 + Math.floor(g.i / 2) * 0.5);
      g.r.setAttribute('fill', g.treat ? H.mix(C.gray, C.b, k) : C.gray);
    });
    S.lg1.setAttribute('opacity', seg(t, 3.0, 3.6));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    S.tl2.setAttribute('opacity', seg(t, 9.2, 10.0));
    S.d2.setAttribute('opacity', seg(t, 10.6, 11.4));
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.8));
    S.pts3.forEach(function (p) {
      if (!p.ln) return;
      var k = seg(t, 18.0, 19.4);
      p.c.setAttribute('cy', p.y - p.lift * k);
      p.ln.setAttribute('y2', p.y - p.lift * k);
    });
    S.f3.setAttribute('opacity', seg(t, 19.8, 20.6));
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.4));
    TZ.renderBars(S.b4, t);
    S.n4.setAttribute('opacity', seg(t, 27.0, 27.8));
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
