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
// teaser-scenes.js — McDonald, Maystre, Lalmas, Russo, Ciosek, Impatient Bandits: Optimizing Recommendations
// for the Long-Term Without Delay (KDD 2023). Unofficial explainer.
// Scenes 1, 2 and 4 are schematics with explainer-chosen traces and beliefs (labelled 模式図). Scene 3 draws a
// schematic curve through the two values stated in Section 4.2 (50% at 8 days, 95% within a month).
// Colours: orange = Delayed and Day-two proxy baselines; blue = the progressive (impatient) bandit.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">60 日の結果を待つ</span>と学習が止まり、<span class="A">2 日目の利用を代理にする</span>と長期の目標とずれる。', en: '' },
    { ja: '日ごとの利用が 1 日ずつ届くたびに、<span class="B">ベイズのフィルタ</span>で番組の平均の報酬の予測を更新し、幅を狭めていく。', en: '' },
    { ja: '日どうしの相関は過去の番組から学ぶ。平均の報酬のばらつきの 50% は最初の 8 日分で説明できる。', en: '' },
    { ja: '各番組の予測の分布から 1 つずつ抽出し、最大の番組を推薦する（<span class="B">トンプソン抽出</span>）。待つ方法や代理の方法より後悔が小さい。', en: '' },
    { ja: '短期の代理か長期の成果かの二択をやめ、途中の観測を時間とともに使い分けるバンディット。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    var rnd = H.rng(7);

    // ===== scene 1: the trade-off =====
    var g1 = S.g[0];
    var X0 = 70, X1 = 570;
    function dx(d) { return X0 + d / 60 * (X1 - X0); }
    T(g1, 60, 90, '推薦してからの日数', { 'font-size': 15, fill: C.muted });
    el('line', { x1: X0, x2: X1, y1: 200, y2: 200, stroke: C.ink, 'stroke-width': 2 }, g1);
    [0, 10, 20, 30, 40, 50, 60].forEach(function (d) {
      el('line', { x1: dx(d), x2: dx(d), y1: 194, y2: 206, stroke: C.ink, 'stroke-width': 1.5 }, g1);
      el('text', { x: dx(d), y: 228, 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' }, g1).textContent = d;
    });
    S.m1 = [];
    var a = el('g', {}, g1);
    el('circle', { cx: dx(2), cy: 200, r: 9, fill: C.a }, a);
    T(a, dx(2) - 4, 150, 'Day-two proxy', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(a, dx(2) - 4, 172, 'すぐわかるが長期とずれる', { 'font-size': 14, fill: C.ink });
    S.m1.push({ g: a, t0: 1.2 });
    var b = el('g', {}, g1);
    el('circle', { cx: dx(60), cy: 200, r: 9, fill: C.a }, b);
    T(b, dx(60), 270, 'Delayed', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'end' });
    T(b, dx(60), 292, '正確だが 60 日待つ', { 'font-size': 14, fill: C.ink, 'text-anchor': 'end' });
    S.m1.push({ g: b, t0: 2.6 });
    var c = el('g', {}, g1);
    el('rect', { x: dx(0), y: 330, width: dx(60) - dx(0), height: 30, rx: 6, fill: C.b, 'fill-opacity': 0.85 }, c);
    T(c, dx(0) + 12, 351, 'この論文：届いた途中の結果をすべて使う', { 'font-size': 15, 'font-weight': 600, fill: '#fff' });
    S.m1.push({ g: c, t0: 4.2 });
    S.p1 = TZ.panel(g1, PX, 130, '報酬（論文 4.1 節）', C.ink, [['番組を知ってから 59 日間で', 15], ['利用した日数', 15], ['= 60 日後に届く', 15], null, ['新しい番組の良し悪しを', 14, C.muted], ['早く見分けたい', 14, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: progressive trace + narrowing belief =====
    var g2 = S.g[1];
    T(g2, 60, 80, 'ある利用者の日ごとの利用（1 = 利用した）', { 'font-size': 15, fill: C.muted });
    S.cells2 = [];
    for (var d = 0; d < 59; d++) {
      var on = rnd() < (d < 7 ? 0.6 : 0.25);
      var x = 60 + (d % 20) * 25, y = 100 + Math.floor(d / 20) * 32;
      var r = el('rect', { x: x, y: y, width: 21, height: 26, rx: 3, fill: on ? C.b : C.panel }, g2);
      S.cells2.push({ r: r, t0: 8.4 + d * 0.085 });
    }
    T(g2, 60, 230, '番組の平均の報酬（stickiness）の予測（多くの利用者の記録から）', { 'font-size': 15, fill: C.muted });
    var BX0 = 60, BX1 = 560;
    el('line', { x1: BX0, x2: BX1, y1: 330, y2: 330, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    [0, 2, 4, 6, 8, 10].forEach(function (v) {
      var xx = BX0 + v / 10 * (BX1 - BX0);
      el('text', { x: xx, y: 352, 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' }, g2).textContent = v;
    });
    T(g2, BX1, 374, '日', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    S.band2 = el('rect', { x: 0, y: 280, width: 0, height: 36, rx: 6, fill: C.b, 'fill-opacity': 0.2 }, g2);
    S.mid2 = el('line', { x1: 0, x2: 0, y1: 274, y2: 322, stroke: C.b, 'stroke-width': 3 }, g2);
    S.day2 = el('text', { x: 60, y: 420, 'font-size': 16, 'font-weight': 600, fill: C.b }, g2);
    S.p2 = TZ.panel(g2, PX, 130, 'ベイズのフィルタ', C.b, [['途中までの記録でも', 15], ['事後分布を更新できる', 15], null, ['正規分布の共役性で', 14, C.muted], ['事後も正規分布のまま', 14, C.muted]]);
    TZ.note(g2, '模式図（利用の記録と予測の幅は解説者が置いた例）');

    // ===== scene 3: variance explained (schematic through the paper's two points) =====
    var g3 = S.g[2];
    T(g3, 60, 80, '平均の報酬のばらつきのうち、最初の t 日分で説明できる割合', { 'font-size': 15, fill: C.muted });
    var CX0 = 110, CX1 = 560, CY0 = 420, CY1 = 120;
    function cx(t) { return CX0 + t / 60 * (CX1 - CX0); }
    function cy(v) { return CY0 - v * (CY0 - CY1); }
    el('line', { x1: CX0, x2: CX1, y1: CY0, y2: CY0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: CX0, x2: CX0, y1: CY0, y2: CY1, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    [0, 0.5, 1].forEach(function (v) {
      el('text', { x: CX0 - 10, y: cy(v) + 5, 'font-size': 13, fill: C.muted, 'text-anchor': 'end' }, g3).textContent = (v * 100) + '%';
      el('line', { x1: CX0, x2: CX1, y1: cy(v), y2: cy(v), stroke: C.hair, 'stroke-width': 1 }, g3);
    });
    [0, 10, 20, 30, 40, 50, 60].forEach(function (t) {
      el('text', { x: cx(t), y: CY0 + 22, 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' }, g3).textContent = t;
    });
    T(g3, CX1, CY0 + 44, '観測した日数', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    var pts = [];
    for (var t = 0; t <= 60; t += 1) {
      var v = 1 - Math.exp(-0.0866 * t);         // explainer's schematic: 50% at 8 days, 95% at ~35 days
      if (t >= 30) v = Math.max(v, 0.95 + (t - 30) / 30 * 0.05);
      pts.push(cx(t).toFixed(1) + ',' + cy(Math.min(1, v)).toFixed(1));
    }
    S.curve3 = el('polyline', { points: pts.join(' '), fill: 'none', stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': 1200, 'stroke-dashoffset': 1200 }, g3);
    S.pt3 = [[8, 0.5, '8 日で 50%'], [30, 0.95, '1 か月以内に 95%']].map(function (p) {
      var g = el('g', {}, g3);
      el('circle', { cx: cx(p[0]), cy: cy(p[1]), r: 7, fill: C.b }, g);
      T(g, cx(p[0]) + 14, cy(p[1]) + 22, p[2], { 'font-size': 15, 'font-weight': 650, fill: C.b });
      return g;
    });
    S.p3 = TZ.panel(g3, PX, 130, '過去の番組から学ぶ', C.ink, [['事前分布の平均 μ と', 15], ['共分散 Σ、ノイズの V を', 15], ['学習用の 200 番組から', 15], ['経験平均で推定', 15], null, ['日どうしの相関が', 14, C.muted], ['早い予測を可能にする', 14, C.muted]]);
    TZ.note(g3, '模式図（曲線は論文 4.2 節の 2 つの値を通るように解説者が描いた）');

    // ===== scene 4: Thompson sampling =====
    var g4 = S.g[3];
    T(g4, 60, 80, '番組ごとの予測の分布と、そこから抽出した値', { 'font-size': 15, fill: C.muted });
    var shows = [[3.0, 0.6, 3.3], [4.2, 1.5, 5.1], [3.6, 0.4, 3.5], [2.6, 1.8, 3.9], [4.0, 0.5, 4.3]];
    var SX0 = 140, SX1 = 560;
    function sx(v) { return SX0 + v / 8 * (SX1 - SX0); }
    var best = 1;
    S.s4 = shows.map(function (s, k) {
      var y = 110 + k * 56, g = el('g', {}, g4);
      T(g, 60, y + 24, '番組 ' + String.fromCharCode(65 + k), { 'font-size': 15, fill: C.ink });
      el('rect', { x: sx(s[0] - s[1]), y: y + 6, width: sx(s[0] + s[1]) - sx(s[0] - s[1]), height: 26, rx: 13, fill: C.b, 'fill-opacity': 0.18 }, g);
      el('line', { x1: sx(s[0]), x2: sx(s[0]), y1: y + 4, y2: y + 34, stroke: C.b, 'stroke-width': 2 }, g);
      var dot = el('circle', { cx: sx(s[2]), cy: y + 19, r: 7, fill: k === best ? C.b : C.muted }, g);
      return { g: g, dot: dot, t0: 24.5 + k * 0.25 };
    });
    S.pick4 = T(g4, 60, 410, '抽出値が最大の番組 B を推薦する（幅の広い番組も選ばれうる）', { 'font-size': 15, 'font-weight': 600, fill: C.b });
    S.p4 = TZ.panel(g4, PX, 130, '後悔の小さい順', C.ink, [['Oracle（理想、非現実）', 15, C.muted], ['Progressive（提案）', 15, C.b, 650], ['Delayed / Day-two proxy', 15, C.a], null, ['論文 Figure 5 の記述。', 14, C.muted], ['Delayed と Day-two proxy の', 14, C.muted], ['順は本文で比べていない', 14, C.muted]]);
    TZ.note(g4, '模式図（分布と抽出値は解説者が置いた例）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['報酬が届くまで', '60 日'], ['平均の報酬のばらつきの 50%', '最初の 8 日分で説明']],
      venue: 'KDD 2023', title: ['Impatient Bandits: Optimizing Recommendations', 'for the Long-Term Without Delay'], tsize: 28,
      sub: '待てないバンディット：長期のための推薦を遅れなしに',
      authors: ['Thomas M. McDonald, Lucas Maystre, Mounia Lalmas,', 'Daniel Russo, Kamil Ciosek'], url: 'arxiv.org/abs/2307.09943'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.m1.forEach(function (m) { m.g.setAttribute('opacity', seg(t, m.t0, m.t0 + 0.5)); });
    S.p1.setAttribute('opacity', seg(t, 5.0, 5.8));
    var days = 0;
    S.cells2.forEach(function (c, i) { var v = seg(t, c.t0, c.t0 + 0.15); c.r.setAttribute('opacity', v); if (v > 0.5) days = i + 1; });
    var k = days / 59, mid = 3.4 + 0.5 * k, half = 3.2 * Math.pow(0.12, Math.sqrt(k)) + 0.25;
    var BX0 = 60, BX1 = 560;
    function bx(v) { return BX0 + v / 10 * (BX1 - BX0); }
    S.band2.setAttribute('x', bx(mid - half)); S.band2.setAttribute('width', bx(mid + half) - bx(mid - half));
    S.mid2.setAttribute('x1', bx(mid)); S.mid2.setAttribute('x2', bx(mid));
    S.day2.textContent = days + ' 日分を観測';
    S.p2.setAttribute('opacity', seg(t, 13.6, 14.4));
    S.curve3.setAttribute('stroke-dashoffset', 1200 * (1 - seg(t, 16.6, 19.6)));
    S.pt3[0].setAttribute('opacity', seg(t, 17.4, 17.9));
    S.pt3[1].setAttribute('opacity', seg(t, 19.0, 19.5));
    S.p3.setAttribute('opacity', seg(t, 20.0, 20.8));
    S.s4.forEach(function (s) {
      s.g.setAttribute('opacity', seg(t, s.t0, s.t0 + 0.4));
      s.dot.setAttribute('opacity', seg(t, 26.6, 27.2));
    });
    S.pick4.setAttribute('opacity', seg(t, 27.8, 28.4));
    S.p4.setAttribute('opacity', seg(t, 29.0, 29.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
