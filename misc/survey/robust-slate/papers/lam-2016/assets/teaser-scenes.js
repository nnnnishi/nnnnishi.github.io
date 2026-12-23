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
// teaser-scenes.js — Lam, Robust Sensitivity Analysis for Stochastic Systems (Math. Oper. Res. 2016). Unofficial explainer.
// Scenes 1-3 are schematics (scene 3: toy loss with five outcomes, computed here with formulas (5) and (6)).
// Scene 4 shows values printed in Table 1. Orange = baseline model; blue = worst case over the KL neighbourhood.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg, T = TZ.T;
  var CAPTIONS = [
    { ja: '<span class="A">基準に置いたモデル</span>が正しいとみなして、待ち時間などの性能を計算する。', en: '' },
    { ja: '本当の分布はどうずれているか分からない。近くの分布すべての最悪値は、そのままでは求めにくい。', en: '' },
    { ja: '半径 η が小さければ、<span class="B">最悪値は √η と η の項で近似できる</span>。', en: '' },
    { ja: 'サーバーを増やすと待つ確率は下がるが、<span class="B">モデルのずれの影響は相対的に大きくなる</span>。', en: '' },
    { ja: '解きにくい最悪値の問題が基準のモデルのシミュレーションに置き換わる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40], PX = 690;
  var P0 = [.35, .30, .20, .10, .05];
  function tilt(s) { var w = P0.map(function (p, h) { return p * Math.exp(h * s); }), t = w.reduce(function (a, b) { return a + b; }, 0); return w.map(function (x) { return x / t; }); }
  function kl(q) { return q.reduce(function (a, x, h) { return a + x * Math.log(x / P0[h]); }, 0); }
  function mean(q) { return q.reduce(function (a, x, h) { return a + x * h; }, 0); }
  function worst(eta) { var lo = 0, hi = 30; for (var i = 0; i < 60; i++) { var m = (lo + hi) / 2; if (kl(tilt(m)) < eta) lo = m; else hi = m; } return mean(tilt(lo)); }
  var X3 = function (e) { return 110 + e / 0.5 * 480; }, Y3 = function (v) { return 440 - (v - 1) / 1.6 * 320; };
  // sampled at squares so that the square-root start looks smooth
  function curve(f, upto) { var s = ''; for (var i = 0; i <= 50; i++) { var e = 0.5 * i * i / 2500; if (e > upto + 1e-9) break; s += (i ? 'L' : 'M') + X3(e).toFixed(1) + ' ' + Y3(f(e)).toFixed(1); } return s; }
  var EX = {}; for (var i0 = 0; i0 <= 50; i0++) EX[i0] = i0 ? worst(0.5 * i0 * i0 / 2500) : 1.2;
  var fEx = function (e) { return EX[Math.round(Math.sqrt(e / 0.5) * 50)]; };
  var f1 = function (e) { return 1.2 + Math.sqrt(2 * 1.36 * e); };
  var f2 = function (e) { return f1(e) + 1.176 / 3 / 1.36 * e; };

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // scene 1: a queue whose service time is assumed exponential
    var g1 = S.g[0];
    T(g1, 70, 90, '例：先着順の待ち行列', { 'font-size': 17, 'font-weight': 600 });
    S.c1 = [];
    for (var i = 0; i < 5; i++) S.c1.push(el('circle', { cx: 100 + i * 52, cy: 200, r: 18, fill: C.gray }, g1));
    el('path', { d: 'M344 200 H394 M384 190 L396 200 L384 210', stroke: C.ink, 'stroke-width': 2, fill: 'none' }, g1);
    el('rect', { x: 410, y: 160, width: 180, height: 80, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, g1);
    T(g1, 500, 207, 'サーバー', { 'font-size': 18, 'font-weight': 650, 'text-anchor': 'middle', fill: C.a });
    T(g1, 204, 250, '順番を待つ客', { 'font-size': 16, 'text-anchor': 'middle' });
    T(g1, 410, 290, '仮定したサービス時間の分布', { 'font-size': 16, fill: C.a });
    el('path', { d: 'M410 450 H610 M410 450 V310', stroke: C.ink, 'stroke-width': 1.5, fill: 'none' }, g1);
    var d = ''; for (var k = 0; k <= 40; k++) d += (k ? 'L' : 'M') + (410 + k * 4.8).toFixed(1) + ' ' + (450 - 125 * Math.exp(-k / 10)).toFixed(1);
    S.e1 = el('path', { d: d, stroke: C.a, 'stroke-width': 4, fill: 'none', 'stroke-dasharray': 300, 'stroke-dashoffset': 300 }, g1);
    S.p1 = TZ.panel(g1, PX, 150, '基準のモデル P₀', C.a, [['サービス時間は', 16], ['指数分布に従う、と', 16], ['仮定して計算する', 16], null, ['知りたい性能の例：', 16, C.muted], ['100人目の客が', 16, C.muted], ['長く待つ確率', 16, C.muted]]);
    TZ.note(g1, '模式図');

    // scene 2: neighbourhood + repeated inputs
    var g2 = S.g[1];
    el('circle', { cx: 230, cy: 280, r: 160, fill: C.bsoft, stroke: C.b, 'stroke-width': 2.5 }, g2);
    var rnd = H.rng(7); S.d2 = [];
    for (i = 0; i < 46; i++) {
      var a = rnd() * 6.2832, r = Math.sqrt(rnd()) * 146, x = 230 + r * Math.cos(a), y = 280 + r * Math.sin(a);
      if (Math.abs(y - 270) < 32 && Math.abs(x - 230) < 76) continue;
      S.d2.push(el('circle', { cx: x, cy: y, r: 5, fill: C.b, 'fill-opacity': 0.55 }, g2));
    }
    el('circle', { cx: 230, cy: 284, r: 11, fill: C.a }, g2);
    T(g2, 230, 262, '基準の分布 P₀', { 'font-size': 17, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(g2, 230, 476, '半径 η の近傍', { 'font-size': 16, fill: C.b, 'text-anchor': 'middle', 'font-weight': 600 });
    S.r2 = [0, 1, 2, 3].map(function (j) {
      var gg = el('g', {}, g2), yy = 150 + j * 62;
      el('rect', { x: 480, y: yy, width: 120, height: 44, rx: 8, fill: '#fff', stroke: C.b, 'stroke-width': 2 }, gg);
      T(gg, 540, yy + 28, j < 3 ? '入力 ' + (j + 1) : '…', { 'font-size': 16, 'text-anchor': 'middle' });
      return gg;
    });
    el('path', { d: 'M402 262 H460 M450 252 L462 262 L450 272', stroke: C.ink, 'stroke-width': 2, fill: 'none' }, g2);
    T(g2, 540, 424, '全部が同じ分布', { 'font-size': 16, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, PX, 160, '解きにくい理由', C.b, [['同じ分布が何度も', 16], ['掛け合わされるので、', 16], ['凸な問題にならない', 16], null, ['変数は分布そのもので、', 16], ['無限次元になる', 16], null, ['点の1つ1つが、', 16, C.muted], ['1つの確率分布を表す', 16, C.muted]]);
    TZ.note(g2, '模式図');

    // scene 3: expansion on the toy loss
    var g3 = S.g[2];
    el('path', { d: 'M110 110 V440 H600', stroke: C.ink, 'stroke-width': 1.5, fill: 'none' }, g3);
    T(g3, 110, 92, '損失の期待値', { 'font-size': 16, 'text-anchor': 'middle' });
    T(g3, 600, 492, '半径 η', { 'font-size': 16, 'text-anchor': 'end' });
    [0, .1, .2, .3, .4, .5].forEach(function (e) { T(g3, X3(e), 464, String(e), { 'font-size': 15, 'text-anchor': 'middle', fill: C.muted }); });
    [1, 1.5, 2, 2.5].forEach(function (v) { T(g3, 98, Y3(v) + 5, v.toFixed(1), { 'font-size': 15, 'text-anchor': 'end', fill: C.muted }); });
    el('line', { x1: 110, x2: 600, y1: Y3(1.2), y2: Y3(1.2), stroke: C.a, 'stroke-width': 3 }, g3);
    T(g3, 594, Y3(1.2) - 12, '基準の値 1.20', { 'font-size': 16, 'text-anchor': 'end', fill: C.a, 'font-weight': 600 });
    S.l3 = [el('path', { fill: 'none', stroke: C.b, 'stroke-width': 4 }, g3), el('path', { fill: 'none', stroke: C.muted, 'stroke-width': 2.5, 'stroke-dasharray': '3 6' }, g3), el('path', { fill: 'none', stroke: C.b, 'stroke-width': 2.5, 'stroke-dasharray': '10 6' }, g3)];
    S.p3 = TZ.panel(g3, PX, 130, '最悪値の展開', C.b, []);
    [['正確な最悪値', C.b, 4, ''], ['√η の項まで', C.muted, 2.5, '3 6'], ['η の項まで', C.b, 2.5, '10 6']].forEach(function (r, j) {
      el('line', { x1: PX, x2: PX + 44, y1: 170 + j * 34, y2: 170 + j * 34, stroke: r[1], 'stroke-width': r[2], 'stroke-dasharray': r[3] || 'none' }, S.p3);
      T(S.p3, PX + 56, 176 + j * 34, r[0], { 'font-size': 16 });
    });
    S.q3 = TZ.panel(g3, PX, 300, '', C.b, [['√η の係数は、性能の', 16], ['ばらつき（分散）だけで', 16], ['決まる', 16], null, ['η が大きくなると、', 16, C.muted], ['近似は離れていく', 16, C.muted]]);
    TZ.note(g3, '小さな数値例に論文の式を当てはめた計算');

    // scene 4: Table 1
    var g4 = S.g[3], sv = [1, 2, 3, 4, 5], pr = [.519, .316, .200, .129, .084], im = [3.248, 5.353, 7.239, 9.460, 11.462];
    T(g4, 70, 70, '待ち時間が1を超える確率', { 'font-size': 17, 'font-weight': 600, fill: C.a });
    T(g4, 370, 70, '1次の係数 ÷ その確率', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    S.b4 = [];
    sv.forEach(function (s, j) {
      var y = 100 + j * 76;
      T(g4, 70, y + 29, s + '台', { 'font-size': 16 });
      [[110, pr[j] / .519 * 150, C.a, pr[j].toFixed(3)], [370, im[j] / 11.462 * 220, C.b, im[j].toFixed(3)]].forEach(function (b, m) {
        var rect = el('rect', { x: b[0], y: y, width: 0, height: 44, rx: 4, fill: b[2] }, g4);
        var t = T(g4, b[0] + b[1] + 8, y + 29, b[3], { 'font-size': 17, 'font-weight': 700, fill: b[2] });
        S.b4.push({ r: rect, t: t, w: b[1], t0: 24.8 + j * 0.45 + m * 2.4 });
      });
    });
    S.p4 = TZ.panel(g4, 720, 170, '疑う仮定', C.ink, [['サービス時間が', 16], ['指数分布に従う', 16], ['という仮定', 16], null, ['右の棒が長いほど、', 16, C.muted], ['仮定のずれが確率を', 16, C.muted], ['相対的に大きく動かす', 16, C.muted]]);
    TZ.note(g4, '論文の Table 1 の値から作図');

    TZ.title(S.g[4], {
      cards: [['半径 η が小さいとき', '最悪値を √η と η で展開'], ['係数の計算', '基準のモデルのシミュレーション']],
      venue: 'MATHEMATICS OF OPERATIONS RESEARCH 2016', title: ['Robust Sensitivity Analysis', 'for Stochastic Systems'], tsize: 32,
      sub: '確率的なシステムのロバストな感度分析', authors: ['Henry Lam'], url: 'doi.org/10.1287/moor.2015.0776'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.c1.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 2.2 - i * 0.35, 2.7 - i * 0.35)); });
    S.e1.setAttribute('stroke-dashoffset', 300 * (1 - seg(t, 2.6, 4.4)));
    S.p1.setAttribute('opacity', seg(t, 3.2, 4));
    S.d2.forEach(function (d, i) { d.setAttribute('opacity', seg(t, 8.8 + i * 0.05, 9.2 + i * 0.05)); });
    S.r2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 10.6 + i * 0.35, 11.1 + i * 0.35)); });
    S.p2.setAttribute('opacity', seg(t, 11.6, 12.4));
    var u = 0.5 * H.clamp((t - 17) / 4);
    S.l3[0].setAttribute('d', curve(fEx, u)); S.l3[1].setAttribute('d', curve(f1, u)); S.l3[2].setAttribute('d', curve(f2, u));
    S.p3.setAttribute('opacity', seg(t, 17, 17.8)); S.q3.setAttribute('opacity', seg(t, 18.6, 19.4));
    S.b4.forEach(function (b) { b.r.setAttribute('width', b.w * seg(t, b.t0, b.t0 + 0.7)); b.t.setAttribute('opacity', seg(t, b.t0 + 0.4, b.t0 + 0.8)); });
    S.p4.setAttribute('opacity', seg(t, 29.2, 30));
  }
  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
