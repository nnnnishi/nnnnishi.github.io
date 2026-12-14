// ---- shared helpers for the reciprocal-rec explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Tomita, MODE: Mutual Optimality in Direct Effects of Reciprocal Recommendations in
// Matching Markets (RecSys 2026). Unofficial explainer.
// Scenes 1-3 are schematics with explainer-chosen toy numbers (labelled 模式図). Scene 4 uses the values
// printed on the bars of Figure 2 of the paper (arXiv 2608.01731v1), 1000x1000 users, normalised by Naive.
// Colours: orange = Naive / Reciprocal / TU and the crowding they cause; blue = MODE.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '各自の関心の順に並べると人気の雇用者に応募が集まる。集中を避けすぎると、<span class="A">本人に損なリスト</span>が届きうる。', en: '' },
    { ja: '利用者の期待マッチ数は、自分のリストによる直接効果と、ほかの人のリストによる間接効果の積を、相手ごとに足したものになる。', en: '' },
    { ja: '<span class="B">MODE</span> はほかの人のリストを固定して、各自のリストを利得の高い順に並べ直すことを繰り返す。', en: '' },
    { ja: '約 1,000 人ずつの実データでは、<span class="B">MODE</span> の期待マッチ数がほかの決定的な方法より 10% 以上多かった。', en: '' },
    { ja: '全員のリストが「自分のリストとしては最適」になる推薦を、速く求める方法。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function market(g, color, links) {
    var cs = [], js = [], ls = [];
    for (var i = 0; i < 4; i++) {
      var y = 130 + i * 80;
      el('circle', { cx: 120, cy: y, r: 22, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g);
      T(g, 120, y + 6, '求' + (i + 1), { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
      cs.push(y);
    }
    for (var j = 0; j < 3; j++) {
      var yy = 160 + j * 100;
      el('rect', { x: 440, y: yy - 24, width: 70, height: 48, rx: 8, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g);
      T(g, 475, yy + 6, ['人気', '中', '下'][j], { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
      js.push(yy);
    }
    links.forEach(function (l, k) {
      var p = el('line', { x1: 144, y1: cs[l[0]], x2: 438, y2: js[l[1]], stroke: color, 'stroke-width': 2.6, 'stroke-linecap': 'round' }, g);
      ls.push({ el: p, t: k });
    });
    T(g, 120, 90, '求職者', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g, 475, 90, '雇用者', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    return ls;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: crowding, and the risk of sacrificing someone =====
    var g1 = S.g[0];
    S.l1 = market(g1, C.a, [[0, 0], [1, 0], [2, 0], [3, 0]]);
    S.p1 = TZ.panel(g1, PX, 140, '人気の雇用者に集中する', C.a, [['1 位の推薦が全員', 16], ['人気の雇用者になる', 16], null, ['集中を避けようとして', 15, C.muted], ['本人が望まない相手を', 15, C.muted], ['上に置くと、その人は損をする', 15, C.muted]]);
    TZ.note(g1, '模式図（線は 1 位に推薦された雇用者）');

    // ===== scene 2: direct vs indirect effect =====
    var g2 = S.g[1];
    T(g2, 480, 92, '求職者 i の期待マッチ数', { 'font-size': 17, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g2, 480, 132, 'U_i = Σ_j （直接効果）×（間接効果）', { 'font-size': 20, fill: C.ink, 'text-anchor': 'middle' });
    S.box2a = el('g', {}, g2);
    el('rect', { x: 80, y: 170, width: 370, height: 250, rx: 14, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, S.box2a);
    TZ.panel(S.box2a, 104, 210, '直接効果', C.b, [['自分のリスト σ_i で決まる', 16], ['j を何位に置くか × 見る確率', 15], ['× 自分の関心 p_ij', 15], null, ['本人に見える', 16, C.b, 650]]);
    S.box2b = el('g', {}, g2);
    el('rect', { x: 510, y: 170, width: 370, height: 250, rx: 14, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6 }, S.box2b);
    TZ.panel(S.box2b, 534, 210, '間接効果', C.a, [['ほかの人のリスト σ_-i で決まる', 16], ['j の応募者の中での i の順位', 15], ['× 雇用者が見る確率 × q_ji', 15], null, ['本人には見えにくい', 16, C.a, 650]]);
    S.t2 = T(g2, 480, 462, '直接効果で損をさせないこと（自分のリストが自分にとって最適）を要件にする', { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    TZ.note(g2, '式 8 の分解を言葉で書いた模式図');

    // ===== scene 3: best response re-ranking =====
    var g3 = S.g[2];
    T(g3, 80, 92, '求職者 i から見た 3 人の雇用者（ほかの人のリストは固定）', { 'font-size': 15, fill: C.muted });
    var emp = [['A', 0.9, 0.2], ['B', 0.7, 0.5], ['C', 0.5, 0.6]];
    T(g3, 120, 130, '雇用者', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, 220, 130, '関心 p', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, 340, 130, '応募後のマッチ確率', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, 470, 130, '利得 g', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    S.g3col = el('g', {}, g3);
    emp.forEach(function (e, k) {
      var y = 170 + k * 50;
      T(g3, 120, y, e[0], { 'font-size': 17, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
      T(g3, 220, y, e[1].toFixed(1), { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
      T(g3, 340, y, e[2].toFixed(1), { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
      T(S.g3col, 470, y, (e[1] * e[2]).toFixed(2), { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    // two lists: by p (orange) and by g (blue)
    T(g3, 600, 92, '関心の順', { 'font-size': 15, fill: C.a, 'font-weight': 600, 'text-anchor': 'middle' });
    T(g3, 800, 92, '利得の順（MODE）', { 'font-size': 15, fill: C.b, 'font-weight': 600, 'text-anchor': 'middle' });
    var byP = ['A', 'B', 'C'], byG = ['B', 'C', 'A'];
    S.items3 = [];
    byP.forEach(function (name, k) {
      var y0 = 120 + k * 56, y1 = 120 + byG.indexOf(name) * 56;
      el('rect', { x: 560, y: y0, width: 80, height: 44, rx: 8, fill: '#fff', stroke: C.a, 'stroke-width': 1.6 }, g3);
      T(g3, 600, y0 + 28, (k + 1) + ' 位 ' + name, { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      var mv = el('g', {}, g3);
      el('rect', { x: 0, y: 0, width: 110, height: 44, rx: 8, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, mv);
      T(mv, 55, 28, name, { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
      S.items3.push({ g: mv, y0: y0, y1: y1 });
    });
    byG.forEach(function (n, k) { T(g3, 730, 120 + k * 56 + 28, (k + 1) + ' 位', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }); });
    S.loop3 = el('g', {}, g3);
    el('rect', { x: 80, y: 340, width: 800, height: 120, rx: 14, fill: C.panel }, S.loop3);
    T(S.loop3, 104, 374, '1. 今のリストから、雇用者ごとの応募者の順位の分布を漸化式で計算する', { 'font-size': 15, fill: C.ink });
    T(S.loop3, 104, 404, '2. 全員のリストを、利得 g の高い順に並べ直す', { 'font-size': 15, fill: C.ink });
    T(S.loop3, 104, 434, '3. リストが変わらなければ終了（直接効果で相互に最適）。循環したら期待マッチ数が最大のものを返す', { 'font-size': 15, fill: C.ink });
    TZ.note(g3, '模式図（数値は解説者が置いた例）');

    // ===== scene 4: Figure 2, 1000 x 1000 =====
    var g4 = S.g[3];
    T(g4, 70, 64, 'Naive を 1 とした期待マッチ数（約 1,000 人ずつ、論文 Figure 2）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var X0 = 300, X1 = 800, VMAX = 1.8;
    function sx(v) { return X0 + v / VMAX * (X1 - X0); }
    var data = [['性別 A が先に動く', [1.000, 1.165, 1.251, 1.438]], ['性別 B が先に動く', [1.000, 1.314, 1.436, 1.687]]];
    var names = ['Naive', 'Reciprocal', 'TU', 'MODE'];
    S.bars4 = [];
    el('line', { x1: X0, x2: X0, y1: 90, y2: 470, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    data.forEach(function (d, i) {
      var y0 = 92 + i * 190;
      T(g4, 70, y0 + 20, d[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      d[1].forEach(function (v, k) {
        var y = y0 + 30 + k * 36, col = k === 3 ? C.b : C.a;
        T(g4, X0 - 10, y + 20, names[k], { 'font-size': 14, fill: col, 'text-anchor': 'end' });
        var rect = el('rect', { x: X0, y: y + 4, width: 0, height: 24, fill: col, 'fill-opacity': k === 0 ? 0.55 : 1 }, g4);
        var lab = el('text', { x: sx(v) + 6, y: y + 22, 'font-size': 14, 'font-weight': 600, fill: col }, g4);
        lab.textContent = v.toFixed(3);
        S.bars4.push({ rect: rect, lab: lab, w: sx(v) - X0, t0: 24.6 + i * 1.4 + k * 0.3 });
      });
    });
    TZ.note(g4, '論文 Figure 2 の棒に記された値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['約 1,000 人ずつの実データ（Naive=1）', 'MODE 1.438 / 1.687'], ['n=100 の計算時間', '10 時間超 → 数秒']],
      venue: 'RECSYS 2026', title: ['MODE: Mutual Optimality in Direct Effects', 'of Reciprocal Recommendations'], tsize: 28,
      sub: 'マッチング市場の相互推薦で、全員のリストを本人にとって最適にそろえる', authors: ['Yoji Tomita'], url: 'arxiv.org/abs/2608.01731'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.l1.forEach(function (l) { l.el.setAttribute('opacity', seg(t, 1.0 + l.t * 0.6, 1.5 + l.t * 0.6)); });
    S.p1.setAttribute('opacity', seg(t, 3.6, 4.4));
    S.box2a.setAttribute('opacity', seg(t, 9.0, 9.8));
    S.box2b.setAttribute('opacity', seg(t, 10.6, 11.4));
    S.t2.setAttribute('opacity', seg(t, 12.4, 13.0));
    S.g3col.setAttribute('opacity', seg(t, 17.2, 17.8));
    var mvT = seg(t, 18.6, 20.0);
    S.items3.forEach(function (it, k) {
      var y = it.y0 + (it.y1 - it.y0) * mvT;
      it.g.setAttribute('transform', 'translate(745,' + y + ')');
      it.g.setAttribute('opacity', seg(t, 17.8 + k * 0.2, 18.3 + k * 0.2));
    });
    S.loop3.setAttribute('opacity', seg(t, 20.6, 21.3));
    S.bars4.forEach(function (b) {
      b.rect.setAttribute('width', b.w * H.ease(seg(t, b.t0, b.t0 + 0.7)));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
