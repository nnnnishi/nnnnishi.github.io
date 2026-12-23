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
// teaser-scenes.js — Ben-Tal, Hazan, Koren & Mannor, Oracle-Based Robust Optimization via Online Learning (OR 2015).
// Unofficial explainer. Scene 1 restates Section 4; scene 3 runs Algorithm 1 on a three-variable LP made for this page
// (values (1, 0.95, 0.9) + 0.5 u, |u| <= 1, eps = 0.05); scene 4 plots T = G^2 D^2 / eps^2 of Theorem 3 with GD = 1.
// Colours: orange = robust counterpart / adversary; blue = oracle for the original problem and the average.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'パラメータの最悪値に備えると、問題が<span class="A">難しい種類に変わる</span>ことが多い。', en: '' },
    { ja: '論文は<span class="A">敵</span>がパラメータを動かすたびに、<span class="B">元の問題の解法</span>を呼び直す。', en: '' },
    { ja: '1つずつの解は最悪の場合に弱い。それでも<span class="B">平均した解</span>は最適な最悪値に近づいていく。', en: '' },
    { ja: '呼び出しの回数は<span class="B">精度の2乗に反比例</span>し、変数の数には直接は依存しない。', en: '' },
    { ja: '違反が小さい解か、解がないという正しい結論のどちらかが得られる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  // Algorithm 1 on the toy LP
  var c0 = [1, 0.95, 0.9], SG = 0.5, NT = 40;
  function norm(v) { return Math.sqrt(v.reduce(function (s, a) { return s + a * a; }, 0)); }
  function worst(x) { return x.reduce(function (s, a, i) { return s + a * c0[i]; }, 0) - SG * norm(x); }
  function run() {
    var eta = 2 / (SG * 20), u = [0, 0, 0], sum = [0, 0, 0], out = [];
    for (var t = 1; t <= NT; t++) {
      var k = 0; [1, 2].forEach(function (i) { if (c0[i] + SG * u[i] > c0[k] + SG * u[k] + 1e-12) k = i; });
      sum[k]++;
      var x = sum.map(function (a) { return a / t; });
      out.push({ k: k, x: x, w: worst(x) });
      u[k] -= eta * SG; var n = Math.max(1, norm(u)); u = u.map(function (a) { return a / n; });
    }
    return out;
  }
  function arrow(g, x1, x2, y, col) {
    var s = x2 > x1 ? -1 : 1;
    return el('path', { d: 'M' + x1 + ' ' + y + ' H' + x2 + ' M' + (x2 + s * 11) + ' ' + (y - 8) + ' L' + x2 + ' ' + y + ' L' + (x2 + s * 11) + ' ' + (y + 8), stroke: col, 'stroke-width': 2.5, fill: 'none' }, g);
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 185, 90, '元の問題', { 'font-size': 17, 'font-weight': 600, 'text-anchor': 'middle', fill: C.b });
    T(g1, 525, 90, 'ロバスト版', { 'font-size': 17, 'font-weight': 600, 'text-anchor': 'middle', fill: C.a });
    S.r1 = [['線形計画', '二次錐計画'], ['二次計画', '半正定値計画'], ['半正定値計画', '一般に NP 困難']].map(function (r, i) {
      var g = el('g', {}, g1), y = 114 + i * 116;
      el('rect', { x: 70, y: y, width: 230, height: 84, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, g);
      T(g, 185, y + 49, r[0], { 'font-size': 20, 'font-weight': 600, 'text-anchor': 'middle', fill: C.ink });
      var h = el('g', {}, g); arrow(h, 314, 392, y + 42, C.muted);
      el('rect', { x: 406, y: y, width: 240, height: 84, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.5 }, h);
      T(h, 526, y + 49, r[1], { 'font-size': 20, 'font-weight': 600, 'text-anchor': 'middle', fill: C.ink });
      return { g: g, h: h };
    });
    S.p1 = TZ.panel(g1, PX, 140, '計算が重くなる', C.a, [['元の問題に専用の速い', 16], ['解法があっても、そのまま', 16], ['では使えない', 16], null, ['不確実性集合が楕円体の', 15, C.muted], ['場合。二次計画は二次', 15, C.muted], ['制約つきのもの', 15, C.muted]]);
    TZ.note(g1, '論文の第4節から作図');

    // ===== scene 2: loop =====
    var g2 = S.g[1];
    el('rect', { x: 70, y: 130, width: 220, height: 120, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, g2);
    T(g2, 180, 180, '敵', { 'font-size': 22, 'font-weight': 650, 'text-anchor': 'middle', fill: C.a });
    T(g2, 180, 216, 'パラメータ u を動かす', { 'font-size': 16, 'text-anchor': 'middle', fill: C.ink });
    el('rect', { x: 430, y: 130, width: 220, height: 120, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, g2);
    T(g2, 540, 180, 'オラクル', { 'font-size': 22, 'font-weight': 650, 'text-anchor': 'middle', fill: C.b });
    T(g2, 540, 216, '元の問題を解く', { 'font-size': 16, 'text-anchor': 'middle', fill: C.ink });
    S.a2 = [arrow(g2, 304, 416, 166, C.a), arrow(g2, 416, 304, 220, C.b)];
    T(g2, 360, 150, 'u', { 'font-size': 20, 'font-style': 'italic', 'text-anchor': 'middle', fill: C.a });
    T(g2, 360, 248, 'x', { 'font-size': 20, 'font-style': 'italic', 'text-anchor': 'middle', fill: C.b });
    T(g2, 70, 326, '集めた解', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    S.c2 = []; for (var i = 0; i < 12; i++) S.c2.push(el('circle', { cx: 86 + i * 50, cy: 362, r: 15, fill: C.b }, g2));
    S.o2 = T(g2, 70, 424, '最後に、集めた解をすべて平均して返す', { 'font-size': 18, 'font-weight': 600, fill: C.ink });
    S.p2 = TZ.panel(g2, PX, 140, '1回ごとの処理', C.ink, [['敵は、制約の違反が', 16, C.a], ['大きくなる方向へ進む', 16, C.a], null, ['オラクルは、その u での', 16, C.b], ['解を返す', 16, C.b], null, ['ロバスト版の問題を直接', 15, C.muted], ['解くことは一度もない', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: toy LP =====
    var g3 = S.g[2], R = S.R = run();
    T(g3, 70, 76, '今回の解', { 'font-size': 17, 'font-weight': 600, fill: C.a });
    T(g3, 70, 246, 'ここまでの平均', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    S.b3 = [0, 1, 2].map(function (i) {
      var x = 80 + i * 76;
      T(g3, x + 26, 212, '選択肢' + (i + 1), { 'font-size': 14, 'text-anchor': 'middle', fill: C.muted });
      T(g3, x + 26, 422, '選択肢' + (i + 1), { 'font-size': 14, 'text-anchor': 'middle', fill: C.muted });
      return [el('rect', { x: x, y: 190, width: 52, height: 0, fill: C.a }, g3), el('rect', { x: x, y: 400, width: 52, height: 0, fill: C.b }, g3)];
    });
    el('line', { x1: 70, x2: 296, y1: 190, y2: 190, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: 70, x2: 296, y1: 400, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    var sx = S.sx = function (t) { return 390 + t / NT * 260; }, sy = S.sy = function (v) { return 400 - (v - 0.4) / 0.3 * 290; };
    [0.4, 0.5, 0.6, 0.7].forEach(function (v) {
      el('line', { x1: 390, x2: 650, y1: sy(v), y2: sy(v), stroke: v === 0.4 ? C.ink : C.hair, 'stroke-width': v === 0.4 ? 1.5 : 1 }, g3);
      T(g3, 380, sy(v) + 5, v.toFixed(1), { 'font-size': 14, 'text-anchor': 'end', fill: C.muted });
    });
    T(g3, 350, 76, '平均した解の最悪値', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    [0, 20, 40].forEach(function (t) { T(g3, sx(t), 422, String(t), { 'font-size': 14, 'text-anchor': 'middle', fill: C.muted }); });
    T(g3, 520, 448, '呼び出した回数', { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
    el('line', { x1: 390, x2: 650, y1: sy(0.664), y2: sy(0.664), stroke: C.muted, 'stroke-width': 2, 'stroke-dasharray': '3 4' }, g3);
    T(g3, 650, sy(0.664) - 10, '最適な最悪値', { 'font-size': 14, 'text-anchor': 'end', fill: C.muted });
    el('line', { x1: 390, x2: 650, y1: sy(0.5), y2: sy(0.5), stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '7 5' }, g3);
    T(g3, 650, sy(0.5) + 22, '1つの解なら最大 0.5', { 'font-size': 14, 'text-anchor': 'end', fill: C.a });
    S.l3 = el('path', { d: '', fill: 'none', stroke: C.b, 'stroke-width': 3.5 }, g3);
    S.p3 = TZ.panel(g3, PX, 140, '小さな線形計画の例', C.ink, [['3つの選択肢に割合を配り、', 16], ['値の合計を大きくする', 16], null, ['オラクルは毎回、1つの', 16, C.a], ['選択肢に全部を配る', 16, C.a], null, ['平均すると、値のずれに', 16, C.b], ['強い配り方になる', 16, C.b]]);
    TZ.note(g3, '解説者による数値例');

    // ===== scene 4: T = 1/eps^2 =====
    var g4 = S.g[3];
    T(g4, 70, 84, '精度 ε', { 'font-size': 16, 'font-weight': 600, fill: C.muted });
    T(g4, 190, 84, 'オラクルを呼ぶ回数', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    S.r4 = [[0.2, 25], [0.1, 100], [0.05, 400]].map(function (r, i) {
      var y = 116 + i * 96;
      T(g4, 70, y + 37, String(r[0]), { 'font-size': 22, 'font-weight': 600, fill: C.ink });
      return { r: el('rect', { x: 190, y: y, width: 0, height: 56, rx: 4, fill: C.b }, g4), w: r[1] / 400 * 380, t: T(g4, 200 + r[1] / 400 * 380, y + 37, r[1] + ' 回', { 'font-size': 22, 'font-weight': 700, fill: C.b }) };
    });
    S.q4 = T(g4, 70, 446, '精度を半分にすると、回数は4倍になる', { 'font-size': 18, 'font-weight': 600, fill: C.ink });
    S.p4 = TZ.panel(g4, PX + 10, 140, '返された解の保証', C.b, [['不確実性集合のどの値でも', 16], ['制約の違反は 2ε 以内', 16], null, ['条件：制約が解について', 15, C.muted], ['凸、パラメータについて', 15, C.muted], ['凹で、集合が凸', 15, C.muted], null, ['論文に数値実験はない', 15, C.muted]]);
    TZ.note(g4, '論文の定理3の式で GD = 1 として作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['必要なもの', '元の問題を解く手続き'], ['返す解', '集めた解の平均']],
      venue: 'OPERATIONS RESEARCH 2015', title: ['Oracle-Based Robust Optimization', 'via Online Learning'], tsize: 34,
      sub: 'オンライン学習による、オラクルを使ったロバスト最適化', authors: ['Aharon Ben-Tal, Elad Hazan, Tomer Koren, Shie Mannor'], url: 'arxiv.org/abs/1402.6361'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.r1.forEach(function (r, i) { r.g.setAttribute('opacity', seg(t, 0.7 + i * 1.1, 1.3 + i * 1.1)); r.h.setAttribute('opacity', seg(t, 1.3 + i * 1.1, 1.9 + i * 1.1)); });
    S.p1.setAttribute('opacity', seg(t, 4, 4.8));
    // scene 2: 12 rounds from 9 s
    var q = H.clamp((t - 9) / 4) * 12, f = q - Math.floor(q), on = t > 9 && q < 12;
    S.a2[0].setAttribute('opacity', on ? (f < 0.5 ? 1 : 0.25) : 1); S.a2[1].setAttribute('opacity', on ? (f < 0.5 ? 0.25 : 1) : 1);
    S.c2.forEach(function (c, i) { c.setAttribute('opacity', q >= i + 0.6 ? 1 : 0.1); });
    S.o2.setAttribute('opacity', seg(t, 13.1, 13.7)); S.p2.setAttribute('opacity', seg(t, 9, 9.8));
    // scene 3
    var m = Math.max(1, Math.min(NT, Math.ceil(H.clamp((t - 16.8) / 4.6) * NT))), r = S.R[m - 1], d = '';
    S.b3.forEach(function (b, i) {
      var h1 = i === r.k ? 96 : 0, h2 = r.x[i] * 130;
      b[0].setAttribute('height', h1); b[0].setAttribute('y', 190 - h1); b[1].setAttribute('height', h2); b[1].setAttribute('y', 400 - h2);
    });
    for (var j = 0; j < m; j++) d += (j ? ' L' : 'M') + S.sx(j + 1).toFixed(1) + ' ' + S.sy(S.R[j].w).toFixed(1);
    S.l3.setAttribute('d', d); S.p3.setAttribute('opacity', seg(t, 16.8, 17.6));
    S.r4.forEach(function (b, i) { b.r.setAttribute('width', b.w * seg(t, 24.8 + i * 0.9, 25.8 + i * 0.9)); b.t.setAttribute('opacity', seg(t, 25.5 + i * 0.9, 26 + i * 0.9)); });
    S.q4.setAttribute('opacity', seg(t, 28, 28.6)); S.p4.setAttribute('opacity', seg(t, 28.4, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 21 });
})();
