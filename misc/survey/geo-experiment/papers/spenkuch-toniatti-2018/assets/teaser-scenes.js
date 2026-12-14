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
// teaser-scenes.js — Spenkuch & Toniatti, Political Advertising and Election Results (QJE 2018).
// Unofficial explainer. Scenes 1, 2 and 4 are schematics (labelled 模式図); scene 3 uses the
// paper's estimates per 10 impressions per capita (turnout 0.016; vote share 0.222 / 0.231 / 0.304).
// Colours: orange = aggregate turnout (no detectable effect); blue = vote share / partisan turnout.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'テレビ広告は<span class="B">メディア市場（DMA）単位</span>で買われるので、境界の両側の隣り合う郡で広告の量が変わる。', en: '' },
    { ja: '同じ州で境界をはさむ<span class="B">郡のペア</span>を比べ、広告の差と投票結果の差を結びつける。', en: '' },
    { ja: '10回の広告接触あたり、<span class="A">総投票率はほぼ動かない</span>が、<span class="B">得票率は動く</span>。', en: '' },
    { ja: '境界からの距離で見ると、<span class="B">支持者どうしの投票率の差</span>が境界で縮む。', en: '' },
    { ja: '広告は投票者の数ではなく、投票者の構成を変えて選挙結果を動かす。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: map of two DMAs inside one state =====
    var g1 = S.g[0];
    el('rect', { x: 60, y: 60, width: 840, height: 380, rx: 14, fill: C.panel }, g1);
    T(g1, 80, 92, '同じ州', { 'font-size': 16, fill: C.muted });
    var NX = 8, NY = 5, CW = 90, CH = 60, X0 = 120, Y0 = 120;
    S.cells1 = [];
    for (var i = 0; i < NX; i++) for (var j = 0; j < NY; j++) {
      var right = i >= 4;
      var r = el('rect', { x: X0 + i * CW, y: Y0 + j * CH, width: CW - 6, height: CH - 6, rx: 4, fill: '#fff', stroke: C.hair, 'stroke-width': 1.2 }, g1);
      S.cells1.push({ r: r, right: right, i: i });
    }
    S.border1 = el('line', { x1: X0 + 4 * CW - 3, y1: Y0 - 20, x2: X0 + 4 * CW - 3, y2: Y0 + NY * CH + 10, stroke: C.ink, 'stroke-width': 4, 'stroke-dasharray': '10 7' }, g1);
    S.lab1 = el('g', {}, g1);
    T(S.lab1, X0 + 2 * CW, Y0 - 24, '市場 A：広告が少ない', { 'font-size': 17, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(S.lab1, X0 + 6 * CW, Y0 - 24, '市場 B：広告が多い', { 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.lab1, X0 + 4 * CW - 3, Y0 + NY * CH + 34, 'DMA の境界', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    TZ.note(g1, '模式図');

    // ===== scene 2: border pairs, ad difference vs vote-share difference =====
    var g2 = S.g[1];
    var PX0 = 90, PY0 = 120;
    S.pairs2 = [];
    for (var k = 0; k < 5; k++) {
      var y = PY0 + k * 62;
      var a = el('rect', { x: PX0, y: y, width: 80, height: 46, rx: 4, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.4 }, g2);
      var b = el('rect', { x: PX0 + 88, y: y, width: 80, height: 46, rx: 4, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.4 }, g2);
      S.pairs2.push([a, b]);
    }
    el('line', { x1: PX0 + 84, y1: PY0 - 16, x2: PX0 + 84, y2: PY0 + 5 * 62, stroke: C.ink, 'stroke-width': 3, 'stroke-dasharray': '8 6' }, g2);
    T(g2, PX0 + 84, PY0 - 26, '郡のペア', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    // scatter
    var SX0 = 400, SX1 = 860, SY0 = 430, SY1 = 130;
    el('line', { x1: SX0, x2: SX1, y1: SY0, y2: SY0, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: SX0, x2: SX0, y1: SY0, y2: SY1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, SX1, SY0 + 30, 'ペア内の党派間の広告の差', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g2, SX0 - 4, SY1 - 24, 'ペア内の得票率の差', { 'font-size': 15, fill: C.muted });
    var rnd = H.rng(11);
    S.dots2 = [];
    for (var m = 0; m < 26; m++) {
      var u = rnd(), v = 0.15 + 0.6 * u + (rnd() - 0.5) * 0.32;
      S.dots2.push(el('circle', { cx: SX0 + 20 + u * (SX1 - SX0 - 40), cy: SY0 - 20 - Math.max(0.02, Math.min(0.98, v)) * (SY0 - SY1 - 30), r: 6, fill: C.b, opacity: 0 }, g2));
    }
    S.fit2 = el('line', { x1: SX0 + 20, y1: SY0 - 20 - 0.15 * (SY0 - SY1 - 30), x2: SX1 - 20, y2: SY0 - 20 - 0.75 * (SY0 - SY1 - 30), stroke: C.b, 'stroke-width': 3.5 }, g2);
    S.fl2 = T(g2, SX1 - 20, SY0 - 20 - 0.75 * (SY0 - SY1 - 30) - 16, '傾き = φ', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'end' });
    TZ.note(g2, '模式図（ペア×年の固定効果で比べる）');

    // ===== scene 3: estimates =====
    var g3 = S.g[2];
    T(g3, 80, 90, '1人あたり10回の広告接触あたりの効果（パーセントポイント）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var BX0 = 300, BX1 = 820, V1 = 0.35;
    function bx(v) { return BX0 + v / V1 * (BX1 - BX0); }
    [0, 0.1, 0.2, 0.3].forEach(function (v) {
      el('line', { x1: bx(v), x2: bx(v), y1: 130, y2: 420, stroke: C.hair, 'stroke-width': 1 }, g3);
      T(g3, bx(v), 444, v.toFixed(1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: BX0, x2: BX0, y1: 130, y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    var rows = [['総投票率', 0.016, C.a, '0.016'], ['得票率（定式化1）', 0.222, C.b, '0.222'], ['得票率（定式化2）', 0.231, C.b, '0.231'], ['得票率（定式化3）', 0.304, C.b, '0.304']];
    S.bars3 = rows.map(function (r, i) {
      var y = 150 + i * 66;
      T(g3, BX0 - 14, y + 30, r[0], { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: BX0, y: y + 8, width: 0, height: 34, fill: r[2] }, g3);
      var lab = el('text', { x: bx(r[1]) + 8, y: y + 32, 'font-size': 16, 'font-weight': 650, fill: r[2], opacity: 0 }, g3);
      lab.textContent = r[3];
      return { rect: rect, lab: lab, w: bx(r[1]) - BX0, t0: 17.0 + i * 0.9 };
    });
    // CI for turnout
    S.ci3 = el('g', { opacity: 0 }, g3);
    el('line', { x1: bx(0) - 0.004 / V1 * (BX1 - BX0), x2: bx(0.036), y1: 175, y2: 175, stroke: C.a, 'stroke-width': 2.5 }, S.ci3);
    T(S.ci3, bx(0.036) + 60, 168, '95% CI −0.004〜0.036', { 'font-size': 14, fill: C.a });
    TZ.note(g3, '論文の表の値');

    // ===== scene 4: regression discontinuity at the border =====
    var g4 = S.g[3];
    var RX0 = 110, RX1 = 590, RY0 = 420, RY1 = 130;
    function rx(d) { return RX0 + (d + 1) / 2 * (RX1 - RX0); }
    function ry(g) { return RY0 - (g / 8) * (RY0 - RY1); }
    el('line', { x1: RX0, x2: RX1, y1: RY0, y2: RY0, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: RX0, x2: RX0, y1: RY0, y2: RY1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: rx(0), x2: rx(0), y1: RY1 - 10, y2: RY0, stroke: C.ink, 'stroke-width': 2.5, 'stroke-dasharray': '8 6' }, g4);
    T(g4, rx(0), RY0 + 24, 'DMA の境界', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(g4, RX0, RY0 + 24, '← 広告の差が小さい側', { 'font-size': 14, fill: C.muted });
    T(g4, RX1, RY0 + 24, '大きい側 →', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g4, RX0 - 6, RY1 - 26, '共和党支持者と民主党支持者の投票率の差（ポイント）', { 'font-size': 15, fill: C.muted });
    [0, 2, 4, 6, 8].forEach(function (v) { T(g4, RX0 - 8, ry(v) + 5, String(v), { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' }); });
    var dl = '', dr = '';
    for (var q = 0; q <= 20; q++) {
      var d = -1 + q / 20;
      dl += (q ? 'L' : 'M') + rx(d).toFixed(1) + ' ' + ry(5.5 + 0.3 * d).toFixed(1);
      var d2 = q / 20;
      dr += (q ? 'L' : 'M') + rx(d2).toFixed(1) + ' ' + ry(3.7 + 0.3 * d2).toFixed(1);
    }
    S.cl4 = el('path', { d: dl, fill: 'none', stroke: C.b, 'stroke-width': 4, 'stroke-dasharray': 600, 'stroke-dashoffset': 600 }, g4);
    S.cr4 = el('path', { d: dr, fill: 'none', stroke: C.b, 'stroke-width': 4, 'stroke-dasharray': 600, 'stroke-dashoffset': 600 }, g4);
    S.jump4 = el('g', { opacity: 0 }, g4);
    el('line', { x1: rx(0) + 14, x2: rx(0) + 14, y1: ry(5.5), y2: ry(3.7), stroke: C.b, 'stroke-width': 2.5 }, S.jump4);
    T(S.jump4, rx(0) + 24, ry(4.6) + 5, '約2ポイント縮む', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    S.p4 = TZ.panel(g4, 650, 170, '回帰不連続', C.b, [['2008・2012年の', 15], ['個人の投票記録', 15], null, ['境界で党派間の広告の差が', 15], ['1人あたり20回強跳ぶ', 15, C.ink, 600], null, ['10回あたり約0.8ポイント', 15, C.b, 650]]);
    TZ.note(g4, '模式図（差の大きさは本文の記述による）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['総投票率への効果（10回あたり）', '0.016 ポイント'], ['得票率（1標準偏差あたり）', '約 0.49〜0.67 ポイント']],
      venue: 'THE QUARTERLY JOURNAL OF ECONOMICS 2018', title: ['Political Advertising and Election Results'], tsize: 32,
      sub: '政治広告と選挙結果',
      authors: ['Jörg L. Spenkuch, David Toniatti'], url: 'doi.org/10.1093/qje/qjy010'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.cells1.forEach(function (c) {
      var k = seg(t, 1.0 + (c.right ? 1.2 : 0.4), 2.4 + (c.right ? 1.2 : 0.4));
      c.r.setAttribute('fill', H.mix('#FFFFFF', c.right ? '#9DB5EE' : '#F6C9AC', k));
    });
    S.lab1.setAttribute('opacity', seg(t, 3.6, 4.4));
    S.border1.setAttribute('opacity', seg(t, 0.4, 1.0));
    S.pairs2.forEach(function (p, i) { var o = seg(t, 8.6 + i * 0.3, 9.2 + i * 0.3); p[0].setAttribute('opacity', o); p[1].setAttribute('opacity', o); });
    S.dots2.forEach(function (d, i) { d.setAttribute('opacity', seg(t, 10.2 + i * 0.08, 10.6 + i * 0.08)); });
    S.fit2.setAttribute('opacity', seg(t, 13.0, 13.8));
    S.fl2.setAttribute('opacity', seg(t, 13.4, 14.2));
    S.bars3.forEach(function (b) {
      b.rect.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.8))));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.6, b.t0 + 1.0));
    });
    S.ci3.setAttribute('opacity', seg(t, 21.0, 21.8));
    S.cl4.setAttribute('stroke-dashoffset', 600 * (1 - seg(t, 25.0, 27.0)));
    S.cr4.setAttribute('stroke-dashoffset', 600 * (1 - seg(t, 26.6, 28.6)));
    S.jump4.setAttribute('opacity', seg(t, 28.8, 29.6));
    S.p4.setAttribute('opacity', seg(t, 29.6, 30.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
