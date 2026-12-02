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
// teaser-scenes.js — Dubé, Hitsch, Manchanda, An Empirical Model of Advertising Dynamics (QME 2005).
// Unofficial explainer written from the abstract. All scenes are schematics (labelled 模式図); no numbers
// from the paper are drawn because the abstract states none.
// Colours: orange = constant advertising level; blue = pulsing that arises in equilibrium.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '多くの企業は広告を<span class="A">一定の水準で出し続けず</span>、出す期間と休む期間を交互にする。', en: '' },
    { ja: 'このパルシングは S 字の反応と持ち越し効果で説明されてきたが、S 字の証拠は乏しかった。', en: '' },
    { ja: '需要を推定し、競合する企業の動的なゲームの均衡を数値的に解いて確かめる。', en: '' },
    { ja: '冷凍食品のデータでは閾値の効果が見つかり、<span class="B">均衡ではパルシングが最適</span>になった。', en: '' },
    { ja: '推定した閾値のもとでの最適な広告の出し方を、競争の均衡として計算した実証研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 680;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: constant vs pulsing =====
    var g1 = S.g[0], N = 16, bw = 28;
    T(g1, 90, 130, '一定の水準', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    T(g1, 90, 296, 'パルシング', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    S.b1 = [];
    for (var i = 0; i < N; i++) {
      var x = 90 + i * (bw + 3);
      S.b1.push({ r: el('rect', { x: x, y: 250 - 60, width: bw, height: 60, fill: C.a }, g1), h: 60, y0: 250 });
      var on = (Math.floor(i / 2) % 2 === 0);
      S.b1.push({ r: el('rect', { x: x, y: 440 - (on ? 120 : 0), width: bw, height: on ? 120 : 0, fill: C.b }, g1), h: on ? 120 : 0, y0: 440 });
    }
    el('line', { x1: 90, x2: 90 + N * (bw + 3), y1: 250, y2: 250, stroke: C.ink }, g1);
    el('line', { x1: 90, x2: 90 + N * (bw + 3), y1: 440, y2: 440, stroke: C.ink }, g1);
    T(g1, 90 + N * (bw + 3), 468, '時間（週）→', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    S.p1 = TZ.panel(g1, PX, 170, 'パルシング', C.b, [['0 と正の支出を', 15], ['行き来する', 15], null, ['多くの業界で', 15, C.muted], ['見られる出し方', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: two explanations =====
    var g2 = S.g[1];
    function box(g, x, title, col) {
      el('rect', { x: x, y: 110, width: 250, height: 300, rx: 12, fill: '#fff', stroke: col, 'stroke-width': 1.8 }, g);
      T(g, x + 125, 145, title, { 'font-size': 17, 'font-weight': 650, fill: col, 'text-anchor': 'middle' });
    }
    S.e1 = el('g', {}, g2); S.e2 = el('g', {}, g2);
    box(S.e1, 70, 'S 字の反応', C.ink);
    var d = ''; for (var k = 0; k <= 60; k++) { var u = k / 60; d += (k ? 'L' : 'M') + (100 + u * 190) + ' ' + (380 - 190 / (1 + Math.exp(-(u - 0.5) * 10))); }
    el('path', { d: d, fill: 'none', stroke: C.ink, 'stroke-width': 3 }, S.e1);
    T(S.e1, 195, 400, '証拠は限られ、まちまち', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle' });
    box(S.e2, 350, '持ち越し効果', C.ink);
    var d2 = ''; for (var k2 = 0; k2 <= 60; k2++) { var v = k2 / 60; d2 += (k2 ? 'L' : 'M') + (380 + v * 190) + ' ' + (380 - 190 * Math.exp(-v * 3.5)); }
    el('path', { d: d2, fill: 'none', stroke: C.ink, 'stroke-width': 3 }, S.e2);
    T(S.e2, 475, 400, 'よく裏づけられている', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, PX, 170, '従来の説明', C.ink, [['2つの性質で', 15], ['パルシングを説明', 15], null, ['論文は両方を', 15, C.muted], ['需要に入れる', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: pipeline =====
    var g3 = S.g[2];
    var steps = [['データ', '冷凍食品'], ['需要の推定', '閾値と持ち越し'], ['動的なゲーム', 'マルコフ完全均衡'], ['均衡の方策', '広告の出し方']];
    S.s3 = steps.map(function (s, i) {
      var g = el('g', {}, g3), y = 100 + i * 95;
      el('rect', { x: 150, y: y, width: 330, height: 66, rx: 12, fill: i === 3 ? C.bsoft : '#fff', stroke: C.b, 'stroke-width': 1.8 }, g);
      T(g, 175, y + 30, s[0], { 'font-size': 18, 'font-weight': 650, fill: C.b });
      T(g, 175, y + 54, s[1], { 'font-size': 15, fill: C.ink });
      if (i < 3) el('path', { d: 'M315 ' + (y + 70) + ' l0 20 m-7 -8 l7 8 l7 -8', fill: 'none', stroke: C.b, 'stroke-width': 2 }, g);
      return g;
    });
    S.p3 = TZ.panel(g3, PX, 170, '検定ではなく確認', C.b, [['パルシングが均衡に', 15], ['なりうるかを確かめる', 15], null, ['数値的に解くので', 15, C.muted], ['3社以上も扱える', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: findings (abstract) =====
    var g4 = S.g[3];
    var f = [['閾値の効果', 'S 字に似た反応。指定を変えても頑健'], ['均衡の出し方', '企業はパルシングすべき'], ['広告の量', '均衡では観測より平均で多い'], ['利益', '観測に比べ平均で中程度の増加']];
    S.f4 = f.map(function (r, i) {
      var g = el('g', {}, g4), y = 110 + i * 88;
      el('rect', { x: 80, y: y, width: 540, height: 66, rx: 12, fill: i === 1 ? C.bsoft : '#fff', stroke: C.b, 'stroke-width': 1.6 }, g);
      T(g, 104, y + 41, r[0], { 'font-size': 18, 'font-weight': 650, fill: C.b });
      T(g, 250, y + 41, r[1], { 'font-size': 16, fill: C.ink });
      return g;
    });
    S.p4 = TZ.panel(g4, PX + 20, 170, '要旨の結論', C.b, [['具体的な値は', 15], ['要旨にない', 15]]);
    TZ.note(g4, '要旨の記述を並べた図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['データ', '冷凍食品'], ['均衡の広告', 'パルシング']],
      venue: 'QUANTITATIVE MARKETING AND ECONOMICS 2005', title: ['An Empirical Model of', 'Advertising Dynamics'], tsize: 32,
      sub: '広告の動学の実証モデル', authors: ['Jean-Pierre Dubé, Günter J. Hitsch, Puneet Manchanda'], url: 'doi.org/10.1007/s11129-005-0334-2'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var k = seg(t, 0.6, 3.0);
    S.b1.forEach(function (b, i) {
      var kk = H.clamp(k * 1.6 - (i / S.b1.length) * 0.6);
      b.r.setAttribute('height', b.h * kk); b.r.setAttribute('y', b.y0 - b.h * kk);
    });
    S.p1.setAttribute('opacity', seg(t, 4.2, 5.0));
    S.e1.setAttribute('opacity', seg(t, 8.6, 9.4)); S.e2.setAttribute('opacity', seg(t, 10.0, 10.8));
    S.p2.setAttribute('opacity', seg(t, 11.6, 12.4));
    S.s3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.6 + i * 0.9, 17.2 + i * 0.9)); });
    S.p3.setAttribute('opacity', seg(t, 20.4, 21.2));
    S.f4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.6 + i * 0.9, 25.2 + i * 0.9)); });
    S.p4.setAttribute('opacity', seg(t, 28.6, 29.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
