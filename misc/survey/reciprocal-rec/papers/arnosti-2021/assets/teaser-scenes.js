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
// teaser-scenes.js — Arnosti, Johari, Kanoria, Managing Congestion in Matching Markets (MSOM 2021).
// Unofficial explainer. All scenes are schematics with explainer-chosen toy markets (labelled 模式図);
// no values are read from the paper's figures. Scene 4 shows only the direction of Theorem 5.
// Colours: orange = unmanaged market (excess applications, wasted screening); blue = application limits.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '応募が安いと、応募者は<span class="A">たくさんの雇用者に応募する</span>。雇用者には応募が積み上がる。', en: '' },
    { ja: '雇用者は応募者を 1 人ずつ選考するが、相手がもう他で決まったかは分からない。<span class="A">決まっていた人の選考は無駄になる</span>。', en: '' },
    { ja: '市場は「選考が律速」か「応募が律速」のどちらかになる。選考が律速なら、雇用者の均衡の厚生は 0 まで下がる。', en: '' },
    { ja: '<span class="B">応募数に上限</span>を置くと応募者が空いている確率が上がり、選考が律速の市場では両側とも得をする上限がある。', en: '' },
    { ja: '応募を減らすことが市場全体の得になる場合を、平均場モデルで示した研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 640;
  var AY = [110, 190, 270, 350, 430], EY = [140, 240, 340, 420];

  function market(g, links, color) {
    AY.forEach(function (y, i) {
      el('circle', { cx: 110, cy: y, r: 22, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g);
      T(g, 110, y + 6, '応' + (i + 1), { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
    });
    EY.forEach(function (y, j) {
      el('rect', { x: 420, y: y - 22, width: 76, height: 44, rx: 8, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g);
      T(g, 458, y + 6, '雇' + (j + 1), { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
    });
    T(g, 110, 70, '応募者', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g, 458, 70, '雇用者', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    return links.map(function (l, k) {
      return { el: el('line', { x1: 133, y1: AY[l[0]], x2: 418, y2: EY[l[1]], stroke: color, 'stroke-width': 2.2, 'stroke-linecap': 'round' }, g), k: k };
    });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: many applications =====
    var g1 = S.g[0], L1 = [];
    for (var i = 0; i < 5; i++) for (var j = 0; j < 4; j++) if ((i + j) % 4 !== 3) L1.push([i, j]);
    S.l1 = market(g1, L1, C.a);
    S.p1 = TZ.panel(g1, PX, 130, '応募が安い市場', C.a, [['応募 1 件のコスト c_a は小さく、', 15], ['応募者は多く応募する', 15], null, ['最初に来た内定を受けると、', 15], ['ほかの応募先から見れば', 15], ['もう空いていない', 15]]);
    TZ.note(g1, '模式図（解説者が置いた例）');

    // ===== scene 2: sequential screening =====
    var g2 = S.g[1];
    T(g2, 80, 80, '雇用者 1 の選考（1 人ごとにコスト c_s）', { 'font-size': 15, fill: C.muted });
    var res = [['応 2', '他で決定済み', 'a'], ['応 4', '合わない', 'm'], ['応 1', '他で決定済み', 'a'], ['応 5', '合う・空いている', 'b']];
    S.rows2 = res.map(function (r, k) {
      var y = 110 + k * 72, g = el('g', {}, g2);
      var col = r[2] === 'a' ? C.a : r[2] === 'b' ? C.b : C.muted;
      el('rect', { x: 80, y: y, width: 440, height: 56, rx: 10, fill: r[2] === 'b' ? C.bsoft : '#fff', stroke: col, 'stroke-width': 1.6 }, g);
      T(g, 104, y + 35, r[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      T(g, 190, y + 35, r[1], { 'font-size': 15, fill: col });
      T(g, 500, y + 35, r[2] === 'b' ? '内定' : '−c_s', { 'font-size': 15, 'font-weight': 650, fill: col, 'text-anchor': 'end' });
      return { g: g, t0: 8.6 + k * 1.1 };
    });
    S.p2 = TZ.panel(g2, PX, 130, '無駄な選考', C.a, [['雇用者は、応募者が', 15], ['空いているかを知らない', 15], null, ['他で決まった応募者にも', 15], ['選考のコストを払う', 15], null, ['合う確率は β', 15, C.muted]]);
    TZ.note(g2, '模式図（解説者が置いた例）');

    // ===== scene 3: two regimes =====
    var g3 = S.g[2];
    var reg = [
      ['選考が律速', '応募が安く、応募者の多くがマッチする', '空いていない応募者の選考が増え、', '選考のコストが利得を打ち消す', '雇用者の均衡の厚生は 0'],
      ['応募が律速', '選考が安く、雇用者が少ない', '応募者どうしの競争が', '無駄に激しくなる', '応募者の厚生は 1/r より低い']
    ];
    S.cards3 = reg.map(function (r, i) {
      var g = el('g', {}, g3), x = 70 + i * 420;
      el('rect', { x: x, y: 90, width: 400, height: 330, rx: 14, fill: '#fff', stroke: C.a, 'stroke-width': 1.8 }, g);
      T(g, x + 28, 136, r[0], { 'font-size': 22, 'font-weight': 650, fill: C.a });
      T(g, x + 28, 186, r[1], { 'font-size': 15, fill: C.muted });
      T(g, x + 28, 240, r[2], { 'font-size': 16, fill: C.ink });
      T(g, x + 28, 268, r[3], { 'font-size': 16, fill: C.ink });
      el('rect', { x: x + 24, y: 320, width: 352, height: 56, rx: 10, fill: C.panel }, g);
      T(g, x + 200, 355, r[4], { 'font-size': 17, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
      return { g: g, t0: 16.6 + i * 2.0 };
    });
    T(g3, 70, 460, 'r は雇用者に対する応募者の数の比。摩擦のない市場の上限は応募者 min(1, 1/r)、雇用者 min(1, r)', { 'font-size': 14, fill: C.muted });
    TZ.note(g3, '論文の定義 2 と定理 3 をまとめた図');

    // ===== scene 4: application limit =====
    var g4 = S.g[3];
    var L4 = [[0, 0], [0, 1], [1, 1], [1, 2], [2, 0], [2, 3], [3, 2], [3, 3], [4, 1], [4, 3]];
    S.l4 = market(g4, L4, C.b);
    T(g4, 270, 480, '上限：応募は 1 人 2 件まで', { 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    S.p4 = TZ.panel(g4, PX, 130, '応募数の上限', C.b, [['応募が減ると、応募者が', 15], ['空いている確率が上がる', 15], null, ['マッチ 1 件あたりの', 15], ['選考のコストが下がる', 15], null, ['選考が律速の市場では、', 15, C.b, 600], ['両側とも得をする上限がある', 15, C.b, 600], ['（定理 5）', 15, C.muted]]);
    TZ.note(g4, '模式図（上限の値は解説者が置いた例）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['市場の 2 つの状態', '選考が律速・応募が律速'], ['応募数の上限', '両側の厚生が上がる']],
      venue: 'MSOM 2021', title: ['Managing Congestion', 'in Matching Markets'], tsize: 34,
      sub: 'マッチング市場の混雑の管理', authors: ['Nick Arnosti, Ramesh Johari, Yash Kanoria'], url: 'doi.org/10.1287/msom.2020.0927'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.l1.forEach(function (l) { l.el.setAttribute('opacity', seg(t, 0.8 + l.k * 0.15, 1.2 + l.k * 0.15)); });
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.6));
    S.rows2.forEach(function (r) { r.g.setAttribute('opacity', seg(t, r.t0, r.t0 + 0.5)); });
    S.p2.setAttribute('opacity', seg(t, 13.0, 13.8));
    S.cards3.forEach(function (c) { c.g.setAttribute('opacity', seg(t, c.t0, c.t0 + 0.7)); });
    S.l4.forEach(function (l) { l.el.setAttribute('opacity', seg(t, 24.8 + l.k * 0.2, 25.2 + l.k * 0.2)); });
    S.p4.setAttribute('opacity', seg(t, 27.4, 28.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
