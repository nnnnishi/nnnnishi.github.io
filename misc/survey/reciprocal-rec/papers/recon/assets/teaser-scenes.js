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
// teaser-scenes.js — Pizzato, Rej, Chung, Koprinska, Kay, RECON: a reciprocal recommender for online
// dating (RecSys 2010). Unofficial explainer.
// The full text was not available. Scenes 1-3 are schematics with explainer-chosen toy values (labelled
// 模式図) following the description of RECON in Palomares et al. (2021), Sec. 4.2.1. Scene 4 uses only
// the numbers in the abstract.
// Colours: orange = one-directional score (the user's own preference); blue = reciprocal harmonic mean.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '人を人に推薦するときは、推薦される相手も応じなければ成果にならない。これを相互推薦と呼ぶ。', en: '' },
    { ja: 'RECON は、利用者がメッセージを送った相手の属性から、<span class="B">属性ごとの好みの分布</span>を作る。', en: '' },
    { ja: '<span class="A">x から y</span> と <span class="B">y から x</span> の適合度を求め、調和平均でまとめる。片方が低ければ得点も低い。', en: '' },
    { ja: '抄録によれば、相互性を考えると上位 10 件の推薦の成功率が 26% から 45% に上がった。', en: '' },
    { ja: '両方向の好みを 1 つの得点にまとめる相互推薦の形を示した、出発点の研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function box(g, x, y, w, h, label, stroke, fill) {
    el('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: fill || '#fff', stroke: stroke || C.ink, 'stroke-width': 1.6 }, g);
    T(g, x + w / 2, y + h / 2 + 6, label, { 'font-size': 16, 'text-anchor': 'middle', fill: C.ink });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: item vs people =====
    var g1 = S.g[0];
    T(g1, 80, 100, '商品の推薦', { 'font-size': 16, 'font-weight': 650, fill: C.muted });
    box(g1, 80, 120, 110, 56, '利用者');
    box(g1, 350, 120, 110, 56, '商品');
    S.a1 = el('line', { x1: 194, y1: 148, x2: 344, y2: 148, stroke: C.a, 'stroke-width': 3 }, g1);
    T(g1, 270, 138, '気に入るか', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle' });
    T(g1, 80, 250, '人の推薦（相互推薦）', { 'font-size': 16, 'font-weight': 650, fill: C.muted });
    box(g1, 80, 270, 110, 56, '利用者 x');
    box(g1, 350, 270, 110, 56, '利用者 y');
    S.b1 = el('line', { x1: 194, y1: 288, x2: 344, y2: 288, stroke: C.a, 'stroke-width': 3 }, g1);
    S.c1 = el('line', { x1: 344, y1: 310, x2: 194, y2: 310, stroke: C.b, 'stroke-width': 3 }, g1);
    S.c1l = T(g1, 270, 340, '相手も応じるか', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    T(g1, 270, 278, '気に入るか', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 140, '相互推薦', C.ink, [['オンラインデート、求人、', 16], ['メンターの紹介など', 16], null, ['双方が関心を持って', 15, C.muted], ['はじめて成果になる', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: preference distribution from messages =====
    var g2 = S.g[1];
    T(g2, 70, 92, 'x がメッセージを送った相手の「喫煙」の値', { 'font-size': 15, fill: C.muted });
    var vals = [['吸わない', 7], ['ときどき', 2], ['吸う', 1]];
    S.h2 = vals.map(function (v, k) {
      var y = 120 + k * 52;
      T(g2, 190, y + 24, v[0], { 'font-size': 15, 'text-anchor': 'end', fill: C.ink });
      var r = el('rect', { x: 204, y: y + 6, width: 0, height: 28, fill: C.b }, g2);
      var lab = T(g2, 0, y + 25, v[1] + ' 回', { 'font-size': 14, fill: C.b, 'font-weight': 600 });
      return { r: r, lab: lab, w: v[1] * 36, t0: 9.0 + k * 0.4 };
    });
    S.h2.forEach(function (h) { h.lab.firstChild.setAttribute('x', 212 + h.w); h.lab.lastChild.setAttribute('x', 212 + h.w); });
    S.f2 = T(g2, 70, 330, 'p_{x,a} = {(値 v, 回数 m)}　属性ごとに作る', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    S.f2b = T(g2, 70, 364, '年齢、身長、体型、目の色、喫煙 など', { 'font-size': 15, fill: C.ink });
    S.p2 = TZ.panel(g2, PX, 140, '暗黙の好み', C.b, [['自己申告の希望条件ではなく', 15], ['実際に連絡した相手から学ぶ', 15], null, ['連続の属性は', 15, C.muted], ['離散化して扱う', 15, C.muted]]);
    TZ.note(g2, '模式図（回数は解説者が置いた例）');

    // ===== scene 3: harmonic mean =====
    var g3 = S.g[2];
    T(g3, 70, 92, '候補ごとの片方向の適合度と相互の得点', { 'font-size': 15, fill: C.muted });
    var cands = [['候補 A', 0.9, 0.2], ['候補 B', 0.6, 0.6], ['候補 C', 0.4, 0.8]];
    var X0 = 160, W = 300;
    S.r3 = cands.map(function (c, k) {
      var y = 116 + k * 92, hm = 2 / (1 / c[1] + 1 / c[2]);
      T(g3, X0 - 14, y + 38, c[0], { 'font-size': 15, 'text-anchor': 'end', fill: C.ink });
      var a = el('rect', { x: X0, y: y, width: 0, height: 20, fill: C.a }, g3);
      var b = el('rect', { x: X0, y: y + 24, width: 0, height: 20, fill: C.b, 'fill-opacity': 0.45 }, g3);
      var m = el('rect', { x: X0, y: y + 48, width: 0, height: 20, fill: C.b }, g3);
      var la = T(g3, X0 + W * c[1] + 6, y + 16, 'x→y ' + c[1].toFixed(1), { 'font-size': 13, fill: C.a });
      var lb = T(g3, X0 + W * c[2] + 6, y + 40, 'y→x ' + c[2].toFixed(1), { 'font-size': 13, fill: C.b });
      var lm = T(g3, X0 + W * hm + 6, y + 64, '調和平均 ' + hm.toFixed(2), { 'font-size': 13, fill: C.b, 'font-weight': 650 });
      return { a: a, b: b, m: m, la: la, lb: lb, lm: lm, wa: W * c[1], wb: W * c[2], wm: W * hm, t0: 16.6 + k * 0.5 };
    });
    S.n3 = T(g3, 70, 410, 'x の好みだけなら A が 1 位。相互の得点では B が 1 位になる', { 'font-size': 15, fill: C.ink, 'font-weight': 600 });
    S.p3 = TZ.panel(g3, PX, 140, '調和平均でまとめる', C.b, [['2 / (1/x→y + 1/y→x)', 15], null, ['片方が小さいと', 15], ['全体も小さくなる', 15], null, ['この得点の順に', 15, C.muted], ['上位 N 人を推薦', 15, C.muted]]);
    TZ.note(g3, '模式図（数値は解説者が置いた例）');

    // ===== scene 4: abstract numbers =====
    var g4 = S.g[3];
    T(g4, 70, 70, '上位 10 件の推薦の成功率（抄録）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.bars4 = TZ.pairs(g4, { x0: 240, x1: 560, v0: 0, v1: 50, y0: 110, rowH: 60, t0: 24.6, dt: 0.5, ticks: [0, 10, 20, 30, 40, 50], fmt: function (v) { return v + '%'; },
      rows: [{ label: '相互性を考えない', a: 26, la: '26%' }, { label: '相互性を考える', b: 45, lb: '45%' }] });
    S.t4 = T(g4, 70, 300, 'コールドスタート（新しい利用者）でも成功率 26%', { 'font-size': 16, fill: C.ink });
    S.t4b = T(g4, 70, 332, '再現率も上がった（数値は未確認）', { 'font-size': 15, fill: C.muted });
    S.p4 = TZ.panel(g4, PX + 20, 140, '評価のデータ', C.ink, [['オーストラリアの大きな', 15], ['オンラインデートサイト', 15], null, ['比べた方法と成功率の', 15, C.muted], ['定義は本文で未確認', 15, C.muted]]);
    TZ.note(g4, '抄録の数値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['上位 10 件の成功率（抄録）', '26% → 45%'], ['両方向の適合度', '調和平均でまとめる']],
      venue: 'RECSYS 2010', title: ['RECON: a reciprocal recommender', 'for online dating'], tsize: 30,
      sub: 'オンラインデートのための相互推薦', authors: ['Luiz Pizzato, Tomek Rej, Thomas Chung, Irena Koprinska, Judy Kay'], url: 'doi.org/10.1145/1864708.1864747'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.a1.setAttribute('opacity', seg(t, 1.0, 1.5));
    S.b1.setAttribute('opacity', seg(t, 2.2, 2.7));
    S.c1.setAttribute('opacity', seg(t, 3.4, 3.9));
    S.c1l.setAttribute('opacity', seg(t, 3.4, 3.9));
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    S.h2.forEach(function (h) { h.r.setAttribute('width', h.w * H.ease(seg(t, h.t0, h.t0 + 0.6))); h.lab.setAttribute('opacity', seg(t, h.t0 + 0.4, h.t0 + 0.8)); });
    S.f2.setAttribute('opacity', seg(t, 10.8, 11.3));
    S.f2b.setAttribute('opacity', seg(t, 11.4, 11.9));
    S.p2.setAttribute('opacity', seg(t, 12.2, 13.0));
    S.r3.forEach(function (r) {
      r.a.setAttribute('width', r.wa * H.ease(seg(t, r.t0, r.t0 + 0.6)));
      r.b.setAttribute('width', r.wb * H.ease(seg(t, r.t0 + 0.3, r.t0 + 0.9)));
      r.m.setAttribute('width', r.wm * H.ease(seg(t, r.t0 + 2.0, r.t0 + 2.6)));
      r.la.setAttribute('opacity', seg(t, r.t0 + 0.5, r.t0 + 0.9));
      r.lb.setAttribute('opacity', seg(t, r.t0 + 0.8, r.t0 + 1.2));
      r.lm.setAttribute('opacity', seg(t, r.t0 + 2.4, r.t0 + 2.8));
    });
    S.n3.setAttribute('opacity', seg(t, 20.4, 21.0));
    S.p3.setAttribute('opacity', seg(t, 17.2, 18.0));
    TZ.renderBars(S.bars4, t);
    S.t4.setAttribute('opacity', seg(t, 26.4, 27.0));
    S.t4b.setAttribute('opacity', seg(t, 27.0, 27.6));
    S.p4.setAttribute('opacity', seg(t, 25.4, 26.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
