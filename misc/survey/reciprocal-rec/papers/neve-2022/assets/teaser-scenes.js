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
// teaser-scenes.js — Neve, McConville, Photos Are All You Need for Reciprocal Recommendation in Online Dating
// (arXiv 2108.11714 v1; poster at the KDD 2022 workshop OARS). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図; the faces are plain placeholders, not data).
// Scene 4 uses Tables 3 and 4 of the paper (F1 at the best threshold, and AUC); the title card uses the same tables.
// Colours: orange = existing methods that estimate each direction and aggregate (RECON, ImRec, LFRR), Dislike;
//          blue = TIRR, Like/Match.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'これまでの<span class="A">相互推薦</span>の多くは、片方向の選好を2つ推定してから1つの得点にまとめる。まとめ方に決め手はない。', en: '' },
    { ja: 'まず、2枚の写真から Like の確率を出す<span class="B">シャム型ネットワーク</span>を、Like と Dislike の3つ組で事前学習する。', en: '' },
    { ja: '<span class="B">TIRR</span> は写真への好意の履歴を最大 15 件 LSTM で読み、2本の出力を結合してマッチの確率を直接出す。', en: '' },
    { ja: '実データでは TIRR の F1 が 0.87、AUC が 0.91 で、<span class="A">ImRec</span> を大きく、<span class="A">LFRR</span> をわずかに上回った。', en: '' },
    { ja: '写真への好意の履歴を時系列で読み、相互推薦のマッチを1つのモデルで直接予測した研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  // a placeholder photo: rounded frame with a simple head-and-shoulders glyph
  function photo(g, x, y, s, col) {
    var p = el('g', {}, g);
    el('rect', { x: x, y: y, width: s, height: s, rx: Math.min(8, s / 5), fill: C.panel, stroke: col || C.ink, 'stroke-width': 1.6 }, p);
    el('circle', { cx: x + s / 2, cy: y + s * 0.4, r: s * 0.17, fill: col || C.muted, 'fill-opacity': 0.55 }, p);
    el('path', { d: 'M' + (x + s * 0.2) + ' ' + (y + s * 0.92) + ' Q' + (x + s / 2) + ' ' + (y + s * 0.5) + ' ' + (x + s * 0.8) + ' ' + (y + s * 0.92) + ' Z', fill: col || C.muted, 'fill-opacity': 0.55 }, p);
    return p;
  }
  function box(g, x, y, w, h, l1, l2, col, fill) {
    var b = el('g', {}, g);
    el('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: fill || '#fff', stroke: col, 'stroke-width': 2 }, b);
    T(b, x + w / 2, y + (l2 ? h / 2 - 3 : h / 2 + 6), l1, { 'font-size': 15, 'text-anchor': 'middle', fill: col });
    if (l2) T(b, x + w / 2, y + h / 2 + 18, l2, { 'font-size': 13, 'text-anchor': 'middle', fill: C.muted });
    return b;
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var a = el('g', {}, g), ang = Math.atan2(y2 - y1, x2 - x1), k = 9;
    el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.ink, 'stroke-width': 1.8 }, a);
    el('path', { d: 'M' + x2 + ' ' + y2 + ' L' + (x2 - k * Math.cos(ang - 0.4)) + ' ' + (y2 - k * Math.sin(ang - 0.4)) + ' L' + (x2 - k * Math.cos(ang + 0.4)) + ' ' + (y2 - k * Math.sin(ang + 0.4)) + ' Z', fill: col || C.ink }, a);
    return a;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: two one-way scores, then aggregation =====
    var g1 = S.g[0];
    S.u1 = el('g', {}, g1);
    photo(S.u1, 80, 150, 90, C.ink); T(S.u1, 125, 270, '利用者 x', { 'font-size': 15, 'text-anchor': 'middle' });
    photo(S.u1, 440, 150, 90, C.ink); T(S.u1, 485, 270, '利用者 y', { 'font-size': 15, 'text-anchor': 'middle' });
    S.e1 = el('g', {}, g1);
    arrow(S.e1, 180, 175, 430, 175, C.a);
    T(S.e1, 305, 163, 'x が y を好む確率', { 'font-size': 14, 'text-anchor': 'middle', fill: C.a });
    arrow(S.e1, 430, 225, 180, 225, C.a);
    T(S.e1, 305, 250, 'y が x を好む確率', { 'font-size': 14, 'text-anchor': 'middle', fill: C.a });
    S.m1 = el('g', {}, g1);
    arrow(S.m1, 305, 262, 305, 320, C.a);
    box(S.m1, 175, 325, 260, 66, '調和平均などでまとめる', '別々のモデルの得点を後から合成', C.a, '#FCEBDF');
    T(S.m1, 305, 430, '→ 相互の得点', { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'middle', fill: C.a });
    S.p1 = TZ.panel(g1, PX + 20, 150, 'これまでの相互推薦', C.a, [['片方向の得点を2つ出し、', 15], ['あとで1つにまとめる', 15], null, ['どうまとめれば2人の', 15, C.muted], ['互いへの選好になるかは', 15, C.muted], ['はっきりしない', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: pretrained siamese network =====
    var g2 = S.g[1];
    S.a2 = el('g', {}, g2);
    T(S.a2, 70, 100, '写真 1', { 'font-size': 15, fill: C.muted });
    photo(S.a2, 80, 120, 90, C.ink);
    T(S.a2, 70, 260, '写真 2', { 'font-size': 15, fill: C.muted });
    photo(S.a2, 80, 280, 90, C.ink);
    S.n2 = el('g', {}, g2);
    [165, 325].forEach(function (y) {
      el('line', { x1: 176, y1: y, x2: 226, y2: y, stroke: C.ink, 'stroke-width': 1.6 }, S.n2);
      box(S.n2, 230, y - 30, 130, 60, '同じ CNN', '128 次元', C.b, C.bsoft);
    });
    S.d2 = el('g', {}, g2);
    el('line', { x1: 364, y1: 165, x2: 420, y2: 245, stroke: C.ink, 'stroke-width': 1.6 }, S.d2);
    el('line', { x1: 364, y1: 325, x2: 420, y2: 245, stroke: C.ink, 'stroke-width': 1.6 }, S.d2);
    box(S.d2, 424, 215, 150, 60, '差の絶対値から', 'Like の確率', C.b);
    S.t2 = el('g', {}, g2);
    T(S.t2, 70, 430, '学習の3つ組：x が Like した写真 2 枚と Dislike した写真 1 枚', { 'font-size': 15, fill: C.ink });
    photo(S.t2, 80, 450, 46, C.b); photo(S.t2, 136, 450, 46, C.b); photo(S.t2, 192, 450, 46, C.a);
    T(S.t2, 250, 480, 'Like を 1、Dislike を 0 として 2 値の交差エントロピー', { 'font-size': 14, fill: C.muted });
    S.p2 = TZ.panel(g2, PX + 40, 150, 'シャム型ネットワーク', C.b, [['重みを共有する 2 本の CNN', 15], ['ImRec と同じ部品', 15], null, ['25 万人の写真から作った', 15, C.muted], ['50 万個の3つ組で事前学習', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: LSTM over the like history, direct match prediction =====
    var g3 = S.g[2];
    var rows = [['1 本目の履歴', 120], ['2 本目の履歴', 300]];
    var pat = [1, 1, 0, 1, 0, 1, 1, 0];
    S.r3 = rows.map(function (r, k) {
      var g = el('g', {}, g3);
      T(g, 70, r[1] - 14, r[0] + '（最大 15 件）', { 'font-size': 15, fill: C.muted });
      pat.forEach(function (v, i) {
        var col = (k === 0 ? v : 1 - v) ? C.b : C.a;
        photo(g, 70 + i * 30, r[1], 26, col);
      });
      T(g, 70 + 8 * 30 + 4, r[1] + 19, '…', { 'font-size': 16, fill: C.muted });
      el('line', { x1: 340, y1: r[1] + 13, x2: 360, y2: r[1] + 13, stroke: C.ink, 'stroke-width': 1.6 }, g);
      box(g, 364, r[1] - 12, 96, 50, 'LSTM', '', C.b, C.bsoft);
      el('line', { x1: 460, y1: r[1] + 13, x2: 492, y2: r[1] + 13, stroke: C.ink, 'stroke-width': 1.6 }, g);
      box(g, 496, r[1] - 12, 70, 50, '128', '', C.b);
      return g;
    });
    S.c3 = el('g', {}, g3);
    el('line', { x1: 531, y1: 158, x2: 531, y2: 205, stroke: C.ink, 'stroke-width': 1.6 }, S.c3);
    el('line', { x1: 531, y1: 288, x2: 531, y2: 255, stroke: C.ink, 'stroke-width': 1.6 }, S.c3);
    box(S.c3, 476, 205, 110, 50, '結合（256）', '', C.b);
    S.o3 = el('g', {}, g3);
    el('rect', { x: 70, y: 400, width: 516, height: 70, rx: 12, fill: C.bsoft }, S.o3);
    T(S.o3, 328, 430, '全結合層 → マッチの確率', { 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle', fill: C.b });
    T(S.o3, 328, 456, '片方向の得点を後からまとめる段階がない', { 'font-size': 14, 'text-anchor': 'middle', fill: C.ink });
    S.p3 = TZ.panel(g3, PX + 40, 150, 'TIRR', C.b, [['各時点の入力は', 15], ['シャム型ネットワークの出力', 15], ['最後の時点は推定したい相手', 15], null, ['青は Like、橙は Dislike', 15, C.muted], ['（並びは例）', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: Tables 3 and 4 =====
    var g4 = S.g[3];
    T(g4, 70, 70, '最良の閾値での F1 と AUC（論文 Table 3・4）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var data = [['RECON', 0.61, 0.51, C.a], ['ImRec', 0.71, 0.65, C.a], ['LFRR', 0.86, 0.90, C.a], ['TIRR', 0.87, 0.91, C.b]];
    var X0 = 170, X1 = 580, V0 = 0.4, V1 = 1.0, Y0 = 110, RH = 82;
    function sx(v) { return X0 + (v - V0) / (V1 - V0) * (X1 - X0); }
    var yEnd = Y0 + data.length * RH;
    [0.4, 0.6, 0.8, 1.0].forEach(function (v) {
      el('line', { x1: sx(v), x2: sx(v), y1: Y0 - 8, y2: yEnd - 10, stroke: C.hair, 'stroke-width': 1 }, g4);
      T(g4, sx(v), yEnd + 12, v.toFixed(1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: X0, x2: X0, y1: Y0 - 8, y2: yEnd - 10, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    T(g4, X1, yEnd + 36, '横軸は 0.4 から', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    S.b4 = [];
    data.forEach(function (d, i) {
      var y = Y0 + i * RH;
      T(g4, X0 - 12, y + 30, d[0], { 'font-size': 16, 'font-weight': 600, fill: d[3], 'text-anchor': 'end' });
      [['F1', d[1], 1], ['AUC', d[2], 0.45]].forEach(function (m, k) {
        var by = y + k * 30, rect = el('rect', { x: X0, y: by, width: 0, height: 24, fill: d[3], 'fill-opacity': m[2] }, g4);
        var lab = el('text', { x: sx(m[1]) + 8, y: by + 18, 'font-size': 14, 'font-weight': 600, fill: d[3] }, g4);
        lab.textContent = m[0] + ' ' + m[1].toFixed(2);
        S.b4.push({ rect: rect, lab: lab, w: sx(m[1]) - X0, t0: 24.6 + i * 0.7 + k * 0.25 });
      });
    });
    S.p4 = TZ.panel(g4, PX + 40, 150, '写真の履歴だけで', C.b, [['ImRec：F1 0.71 → 0.87', 15], ['LFRR とは F1・AUC とも', 15], ['0.01 の差', 15], null, ['濃い棒が F1、', 15, C.muted], ['薄い棒が AUC', 15, C.muted]]);
    TZ.note(g4, '論文 Table 3・4 の数値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['F1（写真だけ）', '0.87'], ['AUC（対 LFRR）', '0.91 対 0.90']],
      venue: 'KDD 2022 WORKSHOP (OARS)', title: ['Photos Are All You Need for Reciprocal', 'Recommendation in Online Dating'], tsize: 28,
      sub: 'オンラインデートの相互推薦に必要なのは写真だけ', authors: ['James Neve, Ryan McConville'], url: 'arxiv.org/abs/2108.11714'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.u1.setAttribute('opacity', seg(t, 0.6, 1.2));
    S.e1.setAttribute('opacity', seg(t, 1.6, 2.4));
    S.m1.setAttribute('opacity', seg(t, 3.2, 3.9));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    S.a2.setAttribute('opacity', seg(t, 8.6, 9.2));
    S.n2.setAttribute('opacity', seg(t, 9.6, 10.2));
    S.d2.setAttribute('opacity', seg(t, 10.6, 11.2));
    S.t2.setAttribute('opacity', seg(t, 11.6, 12.2));
    S.p2.setAttribute('opacity', seg(t, 12.6, 13.4));
    S.r3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.6 + i * 1.0, 17.2 + i * 1.0)); });
    S.c3.setAttribute('opacity', seg(t, 18.8, 19.4));
    S.o3.setAttribute('opacity', seg(t, 19.8, 20.4));
    S.p3.setAttribute('opacity', seg(t, 20.8, 21.6));
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
