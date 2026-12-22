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
// teaser-scenes.js — Chen, Wang, Zhou, Zhou, Online Bipartite Matching with Reusable Capacity under
// Non-Stationary Rewards (arXiv 2608.18130v1). Unofficial explainer.
// Scenes 1-3 are schematics with explainer-chosen toy values (labelled 模式図).
// Scene 4 is the explainer's own calculation from the leading terms stated in the paper:
// ln(RD) (Ekbatani et al.'s FLB, as cited in the paper) vs ln(δD) (GR-BAL, Theorem 3), for a reward
// rate that doubles every D time units (δ = 2, D = 10, R = 2^(T/D)). The paper reports no such numbers.
// Colours: orange = guarantee calibrated by the global ratio R; blue = local ratio δ and the proposed methods.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '仕事は処理時間のあいだだけサーバーの容量を 1 単位占め、終われば容量は戻る。', en: '' },
    { ja: '報酬率が上がり続けると<span class="A">全期間の比 R</span> は大きくなるが、<span class="B">近い時刻どうしの比 δ</span> は小さいまま。', en: '' },
    { ja: '<span class="B">TS-BAL</span> は受けた仕事が塞ぎうる将来の仕事の並びを最悪に取り、損失の合計を機会費用にする。', en: '' },
    { ja: '報酬が D ごとに 2 倍になる例では、R で決まる主要項は期間とともに伸び、δ で決まる主要項は一定のまま。', en: '' },
    { ja: '報酬が時期によって変わっても、近い時刻どうしの報酬の差だけで決まる保証を示した研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  // toy blocking-loss profile on [0, 5) (same values as 図1 on the page)
  var SEGS = [[0, 0.6, 1], [0.6, 1.4, 3], [1.4, 2.2, 1], [2.2, 2.8, 4], [2.8, 3.5, 1.5], [3.5, 4.2, 3.5], [4.2, 5, 1]];
  function Lv(t) { for (var i = 0; i < SEGS.length; i++) if (t >= SEGS[i][0] && t < SEGS[i][1]) return SEGS[i][2]; return 0; }
  var TS = [0.7, 1.7, 2.7, 3.9, 4.9];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: one server with 4 units; jobs occupy [t, t+d) =====
    var g1 = S.g[0];
    T(g1, 70, 70, 'サーバー i（同時に 4 件まで処理できる）', { 'font-size': 15, fill: C.muted });
    var X0 = 150, X1 = 610;
    for (var k = 0; k < 4; k++) {
      var y = 100 + k * 62;
      T(g1, X0 - 14, y + 26, '容量 ' + (k + 1), { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      el('rect', { x: X0, y: y + 6, width: X1 - X0, height: 32, rx: 4, fill: C.panel }, g1);
    }
    el('line', { x1: X0, x2: X1 + 6, y1: 362, y2: 362, stroke: C.ink, 'stroke-width': 1.4 }, g1);
    T(g1, X1 + 10, 367, '時間', { 'font-size': 14, fill: C.muted });
    var jobs = [[0, 0.02, 0.30], [1, 0.08, 0.55], [2, 0.16, 0.40], [0, 0.34, 0.62], [3, 0.42, 0.88], [2, 0.48, 0.70], [0, 0.66, 0.96], [1, 0.72, 0.98]];
    S.j1 = jobs.map(function (u, i) {
      var x0 = X0 + u[1] * (X1 - X0), x1 = X0 + u[2] * (X1 - X0), y = 100 + u[0] * 62;
      var r = el('rect', { x: x0, y: y + 6, width: 0, height: 32, rx: 4, fill: C.gray, stroke: '#fff', 'stroke-width': 1.5 }, g1);
      var a = el('line', { x1: x0, x2: x0, y1: 92, y2: 362, stroke: C.ink, 'stroke-width': 1, 'stroke-dasharray': '3 4' }, g1);
      return { r: r, a: a, w: x1 - x0, t0: 0.9 + i * 0.6 };
    });
    T(g1, X0, 392, '点線：仕事が届いた時刻。届いたらすぐ、入れるか断るかを決める', { 'font-size': 14, fill: C.muted });
    S.p1 = TZ.panel(g1, PX, 130, '再利用できる容量', C.ink, [['処理時間 d のあいだ', 16], ['容量を 1 単位使い', 16], ['報酬 r·d を得る', 16], null, ['1 ≤ d ≤ D', 15, C.muted], ['先の到着は分からない', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: reward drift; R grows, δ stays =====
    var g2 = S.g[1];
    var AX0 = 110, AX1 = 600, AY0 = 400, AY1 = 90;   // time 0..8D, log2 reward 0..8
    function ax(t) { return AX0 + t / 8 * (AX1 - AX0); }
    function ay(l) { return AY0 - l / 8 * (AY0 - AY1); }
    el('line', { x1: AX0, x2: AX1 + 6, y1: AY0, y2: AY0, stroke: C.ink, 'stroke-width': 1.4 }, g2);
    el('line', { x1: AX0, x2: AX0, y1: AY0, y2: AY1 - 10, stroke: C.ink, 'stroke-width': 1.4 }, g2);
    T(g2, AX1 + 10, AY0 + 5, '時間', { 'font-size': 14, fill: C.muted });
    T(g2, AX0 - 8, AY1 - 20, '報酬率（対数目盛り）', { 'font-size': 14, fill: C.muted });
    var pts = [];
    for (var s = 0; s <= 80; s++) {
      var tt = s / 10, w = tt + 0.35 * Math.sin(tt * 2.1);   // log2 reward: rises about 1 per D
      pts.push([ax(tt), ay(Math.max(0, w))]);
    }
    S.curve2 = el('path', { d: 'M' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' L'), fill: 'none', stroke: C.ink, 'stroke-width': 3 }, g2);
    S.len2 = S.curve2.getTotalLength ? S.curve2.getTotalLength() : 900;
    S.curve2.setAttribute('stroke-dasharray', S.len2);
    // local window of width D
    S.win2 = el('g', {}, g2);
    el('rect', { x: ax(3), y: AY1, width: ax(4) - ax(3), height: AY0 - AY1, fill: C.bsoft }, S.win2);
    T(S.win2, (ax(3) + ax(4)) / 2, AY0 + 24, '幅 D', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    T(S.win2, (ax(3) + ax(4)) / 2, AY1 + 22, '比 ≤ δ', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    g2.insertBefore(S.win2, S.curve2);
    // global arrow
    S.arr2 = el('g', {}, g2);
    el('line', { x1: AX1 + 50, x2: AX1 + 50, y1: ay(0), y2: ay(8), stroke: C.a, 'stroke-width': 2.5 }, S.arr2);
    el('path', { d: 'M' + (AX1 + 42) + ' ' + (ay(8) + 12) + ' L' + (AX1 + 50) + ' ' + ay(8) + ' L' + (AX1 + 58) + ' ' + (ay(8) + 12), fill: 'none', stroke: C.a, 'stroke-width': 2.5 }, S.arr2);
    T(S.arr2, AX1 + 64, (ay(0) + ay(8)) / 2, 'R', { 'font-size': 26, 'font-weight': 700, fill: C.a });
    S.p2 = TZ.panel(g2, PX + 20, 150, '2 つの比', C.ink, [['全期間の比 R', 17, C.a, 650], ['期間とともに大きくなる', 15, C.muted], null, ['近い時刻どうしの比 δ', 17, C.b, 650], ['小さいまま', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: worst reuse schedule inside the processing interval =====
    var g3 = S.g[2];
    var BX0 = 120, BU = 92;
    function bx(t) { return BX0 + BU * t; }
    function by(v) { return 300 - v * 44; }
    T(g3, 70, 70, '仕事 j をサーバー i に入れたときの処理区間 [t_j, t_j + d)', { 'font-size': 15, fill: C.muted });
    for (var q = 0; q <= 5; q++) el('line', { x1: bx(q), x2: bx(q), y1: 100, y2: 300, stroke: C.hair, 'stroke-dasharray': '3 4' }, g3);
    el('line', { x1: bx(0), x2: bx(5) + 8, y1: 300, y2: 300, stroke: C.ink, 'stroke-width': 1.4 }, g3);
    var dd = 'M' + bx(0) + ' ' + by(SEGS[0][2]);
    SEGS.forEach(function (sg, i) { dd += ' H' + bx(sg[1]); if (i + 1 < SEGS.length) dd += ' V' + by(SEGS[i + 1][2]); });
    el('path', { d: dd, fill: 'none', stroke: C.muted, 'stroke-width': 2.5 }, g3);
    T(g3, bx(0), 322, 't_j', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, bx(5), 322, 't_j + d', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, 70, 96, '時刻 τ の阻害損失 = 報酬の見込み × 空きの少なさ', { 'font-size': 14, fill: C.muted });
    S.dots3 = TS.map(function (p, i) {
      var g = el('g', {}, g3);
      el('line', { x1: bx(p), x2: bx(p), y1: by(Lv(p)), y2: 360, stroke: C.b, 'stroke-width': 1.5 }, g);
      el('circle', { cx: bx(p), cy: by(Lv(p)), r: 7, fill: C.b }, g);
      el('circle', { cx: bx(p), cy: 360, r: 6, fill: C.b }, g);
      return { g: g, t0: 17.2 + i * 0.8 };
    });
    el('line', { x1: bx(0), x2: bx(5), y1: 360, y2: 360, stroke: C.hair }, g3);
    T(g3, bx(0), 392, '再利用の並び：間隔 1 以上で、損失の合計が最大の時刻の列', { 'font-size': 14, fill: C.b });
    S.sum3 = el('text', { x: bx(0), y: 430, 'font-size': 18, 'font-weight': 650, fill: C.b }, g3);
    S.p3 = TZ.panel(g3, PX, 140, 'TS-BAL の受付', C.b, [['報酬 r·d から', 16], ['機会費用を引いた値が', 16], ['最大のサーバーに入れる', 16], null, ['すべて 0 以下なら断る', 15, C.muted]]);
    TZ.note(g3, '模式図（損失の値は解説者が置いた例）');

    // ===== scene 4: leading terms vs horizon (explainer's calculation) =====
    var g4 = S.g[3];
    var CX0 = 130, CX1 = 600, CY0 = 400, CY1 = 110;   // K = T/D in 1..10, value 0..10
    function cx(K) { return CX0 + (K - 1) / 9 * (CX1 - CX0); }
    function cy(v) { return CY0 - v / 10 * (CY0 - CY1); }
    T(g4, 70, 70, '競争比の主要項（小さいほど良い）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    [0, 2, 4, 6, 8, 10].forEach(function (v) {
      el('line', { x1: CX0, x2: CX1, y1: cy(v), y2: cy(v), stroke: C.hair }, g4);
      el('text', { x: CX0 - 10, y: cy(v) + 5, 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }, g4).textContent = String(v);
    });
    [1, 4, 7, 10].forEach(function (K) {
      el('text', { x: cx(K), y: CY0 + 24, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g4).textContent = String(K);
    });
    T(g4, (CX0 + CX1) / 2, CY0 + 50, '運用期間 T / D', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    var la = [], lb = [];
    for (var K = 1; K <= 10; K++) {
      la.push([cx(K), cy(K * Math.LN2 + Math.log(10))]);
      lb.push([cx(K), cy(Math.log(20))]);
    }
    function poly(p) { return 'M' + p.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' L'); }
    S.la4 = el('path', { d: poly(la), fill: 'none', stroke: C.a, 'stroke-width': 3 }, g4);
    S.lb4 = el('path', { d: poly(lb), fill: 'none', stroke: C.b, 'stroke-width': 3 }, g4);
    S.len4a = S.la4.getTotalLength ? S.la4.getTotalLength() : 600;
    S.len4b = S.lb4.getTotalLength ? S.lb4.getTotalLength() : 480;
    S.la4.setAttribute('stroke-dasharray', S.len4a);
    S.lb4.setAttribute('stroke-dasharray', S.len4b);
    S.laLab = T(g4, cx(10) + 8, cy(10 * Math.LN2 + Math.log(10)) + 5, 'ln(RD) ≈ 9.2', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    S.lbLab = T(g4, cx(10) + 8, cy(Math.log(20)) + 5, 'ln(δD) ≈ 3.0', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    S.p4 = TZ.panel(g4, PX + 55, 150, '計算の条件', C.ink, [['δ = 2、D = 10', 16], ['報酬率が D ごとに 2 倍', 16], ['→ R = 2^(T/D)', 16], null, ['ln ln と O(1) の項は', 15, C.muted], ['除いている', 15, C.muted]]);
    TZ.note(g4, '解説者の計算例（論文に載っている数値ではない）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['競争比の主要項', 'ln(RD) → ln(δD)'], ['下界', 'ln(δD) と一致']],
      venue: 'ARXIV 2026', title: ['Online Bipartite Matching with Reusable', 'Capacity under Non-Stationary Rewards'], tsize: 29,
      sub: '報酬が時間とともに変わるときの、再利用できる容量のオンライン二部マッチング',
      authors: ['Xi Chen, Shixin Wang, Bingkun Zhou, Yuan Zhou'], url: 'arxiv.org/abs/2608.18130'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.j1.forEach(function (u) {
      u.a.setAttribute('opacity', seg(t, u.t0 - 0.3, u.t0));
      u.r.setAttribute('width', u.w * seg(t, u.t0, u.t0 + 0.8));
    });
    S.p1.setAttribute('opacity', seg(t, 4.2, 5.0));
    S.curve2.setAttribute('stroke-dashoffset', S.len2 * (1 - seg(t, 8.6, 11.6)));
    S.win2.setAttribute('opacity', seg(t, 11.8, 12.4));
    S.arr2.setAttribute('opacity', seg(t, 12.6, 13.2));
    S.p2.setAttribute('opacity', seg(t, 13.0, 13.8));
    var sum = 0, shown = 0;
    S.dots3.forEach(function (d, i) {
      var o = seg(t, d.t0, d.t0 + 0.4);
      d.g.setAttribute('opacity', o);
      if (t >= d.t0 + 0.2) { sum += Lv(TS[i]); shown++; }
    });
    S.sum3.textContent = shown ? '機会費用 = ' + TS.slice(0, shown).map(function (p) { return Lv(p); }).join(' + ') + ' = ' + sum : '';
    S.p3.setAttribute('opacity', seg(t, 21.4, 22.2));
    S.la4.setAttribute('stroke-dashoffset', S.len4a * (1 - seg(t, 25.0, 28.0)));
    S.lb4.setAttribute('stroke-dashoffset', S.len4b * (1 - seg(t, 25.0, 28.0)));
    S.laLab.setAttribute('opacity', seg(t, 27.8, 28.4));
    S.lbLab.setAttribute('opacity', seg(t, 27.8, 28.4));
    S.p4.setAttribute('opacity', seg(t, 28.6, 29.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
