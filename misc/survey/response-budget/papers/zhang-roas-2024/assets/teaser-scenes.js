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
// teaser-scenes.js — Zhang, Wurm, Li, Wakim, Kelly, Price, Liu, Media Mix Model Calibration With
// Bayesian Priors (Google, 2024). Unofficial explainer written from the abstract only.
// All scenes are schematics (labelled 模式図); no numbers from the paper are drawn.
// Colours: orange = prior on a media coefficient (ROAS only implied); blue = prior on ROAS itself.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'ふつうのベイズ MMM は<span class="A">メディアの係数</span>に事前分布を置き、ROAS は間接的に決まる。', en: '' },
    { ja: '一方、増分の実験が直接測るのは ROAS とその区間である。', en: '' },
    { ja: 'モデルを書き換えて<span class="B">ROAS をパラメータ</span>にすると、実験の結果を事前分布にできる。', en: '' },
    { ja: '要旨によると、シミュレーションでは ROAS の推定の偏りと不確実性が減った。', en: '' },
    { ja: '実験の結果を MMM に入れる入口を、配分に使う ROAS にそろえる方法。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 680, AX0 = 90, AX1 = 590, AY = 400;

  function sx(v) { return AX0 + v / 5 * (AX1 - AX0); }      // ROAS axis 0..5
  function curve(g, mu, sd, h, col, dash) {
    var d = '';
    for (var i = 0; i <= 120; i++) {
      var v = i / 120 * 5, y = AY - h * Math.exp(-0.5 * Math.pow((v - mu) / sd, 2));
      d += (i ? 'L' : 'M') + sx(v).toFixed(1) + ',' + y.toFixed(1);
    }
    return el('path', { d: d, fill: 'none', stroke: col, 'stroke-width': 3, 'stroke-dasharray': dash || 'none' }, g);
  }
  function axis(g, label) {
    el('line', { x1: AX0, x2: AX1, y1: AY, y2: AY, stroke: C.ink, 'stroke-width': 1.5 }, g);
    [0, 1, 2, 3, 4, 5].forEach(function (v) {
      el('text', { x: sx(v), y: AY + 24, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = v;
    });
    T(g, AX1, AY + 52, label, { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: prior on coefficient =====
    var g1 = S.g[0];
    T(g1, 90, 120, '売上 = … + <tspan fill="#C2410C" font-weight="700">β</tspan> × Hill(アドストック(支出)) + …', { 'font-size': 19, fill: C.ink });
    S.b1 = el('g', {}, g1);
    S.c1 = el('g', {}, g1);
    T(S.c1, 90, 200, 'β に事前分布を置く', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    T(S.c1, 90, 250, 'ROAS は β、飽和と持ち越しのパラメータ、', { 'font-size': 16, fill: C.ink });
    T(S.c1, 90, 278, '支出の水準から間接的に決まる', { 'font-size': 16, fill: C.ink });
    T(S.c1, 90, 340, '→ 実験の ROAS を β の事前分布にどう写すか', { 'font-size': 16, fill: C.a });
    T(S.c1, 90, 368, '　 がはっきりしない（解説者の補足）', { 'font-size': 16, fill: C.a });
    S.p1 = TZ.panel(g1, PX, 140, 'ふつうの置き方', C.a, [['事前分布の対象は係数', 15], null, ['支出が相関し期間も短いと', 15, C.muted], ['事前分布が推定に効く', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: experiment =====
    var g2 = S.g[1];
    axis(g2, 'ROAS');
    T(g2, 90, 120, '増分の実験（地域実験など）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.e2 = el('g', {}, g2);
    el('line', { x1: sx(1.4), x2: sx(2.6), y1: 300, y2: 300, stroke: C.ink, 'stroke-width': 4 }, S.e2);
    el('circle', { cx: sx(2.0), cy: 300, r: 9, fill: C.ink }, S.e2);
    T(S.e2, sx(2.0), 280, '実験の ROAS と区間', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, PX, 140, '実験が測るもの', C.ink, [['支出あたりの増分', 15], ['= ROAS', 15], null, ['特定の期間と支出の', 15, C.muted], ['水準での値', 15, C.muted]]);
    TZ.note(g2, '模式図（値は架空）');

    // ===== scene 3: reparameterization =====
    var g3 = S.g[2];
    axis(g3, 'ROAS');
    T(g3, 90, 120, 'ROAS をパラメータにして、事前分布を実験に合わせる', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    S.wide3 = curve(g3, 2.5, 1.6, 90, C.a, '6 5');
    S.lw3 = T(g3, sx(4.3), AY - 70, '広い事前分布', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle' });
    S.nar3 = curve(g3, 2.0, 0.45, 210, C.b);
    S.ln3 = T(g3, sx(2.0) + 60, AY - 190, '実験に合わせた事前分布', { 'font-size': 15, 'font-weight': 600, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 140, '書き換え', C.b, [['ROAS が直接の', 15], ['パラメータになる', 15], null, ['実験の結果や知識に', 15, C.muted], ['合わせて事前分布を', 15, C.muted], ['調整できる', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: claim from abstract =====
    var g4 = S.g[3];
    axis(g4, 'ROAS の事後分布');
    el('line', { x1: sx(2.0), x2: sx(2.0), y1: 140, y2: AY, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '4 4' }, g4);
    T(g4, sx(2.0), 130, '真の ROAS', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    S.post_a = curve(g4, 3.1, 0.9, 120, C.a, '6 5');
    S.post_b = curve(g4, 2.15, 0.4, 220, C.b);
    S.la4 = T(g4, sx(3.6), AY - 130, 'ふつうの置き方', { 'font-size': 15, fill: C.a });
    S.lb4 = T(g4, sx(2.5), AY - 200, 'ROAS の事前分布を実験に合わせた場合', { 'font-size': 15, 'font-weight': 600, fill: C.b });
    S.p4 = TZ.panel(g4, PX, 140, '要旨の主張', C.b, [['偏りが減る', 15], ['不確実性が減る', 15], null, ['数値は本文で', 15, C.muted], ['確認していない', 15, C.muted]]);
    TZ.note(g4, '模式図（論文のデータではない）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['パラメータ', 'ROAS そのもの'], ['事前分布', '実験の結果から']],
      venue: 'GOOGLE 2024', title: ['Media Mix Model Calibration', 'With Bayesian Priors'], tsize: 32,
      sub: 'ベイズの事前分布によるメディア・ミックス・モデルの較正', authors: ['Y. Zhang, M. Wurm, E. Li, A. Wakim,', 'J. Kelly, B. Price, Y. Liu'], url: 'research.google/pubs/media-mix-model-calibration-with-bayesian-priors'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.b1.setAttribute('opacity', seg(t, 1.2, 1.8));
    S.c1.setAttribute('opacity', seg(t, 2.2, 3.2));
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    S.e2.setAttribute('opacity', seg(t, 9.6, 10.6));
    S.p2.setAttribute('opacity', seg(t, 11.4, 12.2));
    S.wide3.setAttribute('opacity', seg(t, 17.0, 17.8) * (1 - 0.6 * seg(t, 19.0, 19.8)));
    S.lw3.setAttribute('opacity', seg(t, 17.0, 17.8) * (1 - 0.6 * seg(t, 19.0, 19.8)));
    S.nar3.setAttribute('opacity', seg(t, 19.0, 19.8));
    S.ln3.setAttribute('opacity', seg(t, 19.4, 20.2));
    S.p3.setAttribute('opacity', seg(t, 20.4, 21.2));
    S.post_a.setAttribute('opacity', seg(t, 25.0, 25.8));
    S.post_b.setAttribute('opacity', seg(t, 26.4, 27.2));
    S.la4.setAttribute('opacity', seg(t, 25.0, 25.8));
    S.lb4.setAttribute('opacity', seg(t, 26.4, 27.2));
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
