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
// teaser-scenes.js — Rolnick et al., Randomized Experimental Design via Geographic Clustering (KDD 2019;
// read as arXiv 1611.03780). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses Table 1(b) and Table 3 of the paper
// (US highly mobile: share of queries in clusters with Q >= 0.8 = 86 / 81 / 60 %; cut size 4 / 7 / 15 %).
// Colours: orange = cookie randomisation / boundary crossing; blue = GeoCUTS.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'cookie 単位で割り当てると、<span class="A">同じ人が処置群にも対照群にも入る</span>ことがある。', en: '' },
    { ja: '地域単位にしても、<span class="A">境界をまたいで動く人</span>は両方の処置を受け、推定が偏る。', en: '' },
    { ja: '<span class="B">GeoCUTS</span> は移動のグラフを、切る辺が少なく大きさのそろった塊に分ける。', en: '' },
    { ja: '米国では人手で作られた DMA と同程度にまとまり、格子よりずっと良い。', en: '' },
    { ja: '移動のデータから、ジオ実験に使う地域そのものを作る。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function person(g, x, y, color) {
    el('circle', { cx: x, cy: y - 22, r: 14, fill: color }, g);
    el('path', { d: 'M' + (x - 22) + ' ' + (y + 22) + ' Q' + x + ' ' + (y - 14) + ' ' + (x + 22) + ' ' + (y + 22) + ' Z', fill: color }, g);
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: one person, two cookies, two arms =====
    var g1 = S.g[0];
    person(g1, 120, 280, C.gray);
    T(g1, 120, 330, '1人の利用者', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    S.dev1 = [[250, 190, 'スマートフォン'], [250, 370, 'PC']].map(function (d) {
      var g = el('g', {}, g1);
      el('line', { x1: 150, y1: 270, x2: d[0] - 50, y2: d[1], stroke: C.gray, 'stroke-width': 2 }, g);
      el('rect', { x: d[0] - 48, y: d[1] - 26, width: 96, height: 52, rx: 8, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g);
      T(g, d[0], d[1] + 6, d[2], { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
      return g;
    });
    S.arm1 = [[470, 190, '処置群', 'cookie A'], [470, 370, '対照群', 'cookie B']].map(function (d) {
      var g = el('g', {}, g1);
      el('line', { x1: 300, y1: d[1], x2: d[0] - 70, y2: d[1], stroke: C.a, 'stroke-width': 2.5 }, g);
      el('rect', { x: d[0] - 68, y: d[1] - 28, width: 136, height: 56, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, g);
      T(g, d[0], d[1] + 6, d[2], { 'font-size': 17, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
      T(g, 360, d[1] - 10, d[3], { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
      return g;
    });
    S.p1 = TZ.panel(g1, PX + 40, 200, 'cookie は人ではない', C.a, [['cookie の削除、複数の端末、', 15], ['ログインしない検索', 15], null, ['同じ人が両群に入る', 15, C.a, 600]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: regions and a moving user =====
    var g2 = S.g[1];
    el('path', { d: 'M60 110 L300 90 L330 250 L290 450 L70 440 Z', fill: C.bsoft, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('path', { d: 'M300 90 L560 120 L540 430 L290 450 L330 250 Z', fill: '#fff', stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, 180, 140, '地域1（処置）', { 'font-size': 16, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    T(g2, 440, 160, '地域2（対照）', { 'font-size': 16, 'font-weight': 600, fill: C.muted, 'text-anchor': 'middle' });
    S.path2 = [[160, 320], [240, 300], [330, 300], [420, 320], [470, 360]];
    var d2 = S.path2.map(function (p, i) { return (i ? 'L' : 'M') + p[0] + ' ' + p[1]; }).join(' ');
    S.trail2 = el('path', { d: d2, fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '6 6', opacity: 0 }, g2);
    S.dot2 = el('circle', { cx: 160, cy: 320, r: 11, fill: C.a }, g2);
    T(g2, 150, 360, '自宅', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g2, 480, 395, '職場', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, PX, 180, '境界をまたぐ移動', C.a, [['1人が両方の処置を受ける', 15], ['（SUTVA が崩れる）', 15, C.muted], null, ['平均の差に偏りが出る', 15, C.a, 600]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: movement graph cut into clusters =====
    var g3 = S.g[2];
    var NX = 6, NY = 4, GX = 80, GY = 120, DX = 85, DY = 90;
    // cluster of each node (3 balanced clusters of 8 nodes)
    var cl = [0, 0, 0, 1, 1, 1,
              0, 0, 0, 1, 1, 1,
              2, 2, 0, 0, 1, 1,
              2, 2, 2, 2, 2, 2];
    var rnd = H.rng(7);
    S.edges3 = [];
    function nid(i, j) { return j * NX + i; }
    for (var j = 0; j < NY; j++) for (var i = 0; i < NX; i++) {
      [[1, 0], [0, 1]].forEach(function (d) {
        var i2 = i + d[0], j2 = j + d[1];
        if (i2 >= NX || j2 >= NY) return;
        var same = cl[nid(i, j)] === cl[nid(i2, j2)];
        var w = same ? 3 + rnd() * 4 : 1 + rnd() * 1.2;
        S.edges3.push({ cut: !same, e: el('line', { x1: GX + i * DX, y1: GY + j * DY, x2: GX + i2 * DX, y2: GY + j2 * DY, stroke: C.gray, 'stroke-width': w }, g3) });
      });
    }
    S.nodes3 = [];
    for (var k = 0; k < NX * NY; k++) {
      S.nodes3.push({ c: cl[k], e: el('circle', { cx: GX + (k % NX) * DX, cy: GY + Math.floor(k / NX) * DY, r: 12, fill: C.ink }, g3) });
    }
    S.p3 = TZ.panel(g3, PX + 20, 160, 'GeoCUTS', C.b, [['辺の太さ = 行き来の量', 15], null, ['大きさをそろえて', 15, C.ink, 600], ['切る辺の重みを最小に', 15, C.ink, 600], null, ['米国で約 200 クラスタ', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: results =====
    var g4 = S.g[3];
    T(g4, 80, 90, 'Q ≥ 0.8 のクラスタに入る検索の割合（米国・よく動く）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    T(g4, 80, 330, '切られる辺の重みの割合（米国）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var rows = [['GeoCUTS', 86, 4, C.b], ['DMA', 81, 7, C.muted], ['格子', 60, 15, C.a]];
    S.bars4 = [];
    rows.forEach(function (r, i) {
      var y = 120 + i * 50;
      T(g4, 200, y + 24, r[0], { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: 215, y: y + 6, width: 0, height: 26, fill: r[3] }, g4);
      var lab = T(g4, 215 + r[1] * 5 + 8, y + 26, r[1] + '%', { 'font-size': 15, 'font-weight': 600, fill: r[3] });
      S.bars4.push({ rect: rect, lab: lab, w: r[1] * 5, t0: 25 + i * 0.5 });
      var y2 = 360 + i * 44;
      T(g4, 200, y2 + 22, r[0], { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
      var rect2 = el('rect', { x: 215, y: y2 + 6, width: 0, height: 24, fill: r[3] }, g4);
      var lab2 = T(g4, 215 + r[2] * 20 + 8, y2 + 24, r[2] + '%', { 'font-size': 15, 'font-weight': 600, fill: r[3] });
      S.bars4.push({ rect: rect2, lab: lab2, w: r[2] * 20, t0: 28 + i * 0.5 });
    });
    S.p4 = TZ.panel(g4, 760, 130, '結果', C.b, [['DMA と同程度', 15], ['格子より良い', 15], null, ['フランスでも', 15, C.muted], ['格子より良い', 15, C.muted]]);
    TZ.note(g4, '論文の表1(b)と表3の値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['切られる辺の重み', '4%（DMA は 7%）'], ['米国のクラスタ数', '約 200']],
      venue: 'KDD 2019', title: ['Randomized Experimental Design', 'via Geographic Clustering'], tsize: 30,
      sub: '地理的なクラスタリングによるランダム化実験の設計',
      authors: ['D. Rolnick, K. Aydin, J. Pouget-Abadie,', 'S. Kamali, V. Mirrokni, A. Najmi'], url: 'doi.org/10.1145/3292500.3330778'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.dev1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 1.0 + i * 0.6, 1.6 + i * 0.6)); });
    S.arm1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 2.8 + i * 0.8, 3.4 + i * 0.8)); });
    S.p1.setAttribute('opacity', seg(t, 5.0, 5.8));
    // moving dot along the path, back and forth
    var P = S.path2, u = seg(t, 9.2, 12.6);
    var L = P.length - 1, f = u * L, k = Math.min(L - 1, Math.floor(f)), r = f - k;
    S.dot2.setAttribute('cx', P[k][0] + (P[k + 1][0] - P[k][0]) * r);
    S.dot2.setAttribute('cy', P[k][1] + (P[k + 1][1] - P[k][1]) * r);
    S.trail2.setAttribute('opacity', seg(t, 9.2, 10.0));
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.8));
    var cut = seg(t, 19.0, 20.5);
    var cols = [C.b, '#7C9CE8', '#123A9E'];
    S.nodes3.forEach(function (n) { n.e.setAttribute('fill', cut > 0.5 ? cols[n.c] : C.ink); });
    S.edges3.forEach(function (e) {
      if (e.cut) { e.e.setAttribute('stroke', cut > 0.5 ? C.a : C.gray); e.e.setAttribute('stroke-dasharray', cut > 0.5 ? '4 5' : 'none'); e.e.setAttribute('opacity', 1 - 0.5 * cut); }
      else e.e.setAttribute('stroke', H.mix(C.gray, C.b, cut));
    });
    S.p3.setAttribute('opacity', seg(t, 17.0, 17.8));
    TZ.renderBars(S.bars4, t);
    S.p4.setAttribute('opacity', seg(t, 30.0, 30.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
