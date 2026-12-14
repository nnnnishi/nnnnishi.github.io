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
// teaser-scenes.js — Ohashi, Sekine, Jobson, Yang, Nishimura, Sukegawa, Takano, Strategic Coupon Allocation for
// Increasing Providers' Sales Experiences in Two-sided Marketplaces (KDD 2024 Workshop TSMO). Explainer by a co-author.
// Scenes 1-3 are schematics with explainer-chosen toy numbers (labelled 模式図). Scene 4 uses values read by eye
// from Figure 4(a) of arXiv v1 (scaled so that the maximum is 1; labelled 概数).
// Colours: orange = item-level allocation (I-Greedy, NSW) and P-Greedy; blue = SER model.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">商品の売れやすさの上がり幅</span>の順にクーポンを配ると、もう売れている出品者にも配られる。', en: '' },
    { ja: '出品者が少なくとも 1 点を売る確率（販売経験率）を定め、クーポンによる<span class="B">その増分</span>を見る。', en: '' },
    { ja: '出品者ごとに配り方のパターンを 1 つ選ぶ問題にすると、整数線形計画として解ける。', en: '' },
    { ja: '2 月第 1 週の評価では、品質の下限つきの <span class="B">SER モデル</span>が、販売を経験した出品者の増分で最も大きかった。', en: '' },
    { ja: '商品の露出ではなく、出品者が売れた経験を持つかどうかで機会の配り方を測った研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  // a provider: label + row of items; sold = item index sold without coupon (or -1)
  function provider(g, x, y, name, n, sold, sub) {
    T(g, x, y - 18, name, { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    if (sub) T(g, x + 110, y - 18, sub, { 'font-size': 14, fill: C.muted });
    var items = [];
    for (var i = 0; i < n; i++) {
      var r = el('rect', { x: x + i * 44, y: y, width: 36, height: 36, rx: 6, fill: i === sold ? C.panel : '#fff', stroke: C.ink, 'stroke-width': 1.4 }, g);
      if (i === sold) T(g, x + i * 44 + 18, y + 24, '売', { 'font-size': 14, 'text-anchor': 'middle', fill: C.muted });
      items.push({ x: x + i * 44, y: y });
    }
    return items;
  }
  function coupon(g, x, y, color) {
    var c = el('g', {}, g);
    el('rect', { x: x + 6, y: y + 40, width: 24, height: 14, rx: 3, fill: color }, c);
    return c;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: item-level greedy gives coupons to a provider who already sells =====
    var g1 = S.g[0];
    var A = provider(g1, 70, 130, '出品者 A', 6, 1, '出品が多く、1 点は売れる');
    var B = provider(g1, 70, 300, '出品者 B', 2, -1, 'まだ 1 点も売れていない');
    S.c1 = [A[0], A[2], A[3]].map(function (it) { return coupon(g1, it.x, it.y, C.a); });
    S.p1 = TZ.panel(g1, PX, 140, '商品の上がり幅の順', C.a, [['上がり幅の大きい商品が', 16], ['A に多いと、3 枚とも A へ', 16], null, ['A はクーポンなしでも', 15, C.muted], ['すでに売れた経験がある', 15, C.muted]]);
    TZ.note(g1, '模式図（四角は商品、下の帯はクーポン）');

    // ===== scene 2: sales experience rate and its uplift =====
    var g2 = S.g[1];
    T(g2, 70, 92, '販売経験率 = 1 − （どの商品も売れない確率）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    var rows = [['A（なし）', 0.70, C.gray], ['A（3 枚）', 0.78, C.a], ['B（なし）', 0.10, C.gray], ['B（2 枚）', 0.36, C.b]];
    S.bars2 = rows.map(function (r, k) {
      var y = 130 + k * 62;
      T(g2, 70, y + 26, r[0], { 'font-size': 15, fill: C.ink });
      el('rect', { x: 190, y: y + 6, width: 360, height: 28, rx: 4, fill: C.panel }, g2);
      var bar = el('rect', { x: 190, y: y + 6, width: 0, height: 28, rx: 4, fill: r[2] }, g2);
      var lab = el('text', { x: 190 + 360 * r[1] + 8, y: y + 26, 'font-size': 14, 'font-weight': 600, fill: r[2] === C.gray ? C.muted : r[2] }, g2);
      lab.textContent = r[1].toFixed(2);
      return { rect: bar, lab: lab, w: 360 * r[1], t0: 8.6 + k * 0.6 };
    });
    S.d2 = T(g2, 70, 410, '増分：A は +0.08、B は +0.26', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    S.p2 = TZ.panel(g2, PX, 140, '出品者単位で測る', C.b, [['もともと売れる出品者は', 16], ['増分が小さい', 16], null, ['商品が売れるかどうかは', 15, C.muted], ['互いに独立と仮定', 15, C.muted]]);
    TZ.note(g2, '模式図（数値は解説者が置いた例）');

    // ===== scene 3: integer linear programming over patterns =====
    var g3 = S.g[2];
    T(g3, 70, 92, '出品者ごとのパターン（上がり幅の大きい順に付ける）', { 'font-size': 15, fill: C.muted });
    var pats = [['A', ['0 枚', '1 枚', '2 枚', '3 枚'], ['0', '+0.03', '+0.06', '+0.08'], 0], ['B', ['0 枚', '1 枚', '2 枚'], ['0', '+0.15', '+0.26'], 2]];
    S.cells3 = [];
    pats.forEach(function (p, i) {
      var y = 130 + i * 130;
      T(g3, 70, y + 38, '出品者 ' + p[0], { 'font-size': 16, 'font-weight': 650, fill: C.ink });
      p[1].forEach(function (lab, j) {
        var x = 190 + j * 100, pick = (p[0] === 'A' && j === 1) || (p[0] === 'B' && j === 2);
        var r = el('rect', { x: x, y: y, width: 88, height: 60, rx: 8, fill: '#fff', stroke: C.hair, 'stroke-width': 1.5 }, g3);
        T(g3, x + 44, y + 25, lab, { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
        T(g3, x + 44, y + 48, p[2][j], { 'font-size': 14, 'text-anchor': 'middle', fill: C.muted });
        S.cells3.push({ r: r, pick: pick });
      });
    });
    S.c3 = T(g3, 70, 420, '各出品者で 1 つを選び、枚数の合計 = N（ここでは 3）', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    S.s3 = T(g3, 70, 452, '選んだ増分の合計 0.03 + 0.26 = 0.29 を最大にする', { 'font-size': 15, fill: C.ink });
    S.p3 = TZ.panel(g3, PX, 140, '整数線形計画', C.b, [['増分をパターンごとに', 15], ['前もって計算すれば', 15], ['目的は線形になる', 15], null, ['売れそうにない商品は', 15, C.muted], ['前もって対象から除く', 15, C.muted]]);
    TZ.note(g3, '模式図（数値は解説者が置いた例）');

    // ===== scene 4: Figure 4(a), proportion of treated items = 0.2 =====
    var g4 = S.g[3];
    T(g4, 70, 64, '販売を経験した出品者の数の増分（2 月第 1 週、配布の割合 0.2）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var X0 = 330, X1 = 800;
    var data = [['SER（品質の下限 10%）', 0.78, C.b], ['SER（下限なし）', 0.61, C.b], ['I-Greedy', 0.52, C.a], ['P-Greedy', 0.44, C.a], ['Random', 0.14, C.gray], ['NSW モデル', 0.06, C.a]];
    el('line', { x1: X0, x2: X0, y1: 90, y2: 450, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.bars4 = data.map(function (d, k) {
      var y = 100 + k * 58;
      T(g4, X0 - 12, y + 26, d[0], { 'font-size': 15, fill: d[2] === C.gray ? C.muted : d[2], 'text-anchor': 'end' });
      var rect = el('rect', { x: X0, y: y + 8, width: 0, height: 28, fill: d[2], 'fill-opacity': k === 1 ? 0.6 : 1 }, g4);
      var lab = el('text', { x: X0 + (X1 - X0) * d[1] + 8, y: y + 28, 'font-size': 14, 'font-weight': 600, fill: d[2] === C.gray ? C.muted : d[2] }, g4);
      lab.textContent = '約 ' + d[1].toFixed(2);
      return { rect: rect, lab: lab, w: (X1 - X0) * d[1], t0: 24.6 + k * 0.45 };
    });
    TZ.note(g4, '論文 Figure 4(a) からの読み取り（最大を 1 とした概数）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['データ', '約 200 万人の出品者の RCT'], ['目的', '販売経験率の増分の合計']],
      venue: 'KDD 2024 WORKSHOP (TSMO)', title: ['Strategic Coupon Allocation for Increasing', "Providers' Sales Experiences in Two-sided Marketplaces"], tsize: 26,
      sub: '二面市場で販売を経験する出品者を増やすクーポンの配り方',
      authors: ['K. Ohashi, S. Sekine, D. Jobson, J. Yang,', 'N. Nishimura, N. Sukegawa, Y. Takano'], url: 'arxiv.org/abs/2407.14895'
    });
    // the explainer is a co-author: replace the shared "not by the authors" line of the title card
    Array.prototype.forEach.call(S.g[4].querySelectorAll('text'), function (x) {
      if (x.textContent.indexOf('非公式の解説') === 0) x.textContent = '著者の一人（西村直樹）による解説';
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.c1.forEach(function (c, k) { c.setAttribute('opacity', seg(t, 1.4 + k * 0.8, 1.9 + k * 0.8)); });
    S.p1.setAttribute('opacity', seg(t, 4.2, 5.0));
    TZ.renderBars(S.bars2, t);
    S.d2.setAttribute('opacity', seg(t, 11.6, 12.2));
    S.p2.setAttribute('opacity', seg(t, 12.6, 13.4));
    var k3 = seg(t, 18.4, 19.2);
    S.cells3.forEach(function (c) {
      c.r.setAttribute('stroke', c.pick && k3 > 0.5 ? C.b : C.hair);
      c.r.setAttribute('fill', c.pick ? H.mix('#FFFFFF', '#E7EEFC', k3) : '#fff');
    });
    S.c3.setAttribute('opacity', seg(t, 19.4, 20.0));
    S.s3.setAttribute('opacity', seg(t, 20.4, 21.0));
    S.p3.setAttribute('opacity', seg(t, 17.2, 18.0));
    TZ.renderBars(S.bars4, t);
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
