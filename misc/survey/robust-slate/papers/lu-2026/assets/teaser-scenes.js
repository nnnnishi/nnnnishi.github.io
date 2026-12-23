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
// teaser-scenes.js — Lu, Han, Zhong, Zhou & Blanchet, Robust Assortment Optimization from Observational Data
// (arXiv 2602.10696v3, 2026). Unofficial explainer.
// Scenes 1-4 use toy numbers made for this page: scene 1 computes the worst case in a KL ball (rho = 0.1) of an MNL
// choice distribution; scenes 2 and 3 compute the lower confidence bound of Algorithm 1 with delta = 0.1.
// Colours: orange = data taken at face value; blue = the doubly pessimistic choice (PR2B).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '過去のデータに合う品揃えも、<span class="A">客の好みが変わる</span>と期待収益が落ちうる。', en: '' },
    { ja: '推定にも誤差がある。<span class="A">データの少ない商品</span>は、魅力が実際より高く見えることがある。', en: '' },
    { ja: 'PR²B は<span class="B">信頼区間の下限</span>を魅力とみなし、好みが最悪にずれた場合の収益で品揃えを選ぶ。', en: '' },
    { ja: '最適な品揃えを丸ごと見せた記録は要らない。<span class="B">その商品が1つずつ見えていれば</span>学べる。', en: '' },
    { ja: '推定の誤差と好みの変化の両方に備え、必要なデータ量はほぼ最小である。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  // scene 1: MNL with v = (1, 1, .8, .6), r = (0, 1, .8, .6)
  var V = [1, 1, 0.8, 0.6], R = [0, 1, 0.8, 0.6];
  function norm(a) { var z = a.reduce(function (x, y) { return x + y; }); return a.map(function (x) { return x / z; }); }
  var P0 = norm(V);
  var Q0 = (function () {
    var lo = 1e-3, hi = 1e3, q;
    for (var k = 0; k < 200; k++) {
      var m = Math.sqrt(lo * hi); q = norm(P0.map(function (p, i) { return p * Math.exp(-R[i] / m); }));
      var kl = q.reduce(function (s, x, i) { return s + x * Math.log(x / P0[i]); }, 0);
      if (kl > 0.1) lo = m; else hi = m;
    }
    return q;
  })();
  function rev(q) { return q.reduce(function (s, x, i) { return s + x * R[i]; }, 0); }

  // scenes 2 and 3: counts and shares for six items
  var CNT = [400, 300, 24, 350, 500, 260], PH = [0.50, 0.46, 0.56, 0.42, 0.38, 0.33], L = Math.log(10);
  var EST = PH.map(function (p) { return p / (1 - p); });
  var LOW = PH.map(function (p, i) { var l = Math.max(0, p - Math.sqrt(2 * p * (1 - p) * L / CNT[i]) - L / CNT[i]); return l / (1 - l); });
  function top3(a) { return a.map(function (v, i) { return [v, i]; }).sort(function (x, y) { return y[0] - x[0]; }).slice(0, 3).map(function (x) { return x[1]; }); }
  var Y0 = 400, SY = 220;

  function items(g, S, key) {
    el('line', { x1: 70, x2: 640, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g);
    T(g, 70, 84, '商品の魅力', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    return EST.map(function (e, i) {
      var x = 118 + i * 95, o = {};
      T(g, x, Y0 + 28, '商品' + (i + 1), { 'font-size': 16, 'text-anchor': 'middle', fill: C.ink });
      T(g, x, Y0 + 52, CNT[i] + '件', { 'font-size': 15, 'text-anchor': 'middle', fill: i === 2 ? C.a : C.muted, 'font-weight': i === 2 ? 600 : 400 });
      o.box = el('rect', { x: x - 42, y: 100, width: 84, height: Y0 + 62 - 100, rx: 10, fill: 'none', stroke: 'none', 'stroke-width': 2.2 }, g);
      o.line = el('line', { x1: x, x2: x, y1: Y0 - e * SY, y2: Y0 - LOW[i] * SY, stroke: C.gray, 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
      o.est = el('circle', { cx: x, cy: Y0 - e * SY, r: 9, fill: C.a }, g);
      o.low = el('path', { d: 'M' + (x - 17) + ' ' + (Y0 - LOW[i] * SY) + ' h34', stroke: C.b, 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
      return o;
    });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0], N = ['買わない', '商品1', '商品2', '商品3'];
    T(g1, 70, 84, '3商品を並べたとき、客が選ぶ確率', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('line', { x1: 70, x2: 600, y1: 380, y2: 380, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    S.b1 = N.map(function (n, i) {
      var x = 90 + i * 130;
      T(g1, x + 45, 408, n, { 'font-size': 16, 'text-anchor': 'middle', fill: C.ink });
      T(g1, x + 45, 432, '収益 ' + R[i].toFixed(1), { 'font-size': 15, 'text-anchor': 'middle', fill: C.muted });
      return { r: el('rect', { x: x, width: 90, rx: 4, fill: i ? C.a : C.gray }, g1), t: el('text', { x: x + 45, 'font-size': 16, 'text-anchor': 'middle', fill: C.ink }, g1) };
    });
    T(g1, PX, 150, '期待収益', { 'font-size': 18, 'font-weight': 650, fill: C.a });
    S.v1 = el('text', { x: PX, y: 205, 'font-size': 44, 'font-weight': 700, fill: C.a }, g1);
    S.p1 = TZ.panel(g1, PX, 260, '', C.ink, [['好みがデータから離れ、', 16], ['買わない客が増えた', 16], null, ['KL ダイバージェンス 0.1', 16, C.muted], ['以内で最悪の場合', 16, C.muted]]);
    TZ.note(g1, '小さな数値例による模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    S.i2 = items(g2, S);
    S.p2 = TZ.panel(g2, PX, 140, '推定値の上位3件', C.a, [['商品3は 24 件しか', 16], ['データがない', 16], null, ['推定値は最も高いが、', 16], ['誤差の幅も最も広い', 16], null, ['●　推定値', 16, C.a], ['縦線は下限までの幅', 16, C.muted]]);
    TZ.note(g2, '小さな数値例による模式図');

    // ===== scene 3 =====
    var g3 = S.g[2];
    S.i3 = items(g3, S);
    S.p3 = TZ.panel(g3, PX, 130, '1. 下限を使う', C.b, [['データの少ない商品ほど', 16], ['魅力を低く見積もる', 16]]);
    S.q3 = TZ.panel(g3, PX, 262, '2. ずれに備える', C.b, [['下限の魅力のもとで、', 16], ['好みが最悪にずれた', 16], ['場合の収益が最大の', 16], ['品揃えを選ぶ', 16], null, ['この例では収益が同じ', 16, C.muted], ['なので、下限の上位3件', 16, C.muted]]);
    TZ.note(g3, '小さな数値例による模式図');

    // ===== scene 4 =====
    var g4 = S.g[3], D = [[0, 1, 4], [0, 3, 5], [1, 3, 4], [0, 1, 5], [0, 3, 4], [1, 3, 5], [0, 1, 2]], star = [0, 1, 3];
    T(g4, 70, 76, '過去に見せた品揃え（1行が1回）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.d4 = D.map(function (d, k) {
      var g = el('g', {}, g4), y = 96 + k * 44;
      for (var i = 0; i < 6; i++) {
        var on = d.indexOf(i) >= 0, s = star.indexOf(i) >= 0;
        el('rect', { x: 130 + i * 84, y: y, width: 74, height: 34, rx: 6, fill: on ? (s ? C.b : C.gray) : '#fff', stroke: on ? 'none' : C.hair, 'stroke-width': 1.4 }, g);
      }
      return g;
    });
    for (var i = 0; i < 6; i++) {
      var c = D.filter(function (d) { return d.indexOf(i) >= 0; }).length, s = star.indexOf(i) >= 0;
      T(g4, 167 + i * 84, 430, '商品' + (i + 1), { 'font-size': 16, 'text-anchor': 'middle', 'font-weight': s ? 650 : 400, fill: s ? C.b : C.muted });
      T(g4, 167 + i * 84, 456, c + '回', { 'font-size': 16, 'text-anchor': 'middle', fill: s ? C.b : C.muted });
    }
    S.p4 = TZ.panel(g4, PX, 140, '最適な品揃え：1・2・4', C.b, [['3つがそろった記録はない。', 15], ['それでも学べる', 15], null, ['最適との差の上界は、', 15], ['最も少ない商品の回数の', 15], ['平方根に反比例する', 15], null, ['どんな方法でも、これより', 15, C.muted], ['大きくは改善できない', 15, C.muted]]);
    TZ.note(g4, '模式図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['推定の誤差', '信頼区間の下限'], ['好みの変化', 'KL の範囲の最悪値']],
      venue: 'ARXIV 2602.10696', title: ['Robust Assortment Optimization', 'from Observational Data'], tsize: 34,
      sub: '観測データからのロバスト品揃え最適化', authors: ['Miao Lu, Yuxuan Han, Han Zhong, Zhengyuan Zhou, Jose Blanchet'], url: 'arxiv.org/abs/2602.10696'
    });
    S.tE = top3(EST); S.tL = top3(LOW);
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var k = H.ease(seg(t, 2.6, 5)), q = P0.map(function (p, i) { return p + (Q0[i] - p) * k; });
    S.b1.forEach(function (b, i) {
      var h = q[i] * 480; b.r.setAttribute('height', h); b.r.setAttribute('y', 380 - h);
      b.t.setAttribute('y', 370 - h); b.t.textContent = q[i].toFixed(2);
    });
    S.v1.textContent = rev(q).toFixed(2);
    S.p1.setAttribute('opacity', seg(t, 4, 4.8));
    S.i2.forEach(function (o, i) {
      o.low.setAttribute('opacity', 0); o.line.setAttribute('opacity', seg(t, 10.6, 11.4));
      o.est.setAttribute('opacity', seg(t, 8.6 + i * 0.15, 9.1 + i * 0.15));
      o.box.setAttribute('stroke', S.tE.indexOf(i) >= 0 ? C.a : 'none'); o.box.setAttribute('opacity', seg(t, 12, 12.6));
    });
    S.p2.setAttribute('opacity', seg(t, 11.6, 12.4));
    S.i3.forEach(function (o, i) {
      o.est.setAttribute('opacity', 1 - 0.65 * seg(t, 17, 18)); o.low.setAttribute('opacity', seg(t, 17, 18));
      o.box.setAttribute('stroke', S.tL.indexOf(i) >= 0 ? C.b : 'none'); o.box.setAttribute('opacity', seg(t, 20, 20.6));
    });
    S.p3.setAttribute('opacity', seg(t, 17.4, 18.2)); S.q3.setAttribute('opacity', seg(t, 19.6, 20.4));
    S.d4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.6 + i * 0.35, 25.1 + i * 0.35)); });
    S.p4.setAttribute('opacity', seg(t, 27.4, 28.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 22.5 });
})();
