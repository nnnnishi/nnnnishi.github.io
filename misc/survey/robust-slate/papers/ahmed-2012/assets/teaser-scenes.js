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
// teaser-scenes.js — Ahmed, Teo, Vishwanathan & Smola, Fair and Balanced: Learning to Present
// News Stories (WSDM 2012). Unofficial explainer.
// Scenes 1-3 are toy examples with numbers set for this page (scene 2 follows eqs. 16-17 of the paper).
// Scene 4 summarises Section 4.2 in words; 85% and 0.5% are printed in the text of the paper.
// Colours: orange = modular part (score regardless of context); blue = submodular part (shrinking gains).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">記事を1件ずつ採点する順位</span>では、上に似た記事があっても点が変わらない。', en: '' },
    { ja: 'クリックの記録だけでは最後のクリックより下を見たかどうかがわからない。', en: '' },
    { ja: '<span class="A">関連度</span>と、覆うほど増分が減る<span class="B">被覆</span>を足し、配合をクリックから学ぶ。', en: '' },
    { ja: '<span class="B">両方を使う得点</span>は被覆だけの得点を2つの指標で上回った。', en: '' },
    { ja: 'どの特徴で重なりを避けるかを、人が決めずにデータから学ぶ。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 25, 33, 40];
  var PX = 690;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 80, 66, '地震のニュース', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    T(g1, 440, 66, '1件ずつの得点', { 'font-size': 16, fill: C.a });
    S.r1 = [['被害の状況（A 紙）', 0.9], ['被害の状況（B 紙）', 0.88], ['原発への影響', 0.6], ['経済への影響', 0.5]].map(function (r, i) {
      var g = el('g', {}, g1), y = 90 + i * 100, dup = i === 1;
      el('rect', { x: 80, y: y, width: 330, height: 74, rx: 10, fill: '#fff', stroke: C.gray, 'stroke-width': 1.8 }, g);
      T(g, 100, y + 45, r[0], { 'font-size': 20, 'font-weight': 600, fill: C.ink });
      var b = el('rect', { x: 440, y: y + 22, width: 0, height: 30, fill: C.a }, g);
      var l = T(g, 452 + r[1] * 150, y + 44, r[1].toFixed(2), { 'font-size': 18, 'font-weight': 650, fill: C.a });
      return { g: g, b: b, l: l, w: r[1] * 150 };
    });
    S.h1 = el('rect', { x: 72, y: 182, width: 346, height: 90, rx: 14, fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '8 6' }, g1);
    S.p1 = TZ.panel(g1, PX, 170, '2件目は同じ内容', C.a, [['1件目を読んだ人には', 16], ['新しい情報が少ない', 16], null, ['それでも得点は', 16], ['高いまま', 16]]);
    TZ.note(g1, '模式図（記事と得点は解説者が置いた）');

    // ===== scene 2 =====
    var g2 = S.g[1], clk = [1, 0, 1, 0, 0];
    S.r2 = clk.map(function (c, i) {
      var g = el('g', {}, g2), y = 60 + i * 80;
      el('rect', { x: 80, y: y, width: 300, height: 60, rx: 10, fill: c ? C.bsoft : '#fff', stroke: c ? C.b : C.gray, 'stroke-width': 1.8 }, g);
      T(g, 100, y + 38, (i + 1) + '件目', { 'font-size': 20, 'font-weight': 600, fill: c ? C.b : C.ink });
      T(g, 360, y + 37, c ? 'クリック' : 'なし', { 'font-size': 17, 'font-weight': c ? 650 : 400, fill: c ? C.b : C.muted, 'text-anchor': 'end' });
      return g;
    });
    S.v2 = clk.map(function (c, i) {
      return T(g2, 404, 60 + i * 80 + 38, i < 3 ? '見た' : '見た？', { 'font-size': 19, 'font-weight': 600, fill: i < 3 ? C.ink : C.a });
    });
    T(g2, 560, 66, 'どこまで見たかの確率', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    S.q2 = [[3, 0.5562], [4, 0.1168], [5, 0.3270]].map(function (q) {
      var y = 60 + (q[0] - 1) * 80;
      T(g2, 560, y + 37, q[0] + '件目まで', { 'font-size': 17, fill: C.ink });
      var b = el('rect', { x: 660, y: y + 14, width: 0, height: 32, fill: C.b }, g2);
      var l = T(g2, 670 + q[1] * 330, y + 37, q[1].toFixed(2), { 'font-size': 18, 'font-weight': 650, fill: C.b });
      return { b: b, l: l, w: q[1] * 330 };
    });
    S.p2 = TZ.panel(g2, 560, 110, '', C.ink, [['3件目をクリックしたので、', 16, C.muted], ['3件目までは必ず見ている', 16, C.muted]]);
    TZ.note(g2, '模式図（見る確率とクリックの確率は解説者が置いた）');

    // ===== scene 3 =====
    var g3 = S.g[2];
    T(g3, 90, 62, '同じ特徴の記事を続けて足したときの増分', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    el('line', { x1: 90, x2: 600, y1: 400, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    S.b3 = [0, 1, 2, 3].map(function (k) {
      var x = 115 + k * 122;
      T(g3, x + 42, 430, (k + 1) + '件目', { 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' });
      return { a: el('rect', { x: x, width: 84, y: 400, height: 0, fill: C.a }, g3), b: el('rect', { x: x, width: 84, y: 400, height: 0, fill: C.b }, g3),
        l: el('text', { x: x + 42, y: 390, 'font-size': 18, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g3), k: k };
    });
    T(g3, PX, 130, '重みの配合', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    T(g3, PX, 176, '関連度 a', { 'font-size': 17, 'font-weight': 600, fill: C.a });
    T(g3, PX, 216, '被覆 b', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    S.wa = el('text', { x: 790, y: 176, 'font-size': 20, 'font-weight': 700, fill: C.a }, g3);
    S.wb = el('text', { x: 790, y: 216, 'font-size': 20, 'font-weight': 700, fill: C.b }, g3);
    el('line', { x1: PX, x2: PX + 220, y1: 262, y2: 262, stroke: C.gray, 'stroke-width': 5, 'stroke-linecap': 'round' }, g3);
    S.k3 = el('circle', { cx: PX, cy: 262, r: 11, fill: C.ink }, g3);
    S.p3 = [TZ.panel(g3, PX, 330, '', C.ink, [['関連度だけなら、', 17], ['何件目でも同じ', 17]]),
            TZ.panel(g3, PX, 330, '', C.ink, [['被覆の割合が増えると、', 17], ['後の記事ほど小さい', 17]]),
            TZ.panel(g3, PX, 330, '', C.ink, [['被覆だけなら、', 17], ['4件目はほぼ価値がない', 17]])];
    TZ.note(g3, '模式図（重みは解説者が置いた。被覆は 1 − e の −z 乗）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    [['比べたもの', 60], ['良かったほう', 300], ['比べた相手', 640]].forEach(function (h) { T(g4, h[1], 58, h[0], { 'font-size': 16, fill: C.muted }); });
    S.r4 = [['利用者のモデル', 'SVCM', 'TDN、SUM+、CCM+'], ['得点', '関連度 ＋ 被覆', '被覆だけ'], ['最適化', '確率的勾配法', '乗法的な更新'], ['重み', '利用者と出来事ごと', '共通の重みだけ']].map(function (r, i) {
      var g = el('g', {}, g4), y = 108 + i * 66;
      if (i === 1) el('rect', { x: 44, y: y - 38, width: 872, height: 58, rx: 10, fill: C.bsoft }, g);
      T(g, 60, y, r[0], { 'font-size': 18, 'font-weight': 600, fill: C.ink });
      T(g, 300, y, r[1], { 'font-size': 23, 'font-weight': 700, fill: C.b });
      T(g, 640, y, r[2], { 'font-size': 19, fill: C.ink });
      if (i === 2) el('line', { x1: 60, x2: 900, y1: y + 26, y2: y + 26, stroke: C.hair, 'stroke-width': 1.5 }, g);
      return g;
    });
    T(g4, 60, 388, '0 になった重みの割合', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.z4 = [['乗法的な更新', 85, C.a, '85%'], ['確率的勾配法', 0.5, C.b, '0.5%']].map(function (r, i) {
      var y = 408 + i * 40;
      T(g4, 60, y + 21, r[0], { 'font-size': 16, fill: C.ink });
      var b = el('rect', { x: 200, y: y, width: 0, height: 28, fill: r[2] }, g4);
      var l = T(g4, 210 + r[1] * 5, y + 21, r[3], { 'font-size': 18, 'font-weight': 650, fill: r[2] });
      return { b: b, l: l, w: r[1] * 5 };
    });
    TZ.note(g4, '論文の 4.2 節の文章から作成');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['利用者のモデル', '見た範囲を確率で補う'], ['得点', '関連度と被覆の配合']],
      venue: 'WSDM 2012', title: ['Fair and Balanced:', 'Learning to Present News Stories'],
      sub: '公平でバランスよく：ニュース記事の見せ方を学ぶ', authors: ['Amr Ahmed, Choon Hui Teo,', 'S. V. N. Vishwanathan, Alex Smola'], url: 'doi.org/10.1145/2124295.2124337'
    });
    return S;
  }

  function bars(items, t, t0, dt) {
    items.forEach(function (b, i) {
      b.b.setAttribute('width', b.w * seg(t, t0 + i * dt, t0 + i * dt + 0.7));
      b.l.setAttribute('opacity', seg(t, t0 + i * dt + 0.5, t0 + i * dt + 0.9));
    });
  }
  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.r1.forEach(function (r, i) { r.g.setAttribute('opacity', seg(t, 0.6 + i * 0.4, 1 + i * 0.4)); });
    bars(S.r1, t, 2.2, 0.3);
    S.h1.setAttribute('opacity', seg(t, 4, 4.5)); S.p1.setAttribute('opacity', seg(t, 4.2, 4.8));
    S.r2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.5 + i * 0.25, 8.9 + i * 0.25)); });
    S.v2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 10 + i * 0.25, 10.4 + i * 0.25)); });
    S.p2.setAttribute('opacity', seg(t, 11.2, 11.7)); bars(S.q2, t, 11.8, 0.4);
    // scene 3: s sweeps from relevance only (0) to coverage only (1)
    var s = seg(t, 18.6, 23.6), a = 0.5 * (1 - s), b = s, grow = seg(t, 16.8, 17.6), K = 480;
    S.b3.forEach(function (o) {
      var ha = a * K * grow, hb = b * (Math.exp(-o.k) - Math.exp(-o.k - 1)) * K * grow;
      o.a.setAttribute('y', 400 - ha); o.a.setAttribute('height', ha);
      o.b.setAttribute('y', 400 - ha - hb); o.b.setAttribute('height', hb);
      o.l.setAttribute('y', 390 - ha - hb); o.l.textContent = ((ha + hb) / K).toFixed(2);
    });
    S.wa.textContent = a.toFixed(2); S.wb.textContent = b.toFixed(2); S.k3.setAttribute('cx', PX + 220 * s);
    S.p3[0].setAttribute('opacity', seg(t, 17.2, 17.6) * (1 - seg(t, 19.2, 19.5)));
    S.p3[1].setAttribute('opacity', seg(t, 19.5, 19.8) * (1 - seg(t, 22.8, 23.1)));
    S.p3[2].setAttribute('opacity', seg(t, 23.1, 23.4));
    S.r4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 25.7 + i * 0.6, 26.2 + i * 0.6)); });
    bars(S.z4, t, 28.4, 0.4);
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
