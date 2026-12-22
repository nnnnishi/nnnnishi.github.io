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
// teaser-scenes.js — Orduz & De Rosa, Earning and Learning in Marketing Mix Models (arXiv 2612.13736v3).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図; toy curves, not simulation data).
// Scene 4 uses medians stated in the text (stationary: 30% vs 52% uncertainty eliminated, 0.8% vs 1.2% revenue
// given up; hidden gem: 34% vs 4.0% revenue given up). Scene 5 uses the $50M-advertiser figures in the text.
// Colours: orange = greedy loop (spend the recommended split); blue = directed exploration.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'MMM は毎週当てはめ直した曲線から翌週の予算を決め、その支出の結果でまた当てはめ直す。', en: '' },
    { ja: '<span class="A">推奨どおりに配ると</span>支出は曲線上の1点にとどまり、その点を通る曲線は絞れない。', en: '' },
    { ja: '<span class="B">狙った探索</span>は約10週に1回、予算の一部を候補の曲線どうしが食い違う所へ動かす。', en: '' },
    { ja: '定常の市場では小さな費用で不確実性を半分以上減らし、誤認したチャネルの市場では収益を取り戻した。', en: '' },
    { ja: '年間収益5,000万ドルの広告主なら、定常の市場では年に約17.8万ドルの費用、誤認の市場では年に約1,490万ドルの上積みになる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 690;
  var ox = 110, oy = 430, w = 460, h = 290;
  var s0 = 0.5, r0 = 0.5;                       // operating point (fractions of the axes)
  var LAMS = [0.04, 0.11, 0.22, 0.38, 0.62, 1.05];  // toy half-saturation values
  var KEEP = [0.18, 0.22, 0.27];                 // curves consistent with the probes (truth = 0.22)

  function axes(g) {
    el('line', { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g);
    el('line', { x1: ox, y1: oy, x2: ox, y2: oy - h, stroke: C.ink, 'stroke-width': 1.5 }, g);
    T(g, ox + w, oy + 28, '週の支出', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g, ox - 10, oy - h - 14, '売上への寄与', { 'font-size': 15, fill: C.muted });
  }
  function f(lam, u) { var b = r0 * (lam + s0) / s0; return Math.min(b * u / (lam + u), 1.02); }
  function curve(lam) {
    var p = [];
    for (var i = 0; i <= 60; i++) { var u = i / 60; p.push((ox + u * w).toFixed(1) + ' ' + (oy - f(lam, u) * h).toFixed(1)); }
    return 'M' + p.join(' L');
  }
  function opDots(g) {
    var d = [];
    for (var j = 0; j < 8; j++) {
      d.push(el('circle', { cx: ox + s0 * w + ((j % 4) - 1.5) * 4, cy: oy - r0 * h + (Math.floor(j / 4) - 0.5) * 5, r: 4, fill: C.ink }, g));
    }
    return d;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: the loop =====
    var g1 = S.g[0];
    var cx = 330, cy = 285;
    var boxes = [['当てはめ直す', 330, 135], ['最適化で配分', 500, 285], ['推奨どおり使う', 330, 435], ['売上を観測', 160, 285]];
    S.box1 = boxes.map(function (b) {
      var g = el('g', {}, g1);
      el('rect', { x: b[1] - 85, y: b[2] - 26, width: 170, height: 52, rx: 12, fill: '#fff', stroke: C.a, 'stroke-width': 2 }, g);
      T(g, b[1], b[2] + 6, b[0], { 'font-size': 17, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      return g;
    });
    S.arc1 = [[[418, 165], [478, 250]], [[478, 320], [418, 405]], [[242, 405], [182, 320]], [[182, 250], [242, 165]]].map(function (p) {
      var g = el('g', {}, g1), x0 = p[0][0], y0 = p[0][1], x1 = p[1][0], y1 = p[1][1];
      el('line', { x1: x0, y1: y0, x2: x1, y2: y1, stroke: C.a, 'stroke-width': 2.5 }, g);
      var ang = Math.atan2(y1 - y0, x1 - x0);
      el('path', { d: 'M' + x1 + ' ' + y1 + ' L' + (x1 - 12 * Math.cos(ang - 0.45)) + ' ' + (y1 - 12 * Math.sin(ang - 0.45)) + ' L' + (x1 - 12 * Math.cos(ang + 0.45)) + ' ' + (y1 - 12 * Math.sin(ang + 0.45)) + 'Z', fill: C.a }, g);
      return g;
    });
    T(g1, cx, cy + 6, '毎週', { 'font-size': 20, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 150, '貪欲なループ', C.a, [['6チャネルの合成市場', 15], ['2年分のデータから始め', 15], ['1年間、毎週当てはめ直す', 15], null, ['真の曲線が分かるので', 15, C.muted], ['推定を真値と比べられる', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: one operating point, many curves =====
    var g2 = S.g[1];
    axes(g2);
    S.cv2 = LAMS.map(function (lam) { return el('path', { d: curve(lam), fill: 'none', stroke: C.a, 'stroke-width': 2.2, opacity: 0 }, g2); });
    S.dot2 = opDots(g2);
    T(g2, ox + s0 * w + 16, oy - r0 * h + 34, '毎週同じ支出の点', { 'font-size': 15, fill: C.ink });
    S.p2 = TZ.panel(g2, PX, 150, '推奨どおり（貪欲）', C.a, [['支出が変わらない', 15], ['不確実性が下げ止まる', 15], null, ['配らないチャネルでは', 15, C.muted], ['まったく縮まらない', 15, C.muted]]);
    TZ.note(g2, '模式図（データではない）');

    // ===== scene 3: probes narrow the curves =====
    var g3 = S.g[2];
    axes(g3);
    S.cv3 = LAMS.map(function (lam) { return el('path', { d: curve(lam), fill: 'none', stroke: C.gray, 'stroke-width': 1.6 }, g3); });
    S.keep3 = KEEP.map(function (lam) { return el('path', { d: curve(lam), fill: 'none', stroke: C.b, 'stroke-width': 2.6 }, g3); });
    opDots(g3);
    S.pr3 = [0.12, 0.92].map(function (u) {
      var g = el('g', {}, g3);
      el('circle', { cx: ox + u * w, cy: oy - f(0.22, u) * h, r: 7, fill: '#fff', stroke: C.b, 'stroke-width': 3 }, g);
      return g;
    });
    S.pl3 = T(g3, ox + 0.12 * w + 14, oy - f(0.22, 0.12) * h + 26, '探索の週', { 'font-size': 15, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 150, '狙った探索', C.b, [['約10週に1回', 15], ['週の予算の10%か25%を', 15], ['曲線が食い違う所へ', 15], null, ['総額と上下限は', 15, C.muted], ['そのまま保つ', 15, C.muted]]);
    TZ.note(g3, '模式図（データではない）');

    // ===== scene 4: results stated in the text =====
    var g4 = S.g[3];
    T(g4, 70, 64, '20回の中央値（%）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('rect', { x: 330, y: 51, width: 16, height: 16, fill: C.a }, g4);
    T(g4, 352, 64, '貪欲', { 'font-size': 15, fill: C.a });
    el('rect', { x: 420, y: 51, width: 16, height: 16, fill: C.b }, g4);
    T(g4, 442, 64, '狙った探索', { 'font-size': 15, fill: C.b });
    S.b4 = TZ.pairs(g4, { x0: 270, x1: 600, v0: 0, v1: 60, y0: 120, rowH: 92, t0: 25, dt: 1.4, ticks: [0, 20, 40, 60],
      rows: [{ label: '減らせた不確実性', a: 30, b: 52, la: '30%', lb: '52%' },
             { label: '手放した収益（定常）', a: 0.8, b: 1.2, la: '0.8%', lb: '1.2%' },
             { label: '手放した収益（誤認）', a: 34, b: 4.0, la: '34%', lb: '4.0%' }] });
    T(g4, 270 - 12, 120 + 3 * 92 + 50, '上2行は定常の市場、下は誤認チャネルの市場', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.p4 = TZ.panel(g4, PX, 150, '小さな費用で学ぶ', C.b, [['定常の市場では追加の', 15], ['費用が収益の約1/3ポイント', 15], ['誤認の市場では', 15], ['収益を取り戻す', 15], null, ['貪欲は誤認チャネルに', 15, C.muted], ['20回とも配らない', 15, C.muted]]);
    TZ.note(g4, '論文本文の数値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['定常の市場での追加の費用', '年 約17.8万ドル'], ['誤認チャネルの市場での上積み', '年 約1,490万ドル']],
      venue: 'ARXIV 2026', title: ['Earning and Learning', 'in Marketing Mix Models'], tsize: 32,
      sub: 'マーケティング・ミックス・モデルで稼ぐことと学ぶこと', authors: ['J. C. Orduz, R. De Rosa (PyMC Labs)'], url: 'arxiv.org/abs/2612.13736 · github.com/pymc-labs/mmm-loop'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.box1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.6 + i * 0.9, 1.2 + i * 0.9)); });
    S.arc1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 1.1 + i * 0.9, 1.6 + i * 0.9)); });
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    S.dot2.forEach(function (d, i) { d.setAttribute('opacity', seg(t, 8.6 + i * 0.35, 8.9 + i * 0.35)); });
    S.cv2.forEach(function (c, i) { c.setAttribute('opacity', 0.85 * seg(t, 10.2 + i * 0.5, 10.8 + i * 0.5)); });
    S.p2.setAttribute('opacity', seg(t, 13.4, 14.2));
    var k = seg(t, 18.2, 19.6);
    S.pr3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.8 + i * 0.6, 17.3 + i * 0.6)); });
    S.pl3.setAttribute('opacity', seg(t, 17.0, 17.6));
    S.cv3.forEach(function (c) { c.setAttribute('opacity', 0.9 - 0.6 * k); });
    S.keep3.forEach(function (c) { c.setAttribute('opacity', k); });
    S.p3.setAttribute('opacity', seg(t, 20.2, 21.0));
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 29.0, 29.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30.5 });
})();
