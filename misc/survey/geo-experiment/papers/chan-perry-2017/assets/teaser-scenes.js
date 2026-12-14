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
// teaser-scenes.js — Chan & Perry, Challenges and Opportunities in Media Mix Modeling
// (Google technical report, 2017). Unofficial explainer.
// Scene 1 uses the report's numbers (156 weekly points; 20+ channels x 3-4 parameters; 7-10 points
// per parameter); scenes 2-4 are schematics (labelled 模式図).
// Colours: orange = challenges; blue = proposed opportunities.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '全国の週次データ3年分は<span class="A">156点</span>しかないのに、MMM には推定するパラメータが多い。', en: '' },
    { ja: 'チャネルの出稿が<span class="A">一緒に動く</span>と、売上をどのチャネルに割り振るかが定まらない。', en: '' },
    { ja: '過去の出稿の範囲は狭く、その外の問い（倍にする、ゼロにする）は<span class="A">外挿</span>になる。', en: '' },
    { ja: '需要のある人や時期を狙う出稿は選択バイアスを生む。報告は<span class="B">データ・モデル・検証</span>の改善を提案する。', en: '' },
    { ja: '当てはまりが良くても、MMM の答えが因果効果とは限らない。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: data points vs parameters =====
    var g1 = S.g[0];
    S.dots1 = [];
    T(g1, 80, 100, '全国の週次データ 3年分 = 156 点', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    for (var i = 0; i < 156; i++) {
      var col = i % 26, row = Math.floor(i / 26);
      S.dots1.push(el('circle', { cx: 92 + col * 17, cy: 130 + row * 17, r: 6, fill: C.a }, g1));
    }
    S.p1 = TZ.panel(g1, 80, 270, '', C.ink, [['広告チャネル 20 以上 × チャネルごとに 3〜4 パラメータ（ラグと逓減）', 16], ['目安は 1 パラメータあたり 7〜10 点', 16, C.ink, 600], null, ['例：20 チャネル × 3 パラメータ × 7 点 = 420 点 が要る計算になる', 16, C.a, 650]]);
    S.cmp1 = TZ.pairs(g1, { x0: 300, x1: 820, v0: 0, v1: 450, y0: 420, rowH: 60, t0: 4.6, dt: 0.6,
      rows: [{ label: '必要な点数と手元の点数', a: 156, la: '156（手元）', b: 420, lb: '420（目安）' }], ticks: [] });
    TZ.note(g1, '420 は解説者が本文の目安から計算した例');

    // ===== scene 2: correlated inputs =====
    var g2 = S.g[1];
    var X0 = 90, X1 = 520, Y0 = 400, Y1 = 140, NT = 40;
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, X1, Y0 + 26, '週', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var rnd = H.rng(4), da = '', db = '';
    for (var k = 0; k < NT; k++) {
      var base = 0.5 + 0.35 * Math.sin(k / 5) + (rnd() - 0.5) * 0.1;
      var x = X0 + k / (NT - 1) * (X1 - X0);
      da += (k ? 'L' : 'M') + x.toFixed(1) + ' ' + (Y0 - base * 200).toFixed(1);
      db += (k ? 'L' : 'M') + x.toFixed(1) + ' ' + (Y0 - (base * 0.8 + 0.05 + (rnd() - 0.5) * 0.08) * 200).toFixed(1);
    }
    S.l2 = [el('path', { d: da, fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': 900, 'stroke-dashoffset': 900 }, g2),
            el('path', { d: db, fill: 'none', stroke: C.muted, 'stroke-width': 3, 'stroke-dasharray': 900, 'stroke-dashoffset': 900 }, g2)];
    T(g2, X0, Y1 - 10, 'チャネル A（橙）と チャネル B（灰）の出稿', { 'font-size': 15, fill: C.muted });
    S.alt2 = el('g', {}, g2);
    T(S.alt2, 600, 150, '同じくらい当てはまる割り振り', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    [['当てはめ 1', 0.75, 0.25], ['当てはめ 2', 0.4, 0.6], ['当てはめ 3', 0.15, 0.85]].forEach(function (r, i) {
      var y = 190 + i * 64;
      T(S.alt2, 600, y + 20, r[0], { 'font-size': 14, fill: C.muted });
      el('rect', { x: 690, y: y, width: 220 * r[1], height: 30, fill: C.a }, S.alt2);
      el('rect', { x: 690 + 220 * r[1], y: y, width: 220 * r[2], height: 30, fill: C.gray }, S.alt2);
    });
    T(S.alt2, 600, 400, '売上の何割が A によるかが定まらない', { 'font-size': 15, fill: C.a, 'font-weight': 600 });
    TZ.note(g2, '模式図');

    // ===== scene 3: limited range, extrapolation =====
    var g3 = S.g[2];
    var RX0 = 110, RX1 = 620, RY0 = 430, RY1 = 130;
    function rx(v) { return RX0 + v * (RX1 - RX0); }
    function ry(v) { return RY0 - v * (RY0 - RY1); }
    el('line', { x1: RX0, x2: RX1, y1: RY0, y2: RY0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: RX0, x2: RX0, y1: RY0, y2: RY1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, RX1, RY0 + 28, '出稿量', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g3, RX0 - 6, RY1 - 22, '広告による売上', { 'font-size': 15, fill: C.muted });
    el('rect', { x: rx(0.42), y: RY1 - 10, width: rx(0.6) - rx(0.42), height: RY0 - RY1 + 10, fill: C.panel }, g3);
    T(g3, rx(0.51), RY0 + 28, '観測された範囲', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    var curves = [function (v) { return 0.95 * (1 - Math.exp(-2.2 * v)); }, function (v) { return 0.40 + 0.47 * v; }, function (v) { return 0.81 * Math.pow(v, 0.35); }];
    var rr = H.rng(21);
    for (var q = 0; q < 14; q++) {
      var v = 0.43 + rr() * 0.16;
      el('circle', { cx: rx(v), cy: ry(curves[0](v) + (rr() - 0.5) * 0.03), r: 5, fill: C.ink }, g3);
    }
    S.c3 = curves.map(function (f, i) {
      var d = '';
      for (var s = 0; s <= 40; s++) { var u = s / 40; d += (s ? 'L' : 'M') + rx(u).toFixed(1) + ' ' + ry(f(u)).toFixed(1); }
      return el('path', { d: d, fill: 'none', stroke: [C.a, '#E07A3F', '#8F2F08'][i], 'stroke-width': 3, 'stroke-dasharray': 900, 'stroke-dashoffset': 900 }, g3);
    });
    S.p3 = TZ.panel(g3, 680, 170, '外挿の問題', C.a, [['範囲の中では', 15], ['どの曲線も同じくらい合う', 15], null, ['ゼロや倍の出稿では', 15], ['答えが大きく違う', 15, C.a, 650], null, ['現在の出稿の近くの', 15, C.muted], ['限界的な ROAS は比較的まし', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: selection bias + opportunities =====
    var g4 = S.g[3];
    function node(g, x, y, label, col) {
      el('rect', { x: x - 70, y: y - 22, width: 140, height: 44, rx: 10, fill: '#fff', stroke: col, 'stroke-width': 2 }, g);
      T(g, x, y + 6, label, { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink, 'font-weight': 600 });
    }
    function arrow(g, x1, y1, x2, y2, col, dash) {
      el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, 'stroke-width': 2.5, 'stroke-dasharray': dash || '' }, g);
      var a = Math.atan2(y2 - y1, x2 - x1), L = 11;
      el('polygon', { points: [x2, y2, x2 - L * Math.cos(a - 0.4), y2 - L * Math.sin(a - 0.4), x2 - L * Math.cos(a + 0.4), y2 - L * Math.sin(a + 0.4)].join(' '), fill: col }, g);
    }
    S.dag4 = el('g', {}, g4);
    node(S.dag4, 250, 140, '潜在的な需要', C.a);
    node(S.dag4, 130, 320, '検索広告の量', C.ink);
    node(S.dag4, 370, 320, '売上', C.ink);
    arrow(S.dag4, 220, 164, 150, 296, C.a);
    arrow(S.dag4, 280, 164, 350, 296, C.a);
    arrow(S.dag4, 202, 320, 296, 320, C.ink, '6 5');
    T(S.dag4, 250, 380, '需要が広告と売上の両方を動かす', { 'font-size': 15, fill: C.a, 'text-anchor': 'middle', 'font-weight': 600 });
    T(S.dag4, 250, 406, '（ターゲティング、季節性、ファネルの効果）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.op4 = TZ.panel(g4, 560, 120, '改善の方向', C.b, [['データの標準化', 15], ['ベイズモデル（事前分布、不確実性）', 15], ['カテゴリのモデル', 15], ['地域のモデル（階層ベイズ）', 15], ['検索量などの統制変数', 15], ['グラフィカルモデル', 15], ['シミュレーションによる検証', 15]]);
    TZ.note(g4, '模式図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['5つのモデルの R²', '0.98〜0.99'], ['売上の予測の違い', '最大 50%']],
      venue: 'GOOGLE TECHNICAL REPORT 2017', title: ['Challenges and Opportunities', 'in Media Mix Modeling'], tsize: 32,
      sub: 'メディアミックスモデルの課題と改善の方向',
      authors: ['David Chan, Michael Perry'], url: 'research.google/pubs/pub45998'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.dots1.forEach(function (d, i) { d.setAttribute('opacity', seg(t, 0.6 + i * 0.012, 0.9 + i * 0.012)); });
    S.p1.setAttribute('opacity', seg(t, 3.0, 3.8));
    TZ.renderBars(S.cmp1, t);
    S.l2.forEach(function (p, i) { p.setAttribute('stroke-dashoffset', 900 * (1 - seg(t, 8.6 + i * 0.5, 10.6 + i * 0.5))); });
    S.alt2.setAttribute('opacity', seg(t, 11.6, 12.4));
    S.c3.forEach(function (p, i) { p.setAttribute('stroke-dashoffset', 900 * (1 - seg(t, 17.4 + i * 0.9, 19.0 + i * 0.9))); });
    S.p3.setAttribute('opacity', seg(t, 20.4, 21.2));
    S.dag4.setAttribute('opacity', seg(t, 24.6, 25.4));
    S.op4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
