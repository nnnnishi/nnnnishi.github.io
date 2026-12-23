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
// teaser-scenes.js — Li et al., Multi-Interest Network with Dynamic Routing for Recommendation at Tmall (CIKM 2019).
// Unofficial explainer. Scenes 1 and 3 use 11 toy 2-D behaviour vectors; scene 3 runs B2I dynamic routing on them
// (3 iterations, S = identity, K = 3, Gaussian initial logits). Scene 4 draws HitRate values of Table 2.
// Colours: orange = one vector per user / YouTube DNN; blue = MIND.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">利用者を1本のベクトルにまとめる</span>と、服と運動用品と食品への関心が混ざる。', en: '' },
    { ja: '候補を取り出す段階では商品が10億規模になり、商品ごとに利用者の表現を作り直す計算はできない。', en: '' },
    { ja: 'MIND は行動履歴を動的ルーティングで束ね、<span class="B">関心ごとに1本ずつベクトルを作る</span>。', en: '' },
    { ja: '2つのデータの命中率は、どの件数でも<span class="B">関心を複数に分けた MIND</span> が高かった。', en: '' },
    { ja: '関心ごとに候補を集める方法であり、関心の確率や件数の配分までは決めない。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690, OX = 330, OY = 410, SC = 82;

  // toy behaviours: [angle in degrees, length, kind]; kind 0 clothes, 1 sports goods, 2 food
  var BEH = [[25, 2.6, 0], [33, 2.9, 0], [18, 2.4, 0], [40, 2.7, 0], [98, 2.7, 1], [108, 2.4, 1], [90, 2.9, 1], [165, 2.6, 2], [174, 2.9, 2], [158, 2.5, 2], [181, 2.4, 2]];
  var E = BEH.map(function (a) { var r = a[0] * Math.PI / 180; return [a[1] * Math.cos(r), a[1] * Math.sin(r)]; });
  function px(v) { return [OX + v[0] * SC, OY - v[1] * SC]; }
  function routing() {
    var r = H.rng(104), g = function () { return Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.2832 * r()); };
    var b = E.map(function () { return [g(), g(), g()]; }), out = [];
    for (var k = 0; k < 3; k++) {
      var w = b.map(function (v) { var e = v.map(Math.exp), s = e[0] + e[1] + e[2]; return e.map(function (x) { return x / s; }); });
      var u = [0, 1, 2].map(function (j) {
        var z = [0, 0]; E.forEach(function (e, i) { z[0] += w[i][j] * e[0]; z[1] += w[i][j] * e[1]; });
        var n = z[0] * z[0] + z[1] * z[1], f = Math.sqrt(n) / (1 + n); return [z[0] * f, z[1] * f];
      });
      b = b.map(function (v, i) { return v.map(function (x, j) { return x + u[j][0] * E[i][0] + u[j][1] * E[i][1]; }); });
      out.push({ w: w, u: u });
    }
    return out;
  }
  function mark(g, k, p, fill) {
    if (k === 0) return el('circle', { cx: p[0], cy: p[1], r: 11, fill: fill }, g);
    if (k === 1) return el('rect', { x: p[0] - 10, y: p[1] - 10, width: 20, height: 20, rx: 3, fill: fill }, g);
    return el('path', { d: 'M' + p[0] + ' ' + (p[1] - 13) + 'L' + (p[0] + 13) + ' ' + (p[1] + 10) + 'H' + (p[0] - 13) + 'Z', fill: fill }, g);
  }
  function legend(g) {
    [['服', 0], ['運動用品', 1], ['食品', 2]].forEach(function (r, i) {
      var x = 90 + i * 130; mark(g, r[1], [x, 78], C.muted);
      T(g, x + 20, 84, r[0], { 'font-size': 16, fill: C.ink });
    });
  }
  function arrow(g, color) { return { l: el('line', { x1: OX, y1: OY, stroke: color, 'stroke-width': 6, 'stroke-linecap': 'round' }, g), h: el('circle', { r: 11, fill: color, stroke: '#fff', 'stroke-width': 2.5 }, g) }; }
  function setArrow(a, p) { a.l.setAttribute('x2', p[0]); a.l.setAttribute('y2', p[1]); a.h.setAttribute('cx', p[0]); a.h.setAttribute('cy', p[1]); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0]; legend(g1);
    el('line', { x1: 70, x2: 600, y1: OY, y2: OY, stroke: C.hair, 'stroke-width': 1.5 }, g1);
    S.m1 = BEH.map(function (b, i) { return mark(g1, b[2], px(E[i]), C.muted); });
    var m = E.reduce(function (s, e) { return [s[0] + e[0] / E.length, s[1] + e[1] / E.length]; }, [0, 0]); S.mean = px(m);
    S.r1 = el('circle', { cx: S.mean[0], cy: S.mean[1], r: 66, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8, 'stroke-dasharray': '6 5' }, g1);
    S.a1 = arrow(g1, C.a);
    S.t1 = T(g1, S.mean[0] + 80, S.mean[1] + 6, '平均した1本', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    S.p1 = TZ.panel(g1, PX, 150, '1本にまとめると', C.a, [['どの関心の商品からも', 16], ['離れた場所を指す', 16], null, ['この近くを探しても、', 16], ['関心に合う商品は', 16], ['見つけにくい', 16]]);
    TZ.note(g1, '模式図（2次元の小さな数値例）');

    // ===== scene 2: funnel =====
    var g2 = S.g[1];
    S.f2 = [
      { x: 70, w: 150, h: 300, a: '全商品', b: '10億規模', f: C.panel, s: C.gray, c: C.ink },
      { x: 300, w: 130, h: 170, a: '候補', b: '数千件', f: C.bsoft, s: C.b, c: C.b },
      { x: 510, w: 110, h: 90, a: '画面', b: '推薦の結果', f: C.panel, s: C.gray, c: C.ink }
    ].map(function (o) {
      var g = el('g', {}, g2);
      el('rect', { x: o.x, y: 280 - o.h / 2, width: o.w, height: o.h, rx: 14, fill: o.f, stroke: o.s, 'stroke-width': 1.8 }, g);
      T(g, o.x + o.w / 2, 274, o.a, { 'font-size': 20, 'font-weight': 650, 'text-anchor': 'middle', fill: o.c });
      T(g, o.x + o.w / 2, 300, o.b, { 'font-size': 16, 'text-anchor': 'middle', fill: o.c });
      return g;
    });
    S.ar2 = [[228, 292, '取り出す'], [438, 502, '順位づけ']].map(function (r, i) {
      var g = el('g', {}, g2);
      el('path', { d: 'M' + r[0] + ' 280H' + r[1] + 'M' + (r[1] - 10) + ' 271L' + r[1] + ' 280L' + (r[1] - 10) + ' 289', stroke: i ? C.muted : C.b, 'stroke-width': 3, fill: 'none' }, g);
      T(g, (r[0] + r[1]) / 2, 256, r[2], { 'font-size': 15, 'font-weight': 600, 'text-anchor': 'middle', fill: i ? C.muted : C.b });
      return g;
    });
    S.n2 = T(g2, 260, 478, 'この論文が扱う段階', { 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle', fill: C.b });
    S.l2 = el('path', { d: 'M260 456V306M252 316L260 304L268 316', stroke: C.b, 'stroke-width': 2, fill: 'none' }, g2);
    S.p2 = TZ.panel(g2, PX, 130, '商品ごとに計算し直す', C.a, [['DIN は商品ごとに利用者の', 16], ['表現を変えるので、', 16], ['順位づけでしか使えない', 16], null, ['利用者ごとに一度だけ', 16, C.b, 600], ['MIND は利用者の表現を', 16, C.b], ['先に計算しておき、', 16, C.b], ['近い商品を探す', 16, C.b]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: routing =====
    var g3 = S.g[2]; legend(g3); S.R = routing();
    el('line', { x1: 70, x2: 600, y1: OY, y2: OY, stroke: C.hair, 'stroke-width': 1.5 }, g3);
    S.w3 = E.map(function (e) { var p = px(e); return [0, 1, 2].map(function () { return el('line', { x1: p[0], y1: p[1], stroke: C.b, 'stroke-width': 3 }, g3); }); });
    BEH.forEach(function (b, i) { mark(g3, b[2], px(E[i]), C.muted); });
    S.a3 = [0, 1, 2].map(function () { return arrow(g3, C.b); });
    S.it = [1, 2, 3].map(function (k) { return T(g3, 70, 470, k + '回目の計算', { 'font-size': 18, 'font-weight': 650, fill: C.b }); });
    S.p3 = TZ.panel(g3, PX, 140, 'B2I 動的ルーティング', C.b, [['1. 結びつきを乱数で決める', 16], ['2. 結びつきを重みにして', 16], ['　 関心のベクトルを作る', 16], ['3. 向きの近い行動との', 16], ['　 結びつきを強くする', 16], null, ['線の濃さは結びつきの', 16, C.muted], ['強さ（青い点は関心）', 16, C.muted]]);
    TZ.note(g3, '小さな数値例で実際に計算（関心の矢印は長く描いた）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    S.bars = TZ.pairs(g4, {
      x0: 215, x1: 590, v0: 0, v1: 0.28, y0: 82, rowH: 60, t0: 24.8, dt: 0.4, ticks: [0, 0.1, 0.2],
      rows: [
        { label: 'Amazon @10', a: 0.0231, b: 0.0309, la: '0.0231', lb: '0.0309' },
        { label: 'Amazon @50', a: 0.0746, b: 0.1101, la: '0.0746', lb: '0.1101' },
        { label: 'Amazon @100', a: 0.1143, b: 0.1631, la: '0.1143', lb: '0.1631' },
        { label: 'Tmall @10', a: 0.0589, b: 0.0972, la: '0.0589', lb: '0.0972' },
        { label: 'Tmall @50', a: 0.1256, b: 0.2080, la: '0.1256', lb: '0.2080' },
        { label: 'Tmall @100', a: 0.1648, b: 0.2699, la: '0.1648', lb: '0.2699' }
      ]
    });
    S.p4 = TZ.panel(g4, PX, 130, '命中率 HitRate@N', C.ink, [['オレンジ：YouTube DNN', 16, C.a, 600], ['（1本のベクトル）', 16, C.a], ['青：MIND', 16, C.b, 600], ['（3本か5本のベクトル）', 16, C.b], null, ['オンライン実験では、', 16, C.muted], ['関心が5〜7本のとき', 16, C.muted], ['クリック率が最も高かった', 16, C.muted]]);
    TZ.note(g4, '論文の Table 2 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['MIND が作るもの', '関心ごとのベクトル'], ['MIND が決めないもの', '関心の確率と件数の配分']],
      venue: 'CIKM 2019', title: ['Multi-Interest Network with Dynamic Routing', 'for Recommendation at Tmall'], tsize: 30,
      sub: '動的ルーティングで複数の関心を取り出す Tmall の推薦ネットワーク',
      authors: ['Chao Li, Zhiyuan Liu, Mengmeng Wu, Yuchi Xu, Huan Zhao,', 'Pipei Huang, Guoliang Kang, Qiwei Chen, Wei Li, Dik Lun Lee'], url: 'arxiv.org/abs/1904.08030'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.m1.forEach(function (e, i) { e.setAttribute('opacity', seg(t, 0.6 + i * 0.12, 1 + i * 0.12)); });
    var a = seg(t, 2.6, 3.8); setArrow(S.a1, [OX + (S.mean[0] - OX) * a, OY + (S.mean[1] - OY) * a]);
    S.a1.l.setAttribute('opacity', a); S.a1.h.setAttribute('opacity', a);
    S.r1.setAttribute('opacity', seg(t, 3.8, 4.5)); S.t1.setAttribute('opacity', seg(t, 3.4, 4));
    S.p1.setAttribute('opacity', seg(t, 4.2, 5));
    S.f2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.6 + i * 0.9, 9.2 + i * 0.9)); });
    S.ar2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 9.1 + i * 0.9, 9.6 + i * 0.9)); });
    S.n2.setAttribute('opacity', seg(t, 11, 11.6)); S.l2.setAttribute('opacity', seg(t, 11, 11.6));
    S.p2.setAttribute('opacity', seg(t, 11.6, 12.4));
    // three routing iterations, each blended into the next
    var u = H.clamp((t - 17.2) / 4.4) * 2, k = Math.min(1, Math.floor(u)), f = seg(u - k, 0.45, 1), R = S.R, L = 1.45;
    var tip = [0, 1, 2].map(function (j) {
      var p = R[k].u[j], q = R[k + 1].u[j]; return px([L * (p[0] + (q[0] - p[0]) * f), L * (p[1] + (q[1] - p[1]) * f)]);
    });
    S.a3.forEach(function (r, j) { setArrow(r, tip[j]); });
    S.w3.forEach(function (ls, i) { ls.forEach(function (l, j) {
      var w = R[k].w[i][j] + (R[k + 1].w[i][j] - R[k].w[i][j]) * f;
      l.setAttribute('x2', tip[j][0]); l.setAttribute('y2', tip[j][1]); l.setAttribute('opacity', 0.75 * w * w);
    }); });
    var it = Math.round(k + f);
    S.it.forEach(function (e, i) { e.setAttribute('opacity', i === it ? 1 : 0); });
    S.p3.setAttribute('opacity', seg(t, 16.8, 17.6));
    TZ.renderBars(S.bars, t);
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
