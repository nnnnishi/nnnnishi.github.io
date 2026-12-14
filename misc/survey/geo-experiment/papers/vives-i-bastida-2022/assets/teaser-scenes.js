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
// teaser-scenes.js — Vives-i-Bastida, Synthetic Experimental Design for a UBI Pilot Study
// (Ivàlua policy report, c. 2022). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 draws reported total NMSE values
// (0.0440 preferred pair, 0.0694 top-15 average) and the ~50% loss of a fit-weighted lottery.
// Colours: orange = lottery / unrepresentative pick; blue = synthetic experimental design.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '処置できる町は2つだけ。くじで選ぶと<span class="A">全体を代表しない</span>おそれがある。', en: '' },
    { ja: '人口などの条件で候補を15町に絞り、2町の組 <span class="B">105通り</span>をすべて調べる。', en: '' },
    { ja: '合成処置が全体の平均に最も近い組を選び、<span class="B">別の町の加重平均で合成コントロール</span>を作る。', en: '' },
    { ja: '選んだ組の当てはまりは 0.0440。<span class="A">くじで選ぶと平均で約50%悪い</span>。', en: '' },
    { ja: '合成コントロール実験設計を、政策の試験の地域選びに使う。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  // a cloud of towns
  var rnd = H.rng(21), TOWNS = [];
  for (var k = 0; k < 90; k++) TOWNS.push([90 + rnd() * 460, 90 + rnd() * 360]);
  var CAND = [3, 8, 14, 19, 25, 31, 37, 42, 50, 56, 61, 67, 72, 80, 86];   // 15 candidates (schematic)
  var PAIR = [19, 61];
  var CTRL = [[5, 0.30], [27, 0.25], [44, 0.2], [58, 0.15], [77, 0.1]];

  function townDots(g) { return TOWNS.map(function (p) { return el('circle', { cx: p[0], cy: p[1], r: 5, fill: C.gray }, g); }); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    S.d1 = townDots(g1);
    S.pick1 = [11, 47].map(function (i) { return el('circle', { cx: TOWNS[i][0], cy: TOWNS[i][1], r: 12, fill: C.a }, g1); });
    S.p1 = TZ.panel(g1, PX, 150, 'UBI の試験', C.ink, [['2町を2年間（2023〜2024）処置', 15], null, ['くじで2町を選ぶと', 15], ['偏った町になるかもしれない', 15, C.a, 600], null, ['灰 = カタルーニャの小さな町', 14, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    S.d2 = townDots(g2);
    S.c2 = CAND.map(function (i) { return el('circle', { cx: TOWNS[i][0], cy: TOWNS[i][1], r: 10, fill: '#fff', stroke: C.b, 'stroke-width': 3 }, g2); });
    S.cnt2 = el('text', { x: PX, y: 330, 'font-size': 40, 'font-weight': 650, fill: C.b }, g2);
    S.p2 = TZ.panel(g2, PX, 130, '候補の条件', C.b, [['人口 1200〜1400人', 15], ['同じ県から2つ選ばない', 15], ['最近の大きなショックがない', 15]]);
    S.p2b = T(g2, PX, 370, '15町から2町を選ぶ組', { 'font-size': 15, fill: C.muted });
    TZ.note(g2, '模式図（位置は例示）');

    // ===== scene 3 =====
    var g3 = S.g[2];
    S.d3 = townDots(g3);
    S.lines3 = CTRL.map(function (c) {
      return el('line', { x1: TOWNS[c[0]][0], y1: TOWNS[c[0]][1], x2: 320, y2: 270, stroke: C.muted, 'stroke-width': 1 + c[1] * 14, 'stroke-opacity': 0.5 }, g3);
    });
    S.hub3 = el('g', {}, g3);
    el('rect', { x: 306, y: 256, width: 28, height: 28, rx: 4, fill: '#fff', stroke: C.ink, 'stroke-width': 2.5, transform: 'rotate(45 320 270)' }, S.hub3);
    T(S.hub3, 340, 250, '合成コントロール', { 'font-size': 14, 'font-weight': 600, fill: C.ink });
    S.ctrl3 = CTRL.map(function (c) { return el('circle', { cx: TOWNS[c[0]][0], cy: TOWNS[c[0]][1], r: 9, fill: C.ink }, g3); });
    S.pair3 = PAIR.map(function (i) { return el('circle', { cx: TOWNS[i][0], cy: TOWNS[i][1], r: 12, fill: C.b }, g3); });
    S.p3 = TZ.panel(g3, PX, 130, '2段階で解く', C.b, [['① 合成処置（2町の平均）が', 15], ['　全体の平均に最も近い組', 15, C.b, 600], ['② その組に合う合成コントロール', 15], ['　（約5町、重みに罰則 λ = 0.1）', 15], null, ['予測変数：4つの結果変数', 14, C.muted], ['＋ 4つの共変量（重み 1/10）', 14, C.muted], ['期間 2012〜2018 で当てはめる', 14, C.muted]]);
    TZ.note(g3, '模式図（黒 = 合成コントロールの町）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 100, 110, '合成処置と全体の当てはまり（正規化した MSE の合計、小さいほどよい）', { 'font-size': 16, fill: C.ink });
    S.bars4 = TZ.pairs(g4, {
      x0: 260, x1: 580, v0: 0, v1: 0.1, y0: 170, rowH: 110, t0: 25.0, dt: 1.2,
      rows: [{ label: '選んだ組', b: 0.044, lb: '0.0440' }, { label: '上位15組の平均', a: 0.0694, la: '0.0694' }],
      ticks: [0, 0.05, 0.1], fmt: function (v) { return v.toFixed(2); }
    });
    S.p4 = TZ.panel(g4, PX + 40, 170, 'くじで選ぶと', C.a, [['当てはまりで重みをつけた', 15], ['くじでも平均で約50%悪い', 15, C.a, 600], null, ['報告書は選んだ組 A と B', 15], ['を使うことを勧める', 15]]);
    TZ.note(g4, '報告書の本文の数値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['候補と組', '15町、105組'], ['選んだ組の当てはまり', '0.0440（上位15組 0.0694）']],
      venue: 'IVÀLUA POLICY REPORT', title: ['Synthetic Experimental Design', 'for a UBI Pilot Study'], tsize: 32,
      sub: 'ベーシックインカムの試験導入のための合成コントロール実験設計',
      authors: ['Jaume Vives-i-Bastida'], url: 'economics.mit.edu（PDF）'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.pick1.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 2.0 + i * 0.8, 2.6 + i * 0.8)); });
    S.p1.setAttribute('opacity', seg(t, 3.6, 4.4));
    S.c2.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 8.8 + i * 0.12, 9.3 + i * 0.12)); });
    S.p2.setAttribute('opacity', seg(t, 9.0, 9.8));
    var n = Math.round(105 * seg(t, 11.0, 13.5));
    S.cnt2.textContent = n > 0 ? n + ' 組' : '';
    S.p2b.setAttribute('opacity', seg(t, 13.0, 13.6));
    S.pair3.forEach(function (c) { c.setAttribute('opacity', seg(t, 17.0, 17.8)); });
    var u3 = seg(t, 18.6, 20.0);
    S.ctrl3.forEach(function (c) { c.setAttribute('opacity', u3); });
    S.lines3.forEach(function (l) { l.setAttribute('opacity', u3); });
    S.hub3.setAttribute('opacity', u3);
    S.p3.setAttribute('opacity', seg(t, 18.0, 18.8));
    TZ.renderBars(S.bars4, t);
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
