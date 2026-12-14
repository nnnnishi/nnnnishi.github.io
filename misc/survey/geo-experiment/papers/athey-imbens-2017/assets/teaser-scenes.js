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
// teaser-scenes.js — Athey & Imbens, The Econometrics of Randomized Experiments
// (Handbook of Economic Field Experiments, Vol. 1, 2017; read as arXiv:1607.00698v1). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 2 shows the Lalonde example (difference 1.79,
// exact p = 0.0044); scene 4 uses the paper's paired example (se 4.6 paired vs 7.8 ignoring pairs).
// Colours: orange = complete randomization / analysis ignoring the design; blue = stratified / paired design.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '潜在的な結果は固定し、<span class="B">処置の割当だけ</span>を確率的とみて推論する。', en: '' },
    { ja: '効果がないなら、割当を並べ替えた分布から<span class="B">正確な p 値</span>が求まる。', en: '' },
    { ja: '各層で同じ割合を処置する<span class="B">層別</span>は、<span class="A">完全ランダム化</span>より分散が大きくならない。', en: '' },
    { ja: 'ペア化は精度を上げるが、ペアの中では分散が推定できないので、層は処置と対照が2つずつ残る細かさまでにする。', en: '' },
    { ja: '共変量は事後の回帰ではなく、設計の層別で扱う。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];

  // fixed potential outcomes for 10 units (schematic)
  var Y0 = [3, 5, 2, 6, 4, 7, 3, 5, 6, 4], Y1 = [5, 6, 4, 7, 6, 8, 4, 7, 7, 6];
  var ASG = [[1, 0, 1, 0, 0, 1, 0, 1, 0, 1], [0, 1, 1, 0, 1, 0, 1, 0, 1, 0], [1, 1, 0, 0, 1, 0, 0, 1, 1, 0]];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: fixed potential outcomes, random assignment =====
    var g1 = S.g[0];
    var X0 = 220, CW = 64;
    T(g1, X0 - 20, 150, 'Y(0)', { 'font-size': 17, fill: C.ink, 'text-anchor': 'end', 'font-weight': 650 });
    T(g1, X0 - 20, 214, 'Y(1)', { 'font-size': 17, fill: C.ink, 'text-anchor': 'end', 'font-weight': 650 });
    T(g1, X0 - 20, 300, '割当 W', { 'font-size': 17, fill: C.b, 'text-anchor': 'end', 'font-weight': 650 });
    T(g1, X0, 96, '単位 1〜10 の潜在的な結果（固定）', { 'font-size': 15, fill: C.muted });
    S.c1 = [];
    for (var i = 0; i < 10; i++) {
      var x = X0 + i * CW;
      var r0 = el('rect', { x: x, y: 120, width: CW - 8, height: 44, rx: 6, fill: '#fff', stroke: C.hair, 'stroke-width': 1.5 }, g1);
      var t0 = el('text', { x: x + (CW - 8) / 2, y: 149, 'font-size': 17, 'text-anchor': 'middle', fill: C.ink }, g1); t0.textContent = Y0[i];
      var r1 = el('rect', { x: x, y: 184, width: CW - 8, height: 44, rx: 6, fill: '#fff', stroke: C.hair, 'stroke-width': 1.5 }, g1);
      var t1 = el('text', { x: x + (CW - 8) / 2, y: 213, 'font-size': 17, 'text-anchor': 'middle', fill: C.ink }, g1); t1.textContent = Y1[i];
      var w = el('text', { x: x + (CW - 8) / 2, y: 300, 'font-size': 20, 'font-weight': 650, 'text-anchor': 'middle', fill: C.b }, g1);
      S.c1.push({ r0: r0, r1: r1, w: w });
    }
    S.n1 = el('g', {}, g1);
    T(S.n1, X0, 380, '処置なら Y(1)、対照なら Y(0) が観測される（灰色は観測されない）', { 'font-size': 16, fill: C.ink });
    T(S.n1, X0, 412, '不確実性は「どの割当が選ばれたか」だけから生じる', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    TZ.note(g1, '模式図（値は架空）');

    // ===== scene 2: randomization distribution =====
    var g2 = S.g[1];
    var HX0 = 120, HX1 = 620, HY0 = 420, HY1 = 150;
    el('line', { x1: HX0, x2: HX1, y1: HY0, y2: HY0, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, (HX0 + HX1) / 2, HY0 + 30, '割当を並べ替えたときの平均の差（千ドル）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    var NB = 25, bw = (HX1 - HX0) / NB;
    S.h2 = [];
    for (var k = 0; k < NB; k++) {
      var z = (k + 0.5) / NB * 6 - 3;
      var hgt = 230 * Math.exp(-z * z / 2);
      var ext = Math.abs(z) > 2.6;
      S.h2.push({ r: el('rect', { x: HX0 + k * bw + 1, y: HY0 - hgt, width: bw - 2, height: hgt, fill: ext ? C.a : C.gray }, g2), k: k });
    }
    var xo = HX0 + (2.75 + 3) / 6 * (HX1 - HX0);
    S.obs2 = el('g', {}, g2);
    el('line', { x1: xo, x2: xo, y1: HY1 - 20, y2: HY0, stroke: C.b, 'stroke-width': 3.5 }, S.obs2);
    T(S.obs2, xo, HY1 - 30, '実際の割当：1.79', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, 680, 170, '職業訓練の例', C.b, [['445人（Lalonde のデータ）', 15], null, ['正確な p 値 = 0.0044', 17, C.b, 650], ['（|差| が 1.79 以上になる', 15, C.muted], ['　割当の割合）', 15, C.muted], null, ['正規近似では 0.0076', 15]]);
    TZ.note(g2, '模式図（分布の形は架空、値は論文の例）');

    // ===== scene 3: stratification =====
    var g3 = S.g[2];
    S.st3 = el('g', {}, g3);
    T(S.st3, 90, 100, '完全ランダム化', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    T(S.st3, 90, 270, '層別（層ごとに半分を処置）', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    var rnd = H.rng(5);
    var cr = [1, 1, 1, 0, 1, 0, 0, 1, 0, 0, 0, 0];
    S.u3 = [];
    for (var j = 0; j < 12; j++) {
      var f = j < 6;
      var cx = 110 + j * 34;
      el('circle', { cx: cx, cy: 140, r: 13, fill: cr[j] ? C.a : '#fff', stroke: f ? C.ink : C.muted, 'stroke-width': 2, 'stroke-dasharray': f ? '' : '4 3' }, S.st3);
      var srt = (j % 6) < 3 ? 1 : 0;
      S.u3.push(el('circle', { cx: cx, cy: 310, r: 13, fill: srt ? C.b : '#fff', stroke: f ? C.ink : C.muted, 'stroke-width': 2, 'stroke-dasharray': f ? '' : '4 3' }, S.st3));
    }
    T(S.st3, 110, 182, '層 f で処置 4、層 m で処置 2：偶然の偏りが出る', { 'font-size': 14, fill: C.muted });
    T(S.st3, 110, 352, '層 f・層 m とも処置 3：偏りが出ない', { 'font-size': 14, fill: C.muted });
    el('line', { x1: 110 + 5.5 * 34, x2: 110 + 5.5 * 34, y1: 290, y2: 330, stroke: C.hair, 'stroke-width': 2 }, S.st3);
    S.f3 = TZ.panel(g3, 560, 150, '分散の差', C.ink, [['V_C − V_S =', 17, C.ink, 650], ['[(μ_fc − μ_mc)² + (μ_ft − μ_mt)²] / 4N', 15], ['≥ 0', 17, C.b, 650], null, ['層の平均が違うほど得をし、', 15, C.muted], ['関係がなくても損はしない', 15, C.muted]]);
    TZ.note(g3, '模式図（実線 = 層 f、破線 = 層 m）');

    // ===== scene 4: paired example =====
    var g4 = S.g[3];
    T(g4, 90, 100, '教室の8ペアの実験：平均の差 13.4 の標準誤差', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.bars4 = TZ.pairs(g4, { x0: 330, x1: 820, v0: 0, v1: 9, y0: 150, rowH: 80, t0: 25.0, dt: 0.9,
      rows: [{ label: 'ペアを無視（完全ランダム化とみなす）', a: 7.8, la: '7.8' }, { label: 'ペアを考慮', b: 4.6, lb: '4.6' }],
      ticks: [0, 2, 4, 6, 8] });
    S.n4 = TZ.panel(g4, 90, 410, '', C.ink, [['ペアの中には処置と対照が1つずつしかないので、層ごとの分散は推定できない', 15], ['そこで、各層に処置2つ・対照2つ以上が残る細かさで層別するよう勧める', 15, C.b, 650]]);
    TZ.note(g4, '論文の例の値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['推論の拠り所', '割当の無作為性'], ['設計の勧め', '細かい層別（ペアの手前まで）']],
      venue: 'HANDBOOK OF ECONOMIC FIELD EXPERIMENTS 2017', title: ['The Econometrics of Randomized Experiments'], tsize: 30,
      sub: 'ランダム化実験の計量経済学',
      authors: ['Susan Athey, Guido W. Imbens'], url: 'arxiv.org/abs/1607.00698'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var a = t < 3 ? -1 : t < 4.7 ? 0 : t < 6.2 ? 1 : 2;
    S.c1.forEach(function (c, i) {
      if (a < 0) { c.w.textContent = '?'; c.r0.setAttribute('fill', '#fff'); c.r1.setAttribute('fill', '#fff'); return; }
      var w = ASG[a][i];
      c.w.textContent = w ? '1' : '0';
      c.r0.setAttribute('fill', w ? C.panel : '#fff');
      c.r1.setAttribute('fill', w ? C.bsoft : C.panel);
      c.r0.setAttribute('stroke', w ? C.hair : C.ink);
      c.r1.setAttribute('stroke', w ? C.b : C.hair);
    });
    S.n1.setAttribute('opacity', seg(t, 3.4, 4.2));
    S.h2.forEach(function (h) { h.r.setAttribute('opacity', seg(t, 8.6 + h.k * 0.08, 9.0 + h.k * 0.08)); });
    S.obs2.setAttribute('opacity', seg(t, 11.2, 12.0));
    S.p2.setAttribute('opacity', seg(t, 12.2, 13.0));
    S.u3.forEach(function (u, j) { u.setAttribute('opacity', seg(t, 17.0 + j * 0.1, 17.4 + j * 0.1)); });
    S.f3.setAttribute('opacity', seg(t, 19.0, 19.8));
    TZ.renderBars(S.bars4, t);
    S.n4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
