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
  return { T: T, panel: panel, pairs: pairs, renderBars: renderBars, title: title, note: note, fades: fades, tree: tree };
})();
// =====================================================================
// teaser-scenes.js — Abels, Anapolska & Büsing,
// Interval-Constrained Bipartite Matching over Time (Acta Informatica 2026; arXiv 2402.18469v5).
// Scenes 1 and 3 are schematics (labelled 模式図). Scene 2 draws the instance of Theorem 7
// with delta = 4 exactly as defined in the paper; Scene 4 shows the bounds of Table 1.
// Colours: orange = what is lost (fixed past slots, rejected jobs, EDF's many reassignments);
//          blue   = FirstFit / k-FirstFit and their guarantees.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '患者は受診できる区間とともに 1 人ずつ申し込み、<span class="B">その場で枠が決まる</span>。過ぎた日の予約は<span class="A">もう動かせない</span>。', en: '' },
    { ja: '先に入れた予約が固定されると、後から来た急ぎの患者が入らない。この例で FirstFit は <span class="A">10 件中 7 件</span>しか受け付けない。', en: '' },
    { ja: '<span class="B">FirstFit</span> は区間に余裕のある予約を後ろの空き枠へずらし、最少の付け替えで新しい患者を入れる。', en: '' },
    { ja: '受付件数の保証は <span class="B">FirstFit と k-FirstFit が 2/3</span>、EDF が 1。付け替えは EDF が最も多く、<span class="A">最悪 Θ(n²) 回</span>になる。', en: '' },
    { ja: '確定前の予約を付け替えてよければ、FirstFit で最適の 2/3 を保証でき、付け替えを制限してもこの保証は落ちない。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  function chip(g, x, y, w, h, label, kind) {
    var gg = el('g', {}, g);
    var st = {
      blue: { fill: C.bsoft, stroke: C.b, tc: C.b },
      gray: { fill: '#F2F4F7', stroke: C.muted, tc: C.ink },
      fixed: { fill: C.gray, stroke: C.gray, tc: C.ink },
      rej: { fill: '#FCEBDF', stroke: C.a, tc: C.a }
    }[kind];
    var r = el('rect', { x: x, y: y, width: w, height: h, rx: 6, fill: st.fill, stroke: st.stroke, 'stroke-width': 2 }, gg);
    if (kind === 'rej') r.setAttribute('stroke-dasharray', '5 3');
    T(gg, x + w / 2, y + h / 2 + 6, label, { 'font-size': 16, 'font-weight': 650, fill: st.tc, 'text-anchor': 'middle' });
    return gg;
  }
  function slots(g, x0, step, w, y, h, n, labelY) {
    for (var t = 1; t <= n; t++) {
      el('rect', { x: x0 + (t - 1) * step, y: y, width: w, height: h, rx: 7, fill: '#fff', stroke: C.hair, 'stroke-width': 1.5 }, g);
      if (labelY) T(g, x0 + (t - 1) * step + w / 2, labelY, String(t), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    }
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: the setting (schematic) =====
    var g1 = S.g[0], X1 = 70, ST1 = 52, W1 = 46;
    T(g1, 60, 64, '1 日 1 枠の予約表（模式図）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.fix1 = el('rect', { x: X1 - 4, y: 262, width: 0, height: 72, rx: 6, fill: '#FCEBDF' }, g1);
    slots(g1, X1, ST1, W1, 270, 56, 10, 356);
    T(g1, X1 - 10, 356, '枠', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var jobs1 = [
      { name: 'A', r: 2, d: 6, slot: 2, y: 108, t0: 0.8 },
      { name: 'B', r: 2, d: 4, slot: 3, y: 150, t0: 2.2 },
      { name: 'C', r: 5, d: 9, slot: 5, y: 192, t0: 3.6 }
    ];
    S.j1 = jobs1.map(function (j) {
      var gi = el('g', {}, g1), gc = el('g', {}, g1);
      el('rect', { x: X1 + (j.r - 1) * ST1, y: j.y, width: (j.d - j.r) * ST1 + W1, height: 14, rx: 7, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, gi);
      T(gi, X1 + (j.d - 1) * ST1 + W1 + 10, j.y + 13, j.name + ' の受診区間 [' + j.r + ', ' + j.d + ']', { 'font-size': 14, fill: C.b });
      chip(gc, X1 + (j.slot - 1) * ST1 + 3, 275, W1 - 6, 46, j.name, 'blue');
      return { gi: gi, gc: gc, t0: j.t0 };
    });
    S.now1 = el('g', {}, g1);
    el('line', { x1: 0, x2: 0, y1: 92, y2: 380, stroke: C.a, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }, S.now1);
    T(S.now1, 6, 400, '現在の時刻', { 'font-size': 14, 'font-weight': 650, fill: C.a });
    S.fixlab1 = T(g1, X1 + 1.5 * ST1, 440, '過ぎた枠は固定され、入った予約も動かせない', { 'font-size': 15, 'font-weight': 600, fill: C.a });
    S.p1 = TZ.panel(g1, PX, 120, 'ICBMT の設定', C.b, [
      ['各時刻に枠は 1 つ', 16],
      ['申し込みは到着時刻 a と', 16],
      ['受診区間 [r, d] をもつ', 16],
      null,
      ['その場で区間内の枠に', 16, C.b, 600],
      ['入れるか、断る', 16, C.b, 600],
      ['未来の予約は付け替えてよい', 15, C.muted],
      null,
      ['過ぎた枠は固定', 16, C.a, 600]
    ]);
    TZ.note(g1, '模式図');

    // ===== Scene 2: Theorem 7 instance, delta = 4 =====
    var g2 = S.g[1], X2 = 70, ST2 = 50, W2 = 44;
    T(g2, 60, 60, '論文 Theorem 7 の例（δ = 4）：通常 j が 3 件、急ぎ u・v が 7 件', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    T(g2, X2, 112, 'FirstFit の割当', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    S.fix2 = el('rect', { x: X2 - 4, y: 182, width: 3 * ST2 + 2, height: 64, rx: 6, fill: '#FCEBDF' }, g2);
    slots(g2, X2, ST2, W2, 188, 52, 10, 266);
    var ff = [['j1', 1, 'gray'], ['j2', 2, 'gray'], ['j3', 3, 'gray'], ['u1', 4, 'blue'], ['u2', 5, 'blue'], ['u3', 6, 'blue'], ['u4', 7, 'blue']];
    S.ff2 = ff.map(function (c, i) {
      return { g: chip(g2, X2 + (c[1] - 1) * ST2 + 3, 192, W2 - 6, 44, c[0], c[2]), t0: 8.5 + i * 0.32 };
    });
    S.now2 = el('g', {}, g2);
    el('line', { x1: X2 + 3 * ST2 - 3, x2: X2 + 3 * ST2 - 3, y1: 120, y2: 250, stroke: C.a, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }, S.now2);
    T(S.now2, X2 + 3 * ST2 - 9, 140, '時刻 3', { 'font-size': 14, 'font-weight': 650, fill: C.a, 'text-anchor': 'end' });
    S.v2 = ['v1', 'v2', 'v3'].map(function (nm, i) {
      var gg = el('g', {}, g2);
      chip(gg, X2 + (4 - 1 + i) * ST2 + 3, 126, W2 - 6, 44, nm, 'rej');
      return { g: gg, t0: 11.6 + i * 0.35 };
    });
    S.rej2 = T(g2, X2 + 7 * ST2 + 6, 155, '区間 [4, 7] が埋まり断る', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    S.opt2 = el('g', {}, g2);
    T(S.opt2, X2, 312, '最適解の割当（通常ジョブを後ろへ回す）', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    slots(S.opt2, X2, ST2, W2, 326, 52, 10, 404);
    [['u1', 1, 'blue'], ['u2', 2, 'blue'], ['u3', 3, 'blue'], ['u4', 4, 'blue'], ['v1', 5, 'blue'], ['v2', 6, 'blue'], ['v3', 7, 'blue'], ['j1', 8, 'gray'], ['j2', 9, 'gray'], ['j3', 10, 'gray']]
      .forEach(function (c) { chip(S.opt2, X2 + (c[1] - 1) * ST2 + 3, 330, W2 - 6, 44, c[0], c[2]); });
    T(g2, X2, 452, 'j：区間 [1, 10]、u・v：区間の長さ 4（uᵢ は [i, i+3]、v は [4, 7]）', { 'font-size': 14, fill: C.muted });
    S.p2 = el('g', {}, g2);
    T(S.p2, PX, 128, 'FirstFit', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    T(S.p2, PX, 186, '7 件', { 'font-size': 44, 'font-weight': 700, fill: C.a });
    T(S.p2, PX, 246, '最適', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    T(S.p2, PX, 304, '10 件', { 'font-size': 44, 'font-weight': 700, fill: C.ink });
    T(S.p2, PX, 360, '一般の δ では', { 'font-size': 15, fill: C.muted });
    T(S.p2, PX, 388, '(2δ − 1) / (3δ − 2) → 2/3', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    TZ.note(g2, '論文 Theorem 7 の構成（δ = 4、Δ = 10）');

    // ===== Scene 3: FirstFit's shortest augmenting path (schematic) =====
    var g3 = S.g[2], X3 = 90, ST3 = 60, W3 = 54;
    T(g3, 60, 64, 'FirstFit の付け替え（模式図）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('rect', { x: X3 - 4, y: 242, width: ST3 + 2, height: 70, rx: 6, fill: '#FCEBDF' }, g3);
    el('line', { x1: X3 + ST3 - 3, x2: X3 + ST3 - 3, y1: 180, y2: 320, stroke: C.a, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }, g3);
    slots(g3, X3, ST3, W3, 248, 58, 8, 330);
    chip(g3, X3 + 3, 252, W3 - 6, 50, 'P', 'fixed');
    chip(g3, X3 + 2 * ST3 + 3, 252, W3 - 6, 50, 'B', 'gray');
    chip(g3, X3 + 3 * ST3 + 3, 252, W3 - 6, 50, 'C', 'gray');
    S.A3 = chip(g3, 0, 252, W3 - 6, 50, 'A', 'blue');
    S.X3 = chip(g3, X3 + ST3 + 3, 0, W3 - 6, 50, 'X', 'blue');
    S.xi3 = el('g', {}, g3);
    el('rect', { x: X3 + ST3, y: 108, width: ST3 + W3, height: 14, rx: 7, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, S.xi3);
    T(S.xi3, X3 + 2 * ST3 + W3 + 12, 121, '新しい X の区間 [2, 3]：どちらも埋まっている', { 'font-size': 14, 'font-weight': 600, fill: C.b });
    [['A', 2, 7, 372, C.b], ['B', 3, 4, 400, C.muted], ['C', 4, 5, 428, C.muted]].forEach(function (r) {
      el('rect', { x: X3 + (r[1] - 1) * ST3, y: r[3] - 12, width: (r[2] - r[1]) * ST3 + W3, height: 12, rx: 6, fill: r[0] === 'A' ? C.bsoft : '#F2F4F7', stroke: r[4], 'stroke-width': 1.2 }, g3);
      T(g3, X3 + (r[2] - 1) * ST3 + W3 + 10, r[3], r[0] + ' [' + r[1] + ', ' + r[2] + ']', { 'font-size': 14, fill: r[4] });
    });
    S.arc3 = el('path', { d: 'M ' + (X3 + ST3 + W3 / 2) + ' 246 C ' + (X3 + ST3 + 40) + ' 196, ' + (X3 + 4 * ST3) + ' 196, ' + (X3 + 4 * ST3 + W3 / 2) + ' 246', fill: 'none', stroke: C.b, 'stroke-width': 2.5 }, g3);
    S.lab3 = T(g3, X3 + 2.6 * ST3, 186, '付け替え 1 回で X が入る', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.alt3 = T(g3, 60, 470, 'X → 3、B → 4、C → 5 の連鎖でも入るが付け替えが 2 回かかるので選ばない', { 'font-size': 14, fill: C.muted });
    S.p3 = TZ.panel(g3, PX, 130, 'FirstFit の手順', C.b, [
      ['1. r 以降で最も早い', 16],
      ['空き枠を終点にする', 16],
      null,
      ['2. 付け替えが最少の', 16],
      ['連鎖（最短の増加路）', 16],
      ['を幅優先探索で探す', 16],
      null,
      ['3. なければ断る', 16, C.a, 600]
    ]);
    TZ.note(g3, '模式図');

    // ===== Scene 4: Table 1 bounds =====
    var g4 = S.g[3], x0 = 250, x1 = 580;
    var sc = function (v) { return x0 + v * (x1 - x0); };
    T(g4, 60, 64, '受付件数の競争比（論文 Table 1、すべてタイト）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    [0, 0.5, 2 / 3, 1].forEach(function (v, i) {
      el('line', { x1: sc(v), x2: sc(v), y1: 90, y2: 372, stroke: C.hair, 'stroke-width': 1 }, g4);
      T(g4, sc(v), 394, ['0', '1/2', '2/3', '1'][i], { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: x0, x2: x0, y1: 90, y2: 372, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    var rows = [
      { grp: '区間制約あり（ICBMT）', y: 100 },
      { n: 'FirstFit', v: 2 / 3, l: '2/3', c: C.b, y: 116 },
      { n: 'k-FirstFit', v: 2 / 3, l: '2/3', c: C.b, y: 148 },
      { n: 'EDF', v: 1, l: '1（最適）', c: C.ink, y: 180 },
      { grp: '区間制約なし（BMT）', y: 236 },
      { n: 'FirstFit', v: 2 / 3, l: '2/3（最良）', c: C.b, y: 252 },
      { n: 'k-FirstFit', v: 2 / 3, l: '2/3（最良）', c: C.b, y: 284 },
      { n: 'EDF', v: 0.5, l: '1/2', c: C.ink, y: 316 }
    ];
    S.b4 = [];
    var k = 0;
    rows.forEach(function (r) {
      if (r.grp) { T(g4, 60, r.y + 6, r.grp, { 'font-size': 15, 'font-weight': 650, fill: C.muted }); return; }
      T(g4, x0 - 12, r.y + 19, r.n, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: x0, y: r.y + 4, width: 0, height: 22, fill: r.c }, g4);
      var lab = T(g4, sc(r.v) + 8, r.y + 21, r.l, { 'font-size': 15, 'font-weight': 650, fill: r.c });
      S.b4.push({ rect: rect, lab: lab, w: sc(r.v) - x0, t0: 24.6 + k * 0.45 });
      k++;
    });
    S.re4 = el('g', {}, g4);
    el('rect', { x: 60, y: 416, width: 540, height: 78, rx: 12, fill: C.panel }, S.re4);
    T(S.re4, 80, 444, '付け替え回数（最悪の場合、両方の設定）', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    T(S.re4, 80, 476, 'FirstFit Ω(n log n)', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(S.re4, 262, 476, 'k-FirstFit Θ(n)', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(S.re4, 430, 476, 'EDF Θ(n²)', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    S.p4 = TZ.panel(g4, PX, 130, '読み方', C.ink, [
      ['EDF は区間制約ありで', 16],
      ['最適だが、付け替えが', 16],
      ['最悪 Θ(n²) 回', 16, C.a, 650],
      null,
      ['k-FirstFit は付け替え', 16],
      ['kn 回以下で 2/3 を保つ', 16, C.b, 650],
      null,
      ['区間制約がなければ', 16],
      ['2/3 が決定的な', 16],
      ['アルゴリズムの最良値', 16]
    ]);
    TZ.note(g4, '論文 Table 1 より');

    // ===== Scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [
        ['FirstFit の競争比', '2/3（タイト）'],
        ['k-FirstFit の付け替え', 'kn 回以下で 2/3']
      ],
      venue: 'Acta Informatica · 2026（arXiv 2402.18469）',
      title: ['Interval-Constrained Bipartite', 'Matching over Time'],
      tsize: 30,
      sub: '時間とともに確定していく、区間制約つきの二部マッチング',
      authors: ['Andreas Abels · Mariia Anapolska · Christina Büsing'],
      url: 'https://arxiv.org/abs/2402.18469'
    });

    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);

    // Scene 1
    S.j1.forEach(function (j) {
      j.gi.setAttribute('opacity', seg(t, j.t0, j.t0 + 0.5));
      var p = seg(t, j.t0 + 0.5, j.t0 + 1.1);
      j.gc.setAttribute('opacity', p);
      j.gc.setAttribute('transform', 'translate(0,' + ((1 - p) * -40) + ')');
    });
    var m = seg(t, 5.0, 6.4), nowX = 70 - 3 + m * 3 * 52;
    S.now1.setAttribute('transform', 'translate(' + nowX + ',0)');
    S.fix1.setAttribute('width', Math.max(0, m * 3 * 52));
    S.fixlab1.setAttribute('opacity', seg(t, 6.2, 6.8));

    // Scene 2
    S.ff2.forEach(function (c) { c.g.setAttribute('opacity', seg(t, c.t0, c.t0 + 0.3)); });
    var f2 = seg(t, 10.9, 11.4);
    S.now2.setAttribute('opacity', f2); S.fix2.setAttribute('opacity', f2);
    S.v2.forEach(function (c) {
      var p = seg(t, c.t0, c.t0 + 0.4);
      c.g.setAttribute('opacity', p);
      c.g.setAttribute('transform', 'translate(0,' + ((1 - p) * -24) + ')');
    });
    S.rej2.setAttribute('opacity', seg(t, 12.7, 13.1));
    S.opt2.setAttribute('opacity', seg(t, 13.3, 14.0));
    S.p2.setAttribute('opacity', seg(t, 12.9, 13.5));

    // Scene 3
    var a = seg(t, 18.4, 19.6);
    var ax = 90 + 60 + 3 + a * 3 * 60;
    S.A3.setAttribute('transform', 'translate(' + ax + ',' + (-Math.sin(a * Math.PI) * 46) + ')');
    var xin = seg(t, 16.6, 17.2), xd = seg(t, 19.8, 20.6);
    S.xi3.setAttribute('opacity', xin);
    S.X3.setAttribute('opacity', xin);
    S.X3.setAttribute('transform', 'translate(0,' + (136 + xd * 116) + ')');
    S.arc3.setAttribute('opacity', seg(t, 17.6, 18.2) * (1 - seg(t, 20.6, 21.0) * 0.6));
    S.lab3.setAttribute('opacity', seg(t, 20.6, 21.1));
    S.alt3.setAttribute('opacity', seg(t, 21.5, 22.0));

    // Scene 4
    S.b4.forEach(function (b) {
      b.rect.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.7))));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.re4.setAttribute('opacity', seg(t, 27.8, 28.5));
    S.p4.setAttribute('opacity', seg(t, 28.6, 29.3));
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 31.5
  });
})();
