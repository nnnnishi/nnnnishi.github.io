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
// teaser-scenes.js — Sühr, Biega, Zehlike, Gummadi, Chakraborty, Two-Sided Fairness for Repeated Matchings in
// Two-Sided Markets: A Case Study of a Ride-Hailing Platform (KDD 2019). Unofficial explainer.
// Scenes 1 and 3 are schematics with explainer-chosen toy numbers (labelled 模式図). Scene 2 uses the income shares
// stated in the text; scene 4 uses Table 1 of the paper (changes relative to NDF after 30 days).
// Colours: orange = NDF / WDF; blue = the ILP.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">いちばん近い運転手</span>を割り当て続けると、乗客の待ちは短いが、運転手の収入に差がつく。', en: '' },
    { ja: '1 か月の配車の記録では、下位 50% の運転手の収入は全体の 28% にとどまった。', en: '' },
    { ja: '<span class="B">整数計画</span>は、運転手と乗客の累積の効用を最大値に近づける割り当てを、毎回 λ の重みで選ぶ。', en: '' },
    { ja: '素朴な規則（WDF）は効率を大きく下げたが、整数計画（λ = 1）は総効用を保って不平等を 13% 下げた。', en: '' },
    { ja: '公平性を 1 回ごとではなく、繰り返すマッチングの累積で測った研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  // six drivers with growing cumulative income bars
  function drivers(g, x0, y0, color, finals) {
    var out = [];
    finals.forEach(function (v, i) {
      var y = y0 + i * 52;
      T(g, x0, y + 20, '運転手 ' + (i + 1), { 'font-size': 15, fill: C.ink });
      el('rect', { x: x0 + 90, y: y + 4, width: 360, height: 22, rx: 4, fill: C.panel }, g);
      var bar = el('rect', { x: x0 + 90, y: y + 4, width: 0, height: 22, rx: 4, fill: color }, g);
      out.push({ bar: bar, w: 360 * v });
    });
    return out;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: nearest driver first =====
    var g1 = S.g[0];
    T(g1, 60, 80, '累積の収入（回を重ねるごとに伸びる）', { 'font-size': 15, fill: C.muted });
    S.d1 = drivers(g1, 60, 110, C.a, [0.95, 0.8, 0.45, 0.3, 0.12, 0.04]);
    S.p1 = TZ.panel(g1, PX, 140, 'いちばん近い運転手（NDF）', C.a, [['90 秒ごとに、乗客に', 16], ['いちばん近い空車を割り当てる', 16], null, ['よい場所にいる運転手に', 15, C.muted], ['配車が集まり続ける', 15, C.muted]]);
    TZ.note(g1, '模式図（数値は解説者が置いた例）');

    // ===== scene 2: income shares =====
    var g2 = S.g[1];
    T(g2, 70, 90, 'NDF で 1 か月を再現したときの運転手の人数と収入の割合', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var X0 = 200, W = 640;
    function stack(y, label, parts, t0) {
      T(g2, X0 - 14, y + 34, label, { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
      var x = X0, items = [];
      parts.forEach(function (p, k) {
        var w = W * p[0] / 100;
        var r = el('rect', { x: x, y: y, width: w, height: 52, fill: p[1], 'fill-opacity': p[2], stroke: '#fff', 'stroke-width': 2 }, g2);
        var tx = T(g2, x + w / 2, y + 33, p[3], { 'font-size': 16, 'font-weight': 650, fill: p[2] > 0.5 ? '#fff' : C.ink, 'text-anchor': 'middle' });
        items.push({ r: r, tx: tx, t0: t0 + k * 0.5 });
        x += w;
      });
      return items;
    }
    S.s2 = stack(150, '人数', [[50, C.a, 0.35, '下位 50%'], [30, C.a, 0.6, '中位 30%'], [20, C.a, 1, '上位 20%']], 8.6)
      .concat(stack(250, '収入', [[28, C.a, 0.35, '28%'], [32, C.a, 0.6, '32%'], [40, C.a, 1, '40%']], 10.4));
    S.t2 = T(g2, 70, 380, '下位 10% の運転手は、ほとんど収入を得られなかった。差は時間とともに広がった。', { 'font-size': 16, fill: C.ink });
    TZ.note(g2, '論文本文の数値から作図（中位 30% の 32% は解説者の計算）');

    // ===== scene 3: the ILP =====
    var g3 = S.g[2];
    T(g3, 60, 80, 'この回の割り当てで、累積の効用を最大値に近づける', { 'font-size': 15, fill: C.muted });
    var base = [0.95, 0.7, 0.5, 0.3];
    S.d3 = []; S.gap3 = [];
    base.forEach(function (v, i) {
      var y = 110 + i * 60;
      T(g3, 60, y + 22, '運転手 ' + (i + 1), { 'font-size': 15, fill: C.ink });
      el('rect', { x: 150, y: y + 6, width: 340 * v, height: 24, rx: 4, fill: C.gray }, g3);
      if (i >= 2) {
        var add = el('rect', { x: 150 + 340 * v, y: y + 6, width: 0, height: 24, rx: 4, fill: C.b }, g3);
        S.d3.push({ r: add, w: 340 * 0.3, t0: 18.2 + (i - 2) * 0.5 });
      }
    });
    var mx = el('line', { x1: 150 + 340 * 0.95, x2: 150 + 340 * 0.95, y1: 100, y2: 350, stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, g3);
    T(g3, 150 + 340 * 0.95, 372, '累積の最大値', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.f3 = T(g3, 60, 420, '目的 = λ ×（運転手の最大値との差）+（1 − λ）×（乗客の最大値との差）', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    S.f3b = T(g3, 60, 452, '制約：依頼はちょうど 1 人に、空車は高々 1 件。毎回の割り当てを整数計画で解く', { 'font-size': 15, fill: C.ink });
    S.p3 = TZ.panel(g3, PX, 140, '時間の累積で平等に', C.b, [['収入の少ない運転手に', 15], ['効用の大きい配車を回す', 15], null, ['λ = 1 は運転手だけ、', 15, C.muted], ['λ = 0 は乗客だけを見る', 15, C.muted]]);
    TZ.note(g3, '模式図（数値は解説者が置いた例）');

    // ===== scene 4: Table 1 (changes vs NDF) =====
    var g4 = S.g[3];
    T(g4, 60, 64, 'NDF に対する 30 日後の変化（論文 Table 1）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var Z = 560, SC = 1.4; // px per percent
    el('line', { x1: Z, x2: Z, y1: 90, y2: 460, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    var rows = [['運転手の総効用', -41.2, 0.34], ['運転手の不平等', -99.6, -13.1], ['迎車の距離', 190.1, -1.3]];
    S.b4 = [];
    rows.forEach(function (r, i) {
      var y = 100 + i * 120;
      T(g4, 60, y + 40, r[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      [[r[1], C.a, 'WDF'], [r[2], C.b, 'ILP（λ = 1）']].forEach(function (d, k) {
        var yy = y + 14 + k * 42, v = d[0], w = Math.abs(v) * SC;
        T(g4, 250, yy + 20, d[2], { 'font-size': 14, fill: d[1] });
        var rect = el('rect', { x: Z, y: yy + 4, width: 0, height: 24, fill: d[1] }, g4);
        var lab = el('text', { x: v < 0 ? Z - w - 8 : Z + w + 8, y: yy + 22, 'font-size': 14, 'font-weight': 600, fill: d[1], 'text-anchor': v < 0 ? 'end' : 'start' }, g4);
        lab.textContent = (v > 0 ? '+' : '−') + Math.abs(v) + '%';
        S.b4.push({ rect: rect, lab: lab, w: w, neg: v < 0, t0: 24.6 + i * 1.3 + k * 0.4 });
      });
    });
    TZ.note(g4, '論文 Table 1 の数値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['運転手の不平等（ILP, λ = 1）', '−13.1%'], ['運転手の総効用', '+0.34%']],
      venue: 'KDD 2019', title: ['Two-Sided Fairness for Repeated Matchings', 'in Two-Sided Markets'], tsize: 30,
      sub: '繰り返しのマッチングでの両側の公平性：配車サービスの事例研究',
      authors: ['Tom Sühr, Asia J. Biega, Meike Zehlike,', 'Krishna P. Gummadi, Abhijnan Chakraborty'], url: 'doi.org/10.1145/3292500.3330793'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.d1.forEach(function (d) { d.bar.setAttribute('width', d.w * seg(t, 0.8, 5.5)); });
    S.p1.setAttribute('opacity', seg(t, 2.5, 3.3));
    S.s2.forEach(function (s) { var v = seg(t, s.t0, s.t0 + 0.5); s.r.setAttribute('opacity', v); s.tx.setAttribute('opacity', v); });
    S.t2.setAttribute('opacity', seg(t, 12.6, 13.2));
    S.d3.forEach(function (d) { d.r.setAttribute('width', d.w * seg(t, d.t0, d.t0 + 0.8)); });
    S.p3.setAttribute('opacity', seg(t, 17.0, 17.8));
    S.f3.setAttribute('opacity', seg(t, 19.6, 20.2));
    S.f3b.setAttribute('opacity', seg(t, 20.8, 21.4));
    S.b4.forEach(function (b) {
      var w = b.w * H.ease(seg(t, b.t0, b.t0 + 0.7));
      b.rect.setAttribute('width', w);
      b.rect.setAttribute('x', b.neg ? 560 - w : 560);
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
