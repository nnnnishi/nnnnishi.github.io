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
// teaser-scenes.js — Erraqabi, Lazaric, Valko, Brunskill & Liu, Trading off Rewards and Errors in
// Multi-Armed Bandits (AISTATS 2017; read as arXiv 2605.00488v1). Unofficial explainer.
// Scene 1 and 3 are schematics (labelled 模式図). Scene 2 computes the optimal allocation of the paper's
// objective f_w for the paper's two-arm example (mu = 1, 2; sigma^2 = 1, 1) by a 1-D grid search.
// Scene 4 uses the Treefrog Treasure table (w = 0.95) of the paper.
// Colours: orange = UCB (reward only); blue = ForcingBalance.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '参加者には良い条件を見せたい。設計者は<span class="B">すべての条件の効果を正確に知りたい</span>。', en: '' },
    { ja: '平均報酬と推定誤差の重みつき和を目的にすると、<span class="B">重み w で最適な割当が連続的に変わる</span>。', en: '' },
    { ja: 'ForcingBalance は、試行の少ない腕を強制的に引き、残りは推定した最適な割当に追従する。', en: '' },
    { ja: '教育ゲームのデータで、<span class="A">UCB は報酬が高いが順位づけを誤り</span>、ForcingBalance は両方を保つ。', en: '' },
    { ja: '実験中の報酬と効果の推定精度を、1つの重みで交換する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  // optimal share of arm 2 for the two-arm example: f = w(l1 mu1 + l2 mu2) - (1-w)/2 (s1/sqrt l1 + s2/sqrt l2)
  function lamStar(w) {
    var best = 0.5, bv = -1e9;
    for (var k = 1; k < 2000; k++) {
      var l2 = k / 2000, l1 = 1 - l2;
      var v = w * (l1 * 1 + l2 * 2) - (1 - w) / 2 * (1 / Math.sqrt(l1) + 1 / Math.sqrt(l2));
      if (v > bv) { bv = v; best = l2; }
    }
    return best;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: two objectives =====
    var g1 = S.g[0];
    var MU = [0.35, 0.5, 0.62, 0.8], NA = MU.length, AX = 90, AW = 110;
    T(g1, AX, 110, '4つの条件（腕）', { 'font-size': 15, fill: C.muted });
    S.s1 = [[0.04, 0.06, 0.1, 0.8, C.a, '報酬だけを追う'], [0.25, 0.25, 0.25, 0.25, C.b, '全腕を正確に推定']].map(function (row, r) {
      var g = el('g', {}, g1), y = 150 + r * 170;
      T(g, AX, y, row[5], { 'font-size': 17, 'font-weight': 650, fill: row[4] });
      var bars = [];
      for (var i = 0; i < NA; i++) {
        el('rect', { x: AX + i * AW, y: y + 20, width: AW - 16, height: 100, fill: C.panel, rx: 6 }, g);
        bars.push(el('rect', { x: AX + i * AW, y: y + 120, width: AW - 16, height: 0, fill: row[4], rx: 6 }, g));
        T(g, AX + i * AW + (AW - 16) / 2, y + 142, '腕' + (i + 1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      }
      return { g: g, bars: bars, share: row.slice(0, 4), y: y };
    });
    S.p1 = TZ.panel(g1, PX - 80, 170, '2つの目的', C.ink, [['報酬（参加者の体験）', 15, C.a, 600], ['最良の腕に集める', 15], null, ['推定誤差（設計者の知見）', 15, C.b, 600], ['どの腕も十分に試す', 15], null, ['両方を同時に最適にはできない', 15, C.muted]]);
    T(g1, AX, 490, '棒の高さ = 試行の割合', { 'font-size': 14, fill: C.muted });
    TZ.note(g1, '模式図');

    // ===== scene 2: lambda*(w) =====
    var g2 = S.g[1];
    var X0 = 110, X1 = 560, Y0 = 430, Y1 = 130;
    function px(w) { return X0 + w * (X1 - X0); }
    function py(l) { return Y0 - (l - 0.4) / 0.6 * (Y0 - Y1); }
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: X0, x2: X0, y1: Y0, y2: Y1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    [0.4, 0.6, 0.8, 1.0].forEach(function (v) {
      el('line', { x1: X0, x2: X1, y1: py(v), y2: py(v), stroke: C.hair }, g2);
      T(g2, X0 - 8, py(v) + 5, v.toFixed(1), { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    });
    [0, 0.25, 0.5, 0.75, 1].forEach(function (w) { T(g2, px(w), Y0 + 22, String(w), { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' }); });
    T(g2, X1, Y0 + 46, '重み w（0 = 推定のみ、1 = 報酬のみ）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g2, X0 - 10, Y1 - 26, '良い方の腕（腕2）に割り当てる割合 λ*₂', { 'font-size': 15, fill: C.muted });
    var d = '';
    for (var k = 0; k <= 100; k++) { var w = k / 100; d += (k ? 'L' : 'M') + px(w).toFixed(1) + ' ' + py(lamStar(w)).toFixed(1); }
    S.cv = el('path', { d: d, fill: 'none', stroke: C.b, 'stroke-width': 3.5, 'stroke-dasharray': 1200, 'stroke-dashoffset': 1200 }, g2);
    S.p2 = TZ.panel(g2, PX, 160, '目的関数', C.b, [['f = w·報酬 − (1 − w)·誤差', 15, C.ink, 600], null, ['2腕の例：平均 1 と 2、', 15], ['分散はどちらも 1', 15], null, ['w = 0 なら半々', 15], ['w → 1 で良い腕に集中', 15]]);
    TZ.note(g2, '論文の目的関数と2腕の例の値から作図');

    // ===== scene 3: forcing and tracking =====
    var g3 = S.g[2];
    var LAM = [0.1, 0.15, 0.2, 0.55], CUR = [0.06, 0.22, 0.2, 0.52], BX = 90, BW = 110, BH = 300, BY = 430;
    T(g3, BX, 110, '各腕の試行の割合', { 'font-size': 15, fill: C.muted });
    S.cur3 = []; S.tgt3 = [];
    for (var i = 0; i < 4; i++) {
      el('rect', { x: BX + i * BW, y: BY - BH * 0.6, width: BW - 20, height: BH * 0.6, fill: C.panel, rx: 4 }, g3);
      S.cur3.push(el('rect', { x: BX + i * BW, y: BY - CUR[i] * BH, width: BW - 20, height: CUR[i] * BH, fill: '#9AA4B2', rx: 4 }, g3));
      S.tgt3.push(el('line', { x1: BX + i * BW - 6, x2: BX + i * BW + BW - 14, y1: BY - LAM[i] * BH, y2: BY - LAM[i] * BH, stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': '7 4' }, g3));
      T(g3, BX + i * BW + (BW - 20) / 2, BY + 24, '腕' + (i + 1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    }
    S.force3 = el('line', { x1: BX - 10, x2: BX + 4 * BW - 10, y1: BY - 0.08 * BH, y2: BY - 0.08 * BH, stroke: C.a, 'stroke-width': 2 }, g3);
    S.flab3 = T(g3, BX + 4 * BW - 6, BY - 0.08 * BH + 5, 'η√t', { 'font-size': 14, fill: C.a });
    S.arrow3 = T(g3, BX + 0 * BW + (BW - 20) / 2, BY - 0.12 * BH - 14, '強制', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.p3 = TZ.panel(g3, PX, 160, 'ForcingBalance', C.b, [['① 回数が η√t 未満の腕を引く', 15], ['② なければ推定した最適な割合', 15], ['　（青の破線）を最も下回る腕を引く', 15], null, ['後悔は最終的に Õ(n^-1/2) で減る', 15, C.ink, 600], ['報酬最大化や能動探索と同じ速さ', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: Treefrog Treasure (w = 0.95) =====
    var g4 = S.g[3];
    T(g4, 70, 92, '64 腕の教育ゲームのデータ（w = 0.95、論文の表）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var rows = [['UCB', 0.9712, 8.629, C.a], ['ForcingBalance', 0.9424, 5.935, C.b], ['GAFS-MAX', 0.9183, 5.117, C.muted], ['均等割当', 0.9168, 5.25, C.muted]];
    var LX = 270, RX = 640;
    T(g4, LX, 132, '報酬（最大の平均 = 1）', { 'font-size': 14, fill: C.muted });
    T(g4, RX, 132, 'RankErr（小さいほど良い）', { 'font-size': 14, fill: C.muted });
    S.bars4 = [];
    rows.forEach(function (r, i) {
      var y = 150 + i * 62;
      T(g4, LX - 14, y + 26, r[0], { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
      var a = el('rect', { x: LX, y: y + 8, width: 0, height: 28, fill: r[3] }, g4);
      var la = T(g4, LX + (r[1] - 0.85) * 2000 + 8, y + 28, r[1].toFixed(4), { 'font-size': 15, 'font-weight': 650, fill: r[3] });
      S.bars4.push({ rect: a, lab: la, w: (r[1] - 0.85) * 2000, t0: 25 + i * 0.6 });
      var b = el('rect', { x: RX, y: y + 8, width: 0, height: 28, fill: r[3] }, g4);
      var lb = T(g4, RX + r[2] * 24 + 8, y + 28, String(r[2]), { 'font-size': 15, 'font-weight': 650, fill: r[3] });
      S.bars4.push({ rect: b, lab: lb, w: r[2] * 24, t0: 25.3 + i * 0.6 });
    });
    el('line', { x1: LX, x2: LX, y1: 142, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: RX, x2: RX, y1: 142, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.p4 = T(g4, 70, 450, '報酬の棒は 0.85 から。ForcingBalance は後悔が最小（1.878、UCB は 95.15）', { 'font-size': 15, fill: C.muted });
    TZ.note(g4, '論文の教育ゲームのデータの表');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['目的', 'w·報酬 − (1 − w)·誤差'], ['ForcingBalance の後悔', 'Õ(n^-1/2)']],
      venue: 'AISTATS 2017', title: ['Trading off Rewards and Errors', 'in Multi-Armed Bandits'], tsize: 32,
      sub: '多腕バンディットで報酬と推定誤差を両立させる',
      authors: ['Akram Erraqabi, Alessandro Lazaric, Michal Valko,', 'Emma Brunskill, Yun-En Liu'], url: 'proceedings.mlr.press/v54/erraqabi17a.html'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (r, k) {
      var u = seg(t, 1.0 + k * 1.6, 2.4 + k * 1.6);
      r.bars.forEach(function (b, i) { var h = 100 * r.share[i] / 0.8 * u; b.setAttribute('height', h); b.setAttribute('y', r.y + 120 - h); });
    });
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    S.cv.setAttribute('stroke-dashoffset', 1200 * (1 - seg(t, 9.0, 12.0)));
    S.p2.setAttribute('opacity', seg(t, 12.2, 13.0));
    // scene 3: arm 1 is forced up to the line, then the others move to their targets
    var CUR = [0.06, 0.22, 0.2, 0.52], LAM = [0.1, 0.15, 0.2, 0.55];
    var uf = seg(t, 18.0, 19.2), ut = seg(t, 20.0, 22.0);
    S.cur3.forEach(function (r, i) {
      var v = CUR[i];
      if (i === 0) v = CUR[0] + (0.09 - CUR[0]) * uf;
      v = v + (LAM[i] - v) * ut;
      r.setAttribute('height', v * 300); r.setAttribute('y', 430 - v * 300);
      r.setAttribute('fill', i === 0 && uf > 0 && ut < 0.5 ? C.a : '#9AA4B2');
    });
    S.tgt3.forEach(function (l) { l.setAttribute('opacity', seg(t, 17.0, 17.6)); });
    S.force3.setAttribute('opacity', seg(t, 17.4, 18.0) * (1 - seg(t, 21.5, 22.5)));
    S.flab3.setAttribute('opacity', seg(t, 17.4, 18.0) * (1 - seg(t, 21.5, 22.5)));
    S.arrow3.setAttribute('opacity', seg(t, 18.0, 18.4) * (1 - seg(t, 19.6, 20.0)));
    S.p3.setAttribute('opacity', seg(t, 19.0, 19.8));
    TZ.renderBars(S.bars4, t);
    S.p4.setAttribute('opacity', seg(t, 28.5, 29.3));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
