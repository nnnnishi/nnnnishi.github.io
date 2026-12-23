// ---- shared helpers for the explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Kiyohara, Nomura, Saito, Off-Policy Evaluation of Slate Bandit Policies via Optimizing Abstraction (WWW 2024).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図); probabilities are chosen by the explainer.
// Scene 4 draws the hypothetical example printed as Table 1 of the paper.
// Colours: orange = IPS / PI; blue = LIPS, weights on slate abstractions.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">IPS</span> はリスト1つ1つの確率の比を重みに使うので、重みの開きが大きく、分散も大きい。', en: '' },
    { ja: '<span class="A">PI</span> は枠ごとの比を使う。組合せの効果がある報酬は枠ごとの和で書けず、推定が偏る。', en: '' },
    { ja: '<span class="B">LIPS</span> はリストをまとめ、まとめた先での確率の比を重みに使う。', en: '' },
    { ja: '<span class="B">少しの偏りを許して</span>粗くまとめるほうが、誤差の合計が小さくなることがある。', en: '' },
    { ja: '報酬の形に仮定を置かず、まとめ方をログから学んでリストの方策を評価する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  var ROWS = [['0.4', '0.1', 0.25], ['0.1', '0.5', 5], ['0.4', '0.3', 0.75], ['0.1', '0.1', 1]];

  function table(g, y0, gap) {
    [['リスト', 100], ['記録用', 200], ['新しい方策', 300]].forEach(function (h) { T(g, h[1], 74, h[0], { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' }); });
    el('line', { x1: 60, x2: 640, y1: 92, y2: 92, stroke: C.hair, 'stroke-width': 1.5 }, g);
    ROWS.forEach(function (r, i) {
      var y = y0(i);
      T(g, 100, y, 's<tspan dy="5" font-size="13">' + (i + 1) + '</tspan>', { 'font-size': 20, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      T(g, 200, y, r[0], { 'font-size': 20, fill: C.ink, 'text-anchor': 'middle' });
      T(g, 300, y, r[1], { 'font-size': 20, fill: C.ink, 'text-anchor': 'middle' });
    });
  }
  function ry(i) { return 140 + i * 86 + (i > 1 ? 24 : 0); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    table(g1, ry);
    T(g1, 390, 74, 'IPS の重み', { 'font-size': 16, 'font-weight': 600, fill: C.a });
    S.s1 = ROWS.map(function (r, i) {
      return { r: el('rect', { x: 390, y: ry(i) - 24, width: 0, height: 34, fill: C.a }, g1), w: r[2] * 36,
        n: T(g1, 390 + r[2] * 36 + 10, ry(i) + 1, String(r[2]), { 'font-size': 20, 'font-weight': 650, fill: C.a }) };
    });
    S.p1 = TZ.panel(g1, PX, 170, 'リストは多すぎる', C.a, [['8 枠で各 10 択なら', 16], ['1 億通り', 18, C.a, 650], null, ['4,000 件のログには、', 16], ['ほとんどのリストが', 16], ['一度も現れない', 16]]);
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 70, 62, '例：見出しと画像の組合せがよいときだけ反応がある', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    T(g2, 330, 110, '画像 A', { 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' }); T(g2, 500, 110, '画像 B', { 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' });
    S.s2 = [[0, 0, '1'], [0, 1, '0'], [1, 0, '0'], [1, 1, '1']].map(function (c) {
      var g = el('g', {}, g2), x = 252 + c[1] * 170, y = 130 + c[0] * 126, on = c[2] === '1';
      el('rect', { x: x, y: y, width: 156, height: 112, rx: 12, fill: on ? C.bsoft : C.panel, stroke: on ? C.b : C.gray, 'stroke-width': 1.8 }, g);
      T(g, x + 78, y + 48, '報酬', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
      T(g, x + 78, y + 86, c[2], { 'font-size': 32, 'font-weight': 650, fill: on ? C.b : C.muted, 'text-anchor': 'middle' });
      return g;
    });
    T(g2, 236, 194, '見出し A', { 'font-size': 17, fill: C.ink, 'text-anchor': 'end' }); T(g2, 236, 320, '見出し B', { 'font-size': 17, fill: C.ink, 'text-anchor': 'end' });
    S.q2 = T(g2, 415, 436, '見出しの値 ＋ 画像の値では、この表を作れない', { 'font-size': 18, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, PX, 190, 'PI の仮定', C.a, [['報酬は枠ごとの値の和', 18, C.a, 650], null, ['仮定が崩れると、ログを', 16], ['増やしても偏りが残る', 16]]);
    TZ.note(g2, '模式図');

    // ===== scene 3 =====
    var g3 = S.g[2];
    S.b3 = [0, 1].map(function (k) { return el('rect', { x: 60, y: ry(k * 2) - 40, width: 290, height: 152, rx: 14, fill: C.bsoft }, g3); });
    table(g3, ry);
    T(g3, 390, 74, '重み', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    S.s3 = ROWS.map(function (r, i) {
      return { r: el('rect', { x: 390, y: ry(i) - 24, width: 0, height: 34 }, g3), a: r[2], b: i < 2 ? 1.2 : 0.8, n: el('text', { y: ry(i) + 1, 'font-size': 20, 'font-weight': 650 }, g3) };
    });
    S.p3 = TZ.panel(g3, PX, 150, 'まとめてから比を取る', C.b, [['上の組：0.6 ÷ 0.5 = 1.2', 17, C.b, 650], ['下の組：0.4 ÷ 0.5 = 0.8', 17, C.b, 650], null, ['まとめたリストの期待報酬', 16], ['が等しければ偏らない', 16], null, ['報酬は和で書けなくてよい', 16, C.ink, 600]]);
    TZ.note(g3, '模式図');

    // ===== scene 4 =====
    var g4 = S.g[3], X0 = 90, W = 480;
    T(g4, X0, 62, 'MSE = 偏り² + 分散（小さいほど良い）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.s4 = [['十分な抽象化（偏りなし）', 0, 1.0, '1.00', C.muted], ['粗くまとめて最適化した抽象化', 0.25, 0.2, '0.45', C.b]].map(function (r, i) {
      var y = 130 + i * 160;
      T(g4, X0 - 1, y - 16, r[0], { 'font-size': 18, 'font-weight': 600, fill: r[4] === C.b ? C.b : C.ink });
      return { v: el('rect', { x: X0, y: y, width: 0, height: 64, fill: i ? C.b : C.gray }, g4), b: el('rect', { x: X0, y: y, width: 0, height: 64, fill: '#9DB7F2' }, g4), vw: r[2] * W, bw: r[1] * W,
        n: T(g4, X0 + (r[1] + r[2]) * W + 14, y + 41, r[3], { 'font-size': 26, 'font-weight': 650, fill: r[4] === C.b ? C.b : C.ink }) };
    });
    [122, 282].forEach(function (y) { el('line', { x1: X0, x2: X0, y1: y, y2: y + 80, stroke: C.ink, 'stroke-width': 1.5 }, g4); });
    S.l4 = el('g', {}, g4);
    T(S.l4, X0 + 48, 384, '分散 0.2', { 'font-size': 16, fill: C.b, 'text-anchor': 'middle' }); T(S.l4, X0 + 160, 384, '偏り² 0.25', { 'font-size': 16, fill: C.b, 'text-anchor': 'middle' });
    S.p4 = TZ.panel(g4, PX, 170, '偏りと分散の交換', C.b, [['偏り²　+0.25', 18, C.ink, 600], ['分散　−0.8', 18, C.ink, 600], null, ['論文は、偏りをなくすこと', 16], ['より合計を小さくすることを', 16], ['目指す', 16]]);
    TZ.note(g4, '論文の Table 1（説明用の仮想の数値）から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['重みを計算する場所', 'リストの抽象表現'], ['不偏になる条件', 'まとめた先で期待報酬が等しい']],
      venue: 'WWW 2024', title: ['Off-Policy Evaluation of Slate Bandit', 'Policies via Optimizing Abstraction'], tsize: 32,
      sub: '抽象表現の最適化によるスレートバンディット方策のオフ方策評価', authors: ['Haruka Kiyohara, Masahiro Nomura, Yuta Saito'], url: 'arxiv.org/abs/2402.02171'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (r, i) { var k = seg(t, 1 + i * 0.6, 1.9 + i * 0.6); r.r.setAttribute('width', r.w * k); r.n.setAttribute('opacity', k); });
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    S.s2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.8 + i * 0.5, 9.4 + i * 0.5)); });
    S.q2.setAttribute('opacity', seg(t, 11.6, 12.3)); S.p2.setAttribute('opacity', seg(t, 12.4, 13.2));
    S.b3.forEach(function (r, i) { r.setAttribute('opacity', seg(t, 17.2 + i * 0.4, 17.9 + i * 0.4)); });
    var m = seg(t, 18.6, 20.6);
    S.s3.forEach(function (r) {
      var v = r.a + (r.b - r.a) * m, c = H.mix(C.a, C.b, m);
      r.r.setAttribute('width', v * 36); r.r.setAttribute('fill', c);
      r.n.setAttribute('x', 390 + v * 36 + 10); r.n.setAttribute('fill', c); r.n.textContent = m === 0 ? String(r.a) : m === 1 ? String(r.b) : v.toFixed(2);
    });
    S.p3.setAttribute('opacity', seg(t, 20.4, 21.2));
    S.s4.forEach(function (r, i) {
      var k = seg(t, 24.8 + i * 1.4, 26 + i * 1.4), q = seg(t, 26 + i * 1.4, 26.8 + i * 1.4);
      r.v.setAttribute('width', r.vw * k); r.b.setAttribute('x', 90 + r.vw * k); r.b.setAttribute('width', r.bw * q); r.n.setAttribute('opacity', q);
    });
    S.l4.setAttribute('opacity', seg(t, 28.2, 28.8)); S.p4.setAttribute('opacity', seg(t, 28.6, 29.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
