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
// teaser-scenes.js — Grbovic, Cheng, Real-time Personalization using Embeddings for Search Ranking at Airbnb
// (KDD 2018). Unofficial explainer.
// The paper's full text could not be read. Scenes 1-3 are schematics of the method as described in the authors'
// Airbnb tech blog post (March 2018). Scene 4 uses the numbers reported in that blog post, not the paper.
// Colours: orange = skipped listings; blue = listing embeddings, clicked listings and the booked listing.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'ゲストが検索中にクリックした物件の並びを、1 つの文のように扱う。', en: '' },
    { ja: '<span class="B">予約した物件</span>を全体の文脈に、同じ市場の物件を負例に足して、物件の埋め込みを学ぶ。', en: '' },
    { ja: '検索順位では、直近に<span class="B">クリックした物件</span>に近い物件を上げ、<span class="A">見送った物件</span>に近い物件を下げる。', en: '' },
    { ja: '著者らのブログでは、埋め込みで選ぶ類似物件の欄のクリック率が 21% 上がった。', en: '' },
    { ja: '閲覧の履歴から学ぶ埋め込みを、双方向の市場の検索順位に導入した産業の事例。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 660;

  function house(g, x, y, color, label, fill) {
    var gg = el('g', {}, g);
    el('path', { d: 'M' + (x - 22) + ' ' + (y - 2) + ' L' + x + ' ' + (y - 22) + ' L' + (x + 22) + ' ' + (y - 2) + ' Z', fill: fill || '#fff', stroke: color, 'stroke-width': 2, 'stroke-linejoin': 'round' }, gg);
    el('rect', { x: x - 17, y: y - 2, width: 34, height: 26, fill: fill || '#fff', stroke: color, 'stroke-width': 2 }, gg);
    if (label) T(gg, x, y + 46, label, { 'font-size': 13, 'text-anchor': 'middle', fill: C.muted });
    return gg;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: a click session =====
    var g1 = S.g[0];
    T(g1, 70, 130, 'ある検索のセッション（30 分を超えて間があくと区切る）', { 'font-size': 15, fill: C.muted });
    S.h1 = [];
    for (var i = 0; i < 6; i++) {
      var last = i === 5;
      S.h1.push(house(g1, 110 + i * 92, 220, last ? C.b : C.ink, last ? '予約' : 'クリック ' + (i + 1), last ? C.bsoft : null));
    }
    S.w1 = el('g', {}, g1);
    T(S.w1, 70, 340, '物件の並び ＝ 単語の並び', { 'font-size': 20, 'font-weight': 650, fill: C.b });
    T(S.w1, 70, 376, 'word2vec のように、文脈の近い物件を近いベクトルにする', { 'font-size': 16, fill: C.ink });
    S.p1 = TZ.panel(g1, PX, 120, 'セッション', C.ink, [['物件の ID の並び', 15], null, ['ブログでは', 15, C.muted], ['8 億を超えるセッション', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: skip-gram with global context and market negatives =====
    var g2 = S.g[1];
    var xs = [100, 190, 280, 370, 460];
    S.h2 = xs.map(function (x, k) { return house(g2, x, 170, k === 2 ? C.b : C.ink, k === 2 ? '中心' : '', k === 2 ? C.bsoft : null); });
    S.win2 = el('rect', { x: 60, y: 130, width: 440, height: 104, rx: 12, fill: 'none', stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, g2);
    S.wl2 = T(g2, 280, 262, '窓の中の物件 ＝ 正例の文脈', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    S.bk2 = el('g', {}, g2);
    house(S.bk2, 120, 330, C.b, '', C.b);
    T(S.bk2, 160, 330, '予約した物件：窓の外でも全体の文脈に入れる', { 'font-size': 15, fill: C.b, 'font-weight': 600 });
    S.ng2 = el('g', {}, g2);
    house(S.ng2, 120, 410, C.a, '');
    T(S.ng2, 160, 410, '同じ市場の物件：負例に足す', { 'font-size': 15, fill: C.a, 'font-weight': 600 });
    T(S.ng2, 160, 434, 'ランダムな負例だけでは市場の中の違いを学べない', { 'font-size': 13, fill: C.muted });
    S.p2 = TZ.panel(g2, PX, 120, 'スキップグラム', C.b, [['窓は前後 5 件', 15], ['負例をサンプリング', 15], null, ['32 次元の埋め込み', 15, C.muted], ['（ブログ）', 15, C.muted]]);
    TZ.note(g2, '模式図（ブログの説明から作図）');

    // ===== scene 3: real-time ranking features =====
    var g3 = S.g[2];
    T(g3, 70, 96, '埋め込みの空間（模式）', { 'font-size': 15, fill: C.muted });
    el('rect', { x: 70, y: 110, width: 520, height: 330, rx: 12, fill: '#fff', stroke: C.hair }, g3);
    S.cl3 = [[170, 200], [210, 240], [150, 260]].map(function (p) { return el('circle', { cx: p[0], cy: p[1], r: 11, fill: C.b }, g3); });
    S.sk3 = [[470, 330], [510, 370], [450, 390]].map(function (p) { return el('circle', { cx: p[0], cy: p[1], r: 11, fill: C.a }, g3); });
    S.lb3 = el('g', {}, g3);
    T(S.lb3, 110, 160, '直近にクリック', { 'font-size': 14, fill: C.b, 'font-weight': 600 });
    T(S.lb3, 420, 300, '直近に見送り', { 'font-size': 14, fill: C.a, 'font-weight': 600 });
    S.c3 = [{ p: [240, 210], up: true }, { p: [410, 350], up: false }].map(function (c) {
      var gg = el('g', {}, g3);
      el('circle', { cx: c.p[0], cy: c.p[1], r: 12, fill: '#fff', stroke: C.ink, 'stroke-width': 2 }, gg);
      T(gg, c.up ? c.p[0] + 22 : c.p[0] - 22, c.p[1] + 5, c.up ? '候補：順位を上げる' : '候補：順位を下げる', { 'font-size': 14, fill: c.up ? C.b : C.a, 'font-weight': 600, 'text-anchor': c.up ? 'start' : 'end' });
      return gg;
    });
    S.p3 = TZ.panel(g3, PX, 120, 'リアルタイムの特徴', C.b, [['EmbClickSim：', 15, C.b, 600], ['クリックした物件との近さ', 15], ['EmbSkipSim：', 15, C.a, 600], ['見送った物件との近さ', 15], null, ['直近 2 週間の履歴', 15, C.muted]]);
    TZ.note(g3, '模式図（ブログの説明から作図）');

    // ===== scene 4: blog numbers =====
    var g4 = S.g[3];
    T(g4, 70, 64, '類似物件の欄の A/B テスト（著者らのブログ）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.c4 = [['類似物件の欄のクリック率', '+21%'], ['予約した物件を欄で見つけたゲスト', '+4.9%']].map(function (c, i) {
      var gg = el('g', {}, g4), y = 120 + i * 150;
      el('rect', { x: 120, y: y, width: 480, height: 110, rx: 14, fill: C.bsoft }, gg);
      T(gg, 360, y + 44, c[0], { 'font-size': 17, fill: C.b, 'text-anchor': 'middle' });
      T(gg, 360, y + 88, c[1], { 'font-size': 34, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
      return gg;
    });
    S.n4 = T(g4, 120, 440, '検索順位の特徴は 2017 年夏に導入（ブログに数値はない）', { 'font-size': 15, fill: C.ink });
    S.p4 = TZ.panel(g4, PX, 120, '注意', C.a, [['論文本文は読めておらず、', 15], ['数値はブログによる', 15], null, ['論文の数値と同じかは', 15, C.muted], ['確かめていない', 15, C.muted]]);
    TZ.note(g4, '著者らのブログ（2018 年 3 月）の数値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['埋め込みを学ぶ材料', 'クリックのセッション'], ['使い道', '類似物件と検索順位']],
      venue: 'KDD 2018', title: ['Real-time Personalization using Embeddings', 'for Search Ranking at Airbnb'], tsize: 30,
      sub: '埋め込みを使った Airbnb の検索順位のリアルタイムの個人化', authors: ['Mihajlo Grbovic, Haibin Cheng'], url: 'doi.org/10.1145/3219819.3219885'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.h1.forEach(function (h, i) { h.setAttribute('opacity', seg(t, 0.8 + i * 0.4, 1.2 + i * 0.4)); });
    S.w1.setAttribute('opacity', seg(t, 3.8, 4.4));
    S.p1.setAttribute('opacity', seg(t, 5.0, 5.8));
    S.h2.forEach(function (h, i) { h.setAttribute('opacity', seg(t, 8.4 + i * 0.2, 8.8 + i * 0.2)); });
    S.win2.setAttribute('opacity', seg(t, 9.6, 10.2));
    S.wl2.setAttribute('opacity', seg(t, 9.8, 10.4));
    S.bk2.setAttribute('opacity', seg(t, 11.0, 11.6));
    S.ng2.setAttribute('opacity', seg(t, 12.4, 13.0));
    S.p2.setAttribute('opacity', seg(t, 13.4, 14.2));
    S.cl3.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 16.6 + i * 0.2, 17.0 + i * 0.2)); });
    S.sk3.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 17.4 + i * 0.2, 17.8 + i * 0.2)); });
    S.lb3.setAttribute('opacity', seg(t, 17.6, 18.2));
    S.c3.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 18.8 + i * 1.0, 19.4 + i * 1.0)); });
    S.p3.setAttribute('opacity', seg(t, 20.8, 21.6));
    S.c4.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 24.6 + i * 1.0, 25.2 + i * 1.0)); });
    S.n4.setAttribute('opacity', seg(t, 26.8, 27.4));
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
