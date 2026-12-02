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
// teaser-scenes.js — Delage & Ye, Distributionally Robust Optimization Under Moment Uncertainty with Application to
// Data-Driven Problems (Operations Research 2010). Unofficial explainer.
// The full text was not available; every scene is a schematic (labelled 模式図) of the ideas stated in the abstract.
// Colours: orange = one estimated distribution trusted by a stochastic program; blue = the distributionally robust model.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '確率計画は<span class="A">1つの分布</span>を信じて期待費用を最小にする。', en: '' },
    { ja: '実際には分布の形も、その平均と共分散も、推定値からずれうる。', en: '' },
    { ja: '<span class="B">分布ロバストなモデル</span>は、平均と共分散が推定値の近くにある分布すべての中の最悪を考える。', en: '' },
    { ja: '平均と共分散の新しい信頼領域で、過去のデータから集合の大きさを決める。', en: '' },
    { ja: '分布の形とモーメントの不確かさを、データから作る集合で扱う分布ロバスト最適化の研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  var X0 = 90, X1 = 600, YB = 430;

  function dens(g, mu, sd, skew, col, w, op) {
    var d = '';
    for (var i = 0; i <= 160; i++) {
      var u = -4 + 8 * i / 160, z = (u - mu) / sd;
      var v = Math.exp(-z * z / 2) / sd * (1 + skew * Math.tanh(z));
      d += (i ? 'L' : 'M') + (X0 + (u + 4) / 8 * (X1 - X0)).toFixed(1) + ' ' + (YB - v * 210).toFixed(1);
    }
    return el('path', { d: d, fill: 'none', stroke: col, 'stroke-width': w, 'stroke-opacity': op }, g);
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    el('line', { x1: X0, x2: X1, y1: YB, y2: YB, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    S.d1 = dens(g1, 0, 1, 0, C.a, 3, 1);
    T(g1, X1, YB + 26, 'ξ（収益などの確率的なパラメータ）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g1, 90, 90, 'min<tspan font-size="14" dy="6">x</tspan><tspan dy="-6">  </tspan>𝔼<tspan font-size="14" dy="6">F̂</tspan><tspan dy="-6">[ </tspan><tspan class="mi">h</tspan>(<tspan class="mi">x</tspan>, ξ) ]', { 'font-size': 22, fill: C.ink });
    S.p1 = TZ.panel(g1, PX, 140, '確率計画', C.a, [['推定した分布 F̂ を', 15], ['真の分布とみなす', 15], null, ['分布があいまいだと', 15, C.muted], ['誤った判断につながる', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    el('line', { x1: X0, x2: X1, y1: YB, y2: YB, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    dens(g2, 0, 1, 0, C.a, 2.5, 1);
    var rnd = H.rng(3);
    S.w2 = [];
    for (var k = 0; k < 7; k++) S.w2.push(dens(g2, (rnd() - 0.5) * 1.0, 0.8 + 0.5 * rnd(), (rnd() - 0.5) * 0.8, C.a, 1.3, 0.45));
    S.p2 = TZ.panel(g2, PX, 140, '2種類の不確かさ', C.a, [['分布の形', 15], ['平均と共分散行列', 15], null, ['どちらも推定値から', 15, C.muted], ['ずれうる', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3 =====
    var g3 = S.g[2];
    var cx = 330, cy = 300;
    S.e3 = el('ellipse', { cx: cx, cy: cy, rx: 190, ry: 120, fill: C.bsoft, stroke: C.b, 'stroke-width': 2.2 }, g3);
    var r3 = H.rng(9);
    S.pts3 = [];
    for (var j = 0; j < 40 && S.pts3.length < 22; j++) {
      var a = 2 * Math.PI * r3(), r = Math.sqrt(r3()) * 0.85;
      var px = cx + 190 * r * Math.cos(a), py = cy + 120 * r * Math.sin(a);
      if (px > cx - 12 && px < cx + 90 && py > cy - 32 && py < cy + 12) continue;
      S.pts3.push(el('circle', { cx: px, cy: py, r: 5, fill: C.b, 'fill-opacity': 0.6 }, g3));
    }
    el('circle', { cx: cx, cy: cy, r: 7, fill: C.a }, g3);
    T(g3, cx + 12, cy - 10, '推定値', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    S.w3 = el('circle', { cx: cx + 156, cy: cy - 69, r: 9, fill: 'none', stroke: C.b, 'stroke-width': 3 }, g3);
    S.wl3 = T(g3, cx + 175, cy - 100, '最悪の分布', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(g3, 90, 90, '（平均, 共分散）の空間。点は分布の候補', { 'font-size': 16, fill: C.ink });
    T(g3, 90, 480, 'min<tspan font-size="14" dy="6">x</tspan><tspan dy="-6"> max</tspan><tspan font-size="14" dy="6">F ∈ 𝒟</tspan><tspan dy="-6">  𝔼</tspan><tspan font-size="14" dy="6">F</tspan><tspan dy="-6">[ </tspan><tspan class="mi">h</tspan>(<tspan class="mi">x</tspan>, ξ) ]', { 'font-size': 20, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 140, '分布ロバスト', C.b, [['集合 𝒟 の中の最悪の', 15], ['期待費用を最小にする', 15], null, ['広いクラスの費用関数で', 15, C.muted], ['効率よく解ける（要旨）', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4 =====
    var g4 = S.g[3];
    var st = ['過去のデータ（日次の収益など）', '平均と共分散を推定', '新しい信頼領域で 𝒟 の大きさを決める', '分布ロバストな問題を解く'];
    S.f4 = st.map(function (s, i) {
      var g = el('g', {}, g4), y = 100 + i * 96;
      el('rect', { x: 110, y: y, width: 460, height: 58, rx: 10, fill: i === 3 ? C.b : C.bsoft, stroke: C.b, 'stroke-width': 1.4 }, g);
      T(g, 340, y + 36, s, { 'font-size': 17, 'font-weight': 650, fill: i === 3 ? '#fff' : C.b, 'text-anchor': 'middle' });
      if (i < 3) el('path', { d: 'M 340 ' + (y + 62) + ' L 340 ' + (y + 92) + ' M 333 ' + (y + 84) + ' L 340 ' + (y + 93) + ' L 347 ' + (y + 84), stroke: C.muted, 'stroke-width': 2, fill: 'none' }, g);
      return g;
    });
    S.p4 = TZ.panel(g4, PX, 140, 'データから集合へ', C.b, [['集合の大きさを', 15], ['信頼度で決められる', 15], null, ['ポートフォリオ選択の例で', 15, C.muted], ['真の分布での成績が', 15, C.muted], ['よい方策を示唆（要旨）', 15, C.muted]]);
    TZ.note(g4, '模式図（要旨にもとづく）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['不確かさ', '分布の形 ＋ 平均・共分散'], ['集合の大きさ', 'データからの信頼領域']],
      venue: 'OPERATIONS RESEARCH 2010', title: ['Distributionally Robust Optimization', 'Under Moment Uncertainty with', 'Application to Data-Driven Problems'], tsize: 26,
      sub: 'モーメントが不確かなときの分布ロバスト最適化', authors: ['E. Delage, Y. Ye'], url: 'doi.org/10.1287/opre.1090.0741'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.d1.setAttribute('opacity', seg(t, 0.6, 1.6));
    S.p1.setAttribute('opacity', seg(t, 3.2, 4.0));
    S.w2.forEach(function (w, i) { w.setAttribute('opacity', seg(t, 9.0 + i * 0.4, 9.5 + i * 0.4)); });
    S.p2.setAttribute('opacity', seg(t, 11.6, 12.4));
    S.e3.setAttribute('opacity', seg(t, 16.6, 17.4));
    S.pts3.forEach(function (p, i) { p.setAttribute('opacity', seg(t, 17.2 + i * 0.05, 17.6 + i * 0.05)); });
    S.w3.setAttribute('opacity', seg(t, 19.0, 19.6));
    S.wl3.setAttribute('opacity', seg(t, 19.0, 19.6));
    S.p3.setAttribute('opacity', seg(t, 20.0, 20.8));
    S.f4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.6 + i * 0.9, 25.2 + i * 0.9)); });
    S.p4.setAttribute('opacity', seg(t, 28.6, 29.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
