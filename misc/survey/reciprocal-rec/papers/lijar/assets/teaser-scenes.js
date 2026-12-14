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
// teaser-scenes.js — Borisyuk, Zhang, Kenthapadi, LiJAR: A System for Job Application Redistribution
// towards Efficient Career Marketplace (KDD 2017). Unofficial explainer.
// Written from the abstract and the slides of the related RecSys 2017 talk only. Scenes 1-3 are
// schematics with explainer-chosen toy numbers (labelled 模式図). Scene 4 shows the 6.5% stated in the abstract.
// Colours: orange = engagement-only ranking and the uneven applications it causes; blue = LiJAR.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">応募しそうな順</span>に求人を並べると、応募が多すぎる求人と少なすぎる求人ができる。', en: '' },
    { ja: '求人ごとに、締め切りまでに集まる応募の数を途中の時点で予測する。', en: '' },
    { ja: '<span class="B">LiJAR</span> は、足りなそうな求人の得点を上げ、多すぎそうな求人の得点を下げる。', en: '' },
    { ja: '本番の推薦に入れると、応募の少ない求人への反応が 6.5% 増え、応募の総数は減らなかった（抄録）。', en: '' },
    { ja: '応募の集中を、大規模な求人推薦の本番で直接扱った研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;
  var APPS_A = [140, 60, 18, 6, 3, 2];   // toy application counts, engagement-only
  var APPS_B = [100, 55, 30, 18, 12, 9]; // toy, after redistribution

  function jobs(g, vals, color, t0, scale) {
    var out = [];
    vals.forEach(function (v, k) {
      var x = 90 + k * 80;
      T(g, x + 25, 440, '求人' + (k + 1), { 'font-size': 14, 'text-anchor': 'middle', fill: C.ink });
      var r = el('rect', { x: x, y: 420, width: 50, height: 0, fill: color }, g);
      out.push({ r: r, h: v * scale, t0: t0 + k * 0.25 });
    });
    return out;
  }
  function renderCols(cols, t) {
    cols.forEach(function (c) { var h = c.h * H.ease(seg(t, c.t0, c.t0 + 0.7)); c.r.setAttribute('y', 420 - h); c.r.setAttribute('height', h); });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: uneven applications =====
    var g1 = S.g[0];
    T(g1, 80, 96, '求人ごとの応募の数', { 'font-size': 15, fill: C.muted });
    el('line', { x1: 80, x2: 580, y1: 420, y2: 420, stroke: C.ink, 'stroke-width': 1.4 }, g1);
    S.c1 = jobs(g1, APPS_A, C.a, 1.0, 2);
    S.p1 = TZ.panel(g1, PX, 140, '反応だけを最適化', C.a, [['会社の人気や職種で、', 16], ['応募が多すぎる求人と', 16], ['少なすぎる求人ができる', 16], null, ['どちらも求人を出した側の', 15, C.muted], ['不満になる', 15, C.muted]]);
    TZ.note(g1, '模式図（数値は解説者が置いた例）');

    // ===== scene 2: forecast to expiry =====
    var g2 = S.g[1];
    var X0 = 100, X1 = 560, Y0 = 420;
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.4 }, g2);
    el('line', { x1: X0, x2: X0, y1: Y0, y2: 110, stroke: C.ink, 'stroke-width': 1.4 }, g2);
    T(g2, X0 - 8, 104, '応募の累計', { 'font-size': 14, fill: C.muted });
    var tx = X0 + 200;
    el('line', { x1: tx, x2: tx, y1: Y0, y2: 140, stroke: C.hair, 'stroke-width': 1.2 }, g2);
    el('line', { x1: X1, x2: X1, y1: Y0, y2: 140, stroke: C.hair, 'stroke-width': 1.2 }, g2);
    T(g2, tx, Y0 + 24, '今 t', { 'font-size': 14, 'text-anchor': 'middle', fill: C.ink });
    T(g2, X1, Y0 + 24, '締め切り T', { 'font-size': 14, 'text-anchor': 'middle', fill: C.ink });
    S.obs2 = el('path', { d: 'M' + X0 + ' ' + Y0 + ' C ' + (X0 + 80) + ' ' + (Y0 - 70) + ' ' + (X0 + 140) + ' ' + (Y0 - 90) + ' ' + tx + ' ' + (Y0 - 110), fill: 'none', stroke: C.ink, 'stroke-width': 3 }, g2);
    S.hi2 = el('path', { d: 'M' + tx + ' ' + (Y0 - 110) + ' L ' + X1 + ' ' + (Y0 - 260), fill: 'none', stroke: C.a, 'stroke-width': 2.6, 'stroke-dasharray': '7 5' }, g2);
    S.lo2 = el('path', { d: 'M' + tx + ' ' + (Y0 - 110) + ' L ' + X1 + ' ' + (Y0 - 135), fill: 'none', stroke: C.b, 'stroke-width': 2.6, 'stroke-dasharray': '7 5' }, g2);
    S.p2 = TZ.panel(g2, PX, 140, '締め切りの応募数を予測', C.ink, [['手がかり（関連発表）', 15, C.muted], ['これまでの応募と表示の数', 15], ['時刻と曜日', 15], ['職種・会社・業界・資格', 15]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: boost / penalise rule =====
    var g3 = S.g[2];
    var rules = [[C.b, '予測が少なすぎる', '得点を上げる', '↑'], [C.muted, 'その間', '何もしない', '・'], [C.a, '予測が多すぎる', '得点を下げる', '↓']];
    S.r3 = rules.map(function (r, k) {
      var y = 130 + k * 100, gg = el('g', {}, g3);
      el('rect', { x: 80, y: y, width: 480, height: 72, rx: 10, fill: '#fff', stroke: r[0], 'stroke-width': 2 }, gg);
      T(gg, 104, y + 44, r[1], { 'font-size': 17, fill: C.ink });
      T(gg, 380, y + 44, r[2], { 'font-size': 17, 'font-weight': 650, fill: r[0] });
      return { g: gg, t0: 16.8 + k * 0.8 };
    });
    T(g3, 80, 460, '得点：利用者がその求人に応募する確率の推定値', { 'font-size': 15, fill: C.muted });
    S.p3 = TZ.panel(g3, PX, 140, 'LiJAR', C.b, [['推薦のモデルは変えず、', 15], ['予測にもとづいて', 15], ['得点を後から調整する', 15], null, ['上げ下げの幅の式は', 14, C.muted], ['読めた資料に無い', 14, C.muted]]);
    TZ.note(g3, '模式図（規則は関連発表のスライドの説明による）');

    // ===== scene 4: result =====
    var g4 = S.g[3];
    el('line', { x1: 80, x2: 580, y1: 420, y2: 420, stroke: C.ink, 'stroke-width': 1.4 }, g4);
    S.c4 = jobs(g4, APPS_B, C.b, 24.6, 2);
    T(g4, 80, 96, '再配分のあとの応募の数（イメージ）', { 'font-size': 15, fill: C.muted });
    S.k4 = el('g', {}, g4);
    el('rect', { x: PX, y: 150, width: 260, height: 110, rx: 12, fill: C.bsoft }, S.k4);
    T(S.k4, PX + 130, 190, '応募の少ない求人への反応', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
    T(S.k4, PX + 130, 236, '+6.5%', { 'font-size': 34, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.k4b = T(g4, PX, 310, '応募の総数は減らなかった', { 'font-size': 16, fill: C.ink });
    TZ.note(g4, '数値は抄録による。棒は模式図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['応募の少ない求人への反応', '+6.5%'], ['応募の総数', '減らない']],
      venue: 'KDD 2017', title: ['LiJAR: A System for Job Application', 'Redistribution towards Efficient', 'Career Marketplace'], tsize: 28,
      sub: '求人への応募を再配分するシステム', authors: ['Fedor Borisyuk, Liang Zhang, Krishnaram Kenthapadi'], url: 'doi.org/10.1145/3097983.3098028'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    renderCols(S.c1, t);
    S.p1.setAttribute('opacity', seg(t, 3.6, 4.4));
    S.obs2.setAttribute('opacity', seg(t, 8.8, 9.4));
    S.hi2.setAttribute('opacity', seg(t, 10.2, 10.8));
    S.lo2.setAttribute('opacity', seg(t, 10.8, 11.4));
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));
    S.r3.forEach(function (r) { r.g.setAttribute('opacity', seg(t, r.t0, r.t0 + 0.5)); });
    S.p3.setAttribute('opacity', seg(t, 19.6, 20.4));
    renderCols(S.c4, t);
    S.k4.setAttribute('opacity', seg(t, 26.6, 27.3));
    S.k4b.setAttribute('opacity', seg(t, 27.6, 28.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
