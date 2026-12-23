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
// teaser-scenes.js — Urmian, Liu, Khalil, Decoupled Learning and Selection in Slate Recommendation (RecSys 2026).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図); scene 4 plots Flip@K from Table 11
// (independent noise, sigma = 0.05).
// Colours: orange = score noise; blue = decision margin / anchor, what keeps the slate unchanged.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '推薦は、点数を学習する段階と、点数からリストを選ぶ段階に分けられる。', en: '' },
    { ja: '<span class="A">点数の揺れ</span>は、1位と次点の差が小さいとリストを変えてしまう。', en: '' },
    { ja: '<span class="B">差の半分</span>より揺れが小さければ、選ばれるリストは順番まで変わらない。', en: '' },
    { ja: '<span class="B">固定したスコア</span>を混ぜると、雑音で上位 K 件が変わる割合が下がった。', en: '' },
    { ja: '各段の差を記録しておけば、点数が揺れてもリストが変わらないことを確かめられる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  // two candidates with an error band; y = 420 - v * 340
  function pair(g, x, a, b, m) {
    var Y = function (v) { return 420 - v * 340; };
    el('line', { x1: x - 60, x2: x + 220, y1: 420, y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g);
    return [[x, a, '1位'], [x + 150, b, '次点']].map(function (p) {
      T(g, p[0], 446, p[2], { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' });
      var band = el('rect', { x: p[0] - 32, y: Y(p[1] + m), width: 64, height: 2 * m * 340, rx: 7, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6 }, g);
      el('line', { x1: p[0] - 32, x2: p[0] + 32, y1: Y(p[1]), y2: Y(p[1]), stroke: C.gray, 'stroke-width': 1.5 }, g);
      return { band: band, dot: el('circle', { cx: p[0], cy: Y(p[1]), r: 8, fill: C.ink }, g), y: Y(p[1]), m: m * 340 };
    });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    function box(x, y, w, h, l1, l2, fill, stroke, tc) {
      var g = el('g', {}, g1);
      el('rect', { x: x, y: y, width: w, height: h, rx: 12, fill: fill, stroke: stroke, 'stroke-width': 1.8 }, g);
      T(g, x + w / 2, y + h / 2 - (l2 ? 6 : -7), l1, { 'font-size': 20, 'font-weight': 650, fill: tc, 'text-anchor': 'middle' });
      if (l2) T(g, x + w / 2, y + h / 2 + 24, l2, { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
      return g;
    }
    function arrow(x1, x2, y) { var g = el('g', {}, g1); el('path', { d: 'M' + x1 + ' ' + y + 'H' + (x2 - 2) + 'M' + (x2 - 10) + ' ' + (y - 7) + 'L' + x2 + ' ' + y + 'L' + (x2 - 10) + ' ' + (y + 7), stroke: C.muted, 'stroke-width': 2, fill: 'none' }, g); return g; }
    S.s1 = [box(70, 200, 110, 110, '記録', '', C.panel, C.gray, C.ink), arrow(186, 218, 255), box(226, 200, 160, 110, '点数の学習', '乱数を使う', '#FCEBDF', C.a, C.a), arrow(392, 424, 255), box(432, 200, 160, 110, 'リストの選択', '決定的な規則', C.bsoft, C.b, C.b)];
    S.l1 = el('g', {}, g1);
    T(S.l1, 408, 174, '点数', { 'font-size': 16, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    T(S.l1, 512, 352, '各段の差を記録に残す', { 'font-size': 16, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 190, '分けて考える', C.ink, [['モデルの保証がリストにも', 16], ['成り立つとは限らない', 16], null, ['点数が少し揺れたとき、', 16], ['リストは変わるか', 16, C.ink, 600]]);
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 70, 66, '貪欲法の1つの段での値と、揺れの範囲', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.s2 = pair(g2, 250, 0.72, 0.60, 0.13);
    S.p2 = TZ.panel(g2, PX, 180, '差が小さいとき', C.a, [['範囲が重なり、次点が', 16], ['1位を追い越しうる', 16], null, ['1件が入れ替わると、', 16], ['次の段の選択にも響く', 16]]);
    TZ.note(g2, '模式図');

    // ===== scene 3 =====
    var g3 = S.g[2];
    T(g3, 70, 66, '貪欲法の1つの段での値と、揺れの範囲', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.s3 = pair(g3, 250, 0.80, 0.42, 0.13);
    S.m3 = el('g', {}, g3);
    el('path', { d: 'M325 ' + (S.s3[0].y + 2) + 'V' + (S.s3[1].y - 2) + 'M318 ' + (S.s3[0].y + 10) + 'L325 ' + S.s3[0].y + 'L332 ' + (S.s3[0].y + 10) + 'M318 ' + (S.s3[1].y - 10) + 'L325 ' + S.s3[1].y + 'L332 ' + (S.s3[1].y - 10), stroke: C.b, 'stroke-width': 2.4, fill: 'none' }, S.m3);
    T(S.m3, 340, (S.s3[0].y + S.s3[1].y) / 2 - 12, '差', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 160, '変わらない条件', C.b, [['揺れの幅 &lt; 差 ÷ 2', 20, C.b, 650], null, ['すべての段で成り立てば、', 16], ['リストは順番まで同じ', 16], null, ['満たさないときは', 16], ['「わからない」であり、', 16], ['必ず変わるわけではない', 16]]);
    TZ.note(g3, '模式図（定理 1）');

    // ===== scene 4 =====
    var g4 = S.g[3], Y0 = 420, V = 720;
    T(g4, 70, 56, '上位 K 件の顔ぶれが変わった割合', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    el('line', { x1: 80, x2: 630, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.s4 = [];
    [['OULAD', 0.372, 0.107], ['MovieLens-25M', 0.410, 0.114], ['Amazon', 0.266, 0.066]].forEach(function (d, i) {
      var x = 100 + i * 184;
      T(g4, x + 72, Y0 + 28, d[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      [[d[1], C.a, 0], [d[2], C.b, 76]].forEach(function (b, k) {
        S.s4.push({ r: el('rect', { x: x + b[2], y: Y0, width: 66, height: 0, fill: b[1] }, g4), h: b[0] * V, k: i * 0.5 + k * 1.8,
          n: T(g4, x + b[2] + 33, Y0 - b[0] * V - 10, b[0].toFixed(3), { 'font-size': 18, 'font-weight': 650, fill: b[1], 'text-anchor': 'middle' }) });
      });
    });
    S.p4 = TZ.panel(g4, PX, 170, null, null, [['混ぜない（重み 0）', 18, C.a, 650], ['重み 0.75 で混ぜる', 18, C.b, 650], null, ['雑音の標準偏差は 0.05', 16], null, ['推薦の成果まで一般に', 16], ['良くなるとは言えない', 16]]);
    TZ.note(g4, '論文の Table 11 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['リストが変わらない条件', '揺れの幅 &lt; 差 ÷ 2'], ['保証するもの', '順番まで同じリスト']],
      venue: 'RECSYS 2026', title: ['Decoupled Learning and Selection in Slate', 'Recommendation for Privacy and Stability', 'Under Noisy Scores'], tsize: 28,
      sub: '学習と選択の分離：雑音のあるスコアのもとでのプライバシーと安定性', authors: ['Sam Urmian, Qinyi Liu, Mohammad Khalil'], url: 'arxiv.org/abs/2609.29453'
    });
    return S;
  }

  function shake(p, t, a, w) { p.dot.setAttribute('cy', p.y + a * p.m * Math.sin(t * w)); }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.8 + i * 0.5, 1.4 + i * 0.5)); });
    S.l1.setAttribute('opacity', seg(t, 3.4, 4.2)); S.p1.setAttribute('opacity', seg(t, 4.2, 5.0));
    S.s2.concat(S.s3).forEach(function (p, i) { p.band.setAttribute('opacity', i < 2 ? seg(t, 9.6, 10.4) : seg(t, 17.4, 18.2)); });
    shake(S.s2[0], t, 0.92, 2.1); shake(S.s2[1], t, -0.92, 2.1); shake(S.s3[0], t, 0.92, 2.1); shake(S.s3[1], t, -0.92, 2.1);
    S.p2.setAttribute('opacity', seg(t, 11, 11.8));
    S.m3.setAttribute('opacity', seg(t, 18.4, 19.2)); S.p3.setAttribute('opacity', seg(t, 19.2, 20));
    S.s4.forEach(function (b) { var k = seg(t, 24.8 + b.k, 25.7 + b.k); b.r.setAttribute('height', b.h * k); b.r.setAttribute('y', 420 - b.h * k); b.n.setAttribute('opacity', k); });
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
