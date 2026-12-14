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
// teaser-scenes.js — Gordon, Moakler & Zettelmeyer, Close Enough? A Large-Scale Exploration of
// Non-Experimental Approaches to Advertising Measurement (Marketing Science 2023; read as arXiv v2).
// Unofficial explainer. Scene 1 is a schematic; the numbers in scenes 2-4 are taken from the text and
// tables of the paper (median lifts by funnel, Table 3 shares), not read off figures.
// Colours: blue = RCT benchmark; orange = non-experimental estimates (DML, SPSM).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;
  var A2 = '#E8956B';   // lighter orange for DML next to SPSM

  var CAPTIONS = [
    { ja: '実験をしないキャンペーンを再現し、<span class="A">試験群の中の接触者と非接触者</span>を比べる観察手法を、<span class="B">RCT</span> と突き合わせる。', en: '' },
    { ja: 'Facebook の663本の実験から1,673件の RCT を作り、5,000超の特徴量で観察手法を当てはめた。', en: '' },
    { ja: 'リフトの中央値は <span class="B">RCT の 29%・18%・5%</span> に対し、<span class="A">DML・SPSM はその数倍</span>だった。', en: '' },
    { ja: 'RCT のリフトが有意な実験の <span class="A">SPSM で91%、DML で75%</span> が、RCT と統計的に異なった。', en: '' },
    { ja: '豊富なデータと柔軟なモデルでも、配信による選択は打ち消せなかった。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];

  function box(g, x, y, w, h, fill, stroke, l1, l2, col) {
    var b = el('g', {}, g);
    el('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: fill, stroke: stroke, 'stroke-width': 1.8 }, b);
    T(b, x + w / 2, y + h / 2 - (l2 ? 4 : -6), l1, { 'font-size': 17, 'font-weight': 650, fill: col || C.ink, 'text-anchor': 'middle' });
    if (l2) T(b, x + w / 2, y + h / 2 + 22, l2, { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    return b;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: who is compared =====
    var g1 = S.g[0];
    S.s1 = [];
    S.s1.push(box(g1, 60, 110, 840, 64, C.panel, C.hair, '広告主が狙った利用者', ''));
    var gTest = el('g', {}, g1);
    box(gTest, 60, 220, 600, 70, C.bsoft, C.b, '試験群 Z = 1', '中央値で利用者の 90%', C.b);
    box(gTest, 680, 220, 220, 70, C.bsoft, C.b, '対照群 Z = 0', '広告を出さない', C.b);
    S.s1.push(gTest);
    var gExp = el('g', {}, g1);
    box(gExp, 60, 340, 440, 76, '#FCEBDF', C.a, '接触者 W = 1', '試験群の中の中央値 77%', C.a);
    box(gExp, 520, 340, 140, 76, '#FCEBDF', C.a, '非接触者', 'W = 0', C.a);
    S.s1.push(gExp);
    var gX = el('g', {}, g1);
    el('line', { x1: 690, y1: 228, x2: 890, y2: 282, stroke: C.a, 'stroke-width': 3 }, gX);
    T(gX, 790, 320, '観察手法では使わない', { 'font-size': 15, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    T(gX, 360, 460, '特徴量 X で調整して接触者と非接触者を比べる（SPSM・DML）', { 'font-size': 16, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    S.s1.push(gX);
    TZ.note(g1, '模式図（割合は実験の中央値）');

    // ===== scene 2: scale =====
    var g2 = S.g[1];
    var cards = [[663, '本の実験（処置と対照の組）', ''], [1673, '件の RCT（実験 × 結果指標）', ''], [79, '億の利用者と実験の組', '約'], [384, '億のインプレッション', ''], [5000, 'を超える利用者の特徴量', '']];
    S.c2 = cards.map(function (c, i) {
      var col = i % 2, row = Math.floor(i / 2), x = 90 + col * 420, y = 120 + row * 120;
      if (i === 4) { x = 300; }
      var g = el('g', {}, g2);
      el('rect', { x: x, y: y, width: 360, height: 92, rx: 12, fill: i < 2 ? C.bsoft : C.panel }, g);
      var num = el('text', { x: x + 24, y: y + 58, 'font-size': 36, 'font-weight': 650, fill: i < 2 ? C.b : C.ink }, g);
      T(g, x + 24, y + 82, c[1], { 'font-size': 15, fill: C.muted });
      return { g: g, num: num, v: c[0], pre: c[2], dec: i === 2 || i === 3 };
    });
    TZ.note(g2, '2019年11月〜2020年3月に米国で始まった実験');

    // ===== scene 3: median lifts by funnel =====
    var g3 = S.g[2];
    var bx0 = 140, bx1 = 760, vmax = 180;
    function sx(v) { return bx0 + v / vmax * (bx1 - bx0); }
    [0, 50, 100, 150].forEach(function (v) {
      el('line', { x1: sx(v), x2: sx(v), y1: 100, y2: 462, stroke: C.hair, 'stroke-width': 1 }, g3);
      T(g3, sx(v), 486, v + '%', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: bx0, x2: bx0, y1: 100, y2: 462, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    var rows = [['上部', 29, 83, 173], ['中部', 18, 58, 176], ['下部', 5, 24, 64]];
    S.b3 = [];
    rows.forEach(function (r, i) {
      var y = 112 + i * 120;
      T(g3, bx0 - 14, y + 50, r[0], { 'font-size': 17, 'font-weight': 650, fill: C.ink, 'text-anchor': 'end' });
      [[r[1], C.b, 'RCT'], [r[2], A2, 'DML'], [r[3], C.a, 'SPSM']].forEach(function (b, j) {
        var yy = y + j * 32;
        var rect = el('rect', { x: bx0, y: yy, width: 0, height: 26, fill: b[1] }, g3);
        var lab = T(g3, sx(b[0]) + 8, yy + 19, b[2] + ' ' + b[0] + '%', { 'font-size': 15, 'font-weight': 600, fill: b[1] === A2 ? '#B4532A' : b[1] });
        S.b3.push({ rect: rect, lab: lab, w: sx(b[0]) - bx0, t0: 17.0 + i * 1.3 + j * 0.3 });
      });
    });
    T(g3, 940, 80, 'ファネル別のリフトの中央値', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    TZ.note(g3, '論文の抄録・本文の値');

    // ===== scene 4: share significantly different from RCT + where it works better =====
    var g4 = S.g[3];
    var qx0 = 130, qx1 = 500;
    function qx(v) { return qx0 + v / 100 * (qx1 - qx0); }
    [0, 50, 100].forEach(function (v) {
      el('line', { x1: qx(v), x2: qx(v), y1: 110, y2: 400, stroke: C.hair, 'stroke-width': 1 }, g4);
      T(g4, qx(v), 424, v + '%', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: qx0, x2: qx0, y1: 110, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    T(g4, 60, 96, 'RCT と5%水準で異なった割合', { 'font-size': 15, fill: C.muted });
    var rows4 = [['RCT 有意', 91, 75], ['RCT 非有意', 82, 77]];
    S.b4 = [];
    rows4.forEach(function (r, i) {
      var y = 130 + i * 140;
      T(g4, qx0 - 12, y + 40, r[0], { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'end' });
      [[r[1], C.a, 'SPSM'], [r[2], A2, 'DML']].forEach(function (b, j) {
        var yy = y + j * 44;
        var rect = el('rect', { x: qx0, y: yy, width: 0, height: 36, fill: b[1] }, g4);
        var lab = T(g4, qx(b[0]) + 8, yy + 24, b[2] + ' ' + b[0] + '%', { 'font-size': 15, 'font-weight': 650, fill: b[1] === A2 ? '#B4532A' : b[1] });
        S.b4.push({ rect: rect, lab: lab, w: qx(b[0]) - qx0, t0: 25.0 + i * 1.0 + j * 0.3 });
      });
    });
    S.p4 = TZ.panel(g4, 620, 130, '誤差が比較的小さい条件', C.ink, [['プロスペクティングが多い', 15], ['対照群の転換率が低い', 15], ['試験群の利用者が多い', 15], ['ファネルの上部', 15], ['接触率が低い（非接触者が多い）', 15], null, ['それでも誤差は大きいまま', 15, C.a, 650]]);
    TZ.note(g4, '論文の表3と第6節');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['DML のリフトの中央値（上・中・下）', '83%・58%・24%'], ['RCT のリフトの中央値', '29%・18%・5%']],
      venue: 'MARKETING SCIENCE 2023', title: ['Close Enough? A Large-Scale Exploration of', 'Non-Experimental Approaches to Advertising Measurement'], tsize: 25,
      sub: '十分に近いか：広告効果測定の非実験的な手法の大規模な検証',
      authors: ['Brett R. Gordon, Robert Moakler, Florian Zettelmeyer'], url: 'doi.org/10.1287/mksc.2022.1413'
    });
    return S;
  }

  function grow(items, t) {
    items.forEach(function (b) {
      b.rect.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.8))));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.6, b.t0 + 1.0));
    });
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.6 + i * 1.3, 1.2 + i * 1.3)); });
    S.c2.forEach(function (c, i) {
      var a = seg(t, 9.0 + i * 0.8, 10.2 + i * 0.8);
      c.g.setAttribute('opacity', seg(t, 9.0 + i * 0.8, 9.4 + i * 0.8));
      var v = Math.round(c.v * a);
      c.num.textContent = c.pre + v.toLocaleString('en-US');
    });
    grow(S.b3, t);
    grow(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
