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
// teaser-scenes.js — Y. Kanoria, D. Saban, Facilitating the Search for Partners on Matching Platforms
// (Management Science 2021). Unofficial explainer.
// Scene 1: the long side proposes and is often rejected (模式図).
// Scene 2: the three equilibrium regimes of Theorem 3 on the screening-cost axis (thresholds 1/32 and 1/8).
// Scene 3: blocking the long side from proposing (模式図 of Theorem 5 / Corollary 6).
// Scene 4: the three designs of Table 1 (expressions as stated in the paper; no numbers are invented).
// Scene 5: title card.
// Colours: orange = no intervention and the long side's wasted proposals; blue = interventions.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '誰でも申し込める設計では、<span class="A">数の多い側が申し込み続け</span>、断られることを恐れて相手を選べない。', en: '' },
    { ja: '相性を確かめるには費用 c がかかる。c の大きさで、誰が確かめて誰が申し込むかが決まる。', en: '' },
    { ja: '数の多い側に申し込ませないと、<span class="B">少ない側が確かめてから申し込み</span>、多い側も相手を選べるようになる。', en: '' },
    { ja: '質に差がある市場では、さらに質を隠すと低い層の働き手の効用が上がり、誰も損をしない改善になる。', en: '' },
    { ja: '誰が申し込めるか、何を見せるかの設計で、相手探しの無駄を減らせることを示した研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  // two columns of agents: long side (left, 6) and short side (right, 3)
  function sides(g, lx, rx) {
    var L = [], R = [];
    for (var i = 0; i < 6; i++) { var y = 120 + i * 58; el('circle', { cx: lx, cy: y, r: 18, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g); L.push(y); }
    for (var j = 0; j < 3; j++) { var yy = 160 + j * 110; el('rect', { x: rx - 20, y: yy - 20, width: 40, height: 40, rx: 8, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g); R.push(yy); }
    T(g, lx, 80, '数の多い側', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g, rx, 80, '数の少ない側', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    return { L: L, R: R };
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: long side proposes, many rejected =====
    var g1 = S.g[0], s1 = sides(g1, 120, 500);
    var props = [[0, 0, 1], [1, 0, 0], [2, 1, 1], [3, 1, 0], [4, 2, 0], [5, 2, 1], [1, 2, 0], [3, 0, 0]];
    S.ar1 = props.map(function (p, k) {
      var g = el('g', {}, g1);
      var y1 = s1.L[p[0]], y2 = s1.R[p[1]];
      el('line', { x1: 140, y1: y1, x2: 476, y2: y2, stroke: C.a, 'stroke-width': 2.2, 'stroke-opacity': 0.8 }, g);
      var mk = T(g, 300, (y1 + y2) / 2 - 4, p[2] ? '' : '×', { 'font-size': 20, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
      return { g: g, t0: 0.8 + k * 0.35 };
    });
    S.p1 = TZ.panel(g1, PX + 20, 140, '介入がないとき', C.a, [['数の多い側が申し込み、', 15], ['多くは断られる', 15], null, ['断られ続けるので、', 15, C.muted], ['確かめずに低い閾値で', 15, C.muted], ['申し込むしかない', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: regimes on c axis =====
    var g2 = S.g[1];
    var AX0 = 80, AX1 = 880, cmax = 0.16;
    function cx(c) { return AX0 + c / cmax * (AX1 - AX0); }
    T(g2, 60, 90, '両側の数が等しい市場の均衡（定理 3）', { 'font-size': 15, fill: C.muted });
    var reg = [[0, 1 / 32, '片側が確かめて申し込み、', '相手も確かめて判断', C.b], [1 / 32, 1 / 8, '片側は確かめずに申し込み、', '相手が確かめて判断', H.mix('#1D4ED8', '#FFFFFF', 0.45)], [1 / 8, cmax, '誰も確かめない', '（効用は 1/2）', '#8A94A3']];
    S.reg2 = reg.map(function (r, k) {
      var g = el('g', {}, g2), x0 = cx(r[0]), x1 = cx(r[1]);
      el('rect', { x: x0, y: 190, width: x1 - x0 - 3, height: 60, rx: 6, fill: r[4] }, g);
      T(g, (x0 + x1) / 2, 330, r[2], { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
      T(g, (x0 + x1) / 2, 352, r[3], { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
      return { g: g, t0: 8.8 + k * 1.0 };
    });
    el('line', { x1: AX0, y1: 260, x2: AX1, y2: 260, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    [[0, '0'], [1 / 32, '1/32'], [1 / 8, '1/8']].forEach(function (t) {
      el('line', { x1: cx(t[0]), y1: 255, x2: cx(t[0]), y2: 266, stroke: C.ink, 'stroke-width': 1.5 }, g2);
      T(g2, cx(t[0]), 285, t[1], { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    T(g2, AX1, 285, '確かめる費用 c', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.p2 = TZ.panel(g2, 80, 420, '', C.ink, [['申し込まれる側は断られる心配がないので自分からは動かない。', 15], ['費用が小さいとき、申し込まれる側は選びすぎ、均衡の厚生は計画者の最適に届かない。', 15, C.muted]]);
    TZ.note(g2, '境目 1/32 と 1/8 は定理 3 の値（帯の色は解説者による）');

    // ===== scene 3: block the long side =====
    var g3 = S.g[2], s3 = sides(g3, 120, 500);
    var props3 = [[0, 0], [1, 2], [2, 1]];
    S.ar3 = props3.map(function (p, k) {
      var g = el('g', {}, g3);
      el('line', { x1: 478, y1: s3.R[p[0]], x2: 142, y2: s3.L[p[1]], stroke: C.b, 'stroke-width': 2.6 }, g);
      el('circle', { cx: 142, cy: s3.L[p[1]], r: 5, fill: C.b }, g);
      return { g: g, t0: 17.4 + k * 0.6 };
    });
    S.block3 = el('g', {}, g3);
    el('rect', { x: 200, y: 452, width: 200, height: 40, rx: 8, fill: '#fff', stroke: C.a, 'stroke-width': 2 }, S.block3);
    T(S.block3, 300, 478, '多い側からは申し込めない', { 'font-size': 14, fill: C.a, 'font-weight': 600, 'text-anchor': 'middle' });
    S.p3 = TZ.panel(g3, PX + 20, 140, '介入', C.b, [['少ない側が確かめてから', 15], ['申し込む均衡がただ 1 つ', 15], ['多い側は断られる心配がなく、', 15], ['相手を選べる', 15], null, ['確かめる費用が小さいとき', 15, C.b, 600], ['平均の厚生が上がる（系 6）', 15, C.b, 600]]);
    TZ.note(g3, '模式図（偏り R = λw / λe ≥ 1.25 の市場）');

    // ===== scene 4: Table 1 designs =====
    var g4 = S.g[3];
    T(g4, 60, 80, '質に差がある市場（費用がゼロに近づく極限）', { 'font-size': 15, fill: C.muted });
    var rows = [['介入なし', '1 / (2R_δ)', '雇用者が売れ残る', C.a], ['働き手に申し込ませない', '1 / (2R_δ − 1)', '雇用者が売れ残る', H.mix('#1D4ED8', '#FFFFFF', 0.4)], ['層を隠し、働き手に申し込ませない', '1 / (2R − 1)', '売れ残りなし', C.b]];
    T(g4, 470, 130, '低い層の働き手の効用', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.rows4 = rows.map(function (r, k) {
      var g = el('g', {}, g4), y = 160 + k * 100;
      el('rect', { x: 60, y: y, width: 840, height: 74, rx: 10, fill: '#fff', stroke: r[3], 'stroke-width': 2.2 }, g);
      T(g, 84, y + 44, r[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      T(g, 470, y + 44, r[1], { 'font-size': 18, 'font-weight': 650, fill: k === 0 ? C.a : C.b, 'text-anchor': 'middle' });
      T(g, 880, y + 44, r[2], { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
      return { g: g, t0: 24.6 + k * 1.2 };
    });
    S.p4 = T(g4, 480, 480, '下に行くほど効用が上がり、最後の設計はパレート改善になる', { 'font-size': 16, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    TZ.note(g4, '論文 Table 1 の式（R_δ、R は低い層の働き手と残りの雇用者の比）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['介入 1', '数の多い側に申し込ませない'], ['介入 2', '質の情報を隠す']],
      venue: 'MANAGEMENT SCIENCE 2021', title: ['Facilitating the Search for Partners', 'on Matching Platforms'], tsize: 32,
      sub: 'マッチングプラットフォームでの相手探しを助ける',
      authors: ['Y. Kanoria, D. Saban'], url: 'doi.org/10.1287/mnsc.2020.3794'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.ar1.forEach(function (a) { a.g.setAttribute('opacity', seg(t, a.t0, a.t0 + 0.4)); });
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    S.reg2.forEach(function (r) { r.g.setAttribute('opacity', seg(t, r.t0, r.t0 + 0.6)); });
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.8));
    S.block3.setAttribute('opacity', seg(t, 16.6, 17.2));
    S.ar3.forEach(function (a) { a.g.setAttribute('opacity', seg(t, a.t0, a.t0 + 0.5)); });
    S.p3.setAttribute('opacity', seg(t, 19.4, 20.2));
    S.rows4.forEach(function (r) { r.g.setAttribute('opacity', seg(t, r.t0, r.t0 + 0.6)); });
    S.p4.setAttribute('opacity', seg(t, 28.6, 29.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
