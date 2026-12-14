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
// teaser-scenes.js — Krzywicki, Wobcke, Kim, Cai, Bain, Mahidadia, Compton, Collaborative Filtering for
// people-to-people recommendation in online dating: Data analysis and user trial (IJHCS 2015). Unofficial explainer.
// Only the abstract could be read, so every scene is a schematic of what the abstract states;
// no numbers from the paper are drawn except the nine-week trial.
// Colours: orange = Profile Matching and the over-recommended popular users; blue = collaborative filtering with the critic.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'デートの推薦は<span class="A">プロフィールの照合</span>で行うと思われがちだが、商品の推薦は<span class="B">似た人が選んだもの</span>を薦める。', en: '' },
    { ja: 'データを調べると、協調フィルタリングは<span class="A">人気の利用者</span>を推薦しすぎていた。', en: '' },
    { ja: '協調フィルタリングの候補を、やりとりのデータで学習した<span class="B">決定木</span>が並べ替える 2 段階にした。', en: '' },
    { ja: '過去のデータで評価したうえで、9 週間、推薦をメールで送る試行を実サービスで行った。', en: '' },
    { ja: '協調フィルタリングは Profile Matching より、やりとりの成功率を高めた。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function node(g, x, y, lab, color, r) {
    el('circle', { cx: x, cy: y, r: r || 20, fill: '#fff', stroke: color || C.ink, 'stroke-width': 1.7 }, g);
    if (lab) T(g, x, y + 5, lab, { 'font-size': 13, 'text-anchor': 'middle', fill: C.ink });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: profile matching vs collaborative filtering =====
    var g1 = S.g[0];
    S.a1 = el('g', {}, g1);
    T(S.a1, 70, 90, 'Profile Matching', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    node(S.a1, 110, 170, 'A');
    ['年齢', '居住地', '学歴'].forEach(function (k, i) {
      T(S.a1, 230, 150 + i * 26, k + ' が合う？', { 'font-size': 14, fill: C.ink });
    });
    node(S.a1, 400, 170, '候補', C.a, 24);
    el('line', { x1: 132, y1: 170, x2: 220, y2: 170, stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '4 4' }, S.a1);
    el('line', { x1: 345, y1: 170, x2: 374, y2: 170, stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '4 4' }, S.a1);
    T(S.a1, 70, 250, '成功を最もよく予測する属性で照合する', { 'font-size': 14, fill: C.muted });
    S.b1 = el('g', {}, g1);
    T(S.b1, 70, 320, '協調フィルタリング', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    node(S.b1, 110, 400, 'A'); node(S.b1, 200, 400, 'A′', C.b);
    el('line', { x1: 130, y1: 400, x2: 180, y2: 400, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '4 4' }, S.b1);
    T(S.b1, 155, 440, '似た人', { 'font-size': 13, fill: C.b, 'text-anchor': 'middle' });
    el('line', { x1: 222, y1: 400, x2: 376, y2: 400, stroke: C.b, 'stroke-width': 2.4 }, S.b1);
    node(S.b1, 400, 400, '候補', C.b, 24);
    T(S.b1, 300, 390, 'やりとり', { 'font-size': 13, fill: C.b, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 140, '2 つの考え方を比べる', C.ink, [['属性の照合（基準）と', 16], ['似た利用者の行動', 16], null, ['人と人の推薦では', 15, C.muted], ['相手の応答も要る', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: popular users are over-recommended =====
    var g2 = S.g[1];
    var us = [100, 160, 220, 280, 340, 400];
    S.l2 = us.map(function (y, k) {
      node(g2, 110, y, '', C.ink, 16);
      var l = el('line', { x1: 128, y1: y, x2: 402, y2: 250, stroke: C.a, 'stroke-width': 2.2 }, g2);
      return { el: l, t0: 9.0 + k * 0.35 };
    });
    el('circle', { cx: 430, cy: 250, r: 30, fill: C.a, 'fill-opacity': 0.14, stroke: C.a, 'stroke-width': 2 }, g2);
    T(g2, 430, 256, '人気', { 'font-size': 16, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    [150, 350].forEach(function (y) { node(g2, 430, y, '', C.gray, 18); });
    T(g2, 110, 64, '推薦を受ける利用者', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, PX, 140, 'データの分析で分かったこと', C.a, [['人気の利用者を', 16], ['推薦しすぎる', 16], null, ['商品の推薦でも知られるが', 15, C.muted], ['デートではより深刻', 15, C.muted]]);
    TZ.note(g2, '模式図（抄録の記述による）');

    // ===== scene 3: two-stage with a decision-tree critic =====
    var g3 = S.g[2];
    T(g3, 70, 80, '1 段目：協調フィルタリングの候補', { 'font-size': 15, 'font-weight': 600, fill: C.b });
    var cand = ['人気', '候補 2', '人気', '候補 4', '候補 5'];
    var after = [1, 3, 4, 0, 2];
    S.c3 = cand.map(function (c, k) {
      var isPop = c === '人気';
      var r = el('rect', { x: 70, y: 100 + k * 56, width: 150, height: 44, rx: 8, fill: isPop ? C.a : C.b, 'fill-opacity': 0.16, stroke: isPop ? C.a : C.b, 'stroke-width': 1.6 }, g3);
      var tx = T(g3, 145, 128 + k * 56, c, { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
      return { r: r, tx: tx, k: k };
    });
    S.tree3 = TZ.tree(el('g', {}, g3), { l: '?', yes: { l: '?', yes: { leaf: '↑' }, no: { leaf: '↓' } }, no: { leaf: '↓' } }, 380, 140, 70, 80, C.b);
    T(g3, 380, 100, '決定木の批評役', { 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    T(g3, 70, 420, '2 段目：やりとりのデータで学習した決定木で並べ替える', { 'font-size': 15, 'font-weight': 600, fill: C.b });
    S.r3 = after.map(function (src, k) {
      var c = cand[src], isPop = c === '人気';
      var gg = el('g', {}, g3);
      el('rect', { x: 520 + k * 84, y: 440, width: 76, height: 40, rx: 8, fill: isPop ? C.a : C.b, 'fill-opacity': 0.16, stroke: isPop ? C.a : C.b, 'stroke-width': 1.4 }, gg);
      T(gg, 558 + k * 84, 465, c, { 'font-size': 13, 'text-anchor': 'middle', fill: C.ink });
      return { el: gg, t0: 20.6 + k * 0.3 };
    });
    TZ.note(g3, '模式図（並べ替えの規則は抄録からは分からない）');

    // ===== scene 4: evaluation =====
    var g4 = S.g[3];
    S.e4 = el('g', {}, g4);
    el('rect', { x: 70, y: 110, width: 300, height: 120, rx: 12, fill: C.panel }, S.e4);
    T(S.e4, 220, 160, '過去のデータで評価', { 'font-size': 17, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(S.e4, 220, 195, '大手デートサイトの記録', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.f4 = el('g', {}, g4);
    el('line', { x1: 380, y1: 170, x2: 440, y2: 170, stroke: C.ink, 'stroke-width': 2 }, S.f4);
    el('path', { d: 'M 440 162 L 452 170 L 440 178 Z', fill: C.ink }, S.f4);
    el('rect', { x: 460, y: 110, width: 330, height: 120, rx: 12, fill: C.bsoft }, S.f4);
    T(S.f4, 625, 160, '実サービスで 9 週間の試行', { 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.f4, 625, 195, '多くの利用者に推薦をメールで送る', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    S.w4 = [];
    for (var w = 0; w < 9; w++) {
      var r = el('rect', { x: 460 + w * 37, y: 250, width: 31, height: 22, rx: 4, fill: C.b }, g4);
      S.w4.push({ el: r, t0: 27.0 + w * 0.2 });
    }
    S.m4 = TZ.panel(g4, 70, 330, '評価の指標：成功率の改善', C.ink, [['推薦に従って連絡したとき、やりとりが成功する見込みが', 15], ['どれだけ上がるか', 15]]);
    TZ.note(g4, '模式図（抄録の記述による）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['成功率の改善がより大きい', '協調フィルタリング'], ['評価', '過去のデータ ＋ 9 週間の試行']],
      venue: 'INT. J. HUMAN-COMPUTER STUDIES 2015', title: ['Collaborative Filtering for People-to-People', 'Recommendation in Online Dating'], tsize: 28,
      sub: 'オンラインデートの人と人の推薦のための協調フィルタリング', authors: ['A. Krzywicki, W. Wobcke, Y. S. Kim, X. Cai,', 'M. Bain, A. Mahidadia, P. Compton'], url: 'doi.org/10.1016/j.ijhcs.2014.12.003'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.a1.setAttribute('opacity', seg(t, 0.8, 1.6));
    S.b1.setAttribute('opacity', seg(t, 2.6, 3.4));
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    S.l2.forEach(function (l) { l.el.setAttribute('opacity', seg(t, l.t0, l.t0 + 0.4)); });
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));
    S.c3.forEach(function (c) { var v = seg(t, 16.6 + c.k * 0.25, 17.0 + c.k * 0.25); c.r.setAttribute('opacity', v); c.tx.setAttribute('opacity', v); });
    S.tree3.nodes.forEach(function (n) { var v = seg(t, 18.4 + n.d * 0.4, 18.8 + n.d * 0.4); n.el.setAttribute('opacity', v); n.tx.setAttribute('opacity', v); });
    S.tree3.edges.forEach(function (e) { var v = seg(t, 18.6 + e.d * 0.4, 19.0 + e.d * 0.4); e.el.setAttribute('opacity', v); e.lb.setAttribute('opacity', v); });
    S.r3.forEach(function (r) { r.el.setAttribute('opacity', seg(t, r.t0, r.t0 + 0.4)); });
    S.e4.setAttribute('opacity', seg(t, 24.6, 25.2));
    S.f4.setAttribute('opacity', seg(t, 26.0, 26.6));
    S.w4.forEach(function (w) { w.el.setAttribute('opacity', seg(t, w.t0, w.t0 + 0.3)); });
    S.m4.setAttribute('opacity', seg(t, 29.2, 30.0));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
