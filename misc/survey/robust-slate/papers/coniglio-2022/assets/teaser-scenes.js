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
// teaser-scenes.js — Coniglio, Furini & Ljubic, Submodular maximization of concave utility functions
// composed with a set-union operator (Mathematical Programming 2022). Unofficial explainer.
// Scenes 1 and 3 are schematics; scenes 2 and 4 use the totals of Table 1 of the paper.
// Colours: orange = the standard submodular-cut reformulation (SC); blue = the decomposition (OA+SC, OA+BC, OA+BC+f).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '選んだ候補が覆う価値を足し、凹な効用をかけて、不確かなシナリオで平均する。', en: '' },
    { ja: '従来の<span class="A">劣モジュラカットだけの定式化</span>は上界が緩い。600 秒で解けたのは約3割だった。', en: '' },
    { ja: '論文は<span class="B">効用と被覆を切り離し</span>、それぞれを1次の不等式で上から押さえる。', en: '' },
    { ja: '<span class="B">Benders カットを小数の解にも使う</span>と、24,000 問の 94% が最適に解けた。', en: '' },
    { ja: '解き終われば最適で、途中で止めても最適値との差の上限がわかる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: candidates cover items; the sum goes through a concave utility =====
    var g1 = S.g[0], IY = [96, 156, 216, 276, 336, 396], cov = [[0, 1, 2], [2, 3], [3, 4, 5]], CY = [150, 246, 342];
    T(g1, 102, 66, '候補', { 'font-size': 16, 'text-anchor': 'middle', fill: C.muted });
    T(g1, 300, 66, '項目', { 'font-size': 16, 'text-anchor': 'middle', fill: C.muted });
    S.e1 = cov.map(function (c, k) { return c.map(function (i) { return el('line', { x1: 126, y1: CY[k], x2: 280, y2: IY[i], stroke: C.hair, 'stroke-width': 2 }, g1); }); });
    S.i1 = IY.map(function (y) { return el('circle', { cx: 300, cy: y, r: 20, fill: '#fff', stroke: C.gray, 'stroke-width': 2 }, g1); });
    S.c1 = CY.map(function (y, k) {
      var r = el('rect', { x: 78, y: y - 24, width: 48, height: 48, rx: 7, fill: '#fff', stroke: C.gray, 'stroke-width': 2 }, g1);
      var t = T(g1, 102, y + 6, String(k + 1), { 'font-size': 18, 'font-weight': 600, 'text-anchor': 'middle', fill: C.ink });
      return { r: r, t: t };
    });
    el('path', { d: 'M400 400 H630 M400 400 V110', stroke: C.ink, 'stroke-width': 1.5, fill: 'none' }, g1);
    S.f1 = function (z) { return [400 + z * 36, 400 - 270 * (1 - Math.exp(-z / 2.2))]; };
    var pts = []; for (var q = 0; q <= 60; q++) pts.push(S.f1(q / 10).join(','));
    el('polyline', { points: pts.join(' '), fill: 'none', stroke: C.muted, 'stroke-width': 2.5 }, g1);
    T(g1, 515, 430, '覆った項目の数', { 'font-size': 16, 'text-anchor': 'middle', fill: C.muted });
    T(g1, 400, 92, '効用', { 'font-size': 16, 'text-anchor': 'middle', fill: C.muted });
    S.d1 = el('circle', { r: 9, fill: C.b }, g1);
    S.p1 = TZ.panel(g1, PX, 140, '覆った分だけ数える', C.b, [['重なった項目は', 16], ['1回しか数えない', 16], null, ['多く覆っているほど', 16], ['効用の伸びは小さい', 16], null, ['項目の価値は', 16, C.muted], ['シナリオで変わる', 16, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: 240 tiles = 24,000 instances, 71 solved by SC =====
    var g2 = S.g[1];
    T(g2, 70, 74, '1マスは 100 問、色つきは最適に解けた問題', { 'font-size': 16, fill: C.muted });
    S.t2 = [];
    for (var n = 0; n < 240; n++) S.t2.push(el('rect', { x: 70 + Math.floor(n / 10) * 24, y: 96 + (n % 10) * 34, width: 19, height: 28, rx: 3, fill: '#EEF0F3' }, g2));
    S.p2 = TZ.panel(g2, PX, 150, '劣モジュラカットだけ', C.a, [['7,114 問', 34, C.a, 700], ['／ 24,000 問', 18, C.a], null, ['解けなかった問題は', 16], ['上界と平均 6.1% の差', 16], ['が残った', 16]]);
    TZ.note(g2, '論文の Table 1 の合計から作図');

    // ===== scene 3: two halves =====
    var g3 = S.g[2];
    [[70, '効用：接線で押さえる'], [380, '被覆：小さいほうを使う']].forEach(function (a) { T(g3, a[0], 84, a[1], { 'font-size': 18, 'font-weight': 600, fill: C.b }); });
    el('path', { d: 'M70 380 H330 M70 380 V120 M380 380 H640 M380 380 V120', stroke: C.ink, 'stroke-width': 1.5, fill: 'none' }, g3);
    S.F = function (z) { return [70 + z * 65, 380 - 220 * (1 - Math.exp(-z))]; };
    pts = []; for (q = 0; q <= 40; q++) pts.push(S.F(q / 10).join(','));
    el('polyline', { points: pts.join(' '), fill: 'none', stroke: C.ink, 'stroke-width': 2.5 }, g3);
    S.l3 = [0.25, 1.1, 2.6].map(function (p) {
      var v = 1 - Math.exp(-p), d = Math.exp(-p), g = el('g', {}, g3), h = 1.1;
      var z0 = Math.max(0, p - h), z1 = Math.min(4, p + h); if (v + d * (z1 - p) > 1.17) z1 = p + (1.17 - v) / d;
      el('line', { x1: 70 + z0 * 65, y1: 380 - 220 * (v + d * (z0 - p)), x2: 70 + z1 * 65, y2: 380 - 220 * (v + d * (z1 - p)), stroke: C.b, 'stroke-width': 2.2 }, g);
      el('circle', { cx: 70 + p * 65, cy: 380 - 220 * v, r: 5.5, fill: C.b }, g);
      return g;
    });
    T(g3, 200, 410, '覆った価値', { 'font-size': 16, 'text-anchor': 'middle', fill: C.muted });
    el('polyline', { points: '380,380 510,190 640,190', fill: 'none', stroke: C.ink, 'stroke-width': 2.5 }, g3);
    S.b3 = [el('line', { x1: 380, y1: 380, x2: 551, y2: 130, stroke: C.b, 'stroke-width': 2.2 }, g3), el('line', { x1: 380, y1: 190, x2: 640, y2: 190, stroke: C.b, 'stroke-width': 2.2 }, g3)];
    T(g3, 510, 410, '覆う候補の選び方の合計', { 'font-size': 16, 'text-anchor': 'middle', fill: C.muted });
    T(g3, 364, 196, '1', { 'font-size': 16, 'text-anchor': 'middle', fill: C.muted });
    el('line', { x1: 510, x2: 510, y1: 190, y2: 380, stroke: C.hair, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, g3);
    S.p3 = TZ.panel(g3, PX, 140, '2つを合わせる', C.b, [['候補とシナリオの', 16], ['変数だけの', 16], ['1次の不等式になる', 16], null, ['数千から2万ある', 16], ['項目の変数は消える', 16], null, ['破られた不等式は', 16, C.muted], ['線形時間で見つかる', 16, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: Table 1 totals =====
    var g4 = S.g[3], R = [['SC', 7114, '7,114', '6.1%', C.a], ['OA+SC', 12954, '12,954', '2.0%', C.b], ['OA+BC', 14765, '14,765', '1.2%', C.b], ['OA+BC+f', 22447, '22,447', '0.3%', C.b]];
    var X0 = 170, W = 370;
    T(g4, X0, 78, '最適に解けた問題の数', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    T(g4, 660, 78, '残った差', { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'end', fill: C.ink });
    S.r4 = R.map(function (r, i) {
      var y = 108 + i * 84, bar;
      T(g4, X0 - 14, y + 32, r[0], { 'font-size': 17, 'font-weight': 600, 'text-anchor': 'end', fill: r[4] });
      el('rect', { x: X0, y: y, width: W, height: 48, rx: 4, fill: '#F2F4F7' }, g4);
      bar = el('rect', { x: X0, y: y, width: 0, height: 48, rx: 4, fill: r[4] }, g4);
      var g = el('g', {}, g4);
      T(g, X0 + 14, y + 31, r[2], { 'font-size': 19, 'font-weight': 700, fill: '#fff' });
      T(g, 660, y + 31, r[3], { 'font-size': 19, 'font-weight': 600, 'text-anchor': 'end', fill: r[4] });
      return { bar: bar, w: W * r[1] / 24000, g: g };
    });
    S.p4 = TZ.panel(g4, PX + 15, 140, '24,000 問、各 600 秒', C.ink, [['f は小数の解に対しても', 15], ['カットを足す版', 15], null, ['残った差は、解けなかった', 15, C.muted], ['問題での上界と解の差', 15, C.muted], ['（平均）', 15, C.muted], null, ['問題は合成したもの', 15, C.muted]]);
    TZ.note(g4, '論文の Table 1 の合計から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['解き終わったとき', '最適と確かめられる'], ['途中で止めたとき', '差の上限がわかる']],
      venue: 'MATHEMATICAL PROGRAMMING 2022', title: ['Submodular maximization of concave utility', 'functions composed with a set-union operator'], tsize: 29,
      sub: '集合の和と凹な効用関数を合成した劣モジュラ関数の最大化', authors: ['Stefano Coniglio, Fabio Furini, Ivana Ljubić'], url: 'doi.org/10.1007/s10107-022-01884-7'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1: choose candidate 1, then 2, then 3
    var on = [seg(t, 1.6, 2.2), seg(t, 3.2, 3.8), seg(t, 4.8, 5.4)], gain = [3, 1, 2];
    var iv = [on[0], on[0], on[0], on[1], on[2], on[2]], z = on[0] * gain[0] + on[1] * gain[1] + on[2] * gain[2];
    S.c1.forEach(function (c, k) { c.r.setAttribute('fill', H.mix('#FFFFFF', C.bsoft, on[k])); c.r.setAttribute('stroke', H.mix(C.gray, C.b, on[k])); });
    S.e1.forEach(function (e, k) { e.forEach(function (l) { l.setAttribute('stroke', H.mix(C.hair, C.b, on[k])); }); });
    S.i1.forEach(function (c, i) { c.setAttribute('fill', H.mix('#FFFFFF', C.bsoft, iv[i])); c.setAttribute('stroke', H.mix(C.gray, C.b, iv[i])); });
    var d = S.f1(z); S.d1.setAttribute('cx', d[0]); S.d1.setAttribute('cy', d[1]);
    S.p1.setAttribute('opacity', seg(t, 2.4, 3.2));
    var m = 71 * H.ease(seg(t, 9, 11.5));
    S.t2.forEach(function (r, i) { r.setAttribute('fill', i < m ? C.a : '#EEF0F3'); });
    S.p2.setAttribute('opacity', seg(t, 10.6, 11.4));
    S.l3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 17.2 + i * 0.7, 17.8 + i * 0.7)); });
    S.b3.forEach(function (l, i) { l.setAttribute('opacity', seg(t, 19.4 + i * 0.7, 20 + i * 0.7)); });
    S.p3.setAttribute('opacity', seg(t, 20.4, 21.2));
    S.r4.forEach(function (r, i) {
      r.bar.setAttribute('width', r.w * H.ease(seg(t, 24.8 + i * 0.8, 25.8 + i * 0.8)));
      r.g.setAttribute('opacity', seg(t, 25.4 + i * 0.8, 25.9 + i * 0.8));
    });
    S.p4.setAttribute('opacity', seg(t, 28, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
