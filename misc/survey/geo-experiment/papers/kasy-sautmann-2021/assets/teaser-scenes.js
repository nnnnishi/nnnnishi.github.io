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
// teaser-scenes.js — Kasy & Sautmann, Adaptive Treatment Assignment in Experiments for Policy Choice
// (Econometrica 2021). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図): wave shares are illustrative, not from the paper.
// Scene 4 uses numbers from Section 6 of the paper (PAD field experiment).
// Colours: orange = Thompson sampling / non-adaptive; blue = exploration sampling.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '実験の目的は、実験中の成果ではなく、<span class="B">実験の後に最良の政策を選ぶこと</span>だとする。', en: '' },
    { ja: 'Thompson sampling は最良と思われる処置に割当を寄せ、<span class="A">2番手との比較の学習が止まる</span>。', en: '' },
    { ja: '<span class="B">exploration sampling</span> は比率を p(1−p) に比例させ、上位の処置どうしの比較に標本を回す。', en: '' },
    { ja: 'インドの農業情報サービスで、電話の掛け方6通りを17波で比べた。', en: '' },
    { ja: '目的が政策の選択なら、割当もそれに合わせて変える。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var COL3 = ['#1D4ED8', '#7C9BEA', '#CBD2DC'];

  // stacked columns of shares for 3 arms over waves
  function columns(g, x0, y0, h, shares, w, gap) {
    var cols = [];
    shares.forEach(function (s, k) {
      var x = x0 + k * (w + gap), y = y0, parts = [];
      s.forEach(function (v, d) {
        parts.push(el('rect', { x: x, y: y, width: w, height: v * h, fill: COL3[d], opacity: 0 }, g));
        y += v * h;
      });
      T(g, x + w / 2, y0 + h + 22, '第' + (k + 1) + '波', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
      cols.push(parts);
    });
    return cols;
  }
  var TS = [[1/3, 1/3, 1/3], [0.55, 0.3, 0.15], [0.72, 0.2, 0.08], [0.85, 0.11, 0.04], [0.93, 0.05, 0.02], [0.97, 0.025, 0.005]];
  var ES = [[1/3, 1/3, 1/3], [0.45, 0.37, 0.18], [0.48, 0.36, 0.16], [0.5, 0.35, 0.15], [0.5, 0.36, 0.14], [0.5, 0.36, 0.14]];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: two objectives =====
    var g1 = S.g[0];
    S.w1 = [];
    for (var k = 0; k < 5; k++) {
      var gg = el('g', {}, g1);
      el('rect', { x: 80 + k * 110, y: 180, width: 96, height: 70, rx: 10, fill: C.bsoft }, gg);
      T(gg, 128 + k * 110, 222, '第' + (k + 1) + '波', { 'font-size': 16, fill: C.b, 'text-anchor': 'middle', 'font-weight': 600 });
      S.w1.push(gg);
    }
    S.arr1 = el('g', {}, g1);
    el('line', { x1: 640, x2: 700, y1: 215, y2: 215, stroke: C.ink, 'stroke-width': 2 }, S.arr1);
    el('polygon', { points: '700,207 714,215 700,223', fill: C.ink }, S.arr1);
    el('rect', { x: 722, y: 175, width: 170, height: 80, rx: 12, fill: C.b }, S.arr1);
    T(S.arr1, 807, 222, '政策を1つ選ぶ', { 'font-size': 17, fill: '#fff', 'text-anchor': 'middle', 'font-weight': 650 });
    S.l1a = el('g', {}, g1);
    el('line', { x1: 80, x2: 620, y1: 290, y2: 290, stroke: C.a, 'stroke-width': 3 }, S.l1a);
    T(S.l1a, 80, 325, '実験中の後悔：参加者が受けた処置の損失（バンディットの目的）', { 'font-size': 16, fill: C.a, 'font-weight': 600 });
    S.l1b = el('g', {}, g1);
    el('line', { x1: 722, x2: 892, y1: 290, y2: 290, stroke: C.b, 'stroke-width': 3 }, S.l1b);
    T(S.l1b, 892, 370, '政策後悔：選んだ政策が最良からどれだけ劣るか', { 'font-size': 16, fill: C.b, 'font-weight': 600, 'text-anchor': 'end' });
    T(S.l1b, 892, 400, '（この論文の目的）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    TZ.note(g1, '模式図');

    // ===== scene 2: Thompson =====
    var g2 = S.g[1];
    T(g2, 80, 100, 'Thompson sampling：比率 = 最適である事後確率 p', { 'font-size': 18, 'font-weight': 650, fill: C.a });
    S.c2 = columns(g2, 120, 140, 280, TS, 70, 30);
    S.p2 = TZ.panel(g2, 740, 190, '', C.ink, [['■ 処置 1（最良）', 15, C.b], ['■ 処置 2', 15, '#7C9BEA'], ['■ 処置 3', 15, C.muted], null, ['処置 2 の標本が増えず、', 15, C.a, 600], ['1 と 2 の比較が', 15, C.a, 600], ['なかなか決着しない', 15, C.a, 600]]);
    TZ.note(g2, '模式図（比率は例示）');

    // ===== scene 3: exploration sampling =====
    var g3 = S.g[2];
    T(g3, 80, 100, 'exploration sampling：比率 ∝ p(1 − p)', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    S.c3 = columns(g3, 120, 140, 280, ES, 70, 30);
    S.p3 = TZ.panel(g3, 740, 190, '', C.ink, [['最良の処置の比率は', 15], ['1/2 に近づく（定理1）', 15, C.b, 650], null, ['残りの半分で', 15], ['2番手以下を調べ、', 15], ['政策後悔が指数的に減る', 15, C.b, 650]]);
    TZ.note(g3, '模式図（比率は例示）');

    // ===== scene 4: field experiment =====
    var g4 = S.g[3];
    T(g4, 80, 90, '6通りの電話（午前10時 / 午後6時30分 × SMS なし・1時間前・24時間前）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    T(g4, 80, 122, '1波 600 件 × 17 波、計 1 万件の電話番号', { 'font-size': 16, fill: C.muted });
    S.b4 = TZ.pairs(g4, { x0: 330, x1: 830, v0: 0, v1: 0.25, y0: 180, rowH: 90, t0: 25.0, dt: 1.2, ticks: [0, 0.05, 0.1, 0.15, 0.2, 0.25],
      fmt: function (v) { return Math.round(v * 100) + '%'; },
      rows: [
        { label: '成功率：最良と最悪', b: 0.193, lb: '19.3%（10時・1時間前 SMS）', a: 0.145, la: '14.5%（18時30分・SMS なし）' },
        { label: '実験全体の成功率', b: 0.1804, lb: '18.04%（実際）', a: 0.1715, la: '17.15%（等割当の推定）' }
      ] });
    S.t4 = T(g4, 80, 440, '最良の処置が最適である事後確率 0.754。割当の約4割がこの処置に回った。', { 'font-size': 16, fill: C.b, 'font-weight': 600 });
    TZ.note(g4, '数値は論文の第6節');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['割当の比率', 'q ∝ p(1 − p)'], ['フィールド実験', '6処置 × 17波']],
      venue: 'ECONOMETRICA 2021', title: ['Adaptive Treatment Assignment', 'in Experiments for Policy Choice'], tsize: 30,
      sub: '政策選択のための実験における適応的な処置の割当',
      authors: ['Maximilian Kasy, Anja Sautmann'], url: 'doi.org/10.3982/ECTA17527'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.w1.forEach(function (g, k) { g.setAttribute('opacity', seg(t, 0.6 + k * 0.5, 1.0 + k * 0.5)); });
    S.arr1.setAttribute('opacity', seg(t, 3.4, 4.0));
    S.l1a.setAttribute('opacity', seg(t, 4.4, 5.0));
    S.l1b.setAttribute('opacity', seg(t, 5.4, 6.0));
    S.c2.forEach(function (col, k) { col.forEach(function (r) { r.setAttribute('opacity', seg(t, 9.0 + k * 0.6, 9.4 + k * 0.6)); }); });
    S.p2.setAttribute('opacity', seg(t, 12.8, 13.4));
    S.c3.forEach(function (col, k) { col.forEach(function (r) { r.setAttribute('opacity', seg(t, 17.0 + k * 0.6, 17.4 + k * 0.6)); }); });
    S.p3.setAttribute('opacity', seg(t, 20.8, 21.4));
    TZ.renderBars(S.b4, t);
    S.t4.setAttribute('opacity', seg(t, 28.6, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
