// ---- shared helpers for the appointment-slot explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Naik, Raman, Winer, Planning Marketing-Mix Strategies in the Presence of Interaction
// Effects (Marketing Science 2005). Unofficial explainer. Scenes 1-3 are schematics. Scene 4 uses the actual
// and optimal weekly advertising in the paper's Table 3 (Tide 180/256, Wisk 62/249, Era 99/206, Solo 88/206,
// Bold 33/186). Colours: orange = actual spending; blue = optimal plan with interaction and foresight.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;
  var CAPTIONS = [
    { ja: '広告と販促は互いの効果を強めたり弱めたりする。マーケティングの力に<span class="B">積の項 γuv</span> を入れる。', en: '' },
    { ja: '各ブランドは自分の力でシェアを奪い、全ブランドの力の合計に比例して奪われる（Lanchester 型）。', en: '' },
    { ja: '競合の将来の手を予想し、そこから逆算して自社の最適な広告と販促を決める（戦略的な先読み）。', en: '' },
    { ja: '洗剤5ブランドでは、どのブランドも<span class="A">実際の広告</span>が<span class="B">最適</span>より少なかった。', en: '' },
    { ja: '交互作用と競争を入れたミックスの計画。結論は定式化に依存しうるので実験での確認を勧める。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: interaction =====
    var g1 = S.g[0];
    el('rect', { x: 80, y: 150, width: 150, height: 60, rx: 12, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g1);
    T(g1, 155, 187, '広告 u', { 'font-size': 18, 'text-anchor': 'middle', fill: C.ink });
    el('rect', { x: 80, y: 290, width: 150, height: 60, rx: 12, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g1);
    T(g1, 155, 327, '販促 v', { 'font-size': 18, 'text-anchor': 'middle', fill: C.ink });
    el('rect', { x: 400, y: 215, width: 200, height: 70, rx: 12, fill: C.panel, stroke: C.ink, 'stroke-width': 1.6 }, g1);
    T(g1, 500, 257, 'マーケティングの力 f', { 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle', fill: C.ink });
    el('line', { x1: 230, y1: 180, x2: 398, y2: 240, stroke: C.ink, 'stroke-width': 2 }, g1);
    el('line', { x1: 230, y1: 320, x2: 398, y2: 262, stroke: C.ink, 'stroke-width': 2 }, g1);
    S.i1 = el('g', {}, g1);
    el('path', { d: 'M240 205 Q 300 250 240 295', fill: 'none', stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': '6 5' }, S.i1);
    T(S.i1, 300, 256, 'γ', { 'font-size': 22, 'font-weight': 650, fill: C.b });
    S.e1 = T(g1, 80, 420, 'f = αu + βv + γuv', { 'font-size': 20, 'font-weight': 650, fill: C.b });
    S.p1 = TZ.panel(g1, PX, 140, '交互作用 γ', C.b, [['γ > 0：互いを強める', 15], ['γ < 0：互いを弱める', 15]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: Lanchester share dynamics =====
    var g2 = S.g[1];
    var SH = [43, 19, 16, 13, 9], NM = ['Tide', 'Wisk', 'Era', 'Solo', 'Bold'];
    var x = 80;
    S.s2 = SH.map(function (s, i) {
      var w = s * 5.2, g = el('g', {}, g2);
      el('rect', { x: x, y: 200, width: w - 3, height: 70, fill: i === 0 ? C.ink : C.gray }, g);
      T(g, x + w / 2, 300, NM[i], { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
      T(g, x + w / 2, 242, s + '%', { 'font-size': 15, 'text-anchor': 'middle', fill: i === 0 ? '#fff' : C.ink });
      x += w; return g;
    });
    T(g2, 80, 170, '平均シェア（洗剤5ブランド、84 週）', { 'font-size': 15, fill: C.muted });
    S.q2 = T(g2, 80, 380, 'ṁᵢ = fᵢ − F·mᵢ', { 'font-size': 20, 'font-weight': 650, fill: C.ink });
    S.p2 = TZ.panel(g2, PX, 140, '奪い合いの動学', C.ink, [['自分の力 fᵢ で奪い、', 15], ['合計の力 F に比例して', 15], ['奪われる', 15]]);
    TZ.note(g2, '平均シェアは論文の本文の値');

    // ===== scene 3: foresight =====
    var g3 = S.g[2];
    el('line', { x1: 80, x2: 620, y1: 300, y2: 300, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, 620, 290, '時間 →', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    S.f3 = el('g', {}, g3);
    el('path', { d: 'M120 290 C 260 200, 420 200, 580 250', fill: 'none', stroke: C.muted, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, S.f3);
    T(S.f3, 600, 185, '競合の将来の手を予想', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    S.b3 = el('g', {}, g3);
    el('path', { d: 'M580 320 C 440 400, 260 400, 130 330', fill: 'none', stroke: C.b, 'stroke-width': 3 }, S.b3);
    el('path', { d: 'M140 322 L126 330 L141 340', fill: 'none', stroke: C.b, 'stroke-width': 3 }, S.b3);
    T(S.b3, 350, 420, '逆算して今の最適な手を決める', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.p3 = TZ.panel(g3, PX, 140, '戦略的な先読み', C.b, [['N 人の微分ゲーム', 15], null, ['販促は「最大の値引き', 15, C.muted], ['か、なし」の2値', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: actual vs optimal advertising =====
    var g4 = S.g[3];
    T(g4, 70, 70, '週あたりの広告（視聴機会、分）：実際と最適（論文の Table 3）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.bars = TZ.pairs(g4, { x0: 170, x1: 560, v0: 0, v1: 300, y0: 110, rowH: 56, t0: 24.6, dt: 0.6, ticks: [0, 100, 200, 300],
      rows: [{ label: 'Tide', a: 180, b: 256 }, { label: 'Wisk', a: 62, b: 249 }, { label: 'Era', a: 99, b: 206 }, { label: 'Solo', a: 88, b: 206 }, { label: 'Bold', a: 33, b: 186 }] });
    S.p4 = TZ.panel(g4, PX, 140, '広告が少なすぎる', C.a, [['どのブランドも', 15], ['最適な広告は実際より大', 15], null, ['Tide・Wisk は', 15, C.muted], ['販促が多すぎる（最適 0）', 15, C.muted]]);
    TZ.note(g4, '論文の Table 3 の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['広告と販促の交互作用', 'Era 以外で負'], ['実際と最適の比較', '全ブランドで広告不足']],
      venue: 'MARKETING SCIENCE 2005', title: ['Planning Marketing-Mix Strategies', 'in the Presence of Interaction Effects'], tsize: 28,
      sub: '交互作用があるときのマーケティング・ミックスの計画', authors: ['P. A. Naik, K. Raman, R. S. Winer'], url: 'doi.org/10.1287/mksc.1040.0083'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.i1.setAttribute('opacity', seg(t, 2.0, 2.8));
    S.e1.setAttribute('opacity', seg(t, 3.4, 4.2));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    S.s2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.6 + i * 0.4, 9.1 + i * 0.4)); });
    S.q2.setAttribute('opacity', seg(t, 11.0, 11.8));
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));
    S.f3.setAttribute('opacity', seg(t, 16.8, 17.8));
    S.b3.setAttribute('opacity', seg(t, 18.6, 19.6));
    S.p3.setAttribute('opacity', seg(t, 20.2, 21.0));
    TZ.renderBars(S.bars, t);
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
