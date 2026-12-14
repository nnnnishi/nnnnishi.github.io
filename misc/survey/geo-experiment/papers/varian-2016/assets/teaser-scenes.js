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
// teaser-scenes.js — Varian, Causal inference in economics and marketing (PNAS 113(27), 2016). Unofficial explainer.
// Scene 1 uses the paper's two-city illustration (Fargo / Honolulu); scenes 2-4 are schematics (labelled 模式図).
// Colours: orange = naive / confounded comparison; blue = counterfactual prediction.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '2都市の回帰は「広告1ドルで売上10ドル」と言うが、<span class="A">関心の高さが出稿と売上の両方を動かしている</span>。', en: '' },
    { ja: '観測される差は、<span class="B">処置群への効果</span>と<span class="A">選択バイアス</span>の和である。', en: '' },
    { ja: '実験前のデータで予測モデルを訓練・検証し、<span class="B">処置期間の反実仮想を予測</span>して実績と比べる。', en: '' },
    { ja: '差の差も自然実験も、<span class="B">反実仮想をどう作るか</span>の違いである。', en: '' },
    { ja: '因果推論の要は、反実仮想を予測することにある。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: Fargo / Honolulu =====
    var g1 = S.g[0];
    var X0 = 110, X1 = 520, Y0 = 440, Y1 = 110;
    function px(v) { return X0 + v / 1.2 * (X1 - X0); }
    function py(v) { return Y0 - v / 12 * (Y0 - Y1); }
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: X0, x2: X0, y1: Y0, y2: Y1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, X1, Y0 + 34, '1人あたり広告費（ドル）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g1, X0 - 10, Y1 - 24, '1人あたり売上（ドル）', { 'font-size': 15, fill: C.muted });
    [0, 0.5, 1].forEach(function (v) { T(g1, px(v), Y0 + 18, String(v), { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' }); });
    [0, 5, 10].forEach(function (v) { T(g1, X0 - 8, py(v) + 5, String(v), { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' }); });
    S.pts1 = [[0.1, 1, 'ファーゴ'], [1, 10, 'ホノルル']].map(function (p) {
      var g = el('g', {}, g1);
      el('circle', { cx: px(p[0]), cy: py(p[1]), r: 10, fill: C.ink }, g);
      T(g, px(p[0]) + 16, py(p[1]) + 5, p[2], { 'font-size': 15, fill: C.ink });
      return g;
    });
    S.line1 = el('line', { x1: px(0), y1: py(0), x2: px(1.15), y2: py(11.5), stroke: C.a, 'stroke-width': 3 }, g1);
    S.lab1 = T(g1, px(0.62), py(8.4), 'y = 10x', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    S.p1 = TZ.panel(g1, 600, 150, '省かれた変数', C.a, [['サーフィンへの関心', 16, C.ink, 600], null, ['関心が高い地域に', 15], ['広告主は多く出稿し、', 15], ['売上ももともと高い', 15], null, ['出稿の効果と関心の効果が', 15, C.muted], ['区別できない', 15, C.muted]]);
    TZ.note(g1, '論文の2都市の例（数値は論文の説明用）');

    // ===== scene 2: basic identity =====
    var g2 = S.g[1];
    var BX = 160, BW = 150, base = 430, sc = 26;
    function bar(g, x, y0, h, col, lab) {
      var r = el('rect', { x: x, y: y0 - h * sc, width: BW, height: h * sc, fill: col }, g);
      return r;
    }
    S.b2 = [];
    var gA = el('g', {}, g2), gB = el('g', {}, g2), gC = el('g', {}, g2);
    bar(gA, BX, base, 6, C.gray); T(gA, BX + BW / 2, base + 28, '対照群の結果', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    bar(gB, BX + 260, base, 11, C.ink); T(gB, BX + 260 + BW / 2, base + 28, '処置群の結果', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    // decomposition on the treated bar
    var rSel = el('rect', { x: BX + 260 + BW + 30, y: base - 9 * sc, width: 40, height: 3 * sc, fill: C.a }, gC);
    var rEff = el('rect', { x: BX + 260 + BW + 30, y: base - 11 * sc, width: 40, height: 2 * sc, fill: C.b }, gC);
    el('line', { x1: BX, x2: BX + 260 + BW + 80, y1: base - 6 * sc, y2: base - 6 * sc, stroke: C.gray, 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, gC);
    el('line', { x1: BX + 260, x2: BX + 260 + BW + 80, y1: base - 9 * sc, y2: base - 9 * sc, stroke: C.a, 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, gC);
    T(gC, BX + 260 + BW + 84, base - 10 * sc + 6, '処置群への効果', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(gC, BX + 260 + BW + 84, base - 7.5 * sc + 6, '選択バイアス', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(gC, BX + 250, base - 9 * sc - 8, '処置がなかった場合', { 'font-size': 14, fill: C.a, 'text-anchor': 'end' });
    T(gC, BX + 250, base - 9 * sc + 14, '（観察できない）', { 'font-size': 14, fill: C.a, 'text-anchor': 'end' });
    S.g2parts = [gA, gB, gC];
    TZ.note(g2, '模式図');

    // ===== scene 3: TTTC =====
    var g3 = S.g[2];
    var TX0 = 80, TX1 = 880, NT = 80;
    function tx(k) { return TX0 + k / NT * (TX1 - TX0); }
    function ty(v) { return 400 - v * 30; }
    var rnd = H.rng(9), act = [], pred = [];
    for (var k = 0; k <= NT; k++) {
      var b = 5 + 1.6 * Math.sin(k / 5);
      var lift = (k >= 50 && k < 66) ? 2.4 : (k >= 66 ? 2.4 * Math.exp(-(k - 66) / 4) : 0);
      pred.push(b + (rnd() - 0.5) * 0.3);
      act.push(b + lift + (rnd() - 0.5) * 0.9);
    }
    var phases = [[0, 34, '訓練'], [34, 50, '検証'], [50, 66, '処置'], [66, 80, '処置後']];
    S.ph3 = phases.map(function (p, i) {
      var g = el('g', {}, g3);
      el('rect', { x: tx(p[0]), y: 110, width: tx(p[1]) - tx(p[0]) - 2, height: 300, fill: i === 2 ? C.bsoft : C.panel }, g);
      T(g, (tx(p[0]) + tx(p[1])) / 2, 134, p[2], { 'font-size': 16, 'font-weight': 650, fill: i === 2 ? C.b : C.muted, 'text-anchor': 'middle' });
      return g;
    });
    function pth(arr, a, b) { var d = ''; for (var k = a; k <= b; k++) d += (k === a ? 'M' : 'L') + tx(k).toFixed(1) + ' ' + ty(arr[k]).toFixed(1); return d; }
    S.act3 = el('path', { d: pth(act, 0, NT), fill: 'none', stroke: C.ink, 'stroke-width': 2.5, 'stroke-dasharray': 1600, 'stroke-dashoffset': 1600 }, g3);
    S.pred3 = el('path', { d: pth(pred, 34, NT), fill: 'none', stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': '8 6', opacity: 0 }, g3);
    S.leg3 = el('g', {}, g3);
    el('line', { x1: 90, x2: 130, y1: 460, y2: 460, stroke: C.ink, 'stroke-width': 2.5 }, S.leg3);
    T(S.leg3, 140, 465, '実績', { 'font-size': 15, fill: C.ink });
    el('line', { x1: 220, x2: 260, y1: 460, y2: 460, stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': '8 6' }, S.leg3);
    T(S.leg3, 270, 465, '予測した反実仮想', { 'font-size': 15, fill: C.b });
    T(S.leg3, 470, 465, '処置期間の差 = 効果の推定', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    TZ.note(g3, '模式図');

    // ===== scene 4: four methods =====
    var g4 = S.g[3];
    var items = [
      ['実験', '無作為化で選択バイアスを消す'],
      ['回帰不連続', '閾値のすぐ下を反実仮想にする（判定に小さな乱数を足す案）'],
      ['操作変数', 'スーパーボウル出場で地元の露出が約10%増える'],
      ['差の差', '処置 DMA の変化 − 対照 DMA の変化']
    ];
    S.it4 = items.map(function (it, i) {
      var g = el('g', {}, g4), y = 110 + i * 90;
      el('rect', { x: 80, y: y, width: 800, height: 70, rx: 12, fill: i === 3 ? C.bsoft : C.panel }, g);
      T(g, 110, y + 43, it[0], { 'font-size': 19, 'font-weight': 650, fill: C.b });
      T(g, 290, y + 43, it[1], { 'font-size': 16, fill: C.ink });
      return g;
    });
    TZ.note(g4, '論文の4つの方法（解説者の要約）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['因果推論の要', '反実仮想の予測'], ['手順', 'train-test-treat-compare']],
      venue: 'PNAS 2016', title: ['Causal inference in economics and marketing'], tsize: 32,
      sub: '経済学とマーケティングにおける因果推論',
      authors: ['Hal R. Varian'], url: 'doi.org/10.1073/pnas.1510479113'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.pts1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.6 + i * 0.6, 1.2 + i * 0.6)); });
    S.line1.setAttribute('opacity', seg(t, 2.2, 2.8));
    S.lab1.setAttribute('opacity', seg(t, 2.6, 3.2));
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.6));
    S.g2parts.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.6 + i * 1.4, 9.4 + i * 1.4)); });
    S.ph3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.4 + i * 0.5, 16.9 + i * 0.5)); });
    S.act3.setAttribute('stroke-dashoffset', 1600 * (1 - seg(t, 18.2, 21.2)));
    S.pred3.setAttribute('opacity', seg(t, 19.8, 20.6));
    S.leg3.setAttribute('opacity', seg(t, 21.0, 21.6));
    S.it4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.6 + i * 1.2, 25.2 + i * 1.2)); });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 22 });
})();
