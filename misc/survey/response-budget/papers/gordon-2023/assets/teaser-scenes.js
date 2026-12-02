// ---- shared helpers for the response-budget explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Gordon, Moakler, Zettelmeyer, Close Enough? A Large-Scale Exploration of
// Non-Experimental Approaches to Advertising Measurement (Marketing Science 2023). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses the median lifts in the text/tables of
// arXiv:2201.07055v2: RCT 29/18/5 %, DML 83/58/24 %, SPSM 173/176/64 % (upper/mid/lower funnel).
// Colours: orange = non-experimental estimates; blue = RCT.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '広告を見た人はもともと買いやすいので、<span class="A">見た人と見なかった人の比較</span>は効果を過大に見せる。', en: '' },
    { ja: '実験のテスト群の中で観測データの方法を試し、同じ実験の<span class="B">RCT の答え</span>と比べる。', en: '' },
    { ja: 'DML と傾向スコアマッチングは、5,000 以上の特徴量で見た人と見なかった人の違いを調整する。', en: '' },
    { ja: '1,673 の RCT で、どちらの方法もファネルのどの段階でもリフトを大きく過大評価した。', en: '' },
    { ja: '豊富な特徴量があっても、観測データだけでは広告の効果を確実には推定できなかった。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 680;

  function people(g, x0, y0, cols, rows, fillFn) {
    var out = [];
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      var i = r * cols + c;
      out.push(el('circle', { cx: x0 + c * 26, cy: y0 + r * 26, r: 9, fill: fillFn(i) }, g));
    }
    return out;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    var rnd = H.rng(9), likely = [];
    for (var i = 0; i < 48; i++) likely.push(rnd());

    // ===== scene 1: exposed vs unexposed =====
    var g1 = S.g[0];
    T(g1, 80, 120, '広告を見た人', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    T(g1, 360, 120, '見なかった人', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    S.ex1 = people(g1, 90, 160, 8, 6, function (k) { return likely[k] < 0.55 ? C.a : C.gray; });
    S.un1 = people(g1, 370, 160, 8, 6, function (k) { return likely[k] < 0.18 ? C.a : C.gray; });
    S.n1 = el('g', {}, g1);
    el('circle', { cx: 90, cy: 340, r: 9, fill: C.a }, S.n1);
    T(S.n1, 106, 345, 'もともと買いやすい人', { 'font-size': 15, fill: C.ink });
    T(S.n1, 80, 400, '差には広告の効果と、もともとの違いが混ざる', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    S.p1 = TZ.panel(g1, PX, 140, '選択の偏り', C.a, [['配信の仕組みと利用者の', 15], ['行動で、見る人が決まる', 15]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: design =====
    var g2 = S.g[1];
    function box(g, x, y, w, h, label, col, fill) {
      el('rect', { x: x, y: y, width: w, height: h, rx: 12, fill: fill || '#fff', stroke: col, 'stroke-width': 2 }, g);
      T(g, x + w / 2, y + h / 2 + 6, label, { 'font-size': 16, 'font-weight': 600, fill: col, 'text-anchor': 'middle' });
    }
    box(g2, 80, 110, 500, 50, '実験の対象の利用者（無作為に分ける）', C.ink);
    box(g2, 80, 200, 240, 50, 'テスト群', C.b, C.bsoft);
    box(g2, 340, 200, 240, 50, '対照群（広告なし）', C.ink);
    S.r2 = el('g', {}, g2);
    T(S.r2, 330, 300, 'RCT：テスト群 vs 対照群 → 正解のリフト', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.o2 = el('g', {}, g2);
    box(S.o2, 80, 340, 115, 46, '見た人', C.a);
    box(S.o2, 205, 340, 115, 46, '見なかった人', C.a);
    T(S.o2, 80, 430, '観測データの方法：テスト群の中だけで比べる', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    S.p2 = TZ.panel(g2, PX, 140, '設計', C.b, [['同じ実験で', 15], ['2 つの答えが並ぶ', 15], null, ['563 の実験 →', 15, C.muted], ['1,673 の RCT', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: adjustment =====
    var g3 = S.g[2];
    T(g3, 80, 110, 'ユーザーの特徴量（5,000 以上）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    ['記述的な特徴量', '興味', '推定した行動率', '過去のコンバージョン'].forEach(function (s, k) {
      el('rect', { x: 80 + (k % 2) * 250, y: 135 + Math.floor(k / 2) * 56, width: 230, height: 42, rx: 8, fill: C.panel }, g3);
      T(g3, 95 + (k % 2) * 250, 162 + Math.floor(k / 2) * 56, s, { 'font-size': 15, fill: C.ink });
    });
    S.m3 = el('g', {}, g3);
    el('rect', { x: 80, y: 285, width: 230, height: 54, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, S.m3);
    T(S.m3, 195, 318, 'DML', { 'font-size': 18, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    el('rect', { x: 330, y: 285, width: 230, height: 54, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, S.m3);
    T(S.m3, 445, 312, '層別の傾向スコア', { 'font-size': 16, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(S.m3, 445, 332, 'マッチング（100 層）', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle' });
    T(S.m3, 80, 400, '似た特徴量の「見た人」と「見なかった人」を比べる', { 'font-size': 16, fill: C.ink });
    S.p3 = TZ.panel(g3, PX, 140, '調整の前提', C.a, [['効果に関係する特徴量が', 15], ['そろっていること', 15], null, ['この前提は検証できない', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: median lifts =====
    var g4 = S.g[3];
    T(g4, 70, 70, 'リフトの中央値（arXiv v2 の表から）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var data = [['上位', 29, 83, 173], ['中位', 18, 58, 176], ['下位', 5, 24, 64]];
    var y0 = 430, sc = 1.6, bw = 34;
    el('line', { x1: 90, x2: 620, y1: y0, y2: y0, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.b4 = [];
    data.forEach(function (d, gi) {
      var gx = 110 + gi * 175;
      T(g4, gx + 1.5 * bw + 6, y0 + 28, d[0], { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
      [[d[1], C.b, 1], [d[2], C.a, 1], [d[3], C.a, 0.5]].forEach(function (v, k) {
        var x = gx + k * (bw + 6), h = v[0] * sc;
        var r = el('rect', { x: x, y: y0, width: bw, height: 0, fill: v[1], 'fill-opacity': v[2] }, g4);
        var lab = el('text', { x: x + bw / 2, y: y0 - h - 8, 'font-size': 14, 'font-weight': 650, fill: v[1], 'text-anchor': 'middle' }, g4);
        lab.textContent = v[0] + '%';
        S.b4.push({ r: r, lab: lab, h: h, t0: 24.8 + gi * 0.8 + k * 0.25 });
      });
    });
    var lg = el('g', {}, g4);
    [['RCT', C.b, 1], ['DML', C.a, 1], ['SPSM', C.a, 0.5]].forEach(function (l, k) {
      el('rect', { x: 110 + k * 110, y: 485, width: 16, height: 16, fill: l[1], 'fill-opacity': l[2] }, lg);
      T(lg, 132 + k * 110, 499, l[0], { 'font-size': 15, fill: C.ink });
    });
    S.p4 = TZ.panel(g4, PX + 20, 140, '大きな過大評価', C.a, [['下位（購入など）でも', 15], ['RCT 5% に対し', 15], ['DML 24%、SPSM 64%', 15, C.a, 600], null, ['DML のほうが近いが、', 15, C.muted], ['確実には再現しない', 15, C.muted]]);
    TZ.note(g4, '論文の表の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['基準にした RCT', '1,673'], ['下位のリフト（RCT / DML）', '5% / 24%']],
      venue: 'MARKETING SCIENCE 2023', title: ['Close Enough? A Large-Scale Exploration of Non-', 'Experimental Approaches to Advertising Measurement'], tsize: 24,
      sub: '十分に近いか？広告効果の測定における非実験的な方法の大規模な検証', authors: ['Brett R. Gordon, Robert Moakler, Florian Zettelmeyer'], url: 'doi.org/10.1287/mksc.2022.1413'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var k1 = seg(t, 1.0, 2.4);
    S.ex1.concat(S.un1).forEach(function (c) { c.setAttribute('opacity', k1); });
    S.n1.setAttribute('opacity', seg(t, 3.0, 3.8));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    S.r2.setAttribute('opacity', seg(t, 9.6, 10.4));
    S.o2.setAttribute('opacity', seg(t, 11.0, 11.8));
    S.p2.setAttribute('opacity', seg(t, 12.2, 13.0));
    S.m3.setAttribute('opacity', seg(t, 18.0, 18.8));
    S.p3.setAttribute('opacity', seg(t, 19.6, 20.4));
    S.b4.forEach(function (b) { var k = H.ease(seg(t, b.t0, b.t0 + 0.6)); b.r.setAttribute('height', b.h * k); b.r.setAttribute('y', 430 - b.h * k); b.lab.setAttribute('opacity', seg(t, b.t0 + 0.4, b.t0 + 0.8)); });
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
